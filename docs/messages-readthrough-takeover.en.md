**English** | [简体中文](messages-readthrough-takeover.md)

# messages Read-Through Takeover Plan (with the const local-shadow model disproven)

> **One-line goal**: advance the array-type core state `messages` from "dual-write seam (`let messages` lexical binding + set-follow on whole-reference swaps)" to "AppState single source of truth" — read sites switch to **fetching fresh** via `AppState.get("messages")`, retiring the redundant `let` dual-write.
>
> **Core value of this doc**: it records a **real refutation** on 2026-12-08 — the seemingly-clean takeover method "per-function `const messages = AppState.get(...)` local shadow" **does not hold at all for messages**. Whoever picks up messages (or any high-frequency async array state) takeover should **adopt the read-through method below directly and never re-step on the const-shadow trap**.
>
> **Status**: ⏳ takeover **not yet started** (this round completed recon + const-model refutation + method finalization only). It continues [`docs/appstate-takeover-plan.md`](appstate-takeover-plan.en.md) stage 2 "retire `let` dual-write by shape", specifically the messages item.

---

## 1. Scale (measured, not estimated)

Distribution of `messages` lexical references in app.js:

| Category | Count | Note |
|---|---|---|
| Total references | 122 | spread across **49 functions** |
| Whole-array reassignment `messages = newArray` | 20 | drops old reference; already `AppState.set`-dual-written during the collapse phase |
| In-place mutate `push/splice/pop/shift/unshift/length=` | 8 | **keeps the same array reference**; confirmed set-free during collapse |
| Harness-side `new Function` with a messages formal param | **0** | key: all messages references live on the boot real-app.js side (35 boot harnesses reference it) |

The seven-step collapse pilot (takeover-plan §1) already registered messages + set-synced all 20 whole-reassignments; the `let messages` (L1635) binding remains and read/write behavior is byte-for-byte unchanged. This doc advances "take over read sites, retire the `let`".

---

## 2. The const local-shadow model — three rounds of refutation + bisection proof (run this round)

**The method tried**: inject `const messages = AppState.get("messages");` at the top of every function containing a messages reference, letting a local `const` shadow the top-level `let`, so all existing `messages.xxx` reads/writes inside the function body automatically point at the seam. The premise was "boot harnesses auto-compat because AppState (registered with the same array reference) exists in their realm, zero adaptation."

**Three rounds of refutation (each round actually run, not deduced)**:

1. **Bare `AppState.get` crashes harnesses missing app_core.** After 38 injections node --check was green, but harnesses that concatenate only `i18n + app_utils + app_calc + app.js` and do **not** load `app_core.js` (two classes: 61 load app_core / a minority don't — e.g. `test_thinking.mjs`/`test_nebula.mjs`) threw `ReferenceError: AppState is not defined` at eval time.
   - *Fix*: wrap the injected line in the same guard the existing 130 seam calls use — `(typeof AppState !== "undefined" && AppState.get) ? AppState.get("messages") : <fallback>` — and add a top-level live alias `var __msgBox = { get value(){ return messages; } };` (getter captures the top-level let, follows reassignment) as the AppState-missing fallback. **The contract gate L3a/L3b separately found**: writing the word "AppState" in the top-level alias line's comment trips the "no col-0 const/let/var + AppState boot-reach line" lock, so that word must be removed.

2. **`const` collides with whole-array reassignment.** In functions containing `messages = newArray`, the injected `const messages` turns the existing "whole reassignment" into "assignment to a const", throwing at runtime `TypeError: Assignment to constant variable` (really triggered by test_edit_resend).
   - *Fix*: revoke the injection for every function whose body contains a whole reassignment (removed 7). They already self-consistently "read the top-level let + set the seam".

3. **The async const entry-snapshot goes stale.** After injecting `const messages = AppState.get(...)` into `async function streamAssistant` and others, after an `await` the top-level `let messages` had already been wholesale-reassigned elsewhere to a new array, but the const local still pointed at the **old array** — the render chain `updateAssistant→paintBubble` got misaligned messages, the bubble had no child element, throwing `TypeError: Cannot read properties of null (reading 'firstElementChild')`.
   - *Fix*: revoke the injection for every function whose body contains `await` (removed 10).

**Bisection proof (decisive evidence)**: after revoking the await / whole-assignment injections, 21 "pure synchronous read" functions remained, still crashing. Bisection:

| Injection subset | Crashes stream_done on its own |
|---|---|
| half1 (10 injections) | no |
| half2 (11 injections) | no |
| only the `__msgBox` alias (0 injections) | no |
| clean HEAD baseline | no |
| **all 21 injections together** | **yes** |

**Root cause**: `messages` is densely read/written across the stream/compact **async render chain** and is wholesale-reassigned across `await`. `const messages = AppState.get()` is an "array snapshot captured at function entry"; after an `await` the top-level let has been swapped for a new array while the const local still points at the old one → render ordering desyncs. **const local shadowing is fundamentally wrong for a high-frequency async array**, regardless of whether the function itself contains `await` — it triggers as long as it sits in the async render callback chain. So, per the global rule "stop carrying over a failed conclusion, go back to real evidence", this round the messages takeover was **safely reverted to clean HEAD** (not letting a design that crashes 90+ harnesses + the real render chain into the trunk), with the full regression suite confirming 0 FAIL.

---

## 3. The correct method: read-through (fetch fresh at each read site)

**Principle**: at every messages **read site**, replace the identifier `messages` in place with an expression that **fetches the seam's latest reference fresh on each evaluation**; do **no function-level const local shadow** at all. That way await crossings, nested callbacks, and async renders always get the current authoritative array.

**Standard single-read-site replacement** (reusing the collapse-era typeof-guard iron rule):

```js
// old (reads the top-level let)
const last = messages[messages.length - 1];

// new (read-through the seam's latest reference; harnesses missing app_core fall back to the top-level let alias)
const __ms = (typeof AppState !== "undefined" && AppState.get && AppState.get("messages")) || __msgBox.value;
const last = __ms[__ms.length - 1];
```

- **Must add outermost parentheses** (takeover-plan §5.2 measured trap: `!GET ? a : b` makes the ternary precedence treat a bare `AppState.get` as the condition and crash `ReferenceError` in a realm without AppState).
- **Fallback source `__msgBox.value`**: a top-level `var __msgBox = { get value(){ return messages; } };` (live getter alias, captures the top-level let, follows reassignment), used only by "harnesses that don't load app_core"; on the real page AppState is always present and the fallback isn't taken.
- **`|| __msgBox.value` rather than a ternary**: covers the boot window "AppState defined but messages not yet registered" (get returning undefined also falls back). An empty array `[]` is truthy and does not fall back — correct.

**Write sites untouched** (reuse the collapse method): the 20 whole reassignments already carry `AppState.set` dual-write; the 8 in-place mutates keep the same reference so the seam auto-sees them. Takeover changes only the **read sites**.

**Per-function strategy** (batched by the 49-function distribution from §1 recon):

- **Synchronous pure-read functions** (the most, lowest risk) first — all reads are in synchronous code, swap each `messages` read site for a read-through expression.
- **Async read functions** (streamAssistant, etc.) next — the read-through expression naturally sidesteps the await-snapshot trap (re-reads every time), which is read-through's core advantage over const.
- **Mutate functions**: to keep "seam reference is truth", `__ms.push(...)` from a read-through is equivalent to the original `messages.push(...)` (same array); if a function body mixes read + mutate, unify on the read-through `__ms` and **never turn a mutate into a set of a new value** (see the renderGallery flicker lesson).

**Retiring the top-level let**: after all 49 functions' read sites are taken over, retire `let messages` (L1635) to a comment; the `__msgBox` getter's `return messages` becomes `return AppState.get("messages")` or stays as the fallback — handled per the takeover-plan "lexical identifier retired + decoy proves load-bearing" standard.

---

## 4. Shape differences vs settings / scalars (why they can use a simpler form)

| State | Shape | await-cross reference-swap risk | Takeover form that works |
|---|---|---|---|
| `messages` / `sessions` | high-frequency async array (stream chain wholesale-swaps across await) | **high** | read-through fetch-fresh only; **const shadow forbidden** |
| `settings` | object, only 2 whole reassignments (boot/s-apply), all property writes mutate the same reference | low | read-through holds, and a module-level accessor `_S()` can simplify it (re-reads the seam object each time, gets the latest across await too) |
| scalars `maxCtx`/`activeId`/`lastPromptTokens`/`lastCacheTokens` | number/string/null value snapshot | — | read-through holds (takeover-plan §5.1/§5.2/§5.3 all measured GREEN) |

**Key point**: const shadowing only happens to work for "low-frequency state that doesn't swap references across await" (scalars, and settings because whole reassignment is rare); for high-frequency async arrays like messages it **must crash**. Using read-through uniformly covers every shape and is the only safe invariant.

---

## 5. Roll-out discipline & acceptance (reuse takeover-plan §7)

- Back up `.bak-*` before editing app.js; replace read sites with **precise unique anchors** + assert hit counts; write back with real line endings (app.js = CRLF).
- One commit + one baseline tag per batch (sync-pure-read / async-read / mutate) (local only, not pushed; E/F dual-drive bundle as backstop), each batch independently rollback-able.
- Each batch: `node --check` → matching jsdom gate GREEN → `tools/run_tests.py` full suite `REGRESSION: ALL GREEN` → `git diff --numstat == --ignore-cr-at-eol` zero line-ending pollution → commit -F (UTF-8 file).
- Gate: `tests/test_app_core_contract.mjs` messages-takeover section locks "register kept + 20 write set-syncs intact + read sites go through seam read-through + lexical identifier retired + never col-0 boot-reach", with a **decoy** (writing any read site back to const-shadow or bare let should turn it red) proving the seam is load-bearing.
- **Expected adaptation surface**: all harness references to messages are on the boot real-app.js side (0 `new Function`-injected), so after read-through the boot harnesses auto-compat (AppState registered with the same array reference in-realm), and the cost should be far below maxCtx's 11 (see takeover-plan §5.3).

---

## 6. Related

- Parent proposal: `docs/appstate-takeover-plan.en.md` (+ Chinese) — this doc is the **dedicated plan + refutation record** for the messages item of its stage 2.
- Roadmap annotation: `docs/app-module-split-plan.en.md` (+ Chinese) AppState collapse section now carries a "const local-shadow disproven" quote block.
- Seam contract gate: `tests/test_app_core_contract.mjs` (messages register/set-sync lock currently the collapse L16; upgraded after takeover).
- Rollback-point ledger: `Nebula-agent/docs/baseline-tag-archive.en.md` (+ Chinese).
