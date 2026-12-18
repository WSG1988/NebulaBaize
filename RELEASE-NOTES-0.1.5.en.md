# Nebula Baize v0.1.5 release notes

**Release date**: 2026-12-18　|　**commit**: `a48a59e`　|　**tag**: `v0.1.5`

This release covers the **312 commits** accumulated since 0.1.4. It is not an inference engine
but the local agent application layer (gateway / runtime / skills / memory / web UI); it talks to
your own **Strata** engine through an OpenAI-compatible endpoint.

> The complete change list lives in the `[0.1.5] - 2026-12-18` section of [`CHANGELOG.md`](CHANGELOG.md);
> this page only distils what you can actually feel.

## Highlights

### Memory: from "searchable" to "self-improving"

- **Per-entry heat badges on all four memory cards + opt-in cold-memory auto-archiving**: every entry
  shows how often it genuinely helped you; once enabled, entries with zero recall for a long time are
  archived (browsable and restorable — not deleted).
- **A browsable / restorable cold-archive entry point**: the archive is not a black box.
- **`memTierWindow` (memory preview hit window) is now adjustable** (default 12, range 6–24):
  where autonomous distillation "points" becomes a dial you own instead of model guesswork.

### Cremator: free context for long tasks

- **Folding savings aggregated per session**: you can see how many tokens this conversation saved.
- **Fixed the fold-ledger re-parking loop + de-duplicated the existing ledger**: the same entry used
  to be appended every turn (one id repeated up to 29 times); the one-off cleanup took the ledger
  from **1183 entries down to 149** with zero mis-deletions.

### Autonomous progression: no babysitting

- **Full-auto mode** (off by default): manual input is queued and merged, so interjecting mid-task
  does not break the run.
- **Auto-resume decision card + empty-round stop gate**: continuing or stopping stays your call, and
  it will not spin forever.

### Favourite notes: type high-frequency text once

- **Four categories + drag-to-reorder + one-click insert into the composer**: it inserts without
  sending and never overwrites what you already wrote.

### Architecture and engineering

- **Settings migrated onto the AppState seam as a single source of truth** (batches 1/2/3), guarded by
  `test_seam_writeset_drift.py`.
- **fingerprint-scan evidence triple**: GitHub Actions workflow + NB‑APPLAYER ledger + back-links,
  making provenance auditable.
- **11 settings default to calmer out-of-the-box values**, including dropping `dedupeBar` to the
  cost/benefit sweet spot of 384, with the control labels updated in step.

### Fixes

- Fixed **refresh/push losing the turn that was executing** (the most painful one in long tasks).
- Fixed the memory page **lag/freezing**; fixed the settings drawer where the "stream flush interval"
  row pushed later options out of place.
- Plugged the `rotate_jsonl` archive ANOMALY naming hole (no more unbounded growth).

## Upgrade and verification

```bash
git fetch --tags origin
git checkout v0.1.5
python Nebula-agent/tools/run_tests.py --full   # expect 418 PASS / 0 FAIL
```

- Verified with a full regression: `tools/run_tests.py --full` **418 PASS / 0 FAIL**, with the
  post-green hook reporting `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`.
- Disaster recovery: release points are pushed to the remote per convention, plus E·F dual-drive
  bundles (`--keep 14`).
- Local memory stores and secrets are not distributed with this release (gitignored; neither in the
  remote nor in the bundles).

---

[**简体中文**](RELEASE-NOTES-0.1.5.md) | **English**
