# NebulaBaize v0.1.5.2 Release Notes

**Released**: 2026-12-19　|　**Version**: `0.1.5.2`　|　**tag**: `v0.1.5.2`

NebulaBaize is a local agent that **truly remembers you**: it carries your preferences and conventions across sessions, learns from its own tasks, picks up where it left off after an interruption, runs entirely on your own machine, and thinks natively in Chinese. It connects to your self-hosted **Strata** inference engine through an OpenAI-compatible endpoint.

> This release closes up what landed after `v0.1.5.1`: the three phases of "Plan 1" for cross-workspace memory, a de-duplication hardening for the fold ledger, and assorted docs. The full list is in the `[0.1.5.2] - 2026-12-19` section of [`CHANGELOG.md`](CHANGELOG.en.md).

## What this release brings

### Memory is no longer a set of silos: cross-workspace recall + auto-grouping (the headline feature)

Until now memory lived only *within a single workspace* — experience you banked in one project was forgotten in another. This release's three-phase "Plan 1" makes memory **flow across all your workspaces**:

- **A cross-workspace proactive recall.** When you start a task in one workspace, it proactively searches the experience stores of your **other workspaces, the global store, and any group it belongs to**, injects the matching lessons into this turn's context, and tags each line with its **source** — `[experience·this-workspace]` / `[experience·from: breakout]` / `[experience·global]`. The model then knows "this gotcha came from another project but still applies" rather than treating it as pulled from thin air. The recall count was raised from 3 to 5 by default and de-duplicated by content hash.
- **B auto-grouping + one-click confirm.** On a new workspace's **first launch**, it matches the workspace name plus the first task's keywords against the semantic store; when hits in some *group* cross a threshold it **suggests** "join group X?" — the default is **a suggestion plus your one-click confirm**, and it **never writes on its own** (it only writes `group.txt` after you confirm). Once grouped, that group's experience is injected in full text into this workspace.
- **B conflicts arbitrated by priority.** When the same convention conflicts across the **workspace / group / global** layers, injection order is strictly **workspace > group > global** — the most specific wins, and an overridden lower layer is annotated "overridden by the workspace rule", so a generic rule can never quietly clobber a hard constraint you set in this project.
- **C memory health-check.** A **read-only** scan endpoint (`GET /api/mem-scan`) periodically runs a difflib similarity scan (character-level, so Chinese matches) over the three stores: **likely duplicates** are listed for one-click merge and **same-KEY cross-layer conflicts** are highlighted and annotated "this is the one that takes effect". It is read-only and available anytime, to keep a compounding library from turning into a mess.

> In one line: recall lets experience flow, grouping and priority give that flow rules, and the health-check keeps the accumulated library tidy.

### Fixed

- **`test_autoverify_fix_realpage.py` now self-skips when no browser is available.** In a no-UI sandbox the headless browser dumps the raw Chinese page title (lacking the harness's `::` E2E assertion format); the old logic always judged FAIL, so the full tier could not turn green. It now "driver never ran → SKIP exit 0", matching the sibling `test_autoverify_fix.mjs` / `_seg_scroll_baseline`. It also fixes a pre-existing signature bug (`check()` defined with 2 params but called with 3, raising `TypeError`) — incidentally unblocking the full tier that this pre-existing defect had been blocking. A genuine regression (the driver ran, a quadrant FAILed) still falls through the skip and exits 1 red, proven load-bearing by a differential.

### Docs

- **Added a "Learn across workspaces" section to both the Chinese and English READMEs**, documenting this release's three-phase Plan 1 to the outside world, with wording aligned line-by-line to the actual shipped source (`loop.py build_recall_lines`, `app.js strata_group_suggest`, `serve/mem_scan.py`) — not taken from memory.

## Quick start

```bash
git clone https://github.com/WSG1988/NebulaBaize.git
cd NebulaBaize
git checkout v0.1.5.2
```

Windows: double-click `setup.bat` first, then double-click `星云白泽.bat`.
Linux / macOS: `bash setup.sh` then `bash 星云白泽.sh`.

Requirements: Python 3.10+, plus an OpenAI-compatible inference endpoint (bring your own Strata).

## Rehearsal & disaster recovery

- Regression gate: `python Nebula-agent/tools/run_tests.py --full`
- The release point is pushed to the remote per convention (`git push origin v0.1.5.2`), plus an **E/F two-drive rolling git bundle** (`--keep 14`) as an offline-restore fallback.

---

[简体中文](RELEASE-NOTES-0.1.5.2.md) | English
