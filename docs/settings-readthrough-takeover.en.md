**English** | [简体中文](settings-readthrough-takeover.md)

# settings Read-Through Takeover Plan (symmetric with the messages plan)

> **One-line goal**: advance `settings` from "dual-write seam (top-level `let settings` + set-follow on whole reassignment)" to "AppState single source of truth" — read sites switch to **fetching fresh** from the seam, retiring the redundant `let` dual-write.
>
> **Relation to messages**: this doc is symmetric with [`docs/messages-readthrough-takeover.en.md`](messages-readthrough-takeover.en.md). messages is the case "array-type state, const model already disproven by test"; settings is the case "object-type state, read-through holds but with a specific adaptation surface". Together they prove: **read-through (fetch-fresh) is the only safe invariant for taking over any AppState state**; const local shadowing only happens to work for state that doesn't swap references across await.
>
> **Status**: 🟡 stage-1 pilot (synchronous pure-read function sites, 70) is in the app.js worktree; **the full-suite adaptation is not green yet, not committed**; this plan includes the "three adaptation classes + the standard action per class" proven by test this round, for batch continuation to reuse directly.

---

## 1. Scale (measured)

`settings` lexical references in app.js (recon script `_qr.py`, consistent across both rounds):

| Category | Count | Note |
|---|---|---|
| Total references | ~95 | across about **31 functions (27 sync + 4 async) + top-level** |
| Whole reassignment `settings = {...}` | 2 | boot (L351 area) / s-apply.onclick (L11375 area); **both already carry `AppState.set` dual-write** |
| Property writes `settings.X =` | 12+ | all **mutate the same object reference**; confirmed seam-auto-visible, set-free during collapse |
| Guard read sites (`typeof settings` / `settings &&` / `&& settings`) | 13 | **kept as-is** during takeover (their semantics already test "does the top-level let exist" as the fallback) |

**Key safety precondition (measured this round, decides feasibility)**:
- settings is an **object**; `AppState.register` (L6986 area) holds the same reference; whole reassignment is only 2 sites, both set-syncing the seam.
- in s-apply.onclick (async), `settings = {...}` (L11375) → `AppState.set` (L11427) has **no await-crossing read site between them**; boot area L351→L352 is adjacent. So the seam object is synced before/after any await crossing, and read-through reading the seam never reads a stale object — **it does not hit the messages await-snapshot trap**.

---

## 2. Takeover form: top-level live accessor `__SS()` (frozen selection, with measured comparison)

**Adopted**: after the top-level `let settings` declaration add a function declaration:

```js
function __SS() { return (typeof AppState !== "undefined" && AppState.get && AppState.get("settings")) || settings; }
```

- it references `settings`/`AppState` only at call time (boot-reach-safe, not col-0, does not trip contract locks L3a/L3b); function declarations hoist.
- each call fetches the seam's latest object (when AppState exists); when AppState is missing (harness without app_core) it falls back to the top-level `let settings`.
- read sites `settings.X` → `__SS().X`.

**Why not the inline long expression** (both forms run once this round; this comparison is the frozen decision's basis):

| Adaptation surface | Inline read-through expression (~100 chars per site) | Top-level live accessor `__SS()` |
|---|---|---|
| static needle / slice-marker locks | stretches the marker into a 100-char brittle string (e.g. arc's `if (settings.archiveOn && …)` slice start), one space off = false-red, unmaintainable ❌ | `settings.`→`__SS().` short substitution, needle stays readable ✓ |
| boot behavioral harness setSettings seam-sync | required (form-independent) | required (form-independent) |
| grab-closure / fake-scope harness runtime bridge | zero change (the closure already has `settings` to fall back to) ✓ | inject the `__SS` symbol (new Function formal param / closure `__SS: () => settings`) |

Inline sacrifices "static-lock maintainability" (brittle-needle false-reds are hard to debug, high risk); `__SS()` sacrifices "mechanically-clear runtime bridging" (one-time, low risk). **Freeze on `__SS()`**.

---

## 3. Three adaptation classes + the standard action per class (all proven by test this round)

Running batch1 (`__SS()`, 70 sync read sites) through the full suite turns 14 gates red in quick tier; each root cause classified into three types:

### Type A — BRIDGE: `__SS` symbol missing at runtime
**Symptom**: `ReferenceError: __SS is not defined`.
**Root cause**: a grab-closure harness (`new Function` extracting the production function source into its own closure) or a fake-scope harness has `settings` in its closure/params but not `__SS`.
**Standard action**: add `__SS` at the harness's injection point — add `"__SS"` to `new Function(...,"settings","__SS",...)` and pass `() => settings`; add `__SS: () => settings` to the grab-closure object.
**Known cases**: test_autoresume_lanes / test_contention_lane / test_autocompact_retry / test_early_done_lane / test_owner_binding_jsdom / test_precondense_loopcap / test_compact_link_fold.

### Type B — SEAM: harness setSettings swaps the reference without syncing the seam
**Symptom**: OFF-scenario behavior mismatch (e.g. "autoWriteOn set FALSE but reads TRUE").
**Root cause**: the boot harness's `setSettings` shim does `settings = Object.assign({}, settings, s)` — **swaps the top-level let reference but does not set the seam**; production s-apply always `AppState.set`-dual-writes on reference swap, the harness models it incompletely. Read-through prefers the seam (the object at register time) → reads the stale value.
**Standard action**: add one seam-sync line to the shim: `settings = Object.assign({}, settings, s); if (typeof AppState!=="undefined"&&AppState.set) AppState.set("settings", settings);`.
**Proven**: after adding this line to test_auto_memory's setSettings it returned to rc=0 GREEN (measured this round).
**Known cases**: test_auto_memory / test_stream_intel / test_autorules_dynamic / test_autoresume_floor (per-harness confirmation pending).

### Type C — NEEDLE: static lock pins the production-source text
**Symptom**: an assertion locking "production source contains a certain `settings.X` text/marker" no longer matches (the decoy differential flips red with it).
**Root cause**: the gate locks production-source text via `src.includes("settings.precondenseMax")`-style needles; after takeover it becomes `__SS().precondenseMax`, the old string no longer matches.
**Standard action**: in the needle string replace the taken-over read site `settings.`→`__SS().`; **the decoy differential must stay load-bearing** (the decoy's "bad value" must remain the "not-taken-over / wrong value", not be defeated by the rewrite).
**Known cases**: test_arc_content_system_mount (B1 slice marker) / test_precondense_loopcap (getter defined) / test_contention_lane (T4 decoy) / test_output_ceiling / tools/_autorules_gate.py.

> **Iron rule**: adaptation may only "lock the new fact", never delete an assertion or loosen a check just to go green. All three classes align with the messages doc §5 spirit "update the contract lock to the behavior, not the old shape".

### Boundary — the two kinds of read sites batch 3 does NOT take over (kept as the locked `settings.` text)

After batch 3 routes the read sites on the **regular execution path**, two kinds of read sites **must keep the `settings.` text and must not be taken over to `__SS()`** (otherwise a harness/gate false-reds or production crashes); they are orthogonal to the A/B/C adaptation classes:

1. **Sandbox-extracted bodies**: pure bodies a gate lifts out and runs standalone in a settings-only sandbox via `new Function("settings", …)`. The sandbox injects only the `settings` parameter and has no `__SS`; taking over makes the probe throw `ReferenceError: __SS is not defined`. Known cases: `onTool` in `app_core.js` (`settings.toolRunOpen`, itself the seam assembler), and the migration-extracted body of `test_defaults_version_migrate`.
2. **Static-locked verbatim**: assertions that lock production-source text directly via `src.includes("…settings.X…")` (≠ class C's "change the needle to `__SS()` and keep it load-bearing" — this kind's whole meaning is "this read site must be in `settings.` form", so taking over changes the very fact being locked). Known cases: `test_ledger_mgr_jsdom` (`settings.ledgerShowCards`) / `test_compact_summary_budget_jsdom` S6.3 (`JSON.stringify(settings)` s-setdefault) / `test_sampling_snapshot_wiring` (`JSON.stringify(settings)` reportSampling body + the `store.set("sampling", settings)` adjacent to `reportSampling()`).

> **Decision rule (take over vs keep)**: first ask "is this read site evaluated standalone inside a settings-only sandbox without `__SS`, or locked by a static assertion as the fact 'must be `settings.` form'?" — if so keep the `settings.` text; otherwise (regular execution path, pure runtime read site) take it over to `__SS()`. After retiring the top-level `let settings`, it stays a **read-only fallback alias** used only when the seam is absent (single source of truth = AppState seam, not a dual-write read path), so the sandbox bodies / locked verbatim that reference `settings` go through the lexical alias in production and through the realm-local binding in harnesses — neither dangles.

---

### seam write anti-drift (the regression net after takeover)

After takeover the seam is the source of truth, but a *wholesale lexical write* (`X = new value`) only rebinds the lexical name and does NOT update the seam's snapshot/reference -- it must be followed by a co-located `AppState.set("X", X)` to stay in sync. Method: for every `AppState.register`-ed key (activeId / sessions / maxCtx / lastPromptTokens / lastCacheTokens / messages / settings), scan its wholesale lexical writes and check each one is adjacent to a matching `AppState.set`; an array-type key's *in-place mutation* (push/splice/pop/shift/length=[i]=) keeps the same reference so the seam sees it automatically -- **no set required** (forcing one is redundant dual-write), drift happens only on "wholesale reassignment to a new reference". A `let X = init` declaration line is the pre-register placeholder, not drift. This method is locked by a static gate: `tests/test_seam_writeset_drift.py` (registered in run_tests SUITES) -- S0 locks register-present, S1 locks wholesale-write set-sync, S2 reports array in-place mutations, and a decoy renames one set-sync key to flip the gate red (load-bearing).

## 4. Batched roll-out (per the call: sync pure-read → async read → mutate)

- **Batch 1 (synchronous pure-read function sites)**: app.js worktree 70 `settings.`→`__SS().` done, node --check green. Adaptation = the A/B/C classes above; turned green then commit (`8b35dca`) + baseline tag `-p` (now in the ledger overview). [DONE]; turn them green then commit + baseline tag (name slot in §6).
- **Batch 2 (async read function sites)**: read sites in streamAssistant / unlockPrivate / maybeAutoLearn / s-apply.onclick; read-through naturally avoids the await trap, adaptation same A/B/C. Measured: streamAssistant/maybeAutoLearn synchronous pure-read sites were already covered by batch 1; batch 2 only took over unlockPrivate's privateGateSha guard read site + s-apply.onclick's archiveOn read site; commit (`5093b06`) + baseline tag `-q` (now in the ledger overview). [DONE]the await trap, adaptation same A/B/C.
- **Batch 3 (mutate function read-site unification)**: functions mixing read + mutate — the mutate runs on the fetched same reference `__SS().x = v` (equivalent to the original `settings.x = v`, same object); **never turn a property write into a set of a new value** (see the renderGallery flicker lesson: mutate-on-same-reference keeps the seam auto-visible).
- **Retire the top-level let**: after all read sites are taken over, retire `let settings` (L1609) to a comment; point `__SS()`'s `|| settings` fallback at the seam itself or keep it — per "lexical identifier retired + decoy proves load-bearing".

**Per-batch discipline** (reuse takeover-plan §7): back up `.bak-*` → unique-anchor replacement + assert hit count → `node --check` → matching jsdom gate green → `tools/run_tests.py` full suite ALL GREEN → `git numstat == --ignore-cr-at-eol` → commit -F → baseline tag.

---

## 5. Essential difference vs messages (why settings can continue but messages had to revert)

| | messages | settings |
|---|---|---|
| Shape | high-frequency async array; stream chain wholesale-swaps across await | object; only 2 whole reassignments (already set-synced), all property writes mutate the same reference |
| const local shadowing | **disproven** (reads stale snapshot after await, render crashes) | this trap does not apply |
| read-through | holds (the only safe form) | holds (and can be simplified with a live accessor) |
| adaptation nature | const model **fundamentally infeasible** → revert | read-through **functionally correct**, just a large surface → batched roll-out |

Conclusion: settings takeover is **functionally correct**; the surface is about "volume" (three classes A/B/C, one repeatable action each), not "infeasibility", so roll out in batches with commit+tag per the call, never into a red trunk.

---

## 6. Pre-registered baseline tag name slot (this round, item 3)

- The ledger overview's latest business day = `v-baseline-2026-12-07-o` (the "current latest rollback point" pointer, commit `aacb1b5`).
- Per "ledger-business-day first + same-day letter continuation", the settings read-through takeover (a tag per batch starting batch1) name slot is **pre-registered as `v-baseline-2026-12-07-p`** (continuing `-o`).
- **Batch 1 actually tagged `-p`, batch 2 continued the letter and tagged `-q`, both written into the ledger overview body** (the ledger-tag-parity gate checks that overview-registered tags exist in git — satisfied, S8 real-repo self-boot ALL GREEN). The original 'no tag yet, so not in overview body' wording is updated as the tags landed. Continued-tag-parity gate checks that a tag registered in the overview must really exist in git — registering an un-tagged slot early would false-red); it is only reserved here. Once batch1 is fully ALL GREEN + committed, per convention actually tag `-p` and back-fill the ledger overview (Chinese/English symmetric).

---

## 7. Related

- Sister plan: `docs/messages-readthrough-takeover.en.md` (+ Chinese) — array-type state, const disproven.
- Parent proposal: `docs/appstate-takeover-plan.en.md` (+ Chinese) — settings is one of its stage-2 "retire `let` dual-write by shape" targets.
- Roadmap annotation: `docs/app-module-split-plan.en.md` (+ Chinese) AppState collapse section.
- Seam contract gate: `tests/test_app_core_contract.mjs` (settings register + write-site set-sync locks).
