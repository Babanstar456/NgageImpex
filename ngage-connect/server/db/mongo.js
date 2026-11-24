/* Shared MongoDB connection + helpers */
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const COLLECTIONS = require('./collections');

const ROOT = path.resolve(__dirname, '..', '..');

// Load .env (no dependency needed)
(function loadEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();

const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGODB_DB || 'ngage_connect';

let client;
async function connect() {
  if (client) return client.db(DB_NAME);
  client = new MongoClient(URI, { serverSelectionTimeoutMS: 6000, appName: 'ngage-connect' });
  await client.connect();
  return client.db(DB_NAME);
}
async function close() { if (client) await client.close(); client = null; }

/** URI safe to display: credentials removed */
function maskedUri() {
  try { const u = new URL(URI); if (u.password) u.password = '*****'; return u.toString(); } catch (e) { return URI.replace(/\/\/[^@]*@/, '//••••@'); }
}

const docId = (def, doc) => def.id.map((k) => doc[k]).join('|');

/** Prepare a front-end object for storage: _id, GeoJSON point, timestamps */
function toDoc(def, obj) {
  const doc = { ...obj };
  delete doc._id; delete doc.location; delete doc.updatedAt;
  for (const k of Object.keys(doc)) if (doc[k] === undefined) delete doc[k];
  doc._id = docId(def, doc);
  if (def.geo && typeof doc.lat === 'number' && typeof doc.lng === 'number') doc.location = { type: 'Point', coordinates: [doc.lng, doc.lat] };
  doc.updatedAt = new Date();
  return doc;
}
const PUBLIC_PROJECTION = { _id: 0, location: 0, updatedAt: 0 };

/** Seed data = the same deterministic data set the front end ships with (js/data.js) */
function loadSeed() {
  const code = fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const NG = JSON.parse(JSON.stringify(ctx.window.NG)); // normalise cross-realm objects
  NG.CSAT_RESPONSES = NG.CSAT.responses;
  return NG;
}

module.exports = { connect, close, maskedUri, toDoc, docId, loadSeed, COLLECTIONS, PUBLIC_PROJECTION, DB_NAME, ROOT };
