# Self-test for guard-git.ps1. Runs it in a temporary folder with a throwaway state file. Exit code 1 if any case fails.
$guard = Join-Path $PSScriptRoot 'guard-git.ps1'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('guardtest-' + [guid]::NewGuid())
New-Item -ItemType Directory "$tmp\workflow" -Force | Out-Null
$off = '{"gitAuthorization":{"commit":false,"push":false,"createPr":false}}'
$on  = '{"gitAuthorization":{"commit":true,"push":true,"createPr":true}}'
function Cmd($c) { '{"toolName":"powershell","toolArgs":{"command":"' + $c + '"}}' }

$cases = @(
    @{ n = 'ls allowed';                  s = $off; i = (Cmd 'ls');                                 e = 'allow' },
    @{ n = 'git status allowed';          s = $off; i = (Cmd 'git status');                         e = 'allow' },
    @{ n = 'commit blocked';              s = $off; i = (Cmd 'git commit -m x');                    e = 'deny' },
    @{ n = 'commit with -C blocked';      s = $off; i = (Cmd 'git -C . commit -m x');               e = 'deny' },
    @{ n = 'push blocked';                s = $off; i = (Cmd 'git push origin f');                  e = 'deny' },
    @{ n = 'gh pr create blocked';        s = $off; i = (Cmd 'gh pr create --title x');             e = 'deny' },
    @{ n = 'MCP create PR blocked';       s = $off; i = '{"toolName":"github-create_pull_request","toolArgs":{}}'; e = 'deny' },
    @{ n = 'edit mentioning git allowed'; s = $off; i = '{"toolName":"edit","toolArgs":{"new_str":"git commit git push"}}'; e = 'allow' },
    @{ n = 'commit allowed when flagged'; s = $on;  i = (Cmd 'git commit -m x');                    e = 'allow' },
    @{ n = 'push allowed when flagged';   s = $on;  i = (Cmd 'git push origin f');                  e = 'allow' },
    @{ n = 'merge always blocked';        s = $on;  i = (Cmd 'gh pr merge 1');                      e = 'deny' },
    @{ n = 'git merge always blocked';    s = $on;  i = (Cmd 'git merge main');                     e = 'deny' },
    @{ n = 'MCP merge always blocked';    s = $on;  i = '{"toolName":"github-merge_pull_request","toolArgs":{}}'; e = 'deny' }
)

$failed = 0
Push-Location $tmp
foreach ($c in $cases) {
    Set-Content "$tmp\workflow\workflow-state.json" $c.s
    $out = $c.i | powershell -NoProfile -File $guard
    $got = if ($out) { ($out | ConvertFrom-Json).permissionDecision } else { 'allow' }
    $ok = $got -eq $c.e
    if (-not $ok) { $failed++ }
    '{0} {1} (expected {2}, got {3})' -f $(if ($ok) { 'PASS' } else { 'FAIL' }), $c.n, $c.e, $got
}
Pop-Location
Remove-Item $tmp -Recurse -Force
"$($cases.Count - $failed) of $($cases.Count) passed"
exit $(if ($failed) { 1 } else { 0 })
