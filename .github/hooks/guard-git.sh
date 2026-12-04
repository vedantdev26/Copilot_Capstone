#!/usr/bin/env bash
# preToolUse guard: blocks git commit/push, PR creation and any merge unless authorized in workflow/workflow-state.json.
# Safety net only: it inspects tool name and command text. The Orchestrator and PR agent rules remain the primary control.
raw="$(cat)"

deny() {
  printf '{"permissionDecision":"deny","permissionDecisionReason":"%s"}\n' "$1"
  exit 0
}

# Read-only and file-editing tools cannot run git; skip them so file contents that mention git are not flagged.
if echo "$raw" | grep -Eq '"toolName"[[:space:]]*:[[:space:]]*"(view|read|read_file|edit|create|write|grep|glob|search|semantic_search|list_dir|todo|sql|ask_user)"'; then
  exit 0
fi

if echo "$raw" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+merge|gh[[:space:]]+pr[^|;&"]*--auto|git[^|;&"]*[[:space:]]merge([[:space:]]|$|")|merge_pull_request|gh[[:space:]]+api[^|;&"]*/merge'; then
  deny "Merging is never automated. The user must merge manually."
fi

op=""
if echo "$raw" | grep -Eq 'git[^|;&"]*[[:space:]]commit([[:space:]]|$|")'; then op="commit"
elif echo "$raw" | grep -Eq 'git[^|;&"]*[[:space:]]push([[:space:]]|$|")|push_files|create_or_update_file|gh[[:space:]]+api[^|;&"]*/contents/'; then op="push"
elif echo "$raw" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+create|create_pull_request'; then op="createPr"
fi
[ -z "$op" ] && exit 0

state="workflow/workflow-state.json"
if [ -f "$state" ] && tr -d '[:space:]' < "$state" | grep -Eq "\"gitAuthorization\":\{[^}]*\"$op\":true"; then
  exit 0
fi
deny "Blocked: '$op' requires explicit user authorization recorded in workflow/workflow-state.json (gitAuthorization.$op)."
