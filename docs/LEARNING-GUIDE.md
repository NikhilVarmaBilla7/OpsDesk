# Learn OpsDesk and prepare for the technical assessment

Nikhil, use this guide while running the project yourself. Don't submit a repository you cannot explain. The starter project is deliberately small so you can understand each layer and make your own contribution before submission.

## 1. Understand the practical problem

A cloud team may receive reports such as API errors, database latency and authentication failures. If they are tracked in chat or spreadsheets, it is difficult to see ownership and priorities. OpsDesk centralizes these reports using title, affected service, severity, status, owner and description. An incident transitions from Open to Investigating to Resolved (the form allows choosing any valid status).

Severity describes impact; status describes progress. A critical incident can be resolved, so “critical active” counts critical incidents that are not resolved.

## 2. Prerequisites on Windows

- Node.js 22 LTS or above with npm; verify `node -v` and `npm -v`.
- VS Code and Git; verify `git --version`.
- MongoDB Community Server (a local server must be running), or MongoDB Atlas with a dedicated database user and your IP authorized.
- Install Code0 from the supplied marketplace link and complete its onboarding.

MongoDB Compass is an optional graphical client: installing Compass alone does not necessarily install or start the actual MongoDB server.

Extract the project and use VS Code File > Open Folder to open the extracted opsdesk directory. Open Terminal > New Terminal (PowerShell). Run:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

If you chose Atlas, edit MONGODB_URI in the local .env before starting. Check the API terminal for successful connection and open http://localhost:5173 in your browser. In a second terminal, run `npm run seed` if you want illustrative records, and click Refresh.

If Node or Git is unrecognized, install it and restart VS Code. If npm scripts are blocked by PowerShell policy, use Command Prompt as the terminal or run npm.cmd instead of npm; don't disable machine-wide security settings. If MongoDB fails to connect, make sure the server is actually running, check URI/credentials and, for Atlas, authorized network access. If 5000 is occupied, free it or change the port in .env and the Vite proxy consistently.

## 3. MERN from first principles

- **MongoDB**: document database. Records are BSON documents, similar to JSON objects. Each incident has a unique ObjectId and timestamps. The database stores the records persistently, even after a browser refresh or server restart.
- **Express**: web framework running on Node. It matches an incoming HTTP method and route, validates inputs and sends a response.
- **React**: UI library. Components render the dashboard, log table and dialogs. State changes trigger re-rendering.
- **Node**: JavaScript runtime that executes backend code outside the browser.
- **Mongoose**: Object Document Mapper. The schema defines fields, enums and lengths; the model lets us query documents.

In this app, React uses fetch to call Express. React must not connect directly to MongoDB because that would expose sensitive database access and bypass server validation.

## 4. Trace one real workflow: create an incident

1. In App.jsx, clicking Report incident opens IncidentDialog.jsx.
2. The dialog uses useState to keep the form object. Each change updates one property immutably.
3. On submit, HTML required/minLength/maxLength checks help catch basic input. submit calls the onSave callback.
4. App.jsx save calls api.create(data). api.js sends POST /api/incidents with the JSON request body and content type.
5. Vite proxies the request during development. In production the same Express server hosts the API and React assets.
6. app.js parses JSON and mounts the incidents router; the route validates the data with validateIncident.
7. The repository calls Incident.create(data). Mongoose schema validation enforces database rules and MongoDB creates _id and timestamps.
8. Express returns 201 Created with the saved incident.
9. React appends the returned record to state. useMemo recalculates counts/filters when dependencies change, and React updates the dashboard and closes the modal.
10. If the server rejects the request, api.js throws an error with optional field errors. The dialog displays the failure without discarding the form.

Try this now. Create an incident, open browser Developer Tools > Network, select the POST request, and compare Payload, Status Code and Response. Then open MongoDB Compass if installed and find the saved document. Refresh the browser and demonstrate persistence.

## 5. Read each file in this order

| File | What to understand |
|---|---|
| client/src/main.jsx | Mounts React into the HTML root and imports styles. |
| client/src/App.jsx | Dashboard state, data loading, summary, filters, list and CRUD callbacks. |
| client/src/IncidentDialog.jsx | Controlled form, error display, async save, delete confirmation. |
| client/src/incident-utils.js | Pure functions for counts and filters; easy to test. |
| client/src/api.js | Reusable fetch wrapper, JSON handling and errors. |
| client/vite.config.js | Vite development server and proxy to Express. |
| server/src/index.js | Connects to MongoDB before listening, checks readiness, graceful shutdown. |
| server/src/app.js | Middleware, health route, incident routes, static frontend and global error handling. |
| server/src/incident.routes.js | RESTful HTTP endpoints; delegates database calls. |
| server/src/validation.js | Validates untrusted request body, trims text, ignores unexpected fields, checks IDs. |
| server/src/incident.model.js | Mongoose schema, enums, timestamps and createdAt index. |
| server/src/incident.repository.js | CRUD queries using Mongoose. |
| server/test/api.test.js | Real HTTP requests against an Express server with a test double. |
| server/test/mongo.test.js | Schema validation plus an optional integration test against a real database. |
| client/test/dashboard.test.jsx | Simulated DOM tests for React workflows with a mocked API. |

## 6. Important concepts with concrete examples

### CRUD and HTTP

Create = POST, Read = GET, Update = PUT, Delete = DELETE. A successful create should return 201 rather than 200; delete returns 204 without a body. PUT accepts the complete editable incident shape. A GET request does not change data. For a missing document the route returns 404.

### React state and props

State is data controlled by a component (e.g. incidents or query). Props pass values/functions from parent to child (e.g. onSave). useEffect loads incidents when the App mounts. useMemo derives counts and filtered records from existing data rather than maintaining duplicate, potentially inconsistent state. Controlled inputs derive the displayed value from React state.

### Asynchronous JavaScript

An API or database operation does not finish immediately. An async function returns a Promise; await waits for that result inside the function. try/catch handles rejection. A loading or busy flag prevents repeated actions while waiting. Express 5 automatically forwards errors from rejected async handlers to the global error handler.

### Validation and error handling

Frontend validation is convenient but cannot be trusted: someone can call an API without the UI. Backend validation checks data at the trust boundary; schema validation protects stored data. Field validation returns HTTP 400 with errors by field. Unexpected server errors return a generic message rather than leaking internals.

### Data integrity

Mongoose enum constraints prevent arbitrary severity/status values. The createdAt index assists ordering. Rather than merging arbitrary request JSON into the database, validation builds a whitelist of allowed editable fields.

### Security scope

.env is ignored in Git; do not expose MongoDB credentials in frontend code, screenshots or commits. This assessment demo has no authentication, so do not deploy the backend publicly as-is. Any user able to access its API can modify incidents.

## 7. Make your own improvement

Complete the Code0 worksheet. For a focused independent change, pick a feature you can test and describe: e.g. filter incident log by owner, add a test for whitespace-only owner or add an accessible status badge explanation. Read Code0's suggestions critically. Make the change, run tests, demonstrate it and record your actual validation. Don't add a major feature you cannot explain.

## 8. Interview practice — first answer aloud without reading

1. Why MERN? All layers use JavaScript; React manages the UI, Express/Node serve APIs and MongoDB stores flexible documents.
2. Why separate routes and repository? HTTP handling is independent of database implementation; easier to maintain and test.
3. Where is data stored? In MongoDB; React state is just the current view of it.
4. How do you prevent invalid input? Native form constraints, server request checks and Mongoose schema constraints.
5. What if an incident does not exist? Valid-length but missing ID returns 404; malformed ID returns 400.
6. Why does the API return 204 for delete? The deletion succeeded and no body is needed.
7. How do search and filters work? They filter the loaded array in memory combining a case-insensitive substring, status and severity checks.
8. What does useMemo do? It caches a derived computation until dependencies change; it does not persist data.
9. How did you test database operations? Explain the test double honestly, then describe the real integration/manual checks you personally executed.
10. What improvements for production? Authentication/authorization, paginated queries, server-side indexes/search, audit trails, concurrency protection, rate limiting and monitoring.
11. What did Code0 help you do? Describe only your actual 3–5 activities, what you verified and why you accepted/rejected suggestions.

## 9. GitHub workflow

After testing and completing genuine Code0 activities, update README's AI development experience section, screenshots and any limitations. Open a new public repository named opsdesk (or another name of your choice) under your GitHub account; do not initialize it with a README if uploading this existing folder.

Open the project terminal and run:

```sh
git init
git add .
git status
git diff --cached --stat
git commit -m "Build MERN incident management application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/opsdesk.git
git push -u origin main
```

Replace YOUR_USERNAME with your real GitHub handle. Authenticate using your usual GitHub sign-in method. Before you commit, verify that .env, node_modules and client/dist are not staged. Verify your public repository opens while signed out. A public repository is required, but a live unsecured backend is not.

If you already have a Git repository, check git status and git remote -v first instead of initializing or adding a duplicate remote.

## 10. Final submission

Deadline stated in the email: 20 December 2026, 12:05 PM IST. Submit via the actual employer-supplied channel; the pasted email did not include a usable submission link. If needed, reply to the sender at career@frigga.cloud with your public GitHub repository link and any demonstration link. A suggested draft, only after completing the requirements:

Dear Arushi,

Thank you for the opportunity to complete the technical assessment. Please find my MERN application submission below.

GitHub repository: [actual public repository link]
Demonstration: [actual link, if available]

The README includes the setup instructions, project architecture, features, test information and my verified Code0 development activities.

Regards,
Billa Venkata Sai Nikhil Varma

Don't send until the repository is public, the app works and the README is complete.
