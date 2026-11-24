#!/usr/bin/env node
/* =========================================================================
   Ngage Connect — API + static server (Node.js, MongoDB)

   Auth      POST /api/auth/login · POST /api/auth/logout · GET /api/auth/me
             POST /api/auth/password · GET /api/auth/config
   Data      GET  /api/bootstrap   (records filtered by the user's sharing scope + FLS)
             POST /api/sync        (every write checked against the user's profile)
   Setup     /api/setup/users · /api/setup/roles · /api/setup/login-history
             /api/setup/sessions · GET /api/health · POST /api/reset
   ========================================================================= */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { connect, maskedUri, toDoc, COLLECTIONS, PUBLIC_PROJECTION, DB_NAME, ROOT } = require('./db/mongo');
const { init } = require('./db/init');
const A = require('./auth/auth');
const POL = require('./auth/policy');

const PORT = +process.env.PORT || 8080;
const HOST = process.env.HOST || '127.0.0.1';
const PROD = process.env.NODE_ENV === 'production';
const DEMO = String(process.env.DEMO_MODE).toLowerCase() === 'true';
const SHOW_DEMO = DEMO && String(process.env.SHOW_DEMO_ACCOUNTS).toLowerCase() === 'true'; // list demo logins on the login page
const MAX_BODY = 1024 * 1024;
const BY_KEY = Object.fromEntries(COLLECTIONS.map((c) => [c.key, c]));
const LABEL = { CUSTOMERS: 'customer', DEALERS: 'dealer', EMPLOYEES: 'employee', OPPS: 'opportunity', OUTCOMES: 'outcome', CLAIMS: 'warranty claim', VISITS: 'visit', ATTENDANCE: 'attendance record', ACTIVITIES: 'activity', CSAT_RESPONSES: 'CSAT response', REGISTERED: 'registration', PRODUCTS: 'product', PARTNERS: 'partner', QUOTES: 'quote', SHIPMENTS: 'shipment', AREAS: 'area' };
const fail = (status, message) => Object.assign(new Error(message), { status });

/* ---------------- HTTP helpers ---------------- */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'geolocation=(self), camera=(self), microphone=()',
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self' https://cdnjs.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://cdnjs.cloudflare.com",
    "connect-src 'self'", "frame-ancestors 'none'", "form-action 'self'",
  ].join('; '),
};
function send(res, status, body, extra = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...extra });
  res.end(JSON.stringify(body));
}
function readJson(req) {
  // On Vercel the platform may already have buffered/parsed the body
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
    try { return Promise.resolve(JSON.parse(String(req.body) || '{}')); } catch (e) { return Promise.reject(fail(400, 'Invalid JSON')); }
  }
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(fail(413, 'Payload too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(fail(400, 'Invalid JSON')); } });
    req.on('error', reject);
  });
}
function assertSafe(value, depth = 0) {
  if (depth > 12) throw fail(400, 'Document nested too deeply');
  if (Array.isArray(value)) return value.forEach((v) => assertSafe(v, depth + 1));
  if (value && typeof value === 'object') for (const k of Object.keys(value)) {
    if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') throw fail(400, `Illegal field name "${k}"`);
    assertSafe(value[k], depth + 1);
  }
}
const clean = (s, n = 80) => String(s || '').replace(/[^\p{L}\p{N} .,'@()&—-]/gu, '').slice(0, n);

/* ---------------- roles cache ---------------- */
let roleCache = null, roleCacheAt = 0;
async function roles(db) {
  if (Date.now() - roleCacheAt > 10e3) roleCache = null; // other instances may have changed permissions
  if (!roleCache) roleCacheAt = Date.now(), roleCache = Object.fromEntries((await db.collection('roles').find().toArray()).map((r) => [r._id, r]));
  return roleCache;
}
async function roleOf(db, user) { const r = (await roles(db))[user.role]; if (!r) throw fail(403, `Role "${user.role}" is not configured`); return r; }
const ctx = (u) => ({ empId: u.empId || null, customerId: u.customerId || null, area: u.area || null });

function scopeFilter(object, scope, user) {
  if (scope === 'all') return {};
  const rule = (POL.OWNERSHIP[object] || {})[scope];
  if (!rule) return null;
  const v = ctx(user)[rule[1]];
  return v == null ? null : { [rule[0]]: v };
}
async function audit(db, req, user, action, level = 'info') {
  const doc = { at: new Date(), user: user ? user.name : 'anonymous', role: user ? user.role : '', action: String(action).slice(0, 300), ip: A.clientIp(req), level };
  await db.collection('audit_log').insertOne(doc);
  return { t: doc.at.toTimeString().slice(0, 8), user: doc.user, action: doc.action, ip: doc.ip, level };
}

/* ---------------- me / bootstrap ---------------- */
async function mePayload(db, user) {
  const role = await roleOf(db, user);
  return { user: A.publicUser(user), role: { id: role._id, name: role.name, external: !!role.external }, permissions: role.permissions, fls: role.fls || {}, system: role.system || {} };
}

async function bootstrap(db, user) {
  const role = await roleOf(db, user);
  const out = {};
  const objFor = { AREAS: null };
  await Promise.all(COLLECTIONS.map(async (def) => {
    const object = def.key === 'AREAS' ? null : def.key;
    let filter = {};
    if (object) {
      const p = POL.perm(role, object);
      filter = scopeFilter(object, p.read, user);
      if (!filter) { out[def.key] = []; return; }
    }
    const docs = await db.collection(def.name).find(filter, { projection: PUBLIC_PROJECTION }).sort({ ...(def.sort || {}), updatedAt: -1 }).toArray();
    out[def.key] = object ? docs.map((d) => POL.stripHidden(role, object, d)) : docs;
  }));
  void objFor;
  const track = POL.perm(role, 'TRACKING').read;
  if (track === 'all' || track === 'area') out.TRAILS = Object.fromEntries((await db.collection('location_trails').find().toArray()).map((t) => [t._id, t.points]));
  else out.TRAILS = {};
  if (POL.perm(role, 'CSAT_RESPONSES').read === 'all') out.CSAT_SUMMARY = await db.collection('csat_summary').findOne({ _id: 'current' }, { projection: PUBLIC_PROJECTION });
  out.AUDIT = POL.perm(role, 'AUDIT').read !== 'none'
    ? (await db.collection('audit_log').find().sort({ at: -1 }).limit(15).toArray()).map((a) => ({ t: new Date(a.at).toTimeString().slice(0, 8), user: a.user, action: a.action, ip: a.ip, level: a.level || 'info' }))
    : [];
  return out;
}

/* ---------------- sync with RBAC enforcement ---------------- */
async function sync(db, req, user, body) {
  assertSafe(body);
  const role = await roleOf(db, user);
  const upserts = body.upserts || {}, deletes = body.deletes || {};
  const plan = [];
  // 1. authorise every change before writing anything
  for (const key of new Set([...Object.keys(upserts), ...Object.keys(deletes)])) {
    const def = BY_KEY[key];
    if (!def || def.readOnly || !POL.OBJECTS[key]) throw fail(400, `Unknown or read-only object "${key}"`);
    const p = POL.perm(role, key);
    const ups = Array.isArray(upserts[key]) ? upserts[key] : [];
    const dels = Array.isArray(deletes[key]) ? deletes[key].filter((k) => typeof k === 'string') : [];
    if (ups.length + dels.length > 500) throw fail(413, 'Too many changes in one request');
    const docs = ups.map((o) => toDoc(def, o));
    const ids = [...docs.map((d) => d._id), ...dels];
    const existing = new Map((await db.collection(def.name).find({ _id: { $in: ids } }).toArray()).map((d) => [d._id, d]));
    const hiddenF = POL.hidden(role, key);
    const ops = [];
    for (const doc of docs) {
      const cur = existing.get(doc._id);
      if (cur) {
        if (!POL.inScope(key, p.edit, cur, ctx(user)) || !POL.inScope(key, p.edit, doc, ctx(user))) throw fail(403, `Insufficient privileges: you can't edit this ${LABEL[key]}.`);
        for (const f of hiddenF) if (f in cur) doc[f] = cur[f]; else delete doc[f]; // FLS: keep values the user can't see
      } else {
        if (!p.create || !POL.inScope(key, p.read, doc, ctx(user))) throw fail(403, `Insufficient privileges: you can't create a ${LABEL[key]}${p.create ? ' for another user' : ''}.`);
        for (const f of hiddenF) delete doc[f];
      }
      businessRules(key, doc, cur, user);
      ops.push({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } });
    }
    for (const id of dels) {
      const cur = existing.get(id);
      if (!cur) continue;
      if (!p.delete || !POL.inScope(key, p.edit, cur, ctx(user))) throw fail(403, `Insufficient privileges: you can't delete this ${LABEL[key]}.`);
      ops.push({ deleteOne: { filter: { _id: id } } });
    }
    if (ops.length) plan.push({ key, def, ops });
  }
  // 2. write
  const summary = [];
  for (const { key, def, ops } of plan) {
    try {
      const r = await db.collection(def.name).bulkWrite(ops, { ordered: true });
      const c = r.upsertedCount, u = r.modifiedCount, d = r.deletedCount;
      const parts = [c && `created ${c}`, u && `updated ${u}`, d && `deleted ${d}`].filter(Boolean);
      if (parts.length) summary.push(`${parts.join(', ')} ${LABEL[key]}${c + u + d > 1 ? 's' : ''}`);
    } catch (e) {
      throw fail(422, `${LABEL[key]}: ${e.code === 121 ? 'failed schema validation' : e.code === 11000 ? 'duplicate value' : e.message}`);
    }
  }
  const auditEntry = summary.length ? await audit(db, req, user, summary.join('; ')) : null;
  return { ok: true, changes: summary, audit: auditEntry };
}

/** Approval process & data-integrity rules enforced on the server */
function businessRules(key, doc, cur, user) {
  const approver = user.role === 'Manager' || user.role === 'Admin';
  if (key === 'QUOTES') {
    const needs = (doc.discountPct || 0) > 10;
    const advanced = ['Approved', 'Sent', 'Accepted'].includes(doc.status);
    const wasApproved = cur && ['Approved', 'Sent', 'Accepted'].includes(cur.status) && cur.discountPct === doc.discountPct;
    if (needs && advanced && !approver && !wasApproved) throw fail(403, 'Discounts above 10% need approval from a Manager before the quote can be approved or sent.');
  }
  if (key === 'CLAIMS' && cur && cur.status !== doc.status && ['Approved', 'Rejected'].includes(doc.status) && !(approver || user.role === 'Employee')) throw fail(403, 'Only service staff or managers can approve or reject warranty claims.');
}

/* ---------------- Setup (admin) ---------------- */
const safeUser = (u, sessCount = 0) => ({ ...A.publicUser(u), active: u.active, locked: !!(u.lockedUntil && u.lockedUntil > new Date()), failedAttempts: u.failedAttempts || 0, createdAt: u.createdAt, sessions: sessCount });
async function setup(db, req, user, method, parts) {
  const role = await roleOf(db, user);
  if (!role.system || !role.system.viewSetup) throw fail(403, 'Setup is only available to administrators.');
  const [, , , resource, id, action] = parts; // /api/setup/<resource>/<id>/<action>
  const users = db.collection('users');
  if (resource === 'users') {
    if (!role.system.manageUsers) throw fail(403, 'You cannot manage users.');
    if (method === 'GET' && !id) {
      const counts = Object.fromEntries((await db.collection('sessions').aggregate([{ $group: { _id: '$userId', n: { $sum: 1 } } }]).toArray()).map((x) => [x._id, x.n]));
      return (await users.find().sort({ role: 1, name: 1 }).toArray()).map((u) => safeUser(u, counts[u._id] || 0));
    }
    const body = method === 'GET' ? {} : await readJson(req); assertSafe(body);
    const rolesAll = await roles(db);
    if (method === 'POST' && !id) {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw fail(400, 'Enter a valid email address.');
      if (!rolesAll[body.role]) throw fail(400, 'Choose a valid profile.');
      if (await users.findOne({ email })) throw fail(409, 'A user with this email already exists.');
      const isCust = rolesAll[body.role].external;
      const pw = A.tempPassword();
      const doc = { _id: 'U-' + Date.now().toString(36), email, name: clean(body.name, 60), role: body.role, empId: isCust ? null : (body.empId || null), customerId: isCust ? (body.customerId || null) : null, area: body.area || null, title: clean(body.title, 60) || null, office: body.office || 'KOL', passwordHash: A.hashPassword(pw), active: true, mustChangePassword: true, failedAttempts: 0, lockedUntil: null, createdAt: new Date() };
      if (doc.name.length < 2) throw fail(400, 'Enter the user\'s name.');
      if (isCust && !doc.customerId) throw fail(400, 'Link a customer account for portal users.');
      await users.insertOne(doc);
      await audit(db, req, user, `Created user ${doc.email} (${doc.role})`, 'warn');
      return { user: safeUser(doc), tempPassword: pw };
    }
    const target = await users.findOne({ _id: id });
    if (!target) throw fail(404, 'User not found');
    if (method === 'PATCH') {
      const $set = {};
      if (body.role !== undefined) { if (!rolesAll[body.role]) throw fail(400, 'Invalid profile'); if (target._id === user._id) throw fail(400, 'You cannot change your own profile.'); $set.role = body.role; }
      if (body.active !== undefined) { if (target._id === user._id && !body.active) throw fail(400, 'You cannot deactivate yourself.'); $set.active = !!body.active; }
      if (body.unlock) Object.assign($set, { lockedUntil: null, failedAttempts: 0 });
      if (body.name) $set.name = clean(body.name, 60);
      if (body.area !== undefined) $set.area = body.area || null;
      await users.updateOne({ _id: id }, { $set });
      if ($set.role || $set.active === false) await db.collection('sessions').deleteMany({ userId: id });
      await audit(db, req, user, `Updated user ${target.email}: ${Object.keys($set).map((k) => `${k}=${$set[k]}`).join(', ')}`, 'warn');
      return safeUser({ ...target, ...$set });
    }
    if (method === 'POST' && action === 'reset-password') {
      const pw = A.tempPassword();
      await users.updateOne({ _id: id }, { $set: { passwordHash: A.hashPassword(pw), mustChangePassword: true, lockedUntil: null, failedAttempts: 0 } });
      await db.collection('sessions').deleteMany({ userId: id });
      await audit(db, req, user, `Reset password for ${target.email}`, 'warn');
      return { tempPassword: pw };
    }
  }
  if (resource === 'roles') {
    if (method === 'GET') return { roles: Object.values(await roles(db)).sort((a, b) => a.level - b.level), objects: POL.OBJECTS, scopes: POL.SCOPES, sensitive: POL.SENSITIVE_FIELDS };
    if (method === 'PUT' && id) {
      if (!role.system.manageUsers) throw fail(403, 'You cannot change permissions.');
      const cur = (await roles(db))[id];
      if (!cur) throw fail(404, 'Profile not found');
      if (cur.locked) throw fail(400, 'The System Administrator profile cannot be modified.');
      const body = await readJson(req); assertSafe(body);
      const next = POL.sanitizeRole(body, cur);
      await db.collection('roles').updateOne({ _id: id }, { $set: { ...next, updatedAt: new Date() } });
      roleCache = null;
      await audit(db, req, user, `Changed permissions of profile "${cur.name}"`, 'warn');
      return { ok: true };
    }
  }
  if (resource === 'login-history' && method === 'GET') return (await db.collection('login_history').find().sort({ at: -1 }).limit(200).toArray()).map(({ _id, ...r }) => r);
  if (resource === 'sessions') {
    if (method === 'GET') {
      const list = await db.collection('sessions').find().sort({ lastSeen: -1 }).toArray();
      const names = Object.fromEntries((await users.find({ _id: { $in: list.map((s) => s.userId) } }).toArray()).map((u) => [u._id, u]));
      const mine = (await A.getSession(db, req)).session._id;
      return list.map((s) => ({ id: s._id.slice(0, 16), user: names[s.userId] ? names[s.userId].name : '?', email: names[s.userId] ? names[s.userId].email : '', role: s.role, createdAt: s.createdAt, lastSeen: s.lastSeen, ip: s.ip, ua: s.ua, current: s._id === mine }));
    }
    if (method === 'DELETE' && id) {
      if (!/^[a-f0-9]{16}$/.test(id)) throw fail(400, 'Bad session id');
      const s = await db.collection('sessions').findOne({ _id: { $regex: `^${id}` } });
      if (s) { await db.collection('sessions').deleteOne({ _id: s._id }); await audit(db, req, user, `Revoked a session of user ${s.userId}`, 'warn'); }
      return { ok: true };
    }
  }
  throw fail(404, 'Not found');
}

async function health(db) {
  const t0 = process.hrtime.bigint();
  await db.command({ ping: 1 });
  const latencyMs = Number(process.hrtime.bigint() - t0) / 1e6;
  const [build, stats] = await Promise.all([db.admin().command({ buildInfo: 1 }).catch(() => ({})), db.stats().catch(() => ({}))]);
  const counts = {};
  for (const c of [...COLLECTIONS.map((d) => d.name), 'users', 'roles', 'sessions', 'login_history', 'audit_log', 'location_trails']) counts[c] = await db.collection(c).estimatedDocumentCount();
  return { ok: true, engine: 'MongoDB', version: build.version || 'unknown', database: DB_NAME, uri: maskedUri(), tls: /tls=true|ssl=true|mongodb\+srv/.test(process.env.MONGODB_URI || ''), latencyMs: +latencyMs.toFixed(1), dataSize: stats.dataSize || 0, storageSize: stats.storageSize || 0, indexes: stats.indexes || 0, collections: counts, idleTimeoutMin: A.IDLE_MINUTES, demoMode: DEMO };
}

/* ---------------- static files ---------------- */
const STATIC_DIRS = ['css', 'js', 'assets', 'docs'];
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8' };
function serveStatic(req, res, pathname) {
  let rel; try { rel = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html'; } catch (e) { rel = ''; }
  const file = path.resolve(ROOT, rel);
  const top = path.relative(ROOT, file).split(path.sep)[0];
  if (!rel || !file.startsWith(ROOT + path.sep) || !(rel === 'index.html' || STATIC_DIRS.includes(top))) { res.writeHead(404, SECURITY_HEADERS); return res.end('Not found'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, SECURITY_HEADERS); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS });
    res.end(buf);
  });
}

/* ---------------- router ---------------- */
async function handler(req, res) {
  const u = new URL(req.url, 'http://localhost');
  let pathname = u.pathname;
  if (!pathname.startsWith('/api/') || pathname === '/api/index' || pathname === '/api/index.js') { const p = u.searchParams.get('__p'); if (p != null) pathname = '/api/' + p; }
  if (!pathname.startsWith('/api/')) return req.method === 'GET' || req.method === 'HEAD' ? serveStatic(req, res, pathname) : send(res, 405, { error: 'Method not allowed' });
  try {
    const db = await connect();
    const write = req.method !== 'GET';
    // CSRF defence: writes must come from our own JS (custom header can't be sent cross-site without CORS)
    if (write && req.headers['x-requested-with'] !== 'ngage') throw fail(403, 'Missing request header');
    if (write && req.headers['content-type'] && !req.headers['content-type'].startsWith('application/json')) throw fail(415, 'JSON only');

    // public endpoints
    if (req.method === 'GET' && pathname === '/api/auth/config') {
      const demoAccounts = SHOW_DEMO ? (await db.collection('users').find({ active: true, _id: { $in: ['U-E100', 'U-E101', 'U-E102', 'U-E109', 'U-C1019'] } }, { projection: { email: 1, name: 1, role: 1, title: 1 } }).toArray()).map(({ _id, ...u }) => u) : [];
      return send(res, 200, { demo: SHOW_DEMO, demoAccounts, idleTimeoutMin: A.IDLE_MINUTES });
    }
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJson(req); assertSafe(body);
      const r = await A.login(db, req, body.email, body.password);
      if (r.error) return send(res, r.status, { error: r.error });
      return send(res, 200, await mePayload(db, r.user), { 'Set-Cookie': A.cookie(req, r.token, A.ABSOLUTE_HOURS * 3600) });
    }

    // everything below requires a valid session
    const s = await A.getSession(db, req);
    if (!s) return send(res, 401, { error: 'Your session has expired. Please log in again.' }, { 'Set-Cookie': A.cookie(req, '', 0) });
    const user = s.user;

    if (req.method === 'POST' && pathname === '/api/auth/logout') { await A.destroySession(db, req); return send(res, 200, { ok: true }, { 'Set-Cookie': A.cookie(req, '', 0) }); }
    if (req.method === 'GET' && pathname === '/api/auth/me') return send(res, 200, await mePayload(db, user));
    if (req.method === 'POST' && pathname === '/api/auth/password') {
      const body = await readJson(req);
      if (!A.verifyPassword(body.current, user.passwordHash)) throw fail(400, 'Current password is incorrect.');
      const problem = A.passwordProblem(body.next, user.email);
      if (problem) throw fail(400, problem);
      if (body.next === body.current) throw fail(400, 'Choose a password different from the current one.');
      await db.collection('users').updateOne({ _id: user._id }, { $set: { passwordHash: A.hashPassword(body.next), mustChangePassword: false } });
      await db.collection('sessions').deleteMany({ userId: user._id, _id: { $ne: s.session._id } }); // sign out other devices
      await audit(db, req, user, 'Changed own password');
      return send(res, 200, { ok: true });
    }
    if (user.mustChangePassword) throw fail(428, 'You must change your temporary password before continuing.');

    if (req.method === 'GET' && pathname === '/api/bootstrap') return send(res, 200, await bootstrap(db, user));
    if (req.method === 'POST' && pathname === '/api/sync') return send(res, 200, await sync(db, req, user, await readJson(req)));
    if (pathname.startsWith('/api/setup/')) return send(res, 200, await setup(db, req, user, req.method, pathname.split('/')));
    if (req.method === 'GET' && pathname === '/api/health') {
      const role = await roleOf(db, user);
      if (!role.system.viewSetup) throw fail(403, 'Administrators only.');
      return send(res, 200, await health(db));
    }
    if (req.method === 'POST' && pathname === '/api/reset') {
      if (PROD) throw fail(403, 'Reset is disabled in production');
      if (user.role !== 'Admin') throw fail(403, 'Administrators only.');
      await init({ reset: true, log: () => {} }); roleCache = null;
      return send(res, 200, { ok: true }, { 'Set-Cookie': A.cookie(req, '', 0) });
    }
    throw fail(404, 'Not found');
  } catch (e) {
    const status = e.status || (/ECONNREFUSED|Server selection/i.test(e.message) ? 503 : 500);
    if (status >= 500) console.error(new Date().toISOString(), req.method, pathname, e.message);
    send(res, status, { error: status === 500 ? 'Internal server error' : status === 503 ? 'Database unavailable' : e.message });
  }
}
module.exports = { handler };

if (require.main === module) {
const server = http.createServer(handler);
connect()
  .then(() => console.log(`✓ Connected to MongoDB ${maskedUri()} (db "${DB_NAME}")${DEMO ? ' · DEMO_MODE on' : ''}`))
  .catch((e) => console.error(`✗ MongoDB not reachable (${e.message}).`))
  .finally(() => server.listen(PORT, HOST, () => console.log(`Ngage Connect running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`)));
}
