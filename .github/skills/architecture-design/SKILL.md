---
name: architecture-design
description: Procedure for choosing a technology stack and designing components, data model, API contracts and diagrams from approved requirements.
---
# Architecture design

1. Read `docs/requirements.md` and inspect existing repo conventions.
2. Propose a stack with rationale, trade-offs and one alternative; mark it as awaiting user approval.
3. Define components/modules, responsibilities and interactions (Mermaid diagram).
4. Define the data model / storage design (entities, relationships, constraints).
5. Define API contracts (endpoints or interfaces, request/response, errors, auth).
6. Cover cross-cutting concerns: security, error handling, logging, configuration, testing strategy, deployment.
7. Add a requirement-to-component traceability table.
8. Fill `docs/architecture.md`, keeping its sections.
