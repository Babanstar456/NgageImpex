# Ngage Connect: Architecture & Build Notes

Ngage Connect is the CRM, field-force and service platform for **Ngage Impex Pvt Ltd**. The Indian branch is at G-6 Tagore Park, Kolkata 700039, and the head office is in Hong Kong. The platform covers every product line: water dispensers, EVs, refractories, graphite electrodes, mesh machinery, aviation GSE and steel.

This folder holds the clickable **front-end prototype** (`index.html`). This document covers the production build behind it.

---

## 1. Users & roles

| Role | Who | Main jobs in the app |
|---|---|---|
| **Manager** | Regional / branch managers | Command-centre dashboard, live GPS map, approvals, reports, DB & security admin |
| **Salesman** | Field sales executives | Day route, dealer check-in/out (GPS-verified), outcomes, pipeline, punch in/out |
| **Employee** | Service engineers, warranty coordinators, office staff | Warranty queue, in-house tasks, attendance, CSAT follow-ups |
| **Customer** | Dealers' end customers and B2B buyers | Registered products, raise and track warranty claims, find a dealer, give feedback |

The role switcher in the top bar exists only in the prototype. In production, the signed-in user's role decides which modules they see.

## 2. Modules (all on one dashboard, Salesforce-style)

| Requirement | Module / screen |
|---|---|
| Customer Management System, CRM | **Customers** (list + record page with stage path, highlights, related lists) and **Pipeline** (Kanban opportunities, weighted forecast) |
| Outcome record of customers | **Outcomes**: every visit, call or demo logs a result (Order Won, Quotation Sent, etc.), a value and the next action |
| Warranty claim | **Warranty**: customer self-service claim, then review, approval, technician assignment and resolution, with SLA tracking |
| Employee dealer visit tracking | **Dealer Visits**: route plan, geofenced check-in/out, duration, purpose, outcome, photo |
| Which area dealer & details | **Dealers & Areas**: area chips, map, dealer master (tier, GSTIN, YTD vs target, assigned rep) |
| GPS tracking, Mobile tracking | **Live Tracking**: live map, breadcrumb trail, status (on visit, travelling, idle, offline), device battery, network, app version, mock-GPS detection |
| In / out time | **Attendance**: GPS / office-geofence punch, team board, monthly calendar |
| In-house activity | **In-house Activity**: Kanban of meetings, tasks, training, service, inventory |
| Customer Satisfaction Score | **CSAT**: CSAT %, NPS, trend, by area and touchpoint, low-score follow-up; customer survey form |
| Database connection, DB Secure | **DB & Security**: connection health, encryption, RBAC matrix, audit log, integrations |

## 3. Stack

| Layer | Choice | Status |
|---|---|---|
| Web app | HTML/CSS/vanilla JS, responsive for desktop and mobile (`index.html`, `js/`, `css/`) | **Built** |
| API server | Node.js, no framework (`server/server.js`). Serves the app plus a REST API | **Built** |
| Database | **MongoDB Atlas** (`cluster0`), database `ngage_connect`, official `mongodb` driver 6.10 | **Built & seeded** |
| Field mobile app | React Native (Android first). Adds background GPS, offline queue, device binding | Next phase |
| Integrations | Tally ERP, WhatsApp Business API, DLT SMS gateway | Next phase |

## 4. MongoDB data model

Run `npm run db:init` to create every collection with a **`$jsonSchema` validator** (strict) and its indexes. The command then seeds sample data.

| Collection | `_id` | Key indexes | Notes |
|---|---|---|---|
| `areas` | area code | `location` 2dsphere | Read-only via API |
| `products` | SKU | | Warranty months per product. Read-only via API |
| `employees` | `E1xx` | role, area, email (unique), `location` 2dsphere | Device info is embedded |
| `dealers` | `D2xxx` | area, assignedTo, text(name, owner), `location` 2dsphere | Tier, GSTIN, YTD and target |
| `customers` | `C1xxx` | owner, area, stage, text(name, contact) | Stage and health are enums |
| `registrations` | `R-xxxx` | customerId, serial (unique) | Products a customer owns |
| `opportunities` | `O3xxx` | owner + stage, customerId | CRM pipeline |
| `outcomes` | `OC8xxx` | customerId + date, by + date | Result of every interaction |
| `warranty_claims` | `WC-xxxxx` | customerId, status + sla, assignedTo, serial | `timeline[]` and `attachments[]` are embedded |
| `visits` | `V7xxx` | empId + date, dealerId + date | Check-in/out, GPS verification, outcome |
| `attendance` | `empId\|date` | date | In/out time in minutes from midnight |
| `activities` | `A5xxx` | owner + status, due | In-house tasks |
| `csat_responses` | `S9xx` | customerId, date, score | Score 1–5 and NPS 0–10 (validated) |
| `location_trails` | empId | | GPS breadcrumbs |
| `csat_summary` | `current` | | Monthly roll-up for charts |
| `audit_log` | ObjectId | `at` (TTL, 3 years) | Written by the server on every change |

**How saving works:** the app loads everything from `GET /api/bootstrap`. After each action, it sends only the documents that changed to `POST /api/sync`. The server bulk-upserts them and writes an `audit_log` entry. If the server can't be reached, the app keeps working with browser storage.

## 4b. Business modules curated from ngageimpex.com

- **Products & Price Book.** 23 catalogue items in the website's six divisions: Consumables & Spares, Consumer Goods, Electric Vehicles, Machineries (aviation GSE and mesh/wedge-wire equipment), Steel, and Services (HR solutions, market entry, entity setup).
- **Partners.** The principal partners named on the website: Hongyuan Refractory, China Coal No. 3 Construction (Group), and Techking China.
- **Quotes (CPQ).** Line items come from the price book, with discount and 18% GST. A discount above 10% needs a Manager's approval, and the server enforces this. A printable quotation carries the Ngage letterhead. When the customer accepts, the linked opportunity is marked Closed Won.
- **Import shipments.** Each consignment goes through these stages: PO Placed → In Production → Shipped (China/HK) → At Port (Kolkata/Haldia) → Customs Cleared → Delivered. Each shipment records the vessel, container, bill of lading, incoterm and the customer order it fulfils.
- **Dashboard.** Pipeline by division, plus a **Repeat business** KPI taken from Ngage's stated aim: *"making one single occurrence of a business into a regular recurrence"*.

## 4c. Authentication & RBAC

| Collection | Purpose |
|---|---|
| `users` | email (unique), scrypt `passwordHash`, role, empId/customerId link, lockout state, `mustChangePassword` |
| `roles` | Profiles: `permissions[object] = {read, create, edit, delete}`, `fls[object] = [hidden fields]`, `system` permissions |
| `sessions` | SHA-256 of the session token (the raw token exists only in the HttpOnly cookie). TTL index on `expiresAt` |
| `login_history` | Every attempt with its result, IP and user agent. 1-year TTL |

How the server enforces access:
- **Reads:** `/api/bootstrap` filters each collection by the profile's sharing scope and strips hidden fields.
- **Writes:** `/api/sync` checks create, edit or delete rights. It checks the scope against both the stored record and the new version, so nobody can reassign a record out of their own reach.
- **Hidden fields** are carried over from the stored record, so a user who can't see a field can't erase it.
- **Approval rules** are enforced too: quote discounts above 10% and claim approvals.
- **One policy file.** The rules live in `js/policy.js`, which the server and the browser both load.

## 5. Database security ("DB Secure")

Implemented now:
1. **Credentials stay on the server.** They live in `.env` (git-ignored, `chmod 600`). The browser only ever sees a masked URI.
2. **Strict schema validation** on every collection: required fields, enums, number ranges and date formats.
3. **NoSQL-injection guard.** The API rejects any key that starts with `$`, contains `.`, or is named `__proto__`. Only whitelisted collections can be written. Products and areas are read-only.
4. **Request limits.** 1 MB maximum body, 500 changes per request, JSON only.
5. **HTTP security headers.** CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`.
6. **Static files are whitelisted.** `.env`, `server/` and `node_modules/` can never be downloaded.
7. **Optional write token.** Set `API_TOKEN` and every write must send `Authorization: Bearer <token>`.
8. **Audit log** with a 3-year TTL.
9. **Bound to localhost** by default (`HOST=127.0.0.1`).

To do before go-live:
- Two-factor authentication: TOTP for staff, OTP by SMS/WhatsApp for customers. Login, sessions and role-based access are already in place.
- Set `DEMO_MODE=false`, `NODE_ENV=production`, then reset everyone's password. Remove `js/data.js` seed data from the production build.
- Serve over HTTPS (reverse proxy). Session cookies are marked `Secure` automatically behind HTTPS.
- In Atlas, create a dedicated database user `ngage_app` with `readWrite` on `ngage_connect` only. Do not use `admin`.
- In Atlas **Network Access**, allow only the production server's IP.
- Use Queryable Encryption / CSFLE for PII fields (phone, email, GSTIN, GPS).
- Turn on Atlas continuous backup (point-in-time recovery).

## 6. GPS & mobile tracking rules

- **Pings.** The app sends a location ping every 60 s while the user is on duty, every 20 s while moving faster than 5 km/h, and none after punch-out (privacy).
- **Check-in.** A dealer check-in counts only within the dealer's geofence (default 100 m). If the user is outside it, the visit is flagged "Out of geofence".
- **Alerts.** Managers get alerts for idle > 20 min, offline > 30 min, a mock location, or a missed planned visit.
- **Offline.** When the phone is offline, pings and check-ins queue on the device and sync when the network returns.

## 7. Prototype → production checklist

- [x] Database: MongoDB Atlas with validators, indexes, seed data and an audit log
- [x] API: bootstrap, sync, health and reset, with every change persisted
- [ ] Authentication and role from the token (remove the role switcher)
- [ ] WebSocket feed for live tracking (the prototype simulates movement every 5 s)
- [ ] Real file uploads for claim photos and selfies
- [ ] Push notifications (FCM) and WhatsApp templates for claim status and CSAT surveys
- [ ] Tally sync for invoices and dealer YTD sales
