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
index.html, css/, js/      Web app (app.js = UI and routing, charts.js = SVG charts, data.js = seed data)
server/server.js           API + static file server
server/db/collections.js   Collection schemas ($jsonSchema validators) and indexes
server/db/init.js          Database setup and seeding
docs/ARCHITECTURE.md       Architecture, data model, security
```
