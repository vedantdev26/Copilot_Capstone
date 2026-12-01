# To-Do App

A simple To-Do application: a Node.js REST API plus a plain HTML/CSS/JavaScript web UI. No external dependencies (Node.js 18+ required). Built from Jira story CC-1 via the Agentic SDLC framework in this repository.

## Run
```
cd todo-app
npm start
```
Open http://127.0.0.1:3000.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port to listen on |
| `HOST` | `127.0.0.1` | Interface to bind (no authentication, so keep it local) |
| `DATA_FILE` | `todo-app/data/tasks.json` | JSON file that stores tasks (created on first write) |

## Test
```
npm test
```
Unit tests use the built-in `node:test` runner.

## API
Base path `/api/tasks`. Request and response bodies are JSON; POST, PUT and PATCH require `Content-Type: application/json` (max body 10 KB).

| Method and path | Body | Success | Errors |
|---|---|---|---|
| `POST /api/tasks` | `{ "title", "description"? }` | 201 task | 400, 413, 415 |
| `GET /api/tasks` | none | 200 array, oldest first | none |
| `GET /api/tasks/:id` | none | 200 task | 404 |
| `PUT /api/tasks/:id` | `{ "title", "description"? }` (`status` ignored) | 200 task | 400, 404, 413, 415 |
| `PATCH /api/tasks/:id/status` | `{ "status": "pending" or "completed" }` | 200 task | 400, 404, 415 |
| `DELETE /api/tasks/:id` | none | 204 | 404 |

Task: `{ "id": UUID, "title": 1-200 chars, "description": up to 1000 chars, "status": "pending" or "completed", "createdAt": ISO 8601 UTC }`.
Errors: `{ "error": { "code", "message" } }`.

## Limitations
- No authentication or multi-user support.
- The whole data file is rewritten on every change; suitable for small lists only.
- If the data file is corrupt the server refuses to start and leaves the file untouched.
