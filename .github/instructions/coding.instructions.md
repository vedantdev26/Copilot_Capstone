---
applyTo: "**/src/**,**/app/**,**/lib/**,**/tests/**,**/test/**,**/public/**"
---
# Coding rules

- Technology-neutral: use the stack approved in `docs/architecture.md`; match existing repo conventions and formatting.
- Inspect a file before editing it. Keep changes scoped to the current task.
- Small, cohesive functions; no duplicated logic; meaningful names.
- Validate input at the boundary, handle errors explicitly, never swallow exceptions, and never leak internals in error responses.
- Write tests alongside code covering normal paths, error paths and edge cases. Add a regression test for every fixed defect.
- Do not add dependencies that are not in the approved architecture; ask first.
- Comment only code that needs clarification.
- Remove temporary files and debug output before finishing.
