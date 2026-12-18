# GATE for tools/_restart_8099.ps1 -- locks the two defects that were both SILENT: the script
# claimed it worked while the port was still served by a stale build.
#   D1  only ONE listener was killed -> a survivor answered health checks with the old build.
#       Fixed: collect EVERY pid and verify no old pid survives (exit 2 on a survivor).
#   D2  matching a bare ":8099" also matched peer-side rows ("127.0.0.1:49330 ... TIME_WAIT")
#       whose pid column is 0; Get-Process -Id 0 failed and the script ABORTed even though a
#       healthy listener existed. Fixed by anchoring ':8099\s' and rejecting pid 0.
# Run:  powershell -NoProfile -ExecutionPolicy Bypass -File tools/test_restart_8099.ps1
$src = Get-Content -Raw (Join-Path $PSScriptRoot "_restart_8099.ps1")

$script:fail = 0
$script:passCount = 0
$script:out = @()
function Check($name, $cond) {
    if ($cond) { $script:out += "PASS  $name"; $script:passCount = $script:passCount + 1 }
    else { $script:out += "FAIL  $name"; $script:fail = $script:fail + 1 }
}

# --- D1: every listener is killed, and survivors are detected ------------------------------
Check "D1 collects a LIST of pids (array return, not a scalar overwrite)" `
    ($src -match [regex]::Escape('@($pids | Select-Object -Unique)'))
Check "D1 the kill loop iterates over EVERY listener" `
    ($src -match 'foreach \(\$l in \$listener\)\s*\{\s*\r?\n\s*Stop-Process -Id \$l')
# Anchored to the block that COMPUTES the survivors and then exits non-zero, so weakening exit 2 cannot pass on an unrelated match.
Check "D1 the survivors block computes them and exits non-zero" `
    ($src -match '\$survivors\s*=\s*@\(\$listener \| Where-Object \{\s*\$after -contains \$_\s*\}\)' `
      -and $src -match 'SURVIVORS[\s\S]{0,400}?exit 2')
    (-not ($src -match '(?m)^\s*\$listener\s*=\s*\$p\s*$'))
Check "D1 the listener count is logged (multi-listener restarts become visible)" `
    ($src -match 'listeners=')

# --- D2: peer-side rows must not be mistaken for a listener --------------------------------
Check "D2 the local port is anchored with trailing whitespace" `
    ($src.Contains(':8099\s'))
# Anchored to the filter line that DECIDES, because "-and $p -ne '0'" also occurs in the
# explanatory comment -- matching that would let the real test be deleted unnoticed.
# The pid-0 guard also appears in an explanatory comment, so matching the bare phrase is
# too loose -- require it to sit on the line that actually filters, i.e. preceded by 'if ('.
# Find the filter line that actually decides, then assert the guard sits on THAT line --
# a plain substring search is too loose because the phrase also appears in a comment.
# The pid-0 guard also appears in an explanatory comment, so require it to sit on the line
# that actually filters. Written as complete statements on purpose: a trailing backtick
# continuation kept swallowing the following Check call.
$needle = [string][char]105 + [string][char]102 + [string][char]32 + [string][char]40 + [string][char]36 + [string][char]112
$guard = [string][char]45 + [string][char]97 + [string][char]110 + [string][char]100 + [string][char]32 + [string][char]36 + [string][char]112 + [string][char]32 + [string][char]45 + [string][char]110 + [string][char]101 + [string][char]32 + [string][char]39 + [string][char]48 + [string][char]39 + [string][char]41
$filterLine = @(($src -split [char]10) | Where-Object { $_.Contains($needle) -and $_.Contains($guard) })
Check "D2 pid 0 is rejected ON THE FILTER LINE, not just mentioned in a comment" $filterLine.Count
Check "S1 the self-suicide guard covers every kill target" `
    ($src -match 'foreach \(\$t in \$targets\)' -and $src -match 'self-suicide')
Check "S1 a dry-run mode exists that kills nothing" `
    ($src -match 'param\(\[switch\]\$DryRun\)' -and $src -match 'if \(\$DryRun\)')
Check "S1 parents are discovered at runtime, never hardcoded" `
    ($src -match 'Win32_Process -Filter "ProcessId=' -and $src -notmatch '(?m)^\s*\$parent = \d+')

$out = $script:passLines -join [Environment]::NewLine
Write-Output $out
if ($script:fail -eq 0) {
    Write-Output "RESTART-8099-GATE: ALL GREEN ($($script:passCount) checks)"
    exit 0
}
Write-Output "RESTART-8099-GATE: $($script:fail) FAIL"
exit $script:fail
