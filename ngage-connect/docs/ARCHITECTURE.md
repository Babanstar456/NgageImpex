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

## 3. Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Web app | React + TypeScript (Next.js), same design tokens as the prototype | Shared components for desktop and mobile web |
| Field mobile app | React Native (Android first, iOS later) | Background GPS, offline queue, camera, device binding |
| API | Node.js (NestJS) REST + WebSocket for live tracking | One language end to end |
| Database | **PostgreSQL 16** + PostGIS (geofences, distance) | Relational CRM data plus spatial queries |
| Cache / realtime | Redis (live locations, sessions, rate limits) | Location pings every 30 to 60 s |
| Files | S3-compatible object storage (claim photos, invoices, selfies) | Signed URLs, lifecycle rules |
| Hosting | AWS Mumbai (ap-south-1) | Data residency in India, low latency in East India |
| Integrations | Tally ERP, WhatsApp Business API, DLT SMS gateway, Google Maps / Mapbox | Invoices, notifications, OTP, maps |

## 4. Core data model (PostgreSQL)

```sql
-- people & access
users            (id, name, email, phone, role ENUM('manager','salesman','employee','customer'),
                  area_id, designation, mfa_enabled, device_id, status, created_at)
areas            (id, name, state, boundary GEOGRAPHY(POLYGON))

-- CRM
customers        (id, name, type ENUM('business','retail'), industry, area_id, gstin_enc,
                  contact_name, phone_enc, email_enc, owner_id → users, stage, health, since)
opportunities    (id, customer_id, product_sku, amount, stage, probability, close_date, owner_id)
outcomes         (id, customer_id, user_id, channel, result, value, next_action, next_date,
                  note, visit_id NULL, created_at)

-- dealers & field force
dealers          (id, name, owner_name, area_id, product_line, tier, phone_enc, gstin_enc,
                  location GEOGRAPHY(POINT), geofence_m DEFAULT 100, assigned_rep_id, ytd, target)
visits           (id, user_id, dealer_id, planned_at, check_in_at, check_out_at,
                  check_in_point GEOGRAPHY(POINT), distance_m, gps_verified BOOL,
                  purpose, outcome, photo_url, status)
location_pings   (user_id, ts, point GEOGRAPHY(POINT), accuracy_m, speed_kmh, battery,
                  network, is_mock BOOL)          -- partitioned by day, 90-day retention
attendance       (id, user_id, date, in_at, out_at, in_point, out_point, mode, selfie_url, status)
activities       (id, title, type, owner_id, due_at, priority, status)

-- products & service
products         (sku, name, line, warranty_months)
registrations    (id, customer_id, sku, serial, purchased_on, dealer_id, invoice_url)
warranty_claims  (id, registration_id, customer_id, issue, description, priority, status,
                  assigned_to, technician_id, sla_due_at, raised_at)
claim_events     (id, claim_id, status, by_user, note, at)

-- satisfaction
csat_responses   (id, customer_id, touchpoint, score 1-5, nps 0-10, comment, channel, claim_id, at)

-- security
audit_log        (id, ts, user_id, action, entity, entity_id, ip, user_agent)   -- append-only
```

## 5. Database security ("DB Secure")

1. **Encryption.** TLS 1.3 everywhere (`sslmode=verify-full`). AES-256 at rest on volumes and backups. Phone, email, GSTIN and GPS history are encrypted at field level with KMS-managed keys.
2. **Least privilege.** The app connects as `ngage_app`, which has DML rights only. Migrations run as a separate role. Nobody gets direct production access without break-glass approval.
3. **Row-level security.** PostgreSQL RLS policies enforce the following:
   - Salesmen see only their own customers, dealers and visits.
   - Customers see only their own registrations, claims and feedback.
   - Managers can be scoped by area.
4. **Secrets.** Credentials live in AWS Secrets Manager with 90-day rotation. They are never stored in code or shown in the UI.
5. **Authentication.**
   - Staff sign in with a password plus TOTP (2FA).
   - Customers sign in with an OTP sent by SMS or WhatsApp.
   - Sessions use a 30-minute idle timeout and rotating JWTs.
   - The admin console has an IP allow-list.
6. **Mobile integrity.** The field app is bound to a registered device. It runs root and jailbreak checks and detects mock-location apps, and it signs every location ping.
7. **Audit.** Every PII read and every write goes to `audit_log`, which is append-only and kept for 3 years.
8. **Backups.** Encrypted nightly snapshots plus 7-day point-in-time recovery. A restore test runs monthly.
9. **Compliance.** The design follows India's Digital Personal Data Protection Act, 2023. It records consent for location tracking during working hours only, and staff can see their own tracking data.

## 6. GPS & mobile tracking rules

- **Pings.** The app sends a location ping every 60 s while the user is on duty, every 20 s while moving faster than 5 km/h, and none after punch-out (privacy).
- **Check-in.** A dealer check-in counts only within the dealer's geofence (default 100 m). If the user is outside it, the visit is flagged "Out of geofence".
- **Alerts.** Managers get alerts for idle > 20 min, offline > 30 min, a mock location, or a missed planned visit.
- **Offline.** When the phone is offline, pings and check-ins queue on the device and sync when the network returns.

## 7. Prototype → production checklist

- [ ] Replace `js/data.js` with API calls (`GET /customers`, `POST /visits/:id/check-in`, …)
- [ ] Authentication and role from the token (remove the role switcher)
- [ ] WebSocket feed for live tracking (the prototype simulates movement every 5 s)
- [ ] Real file uploads for claim photos and selfies
- [ ] Push notifications (FCM) and WhatsApp templates for claim status and CSAT surveys
- [ ] Tally sync for invoices and dealer YTD sales
