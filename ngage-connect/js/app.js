/* =========================================================================
   Ngage Connect — CRM · Field Force · Warranty · CSAT
   Single-page app: hash router, role-based modules, event delegation.
   ========================================================================= */
(function () {
  const D = window.NG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- Icons ---------------- */
  const ICONS = {
    home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
    outcome: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
    store: 'M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8M10 21v-5h4v5',
    pin: 'M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    nav: 'M3 11l19-9-9 19-2-8z',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    clip: 'M9 3h6v3H9zM9 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-3M9 12h6M9 16h4',
    smile: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01',
    db: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
    plus: 'M12 5v14M5 12h14',
    grid: 'M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    x: 'M18 6 6 18M6 6l12 12',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    battery: 'M2 7h16v10H2zM22 11v2M5 10v4M8 10v4',
    phoneDev: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01',
    login: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    chev: 'M9 18l6-6-6-6',
    up: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
    down: 'M23 18l-9.5-9.5-5 5L1 6M17 18h6v-6',
    alert: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    check: 'M20 6 9 17l-5-5',
    key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM15.5 7.5l3 3L22 7l-3-3',
    camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    refresh: 'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    pkg: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7 12 12l8.7-5M12 22V12',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0M12 20h.01',
    route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
    msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    rupee: 'M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10',
  };
  const ic = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n] || ICONS.more}"/></svg>`;

  /* ---------------- Formatters & lookups ---------------- */
  const inr = (v) => v >= 1e7 ? `₹${(v / 1e7).toFixed(2)} Cr` : v >= 1e5 ? `₹${(v / 1e5).toFixed(1)} L` : v >= 1e3 ? `₹${(v / 1e3).toFixed(1)}K` : `₹${Math.round(v)}`;
  const inrFull = (v) => '₹' + Math.round(v).toLocaleString('en-IN');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fdate = (s, y) => { if (!s) return '—'; const [Y, M, d] = s.split('-'); return `${+d} ${MON[+M - 1]}${y ? ' ' + Y : ''}`; };
  const fmin = (m) => (m == null ? '—' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`);
  const TODAY = D.iso(D.TODAY);
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const emp = (id) => D.EMPLOYEES.find((e) => e.id === id) || { name: '—', initials: '?' };
  const cust = (id) => D.CUSTOMERS.find((c) => c.id === id) || { name: '—' };
  const dealer = (id) => D.DEALERS.find((d) => d.id === id) || { name: '—' };
  const area = (id) => D.AREAS.find((a) => a.id === id) || { name: id };
  const prod = (sku) => D.PRODUCTS.find((p) => p.sku === sku) || { name: sku };
  const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const avatar = (name, size = '') => `<span class="avatar ${size} c${(hash(name) % 6) + 1}" aria-hidden="true">${esc(name.replace(/^(Mr\.|Ms\.)\s*/, '').split(' ').map((p) => p[0]).slice(0, 2).join(''))}</span>`;
  const stars = (n) => `<span class="stars" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= Math.round(n) ? '' : 'off'}">${ic('star')}</span>`).join('')}</span>`;
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  const TONE = {
    good: ['Resolved', 'Completed', 'Present', 'Healthy', 'Closed Won', 'Verified', 'Done', 'Approved', 'Connected', 'Active', 'On visit', 'In office', 'Loyal', 'Order Won', 'Payment Collected', 'Issue Resolved', 'Low', 'Under warranty', 'Enabled', 'Passing'],
    warn: ['Under Review', 'In progress', 'Late', 'At risk', 'Negotiation', 'Idle', 'Out of geofence', 'Medium', 'Not punched', 'Due soon', 'Review'],
    bad: ['Rejected', 'Missed', 'Absent', 'Closed Lost', 'High', 'Not Interested', 'Expired', 'Overdue', 'SLA breached'],
    info: ['Submitted', 'Technician Assigned', 'Travelling', 'New', 'Prospect', 'Customer', 'Follow-up Scheduled', 'Quotation Sent', 'On leave', 'Proposal', 'Qualification', 'Planned', 'To do', 'Prospecting', 'Lead'],
  };
  const toneOf = (s) => Object.keys(TONE).find((k) => TONE[k].includes(s)) || '';
  const TONE_ICON = { good: 'check', warn: 'clock', bad: 'x', info: '' };
  const chip = (s, tone) => { const t = tone || toneOf(s); return `<span class="chip ${t}">${TONE_ICON[t] ? ic(TONE_ICON[t]) : ''}${esc(s)}</span>`; };

  /* ---------------- State ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ngc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ngc.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const ROLES = ['Manager', 'Salesman', 'Employee', 'Customer'];
  const POLICY = window.NG_POLICY;
  /** Signed-in user, their profile permissions, FLS and system permissions (from the server) */
  const AUTH = { me: null, perms: {}, fls: {}, system: {}, offline: false, config: null, lastActivity: Date.now() };
  const OFFLINE_USERS = { Admin: 'E100', Manager: 'E101', Salesman: 'E102', Employee: 'E109' };
  const S = {
    role: ROLES.includes(store.get('role')) ? store.get('role') : 'Manager',
    theme: store.get('theme', 'light') || 'light',
    f: { custType: 'All', custQ: '', custArea: '', custHealth: '', claimStatus: 'Open', outResult: 'All', visitRange: 'Today', visitEmp: '', dealerArea: '', trackFilter: 'All', actType: 'All', actMine: true },
    maps: [], timers: [], sel: null, rating: 0, nps: null, lastPage: null,
  };
  document.documentElement.dataset.theme = S.theme; // light by default, also on the login page
  const authUser = () => (AUTH.me && AUTH.me.user) || {};
  const me = () => {
    const u = authUser();
    if (S.role === 'Customer') { const c = cust(u.customerId); return { id: u.customerId || c.id, name: u.name || c.name, designation: 'Customer', email: u.email }; }
    const e = emp(u.empId);
    return e.id ? e : { id: u.empId || null, name: u.name || '—', designation: u.title || S.role, initials: '?', area: u.area };
  };
  const isStaff = () => S.role !== 'Customer';
  const isMgr = () => S.role === 'Manager' || S.role === 'Admin';
  const NONE = { read: 'none', create: false, edit: 'none', delete: false };
  const perm = (o) => (AUTH.perms && AUTH.perms[o]) || NONE;
  const canRead = (o) => perm(o).read !== 'none';
  const canCreate = (o) => !!perm(o).create;
  const uctx = () => { const u = authUser(); return { empId: u.empId || null, customerId: u.customerId || null, area: u.area || null }; };
  const canEdit = (o, rec) => !!rec && POLICY.inScope(o, perm(o).edit, rec, uctx());
  const canDelete = (o, rec) => !!perm(o).delete && canEdit(o, rec);
  const sys = (k) => !!(AUTH.system && AUTH.system[k]);
  const hiddenField = (o, f) => ((AUTH.fls && AUTH.fls[o]) || []).includes(f);

  /* ---------------- Persistence (browser storage; replaced by the API in production) ---------------- */
  const DATA_KEY = 'ngc.data.v1';
  const PERSIST = ['CUSTOMERS', 'DEALERS', 'OPPS', 'OUTCOMES', 'CLAIMS', 'VISITS', 'ATTENDANCE', 'ACTIVITIES', 'REGISTERED'];
  /* ---- MongoDB API sync (used when served by `npm start`) ---- */
  const API = { on: false, snap: {}, queue: Promise.resolve(), state: 'offline', health: null };
  /** All server calls go through here: CSRF header, JSON, session-expiry handling */
  async function api(path, opts = {}) {
    const r = await fetch(path, { cache: 'no-store', credentials: 'same-origin', ...opts, headers: { 'X-Requested-With': 'ngage', ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && !/\/auth\/(login|config|me)$/.test(path)) { onSessionExpired(j.error); }
    if (r.status === 428 && window.NGC && NGC.forcePasswordChange) NGC.forcePasswordChange();
    if (!r.ok) throw Object.assign(new Error(j.error || `HTTP ${r.status}`), { status: r.status });
    return j;
  }
  function onSessionExpired(msg) {
    if (!AUTH.me) return;
    AUTH.me = null; API.on = false; cleanup(); closeModal();
    if (window.NGC && NGC.showLogin) NGC.showLogin(msg || 'Your session has expired. Please log in again.');
  }
  const SYNC_KEYS = { PRODUCTS: (x) => x.sku, PARTNERS: (x) => x.id, QUOTES: (x) => x.id, SHIPMENTS: (x) => x.id, CUSTOMERS: (x) => x.id, DEALERS: (x) => x.id, EMPLOYEES: (x) => x.id, OPPS: (x) => x.id, OUTCOMES: (x) => x.id, CLAIMS: (x) => x.id, VISITS: (x) => x.id, ATTENDANCE: (x) => `${x.empId}|${x.date}`, ACTIVITIES: (x) => x.id, REGISTERED: (x) => x.id, CSAT_RESPONSES: (x) => x.id };
  const coll = (k) => (k === 'CSAT_RESPONSES' ? D.CSAT.responses : D[k]);
  function snapshot() { for (const k in SYNC_KEYS) API.snap[k] = new Map(coll(k).map((x) => [SYNC_KEYS[k](x), JSON.stringify(x)])); }
  async function connectApi() {
    if (!/^https?:$/.test(location.protocol)) return false;
    try {
      const data = await api('/api/bootstrap');
      // Replace (not merge): records outside the user's sharing scope must not linger from the offline seed
      for (const k of [...Object.keys(SYNC_KEYS), 'AREAS']) coll(k).splice(0, coll(k).length, ...(Array.isArray(data[k]) ? data[k] : []));
      for (const k of Object.keys(D.TRAILS)) delete D.TRAILS[k];
      Object.assign(D.TRAILS, data.TRAILS || {});
      D.AUDIT.splice(0, D.AUDIT.length, ...(data.AUDIT || []));
      if (data.CSAT_SUMMARY) { const { responses, ...rest } = data.CSAT_SUMMARY; Object.assign(D.CSAT, rest); }
      const u = authUser();
      if (u.customerId) D.PORTAL_CUSTOMER = D.CUSTOMERS.find((c) => c.id === u.customerId) || { id: u.customerId, name: u.name, email: u.email, area: u.area, lines: [] };
      API.on = true; API.state = 'ok'; snapshot();
      return true;
    } catch (e) { return false; }
  }
  async function syncNow(who) {
    const upserts = {}, deletes = {}; let n = 0;
    for (const k in SYNC_KEYS) {
      const seen = new Set();
      for (const x of coll(k)) {
        const id = SYNC_KEYS[k](x); seen.add(id);
        if (API.snap[k].get(id) !== JSON.stringify(x)) { (upserts[k] = upserts[k] || []).push(x); n++; }
      }
      for (const id of API.snap[k].keys()) if (!seen.has(id)) { (deletes[k] = deletes[k] || []).push(id); n++; }
    }
    if (!n) return;
    try {
      void who;
      const j = await api('/api/sync', { method: 'POST', body: JSON.stringify({ upserts, deletes }) });
      snapshot(); API.state = 'ok';
      if (j.audit) D.AUDIT.unshift(j.audit);
    } catch (e) {
      if (e.status === 401) return;
      if (e.status === 403 || e.status === 422) {
        // Server refused: show why, then reload authoritative data so the UI matches the database
        toast(`⛔ ${esc(e.message)}`);
        await connectApi(); render(); API.state = 'ok';
      } else { API.state = 'error'; toast(`⚠ Not saved to database — ${esc(e.message)}`); }
    }
    const dot = $('#syncDot'); if (dot) dot.className = 'sync-dot ' + API.state;
  }
  function persist() {
    if (API.on) { const who = { name: me().name, role: S.role }; API.queue = API.queue.then(() => syncNow(who)); return; }
    try { localStorage.setItem(DATA_KEY, JSON.stringify({ ...Object.fromEntries(PERSIST.map((k) => [k, D[k]])), CSAT_R: D.CSAT.responses, savedAt: Date.now() })); } catch (e) { /* storage unavailable */ }
  }
  (function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(DATA_KEY) || 'null');
      if (!saved) return;
      PERSIST.forEach((k) => { if (Array.isArray(saved[k])) D[k].splice(0, D[k].length, ...saved[k]); });
      if (Array.isArray(saved.CSAT_R)) D.CSAT.responses.splice(0, D.CSAT.responses.length, ...saved.CSAT_R);
      D.PORTAL_CUSTOMER = D.CUSTOMERS.find((c) => c.id === D.PORTAL_CUSTOMER.id) || D.PORTAL_CUSTOMER;
    } catch (e) { /* corrupt or blocked storage: fall back to seed data */ }
  })();

  /* ---------------- Modules & permissions ---------------- */
  const MODULES = [
    { id: 'home', label: 'Home', icon: 'home', tile: '', roles: ROLES, desc: 'Your dashboard' },
    { id: 'customers', label: 'Customers', icon: 'users', tile: 'b', roles: ['Manager', 'Salesman', 'Employee'], desc: 'Customer management' },
    { id: 'pipeline', label: 'Pipeline', icon: 'chart', tile: 'v', roles: ['Manager', 'Salesman'], desc: 'CRM opportunities' },
    { id: 'outcomes', label: 'Outcomes', icon: 'outcome', tile: 'g', roles: ['Manager', 'Salesman'], desc: 'Interaction results' },
    { id: 'warranty', label: 'Warranty', icon: 'shield', tile: 'o', roles: ROLES, desc: 'Claims & service', custLabel: 'My Claims' },
    { id: 'dealers', label: 'Dealers & Areas', icon: 'store', tile: 'y', roles: ROLES, desc: 'Area-wise dealer network', custLabel: 'Find a Dealer' },
    { id: 'visits', label: 'Dealer Visits', icon: 'pin', tile: '', roles: ['Manager', 'Salesman'], desc: 'Field visit tracking' },
    { id: 'tracking', label: 'Live Tracking', icon: 'nav', tile: 'b', roles: ['Manager'], desc: 'GPS & mobile tracking' },
    { id: 'attendance', label: 'Attendance', icon: 'clock', tile: 'c', roles: ['Manager', 'Salesman', 'Employee'], desc: 'In / out time' },
    { id: 'activities', label: 'In-house Activity', icon: 'clip', tile: 'v', roles: ['Manager', 'Employee'], desc: 'Tasks, meetings, service' },
    { id: 'csat', label: 'CSAT', icon: 'smile', tile: 'g', roles: ['Manager', 'Employee', 'Customer'], desc: 'Customer satisfaction', custLabel: 'Feedback' },
  ];
  const MOD_OBJ = { customers: 'CUSTOMERS', pipeline: 'OPPS', outcomes: 'OUTCOMES', warranty: 'CLAIMS', dealers: 'DEALERS', visits: 'VISITS', tracking: 'TRACKING', attendance: 'ATTENDANCE', activities: 'ACTIVITIES', csat: 'CSAT_RESPONSES' };
  const PORTAL_MODULES = ['home', 'warranty', 'dealers', 'csat', 'quotes', 'products'];
  /** A module is visible when the user's profile can read its object (server permissions) */
  const allowed = (id) => {
    const m = MODULES.find((x) => x.id === id);
    if (!m || !AUTH.me) return false;
    if (id === 'home') return true;
    if (S.role === 'Customer' && !PORTAL_MODULES.includes(id)) return false;
    if (m.check) return m.check();
    const r = perm(m.obj || MOD_OBJ[id]).read;
    if (id === 'tracking') return r === 'all' || r === 'area';
    return r !== 'none';
  };
  const label = (m) => (S.role === 'Customer' && m.custLabel ? m.custLabel : m.label);
  const BOTTOM = {
    Admin: ['home', 'tracking', 'FAB', 'setup', 'MORE'],
    Manager: ['home', 'tracking', 'FAB', 'warranty', 'MORE'],
    Salesman: ['home', 'visits', 'FAB', 'customers', 'MORE'],
    Employee: ['home', 'activities', 'FAB', 'warranty', 'MORE'],
    Customer: ['home', 'warranty', 'FAB', 'dealers', 'MORE'],
  };
  const FAB = {
    Admin: { icon: 'plus', act: 'quickCreate', label: 'Create' },
    Manager: { icon: 'plus', act: 'quickCreate', label: 'Create' },
    Salesman: { icon: 'pin', act: 'checkinNext', label: 'Check in' },
    Employee: { icon: 'clock', act: 'punch', label: 'Punch' },
    Customer: { icon: 'shield', act: 'newClaim', label: 'Raise claim' },
  };

  /* ---------------- Shell ---------------- */
  function renderShell() {
    const u = me();
    document.documentElement.dataset.role = S.role;
    $('#meAvatar').outerHTML = `<button id="meAvatar" class="icon-btn user-btn" data-act="userMenu" aria-label="Account menu for ${esc(u.name)}" title="${esc(u.name)} · ${esc((AUTH.me && AUTH.me.role && AUTH.me.role.name) || S.role)}">${avatar(u.name)}</button>`;
    const mods = MODULES.filter((m) => allowed(m.id));
    $('#navTabs').innerHTML = `<div class="app-name">${ic('grid')}<span class="nt-label">${S.role === 'Customer' ? 'Customer Portal' : 'Ngage Connect'}</span><span id="syncDot" class="sync-dot ${API.on ? API.state : 'offline'}" title="${API.on ? 'Connected to MongoDB — changes save automatically' : 'Offline demo mode — data saved in this browser only'}"></span></div>` +
      mods.map((m) => `<a class="nav-tab" href="#/${m.id}" data-tab="${m.id}" title="${esc(label(m))}">${ic(m.icon)}<span class="nt-label">${esc(label(m))}</span></a>`).join('') +
      `<button class="side-toggle" data-act="toggleSide" aria-label="Collapse or expand menu">${ic('chev')}<span class="nt-label">Collapse menu</span></button>`;
    document.body.classList.toggle('side-collapsed', store.get('sideCollapsed', innerWidth < 1200) === true);
    $('#bottomNav').innerHTML = (BOTTOM[S.role] || BOTTOM.Employee).filter((id) => id === 'FAB' || id === 'MORE' || allowed(id)).map((id) => {
      if (id === 'FAB') { const f = FAB[S.role] || FAB.Employee; return `<button class="bn" data-act="${f.act}" aria-label="${f.label}"><span class="bn-fab">${ic(f.icon)}</span></button>`; }
      if (id === 'MORE') return `<button class="bn" data-act="launcher">${ic('grid', 'lg')}More</button>`;
      const m = MODULES.find((x) => x.id === id);
      return `<a class="bn" href="#/${m.id}" data-tab="${m.id}">${ic(m.icon, 'lg')}${esc(label(m).split(' ')[0])}</a>`;
    }).join('');
    $('#searchInput').placeholder = isStaff() ? 'Search customers, dealers, claims, staff…' : 'Search dealers or your claims…';
    applyTheme();
  }
  function applyTheme() {
    if (S.theme) document.documentElement.dataset.theme = S.theme; else delete document.documentElement.dataset.theme;
    const dark = S.theme === 'dark' || (!S.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    $('#themeBtn').innerHTML = ic(dark ? 'sun' : 'moon');
    $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  const isDark = () => S.theme === 'dark';

  /* ---------------- Router ---------------- */
  function parse() { const [, page = 'home', id] = (location.hash || '#/home').split('/'); return { page, id: id && decodeURIComponent(id) }; }
  function cleanup() {
    S.timers.forEach(clearInterval); S.timers = [];
    S.maps.forEach((m) => m.remove()); S.maps = [];
    Charts.hideTip();
  }
  function render() {
    let { page, id } = parse();
    if (!PAGES[page] || !allowed(page)) { page = 'home'; id = null; history.replaceState(null, '', '#/home'); }
    cleanup();
    $$('[data-tab]').forEach((a) => a.classList.toggle('active', a.dataset.tab === page));
    const out = PAGES[page](id) || {};
    const main = $('#main');
    main.innerHTML = out.html || '';
    S.refresh = out.refresh || null;
    if (out.after) out.after();
    if (S.lastPage !== page + id) window.scrollTo(0, 0);
    S.lastPage = page + id;
    document.title = `${(MODULES.find((m) => m.id === page) || {}).label || 'Home'} · Ngage Connect`;
  }

  /* ---------------- UI building blocks ---------------- */
  const head = (icon, tile, eyebrow, title, actions = '') => `<div class="page-head"><div class="obj-icon ${tile}">${ic(icon)}</div><div class="grow"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div><div class="actions">${actions}</div></div>`;
  const kpi = (lbl, val, delta, dir, icon, span = 's3') => `<div class="card kpi ${span}"><div class="lbl">${icon ? ic(icon, 'sm') : ''}${lbl}</div><div class="val">${val}</div>${delta ? `<div class="delta ${dir || ''}">${dir === 'up' ? ic('up', 'sm') : dir === 'down' ? ic('down', 'sm') : ''}${delta}</div>` : ''}</div>`;
  const card = (title, body, opts = {}) => `<section class="card ${opts.span || 's12'}" ${opts.id ? `id="${opts.id}"` : ''}><div class="card-h">${opts.icon ? ic(opts.icon) : ''}<h3>${title}</h3>${opts.right || ''}</div><div class="card-b ${opts.flush ? 'flush' : ''}">${body}</div>${opts.foot ? `<div class="card-f">${opts.foot}</div>` : ''}</section>`;
  const seg = (key, opts) => `<div class="seg" role="tablist">${opts.map((o) => `<button data-act="seg" data-k="${key}" data-v="${esc(o)}" class="${S.f[key] === o ? 'on' : ''}">${esc(o)}</button>`).join('')}</div>`;
  const meter = (pct, cls = '') => `<div class="meter ${cls}" role="meter" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
  const table = (cols, rows, opts = {}) => `<div class="tbl-wrap"><table class="tbl stack"><thead><tr>${cols.map((c) => `<th class="${c.r ? 'r' : ''}">${c.h}</th>`).join('')}</tr></thead><tbody ${opts.bodyId ? `id="${opts.bodyId}"` : ''}>${rows || ''}</tbody></table></div>`;
  const tr = (cols, cells, attrs = '') => `<tr ${attrs}>${cells.map((c, i) => `<td class="${i === 0 ? 'lead' : ''} ${cols[i].r ? 'r' : ''}" data-l="${esc(cols[i].h)}">${c}</td>`).join('')}</tr>`;
  const empty = (t) => `<div class="empty">${t}</div>`;
  const legend = (items) => `<div class="chart-legend">${items.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`;

  /* ---------------- Maps (Leaflet) ---------------- */
  function makeMap(host, center, zoom) {
    if (!host) return null;
    if (!window.L) { host.innerHTML = `<div class="map-fallback">${ic('pin', 'lg')}<div><b>Map unavailable offline</b><br><span class="subtle">Connect to the internet to load map tiles.</span></div></div>`; return null; }
    const m = L.map(host, { zoomControl: true, scrollWheelZoom: false, touchZoom: true }).setView(center, zoom);
    L.tileLayer(`https://{s}.basemaps.cartocdn.com/${isDark() ? 'dark_all' : 'rastertiles/voyager'}/{z}/{x}/{y}{r}.png`, { attribution: '&copy; OpenStreetMap &copy; CARTO', subdomains: 'abcd', maxZoom: 19 }).addTo(m);
    S.maps.push(m);
    setTimeout(() => m.invalidateSize(), 60);
    return m;
  }
  const STATUS_CLS = { 'On visit': 'visit', Travelling: 'travel', Idle: 'idle', Offline: 'off', 'In office': 'office' };
  const empIcon = (e, sel) => L.divIcon({ className: '', html: `<div class="pin s-${STATUS_CLS[e.status]} ${sel ? 'sel' : ''}">${e.initials}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] });
  const dealerIcon = () => L.divIcon({ className: '', html: '<div class="dpin"></div>', iconSize: [14, 14], iconAnchor: [7, 7] });

  /* ======================================================================
     PAGES
     ====================================================================== */
  const PAGES = {};

  /* ---------- HOME ---------- */
  PAGES.home = () => ({ Admin: homeManager, Manager: homeManager, Salesman: homeSalesman, Employee: homeEmployee, Customer: homeCustomer })[S.role]();

  const openClaims = () => D.CLAIMS.filter((c) => !['Resolved', 'Rejected'].includes(c.status));
  const todayAtt = (id) => D.ATTENDANCE.find((a) => a.empId === id && a.date === TODAY);
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

  function homeManager() {
    const open = D.OPPS.filter((o) => !o.stage.startsWith('Closed'));
    const won = D.OPPS.filter((o) => o.stage === 'Closed Won');
    const field = D.EMPLOYEES.filter((e) => e.field);
    const live = field.filter((e) => e.status !== 'Offline');
    const oc = openClaims();
    const breach = oc.filter((c) => c.sla < 0).length;
    const stages = D.OPP_STAGES.slice(0, 5);
    const claimMix = ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved', 'Rejected'].map((s, i) => ({ label: s, value: D.CLAIMS.filter((c) => c.status === s).length, color: `var(--s${i + 1})` }));
    const att = D.ATTENDANCE.filter((a) => a.date === TODAY);
    const attCount = (s) => att.filter((a) => a.status === s).length;
    const days = [...Array(14)].map((_, i) => D.daysAgo(13 - i));
    const areaRows = D.AREAS.map((a) => { const ds = D.DEALERS.filter((d) => d.area === a.id); const ytd = ds.reduce((s, d) => s + d.ytd, 0), tgt = ds.reduce((s, d) => s + d.target, 0); return { a, n: ds.length, ytd, pct: tgt ? (ytd / tgt) * 100 : 0 }; }).sort((x, y) => y.ytd - x.ytd).slice(0, 6);
    const html = `
      ${head('home', '', `${greet()}, ${esc(me().name.split(' ')[0])} · ${fdate(TODAY, 1)}`, 'Sales & Service Command Centre', `${sys('exportData') ? `<button class="btn" data-act="exportAll">${ic('download')}Export</button>` : ''}<button class="btn primary" data-act="quickCreate">${ic('plus')}New</button>`)}
      <div class="grid">
        ${kpi('Open pipeline', inr(open.reduce((s, o) => s + o.amount, 0)), '+12% vs Oct', 'up', 'chart', 's2')}
        ${kpi('Won this month', inr(won.reduce((s, o) => s + o.amount, 0)), `${won.length} deals`, 'up', 'rupee', 's2')}
        ${(() => { const active = D.CUSTOMERS.filter((c) => ['Customer', 'Loyal'].includes(c.stage)); const loyal = active.filter((c) => c.stage === 'Loyal').length; return kpi('Repeat business', Math.round((loyal / Math.max(1, active.length)) * 100) + '%', `${loyal} of ${active.length} accounts re-order`, 'up', 'refresh', 's2'); })()}
        ${kpi('Open warranty claims', oc.length, `${breach} past SLA`, breach ? 'down' : '', 'shield', 's2')}
        ${kpi('CSAT (Nov)', D.CSAT.trend[11] + '%', '+1 pt vs Oct', 'up', 'smile', 's2')}
        ${kpi('Field staff live', `${live.length}/${field.length}`, `${field.filter((e) => e.status === 'On visit').length} on dealer visits`, '', 'nav', 's2')}

        ${card('Open pipeline by division', '<div class="chart" id="chPipe"></div>', { span: 's8', icon: 'chart', right: '<a href="#/pipeline" class="btn sm ghost">Open pipeline ' + ic('chev', 'sm') + '</a>' })}
        ${card('Warranty claims by status', '<div class="chart" id="chClaims"></div>', { span: 's4', icon: 'shield' })}

        <section class="card s8"><div class="card-h">${ic('nav')}<h3>Field team — live location</h3><span class="live">LIVE</span><a href="#/tracking" class="btn sm ghost">Full tracking ${ic('chev', 'sm')}</a></div><div class="map" id="mapHome"></div></section>
        ${card('Today\'s attendance', `
          <div class="stat-row" style="margin-bottom:12px">
            <div><div class="k">Present</div><div class="v">${attCount('Present')}</div></div>
            <div><div class="k">Late</div><div class="v">${attCount('Late')}</div></div>
            <div><div class="k">Leave / absent</div><div class="v">${attCount('On leave') + attCount('Absent')}</div></div>
            <div><div class="k">Not punched</div><div class="v">${attCount('Not punched')}</div></div>
          </div>
          <div class="list" style="margin:0 -16px">${att.slice(0, 6).map((a) => { const e = emp(a.empId); return `<div class="li">${avatar(e.name, 'sm')}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${esc(a.mode)} · in ${fmin(a.in)}</div></div>${chip(a.status)}</div>`; }).join('')}</div>`, { span: 's4', icon: 'clock', right: '<a href="#/attendance" class="btn sm ghost">All</a>' })}

        ${card('Customer satisfaction (CSAT %) — last 12 months', '<div class="chart" id="chCsat"></div>', { span: 's6', icon: 'smile' })}
        ${card('Dealer visits completed — last 14 days', '<div class="chart" id="chVisits"></div>', { span: 's6', icon: 'pin' })}

        ${canRead('SHIPMENTS') ? card('Inbound shipments', `<div class="list">${(D.SHIPMENTS || []).filter((x) => x.stage !== 'Delivered').sort((a, b) => (a.eta || '').localeCompare(b.eta || '')).slice(0, 5).map((x) => `<a class="li click" href="#/shipments/${x.id}" style="color:inherit;text-decoration:none"><span class="obj-icon c" style="width:34px;height:34px">${ic('pkg', 'sm')}</span><div class="grow"><div class="t">${esc(prod(x.sku).name)} · ${x.qty} ${esc(x.unit)}</div><div class="s">${esc(x.origin)} → ${esc(x.port)} · ETA ${fdate(x.eta)}</div></div>${chip(x.stage, x.stage === 'At Port' || x.stage === 'Customs Cleared' ? 'warn' : 'info')}</a>`).join('') || empty('No inbound shipments')}</div>`, { span: 's6', icon: 'pkg', flush: true, right: '<a href="#/shipments" class="btn sm ghost">All</a>' }) : ''}
        ${canRead('QUOTES') ? card('Quotes awaiting approval', `<div class="list">${(D.QUOTES || []).filter((q) => q.status === 'Pending Approval').map((q) => `<a class="li click" href="#/quotes/${q.id}" style="color:inherit;text-decoration:none">${avatar(cust(q.customerId).name, 'sm')}<div class="grow"><div class="t">${q.id} · ${esc(cust(q.customerId).name)}</div><div class="s">${q.discountPct}% discount · by ${esc(emp(q.owner).name)}</div></div>${chip('Review')}</a>`).join('') || empty('Nothing waiting for approval')}</div>`, { span: 's6', icon: 'outcome', flush: true, right: '<a href="#/quotes" class="btn sm ghost">All quotes</a>' }) : ''}
        ${card('Area performance (YTD vs target)', table([{ h: 'Area' }, { h: 'Dealers', r: 1 }, { h: 'YTD sales', r: 1 }, { h: 'Achievement' }], areaRows.map((r) => tr([{ h: 'Area' }, { h: 'Dealers', r: 1 }, { h: 'YTD sales', r: 1 }, { h: 'Achievement' }], [`<b>${esc(r.a.name)}</b>`, r.n, `<span class="num">${inr(r.ytd)}</span>`, `<div style="display:flex;align-items:center;gap:8px;min-width:140px">${meter(r.pct, r.pct >= 80 ? 'good' : 'warn')}<span class="num">${Math.round(r.pct)}%</span></div>`], `class="click" data-go="#/dealers" data-area="${r.a.id}"`)).join('')), { span: 's6', icon: 'store', flush: true })}
        ${card('Recent activity', `<ul class="feed">${activityFeed().slice(0, 7).map((f) => `<li><span class="fi">${ic(f.icon)}</span><div><div>${f.text}</div><div class="subtle">${f.when}</div></div></li>`).join('')}</ul>`, { span: 's6', icon: 'refresh', flush: true })}
      </div>`;
    return {
      html,
      after() {
        const divs = D.DIVISIONS || [];
        Charts.bar($('#chPipe'), { labels: divs.map((d) => ({ 'Consumables & Spares': 'Consumables', 'Consumer Goods': 'Consumer', 'Electric Vehicles': 'EV', Machineries: 'Machinery' })[d.name] || d.name), values: divs.map((d) => open.filter((o) => prod(o.product).division === d.name).reduce((a, o) => a + o.amount, 0)), colors: divs.map((d) => `var(--${d.color})`), fmt: inr, title: 'Open pipeline by division' });
        void stages;
        Charts.donut($('#chClaims'), { items: claimMix, sub: 'claims', title: 'Claims by status' });
        Charts.line($('#chCsat'), { labels: D.CSAT.months, series: [{ name: 'CSAT', values: D.CSAT.trend, color: 'var(--brand)' }], min: 60, max: 100, fmt: (v) => Math.round(v) + '%', area: true });
        Charts.bar($('#chVisits'), { labels: days.map((d) => fdate(d)), values: days.map((d) => D.VISITS.filter((v) => v.date === d && v.status === 'Completed').length), color: 'var(--s1)', fmt: (v) => Math.round(v) + ' visits', axisFmt: (v) => Math.round(v) });
        const m = makeMap($('#mapHome'), [22.9, 87.6], 7);
        if (m) {
          const pts = [];
          D.EMPLOYEES.filter((e) => e.field).forEach((e) => { L.marker([e.lat, e.lng], { icon: empIcon(e) }).addTo(m).bindPopup(`<b>${esc(e.name)}</b><br>${esc(e.status)} · ${area(e.area).name}<br><span style="color:#888">ping ${e.lastPing} min ago</span>`); pts.push([e.lat, e.lng]); });
          m.fitBounds(pts, { padding: [30, 30] });
        }
      },
    };
  }

  function activityFeed() {
    const f = [];
    D.AUDIT.forEach((a) => f.push({ icon: a.level === 'warn' ? 'alert' : a.action.includes('backup') ? 'db' : a.action.includes('Checked in') ? 'pin' : 'check', text: `<b>${esc(a.user)}</b> ${esc(a.action)}`, when: `Today ${a.t.slice(0, 5)}` }));
    D.OUTCOMES.slice(0, 6).forEach((o) => f.push({ icon: 'outcome', text: `<b>${esc(emp(o.by).name)}</b> logged <b>${esc(o.result)}</b> with ${esc(cust(o.customerId).name)}`, when: fdate(o.date) }));
    return f;
  }

  function punchCard() {
    const a = todayAtt(me().id) || {};
    const inDone = a.in != null, outDone = a.out != null;
    return `<section class="card s12"><div class="punch">
      <div class="punch-ring">${ic(inDone && !outDone ? 'check' : 'clock')}</div>
      <div><div class="clock" id="liveClock">--:--:--</div>
        <div class="muted">${fdate(TODAY, 1)} · ${inDone ? `Punched in at <b>${fmin(a.in)}</b> (${esc(a.mode || 'Mobile GPS')})` : 'You have not punched in yet'}${outDone ? ` · out at <b>${fmin(a.out)}</b>` : ''}</div></div>
      ${outDone ? `<button class="btn" disabled>${ic('check')}Day complete</button>` : `<button class="btn ${inDone ? '' : 'primary'}" data-act="punch">${ic(inDone ? 'logout' : 'login')}${inDone ? 'Punch out' : 'Punch in'}</button>`}
    </div></section>`;
  }
  function startClock() {
    const tick = () => { const c = $('#liveClock'); if (c) c.textContent = new Date().toLocaleTimeString('en-IN', { hour12: false }); };
    tick(); S.timers.push(setInterval(tick, 1000));
  }

  function homeSalesman() {
    const u = me();
    const today = D.VISITS.filter((v) => v.empId === u.id && v.date === TODAY).sort((a, b) => a.planned.localeCompare(b.planned));
    const myOpps = D.OPPS.filter((o) => o.owner === u.id);
    const openOpps = myOpps.filter((o) => !o.stage.startsWith('Closed'));
    const target = 4500000, achieved = 3060000;
    const fups = D.OUTCOMES.filter((o) => o.by === u.id && o.next !== '—').sort((a, b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 5);
    const stages = D.OPP_STAGES.slice(0, 4);
    const html = `
      <div class="hero" style="margin-bottom:16px"><h2>${greet()}, ${esc(u.name.split(' ')[0])}</h2><p>${today.length} dealer visits planned today in ${esc(area(u.area).name)} · ${fdate(TODAY, 1)}</p>
        <div class="actions"><button class="btn primary" data-act="checkinNext">${ic('pin')}Check in to next visit</button><button class="btn" data-act="planVisit">${ic('plus')}Plan visit</button><button class="btn" data-act="logOutcome">${ic('outcome')}Log outcome</button></div></div>
      <div class="grid">
        ${punchCard()}
        ${kpi('Visits today', `${today.filter((v) => v.status === 'Completed').length}/${today.length}`, 'completed', '', 'pin')}
        ${kpi('Monthly target', Math.round((achieved / target) * 100) + '%', `${inr(achieved)} of ${inr(target)}`, 'up', 'rupee')}
        ${kpi('Open opportunities', inr(openOpps.reduce((s, o) => s + o.amount, 0)), `${openOpps.length} deals`, '', 'chart')}
        ${kpi('Follow-ups due', fups.filter((f) => f.nextDate <= TODAY).length, 'today or overdue', fups.some((f) => f.nextDate < TODAY) ? 'down' : '', 'clock')}

        <section class="card s7"><div class="card-h">${ic('route')}<h3>Today's route plan</h3><a href="#/visits" class="btn sm ghost">All visits</a></div>
          <div class="list">${today.map((v) => visitRow(v, true)).join('') || empty('No visits planned')}</div></section>
        <section class="card s5"><div class="card-h">${ic('nav')}<h3>My route on map</h3><span class="live">GPS ON</span></div><div class="map" id="mapRoute" style="height:330px"></div></section>

        ${card('My pipeline by stage', '<div class="chart" id="chMyPipe"></div>', { span: 's6', icon: 'chart' })}
        ${card('Follow-ups', `<div class="list">${fups.map((o) => `<div class="li click" data-go="#/customers/${o.customerId}">${avatar(cust(o.customerId).name, 'sm')}<div class="grow"><div class="t">${esc(o.next)}</div><div class="s">${esc(cust(o.customerId).name)} · after ${esc(o.result)}</div></div>${chip(o.nextDate < TODAY ? 'Overdue' : o.nextDate === TODAY ? 'Due soon' : fdate(o.nextDate), o.nextDate < TODAY ? 'bad' : o.nextDate === TODAY ? 'warn' : '')}</div>`).join('') || empty('No follow-ups')}</div>`, { span: 's6', icon: 'clock', flush: true })}
      </div>`;
    return {
      html,
      after() {
        startClock();
        Charts.bar($('#chMyPipe'), { labels: stages, values: stages.map((s) => myOpps.filter((o) => o.stage === s).reduce((a, o) => a + o.amount, 0)), fmt: inr, color: 'var(--brand)' });
        const m = makeMap($('#mapRoute'), [u.lat, u.lng], 12);
        if (m) {
          const trail = D.TRAILS[u.id];
          L.polyline(trail, { color: '#d71920', weight: 3, opacity: 0.8 }).addTo(m);
          L.marker([u.lat, u.lng], { icon: empIcon(u) }).addTo(m).bindPopup('You are here');
          const pts = [...trail];
          today.forEach((v, i) => { const d = dealer(v.dealerId); pts.push([d.lat, d.lng]); L.marker([d.lat, d.lng], { icon: dealerIcon() }).addTo(m).bindPopup(`<b>${i + 1}. ${esc(d.name)}</b><br>${v.planned} · ${esc(v.status)}`); });
          m.fitBounds(pts, { padding: [24, 24] });
        }
      },
    };
  }

  function visitRow(v, actions) {
    const d = dealer(v.dealerId);
    const btn = !actions ? '' : v.status === 'Planned' ? `<button class="btn sm primary" data-act="checkin" data-id="${v.id}">${ic('login', 'sm')}Check in</button>` : v.status === 'In progress' ? `<button class="btn sm" data-act="checkout" data-id="${v.id}">${ic('logout', 'sm')}Check out</button>` : '';
    return `<div class="li"><div class="obj-icon ${v.status === 'Completed' ? 'g' : v.status === 'In progress' ? 'o' : 'c'}" style="width:34px;height:34px">${ic('store', 'sm')}</div>
      <div class="grow"><div class="t">${esc(d.name)}</div><div class="s">${v.planned} · ${esc(v.purpose)}${v.checkIn ? ` · in ${v.checkIn}` : ''}${v.checkOut ? ` · out ${v.checkOut}` : ''}</div></div>
      ${v.gps === 'Verified' ? `<span class="chip good" title="GPS verified within ${v.distance} m">${ic('pin')}${v.distance} m</span>` : ''}${chip(v.status)}${btn}</div>`;
  }

  function homeEmployee() {
    const u = me();
    const queue = openClaims().sort((a, b) => a.sla - b.sla);
    const tasks = D.ACTIVITIES.filter((a) => a.owner === u.id).sort((a, b) => a.due.localeCompare(b.due));
    const weeks = ['W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46', 'W47'];
    const resolvedPerWeek = [9, 12, 10, 14, 11, 15, 13, 16];
    const office = D.EMPLOYEES.filter((e) => !e.field);
    const cols = [{ h: 'Claim' }, { h: 'Customer' }, { h: 'Issue' }, { h: 'Status' }, { h: 'SLA', r: 1 }];
    const html = `
      <div class="hero" style="margin-bottom:16px"><h2>${greet()}, ${esc(u.name.split(' ')[0])}</h2><p>${esc(u.designation)} · ${queue.length} open warranty claims · ${tasks.filter((t) => t.status !== 'Done').length} tasks pending</p>
        <div class="actions"><a class="btn primary" href="#/warranty">${ic('shield')}Open claim queue</a><button class="btn" data-act="newActivity">${ic('plus')}Log activity</button></div></div>
      <div class="grid">
        ${punchCard()}
        ${kpi('Open claims', queue.length, `${queue.filter((c) => c.priority === 'High').length} high priority`, '', 'shield')}
        ${kpi('Past SLA', queue.filter((c) => c.sla < 0).length, 'needs escalation', queue.some((c) => c.sla < 0) ? 'down' : '', 'alert')}
        ${kpi('Avg resolution', '4.6 days', '−0.8 days vs Oct', 'up', 'clock')}
        ${kpi('Warranty CSAT', '81%', '+3 pts vs Oct', 'up', 'smile')}
        ${card('Warranty queue (by SLA)', table(cols, queue.slice(0, 8).map((c) => tr(cols, [`<b>${c.id}</b><div class="subtle">${esc(prod(c.sku).name)}</div>`, esc(cust(c.customerId).name), esc(c.issue), chip(c.status), slaChip(c.sla)], `class="click" data-go="#/warranty/${c.id}"`)).join('')), { span: 's7', icon: 'shield', flush: true })}
        ${card('My tasks', `<div class="list">${tasks.map(taskRow).join('') || empty('No tasks')}</div>`, { span: 's5', icon: 'clip', flush: true, right: `<button class="btn sm" data-act="newActivity">${ic('plus', 'sm')}Add</button>` })}
        ${card('Claims resolved per week', '<div class="chart" id="chRes"></div>', { span: 's6', icon: 'check' })}
        ${card('In office today', `<div class="list">${office.map((e) => { const a = todayAtt(e.id) || {}; return `<div class="li">${avatar(e.name, 'sm')}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${esc(e.designation)}</div></div><span class="subtle num">${fmin(a.in)}</span>${chip(a.status || '—')}</div>`; }).join('')}</div>`, { span: 's6', icon: 'users', flush: true })}
      </div>`;
    return { html, after() { startClock(); Charts.bar($('#chRes'), { labels: weeks, values: resolvedPerWeek, color: 'var(--s3)', fmt: (v) => Math.round(v) + ' claims', axisFmt: (v) => Math.round(v) }); } };
  }
  const slaChip = (d) => d < 0 ? chip(`${-d}d over`, 'bad') : d <= 1 ? chip(`${d}d left`, 'warn') : `<span class="num muted">${d}d left</span>`;
  const taskRow = (t) => `<div class="li"><input type="checkbox" ${t.status === 'Done' ? 'checked' : ''} data-act="actToggle" data-id="${t.id}" aria-label="Mark done" style="width:18px;height:18px;accent-color:var(--brand)"><div class="grow"><div class="t" style="${t.status === 'Done' ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(t.title)}</div><div class="s">${esc(t.type)} · due ${fdate(t.due)} ${t.time}</div></div>${chip(t.priority)}</div>`;

  function homeCustomer() {
    const c = D.PORTAL_CUSTOMER;
    const myClaims = D.CLAIMS.filter((x) => x.customerId === c.id);
    const latest = myClaims[0];
    const near = dealer('D2002');
    const html = `
      <div class="hero" style="margin-bottom:16px"><h2>Welcome back, ${esc(c.name.split(' ')[0])}</h2><p>Customer ID ${c.id} · ${D.REGISTERED.length} registered products · ${myClaims.filter((x) => !['Resolved', 'Rejected'].includes(x.status)).length} open claim</p>
        <div class="actions"><button class="btn primary" data-act="newClaim">${ic('shield')}Raise warranty claim</button><a class="btn" href="#/csat">${ic('smile')}Rate our service</a></div></div>
      <div class="qa" style="margin-bottom:16px">
        <button class="qa-btn" data-act="newClaim"><span class="obj-icon o">${ic('shield')}</span>Raise claim</button>
        <a class="qa-btn" href="#/warranty"><span class="obj-icon b">${ic('clock')}</span>Track claims</a>
        <a class="qa-btn" href="#/dealers"><span class="obj-icon y">${ic('store')}</span>Find a dealer</a>
        <a class="qa-btn" href="#/csat"><span class="obj-icon g">${ic('star')}</span>Give feedback</a>
      </div>
      <div class="grid">
        ${card('My products & warranty', `<div class="list">${D.REGISTERED.map((r) => { const p = prod(r.sku); const end = new Date(r.purchased); end.setMonth(end.getMonth() + p.warrantyMonths); const left = Math.round((end - D.TODAY) / 864e5); const pct = (left / (p.warrantyMonths * 30.4)) * 100; return `<div class="li"><div class="obj-icon ${p.line === 'Electric Vehicles' ? 'b' : 'g'}" style="width:38px;height:38px">${ic('pkg')}</div><div class="grow"><div class="t">${esc(p.name)}</div><div class="s">S/N ${r.serial} · bought ${fdate(r.purchased, 1)}</div><div style="display:flex;gap:8px;align-items:center;margin-top:6px">${meter(pct, left > 60 ? 'good' : 'warn')}<span class="subtle nowrap">${left > 0 ? Math.round(left / 30) + ' mo left' : 'Expired'}</span></div></div>${left > 0 ? `<button class="btn sm" data-act="newClaim" data-reg="${r.id}">Claim</button>` : chip('Expired')}</div>`; }).join('')}</div>`, { span: 's7', icon: 'pkg', flush: true })}
        ${card('Latest claim', latest ? `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px"><div><b>${latest.id}</b><div class="subtle">${esc(prod(latest.sku).name)} · ${esc(latest.issue)}</div></div>${chip(latest.status)}</div>${claimTimeline(latest)}` : empty('No claims yet'), { span: 's5', icon: 'shield', right: '<a class="btn sm ghost" href="#/warranty">All claims</a>' })}
        ${card('Your nearest dealer', `<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">${avatar(near.name, 'lg')}<div><b style="font-size:16px">${esc(near.name)}</b><div class="muted">${esc(near.address)}</div><div class="subtle">Owner: ${esc(near.owner)} · ${stars(near.rating)} ${near.rating}</div></div></div><div class="actions"><a class="btn sm" href="tel:${esc(near.phone.replace(/\s/g, ''))}">${ic('phone', 'sm')}${esc(near.phone)}</a><button class="btn sm" data-act="dealer" data-id="${near.id}">${ic('pin', 'sm')}View details</button></div>`, { span: 's6', icon: 'store' })}
        ${card('Need help?', `<div class="list" style="margin:0 -16px"><div class="li">${ic('mail')}<div class="grow"><div class="t">sales@ngageimpex.com</div><div class="s">Replies within 1 business day</div></div></div><div class="li">${ic('pin')}<div class="grow"><div class="t">Branch Office, Kolkata</div><div class="s">G-6 Tagore Park, Kolkata 700039</div></div></div><div class="li">${ic('msg')}<div class="grow"><div class="t">WhatsApp support</div><div class="s">Send your claim ID for instant status</div></div></div></div>`, { span: 's6', icon: 'msg' })}
      </div>`;
    return { html };
  }
  function claimTimeline(c) {
    const flow = ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved'];
    const doneMap = Object.fromEntries(c.timeline.map((t) => [t.status, t]));
    const rejected = c.status === 'Rejected';
    const steps = rejected ? [...c.timeline.map((t) => t.status)] : flow;
    return `<ul class="tl">${steps.map((s) => { const t = doneMap[s]; const cls = s === 'Rejected' ? 'rej' : s === c.status ? 'cur' : t ? 'done' : ''; return `<li class="${cls}"><div class="t">${esc(s)}</div><div class="subtle">${t ? `${fdate(t.at, 1)} · ${esc(t.by)}` : 'Pending'}</div>${t && t.note ? `<div class="muted" style="font-size:13px">${esc(t.note)}</div>` : ''}</li>`; }).join('')}</ul>`;
  }

  /* ---------- CUSTOMERS ---------- */
  const CUST_COLS = [{ h: 'Customer' }, { h: 'Type' }, { h: 'Area' }, { h: 'Owner' }, { h: 'Stage' }, { h: 'Lifetime value', r: 1 }, { h: 'CSAT' }, { h: 'Health' }];
  function custList() {
    const f = S.f, q = f.custQ.toLowerCase();
    return D.CUSTOMERS.filter((c) => (S.role !== 'Salesman' || c.owner === me().id) && (f.custType === 'All' || c.type === f.custType) && (!f.custArea || c.area === f.custArea) && (!f.custHealth || c.health === f.custHealth) && (!q || (c.name + c.contact + c.industry + c.phone).toLowerCase().includes(q)));
  }
  const custRows = (list) => list.map((c) => tr(CUST_COLS, [`<div class="cell-main">${avatar(c.name, 'sm')}<div><b>${esc(c.name)}</b><span class="subtle">${esc(c.industry)} · ${esc(c.contact)}</span></div></div>`, esc(c.type), esc(area(c.area).name), esc(emp(c.owner).name), chip(c.stage), `<span class="num">${inr(c.ltv)}</span>`, `${stars(c.csat)} <span class="subtle">${c.csat}</span>`, chip(c.health)], `class="click" data-go="#/customers/${c.id}"`)).join('') || `<tr><td colspan="8">${empty('No customers match these filters')}</td></tr>`;
  PAGES.customers = (id) => {
    if (id) return customerRecord(id);
    const list = custList();
    const html = `
      ${head('users', 'b', S.role === 'Salesman' ? 'My accounts' : 'Customer Management', 'Customers', `${sys('exportData') ? `<button class="btn" data-act="export" data-what="customers">${ic('download')}Export</button>` : ''}<button class="btn primary" data-act="newCustomer">${ic('plus')}New customer</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('Total accounts', D.CUSTOMERS.length, '', '', 'users')}
        ${kpi('Business (B2B)', D.CUSTOMERS.filter((c) => c.type === 'Business').length, '', '', 'store')}
        ${kpi('At risk', D.CUSTOMERS.filter((c) => c.health === 'At risk').length, 'CSAT < 3.5 or open escalations', 'down', 'alert')}
        ${kpi('Avg CSAT', (D.CUSTOMERS.reduce((s, c) => s + c.csat, 0) / D.CUSTOMERS.length).toFixed(1) + ' / 5', '', '', 'smile')}
      </div>
      <div class="toolbar">
        <input class="input" style="flex:1;min-width:200px" placeholder="Search name, contact, industry, phone…" data-f="custQ" value="${esc(S.f.custQ)}">
        ${seg('custType', ['All', 'Business', 'Retail'])}
        <select class="input" data-f="custArea"><option value="">All areas</option>${D.AREAS.map((a) => `<option value="${a.id}" ${S.f.custArea === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
        <select class="input" data-f="custHealth"><option value="">Any health</option>${['Healthy', 'At risk', 'New'].map((h) => `<option ${S.f.custHealth === h ? 'selected' : ''}>${h}</option>`).join('')}</select>
      </div>
      <section class="card"><div class="card-h"><h3><span id="custCount">${list.length}</span> customers</h3></div><div class="card-b flush">${table(CUST_COLS, custRows(list), { bodyId: 'custBody' })}</div></section>`;
    return { html, refresh() { const l = custList(); $('#custBody').innerHTML = custRows(l); $('#custCount').textContent = l.length; } };
  };

  function customerRecord(id) {
    const c = cust(id);
    if (!c.id) return { html: empty('Customer not found') };
    const opps = D.OPPS.filter((o) => o.customerId === id);
    const claims = D.CLAIMS.filter((x) => x.customerId === id);
    const outs = D.OUTCOMES.filter((o) => o.customerId === id);
    const stages = ['Lead', 'Prospect', 'Negotiation', 'Customer', 'Loyal'];
    const si = stages.indexOf(c.stage);
    const fields = [['Account name', c.name], ['Primary contact', c.contact], ['Phone', c.phone], ['Email', c.email], ['Industry', c.industry], ['Area', area(c.area).name + ', ' + area(c.area).state], ['GSTIN', c.gst || '—'], ['Product lines', c.lines.join(', ')], ['Account owner', emp(c.owner).name], ['Customer since', c.since]];
    const oCols = [{ h: 'Opportunity' }, { h: 'Stage' }, { h: 'Amount', r: 1 }, { h: 'Close' }];
    const html = `
      ${head('users', 'b', `Customer · ${esc(c.type)}`, esc(c.name), `<button class="btn" data-act="editCustomer" data-id="${c.id}">${ic('user')}Edit</button><button class="btn" data-act="logOutcome" data-cust="${c.id}">${ic('outcome')}Log outcome</button><button class="btn" data-act="newClaim" data-cust="${c.id}">${ic('shield')}New claim</button><a class="btn primary" href="#/customers">${ic('users')}All customers</a>`)}
      <div class="grid">
        <section class="card s12"><div class="card-b" style="padding-top:16px"><div class="path">${stages.map((s, i) => `<button class="step ${i < si ? 'done' : i === si ? 'cur' : ''}" data-act="setStage" data-id="${c.id}" data-v="${s}" title="Mark stage as ${s}" style="border:0;cursor:pointer;font:inherit;font-weight:600">${s}</button>`).join('')}</div><div class="subtle" style="margin-top:6px">Click a stage to update the customer lifecycle.</div></div>
          <div class="highlights">${[['Lifetime value', inrFull(c.ltv)], ['Open pipeline', inr(opps.filter((o) => !o.stage.startsWith('Closed')).reduce((s, o) => s + o.amount, 0))], ['Open claims', claims.filter((x) => !['Resolved', 'Rejected'].includes(x.status)).length], ['CSAT', `${stars(c.csat)} ${c.csat}`], ['Health', chip(c.health)], ['Owner', esc(emp(c.owner).name)]].map(([k, v]) => `<div class="f"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div></section>
        ${card('Details', `<div class="fields">${fields.map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${esc(v)}</div></div>`).join('')}</div>`, { span: 's8', icon: 'user' })}
        ${card('Activity timeline', `<ul class="tl">${[...outs.map((o) => ({ d: o.date, t: `${o.type}: ${o.result}`, s: `${emp(o.by).name}${o.value ? ' · ' + inr(o.value) : ''} — ${o.note}` })), ...claims.map((x) => ({ d: x.raised, t: `Warranty claim ${x.id}`, s: `${x.issue} · ${x.status}` }))].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8).map((e, i) => `<li class="${i === 0 ? 'cur' : 'done'}"><div class="t">${esc(e.t)}</div><div class="subtle">${fdate(e.d, 1)}</div><div class="muted" style="font-size:13px">${esc(e.s)}</div></li>`).join('') || '<li>No activity yet</li>'}</ul>`, { span: 's4', icon: 'clock' })}
        ${card(`Opportunities (${opps.length})`, table(oCols, opps.map((o) => tr(oCols, [esc(o.name), chip(o.stage), `<span class="num">${inr(o.amount)}</span>`, fdate(o.close, 1)])).join('') || `<tr><td colspan="4">${empty('None')}</td></tr>`), { span: 's6', icon: 'chart', flush: true })}
        ${card(`Warranty claims (${claims.length})`, `<div class="list">${claims.map((x) => `<div class="li click" data-go="#/warranty/${x.id}"><div class="grow"><div class="t">${x.id} · ${esc(x.issue)}</div><div class="s">${esc(prod(x.sku).name)} · raised ${fdate(x.raised)}</div></div>${chip(x.status)}</div>`).join('') || empty('No claims')}</div>`, { span: 's6', icon: 'shield', flush: true })}
      </div>`;
    return { html };
  }

  /* ---------- PIPELINE (CRM) ---------- */
  PAGES.pipeline = () => {
    const opps = D.OPPS.filter((o) => S.role !== 'Salesman' || o.owner === me().id);
    const open = opps.filter((o) => !o.stage.startsWith('Closed'));
    const won = opps.filter((o) => o.stage === 'Closed Won'), lost = opps.filter((o) => o.stage === 'Closed Lost');
    const weighted = open.reduce((s, o) => s + (o.amount * o.prob) / 100, 0);
    const html = `
      ${head('chart', 'v', 'CRM', 'Opportunity pipeline', `<button class="btn primary" data-act="newOpp">${ic('plus')}New opportunity</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('Open pipeline', inr(open.reduce((s, o) => s + o.amount, 0)), `${open.length} opportunities`, '', 'chart')}
        ${kpi('Weighted forecast', inr(weighted), 'probability-adjusted', '', 'rupee')}
        ${kpi('Win rate', Math.round((won.length / Math.max(1, won.length + lost.length)) * 100) + '%', 'last 90 days', 'up', 'check')}
        ${kpi('Avg deal size', inr(opps.reduce((s, o) => s + o.amount, 0) / Math.max(1, opps.length)), '', '', 'pkg')}
      </div>
      <p class="subtle" style="margin:0 0 8px">Tap a card to edit it, or drag it to another stage. Probability updates automatically.</p>
      <div class="kanban">${D.OPP_STAGES.map((s) => { const items = opps.filter((o) => o.stage === s); return `<div class="kcol" data-drop="opp" data-stage="${s}"><div class="kcol-h">${s}<span>${items.length} · ${inr(items.reduce((a, o) => a + o.amount, 0))}</span></div>${items.map((o) => `<div class="kcard" draggable="true" data-drag="${o.id}" data-act="editOpp" data-id="${o.id}" title="Tap to edit · drag to move"><div class="t">${esc(o.name)}</div><div class="m"><span>${esc(cust(o.customerId).name)}</span></div><div class="m" style="margin-top:6px"><b class="num" style="color:var(--ink)">${inr(o.amount)}</b><span>${o.prob}% · ${fdate(o.close)}</span></div><div class="m" style="margin-top:6px"><span>${avatar(emp(o.owner).name, 'sm')}</span><a href="#/customers/${o.customerId}">Account ${ic('chev', 'sm')}</a></div></div>`).join('')}</div>`; }).join('')}</div>`;
    return { html };
  };

  /* ---------- OUTCOMES ---------- */
  const OUT_COLS = [{ h: 'Date' }, { h: 'Customer' }, { h: 'Channel' }, { h: 'Outcome' }, { h: 'Value', r: 1 }, { h: 'Next action' }, { h: 'By' }];
  function outList() { return D.OUTCOMES.filter((o) => (S.role !== 'Salesman' || o.by === me().id) && (S.f.outResult === 'All' || o.result === S.f.outResult)); }
  const outRows = (l) => l.map((o) => tr(OUT_COLS, [`<b>${fdate(o.date)}</b>`, `<a href="#/customers/${o.customerId}">${esc(cust(o.customerId).name)}</a>`, esc(o.type), chip(o.result), o.value ? `<span class="num">${inr(o.value)}</span>` : '—', `${esc(o.next)}${o.next !== '—' ? `<div class="subtle">${fdate(o.nextDate)}</div>` : ''}`, esc(emp(o.by).name)])).join('') || `<tr><td colspan="7">${empty('No records')}</td></tr>`;
  PAGES.outcomes = () => {
    const all = D.OUTCOMES.filter((o) => S.role !== 'Salesman' || o.by === me().id);
    const won = all.filter((o) => o.result === 'Order Won');
    const results = ['Order Won', 'Quotation Sent', 'Follow-up Scheduled', 'Payment Collected', 'Issue Resolved', 'Not Interested'];
    const chans = ['Visit', 'Call', 'Demo', 'Email', 'WhatsApp'];
    const html = `
      ${head('outcome', 'g', 'Customer outcome records', 'Outcomes', `${sys('exportData') ? `<button class="btn" data-act="export" data-what="outcomes">${ic('download')}Export</button>` : ''}<button class="btn primary" data-act="logOutcome">${ic('plus')}Log outcome</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('Interactions (30 days)', all.length, '', '', 'outcome')}
        ${kpi('Orders won', won.length, inr(won.reduce((s, o) => s + o.value, 0)), 'up', 'rupee')}
        ${kpi('Conversion rate', Math.round((won.length / Math.max(1, all.length)) * 100) + '%', 'interaction → order', '', 'chart')}
        ${kpi('Follow-ups overdue', all.filter((o) => o.next !== '—' && o.nextDate < TODAY).length, '', 'down', 'clock')}
        ${card('Outcome mix', '<div class="chart" id="chOutMix"></div>', { span: 's5', icon: 'outcome' })}
        ${card('Interactions by channel', '<div class="chart" id="chOutCh"></div>', { span: 's7', icon: 'chart' })}
      </div>
      <div class="toolbar">${seg('outResult', ['All', ...results])}</div>
      <section class="card"><div class="card-b flush">${table(OUT_COLS, outRows(outList()), { bodyId: 'outBody' })}</div></section>`;
    return {
      html,
      refresh() { $('#outBody').innerHTML = outRows(outList()); },
      after() {
        Charts.donut($('#chOutMix'), { items: results.map((r, i) => ({ label: r, value: all.filter((o) => o.result === r).length, color: `var(--s${i + 1})` })), sub: 'records' });
        Charts.bar($('#chOutCh'), { labels: chans, values: chans.map((c) => all.filter((o) => o.type === c).length), color: 'var(--s1)', fmt: (v) => Math.round(v) + ' interactions', axisFmt: (v) => Math.round(v) });
      },
    };
  };

  /* ---------- WARRANTY ---------- */
  const CLAIM_COLS = [{ h: 'Claim' }, { h: 'Customer' }, { h: 'Product' }, { h: 'Issue' }, { h: 'Raised' }, { h: 'Priority' }, { h: 'Status' }, { h: 'SLA', r: 1 }, { h: 'Assigned to' }];
  function claimList() {
    const st = S.f.claimStatus;
    return D.CLAIMS.filter((c) => (isStaff() || c.customerId === D.PORTAL_CUSTOMER.id) && (st === 'All' || (st === 'Open' ? !['Resolved', 'Rejected'].includes(c.status) : c.status === st)));
  }
  const claimRows = (l) => l.map((c) => tr(CLAIM_COLS, [`<b>${c.id}</b>`, esc(cust(c.customerId).name), `${esc(prod(c.sku).name)}<div class="subtle">S/N ${c.serial}</div>`, esc(c.issue), fdate(c.raised), chip(c.priority), chip(c.status), ['Resolved', 'Rejected'].includes(c.status) ? '—' : slaChip(c.sla), esc(emp(c.assignedTo).name)], `class="click" data-go="#/warranty/${c.id}"`)).join('') || `<tr><td colspan="9">${empty('No claims in this view')}</td></tr>`;
  PAGES.warranty = (id) => {
    if (id) return claimDetail(id);
    if (!isStaff()) {
      const mine = D.CLAIMS.filter((c) => c.customerId === D.PORTAL_CUSTOMER.id);
      return { html: `${head('shield', 'o', 'Warranty', 'My warranty claims', `<button class="btn primary" data-act="newClaim">${ic('plus')}Raise a claim</button>`)}
        <div class="grid">${mine.map((c) => card(`${c.id} · ${esc(c.issue)}`, `<div class="muted" style="margin-bottom:10px">${esc(prod(c.sku).name)} · S/N ${c.serial} · raised ${fdate(c.raised, 1)}</div>${claimTimeline(c)}`, { span: 's4', icon: 'shield', right: chip(c.status), foot: `<a href="#/warranty/${c.id}">View details ${ic('chev', 'sm')}</a>` })).join('') || card('No claims', empty('You have not raised any claims.'))}</div>` };
    }
    const oc = openClaims();
    const html = `
      ${head('shield', 'o', 'Service', 'Warranty claims', `${sys('exportData') ? `<button class="btn" data-act="export" data-what="claims">${ic('download')}Export</button>` : ''}<button class="btn primary" data-act="newClaim">${ic('plus')}New claim</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('Open claims', oc.length, `${oc.filter((c) => c.priority === 'High').length} high priority`, '', 'shield')}
        ${kpi('Past SLA', oc.filter((c) => c.sla < 0).length, 'SLA = 5 working days', 'down', 'alert')}
        ${kpi('Approval rate', Math.round((D.CLAIMS.filter((c) => c.status !== 'Rejected').length / D.CLAIMS.length) * 100) + '%', '', '', 'check')}
        ${kpi('Avg resolution', '4.6 days', '−0.8 days vs Oct', 'up', 'clock')}
        ${card('Claims by product line', '<div class="chart" id="chClaimLine"></div>', { span: 's12', icon: 'pkg' })}
      </div>
      <div class="toolbar">${seg('claimStatus', ['Open', 'All', 'Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved', 'Rejected'])}</div>
      <section class="card"><div class="card-b flush">${table(CLAIM_COLS, claimRows(claimList()), { bodyId: 'claimBody' })}</div></section>`;
    return {
      html,
      refresh() { $('#claimBody').innerHTML = claimRows(claimList()); },
      after() { const lines = D.PRODUCT_LINES.filter((l) => D.CLAIMS.some((c) => prod(c.sku).line === l)); Charts.bar($('#chClaimLine'), { labels: lines, values: lines.map((l) => D.CLAIMS.filter((c) => prod(c.sku).line === l).length), color: 'var(--orange)', height: 200, fmt: (v) => Math.round(v) + ' claims', axisFmt: (v) => Math.round(v) }); },
    };
  };
  function claimDetail(id) {
    const c = D.CLAIMS.find((x) => x.id === id);
    if (!c || (!isStaff() && c.customerId !== D.PORTAL_CUSTOMER.id)) return { html: empty('Claim not found') };
    const p = prod(c.sku), d = dealer(c.dealerId);
    const next = { Submitted: ['Under Review', 'Start review'], 'Under Review': ['Approved', 'Approve claim'], Approved: ['Technician Assigned', 'Assign technician'], 'Technician Assigned': ['Resolved', 'Mark resolved'] }[c.status];
    const staffActions = isStaff() && next ? `${c.status !== 'Technician Assigned' ? `<button class="btn" data-act="claimAdvance" data-id="${c.id}" data-to="Rejected">${ic('x')}Reject</button>` : ''}<button class="btn primary" data-act="claimAdvance" data-id="${c.id}" data-to="${next[0]}">${ic('check')}${next[1]}</button>` : '';
    const flow = ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved'];
    const si = flow.indexOf(c.status);
    const fields = [['Customer', `<a href="${isStaff() ? '#/customers/' + c.customerId : '#/home'}">${esc(cust(c.customerId).name)}</a>`], ['Product', esc(p.name)], ['Serial number', c.serial], ['Product line', esc(p.line)], ['Warranty period', p.warrantyMonths + ' months'], ['Issue', esc(c.issue)], ['Priority', chip(c.priority)], ['Raised on', fdate(c.raised, 1)], ['Selling dealer', esc(d.name)], ['Assigned coordinator', esc(emp(c.assignedTo).name)]];
    const html = `
      ${head('shield', 'o', 'Warranty claim', `${c.id} · ${esc(c.issue)}`, `${staffActions}<a class="btn" href="#/warranty">Back</a>`)}
      <div class="grid">
        <section class="card s12"><div class="card-b" style="padding-top:16px"><div class="path">${(c.status === 'Rejected' ? ['Submitted', 'Under Review', 'Rejected'] : flow).map((s, i) => `<div class="step ${c.status === 'Rejected' ? (s === 'Rejected' ? 'cur' : 'done') : i < si ? 'done' : i === si ? 'cur' : ''}">${s}</div>`).join('')}</div></div></section>
        ${card('Claim details', `<div class="fields">${fields.map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${v}</div></div>`).join('')}</div><h4 style="margin:16px 0 6px">Description</h4><p class="muted" style="margin:0">${esc(c.description)}</p><h4 style="margin:16px 0 6px">Attachments</h4><div class="actions">${(c.attachments || ['unit_photo_1.jpg', 'invoice.pdf']).map((n) => `<span class="chip">${ic('camera')}${esc(n)}</span>`).join('') || '<span class="subtle">No attachments</span>'}</div>`, { span: 's8', icon: 'clip' })}
        ${card('Status history', claimTimeline(c), { span: 's4', icon: 'clock', right: chip(c.status) })}
      </div>`;
    return { html };
  }

  /* ---------- DEALERS & AREAS ---------- */
  const DEALER_COLS = [{ h: 'Dealer' }, { h: 'Area' }, { h: 'Line' }, { h: 'Tier' }, { h: 'YTD vs target' }, { h: 'Last visit' }, { h: 'Sales rep' }, { h: 'Phone' }];
  function dealerList() { return D.DEALERS.filter((d) => !S.f.dealerArea || d.area === S.f.dealerArea); }
  const dealerRows = (l) => l.map((d) => { const pct = d.target ? (d.ytd / d.target) * 100 : 0; return tr(DEALER_COLS, [`<div class="cell-main">${avatar(d.name, 'sm')}<div><b>${esc(d.name)}</b><span class="subtle">${esc(d.owner)} · since ${d.since}</span></div></div>`, esc(area(d.area).name), esc(d.line), `<span class="tier ${d.tier}">${d.tier}</span>`, `<div style="display:flex;align-items:center;gap:8px;min-width:150px">${meter(pct, pct >= 80 ? 'good' : 'warn')}<span class="num subtle nowrap">${inr(d.ytd)}</span></div>`, fdate(d.lastVisit), esc(emp(d.assignedTo).name), `<span class="nowrap">${esc(d.phone)}</span>`], `class="click" data-act="dealer" data-id="${d.id}"`); }).join('');
  PAGES.dealers = () => {
    const staff = isStaff();
    const l = dealerList();
    const chips = `<div class="chips-row"><button class="area-chip ${!S.f.dealerArea ? 'on' : ''}" data-act="area" data-id=""><b>All areas</b><span>${D.DEALERS.length} dealers</span></button>${D.AREAS.map((a) => `<button class="area-chip ${S.f.dealerArea === a.id ? 'on' : ''}" data-act="area" data-id="${a.id}"><b>${esc(a.name)}</b><span>${D.DEALERS.filter((d) => d.area === a.id).length} dealers · ${a.state}</span></button>`).join('')}</div>`;
    const html = `
      ${head('store', 'y', staff ? 'Dealer network' : 'Customer support', staff ? 'Dealers & areas' : 'Find an authorised dealer', staff ? `${sys('exportData') ? `<button class="btn" data-act="export" data-what="dealers">${ic('download')}Export</button>` : ''}${isMgr() ? `<button class="btn primary" data-act="newDealer">${ic('plus')}New dealer</button>` : ''}` : '')}
      ${chips}
      <div class="grid">
        <section class="card ${staff ? 's12' : 's7'}"><div class="card-h">${ic('pin')}<h3>${S.f.dealerArea ? esc(area(S.f.dealerArea).name) : 'All areas'} — ${l.length} dealers</h3>${staff ? legend([['Dealer location', 'var(--brand)']]) : ''}</div><div class="map" id="mapDealers"></div></section>
        ${staff ? `<section class="card s12"><div class="card-b flush">${table(DEALER_COLS, dealerRows(l))}</div></section>`
          : `<section class="card s5"><div class="card-h">${ic('store')}<h3>Dealers near you</h3></div><div class="list">${l.slice(0, 10).map((d) => `<div class="li click" data-act="dealer" data-id="${d.id}">${avatar(d.name, 'sm')}<div class="grow"><div class="t">${esc(d.name)}</div><div class="s">${esc(d.line)} · ${esc(area(d.area).name)}</div></div>${stars(d.rating)}</div>`).join('')}</div></section>`}
      </div>`;
    return {
      html,
      after() {
        const m = makeMap($('#mapDealers'), [22.9, 87.4], 7);
        if (m && l.length) {
          l.forEach((d) => L.marker([d.lat, d.lng], { icon: dealerIcon() }).addTo(m).bindPopup(`<b>${esc(d.name)}</b><br>${esc(d.owner)} · ${esc(d.phone)}<br>${esc(d.line)}`));
          m.fitBounds(l.map((d) => [d.lat, d.lng]), { padding: [30, 30], maxZoom: 12 });
        }
      },
    };
  };

  /* ---------- DEALER VISITS ---------- */
  const VISIT_COLS = [{ h: 'Dealer' }, { h: 'Date' }, { h: 'Sales rep' }, { h: 'Planned' }, { h: 'In' }, { h: 'Out' }, { h: 'Duration', r: 1 }, { h: 'Purpose' }, { h: 'GPS' }, { h: 'Outcome' }, { h: 'Status' }];
  function visitList() {
    const days = { Today: 0, 'Last 7 days': 6, 'Last 14 days': 13 }[S.f.visitRange];
    const from = D.daysAgo(days);
    return D.VISITS.filter((v) => v.date >= from && (S.role !== 'Salesman' || v.empId === me().id) && (!S.f.visitEmp || v.empId === S.f.visitEmp)).sort((a, b) => b.date.localeCompare(a.date) || a.planned.localeCompare(b.planned));
  }
  const visitRows = (l) => l.map((v) => tr(VISIT_COLS, [`<b>${esc(dealer(v.dealerId).name)}</b><span class="subtle"> · ${esc(area(dealer(v.dealerId).area).name)}</span>`, fdate(v.date), esc(emp(v.empId).name), v.planned, v.checkIn || '—', v.checkOut || '—', v.duration ? v.duration + ' min' : '—', esc(v.purpose), v.gps === '—' ? '—' : chip(v.gps === 'Verified' ? `Verified · ${v.distance} m` : v.gps, v.gps === 'Verified' ? 'good' : 'warn'), esc(v.outcome || '—'), v.status === 'Planned' && S.role === 'Salesman' ? `<button class="btn sm primary" data-act="checkin" data-id="${v.id}">Check in</button>` : v.status === 'In progress' && S.role === 'Salesman' ? `<button class="btn sm" data-act="checkout" data-id="${v.id}">Check out</button>` : chip(v.status)])).join('') || `<tr><td colspan="11">${empty('No visits')}</td></tr>`;
  PAGES.visits = () => {
    const scope = D.VISITS.filter((v) => S.role !== 'Salesman' || v.empId === me().id);
    const today = scope.filter((v) => v.date === TODAY);
    const done = scope.filter((v) => v.status === 'Completed');
    const gpsOk = done.filter((v) => v.gps === 'Verified').length;
    const days = [...Array(14)].map((_, i) => D.daysAgo(13 - i));
    const purposes = D.PURPOSES.map((p) => ({ p, n: done.filter((v) => v.purpose === p).length })).sort((a, b) => b.n - a.n);
    const maxP = Math.max(...purposes.map((x) => x.n));
    const html = `
      ${head('pin', '', 'Field force', 'Dealer visit tracking', `${sys('exportData') ? `<button class="btn" data-act="export" data-what="visits">${ic('download')}Export</button>` : ''}${S.role === 'Salesman' ? `<button class="btn" data-act="checkinNext">${ic('login')}Check in</button>` : ''}<button class="btn primary" data-act="planVisit">${ic('plus')}Plan visit</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('Planned today', today.length, `${today.filter((v) => v.status === 'Completed').length} completed · ${today.filter((v) => v.status === 'In progress').length} in progress`, '', 'route', 's3')}
        ${kpi('GPS-verified visits', Math.round((gpsOk / Math.max(1, done.length)) * 100) + '%', 'check-in within 100 m geofence', 'up', 'pin', 's3')}
        ${kpi('Avg time at dealer', Math.round(done.reduce((s, v) => s + v.duration, 0) / Math.max(1, done.length)) + ' min', '', '', 'clock', 's3')}
        ${kpi('Missed visits (14d)', scope.filter((v) => v.status === 'Missed').length, '', 'down', 'alert', 's3')}
        ${card('Completed visits per day', '<div class="chart" id="chVd"></div>', { span: 's8', icon: 'chart' })}
        ${card('Visit purpose (14 days)', purposes.map((x) => `<div class="hbar"><span>${esc(x.p)}</span>${meter((x.n / maxP) * 100)}<span class="num">${x.n}</span></div>`).join(''), { span: 's4', icon: 'clip' })}
      </div>
      <div class="toolbar">${seg('visitRange', ['Today', 'Last 7 days', 'Last 14 days'])}
        ${isMgr() ? `<select class="input" data-f="visitEmp"><option value="">All sales reps</option>${D.EMPLOYEES.filter((e) => e.role === 'Salesman').map((e) => `<option value="${e.id}" ${S.f.visitEmp === e.id ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select>` : ''}</div>
      <section class="card"><div class="card-b flush">${table(VISIT_COLS, visitRows(visitList()), { bodyId: 'visitBody' })}</div></section>`;
    return {
      html,
      refresh() { $('#visitBody').innerHTML = visitRows(visitList()); },
      after() { Charts.bar($('#chVd'), { labels: days.map((d) => fdate(d)), values: days.map((d) => scope.filter((v) => v.date === d && v.status === 'Completed').length), color: 'var(--brand)', fmt: (v) => Math.round(v) + ' visits', axisFmt: (v) => Math.round(v) }); },
    };
  };

  /* ---------- LIVE GPS & MOBILE TRACKING ---------- */
  PAGES.tracking = () => {
    const field = D.EMPLOYEES.filter((e) => e.field);
    if (!S.sel || !field.find((e) => e.id === S.sel)) S.sel = (field.find((e) => e.status === 'Travelling') || field[0]).id;
    const cnt = (s) => field.filter((e) => e.status === s).length;
    const html = `
      ${head('nav', 'b', 'GPS & mobile tracking', 'Live field tracking', `<span class="live">LIVE · updates every 5 s</span>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('On dealer visit', cnt('On visit'), '', '', 'store', 's3')}
        ${kpi('Travelling', cnt('Travelling'), '', '', 'route', 's3')}
        ${kpi('Idle > 20 min', cnt('Idle'), 'auto-alert to manager', cnt('Idle') ? 'down' : '', 'clock', 's3')}
        ${kpi('Offline / GPS off', cnt('Offline'), 'last ping > 30 min', cnt('Offline') ? 'down' : '', 'wifi', 's3')}
      </div>
      <div class="toolbar">${seg('trackFilter', ['All', 'On visit', 'Travelling', 'Idle', 'Offline'])}</div>
      <div class="track-layout">
        <section class="card staff-list"><div class="list" id="staffList">${staffRows()}</div></section>
        <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
          <section class="card"><div class="card-h">${ic('pin')}<h3>Map</h3>${legend([['On visit', '#13865d'], ['Travelling', '#2a78d6'], ['Idle', '#d08a00'], ['Offline', '#7b7d84']])}</div><div class="map tall" id="mapTrack"></div></section>
          <section class="card" id="devPanel">${devicePanel()}</section>
        </div>
      </div>`;
    return {
      html,
      refresh() { $('#staffList').innerHTML = staffRows(); },
      after() {
        const m = makeMap($('#mapTrack'), [22.9, 87.4], 7);
        S.track = { m, markers: {}, trail: null };
        if (m) {
          field.forEach((e) => { S.track.markers[e.id] = L.marker([e.lat, e.lng], { icon: empIcon(e, e.id === S.sel) }).addTo(m).on('click', () => selectStaff(e.id)); });
          m.fitBounds(field.map((e) => [e.lat, e.lng]), { padding: [40, 40] });
          drawTrail();
        }
        // simulate live GPS pings for travelling staff
        S.timers.push(setInterval(() => {
          field.filter((e) => e.status === 'Travelling').forEach((e) => {
            e.lat = +(e.lat + (Math.random() - 0.4) * 0.004).toFixed(5); e.lng = +(e.lng + (Math.random() - 0.4) * 0.004).toFixed(5); e.lastPing = 0;
            e.speed = Math.max(6, Math.min(45, e.speed + Math.round((Math.random() - 0.5) * 8)));
            D.TRAILS[e.id].push([e.lat, e.lng]);
            if (S.track.markers[e.id]) S.track.markers[e.id].setLatLng([e.lat, e.lng]);
          });
          if (S.track.m) drawTrail();
          $('#staffList') && ($('#staffList').innerHTML = staffRows());
          $('#devPanel') && ($('#devPanel').innerHTML = devicePanel());
        }, 5000));
      },
    };
  };
  function staffRows() {
    const f = S.f.trackFilter;
    return D.EMPLOYEES.filter((e) => e.field && (f === 'All' || e.status === f)).map((e) => `<div class="li click ${e.id === S.sel ? 'sel' : ''}" data-act="trackSel" data-id="${e.id}">${avatar(e.name, 'sm')}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${esc(area(e.area).name)} · ${e.lastPing ? e.lastPing + ' min ago' : 'just now'}${e.speed ? ` · ${e.speed} km/h` : ''}</div></div>${chip(e.status, { 'On visit': 'good', Travelling: 'info', Idle: 'warn', Offline: '' }[e.status])}</div>`).join('') || empty('Nobody in this state');
  }
  function devicePanel() {
    const e = emp(S.sel);
    const visits = D.VISITS.filter((v) => v.empId === e.id && v.date === TODAY);
    const att = todayAtt(e.id) || {};
    const km = (D.TRAILS[e.id] || []).reduce((s, p, i, a) => { if (!i) return 0; const [la1, lo1] = a[i - 1], [la2, lo2] = p; const dx = (lo2 - lo1) * 111 * Math.cos((la1 * Math.PI) / 180), dy = (la2 - la1) * 111; return s + Math.hypot(dx, dy); }, 0);
    return `<div class="card-h">${avatar(e.name)}<h3>${esc(e.name)}<div class="subtle" style="font-weight:400">${esc(e.designation)} · ${esc(e.phone)}</div></h3>${chip(e.status)}</div>
      <div class="card-b"><div class="stat-row">
        <div><div class="k">Punched in</div><div class="v">${fmin(att.in)}</div></div>
        <div><div class="k">Distance today</div><div class="v">${km.toFixed(1)} km</div></div>
        <div><div class="k">Visits today</div><div class="v">${visits.filter((v) => v.status === 'Completed').length}/${visits.length || '—'}</div></div>
        <div><div class="k">Speed</div><div class="v">${e.speed} km/h</div></div>
      </div>
      <h4 style="margin:16px 0 8px">Mobile device</h4>
      <div class="stat-row">
        <div><div class="k">${ic('phoneDev', 'sm')} Device</div><div style="font-weight:600">${esc(e.device.model)}</div><div class="subtle">${esc(e.device.os)} · app v${e.device.app}</div></div>
        <div><div class="k">${ic('battery', 'sm')} Battery</div><div style="font-weight:600">${e.device.battery}%</div>${meter(e.device.battery, e.device.battery > 30 ? 'good' : 'warn')}</div>
        <div><div class="k">${ic('wifi', 'sm')} Network</div><div style="font-weight:600">${e.device.network}</div><div class="subtle">GPS accuracy ±${5 + (hash(e.id) % 10)} m</div></div>
        <div><div class="k">${ic('lock', 'sm')} Integrity</div>${e.id === 'E105' ? chip('Mock location detected', 'bad') : chip('Passing')}</div>
      </div></div>`;
  }
  function drawTrail() {
    const t = S.track; if (!t || !t.m) return;
    if (t.trail) t.trail.remove();
    t.trail = L.polyline(D.TRAILS[S.sel] || [], { color: '#d71920', weight: 4, opacity: 0.85, dashArray: '1 8', lineCap: 'round' }).addTo(t.m);
  }
  function selectStaff(id) {
    const prev = S.sel; S.sel = id;
    const t = S.track;
    if (t && t.m) {
      [prev, id].forEach((k) => t.markers[k] && t.markers[k].setIcon(empIcon(emp(k), k === id)));
      drawTrail();
      const e = emp(id); t.m.setView([e.lat, e.lng], 13);
    }
    $('#staffList').innerHTML = staffRows();
    $('#devPanel').innerHTML = devicePanel();
    if (innerWidth < 1100) $('#mapTrack').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---------- ATTENDANCE (in / out time) ---------- */
  PAGES.attendance = () => {
    const u = me();
    const todayRows = D.ATTENDANCE.filter((a) => a.date === TODAY);
    const cnt = (s) => todayRows.filter((a) => a.status === s).length;
    const cols = [{ h: 'Employee' }, { h: 'In time' }, { h: 'Out time' }, { h: 'Hours', r: 1 }, { h: 'Mode' }, { h: 'Location' }, { h: 'Status' }];
    const mine = D.ATTENDANCE.filter((a) => a.empId === u.id);
    const myCols = [{ h: 'Date' }, { h: 'In' }, { h: 'Out' }, { h: 'Hours', r: 1 }, { h: 'Location' }, { h: 'Status' }];
    // on-time % per working day (14)
    const days = [...new Set(D.ATTENDANCE.map((a) => a.date))].sort().slice(-14);
    const ontime = days.map((d) => { const r = D.ATTENDANCE.filter((a) => a.date === d && a.in != null); return r.length ? Math.round((r.filter((a) => a.status === 'Present').length / r.length) * 100) : 0; });
    const hours = (a) => (a.in != null && a.out != null ? ((a.out - a.in) / 60).toFixed(1) : a.in != null && a.date === TODAY ? ((nowMin() - a.in) / 60).toFixed(1) + '*' : '—');
    const html = `
      ${head('clock', 'c', 'In / out time', 'Attendance', isMgr() ? `${sys('exportData') ? `<button class="btn" data-act="export" data-what="attendance">${ic('download')}Export</button>` : ''}` : '')}
      <div class="grid">
        ${punchCard()}
        ${isMgr() ? `
          ${kpi('Present', cnt('Present'), `of ${todayRows.length} staff`, '', 'check', 's3')}
          ${kpi('Late (after 09:45)', cnt('Late'), '', cnt('Late') ? 'down' : '', 'clock', 's3')}
          ${kpi('On leave / absent', cnt('On leave') + cnt('Absent'), '', '', 'user', 's3')}
          ${kpi('Not punched yet', cnt('Not punched'), '', '', 'alert', 's3')}
          ${card('Team attendance — today', table(cols, todayRows.map((a) => { const e = emp(a.empId); return tr(cols, [`<div class="cell-main">${avatar(e.name, 'sm')}<div><b>${esc(e.name)}</b><span class="subtle">${esc(e.designation)}</span></div></div>`, `<span class="num">${fmin(a.in)}</span>`, `<span class="num">${fmin(a.out)}</span>`, `<span class="num">${hours(a)}</span>`, esc(a.mode), esc(a.inLoc), chip(a.status)]); }).join('')), { span: 's8', icon: 'users', flush: true })}
          ${card('On-time arrival % — last 14 working days', '<div class="chart" id="chOnTime"></div>', { span: 's4', icon: 'chart' })}`
        : `
          ${card(`My month — November ${D.TODAY.getUTCFullYear()}`, calendar(mine) + `<div class="legend" style="margin-top:12px"><span><i style="background:var(--good-bg);border:1px solid var(--good)"></i>Present</span><span><i style="background:var(--warn-bg);border:1px solid var(--warn)"></i>Late</span><span><i style="background:var(--bad-bg);border:1px solid var(--bad)"></i>Absent</span><span><i style="background:var(--info-bg);border:1px solid var(--info)"></i>Leave</span></div>`, { span: 's5', icon: 'clock' })}
          ${card('My log', table(myCols, mine.slice(0, 12).map((a) => tr(myCols, [`<b>${fdate(a.date)}</b>`, `<span class="num">${fmin(a.in)}</span>`, `<span class="num">${fmin(a.out)}</span>`, `<span class="num">${hours(a)}</span>`, esc(a.inLoc), chip(a.status)])).join('')), { span: 's7', icon: 'clip', flush: true })}`}
      </div>`;
    return { html, after() { startClock(); if ($('#chOnTime')) Charts.bar($('#chOnTime'), { labels: days.map((d) => fdate(d)), values: ontime, color: 'var(--s3)', fmt: (v) => Math.round(v) + '%', axisFmt: (v) => Math.round(v) + '%' }); } };
  };
  function calendar(recs) {
    const y = D.TODAY.getUTCFullYear(), mo = D.TODAY.getUTCMonth();
    const first = new Date(Date.UTC(y, mo, 1)).getUTCDay();
    const n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const by = Object.fromEntries(recs.map((r) => [r.date, r.status]));
    const code = { Present: 'P', Late: 'L', Absent: 'A', 'On leave': 'V' };
    let out = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<div class="dh">${d}</div>`).join('') + '<div></div>'.repeat(first);
    for (let d = 1; d <= n; d++) {
      const iso = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const st = by[iso];
      out += `<div class="d ${code[st] || ''} ${iso === TODAY ? 'today' : ''}" title="${iso}: ${st || (iso > TODAY ? 'Upcoming' : 'Weekly off')}">${d}</div>`;
    }
    return `<div class="cal">${out}</div>`;
  }

  /* ---------- IN-HOUSE ACTIVITY ---------- */
  PAGES.activities = () => {
    const list = D.ACTIVITIES.filter((a) => (S.f.actType === 'All' || a.type === S.f.actType) && (!S.f.actMine || isMgr() || a.owner === me().id));
    const all = D.ACTIVITIES;
    const html = `
      ${head('clip', 'v', 'Back office', 'In-house activity', `<button class="btn primary" data-act="newActivity">${ic('plus')}New activity</button>`)}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('To do', all.filter((a) => a.status === 'To do').length, '', '', 'clip')}
        ${kpi('In progress', all.filter((a) => a.status === 'In progress').length, '', '', 'refresh')}
        ${kpi('Done', all.filter((a) => a.status === 'Done').length, 'this week', 'up', 'check')}
        ${kpi('Overdue', all.filter((a) => a.status !== 'Done' && a.due < TODAY).length, '', 'down', 'alert')}
      </div>
      <div class="toolbar">${seg('actType', ['All', ...D.ACT_TYPES])}${!isMgr() ? `<label class="chip" style="cursor:pointer"><input type="checkbox" data-f="actMine" ${S.f.actMine ? 'checked' : ''}> Only mine</label>` : ''}</div>
      <div class="kanban">${['To do', 'In progress', 'Done'].map((s) => { const items = list.filter((a) => a.status === s); return `<div class="kcol" data-drop="act" data-stage="${s}"><div class="kcol-h">${s}<span>${items.length}</span></div>${items.map((a) => `<div class="kcard" draggable="true" data-drag="${a.id}" data-act="editAct" data-id="${a.id}" title="Tap to edit · drag to move"><div class="t">${esc(a.title)}</div><div class="m"><span>${esc(a.type)}</span>${chip(a.priority)}</div><div class="m" style="margin-top:6px"><span>${avatar(emp(a.owner).name, 'sm')} ${esc(emp(a.owner).name)}</span><span class="${a.due < TODAY && s !== 'Done' ? '' : ''}" style="${a.due < TODAY && s !== 'Done' ? 'color:var(--bad);font-weight:600' : ''}">${fdate(a.due)} ${a.time}</span></div></div>`).join('')}</div>`; }).join('')}</div>`;
    return { html, refresh: render };
  };

  /* ---------- CSAT ---------- */
  PAGES.csat = () => {
    if (!isStaff()) return csatSurvey();
    const dist = D.CSAT.distribution, total = dist.reduce((a, b) => a + b, 0);
    const avg = (dist.reduce((s, n, i) => s + n * (i + 1), 0) / total).toFixed(2);
    const html = `
      ${head('smile', 'g', 'Voice of customer', 'Customer satisfaction', `<button class="btn" data-act="sendSurvey">${ic('msg')}Send survey</button>`)}
      <div class="grid">
        ${card('CSAT score (Nov)', '<div id="gCsat"></div><p class="subtle" style="text-align:center;margin:4px 0 0">Share of 4★ and 5★ ratings</p>', { span: 's4', icon: 'smile' })}
        <section class="card s4 kpi" style="justify-content:center"><div class="lbl">${ic('chart', 'sm')}Net Promoter Score</div><div class="val" style="font-size:44px">+${D.CSAT.nps[11]}</div><div class="delta up">${ic('up', 'sm')}+3 vs Oct</div><div class="subtle">Promoters 62% · Passives 29% · Detractors 9%</div></section>
        <section class="card s4 kpi" style="justify-content:center"><div class="lbl">${ic('star', 'sm')}Average rating</div><div class="val" style="font-size:44px">${avg}<span style="font-size:18px;color:var(--ink-3)"> / 5</span></div><div>${stars(+avg)}</div><div class="subtle">${total} responses · 41% response rate</div></section>
        ${card('CSAT trend — 12 months', '<div class="chart" id="chCsatT"></div>', { span: 's8', icon: 'chart' })}
        ${card('Rating distribution', '<div class="chart" id="chDist"></div>', { span: 's4', icon: 'star' })}
        ${card('CSAT by area', D.CSAT.byArea.map((a) => `<div class="hbar"><span>${esc(a.area)}</span>${meter(a.score, a.score >= 85 ? 'good' : 'warn')}<span class="num">${a.score}%</span></div>`).join(''), { span: 's6', icon: 'pin' })}
        ${card('CSAT by touchpoint', D.CSAT.byTouchpoint.map((a) => `<div class="hbar"><span>${esc(a.name)}</span>${meter(a.score, a.score >= 85 ? 'good' : 'warn')}<span class="num">${a.score}%</span></div>`).join(''), { span: 's6', icon: 'route' })}
        ${card('Latest feedback', `<div class="list">${D.CSAT.responses.map((r) => `<div class="li" style="align-items:flex-start">${avatar(cust(r.customerId).name, 'sm')}<div class="grow"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>${esc(cust(r.customerId).name)}</b>${stars(r.score)}<span class="subtle">${fdate(r.date)} · ${esc(r.channel)} · ${esc(r.touchpoint)}</span></div><div class="muted" style="white-space:normal">${esc(r.text)}</div></div>${r.score <= 2 ? (r.followUp ? chip('Follow-up created', 'good') : `<button class="btn sm" data-act="followUp" data-id="${r.id}">${ic('alert', 'sm')}Follow up</button>`) : ''}</div>`).join('')}</div>`, { span: 's12', icon: 'msg', flush: true })}
      </div>`;
    return {
      html,
      after() {
        Charts.gauge($('#gCsat'), { value: D.CSAT.trend[11], label: 'CSAT', target: 90 });
        Charts.line($('#chCsatT'), { labels: D.CSAT.months, series: [{ name: 'CSAT', values: D.CSAT.trend, color: 'var(--brand)' }], min: 60, max: 100, fmt: (v) => Math.round(v) + '%', area: true });
        Charts.bar($('#chDist'), { labels: ['1★', '2★', '3★', '4★', '5★'], values: dist, colors: ['var(--seq-5)', 'var(--seq-4)', 'var(--seq-3)', 'var(--s3)', 'var(--s6)'], fmt: (v) => Math.round(v) + ' responses', axisFmt: (v) => Math.round(v) });
      },
    };
  };
  function csatSurvey() {
    const html = `
      ${head('smile', 'g', 'We value your opinion', 'Rate your experience')}
      <div class="grid"><section class="card s8" style="grid-column:span 12;max-width:760px;margin:0 auto;width:100%"><div class="card-b" style="padding:20px">
        <form id="surveyForm" class="form">
          <label class="full">Which experience are you rating?<select class="input" name="touchpoint"><option>Warranty service</option><option>Product quality</option><option>Delivery & installation</option><option>Dealer experience</option><option>Support call</option></select></label>
          <div class="full"><div style="font-weight:600;font-size:13px;color:var(--ink-2);margin-bottom:8px">How satisfied are you overall?</div><div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="rate" data-v="${n}" class="${S.rating >= n ? 'on' : ''}" aria-label="${n} star">${ic('star')}</button>`).join('')}</div></div>
          <div class="full"><div style="font-weight:600;font-size:13px;color:var(--ink-2);margin-bottom:8px">How likely are you to recommend Ngage to a friend? (0–10)</div><div class="nps">${[...Array(11)].map((_, n) => `<button type="button" data-act="npsPick" data-v="${n}" class="${S.nps === n ? 'on' : ''}">${n}</button>`).join('')}</div><div class="subtle" style="display:flex;justify-content:space-between;margin-top:4px"><span>Not likely</span><span>Very likely</span></div></div>
          <label class="full">Tell us more (optional)<textarea class="input" name="comment" rows="4" placeholder="What went well? What can we improve?"></textarea></label>
          <div class="full"><button class="btn primary block" type="button" data-act="submitFeedback">${ic('check')}Submit feedback</button></div>
        </form></div></section></div>`;
    return { html };
  }

  /* ---------- DATABASE & SECURITY ---------- */
  const fmtBytes = (b) => (b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : (b / 1e3).toFixed(0) + ' KB');
  function dbCardHtml() {
    const h = API.health;
    if (!API.on) return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap">${chip('Offline demo mode', 'warn')}<span class="muted">Data is stored in this browser only</span></div>
      <p class="muted" style="margin:0 0 10px">To connect MongoDB, run these in the <b>ngage-connect</b> folder, then open <b>http://localhost:8080</b>:</p>
      <div class="code">npm install &amp;&amp; npm run db:init &amp;&amp; npm start</div>`;
    if (!h) return `<div class="empty"><span class="spin"></span> Checking MongoDB…</div>`;
    if (!h.ok) return `${chip('Disconnected', 'bad')} <span class="muted">${esc(h.error || '')}</span>`;
    const c = h.collections || {};
    return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap">${chip('Connected')}<span class="muted">MongoDB ${esc(h.version)} · database <b>${esc(h.database)}</b>${h.tls ? ' · TLS' : ''}</span></div>
      <div class="code" title="Credentials are never sent to the browser">${esc(h.uri)}</div>
      <div class="stat-row" style="margin-top:14px">
        <div><div class="k">Latency</div><div class="v" id="dbLat">${h.latencyMs} ms</div></div>
        <div><div class="k">Data size</div><div class="v">${fmtBytes(h.dataSize)}</div></div>
        <div><div class="k">Indexes</div><div class="v">${h.indexes}</div></div>
        <div><div class="k">Documents</div><div class="v">${Object.values(c).reduce((a, b) => a + b, 0).toLocaleString('en-IN')}</div></div>
      </div>
      <h4 style="margin:16px 0 8px">Collections</h4>
      <div class="list" style="margin:0 -16px">${Object.entries(c).map(([n, v]) => `<div class="li" style="padding:7px 16px"><span class="grow" style="font-family:ui-monospace,Menlo,monospace;font-size:12.5px">${esc(n)}</span><span class="num">${v.toLocaleString('en-IN')}</span></div>`).join('')}</div>`;
  }
  async function loadHealth() {
    try { API.health = await api('/api/health'); }
    catch (e) { API.health = { ok: false, error: e.message }; }
    const el = $('#dbCard'); if (el) el.innerHTML = dbCardHtml();
    return API.health;
  }
  PAGES.admin = () => {
    const perms = [
      ['Customers & CRM', 'Full', 'Own', 'View', 'Self'], ['Outcome records', 'Full', 'Own', 'View', '—'], ['Warranty claims', 'Full', 'View', 'Full', 'Own'],
      ['Dealers & areas', 'Full', 'Own area', 'View', 'Search'], ['Dealer visits', 'Full', 'Own', '—', '—'], ['Live GPS tracking', 'Full', 'Self', '—', '—'],
      ['Attendance', 'Full', 'Self', 'Self', '—'], ['In-house activity', 'Full', '—', 'Own', '—'], ['CSAT', 'Full', 'View', 'View', 'Submit'], ['DB & security', 'Full', '—', '—', '—'],
    ];
    const pTone = (v) => (v === 'Full' ? 'good' : v === '—' ? '' : 'info');
    const security = [
      ['TLS 1.3 encryption in transit', 'All API, app and DB traffic; HSTS enabled', 1], ['AES-256 encryption at rest', 'Database volumes, backups and file storage (KMS-managed keys)', 1],
      ['Field-level encryption for PII', 'Phone, email, GSTIN, GPS history — MongoDB Queryable Encryption (CSFLE)', 1], ['Role-based access control', 'Profiles (CRUD), sharing scopes (all / area / own / self) and field-level security enforced by the API on every request', 1],
      ['Schema validation', 'MongoDB $jsonSchema on every collection', 1],
      ['Secure login', 'scrypt password hashing, lockout after 5 failures, rate limiting, HttpOnly SameSite cookies', 1],
      ['2-factor authentication', 'Planned: TOTP for staff, OTP for customers', 0], ['Device binding & mock-GPS detection', 'Field app bound to registered device; 1 alert today', 0],
      ['Audit trail', 'Every change written to audit_log (TTL index keeps 3 years)', 1], ['Backups & point-in-time recovery', 'Atlas continuous backup / mongodump nightly, tested monthly', 1],
      ['Session security', 'Server-side sessions, 30-min idle timeout, 12 h max, admin can revoke sessions', 1],
      ['NoSQL-injection guard', 'API rejects $-operators and dotted keys; credentials never leave the server', 1],
    ];
    const html = `
      ${head('db', 'c', 'Administration', 'Database & security', `<button class="btn" data-act="resetData">${ic('refresh')}Reset demo data</button><button class="btn primary" data-act="testDb">${ic('db')}Test connection</button>`)}
      <div class="grid">
        ${card('Database connection', `
          <div id="dbCard">${dbCardHtml()}</div>
          <h4 style="margin:16px 0 8px">Integrations</h4>
          <div class="list" style="margin:0 -16px">${[['Tally ERP (invoices, stock)', 'Synced 6 min ago'], ['WhatsApp Business API', 'Claim updates & CSAT surveys'], ['SMS gateway (OTP)', 'DLT registered'], ['Maps & geocoding', 'Live tracking, geofences']].map(([n, s]) => `<div class="li"><div class="grow"><div class="t">${n}</div><div class="s">${s}</div></div>${chip('Active')}</div>`).join('')}</div>`, { span: 's6', icon: 'db' })}
        <section class="card s6"><div class="card-h">${ic('lock')}<h3>Security posture</h3>${chip(`${security.filter((x) => x[2]).length} of ${security.length} passing`, 'good')}</div><div class="card-b flush">${security.map(([t, s, ok]) => `<div class="sec-item"><span class="ok ${ok ? '' : 'w'}">${ic(ok ? 'check' : 'alert', 'sm')}</span><div><b>${t}</b><div class="subtle">${s}</div></div></div>`).join('')}</div></section>
        ${card('Audit log', `<div class="list">${D.AUDIT.map((a) => `<div class="li" style="align-items:flex-start"><span class="num subtle" style="width:60px;flex:none">${a.t.slice(0, 5)}</span><div class="grow"><div style="white-space:normal">${esc(a.action)}</div><div class="s">${esc(a.user)} · ${esc(a.ip)}</div></div>${a.level === 'warn' ? chip('Review') : ''}</div>`).join('')}</div>`, { span: 's12', icon: 'clip', flush: true })}
      </div>`;
    return { html, after() { if (API.on) loadHealth(); } };
  };

  /* ======================================================================
     MODALS & FORMS
     ====================================================================== */
  function modal(title, body, foot, wide) {
    closeModal();
    const s = document.createElement('div');
    s.className = 'scrim'; s.id = 'scrim';
    s.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><h3>${title}</h3><button class="icon-btn" data-act="closeModal" aria-label="Close">${ic('x')}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div>`;
    s.addEventListener('click', (e) => { if (e.target === s) closeModal(); });
    document.body.appendChild(s);
    const f = s.querySelector('input,select,textarea'); if (f && innerWidth > 640) f.focus();
    return s;
  }
  function closeModal() { const s = $('#scrim'); if (s) s.remove(); clearInterval(S.mTimer); }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `${ic('check')}<span>${msg}</span>`; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200); }
  const formData = () => Object.fromEntries(new FormData($('#scrim form')).entries());
  const footSave = (act, lbl) => `<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" data-act="${act}">${ic('check')}${lbl}</button>`;
  const opt = (arr, sel) => arr.map((a) => (Array.isArray(a) ? `<option value="${esc(a[0])}" ${a[0] === sel ? 'selected' : ''}>${esc(a[1])}</option>` : `<option ${a === sel ? 'selected' : ''}>${esc(a)}</option>`)).join('');

  function getLocation(cb) {
    const fallback = { lat: 22.4789, lng: 88.3734, acc: 12, sim: true };
    if (!navigator.geolocation) return cb(fallback);
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; cb(fallback); } }, 4000);
    navigator.geolocation.getCurrentPosition((p) => { if (done) return; done = true; clearTimeout(t); cb({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5), acc: Math.round(p.coords.accuracy) }); }, () => { if (done) return; done = true; clearTimeout(t); cb(fallback); }, { timeout: 4000, maximumAge: 60000 });
  }
  const dropzone = (title, sub, accept, capture) => `<label class="dropzone full">${ic('camera', 'lg')}<div><b>${title}</b></div><div class="subtle">${sub}</div><input type="file" name="files" ${accept ? `accept="${accept}"` : ''} ${capture ? `capture="${capture}"` : 'multiple'} hidden><div class="dz-list"></div></label>`;
  const pickedFiles = () => { const i = $('#scrim input[type=file]'); return i ? Array.from(i.files).map((f) => f.name) : []; };
  const gpsBox = (id) => `<div class="gps-box" id="${id}"><span class="spin" style="color:var(--brand)"></span><div><b>Getting your GPS location…</b><div class="subtle">Location is required for check-in</div></div></div>`;
  const gpsResult = (loc, note) => `<span class="obj-icon g" style="width:34px;height:34px">${ic('pin', 'sm')}</span><div><b>${loc.lat}, ${loc.lng}</b> <span class="subtle">±${loc.acc} m${loc.sim ? ' · demo location' : ''}</span><div class="subtle">${note}</div></div>`;

  const customerForm = (c) => `<form class="form"><label class="full">Account / customer name<input class="input" name="name" value="${esc(c.name || '')}" placeholder="Company or person name"></label><label>Type<select class="input" name="type">${opt(['Business', 'Retail'], c.type)}</select></label><label>Industry<input class="input" name="industry" value="${esc(c.industry || '')}" placeholder="Steel, Aviation, Consumer…"></label><label>Contact person<input class="input" name="contact" value="${esc(c.contact || '')}"></label><label>Phone<input class="input" name="phone" type="tel" value="${esc(c.phone || '')}" placeholder="+91"></label><label>Email<input class="input" name="email" type="email" value="${esc(c.email || '')}"></label><label>GSTIN<input class="input" name="gst" value="${esc(c.gst || '')}"></label><label>Area<select class="input" name="area">${opt(D.AREAS.map((a) => [a.id, a.name]), c.area)}</select></label><label>Product interest<select class="input" name="line">${opt(D.PRODUCT_LINES, (c.lines || [])[0])}</select></label>${c.id ? `<label>Health<select class="input" name="health">${opt(['Healthy', 'At risk', 'New'], c.health)}</select></label>${isMgr() ? `<label>Account owner<select class="input" name="owner">${opt(D.EMPLOYEES.filter((e) => e.role === 'Salesman').map((e) => [e.id, e.name]), c.owner)}</select></label>` : ''}` : ''}</form>`;

  const ACTIONS = {
    closeModal,
    seg(el) { S.f[el.dataset.k] = el.dataset.v; $$(`[data-act="seg"][data-k="${el.dataset.k}"]`).forEach((b) => b.classList.toggle('on', b === el)); S.refresh ? S.refresh() : render(); },
    area(el) { S.f.dealerArea = el.dataset.id; render(); },
    toggleSide() {
      const c = document.body.classList.toggle('side-collapsed'); store.set('sideCollapsed', c);
      setTimeout(() => { S.maps.forEach((m) => m.invalidateSize()); window.dispatchEvent(new Event('resize')); }, 220);
    },
    theme() { S.theme = isDark() ? 'light' : 'dark'; store.set('theme', S.theme); applyTheme(); render(); },
    searchToggle() { const s = $('.search'); s.classList.toggle('open'); if (s.classList.contains('open')) $('#searchInput').focus(); },
    launcher() {
      const mods = MODULES.filter((m) => allowed(m.id));
      modal('All apps', `<div class="launcher">${mods.map((m) => `<a href="#/${m.id}" data-act="closeModal"><span class="obj-icon ${m.tile}" style="width:36px;height:36px">${ic(m.icon)}</span><span>${esc(label(m))}<br><small>${esc(m.desc)}</small></span></a>`).join('')}</div>
        <div style="margin-top:16px" class="subtle">Signed in as ${esc(me().name)} · ${esc((AUTH.me && AUTH.me.role.name) || S.role)}.<br>Data source: ${API.on ? '<b>MongoDB</b> (live, auto-saved)' : '<b>browser storage</b> (offline demo)'}</div>`, '', true);
    },
    notif() {
      const items = S.role === 'Customer'
        ? [['shield', 'Technician assigned to claim WC-24100', 'Visit scheduled tomorrow 11:00–13:00', '#/warranty/WC-24100'], ['smile', 'How was your last service?', 'Rate claim WC-24101 in 10 seconds', '#/csat']]
        : [['alert', `${openClaims().filter((c) => c.sla < 0).length} warranty claims past SLA`, 'Escalate or reassign', '#/warranty'], ['clock', 'Rahul Das has not punched in', 'Shift started 09:30', '#/attendance'], ['wifi', 'Debashis Paul offline for 95 min', 'Last seen near Esplanade', '#/tracking'], ['phoneDev', 'Mock-location app detected — Imran Ali', 'Visits today flagged for review', '#/tracking'], ['smile', 'New 1★ feedback received', 'Battery issue still not resolved', '#/csat']];
      modal('Notifications', `<div class="list" style="margin:-16px -18px">${items.filter((x) => allowed(x[3].split('/')[1])).map(([i, t, s, h]) => `<a class="li click" href="${h}" style="color:inherit;text-decoration:none"${h === '#/tracking' && t.includes('Imran') ? ' data-sel="E105"' : h === '#/tracking' ? ' data-sel="E107"' : ''}><span class="obj-icon c" style="width:34px;height:34px">${ic(i, 'sm')}</span><div class="grow"><div class="t" style="white-space:normal">${esc(t)}</div><div class="s">${esc(s)}</div></div>${ic('chev', 'sm')}</a>`).join('')}</div>`);
      $$('#scrim [data-sel]').forEach((a) => a.addEventListener('click', () => { S.sel = a.dataset.sel; }));
    },
    quickCreate() {
      modal('Create new', `<div class="launcher">${[['newCustomer', 'users', 'b', 'Customer'], ['newOpp', 'chart', 'v', 'Opportunity'], ['logOutcome', 'outcome', 'g', 'Outcome record'], ['newClaim', 'shield', 'o', 'Warranty claim'], ['planVisit', 'pin', '', 'Dealer visit'], ['newActivity', 'clip', 'v', 'Activity']].map(([a, i, t, l]) => `<a href="javascript:void 0" data-act="${a}"><span class="obj-icon ${t}" style="width:36px;height:36px">${ic(i)}</span>${l}</a>`).join('')}</div>`);
    },

    /* attendance */
    punch() {
      const a = todayAtt(me().id);
      const isOut = a && a.in != null && a.out == null;
      const m = modal(isOut ? 'Punch out' : 'Punch in', `<div style="text-align:center;margin-bottom:14px"><div class="clock" id="mClock" style="font-size:36px;font-weight:700" class="num">--:--</div><div class="muted">${fdate(TODAY, 1)}</div></div>${gpsBox('pGps')}<div style="margin-top:12px">${dropzone('Take a selfie (optional)', 'Used for attendance verification', 'image/*', 'user')}</div>`, `<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" id="pGo" data-act="punchConfirm" disabled>${ic(isOut ? 'logout' : 'login')}Confirm ${isOut ? 'punch out' : 'punch in'}</button>`);
      const tick = () => { const c = $('#mClock'); if (c) c.textContent = new Date().toLocaleTimeString('en-IN', { hour12: false }); };
      tick(); clearInterval(S.mTimer); S.mTimer = setInterval(tick, 1000);
      getLocation((loc) => { if (!m.isConnected) return; $('#pGps').innerHTML = gpsResult(loc, me().field ? 'Field punch — location recorded' : 'Inside office geofence · Tagore Park, Kolkata'); $('#pGo').disabled = false; S.pLoc = loc; });
    },
    punchConfirm() {
      let a = todayAtt(me().id);
      if (!a) { a = { empId: me().id, date: TODAY, in: null, out: null, status: 'Not punched', mode: 'Mobile GPS', inLoc: 'Kolkata' }; D.ATTENDANCE.unshift(a); }
      if (a.in == null) { a.in = nowMin(); a.status = a.in > 9 * 60 + 45 ? 'Late' : 'Present'; a.mode = 'Mobile GPS'; toast(`Punched in at ${fmin(a.in)} · location verified`); }
      else { a.out = nowMin(); if (a.out <= a.in) a.out = a.in + 1; toast(`Punched out at ${fmin(a.out)} · ${((a.out - a.in) / 60).toFixed(1)} h today`); }
      closeModal(); render();
    },

    /* visits */
    checkinNext() {
      const v = D.VISITS.find((x) => x.empId === me().id && x.date === TODAY && (x.status === 'Planned' || x.status === 'In progress'));
      if (!v) return toast('All visits for today are complete');
      v.status === 'In progress' ? ACTIONS.checkout({ dataset: { id: v.id } }) : ACTIONS.checkin({ dataset: { id: v.id } });
    },
    checkin(el) {
      const v = D.VISITS.find((x) => x.id === el.dataset.id); const d = dealer(v.dealerId);
      const m = modal('Check in at dealer', `<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px">${avatar(d.name, 'lg')}<div><b style="font-size:16px">${esc(d.name)}</b><div class="muted">${esc(d.address)}</div><div class="subtle">Planned ${v.planned} · ${esc(v.purpose)}</div></div></div>${gpsBox('cGps')}
        <form class="form" style="margin-top:14px"><label class="full">Purpose<select class="input" name="purpose">${opt(D.PURPOSES, v.purpose)}</select></label>${dropzone('Add shop-front photo', 'Stored with the visit for audit', 'image/*', 'environment')}</form>`, `<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" id="cGo" data-act="checkinConfirm" data-id="${v.id}" disabled>${ic('login')}Check in</button>`);
      getLocation(() => { if (!m.isConnected) return; const dist = 12 + (hash(v.id) % 60); $('#cGps').innerHTML = gpsResult({ lat: d.lat, lng: d.lng, acc: 8 }, `${chip('Within geofence', 'good')} ${dist} m from dealer (limit 100 m)`); $('#cGo').disabled = false; v.distance = dist; });
    },
    checkinConfirm(el) {
      const v = D.VISITS.find((x) => x.id === el.dataset.id);
      v.purpose = formData().purpose; v.photos = pickedFiles(); v.photo = v.photos.length > 0; v.status = 'In progress'; v.checkIn = fmin(nowMin()); v.gps = 'Verified';
      const u = emp(v.empId); u.status = 'On visit';
      closeModal(); toast(`Checked in at ${esc(dealer(v.dealerId).name)} · ${v.checkIn}`); render();
    },
    checkout(el) {
      const v = D.VISITS.find((x) => x.id === el.dataset.id);
      modal('Check out & log outcome', `<form class="form"><label class="full">Visit outcome<select class="input" name="outcome">${opt(['Order collected', 'Stock OK', 'Payment collected', 'Demo done — hot lead', 'Follow-up next week', 'Display updated', 'Complaint logged'])}</select></label><label>Order value (₹)<input class="input" name="value" type="number" min="0" placeholder="0"></label><label>Next visit<input class="input" type="date" name="next" value="${D.daysAgo(-7)}"></label><label class="full">Notes<textarea class="input" name="notes" rows="3" placeholder="Stock levels, competitor activity, dealer requests…"></textarea></label></form>`, footSave('checkoutConfirm" data-id="' + v.id, 'Check out'));
    },
    checkoutConfirm(el) {
      const v = D.VISITS.find((x) => x.id === el.dataset.id); const f = formData();
      v.status = 'Completed'; v.checkOut = fmin(nowMin());
      const [h, mm] = (v.checkIn || v.planned).split(':').map(Number); v.duration = Math.max(5, nowMin() - (h * 60 + mm));
      v.outcome = f.value ? `${f.outcome} · ${inr(+f.value)}` : f.outcome;
      emp(v.empId).status = 'Travelling';
      closeModal(); toast(`Visit completed · ${v.duration} min at dealer`); render();
    },
    planVisit() {
      const mineD = S.role === 'Salesman' ? D.DEALERS.filter((d) => d.assignedTo === me().id) : D.DEALERS;
      modal('Plan dealer visit', `<form class="form"><label class="full">Dealer<select class="input" name="dealer">${opt(mineD.map((d) => [d.id, `${d.name} — ${area(d.area).name}`]))}</select></label>${isMgr() ? `<label class="full">Sales rep<select class="input" name="emp">${opt(D.EMPLOYEES.filter((e) => e.role === 'Salesman').map((e) => [e.id, e.name]))}</select></label>` : ''}<label>Date<input class="input" type="date" name="date" value="${TODAY}"></label><label>Time<input class="input" type="time" name="time" value="16:30"></label><label class="full">Purpose<select class="input" name="purpose">${opt(D.PURPOSES)}</select></label></form>`, footSave('savePlanVisit', 'Add to route'));
    },
    savePlanVisit() {
      const f = formData();
      D.VISITS.push({ id: 'V' + (9000 + D.VISITS.length), empId: f.emp || me().id, dealerId: f.dealer, date: f.date, planned: f.time, checkIn: null, checkOut: null, duration: null, purpose: f.purpose, outcome: '', gps: '—', distance: 0, status: 'Planned' });
      closeModal(); toast('Visit added to route plan'); render();
    },

    /* warranty */
    newClaim(el) {
      const regId = el && el.dataset && el.dataset.reg;
      const custId = el && el.dataset && el.dataset.cust;
      const isCust = !isStaff();
      const regs = D.REGISTERED;
      modal('Raise a warranty claim', `<form class="form">
        ${isCust ? `<label class="full">Product<select class="input" name="reg">${opt(regs.map((r) => [r.id, `${prod(r.sku).name} — S/N ${r.serial}`]), regId)}</select></label>`
          : `<label class="full">Customer<select class="input" name="cust">${opt(D.CUSTOMERS.map((c) => [c.id, c.name]), custId)}</select></label><label>Product<select class="input" name="sku">${opt(D.PRODUCTS.map((p) => [p.sku, p.name]))}</select></label><label>Serial number<input class="input" name="serial" placeholder="e.g. PF3-24-118842"></label>`}
        <label>Issue type<select class="input" name="issue">${opt([...new Set(Object.values(D.ISSUES).flat())])}</select></label>
        <label>Preferred visit date<input class="input" type="date" name="pref" value="${D.daysAgo(-2)}"></label>
        <label class="full">Describe the problem<textarea class="input" name="desc" rows="3" placeholder="When did it start? Any error codes or noises?"></textarea></label>
        ${dropzone('Upload photos / video and invoice', 'JPG, PNG, MP4 or PDF · up to 20 MB', 'image/*,video/*,application/pdf')}
      </form>`, footSave('submitClaim', 'Submit claim'));
    },
    submitClaim() {
      const f = formData();
      const reg = D.REGISTERED.find((r) => r.id === f.reg);
      const c = reg ? D.PORTAL_CUSTOMER : cust(f.cust);
      const id = 'WC-' + (24100 + D.CLAIMS.length + Math.floor(Math.random() * 50) + 30);
      const claim = { id, customerId: c.id, sku: reg ? reg.sku : f.sku, serial: reg ? reg.serial : f.serial || 'Pending', issue: f.issue, status: 'Submitted', raised: TODAY, priority: 'Medium', assignedTo: 'E109', dealerId: reg ? reg.dealerId : D.DEALERS[0].id, sla: 5, description: f.desc || 'No description provided.', attachments: pickedFiles(), timeline: [{ status: 'Submitted', at: TODAY, by: c.name }] };
      D.CLAIMS.unshift(claim);
      closeModal(); toast(`Claim ${id} submitted · SMS & WhatsApp confirmation sent`); location.hash = '#/warranty/' + id;
    },
    claimAdvance(el) {
      const c = D.CLAIMS.find((x) => x.id === el.dataset.id); const to = el.dataset.to;
      if ((to === 'Technician Assigned' || to === 'Rejected' || to === 'Resolved') && !el.dataset.confirmed) {
        const techs = D.EMPLOYEES.filter((e) => /Engineer/.test(e.designation));
        const body = to === 'Technician Assigned'
          ? `<form class="form"><label class="full">Technician<select class="input" name="tech">${opt(techs.map((t) => [t.id, `${t.name} — ${area(t.area).name}`]))}</select></label><label>Visit date<input class="input" type="date" name="date" value="${D.daysAgo(-1)}"></label><label>Time slot<select class="input" name="slot">${opt(['09:00–11:00', '11:00–13:00', '14:00–16:00', '16:00–18:00'], '11:00–13:00')}</select></label><label class="full">Spare parts needed<input class="input" name="parts" placeholder="e.g. Compressor relay, RO membrane"></label></form>`
          : `<form class="form"><label class="full">${to === 'Rejected' ? 'Reason for rejection' : 'Resolution summary'}<textarea class="input" name="note" rows="3" placeholder="${to === 'Rejected' ? 'e.g. Physical damage — not covered' : 'e.g. Replaced compressor relay, unit tested OK'}"></textarea></label></form>`;
        return modal(`${c.id} · ${to === 'Technician Assigned' ? 'Assign technician' : to === 'Rejected' ? 'Reject claim' : 'Resolve claim'}`, body, `<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" data-act="claimAdvance" data-id="${c.id}" data-to="${to}" data-confirmed="1">${ic('check')}Confirm</button>`);
      }
      const f = $('#scrim form') ? formData() : {};
      let note = f.note || '';
      if (to === 'Technician Assigned') { const t = emp(f.tech); c.technician = t.id; note = `${t.name} — visit ${fdate(f.date, 1)}, ${f.slot}${f.parts ? ' · parts: ' + f.parts : ''}`; }
      closeModal();
      c.status = to; c.timeline.push({ status: to, at: TODAY, by: me().name, note });
      if (to === 'Resolved') c.sla = 0;
      toast(`${c.id} → ${to} · customer notified`); render();
    },

    /* CRM */
    logOutcome(el) {
      const cid = el && el.dataset && el.dataset.cust;
      const list = S.role === 'Salesman' ? D.CUSTOMERS.filter((c) => c.owner === me().id) : D.CUSTOMERS;
      modal('Log customer outcome', `<form class="form"><label class="full">Customer<select class="input" name="cust">${opt(list.map((c) => [c.id, c.name]), cid)}</select></label><label>Channel<select class="input" name="type">${opt(['Visit', 'Call', 'Demo', 'Email', 'WhatsApp'])}</select></label><label>Outcome<select class="input" name="result">${opt(['Order Won', 'Quotation Sent', 'Follow-up Scheduled', 'Payment Collected', 'Issue Resolved', 'Not Interested'])}</select></label><label>Value (₹)<input class="input" type="number" name="value" min="0" placeholder="0"></label><label>Next action date<input class="input" type="date" name="nextDate" value="${D.daysAgo(-3)}"></label><label class="full">Next action<input class="input" name="next" placeholder="e.g. Share revised quote"></label><label class="full">Notes<textarea class="input" name="note" rows="2"></textarea></label></form>`, footSave('saveOutcome', 'Save outcome'));
    },
    saveOutcome() {
      const f = formData();
      D.OUTCOMES.unshift({ id: 'OC' + (9000 + D.OUTCOMES.length), date: TODAY, customerId: f.cust, by: me().id, type: f.type, result: f.result, value: +f.value || 0, next: f.next || '—', nextDate: f.nextDate, note: f.note });
      closeModal(); toast('Outcome recorded'); render();
    },
    newOpp() {
      const list = S.role === 'Salesman' ? D.CUSTOMERS.filter((c) => c.owner === me().id) : D.CUSTOMERS;
      modal('New opportunity', `<form class="form"><label class="full">Customer<select class="input" name="cust">${opt(list.map((c) => [c.id, c.name]))}</select></label><label class="full">Product<select class="input" name="sku">${opt(D.PRODUCTS.map((p) => [p.sku, `${p.name} (${p.line})`]))}</select></label><label>Amount (₹)<input class="input" type="number" name="amount" value="250000"></label><label>Expected close<input class="input" type="date" name="close" value="${D.daysAgo(-30)}"></label></form>`, footSave('saveOpp', 'Create'));
    },
    saveOpp() {
      const f = formData(); const c = cust(f.cust);
      D.OPPS.unshift({ id: 'O' + (4000 + D.OPPS.length), name: `${c.name.split(' ')[0]} — ${prod(f.sku).name.split(' ').slice(0, 3).join(' ')}`, customerId: c.id, stage: 'Prospecting', prob: 10, product: f.sku, amount: +f.amount || 0, close: f.close, owner: S.role === 'Salesman' ? me().id : c.owner });
      closeModal(); toast('Opportunity created'); if (parse().page === 'pipeline') render(); else location.hash = '#/pipeline';
    },
    newCustomer() { modal('New customer', customerForm({}), footSave('saveCustomer', 'Save customer')); },
    saveCustomer(el) {
      const f = formData(); if (!f.name) return toast('Please enter a name');
      if (el.dataset.id) {
        const c = cust(el.dataset.id);
        Object.assign(c, { name: f.name, type: f.type, industry: f.industry || '—', contact: f.contact || f.name, phone: f.phone, email: f.email, area: f.area, gst: f.gst, health: f.health, owner: f.owner || c.owner });
        if (!c.lines.includes(f.line)) c.lines = [f.line, ...c.lines];
        closeModal(); toast('Customer updated'); return render();
      }
      const id = 'C' + (1001 + D.CUSTOMERS.length);
      D.CUSTOMERS.unshift({ id, name: f.name, type: f.type, industry: f.industry || '—', area: f.area, contact: f.contact || f.name, phone: f.phone, email: f.email, owner: S.role === 'Salesman' ? me().id : (D.EMPLOYEES.find((e) => e.role === 'Salesman' && e.area === f.area) || emp('E102')).id, stage: 'Lead', ltv: 0, since: D.TODAY.getUTCFullYear(), csat: 0, health: 'New', lines: [f.line] });
      closeModal(); toast('Customer created'); location.hash = '#/customers/' + id;
    },

    /* activities */
    newActivity() {
      modal('New in-house activity', `<form class="form"><label class="full">Title<input class="input" name="title" placeholder="e.g. Stock count — godown"></label><label>Type<select class="input" name="type">${opt(D.ACT_TYPES)}</select></label><label>Priority<select class="input" name="priority">${opt(['High', 'Medium', 'Low'], 'Medium')}</select></label><label>Due date<input class="input" type="date" name="due" value="${TODAY}"></label><label>Time<input class="input" type="time" name="time" value="15:00"></label><label class="full">Assign to<select class="input" name="owner">${opt(D.EMPLOYEES.map((e) => [e.id, `${e.name} — ${e.designation}`]), me().id)}</select></label></form>`, footSave('saveActivity', 'Create'));
    },
    saveActivity() {
      const f = formData(); if (!f.title) return toast('Please add a title');
      D.ACTIVITIES.unshift({ id: 'A' + (6000 + D.ACTIVITIES.length), title: f.title, type: f.type, owner: f.owner, due: f.due, time: f.time, status: 'To do', priority: f.priority });
      closeModal(); toast('Activity created'); render();
    },
    actToggle(el) { const a = D.ACTIVITIES.find((x) => x.id === el.dataset.id); a.status = el.checked ? 'Done' : 'To do'; toast(el.checked ? 'Task completed' : 'Task reopened'); render(); },

    /* dealers */
    dealer(el) {
      const d = dealer(el.dataset.id); const staff = isStaff();
      const visits = D.VISITS.filter((v) => v.dealerId === d.id && v.status === 'Completed').slice(0, 4);
      modal(esc(d.name), `<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap">${avatar(d.name, 'lg')}<div style="flex:1;min-width:180px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:16px">${esc(d.owner)}</b><span class="tier ${d.tier}">${d.tier}</span></div><div class="muted">${esc(d.address)}</div><div class="subtle">${stars(d.rating)} ${d.rating} · Authorised ${esc(d.line)} dealer since ${d.since}</div></div></div>
        <div class="fields">${[['Phone', d.phone], ['Email', d.email], ['Area', area(d.area).name + ', ' + area(d.area).state], ['Product line', d.line], ...(staff ? [['GSTIN', d.gst], ['Sales rep', emp(d.assignedTo).name], ['YTD sales', inrFull(d.ytd)], ['Target', inrFull(d.target)], ['Open claims', d.openClaims], ['Last visit', fdate(d.lastVisit, 1)]] : [])].map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${esc(v)}</div></div>`).join('')}</div>
        ${staff ? `<h4 style="margin:16px 0 4px">Recent visits</h4><div class="list" style="margin:0 -18px">${visits.map((v) => `<div class="li"><div class="grow"><div class="t">${fdate(v.date)} · ${esc(emp(v.empId).name)}</div><div class="s">${v.checkIn}–${v.checkOut} · ${esc(v.purpose)} · ${esc(v.outcome)}</div></div>${chip(v.gps === 'Verified' ? 'Verified' : v.gps, v.gps === 'Verified' ? 'good' : 'warn')}</div>`).join('') || empty('No visits yet')}</div>` : ''}`,
      `<a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}" target="_blank" rel="noopener">${ic('nav')}Directions</a>${staff ? `<button class="btn primary" data-act="planVisit">${ic('plus')}Plan visit</button>` : `<button class="btn primary" data-act="closeModal">Done</button>`}`, true);
    },
    trackSel(el) { selectStaff(el.dataset.id); },
    newDealer() {
      modal('New dealer', `<form class="form"><label class="full">Dealer / firm name<input class="input" name="name" placeholder="e.g. Ganga Aqua Point"></label><label>Owner<input class="input" name="owner"></label><label>Phone<input class="input" name="phone" type="tel" placeholder="+91"></label><label>Email<input class="input" name="email" type="email"></label><label>GSTIN<input class="input" name="gst" placeholder="19XXXXX0000X1Z5"></label><label>Area<select class="input" name="area">${opt(D.AREAS.map((a) => [a.id, a.name]))}</select></label><label>Product line<select class="input" name="line">${opt(['Water Dispensers', 'Electric Vehicles', 'Refractory Products', 'Wire Mesh Machinery'])}</select></label><label>Tier<select class="input" name="tier">${opt(['Platinum', 'Gold', 'Silver'], 'Silver')}</select></label><label>Annual target (₹)<input class="input" name="target" type="number" value="2500000"></label><label class="full">Address<input class="input" name="address"></label><label class="full">Assigned sales rep<select class="input" name="rep">${opt(D.EMPLOYEES.filter((e) => e.role === 'Salesman').map((e) => [e.id, `${e.name} — ${area(e.area).name}`]))}</select></label></form>`, footSave('saveDealer', 'Add dealer'), true);
    },
    saveDealer() {
      const f = formData(); if (!f.name) return toast('Please enter the dealer name');
      const a = area(f.area);
      D.DEALERS.unshift({ id: 'D' + (2001 + D.DEALERS.length), name: f.name, owner: f.owner || '—', line: f.line, area: f.area, tier: f.tier, phone: f.phone, email: f.email, address: f.address || a.name, gst: f.gst || '—', lat: +(a.lat + (Math.random() - 0.5) * 0.05).toFixed(5), lng: +(a.lng + (Math.random() - 0.5) * 0.05).toFixed(5), since: D.TODAY.getUTCFullYear(), ytd: 0, target: +f.target || 0, lastVisit: null, assignedTo: f.rep, rating: 0, openClaims: 0 });
      S.f.dealerArea = f.area; closeModal(); toast(`${esc(f.name)} added to ${esc(a.name)}`); render();
    },
    editOpp(el) {
      const o = D.OPPS.find((x) => x.id === el.dataset.id);
      modal('Update opportunity', `<p class="muted" style="margin-top:0"><b>${esc(o.name)}</b><br>${esc(cust(o.customerId).name)}</p><form class="form"><label>Stage<select class="input" name="stage">${opt(D.OPP_STAGES, o.stage)}</select></label><label>Amount (₹)<input class="input" type="number" name="amount" value="${o.amount}"></label><label>Expected close<input class="input" type="date" name="close" value="${o.close}"></label><label>Owner<select class="input" name="owner">${opt(D.EMPLOYEES.filter((e) => e.role === 'Salesman').map((e) => [e.id, e.name]), o.owner)}</select></label></form>`, `<a class="btn" href="#/customers/${o.customerId}">Open account</a>` + footSave(`saveOppEdit" data-id="${o.id}`, 'Save'));
    },
    saveOppEdit(el) {
      const o = D.OPPS.find((x) => x.id === el.dataset.id); const f = formData();
      o.stage = f.stage; o.prob = D.PROB[f.stage]; o.amount = +f.amount || 0; o.close = f.close; o.owner = f.owner;
      closeModal(); toast(`Opportunity updated · ${o.stage}`); render();
    },
    editAct(el) {
      const a = D.ACTIVITIES.find((x) => x.id === el.dataset.id);
      modal('Update activity', `<form class="form"><label class="full">Title<input class="input" name="title" value="${esc(a.title)}"></label><label>Status<select class="input" name="status">${opt(['To do', 'In progress', 'Done'], a.status)}</select></label><label>Priority<select class="input" name="priority">${opt(['High', 'Medium', 'Low'], a.priority)}</select></label><label>Due date<input class="input" type="date" name="due" value="${a.due}"></label><label>Time<input class="input" type="time" name="time" value="${a.time}"></label><label class="full">Owner<select class="input" name="owner">${opt(D.EMPLOYEES.map((e) => [e.id, e.name]), a.owner)}</select></label></form>`, `<button class="btn" data-act="deleteAct" data-id="${a.id}" style="margin-right:auto;color:var(--bad)">${ic('x')}Delete</button>` + footSave(`saveActEdit" data-id="${a.id}`, 'Save'));
    },
    saveActEdit(el) {
      const a = D.ACTIVITIES.find((x) => x.id === el.dataset.id); Object.assign(a, formData());
      closeModal(); toast('Activity updated'); render();
    },
    deleteAct(el) {
      const i = D.ACTIVITIES.findIndex((x) => x.id === el.dataset.id);
      if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.innerHTML = ic('alert') + 'Tap again to delete'; return; }
      D.ACTIVITIES.splice(i, 1); closeModal(); toast('Activity deleted'); render();
    },
    setStage(el) {
      const c = cust(el.dataset.id); if (c.stage === el.dataset.v) return;
      c.stage = el.dataset.v; toast(`${esc(c.name)} → ${c.stage}`); render();
    },
    editCustomer(el) {
      const c = cust(el.dataset.id);
      modal('Edit customer', customerForm(c), footSave(`saveCustomer" data-id="${c.id}`, 'Save changes'));
    },
    async resetData(el) {
      if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.innerHTML = ic('alert') + 'Click again to confirm'; setTimeout(() => { if (el.isConnected) { el.dataset.sure = ''; el.innerHTML = ic('refresh') + 'Reset demo data'; } }, 4000); return; }
      try { localStorage.removeItem(DATA_KEY); } catch (e) { /* ignore */ }
      if (API.on) {
        el.disabled = true; el.innerHTML = '<span class="spin"></span>Re-seeding MongoDB…';
        await API.queue;
        const r = await api('/api/reset', { method: 'POST', body: '{}' }).catch(() => null);
        if (!r) { el.disabled = false; el.innerHTML = ic('refresh') + 'Reset demo data'; return toast('Reset failed — see server log'); }
      }
      location.hash = '#/home'; location.reload();
    },

    /* csat */
    rate(el) { S.rating = +el.dataset.v; $$('[data-act="rate"]').forEach((b) => b.classList.toggle('on', +b.dataset.v <= S.rating)); },
    npsPick(el) { S.nps = +el.dataset.v; $$('[data-act="npsPick"]').forEach((b) => b.classList.toggle('on', +b.dataset.v === S.nps)); },
    submitFeedback() {
      if (!S.rating) return toast('Please choose a star rating');
      const f = Object.fromEntries(new FormData($('#surveyForm')).entries());
      D.CSAT.responses.unshift({ id: 'S' + Date.now(), customerId: D.PORTAL_CUSTOMER.id, score: S.rating, nps: S.nps, text: f.comment || '(no comment)', date: TODAY, channel: 'App', touchpoint: f.touchpoint });
      $('#main').innerHTML = `${head('smile', 'g', 'Feedback', 'Thank you!')}<section class="card"><div class="card-b" style="text-align:center;padding:40px 16px">${stars(S.rating)}<h2 style="margin:12px 0 6px">Thanks for rating us ${S.rating}/5</h2><p class="muted">${S.rating <= 2 ? 'We are sorry. A service manager will call you within 24 hours.' : 'Your feedback helps our team serve you better.'}</p><a class="btn primary" href="#/home">Back to home</a></div></section>`;
      S.rating = 0; S.nps = null;
    },
    sendSurvey() {
      const recent = D.CLAIMS.filter((c) => c.status === 'Resolved');
      modal('Send CSAT survey', `<form class="form"><label class="full">Audience<select class="input" name="aud">${opt([['resolved', `Customers with resolved claims (${recent.length})`], ['visits', 'Dealers visited this week'], ['all', `All active customers (${D.CUSTOMERS.length})`]])}</select></label><label>Channel<select class="input" name="ch">${opt(['WhatsApp + SMS', 'WhatsApp', 'SMS', 'Email'])}</select></label><label>Send<select class="input" name="when">${opt(['Now', 'Tomorrow 10:00'])}</select></label></form>`, footSave('confirmSurvey', 'Send survey'));
    },
    confirmSurvey() { const f = formData(); closeModal(); toast(`Survey ${f.when === 'Now' ? 'sent' : 'scheduled'} via ${f.ch}`); },
    followUp(el) {
      const r = D.CSAT.responses.find((x) => x.id === el.dataset.id);
      if (r.followUp) return toast('A follow-up already exists for this feedback');
      r.followUp = true;
      D.ACTIVITIES.unshift({ id: 'A' + (7000 + D.ACTIVITIES.length), title: `Service recovery call — ${cust(r.customerId).name}`, type: 'Service', owner: 'E109', due: TODAY, time: '17:00', status: 'To do', priority: 'High' });
      toast('Service recovery task created for Priya Banerjee (In-house Activity)'); render();
    },

    /* admin */
    async testDb(el) {
      if (!API.on) return toast('Not connected — start the server with “npm start” and open http://localhost:8080');
      el.disabled = true; el.innerHTML = '<span class="spin"></span>Testing…';
      const h = await loadHealth();
      el.disabled = false; el.innerHTML = ic('db') + 'Test connection';
      toast(h.ok ? `MongoDB ${esc(h.version)} OK · ${h.latencyMs} ms ping` : `Connection failed — ${esc(h.error)}`);
    },

    /* export */
    export(el) {
      const what = el.dataset.what;
      const rows = {
        customers: () => [['ID', 'Name', 'Type', 'Industry', 'Area', 'Contact', 'Phone', 'Email', 'Owner', 'Stage', 'Lifetime value', 'CSAT', 'Health'], ...custList().map((c) => [c.id, c.name, c.type, c.industry, area(c.area).name, c.contact, c.phone, c.email, emp(c.owner).name, c.stage, c.ltv, c.csat, c.health])],
        dealers: () => [['ID', 'Dealer', 'Owner', 'Area', 'Line', 'Tier', 'Phone', 'Email', 'GSTIN', 'YTD', 'Target', 'Last visit', 'Sales rep'], ...dealerList().map((d) => [d.id, d.name, d.owner, area(d.area).name, d.line, d.tier, d.phone, d.email, d.gst, d.ytd, d.target, d.lastVisit, emp(d.assignedTo).name])],
        visits: () => [['ID', 'Date', 'Sales rep', 'Dealer', 'Planned', 'In', 'Out', 'Duration (min)', 'Purpose', 'GPS', 'Distance (m)', 'Outcome', 'Status'], ...visitList().map((v) => [v.id, v.date, emp(v.empId).name, dealer(v.dealerId).name, v.planned, v.checkIn, v.checkOut, v.duration, v.purpose, v.gps, v.distance, v.outcome, v.status])],
        claims: () => [['Claim', 'Customer', 'Product', 'Serial', 'Issue', 'Raised', 'Priority', 'Status', 'Assigned to'], ...claimList().map((c) => [c.id, cust(c.customerId).name, prod(c.sku).name, c.serial, c.issue, c.raised, c.priority, c.status, emp(c.assignedTo).name])],
        outcomes: () => [['ID', 'Date', 'Customer', 'Channel', 'Outcome', 'Value', 'Next action', 'Next date', 'By'], ...outList().map((o) => [o.id, o.date, cust(o.customerId).name, o.type, o.result, o.value, o.next, o.nextDate, emp(o.by).name])],
        attendance: () => [['Date', 'Employee', 'In', 'Out', 'Status', 'Mode', 'Location'], ...D.ATTENDANCE.map((a) => [a.date, emp(a.empId).name, fmin(a.in), fmin(a.out), a.status, a.mode, a.inLoc])],
      }[what]();
      const csv = rows.map((r) => r.map((v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = `ngage-${what}-${TODAY}.csv`; a.click();
      toast(`Exported ${rows.length - 1} ${what} rows`);
    },
    exportAll() { ACTIONS.export({ dataset: { what: 'customers' } }); },
  };

  /* ---------------- Permission guards (UI mirror of server RBAC) ---------------- */
  const byId = (arr, id) => arr.find((x) => x.id === id);
  const GUARDS = {
    newCustomer: () => canCreate('CUSTOMERS'),
    editCustomer: (el) => canEdit('CUSTOMERS', cust(el.dataset.id)),
    setStage: (el) => canEdit('CUSTOMERS', cust(el.dataset.id)),
    logOutcome: () => canCreate('OUTCOMES'),
    newClaim: () => canCreate('CLAIMS'),
    claimAdvance: (el) => canEdit('CLAIMS', byId(D.CLAIMS, el.dataset.id)),
    newOpp: () => canCreate('OPPS'),
    editOpp: (el) => canEdit('OPPS', byId(D.OPPS, el.dataset.id)),
    newDealer: () => canCreate('DEALERS'),
    planVisit: () => canCreate('VISITS'),
    checkin: (el) => canEdit('VISITS', byId(D.VISITS, el.dataset.id)),
    checkout: (el) => canEdit('VISITS', byId(D.VISITS, el.dataset.id)),
    checkinNext: () => perm('VISITS').edit !== 'none',
    newActivity: () => canCreate('ACTIVITIES'),
    editAct: (el) => canEdit('ACTIVITIES', byId(D.ACTIVITIES, el.dataset.id)),
    actToggle: (el) => canEdit('ACTIVITIES', byId(D.ACTIVITIES, el.dataset.id)),
    followUp: (el) => canEdit('CSAT_RESPONSES', byId(D.CSAT.responses, el.dataset.id)) && canCreate('ACTIVITIES'),
    punch: () => perm('ATTENDANCE').edit !== 'none',
    sendSurvey: () => perm('CSAT_RESPONSES').edit === 'all',
    export: () => sys('exportData'), exportAll: () => sys('exportData'),
    resetData: () => S.role === 'Admin',
    quickCreate: () => ['CUSTOMERS', 'OPPS', 'OUTCOMES', 'CLAIMS', 'VISITS', 'ACTIVITIES', 'QUOTES'].some(canCreate),
  };
  const STRIP = new Set(['editOpp', 'editAct']);      // cards stay visible but become read-only
  const DISABLE = new Set(['setStage', 'actToggle']);  // shown but disabled
  function applyGuards(root = document) {
    if (!AUTH.me || !root.querySelectorAll) return;
    root.querySelectorAll('[data-act]').forEach((el) => {
      const g = GUARDS[el.dataset.act];
      if (!g || g(el)) return;
      if (STRIP.has(el.dataset.act)) { delete el.dataset.act; el.draggable = false; el.title = ''; el.classList.add('readonly'); }
      else if (DISABLE.has(el.dataset.act)) { el.disabled = true; el.title = 'Read-only for your profile'; }
      else el.hidden = true;
    });
  }
  new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach((n) => n.nodeType === 1 && applyGuards(n.parentNode || n)); }).observe(document.body, { childList: true, subtree: true });

  /* ---------------- Global events ---------------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && ACTIONS[a.dataset.act]) {
      if (a.tagName === 'A' && a.getAttribute('href') && a.getAttribute('href').startsWith('#/')) { closeModal(); return; }
      const link = e.target.closest('a[href]');
      if (link && link !== a && a.contains(link)) return; // nested link inside a clickable card
      if (a.type !== 'checkbox') e.preventDefault();
      const guard = GUARDS[a.dataset.act];
      if (guard && !guard(a)) { if (a.type === 'checkbox') a.checked = !a.checked; return toast('⛔ Your profile doesn\'t allow this action'); }
      ACTIONS[a.dataset.act](a, e); persist(); return;
    }
    const g = e.target.closest('[data-go]');
    if (g && !e.target.closest('a,button')) { if (g.dataset.area) S.f.dealerArea = g.dataset.area; location.hash = g.dataset.go; }
    if (!e.target.closest('.search')) { $('#searchResults').hidden = true; }
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.f;
    if (!k) return;
    S.f[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    S.refresh ? S.refresh() : render();
  });
  document.addEventListener('change', (e) => {
    const inp = e.target; if (!inp.matches || !inp.matches('.dropzone input[type=file]')) return;
    const list = inp.parentElement.querySelector('.dz-list');
    list.innerHTML = Array.from(inp.files).map((f) => f.type.startsWith('image/') ? `<img src="${URL.createObjectURL(f)}" alt="${esc(f.name)}">` : `<span class="chip">${esc(f.name)}</span>`).join('');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); $('#searchResults').hidden = true; } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); $('.search').classList.add('open'); $('#searchInput').focus(); } });

  // Drag & drop for kanban boards
  document.addEventListener('dragstart', (e) => { const c = e.target.closest && e.target.closest('[data-drag]'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.drag); c.classList.add('dragging'); });
  document.addEventListener('dragend', (e) => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) c.classList.remove('dragging'); });
  document.addEventListener('dragover', (e) => { const col = e.target.closest('[data-drop]'); if (col) { e.preventDefault(); $$('.kcol.over').forEach((x) => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
  document.addEventListener('drop', (e) => {
    const col = e.target.closest('[data-drop]'); if (!col) return; e.preventDefault();
    const id = e.dataTransfer.getData('text/plain'), stage = col.dataset.stage;
    const rec = col.dataset.drop === 'opp' ? byId(D.OPPS, id) : byId(D.ACTIVITIES, id);
    if (!canEdit(col.dataset.drop === 'opp' ? 'OPPS' : 'ACTIVITIES', rec)) { $$('.kcol.over').forEach((x) => x.classList.remove('over')); return toast('⛔ You can only move your own records'); }
    if (col.dataset.drop === 'opp') { const o = D.OPPS.find((x) => x.id === id); if (o && o.stage !== stage) { o.stage = stage; o.prob = D.PROB[stage]; toast(`${esc(o.name)} → ${stage}`); } }
    else { const a = D.ACTIVITIES.find((x) => x.id === id); if (a && a.status !== stage) { a.status = stage; toast(`Moved to ${stage}`); } }
    persist(); render();
  });

  // Global search
  $('#searchInput').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase(); const box = $('#searchResults');
    if (q.length < 2) { box.hidden = true; return; }
    const res = [];
    if (isStaff()) {
      D.CUSTOMERS.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5).forEach((c) => res.push([`#/customers/${c.id}`, 'users', c.name, `Customer · ${area(c.area).name}`]));
      D.CLAIMS.filter((c) => (c.id + c.issue).toLowerCase().includes(q)).slice(0, 4).forEach((c) => res.push([`#/warranty/${c.id}`, 'shield', `${c.id} · ${c.issue}`, `Claim · ${c.status}`]));
      if (isMgr()) D.EMPLOYEES.filter((x) => x.name.toLowerCase().includes(q)).slice(0, 3).forEach((x) => res.push(['#/tracking', 'user', x.name, x.designation, x.id]));
    } else D.CLAIMS.filter((c) => c.customerId === D.PORTAL_CUSTOMER.id && (c.id + c.issue).toLowerCase().includes(q)).forEach((c) => res.push([`#/warranty/${c.id}`, 'shield', `${c.id} · ${c.issue}`, c.status]));
    D.DEALERS.filter((d) => (d.name + d.owner + area(d.area).name).toLowerCase().includes(q)).slice(0, 5).forEach((d) => res.push(['dealer:' + d.id, 'store', d.name, `Dealer · ${area(d.area).name}`]));
    box.innerHTML = res.map(([h, i, t, s, sel]) => `<a class="sr" href="${h.startsWith('#') ? h : '#'}" data-sr="${esc(h)}" ${sel ? `data-sel="${sel}"` : ''}><span class="obj-icon c" style="width:30px;height:30px">${ic(i, 'sm')}</span><span><b>${esc(t)}</b><br><span class="subtle">${esc(s)}</span></span></a>`).join('') || '<div class="empty">No matches</div>';
    box.hidden = false;
  });
  $('#searchResults').addEventListener('click', (e) => {
    const a = e.target.closest('[data-sr]'); if (!a) return;
    const h = a.dataset.sr;
    if (a.dataset.sel) S.sel = a.dataset.sel;
    if (h.startsWith('dealer:')) { e.preventDefault(); ACTIONS.dealer({ dataset: { id: h.slice(7) } }); }
    $('#searchResults').hidden = true; $('#searchInput').value = ''; $('.search').classList.remove('open');
  });

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!S.theme) { applyTheme(); render(); } });
  window.addEventListener('hashchange', () => { closeModal(); render(); });

  /* ---------------- Session start ---------------- */
  /** Opened as a local file? Find the running server and switch to it (sign-in needs the server). */
  const SERVER_URLS = ['http://localhost:8080', 'http://127.0.0.1:8080'];
  async function findServer() {
    for (const url of SERVER_URLS) {
      try {
        const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 1500);
        await fetch(url + '/api/auth/config', { mode: 'no-cors', signal: ctrl.signal }); clearTimeout(t);
        return url;
      } catch (e) { /* not reachable */ }
    }
    return null;
  }
  async function start() {
    if (location.protocol === 'file:') {
      const live = await findServer();
      if (live) { location.replace(`${live}/${location.hash || '#/home'}`); return; }
    }
    if (/^https?:$/.test(location.protocol)) {
      try { AUTH.config = await api('/api/auth/config'); } catch (e) { AUTH.config = null; }
      if (AUTH.config) {
        try { return await afterLogin(await api('/api/auth/me')); } catch (e) { return NGC.showLogin(); }
      }
    }
    AUTH.offline = true;
    NGC.showLogin();
  }
  /** Called with the server's /me payload (or an offline demo profile) */
  async function afterLogin(payload) {
    AUTH.me = payload; AUTH.perms = payload.permissions || {}; AUTH.fls = payload.fls || {}; AUTH.system = payload.system || {};
    S.role = payload.user.role; S.f.actMine = true; AUTH.lastActivity = Date.now();
    if (payload.user.mustChangePassword) return NGC.forcePasswordChange(true);
    NGC.hideLogin();
    $('#main').innerHTML = `<div class="empty"><span class="spin" style="color:var(--brand)"></span><div style="margin-top:10px">Loading your workspace…</div></div>`;
    if (!AUTH.offline) await connectApi();
    else if (payload.user.customerId) D.PORTAL_CUSTOMER = D.CUSTOMERS.find((c) => c.id === payload.user.customerId) || D.PORTAL_CUSTOMER;
    renderShell();
    if (!location.hash || location.hash === '#/') location.hash = '#/home';
    render();
  }
  // Client-side idle timeout mirrors the server's (server is authoritative)
  ['click', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => { AUTH.lastActivity = Date.now(); }, { passive: true }));
  setInterval(() => {
    const mins = (AUTH.config && AUTH.config.idleTimeoutMin) || 30;
    if (AUTH.me && !AUTH.offline && Date.now() - AUTH.lastActivity > mins * 60e3) { api('/api/auth/logout', { method: 'POST', body: '{}' }).catch(() => {}); onSessionExpired(`You were signed out after ${mins} minutes of inactivity.`); }
  }, 30e3);

  /* ---------------- Extension surface for js/modules.js ---------------- */
  window.NGC = {
    D, $, $$, esc, ic, ICONS, inr, inrFull, fdate, fmin, emp, cust, dealer, area, prod, avatar, stars, chip, toneOf, TONE,
    head, kpi, card, seg, meter, table, tr, empty, legend, modal, closeModal, toast, formData, footSave, opt, makeMap,
    S, AUTH, API, PAGES, ACTIONS, GUARDS, applyGuards, MODULES, MOD_OBJ, POLICY, render, renderShell, cleanup, persist, api, connectApi, afterLogin, findServer, me, isStaff, isMgr,
    perm, canRead, canCreate, canEdit, canDelete, sys, hiddenField, allowed, TODAY, Charts, store, loadHealth, dbCardHtml, onSessionExpired,
  };
  window.addEventListener('DOMContentLoaded', start);
})();
