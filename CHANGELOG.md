# Changelog

## [Unreleased]

### Added
- Agentic SDLC framework: an Orchestrator agent plus 8 specialist agents, instructions, prompts, skills and git-safety hooks under `.github/`, with stage artifacts in `docs/` and persistent state in `workflow/workflow-state.json`.
- To-Do Management Application (`todo-app/`, Jira CC-1): a dependency-free Node app with a REST API (create, list, get, update, delete and complete/reopen tasks), JSON-file persistence, and a browser UI.
- 47 automated tests (`npm test`).

### Security
- Server binds to 127.0.0.1 by default, enforces a 10 KB body limit and JSON content type, sends CSP and `nosniff` headers, and sets no CORS headers.
- Malformed request URLs return 400 instead of crashing the server.
