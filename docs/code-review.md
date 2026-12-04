# Code Review

> Status: Approved (2026-12-01); all findings resolved. Owner: Code Review Agent. Reviewed: all files in `todo-app/` against approved requirements, architecture, design review and impl-plan.

## 1. Scope
`src/` (errors, validation, taskStore, taskService, app, server), `public/` (index.html, styles.css, app.js), `tests/` and `package.json`. Evidence: 30 unit tests pass; the crash in CR-01 was reproduced against a running server.

## 2. Findings
| ID | Severity | Location | Issue | Recommended fix | Needs user approval |
|---|---|---|---|---|---|
| CR-01 | High | `src/app.js` `createApp` handler | `new URL(req.url, ...)` runs outside the `try`. A request line such as `GET //[ HTTP/1.1` throws `ERR_INVALID_URL`, which is an unhandled rejection and **crashes the whole server** (reproduced: process exited, client got ECONNRESET). Any local client can take the app down. | Parse the URL inside the `try` and map a failure to 400 `BAD_REQUEST`. | Yes (changes behaviour) |
| CR-02 | Medium | `tests/` | The HTTP layer (`src/app.js`: routing, status codes, 413/415/405, malformed JSON, static path-traversal guard) has no automated tests, which is why CR-01 went unnoticed. FR-09 and the traversal guard are only checked manually. | Add `tests/app.test.js` that calls the handler with in-memory fake request/response objects and a fake service (still unit-level, no network), including a regression test for CR-01. | Yes (new test file) |
| CR-03 | Low | `src/server.js` | A listen failure (for example port already in use) emits an unhandled `error` event and prints a raw stack trace. | Add `server.on('error', ...)` that prints `Failed to start: <message>` and exits 1, consistent with the other startup failures. | Yes (small behaviour change) |
| CR-04 | Low | `src/app.js` `sendJson` and `sendError` | Both build JSON responses separately (header and `writeHead` duplication). | Optional: have `sendError` call `sendJson` and pass extra headers. Not blocking. | No |

## 3. Coverage Summary
| Area | Result |
|---|---|
| Correctness | Matches FR-01 to FR-10; PUT ignores `status`; list is oldest first; one blocking bug (CR-01) |
| Security | No secrets; input validated server-side; UI uses `textContent`; CSP and nosniff set; body limit; path traversal guarded (untested, CR-02); loopback bind by default; crash vector in CR-01 |
| Error handling | Typed errors mapped in one place; corrupt data file fails fast without modification; gaps CR-01 and CR-03 |
| Code quality and maintainability | Small cohesive modules, injected dependencies, clear names; minor duplication CR-04 |
| DRY | Good overall (shared `updateTask`, shared `run`/`api` in the UI); CR-04 only |
| Dependency safety | No dependencies, nothing to flag |
| Test coverage | Validation, store and service well covered (30 tests); HTTP layer uncovered (CR-02) |

## 4. Verdict
Initial verdict: **Changes required**. All four findings were approved for fixing and have been applied (see section 5).

## 5. Resolution (re-checked after fixes)
| ID | Status | Evidence |
|---|---|---|
| CR-01 | Fixed | URL is parsed inside the `try`; the same malformed request now gets `400 Bad Request` and the server stays up (live re-check). Regression test added. |
| CR-02 | Fixed | New `tests/app.test.js` with 11 handler tests (routing, status codes, 400/404/405/413/415/500, security headers, static serving, path traversal, no CORS). |
| CR-03 | Fixed | Port-in-use now prints `Failed to start: listen EADDRINUSE ...` and exits 1 (live re-check). |
| CR-04 | Fixed | `sendError` now reuses `sendJson` with extra headers. |
`npm test`: 41 tests, 41 pass, 0 fail.

## 6. Approval
Approved by the user on 2026-12-01 (fixes CR-01 to CR-04 and Stage 6).
