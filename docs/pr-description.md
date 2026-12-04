# feat: Agentic SDLC framework and To-Do app (CC-1)

## Summary
Adds a reusable, technology-independent Agentic SDLC framework for GitHub Copilot (Orchestrator plus 8 specialist agents following PLAN → ASK → IMPLEMENT with approval gates). It also adds the To-Do Management Application (Jira CC-1), built by running the framework end to end.

## Changes Made
- `.github/`: agents, instructions, prompts, skills and git-guard hooks (commit, push and PR creation are blocked until authorized; merge is always blocked).
- `AGENTS.md`, `README.md`, `CHANGELOG.md`.
- `docs/`: requirements, architecture, design review, implementation plan, code review, verification report.
- `workflow/workflow-state.json`: persistent workflow state.
- `todo-app/`: Node app (built-in modules only) with REST API, JSON-file storage and a browser UI.
- Design-review and code-review findings (DR-01 to DR-09, CR-01 to CR-04) are resolved; DR-08 is kept as a documented limitation.

## Test Evidence
- `npm test` in `todo-app`: 47 tests, 47 passed, 0 failed.
- Live end-to-end run against the real server: 37 of 37 checks passed (all endpoints, validation and error codes, concurrency, restart persistence, corrupt data file, port conflict, malformed URL). See `docs/verification-report.md`.

## Known Limitations
- No authentication (DR-08); the server binds to localhost only by default.
- The UI was not exercised in a browser.
- The guard hook matches command text, so it is a safety net and not a full lock. Hook support varies by Copilot surface.
- The `agents:` frontmatter key and some tool names were not verified in the VS Code picker.
- The Stage 1 source docx describes a different use case and was used for methodology only.

## Reviewer Checklist
- [ ] Agent boundaries and approval gates are clear and consistent.
- [ ] Hooks block commit, push, PR and merge without authorization.
- [ ] API behavior matches `docs/requirements.md`.
- [ ] Error handling does not leak internals.
- [ ] Tests are meaningful and pass locally (`npm test`).
- [ ] No secrets are committed.
