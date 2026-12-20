# OpsDesk — Cloud Incident Tracker

OpsDesk is a small MERN application for recording and managing operational incidents affecting cloud services. Instead of scattered messages or spreadsheets, a team can maintain one incident log and see which issues need attention.

## Features

- Create, view, edit and delete incidents.
- Record the affected service, severity, status, owner and description.
- Dashboard totals for all, active, critical-active and resolved incidents.
- Search and combine status and severity filters.
- Confirm destructive actions; show loading, empty, success and error states.
- Persist records and timestamps in MongoDB.
- Validate input at the React form, Express request and Mongoose schema layers.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS, Lucide React icons |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 8 |
| Tests | Node.js test runner, native HTTP fetch, Vitest, React Testing Library, JSDOM |

## Architecture

```text
Browser / React
    │  JSON over HTTP (fetch)
    ▼
Express app → incident routes → request validation
    │
    ▼
Incident repository → Mongoose model → MongoDB
    │
    └─ JSON result or structured HTTP error → React state/UI
```

React manages form state and a list of incidents. Express validates requests and delegates persistence to a repository. Mongoose enforces schema rules and communicates with MongoDB. The repository interface allows HTTP tests to use an in-memory test double without pretending to be a real database.

```text
opsdesk/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── test/dashboard.test.jsx
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── IncidentDialog.jsx
│       ├── api.js
│       ├── incident-utils.js
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── index.js
│   │   ├── app.js
│   │   ├── incident.routes.js
│   │   ├── validation.js
│   │   ├── incident.model.js
│   │   ├── incident.repository.js
│   │   ├── sample-data.js
│   │   └── seed.js
│   └── test/
│       ├── api.test.js
│       └── mongo.test.js
├── docs/
├── .env.example
├── package.json
├── package-lock.json
└── vitest.config.js
```

## Installation

Prerequisites: Node.js 22 LTS (or newer supported LTS), npm, Git, and a running MongoDB Community Server or a MongoDB Atlas database. Use VS Code for the Code0 extension.

1. Open the repository folder (the one containing root `package.json`) in VS Code.
2. Run `npm ci` to install the pinned dependencies.
3. Make a local environment file in the project root:

   Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux:
   ```sh
   cp .env.example .env
   ```

4. Set `MONGODB_URI` in `.env`. The default local URI is `mongodb://127.0.0.1:27017/opsdesk`. For Atlas, use its Node.js connection string with your own database username, encoded password, authorized network IP and database name. Do not share connection strings containing credentials.
5. Run both development servers:

   ```sh
   npm run dev
   ```

6. Open http://localhost:5173. The development proxy forwards `/api` to http://localhost:5000. Keep the default PORT=5000 unless you also change the Vite proxy.
7. Optional: populate an empty database with six fictional example incidents:

   ```sh
   npm run seed
   ```

   The seed skips a nonempty database. Refresh the dashboard if it is already open.

### Production build (local)

```sh
npm run build
npm start
```

Open http://localhost:5000. Express serves the compiled React application and API on the same origin. The app is intended as a local assessment demonstration, not a secured public production service.

## REST API

All incident routes are prefixed with `/api/incidents`.

| Method | Path | Success | Purpose |
|---|---|---|---|
| GET | /api/health | 200 | Database connection readiness |
| GET | /api/incidents | 200 | List newest incidents first |
| GET | /api/incidents/:id | 200 | Read a single record |
| POST | /api/incidents | 201 | Create a record |
| PUT | /api/incidents/:id | 200 | Replace the editable fields |
| DELETE | /api/incidents/:id | 204 | Delete a record |

Example POST or PUT request body:

```json
{
  "title": "API gateway returning 502 errors",
  "service": "API Gateway",
  "severity": "Critical",
  "status": "Open",
  "owner": "Platform team",
  "description": "Unexpected gateway errors are affecting API calls."
}
```

Severity: Critical, High, Medium, Low. Status: Open, Investigating, Resolved. Title (4–100 chars) and service (2–60 chars) are mandatory. Owner and description are optional. MongoDB generates `_id`, `createdAt` and `updatedAt`.

Error responses use `{ "message": "..." }` and, for field validation, an additional `errors` object. Invalid input/ID returns 400, unknown records or routes 404, oversized body 413, unavailable database 503 and unexpected errors 500. Internal exceptions are logged server-side, not sent to the browser.

## Testing

```sh
npm test
npm run build
```

The default tests exercise CRUD, HTTP response codes, invalid input, malformed JSON, unexpected errors, unavailable databases, Mongoose schema constraints and client filtering/metrics. React Testing Library tests verify rendering, create/edit/delete interactions, filtering, and error feedback against a mocked API in JSDOM. These are not real browser end-to-end tests. The database integration test is skipped unless `MONGO_TEST_URI` is set. To run that test with a running MongoDB server, in PowerShell:

```powershell
$env:MONGO_TEST_URI="mongodb://127.0.0.1:27017"
npm test
Remove-Item Env:MONGO_TEST_URI
```

The test creates and drops a uniquely named test database, not the application's database. Use a dedicated local or test MongoDB instance. See [testing checklist](docs/TESTING.md) for manual browser checks and the starter verification results.

## Screenshots / demonstration

The screenshots below show the actual built React UI served by Express during a browser smoke test with an in-memory test double and six fictional incidents. They do not prove MongoDB persistence. Repeat the setup above and capture your own MongoDB-backed demo before submission.

![OpsDesk incident dashboard](docs/screenshots/dashboard.png)

![Incident report form](docs/screenshots/report-incident.png)

[Mobile layout screenshot](docs/screenshots/mobile.png)

## AI development experience — complete before submission

The assessment requires real use of **Code0**, not just another AI assistant. The starter application has been prepared with ChatGPT assistance; the applicant must independently review, run, modify and validate the implementation. No Code0 activities have been claimed yet.

Install [Code0 for VS Code](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and follow [the Code0 activity worksheet](docs/CODE0-ACTIVITIES.md). After actually completing 3–5 activities, replace this section with the activity, how Code0 helped, what you personally verified and the outcome. Do not submit placeholder or fabricated experiences. Keep evidence if practical (screenshots and relevant commit links).

## Known limitations

- No authentication, roles, tenancy or authorization; use trusted local/demo environments only.
- Incidents are entered manually. No live cloud-provider monitoring or alert integrations.
- The list and summary are client-side; pagination and server-side search would be needed for a large incident history.
- Uses complete PUT updates; concurrent edits can overwrite each other. No audit history or automatic remediation.
- Database connection is required for normal use; no offline storage.
- No deployment or publicly hosted backend is included. Never publish a credential-bearing .env file.

## Learning guide

See [LEARNING-GUIDE.md](docs/LEARNING-GUIDE.md) for a beginner-friendly explanation, walkthrough, interview questions and GitHub submission steps.
