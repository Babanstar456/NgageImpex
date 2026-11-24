#!/usr/bin/env node
/* =========================================================================
   Ngage Connect — API + static server (Node.js, MongoDB)
     GET  /api/health      connection status, latency, collection counts
     GET  /api/bootstrap   all data the signed-in role needs
     POST /api/sync        batched upserts / deletes from the app
     POST /api/reset       drop + re-seed sample data (disabled when NODE_ENV=production)
   ========================================================================= */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { connect, maskedUri, toDoc, docId, COLLECTIONS, PUBLIC_PROJECTION, DB_NAME, ROOT } = require('./db/mongo');
const { init } = require('./db/init');

const PORT = +process.env.PORT || 8080;
const HOST = process.env.HOST || '127.0.0.1';
const API_TOKEN = process.env.API_TOKEN || '';      // when set, writes require "Authorization: Bearer <token>"
const PROD = process.env.NODE_ENV === 'production';
const MAX_BODY = 1024 * 1024;                        // 1 MB
const BY_KEY = Object.fromEntries(COLLECTIONS.map((c) => [c.key, c]));

/* ---------------- helpers ---------------- */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'geolocation=(self), camera=(self), microphone=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' https://cdnjs.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://cdnjs.cloudflare.com",
    "connect-src 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};
function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('Payload too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(Object.assign(new Error('Invalid JSON'), { status: 400 })); } });
    req.on('error', reject);
  });
}
/** Block NoSQL operator injection: no keys starting with "$" or containing "." anywhere */
function assertSafe(value, where = 'body', depth = 0) {
  if (depth > 12) throw Object.assign(new Error('Document nested too deeply'), { status: 400 });
  if (Array.isArray(value)) return value.forEach((v) => assertSafe(v, where, depth + 1));
  if (value && typeof value === 'object') {
    for (const k of Object.keys(value)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor') throw Object.assign(new Error(`Illegal field name "${k}" in ${where}`), { status: 400 });
      assertSafe(value[k], where, depth + 1);
    }
  }
}
const clean = (s, n = 80) => String(s || '').replace(/[^\p{L}\p{N} .,'@()-]/gu, '').slice(0, n) || 'unknown';
const LABEL = { CUSTOMERS: 'customer', DEALERS: 'dealer', EMPLOYEES: 'employee', OPPS: 'opportunity', OUTCOMES: 'outcome', CLAIMS: 'warranty claim', VISITS: 'visit', ATTENDANCE: 'attendance record', ACTIVITIES: 'activity', CSAT_RESPONSES: 'CSAT response', REGISTERED: 'registration' };

/* ---------------- API ---------------- */
async function health() {
  const db = await connect();
  const t0 = process.hrtime.bigint();
  await db.command({ ping: 1 });
  const latencyMs = Number(process.hrtime.bigint() - t0) / 1e6;
  const [build, stats] = await Promise.all([db.admin().command({ buildInfo: 1 }).catch(() => ({})), db.stats().catch(() => ({}))]);
  const counts = {};
  for (const c of [...COLLECTIONS.map((d) => d.name), 'audit_log', 'location_trails']) counts[c] = await db.collection(c).estimatedDocumentCount();
  return {
    ok: true, engine: 'MongoDB', version: build.version || 'unknown', database: DB_NAME, uri: maskedUri(),
    tls: /tls=true|ssl=true|mongodb\+srv/.test(process.env.MONGODB_URI || ''),
    latencyMs: +latencyMs.toFixed(1), dataSize: stats.dataSize || 0, storageSize: stats.storageSize || 0,
    indexes: stats.indexes || 0, collections: counts, writesRequireToken: !!API_TOKEN,
  };
}

async function bootstrap() {
  const db = await connect();
  const out = {};
  await Promise.all(COLLECTIONS.map(async (def) => { out[def.key] = await db.collection(def.name).find({}, { projection: PUBLIC_PROJECTION }).sort({ ...(def.sort || {}), updatedAt: -1 }).toArray(); }));
  out.TRAILS = Object.fromEntries((await db.collection('location_trails').find().toArray()).map((t) => [t._id, t.points]));
  out.CSAT_SUMMARY = await db.collection('csat_summary').findOne({ _id: 'current' }, { projection: PUBLIC_PROJECTION });
  out.AUDIT = (await db.collection('audit_log').find().sort({ at: -1 }).limit(12).toArray()).map(auditOut);
  return out;
}
const auditOut = (a) => ({ t: new Date(a.at).toTimeString().slice(0, 8), user: a.user, action: a.action, ip: a.ip, level: a.level || 'info' });

async function sync(req, body) {
  assertSafe(body);
  const db = await connect();
  const upserts = body.upserts || {}, deletes = body.deletes || {};
  const summary = [];
  for (const key of new Set([...Object.keys(upserts), ...Object.keys(deletes)])) {
    const def = BY_KEY[key];
    if (!def || def.readOnly) throw Object.assign(new Error(`Unknown or read-only collection "${key}"`), { status: 400 });
    const ups = Array.isArray(upserts[key]) ? upserts[key] : [];
    const dels = Array.isArray(deletes[key]) ? deletes[key].filter((k) => typeof k === 'string') : [];
    if (ups.length + dels.length > 500) throw Object.assign(new Error('Too many changes in one request'), { status: 413 });
    const ops = [
      ...ups.map((o) => { const doc = toDoc(def, o); return { replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } }; }),
      ...dels.map((id) => ({ deleteOne: { filter: { _id: id } } })),
    ];
    if (!ops.length) continue;
    try {
      const r = await db.collection(def.name).bulkWrite(ops, { ordered: true });
      const created = r.upsertedCount, updated = r.modifiedCount, removed = r.deletedCount;
      const parts = [created && `created ${created}`, updated && `updated ${updated}`, removed && `deleted ${removed}`].filter(Boolean);
      if (parts.length) summary.push(`${parts.join(', ')} ${LABEL[key]}${created + updated + removed > 1 ? 's' : ''}`);
    } catch (e) {
      const detail = e.code === 121 ? 'failed schema validation' : e.code === 11000 ? 'duplicate value' : e.message;
      throw Object.assign(new Error(`${LABEL[key] || key}: ${detail}`), { status: 422 });
    }
  }
  let audit = null;
  if (summary.length) {
    const doc = { at: new Date(), user: clean(req.headers['x-user']), role: clean(req.headers['x-role'], 20), action: summary.join('; ').slice(0, 300), ip: req.socket.remoteAddress, level: 'info' };
    await db.collection('audit_log').insertOne(doc);
    audit = auditOut(doc);
  }
  return { ok: true, changes: summary, audit };
}

async function reset() {
  if (PROD) throw Object.assign(new Error('Reset is disabled in production'), { status: 403 });
  await init({ reset: true, log: () => {} });
  return { ok: true };
}

/* ---------------- static files ---------------- */
const STATIC_DIRS = ['css', 'js', 'assets', 'docs'];
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8', '.json': 'application/json' };
function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(ROOT, rel);
  const top = path.relative(ROOT, file).split(path.sep)[0];
  if (!file.startsWith(ROOT + path.sep) || !(rel === 'index.html' || STATIC_DIRS.includes(top))) return send(res, 404, 'Not found', 'text/plain');
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS });
    res.end(buf);
  });
}

/* ---------------- router ---------------- */
const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!pathname.startsWith('/api/')) return req.method === 'GET' || req.method === 'HEAD' ? serveStatic(req, res, pathname) : send(res, 405, { error: 'Method not allowed' });
  try {
    const write = req.method !== 'GET';
    if (write && req.headers['content-type'] && !req.headers['content-type'].startsWith('application/json')) return send(res, 415, { error: 'JSON only' });
    if (write && API_TOKEN && req.headers.authorization !== `Bearer ${API_TOKEN}`) return send(res, 401, { error: 'Unauthorised' });
    if (req.method === 'GET' && pathname === '/api/health') return send(res, 200, await health());
    if (req.method === 'GET' && pathname === '/api/bootstrap') return send(res, 200, await bootstrap());
    if (req.method === 'POST' && pathname === '/api/sync') return send(res, 200, await sync(req, await readJson(req)));
    if (req.method === 'POST' && pathname === '/api/reset') return send(res, 200, await reset());
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    const status = e.status || (/ECONNREFUSED|Server selection/i.test(e.message) ? 503 : 500);
    if (status >= 500) console.error(new Date().toISOString(), req.method, pathname, e.message);
    send(res, status, { error: status === 500 ? 'Internal server error' : e.message });
  }
});

connect()
  .then(() => console.log(`✓ Connected to MongoDB ${maskedUri()} (db "${DB_NAME}")`))
  .catch((e) => console.error(`✗ MongoDB not reachable (${e.message}). The app will fall back to browser storage until it is.`))
  .finally(() => server.listen(PORT, HOST, () => console.log(`Ngage Connect running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`)));
