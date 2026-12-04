# Implementation Plan

> Status: Approved (2026-12-01). Owner: Planning Agent. Based on approved requirements, architecture (with DR changes) and design review. All paths are under `todo-app/`.

## 1. Approach
Build bottom-up: foundations and pure logic first (validation, store, service), then the HTTP layer, server entry point and UI, with unit tests written alongside each module. Tests use `node:test` only; no dependencies.

## 2. Tasks
| ID | Title | Requirements | Depends on | Priority | Status | Acceptance criteria |
|---|---|---|---|---|---|---|
| T-01 | Scaffold project: `package.json` (engines >=18, start/test scripts, no deps), `.gitignore` (`data/`), folders | NFR-01, NFR-06 | none | P1 | done | `npm test` and `npm start` scripts exist; no dependencies listed |
| T-02 | `src/validation.js` and typed errors (`ValidationError`, `NotFoundError`) | FR-08 | T-01 | P1 | done | Trims input; rejects empty/whitespace title; enforces 200/1000 limits; accepts only `pending`/`completed` |
| T-03 | `src/taskStore.js`: in-memory load at startup, serialized mutations, atomic file write, corrupt-file fail-fast | NFR-02, NFR-03, DR-01, DR-04 | T-01 | P1 | done | Persists across restart; missing/empty file gives empty list; corrupt file raises a clear error and is not modified; concurrent mutations lose no update |
| T-04 | `src/taskService.js`: create, list (oldest first), get, update, set status, delete; UUID and ISO timestamp | FR-01 to FR-07, A-01 to A-03 | T-02, T-03 | P1 | done | Each use case returns spec'd data; unknown id throws `NotFoundError`; PUT ignores `status` |
| T-05 | `src/app.js`: router, JSON parsing and 10 KB limit, content-type check, error to status mapping, static serving with traversal guard, CSP and nosniff headers, no CORS | FR-09, NFR-04, NFR-05, DR-03, DR-05 to DR-07 | T-04 | P1 | done | Status codes match the API table; malformed JSON gives 400; unknown id gives 404; `../` paths are rejected |
| T-06 | `src/server.js`: `PORT` (3000), `HOST` (127.0.0.1), `DATA_FILE`, request log, startup failure message | DR-02, A-05 | T-05 | P1 | done | `npm start` serves on 127.0.0.1:3000; corrupt file stops startup with a clear message |
| T-07 | Frontend `public/index.html`, `styles.css`, `app.js`: list, add, edit, toggle status, delete; error display; `textContent` only | FR-10, NFR-05, NFR-09 | T-05 | P2 | done | All operations work against the API; task text cannot inject HTML; layout is responsive |
| T-08 | Unit tests: `tests/validation.test.js` | FR-11, FR-08 | T-02 | P1 | done | Covers empty/whitespace/too-long title, long description, invalid status, trimming |
| T-09 | Unit tests: `tests/taskStore.test.js` (temp file) | FR-11, NFR-03 | T-03 | P1 | done | Covers missing file, empty file, corrupt file, persistence, concurrent mutations |
| T-10 | Unit tests: `tests/taskService.test.js` (fake store) | FR-11, FR-01 to FR-07 | T-04 | P1 | done | Covers happy path and not-found for every use case; PUT ignoring status; ordering |
| T-11 | `todo-app/README.md`: setup, run, env vars, API reference, tests, limitations | NFR-08 | T-06, T-07 | P3 | done | Commands in the README run as written |

## 3. Blocked Tasks
None at start. Dependencies above gate execution (for example T-04 is blocked until T-02 and T-03 finish).

## 4. Execution Order
T-01, then T-02 and T-03 (parallel-safe), then T-08 and T-09, then T-04, then T-10 and T-05, then T-06 and T-07, then T-11.

## 5. Notes
- The API is exercised in Stage 7 by starting the server and calling it; automated tests stay unit-level per CC-1.
- Machine-readable task list is in `workflow/workflow-state.json` (`implementationTasks`).

## 6. Approval
Approved by the user on 2026-12-01. All tasks T-01 to T-11 are done (see `implementationTasks` in the state file).
