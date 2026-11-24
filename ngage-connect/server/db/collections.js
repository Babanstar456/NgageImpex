/* =========================================================================
   MongoDB collection definitions for Ngage Connect.
   - `key`     : name of the matching array in the front-end data layer (window.NG)
   - `id`      : field(s) that uniquely identify a document; joined with "|" into _id
   - `geo`     : documents carry lat/lng → a GeoJSON `location` is stored for 2dsphere queries
   - `schema`  : $jsonSchema validator enforced by MongoDB on every insert/update
   ========================================================================= */
const str = { bsonType: 'string' };
const strN = { bsonType: ['string', 'null'] };
const num = { bsonType: 'number' };
const numN = { bsonType: ['number', 'null'] };
const date = { bsonType: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' };
const dateN = { bsonType: ['string', 'null'], pattern: '^\\d{4}-\\d{2}-\\d{2}$' };
const v = (required, properties) => ({ $jsonSchema: { bsonType: 'object', required, properties } });

module.exports = [
  {
    name: 'areas', key: 'AREAS', id: ['id'], geo: true, readOnly: true,
    schema: v(['id', 'name', 'state'], { id: str, name: str, state: str, lat: num, lng: num }),
  },
  {
    name: 'products', key: 'PRODUCTS', id: ['sku'],
    indexes: [{ key: { division: 1, line: 1 } }],
    schema: v(['sku', 'name', 'line', 'division', 'warrantyMonths', 'listPrice'], {
      sku: { bsonType: 'string', pattern: '^[A-Z0-9-]{3,20}$' }, name: { bsonType: 'string', minLength: 2 }, line: str, division: str, subcategory: strN,
      warrantyMonths: { bsonType: 'number', minimum: 0, maximum: 120 }, listPrice: { bsonType: 'number', minimum: 0 }, unit: str, principal: strN, active: { bsonType: 'bool' },
    }),
  },
  {
    name: 'partners', key: 'PARTNERS', id: ['id'],
    schema: v(['id', 'name', 'country', 'status'], { id: str, name: { bsonType: 'string', minLength: 2 }, country: str, category: strN, relationship: strN, division: strN, since: numN, status: { enum: ['Active', 'Prospective', 'Inactive'] }, contact: strN, email: strN }),
  },
  {
    name: 'quotes', key: 'QUOTES', id: ['id'], sort: { created: -1 },
    indexes: [{ key: { owner: 1, status: 1 } }, { key: { customerId: 1 } }, { key: { opportunityId: 1 } }],
    schema: v(['id', 'customerId', 'owner', 'items', 'status'], {
      id: str, opportunityId: strN, customerId: str, owner: str, currency: str, validUntil: date, created: date,
      status: { enum: ['Draft', 'Pending Approval', 'Approved', 'Sent', 'Accepted', 'Rejected'] },
      discountPct: { bsonType: 'number', minimum: 0, maximum: 50 }, gstPct: { bsonType: 'number', minimum: 0, maximum: 28 }, margin: numN, notes: strN,
      items: { bsonType: 'array', minItems: 1, items: { bsonType: 'object', required: ['sku', 'qty', 'price'], properties: { sku: str, qty: { bsonType: 'number', minimum: 0.01 }, price: { bsonType: 'number', minimum: 0 } } } },
    }),
  },
  {
    name: 'shipments', key: 'SHIPMENTS', id: ['id'], sort: { eta: -1 },
    indexes: [{ key: { stage: 1, eta: 1 } }, { key: { partnerId: 1 } }, { key: { forCustomer: 1 } }],
    schema: v(['id', 'partnerId', 'sku', 'qty', 'stage'], {
      id: str, partnerId: str, sku: str, qty: { bsonType: 'number', minimum: 0 }, unit: str, origin: str, port: str, vessel: strN, container: strN, bl: strN,
      incoterm: { enum: ['FOB', 'CIF', 'CFR', 'EXW', 'DAP'] }, stage: { enum: ['PO Placed', 'In Production', 'Shipped', 'At Port', 'Customs Cleared', 'Delivered'] },
      etd: dateN, eta: dateN, valueUSD: numN, dutyINR: numN, forCustomer: strN, owner: strN, history: { bsonType: 'array' },
    }),
  },
  {
    name: 'employees', key: 'EMPLOYEES', id: ['id'], geo: true,
    indexes: [{ key: { role: 1 } }, { key: { area: 1 } }, { key: { email: 1 }, unique: true }],
    schema: v(['id', 'name', 'role', 'area'], {
      id: str, name: str, role: { enum: ['Admin', 'Manager', 'Salesman', 'Employee'] }, designation: str, area: str,
      field: { bsonType: 'bool' }, phone: str, email: str, status: str, lat: num, lng: num, device: { bsonType: 'object' },
    }),
  },
  {
    name: 'dealers', key: 'DEALERS', id: ['id'], geo: true,
    indexes: [{ key: { area: 1 } }, { key: { assignedTo: 1 } }, { key: { name: 'text', owner: 'text' } }],
    schema: v(['id', 'name', 'area', 'line', 'tier'], {
      id: str, name: { bsonType: 'string', minLength: 2 }, owner: str, area: str, line: str, tier: { enum: ['Platinum', 'Gold', 'Silver'] },
      phone: strN, email: strN, gst: strN, ytd: num, target: num, lastVisit: dateN, assignedTo: str, rating: num, lat: num, lng: num,
    }),
  },
  {
    name: 'customers', key: 'CUSTOMERS', id: ['id'],
    indexes: [{ key: { owner: 1 } }, { key: { area: 1 } }, { key: { stage: 1 } }, { key: { name: 'text', contact: 'text' } }],
    schema: v(['id', 'name', 'type', 'area', 'owner', 'stage'], {
      id: str, name: { bsonType: 'string', minLength: 2 }, type: { enum: ['Business', 'Retail'] }, industry: str, area: str,
      contact: strN, phone: strN, email: strN, owner: str, stage: { enum: ['Lead', 'Prospect', 'Negotiation', 'Customer', 'Loyal'] },
      ltv: num, csat: num, health: { enum: ['Healthy', 'At risk', 'New'] }, lines: { bsonType: 'array', items: str }, gst: strN,
    }),
  },
  {
    name: 'registrations', key: 'REGISTERED', id: ['id'],
    indexes: [{ key: { customerId: 1 } }, { key: { serial: 1 }, unique: true }],
    schema: v(['id', 'customerId', 'sku', 'serial', 'purchased'], { id: str, customerId: str, sku: str, serial: str, purchased: date, dealerId: str }),
  },
  {
    name: 'opportunities', key: 'OPPS', id: ['id'],
    indexes: [{ key: { owner: 1, stage: 1 } }, { key: { customerId: 1 } }],
    schema: v(['id', 'customerId', 'stage', 'amount', 'owner'], {
      id: str, name: str, customerId: str, stage: { enum: ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'] },
      prob: { bsonType: 'number', minimum: 0, maximum: 100 }, amount: { bsonType: 'number', minimum: 0 }, close: date, owner: str, product: str,
    }),
  },
  {
    name: 'outcomes', sort: { date: -1 }, key: 'OUTCOMES', id: ['id'],
    indexes: [{ key: { customerId: 1, date: -1 } }, { key: { by: 1, date: -1 } }],
    schema: v(['id', 'date', 'customerId', 'type', 'result'], {
      id: str, date, customerId: str, by: { bsonType: ['string', 'bool', 'null'] }, type: str,
      result: { enum: ['Order Won', 'Quotation Sent', 'Follow-up Scheduled', 'Not Interested', 'Issue Resolved', 'Payment Collected'] },
      value: { bsonType: 'number', minimum: 0 }, next: strN, nextDate: dateN, note: strN,
    }),
  },
  {
    name: 'warranty_claims', sort: { raised: -1 }, key: 'CLAIMS', id: ['id'],
    indexes: [{ key: { customerId: 1 } }, { key: { status: 1, sla: 1 } }, { key: { assignedTo: 1 } }, { key: { serial: 1 } }],
    schema: v(['id', 'customerId', 'sku', 'issue', 'status', 'raised'], {
      id: str, customerId: str, sku: str, serial: str, issue: str, raised: date, priority: { enum: ['High', 'Medium', 'Low'] },
      status: { enum: ['Submitted', 'Under Review', 'Approved', 'Technician Assigned', 'Resolved', 'Rejected'] },
      assignedTo: str, technician: strN, dealerId: str, sla: num, description: strN,
      attachments: { bsonType: 'array', items: str }, timeline: { bsonType: 'array', items: { bsonType: 'object', required: ['status', 'at'] } },
    }),
  },
  {
    name: 'visits', sort: { date: -1 }, key: 'VISITS', id: ['id'],
    indexes: [{ key: { empId: 1, date: -1 } }, { key: { dealerId: 1, date: -1 } }, { key: { date: -1, status: 1 } }],
    schema: v(['id', 'empId', 'dealerId', 'date', 'status'], {
      id: str, empId: str, dealerId: str, date, planned: str, checkIn: strN, checkOut: strN, duration: numN, purpose: str,
      outcome: strN, gps: str, distance: num, status: { enum: ['Planned', 'In progress', 'Completed', 'Missed'] },
    }),
  },
  {
    name: 'attendance', key: 'ATTENDANCE', id: ['empId', 'date'],
    indexes: [{ key: { date: -1 } }],
    schema: v(['empId', 'date', 'status'], {
      empId: str, date, status: { enum: ['Present', 'Late', 'Absent', 'On leave', 'Not punched'] },
      in: { bsonType: ['number', 'null'], minimum: 0, maximum: 1440 }, out: { bsonType: ['number', 'null'], minimum: 0, maximum: 1440 }, inLoc: strN, mode: strN,
    }),
  },
  {
    name: 'activities', key: 'ACTIVITIES', id: ['id'],
    indexes: [{ key: { owner: 1, status: 1 } }, { key: { due: 1 } }],
    schema: v(['id', 'title', 'type', 'status'], {
      id: str, title: { bsonType: 'string', minLength: 1 }, type: str, owner: str, due: date, time: str,
      status: { enum: ['To do', 'In progress', 'Done'] }, priority: { enum: ['High', 'Medium', 'Low'] },
    }),
  },
  {
    name: 'csat_responses', sort: { date: -1 }, key: 'CSAT_RESPONSES', id: ['id'],
    indexes: [{ key: { customerId: 1 } }, { key: { date: -1 } }, { key: { score: 1 } }],
    schema: v(['id', 'customerId', 'score', 'date'], {
      id: str, customerId: str, score: { bsonType: 'number', minimum: 1, maximum: 5 }, nps: { bsonType: ['number', 'null'], minimum: 0, maximum: 10 },
      text: strN, date, channel: str, touchpoint: str, followUp: { bsonType: 'bool' },
    }),
  },
];

/* Collections outside the generic sync:
   location_trails  { _id: empId, points: [[lat,lng],...] }       GPS breadcrumbs
   csat_summary     { _id: 'current', months, trend, nps, ... }    analytics roll-up
   audit_log        { at: Date, user, role, action, ip, level }    TTL 3 years           */
module.exports.AUDIT_TTL_SECONDS = 3 * 365 * 24 * 3600;
