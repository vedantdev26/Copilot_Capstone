---
name: verification
description: Procedure for building, testing and validating a deliverable and recording honest evidence.
---
# Verification

1. Determine build and test commands from the repo, README or architecture; do not guess silently.
2. Record the environment: OS and tool versions.
3. Run build, unit tests and integration tests. Validate behaviour and edge cases against `docs/impl-plan.md` acceptance criteria, mapping each `FR-nn` to evidence.
4. For servers or services, use a temporary port and data location; stop them and delete temp files afterwards.
5. For each check record: command, exit status, brief output excerpt, result.
6. Verify README and docs commands work as written.
7. If something cannot be run, record it as `Not run` with the reason. Never mark it passed. State coverage gaps explicitly.
8. Fill `docs/verification-report.md` with an overall status: Passed, Failed or Partial, and reproduction steps for any failure.
