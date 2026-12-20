[简体中文](appstate-takeover-plan.md) | **English**

# AppState read-site takeover / retire the `let` dual-write · project proposal

> **One-line goal**: advance the app.js top-level core `let` state from a "dual-write seam" (a `let` lexical binding + `AppState.set` keeping it in step) to a single "AppState truth-source" — read sites switch to `AppState.get(...)`, the redundant `let` dual-write is retired, so view/streaming functions are finally decoupled from app.js's realm-top lexical scope and can be batched out through the seam.
>
> **Proposal status**: ✅ the prerequisite (the seven-step collapse pilots) is complete with a complete, rollback-capable ledger (tags `v-baseline-2026-12-07-g` … `-m`, local-only); ⏳ this proposal is **not yet started** — it is a full notch bigger than the pilots, filed as its own project, started on demand.

---

## 1. Background: the seven-step collapse pilots are complete

`docs/app-module-split-plan.en.md` splits the app.js monolith into three tiers (A pure leaves → `app_calc.js` / B single-store data layer → `app_data.js` / C view via AppState namespace). The C-tier deep-split prerequisite is to gather the scattered top-level state into a single truth-source. For that we first stood up the `window.AppState` seam in `app_core.js` (`register` / `get` / `set` / `has` / `keys`, IIFE + `__core__` idempotency guard).

The owner then decided to **pilot it step by step**, collapsing each core `let` into the seam from smallest to largest reference surface. As of 2026-12-08, **all seven steps have landed** and the core-`let` pool is empty:

| step | let | shape | seam truth-source | set-syncs | gate | baseline tag (local-only) |
|---|---|---|---|---|---|---|
| 1 | `settings` | object (whole swap) | reference | 2 | L15 | `v-baseline-2026-12-07-g` |
| 2 | `messages` | array (in-place mutate needs no set) | reference | 20 | L16 | `-h` |
| 3 | `maxCtx` | scalar number | value snapshot | 2 | L17 | `-i` |
| 4 | `lastPromptTokens` | scalar · shares a let line with a sibling | value snapshot | 5 | L18 | `-j` |
| 5 | `activeId` | scalar string/null · own line | value snapshot | 10 | L19 | `-k` |
| 6 | `lastCacheTokens` | scalar · sibling · cross-line ternary | value snapshot | 4 | L18d flipped + L20 | `-l` |
| 7 | `sessions` | array (in-place mutate needs no set) | reference | 5 | L21 (incl. array-specific L21d) | `-m` |

Every step used **progressive registration dual-write** (see §2), was behaviour-identical throughout, carried an independent commit + independent baseline tag (single-point rollback), and `tools/run_tests.py` reported `REGRESSION: ALL GREEN` each step. The final authoritative HEAD `eec27a9` is frozen into the E/F dual-disk bundles.

---

## 2. What "collecting state (collapse)" is, and what it is for

**Collecting state** = registering each of the scattered top-level global `let` states in app.js into `window.AppState`, a **single truth-source** (the seam), so that "the system's actual current state" has one unified, enumerable, cross-module-readable home — rather than a handful of lexical variables inside this ~50k-line monolith each holding a piece.

**The root problem it solves**: inside a monolith, state and view are **many-to-many coupled** — every view function implicitly reads a top-level `let`, so trying to move a view function out of app.js (into its own module) is nearly impossible: the moment it moves it can no longer reach those `const`/`let` (they don't hoist onto window). This is exactly the "view functions can't be split out" sticking point of split-plan's C tier. Collecting state moves state ownership from "app.js's lexical scope" to "the AppState seam", so state **no longer belongs to app.js** and view functions can be decoupled out.

**Why it splits into "pilot" and "takeover" (a value-vs-cost tradeoff)**:

- **Pilot phase = dual-write, zero risk**: only `register` the truth-source + `set` in sync at the "whole-reference-swap" points, **leaving read sites untouched**. Behaviour is byte-for-byte identical, and every existing jsdom harness (which reads realm-top `let` after booting app.js to make assertions) needs zero change and stays green. This step **removes no lines and changes no behaviour**, but it stands up the "single truth-source" leg — a **necessary foundation**.
- **Takeover phase = change read sites, has risk**: make the read sites also go through `AppState.get(...)` and retire the redundant `let` dual-write. This step is what truly **severs view functions' dependency on app.js's lexical scope** — high payoff — but it **changes read-site semantics** and requires updating every harness that depends on realm-top `let`, a full notch bigger refactor — hence filed as its own proposal, not mixed into the pilots.

**Value already realized (live today, no need to wait for takeover)**:

1. `AppState.keys()` can enumerate all collected state → cross-module / debug / panel read-only access to a unified state graph.
2. Beyond `resolveHelper`, it paves a legal seam for "state flowing across modules" — the next batch of C-tier leaves that read/write shared state, when moved out, is no longer "just moving the dependency elsewhere" but goes through an already-paved seam.
3. The seven collapse steps each carry a gate (L15–L21) locking "truth-source registration + set-sync completeness + array-mutate-no-set + never-col-0-boot-reach" — long-term guardrails in the regression net against state drift.

---

## 3. Current state: the dual-write seam pattern in detail (the starting point of this proposal)

After the pilots, each collected state sits in a **dual-write** state — the same state has two write faces, with the seam as truth-source:

```text
// (a) register the truth-source (boot time, inside the wiring IIFE, typeof guard, never col-0)
window.AppState.register("messages", messages);   // object/array: register the reference; scalar: register a value snapshot placeholder

// (b) set-sync ONLY at the "whole-reference-swap" points so the seam follows the new value (typeof guard, appended same-line after the terminating semicolon)
messages = newArray;   if (typeof AppState !== "undefined" && AppState.set) AppState.set("messages", messages);
```

**Set rules for the three shapes (load-bearing; the gates lock on these)**:

| shape | what `register` snapshots | in-place mutate | whole reassignment `= new value` |
|---|---|---|---|
| object (`settings`) | reference | property change → seam sees it automatically, **no set** | drops the reference → **must set** |
| array (`messages`/`sessions`) | reference | `push/splice/sort` → same reference, **no set** | `= new array` → **must set** |
| scalar (number/string/null) | value snapshot | — (no mutate) | every `= X` → **every site must set** (the seam follows via set) |

**Two robustness iron rules already distilled (must also be honored during takeover)**:

- **typeof guard**: guards are always written `if (typeof AppState !== "undefined" && AppState.set)`, never `if (window.AppState && ...)`. Reason: `test_precondense_*` evals function source via pure-Node `makeScope` where the scope has no `window`, so when the rollback path actually executes, `window` throws `ReferenceError`; `typeof` does not throw on an undeclared identifier, so all three scopes (makeScope / no-window / omit-app_core) short-circuit safely.
- **never col-0 init**: every `register`/`set` line must be indented (hidden inside a runtime guard / function body), never a top-level `const|let|var` initializer — otherwise it boot-reaches at boot time and trips the ~90 harnesses that "only eval app.js without app_core".

---

## 4. Next-phase goal: take over read sites + retire the `let` dual-write

**Target state**: state flows only through AppState; app.js top-level no longer holds these `let` (or keeps only transitional aliases). Read site `settings.x` → `AppState.get("settings").x`; write sites unified through `AppState.set(...)`; the `let` dual-write kept during the pilots for harness compatibility is removed.

**What this step truly unlocks**: view/streaming functions, when moved out of app.js, no longer depend on realm-top lexical scope and can be batched out byte-identical per split-plan's "step 2 onward".

---

## 5. Construction plan (each stage an independent commit + independent baseline tag, single-point rollback)

> **Baseline tag naming slots pre-reserved (owner decision 2026-12-08)**: this proposal's four stages each pre-occupy one `v-baseline-<business-day>-<letter>` tag letter, landed per whatever the ledger-pointer's latest business day is at that time (if stale/conflicting, continue the ledger letter per the existing「遇日期歧义直接续账本字母」convention). **Reserved per-stage to prevent parallel work from grabbing letters and breaking ledger continuity.**

| stage | pre-reserved tag letter (continuing from ledger-pointer latest business day 2026-12-07) | landed status |
|---|---|---|
| Stage 0 (lastCacheTokens takeover pilot) | `v-baseline-2026-12-07-n` | ✅ **landed (2026-12-08)** -- see §5.1 measured result |
| Stage 1 (harness adaptation layer first) | no dedicated tag (`6fe42f5` feature commit; the nearest baseline `-o` points to the pre-takeover rules landing `aacb1b5`, not this takeover itself) | 🟡 **under way (2026-12-08)** -- lastPromptTokens (the same-let-line sister of lastCacheTokens) retires its let dual-write; measured adaptation surface = 11 harnesses (4 boot-real-app.js + 7 fake-scope seam-mock). See §5.2 |
| Stage 2 (batch-retire let dual-write by shape) | `v-baseline-2026-12-07-p/-q/-r` (settings takeover three batches, actually minted, no longer reserved) | 🟡 **in progress (2026-12-08)** -- the first scalar maxCtx (`74ae702`, 36 reads via seam + 2 writes set new-value + register 0) **retired**; `settings` object read-site takeover **all three batches complete** (batch 1 `8b35dca` / tag `-p`: 70 synchronous pure-read sites via `__SS()` seam; batch 2 `5093b06` / tag `-q`: read sites of 4 async read functions via seam; batch 3 `fc775b7` / tag `-r`: regular execution-path read sites unified via seam, retiring the let dual-write with demoted aliases kept). remaining `sessions`/`activeId` pending takeover (sessions = high view-direct-read sites, the only remaining prerequisite before cutting a view cluster). See §5.3 |
| Stage 3 (batch-move view functions through the seam) | no dedicated tag (the originally-reserved `-q` was consumed by Stage-2 settings takeover batch 2 `5093b06`, see §5.3) | ⏳ **not started** (view-function seam batch-move not yet begun; git-log measured: after 12-07 only the linkifyUrls single-leaf boot fix `6ceae32` and the boot-leg drift manifest `b9f0732`, no Stage-3 batch-move commit. Prerequisite = sessions read-site takeover unfinished, see §5.3/§5.4) |

> If a later work line grabs a letter first (e.g. another line lands `-n` first), the four reserved letters shift forward as a group, continuing the ledger sequence; what is reserved is「one tag per stage will be minted」, not the specific letters themselves.

> Reuses existing iron rules: Chinese-bearing front-end files are read/written with the file tool (UTF-8); before editing app.js, back it up to `.bak-*`, apply each edit via an exact anchor asserting hit-count = 1; after editing, `node --check` + run the matching jsdom gate + `tools/run_tests.py` full regression `ALL GREEN`; `git diff --numstat == --ignore-cr-at-eol` (zero eol pollution) before commit.

1. **Stage 0 · try the takeover on one smallest state (low-risk probe)** ✅ **piloted complete (2026-12-08, see §5.1)**: pick the smallest-surface collected scalar `lastCacheTokens` as a "takeover pilot": change its **read sites** one by one to `AppState.get("lastCacheTokens")`, retire that `let` dual-write, run full regression. This measures the biggest unknown -- "does retiring a let break harness assertions?" -- before widening.
§5.1 measured result: the adaptation surface is even smaller than estimated -- 7 production sites (declaration split off the sibling half / register initial value -> literal `0` / 4 write sites -> direct `AppState.set("lastCacheTokens", <new value>)`, incl. one cross-line ternary rewritten as a local block `{ const __nxtCache = …: AppState.get(…); set(…, __nxtCache); }` / 2 read sites -> `AppState.get`) + only 1 harness site (`test_stream_intel.mjs` L87 closure `() => lastCacheTokens` -> `() => AppState.get("lastCacheTokens")`; **because the boot chain already loads `app_core.js`, the seam is natively reachable -- no adaptation layer needed**) + 1 gate flipped (`test_app_core_contract.mjs` L18c/L18d/L20 rewritten to lock "read+write both via seam + lexical identifier retired", incl. a takeover-specific decoy: reverting any one write to the old pilot dual-write form makes the lexical lock trip red). **Key conclusion**: Stage 1's "harness adaptation layer first" is near-zero cost for this state -- harnesses whose boot already loads app_core.js just change one closure; the biggest unknown (retiring a let breaking harness assertions) is proven controllable. Full regression `REGRESSION: ALL GREEN` (subprocess rc=0); `test_stream_intel` measured `12345/6789` running through the seam.

### §5.2 lastPromptTokens takeover measured result (2026-12-08, commit `6fe42f5`, no dedicated baseline tag)
lastPromptTokens is the same-let-line sister of lastCacheTokens, retired the same way per §5.1 (declaration commented out / register initial value 0 / 5 write sites call set(…, new-value) directly / 12 read sites call AppState.get). **Key new finding**: when a read site sits in a `!lastPromptTokens` negation context, `!GET ? a : b` — due to ternary precedence — treats `!(guard)` as the condition and calls AppState.get bare, blowing up with ReferenceError in a realm lacking AppState — so **the GET string must be wrapped in an extra outer pair of parens** (lastCacheTokens was all in `||0` contexts and got lucky, dodging this trap). Measured harness adaptation surface = **11** (4 boot-real-app.js type where readers go straight to the seam; 7 new-Function/AsyncFunction fake-scope type where an AppState seam mock is injected bridging each one's lpt source; inject_guard_parity needs a de-takeover after grabbing the production source — split/join the GET string back to the formal parameter, since the body has two GETs). Gate test_app_core_contract L18 flipped at section level to lock "register 0 + 5 writes + 12 reads + lexical-retire" with a takeover-specific decoy. Full regression ALL GREEN.

### §5.3 maxCtx scalar takeover measured result (2026-12-08, commit `74ae702`, no dedicated baseline tag)
maxCtx is the first **scalar number** under Stage 2 "batch-retire by shape". Before takeover it was progressive-registration dual-write (register snapshot + per-assignment set-sync, lexical let still read/written); after takeover the declaration is commented out / register initial value 0 / 2 write sites call set(…, new-value) directly (__mxEng/_declW) / **36 read sites call AppState.get** (wrapped in an extra outer pair of parens to fix `!GET ?` precedence; counted by occurrence because some lines carry 2 read sites each). number is a value type -> the seam does not follow by live reference, so every write site must explicitly set the new value (no set-sync). Measured harness adaptation surface = **11** (7 boot type get app_core.js added to the boot chain + setMaxCtx goes through the seam; 4 fake-scope type extend the existing mock with a maxCtx branch). Adding the app_core chain to boot harnesses made compact_target/compact_fallback "new chains" -> registered into `_tri_party_baseline.json` in the same commit (T3). Gate test_app_core_contract L17 flipped to lock "register 0 + 2 writes + 36 read count + lexical-retire" with a takeover-specific decoy. Full regression ALL GREEN. **Still not retired**: settings (~150 read sites, the largest adaptation surface) / messages (array: 94 reads + 20 assignments + 8 in-place mutates) / activeId / sessions.

### §5.4 View-cluster cut empirical conclusion (2026-12-21, A2 cut-loss; the conclusion is recorded in split-plan C-tier commit `53ed2b9`; this experiment did not cut its own tag)
The owner approved a trial cut of the C-tier view cluster (a dress-rehearsal of phase 3): move the whole `renderSessions` closure cluster (20 view-render leaves incl. `renderSpark`) byte-identically into a new `view_sessions.js` (loaded adjacent-before app.js in the same realm, mirroring real adjacent `<script>` global-lexical visibility) plus batch-add the boot leg to 186 heterogeneous boot chains; the full golden standard still left 26 FAIL. Four inherent coupling classes, hard-located:
- **(1) Earlier load order changes app.js top-level side-effect ordering** -> behavioral assertion drift (boot survives but got low). Adjacent same-realm only removes `renderSessions is not defined`, not the ordering drift.
- **(2) boot+bootLean eval into the SAME window, each re-adding app_calc once** -> `TOOLCALL_TAG_RE already declared` (the leg-patcher judged duplication by whole-file prefix, crossing chains from different realms; switching to per-statement-boundary dedup still cannot one-shot distinguish same-window multi-chains).
- **(3) The `renderSessions` body reads 8 app.js top-level mutable `let`** (sessions / workspaces / sparkFilter / looseCollapsed / batchMode / sparkSortMode / sparkGroupsCollapsed / batchSel etc.) -> cross-realm TDZ that **needs phase-4/takeover read-point-to-seam collapse to root out**.
- **(4) index_verinject (locks exactly 7 `?v=` stamps; the 8th legitimately overturned) + tri_party baseline** and other cross-file gate coupling.

**Core conclusion (fixes this project's decision rule)**: §1's "seven-step state-collapse pilot closed" is the **double-write** state (the pilot only `register`s + `set-sync` on whole-replace write points; **read points are NOT collapsed**, the `let` lexical bindings still live in app.js's realm). The real precondition for cutting a view cluster is **§4/§5 phase 2 "takeover": by form, also move the read points to go through the seam and retire the redundant `let`** — only after read points are retired does the view function stop reaching for app.js top-level lexical scope and become movable cross-realm without TDZ. So "cut a view cluster" ranks after phase 2: first finish read-point takeover for the relevant states (especially the high-read states views read directly, like `sessions`/`settings`), then cut the cluster. Slimming 252 lines does not offset this precondition debt (change global init order + read-point takeover + realm-ize 186 chains + multi-gate coupling), so this run was an **A2 cut-loss** rolled back to the 52d259d all-green state; the leg-patcher (the per-statement-boundary dedup batch2, now promoted to a reusable `tools/` script + a pure-stdlib unit test registered in run_tests) and the view_sessions experiment are kept as reusable infrastructure for phase 3 once phase 2 is done. Cross-referenced with `docs/app-module-split-plan.md` C-tier progress.

2. **Stage 1 · a harness adaptation layer first (key prerequisite)**: before retiring any `let`, build an in-realm read-site adapter — either change all jsdom harness assertions from reading realm-top `let` (`settings`/`messages`/…) to reading `AppState.get(...)`, or inject an alias `let settings = AppState.get("settings")` bridge after the harness boots. Criterion: each of the existing ~90+ harnesses runs GREEN. **This is the real main cost of the takeover** (the collapse phase only registered, harnesses zero-changed; the takeover phase pays that harness debt).

3. **Stage 2 · batch-retire the `let` dual-write by shape**:
   - Scalars are simplest (no mutate, read sites all become `get`): batch first.
   - Arrays/objects: mutate sites (`push`/property-change) must decide "fetch the reference via the seam then mutate in place" vs "switch to set-new-value", judged per site (mirroring the collapse-phase "mutate-no-set / whole-swap-set" shape differences; no one-size-fits-all).
   - One commit + one tag per batch, rollback between batches.

4. **Stage 3 · batch-move view functions out through the seam**: once read sites are retired, view/streaming functions moving into `app_core.js` (or new modules) go through `AppState.get/set` + `resolveHelper` for pure helpers where needed, each byte-identical, running full regression after each move. Returns to the split-plan C-tier deep-split main line.

---

## 6. Risks and mitigations

| risk | consequence | mitigation |
|---|---|---|
| harnesses assert on realm-top `let` | mass false-reference crashes of jsdom gates after retiring lets | Stage 1 adaptation layer first; Stage 0 single-state probe to size the adaptation surface |
| array mutate switching to set-new-value drifts behaviour | per-tick reference rebuild → render flicker / lost listeners (cf. the `renderGallery` flicker lesson) | array/object mutate keeps "fetch the same reference via the seam, mutate in place"; don't casually switch to set-new |
| cross-line ternary / multi-line expression read-site edits | replace splits the statement | reuse the collapse-phase "exact-unique-anchor per-site replace + hit assertion" method |
| huge read-site counts (`settings` ~150 read sites) | changing all at once concentrates risk | phase by state, within a state batch by module; prioritize low-risk states |
| boot-chain multi-file eval order | app_core not loaded first → seam not ready | reuse the `index.html` load-order lock + IIFE `__core__` idempotency guard |

---

## 7. Acceptance criteria

- Every stage: `node --check` app.js passes → the matching jsdom gate GREEN → `tools/run_tests.py` full regression `REGRESSION: ALL GREEN`.
- Each retiring-`let` takeover change carries a **decoy** (stripping the seam read site must trip red) to prove the seam is load-bearing, not decorative.
- EOL: `git diff --numstat == --ignore-cr-at-eol` equal (zero CRLF/LF pollution).
- Each stage commits + pushes origin/main (0 0 first, then push), and tags a **local** baseline tag (`v-baseline-*` not pushed to origin per convention, backed by the E/F dual-disk bundles).

---

## 8. Related

- The split master plan: `docs/app-module-split-plan.md` (+ `.en.md`) — this document continues its C-tier "AppState state-collapse big-refactor · future roadmap" section (§4–§5), not repeating its leaf-level progress ledger.
- Seam contract gate: `tests/test_app_core_contract.mjs` (L1–L21, incl. collapse steps L15–L21 and their decoys).
- Rollback-point ledger: `Nebula-agent/docs/baseline-tag-archive.md` (+ `.en.md`), latest pointer = `v-baseline-2026-12-07-m` (commit `c706cda`).
- Trigger condition: start this proposal when the owner decides to actually decouple the view layer / needs to move read-write-shared-state view functions out of app.js.
