[简体中文](long-running-commands.md) | **English**

# Long-running commands: builds / huge downloads

> For: full regression runs, `pip install` / `npm build` style compile/install, and
> multi-GB model/asset downloads. These routinely exceed the single-call shell timeout
> (default ceiling 300s); waiting on one hard burns the whole turn budget and yields no output.

## First, the mechanism: timeouts are single-source linked

The shell tool's per-call `timeout` **ceiling** is no longer a baked literal — it derives from
the gateway transport timeout, so you tune ONE place:

| Precedence | Source | Notes |
|---|---|---|
| 1 | `STRATA_SHELL_MAX_TIMEOUT` | an explicit manual pin always wins (blank = off; range 30–3600) |
| 2 | `mcp.timeout_s − margin` | **default in effect**: derived from `mcp.timeout_s` in `config/mcp_servers.json`, minus `margin` (default 30s, tune via `STRATA_SHELL_TIMEOUT_MARGIN`) |
| 3 | `300` | fallback: running the server standalone with no gateway env |

- **To raise it, change ONE place**: bump `"mcp": { "timeout_s": … }` in `config/mcp_servers.json`
  (e.g. 900); after reloading the subprocess the shell ceiling follows to `900 − 30 = 870`.
  No more "raise two knobs by hand leaving a margin — miss one and you get a mysterious timeout".
- Why keep a `margin`: transport headroom to reap a wedged call even when this server's own
  wait is itself stuck; otherwise the gateway drops first and you only see a causeless timeout.
- How it takes effect: this edits the mcp block of `config/mcp_servers.json` → press
  "Reload subprocess" on the MCP panel (no gateway restart needed).

### Two timeout layers: transport clamp + per-server ceiling

The shell/browser ceiling derived above and the gateway's own `mcp.timeout_s` are **two
different layers** — don't conflate them while debugging:

| Layer | Source | Shipped | Clamp range |
|---|---|---|---|
| transport (outer; gateway per-call) | `mcp.timeout_s` in `config/mcp_servers.json` | 330 | executor clamps it on read to **[10,3600]** (`MCP_TIMEOUT_MIN/MAX`); out-of-range prints a stderr clamp warning, never silently accepted |
| per-server ceiling (inner; shell/browser) | server `_MAX_TIMEOUT` derivation | `transport - margin[def 30]` | clamped server-side to **[30,3600]** (floor 30 keeps this server reaping before the transport) |

- **Both upper bounds are 3600 on purpose**: `tests/test_mcp_timeout_clamp.py` C13 is a
  cross-file upper-bound parity differential — change one and not the other, the gate goes
  red, so the two ceilings can't silently drift apart again.
- **Don't set the two layers equal**: `margin` is load-bearing. If `transport == ceiling`
  (margin=0) the gateway drops before this server, regressing into that causeless timeout.
- Debug rule: on a mysterious timeout, first confirm `mcp.timeout_s > per-server ceiling`
  (i.e. the margin wasn't flattened); if you fed an absurd timeout, check gateway stderr for
  a clamp line.
- How it takes effect: `mcp.timeout_s` is read by the gateway -> press "Reload subprocess"
  on the MCP panel so the transport clamp applies to the new spawn; the clamp logic itself
  lives in gateway code (runtime/executor.py) and needs an 8099 restart to reach live tools.

## Choosing: one longer timeout, or background+poll?

| Size | Recommendation |
|---|---|
| a few minutes, need full output (most builds/installs/medium downloads) | raise `timeout` for one call (bounded by the derived ceiling), run **foreground** and get the result |
| tens of minutes to hours (huge download, training, giant build) | use **detached launch + log polling** below — do NOT stretch one timeout to the sky; that hides real hangs and eats the whole turn budget |

## Detached launch + log polling (recommended pattern)

Run the long job detached from this turn, redirect output to a log file, then poll the log in a **separate call**.

### Launch (PowerShell detached)

```powershell
# Start-Process detaches: the child does not hang on this shell's process tree, call returns at once
$log = "E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log"
Start-Process -FilePath "cmd" -ArgumentList "/c", "your long command > `"$log`" 2>&1" `
  -WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id
```

Note the returned PID. `-WindowStyle Hidden` avoids stealing a focus console window (important in a headless session).

### Poll the log (read the tail each call, never sleep-wait)

```powershell
# run once per agent turn: show the tail + whether the process is still alive
$log = "E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log"
if (Test-Path $log) { Get-Content -LiteralPath $log -Tail 40 } else { "no log yet" }
# replace <PID> with the id from launch; empty output means it finished
Get-Process -Id <PID> -ErrorAction SilentlyContinue | Select-Object Id, CPU, StartTime
```

Key points:
- **Do NOT spin with `ping`/`timeout /t` inside a single shell command** — that fills the call's
  timeout and gives no progress. Poll the log tail once at the start of each agent call.
- For progress-emitting commands (download/training bars), redirect the progress stream to a FILE,
  not a pipe — a full pipe buffer stalls the sampled process.
- Done criteria: the log shows the expected terminal line (download complete / `BUILD SUCCESS`),
  or the PID is no longer in the process table.

### Cleanup

After it finishes, send the log to the Recycle Bin (Shell.Application COM — never physical delete):

```powershell
(New-Object -ComObject Shell.Application).Namespace(10).MoveHere("E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log", 0x110)
```

## Related

- shell timeout linkage contract: `tests/test_shell_timeout_linkage.py` (transport 900 → 870 is a load-bearing differential).
- downloads use a streaming socket timeout (`websearch__download` has its own 660s allowance) — a separate channel from the total-time ceiling above.
