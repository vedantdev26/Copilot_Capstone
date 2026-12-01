---
name: requirements-analysis
description: Procedure for turning user stories and documents into a structured requirements.md with functional, non-functional, constraints and assumptions.
---
# Requirements analysis

1. Collect sources: Jira issue (via Atlassian MCP), documents, repo files, the Orchestrator's task.
2. Extract business goal and users/roles.
3. Write functional requirements as `FR-01...`, each testable, one behaviour per item.
4. Write non-functional requirements as `NFR-01...` (performance, security, usability, reliability, maintainability, compatibility) with measurable targets where possible.
5. List constraints, assumptions, out-of-scope items, risks.
6. List open questions for the user; never answer them yourself.
7. Fill `docs/requirements.md`, keeping its sections.

Quality check: every requirement is unambiguous, testable and traceable to a source.
