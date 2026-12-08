# Self-drive: the 5 switches explained — hand it a long task and let go

> English | **[简体中文](self-drive.md)**

The "Self-drive" section in the README is the overview. This page walks through each of the 5 switches by its **in-app UI name, default, when it fires, its options and its fuses**, plus how they relay without fighting. Every UI name and default below is read straight from the settings drawer (`serve/web/i18n.js` copy + the `DEFAULTS` in `serve/web/app.js`).

> One-line principle: the first two (auto-resume after an interruption / after compaction) are on by default and act as a **safety net** — cut off or compacted, it reconnects on its own. The last three are off by default and make it **more proactive** — turn them on to let the AI drive itself forward.

---

## 1. Quick reference

| In-app UI name | Default | When it fires | In short |
|---|---|---|---|
| **Auto-resume after an interruption** | On | A turn is cut off mid-thinking or mid-tool (drop / watchdog / round cap) | Carries on to natural completion; only a hard stop fuses it |
| **Auto-resume after compaction** | On | After a long chat is summarised by compaction | Auto-carries the interrupted unfinished task (a 3 s undo window) |
| **AI auto-drive suggestions** | Off | After each answer offers a "next steps" list | Auto-picks its own suggestions and proceeds — colour is the decision |
| **Auto-resume decision cards** | Off | When the AI shows a multi-option decision card | Auto-adopts the recommended option; while off it pauses on the card for you |
| **Full-auto mode** | Off | In the **true idle** after the self-drive chain extinguishes | Auto-assesses the workspace, plans and keeps going until it sees nothing left |

---

## 2. Switch by switch

### 1. Auto-resume after an interruption (default: on)

**When it fires**: a turn is cut off mid-thinking or mid-tool — typically from a drop, a watchdog restart, or hitting the per-turn tool-call round cap.

**Behaviour**: it auto-carries all the way until the task **naturally finishes** — no manual Continue click.

**Fuse**: only when consecutive auto-resumes hit the **hard stop** (default 24, editable in settings) does it fuse and hand control back to you. This guard exists only to break a true token-burning death-loop — normally the task finishes on its own, and topping out means a possible loop.

> UI names: Auto-resume after an interruption / Auto-resume hard stop (default 24, editable — the hard stop exists only to break a token-burning death-loop).

### 2. Auto-resume after compaction (default: on)

**When it fires**: after a long chat nears its context limit and is auto-summarised into a summary.

**Behaviour**: it auto-carries the interrupted unfinished task; there is a **3 s undo window** you can use to cancel if you would rather not continue.

**When off**: the turn ends naturally and waits for you to press Continue.

### 3. AI auto-drive suggestions (default: off)

**When it fires**: after each answer ends with a "next steps" list.

**Behaviour**: it auto-picks from its own suggestions and keeps going, no clicks needed. Whether a given item auto-runs is decided by its **colour (lane)** —

| Colour | Lane | Auto-runs? |
|---|---|---|
| Green | Recommended | Yes |
| Yellow | Normal | Yes |
| Blue | Your call | No — the AI won't decide for you |
| Red | Not advised | No — never auto-runs |

**Options**: "Recommended only" (default: green only) or "Recommended + normal" (green + yellow).

### 4. Auto-resume decision cards (default: off)

**When it fires**: when the AI lays out a multi-option decision card.

**On**: it auto-adopts the **recommended option** on the card and proceeds — no manual pick.

**Off (default)**: it pauses on the card and waits for you to decide.

### 5. Full-auto mode (default: off)

**When it fires**: in the **true idle** after the self-drive chain extinguishes.

**Behaviour**: it auto-assesses the current workspace, designs a plan and keeps executing until it **judges there is nothing left to do**, then stops.

**A standalone master switch**: you do NOT need to also enable "AI auto-drive suggestions" or "Auto-resume decision cards" to use it alone.

**Fuses**: backed off by **turn / time** fuses (default 500 turns, 2880 minutes = 48 h — whichever hits first takes over), and you can turn it off or press Stop at any time to force-stop.

---

## 3. How they work together: relay, not fight

These 5 do not compete for the same work — they **relay by priority**:

```
A turn ends
      │
      ├─ Cut off?            → [Auto-resume after an interruption] reconnects and finishes it first
      ├─ Compacted to a summary? → [Auto-resume after compaction] carries the interrupted task (both on by default — safety net)
      │
      └─ If the self-drive chain is on:
            ├─ [AI auto-drive suggestions] runs first on the chain (picks the next suggested step)
            │        │
            │        └─ once the chain goes idle (no suggestion left) ↓
            └─ [Full-auto mode] takes over: in true idle it self-assesses, plans and continues until nothing is left
      │
      └─ A multi-option decision card appears → [Auto-resume decision cards] auto-adopts the recommended option (while off, it waits for you)
```

- If all three of "AI auto-drive suggestions", "Auto-resume decision cards" and "Full-auto mode" are on: **the suggestions chain runs first, and full-auto takes over only once that chain goes idle** (relay, no conflict).
- "Full-auto mode" is an **independent** master switch — it works on its own, without the other two self-drive switches.

---

## 4. How to switch them on

| Scenario | Recommendation |
|---|---|
| Everyday, hands-off | Keep defaults (interruption / compaction resume on, rest off) — cut off or compacted, it reconnects itself |
| Make it more proactive | Turn on "AI auto-drive suggestions" and set "Recommended only" — only green auto-runs; blue/red stay yours |
| Batch through decision cards | Turn on "Auto-resume decision cards" to auto-adopt recommended options; for important decisions keep it off and decide yourself |
| Long-task autonomy | Turn on "Full-auto mode" and let it stop only when it sees nothing left; mind its turn/time fuses — you can Stop any time |

> Safety note: "AI auto-drive suggestions" only auto-runs green recommended items by default — blue (your call) and red (not advised) never auto-run; while "Auto-resume decision cards" is off it always stops on the card for you. So even fully on, the key decision points can still come back to you.
