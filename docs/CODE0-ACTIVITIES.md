# Required Code0 activities — complete these personally

Frigga Cloud awards 15% for AI-tool usage and 5% for independent understanding. The following is a **worksheet, not proof of completed work**. Code0 was not used in generating the starter code. Do not invent interactions or copy hypothetical results into the README.

Install the extension from the exact marketplace link supplied by the company:
https://marketplace.visualstudio.com/items?itemName=frigga.code0

1. Extract the project, open the root folder in VS Code, and install Code0 from Extensions (publisher/item: frigga.code0). Follow the extension's actual onboarding instructions.
2. Open the relevant files and use the extension's available project exploration or assistance features. If it does not support a suggested action, choose another genuine activity.
3. Save your own screenshots or notes (redact passwords, tokens, account details).
4. Make any suggested code changes only after understanding them. Run tests and check the actual behavior.

## Suggested activities and prompts

### 1. Understand the architecture

Ask: “Trace a Create Incident request from IncidentDialog.jsx to App.jsx, api.js, the Express routes, repository, and Mongoose model. Explain where errors return to the UI.”

Verify: Open each referenced file, trace each call and create an incident. Explain every step yourself. Record any inaccurate or helpful information.

### 2. Review data validation

Ask: “Review server/src/validation.js and incident.model.js. Are there edge cases or inconsistent validations? Suggest a focused test or improvement.”

Verify: Use npm test and try invalid title/service inputs. If a suggested improvement is reasonable, implement it, rerun tests and review the diff. Document what happened.

### 3. Debug or improve API error feedback

Ask: “Review client/src/api.js and the error handlers in app.js. What happens when MongoDB is unavailable? Help identify a small improvement or test.”

Verify: In a safe local environment stop MongoDB (or temporarily use an incorrect local URI), observe the error, restore the configuration, restart and ensure incidents load again. Only record what you actually observe.

### 4. Test the application

Ask: “Suggest one additional meaningful test for the incident workflows, preferably an update, filtering or validation edge case.”

Verify: Write or edit the test, run npm test, compare expected and actual results. Document the added test and any fix.

### 5. Refactoring or documentation

Ask: “Review filterIncidents and summarize for maintainability. Explain how to improve readability without changing the behavior.”

Verify: Compare the proposed change with the existing implementation, run tests and try combined search + filters. It is acceptable to reject a suggestion with a reason.

## Fill in your real results

Copy completed rows (3–5) into the README. Add screenshots or commit links where useful.

| Activity/date | Code0 input or feature used | What Code0 actually returned/helped with | What I independently checked | Final outcome / evidence |
|---|---|---|---|---|
| 1. | | | | |
| 2. | | | | |
| 3. | | | | |
| 4. (optional) | | | | |
| 5. (optional) | | | | |

Avoid taking credit for work you did not do. It is fine to explain that ChatGPT helped assemble the starter project and that you used Code0 to understand, review, test, refine and validate it. Your actual development actions and understanding matter.
