# Code0 AI-Assisted Development Activity Record

Project: OpsDesk – MERN Incident Management Application

## Activity 1 – Architecture exploration

Used the Code0 VS Code extension to analyse the existing project architecture and understand how the frontend, API routes, backend repository, and data model work together.

Purpose: Understand the existing implementation before making changes.

## Activity 2 – Testing and debugging review

Used Code0 to review the existing testing and debugging approach.

The review identified areas for improvement, including API failure handling, validation coverage, and security considerations such as authentication and rate limiting.

## Activity 3 – Backend API test improvements

Used Code0 to develop additional backend API tests covering:
- Deleting an incident with a valid but non-existent ID returns 404.
- Updating an incident with a valid but non-existent ID returns 404.
- Creating an incident with an empty request body returns 400 with validation errors.

Verification:
- Backend tests: 14 passed, 0 failed, 1 skipped.
- The skipped test requires a configured MongoDB test connection.

## Activity 4 – Frontend severity sorting

Used Code0 to implement severity-based incident sorting in the dashboard.

Implemented:
- Sorting by severity: Critical, High, Medium, Low.
- Newest-first sorting remains available.
- Equal-severity incidents are ordered by creation date, newest first.
- Existing search and filtering functionality is preserved.

Verification:
- Frontend tests: 7 passed, 0 failed.
- Full test suite: 21 passed, 0 failed, 1 skipped.

## Final verification

The final test command was `npm test`.

Results:
- Backend: 14 passed, 0 failed, 1 skipped.
- Frontend: 7 passed, 0 failed.
- Total: 21 passed, 0 failed, 1 skipped.

Note: This record summarises the activities performed. It is not a substitute for original Code0 interaction screenshots or logs if separately requested by the assessment.
