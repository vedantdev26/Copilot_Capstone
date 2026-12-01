---
name: design-review
description: Procedure for reviewing an architecture for weaknesses, security risks, scalability issues and missing components.
---
# Design review

1. Check every requirement is covered by a component; list gaps.
2. Review security: authN/authZ, input handling, data protection, secrets, dependency risk.
3. Review scalability, performance, reliability and failure modes.
4. Review maintainability, testability and operational concerns.
5. Check the stack choice against the requirements and constraints.
6. Record findings as `DR-01...` with severity (High/Medium/Low), impact and a recommendation.
7. Fill `docs/design-review.md`. Mark which recommendations need an architecture change.
