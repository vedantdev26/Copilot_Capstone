#!/usr/bin/env bash
# preToolUse guard: blocks git commit/push, PR creation and any merge unless authorized in workflow/workflow-state.json.
raw="$(cat)"

deny() {
  printf '{"permissionDecision":"deny","permissionDecisionReason":"%s"}\n' "$1"
  exit 0
}

if echo "$raw" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+merge|git[[:space:]]+merge|merge_pull_request'; then
  deny "Merging is never automated. The user must merge manually."
fi

op=""
if echo "$raw" | grep -Eq 'git[[:space:]]+commit'; then op="commit"
elif echo "$raw" | grep -Eq 'git[[:space:]]+push|push_files'; then op="push"
elif echo "$raw" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+create|create_pull_request'; then op="createPr"
fi
[ -z "$op" ] && exit 0

state="workflow/workflow-state.json"
if [ -f "$state" ] && tr -d '[:space:]' < "$state" | grep -Eq "\"gitAuthorization\":\{[^}]*\"$op\":true"; then
  exit 0
fi
deny "Blocked: '$op' requires explicit user authorization recorded in workflow/workflow-state.json (gitAuthorization.$op)."
