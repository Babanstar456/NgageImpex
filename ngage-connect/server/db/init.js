#!/usr/bin/env node
/* =========================================================================
   Initialise / upgrade the Ngage Connect MongoDB database.

     npm run db:init            create or upgrade collections, validators, indexes,
                                roles & users; seed sample data into empty collections
     npm run db:init -- --reset drop every Ngage collection and start from scratch

   Safe to run repeatedly: existing business data is never overwritten.
   ========================================================================= */
const { connect, close, maskedUri, toDoc, loadSeed, COLLECTIONS, DB_NAME } = require('./mongo');
const { AUDIT_TTL_SECONDS } = require('./collections');
const { DEFAULT_ROLES, OBJECTS } = require('../auth/policy');
const { hashPassword, tempPassword, passwordProblem } = require('../auth/auth');

const AUTH_COLLECTIONS = ['users', 'roles', 'sessions', 'login_history'];
const EXTRA = ['location_trails', 'csat_summary', 'audit_log'];

async function ensureCollection(db, name, validator) {
  const exists = (await db.listCollections({ name }, { nameOnly: true }).toArray()).length > 0;
  const opts = validator ? { validator, validationLevel: 'strict', validationAction: 'error' } : {};
  if (!exists) await db.createCollection(name, opts);
  else if (validator) await db.command({ collMod: name, ...opts });
  return db.collection(name);
}

const USER_SCHEMA = { $jsonSchema: { bsonType: 'object', required: ['email', 'name', 'role', 'passwordHash', 'active'], properties: {
  email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' }, name: { bsonType: 'string', minLength: 2 },
  role: { bsonType: 'string' }, passwordHash: { bsonType: 'string', pattern: '^scrypt\\$' }, active: { bsonType: 'bool' },
  empId: { bsonType: ['string', 'null'] }, customerId: { bsonType: ['string', 'null'] }, failedAttempts: { bsonType: ['int', 'long', 'double', 'null'] },
} } };

/** Quotes must point at the customers/opportunities that really exist in this database */
async function alignQuotes(db, quotes) {
  const custs = new Map((await db.collection('customers').find({}, { projection: { owner: 1 } }).toArray()).map((c) => [c._id, c]));
  const opps = await db.collection('opportunities').find({}, { projection: { customerId: 1, stage: 1, owner: 1 } }).toArray();
  return quotes.filter((q) => custs.has(q.customerId)).map((q) => {
    q.owner = custs.get(q.customerId).owner;
    const o = opps.find((x) => x._id === q.opportunityId && x.customerId === q.customerId) || opps.find((x) => x.customerId === q.customerId && !String(x.stage).startsWith('Closed'));
    q.opportunityId = o ? o._id : null;
    return q;
  });
}

async function init({ reset = false, log = console.log } = {}) {
  const db = await connect();
  log(`MongoDB  ${maskedUri()}  →  database "${DB_NAME}"`);
  const NG = loadSeed();

  if (reset) {
    for (const name of [...COLLECTIONS.map((c) => c.name), ...EXTRA, ...AUTH_COLLECTIONS]) await db.collection(name).drop().catch(() => {});
    log('  • dropped existing collections');
  }

  /* 1. schema: collections, validators, indexes */
  for (const def of COLLECTIONS) {
    const col = await ensureCollection(db, def.name, def.schema);
    if (def.geo) await col.createIndex({ location: '2dsphere' });
    for (const ix of def.indexes || []) await col.createIndex(ix.key, { unique: !!ix.unique });
  }
  await ensureCollection(db, 'location_trails');
  await ensureCollection(db, 'csat_summary');
  const audit = await ensureCollection(db, 'audit_log', { $jsonSchema: { bsonType: 'object', required: ['at', 'user', 'action'], properties: { at: { bsonType: 'date' }, user: { bsonType: 'string' }, action: { bsonType: 'string' } } } });
  await audit.createIndex({ at: 1 }, { expireAfterSeconds: AUDIT_TTL_SECONDS });
  const users = await ensureCollection(db, 'users', USER_SCHEMA);
  await users.createIndex({ email: 1 }, { unique: true });
  await ensureCollection(db, 'roles');
  const sessions = await ensureCollection(db, 'sessions');
  await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await sessions.createIndex({ userId: 1 });
  const lh = await ensureCollection(db, 'login_history');
  await lh.createIndex({ at: 1 }, { expireAfterSeconds: 365 * 24 * 3600 });
  log('  • collections, validators and indexes ready');

  /* 2. reference data — upgraded in place, never deletes */
  const bySku = await db.collection('products').find({}, { projection: { _id: 1, division: 1 } }).toArray();
  const have = new Map(bySku.map((p) => [p._id, p]));
  const prodDef = COLLECTIONS.find((c) => c.name === 'products');
  let upgraded = 0;
  for (const p of NG.PRODUCTS) {
    const cur = have.get(p.sku);
    if (!cur || !cur.division) { await db.collection('products').replaceOne({ _id: p.sku }, toDoc(prodDef, p), { upsert: true }); upgraded++; }
  }
  if (upgraded) log(`  • product catalogue: ${upgraded} products added/upgraded`);
  const empDef = COLLECTIONS.find((c) => c.name === 'employees');
  for (const e of NG.EMPLOYEES) await db.collection('employees').updateOne({ _id: e.id }, { $setOnInsert: toDoc(empDef, e) }, { upsert: true });

  /* 3. roles — add missing roles and any newly introduced objects to existing roles */
  for (const r of DEFAULT_ROLES) {
    const cur = await db.collection('roles').findOne({ _id: r._id });
    if (!cur) { await db.collection('roles').insertOne({ ...r, updatedAt: new Date() }); continue; }
    const $set = {};
    for (const o of Object.keys(OBJECTS)) if (!cur.permissions || !cur.permissions[o]) $set[`permissions.${o}`] = r.permissions[o];
    if (r.locked) Object.assign($set, { permissions: r.permissions, system: r.system, locked: true });
    if (Object.keys($set).length) await db.collection('roles').updateOne({ _id: r._id }, { $set });
  }
  log(`  • roles & permissions: ${DEFAULT_ROLES.map((r) => r._id).join(', ')}`);

  /* 4. users — one per employee + the portal customer (only when none exist) */
  const created = [];
  if ((await users.estimatedDocumentCount()) === 0) {
    const demo = String(process.env.DEMO_MODE).toLowerCase() === 'true';
    const demoPw = process.env.DEMO_PASSWORD || '';
    if (demo && passwordProblem(demoPw)) throw new Error(`DEMO_PASSWORD in .env is too weak: ${passwordProblem(demoPw)}`);
    const people = [
      ...NG.EMPLOYEES.map((e) => ({ email: e.email, name: e.name, role: e.role, empId: e.id, customerId: null, area: e.area, title: e.designation, office: 'KOL' })),
      { email: NG.PORTAL_CUSTOMER.email, name: NG.PORTAL_CUSTOMER.name, role: 'Customer', empId: null, customerId: NG.PORTAL_CUSTOMER.id, area: NG.PORTAL_CUSTOMER.area, title: 'Customer', office: null },
    ];
    for (const p of people) {
      const pw = demo ? demoPw : tempPassword();
      await users.insertOne({ _id: 'U-' + (p.empId || p.customerId), ...p, email: p.email.toLowerCase(), passwordHash: hashPassword(pw), active: true, mustChangePassword: !demo, failedAttempts: 0, lockedUntil: null, createdAt: new Date() });
      created.push({ ...p, pw });
    }
    log(`  • ${created.length} user accounts created${demo ? ' (demo mode — shared demo password from .env)' : ''}`);
  }

  /* 5. business data — seed collections that are still empty */
  let seededAny = false;
  // quotes reference customers & opportunities, so they are seeded last
  const seedOrder = [...COLLECTIONS].sort((a, b) => (a.name === 'quotes') - (b.name === 'quotes'));
  for (const def of seedOrder) {
    if (['products', 'employees'].includes(def.name)) continue;
    const col = db.collection(def.name);
    if ((await col.estimatedDocumentCount()) > 0) continue;
    let docs = (NG[def.key] || []).map((o) => toDoc(def, o));
    if (def.name === 'quotes') docs = await alignQuotes(db, docs);
    if (docs.length) await col.insertMany(docs, { ordered: true });
    log(`  ✓ ${def.name.padEnd(16)} ${String(docs.length).padStart(4)} documents seeded`);
    seededAny = true;
  }
  if ((await db.collection('location_trails').estimatedDocumentCount()) === 0) {
    await db.collection('location_trails').insertMany(Object.entries(NG.TRAILS).map(([empId, points]) => ({ _id: empId, empId, points, updatedAt: new Date() })));
  }
  if (!(await db.collection('csat_summary').findOne({ _id: 'current' }))) {
    const { responses, ...summary } = NG.CSAT; // eslint-disable-line no-unused-vars
    await db.collection('csat_summary').insertOne({ _id: 'current', ...summary, updatedAt: new Date() });
  }
  if ((await audit.estimatedDocumentCount()) === 0) {
    const today = new Date();
    await audit.insertMany(NG.AUDIT.map((a) => { const [h, m, s] = a.t.split(':').map(Number); const at = new Date(today); at.setHours(h, m, s, 0); return { at, user: a.user, role: 'system', action: a.action, ip: a.ip, level: a.level }; }));
  }
  await audit.insertOne({ at: new Date(), user: 'system', role: 'system', action: reset ? 'Database reset and re-seeded' : 'Database initialised / upgraded', ip: 'localhost', level: 'ok' });
  if (!seededAny) log('  • business data already present — left untouched');
  return { created };
}

module.exports = { init };

if (require.main === module) {
  init({ reset: process.argv.includes('--reset') })
    .then(({ created }) => {
      if (created.length && created.some((c) => c.pw !== process.env.DEMO_PASSWORD)) {
        console.log('\nTemporary passwords (shown once — users must change them at first login):');
        for (const c of created) console.log(`  ${c.role.padEnd(9)} ${c.email.padEnd(34)} ${c.pw}`);
      }
      console.log('\nDone. Start the app with:  npm start');
      return close();
    })
    .catch(async (e) => {
      console.error('\n✗ Database initialisation failed:', e.message);
      if (/ECONNREFUSED|Server selection timed out/i.test(e.message)) console.error('  Is MongoDB reachable? Check MONGODB_URI in .env and Atlas → Network Access.');
      await close(); process.exit(1);
    });
}
