---
applyTo: "**"
---
# Global rules

- Follow PLAN → ASK → IMPLEMENT; never implement before explicit approval.
- Use `workflow/workflow-state.json` as the single source of truth for stage status, approvals and decisions.
- Agents communicate only through `docs/` artifacts and the state file.
- Be transparent: state assumptions and decisions in the relevant artifact.
- Do not skip stages. Do not fabricate results.
- Never commit, push, create a PR or merge without explicit user authorization; never merge automatically.
