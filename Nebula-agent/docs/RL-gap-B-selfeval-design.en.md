# RL Gap B: agent self-evaluation credit assignment — design draft (awaiting separate sign-off, NOT implemented)

> [简体中文](RL-gap-B-selfeval-design.md) | **English**

> This file is a **design draft** for the loop "after the agent uses a memory line, it self-judges whether that line actually helped and auto-votes up/down accordingly." It fills in "Gap B" of the RL gap-evaluation doc. Status: **design only, NOT implemented, awaiting the master's separate sign-off**. The single most important constraint is that this self-eval carries a **self-reinforcing-bias** risk, so the heart of this draft is not "how to vote accurately" but "**how to avoid polluting the memory store when it votes wrong**."

## 1. Why do it / why it stays parked now

- **Value**: today's auto thumbs-up is "clean turn end → every injected line this turn +1", driven by a **turn-state proxy signal** (`m.stopped`/`m.error`), not by "was this line actually used in this task". Adding self-eval upgrades the coarse proxy into fine-grained causal credit assignment, approaching "fully automatic".
- **Risk (decided to park)**: an agent scoring memories it happens to use tends to freeze "I like using it" into "it's useful to you" — an echo chamber that self-excites; noisy votes would wash out the genuine thumbs-down the master cast. Hence the default is "read-only attribution, no votes written".

## 2. Design goals & non-goals

**Goals**
- Record the agent's "used / not used" judgment as an **auditable attribution ledger**, read-only first, touching no scoring.
- Pre-wire a **non-polluting** path for a future "enable voting", so that enabling is an independent, one-click-reversible switch.

**Non-goals (explicitly NOT done here)**
- No model-weight training (physical ceiling, same as the gap-evaluation doc).
- No "self-eval vote drives eviction" — the eviction layer is already decided to honor human thumbs-down only (see Gap A closure), so the self-eval signal is **permanently excluded** from `selectColdLines`.

## 3. Existing guardrails (landing points verified, reuse — do not rebuild)

The scoring single source of truth is `app_utils._memFbFactor(fbMap, hash)`; `fbMap[hash]` fields:
- Human: `up` / `down`, weights `MEM_FB_UP_W=0.5`, `MEM_FB_DOWN_W=0.5`, down floor `MEM_FB_DOWN_FLOOR=0.25`.
- Auto: `aup` / `adown`, weights `MEM_FB_AUTO_UP_W=0.1` (5x weaker than human), `MEM_FB_AUTO_DOWN_W=0.2`, down floor `MEM_FB_AUTO_DOWN_FLOOR=0.5`.
- **Load-bearing invariant**: `down>0 → effAup=0` (one human thumbs-down cancels all auto-up credit for that line).

Any self-eval loop, if enabled, must ride these existing guardrails and must NOT write a second scoring scheme.

## 4. Data model: self-eval signal physically separated from human/auto votes

New independent namespace, never merged into `up/down/aup/adown`:

```
memFeedbackSelf[hash] = {
  aid: "used|unused|harmful|unclear",  // self-eval enum, not a score
  conf: 0..1,                          // self-eval confidence
  turn: <session/turn id>,             // attributed to a concrete turn, auditable
  evidence: "cited|copied|absent",     // observable causal evidence (see defense D2), not "I feel"
  at: ts                               // timestamp
}
```

- Does NOT write `memFeedback` (the human/auto vote store).
- Default `memSelfEvalMode = "off"` (off | readonly | vote). **Only `readonly` and `off` may be defaults; `vote` is never a default** and requires explicit enable.

## 5. Anti self-reinforcing-bias: five defenses (the heart of the draft)

Each is load-bearing; a future implementation must ship differential harnesses, and `vote` must not be enabled unless all are in place.

- **D1 attribution isolation (read-only by default)**: self-eval writes only the `memSelfEval*` ledger and by default touches NONE of `_memFbFactor`'s inputs. Under `off`/`readonly` the entire voting chain is lazily inert (five switch touch-points: default + UI control + readback + save fallback + onclick, mirroring the `memAutoPrune` opt-in model).
- **D2 evidence gating (ban "I feel")**: a self thumbs-up requires **observable causal evidence** — whether the memory line's text fragment actually appeared in this turn's context / was cited into the conclusion (`cited`/`copied`), NOT the model's subjective "I think it helped". No evidence → log `unclear`, generate NO up-vote. This is the most fundamental block against self-reinforcement: a vote must hang on an externally checkable trace.
- **D3 non-self-referential accumulation (damped echo chamber)**: self-eval must NOT add points onto a vote it just cast itself. Implementation-wise: a given `hash`'s `aup` accumulation must come from **mutually independent** turn samples, reusing the existing hard cap of 5 per line; `conf` **decays** across repeated self-evals that do not cross a new turn, breaking the "one injection → repeated self-confirmation" self-exciting loop.
- **D4 human always wins + down permanently excluded**: mirror the existing `effAup` invariant — if a `hash` has a human `down>0`, all self up-votes are zeroed (human dislike beats any self-eval). And a **self thumbs-down NEVER enters** `selectColdLines` (Gap A already locks "only human down counts"), so self-eval is **structurally incapable of triggering any destructive eviction**.
- **D5 confidence weighting + auditable rollback**: under `vote`, the effective self up-vote weight = `conf × MEM_FB_AUTO_UP_W` (low confidence auto-shrinks it); every self-eval write goes to an append-only audit trail, with a "clear all self-votes" one-click and a "undo by turn-batch" snapshot.

## 6. Wiring into existing chains (if ever enabled)

- Close-out point: a separate new branch **beside** the existing `autoVoteInjected` + `streamAssistant` close-out `if (m){…}` block; do NOT modify the auto-up body itself.
- Read point: `_memFbFactor` gains only an optional trailing param `selfMap`; it folds `conf×w` into `autoUpF` if and only if `memSelfEvalMode==="vote"`, otherwise it stays byte-for-byte equal to today (guarantees off-state behavior is unchanged).
- Injection point: `_memTier` / `selectColdLines` are **unchanged** — self-eval, in vote mode, only affects injection scoring, and **never** the eviction selection.

## 7. Phased implementation (only after sign-off)

1. **P1 read-only attribution**: land only the `memSelfEval*` ledger + a read-only "self-eval observation" view on the memory page (zero votes, zero scoring impact). Lowest risk; first observe whether self-eval is accurate.
2. **P2 evidence extraction**: implement the objective `cited/copied/absent` decision (scan this turn's context for real references to the memory line's fragment).
3. **P3 vote (needs a second sign-off)**: only when P1/P2 data shows self-votes are **positively correlated** with human votes and bias metrics (see §8) are within threshold, may `vote` be enabled.

## 8. Bias metrics (a ruler is required before enabling)

- **Agreement rate**: overlap between self up-votes and human up-votes (too low → self-eval untrustworthy).
- **Self-excitation index**: after a line gets a self up-vote, does its subsequent self up-vote frequency rise abnormally (rising = echo-chamber signal).
- **Human-override rollback rate**: after enabling vote, the share of cases where the master has to cast a human thumbs-down to "correct" self-eval (high → self-eval is creating pollution).

## 9. Risk & rollback

- No self-eval change ever **physically deletes**; the ledger uses append + reversible snapshots (aligned with the existing destructive-safety model).
- Flipping `memSelfEvalMode` back to `off` makes the whole chain lazily inert; a `vote` batch can be undone wholesale.
- Sensitive categories (rules / private) are **structurally skipped** by self-eval (they never reach the `_memInject` capture gate).

## 10. Open questions (for the master to decide)

1. Should `vote` mode **forever forbid self up-votes from lifting injection priority**, keeping self-eval only as "observation + human reference"? (Default suggestion: **yes** — self-eval stays at most "read-only + evidence extraction"; vote-writing is shelved indefinitely.)
2. How strict should the `cited/copied` evidence decision be? (Default suggestion: **conservative** — only a verbatim citation of the memory line's fragment into this turn's conclusion counts as `cited`.)
3. Does the self-eval ledger go into backups, and is it capped with rolling cleanup? (Default suggestion: go into backups, set a cap but **archive, never delete**.)

## Related landing points (for implementation)

- Scoring: `serve/web/app_utils.js` `_memFbFactor` (guardrail values in §3).
- Auto-vote close-out: `serve/web/app.js` `autoVoteInjected` + the `streamAssistant` close-out block.
- Eviction selection (where self-eval is permanently excluded): `serve/web/app_utils.js` `selectColdLines(lines, usage, win, cap, fbMap)`.
- Harness baseline to extend when implementing: `tests/test_mem_feedback_autovote.mjs`, `tests/test_autovote_turn.mjs`, `tests/test_mem_prune_selector.mjs`.
