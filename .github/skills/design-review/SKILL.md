---
name: design-review
description: Procedure for reviewing an architecture for weaknesses, security risks, scalability issues and missing components.
---
# Design review

1. Check every `FR-nn` and `NFR-nn` is covered by a component; list gaps.
2. Review security: authentication and authorization, input handling, data protection, secrets, network exposure, dependency risk.
3. Review scalability, performance, reliability, concurrency and failure modes.
4. Review maintainability, testability and operational concerns.
5. Check the stack choice against requirements and constraints.
6. Record findings as `DR-01...` with severity (High/Medium/Low), affected section, impact and a recommendation. Keep them proportionate to the project's scale.
7. Classify each as must change, optional, or accept as limitation.
8. Fill `docs/design-review.md`. Mark which recommendations need an architecture change.
