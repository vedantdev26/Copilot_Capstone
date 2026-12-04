# Architecture

> Status: Approved (2026-12-01), updated for DR-01 to DR-07 and DR-09. Owner: Architecture Agent. Inputs: approved docs/requirements.md, decisions D-01 to D-06.

## 1. Summary
A dependency-free Node.js application: a small HTTP server exposes a JSON REST API under `/api/tasks` and serves a static HTML/CSS/JS single-page UI. Task logic and validation are isolated in a service layer; a store module persists tasks to a JSON file. The layering keeps the logic unit-testable without HTTP or disk.

## 2. Technology Stack
| Concern | Choice | Rationale | Alternative |
|---|---|---|---|
| Runtime | Node.js 18+ | Required by CC-1; `node:test` and `crypto.randomUUID` built in | none |
| HTTP | built-in `node:http` | D-02, zero dependencies (NFR-01) | Express (needs approval) |
| Storage | JSON file via `node:fs/promises` | D-01, NFR-02 | in-memory |
| Frontend | HTML, CSS, vanilla JS | CC-1 | none |
| Tests | `node:test` + `node:assert` | NFR-06, no dependencies | Jest (external) |
Approval status: stack fixed by CC-1 and D-01/D-02; no new decisions needed.

## 3. Components and Interactions
```mermaid
flowchart LR
  Browser[public/ UI] -->|fetch JSON| Router[src/app.js router]
  Router --> Service[src/taskService.js]
  Service --> Validation[src/validation.js]
  Service --> Store[src/taskStore.js]
  Store --> File[(data/tasks.json)]
  Router -->|static files| Public[public/]
  Server[src/server.js] --> Router
```
| ID | Component | Responsibility |
|---|---|---|
| C-01 | `src/server.js` | Reads `PORT` (default 3000) and `HOST` (default `127.0.0.1`, DR-02), creates the HTTP server, wires dependencies. |
| C-02 | `src/app.js` | Request handler: routing, JSON parsing with a body-size limit, status-code mapping, static file serving with path-traversal protection, security headers. Sends no CORS headers; mutating routes require `application/json` (DR-03). |
| C-03 | `src/taskService.js` | Task use cases (create, list, get, update, set status, delete); generates ID and timestamp; throws typed errors. |
| C-04 | `src/validation.js` | Trims and validates title/description/status per FR-08 and limits in D-06. |
| C-05 | `src/taskStore.js` | Loads all tasks into memory at startup; every mutation (read-modify-write plus save) runs through one serialized queue so no update is lost (DR-01); atomic writes (temp file then rename). A missing or empty file starts an empty list; a corrupt file makes startup fail with a clear message naming the file and the file is never overwritten (DR-04). |
| C-06 | `public/index.html`, `styles.css`, `app.js` | UI for all operations; renders text with `textContent` (no `innerHTML`). |
| C-07 | `tests/*.test.js` | Unit tests for validation, service (with an in-memory fake store) and store (temp file). |

## 4. Data Design
Task: `{ id: string(UUID), title: string(1..200), description: string(0..1000), status: "pending"|"completed", createdAt: string(ISO 8601 UTC) }`.
File `data/tasks.json` holds a JSON array in creation order (oldest first). Path overridable with `DATA_FILE` (used by tests). `data/` is git-ignored and created on first write.

## 5. API Contracts
Base path `/api/tasks`; all bodies are `application/json`.
| Method and path | Request | Success | Errors |
|---|---|---|---|
| POST `/api/tasks` | `{title, description?}` | 201 + task | 400 validation or malformed JSON, 415 not JSON, 413 body too large |
| GET `/api/tasks` | none | 200 + array | none |
| GET `/api/tasks/:id` | none | 200 + task | 404 |
| PUT `/api/tasks/:id` | `{title, description?}` (a `status` field is ignored, DR-07) | 200 + task | 400, 404, 415, 413 |
| PATCH `/api/tasks/:id/status` | `{status}` | 200 + task | 400 invalid status or malformed JSON, 404, 415 |
| DELETE `/api/tasks/:id` | none | 204 | 404 |
Error body: `{ "error": { "code": "VALIDATION_ERROR" | "NOT_FOUND" | "BAD_REQUEST" | "PAYLOAD_TOO_LARGE" | "UNSUPPORTED_MEDIA_TYPE" | "INTERNAL_ERROR", "message": string } }`. Malformed JSON returns 400 `BAD_REQUEST` (DR-05). Any unknown or malformed `:id` returns 404 `NOT_FOUND` (DR-06). Unknown routes return 404, wrong methods 405, unexpected failures 500 with a generic message (no stack trace).
Static: `GET /` serves `public/index.html`; other files only from `public/`.

## 6. Cross-Cutting Concerns
- **Security:** no auth (NFR-04); input validated server-side; UI uses `textContent`; static path resolved and checked to stay inside `public/`; body limit 10 KB; headers `Content-Security-Policy: default-src 'self'` and `X-Content-Type-Options: nosniff`.
- **Errors:** typed errors (`ValidationError`, `NotFoundError`) mapped to HTTP codes in one place; a corrupt data file stops startup without touching the file (DR-04).
- **Logging:** minimal one-line request log to stdout; no task content logged.
- **Config:** `PORT`, `HOST`, `DATA_FILE`.
- **Testing:** `node --test`; no server or network needed for service/validation tests.
- **Deployment:** local `node src/server.js`; `package.json` has `engines.node >= 18`, `"start": "node src/server.js"` and `"test": "node --test"` (auto-discovers `tests/*.test.js`; directory arguments are unreliable across Node versions), with no dependencies (DR-09).
- **Known limitation (DR-08):** the whole file is rewritten on every change (O(n)); fine for this scope, a database is the upgrade path.
- **Layout:** `todo-app/{package.json,README.md,.gitignore,src/,public/,tests/,data/}`.

## 7. Requirement Traceability
| Requirement | Component |
|---|---|
| FR-01 to FR-07 | C-02, C-03, C-05, C-06 |
| FR-08 | C-04 |
| FR-09 | C-02 |
| FR-10 | C-06 |
| FR-11, NFR-06 | C-07 |
| NFR-01, NFR-04 | whole stack (no dependencies, no auth) |
| NFR-02, NFR-03 | C-05 |
| NFR-05 | C-02, C-06 |
| NFR-07, NFR-08, NFR-09 | all, README, C-06 |

## 8. Approval
Approved by the user on 2026-12-01; updated after design review (DR-01 to DR-07 and DR-09 applied, DR-08 accepted as a limitation).
