# Ngage Connect

CRM, field-force tracking, warranty and CSAT platform for **Ngage Impex Pvt Ltd**. Works on desktop and mobile, with four roles: Manager, Salesman, Employee and Customer.

## Run it

Requires Node.js 18 or later.

```bash
cd ngage-connect
npm install          # first time only
npm run db:init      # first time only: creates collections, validators and indexes in MongoDB, and seeds sample data
npm start            # → http://localhost:8080
```

To use it from a phone on the same Wi-Fi, set `HOST=0.0.0.0` in `.env`. Then open `http://<your-Mac's-IP>:8080` on the phone. You can find the IP with `ipconfig getifaddr en0`.

## Deploying on Vercel

The app deploys from GitHub. The web pages are served as static files, and the API runs as a serverless function (`api/index.js`, configured in `vercel.json`).

1. **Vercel → Project → Settings → General → Root Directory:** set this to `ngage-connect`.
2. **Vercel → Settings → Environment Variables:** add these for Production, and for Preview if you use preview deployments:

   | Name | Value |
   |---|---|
   | `MONGODB_URI` | Your Atlas URI, with special characters in the password URL-encoded (`@` becomes `%40`) |
   | `MONGODB_DB` | `ngage_connect` |
   | `DEMO_MODE` | `true` for now, `false` at go-live |
   | `DEMO_PASSWORD` | The shared demo password |
   | `SHOW_DEMO_ACCOUNTS` | `false` |
   | `SESSION_IDLE_MINUTES` | `30` |
   | `NODE_ENV` | `production` (this also disables the "Reset demo data" button) |

3. **MongoDB Atlas → Network Access:** Vercel functions run from changing IP addresses, so add `0.0.0.0/0` (allow from anywhere). The database user's strong password is what protects the data.
4. Push to GitHub. Vercel redeploys automatically. Then open `https://<your-app>.vercel.app/api/auth/config`; it should return JSON.

`.env` is git-ignored and never uploaded. On Vercel, settings come only from the dashboard.

## Signing in

When the server runs, every user must log in. In **demo mode** (`DEMO_MODE=true` in `.env`), every account uses the password set in `DEMO_PASSWORD`. The demo accounts are not shown on the login page. Set `SHOW_DEMO_ACCOUNTS=true` if you want them listed for a local demo.

| Profile | Demo user | What they can do |
|---|---|---|
| **System Administrator** | kunal.mehta@ngageimpex.com | Everything, plus **Setup**: users, profiles & permissions, login history, sessions, database |
| **Regional Manager** | sourav.mukherjee@ngageimpex.com | Whole region. Approves quote discounts above 10% and warranty claims. Live GPS tracking |
| **Field Sales Executive** | rahul.das@ngageimpex.com | Own customers, pipeline, quotes and dealer visits. Dealers in own area |
| **Service & Back-office** | priya.banerjee@ngageimpex.com | Warranty queue, in-house activities, CSAT. Customers are read-only |
| **Customer Portal** | meera.kapoor@gmail.com | Own products, claims, quotes and feedback. Dealer directory |

Every staff member has an account: firstname.lastname@ngageimpex.com.

**Before going live**, set `DEMO_MODE=false` and `NODE_ENV=production` in `.env`. Then go to **Setup → Users** and reset each person's password. Each user receives a one-time password and must choose their own the first time they log in.

## Access control (how it works)

Access is modelled on Salesforce and enforced by the **server** on every request. Hiding buttons in the app is only a convenience.

- **Profiles** set read, create, edit and delete rights for each object: customers, opportunities, quotes, claims, shipments and so on.
- **Sharing scope** decides *which* records a person sees: all, their area, their own, or only their own personal records.
- **Field-level security** hides sensitive fields from some profiles, such as list prices, deal values, GST numbers, dealer targets and GPS data.
- **System permissions** control data export, access to Setup, and managing users.

Admins can change any profile in **Setup → Profiles & permissions**. Changes take effect immediately. The System Administrator profile is locked so nobody can be left without admin access.

Login security:
- Passwords are hashed with scrypt.
- An account locks for 15 minutes after 5 failed attempts.
- Each network IP is limited to 20 failed attempts per 15 minutes.
- Sessions use HttpOnly, SameSite=Strict cookies and end after 30 minutes idle (12 hours maximum).
- Admins can see every login attempt and revoke any active session.

## Database (MongoDB)

The connection settings live in **`.env`**. That file is git-ignored and must never be shared; `.env.example` shows the format.

```
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.n1acz27.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=ngage_connect
```

- If the password contains special characters such as `@ : / ? #`, URL-encode them. For example, `@` becomes `%40`.
- MongoDB Atlas only accepts connections from allowed IP addresses. If connecting fails with a timeout, go to Atlas → **Network Access** → **Add IP Address** and add this computer's IP.
- `npm run db:reset` drops all app collections and re-seeds them from the sample data. **This deletes real data.**
- The **DB & Security** page (Manager role) shows live connection status, latency, document counts and the audit log.

The green dot next to "Ngage Connect" in the top bar means changes are saving to MongoDB. Orange means offline mode: the app was opened as a file or the server is down, so data is kept in this browser only.

## Project layout

```
index.html, css/, js/      Web app: app.js (core UI), modules.js (login, Setup, quotes, shipments, products, partners),
                           policy.js (access rules shared with the server), charts.js, data.js (seed / offline demo data)
server/auth/               Login, sessions, password policy
server/server.js           API + static file server
server/db/collections.js   Collection schemas ($jsonSchema validators) and indexes
server/db/init.js          Database setup and seeding
docs/ARCHITECTURE.md       Architecture, data model, security
```
