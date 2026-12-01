---
description: Resume an interrupted SDLC run from workflow/workflow-state.json.
agent: Orchestrator
---
Resume the SDLC workflow. Read `workflow/workflow-state.json`, verify that each completed stage's artifact exists, summarize where we are (mode, current stage, open questions), and continue from the current stage without repeating completed stages. Do not proceed past an approval gate without my approval.
