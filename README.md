# OpsDesk — Cloud Incident Tracker

OpsDesk is a MERN-based incident management application designed to help teams record, track and manage operational incidents affecting cloud services. It provides a centralised dashboard for monitoring incident severity, status, ownership and service impact.

## Features

- Create, view, edit and delete incidents.
- Record incident title, affected service, severity, status, owner and description.
- Dashboard metrics for total, active, critical-active and resolved incidents.
- Search incidents and combine status and severity filters.
- Sort incidents by severity: Critical, High, Medium and Low.
- Display loading, empty, success and error states.
- Confirm destructive actions before deleting incidents.
- Persist incident records and timestamps in MongoDB.
- Validate input at the React form, Express request and Mongoose schema layers.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS, Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 8 |
| Frontend Testing | Vitest, React Testing Library, JSDOM |
| Backend Testing | Node.js test runner, native HTTP fetch |

## Application Architecture

```text
Browser / React
       |
       | JSON over HTTP (fetch)
       v
Express Application
       |
       v
Incident Routes and Request Validation
       |
       v
Incident Repository
       |
       v
Mongoose Model
       |
       v
MongoDB
```

React manages the user interface, form state and incident list. Express handles API requests and validation. The incident repository separates persistence logic from the API routes, while Mongoose manages database models and schema constraints.

The repository interface also allows backend HTTP tests to use an in-memory test double without requiring a real database connection for those tests.

## Project Structure

```text
opsdesk/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── test/
│   │   └── dashboard.test.jsx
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

## Installation and Setup

### Prerequisites

- Node.js 22 LTS or a newer supported LTS version
- npm
- Git
- MongoDB Community Server or a MongoDB Atlas database
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/NikhilVarmaBilla7/OpsDesk.git
cd OpsDesk
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a local `.env` file from the provided example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Set `MONGODB_URI` in `.env`.

For a local MongoDB installation, the default connection string is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/opsdesk
```

For MongoDB Atlas, use your own database connection string and credentials.

Do not commit or share credential-containing environment files.

### 4. Start the application

```bash
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

The Vite development server forwards API requests to the Express backend at port `5000`.

### 5. Optional: Add sample incidents

```bash
npm run seed
```

The seed command inserts six fictional example incidents into an empty database. It skips seeding if the database already contains incident records.

### Production Build (Local)

To build the frontend and run the application through Express:

```bash
npm run build
npm start
```

Open:

```text
http://localhost:5000
```

The Express server serves the compiled React application and API from the same origin.

## REST API

All incident-management endpoints use the `/api/incidents` prefix.

| Method | Endpoint | Success | Description |
|---|---|---|---|
| GET | `/api/health` | 200 | Database connection readiness |
| GET | `/api/incidents` | 200 | Retrieve incidents |
| GET | `/api/incidents/:id` | 200 | Retrieve a specific incident |
| POST | `/api/incidents` | 201 | Create an incident |
| PUT | `/api/incidents/:id` | 200 | Update an incident |
| DELETE | `/api/incidents/:id` | 204 | Delete an incident |

### Example Request Body

The following JSON can be used when creating or updating an incident:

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

### Validation Rules

- **Severity:** Critical, High, Medium or Low.
- **Status:** Open, Investigating or Resolved.
- **Title:** Required, 4–100 characters.
- **Service:** Required, 2–60 characters.
- **Owner:** Optional.
- **Description:** Optional.

MongoDB manages the document identifier (`_id`) and timestamps (`createdAt` and `updatedAt`).

### Error Handling

API error responses use a structured JSON format:

```json
{
  "message": "Error description"
}
```

Field validation responses can also include an `errors` object.

The API handles invalid input, malformed IDs, missing records, unknown routes, oversized request bodies, unavailable database connections and unexpected server errors.

Internal exceptions are logged server-side rather than exposed to the browser.

## Testing

Run the test suites:

```bash
npm test
```

Build the application:

```bash
npm run build
```

### Latest Test Results

| Test Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Backend | 14 | 0 | 1 |
| Frontend | 7 | 0 | 0 |
| **Total** | **21** | **0** | **1** |

The skipped backend test is the MongoDB integration test. It requires the `MONGO_TEST_URI` environment variable and a running MongoDB test instance.

### Test Coverage

Backend tests cover incident API behaviour, CRUD operations, HTTP response codes, input validation, malformed JSON, error handling, database availability and Mongoose schema constraints.

Frontend tests use Vitest, React Testing Library and JSDOM to verify dashboard rendering, incident creation and editing, deletion, filtering, sorting and error feedback against a mocked API.

The frontend tests are component-level tests, not full browser end-to-end tests.

### Running the MongoDB Integration Test

With a dedicated local test MongoDB instance, configure the test connection in PowerShell:

```powershell
$env:MONGO_TEST_URI="mongodb://127.0.0.1:27017"
npm test
Remove-Item Env:MONGO_TEST_URI
```

The integration test uses a uniquely named test database. Use a dedicated test instance rather than your normal application database.

See [TESTING.md](docs/TESTING.md) for additional testing details and manual verification guidance.

## Screenshots and Demonstration

The repository includes screenshots of the OpsDesk interface, including the incident dashboard and incident reporting form.

The existing demonstration screenshots were captured using an in-memory test double with six fictional incidents. They demonstrate the user interface and its interactions, but do not establish MongoDB persistence.

![OpsDesk Incident Dashboard](docs/screenshots/dashboard.png)

![Incident Reporting Form](docs/screenshots/report-incident.png)

![Mobile Layout](docs/screenshots/mobile.png)

## AI-Assisted Development — Code0

Code0 for Visual Studio Code was used during development and review activities for OpsDesk.

The following four development activities were documented:

1. **Architecture Exploration:** Reviewed the application's structure and the responsibilities of its frontend and backend components.
2. **Testing and Debugging Review:** Examined existing test coverage and investigated issues identified during testing.
3. **Backend API Testing:** Added and reviewed backend API tests covering incident-management behaviour and error handling.
4. **Frontend Severity Sorting:** Implemented severity-based incident sorting and added frontend tests to verify the behaviour.

The implementation and test results were reviewed after these activities.

See [CODE0-ACTIVITIES.md](docs/CODE0-ACTIVITIES.md) for the documented activity summary.

The activity summary describes the work performed and is not a substitute for original Code0 session logs or screenshots.

## Known Limitations

- No authentication, roles, tenancy or authorisation. The application is intended for trusted local or demonstration environments.
- Incidents are entered manually; there are no live cloud-provider monitoring or alert integrations.
- Incident listing, filtering and dashboard summaries are handled on the client side. Pagination and server-side searching would be necessary for larger datasets.
- Updates use complete PUT requests. Concurrent edits can overwrite one another.
- No audit history or automatic incident remediation.
- A database connection is required for normal application use; offline storage is not implemented.
- No publicly hosted deployment or production infrastructure is included.

## Learning and Further Documentation

For additional explanations of the project, its implementation and interview preparation, see:

- [Learning Guide](docs/LEARNING-GUIDE.md)
- [Testing Documentation](docs/TESTING.md)
- [Code0 Development Activities](docs/CODE0-ACTIVITIES.md)

## Repository

**GitHub:** [NikhilVarmaBilla7/OpsDesk](https://github.com/NikhilVarmaBilla7/OpsDesk)