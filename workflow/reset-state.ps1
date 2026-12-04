# Resets workflow/workflow-state.json to a blank template for a new project. Does not touch docs/.
$path = Join-Path $PSScriptRoot 'workflow-state.json'
$stages = [ordered]@{
    '1-requirements'   = @('requirements', 'docs/requirements.md')
    '2-architecture'   = @('architecture', 'docs/architecture.md')
    '3-design-review'  = @('design-review', 'docs/design-review.md')
    '4-planning'       = @('planning', 'docs/impl-plan.md')
    '5-implementation' = @('implementation', 'source code per architecture')
    '6-code-review'    = @('code-review', 'docs/code-review.md')
    '7-verification'   = @('verification', 'docs/verification-report.md')
    '8-pull-request'   = @('pr', 'pull request')
}
$s = [ordered]@{}
foreach ($k in $stages.Keys) { $s[$k] = [ordered]@{ status = 'pending'; agent = $stages[$k][0]; artifact = $stages[$k][1]; approvedAt = $null } }
$state = [ordered]@{
    projectName = $null; userRequest = $null; mode = 'PLAN'; currentStage = $null
    stages = $s
    _statusValues = @('pending', 'running', 'awaiting_approval', 'completed', 'blocked', 'failed')
    approvals = @(); decisions = @(); openQuestions = @(); implementationTasks = @()
    verification = [ordered]@{ status = 'not_run'; buildPassed = $null; testsPassed = $null; lastRunAt = $null }
    gitAuthorization = [ordered]@{ commit = $false; push = $false; createPr = $false }
    pullRequest = [ordered]@{ url = $null; number = $null }
}
$json = $state | ConvertTo-Json -Depth 6
[IO.File]::WriteAllText($path, $json, (New-Object Text.UTF8Encoding $false))
"Reset $path"
