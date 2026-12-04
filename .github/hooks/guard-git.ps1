# preToolUse guard: blocks git commit/push, PR creation and any merge unless authorized in workflow/workflow-state.json.
# Safety net only: it inspects tool name and command text. The Orchestrator and PR agent rules remain the primary control.
$raw = [Console]::In.ReadToEnd()

function Deny($reason) {
    @{ permissionDecision = 'deny'; permissionDecisionReason = $reason } | ConvertTo-Json -Compress
    exit 0
}

# Read-only and file-editing tools cannot run git; skip them so file contents that mention git are not flagged.
if ($raw -match '"toolName"\s*:\s*"(view|read|read_file|edit|create|write|grep|glob|search|semantic_search|list_dir|todo|sql|ask_user)"') { exit 0 }

$mergePattern  = '\bgh\s+pr\s+merge|\bgh\s+pr\b[^|;&"]*--auto|\bgit\b[^|;&"]*?\smerge\b|merge_pull_request|\bgh\s+api\b[^|;&"]*/merge'
$commitPattern = '\bgit\b[^|;&"]*?\scommit\b'
$pushPattern   = '\bgit\b[^|;&"]*?\spush\b|push_files|create_or_update_file|\bgh\s+api\b[^|;&"]*/contents/'
$prPattern     = '\bgh\s+pr\s+create\b|create_pull_request'

if ($raw -match $mergePattern) {
    Deny 'Merging is never automated. The user must merge manually.'
}

$op = $null
if ($raw -match $commitPattern) { $op = 'commit' }
elseif ($raw -match $pushPattern) { $op = 'push' }
elseif ($raw -match $prPattern) { $op = 'createPr' }
if (-not $op) { exit 0 }

$statePath = Join-Path (Get-Location) 'workflow/workflow-state.json'
$allowed = $false
if (Test-Path $statePath) {
    try { $allowed = ((Get-Content $statePath -Raw | ConvertFrom-Json).gitAuthorization.$op) -eq $true } catch { $allowed = $false }
}
if (-not $allowed) {
    Deny "Blocked: '$op' requires explicit user authorization recorded in workflow/workflow-state.json (gitAuthorization.$op)."
}
exit 0
