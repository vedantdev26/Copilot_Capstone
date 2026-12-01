---
name: code-review
description: Procedure for reviewing code for correctness, security, error handling, quality, maintainability, DRY, dependency safety and test coverage.
---
# Code review

1. List changed files from the implementation report and impl-plan.
2. Check correctness against acceptance criteria and requirements.
3. Check security (see security instructions): input validation, secrets, injection, auth, dependencies.
4. Check error handling, edge cases, code quality, duplication and maintainability.
5. Check tests exist for the main paths and edge cases.
6. Record findings as `CR-01...` with severity, location, explanation and fix. Report only real issues.
7. Fill `docs/code-review.md`, ending with a verdict (Approve / Changes required) and which fixes need user approval.
