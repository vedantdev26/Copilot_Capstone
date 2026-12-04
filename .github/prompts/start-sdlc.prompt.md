---
description: Start a new SDLC run with the Orchestrator, from a Jira story, document or plain request (PLAN phase).
agent: Orchestrator
---
Start a new SDLC workflow for this request: ${input:request:Describe the app, paste a Jira key (e.g. CC-1), or give a document path. Leave blank to list my Jira stories}

Begin in PLAN mode: fetch the source (if blank, list my Jira stories and ask which one), inspect the repository, and present the execution plan. Implement nothing. Then move to ASK, and wait for my explicit approval before any stage runs. Ask for my approval at every stage gate.
