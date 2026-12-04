---
name: implementation-planning
description: Procedure for splitting approved architecture into dependency-ordered tasks with acceptance criteria.
---
# Implementation planning

1. Read the approved requirements, architecture and design review.
2. Break work into small tasks `T-01...`: one purpose, completable and verifiable independently.
3. For each task record: title, description, requirement IDs, dependencies, priority, files or areas touched, acceptance criteria, blocked flag, status `pending`.
4. Order tasks so dependencies come first; check there are no cycles; flag blocked tasks and why.
5. Include tasks for tests, documentation and configuration. Flag any task that needs a new dependency or a user decision.
6. Identify the critical path.
7. Fill `docs/impl-plan.md`, including a flat task list (id, title, dependsOn, status) the Orchestrator can copy into `implementationTasks`.
