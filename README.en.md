# 星云白泽 · Nebula Baize
[![License: AGPL-3.0-only](https://img.shields.io/badge/License-AGPL--3.0--only-blue.svg)](LICENSE) [![Sponsor](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-pink.svg)](https://github.com/sponsors/WSG1988) [![ledger-tag](https://github.com/WSG1988/NebulaBaize/actions/workflows/ledger-tag.yml/badge.svg)](https://github.com/WSG1988/NebulaBaize/actions/workflows/ledger-tag.yml) [![tag-named-date](https://github.com/WSG1988/NebulaBaize/actions/workflows/tag-named-date.yml/badge.svg)](https://github.com/WSG1988/NebulaBaize/actions/workflows/tag-named-date.yml) [![Release](https://img.shields.io/badge/release-v0.1.5.3-2ea44f.svg)](https://github.com/WSG1988/NebulaBaize/releases/tag/v0.1.5.3)
> A local agent that **actually remembers you** — it carries your preferences and conventions
> across sessions, learns from its own tasks, resumes when interrupted, runs entirely on your
> own machine, and reasons in your native language.
>
> The application layer (gateway / runtime / skills / memory / web UI) is original work by
> **时空象容**, **powered by Strata** inference engine underneath.

**Author:** 时空象容

> Language / 语言：[简体中文](README.md)（仓库默认 default） | **English**（对照译）
>
> ℹ️ GitHub renders only the bare-name `README.md` for every visitor and does **not** auto-switch by browser language. This file is the English counterpart reached via the link above; the Chinese default is the linked `README.md`.

---

## Documentation index

- **[docs/self-drive.en.md](docs/self-drive.en.md)** — the 5 self-drive switches explained (UI name / default / when it fires / fuses)
- **[docs/MEMORY-GUIDE.en.md](docs/MEMORY-GUIDE.en.md)** — how memory & experience get smarter with use (the three stores’ lifecycle and curation, incl. CREMATOR (惜字炉) reversible context folding)
- **[docs/long-running-commands.en.md](docs/long-running-commands.en.md)** — long jobs (builds / huge downloads): single-source timeout linkage (tune one place, mcp.timeout_s) + the detached-launch & poll-the-log pattern

## Why it is different

Most agents get **amnesia** the moment you open a new window. Nebula Baize bakes "remembering you"
into its architecture — this is its most essential difference from the field:

- **Cross-session memory that you own.** Your preferences, file layout, build commands and past
  pitfalls settle into three independent, auditable, one-click-undoable stores, auto-injected into
  the next conversation — not in a cloud black box, but on your own disk.
- **It learns on its own.** After each task it distills reusable rules/knowledge/experience, proposes
  them for review, and once confirmed they take effect long-term.
- **Resumes when interrupted.** Long tasks carry a visualized plan; after a break it detects the real
  remaining work and picks it up, instead of starting over.
- **Local-first, native-language reasoning.** Files, commands and conversations stay on your machine,
  you pick any model, and its chain-of-thought is in Chinese — a real differentiator for you and for
  Chinese-speaking users.

> In one line: **it is not just a window that answers questions — it is a local assistant that
understands you better over time and belongs entirely to you.**

## Self-drive: hand it a long task and let it keep going

It need not wait for a click at every step. The settings drawer exposes 5 switches that you can mix freely — they **relay to one another and never fight**:

- **Auto-resume after an interruption** (on by default): when a turn is cut off mid-thinking or mid-tool (drop / watchdog / round cap), it auto-carries all the way until the task naturally finishes — no manual Continue click. Only at a hard stop (default 24, editable) does it fuse and hand back, guarding against a true token-burning loop.
- **Auto-resume after compaction** (on by default): once a long chat nears its limit and is auto-summarised, it picks up and finishes the interrupted unfinished task (a 3 s undo window).
- **AI auto-drive suggestions** (off by default): after each answer it auto-picks from its own "next steps" and keeps going — green = recommended and yellow = normal auto-run; blue = your call and red = not advised never auto-run.
- **Auto-resume decision cards** (off by default): when it lays out a multi-option decision card, it auto-adopts the recommended option and proceeds; while off it stops on the card and waits for you.
- **Full-auto mode** (off by default): in the **true idle** after the self-drive chain extinguishes, it auto-assesses the workspace, designs a plan and keeps executing until it judges there is nothing left to do. It is a **standalone master switch** — you do NOT need the others on; if all are on, the suggestion chain runs first and full-auto only takes over once that chain goes idle (relay, no conflict). Two fuses (turn cap / time cap, default 500 turns, 48 h) back it off, and you can turn it off or press Stop at any time.

> The default mix is already "safe": cut off or compacted, it reconnects on its own; switch on the last three only if you want it more proactive.

> 📖 For each switch’s UI name, default, when it fires and its fuses, see the detailed guide at [docs/self-drive.en.md](docs/self-drive.en.md).

## Architecture

A one-line picture of "what this repo ships" vs "what it runs on top of":

```
+----------------------------------------------------------------+
|  Nebula Baize / 星云白泽  (THIS repository)                    |   <- original application layer
|  gateway / runtime / skills / scheduler / memory / tools       |      (AGPL-3.0, (c) 2026 时空象容)
|  web frontend (serve/web)                                      |
+----------------------------------------------------------------+
                                |
                 --url (HTTP / OpenAI-compatible)
                                |
                                v
+----------------------------------------------------------------+
|  Strata inference engine  (runtime prerequisite, NOT bundled)  |   <- runtime dep
|  native backend: src / include / metal / sycl / third_party    |      (separately licensed by its authors)
+----------------------------------------------------------------+
```

The arrow `--url` is the *only* link between the two. This repository = the top box only.

### An architectural trade-off: why MCP, rather than an either/or with CLI/API

A common argument is "CLI is cheaper than MCP." 星云白泽's answer: **use all three, each where it's strongest** — MCP is the standard tool layer, the `shell` tool is itself a full CLI channel (git / python / pipes run directly), and external services can hit an API straight. That is exactly the hybrid shape the 2026 reports recommend.

Lay out the shortfalls MCP is often criticized for, then check whether they actually bite here:

| Common concern | Measured in 星云 | Verdict |
|---|---|---|
| Tool schema eats context (e.g. one MCP's 93 tools ≈55K tokens) | the 43 tools advertised to the model ≈ **4.3K tokens**, only **~3.3%** of a 131K window | nothing left to save, not a bottleneck |
| stdio resident-process overhead | change an MCP tool and a panel reload swaps the subprocess — **no gateway restart** | the cost buys live reload + process isolation |
| many servers, tool bloat, unpredictable behavior | 308 regression checks (jsdom gates + Python) + tagged rollback points lock the tool surface | stability is already locked; ripping it out for CLI is net-negative |

In short: **the few context tokens a pure-CLI setup saves don't outweigh losing live reload, ecosystem discovery, and audit-reversible tooling.** 星云 already sits on the optimal hybrid point.

> **Data source**: the numbers above come from a re-runnable probe script, [`Nebula-agent/tools/tool_count_probe.py`](Nebula-agent/tools/tool_count_probe.py) — it boots every MCP server through the gateway's own `Executor` and counts them (43 = 42 MCP tools + 1 synthetic `recall_tool_log`); the token figure is a mixed-encoding estimate. **The tool count floats up or down as the registry changes** — run the script once to refresh the snapshot.
>
> **Data source for the version and the rollback point**: the current release point is [`v0.1.5.3`](https://github.com/WSG1988/NebulaBaize/releases/tag/v0.1.5.3) -- a patch version bump over `v0.1.5.2`, the previous release point that has a complete CHANGELOG entry and a full re-verification record (CHANGELOG `[0.1.5.2] - 2026-12-19`, commit `5179872`); the top-left version number and the front-end fallback are synced, on top of accumulated changes such as cross-workspace recall auto-cutting the injected count by relevance, a new recall-cap field in the sampling drawer, and the sessions read-site takeover batch-1. The full change list lives in [`CHANGELOG.md`](CHANGELOG.md) under the `[0.1.5.3] - 2026-12-20` section; the most recent release point carrying a full regression re-verification record is `v0.1.5.2` (`tools/run_tests.py --full` **418 PASS / 0 FAIL**, post-green hook `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`). It stays consistent with the rollback-point ledger [`Nebula-agent/docs/baseline-tag-archive.en.md`](Nebula-agent/docs/baseline-tag-archive.en.md); release points are pushed to the remote per convention and additionally covered by the E·F dual-drive bundles. The difference between a release point and a baseline point (naming, whether pushed to the remote) is spelled out in that ledger.

---

## What this is

星云白泽 (Nebula Baize) is the **original application layer** of this project: the agent gateway,
runtime, skills, scheduling, memory subsystem, tools, and the web frontend. This code was authored
for Nebula Baize and is what this repository ships.

It is **not** the inference engine. At runtime it connects to a separately-installed
**Strata** engine over a network endpoint (`--url http://127.0.0.1:8080/v1`). The Strata engine
and its native backend are **not bundled** in this release — they are a runtime prerequisite you
supply yourself.

## Features

A local-first agent you run entirely on your own machine, with the model of your choice:

- **Local-first gateway + agent loop.** An OpenAI-compatible gateway (`runtime/`) runs the full
  tool-calling agent loop locally. Your files, commands, and conversations stay on your machine.
- **Works with any model.** Point it at the local **Strata** engine (incl. vision), or any
  OpenAI-compatible cloud endpoint you add from the web UI (keys stay local and never reach the
  remote — see [Model API-key hosting](#security-model-api-keys-never-reach-the-remote) — applied
  live without a restart). Cloud models get the same local tools as long as they support function-calling.
- **~39 local tools over MCP.** File, shell, browser, web search, scheduling, memory, skill
  registry, and more — all executed locally, not in a cloud sandbox.
- **CREMATOR (惜字炉, "cherished-words furnace"): reversible context folding.** During long sessions it
  "burns but keeps a copy" of the history sent back to the model — three layers, each doing one job: identical
  repeated tool results get de-duplicated (**ink-saving / 省墨**, default bar 384 B, tunable 64–8192); runs of
  ≥2 fruitless searches/recalls get sealed into a single line (**dud-fold / 哑火折**, first & last kept verbatim);
  and old tool results a later turn has already read — now useless for the next step — get folded to a one-line
  receipt (**the recall-ledger / 回春账**). Every folded original lands in a **restorable ledger** (the body can be
  fetched back by `ledger#id`; the ledger rotates at an 8 MB cap). On by default, zero configuration — it saves
  opportunistically when duplicates occur naturally, and never manufactures duplicates just to save; the context-
  usage panel shows the running net saving.
- **A web UI, no framework.** The frontend (`serve/web/`) is plain HTML/JS with no external
  network dependencies; served straight from the gateway at `http://127.0.0.1:8099`.
- **Skills & self-extending tooling.** Add MCP servers / skills and let the agent propose new
  ones; everything is registered, audited, and reversible.
- **Memory that compounds.** The more you use it, the better it fits your workflow — see
  [How it gets smarter with use](#how-it-gets-smarter-with-use) below, and the
  [full memory & experience guide](docs/MEMORY-GUIDE.en.md) for the mechanism.
- **Self-healing launcher.** One double-click starts a gateway watchdog that keeps port 8099 up
  (crash-restart loop) and never forces an inference engine you may not need.
- **Reproducible & auditable.** A full regression suite (jsdom gates + Python tests) guards both
  frontend and backend; deletions go to the OS recycle bin, and rolling git bundles back up the
  whole repo at tagged rollback points.

## Security: model API keys never reach the remote

External cloud models (DeepSeek, OpenAI, ...) need an API key. `models.json` is pushed to the remote
repo, so it **never holds a plaintext key** — it stores a *path* to a gitignored file instead:

```jsonc
{
  "id": "deepseek-flash",
  "kind": "custom",
  "base_url": "https://api.deepseek.com",
  "model": "deepseek-flash",
  "api_key_file": "../.Nebula-secrets/deepseek-flash.key",   // just a path; the secret lives elsewhere
  "context_window": 1024000
}
```

The secret itself sits in a single gitignored line: `Nebula-agent/.Nebula-secrets/deepseek-flash.key`.
The backend `serve/model_registry.py` reads that file into memory at `load()` and fills `api_key` for
the gateway to forward; the frontend only ever sees `api_key_set: true` and never displays the plaintext.

- **Your key never enters git and never reaches the remote.**
- **Someone who clones the source:** the file is absent, the key resolves to empty, so they just paste
  their own key in the model editor in the web UI (or create a matching file under `.Nebula-secrets/`) —
  no edit to `models.json` required.
- Adding a key for a new model: type it once in the editor and save, or point an `api_key_file` at your
  own `.Nebula-secrets/<id>.key`.

> `tests/test_secret_scan.py` + `tools/secret_scan.py` scan every git-tracked file on each commit/CI and
> flag red on any plaintext token (`sk-…`, `ghp_…`, real credential shapes) — baking "keys never in git"
> into a machine-enforced gate.

## Getting started

> **Getting the code (recommended):** Nebula Baize runs without compilation, so just grab the green "Code ▾ → Download ZIP" source package on the repo home page — it is the latest; the zip on the Releases page is only an older snapshot.

1. **Clone, then bootstrap the venv once** (a fresh clone has no `.venv`, so the launchers
   fail until this runs): `setup.bat` on Windows, or `bash setup.sh` on Linux/macOS.
   It creates `.venv`, installs the pinned deps (pillow/psutil/PySocks), rewrites config,
   and verifies all servers + the gateway import.
2. Install and run a **Strata** engine (the runtime prerequisite), serving an OpenAI-compatible
   endpoint, e.g. `http://127.0.0.1:8080/v1`.
   If you have not installed Strata yet, head to the [official Strata repository](https://github.com/Niko1221/Strata) to download and install the engine, and have the matching model (a GGUF pack) ready, then come back to wire it up.
3. Point this app layer at it via `--url` / model / port: **on Windows** edit `run_standalone.bat`;
   **on Linux/macOS do not edit the `.bat`** — pass environment variables instead (no file edit):
   `UPSTREAM_URL=... MODEL=... PORT=... bash Nebula-agent/run_standalone.sh`.
4. Start it: `星云白泽.bat` (Windows) double-clicks a watchdog that brings up the gateway on demand;
   or run `run_standalone.bat` / `run_standalone.sh` directly under `Nebula-agent/`. Open the local
   frontend (default http://127.0.0.1:8099).

### Starting on Linux / macOS

The steps above apply on Linux and macOS too — the POSIX launchers ship in the repo
(`run_standalone.sh` / `gw_watchdog.sh` / `星云白泽.sh`, each a one-to-one counterpart of its Windows
`.bat`). Swap step 4 for whichever of these you prefer:

- **One-shot watchdog (recommended, the equivalent of double-clicking `星云白泽.bat` on Windows):**
  from the repo root run `bash 星云白泽.sh`. It only brings up the gateway watchdog `gw_watchdog.sh`,
  which in turn auto-launches `run_standalone.sh` (with its crash-restart loop) whenever 8099 is down;
  the launcher then exits and does not hold the terminal.
- **Run in the foreground:** `bash Nebula-agent/run_standalone.sh`. Runs the gateway directly with the
  same crash-restart loop; Ctrl-C, or create `.gw_stop.flag` under `Nebula-agent/`, soft-stops that loop.
- **Point at a custom upstream:** the script reads environment variables — pass them as needed (same as
  step 3): `UPSTREAM_URL=http://127.0.0.1:8080/v1 MODEL=strata PORT=8099 bash Nebula-agent/run_standalone.sh`.
  Add `API_KEY=sk-...` for a cloud endpoint; set `AGENT_MODE=0` for a transparent-proxy-only mode.

The only prerequisite is step 1's `bash setup.sh`, which creates the `.venv` (the venv interpreter lives
at `.venv/bin/python`, which the launchers find automatically). Once it is up, open `http://127.0.0.1:8099`
in a browser.

### Prerequisites

- **Python 3.14 (latest patch recommended; 3.10 minimum)** — required. On Windows `setup.bat`
  first probes for an existing usable Python (`py -3` / `where python` / install-dir scan);
  **if it finds ≥3.10 it does not download or install** — only when none is available does it
  silently fetch and install Python 3.14. On Linux/macOS supply your own Python 3.14.
- **Node.js** — *not needed to run this app layer*; it is only required to run the JS test
  suites (jsdom gates / Playwright e2e). Nebula Baize itself is pure Python, no Node dependency.
- **Image generation** — done by an **external `sd-cli` executable** invoked via `subprocess`.
  It is **not a Python package and not in `requirements.txt`**; bring your own Stable-Diffusion CLI
  to use image features.
- **Python dependencies** — see `Nebula-agent/requirements.txt`: hard runtime deps are only
  `pillow / psutil / PySocks` (all pre-built wheels, no local compiler needed).
  `PyYAML / send2trash / strata_tokenizer` are optional and degrade gracefully via `try` /
  `find_spec`, so they are deliberately left out of requirements.
- **Browser (for the front end)** - needs a browser with **full modern HTML / CSS / JS** support: the front end leans heavily on CSS custom properties, `fetch` + SSE streaming, `async/await`, contenteditable rich input and newer selectors like `:has()`. **Prefer the latest Microsoft Edge or Google Chrome** (Chromium/Blink). The Alibaba-family domestic browsers (Quark, UC, ...) are also Chromium/Blink shells, so they should work in principle, but their engines are often older and heavily modified, so a missing newer feature (e.g. `:has()` needs Chromium 105+) or intercepted popups / fullscreen can limit parts of the UI - **usable but not the first choice**; switch to Edge/Chrome if anything misbehaves.

## How it gets smarter with use

星云白泽 keeps a **memory you own and can audit** — it is not hidden inside a model's weights.
Each conversation can deposit reusable knowledge into three separate, user-gated libraries that are
injected into future turns, so the agent progressively learns your file layout, build commands,
naming rules, and known pitfalls:

- **Rules** — stable operating conventions you confirm (directory layout, build/deploy commands,
  approval model, recurring gotchas).
- **Knowledge** — confirmed facts, API quirks, environment conclusions (toolchain behavior, versions).
- **Experience** — short post-task retrospectives ("context → decision → outcome → lesson").

**How it works, verbatim from the implementation:**

- A memory MCP server (`servers/memory_server.py`) exposes `recall` (retrieve cross-session memory
  by keyword), `ingest` / `forget` / `sources` / `read_source` (learn & manage reference documents).
  Retrieval runs over an **episodic store** (`data/episodic.jsonl`) and a **semantic store**
  (`data/semantic.db`), both pure standard library.
- Writes are **deliberately user-gated.** The model cannot write facts straight into the database;
  every deposition goes through a `propose-*` fence into the scoped, auditable three-library system,
  is written as a new entry you can **undo in one click**, and respects your auto-memory toggle.
  Auto-distillation can also feed the semantic store after a task — still recallable, still yours to review.
- Net effect: confirmed conventions take effect on every future conversation, wrong turns stay
  one-click reversible, and nothing is silently baked in.

### It improves itself: real-time reinforcement learning over memory

The part above makes it **remember**. This one makes it **remember accurately**. It does not train model weights — it turns your feedback into a reward signal that re-ranks **which memories get injected into the next turn**: online learning-to-rank, effective immediately, with no batch job.

Three reward tiers, weights decreasing and a human always dominant (constants straight from the implementation, verifiable line by line):

| Signal | Where it comes from | Weight |
|---|---|---|
| **Your thumbs up / down** | direct action on the memory page | ×(1±0.5); a thumbs-down floors at 25% |
| **Automatic attribution** | post-task judgement that "this one really helped" | ×(1±0.1 / 0.2), 5× lighter than a human |
| **Self-eval citation** | this turn verbatim cited a line (needs confidence ≥ 0.6 and textual evidence) | at most +30%, hard-capped |

On top of that sits a recency-decayed heat score, `0.5^(age/14 days) × (1 + log1p(hits))`: only lines clearing the 1.0 threshold get their **full text** injected, the rest only a summary. **Give a line one thumbs-up and it is likelier to resurface in your very next conversation.**

Three defenses keep it from "learning badly": a human thumbs-down zeroes the self-eval bonus (human always wins); the self-eval weight is only 0.04, so it can never outweigh a human or an automatic signal; and the 1.3 cap stops any single memory from monopolising the context. Lines that go unretrieved for a long time can be **auto-archived** (browsable and restorable, not deleted), while the memory page shows each line's heat and hit count — visible and reversible throughout.

For the full mechanism, the three-library lifecycle, and how to curate it, see the
**[full memory & experience guide](docs/MEMORY-GUIDE.en.md)**.

### It learns across workspaces: cross-workspace recall + auto-grouping + conflict arbitration

Everything above is memory *within a single workspace*. This layer makes it **learn across all your workspaces** — a pitfall you hit in one project automatically comes along to the next. All three phases of "Plan 1" (2026-12-19) are shipped:

- **Cross-workspace proactive recall (A).** When you start a task in one workspace, it proactively searches the experience stores of your **other workspaces, the global store, and any group it belongs to**, injects the matching lessons into this turn's context, and tags every line with its **source** — `[experience·this-workspace]` / `[experience·from: breakout]` / `[experience·global]`. So the model knows "this gotcha came from another project but still applies" instead of treating it as pulled out of thin air. The recall count was raised from 3 to 5 by default and is de-duplicated by content hash, so cross-workspace hits never repeat.
- **Auto-grouping + one-click confirm (B).** On a **first launch** of a new workspace, it matches the workspace name plus the first task's keywords against the semantic store; when hits in some *group* cross a threshold, it **suggests** "join group X?" — the default is **a suggestion plus your one-click confirm**, and it **never writes on its own** (it only writes `<workspace>/.Nebula-memory/group.txt` after you confirm). Once grouped, that group's experience is injected in full text into this workspace.
- **Conflicts arbitrated by priority (B).** When the same convention conflicts across the **workspace / group / global** layers, injection order is strictly **workspace > group > global** — the most specific wins, and any overridden lower layer is annotated "overridden by the workspace rule", so a generic rule can never quietly clobber a hard constraint you set in this project.
- **Memory health-check (C).** A **read-only** scan endpoint (`GET /api/mem-scan`) periodically runs a similarity scan over the three stores (difflib, character-level so Chinese matches too): **likely duplicates** are listed for you to merge in one click, and **same-KEY cross-layer conflicts** are highlighted and annotated "this is the one that takes effect". It is read-only and available anytime, to keep a compounding memory library from turning into a mess.

> In one line: **memory is no longer a set of silos.** Cross-workspace recall lets experience flow, grouping and priority give that flow rules, and the health-check keeps the accumulated library tidy.


## License

- The original application-layer code in this repository is released under the
  **[AGPL-3.0 License](LICENSE)** + commercial dual-licensing (see `COMMERCIAL-LICENSE.md`), Copyright (c) 2026 **时空象容**.
- A separate use-conduct **Disclaimer** also applies (you are responsible for how you use it); see **[Disclaimer](DISCLAIMER.en.md)**.
- Bundled third-party runtime dependencies and their permissive licenses are listed in
  **[THIRD-PARTY-NOTICES](THIRD-PARTY-NOTICES)**.
- The **Strata** engine is **not bundled** and is **not** covered by this repository's license.
  It is a separate, independently-licensed project used as a runtime dependency; "Strata" is a
  name owned by its authors — this project is *powered by* Strata, not an official Strata product.

## Recovery

- Backups are rolling git bundles (`--keep 14`), on E: (primary) and F: (mirror) under
  `星云备份\星云白泽`. Each carries the full repo (commits + all baseline tags).

Clone the newest bundle to restore the repo at any rollback point (commits + tags):

```bat
:: Clone the newest bundle (incl. all tag rollback points), then checkout the target tag
for /f "delims=" %%F in ('dir /b /o-d "E:\星云备份\星云白泽\*.bundle" ^| more +0') do (
  git clone "E:\星云备份\星云白泽\%%F" restore_dir
  git -C restore_dir checkout v-baseline-2026-11-21-h
  goto :done
)
:done
```

Current newest sample: `strata-bundle-20261121-182344.bundle` (HEAD 48c7338, baseline tag v-baseline-2026-11-21-j).

Rehearsed clone drill (kept for reference)
Verified on 2026-11-21: clone bundle `182344` → checkout `v-baseline-2026-11-21-j` → restore HEAD `48c7338`
(a clean rollback point; the ledger cleanup block reads back in the restored tree), every step rc 0:

```bat
git clone "E:\星云备份\星云白泽\strata-bundle-20261121-182344.bundle" restore_dir
git -C restore_dir checkout v-baseline-2026-11-21-j
git -C restore_dir rev-parse HEAD   :: should print 48c7338935399a3bd4d7eef13a2524706d45802b
```

### Recovery drill: how to confirm a rollback point when the full suite goes red sporadically

Confirming a tagged rollback point is "truly checkout-verifiable" relies on the post-green
hook that `run_tests.py --full` auto-triggers when done: it `git checkout`s the newest tag and
re-runs the core suites, printing `TAG IS A WORKING ROLLBACK POINT` only when all green. But a
few suites with LIVE real-process actions (e.g. `test_self_suicide_guard`’s kill-ancestor-chain
probe) can spuriously go red under whole-suite CPU contention even though they run RC=0 alone.

So when the first `--full` run is sporadically red, do not call it a regression yet — confirm in three steps:

1. **Isolate to prove flaky**: re-run just the failing suite and read its real exit code; a solo
   RC=0 proves it is load-contention noise, not this round’s regression (under cmd, read the exit
   code via Python `subprocess.run(...).returncode`, never `%errorlevel%`/pipelines, which get swallowed or misordered).
2. **Re-run with contention drained**: once the machine is idle, re-run `--full`; a clean green
   proves the first red was transient contention.
3. **Land on the re-verification**: only when the re-run is RC=0 and post-green prints the
   rollback point WORKING may you declare the tag a real rollback point.

This contention is now handled in the scheduler itself: `run_tests.py` adds a "first red → one
isolation retry" soft-gate for known-flaky suites (a `FLAKY_RETRY` allowlist; the retry verdict
counts, a genuine regression still red twice stays red and is never masked), locked by the
`tests/test_flaky_retry_gate.py` differential gate, so the full run is no longer blocked by this kind of transient noise.
### Change-activation order: websearch downloader / gateway routes / frontend

When debugging or deploying, different kinds of changes take effect through different
process-restart paths; mixing them up wastes the edit or leads to a false "it did not take".

- **Editing servers/*.py (e.g. the websearch downloader channels/resume/observability
  summary)** — that server is a long-lived MCP child process spawned by the gateway, so a
  source change needs a re-spawn to affect the live tool. No need to restart all of 8099: hit
  "Reload subprocesses" in the frontend MCP panel (POST /api/servers/reload = re-read
  mcp_servers.json, new.start_all re-spawns every child, stop_all kills the old). Cost: it is a
  global swap, so it also kills the shell/filesystem handles driving the *current* agent turn;
  later MCP tools in this session report "server process not alive" until the session/gateway
  restarts — avoid firing it mid-turn.
- **Editing gateway-process code (runtime/*.py, serve/*.py new routes/logic)** — that code is
  imported into the gateway process at startup, so it **requires restarting 8099**; reloading
  subprocesses does not help. Restarting 8099 is a self-suicide action (the agent lives under
  the listening worker tree): fire tools/_restart_8099.ps1 via a detached Start-Process, then
  confirm from C:\Users\sk\strata_snapshots\_restart_8099_report.txt that the killed-listener
  PID is gone and a new listener PID took over.
- **Editing frontend serve/web/* (app.js/index.html/app.css/i18n.js)** — static files are read
  from disk on every request, so a **hard browser refresh (Ctrl+Shift+R) is enough**; no 8099
  restart. But stale browser cache is the prime suspect — clear it if the refresh seems to do nothing.

One-line rule: prefer volatile business logic as a servers/ MCP tool (reload = hot, never touches
the gateway); only accept an 8099 restart for core code that must run in the gateway process.

### Rollback-point adjudication: the tag points at the feature commit, the bundle pins the ledger-including HEAD

Cutting a baseline rollback tag is normally paired with registering that tag into the ledger
(both `docs/baseline-tag-archive.md` books), and that registration is itself a new docs commit that
moves HEAD forward to a **descendant** of the tag target. In that situation:

- **Keep the tag pointing at the feature-completion commit** (the ledger's `-i` pointer records that
  same deref); **do not move the tag onto the newest commit just to "point the tag at the latest
  HEAD"**. The ledger deref check (`test_ledger_tag_parity`) locks "the ledger pointer == the tag's
  actual target"; moving the tag would desync the two and turn the gate red.
- **Make the bundle pin the final authoritative HEAD that includes the ledger-registration commit**
  (that docs commit). It is a descendant of the tag target, and `--all` carries the tag pointer too;
  `git checkout <tag>` still yields a clean, usable code tree — only the `-i` ledger line is absent
  *at that tag* (the registration lives in the child commit), which is expected and does not mean the
  rollback point is broken.
- One-liner: **keeping the tag deref consistent with the ledger takes priority over "landing the tag
  on the final HEAD"; the final authoritative HEAD is covered by the bundle.**


## Migrating to a new machine

To move this install to another machine: double-click `记忆迁移.bat` (Windows) / run `记忆迁移.sh`
(Linux/macOS). It packs the memory that lives **outside git** — `.Nebula-memory/`, the API keys in
`.Nebula-secrets/`, the semantic index `data/semantic.db` and key data files — together with every
tracked source/config file into one zip dropped beside the repo root. Copy it to the new machine,
unzip anywhere (don't hardcode a drive), then double-click `setup.bat` / `bash setup.sh`, which
rebuilds the venv and re-points every absolute path to the new location.

- **Ships the semantic index by default** (`data/semantic.db`): the new box has full semantic recall
  out of the box, nothing to do.
- **Want a smaller zip?** Add `--no-db` (`记忆迁移.bat --no-db` / `bash 记忆迁移.sh --no-db`); it drops
  `data/semantic.db` (~62MB — the bulk of the zip). That db is only a derived, rebuildable index: the
  pack still carries `knowledge.md` / `experience.md` and `episodic.jsonl`, so after `setup` on the new
  box **just tell Nebula "rebuild the semantic index"** and it rebuilds semantic recall in seconds
  (approximate recovery, not a verbatim copy).
- **Security note**: the migration pack contains the **plaintext** of the private library `private.md` (the recovery code / QA answers are stored only as hashes, but the library body itself is plaintext) — carrying this zip elsewhere or onto a new machine is equivalent to carrying private data in the clear, so treat the landed machine as a **sensitive medium**.

### After a machine switch: restore machine-local git ignore rules

`.git/info/exclude` is not in git and not in bundle backups; it is a **machine-local** config. After a cross-machine clone (or a restore from the migration pack) it reverts to the git factory default (comments only), and the private files this repo protects with it **leak into `git status`**. On the new machine, manually add these commercial-license protection rules back at the end of `.git/info/exclude`:

```
# 商业授权填空模板（本地专属，永不远端）
COMMERCIAL-LICENSE-TEMPLATE.md
COMMERCIAL-LICENSE-*.md
```

> These rules must **never** be hardcoded into the tracked `.gitignore` - that would expose the intent that "this project maintains a commercial dual-track licensing" to the remote. Keep info/exclude machine-local and re-add them manually when switching machines.


### After a machine switch: if you re-enable sparse-checkout, don't lose CHANGELOG.md

`git/info/sparse-checkout` is machine-local exactly like `.git/info/exclude` above - **it is not in git and not in bundle backups**, so its rules vanish on a new machine. This repo currently has `core.sparseCheckout=false` (sparse-checkout is disabled), so this is a **defensive** note: CHANGELOG.md was historically excluded by the sparse rules, which made it git-tracked yet missing from the working tree (`i/lf w/missing`) - every edit first needed `git checkout-index -f --ignore-skip-worktree-bits -- CHANGELOG.md` to restore it. To avoid stepping on that again, a `/CHANGELOG.md` line (a checkout-whitelist anchored to the repo root) has been added at the end of that rule file. **If you later `git sparse-checkout init`, keep this rule - don't drop it.**

## Preserving Strata performance tuning across engine upgrades

This repo does not bundle the Strata engine. If you configure **conversation-cache tuning** for Strata (e.g. `--conversation-cache-slots 20 --conversation-cache-mib 32768`), those flags get dropped by the fresh out-of-box config that a new version's setup writes on upgrade (unzipping a folder like `Strata-0.2.15`). Put them in the engine config's `user_args` field and they survive upgrades (that field is outside setup's rewrite keys and is authoritatively merged on every launch); mirror them into `args` too so the new engine picks them up on its next start.

---

*Original application layer © 2026 时空象容 · AGPL-3.0 (dual-licensed). Powered by Strata.*
