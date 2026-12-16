# Fully-Automatic Real-Time Reinforcement Learning: Capability Evaluation & Gap Disposition

> [简体中文](RL-gap-evaluation.md) | **English**

> A record of one evaluation conclusion and the disposition of two gaps, for future review: Nebula Baize's memory now reinforces in real time, but it is still short of a literal "fully-automatic reinforcement learning" by two real gaps. This round closed one of them; the other is held, by risk, at "read-only note, no votes written".

## Background: the three-layer reinforcement loop

Nebula Baize's memory (the four `.md` cards knowledge / experience / RULES / private + a semantic ledger) self-tunes through a "fold on injection by hotness, archive cold lines" mechanism. "Reinforcement learning" here means one loop:

1. **Reward signal** — score each memory line useful / useless;
2. **Policy update** — fold the votes into a scoring weight that decides whether the line is injected verbatim next time;
3. **Consumption layer** — the score drives BOTH "injection priority" AND "eviction priority".

Physical boundary (no sugarcoating): this is an **online memory learning-to-rank** — it tunes injection/eviction priority and **never trains model weights**. The local, no-fine-tuning architecture is the ceiling.

## Reinforcement signals implemented (as of this doc)

| Signal | Source | Status | Note |
|---|---|---|---|
| Passive recall count | semantic system, automatic | always on | a line hit by the semantic system is counted, time-decayed |
| Human thumbs up/down | master taps on the memory page | manual | strong signal; `memFeedback` `up`/`down` |
| Auto thumbs-up | clean turn end | ON **by default** | every injected line +1 (a proxy signal, not self-eval); capped at 5 per line |
| Auto thumbs-down | turn stopped | OFF by default | a stop ≈ changed direction, not necessarily a bad line, hence opt-in |

The scoring single source of truth is `app_utils._memFbFactor`, with three load-bearing guardrails (differential harness): a human down always overrides all auto-ups; auto-up weight 0.1 << human 0.5 and capped at 5; auto-down floor 0.5 > human-down floor 0.25 (an auto demotion is always gentler than a human one). Private memory is structurally never auto-voted (it never reaches the `_memInject` capture gate).

## Gap A: eviction layer did not consume the reinforcement signal — **CLOSED this round**

**Old state**: `selectColdLines` (the pure selector, app_utils.js) did NOT look at votes when picking cold lines — it only picked "never recalled". So a human thumbs-down could only lower injection priority, never translate into "should be evicted".

**Disposition (per the "strictest AND + never triggers alone" decision)**: a human thumbs-down was upgraded from irrelevant to an **additional necessary condition** for a cold-eviction candidate:

```
cold ⟸ not protected ([fixed]/[钉]/…) AND not hot AND never recalled AND human down (down>0)
```

- 👎 is a **necessary, never sufficient** condition: a line that WAS recalled / is hot / is protected NEVER enters cold even when disliked (harness P4 locks "a 👎 alone never evicts").
- **Auto thumbs-down (adown) is NOT counted for eviction** — only the human signal may feed destructive eviction (harness G2 locks this).
- Net effect is STRICTER and deletes LESS than the old rule: a never-recalled line that no human ever disliked is now KEPT (harness G1 locks the tightening).
- All existing safety is preserved: the `rules` call site returns early (never pruned), private never reaches this store, archiving is not a physical delete (`.cold.md` is restorable + a `pendingCompactionUndo` snapshot), and `memAutoPrune` defaults to false (opt-in).

**Honest caveat**: untracked lines usually have no votes (down=0), so eviction rarely fires in practice — that is the point of the strictest AND, not a bug. For 👎 to actually drive eviction, the prerequisite is that you are willing to thumbs-down memories.

## Gap B: no agent self-evaluation credit assignment — **held at "no votes written" by risk**

**Essential gap**: the current auto thumbs-up is "clean turn end → every injected line this turn +1", driven by turn state (`m.stopped`/`m.error`), NOT by "the agent judged whether this line actually helped". That is:

- the "learner" is strictly still **your hand + a coarse turn-success proxy signal**;
- there is no fine-grained causal credit assignment ("was this line actually used in this task?"), nor any attribution at the memory-combination / sequence level.

**Disposition (the default suggestion was adopted)**: **do NOT implement a self-eval voting loop for now**. Reasons:

1. **Self-reinforcing-bias risk**: an agent that self-scores the lines it happens to use will keep adding points, tending to freeze "what I like using" into "what is useful to you" — an echo chamber;
2. "Did this line help?" is itself an unreliable judgment; noisy self-votes would wash out the genuine 👎 you cast;
3. the truly credible fine-grained signal is **your 👎** — it already overrides every auto-up.

So this gap stays recorded here as a known open item. If it is ever added, defenses against "is self-eval accurate / does it self-reinforce bias" must be designed first, then decided separately.

> **Now expanded into a design draft**: five anti-self-reinforcing-bias defenses (attribution isolation / evidence gating / non-self-referential accumulation / human-always-wins + down permanently excluded / confidence-weighted & reversible) are in the [RL Gap B design draft](RL-gap-B-selfeval-design.en.md).

## Current positioning summary

- "Real-time": ✅ votes/clean-end take effect immediately, no batch.
- "Automatic": 🟡 **weakly automatic** — what is ON by default is a turn-success proxy signal, not self-eval.
- "Fully automatic": ❌ not reached — Gap B is open (Gap A was closed this round).

## Related landing points (for future reference)

- Scoring: `serve/web/app_utils.js` `_memFbFactor` (human/auto split weights + three guardrails).
- Injection: `serve/web/app_utils.js` `_memTier` (each line reads `_memFbFactor`).
- Eviction: `serve/web/app_utils.js` `selectColdLines(lines, usage, win, cap, fbMap)` (this round added `fbMap` + the human-down necessary condition); call site `serve/web/app.js` `pruneColdStore`.
- Auto-vote turn wiring: `serve/web/app.js` `autoVoteInjected` + the closing `if (m){…}` block in `streamAssistant`.
- Harnesses: `tests/test_mem_feedback_autovote.mjs` (guardrail maths + capture gating), `tests/test_autovote_turn.mjs` (auto-vote loop via grab-closure + DECOY), `tests/test_mem_prune_selector.mjs` (eviction consumes the reinforcement signal: P4 never-alone / G1 tightening / G2 auto-down ignored / G3 protection wins).
