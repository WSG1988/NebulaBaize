# GATE (tools/test_restart_8099.ps1) locks the two defects this file once had, because both
# were SILENT: the script kept claiming it worked while the port still served the old build.
#   D1  only ONE listener was killed -> a survivor answered health checks with the old build.
#       Fixed by collecting EVERY pid (Get-Listeners returns an array) and verifying that no
#       old pid survives the kill (VERDICT: FAIL / exit 2 when one does).
#   D2  matching a bare ":8099" also matched peer-side rows ("127.0.0.1:49330 ... TIME_WAIT")
#       whose pid column is 0; Get-Process -Id 0 then failed and the script ABORTed even though
#       a healthy listener existed. Fixed by anchoring ':8099\s' and rejecting pid 0.
# Run:  powershell -NoProfile -ExecutionPolicy Bypass -File tools/test_restart_8099.ps1
# Restart standalone gateway 8099: kill EVERY process currently listening on 8099,
# then the parent launcher loop relaunches them. PIDs are DISCOVERED AT RUNTIME
# (netstat + CIM), never hardcoded -- a previous session's tree shuffle invalidates any
# hardcoded guard.
#
# WHY EVERY LISTENER, NOT JUST ONE: a previous revision discovered listeners with an
# overwriting assignment, so with N survivors on the port it kept only the last one and
# left the rest serving stale code. That produced a silent failure mode -- "I restarted it"
# yet the new endpoint still 404'd -- because a survivor on the same port answers health
# checks perfectly while running the old build. Killing only the first is not enough; the
# port must end up EMPTY of the old PIDs.
#
# Self-contained: ASCII-only output + on-disk report + start grace.
# Usage:  powershell -NoProfile -ExecutionPolicy Bypass -File _restart_8099.ps1 [-DryRun]
param([switch]$DryRun)
$ErrorActionPreference = "SilentlyContinue"
$report = Join-Path $env:USERPROFILE "strata_snapshots\_restart_8099_report.txt"
$dir = Split-Path $report -Parent
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
function Log($msg) { $msg | Out-File -Encoding ascii -Append $report }

# Collect EVERY pid LISTENING on 8099 (deduplicated). Three traps, all real, all fixed:
#  1. An overwriting loop kept only the LAST listener, so a survivor on the same port kept
#     serving stale code while the report claimed the port had been cleared.
#  2. Matching a bare ":8099" also hits peer-side rows ("127.0.0.1:49330 ... TIME_WAIT"),
#     whose pid column is literally 0. Get-Process -Id 0 then fails and the script ABORTs
#     even though a healthy listener exists -- so the local-port side is now anchored with
#     ':8099\s' and pid 0 is rejected.
#  3. "$p -ne '0'" is the correct test; the previous "$p -not -eq '0'" was a parse oddity.
function Get-Listeners {
    $pids = @()
    foreach ($l in (netstat -ano)) {
        if ($l -notmatch ':8099\s' -or $l -notmatch 'LISTENING') { continue }
        $p = ($l -split '\s+')[-1]
        if ($p -match '^\d+$' -and $p -ne '0') { $pids += [int]$p }
    }
    @($pids | Select-Object -Unique)
}

$listener = Get-Listeners
"start $(Get-Date -Format o)" | Out-File -Encoding ascii $report
if (-not $listener -or $listener.Count -eq 0) { Log "ABORT: no listener on 8099"; exit 1 }
Log "listeners=$($listener -join ',') (count=$($listener.Count))"

# Every listener has a launcher parent; collect the full set so each is verified alive.
$parents = @()
foreach ($l in $listener) {
    $p = (Get-CimInstance Win32_Process -Filter "ProcessId=$l").ParentProcessId
    if ($p -and $p -ne 0) { $parents += [int]$p }
}
$parents = @($parents | Select-Object -Unique)
if ($parents.Count -eq 0) { Log "ABORT: cannot resolve any parent for $($listener -join ',')"; exit 1 }
Log "parents=$($parents -join ',')"

foreach ($pa in $parents) {
    $pd = Get-Process -Id $pa -ErrorAction SilentlyContinue
    if (-not $pa -or -not $pd) { Log "WARN: parent $pa not alive (no relaunch path for it)" }
    else { Log "parent-alive: $pa ($($pd.ProcessName))" }
}
# A parentless listener can still be relaunched by a watchdog, so this is a warning not an abort:
# aborting here is what previously made the script useless exactly when the tree had shuffled.
$alive = @($parents | Where-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue })
if ($alive.Count -eq 0) { Log "ABORT: no parent of any listener is alive, nothing will relaunch"; exit 1 }

if ($DryRun) {
    Log "VERDICT: PASS (dry-run, would kill $($listener.Count) listener(s): $($listener -join ','))"
    exit 0
}

# ---- self-protection: never kill ourselves (guard applies to REAL runs only) ----
$anc = @($PID); $cur = $anc[0]
while ($cur) {
    $pp = (Get-CimInstance Win32_Process -Filter "ProcessId=$cur").ParentProcessId
    if (-not $pp -or $anc -contains $pp) { break }
    $anc += $pp
}
$targets = @($listener) + @($parents)
foreach ($t in $targets) {
    if ($anc -contains $t) {
        Log "ABORT: pid $t is in our own ancestry (self-suicide) -- must run DETACHED"
        exit 1
    }
}

Start-Sleep -Seconds 10

# Kill EVERY discovered listener, not just one.
foreach ($l in $listener) {
    Stop-Process -Id $l -ErrorAction SilentlyContinue
    Log "killing $l"
}
Log "grace-12s (waiting for relaunch)"
Start-Sleep -Seconds 12

# ---- verify: the OLD pids must all be gone, and the port must be served by NEW ones ----
$after = Get-Listeners
Log "after-listeners: $(($after | Join-String ','))"
$survivors = @($listener | Where-Object { $after -contains $_ })
if ($survivors.Count -gt 0) {
    Log "SURVIVORS: $($survivors -join ',') still listening -- old code still serving"
    Log "VERDICT: FAIL (survivor(s) kept the port; a stale build answers health checks fine)"
    exit 2
}
if ($after.Count -eq 0) { Log "VERDICT: CHECK (nothing listening yet; relaunch may be slower)" }
else { Log "VERDICT: PASS (all $($listener.Count) old pid(s) gone, now served by $($after -join ','))" }
