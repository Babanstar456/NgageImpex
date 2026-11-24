/* =========================================================================
   Authentication: scrypt password hashing, server-side sessions,
   lockout, rate limiting, login history.
   ========================================================================= */
const crypto = require('crypto');

const SESSION_COOKIE = 'ngc_sid';
const IDLE_MINUTES = +process.env.SESSION_IDLE_MINUTES || 30;
const ABSOLUTE_HOURS = 12;
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

/** Real client IP. Behind Vercel's proxy use X-Forwarded-For (trusted only there, so it can't be spoofed locally). */
function clientIp(req) {
  if (process.env.VERCEL || process.env.TRUST_PROXY === 'true') { const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (f) return f; }
  return req.socket.remoteAddress;
}

/* ---------------- passwords ---------------- */
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, SCRYPT);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}
function verifyPassword(password, stored) {
  try {
    const [alg, salt, hash] = String(stored).split('$');
    if (alg !== 'scrypt') return false;
    const expected = Buffer.from(hash, 'base64');
    const actual = crypto.scryptSync(String(password), Buffer.from(salt, 'base64'), expected.length, SCRYPT);
    return crypto.timingSafeEqual(actual, expected);
  } catch (e) { return false; }
}
// Constant work for unknown users so response time doesn't reveal which emails exist
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString('hex'));

/** Password policy: ≥10 chars, upper, lower, digit; not containing the email name */
function passwordProblem(pw, email = '') {
  if (typeof pw !== 'string' || pw.length < 10) return 'Password must be at least 10 characters.';
  if (pw.length > 128) return 'Password is too long.';
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return 'Use upper-case, lower-case letters and a number.';
  const local = String(email).split('@')[0].toLowerCase();
  if (local.length >= 4 && pw.toLowerCase().includes(local.split('.')[0])) return 'Password must not contain your name.';
  return null;
}
function tempPassword() {
  // readable but strong: e.g. "Kite-4827-Rafa-93"
  const words = ['Kite', 'Rafa', 'Moss', 'Teal', 'Opal', 'Jade', 'Nova', 'Zinc', 'Fern', 'Lynx', 'Ruby', 'Sage'];
  const w = () => words[crypto.randomInt(words.length)];
  return `${w()}-${crypto.randomInt(1000, 9999)}-${w()}-${crypto.randomInt(10, 99)}`;
}

/* ---------------- sessions ---------------- */
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((p) => p.trim().split('=')).filter((x) => x[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
}
function cookie(req, value, maxAgeSec) {
  const secure = req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted ? '; Secure' : '';
  return `${SESSION_COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secure}`;
}
async function createSession(db, req, user) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = new Date();
  await db.collection('sessions').insertOne({
    _id: sha(token), userId: user._id, role: user.role, createdAt: now, lastSeen: now,
    expiresAt: new Date(now.getTime() + ABSOLUTE_HOURS * 3600e3), ip: clientIp(req), ua: String(req.headers['user-agent'] || '').slice(0, 200),
  });
  return token;
}
/** Resolve the session from the cookie; enforces idle timeout & user still active */
async function getSession(db, req) {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  if (!token || token.length > 100) return null;
  const sessions = db.collection('sessions');
  const s = await sessions.findOne({ _id: sha(token) });
  if (!s) return null;
  const now = Date.now();
  if (s.expiresAt < now || now - s.lastSeen > IDLE_MINUTES * 60e3) { await sessions.deleteOne({ _id: s._id }); return null; }
  const user = await db.collection('users').findOne({ _id: s.userId });
  if (!user || !user.active) { await sessions.deleteOne({ _id: s._id }); return null; }
  if (now - s.lastSeen > 60e3) await sessions.updateOne({ _id: s._id }, { $set: { lastSeen: new Date() } });
  return { session: s, user };
}
async function destroySession(db, req) {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  if (token) await db.collection('sessions').deleteOne({ _id: sha(token) });
}

/* ---------------- brute-force protection ---------------- */
// Only FAILED attempts count, so a shared office IP isn't blocked by colleagues signing in normally
const failures = new Map(); // ip → [timestamps]
const WINDOW = 15 * 60e3, MAX_IP_FAILURES = 20;
function recent(ip) { const now = Date.now(); const l = (failures.get(ip) || []).filter((t) => now - t < WINDOW); failures.set(ip, l); return l; }
const rateLimited = (ip) => recent(ip).length >= MAX_IP_FAILURES;
const noteFailure = (ip) => recent(ip).push(Date.now());

async function login(db, req, email, password) {
  const ip = clientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 200);
  const history = db.collection('login_history');
  const record = (user, result) => history.insertOne({ at: new Date(), email: String(email).slice(0, 120), userId: user ? user._id : null, name: user ? user.name : null, ip, ua, result });

  if (rateLimited(ip)) { await record(null, 'Rate limited'); return { error: 'Too many attempts from this network. Try again in 15 minutes.', status: 429 }; }
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) return { error: 'Enter your email and password.', status: 400 };

  const users = db.collection('users');
  const user = await users.findOne({ email: email.trim().toLowerCase() });
  if (!user) { verifyPassword(password, DUMMY_HASH); noteFailure(ip); await record(null, 'Unknown user'); return { error: 'Incorrect email or password.', status: 401 }; }
  if (!user.active) { await record(user, 'Deactivated'); return { error: 'This account is deactivated. Contact your administrator.', status: 403 }; }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await record(user, 'Locked');
    const mins = Math.ceil((user.lockedUntil - Date.now()) / 60e3);
    return { error: `Account locked after too many failed attempts. Try again in ${mins} min or ask an administrator to unlock it.`, status: 423 };
  }
  if (!verifyPassword(password, user.passwordHash)) {
    noteFailure(ip);
    const failed = (user.failedAttempts || 0) + 1;
    const lock = failed >= MAX_FAILED ? new Date(Date.now() + LOCK_MINUTES * 60e3) : null;
    await users.updateOne({ _id: user._id }, { $set: { failedAttempts: lock ? 0 : failed, lockedUntil: lock } });
    await record(user, lock ? 'Failed — account locked' : 'Failed password');
    const left = MAX_FAILED - failed;
    return { error: lock ? `Account locked for ${LOCK_MINUTES} minutes after ${MAX_FAILED} failed attempts.` : `Incorrect email or password.${left <= 2 ? ` ${left} attempt${left === 1 ? '' : 's'} left before lockout.` : ''}`, status: 401 };
  }
  await users.updateOne({ _id: user._id }, { $set: { failedAttempts: 0, lockedUntil: null, lastLogin: new Date() } });
  await record(user, 'Success');
  const token = await createSession(db, req, user);
  return { user, token };
}

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, empId: u.empId || null, customerId: u.customerId || null, area: u.area || null, title: u.title || null, office: u.office || null, mustChangePassword: !!u.mustChangePassword, lastLogin: u.lastLogin || null });

module.exports = {
  SESSION_COOKIE, IDLE_MINUTES, ABSOLUTE_HOURS, hashPassword, verifyPassword, passwordProblem, tempPassword,
  createSession, getSession, destroySession, login, cookie, publicUser, clientIp,
};
