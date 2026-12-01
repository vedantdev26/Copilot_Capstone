---
name: implementation-planning
description: Procedure for splitting approved architecture into dependency-ordered tasks with acceptance criteria.
---
# Implementation planning

1. Read the approved requirements, architecture and design review.
2. Break work into small tasks `T-01...`: one purpose, completable and verifiable independently.
3. For each task record: title, description, requirement IDs, dependencies, priority, files/areas touched, acceptance criteria, status `pending`.
4. Order tasks so dependencies come first; flag blocked tasks and why.
5. Include tasks for tests, documentation and configuration.
6. Fill `docs/impl-plan.md`, including a flat task list the Orchestrator can copy into `implementationTasks`.
