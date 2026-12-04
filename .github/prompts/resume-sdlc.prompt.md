---
description: Resume an interrupted SDLC run from workflow/workflow-state.json.
agent: Orchestrator
---
Resume the SDLC workflow. Read `workflow/workflow-state.json`, verify that each completed stage's artifact exists and is unchanged since approval, and summarize where we are: mode, current stage, pending approvals, open questions and git authorization. Ask whether to resume, redo a stage, or start fresh. Continue from the first incomplete stage without repeating completed ones. Do not pass any approval gate without my explicit approval.
