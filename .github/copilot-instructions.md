# Agentic SDLC Framework: repository instructions

This repository is a reusable, technology-independent multi-agent SDLC framework. The **Orchestrator** agent (`.github/agents/orchestrator.agent.md`) is the only entry point. Start with `/start-sdlc` or select the Orchestrator agent.

## Non-negotiable rules
1. Follow **PLAN → ASK → IMPLEMENT**. Never implement before the user approves the plan.
2. Specialist agents run only when invoked by the Orchestrator. They communicate through `docs/*.md` and `workflow/workflow-state.json`, never directly.
3. Never skip a stage or mark it completed before its artifact exists and the user has approved it.
4. Never commit, push, create a PR or merge without explicit user authorization. Merging is never automated.
5. Never fabricate test results. Report only what was actually executed.
6. Do not hardcode a language or framework; the stack is chosen in Stage 2 with user approval.
7. Inspect existing files before changing them. Never overwrite blindly.
8. Preserve every user-approved decision recorded in `workflow/workflow-state.json`. Changing one requires new approval.

See `README.md` for the workflow and `.github/instructions/` for scoped rules.
