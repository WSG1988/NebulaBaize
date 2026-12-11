# _restart_watchdog.ps1 -- restart the Nebula gateway WATCHDOG (gw_watchdog.py) so a fresh
# process loads the edited gw_watchdog.py (the 2026-12-12 launcher-storm guard). This is a
# self-detached action: launch it detached (Start-Process Bypass) so it neither blocks the
# calling agent shell nor trips any self-suicide guard. ASCII-only output -> on-disk report.
#
# SAFETY (verified, not assumed): the watchdog process tree (2744/31736) is NOT an ancestor of
# the current agent session's shell/MCP tools (those hang off the gateway worker, a separate
# chain). Killing only gw_watchdog.py python instances therefore never cuts the tools that are
# driving this turn. It also never touches run_standalone.bat / gateway worker / MCP servers.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path   # .../Nebula-agent/tools
$root = Split-Path -Parent $root                          # .../Nebula-agent
$report = Join-Path $root 'tools\_restart_watchdog_report.txt'
$flag   = Join-Path $root '.gw_stop.flag'
function log($m){ Add-Content -LiteralPath $report -Value $m }
Set-Content -LiteralPath $report -Value ("=== _restart_watchdog.ps1 " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + " ===")

# 1) discover live gw_watchdog.py python instances (python.exe + cmdline matches gw_watchdog[.]py).
#    Dynamic -- NEVER hard-code a PID snapshot. ASCII match string dodges the code-page trap.
$wd = Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
      Where-Object { $_.CommandLine -match 'gw_watchdog[.]py' }
$wdPids = @($wd | ForEach-Object { $_.ProcessId })
log ("killing gw_watchdog.py instances: " + ($wdPids -join ','))
foreach ($p in $wdPids) {
    try { Stop-Process -Id $p -Force -ErrorAction Stop; log ("  killed PID $p") }
    catch { log ("  FAILED to kill PID $p : $($_.Exception.Message)") }
}

# 2) clear the soft-stop flag so the fresh watchdog is not parked (it skips launch while set).
if (Test-Path -LiteralPath $flag) { Remove-Item -LiteralPath $flag -Force; log "removed .gw_stop.flag" }
else { log "no .gw_stop.flag present" }

Start-Sleep -Seconds 1

# 3) verify none survive
$still = Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
         Where-Object { $_.CommandLine -match 'gw_watchdog[.]py' } |
         ForEach-Object { $_.ProcessId }
log ("survivors after kill: " + ($(if($still){$still -join ','}else{'none'})))

# 4) relaunch ONE fresh watchdog through the SAME standard entry the launcher uses.
#    gw_watchdog.bat does `start "" /min python gw_watchdog.py` (and self-singletons), so we
#    invoke the .bat -- the canonical path -- not python directly. Detached, no new window steal.
$bat = Join-Path $root 'gw_watchdog.bat'
if (Test-Path -LiteralPath $bat) {
    Start-Process -FilePath $bat -WorkingDirectory $root -WindowStyle Minimized
    log "relaunched via gw_watchdog.bat (start /min python gw_watchdog.py)"
} else {
    log "MISSING gw_watchdog.bat at $bat -- not relaunched"
}

Start-Sleep -Seconds 2

# 5) evidence: a fresh gw_watchdog.py instance should now be listening, with a NEW PID set.
$newWd = Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
         Where-Object { $_.CommandLine -match 'gw_watchdog[.]py' } |
         ForEach-Object { $_.ProcessId }
log ("new watchdog PIDs: " + ($newWd -join ','))
# single-instance check: ideally exactly one. >1 means the Global mutex guard still didn't stop
# a second (a known residual; the launcher-storm fix is about run_standalone.bat, not watchdog).
log ("watchdog instance count: " + @($newWd).Count + " (1 = clean single instance)")

log "DONE"
Write-Output ("RESTART-WATCHDOG DONE survivors_before=" + ($wdPids -join ',') + " new=" + ($newWd -join ',') + " instances=" + @($newWd).Count)
