# Test plan

## Automated tests

Run npm test from the root folder. The API tests use a test double, and the optional integration test requires actual MongoDB. For integration, set MONGO_TEST_URI to a dedicated test server (see README).

## Starter verification results

- npm run build: success.
- npm run test:api: 11 tests passed, 1 skipped (the real MongoDB integration test).
- npm run test:ui: 4 tests passed in JSDOM with mocked API responses.
- Chromium browser smoke test with the built React application and actual Express API backed by a temporary in-memory repository: create, reload retention, edit, combined filters, cancel and confirm delete, mobile navigation and no uncaught page errors passed. Dashboard, form and mobile screenshots are included. This does not establish MongoDB persistence.
- A real MongoDB instance was attempted but could not start because of an OS permission restriction in the build environment. Run the integration test on your own machine.

## Manual browser test checklist (complete personally before submission)

| # | Action | Expected result | Your observed result |
|---|---|---|---|
| 1 | Start MongoDB and npm run dev; visit localhost:5173 | Incident list loads and API connected indicator appears | |
| 2 | Report incident; choose severity, service, title and status | Record appears, total and active counters increment | |
| 3 | Refresh browser or restart the app | Record remains (MongoDB persistence) | |
| 4 | Edit the incident and set status Resolved | Saved status shown; resolved count increases, active decreases | |
| 5 | Search by service and combine with severity filter | Only matching records appear | |
| 6 | Enter a blank or too-short title | Required prompt or validation error; no invalid record saved | |
| 7 | Search for nonexistent term | Empty search state and clear filters action appear | |
| 8 | Delete; first cancel, then confirm | Cancel retains record; confirmation removes it | |
| 9 | Stop the API after loading, then click Refresh | Clear connection error; restart and retry to recover | |
| 10 | Resize window to phone width | Navigation opens; filters remain usable; incident table scrolls horizontally | |
| 11 | Open report dialog and press Escape | Dialog closes without saving | |
| 12 | Run npm run build, then npm start | Production app serves successfully at localhost:5000 | |

## Validation coverage

- Required title/service, whitespace trim, enum membership, maximum lengths.
- Invalid identifier, missing record, unknown endpoint.
- Invalid JSON and excessive request size.
- Unexpected server errors without leaked internal error text.
- Database unavailable responses.
- Dashboard metrics and combined search/status/severity filtering.
- Optional integration checks actual MongoDB create/list/update/delete and invalid update.

Record real outcomes, changes and test results for the repository submission.
