# Nebula Baize v0.1.5.1 Release Notes

**Released**: 2026-12-18　|　**Version**: `0.1.5.1`　|　**Tag**: `v0.1.5.1`

Nebula Baize is a local agent that **genuinely remembers you**: it keeps your preferences
and conventions across sessions, learns from your tasks on its own, picks up where it left
off when interrupted — all on your own machine, thinking in Chinese natively. It connects to
a **Strata** inference engine of your own through an OpenAI-compatible endpoint.

> This is the **follow-up patch release** to `v0.1.5`. Six commits landed after v0.1.5 was
> cut (two real fixes plus four documentation changes); they never made it into the v0.1.5
> snapshot, so they get their own version here. Full details in the
> `[0.1.5.1] - 2026-12-18` section of [`CHANGELOG.md`](CHANGELOG.md).

## What this release brings

### Fixed

- **Root-caused the `data/backup.log` mojibake.** The backup scripts (`backup-bundle.py`,
  `backup_parity_check.py`, `backup_precheck.py`, `rotate_log.py`) printed CJK drive paths
  with no explicit encoding, so Python wrote them using the console code page; under a GBK
  console the bytes were GBK, and any later UTF-8 reader showed `鏄熶簯鐧芥辰`. All four
  scripts now pin `sys.stdout` and `sys.stderr` to UTF-8. An A/B run proved the cause: the
  unpatched child emits GBK, the patched one UTF-8, even with `PYTHONIOENCODING` and
  `PYTHONUTF8` cleared.
- **Extended the encoding gate to the reader side**, and recorded the second root cause of the
  mojibake: PowerShell 5.1's `Get-Content` decodes with the system ANSI code page, so even a
  perfectly good UTF-8 file looks broken without `-Encoding UTF8`. The gate now also asserts
  that `data/backup.log` itself is pure UTF-8, so a writer regressing fails loudly.

### Documentation

- **Both READMEs now document the real-time reinforcement learning over memory.** The feature
  had long been live (`data/mem_feedback.json`, `mem_self_eval.json` and `mem_usage.json` all
  carry real data) yet the READMEs said nothing about it, leaving the public docs badly out of
  step with the change log. They now spell out the three reward tiers (human ±0.5 with a
  0.25 floor on a thumbs-down / automatic ±0.1 and 0.2 / self-eval 0.04 needing confidence
  ≥0.6 with textual evidence, hard-capped at 1.3), the recency-decayed heat score
  `0.5^(age/14 days) × (1 + log1p(hits))` (only lines clearing the 1.0 threshold get their
  full text injected, the rest only a summary), the three defences against "learning badly",
  and the restorable auto-archiving. **Every figure is taken from the implementation itself,
  `serve/web/app_utils.js` — not from memory.**
- **Added `RELEASE-NOTES-0.1.5.md` and its English counterpart**, plus a version and
  rollback-point data-source paragraph in the READMEs — release notes graduate from a CHANGELOG
  section into a standalone bilingual document, and the READMEs now state the current release
  point together with its 418 PASS / 0 FAIL re-verification.

## Quick start

```bash
git clone https://github.com/WSG1988/NebulaBaize.git
cd NebulaBaize
git checkout v0.1.5.1
```

Windows: run `setup.bat` first, then `星云白泽.bat`.
Linux / macOS: `bash setup.sh`, then `bash 星云白泽.sh`.

Requirements: Python 3.10+ and an OpenAI-compatible inference endpoint (your own Strata works).

## Verification and disaster recovery

- Regression gate: `python Nebula-agent/tools/run_tests.py --full`
- The release point is pushed to the remote per convention (`git push origin v0.1.5.1`), and a
  rolling **git bundle on both the E and F drives** (`--keep 14`) stands as an offline restore
  fallback.

---

[简体中文](RELEASE-NOTES-0.1.5.1.md) | English
