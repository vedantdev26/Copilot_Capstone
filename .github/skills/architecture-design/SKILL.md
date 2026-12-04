---
name: architecture-design
description: Procedure for choosing a technology stack and designing components, data model, API contracts and diagrams from approved requirements.
---
# Architecture design

1. Read `docs/requirements.md` and the approved decisions. Inspect existing repo conventions and reuse them.
2. Propose a stack with rationale, trade-offs and at least one alternative; mark it awaiting user approval unless a decision fixes it.
3. Define components, responsibilities and interactions (Mermaid diagram).
4. Define the data model and storage (entities, relationships, constraints, concurrency and persistence behaviour).
5. Define API contracts: endpoints or interfaces, request and response shapes, status and error codes, validation limits.
6. Cover cross-cutting concerns: security, error handling, logging, configuration, testing strategy, deployment.
7. Add a requirement-to-component traceability table (`FR-nn` / `NFR-nn` to component).
8. Fill `docs/architecture.md`, keeping its sections.
9. On a design-review update, apply only the accepted `DR-nn` findings and add a change log of what changed.
