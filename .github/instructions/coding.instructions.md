---
applyTo: "src/**,app/**,lib/**,tests/**,test/**"
---
# Coding rules

- Technology-neutral: use the stack approved in `docs/architecture.md`; match existing repo conventions and formatting.
- Inspect a file before editing it. Keep changes scoped to the current task.
- Small, cohesive functions; no duplicated logic; meaningful names.
- Validate input, handle errors explicitly and avoid swallowing exceptions.
- Write tests alongside code, covering normal paths and edge cases.
- Do not add dependencies that are not in the approved architecture without asking.
