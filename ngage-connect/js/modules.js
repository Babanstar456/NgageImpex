/* =========================================================================
   Ngage Connect — login, Setup (RBAC admin) and trading modules
   Products & Price Book · Partners · Quotes (CPQ) · Import Shipments
   Uses the helpers exposed by app.js on window.NGC.
   ========================================================================= */
(function () {
  const N = window.NGC;
  const { D, $, $$, esc, ic, inr, inrFull, fdate, emp, cust, area, prod, avatar, chip, head, kpi, card, seg, meter, table, tr, empty, modal, closeModal, toast, formData, footSave, opt, S, AUTH, API, PAGES, ACTIONS, GUARDS, MODULES, POLICY, api, perm, canRead, canCreate, canEdit, sys, hiddenField, isMgr, me, TODAY, Charts } = N;
  const byId = (arr, id) => (arr || []).find((x) => x.id === id);
  const partner = (id) => byId(D.PARTNERS, id) || { name: '—' };
  const fmtDT = (d) => { if (!d) return '—'; const x = new Date(d); return `${x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} ${x.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`; };
  const device = (ua = '') => `${/Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : /curl|node/i.test(ua) ? 'API client' : 'Browser'} · ${/iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '—'}`;

  /* ======================================================================
     MODULE REGISTRATION (nav order)
     ====================================================================== */
  const insertAfter = (afterId, mod) => { const i = MODULES.findIndex((m) => m.id === afterId); MODULES.splice(i + 1, 0, mod); };
  insertAfter('pipeline', { id: 'quotes', label: 'Quotes', icon: 'rupee', tile: 'v', obj: 'QUOTES', desc: 'Quotations & approvals (CPQ)', custLabel: 'My Quotes' });
  insertAfter('dealers', { id: 'products', label: 'Products', icon: 'pkg', tile: 'g', obj: 'PRODUCTS', desc: 'Catalogue & price book by division' });
  insertAfter('products', { id: 'shipments', label: 'Shipments', icon: 'nav', tile: 'o', obj: 'SHIPMENTS', desc: 'Import consignments to Kolkata / Haldia' });
  insertAfter('shipments', { id: 'partners', label: 'Partners', icon: 'users', tile: 'c', obj: 'PARTNERS', desc: 'Principal suppliers & strategic partners' });
  MODULES.push({ id: 'setup', label: 'Setup', icon: 'key', tile: 'c', desc: 'Users, profiles, security & database', check: () => sys('viewSetup') });

  Object.assign(GUARDS, {
    newQuote: () => canCreate('QUOTES'),
    quoteAction: (el) => canEdit('QUOTES', byId(D.QUOTES, el.dataset.id)) || (el.dataset.to && isMgr()),
    newShipment: () => canCreate('SHIPMENTS'),
    shipAdvance: (el) => canEdit('SHIPMENTS', byId(D.SHIPMENTS, el.dataset.id)),
    editProduct: () => perm('PRODUCTS').edit !== 'none',
    newPartner: () => canCreate('PARTNERS'),
  });

  /* ======================================================================
     LOGIN
     ====================================================================== */
  const DIV_ICONS = { 'Consumables & Spares': 'pkg', 'Consumer Goods': 'smile', 'Electric Vehicles': 'nav', Machineries: 'refresh', Steel: 'store', Services: 'users' };
  function loginHtml(message) {
    const cfg = AUTH.config || {};
    const remembered = N.store.get('email', '');
    const demo = (cfg.demoAccounts || []).sort((a, b) => ['Admin', 'Manager', 'Salesman', 'Employee', 'Customer'].indexOf(a.role) - ['Admin', 'Manager', 'Salesman', 'Employee', 'Customer'].indexOf(b.role));
    return `<div class="login-wrap">
      <section class="login-pane">
        <div class="login-card">
          <span class="logo-chip login-logo"><img src="assets/logo.png" alt="NGAGE"></span>
          <h1>Log in to Ngage Connect</h1>
          <p class="muted" style="margin:0 0 18px">CRM · Field force · Warranty · Trade</p>
          <div id="loginMsg" class="login-msg ${message ? '' : 'hide'}" role="alert">${message ? esc(message) : ''}</div>
          ${AUTH.offline ? `
            <div class="login-msg info">${ic('wifi', 'sm')} <span>The Ngage Connect server isn't running, so sign-in is unavailable. Start it with <code>npm start</code> in the <b>ngage-connect</b> folder, then press <b>Retry</b> — this page will switch to the secure sign-in automatically.</span></div>
            <button class="btn primary block lg" data-act="retryServer" style="margin-bottom:14px">${ic('refresh')}Retry connection</button>
            <div class="subtle" style="margin:4px 0 8px">Or explore the offline demo (sample data, nothing is saved to the database):</div>
            <div class="role-pick">${[['Admin', 'System Administrator', 'key'], ['Manager', 'Regional Manager', 'chart'], ['Salesman', 'Field Sales Executive', 'pin'], ['Employee', 'Service & Back-office', 'clip'], ['Customer', 'Customer Portal', 'user']].map(([r, l, i]) => `<button class="btn" data-act="offlineLogin" data-role="${r}">${ic(i)}<span><b>${r}</b><small>${l}</small></span></button>`).join('')}</div>`
          : `
          <form id="loginForm" novalidate>
            <label for="lgEmail">Email</label>
            <input id="lgEmail" class="input" name="email" type="email" autocomplete="username" value="${esc(remembered)}" required>
            <label for="lgPw">Password</label>
            <div class="pw-field"><input id="lgPw" class="input" name="password" type="password" autocomplete="current-password" required><button type="button" class="btn ghost sm" data-act="togglePw" aria-label="Show password">${ic('lock', 'sm')}Show</button></div>
            <label class="remember"><input type="checkbox" name="remember" ${remembered ? 'checked' : ''}> Remember me</label>
            <button class="btn primary block lg" type="submit" id="lgBtn">Log in</button>
            <div class="login-links"><a href="#" data-act="forgotPw">Forgot your password?</a></div>
          </form>
          ${cfg.demo && demo.length ? `<div class="demo-box"><div class="subtle" style="margin-bottom:8px">${ic('user', 'sm')} Demo accounts — click to fill, then enter the demo password</div><div class="demo-list">${demo.map((u) => `<button class="demo-acc" data-act="demoFill" data-email="${esc(u.email)}"><span class="chip ${u.role === 'Admin' ? 'bad' : u.role === 'Customer' ? 'info' : 'good'}">${esc(u.role)}</span><span><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span></button>`).join('')}</div></div>` : ''}`}
          <p class="subtle login-foot">${ic('lock', 'sm')} Encrypted session · locks after 5 failed attempts · auto sign-out after ${cfg.idleTimeoutMin || 30} min idle</p>
        </div>
        <p class="subtle" style="text-align:center">© ${new Date().getFullYear()} Ngage International Ltd · Ngage Impex Pvt Ltd</p>
      </section>
      <aside class="login-brand" aria-hidden="true">
        <div class="lb-inner">
          <div class="lb-eyebrow">NGAGE GROUP</div>
          <h2>“Making one single occurrence of a business into a regular recurrence.”</h2>
          <div class="lb-divs">${(D.DIVISIONS || []).map((d) => `<div class="lb-div">${ic(DIV_ICONS[d.name] || 'pkg')}<div><b>${esc(d.name)}</b><span>${esc(d.desc)}</span></div></div>`).join('')}</div>
          <div class="lb-offices">${(D.OFFICES || []).map((o) => `<div><b>${esc(o.name.split(' — ')[0])}</b><span>${esc(o.address)}</span></div>`).join('')}</div>
        </div>
      </aside>
    </div>`;
  }
  N.showLogin = function (message) {
    document.body.classList.add('auth-screen');
    const box = $('#login');
    box.hidden = false;
    box.innerHTML = loginHtml(message);
    document.title = 'Log in · Ngage Connect';
    const f = $('#loginForm');
    if (f) {
      (f.elements.email.value ? f.elements.password : f.elements.email).focus();
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('#lgBtn'), msg = $('#loginMsg');
        const email = f.elements.email.value.trim(), password = f.elements.password.value;
        if (!email || !password) { msg.textContent = 'Enter your email and password.'; msg.className = 'login-msg'; return; }
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Logging in…';
        try {
          const me = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
          if (f.elements.remember.checked) N.store.set('email', email); else N.store.set('email', '');
          await N.afterLogin(me);
        } catch (err) {
          msg.textContent = err.message; msg.className = 'login-msg';
          f.elements.password.value = ''; f.elements.password.focus();
          btn.disabled = false; btn.textContent = 'Log in';
        }
      });
    }
  };
  N.hideLogin = function () { document.body.classList.remove('auth-screen'); const box = $('#login'); box.hidden = true; box.innerHTML = ''; };

  /* Offline demo profiles come from the same shared policy file */
  ACTIONS.offlineLogin = (el) => {
    const r = POLICY.DEFAULT_ROLES.find((x) => x._id === el.dataset.role);
    const empId = { Admin: 'E100', Manager: 'E101', Salesman: 'E102', Employee: 'E109' }[r._id] || null;
    const e = emp(empId);
    const user = r._id === 'Customer'
      ? { id: 'offline', name: D.PORTAL_CUSTOMER.name, email: D.PORTAL_CUSTOMER.email, role: 'Customer', customerId: D.PORTAL_CUSTOMER.id, area: D.PORTAL_CUSTOMER.area }
      : { id: 'offline', name: e.name, email: e.email, role: r._id, empId, area: e.area, title: e.designation };
    N.afterLogin({ user, role: { id: r._id, name: r.name, external: r.external }, permissions: r.permissions, fls: r.fls, system: r.system });
  };
  ACTIONS.retryServer = async (el) => {
    el.disabled = true; el.innerHTML = '<span class="spin"></span> Looking for the server…';
    const live = await N.findServer();
    if (live) { location.replace(`${live}/#/home`); return; }
    el.disabled = false; el.innerHTML = `${ic('refresh')}Retry connection`;
    const m = $('#loginMsg'); m.className = 'login-msg'; m.textContent = 'Still not reachable at http://localhost:8080. Make sure “npm start” is running.';
  };
  ACTIONS.demoFill = (el) => { const f = $('#loginForm'); f.elements.email.value = el.dataset.email; f.elements.password.focus(); };
  ACTIONS.togglePw = (el) => { const i = $('#lgPw'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = `${ic('lock', 'sm')}${show ? 'Hide' : 'Show'}`; };
  ACTIONS.forgotPw = () => { const m = $('#loginMsg'); m.className = 'login-msg info'; m.textContent = 'For security, passwords are reset by your administrator (Setup → Users → Reset password). You will receive a one-time password and must set a new one at first login.'; };

  /* ---------- password change (forced or voluntary) ---------- */
  const strength = (pw) => { let n = 0; if (pw.length >= 10) n++; if (pw.length >= 14) n++; if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) n++; if (/\d/.test(pw)) n++; if (/[^A-Za-z0-9]/.test(pw)) n++; return n; };
  N.forcePasswordChange = (forced) => {
    if (forced) { document.body.classList.add('auth-screen'); $('#login').hidden = false; $('#login').innerHTML = '<div class="login-wrap"><section class="login-pane"></section></div>'; }
    const m = modal(forced ? 'Set a new password' : 'Change password', `${forced ? '<p class="muted" style="margin-top:0">You signed in with a temporary password. Choose your own password to continue.</p>' : ''}
      <form class="form" id="pwForm"><label class="full">Current password<input class="input" type="password" name="current" autocomplete="current-password"></label>
      <label class="full">New password<input class="input" type="password" name="next" id="pwNext" autocomplete="new-password"></label>
      <div class="full">${meter(0, 'grad')}<div class="subtle" id="pwHint" style="margin-top:6px">At least 10 characters with upper-case, lower-case and a number.</div></div>
      <label class="full">Confirm new password<input class="input" type="password" name="confirm" autocomplete="new-password"></label></form>`,
    `${forced ? '<button class="btn" data-act="logout">Log out</button>' : '<button class="btn" data-act="closeModal">Cancel</button>'}<button class="btn primary" data-act="savePassword" data-forced="${forced ? 1 : ''}">${ic('check')}Save password</button>`);
    if (forced) { m.querySelector('[data-act="closeModal"]').hidden = true; m.addEventListener('click', (e) => e.stopPropagation(), true); }
    $('#pwNext').addEventListener('input', (e) => { const n = strength(e.target.value); $('#pwForm .meter i').style.width = n * 20 + '%'; $('#pwHint').textContent = ['Too short', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][n]; });
  };
  ACTIONS.changePassword = () => N.forcePasswordChange(false);
  ACTIONS.savePassword = async (el) => {
    const f = Object.fromEntries(new FormData($('#pwForm')).entries());
    if (f.next !== f.confirm) return toast('New passwords do not match');
    try {
      await api('/api/auth/password', { method: 'POST', body: JSON.stringify({ current: f.current, next: f.next }) });
      closeModal(); toast('Password changed · other devices signed out');
      if (el.dataset.forced) N.afterLogin(await api('/api/auth/me'));
    } catch (e) { toast('⛔ ' + esc(e.message)); }
  };

  /* ---------- user menu ---------- */
  ACTIONS.userMenu = () => {
    const u = AUTH.me.user, r = AUTH.me.role;
    modal('Account', `<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">${avatar(u.name, 'lg')}<div><b style="font-size:16px">${esc(u.name)}</b><div class="muted">${esc(u.email || '')}</div><div style="margin-top:4px">${chip(r.name, r.external ? 'info' : 'good')}${AUTH.offline ? ' ' + chip('Offline demo', 'warn') : ''}</div></div></div>
      <div class="fields"><div class="f"><div class="k">Title</div><div>${esc(u.title || '—')}</div></div><div class="f"><div class="k">Area</div><div>${esc(u.area ? area(u.area).name : '—')}</div></div><div class="f"><div class="k">Last login</div><div>${u.lastLogin ? fmtDT(u.lastLogin) : '—'}</div></div><div class="f"><div class="k">Data</div><div>${API.on ? 'MongoDB (live)' : 'Browser (offline)'}</div></div></div>
      <h4 style="margin:16px 0 8px">What you can access</h4>
      <div class="actions">${Object.entries(POLICY.OBJECTS).filter(([o]) => perm(o).read !== 'none').map(([o, l]) => `<span class="chip ${perm(o).edit !== 'none' ? 'good' : ''}" title="read: ${perm(o).read} · edit: ${perm(o).edit}">${esc(l)}</span>`).join('')}</div>`,
    `${AUTH.offline ? '' : '<button class="btn" data-act="changePassword">' + ic('key') + 'Change password</button>'}${sys('viewSetup') ? `<a class="btn" href="#/setup/users">${ic('key')}Setup</a>` : ''}<button class="btn primary" data-act="logout">${ic('logout')}Log out</button>`);
  };
  ACTIONS.logout = async () => {
    if (!AUTH.offline) await api('/api/auth/logout', { method: 'POST', body: '{}' }).catch(() => {});
    location.hash = '#/home'; location.reload();
  };

  /* ======================================================================
     PRODUCTS & PRICE BOOK
     ====================================================================== */
  S.f.prodDiv = 'All'; S.f.prodQ = '';
  const prodStats = (p) => ({
    pipe: D.OPPS.filter((o) => o.product === p.sku && !o.stage.startsWith('Closed')).reduce((a, o) => a + (o.amount || 0), 0),
    claims: D.CLAIMS.filter((c) => c.sku === p.sku).length,
    inbound: (D.SHIPMENTS || []).filter((x) => x.sku === p.sku && x.stage !== 'Delivered').reduce((a, x) => a + x.qty, 0),
  });
  function productCards() {
    const q = S.f.prodQ.toLowerCase();
    const list = D.PRODUCTS.filter((p) => (S.f.prodDiv === 'All' || p.division === S.f.prodDiv) && (!q || (p.name + p.sku + p.subcategory).toLowerCase().includes(q)));
    return list.map((p) => {
      const st = prodStats(p), dv = (D.DIVISIONS || []).find((d) => d.name === p.division) || {};
      return `<article class="card pcard click" data-act="product" data-id="${esc(p.sku)}">
        <div class="pc-top" style="--c:var(--${dv.color || 's1'})"><span class="pc-div">${esc(p.division)}</span><span class="subtle">${esc(p.sku)}</span></div>
        <div class="card-b"><h3 style="margin:2px 0 4px;font-size:15px">${esc(p.name)}</h3><div class="subtle">${esc(p.subcategory || p.line)}${p.principal ? ` · ${esc(partner(p.principal).name)}` : ''}</div>
          <div class="pc-price">${p.listPrice != null ? `${inrFull(p.listPrice)}<small> / ${esc(p.unit)}</small>` : '<span class="subtle">Price on request</span>'}</div>
          <div class="pc-stats">${isStaff() ? `<span title="Open pipeline">${ic('chart', 'sm')}${inr(st.pipe)}</span>` : ''}<span title="Warranty">${ic('shield', 'sm')}${p.warrantyMonths ? p.warrantyMonths + ' mo' : '—'}</span>${isStaff() ? `<span title="Inbound">${ic('nav', 'sm')}${st.inbound || 0}</span>` : ''}</div></div></article>`;
    }).join('') || empty('No products match');
  }
  const isStaff = () => S.role !== 'Customer';
  PAGES.products = () => {
    const divs = D.DIVISIONS || [];
    const html = `${head('pkg', 'g', 'Price book', 'Products & services', canCreate('QUOTES') ? `<button class="btn primary" data-act="newQuote">${ic('plus')}New quote</button>` : '')}
      <div class="chips-row">${['All', ...divs.map((d) => d.name)].map((d) => { const n = d === 'All' ? D.PRODUCTS.length : D.PRODUCTS.filter((p) => p.division === d).length; const dv = divs.find((x) => x.name === d); return `<button class="area-chip ${S.f.prodDiv === d ? 'on' : ''}" data-act="prodDiv" data-v="${esc(d)}"><b>${esc(d)}</b><span>${n} items${dv ? ' · ' + esc(dv.desc.split(';')[0]).slice(0, 38) : ''}</span></button>`; }).join('')}</div>
      <div class="toolbar"><input class="input" style="flex:1;min-width:200px" placeholder="Search product, SKU or category…" data-f="prodQ" value="${esc(S.f.prodQ)}"></div>
      <div class="pgrid" id="prodGrid">${productCards()}</div>`;
    return { html, refresh() { $('#prodGrid').innerHTML = productCards(); } };
  };
  ACTIONS.prodDiv = (el) => { S.f.prodDiv = el.dataset.v; if (!location.hash.startsWith('#/products')) location.hash = '#/products'; else N.render(); };
  ACTIONS.product = (el) => {
    const p = D.PRODUCTS.find((x) => x.sku === el.dataset.id); const st = prodStats(p);
    modal(esc(p.name), `<div class="actions" style="margin-bottom:12px">${chip(p.division, 'info')}${chip(p.active === false ? 'Inactive' : 'Active')}</div>
      <div class="fields">${[['SKU', p.sku], ['Category', p.subcategory || p.line], ['Product line', p.line], ['List price', p.listPrice != null ? `${inrFull(p.listPrice)} / ${p.unit}` : 'Hidden for your profile'], ['Warranty', p.warrantyMonths ? `${p.warrantyMonths} months` : 'Not applicable'], ['Principal partner', p.principal ? partner(p.principal).name : '—'], ...(isStaff() ? [['Open pipeline', inr(st.pipe)], ['Warranty claims', st.claims], ['Inbound quantity', `${st.inbound} ${p.unit}`]] : [])].map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${esc(v)}</div></div>`).join('')}</div>`,
    `${perm('PRODUCTS').edit !== 'none' ? `<button class="btn" data-act="editProduct" data-id="${esc(p.sku)}">${ic('key')}Edit price</button>` : ''}${canCreate('QUOTES') ? `<button class="btn primary" data-act="newQuote" data-sku="${esc(p.sku)}">${ic('plus')}Quote this</button>` : '<button class="btn primary" data-act="closeModal">Close</button>'}`, true);
  };
  ACTIONS.editProduct = (el) => {
    const p = D.PRODUCTS.find((x) => x.sku === el.dataset.id);
    modal('Edit price book entry', `<form class="form"><label class="full">Product<input class="input" value="${esc(p.name)}" disabled></label><label>List price (₹ per ${esc(p.unit)})<input class="input" type="number" name="listPrice" min="0" value="${p.listPrice}"></label><label>Warranty (months)<input class="input" type="number" name="warrantyMonths" min="0" max="120" value="${p.warrantyMonths}"></label><label>Status<select class="input" name="active">${opt([['true', 'Active'], ['false', 'Inactive']], String(p.active !== false))}</select></label></form>`, footSave(`saveProduct" data-id="${esc(p.sku)}`, 'Save'));
  };
  ACTIONS.saveProduct = (el) => { const p = D.PRODUCTS.find((x) => x.sku === el.dataset.id); const f = formData(); p.listPrice = +f.listPrice; p.warrantyMonths = +f.warrantyMonths; p.active = f.active === 'true'; closeModal(); toast('Price book updated'); N.render(); };

  /* ======================================================================
     PARTNERS
     ====================================================================== */
  PAGES.partners = () => {
    const html = `${head('users', 'c', 'Principal suppliers & strategic partners', 'Partners', canCreate('PARTNERS') ? `<button class="btn primary" data-act="newPartner">${ic('plus')}New partner</button>` : '')}
      <div class="grid">${D.PARTNERS.map((pt) => {
        const prods = D.PRODUCTS.filter((p) => p.principal === pt.id), ships = (D.SHIPMENTS || []).filter((x) => x.partnerId === pt.id);
        return `<section class="card s4"><div class="card-h">${avatar(pt.name)}<h3>${esc(pt.name)}<div class="subtle" style="font-weight:400">${esc(pt.category || '')} · ${esc(pt.country)}</div></h3>${chip(pt.status)}</div>
          <div class="card-b"><div class="fields"><div class="f"><div class="k">Relationship</div><div>${esc(pt.relationship || '—')}</div></div><div class="f"><div class="k">Division</div><div>${esc(pt.division || '—')}</div></div><div class="f"><div class="k">Partner since</div><div>${pt.since || '—'}</div></div><div class="f"><div class="k">Contact</div><div>${esc(pt.contact || '—')}</div></div></div>
          <h4 style="margin:14px 0 6px">Products supplied (${prods.length})</h4><div class="actions">${prods.map((p) => `<button class="chip" data-act="prodDiv" data-v="${esc(p.division)}">${esc(p.name)}</button>`).join('') || '<span class="subtle">Strategic partnership — no catalogue items linked</span>'}</div>
          <h4 style="margin:14px 0 6px">Shipments</h4><div class="subtle">${ships.filter((x) => x.stage !== 'Delivered').length} in progress · ${ships.filter((x) => x.stage === 'Delivered').length} delivered</div></div></section>`;
      }).join('')}</div>`;
    return { html };
  };
  ACTIONS.newPartner = () => modal('New partner', `<form class="form"><label class="full">Company name<input class="input" name="name"></label><label>Country<input class="input" name="country" value="China"></label><label>Category<input class="input" name="category" placeholder="e.g. Graphite manufacturer"></label><label>Relationship<select class="input" name="relationship">${opt(['Principal supplier', 'Strategic partner', 'Logistics partner'])}</select></label><label>Division<select class="input" name="division">${opt(D.DIVISIONS.map((d) => d.name))}</select></label><label>Status<select class="input" name="status">${opt(['Active', 'Prospective'])}</select></label><label>Contact<input class="input" name="contact"></label></form>`, footSave('savePartner', 'Create'));
  ACTIONS.savePartner = () => { const f = formData(); if (!f.name) return toast('Enter a name'); D.PARTNERS.push({ id: 'P' + String(D.PARTNERS.length + 1).padStart(2, '0') + Date.now().toString(36).slice(-3), ...f, since: new Date().getFullYear() }); closeModal(); toast('Partner created'); N.render(); };

  /* ======================================================================
     QUOTES (CPQ) with approval process
     ====================================================================== */
  const QFLOW = ['Draft', 'Pending Approval', 'Approved', 'Sent', 'Accepted'];
  const qTotals = (q) => {
    const sub = q.items.reduce((a, it) => a + it.qty * it.price, 0);
    const disc = (sub * (q.discountPct || 0)) / 100, taxable = sub - disc, gst = (taxable * (q.gstPct || 0)) / 100;
    return { sub, disc, taxable, gst, total: taxable + gst };
  };
  S.f.quoteStatus = 'Open';
  const quoteList = () => D.QUOTES.filter((q) => S.f.quoteStatus === 'All' || (S.f.quoteStatus === 'Open' ? !['Accepted', 'Rejected'].includes(q.status) : q.status === S.f.quoteStatus));
  const QCOLS = [{ h: 'Quote' }, { h: 'Customer' }, { h: 'Items' }, { h: 'Total (incl. GST)', r: 1 }, { h: 'Discount', r: 1 }, { h: 'Status' }, { h: 'Valid until' }, { h: 'Owner' }];
  const quoteRows = (l) => l.map((q) => { const t = qTotals(q); return tr(QCOLS, [`<b>${q.id}</b><div class="subtle">${fdate(q.created, 1)}</div>`, esc(cust(q.customerId).name), esc(q.items.map((i) => prod(i.sku).name).join(', ')).slice(0, 60), `<span class="num">${inrFull(t.total)}</span>`, q.discountPct != null ? `<span class="num">${q.discountPct}%</span>` : '—', chip(q.status, q.status === 'Pending Approval' ? 'warn' : q.status === 'Sent' ? 'info' : ''), fdate(q.validUntil), esc(emp(q.owner).name)], `class="click" data-go="#/quotes/${q.id}"`); }).join('') || `<tr><td colspan="8">${empty('No quotes')}</td></tr>`;
  PAGES.quotes = (id) => {
    if (id) return quoteDetail(id);
    const all = D.QUOTES, open = all.filter((q) => !['Accepted', 'Rejected'].includes(q.status));
    const decided = all.filter((q) => ['Accepted', 'Rejected'].includes(q.status));
    const html = `${head('rupee', 'v', S.role === 'Customer' ? 'Your quotations' : 'CPQ', S.role === 'Customer' ? 'My quotes' : 'Quotes', canCreate('QUOTES') ? `<button class="btn primary" data-act="newQuote">${ic('plus')}New quote</button>` : '')}
      ${S.role !== 'Customer' ? `<div class="grid" style="margin-bottom:16px">
        ${kpi('Open quote value', inr(open.reduce((a, q) => a + qTotals(q).total, 0)), `${open.length} quotes`, '', 'rupee')}
        ${kpi('Awaiting approval', all.filter((q) => q.status === 'Pending Approval').length, 'discount above 10%', '', 'clock')}
        ${kpi('Acceptance rate', Math.round((all.filter((q) => q.status === 'Accepted').length / Math.max(1, decided.length)) * 100) + '%', `${decided.length} decided`, 'up', 'check')}
        ${kpi('Avg discount', hiddenField('QUOTES', 'discountPct') ? '—' : (all.reduce((a, q) => a + (q.discountPct || 0), 0) / Math.max(1, all.length)).toFixed(1) + '%', 'approval needed above 10%', '', 'chart')}
      </div>` : ''}
      <div class="toolbar">${seg('quoteStatus', ['Open', 'All', ...QFLOW, 'Rejected'])}</div>
      <section class="card"><div class="card-b flush">${table(QCOLS, quoteRows(quoteList()), { bodyId: 'quoteBody' })}</div></section>`;
    return { html, refresh() { $('#quoteBody').innerHTML = quoteRows(quoteList()); } };
  };
  function quoteDetail(id) {
    const q = byId(D.QUOTES, id);
    if (!q) return { html: empty('Quote not found or not shared with you') };
    const t = qTotals(q), c = cust(q.customerId);
    const editable = q.status === 'Draft' && canEdit('QUOTES', q);
    const si = QFLOW.indexOf(q.status);
    const actions = [];
    if (canEdit('QUOTES', q) || isMgr()) {
      if (q.status === 'Draft') actions.push(q.discountPct > 10 ? ['Pending Approval', 'Submit for approval', 'primary'] : ['Approved', 'Finalise quote', 'primary']);
      if (q.status === 'Pending Approval' && isMgr()) actions.push(['Rejected', 'Reject', ''], ['Approved', 'Approve discount', 'primary']);
      if (q.status === 'Approved') actions.push(['Draft', 'Revise', ''], ['Sent', 'Mark as sent', 'primary']);
      if (q.status === 'Sent') actions.push(['Rejected', 'Customer declined', ''], ['Accepted', 'Customer accepted', 'primary']);
    }
    const ICOLS = [{ h: 'Product' }, { h: 'Qty', r: 1 }, { h: 'Unit price', r: 1 }, { h: 'Line total', r: 1 }, { h: '' }];
    const rows = q.items.map((it, i) => tr(ICOLS, [
      editable ? `<select class="input" data-qline="${i}" data-k="sku" style="width:100%">${opt(D.PRODUCTS.filter((p) => p.active !== false).map((p) => [p.sku, p.name]), it.sku)}</select>` : `<b>${esc(prod(it.sku).name)}</b><div class="subtle">${esc(it.sku)} · ${esc(prod(it.sku).unit || '')}</div>`,
      editable ? `<input class="input num" type="number" min="0.01" step="any" data-qline="${i}" data-k="qty" value="${it.qty}" style="width:90px;text-align:right">` : `<span class="num">${it.qty}</span>`,
      editable ? `<input class="input num" type="number" min="0" data-qline="${i}" data-k="price" value="${it.price}" style="width:130px;text-align:right">` : `<span class="num">${inrFull(it.price)}</span>`,
      `<span class="num"><b>${inrFull(it.qty * it.price)}</b></span>`,
      editable && q.items.length > 1 ? `<button class="btn sm ghost" data-act="quoteLineDel" data-id="${q.id}" data-i="${i}" aria-label="Remove line">${ic('x', 'sm')}</button>` : '',
    ])).join('');
    const html = `${head('rupee', 'v', `Quote · ${esc(c.name)}`, `${q.id}`, `<button class="btn" data-act="quotePrint" data-id="${q.id}">${ic('download')}Preview / PDF</button>${actions.map(([to, l, cls]) => `<button class="btn ${cls}" data-act="quoteAction" data-id="${q.id}" data-to="${to}">${l}</button>`).join('')}<a class="btn" href="#/quotes">Back</a>`)}
      <div class="grid">
        <section class="card s12"><div class="card-b" style="padding-top:16px"><div class="path">${(q.status === 'Rejected' ? ['Draft', 'Rejected'] : QFLOW).map((st, i) => `<div class="step ${q.status === 'Rejected' ? (st === 'Rejected' ? 'cur' : 'done') : i < si ? 'done' : i === si ? 'cur' : ''}">${st}</div>`).join('')}</div>
          ${q.status === 'Pending Approval' ? `<div class="login-msg info" style="margin-top:12px">${ic('clock', 'sm')} <span>Discount of ${q.discountPct}% exceeds the 10% limit — waiting for a Regional Manager to approve.</span></div>` : ''}</div></section>
        ${card('Line items', table(ICOLS, rows) + (editable ? `<div style="padding:12px 16px"><button class="btn sm" data-act="quoteLineAdd" data-id="${q.id}">${ic('plus', 'sm')}Add product</button></div>` : ''), { span: 's8', icon: 'pkg', flush: true })}
        <section class="card s4"><div class="card-h">${ic('rupee')}<h3>Summary</h3></div><div class="card-b">
          <div class="qsum"><span>Subtotal</span><b class="num">${inrFull(t.sub)}</b></div>
          <div class="qsum"><span>Discount ${editable ? `<input class="input num" type="number" min="0" max="50" step="0.5" data-qfield="discountPct" data-id="${q.id}" value="${q.discountPct}" style="width:70px;height:28px;text-align:right">` : `${q.discountPct}`}%</span><b class="num">− ${inrFull(t.disc)}</b></div>
          <div class="qsum"><span>Taxable value</span><b class="num">${inrFull(t.taxable)}</b></div>
          <div class="qsum"><span>GST ${q.gstPct}%</span><b class="num">${inrFull(t.gst)}</b></div>
          <div class="qsum total"><span>Total</span><b class="num">${inrFull(t.total)}</b></div>
          ${q.discountPct > 10 && q.status === 'Draft' ? `<p class="subtle">${ic('alert', 'sm')} Discount above 10% will need manager approval.</p>` : ''}
          <div class="fields" style="grid-template-columns:1fr;margin-top:10px"><div class="f"><div class="k">Customer</div><div>${S.role === 'Customer' ? esc(c.name) : `<a href="#/customers/${c.id}">${esc(c.name)}</a>`}</div></div><div class="f"><div class="k">Valid until</div><div>${fdate(q.validUntil, 1)}</div></div><div class="f"><div class="k">Prepared by</div><div>${esc(emp(q.owner).name)}</div></div>${q.margin != null && S.role !== 'Customer' ? `<div class="f"><div class="k">Est. margin</div><div>${q.margin}%</div></div>` : ''}</div>
        </div></section>
        ${card('Terms & notes', editable ? `<textarea class="input" style="width:100%" rows="3" data-qfield="notes" data-id="${q.id}">${esc(q.notes || '')}</textarea>` : `<p class="muted" style="margin:0">${esc(q.notes || '—')}</p>`, { span: 's12', icon: 'clip' })}
      </div>`;
    return { html };
  }
  // inline editing of quote lines (change event → recalculate & persist)
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.qline != null || el.dataset.qfield) {
      const q = byId(D.QUOTES, N.S.lastPage && location.hash.split('/')[2]);
      if (!q || !canEdit('QUOTES', q)) return;
      if (el.dataset.qfield) q[el.dataset.qfield] = el.dataset.qfield === 'notes' ? el.value : Math.max(0, Math.min(50, +el.value || 0));
      else { const it = q.items[+el.dataset.qline]; if (el.dataset.k === 'sku') { it.sku = el.value; it.price = prod(el.value).listPrice || 0; } else it[el.dataset.k] = Math.max(0, +el.value || 0); }
      N.persist(); N.render();
    }
  });
  ACTIONS.quoteLineAdd = (el) => { const q = byId(D.QUOTES, el.dataset.id); const p = D.PRODUCTS.find((x) => x.division === prod(q.items[0].sku).division && !q.items.some((i) => i.sku === x.sku)) || D.PRODUCTS[0]; q.items.push({ sku: p.sku, qty: 1, price: p.listPrice || 0 }); N.render(); };
  ACTIONS.quoteLineDel = (el) => { const q = byId(D.QUOTES, el.dataset.id); q.items.splice(+el.dataset.i, 1); N.render(); };
  ACTIONS.quoteAction = (el) => {
    const q = byId(D.QUOTES, el.dataset.id), to = el.dataset.to;
    if ((to === 'Approved' || to === 'Sent') && q.discountPct > 10 && !isMgr() && q.status !== 'Approved') return toast('⛔ Discounts above 10% need manager approval — submit for approval first');
    q.status = to;
    if (to === 'Accepted' && q.opportunityId) { const o = byId(D.OPPS, q.opportunityId); if (o && canEdit('OPPS', o)) { o.stage = 'Closed Won'; o.prob = 100; o.amount = Math.round(qTotals(q).taxable); } }
    toast(`${q.id} → ${to}${to === 'Accepted' ? ' · opportunity marked Closed Won' : ''}`); N.render();
  };
  ACTIONS.newQuote = (el) => {
    const sku = el && el.dataset && el.dataset.sku;
    const custs = D.CUSTOMERS.filter((c) => POLICY.inScope('QUOTES', perm('QUOTES').read, { owner: c.owner, customerId: c.id }, { empId: me().id }) || perm('QUOTES').read === 'all');
    modal('New quote', `<form class="form"><label class="full">Customer<select class="input" name="cust">${opt(custs.map((c) => [c.id, c.name]))}</select></label>
      <label class="full">Opportunity (optional)<select class="input" name="opp"><option value="">— none —</option>${opt(D.OPPS.filter((o) => !o.stage.startsWith('Closed')).map((o) => [o.id, `${o.name}`]))}</select></label>
      <label>First product<select class="input" name="sku">${opt(D.PRODUCTS.filter((p) => p.active !== false).map((p) => [p.sku, `${p.name} (${p.division})`]), sku)}</select></label><label>Quantity<input class="input" type="number" name="qty" min="1" value="1"></label>
      <label>Valid for (days)<input class="input" type="number" name="days" min="1" max="90" value="15"></label></form>`, footSave('saveQuote', 'Create draft'));
  };
  ACTIONS.saveQuote = () => {
    const f = formData(); const c = cust(f.cust); const p = prod(f.sku);
    const id = 'Q-' + (26101 + D.QUOTES.length + Math.floor(Math.random() * 900));
    const valid = new Date(Date.parse(TODAY) + (+f.days || 15) * 864e5).toISOString().slice(0, 10);
    D.QUOTES.unshift({ id, opportunityId: f.opp || null, customerId: c.id, owner: S.role === 'Salesman' ? me().id : c.owner, items: [{ sku: p.sku, qty: +f.qty || 1, price: p.listPrice || 0 }], discountPct: 0, gstPct: 18, currency: 'INR', validUntil: valid, created: TODAY, status: 'Draft', margin: 15, notes: 'Prices ex-works Kolkata. Delivery 4–6 weeks from PO. Payment: 30% advance, balance against delivery.' });
    closeModal(); toast(`Draft ${id} created`); location.hash = '#/quotes/' + id;
  };
  ACTIONS.quotePrint = (el) => {
    const q = byId(D.QUOTES, el.dataset.id), c = cust(q.customerId), t = qTotals(q), office = (D.OFFICES || [])[1] || {};
    modal('Quotation preview', `<div class="print-doc" id="printDoc">
      <div class="pd-head"><img src="assets/logo.png" alt="NGAGE"><div style="text-align:right"><b>${esc(office.name ? office.name.split(' — ')[1] : 'Ngage Impex Pvt Ltd')}</b><br>${esc(office.address || '')}<br>${esc(office.email || '')}</div></div>
      <div class="pd-bar"></div>
      <div class="pd-meta"><div><div class="subtle">QUOTATION</div><h2 style="margin:2px 0">${q.id}</h2><div>Date: ${fdate(q.created, 1)} · Valid until: ${fdate(q.validUntil, 1)}</div></div><div><div class="subtle">BILL TO</div><b>${esc(c.name)}</b><br>${esc(c.contact || '')}<br>${esc(area(c.area).name || '')}${c.gst ? `<br>GSTIN ${esc(c.gst)}` : ''}</div></div>
      <table class="pd-tbl"><thead><tr><th>#</th><th>Description</th><th>HSN/SKU</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Amount (₹)</th></tr></thead><tbody>${q.items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(prod(it.sku).name)}</td><td>${esc(it.sku)}</td><td class="r">${it.qty} ${esc(prod(it.sku).unit || '')}</td><td class="r">${it.price.toLocaleString('en-IN')}</td><td class="r">${(it.qty * it.price).toLocaleString('en-IN')}</td></tr>`).join('')}</tbody></table>
      <div class="pd-tot">${[['Subtotal', t.sub], [`Discount (${q.discountPct}%)`, -t.disc], ['Taxable value', t.taxable], [`GST @ ${q.gstPct}%`, t.gst]].map(([k, v]) => `<div><span>${k}</span><span>${(v < 0 ? '− ' : '') + inrFull(Math.abs(v))}</span></div>`).join('')}<div class="grand"><span>Total</span><span>${inrFull(t.total)}</span></div></div>
      <div class="pd-notes"><b>Terms</b><p>${esc(q.notes || '')}</p><p class="subtle">Prepared by ${esc(emp(q.owner).name)} · Ngage Connect · This is a computer-generated quotation.</p></div>
    </div>`, `<button class="btn" data-act="closeModal">Close</button><button class="btn primary" data-act="doPrint">${ic('download')}Print / Save as PDF</button>`, true);
  };
  ACTIONS.doPrint = () => window.print();

  /* ======================================================================
     IMPORT SHIPMENTS
     ====================================================================== */
  const SFLOW = () => D.SHIP_STAGES || ['PO Placed', 'In Production', 'Shipped', 'At Port', 'Customs Cleared', 'Delivered'];
  S.f.shipStage = 'Active';
  const shipList = () => (D.SHIPMENTS || []).filter((x) => S.f.shipStage === 'All' || (S.f.shipStage === 'Active' ? x.stage !== 'Delivered' : x.stage === S.f.shipStage)).sort((a, b) => (a.eta || '').localeCompare(b.eta || ''));
  const SCOLS = [{ h: 'Shipment' }, { h: 'Product' }, { h: 'Partner' }, { h: 'Route' }, { h: 'Vessel / container' }, { h: 'ETA' }, { h: 'Stage' }, { h: 'For customer' }];
  const shipRows = (l) => l.map((x) => tr(SCOLS, [`<b>${x.id}</b><div class="subtle">${esc(x.incoterm)} · BL ${esc(x.bl || '—')}</div>`, `${esc(prod(x.sku).name)}<div class="subtle">${x.qty} ${esc(x.unit)}</div>`, esc(partner(x.partnerId).name), `${esc(x.origin)} → ${esc(x.port)}`, `${esc(x.vessel || '—')}<div class="subtle">${esc(x.container || '')}</div>`, `${fdate(x.eta)}${x.stage !== 'Delivered' && x.eta && x.eta < TODAY ? ' ' + chip('Overdue', 'bad') : ''}`, chip(x.stage, x.stage === 'Delivered' ? 'good' : ['At Port', 'Customs Cleared'].includes(x.stage) ? 'warn' : 'info'), x.forCustomer ? esc(cust(x.forCustomer).name) : '—'], `class="click" data-go="#/shipments/${x.id}"`)).join('') || `<tr><td colspan="8">${empty('No shipments')}</td></tr>`;
  PAGES.shipments = (id) => {
    if (id) return shipmentDetail(id);
    const all = D.SHIPMENTS || [], st = SFLOW();
    const in7 = all.filter((x) => x.stage !== 'Delivered' && x.eta >= TODAY && x.eta <= D.daysAgo(-7)).length;
    const html = `${head('nav', 'o', 'Import logistics · China / Hong Kong → India', 'Shipments', canCreate('SHIPMENTS') ? `<button class="btn primary" data-act="newShipment">${ic('plus')}New shipment</button>` : '')}
      <div class="grid" style="margin-bottom:16px">
        ${kpi('In transit', all.filter((x) => x.stage === 'Shipped').length, 'on the water', '', 'nav')}
        ${kpi('At port / customs', all.filter((x) => ['At Port', 'Customs Cleared'].includes(x.stage)).length, 'Kolkata & Haldia', '', 'clock')}
        ${kpi('Arriving in 7 days', in7, '', '', 'pin')}
        ${kpi('Import value (active)', hiddenField('SHIPMENTS', 'valueUSD') ? '—' : '$' + (all.filter((x) => x.stage !== 'Delivered').reduce((a, x) => a + (x.valueUSD || 0), 0) / 1000).toFixed(0) + 'K', 'CIF / FOB value', '', 'rupee')}
      </div>
      <section class="card" style="margin-bottom:16px"><div class="card-b" style="padding:14px 16px"><div class="ship-flow">${st.map((s, i) => `<button class="sf-step ${S.f.shipStage === s ? 'on' : ''}" data-act="seg" data-k="shipStage" data-v="${esc(s)}"><span class="sf-n">${all.filter((x) => x.stage === s).length}</span><span>${esc(s)}</span></button>${i < st.length - 1 ? `<span class="sf-arrow">${ic('chev', 'sm')}</span>` : ''}`).join('')}</div></div></section>
      <div class="toolbar">${seg('shipStage', ['Active', 'All', ...st])}</div>
      <section class="card"><div class="card-b flush">${table(SCOLS, shipRows(shipList()), { bodyId: 'shipBody' })}</div></section>`;
    return { html, refresh() { N.render(); } };
  };
  function shipmentDetail(id) {
    const x = byId(D.SHIPMENTS, id);
    if (!x) return { html: empty('Shipment not found') };
    const st = SFLOW(), si = st.indexOf(x.stage), next = st[si + 1];
    const fields = [['Product', `${prod(x.sku).name} (${x.sku})`], ['Quantity', `${x.qty} ${x.unit}`], ['Partner', partner(x.partnerId).name], ['Incoterm', x.incoterm], ['Origin', x.origin], ['Destination port', x.port], ['Vessel', x.vessel || '—'], ['Container', x.container || '—'], ['Bill of lading', x.bl || '—'], ['ETD', fdate(x.etd, 1)], ['ETA', fdate(x.eta, 1)], ['For customer', x.forCustomer ? cust(x.forCustomer).name : 'Stock'], ...(x.valueUSD != null ? [['Value', '$' + x.valueUSD.toLocaleString('en-US')]] : []), ...(x.dutyINR != null ? [['Est. customs duty', inrFull(x.dutyINR)]] : [])];
    const html = `${head('nav', 'o', 'Import shipment', `${x.id} · ${esc(prod(x.sku).name)}`, `${next ? `<button class="btn primary" data-act="shipAdvance" data-id="${x.id}">${ic('check')}Mark “${esc(next)}”</button>` : ''}<a class="btn" href="#/shipments">Back</a>`)}
      <div class="grid">
        <section class="card s12"><div class="card-b" style="padding-top:16px"><div class="path">${st.map((s, i) => `<div class="step ${i < si ? 'done' : i === si ? 'cur' : ''}">${s}</div>`).join('')}</div></div></section>
        ${card('Shipment details', `<div class="fields">${fields.map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${esc(v)}</div></div>`).join('')}</div>`, { span: 's8', icon: 'pkg' })}
        ${card('Tracking history', `<ul class="tl">${[...(x.history || [])].reverse().map((h, i) => `<li class="${i === 0 ? 'cur' : 'done'}"><div class="t">${esc(h.stage)}</div><div class="subtle">${fdate(h.at, 1)}${h.by ? ' · ' + esc(h.by) : ''}</div></li>`).join('')}</ul>`, { span: 's4', icon: 'clock' })}
      </div>`;
    return { html };
  }
  ACTIONS.shipAdvance = (el) => {
    const x = byId(D.SHIPMENTS, el.dataset.id), st = SFLOW(), next = st[st.indexOf(x.stage) + 1];
    if (!next) return;
    x.stage = next; x.history = [...(x.history || []), { stage: next, at: TODAY, by: me().name }];
    if (next === 'Shipped' && !x.etd) x.etd = TODAY;
    toast(`${x.id} → ${next}`); N.render();
  };
  ACTIONS.newShipment = () => {
    modal('New import shipment', `<form class="form"><label>Partner<select class="input" name="partnerId">${opt(D.PARTNERS.map((p) => [p.id, p.name]))}</select></label><label>Product<select class="input" name="sku">${opt(D.PRODUCTS.filter((p) => p.line !== 'Business Services').map((p) => [p.sku, p.name]))}</select></label>
      <label>Quantity<input class="input" type="number" name="qty" min="1" value="10"></label><label>Incoterm<select class="input" name="incoterm">${opt(['FOB', 'CIF', 'CFR', 'EXW', 'DAP'])}</select></label>
      <label>Origin<select class="input" name="origin">${opt(['Shanghai, CN', 'Tianjin, CN', 'Qingdao, CN', 'Hong Kong, HK'])}</select></label><label>Destination<select class="input" name="port">${opt(['Kolkata Port (KoPT)', 'Haldia Dock Complex'])}</select></label>
      <label>ETD<input class="input" type="date" name="etd" value="${D.daysAgo(-14)}"></label><label>ETA<input class="input" type="date" name="eta" value="${D.daysAgo(-32)}"></label>
      <label class="full">For customer order (optional)<select class="input" name="forCustomer"><option value="">— stock —</option>${opt(D.CUSTOMERS.filter((c) => c.type === 'Business').map((c) => [c.id, c.name]))}</select></label></form>`, footSave('saveShipment', 'Create (PO placed)'), true);
  };
  ACTIONS.saveShipment = () => {
    const f = formData(); const p = prod(f.sku);
    const id = 'SH-' + (5401 + D.SHIPMENTS.length + Math.floor(Math.random() * 500));
    D.SHIPMENTS.unshift({ id, partnerId: f.partnerId, sku: f.sku, qty: +f.qty || 1, unit: p.unit || 'unit', origin: f.origin, port: f.port, vessel: null, container: null, bl: null, incoterm: f.incoterm, stage: 'PO Placed', etd: f.etd || null, eta: f.eta || null, valueUSD: null, dutyINR: null, forCustomer: f.forCustomer || null, owner: me().id, history: [{ stage: 'PO Placed', at: TODAY, by: me().name }] });
    closeModal(); toast(`${id} created`); location.hash = '#/shipments/' + id;
  };

  /* ======================================================================
     SETUP (System Administrator)
     ====================================================================== */
  const SETUP_TABS = [['users', 'Users', 'users'], ['profiles', 'Profiles & permissions', 'key'], ['logins', 'Login history', 'login'], ['sessions', 'Active sessions', 'phoneDev'], ['company', 'Company information', 'store'], ['database', 'Database & security', 'db']];
  S.setupRole = 'Manager';
  PAGES.setup = (tab) => {
    tab = SETUP_TABS.some((t) => t[0] === tab) ? tab : 'users';
    const html = `${head('key', 'c', 'Setup', SETUP_TABS.find((t) => t[0] === tab)[1])}
      <div class="setup-layout">
        <nav class="card setup-nav" aria-label="Setup">${SETUP_TABS.map(([id, l, i]) => `<a href="#/setup/${id}" class="${id === tab ? 'on' : ''}">${ic(i, 'sm')}${l}</a>`).join('')}</nav>
        <div id="setupBody" style="min-width:0">${AUTH.offline && tab !== 'company' ? card('Server required', empty('Setup needs the live server. Start it with <code>npm start</code> and sign in as an administrator.')) : '<div class="empty"><span class="spin"></span></div>'}</div>
      </div>`;
    return { html, after() { if (!AUTH.offline || tab === 'company') SETUP_RENDER[tab]().catch((e) => { $('#setupBody').innerHTML = card('Error', empty(esc(e.message))); }); } };
  };
  const body = (h) => { const b = $('#setupBody'); if (b) b.innerHTML = h; };
  const SETUP_RENDER = {
    async users() {
      const users = await api('/api/setup/users');
      N.S.setupUsers = users;
      const cols = [{ h: 'User' }, { h: 'Profile' }, { h: 'Linked record' }, { h: 'Status' }, { h: 'Last login' }, { h: 'Sessions', r: 1 }, { h: 'Actions' }];
      const mine = AUTH.me.user.id;
      body(`<div class="grid" style="margin-bottom:16px">${kpi('Users', users.length, `${users.filter((u) => u.active).length} active`, '', 'users')}${kpi('Locked out', users.filter((u) => u.locked).length, 'after 5 failed attempts', users.some((u) => u.locked) ? 'down' : '', 'lock')}${kpi('Portal users', users.filter((u) => u.role === 'Customer').length, 'external customers', '', 'user')}${kpi('Signed in now', users.filter((u) => u.sessions).length, 'active sessions', '', 'phoneDev')}</div>
        ${card(`All users`, table(cols, users.map((u) => tr(cols, [
          `<div class="cell-main">${avatar(u.name, 'sm')}<div><b>${esc(u.name)}</b><span class="subtle">${esc(u.email)}</span></div></div>`,
          u.id === mine ? chip(u.role, 'good') : `<select class="input" data-act-change="userRole" data-id="${u.id}" aria-label="Profile for ${esc(u.name)}">${opt(['Admin', 'Manager', 'Salesman', 'Employee', 'Customer'], u.role)}</select>`,
          u.empId ? `${esc(u.empId)} · ${esc(emp(u.empId).designation || u.title || '')}` : u.customerId ? `${esc(u.customerId)} · ${esc(cust(u.customerId).name)}` : '—',
          !u.active ? chip('Inactive', '') : u.locked ? chip('Locked', 'bad') : u.mustChangePassword ? chip('Must reset', 'warn') : chip('Active'),
          u.lastLogin ? fmtDT(u.lastLogin) : '<span class="subtle">never</span>', u.sessions,
          `<div class="actions">${u.locked ? `<button class="btn sm" data-act="userUnlock" data-id="${u.id}">Unlock</button>` : ''}<button class="btn sm" data-act="userReset" data-id="${u.id}">Reset password</button>${u.id !== mine ? `<button class="btn sm" data-act="userActive" data-id="${u.id}" data-v="${u.active ? '' : '1'}">${u.active ? 'Deactivate' : 'Activate'}</button>` : ''}</div>`,
        ])).join('')), { flush: true, icon: 'users', right: `<button class="btn primary sm" data-act="userNew">${ic('plus', 'sm')}New user</button>` })}`);
    },
    async profiles() {
      const { roles, objects, scopes, sensitive } = await api('/api/setup/roles');
      N.S.setupRoles = roles;
      const r = roles.find((x) => x._id === N.S.setupRole) || roles[0];
      const locked = !!r.locked;
      const scopeLabel = { none: 'No access', self: 'Self only', own: 'Own records', area: 'Own area', all: 'All records' };
      const sel = (o, k) => `<select class="input" name="${o}.${k}" ${locked ? 'disabled' : ''}>${scopes.filter((s) => (POLICY.OWNERSHIP[o] || {})[s] || s === 'none' || s === 'all').map((s) => `<option value="${s}" ${r.permissions[o] && r.permissions[o][k] === s ? 'selected' : ''}>${scopeLabel[s]}</option>`).join('')}</select>`;
      const cols = [{ h: 'Object' }, { h: 'Read' }, { h: 'Create' }, { h: 'Edit' }, { h: 'Delete' }, { h: 'Hidden fields (FLS)' }];
      body(`<div class="toolbar"><div class="seg">${roles.map((x) => `<button class="${x._id === r._id ? 'on' : ''}" data-act="setupRole" data-v="${x._id}">${esc(x.name)}</button>`).join('')}</div></div>
        <section class="card" style="margin-bottom:16px"><div class="card-h">${ic('key')}<h3>${esc(r.name)}${r.external ? ' ' + chip('External', 'info') : ''}${locked ? ' ' + chip('Locked', 'bad') : ''}</h3>${locked ? '' : `<button class="btn primary sm" data-act="saveRole" data-id="${r._id}">${ic('check', 'sm')}Save permissions</button>`}</div>
          <div class="card-b"><p class="muted" style="margin:0 0 12px">${esc(r.description || '')}</p>
          <form id="roleForm"><div class="tbl-wrap"><table class="tbl stack perm-tbl"><thead><tr>${cols.map((c) => `<th>${c.h}</th>`).join('')}</tr></thead><tbody>
          ${Object.entries(objects).map(([o, l]) => { const p = r.permissions[o] || {}; return `<tr><td class="lead" data-l="Object"><b>${esc(l)}</b></td><td data-l="Read">${sel(o, 'read')}</td><td data-l="Create"><input type="checkbox" name="${o}.create" ${p.create ? 'checked' : ''} ${locked ? 'disabled' : ''}></td><td data-l="Edit">${sel(o, 'edit')}</td><td data-l="Delete"><input type="checkbox" name="${o}.delete" ${p.delete ? 'checked' : ''} ${locked ? 'disabled' : ''}></td><td data-l="Hidden">${(sensitive[o] || []).map((f) => `<label class="fls"><input type="checkbox" name="fls.${o}.${f}" ${((r.fls || {})[o] || []).includes(f) ? 'checked' : ''} ${locked ? 'disabled' : ''}>${esc(f)}</label>`).join('') || '<span class="subtle">—</span>'}</td></tr>`; }).join('')}
          </tbody></table></div>
          <h4 style="margin:16px 0 8px">System permissions</h4>
          <div class="actions">${[['exportData', 'Export data (CSV)'], ['viewSetup', 'View Setup'], ['manageUsers', 'Manage users & permissions']].map(([k, l]) => `<label class="chip" style="cursor:pointer"><input type="checkbox" name="sys.${k}" ${r.system && r.system[k] ? 'checked' : ''} ${locked ? 'disabled' : ''}> ${l}</label>`).join('')}</div></form>
          <p class="subtle" style="margin:14px 0 0">Changes apply to everyone with this profile immediately. Edit access can never exceed read access; the server enforces every rule on each request.</p></div></section>
        ${card('Access overview — read scope by profile', table([{ h: 'Object' }, ...roles.map((x) => ({ h: x._id }))], Object.entries(objects).map(([o, l]) => tr([{ h: 'Object' }, ...roles.map((x) => ({ h: x._id }))], [`<b>${esc(l)}</b>`, ...roles.map((x) => { const s = (x.permissions[o] || {}).read || 'none'; return chip(scopeLabel[s], s === 'all' ? 'good' : s === 'none' ? '' : 'info'); })])).join('')), { flush: true, icon: 'grid' })}`);
    },
    async logins() {
      const rows = await api('/api/setup/login-history');
      const cols = [{ h: 'Time' }, { h: 'User' }, { h: 'Result' }, { h: 'IP address' }, { h: 'Device' }];
      body(card(`Last ${rows.length} sign-in attempts`, table(cols, rows.map((r) => tr(cols, [fmtDT(r.at), `<b>${esc(r.name || r.email)}</b>${r.name ? `<div class="subtle">${esc(r.email)}</div>` : ''}`, chip(r.result, r.result === 'Success' ? 'good' : /lock|Rate/i.test(r.result) ? 'bad' : 'warn'), esc(r.ip), esc(device(r.ua))])).join('') || `<tr><td colspan="5">${empty('No sign-ins yet')}</td></tr>`), { flush: true, icon: 'login' }));
    },
    async sessions() {
      const rows = await api('/api/setup/sessions');
      const cols = [{ h: 'User' }, { h: 'Profile' }, { h: 'Signed in' }, { h: 'Last activity' }, { h: 'IP / device' }, { h: '' }];
      body(card('Active sessions', table(cols, rows.map((r) => tr(cols, [`<b>${esc(r.user)}</b><div class="subtle">${esc(r.email)}</div>`, chip(r.role, r.role === 'Admin' ? 'bad' : 'info'), fmtDT(r.createdAt), fmtDT(r.lastSeen), `${esc(r.ip)}<div class="subtle">${esc(device(r.ua))}</div>`, r.current ? chip('This session', 'good') : `<button class="btn sm" data-act="revokeSession" data-id="${r.id}">Revoke</button>`])).join('')), { flush: true, icon: 'phoneDev' }));
    },
    async company() {
      body(`<div class="grid">${(D.OFFICES || []).map((o) => card(esc(o.name), `<p style="margin:0 0 8px">${esc(o.address)}</p><div class="subtle">${esc(o.email)} · currency ${esc(o.currency)}</div>`, { span: 's6', icon: 'store' })).join('')}
        ${card('Business divisions', `<div class="list" style="margin:0 -16px">${(D.DIVISIONS || []).map((d) => `<div class="li"><span class="obj-icon" style="width:30px;height:30px;background:var(--${d.color})">${ic(DIV_ICONS[d.name] || 'pkg', 'sm')}</span><div class="grow"><div class="t">${esc(d.name)}</div><div class="s">${esc(d.desc)}</div></div><span class="subtle">${D.PRODUCTS.filter((p) => p.division === d.name).length} items</span></div>`).join('')}</div>`, { span: 's6', icon: 'pkg' })}
        ${card('Security policy', `<div class="fields" style="grid-template-columns:1fr">${[['Password policy', '≥ 10 characters, upper + lower case and a number; scrypt-hashed'], ['Account lockout', '5 failed attempts → locked 15 minutes'], ['Session', `HttpOnly, SameSite=Strict cookie · ${(AUTH.config && AUTH.config.idleTimeoutMin) || 30} min idle timeout · 12 h maximum`], ['Brute-force protection', '20 attempts per IP per 15 minutes'], ['CSRF', 'Custom request header required on every write'], ['Audit', 'All changes and admin actions logged (3-year retention)']].map(([k, v]) => `<div class="f"><div class="k">${k}</div><div>${v}</div></div>`).join('')}</div>`, { span: 's6', icon: 'lock' })}</div>`);
    },
    async database() {
      const out = PAGES.admin();
      body(out.html.replace(/<div class="page-head">[\s\S]*?<\/div><\/div><\/div>/, ''));
      out.after && out.after();
    },
  };
  ACTIONS.setupRole = (el) => { N.S.setupRole = el.dataset.v; SETUP_RENDER.profiles(); };
  ACTIONS.saveRole = async (el) => {
    const f = new FormData($('#roleForm')); const out = { permissions: {}, fls: {}, system: {} };
    for (const o of Object.keys(POLICY.OBJECTS)) out.permissions[o] = { read: f.get(`${o}.read`) || 'none', create: f.get(`${o}.create`) === 'on', edit: f.get(`${o}.edit`) || 'none', delete: f.get(`${o}.delete`) === 'on' };
    for (const [k] of f.entries()) { const m = k.match(/^fls\.(\w+)\.(\w+)$/); if (m) (out.fls[m[1]] = out.fls[m[1]] || []).push(m[2]); }
    for (const k of ['exportData', 'viewSetup', 'manageUsers']) out.system[k] = f.get(`sys.${k}`) === 'on';
    try { await api(`/api/setup/roles/${el.dataset.id}`, { method: 'PUT', body: JSON.stringify(out) }); toast('Permissions saved — active for all users with this profile'); SETUP_RENDER.profiles(); }
    catch (e) { toast('⛔ ' + esc(e.message)); }
  };
  const userCall = async (id, bodyObj, msg) => { try { await api(`/api/setup/users/${id}`, { method: 'PATCH', body: JSON.stringify(bodyObj) }); toast(msg); SETUP_RENDER.users(); } catch (e) { toast('⛔ ' + esc(e.message)); } };
  ACTIONS.userUnlock = (el) => userCall(el.dataset.id, { unlock: true }, 'Account unlocked');
  ACTIONS.userActive = (el) => userCall(el.dataset.id, { active: !!el.dataset.v }, el.dataset.v ? 'User activated' : 'User deactivated and signed out');
  document.addEventListener('change', (e) => { if (e.target.dataset.actChange === 'userRole') userCall(e.target.dataset.id, { role: e.target.value }, `Profile changed to ${e.target.value} — user signed out`); });
  const showTempPw = (name, pw) => modal('One-time password', `<p style="margin-top:0">Give this temporary password to <b>${esc(name)}</b> through a secure channel. It is shown <b>only once</b>; they must choose a new password at first login.</p><div class="code" style="font-size:18px;text-align:center;letter-spacing:.04em">${esc(pw)}</div>`, '<button class="btn primary" data-act="closeModal">Done</button>');
  ACTIONS.userReset = async (el) => {
    if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'Confirm reset'; return; }
    try { const r = await api(`/api/setup/users/${el.dataset.id}/reset-password`, { method: 'POST', body: '{}' }); const u = (N.S.setupUsers || []).find((x) => x.id === el.dataset.id) || {}; showTempPw(u.name || 'the user', r.tempPassword); SETUP_RENDER.users(); }
    catch (e) { toast('⛔ ' + esc(e.message)); }
  };
  ACTIONS.userNew = () => {
    modal('New user', `<form class="form" id="userForm"><label>Full name<input class="input" name="name"></label><label>Email (login)<input class="input" type="email" name="email"></label>
      <label>Profile<select class="input" name="role" id="nuRole">${opt([['Salesman', 'Field Sales Executive'], ['Employee', 'Service & Back-office'], ['Manager', 'Regional Manager'], ['Admin', 'System Administrator'], ['Customer', 'Customer Portal User']])}</select></label>
      <label>Area<select class="input" name="area">${opt(D.AREAS.map((a) => [a.id, a.name]))}</select></label>
      <label class="full" id="nuEmp">Linked employee record<select class="input" name="empId"><option value="">— none —</option>${opt(D.EMPLOYEES.map((e) => [e.id, `${e.name} — ${e.designation}`]))}</select></label>
      <label class="full" id="nuCust" hidden>Linked customer account<select class="input" name="customerId">${opt(D.CUSTOMERS.map((c) => [c.id, `${c.name} (${c.id})`]))}</select></label>
      <label class="full">Job title<input class="input" name="title"></label></form>`, footSave('saveUser', 'Create user'), true);
    $('#nuRole').addEventListener('change', (e) => { const ext = e.target.value === 'Customer'; $('#nuEmp').hidden = ext; $('#nuCust').hidden = !ext; });
  };
  ACTIONS.saveUser = async () => {
    const f = Object.fromEntries(new FormData($('#userForm')).entries());
    try { const r = await api('/api/setup/users', { method: 'POST', body: JSON.stringify(f) }); closeModal(); showTempPw(r.user.name, r.tempPassword); SETUP_RENDER.users(); }
    catch (e) { toast('⛔ ' + esc(e.message)); }
  };
  ACTIONS.revokeSession = async (el) => { try { await api(`/api/setup/sessions/${el.dataset.id}`, { method: 'DELETE' }); toast('Session revoked — user signed out'); SETUP_RENDER.sessions(); } catch (e) { toast('⛔ ' + esc(e.message)); } };
})();
