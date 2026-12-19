# Nebula Baize v0.1.6 Change Notes (pending release)

**Compiled**: 2026-12-18　|　**Planned version**: `0.1.6`　|　**Current version**: `0.1.5.1`　|　**Tag**: none yet

Nebula Baize is a **genuinely remembers-you** local agent: it keeps your conventions across sessions, learns from your tasks on its own, picks up where it left off when interrupted — all on your own machine, thinking in Chinese natively. It connects to a **Strata** inference engine of your own through an OpenAI-compatible endpoint.

> This release focuses on the **storage health** of the "惜字炉" (the fold ledger): it fixes a write chain that had been appending duplicate data, raises the factory rotation cap from 8MB to 16MB, and compresses the existing ledger in one pass. All changes are in the `[Unreleased]` section of [`CHANGELOG.md`](CHANGELOG.md).

## What this release brings

### Fixed

- **The fold ledger's third write chain (chain C, the browser side) skipped de-duplication, so 56% of its lines were duplicates.** Three independent append chains write `recall-ledger.jsonl`: chain A `cremator.park_folds`, chain B the web-gateway fold flush, and chain C the front-end `parkFoldLedger`→POST. Chains A/B already de-duplicated by id, but chain C passed no dedup; and the front-end `apiMessages()` re-folds the whole wire copy and re-posts it on every send, so the same body got re-parked once per turn. Measurement: 577 of 792 live-ledger lines were exact (id, body) duplicates. A new `_ledger_has_pair(path, id, body)` plus switching the dedup branch to match on the **(id, body) pair** now skips an identical re-park while a same-id re-POST with a changed body still appends (preserving the endpoint's tail-wins "re-post updates the body" contract). All three chains now share one criterion.

- **Fold-ledger rotation factory default raised 8MB→16MB.** With de-duplication removing the redundancy, the factory rotation cap is raised to 16MB so the queryable on-disk history roughly doubles. The single source `ledger_cap.CAP_MB_DEF`, the cremator fallback, the front-end `MEM_FIELD_SPECS.ledgerCapMb.def`, the `index.html` fallback and the zh/en i18n copy are all synced; this machine's snapshot and ui_state are set to 16 too, so it takes effect with no manual click.

### Added

- **Regression lock `tests/test_chainC_pair_dedup.py`** (10 checks, incl. a DECOY): it locks chain C's (id, body) pair de-dup semantics — identical re-park skipped, same-id changed-body appended, different-id appended, GET-by-id returns the newest body, plus a DECOY proving blind-append accumulates duplicates. The `test_chainB_concurrent_park` S1 wiring lock is updated; the `test_mem_field_specs_parity` factory-default assertion moves 8→16.

- **One-off compression of the existing ledger, releasing 938 duplicate lines**: the live ledger went 834→254 lines and the archive 578→220, with zero unique ids lost; a backup was kept for each before compression and, once confirmed, sent to the Recycle Bin.

- **Cross-workspace recall now auto-decides how many lessons to inject, plus a new upper-bound field in the sampling drawer.** Recall no longer injects a fixed 5 rows: keeping only hits scoring >= 0.5x the best bm25 score of the turn, it auto-drops the weakly-relevant tail so the injected count adapts to match quality with zero extra LLM call; `top_k` is downgraded to an upper bound. The sampling drawer gains a 召回条数上限 (Recall max) field (default 5) whose value reaches the backend via the chat body and genuinely takes effect.

## Rollback point

The authoritative rollback point for this batch of changes is `v-baseline-2026-12-18-k`; earlier per-commit rollback points are listed in `docs/baseline-tag-archive.md` (bilingual).

```bash
git checkout v-baseline-2026-12-18-k
```