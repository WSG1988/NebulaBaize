**简体中文** | English

# app.js Modularization Plan (upgraded)

> Upgrade date: 2026-12-09　Decision basis: app.js measured at 13761 lines / 893 top-level declarations (633 functions + 260 module-level shared state vars);
> the four scripts in index.html are all classic scripts (no type=module) → they share one global realm, and app_utils.js has already proven that "extracting pure functions into a standalone classic script, call sites unchanged" is safe.

## Core ruling: split by "state-coupling degree", not by line count / view

The intuition to "split by view" collides with the most state-coupled functions (view functions read/write messages/settings/stream closures, many-to-many).
The correct boundary groups functions into three tiers by "whether they depend on module-level shared state"; the lower the coupling, the earlier they are extracted.

| Tier | Contents | State coupling | Target file | Risk | Wiring contract |
|---|---|---|---|---|---|
| **A pure leaves** | compact-budget math / CREMATOR three-stage pure functions (dedupe / seal / fold) / pure model predicates | ≈0 (input→output) | `app_calc.js` | low | reuse app_utils pattern: classic script loaded before app.js, call sites unchanged, paired contract gate |
| **B single-store data layer** | spark / promptbook / seedbook / gallery `*Load/*Save/*Toggle` | reads/writes a single persistence object | `app_data.js` | medium | store handle injected as parameter, never a bare global reference |
| **C views / panels / streaming** | render(65) / stream / session / drawer / modal | reads/writes multiple state, many-to-many | app_chat / app_settings / app_gallery_view … | high | requires first collecting shared state into a `window.AppState` namespace + app_core wiring + jsdom harness switched to sequential multi-file eval |

## Load order (evolving per stage; each stage is a valid frontend)

```
i18n.js → app_utils.js → [app_calc.js] → [app_data.js] → app.js
```

## Three-stage roadmap

- **Stage 1 (complete · Tier A-strong)**: after AST scanning we established there are only **3** truly state-decoupled (input→output), byte-identical-movable pure leaves — `estMsgChars` / `modelCompareKey` / `modelSameWeights`; the real net reduction is **~27 lines** of app.js (not the originally-estimated 1200–1500; the compact-budget group + the CREMATOR three functions depend on the `let maxCtx`/`settings` mutable globals and, per the plan discipline, belong to Tier B and stay put). They were moved into `app_calc.js` with a byte-identical verbatim hard-proof + a contract gate + full regression ALL GREEN. Note: the original "without changing how any jsdom test boots" was **falsified by experiment** — the moment Tier-A was extracted, tests that boot `app.js` hit `ReferenceError`, so 7 affected tests had to be wired to load `app_calc.js` (three boot modes: concat / inject / merged-source-extract).
- **Stage 2 (Tier B)**: single-store data layer into `app_data.js`, store handles parameterized.
- **Stage 3 (Tier C)**: split views only after establishing the AppState namespace + app_core wiring contract; the 190 jsdom harnesses get a one-time switch to multi-file boot.

## Stage 1 execution result (2026-12-05, commit 0e6649e / tag v-baseline-2026-12-05-a)

- **Truly state-decoupled pure leaves = 3**: `estMsgChars` (the char estimator for the compact budget), `modelCompareKey` + `modelSameWeights` (the model “same-weights” predicate pair; they reference each other, so they must be co-located). Real byte-identical check: 659 / 213 / 303 bytes, exactly equal to the pre-move backup.
- **The falsified plan assumption**: the original “Stage 1 nets 1200–1500 lines + ≈0 coupling” was too optimistic. AST scanning (brace-balance for exact line spans over a tokenizer that skips comments/strings/templates/regex + collecting referenced top-level names in each body) showed the compact-budget group (`compactReqBudgetChars`/`compactChunkMaxTokens`/`computeTailBudgetChars`/`_compactInjectTok`/`autoCompactThreshold`) depends on the `let maxCtx`(L3644)/`let settings`(L1501) mutable globals, and the CREMATOR trio (`dedupeIdenticalToolResults`/`foldStaleToolResults`/`sealFruitlessSearches`) depends on settings + cross-function helpers — none byte-identical-movable, so they fall into Tier B (which needs the parameter-injection pattern).
- **Boot wiring correction (the real cause of the earlier repeated interruptions)**: after moving a boot-time-called pure function, any test that boots by inline-concatenating `app_utils.js + app.js` or by injecting index.html script markers hits `ReferenceError` when its runtime path reaches the moved function. This round wired 7 of them: `test_model_dot_norm` (merge app.js+app_calc.js then extract), `test_compact_resume_guard`/`test_compact_resume.js` (add `inject("app_calc.js",...)`), `test_precondense_loopcap`/`test_inject_positive_jsdom`/`test_compact_fallback_jsdom`/`test_stream_intel.mjs` (splice app_calc between app_utils and app.js in the concat string).
- **Wiring**: `index.html` load order `i18n → app_utils → app_calc → app` (classic scripts share the global realm; call sites not renamed). New contract gate `test_app_calc_contract.mjs` (load-order lock + export set + app.js no-redefine + co-located pair + 3 decoys proving every lock load-bearing) registered into `tools/run_tests.py` SUITES.
- **Wrap-up hard proof**: full regression `REGRESSION: ALL GREEN` (RC=0, incl. the app_calc contract gate); `node --check` passes; `git numstat == --ignore-cr-at-eol` zero line-ending pollution. The real value of this stage is not the line reduction but establishing `app_calc.js` as a legitimate, regression-green, rollback-capable Tier-A starting point.

## Stage 3 (Tier C) progress (2026-12-05 to 12-06, AppState seam at commit 48e35c3 + three view leaves, tags -c/-d)

The Tier-C precondition gate is built and real extraction has begun, driven by the "0-reference start -> per-candidate read -> byte-identical carry" discipline:

- **AppState seam (precondition, established)**: a new `app_core.js` establishes the `window.AppState` assembly namespace (`register` never clobbers an existing slot / `get` / `set` / `has` / `keys`, IIFE + `__core__` idempotent guard so boot harnesses re-eval does not reset collected state). `index.html` load order evolves to `i18n -> app_utils -> app_calc -> app_data -> app_core -> app` (all classic scripts sharing one realm). Contract gate `test_app_core_contract.mjs` (load-order lock L1 + namespace/assembler-API lock L2 + app.js does not re-declare AppState L3 + currently 0 AppState refs / no col-0 assembly init L4 + classic script L5…, each with decoys). The seam's HEAD `48e35c3` = **tag `v-baseline-2026-12-05-c`** (local only).
- **First REAL view leaf `isCE`** (the contenteditable-family guard predicate, the very thing the recorded global-shortcut rule says every key handler MUST honour): moved byte-identical out of app.js onto app_core top level; app.js's 6 call sites resolve through the shared realm. Commit `06041e7` = **tag `v-baseline-2026-12-05-d`** (a dedicated tag freezing the first-cut substantive point, local only). Gate +L5 (byte-exact + RUN behaviour + double decoy).
- **Second leaf `renderEditAttachments`** (the edit-modal attachment chip-box renderer): same mechanism. Commit `8c2972e`. Gate +L6.
- **Third leaf `makeDraggableCard`** (the modal drag-handle binder, the **first DOM-interaction / event-binding** view leaf): same mechanism, deepening the "view functions carried by app_core" precedent from pure renderers into event binding. Commit `84d3e1e`. Gate +L7 (a RUN fake-DOM probe asserting the draggable class is added and mousedown/mousemove/mouseup are bound).
- **Wiring mechanism (experimentally established; the recurring Tier-C pain point)**: all three leaves are `function` declarations, and a SLOPPY top-level function declaration **hoists onto the realm global and is lexically visible across evals**, so any test whose boot path reaches them only needs `app_core.js` concatenated into its boot eval. The single exception: app.js is top-level `"use strict"` — concatenating app_core and app.js into ONE eval makes the whole program strict, and in a strict eval a top-level function does **not hoist onto window**; so a test that asserts `window.isCE` exists (`test_question_key_contenteditable.mjs`) MUST **eval in two steps** (first a separate SLOPPY eval of app_core to put isCE on window, then eval app.js), and its original static lock that grepped app.js source was **legitimately retargeted to grep app_core.js** (the move overturns the old location shape; the lock pins the FACT "isCE is a real function"). `makeDraggableCard` has 0 test-tree references and its handler is not on the boot chain, so the third cut needs **0 wiring** (confirmed RED=0 by a full suite run).
- **Per-candidate read discipline (load-bearing)**: the data-driven ext=0 scan (ext = module-global names read in the body, minus params minus names declared anywhere inside; NO property-key stripping, so a real dependency is never under-reported) yields candidates, then **each body is read to verify** — the scanner's property-key-as-local heuristic FALSELY reports ext=0 for `renderTotals` (which reads the module-global `const fmt`) and for `buildRequestCurl` (a `typeof API_KEY`/`location` grey area); neither is a true leaf, so both stay in app.js awaiting the AppState seam to carry their state, not force-moved.
- **Wrap-up hard proof**: after each cut, full regression `REGRESSION: ALL GREEN` (incl. APP_CORE_CONTRACT L1-L7); `git numstat == --ignore-cr-at-eol` zero line-ending pollution (incl. i/-text test files rebuilt from their HEAD blob bytes); commit + push origin/main at 0 0. Tier C's real value is establishing "view functions are carried by app_core, call sites resolved through the shared classic-script realm" as a legitimate, regression-green, per-item-rollback precedent — the three leaves each have an independent commit and roll back individually.

## Per-stage discipline (reuses existing iron rules)

1. Before editing app.js, back up `app.js.bak-<topic>`.
2. Every candidate must pass AST-level scanning: brace-balance for exact line span → collect module-global names referenced in the body → only those with empty external-deps (or referencing only members inside the to-be-moved set) qualify as safe leaves; anything depending on DOM/runtime state stays put, not force-moved.
3. After extraction, do a byte-identical verbatim comparison against the original as hard proof of equivalent migration.
4. Call sites are never renamed.
5. Add a contract gate for the new module (exported set is the source of truth, modeled on `test_app_utils_contract.mjs`) and register it into `tools/run_tests.py` SUITES.
6. Wrap-up: node --check → the corresponding jsdom gate → full run_tests.py ALL GREEN → git numstat==--ignore-cr-at-eol (zero line-ending pollution) → commit -F.
7. app.js / app_calc.js are written back as CRLF uniformly.
