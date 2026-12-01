# Verification Report

> Status: Complete, awaiting approval. Owner: Verification Agent. Only executed checks are recorded.

## 1. Environment
Windows, Node v26.13.1, npm 12.2.3. No external dependencies. The server was run on a temporary `DATA_FILE` and port 3103.

## 2. Checks Executed
| Check | Command | Exit status | Result | Notes |
|---|---|---|---|---|
| Unit and handler tests | `npm test` (in `todo-app`) | 0 | Passed | 41 tests, 41 pass, 0 fail |
| Live end-to-end checks | Harness started the real `src/server.js` as a child process and called it over HTTP and raw TCP | 0 | Passed | 37 of 37 checks passed |
| Build | Not applicable | - | Not run | No build step; the app is plain Node |
| Browser UI check | - | - | Not run | The UI is not tested in a browser. The HTML, CSS and JS are only confirmed to be served with the correct headers. |

## 3. Edge Cases Verified (live)
- All endpoints: GET list, GET by id, POST, PUT, PATCH status, DELETE.
- Validation: empty or whitespace title, missing title, 201-char title, 1001-char description, invalid status.
- Errors: 404 for an unknown id or route, 405 with an `Allow` header, 415 for non-JSON bodies, 400 for malformed JSON, 413 for a 20 KB body.
- PUT ignores `status` and keeps `id` and `createdAt`.
- A malformed request line (`GET //[`) returns 400 and the server stays up (CR-01).
- Encoded path traversal does not leak files; there are no CORS headers; CSP and nosniff are set.
- HTML in titles is stored verbatim as data.
- 20 concurrent creates lost no updates; the list is oldest first; the data file matches the API state.
- Tasks survive a server restart.
- A corrupt data file makes the server exit 1 with a clear message, and the file is not modified.
- A port conflict prints `Failed to start: ...` and exits 1 (CR-03).

## 4. Documentation Check
`todo-app/README.md` commands (`npm start`, `npm test`, `PORT`, `HOST` and `DATA_FILE`) match the behavior observed above. All stage documents are consistent with the implementation.

## 5. Failures and Reproduction Steps
None. One test-code issue (a JSON parse of an HTML response in `app.test.js`) was found and fixed during Stage 6 re-testing.

## 6. Overall Status
**Passed**, with one gap: the UI was not exercised in a browser. Known limitation DR-08 (no authentication) is unchanged.
