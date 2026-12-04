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
- `.github/hooks/` `preToolUse` guard that blocks commit/push/PR/merge unless authorized in `gitAuthorization`, and always blocks merge. Run `./.github/hooks/test-guard.ps1` to self-test it (PowerShell).
- `docs/` stage artifacts, `CHANGELOG.md`, and `docs/pr-description.md` (written by the PR agent). `workflow/workflow-state.json` is persistent state.
- `todo-app/` is the example project built by running the framework on Jira story CC-1 (see `todo-app/README.md`).

## PR stage
The PR agent first prepares the changelog and PR description for your approval. You then authorize commit, push and PR creation separately; each flag in `gitAuthorization` is set only on your consent and reset to `false` once the PR exists. The PR is never merged automatically.

## Known limitations
- Hooks are a safety net: they match tool and command text and can be bypassed by indirect commands. Agent rules are the primary control.
- The `agents:` frontmatter, agent hand-offs and the structured question tool depend on your Copilot surface and version; verify in your environment. The Orchestrator falls back to asking in chat.
- The hook input format (`toolName`) is an assumption until confirmed in a live session.
- Only the PowerShell guard (`.github/hooks/test-guard.ps1`) has a self-test; `guard-git.sh` is untested.
- MCP servers are not part of this repo. Configure the GitHub MCP (personal access token via the `GITHUB_PERSONAL_ACCESS_TOKEN` environment variable, never committed) and the Atlassian MCP in your own VS Code `mcp.json` before running `/start-sdlc`.
- The To-Do app is a single-user demo with a JSON-file store and no authentication.

## Notes
- Prompt files and handoffs are VS Code features; hooks run in the Copilot CLI/cloud agent and VS Code preview. Verify support in your surface.
- Hook guard scripts are a safety net; agent restrictions are guidance plus the `tools` lists.
- Starting a new project: reset `workflow/workflow-state.json` (run `./workflow/reset-state.ps1`) and restore the `docs/` templates.
