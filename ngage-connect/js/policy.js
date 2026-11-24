/* =========================================================================
   Role-based access control — Salesforce-style model
   ---------------------------------------------------------------
   PROFILE (role)   → object permissions: read / create / edit / delete
   SHARING SCOPE    → which records: all · area · own · self · none
   FIELD-LEVEL SEC. → fields hidden from a profile (stripped by the server)
   SYSTEM PERMS     → exportData, manageUsers, viewSetup
   The server enforces all of this; the UI only mirrors it.
   Shared file: required by the Node server and loaded by the browser.
   ========================================================================= */
(function (root) {
'use strict';

/** Objects that can be secured, with the label shown in Setup */
const OBJECTS = {
  CUSTOMERS: 'Customers (Accounts)',
  OPPS: 'Opportunities',
  OUTCOMES: 'Outcome records',
  CLAIMS: 'Warranty claims',
  REGISTERED: 'Product registrations',
  DEALERS: 'Dealers',
  VISITS: 'Dealer visits',
  TRACKING: 'GPS & mobile tracking',
  ATTENDANCE: 'Attendance',
  ACTIVITIES: 'In-house activities',
  CSAT_RESPONSES: 'CSAT responses',
  QUOTES: 'Quotes (CPQ)',
  SHIPMENTS: 'Import shipments',
  PRODUCTS: 'Products & price book',
  PARTNERS: 'Partners',
  EMPLOYEES: 'Employee directory',
  AUDIT: 'Audit log',
};
const SCOPES = ['none', 'self', 'own', 'area', 'all'];

/** How each scope is evaluated: object → scope → [record field, user field] */
const OWNERSHIP = {
  CUSTOMERS: { own: ['owner', 'empId'], area: ['area', 'area'], self: ['id', 'customerId'] },
  OPPS: { own: ['owner', 'empId'] },
  QUOTES: { own: ['owner', 'empId'], self: ['customerId', 'customerId'] },
  OUTCOMES: { own: ['by', 'empId'] },
  CLAIMS: { own: ['assignedTo', 'empId'], self: ['customerId', 'customerId'] },
  REGISTERED: { self: ['customerId', 'customerId'] },
  DEALERS: { own: ['assignedTo', 'empId'], area: ['area', 'area'] },
  VISITS: { own: ['empId', 'empId'], self: ['empId', 'empId'] },
  ATTENDANCE: { own: ['empId', 'empId'], self: ['empId', 'empId'] },
  ACTIVITIES: { own: ['owner', 'empId'] },
  CSAT_RESPONSES: { self: ['customerId', 'customerId'] },
  EMPLOYEES: { own: ['id', 'empId'], self: ['id', 'empId'], area: ['area', 'area'] },
  TRACKING: { self: ['id', 'empId'], area: ['area', 'area'] },
};

/** Fields an admin may hide per object (field-level security) */
const SENSITIVE_FIELDS = {
  CUSTOMERS: ['phone', 'email', 'gst', 'ltv'],
  OPPS: ['amount'],
  QUOTES: ['discountPct', 'margin'],
  SHIPMENTS: ['valueUSD', 'dutyINR'],
  DEALERS: ['ytd', 'target', 'gst', 'phone', 'email', 'assignedTo', 'openClaims', 'lastVisit'],
  EMPLOYEES: ['phone', 'email', 'device', 'lat', 'lng', 'speed', 'lastPing', 'status', 'area', 'field', 'role'],
  PRODUCTS: ['listPrice'],
  OUTCOMES: ['value'],
};

const P = (read, create = false, edit = 'none', del = false) => ({ read, create, edit, delete: del });
const ALL = P('all', true, 'all', true);

const DEFAULT_ROLES = [
  {
    _id: 'Admin', name: 'System Administrator', level: 1, external: false, locked: true,
    description: 'Full access to all data, users, permissions and database settings.',
    permissions: Object.fromEntries(Object.keys(OBJECTS).map((o) => [o, ALL])),
    fls: {}, system: { exportData: true, manageUsers: true, viewSetup: true },
  },
  {
    _id: 'Manager', name: 'Regional Manager', level: 2, external: false,
    description: 'Sees the whole region: pipeline, field team, service and satisfaction. Approves claims.',
    permissions: {
      CUSTOMERS: P('all', true, 'all', false), OPPS: P('all', true, 'all', true), OUTCOMES: P('all', true, 'all', true),
      CLAIMS: P('all', true, 'all', false), REGISTERED: P('all', true, 'all', false), DEALERS: P('all', true, 'all', false),
      VISITS: P('all', true, 'all', true), TRACKING: P('all'), ATTENDANCE: P('all', true, 'all', false),
      ACTIVITIES: P('all', true, 'all', true), CSAT_RESPONSES: P('all', false, 'all', false), PRODUCTS: P('all'),
      PARTNERS: P('all', true, 'all', false), EMPLOYEES: P('all', false, 'all', false), AUDIT: P('all'),
      QUOTES: P('all', true, 'all', true), SHIPMENTS: P('all', true, 'all', false),
    },
    fls: {}, system: { exportData: true, manageUsers: false, viewSetup: false },
  },
  {
    _id: 'Salesman', name: 'Field Sales Executive', level: 3, external: false,
    description: 'Own accounts, own pipeline and own dealer visits. Dealers in their area. Self-service attendance.',
    permissions: {
      CUSTOMERS: P('own', true, 'own', false), OPPS: P('own', true, 'own', false), OUTCOMES: P('own', true, 'own', false),
      CLAIMS: P('all', true, 'none', false), REGISTERED: P('all'), DEALERS: P('area'), VISITS: P('own', true, 'own', false),
      TRACKING: P('self', false, 'self'), ATTENDANCE: P('self', true, 'self', false), ACTIVITIES: P('none'), CSAT_RESPONSES: P('none'),
      PRODUCTS: P('all'), PARTNERS: P('none'), EMPLOYEES: P('all', false, 'self', false), AUDIT: P('none'),
      QUOTES: P('own', true, 'own', false), SHIPMENTS: P('all'),
    },
    fls: { EMPLOYEES: ['device', 'lat', 'lng', 'speed', 'lastPing'], DEALERS: ['target'], QUOTES: ['margin'], SHIPMENTS: ['valueUSD', 'dutyINR'] },
    system: { exportData: false, manageUsers: false, viewSetup: false },
  },
  {
    _id: 'Employee', name: 'Service & Back-office', level: 3, external: false,
    description: 'Warranty queue, in-house activities and CSAT follow-up. Read-only customer view.',
    permissions: {
      CUSTOMERS: P('all'), OPPS: P('none'), OUTCOMES: P('none'), CLAIMS: P('all', true, 'all', false), REGISTERED: P('all', true, 'all', false),
      DEALERS: P('all'), VISITS: P('none'), TRACKING: P('self', false, 'self'), ATTENDANCE: P('self', true, 'self', false),
      ACTIVITIES: P('all', true, 'own', false), CSAT_RESPONSES: P('all', false, 'all', false), PRODUCTS: P('all'), PARTNERS: P('none'),
      EMPLOYEES: P('all', false, 'self', false), AUDIT: P('none'),
      QUOTES: P('none'), SHIPMENTS: P('all', false, 'all', false),
    },
    fls: { SHIPMENTS: ['valueUSD', 'dutyINR'], CUSTOMERS: ['ltv'], DEALERS: ['ytd', 'target'], EMPLOYEES: ['device', 'lat', 'lng', 'speed', 'lastPing'], PRODUCTS: ['listPrice'] },
    system: { exportData: false, manageUsers: false, viewSetup: false },
  },
  {
    _id: 'Customer', name: 'Customer Portal User', level: 9, external: true,
    description: 'External user: own products, own warranty claims and feedback, plus the public dealer directory.',
    permissions: {
      CUSTOMERS: P('self', false, 'self', false), OPPS: P('none'), OUTCOMES: P('none'), CLAIMS: P('self', true, 'none', false),
      REGISTERED: P('self'), DEALERS: P('all'), VISITS: P('none'), TRACKING: P('none'), ATTENDANCE: P('none'), ACTIVITIES: P('none'),
      CSAT_RESPONSES: P('self', true, 'none', false), PRODUCTS: P('all'), PARTNERS: P('none'), EMPLOYEES: P('all'), AUDIT: P('none'),
      QUOTES: P('self'), SHIPMENTS: P('none'),
    },
    fls: {
      CUSTOMERS: ['ltv'], DEALERS: ['ytd', 'target', 'gst', 'assignedTo', 'openClaims', 'lastVisit'],
      EMPLOYEES: ['phone', 'email', 'device', 'lat', 'lng', 'speed', 'lastPing', 'status', 'area', 'field', 'role'], PRODUCTS: ['listPrice'], QUOTES: ['margin', 'discountPct'],
    },
    system: { exportData: false, manageUsers: false, viewSetup: false },
  },
];

/* ---------------- evaluation helpers ---------------- */
function inScope(object, scope, doc, user) {
  if (scope === 'all') return true;
  if (!scope || scope === 'none' || !doc) return false;
  const rule = (OWNERSHIP[object] || {})[scope];
  if (!rule) return false;
  const [field, userField] = rule;
  const want = user[userField];
  return want != null && doc[field] === want;
}
const perm = (role, object) => (role.permissions && role.permissions[object]) || P('none');
const hidden = (role, object) => (role.fls && role.fls[object]) || [];
function stripHidden(role, object, doc) {
  const h = hidden(role, object);
  if (!h.length) return doc;
  const out = { ...doc };
  for (const f of h) delete out[f];
  return out;
}
/** Validate & normalise a role document coming from the Setup UI */
function sanitizeRole(input, existing) {
  const out = { permissions: {}, fls: {}, system: {} };
  for (const o of Object.keys(OBJECTS)) {
    const p = (input.permissions || {})[o] || {};
    const read = SCOPES.includes(p.read) ? p.read : 'none';
    let edit = SCOPES.includes(p.edit) ? p.edit : 'none';
    if (SCOPES.indexOf(edit) > SCOPES.indexOf(read)) edit = read; // can't edit more than you can see
    out.permissions[o] = { read, create: read !== 'none' && !!p.create, edit, delete: edit !== 'none' && !!p.delete };
    const allowed = SENSITIVE_FIELDS[o] || [];
    const f = ((input.fls || {})[o] || []).filter((x) => allowed.includes(x));
    if (f.length) out.fls[o] = f;
  }
  for (const k of ['exportData', 'manageUsers', 'viewSetup']) out.system[k] = !!(input.system || {})[k];
  if (existing && existing.locked) return existing; // System Administrator cannot be weakened
  return out;
}

const API = { OBJECTS, SCOPES, OWNERSHIP, SENSITIVE_FIELDS, DEFAULT_ROLES, inScope, perm, hidden, stripHidden, sanitizeRole };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.NG_POLICY = API;
})(typeof window !== 'undefined' ? window : globalThis);
