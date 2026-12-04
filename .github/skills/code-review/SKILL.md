---
name: code-review
description: Procedure for reviewing code for correctness, security, error handling, quality, maintainability, DRY, dependency safety and test coverage.
---
# Code review

1. List changed files from the implementation report and impl-plan, and read all of them.
2. Check correctness against acceptance criteria, requirements and architecture.
3. Check security (see security instructions): input validation, secrets, injection, XSS, path traversal, authorization, dependencies, information leakage.
4. Check error handling, edge cases, code quality, duplication and maintainability.
5. Check tests cover the main paths, error paths and edge cases, and that they would fail if the code were wrong.
6. Reproduce suspected defects with a throwaway, non-destructive check where possible; record how.
7. Record findings as `CR-01...` with severity (Critical/High/Medium/Low), location, impact and fix. Report only real issues.
8. Fill `docs/code-review.md`, ending with a verdict (Approve / Changes required), the blocking findings, and which fixes need user approval.
9. On re-review, verify each fix against the code and update statuses.
