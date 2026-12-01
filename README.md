# Agentic SDLC Framework (GitHub Copilot)

A technology-independent multi-agent framework. An **Orchestrator** agent takes a simple request ("Build a To-Do app") and coordinates specialist agents through eight SDLC stages, with user approval at every gate.

## Usage (VS Code Agent Mode)
1. Open this folder in VS Code with GitHub Copilot.
2. Run `/start-sdlc` (or pick the **Orchestrator** agent) and describe the application, a Jira key, or a document.
3. Answer the Orchestrator's questions and approve the plan. Then approve each stage.
4. Use `/resume-sdlc` to continue an interrupted run and `/review-stage` to review one stage.

## Method: PLAN → ASK → IMPLEMENT
- **PLAN:** analysis and plan only; nothing is implemented.
- **ASK:** clarifications and decisions; you confirm the plan.
- **IMPLEMENT:** only after approval; stages run in order with gates.

## Stages
| # | Agent | Artifact |
|---|---|---|
| 1 | requirements | docs/requirements.md |
| 2 | architecture | docs/architecture.md |
| 3 | design-review | docs/design-review.md |
| 4 | planning | docs/impl-plan.md |
| 5 | implementation | source code |
| 6 | code-review | docs/code-review.md |
| 7 | verification | docs/verification-report.md |
| 8 | pr | Pull Request (never merged automatically) |

## Layout
- `.github/agents/` custom agents; only the Orchestrator is user-invocable.
- `.github/instructions/`, `.github/copilot-instructions.md` rules.
- `.github/prompts/` slash commands (VS Code).
- `.github/skills/` stage procedures.
- `.github/hooks/` `preToolUse` guard that blocks commit/push/PR/merge unless authorized in `gitAuthorization`, and always blocks merge.
- `docs/` stage artifacts (templates until a run fills them). `workflow/workflow-state.json` is persistent state.

## Notes
- Prompt files and handoffs are VS Code features; hooks run in the Copilot CLI/cloud agent and VS Code preview. Verify support in your surface.
- Hook guard scripts are a safety net; agent restrictions are guidance plus the `tools` lists.
- Starting a new project: reset `workflow/workflow-state.json` and the `docs/` templates.
