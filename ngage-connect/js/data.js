/* =========================================================================
   Ngage Connect — demo data layer
   In production every collection below is served by the REST API
   (see docs/ARCHITECTURE.md). Data here is deterministic sample data.
   ========================================================================= */
(function () {
  // Deterministic RNG so the demo looks the same on every load
  let seed = 20261124;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => Math.round(a + rnd() * (b - a));
  const jitter = (v, d) => +(v + (rnd() - 0.5) * d).toFixed(5);

  const TODAY = new Date(Date.UTC(2026, 10, 24)); // all dates handled in UTC to avoid TZ drift
  const iso = (d) => d.toISOString().slice(0, 10);
  const daysAgo = (n) => { const d = new Date(TODAY); d.setUTCDate(d.getUTCDate() - Math.round(n)); return iso(d); };
  const daysAhead = (n) => daysAgo(-n);

  const AREAS = [
    { id: 'KOL', name: 'Kolkata Central', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
    { id: 'SLK', name: 'Salt Lake & New Town', state: 'West Bengal', lat: 22.5867, lng: 88.4371 },
    { id: 'HWH', name: 'Howrah', state: 'West Bengal', lat: 22.5958, lng: 88.2636 },
    { id: 'DGP', name: 'Durgapur', state: 'West Bengal', lat: 23.5204, lng: 87.3119 },
    { id: 'ASN', name: 'Asansol', state: 'West Bengal', lat: 23.6739, lng: 86.9524 },
    { id: 'HLD', name: 'Haldia', state: 'West Bengal', lat: 22.0667, lng: 88.0698 },
    { id: 'SLG', name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lng: 88.3953 },
    { id: 'JSR', name: 'Jamshedpur', state: 'Jharkhand', lat: 22.8046, lng: 86.2029 },
    { id: 'RNC', name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lng: 85.3096 },
    { id: 'BBS', name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
  ];

  const PRODUCT_LINES = [
    'Water Dispensers', 'Electric Vehicles', 'Refractory Products', 'Graphite Electrodes',
    'Wire Mesh Machinery', 'Aviation GSE', 'Steel', 'Business Services',
  ];
  /* Business divisions — mirrors ngageimpex.com product & service menus */
  const DIVISIONS = [
    { id: 'CS', name: 'Consumables & Spares', lines: ['Refractory Products', 'Graphite Electrodes'], color: 's1', desc: 'Refractories and graphite electrodes for steel plants and furnaces' },
    { id: 'CG', name: 'Consumer Goods', lines: ['Water Dispensers'], color: 's3', desc: 'Drinking water solutions' },
    { id: 'EV', name: 'Electric Vehicles', lines: ['Electric Vehicles'], color: 's6', desc: 'E-rickshaws and e-loaders through the dealer network' },
    { id: 'MC', name: 'Machineries', lines: ['Aviation GSE', 'Wire Mesh Machinery'], color: 's7', desc: 'Aviation ground support equipment; mesh equipment for iron & coal mining' },
    { id: 'ST', name: 'Steel', lines: ['Steel'], color: 's4', desc: 'Steel trading' },
    { id: 'SV', name: 'Services', lines: ['Business Services'], color: 's2', desc: 'HR solutions, strategic partnership, market entry support' },
  ];
  const divisionOf = (line) => (DIVISIONS.find((d) => d.lines.includes(line)) || DIVISIONS[0]).name;
  const P = (sku, name, line, sub, warrantyMonths, listPrice, unit, principal) => ({ sku, name, line, division: divisionOf(line), subcategory: sub, warrantyMonths, listPrice, unit, principal: principal || null, active: true });
  const PRODUCTS = [
    P('WD-PURE-300', 'PureFlow Hot & Cold Dispenser', 'Water Dispensers', 'Drinking Water Solutions', 24, 14500, 'unit'),
    P('WD-RO-50', 'AquaRO 50 LPH Commercial Dispenser', 'Water Dispensers', 'Drinking Water Solutions', 12, 62000, 'unit'),
    P('EV-ER-LI', 'E-Rickshaw Li-ion (Passenger)', 'Electric Vehicles', 'Passenger EV', 36, 165000, 'unit'),
    P('EV-LD-500', 'E-Loader 500 kg', 'Electric Vehicles', 'Cargo EV', 24, 195000, 'unit'),
    P('RF-MGC-12', 'Mag-Carbon Bricks (Ladle Lining)', 'Refractory Products', 'Refractory', 6, 68000, 'tonne', 'P01'),
    P('GE-UHP-450', 'UHP Graphite Electrode 450 mm', 'Graphite Electrodes', 'Graphite Electrode', 6, 310000, 'tonne'),
    P('MM-WWS-2K', 'Wire Mesh Filter Welding Machine', 'Wire Mesh Machinery', 'Mesh Equipments', 18, 2850000, 'unit', 'P02'),
    P('GSE-BTL-80', 'Baggage Tractor BTL-80', 'Aviation GSE', 'Cargo Handling Equipments', 24, 2400000, 'unit'),
    P('RF-HAB-70', 'High-Alumina Bricks 70%', 'Refractory Products', 'Refractory', 6, 52000, 'tonne', 'P01'),
    P('RF-CAST-LC', 'Low-Cement Castable', 'Refractory Products', 'Refractory', 6, 38000, 'tonne', 'P01'),
    P('GE-HP-350', 'HP Graphite Electrode 350 mm', 'Graphite Electrodes', 'Graphite Electrode', 6, 240000, 'tonne'),
    P('MM-WWS-PNL', 'Wedge Wire Screen Panel', 'Wire Mesh Machinery', 'Wedge Wire Screen / Panel', 12, 185000, 'panel', 'P02'),
    P('MM-SB-1200', 'Sieve Bend 1200 mm', 'Wire Mesh Machinery', 'Sieve Bend', 12, 420000, 'unit', 'P02'),
    P('MM-BSK-CF', 'Screen Basket (Centrifuge)', 'Wire Mesh Machinery', 'Screen Basket', 12, 310000, 'unit', 'P02'),
    P('MM-WRM-ST', 'Wire Straightening & Cutting Machine', 'Wire Mesh Machinery', 'Wire Related Machines', 18, 1650000, 'unit'),
    P('GSE-PS-STP', 'Passenger Boarding Steps (Towable)', 'Aviation GSE', 'Passenger Service Equipments', 24, 1850000, 'unit', 'P03'),
    P('GSE-CL-7T', 'Container / Pallet Loader 7T', 'Aviation GSE', 'Cargo Handling Equipments', 24, 6500000, 'unit', 'P03'),
    P('GSE-GPU-90', 'Ground Power Unit 90 kVA', 'Aviation GSE', 'Aircraft Service Equipments', 24, 3200000, 'unit', 'P03'),
    P('ST-TMT-500', 'TMT Bars Fe-500D', 'Steel', 'Long products', 0, 58000, 'tonne'),
    P('ST-HRC-2', 'HR Coils 2 mm', 'Steel', 'Flat products', 0, 54000, 'tonne'),
    P('SV-HR-RCT', 'Human Resource Solutions', 'Business Services', 'Human Resource Solutions', 0, 150000, 'engagement'),
    P('SV-MKT-RA', 'Market Survey & Entry Risk Assessment', 'Business Services', 'Strategic Partnership', 0, 350000, 'engagement'),
    P('SV-SETUP', 'Business / Production Entity Setup', 'Business Services', 'Strategic Partnership', 0, 600000, 'engagement'),
  ];

  /* Principal partners named on ngageimpex.com/partners-locations */
  const PARTNERS = [
    { id: 'P01', name: 'Hongyuan Refractory', country: 'China', category: 'Refractory manufacturer', relationship: 'Principal supplier', division: 'Consumables & Spares', since: 2016, status: 'Active', contact: 'Export desk', email: 'export@partner-p01.example' },
    { id: 'P02', name: 'China Coal No. 3 Construction Corporation (Group) Ltd.', country: 'China', category: 'Mining & construction', relationship: 'Strategic partner', division: 'Machineries', since: 2017, status: 'Active', contact: 'International business', email: 'intl@partner-p02.example' },
    { id: 'P03', name: 'Techking China', country: 'China', category: 'Industrial equipment', relationship: 'Strategic partner', division: 'Machineries', since: 2018, status: 'Active', contact: 'Overseas sales', email: 'sales@partner-p03.example' },
  ];
  const OFFICES = [
    { id: 'HK', name: 'Head Office — Ngage International Ltd', address: 'Unit 1109, 11F Dominion Centre, 43-59 Queen’s Road East, Wanchai, Hong Kong', email: 'sales@ngageint.com', currency: 'HKD' },
    { id: 'KOL', name: 'Branch Office — Ngage Impex Pvt Ltd', address: 'G-6 Tagore Park, Kolkata 700039, India', email: 'sales@ngageimpex.com', currency: 'INR' },
  ];

  // ---- People ------------------------------------------------------------
  const EMPLOYEES = [
    { id: 'E101', name: 'Sourav Mukherjee', role: 'Manager', designation: 'Regional Sales Manager — East', area: 'KOL', field: false },
    { id: 'E102', name: 'Rahul Das', role: 'Salesman', designation: 'Field Sales Executive', area: 'KOL', field: true },
    { id: 'E103', name: 'Ananya Sen', role: 'Salesman', designation: 'Field Sales Executive', area: 'SLK', field: true },
    { id: 'E104', name: 'Vikram Singh', role: 'Salesman', designation: 'Key Account Executive', area: 'DGP', field: true },
    { id: 'E105', name: 'Imran Ali', role: 'Salesman', designation: 'Field Sales Executive', area: 'HWH', field: true },
    { id: 'E106', name: 'Moumita Roy', role: 'Salesman', designation: 'Field Sales Executive', area: 'HLD', field: true },
    { id: 'E107', name: 'Debashis Paul', role: 'Employee', designation: 'Service Engineer', area: 'KOL', field: true },
    { id: 'E108', name: 'Amit Kumar', role: 'Salesman', designation: 'Area Sales Executive', area: 'JSR', field: true },
    { id: 'E109', name: 'Priya Banerjee', role: 'Employee', designation: 'Service & Warranty Coordinator', area: 'KOL', field: false },
    { id: 'E110', name: 'Sneha Agarwal', role: 'Employee', designation: 'Accounts Executive', area: 'KOL', field: false },
    { id: 'E111', name: 'Ritika Chatterjee', role: 'Employee', designation: 'Customer Support Executive', area: 'KOL', field: false },
    { id: 'E112', name: 'Arindam Ghosh', role: 'Employee', designation: 'Service Engineer', area: 'ASN', field: true },
    { id: 'E100', name: 'Kunal Mehta', role: 'Admin', designation: 'IT & Systems Administrator', area: 'KOL', field: false },
  ];
  const DEVICES = ['Samsung Galaxy A35', 'Redmi Note 13', 'Vivo T3', 'OnePlus Nord CE4', 'iPhone 14', 'Realme 12 Pro'];
  const FIELD_STATUS = ['On visit', 'Travelling', 'Travelling', 'On visit', 'Idle', 'Travelling', 'On visit', 'Offline'];
  EMPLOYEES.forEach((e, i) => {
    const a = AREAS.find((x) => x.id === e.area);
    e.initials = e.name.split(' ').map((p) => p[0]).join('');
    e.phone = '+91 9' + between(100000000, 999999999);
    e.email = e.name.toLowerCase().replace(/\s+/g, '.') + '@ngageimpex.com';
    e.device = { model: DEVICES[i % DEVICES.length], os: i % 5 === 4 ? 'iOS 18' : 'Android 15', app: '2.4.' + between(0, 3), battery: between(18, 98), network: pick(['4G', '5G', '4G', 'Wi-Fi']) };
    e.lat = jitter(a.lat, 0.06); e.lng = jitter(a.lng, 0.06);
    e.status = e.field ? FIELD_STATUS[i % FIELD_STATUS.length] : 'In office';
    e.lastPing = between(0, e.status === 'Offline' ? 95 : 6); // minutes ago
    e.speed = e.status === 'Travelling' ? between(12, 38) : 0;
  });

  // ---- Dealers -----------------------------------------------------------
  const DEALER_PREFIX = ['Sharma', 'Eastern', 'Bengal', 'Ganga', 'Shree Durga', 'Maa Tara', 'Royal', 'Kalinga', 'Jharkhand', 'Sunrise', 'Hooghly', 'Pioneer', 'Tirupati', 'Annapurna', 'Laxmi', 'Metro'];
  const DEALER_SUFFIX = {
    'Water Dispensers': ['Aqua Point', 'Water Solutions', 'Hydro Care'],
    'Electric Vehicles': ['EV Motors', 'E-Mobility', 'Auto Electric'],
    'Refractory Products': ['Industrial Supplies', 'Refractories'],
    'Wire Mesh Machinery': ['Engineering Works', 'Machine Tools'],
  };
  const OWNERS = ['Anil Sharma', 'Subrata Bose', 'Rakesh Jha', 'Tapas Mondal', 'Sanjay Agarwal', 'Gopal Saha', 'Bikash Dutta', 'Manoj Tiwari', 'Partha Ghosh', 'Kunal Jain', 'Swapan Pal', 'Rohit Bajaj', 'Nirmal Mahato', 'Suresh Patnaik', 'Abhijit Kar', 'Deepak Gupta'];
  const DEALERS = [];
  const salesmen = EMPLOYEES.filter((e) => e.role === 'Salesman');
  for (let i = 0; i < 32; i++) {
    const area = AREAS[i % AREAS.length];
    const line = pick(Object.keys(DEALER_SUFFIX));
    const owner = OWNERS[i % OWNERS.length];
    const assigned = salesmen.find((s) => s.area === area.id) || salesmen[i % salesmen.length];
    DEALERS.push({
      id: 'D' + (2001 + i),
      name: `${DEALER_PREFIX[i % DEALER_PREFIX.length]} ${pick(DEALER_SUFFIX[line])}`,
      owner, line,
      area: area.id,
      tier: pick(['Platinum', 'Gold', 'Gold', 'Silver', 'Silver', 'Silver']),
      phone: '+91 9' + between(100000000, 999999999),
      email: owner.split(' ')[0].toLowerCase() + '@' + 'dealer' + (i + 1) + '.in',
      address: `${between(2, 220)}, ${pick(['Station Road', 'GT Road', 'Main Bazar', 'College Street', 'NH-16 Bypass', 'Industrial Estate', 'Market Complex'])}, ${area.name}`,
      gst: '19' + String.fromCharCode(65 + between(0, 25)) + 'AAPC' + between(1000, 9999) + 'Q1Z' + between(1, 9),
      lat: jitter(area.lat, 0.08), lng: jitter(area.lng, 0.08),
      since: between(2016, 2025),
      ytd: between(6, 140) * 100000,
      target: 0,
      lastVisit: daysAgo(between(0, 28)),
      assignedTo: assigned.id,
      rating: +(3.4 + rnd() * 1.6).toFixed(1),
      openClaims: between(0, 4),
    });
    DEALERS[i].target = Math.round(DEALERS[i].ytd * (1 + rnd() * 0.6) / 100000) * 100000;
  }

  // ---- Customers ---------------------------------------------------------
  const B2B = [
    ['Durgapur Alloys Ltd', 'Steel'], ['Haldia Forge Works', 'Steel'], ['Tata Metaliks Vendor Unit', 'Steel'],
    ['Asansol Iron & Steel Co.', 'Steel'], ['Kalinga Ferro Castings', 'Foundry'], ['Jamshedpur Rolling Mills', 'Steel'],
    ['Eastern Mining Corp.', 'Mining'], ['NSCBI Ground Handling Agency', 'Aviation'], ['Bagdogra Air Services', 'Aviation'],
    ['Ranchi Coal Washery', 'Mining'], ['Hooghly Paper Mills', 'Manufacturing'], ['Salt Lake IT Park Facilities', 'Facilities'],
    ['Apollo Clinic Network (East)', 'Healthcare'], ['Delhi Public School, Howrah', 'Education'], ['City Centre Mall Mgmt', 'Retail'],
    ['Green City Fleet Co-op', 'Transport'], ['Bhubaneswar Smart Mobility', 'Transport'], ['Siliguri Tea Estates Group', 'Plantation'],
  ];
  const B2C = ['Meera Kapoor', 'Arjun Bhattacharya', 'Rina Dey', 'Sumit Halder', 'Kavita Mishra', 'Prosenjit Saha', 'Nandini Iyer', 'Farhan Qureshi', 'Tanmoy Chakraborty', 'Pooja Shaw', 'Biswajit Nandi', 'Shalini Verma'];
  const STAGES = ['Lead', 'Prospect', 'Negotiation', 'Customer', 'Loyal'];
  const CUSTOMERS = [];
  B2B.forEach(([n, ind], i) => {
    const area = AREAS[(i * 3) % AREAS.length];
    const owner = salesmen.find((s) => s.area === area.id) || salesmen[i % salesmen.length];
    CUSTOMERS.push({
      id: 'C' + (1001 + i), name: n, type: 'Business', industry: ind, area: area.id,
      contact: pick(['Mr. ', 'Ms. ']) + pick(OWNERS), phone: '+91 9' + between(100000000, 999999999),
      email: 'procurement@' + n.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12) + '.com',
      owner: owner.id, stage: STAGES[between(0, 4)], ltv: between(8, 420) * 100000,
      since: between(2017, 2026), csat: +(3 + rnd() * 2).toFixed(1),
      health: pick(['Healthy', 'Healthy', 'Healthy', 'At risk', 'New']),
      lines: [pick(PRODUCT_LINES.slice(2)), pick(PRODUCT_LINES)].filter((v, k, a) => a.indexOf(v) === k),
      gst: '19AAB' + between(10000, 99999) + 'Z' + between(1, 9),
    });
  });
  B2C.forEach((n, i) => {
    const area = AREAS[i % 4];
    const owner = salesmen.find((s) => s.area === area.id) || salesmen[0];
    CUSTOMERS.push({
      id: 'C' + (1001 + B2B.length + i), name: n, type: 'Retail', industry: 'Consumer', area: area.id,
      contact: n, phone: '+91 9' + between(100000000, 999999999),
      email: n.toLowerCase().replace(/\s+/g, '.') + '@gmail.com', owner: owner.id,
      stage: pick(['Customer', 'Customer', 'Loyal', 'Prospect']), ltv: between(25, 260) * 1000,
      since: between(2021, 2026), csat: +(3 + rnd() * 2).toFixed(1),
      health: pick(['Healthy', 'Healthy', 'At risk', 'New']),
      lines: [pick(['Water Dispensers', 'Electric Vehicles'])],
    });
  });
  // The demo "customer portal" user
  const PORTAL_CUSTOMER = CUSTOMERS.find((c) => c.name === 'Meera Kapoor');
  PORTAL_CUSTOMER.stage = 'Loyal'; PORTAL_CUSTOMER.area = 'SLK'; PORTAL_CUSTOMER.lines = ['Water Dispensers', 'Electric Vehicles'];

  const REGISTERED = [
    { id: 'R-5501', customerId: PORTAL_CUSTOMER.id, sku: 'WD-PURE-300', serial: 'PF3-24-118842', purchased: '2025-02-14', dealerId: 'D2002' },
    { id: 'R-5502', customerId: PORTAL_CUSTOMER.id, sku: 'WD-RO-50', serial: 'RO50-25-030911', purchased: '2025-12-02', dealerId: 'D2002' },
    { id: 'R-5503', customerId: PORTAL_CUSTOMER.id, sku: 'EV-ER-LI', serial: 'ERL-24-77310', purchased: '2024-06-21', dealerId: 'D2012' },
  ];

  // ---- CRM opportunities ---------------------------------------------------
  const OPP_STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
  const PROB = { Prospecting: 10, Qualification: 25, Proposal: 50, Negotiation: 75, 'Closed Won': 100, 'Closed Lost': 0 };
  const OPPS = [];
  for (let i = 0; i < 30; i++) {
    const c = CUSTOMERS[i % CUSTOMERS.length];
    const prod = PRODUCTS.find((p) => c.lines.includes(p.line)) || pick(PRODUCTS);
    const stage = OPP_STAGES[i < 26 ? i % 5 : 5];
    const qty = c.type === 'Retail' ? between(1, 3) : between(4, 60);
    OPPS.push({
      id: 'O' + (3001 + i), name: `${c.name.split(' ')[0]} — ${prod.name.split(' ').slice(0, 3).join(' ')} ×${qty}`,
      customerId: c.id, stage, prob: PROB[stage], product: prod.sku,
      amount: c.type === 'Retail' ? between(18, 240) * 1000 : between(4, 180) * 100000,
      close: stage.startsWith('Closed') ? daysAgo(between(1, 40)) : daysAhead(between(3, 75)),
      owner: c.owner,
    });
  }

  // ---- Outcome records (results of every customer interaction) -----------
  const OUTCOME_TYPES = ['Visit', 'Call', 'Demo', 'Email', 'Visit', 'WhatsApp'];
  const RESULTS = ['Order Won', 'Quotation Sent', 'Follow-up Scheduled', 'Not Interested', 'Issue Resolved', 'Payment Collected', 'Follow-up Scheduled', 'Quotation Sent'];
  const OUTCOMES = [];
  for (let i = 0; i < 46; i++) {
    const c = pick(CUSTOMERS);
    const result = pick(RESULTS);
    OUTCOMES.push({
      id: 'OC' + (8001 + i), date: daysAgo(between(0, 30)), customerId: c.id, by: c.owner,
      type: pick(OUTCOME_TYPES), result,
      value: ['Order Won', 'Payment Collected', 'Quotation Sent'].includes(result) ? (c.type === 'Retail' ? between(15, 120) * 1000 : between(2, 60) * 100000) : 0,
      next: result === 'Not Interested' ? '—' : pick(['Share revised quote', 'Arrange product demo', 'Collect PO', 'Installation follow-up', 'Payment reminder', 'Quarterly review']),
      nextDate: daysAhead(between(-3, 14)),
      note: pick(['Customer happy with service turnaround.', 'Asked for bulk pricing on 3-year AMC.', 'Competitor quote 6% lower — escalate.', 'Plant head wants trial batch.', 'Requested EMI options.', 'Will confirm after board meeting.']),
    });
  }
  OUTCOMES.sort((a, b) => b.date.localeCompare(a.date));

  // ---- Warranty claims -----------------------------------------------------
  const CLAIM_STATUS = ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved', 'Rejected'];
  const ISSUES = {
    'Water Dispensers': ['Not cooling', 'Water leakage', 'Compressor noise', 'Hot tank not heating', 'RO membrane choke'],
    'Electric Vehicles': ['Battery not charging', 'Motor controller fault', 'Reduced range', 'Brake noise'],
    'Refractory Products': ['Premature spalling', 'Dimension mismatch'],
    'Graphite Electrodes': ['Joint breakage', 'Excess consumption'],
    'Wire Mesh Machinery': ['Weld head misalignment', 'PLC error E-14'],
    'Aviation GSE': ['Hydraulic leak', 'Starter failure'],
  };
  const CLAIMS = [];
  const coordinators = EMPLOYEES.filter((e) => e.role === 'Employee' && /Service/.test(e.designation));
  for (let i = 0; i < 28; i++) {
    const c = i < 3 ? PORTAL_CUSTOMER : pick(CUSTOMERS);
    const reg = i < 3 ? REGISTERED[i] : null;
    const prod = reg ? PRODUCTS.find((p) => p.sku === reg.sku) : PRODUCTS.filter((p) => ISSUES[p.line])[between(0, 7)] || PRODUCTS[0];
    const status = i === 0 ? 'Technician Assigned' : i === 1 ? 'Resolved' : i === 2 ? 'Under Review' : CLAIM_STATUS[between(0, 5)];
    const raised = i === 0 ? daysAgo(3) : i === 1 ? daysAgo(70) : i === 2 ? daysAgo(1) : daysAgo(between(0, 45));
    const idx = CLAIM_STATUS.indexOf(status);
    const flow = ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved'];
    const timeline = flow.slice(0, status === 'Rejected' ? 2 : idx + 1).map((s, k) => ({ status: s, at: daysAgo(Math.max(0, (TODAY.getTime() - Date.parse(raised)) / 864e5 - k * 2)), by: k === 0 ? c.name : pick(coordinators).name }));
    if (status === 'Rejected') timeline.push({ status: 'Rejected', at: daysAgo(between(0, 5)), by: 'Priya Banerjee', note: 'Physical damage — not covered under warranty.' });
    CLAIMS.push({
      id: 'WC-' + (24100 + i), customerId: c.id, sku: prod.sku, serial: reg ? reg.serial : prod.sku.split('-')[0] + '-' + between(22, 26) + '-' + between(10000, 99999),
      issue: pick(ISSUES[prod.line] || ['General fault']), status, raised,
      priority: pick(['High', 'Medium', 'Medium', 'Low']), assignedTo: pick(coordinators).id,
      dealerId: reg ? reg.dealerId : pick(DEALERS).id, timeline,
      sla: between(-2, 6), // days left
      description: 'Customer reports the issue started recently. Unit inspected by dealer; photographs attached.',
    });
  }
  CLAIMS.sort((a, b) => b.raised.localeCompare(a.raised));

  // ---- Dealer visits (field tracking) ----------------------------------------
  const PURPOSES = ['Order collection', 'Stock audit', 'New product demo', 'Payment follow-up', 'Display / merchandising', 'Complaint resolution', 'Relationship visit'];
  const VISITS = [];
  let vid = 7001;
  salesmen.forEach((s) => {
    const own = DEALERS.filter((d) => d.assignedTo === s.id);
    const pool = own.length ? own : DEALERS.slice(0, 4);
    for (let d = 0; d < 14; d++) {
      const count = d === 0 ? 4 : between(2, 5);
      for (let k = 0; k < count; k++) {
        const dealer = pool[(d + k) % pool.length];
        const startH = 10 + k * 1.6 + rnd() * 0.5;
        const dur = between(20, 75);
        let status = 'Completed';
        if (d === 0) status = k === 0 || k === 1 ? 'Completed' : k === 2 ? 'In progress' : 'Planned';
        else if (rnd() < 0.07) status = 'Missed';
        const fmtT = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
        VISITS.push({
          id: 'V' + vid++, empId: s.id, dealerId: dealer.id, date: daysAgo(d),
          checkIn: status === 'Planned' || status === 'Missed' ? null : fmtT(startH),
          checkOut: status === 'Completed' ? fmtT(startH + dur / 60) : null,
          planned: fmtT(startH), duration: status === 'Completed' ? dur : null,
          purpose: pick(PURPOSES),
          outcome: status === 'Completed' ? pick(['Order ₹' + between(40, 900) + 'K', 'Stock OK', 'Payment collected', 'Demo done — hot lead', 'Follow-up next week', 'Display updated']) : '',
          gps: status === 'Completed' || status === 'In progress' ? (rnd() < 0.92 ? 'Verified' : 'Out of geofence') : '—',
          distance: between(8, 95), photo: rnd() < 0.8, status,
        });
      }
    }
  });

  // ---- Attendance (in/out time) ----------------------------------------------
  const ATTENDANCE = [];
  EMPLOYEES.forEach((e, i) => {
    for (let d = 0; d < 30; d++) {
      const date = new Date(TODAY); date.setUTCDate(date.getUTCDate() - d);
      const dow = date.getUTCDay();
      if (dow === 0) continue; // Sunday off
      const r = rnd();
      let status = r < 0.05 ? 'Absent' : r < 0.09 ? 'On leave' : 'Present';
      const inMin = 9 * 60 + 15 + between(-25, 45);
      if (status === 'Present' && inMin > 9 * 60 + 45) status = 'Late';
      const outMin = 18 * 60 + between(-20, 75);
      const rec = {
        empId: e.id, date: iso(date), status,
        in: status === 'Present' || status === 'Late' ? inMin : null,
        out: status === 'Present' || status === 'Late' ? outMin : null,
        inLoc: e.field ? 'Field — ' + AREAS.find((a) => a.id === e.area).name : 'Kolkata Office, Tagore Park',
        mode: e.field ? 'Mobile GPS' : 'Office geofence',
      };
      if (d === 0) { rec.out = null; if (i === 1) { rec.in = null; rec.status = 'Not punched'; } else if (i === 0 || i === 8) { rec.status = 'Present'; rec.in = i ? 571 : 552; } }
      ATTENDANCE.push(rec);
    }
  });

  // ---- In-house activities -------------------------------------------------------
  const ACT_TYPES = ['Meeting', 'Task', 'Training', 'Service', 'Admin', 'Inventory'];
  const ACT_TITLES = {
    Meeting: ['Weekly sales review', 'Dealer onboarding call — Siliguri', 'Vendor meet: Hongyuan Refractory', 'Monthly MIS with management'],
    Task: ['Prepare GST reconciliation for Q3', 'Update price list for EV range', 'Send AMC renewal reminders', 'Quotation for Durgapur Alloys'],
    Training: ['Product training: AquaRO 50', 'CRM mobile app refresher', 'Safety induction for new engineers'],
    Service: ['Spare parts dispatch — WC claims', 'Calibrate test bench', 'Replace demo unit compressor'],
    Admin: ['Renew trade licence', 'Courier dispatch log', 'Approve travel claims'],
    Inventory: ['Stock count — Tagore Park godown', 'Receive container HKG-1124', 'Reorder RO membranes'],
  };
  const ACTIVITIES = [];
  for (let i = 0; i < 26; i++) {
    const type = ACT_TYPES[i % ACT_TYPES.length];
    const owner = pick(EMPLOYEES.filter((e) => !e.field || e.role === 'Employee'));
    ACTIVITIES.push({
      id: 'A' + (5001 + i), title: pick(ACT_TITLES[type]), type, owner: i < 5 ? 'E109' : owner.id,
      due: daysAhead(between(-3, 10)), status: pick(['To do', 'In progress', 'Done', 'To do']),
      priority: pick(['High', 'Medium', 'Low']), time: `${between(10, 17)}:${pick(['00', '30'])}`,
    });
  }

  // ---- CSAT ------------------------------------------------------------------------
  const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const CSAT = {
    months: MONTHS,
    trend: [78, 80, 79, 82, 81, 84, 83, 85, 84, 86, 87, 88],
    nps: [38, 40, 41, 43, 42, 45, 47, 46, 49, 51, 50, 53],
    distribution: [14, 22, 61, 188, 305],
    byArea: AREAS.map((a) => ({ area: a.name, score: between(74, 95), responses: between(18, 96) })).sort((x, y) => y.score - x.score),
    byTouchpoint: [
      { name: 'Sales visit', score: 91 }, { name: 'Product quality', score: 89 }, { name: 'Delivery & install', score: 86 },
      { name: 'Warranty service', score: 81 }, { name: 'Support call', score: 84 },
    ],
    responses: [],
  };
  const COMMENTS = [
    [5, 'Technician came the next day and fixed the dispenser quickly. Very professional.'],
    [5, 'Rahul explained the EV financing options clearly. Smooth purchase.'],
    [4, 'Good product, delivery was a day late.'],
    [2, 'Claim took two weeks to get approved. Please speed up.'],
    [5, 'Graphite electrode quality consistent across batches.'],
    [3, 'Service is fine but call centre wait time is long.'],
    [4, 'Dealer was helpful, installation neat.'],
    [1, 'Battery issue still not resolved after two visits.'],
    [5, 'Excellent after-sales support for our GSE fleet.'],
    [4, 'Fair pricing, would like an AMC option.'],
  ];
  COMMENTS.forEach(([score, text], i) => {
    const c = CUSTOMERS[(i * 5) % CUSTOMERS.length];
    CSAT.responses.push({ id: 'S' + (900 + i), customerId: c.id, score, nps: score >= 5 ? between(9, 10) : score === 4 ? between(7, 8) : between(2, 6), text, date: daysAgo(i * 2 + between(0, 1)), channel: pick(['SMS link', 'WhatsApp', 'Email', 'App']), touchpoint: pick(['Warranty service', 'Sales visit', 'Delivery & install', 'Support call']) });
  });

  // ---- Security / audit --------------------------------------------------------------
  const AUDIT = [
    { t: '10:42:11', user: 'Sourav Mukherjee', action: 'Exported dealer report (CSV)', ip: '103.21.58.14', level: 'info' },
    { t: '10:31:07', user: 'Priya Banerjee', action: 'Approved warranty claim WC-24104', ip: '10.0.4.22', level: 'info' },
    { t: '10:12:55', user: 'system', action: 'Blocked login — 5 failed attempts (user: rahul.das)', ip: '45.112.9.201', level: 'warn' },
    { t: '09:58:40', user: 'Rahul Das', action: 'Checked in at Sharma Aqua Point (GPS verified, 22 m)', ip: 'mobile', level: 'info' },
    { t: '09:15:02', user: 'Sneha Agarwal', action: 'Viewed customer PII — Durgapur Alloys Ltd', ip: '10.0.4.31', level: 'info' },
    { t: '02:00:00', user: 'system', action: 'Nightly encrypted backup completed (4.2 GB, AES-256)', ip: '—', level: 'ok' },
    { t: '01:12:19', user: 'system', action: 'Mock-location app detected on device of Imran Ali', ip: 'mobile', level: 'warn' },
  ];

  // ---- Quotes (CPQ) ------------------------------------------------------------------
  const QUOTE_STATUS = ['Draft', 'Pending Approval', 'Approved', 'Sent', 'Accepted', 'Rejected'];
  const QUOTES = [];
  OPPS.filter((o) => !o.stage.startsWith('Prospecting')).slice(0, 14).forEach((o, i) => {
    const c = CUSTOMERS.find((x) => x.id === o.customerId);
    const main = PRODUCTS.find((p) => p.sku === o.product) || PRODUCTS[0];
    const extra = PRODUCTS.filter((p) => p.division === main.division && p.sku !== main.sku)[0];
    const items = [{ sku: main.sku, qty: c.type === 'Retail' ? between(1, 2) : between(2, 20), price: main.listPrice }];
    if (extra && i % 2) items.push({ sku: extra.sku, qty: between(1, 6), price: extra.listPrice });
    const discountPct = [0, 3, 5, 7.5, 12, 4][i % 6];
    const status = o.stage === 'Closed Won' ? 'Accepted' : o.stage === 'Closed Lost' ? 'Rejected' : discountPct > 10 ? 'Pending Approval' : QUOTE_STATUS[[0, 2, 3, 2][i % 4]];
    QUOTES.push({ id: 'Q-' + (26101 + i), opportunityId: o.id, customerId: c.id, owner: o.owner, items, discountPct, gstPct: 18, currency: 'INR', validUntil: daysAhead(between(5, 30)), created: daysAgo(between(1, 25)), status, margin: between(9, 24), notes: 'Prices ex-works Kolkata. Delivery 4–6 weeks from PO. Payment: 30% advance, balance against delivery.' });
  });

  // ---- Import shipments (partner → Kolkata / Haldia) ---------------------------------------
  const SHIP_STAGES = ['PO Placed', 'In Production', 'Shipped', 'At Port', 'Customs Cleared', 'Delivered'];
  const SHIPMENTS = [];
  const imported = PRODUCTS.filter((p) => !['Business Services', 'Steel'].includes(p.line));
  for (let i = 0; i < 12; i++) {
    const p = imported[(i * 5) % imported.length];
    const stageIdx = [0, 1, 2, 2, 3, 3, 4, 5, 5, 2, 1, 4][i];
    const etd = daysAgo(stageIdx >= 2 ? between(10, 30) : -between(5, 25));
    const eta = daysAgo(stageIdx >= 3 ? between(0, 8) : -between(3, 18));
    const forCust = pick(CUSTOMERS.filter((c) => c.type === 'Business'));
    SHIPMENTS.push({
      id: 'SH-' + (5401 + i), partnerId: p.principal || pick(['P01', 'P02', 'P03']), sku: p.sku, qty: p.unit === 'tonne' ? between(20, 120) : between(4, 40), unit: p.unit,
      origin: pick(['Shanghai, CN', 'Tianjin, CN', 'Qingdao, CN', 'Hong Kong, HK']), port: pick(['Kolkata Port (KoPT)', 'Haldia Dock Complex']),
      vessel: pick(['MSC Aurora', 'COSCO Pearl', 'Wan Hai 315', 'ONE Harmony', 'Evergreen Ever Lucid']), container: pick(['TGHU', 'MSCU', 'CSNU', 'WHLU']) + between(1000000, 9999999),
      bl: 'BL' + between(10000000, 99999999), incoterm: pick(['FOB', 'CIF', 'CFR']), stage: SHIP_STAGES[stageIdx], etd, eta,
      valueUSD: between(18, 420) * 1000, dutyINR: between(2, 60) * 100000, forCustomer: forCust.id, owner: 'E101',
      history: SHIP_STAGES.slice(0, stageIdx + 1).map((st, k) => ({ stage: st, at: daysAgo(40 - k * 7) })),
    });
  }

  // ---- Movement trails for live tracking --------------------------------------------
  const TRAILS = {};
  EMPLOYEES.filter((e) => e.field).forEach((e) => {
    const pts = []; let lat = e.lat - 0.03, lng = e.lng - 0.03;
    for (let k = 0; k < 14; k++) { lat += (rnd() - 0.3) * 0.006; lng += (rnd() - 0.3) * 0.006; pts.push([+lat.toFixed(5), +lng.toFixed(5)]); }
    pts.push([e.lat, e.lng]);
    TRAILS[e.id] = pts;
  });

  window.NG = {
    DIVISIONS, PARTNERS, OFFICES, QUOTES, QUOTE_STATUS, SHIPMENTS, SHIP_STAGES,
    TODAY, iso, daysAgo, AREAS, PRODUCT_LINES, PRODUCTS, EMPLOYEES, DEALERS, CUSTOMERS, PORTAL_CUSTOMER, REGISTERED,
    OPP_STAGES, PROB, OPPS, OUTCOMES, CLAIM_STATUS, CLAIMS, VISITS, ATTENDANCE, ACTIVITIES, ACT_TYPES, CSAT, AUDIT, TRAILS, PURPOSES,
    ISSUES,
  };
})();
