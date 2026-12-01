---
name: verification
description: Procedure for building, testing and validating a deliverable and recording honest evidence.
---
# Verification

1. Determine build and test commands from the repo or architecture; do not guess silently.
2. Run build, unit tests, integration tests; validate API behaviour and key edge cases against acceptance criteria.
3. For each check record: command, exit status, brief output excerpt, result.
4. Verify README/docs match actual behaviour.
5. If something cannot be run, record it as `Not run` with the reason. Never mark it passed.
6. Fill `docs/verification-report.md` with an overall status: Passed, Failed or Partial.
