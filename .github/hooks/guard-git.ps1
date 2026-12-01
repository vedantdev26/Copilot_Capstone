# preToolUse guard: blocks git commit/push, PR creation and any merge unless authorized in workflow/workflow-state.json.
$raw = [Console]::In.ReadToEnd()

function Deny($reason) {
    @{ permissionDecision = 'deny'; permissionDecisionReason = $reason } | ConvertTo-Json -Compress
    exit 0
}

if ($raw -match 'gh\s+pr\s+merge|git\s+merge|merge_pull_request') {
    Deny 'Merging is never automated. The user must merge manually.'
}

$op = $null
if ($raw -match 'git\s+commit') { $op = 'commit' }
elseif ($raw -match 'git\s+push|push_files') { $op = 'push' }
elseif ($raw -match 'gh\s+pr\s+create|create_pull_request') { $op = 'createPr' }
if (-not $op) { exit 0 }

$statePath = Join-Path (Get-Location) 'workflow/workflow-state.json'
$allowed = $false
if (Test-Path $statePath) {
    try { $allowed = [bool]((Get-Content $statePath -Raw | ConvertFrom-Json).gitAuthorization.$op) } catch { $allowed = $false }
}
if (-not $allowed) {
    Deny "Blocked: '$op' requires explicit user authorization recorded in workflow/workflow-state.json (gitAuthorization.$op)."
}
exit 0
