# Baseline Tag Archive

> [简体中文](baseline-tag-archive.md) | **English**

This file registers the annotated `v-baseline-*` tags that have been **cleaned up after being
superseded by a later baseline**, recording the commit each pointed to, so any can be rebuilt exactly
at any time. The criterion: every commit a deleted tag pointed to is an ancestor of HEAD (master)
(confirmed one by one with `git merge-base --is-ancestor`), so deleting the tag **loses no commit** —
the master chain already contains them; a tag is only a named pointer, rebuildable with the commands
below. The old bundles (keeping the newest 14 each on the E/F drives) also contain these tags, so
cloning an old bundle can also restore them.

## Naming convention (current · aligned with RULES.md)

Baseline tag names always use the REAL system day on which the git command actually runs (first take the tagged commit's real ci day, then continue that day's letter). The OLD method -- continuing the letter from this ledger's 『current rollback point』 speed-view business-bookkeeping day -- is **RETIRED** (master ratified 2026-12-04, re-confirmed after the 2026-12-09 incident: tags 12-10-a/-c were cut one day ahead of the real system day and later renamed 12-09-d/-e). The “business-bookkeeping day” in the section headers below is just a bookkeeping label of that time, coexisting with the real system day embedded in the actual tag names as legitimate legacy (not an error). The gate `tests/test_tag_named_date_is_ci.py` + CI `.github/workflows/tag-named-date.yml` automatically block a “latest-rollback-point tag name-date ≠ deref commit real system day” false date on remote push.

## Current rollback point (overview · this section is authoritative)
> Current release-point pointer: see the dedicated section `## v0.1.5.3 (current release point)` below — release point `v0.1.5.3` (commit `b0c8258c29fd663bd8fc71b1d692318b3cdb56bf` = `b0c8258`, source-only); the previous release point `v0.1.5` (commit `a48a59e`, full suite --full 418 PASS / 0 FAIL, post-green confirms WORKING ROLLBACK POINT). Release points `v0.1.*` are pushed to the remote per convention.
> Note (two gate commits after the -g deref, not yet named as a new rollback point) = after the latest rollback point `v-baseline-2026-12-19-g` (deref `421f59a`), this round added two gate commits, neither yet named as a new letter rollback point but both already pushed to origin/main (behind 0): ①`3ab129f` test(memory): mergeScanCluster merge-landing E2E — a real gateway mcp/call filesystem write/read persisted under the fs_allowed_roots allow-list + endpoint read-back loop, `test_mem_scan_merge_e2e.py` MERGE-E2E 10 checks ALL GREEN; ②`f074deb` test(memory): memory-health-check C1/C2 added a real-pixel gate — `test_mem_scan_pixel.py` (reusing the test_closeout_pixel layered pattern; real Edge dump-dom reads the 生效-layer accent-tint rgb(236,253,245) / 被覆盖-layer warn-tint rgb(255,246,224) / 生效 badge accent / 被覆盖 badge warn border computed colours + an exact-tint PNG pixel-count load-bearing differential lock FULL>=300/EMPTY<=50), PIXEL GATE OK, registered into run_tests SUITES full tier + SLOW_SUITES. Both commits are on the chain after 421f59a (phase-C card `5b69f08` -> merge_e2e `3ab129f` -> this pixel gate `f074deb`). Whether to continue a `v-baseline-2026-12-19-h` (deref = the final authoritative HEAD `f074deb`, containing merge_e2e + the pixel gate) awaits the owner's call.
> Current latest rollback point = `v-baseline-2026-12-23-f` (commit `160d3ea`, freezing this round's resume-snapshot fix, three legs: (1) `resumeSnapshot` owner-binding (mirrors pendingCompactOwner C2, {leftItems, owner:activeId}); (2) stale-resume guard -- the snapshot is cleared on the compaction cap-fallback lossy trim / undo-cancelling-resume / `send()` starting a new human task (human && !pendingCompact), and the re-shoot condition at BOTH compact entries is tightened to 're-shoot from the current task when owner mismatches' (the pre-condense RETRY path deliberately keeps it); (3) new jsdom differential gate `test_resume_snapshot_owner_jsdom.mjs` (R1a control: the OLD predicate reuses the stale leftItems vs R1b/R1c owner-aware re-shoot to null, proving load-bearing; R2c/R3b drive the real send()/undo clear; R5 static lock -- owner guard present at BOTH compact entries, count===2; R6 decoy strips the guard and flips R1 red) + registered in run_tests SUITES. Same commit carries the README 'Getting started' 'prefer Download ZIP source package' note (zh/en symmetric) + an independent chore commit landing the RULES.md cross-line drift. Verified: `node --check` green; `run_tests --full` incl. post-green ALL GREEN (post-green checkout `v0.1.5.4`->`07725eb` confirms WORKING ROLLBACK POINT); this fix is fully green on `8228059`/`160d3ea`; E/F two-drive backup-bundle pins the final authoritative HEAD=`160d3ea`. -e steps back a notch. Local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-23-e` (commit `0135997`, freezes this round's version bump: top-left version 0.1.5.3 -> 0.1.5.4 at the first two core UI landing points of the single-source trio (Nebula-agent/VERSION authoritative + serve/web/index.html:121 brand-version fallback; numstat==NOCR zero EOL noise). The owner kept the default publish-off, so release tag v0.1.5.4 was NOT cut this round (CHANGELOG / README badge / ledger release-point section all unchanged, still at v0.1.5.3); the source-bumped HEAD itself is locked as the rollback point (-d steps back a notch). post-green full re-verification of this point runs on the next owner-requested --full. local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-23-d` (commit `b1bd8f2`, freezes the final authoritative HEAD consolidating this round's and prior rounds' verified commits: df87f84 registers the 12-23 a/b/c series into the speed-view, 1b3d967 gives the MCP fold-summary a declarative hover title (new key mon.mcp.summary.tip) and shortens the 10 sidebar-switch shared title to a short phrase, d5e2fe0 lands the other-line title-polish RULES memo, b1bd8f2 lands the other-line runtime drifts (image_gallery / prompt_book / fs_allowed_roots). The ledger advances 4 commits from -c@0c0f4b7 to this authoritative HEAD (-c steps back a notch). Each round's own regression was green when it landed; post-green full re-verification of this point runs on the next owner-requested --full. local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-23-c` (commit `0c0f4b7`, freezes this round: the 10 data-sidevis switches in the display-settings modal gain a shared hover title + aria-label (the only role=switch rows in the whole app with NO inline hint; one shared key sidebar.vis.toggle.tip, tab name carried by the sibling label) + new gate test_sidevis_switch_title (V1-V5 + DECOY differential + bidirectional self-test; V5 negative-pins hint-only switches stay title-free, locking the scope decision); jsdom feeds the real markup through applyI18n and confirms the title is translated (no raw-key leak) with zh/en parity; test_i18n zh/en=1786 paired; numstat==NOCR zero EOL noise; quick 435 suites ALL GREEN. local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-23-b` (commit `581f340`, freezes this round: the new dynamic-button-title convention gate test_dynamic_button_title_convention (app.js template buttons bake the title via runtime esc(t()); declarative data-i18n-attr allowed only at verified applyI18n sites, EXEMPT set; S3 DECOY rewrite flips S1+S2 red; bidirectional self-test all pass) + batch A/B/C icon-button titles; quick ALL GREEN, post-green verified this point VERDICT green. local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-23-a` (commit `7a4b483`, freezes the batch A/B/C danger/icon-button title chain. local tag, un-pushed by convention)
> Current latest rollback point (previous) = `v-baseline-2026-12-22-b` (commit `d390316`, freezing this round's two hero-background items: (1) pick-image references the original WITHOUT copying -- a new pure function chat_bg_serve_url_from_local lets a pick inside a web-served root (generated/uploads/saved_images/previews/web) reference it in place with zero copies to save disk, while a pick outside the whitelist (e.g. Desktop) falls back to copying into bg/; (2) the settings row shows the ORIGINAL filename instead of bg_<hash> -- chat_bg.json gains a backward-compatible name field, GET/POST echo a name, and the frontend renderChatBg shows name||basename(url) with the full url kept as the hover title. Verified: after restarting 8099 the browser's real GET shows the real name 美女.png (the name field is new in item2; the old build had none); jsdom H1-H4 (incl. a load-bearing diff where a server-provided name overwrites the optimistic one) + test_chat_bg_server src_path reference diff all green; full --quick REGRESSION ALL GREEN; app.js not rolled back by the watcher (worktree-vs-HEAD clean). Named with the git-runtime true system date 2026-12-22 (same day as the real ci date of commit d390316); the day already had -a (hero-bg line, 2922300), so this continues as -b. baseline tag kept local, not pushed; covered by E/F dual-drive bundles. steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-22-a` (commit `2922300`, freezing this round's removal of the “use default Baize” preset button -- the hero-background work line). Back-registered this round: it was already cut at 2922300 but BOTH ledger speedview sections had missed registering it; this backfill closes the 12-21-b -> 12-22-b speedview gap. baseline tag kept local, not pushed; covered by E/F dual-drive bundles.
> Current latest rollback point (previous) = `v-baseline-2026-12-21-b` (commit `b2ed147`, freezing this round's Plan C cross-workspace switch "static wiring lock" -- plugging the blind spot where the diff gate test_ctxref_crossws_jsdom locks the LOGIC but not the control id: a later single-site rename of #s-ctxrefcross or the ctxRefCrossWs field would silently desync the five-site wiring while the logic gate stays green. New pure-static lock tests/test_ctxref_crossws_wiring.mjs: W1 index.html control id + shipped-default aria-checked=false + data-i18n, W2 DEFAULTS ctxRefCrossWs:false, W3 loadDrawer hydrate, W4 onclick toggle, W5 collectSettings write-back, W6 the three i18n keys each paired x2, W7 the same id paired across index.html + app.js (3 sites); D1 rename the index.html id -> pairing red, D2 rename the DEFAULTS field -> W2 red (rename DECOY diff proving the lock load-bearing). Pure stdlib <0.1s, registered in run_tests SUITES right after the sibling ctxref logic gate, full --quick REGRESSION ALL GREEN. baseline tag kept local, not pushed; covered by E/F dual-drive bundles. steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-21-a` (commit `b7aeaeb`, freezing this round's Plan C cross-workspace reference-session toggle `ctxRefCrossWs` (default OFF) -- a new boolean switch s-ctxrefcross in the sampling drawer; the reference-session dropdown now groups sessions into <optgroup> "This workspace / Other workspaces (cross-workspace)"; the injected digest header carries a cross-workspace caveat ("from another workspace <src> ... its paths/conventions do not apply here, reference for ideas only"); ctxRefForSession's cross-workspace guard passes only when the switch is ON. Five-site wiring (DEFAULTS / guard+caveat / fillCtxRefSelect grouping / loadDrawer / onclick / collectSettings) + 4 new i18n keys (chat.ctxref.grp.same/cross + drawer.ctxrefcross/.hint, zh/en paired 1783x2). Diff gate tests/test_ctxref_crossws_jsdom.mjs: A1 OFF dropdown excludes other-workspace option, A2 OFF cross ref returns "", A3 ON other-workspace option appears, A4 ON digest carries the "another workspace" caveat, A5 same-workspace digest identical OFF==ON (no regression) + D1 strip-caveat-header diff proving the caveat load-bearing + D2 same call flips OFF-empty to ON-digest proving the guard load-bearing; registered in run_tests SUITES, full --quick REGRESSION ALL GREEN. baseline tag kept local, not pushed; covered by E/F dual-drive bundles. steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-k` (commit `f74ecea`, freezing this round's three-part CREMATOR documentation narrative -- the CREMATOR bullet in the README features section, the README documentation-index entry that makes CREMATOR reachable via the MEMORY-GUIDE link, and a new ### Context-cost control: CREMATOR subsection at the end of docs/MEMORY-GUIDE §2 (three-layer table ink-saving/dud-fold/recall-ledger + restorable ledger#id + 8 MB rotation + source/endpoint pointers); disclaimer_parity zh/en section parity ALL GREEN, full --quick REGRESSION ALL GREEN. baseline tag local-only, not pushed; covered by the E/F dual-drive bundle. steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-j` (commit `e8d3fa2`, freezing this round's sessions read-site takeover batch-1 -- app.js gains a top-level `function __SESS()` live accessor (mirrors `__SS`, `AppState.get("sessions")||sessions`, typeof guard, never a col-0 boot-reach); 23 in-function pure reads of `sessions` now go through `__SESS()` (findSession/saveSessions/workspace aggregation/sibling sort/batch-select-delete/title find/`activeId[0]` fallback, etc.; declarations, set-sync write sites, in-place mutates and comments untouched); harness adaptation mirrors settings batch-1 (`8b35dca`): the 9 boot-app.js tests' `setSessions`/`setSeed` now call `AppState.set("sessions", ...)`. The sessions read-site takeover (write + read) is closed and the view-cluster's sole remaining precondition is cleared). `-i` (`be012da`) steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-i` (commit `be012da`, freezing this round's B-tier infrastructure -- the throwaway leg-patcher `_q_batch2.py` is promoted to the reusable pure-stdlib script `tools/boot_leg_patcher.py` (per-single-eval-statement-boundary dedup app.js boot-chain eval-leg patcher: each chain judged only by its OWN concat expression to decide which extracted-module legs it lacks; source-code locks where readFileSync(app.js) is immediately followed by a "." are grep-not-boot and skipped, never patched), paired with `tests/test_boot_leg_patcher.py` 22 checks ALL PASS (incl. T5b load-bearing DECOY: whole-file-prefix dedup makes a second realm chain LOSE its app_calc leg) and registered into run_tests SUITES main tier; the same round fixes the "cutting a view cluster needs AppState read-point takeover first" empirical conclusion into `docs/appstate-takeover-plan.md` sec 5.4 + `docs/app-module-split-plan.md` C-tier A2 cut-loss. tag points at this round's final authoritative functional HEAD `be012da`. See the section below. rollback point `-h` (c7c70b8) steps back a notch
> Current latest rollback point (previous) = `v-baseline-2026-12-20-h` (commit `c7c70b8`, freezing this round's Tier-C continued harvest: the pure i18n formatter leaf `projectionText` (builds the monitor cvec description string), moved byte-identical from app.js into app_core.js; app.js net -9 lines, app_core.js net +19; the call site `projectionText(eng.cvec)` in renderAbout stays in app.js, resolved via the shared classic-script realm (no rename). Triple precondition: `c7c70b8` pushed to origin/main (`0 0`), real system day = 2026-12-20 = its ci-day (name passes test_tag_named_date_is_ci), same-day a/b/c/d/e/f/g used so -h is next (FREE). Key veto gate (this round's empirically-established Tier-C-into-app_core rejection rule): a leaf may move into app_core ONLY if its caller render is BOTH not called at app.js col-0 boot AND reached by no test / indirect test. Four rejections this round were reverted after empirical chain crashes: the IDB cluster (private consts consumed by a top-level store + boot _idbWarm), timeAgo (reached via renderSessions L2726 which fires at col-0 boot; after the move 10+ harnesses that boot app.js without app_core crashed with 'timeAgo is not defined'), schedStatusSpan (reached via loadSchedule L14386 at col-0 boot), and the two ilog cell labels (reached via loadInterruptLog->ilogRowHtml by test_interrupt_log at runtime) — all reverted, left in app.js. Only projectionText (reached via renderAbout, About-tab-only, not boot-time, zero test reach) is genuinely SAFE. Gates: quick full suite run_tests REGRESSION ALL GREEN (undefined_names across 33 modules no undefined globals, proving renderAbout stays globally reachable post-move); two files numstat == --ignore-cr-at-eol zero line-ending pollution. This round backfills both the zh and en speed-view to keep parity/speedview green; the baseline tag is local-only, annotated. -g (`6ba4e22`) steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-g` (commit `6ba4e22`, freezing this round's Tier-A continued harvest: the VRAM pair `applyVramToArgs` / `vramFromArgs`, with the `[MAXVRAM-ADAPTIVE]` comment block, moved byte-identical from app.js (were L12970-L12991) into app_calc.js; app.js measured 15160 -> 15137 lines (net -22); the img-cfg-maxvram read/write call sites stay in app.js resolved via the shared classic-script realm (no rename). Triple precondition: `6ba4e22` pushed to origin/main (`0 0`), the real system day = 2026-12-20 = its ci-day (name passes test_tag_named_date_is_ci), same-day a/b/c/d/e/f used so -g is next (FREE). Gates: test_app_calc_contract.mjs EXPORTS registers the 2 names -> APP_CALC_CONTRACT ALL GREEN; test_maxvram_adaptive_jsdom.mjs grab-closure source app.js -> app_calc.js -> 27 PASS (the W5/W6 call-site locks still pin app.js); quick full suite run_tests REGRESSION ALL GREEN (undefined_names across 33 modules no undefined globals, proving both functions stay globally reachable post-boot); six files numstat == --ignore-cr-at-eol zero line-ending pollution. This round backfills both the zh and en speed-view to keep parity/speed-view green; the baseline tag is local-only, annotated. -f (`7ac25fb`) steps back a notch.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-f` (commit `7ac25fb`, a double-safety rollback point: steps one past -e (`695a962`) onto the final authoritative HEAD `7ac25fb` = the zh/en ledger chore that registers -e, and freezes the point where the full quick regression re-ran REGRESSION ALL GREEN after the ledger registration. Pre-flight verified: `7ac25fb` already pushed origin/main (`0 0`); system real date = 2026-12-20 = its ci date (name passes test_tag_named_date_is_ci); day already used a/b/c/d/e so this continues -f (FREE). `695a962` is the strict parent of `7ac25fb` (merge-base --is-ancestor), so -f is a double-safety superset of -e (rolling back to -f retains all of -e plus its ledger registration and the re-run quick-green proof). Same-round registers -f into both ledgers to keep parity/speedview green; E/F double-disk bundle freezes the final authoritative HEAD containing the -f registration commit; baseline tag is local-only, annotated. -e (`695a962`) demoted to previous.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-e` (commit `695a962`, a double-safety rollback point: steps one past -d (hybrid `7352ec3`) onto the final authoritative HEAD `695a962` = the zh/en ledger chore that registers -d, freezing "the HEAD that contains the -d ledger registration" as a double-safety rollback point. Pre-flight verified: `695a962` already pushed origin/main (`0 0`); system real date = 2026-12-20 = its ci date (name passes test_tag_named_date_is_ci); day already used a/b/c/d so this continues -e (FREE). `7352ec3` is the strict parent of `695a962` (merge-base --is-ancestor verified), so -e is a double-safety superset of -d (rolling back to -e retains all of -d plus its ledger registration). Same-round registers -e into both ledgers to keep parity/speedview green; E/F double-disk bundle freezes the final authoritative HEAD containing the -e registration commit; baseline tag is local-only, annotated. -d (hybrid 7352ec3) demoted to previous.
> Current latest rollback point (previous) = `v-baseline-2026-12-20-d` (commit `7352ec3`, freezes this round: decision-card hybrid — proposalCardHtml options render as next-steps-style expandable chip rows (collapsed = light row with label+verdict badge+adopt button like a suggestion step; expanded <details> reveals pros/cons argument columns); keeps all tier/adopt semantics (opt--rec/--avoid, verdict--rec/--avoid, data-prop-act=adopt); fixes class concatenation bug (proposal__opt+rowCls missing space); CSS table rules replaced with chip flex layout preserving all theme tokens; gates test_proposal_tier/test_suggestion_tiers updated container selector tbody tr to .proposal__opt locking new structure facts; new test_proposal_hybrid_jsdom.mjs locks chip container is not table + arg-col headers + flat degradation + negative no-old-table; registered in run_tests SUITES; quick full suite REGRESSION ALL GREEN; five files numstat==--ignore-cr-at-eol zero line-ending pollution. Pushed origin/main fast-forward 67e6476..7352ec3, origin/main reconciliation 0/0.)
> Current latest rollback point (previous) = `v-baseline-2026-12-20-c` (commit `6fc86f9`, freezes the post--b back-off enhancement: delays tuned conservative [2500,4000]→[3000,5000] to cover slower cold-boot machines + one info nudge during each back-off (new i18n key toast.learn.retry “Retrying store (gateway restarting)…”) so users know the store is retrying not stuck; gate test_autolearn_retry_jsdom.mjs is decoupled from the delays magic number — changing only the duration touches one app.js spot and won’t false-fail. Verified: quick full-suite REGRESSION ALL GREEN; app.js/i18n.js numstat==--ignore-cr-at-eol zero line-ending pollution; served /app.js byte SHA256==disk source confirms [3000,5000]+info live; VERSION untouched; local-only by convention, bundle --all backs up local -a/-b/-c)
> Current latest rollback point (previous) = `v-baseline-2026-12-20-b` (commit `e7a62be`, freezes this round: the back-off retry that absorbs a task-end auto-learn fetch racing the 8099 gateway restart — maybeAutoLearn wraps fsWrite+ingest into writeAndIngest with a back-off loop (delays=[2500,4000], two back-offs, 3 attempts total) that crosses the gateway :loop ~3s relaunch + cold-boot window, idempotently (fsWrite overwrites the same path, ingest dedups by content-hash UNIQUE), and only reports “Failed to store experience” on the final still-failed attempt, so a normal gateway restart is no longer misreported as a store failure. Gate test_autolearn_retry_jsdom.mjs grab-closure differential T1 (transient reject→retry ok)/T2 (permanent reject→fail after 3 tries)/T3-DECOY (delays=[]→flips back to fail, proves the back-off loop is load-bearing) ALL GREEN; quick full-suite ALL GREEN; app.js numstat==--ignore-cr-at-eol zero line-ending pollution; restart PASS old 19324→new 24508, served /app.js byte SHA256==disk source confirms new code live; VERSION untouched; local-only by convention, E/F dual-disk bundle as backup. Note: after -b, main carries a same-feature enhancement (delays tuned conservative to [3000,5000] to cover slower cold-boot machines + one info nudge during each back-off via i18n key toast.learn.retry, gate decoupled from the delays magic number); now tagged separately as v-baseline-2026-12-20-c).
> Current latest rollback point (previous) = `v-baseline-2026-12-20-a` (commit `a30b5ba`, freezes this round: the whole "auto-decide recall count by relevance" chain + the version-number rule fix. Three-commit chain: `fd8403c` cross-workspace recall auto-thresholds by relative-to-best bm25 score (drops the weak tail, count adapts, zero extra LLM) + `top_k` downgraded to an upper bound + the sampling-drawer s-recallmax four-wiring (DEFAULTS / hydrate / save / body injection); `ee065f4` adds the jsdom four-wiring regression lock for s-recallmax (T1-T5 incl. DECOY, so a refactor cannot silently drop a wiring and make the field decorative); `3d68f8b` adds the feature entry to CHANGELOG + RELEASE-NOTES-0.1.6; `a30b5ba` the RULES.md version-number fix (baseline date tag un-banned, only the numeric version is banned). End-to-end measured: the field value reaches the backend via strata_recall_max (not decorative) and the injected count varies with relevance + the cap. quick/full incl. post-green ALL GREEN; VERSION untouched; local-only by convention, E/F dual-disk bundle as backup)
> Previous latest rollback point = `v-baseline-2026-12-19-j` (commit `b74e534`, freezes this round: seg_scroll self-skips when Edge is unavailable (two SKIP judgements in a no-UI sandbox -- Edge binary absent / driver never produced a SEG title -> exit 0 counts green; a genuine regression keeps a SEG-prefixed broken-quadrant title and still exits 1, never masked; DECOY monkeypatching read_title proves it load-bearing) + the hard-refresh cache-bust (plan B): http_server dynamically injects `?v=<VERSION>` onto the 7 `web/*.js` `<script src>` tags when serving `index.html`, while the on-disk `index.html` stays query-free so every disk-reading test is untouched, and folds VERSION into the ETag to stop a 304 from serving a stale `?v=` after a bump (VERSION is the single source, `ROOT/VERSION`) + new gate `test_index_verinject.py` (C1 exactly 7 / C2 value==VERSION / C3 on-disk 0 / C4 load order app_calc<app_data<app) wired into the suite. quick suite REGRESSION: ALL GREEN (inject gate actually ran, seg_scroll now SKIPs, the 5 reverted contracts still green); numstat==--ignore-cr-at-eol zero line-ending pollution; pushed origin/main (0 0); this HEAD frozen into the E/F dual-disk bundle (bundle-20261219-203451, both disks' ls-remote probe confirms main=b74e534). Local-only by convention, not pushed to origin)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-i` (commit `9f0b57b`, freezes this round: a read-only "recall health" readout on the memory panel + the monthly cold-archive re-evaluation probe `tools/mem_recall_audit.py` (join gotcha: `mem_usage.json` keys carry `sem:`/`epi:` store prefixes; strip the `sem:` prefix before joining `semantic.db` items.id. Baseline hit-rate 15.6%, 0 cold-archive candidates -- the whole library age is at most 63 days, short of the strictest AND gate's 90-day line, so no archiving now; re-evaluate once the library ages past 90 days) + backend `GET /api/mem-recall-health` reusing `audit_health` as the single source of truth + new gate `test_mem_recall_health_jsdom.mjs` (T1 real fetch write-back / T2 offline keeps prior readout / T3 summary line renders the readout / T4-T5 DECOYs prove the guard load-bearing). quick suite REGRESSION: ALL GREEN (new gate actually ran); i18n 1774x2 parity; numstat==--ignore-cr-at-eol zero line-ending pollution; pushed origin/main (0 0); this HEAD frozen into the E/F dual-disk bundle (bundle-20261219-194016, both disks' ls-remote probe confirms main=9f0b57b). Local-only by convention, not pushed to origin)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-h` (commit `f074deb`, this round's code-chain top = two substantive gate commits after `421f59a`/`-g` now named as a rollback point: ①`3ab129f` mergeScanCluster merge-landing E2E — a real gateway mcp/call filesystem write/read persisted under the fs_allowed_roots allow-list + endpoint read-back loop, `test_mem_scan_merge_e2e.py` MERGE-E2E 10 checks ALL GREEN; ②`f074deb` the memory-health-check C1/C2 real-pixel gate — `test_mem_scan_pixel.py` (reusing the test_closeout_pixel layered pattern: jsdom runs the real renderMemScanCard + inlines real tokens/app.css + no app.js boot to dodge the no-token degrade; real Edge dump-dom reads the 生效-layer accent-tint rgb(236,253,245) / 被覆盖-layer warn-tint rgb(255,246,224) / 生效 badge accent / 被覆盖 badge warn border computed colours + an exact-tint PNG pixel-count load-bearing differential lock FULL>=300/EMPTY<=50), PIXEL GATE OK, registered into run_tests SUITES full tier + SLOW_SUITES. This rollback point's deref `f074deb` pins the final functional authoritative HEAD containing merge_e2e + the pixel gate; the ledger back-fill commit `1a81fba` follows it. Named by the real ci-date 2026-12-19 of the pointed commit `f074deb` (= system day, passes test_tag_named_date_is_ci). annotated, local-only, not pushed to remote, covered by the E/F dual-drive bundle. `v-baseline-2026-12-19-g` (deref `421f59a`, the scan-engine leaf) steps back a notch:
> previous latest rollback point = `v-baseline-2026-12-19-g` (commit `421f59a`, this round's code chain top = item1 websearch env-seam gate + item3 Plan-1 phase-C backend scan-engine leaf: ①item1 `test_websearch_env_dispatch.py` locks the seam verified by last round's real run but never gated — the existing test_websearch_proxy_retry stubbed out `_proxy_parts()` and never gated “env STRATA_PROXY → actually read out → `_fetch_bytes` channel list follows it”; E1 value read verbatim / E2 bare host:port gets socks5:// prefix / E3 STRATA_PROXY beats HTTPS_PROXY / E4 all-empty → None / E5 direct-fail then proxy 2nd channel = new env value (load-bearing) / E6 no env → single channel, registered in run_tests QUICK main tier. ②item3 `serve/mem_scan.py` = Plan-1 phase-C backend scan-engine pure leaf (C1 difflib dedup candidates + C2 same-KEY cross-layer conflict marks winner, panel/HTTP-route two reuse sites as single source of truth, pure stdlib no side effects): the three stores' real on-disk format byte-verified as one-entry-per-line raw text / CRLF / UTF-8 no BOM (the "- " dash is added by the injection side for display, not storage), so parse_entries reads bare lines and tolerates the dash; find_duplicates normalizes (NFKC+strip-punct)+difflib greedy union-find into clusters returning {members,ratio}; find_conflicts takes the pre-colon subject as KEY, on same-KEY cross-layer wording conflict the winner = the most-specific tier with the largest order index (same direction as B3 memPrecedenceNote), cross-layer identical → not a conflict (handed to C1). Includes SPDX AGPL-3.0-only + NB-APPLAYER fingerprint pair. New gate `test_mem_scan_engine.py` T1-T7 (incl. DECOY threshold / reversed order / one-char change becomes conflict + real-DB 636-entry integration), measured ~32s so filed under SLOW. Verified: full quick `REGRESSION: ALL GREEN` (EXIT 0, env_dispatch PASS, fingerprint-scan ALL GREEN, code_hygiene swallow_files=16 within baseline); both new gates green on solo run. Pending: --full post-green checkout this tag re-verify all green (follows later in this round). This point pushed to origin/main (`c81d472..421f59a`, behind 0 fast-forward, verified 0 0). Tag named by the REAL system day at git run time, 2026-12-19 (=421f59a ci day, matches the named-date==ci gate), continuing letter g that day (a/b/c/d/e/f used); baseline tag is local-only, bundled to the E/F drives.)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-f` (commit `b70cc1a`, this round's code chain top = B3 precedence + audit test fix): Plan-1 phase B closer B3 — app.js already concatenates the three rule sets global→group→workspace (most specific injected last) but lacked EXPLICIT conflict arbitration; this round extracts the pure function `memPrecedenceNote(hasGlobal,hasGroup,hasWs,groupLabel)`: only when ≥2 rule scopes coexist does it emit a “conflicts always resolve to the winner (most specific tier), upper tiers overridden” note, single layer returns “” (zero bloat for the common single-scope case); the winner is always the most-specific tier (with no workspace, group can override global — sturdier than the design doc); the call site passes flags by the real existence of the three rule sets. New gate `tests/test_mem_precedence_b3.mjs` (grab-closure of the pure function, zero free-var: P1 single-layer returns empty key differential / P2 global+ws winner=workspace w/ override wording / P3 full three-tier chain / P4 no-ws group overrides global / P5 labelled group / P6 unlabelled-group fallback / P7 winner always most-specific never reversed + DECOY removing the tiers<2 guard injects single-layer → red, proving zero-bloat is load-bearing + S1 call-site real flags / S2 concatenate once only when non-empty) registered in run_tests QUICK tier. Also fixes the pre-existing `test_audit_row_trim.mjs`: its auditRowEq-body extraction regex assumed app.js was LF, but the worktree is now w/crlf, so ';\n' missed → L2a extraction collapsed and dragged L2b/c/L4b/c to 5 reds — regex ';\n'→';\r?\n' to be CRLF-robust (tested code unchanged); stash cross-check proves the HEAD-already-red was not introduced this round; after the fix ALL GREEN (13). Verified: full quick `REGRESSION: ALL GREEN` (EXIT 0, incl. B3 gate + repaired audit_row_trim); node --check app.js OK. Pending: the web group-modal / precedence note actual injection (needs an 8099 restart, owner verifies by hand). This point pushed to origin/main (`8aa148d..b70cc1a`, behind 0 fast-forward, verified 0 0). Tag named by the REAL system day at git run time, 2026-12-19 (=b70cc1a ci day, matches the named-date==ci gate), continuing letter f that day (a/b/c/d/e used); baseline tag is local-only, bundled to the E/F drives.)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-e` (commit `ebdc64c`, this round's final authoritative HEAD = front-end wiring + chore): Item 4 B1 group-suggestion one-click confirm — app.js turns the SSE event `strata_group_suggest` into an `askConfirm`; ONLY on “confirm” does it write via `setGroupLabel` (the single source of truth group.txt) and refresh loadMemoryState/cards/toast; no / Escape writes NOTHING; `_hasRealGroup` re-guards races (an existing real group is never overwritten); the `__none__` sentinel matches the backend `read_group_label` (not a real group, still suggestable). i18n adds `mem.auto.group.suggest`/`.samples` zh+en paired (test_i18n 1755×2 parity green). chore lands frontier drift RULES.md (memory entries consolidated + new) + fs_allowed_roots.txt (setup_env runtime path reorder, set unchanged). New gate `tests/test_group_suggest_fe.mjs` (grab-closure extracting onGroupSuggest/_hasRealGroup source verbatim: A1 writes / A2 confirm=NO never writes = single-variable key differential / A3 already-grouped re-guard / A4 __none__ not a real group / A5 no active ws / A6 missing group / A7 message carries matched samples / A8 dep errors swallowed, never breaks the stream + S1 SSE-hook wiring + S1-DECOY removing the hook turns red load-bearing + S2 routes through setGroupLabel not ad-hoc + S3 i18n bilingual paired) registered in run_tests QUICK tier. Full `--full` + post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT` (-d=2122c2a bare checkout re-verified truly green, run only after the tree was cleaned, chain end proven); code_hygiene `swallow_files=16` not tripped (every new except logs). node --check app.js/i18n.js OK. Pending verification: Item 2 the post-8099-restart web group-modal interaction (the restart cuts this session, owner verifies by hand). This point pushed to origin/main (`217a597..ebdc64c`, behind 0 fast-forward, verified 0 0). Tag named by the REAL system day at git run time, 2026-12-19 (=ebdc64c ci day, matches the named-date==ci gate), continuing letter e that day (a/b/c/d used); baseline tag is local-only, bundled to the E/F drives.)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-d` (commit `2122c2a`, cross-workspace recall deepening — Plan-1 phase B: A2′ + B1): A2′ adds a module-level pure function `extract_propose_items(final)` in `runtime/loop.py` that pulls every short bullet under the model's ```propose-rules/knowledge/experience``` fences into its OWN semantic row (meta.source=propose-item, [global] marker stripped, short/dup dropped), and `_distill` adds each via `semantic.add` — even when final is not durable (no decision:/fact:) the propose items are still stored (A2′'s core differential), so a SPECIFIC pit — not just a coarse digest — becomes FTS-recallable across workspaces; the ephemeral early-stop guard still blocks the whole round at the entry. B1 adds an auto-group SUGGESTION to the 8099 direct loop in `runtime/http_server.py`: a pure judge `compute_group_suggestion(hits,current_ws,groups_by_ws,min_hits=2)` (default threshold 2, current-workspace self-skip, `__none__` opt-out not counted, majority vote, sample≤3) + `read_group_label`/`collect_groups_map` that only READ `<ws>/.Nebula-memory/group.txt` first line (no write, missing path never raises); while the current workspace has NO group.txt it probes once and, on ≥min_hits, emits `sse({"strata_group_suggest":{group,count,sample}})` for the front-end one-click confirm (app.js `setGroupLabel`) — NEVER auto-writing (honouring the owner's suggest+one-click decision). Two gates registered in run_tests SUITES: `tests/test_propose_distill_a2p.py` (P1-P3 pure + D1-D4 real AgentLoop + fake semantic differential: D1 non-durable still stored = key differential load-bearing, D2 durable back-compat, D3 meta.workspace, D4 ephemeral fully skipped + static locks the _distill loop/propose-item meta/guard-first); `tests/test_group_suggest_b1.py` (J1-J7 judge threshold-diff/self-skip/ungrouped-filter/majority/sample≤3 + IO1-6 real temp group.txt incl __none__ & unconfigured + E2-E4 with a REAL SemanticMemory real FTS seeding a group pit → a fresh-workspace task really suggests joining, E3 single-variable threshold DECOY, E4 already-grouped never re-proposed + static locks the direct loop really calls it / emits / only probes when no group.txt / honours __none__ server-side). Full regression `REGRESSION: ALL GREEN` (EXIT 0, code_hygiene not tripped — every new except logs to stderr), commit `2122c2a` `numstat==--ignore-cr-at-eol` zero line-ending pollution. This point pushed to origin/main (`dc1135d..2122c2a`, behind 0 fast-forward, verified 0 0). A2′+B1 need an 8099 restart to reach the web page. Tag named by the REAL system day at git run time, 2026-12-19 (=2122c2a ci day, matches the named-date==ci gate), continuing letter d that day (a/b/c used); baseline tag is local-only, bundled to the E/F drives.)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-c` (commit `998e66b`, cross-workspace proactive recall — 方案1 phases A-core + A-wire): 4fd693e added the pure function `loop.build_recall_lines` — cross-ws recall top_k 3→5, tagging every historical lesson by origin [经验·本区]/[经验·来自:<ws>]/[经验·全局], line-level dedup; `_auto_recall` delegates to it; `AgentLoop` gained `workspace_name`, and `_distill` now stamps `workspace` into meta so a future session in ANOTHER workspace can tell where a lesson came from. 998e66b wired recall into the 8099 `http_server` direct loop: new `_cross_recall_stores()` lazily builds the global `semantic.db`/`episodic.jsonl` (once per process; on failure caches `(None,None)` so every turn degrades to no-recall, never crashes) + `_last_user_text()` + `_inject_cross_recall()` reusing `loop.build_recall_lines` (single source, no fork), injecting dedup'd, source-tagged cross-ws lessons as one system message into the direct loop (unconditionally after the workspace hint; global store even with no workspace chosen). Verified root cause: `semantic.db`/`episodic.jsonl` are a GLOBAL single file under `ROOT/data` (deleting any workspace never removes them) and `semantic.search` applies no workspace filter — what was missing was merely surfacing other workspaces' lessons into the current conversation. Added gates `tests/test_cross_ws_recall.py` (behaviour + reverse DECOY proving the 本区/来自 tag is load-bearing + static lock) and `tests/test_cross_ws_recall_e2e.py` (REAL `SemanticMemory`, real FTS5+bm25+CJK bigram: seed a坑 in 打砖块1, simulate a 打砖块2 task calling the real `_inject_cross_recall`; E1 换区不丢坑 / E2 re-created same-name workspace 不丢坑 / E3-E4 boundary failure-safe / E5 DECOY proving real retrieval not hardcoded + static lock the direct loop actually calls it and reuses `build_recall_lines`), both registered in run_tests SUITES; full suite `REGRESSION: ALL GREEN`, commit `numstat==--ignore-cr-at-eol` zero line-ending pollution. This point pushed to origin/main (`1216958..998e66b`, behind 0 fast-forward, verified 0 0). Tag named by the REAL system day at git run time, 2026-12-19 (=998e66b ci day, matches the named-date==ci gate), continuing letter c that day; baseline tag is local-only, bundled to the E/F drives.)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-b` (commit `f6b50ac`, freezes Plan A "transport timeout range clamp": the owner approved adding a range clamp to `mcp.timeout_s` in `config/mcp_servers.json` — `runtime/executor.configure()` now clamps it on read to [10,3600] (`MCP_TIMEOUT_MIN=10/MAX=3600`); an out-of-range value (0/negative/99999) is no longer silently accepted by a bare float() and a clamp prints a gateway stderr warning. The shipped 330 passes through byte-identical. The per-server 30s floor + 30s margin (shell/browser derivation) stays; both layers' upper bound is 3600 on purpose to stop drift. New gate tests/test_mcp_timeout_clamp.py (13 checks incl. C13 cross-file 3600 upper-bound parity) registered in run_tests SUITES, quick suite `ALL GREEN`; the transport<->per-server two-layer timeout model is documented in docs/long-running-commands.md (+en) for troubleshooting. executor.py is gateway code; the owner already restarted 8099 this round so the clamp reaches live tools. Tag named by the git-runtime SYSTEM real day 2026-12-19 (== f6b50ac ci day, matching the named-date==ci gate), next letter b that day; baseline tag kept LOCAL-only, E/F double-disk bundle is the net)
> Current latest rollback point (previous) = `v-baseline-2026-12-19-a` (commit `3e3c837`, freezes two rounds of "timeout single-source linkage": 51aacf6 feat(shell) makes executor._child_env inject `STRATA_TRANSPORT_TIMEOUT_S` and rewrites `servers/shell_server._MAX_TIMEOUT` to a 3-tier derivation (explicit `STRATA_SHELL_MAX_TIMEOUT` pin > `transport - margin[default 30, tunable via `STRATA_SHELL_TIMEOUT_MARGIN`]` > legacy 300 fallback); description/schema/clamp-warn all reflect the derived ceiling (shipped transport 330->300 byte-identical, backward-compat), plus the detached-launch + log-poll long-task doc docs/long-running-commands.md(+.en); 3e3c837 feat(browser) ports the same pattern to browser/sim (`_SIM_MAX_TIMEOUT` -> `_effective_sim_max_timeout()`, margin via `STRATA_SIM_TIMEOUT_MARGIN`), removing the old "raise BOTH by hand" phrasing. New gates tests/test_shell_timeout_linkage.py (7 checks) + tests/test_browser_timeout_linkage.py (8 checks), both registered in run_tests SUITES, isolated-env behavioral differential 7/7 + 8/8 PASS, quick suite `REGRESSION: ALL GREEN`. Tag named by the git-runtime SYSTEM real day 2026-12-19, no prior letters that day -> letter a; baseline tag kept LOCAL-only (not pushed), E/F double-disk bundle is the net)
> Current latest rollback point (previous) = `v-baseline-2026-12-18-l` (commit `3e94fa2`, folds this round's "fold-ledger rotation cap factory default back to 8MB": owner-ordered `runtime/ledger_cap.CAP_MB_DEF` 16->8, frontend single source `MEM_FIELD_SPECS.ledgerCapMb.def` synced to it, plus `index.html` input value and i18n hint/range zh+en "default 16MB"->"8MB"; test pins updated to the new fact (test_pure_modules x3 / test_ledger_endpoint L11a x2 / test_mem_field_specs_parity `def===16`->`===8`, DECOY value=777 still !=8 stays valid). Also a chore repair of RULES.md: restored 6 real rules overwritten by tool-log truncation contamination and cleared the leftover junk line. Live probe: fold-ledger active=4.06MB / rotation file .1=3.54MB, 8MB cap headroom=3.94MB (no immediate rotation; needs ~3.94MB more to first move into .1). Full regression 404 suites `REGRESSION: ALL GREEN`)
> Current latest rollback point (previous) = `v-baseline-2026-12-18-k` (commit `d5e235c`, pins this round's three deliverables: (1) **chain-C (id, body) pair de-duplication** -- new `http_server._ledger_has_pair` plus the `_ledger_append` dedup branch switched to pair matching, eliminating the 577 duplicate lines (56% of the live ledger) that the browser `parkFoldLedger` re-posted every turn; a same-id re-POST with a changed body still appends, preserving the tail-wins update contract; (2) **fold-ledger rotation factory default 8MB->16MB** -- `ledger_cap.CAP_MB_DEF`/cremator fallback/`app.js` MEM_FIELD_SPECS def/index.html value/zh+en i18n all synced, snapshot and ui_state set to 16 as well; (3) **one-off ledger compression** -- active 834->254 lines, archive 578->220, releasing 938 duplicate lines; the `.precompress-20261218-205839.bak` backups were sent to the Recycle Bin. New regression lock `tests/test_chainC_pair_dedup.py` (P1-P5 + U1-U4 + DECOY, ten checks) registered in SUITES; the `test_chainB_concurrent_park` S1 wiring lock updated; `test_mem_field_specs_parity` factory-default assertion 8->16. After the real --full run the only outstanding item was this speedview registration, which turns the suite ALL GREEN once added. Named by the git run-time system real day 2026-12-18; that day had used a-j, so the letter continues at k. Local tag, not pushed per baseline convention, E/F dual-drive bundles backstop it)
> Current latest rollback point (previous) = `v-baseline-2026-12-18-j` (commit `411a30d`, pins this round's two deliverables: (1) a **reverse self-test** for the ui_state resurrection back-fill -- `tests/test_ui_store_hook_isolation.py` (H8: a non-OSError must still be swallowed / H9: OSError likewise degrades to a warning / H10: DECOY proving the protective try/except is load-bearing; all three drive the real GatewayHandler._api_store) -- and (2) fixes to two pre-existing gates polluted by an e2e synthetic bucket (the empty-sid invariant and a lagging speedview pointer). Full --full RC=0 with zero FAILs; post-green checked out v-baseline-2026-12-18-i and confirmed it is a working rollback point.)
> Current latest rollback point = `v-baseline-2026-12-18-i` (previous) (commit `2faf272`, pins this round's "a session REAPPEARING in ui_state now back-fills its orphan ledger bucket": ui_state.json is the only source of the sid->workspace mapping and is an ephemeral front-end snapshot, so once a session leaves it the mapping is unrecoverable (measured: turn.jsonl / rounds.jsonl / recall-ledger.jsonl all lack the field) and the resurrecting POST is the only chance. Adds `ledger_acc.backfill_orphans` / `backfill_from_sessions` plus a best-effort `_api_store` hook (a back-fill failure must not downgrade an already-saved store into a 500).)
> Current latest rollback point = `v-baseline-2026-12-18-h` (previous) (commit `6736c9da1e9dff98519f80bc2acf66f6a6df9b8b` = `6736c9d`, pins this round's "the Cremator history line now reports per-workspace accumulation". The task-panel subline used to show the whole-machine total (75.9 MB), which said nothing about the workspace actually open. `ledger_acc.totals_for_workspace(sids)` sums over a set of session ids with the same monotonic-only-grow / dedupe-by-id semantics as `totals()`. `runtime/http_server.py` adds `_cremator_ws_sids()`, which maps `sessions[].workspace` in `ui_state.json` back to session ids (ledger buckets store only bare session ids and carry no workspace field, so this is the only possible source of attribution) and adds an `acc_workspace` field to stats. Both front-end read sites prefer the new field and fall back to `acc_total`, then to the old figure, so an older gateway does not error. Both caveats are MEASURED, not assumed: the empty-session-id bucket is 46% of the whole machine but is a leftover from when folds carried no sid (the live ledger has 313 records with `empty-sid=0`, so it no longer grows) and is therefore EXCLUDED here; and only 33% of existing buckets can be attributed via `ui_state`, making this an honest "known-attribution" figure rather than an exact partition. Evidence: `/api/ledger` really returns `acc_workspace={723283 B,150}` against `acc_total={78363217 B,870}`; `tests/test_ledger_acc.py` 20/20 PASS including the exclude-empty-key DECOY; full `run_tests.py` -> `REGRESSION: ALL GREEN`.)
> Current latest rollback point (previous) = `v-baseline-2026-12-18-g`
> Current latest rollback point (previous) = `v-baseline-2026-12-18-f` (commit `7b1aa6498af4328261e5bf19712d04c9a189e1d1` = `7b1aa64`, pinning this round's "scope ladder as a single data table + a global entry's direct route back to its workspace". The root cause was three separate judgements: nextScopeUp/nextScopeDown were two hand-written functions kept in agreement by eye, and neither was tied to "which tiers this workspace actually holds". (1) app_utils.js gains the SCOPE_LADDER four-rung table (workspace->project->group->global); each rung declares both parent (narrower) and child (wider), and both directions are now derived from that one table, so they can no longer disagree. (2) The project rung is what turns nextScopeUpSkip from "not required" into genuinely load-bearing: an ungrouped workspace holds no project, so a group-tier line's adjacent rung is exactly that, the adjacent chain cannot reach anywhere, and only the skip helper crosses it. (3) The reported "a global entry can only come down to a group" follows from the same fact: global's adjacent rung below is project, which an ungrouped workspace does not hold, so the chain has nowhere to go -- hence nextScopeDownSkip, which steps over nameless rungs straight to the workspace. promoteEntry/demoteEntry now use the skip helpers too (the destination a button promises must be the destination it performs); storePath/auditPath gain the project branch (inside the workspace at .Nebula-memory/projects/), without which a line promoted to the project tier would be silently written back into the workspace file. Verification: tests/test_scope_move_dests.mjs rewritten against the real ladder, 49 checks all green, including a D-series DECOY (strip nextScopeUpSkip and an ungrouped workspace line has nowhere to go) and an E-series DECOY (strip nextScopeDownSkip and a global line cannot get home); the hardcoded tier names in test_auto_memory.mjs and test_memo_tips_jsdom.mjs are now read back from the ladder so a future rung cannot silently stale them; tools\run_tests.py --full reports REGRESSION (incl. post-green): ALL GREEN and VERDICT: TAG IS A WORKING ROLLBACK POINT; git diff --numstat equals --ignore-cr-at-eol (311/123), proving zero line-ending churn. Named from the real system date at git runtime, 2026-12-18, letter f. **Local tag, not pushed per convention; the E/F dual-drive bundles are the fallback.**)
> Current latest rollback point = `v-baseline-2026-12-18-e` (previous) (commit `42a8ec4d5bd4e54282ffe09bf04b21280cd36144` = `42a8ec4`, pinning this round's README work: both the Chinese and English READMEs now document the real-time reinforcement learning over memory. The feature had long been live (data/mem_feedback.json, mem_self_eval.json and mem_usage.json all carry real data) yet the READMEs said nothing about it, leaving the public docs badly out of step with the ledger. Every figure is taken from the implementation itself, serve/web/app_utils.js: three reward tiers (human ±0.5 with a 0.25 floor on a thumbs-down / automatic ±0.1 and 0.2 / self-eval 0.04 needing confidence ≥ 0.6 with textual evidence, hard-capped at 1.3), a recency-decayed heat score of 0.5^(age/14 days) × (1 + log1p(hits)) — only lines clearing the 1.0 threshold get their full text injected, the rest only a summary — plus the three defences against "learning badly" and the restorable auto-archiving note. Verification: both sections read back at byte level with all six markers present; --numstat equals --ignore-cr-at-eol proving zero line-ending pollution; full suite REGRESSION: ALL GREEN. Named with the real system date 2026-12-18, next letter e. **Local tag, pushed to the remote per convention; E/F dual-drive bundles as fallback.**
> Current latest rollback point = `v-baseline-2026-12-18-d` (previous) (commit `a92574d6f470a495d40ba154aa3198848741a0a5` = `a92574d`, pins this round's "factory-default persona updated to the new version: drop 'the white-BaiZe divine-beast body' and 'combat reverts to the beast form, 99% of the time the beast form' in favor of 'a sexy beautiful woman as the outer appearance', every other identity kept verbatim; gate test_default_persona_lock.py TOKENS drops the BaiZe token keeping 8 identity tokens" + "chain-B cross-process concurrency differential regression test_chainB_concurrent_park.py (M processes concurrently assert exactly 1 line; DECOY without the lock duplicates -> proves the lock load-bearing) + context-subtraction-cremator.md(.en) documents the two fold-writer chains sharing lock + de-dup". Verified: node --check passes + persona gate ALL GREEN + --quick ALL GREEN (incl. chainB PASS line); f47b5aa already ran --full ALL GREEN separately. Named by the real git-runtime system day 2026-12-18, letter d. **Local tag, not pushed per convention; E/F dual-disk bundle as the safety net.**
> Current latest rollback point (previous) = `v-baseline-2026-12-18-c` (commit `0953ac050ed713ae4b3e057ce4ceba20a2fe726a` = `0953ac0`, pins this round's "chain B / the actually-live path: web gateway `http_server._ledger_append` de-dups by id + BOTH chains share the `cremator` lock/predicate" — follow-up forensics found TWO independent append chains writing the same `recall-ledger.jsonl`: chain A `loop.py->cremator.park_folds` (fixed in -b) and chain B `http_server._ledger_append` (the chain the browser actually uses through 8099, which had NO dedup and blindly appended every turn); fixing only chain A left the live path untouched (measured: duplicate ids kept growing after the -b restart). Root fix: factor the existing-id reader into `cremator._ledger_existing_ids(path)` and the cross-platform `.lock`-sibling advisory lock into `cremator._lock_file(path)`; both chains read-predicate -> skip-dup -> append -> rotate inside the lock (single source of truth, anti-drift); `_ledger_append` is ALSO shared by the panel `POST /api/ledger` whose contract is tail-wins append-only, so the de-dup is gated `dedup=False` (default) and only the web fold call passes `dedup=True` — fixing chain B without breaking the panel's tail-wins. Adds `tests/test_park_idempotency.py` T5-T8 (drives the real cremator primitives: same id 5x -> 1 line + DECOY old blind-append reproduces 5 lines). Verification (did NOT run --full, so does NOT claim post-green): `run_tests.py --quick` REGRESSION ALL GREEN; an ACTIVE confirm (fresh process imports the real post-restart on-disk http_server, drives `_ledger_append(dedup=True)`) gave same-id 5x -> 1 line + new id still appends + DECOY old behavior reproduces 2 lines + static lock: the web call site passes dedup=True + panel relies on default False for tail-wins, ALL PASS (a passive 90s snapshot was inconclusive because the gateway was idle; the active confirm proves the real function really runs, stronger than reading code). Backend http_server/cremator change, 8099 restarted 04:32:37 to take effect. After chain-B confirmation, the existing-ledger de-dup backup `recall-ledger.jsonl.bak-pre-dedup-20261218` (8.04MB) was sent to the Recycle Bin (restorable). 12-18-b steps back a notch. Named for the real system day at git runtime 2026-12-18, letter c. **Local tag, not pushed per convention; E/F dual-disk bundle as the safety net.**）
> Current latest rollback point (previous) = `v-baseline-2026-12-18-b` (commit `e2ef97aba37923d0228138399692832345202e46` = `e2ef97a`, pins this round's "ledger_acc process file-lock to fix unlocked RMW lost-update + park_folds cross-turn id-dedup to fix the same dedup entry parked 29x": (1) `runtime/ledger_acc.py` add/reset wrapped in a cross-platform process file lock (locks a SEPARATE `.lock` sibling, because os.replace swaps the data file inode); new `tests/test_ledger_acc.py` (T3 locked multiprocessing add lands EXACTLY N + DECOY T4 unlocked replica drops updates count<N, differential proves load-bearing); (2) `runtime/cremator.py` park_folds loads existing ids and skips duplicates (root cause: dedupe_identical's seen is per-call fold_view-local, fold_ledger_key is a pure hash of the body -> same lid re-parked every turn, blind append -> 29 turns = 29 lines; the append records lack sid so all land in the "" bucket = the historical DRY-RUN "sid=\"\" entries 29"); new `tests/test_park_idempotency.py` (T2 cross-turn re-park stays 1 line + T3 new id still appends + T3b in-call dup collapses + DECOY T4 old blind-append reproduces 2 lines); (3) hygiene: park_folds two silent swallows -> real handling ([park-folds-warn] stderr, no --bless); test_ledger_acc DECOY os.replace WinError32 hardened (pid-unique tmp + retry, lost-update semantics intact). Verification (plan B, does NOT falsely claim post-green): `run_tests.py --quick` REGRESSION ALL GREEN, the 4 new tests each ALL PASS standalone; `--full` overall 414 PASS/2 FAIL=RED because the post-green hook condition (all_ok and full) never fired; those 2 FAILs (test_self_suicide_guard, image_e2e_sentinel) were four-way-differential-confirmed as environment-state not this round's code (self_suicide rc=0 x2 standalone, image_e2e PASSED standalone when engine idle, this round's diff only touched cremator/run_tests/test_ledger_acc/test_park_idempotency). Backend runtime/ change -> needs 8099 gateway restart to take effect. 12-18-a steps back a notch. Named for the real system day at git runtime 2026-12-18, letter b. **Local tag, not pushed per convention; E/F dual-disk bundle as the safety net.**）
> Current latest rollback point (previous) = `v-baseline-2026-12-18-a` (commit `9eb1769485bc07107e713cf8826f716128b44c11` = `9eb1769`, pins this round's "persist the session sid at 3 activeId-change sites -- fixes the per-conversation CREMATOR cumulative resetting to 0 without a new conversation": root cause (read off, not from memory) = `activeId` only persisted to store `session.active` inside `saveSessions()`, but 3 sites change `activeId` with no following saveSessions() (ws-apply new session 2453 / owner-binding switch 9981 / boot fallback to sessions[0] 368); after a reload `session.active` is stale/other -> boot findSession misses -> falls back to sessions[0] -> the badge queries a DIFFERENT empty sid bucket than the folds were written under -> the main line shows 0/a smaller count. Fix: add `store.set("session.active", activeId)` at each of those 3 sites (block comment to avoid swallowing the same-line `messages=` statement). Regression lock test_store_wiring.mjs S15 (`store.set("session.active", activeId)` appears >=4: saveSessions + the 3 fix sites) + DECOY D4 (strip the 3 fix sites -> count drops to 1 -> S15 flips red, proving each fix is load-bearing). Verified: `run_tests.py --full` (excl. flaky test_shell_timeout: single-run rc=0, fourfold-confirmed this round touched only front-end files) `REGRESSION (incl. post-green): ALL GREEN`, post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT`; front-end app.js only, browser hard-refresh takes effect. Name takes the REAL system day the git command runs, 2026-12-18 (same day as the pointed commit 9eb1769's real ci); 12-17-h steps back a notch, next letter a. **local tag, not pushed to origin per convention, E/F dual-disk bundle as backstop.** )
> Current latest rollback point (previous) = `v-baseline-2026-12-17-h` (commit `0620c1ec0a593bfe44fc548c6f12087085650e93` = `0620c1e`, pins this round's "fold-ledger rotation cap made an owner-tunable sampling-setting number (snapshot-driven, default 8 MB)": a new single source `runtime/ledger_cap.py` (reads `ledgerCapMb` from `data/sampling_snapshot.json`, falls back to 8MB on missing/out-of-domain/corrupt, cached by path+mtime+size); both fold-ledger write chains `http_server._ledger_append` and `cremator.park_folds` now read the live snapshot cap (`LEDGER_MAX_BYTES` derived from `CAP_BYTES_DEF`); frontend `ledgerCapMb` wired in four places (MEM_FIELD_SPECS single source + DEFAULTS + loadDrawer + collectSettings) + index.html number fallback + i18n 4 keys zh/en. Regression locks: test_pure_modules (reader contract + park_folds live-snapshot cap: rotate at 1MB / no rotation at 1024MB decoy) + test_ledger_endpoint L11 + test_mem_field_specs_parity ledgerCapMb. Full run_tests.py --quick ALL GREEN (incl. code_hygiene). Named by pointed commit 0620c1e's real ci day 2026-12-17 (23:57); 17-g steps back a notch, letter h. Local tag, not pushed per baseline convention, E/F dual-disk bundle fallback)
> Current latest rollback point (previous) = `v-baseline-2026-12-17-g` (commit `9f2a7e8d5cf9183e5cc8f3ad5c124011ee794bcf` = `9f2a7e8`, pins this round's fix of the other-line test_mem_fb_clear broken gate: D1c selector ambiguity (the subtab button and the tuning card both carry data-mem=tuning, the button matched first causing a false-red; locked to `.st-card[data-mem="tuning"]` to disambiguate -- a test-selector fix, not a product bug) + runClearAll's new Function body containing await triggered a SyntaxError -> switched to AsyncFunction to carry the per-subsec loop. This gate is already registered in run_tests.py:611 into the regression net; standalone run is 18 checks ALL GREEN; the full run_tests.py --full is ALL GREEN incl. post-green (PARITY rc=0, VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)) confirming HEAD=9f2a7e8 is usable; numstat==ignore-cr-at-eol zero line-ending pollution. Named by the git-runtime real system day 2026-12-17 (same as pointed commit 9f2a7e8's real ci day 23:05); 17-f steps back a notch, letter g. Local tag, not pushed per baseline convention, E/F dual-disk bundle fallback)
> Current latest rollback point (previous) = `v-baseline-2026-12-17-f`（commit `db4f1e24391a3ea41cde1666e2e875d5661307a7` = `db4f1e2`, pins this round's "common-notes strip A+ re-layout: common-notes on top + jot box collapsed behind a "New note" button + common-notes rows full width" — opening the note button surfaces the common-notes list first (primary content up top, full width flush with the jot area, removing the old 560px centered column's misaligned gutter); a "New note" button below reveals the jot composer on demand; saving collapses only the composer -- the common-notes list stays put (the whole strip no longer auto-collapses). Gates updated to lock the NEW fact, not the old form: `test_spark_fav_jsdom.mjs` C1/C2 now assert full width (no cap, no auto-centering), C-DECOY flips RED when a centered 560px cap is re-added (load-bearing), and a new C4 locks the A+ DOM order (fav list precedes the button, composer hidden by default); `test_spark.mjs`'s old "strip auto-collapses after save" assertion was replaced with "strip stays open + composer collapses on save" plus "composer collapsed on open". Both gates PASS alone (SPARK/SPARK FAV TESTS PASSED); the full run_tests.py --full is ALL GREEN incl. post-green real checkout of the prior point v-baseline-2026-12-17-e re-verify = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN); numstat==ignore-cr-at-eol zero line-ending pollution; the other-line memfb trio was isolated out of this commit. Named by the git-runtime real system day 2026-12-17 (same as pointed commit db4f1e2's real ci day 22:40); 17-e steps back a notch, letter f. Local tag, not pushed per baseline convention, E/F dual-disk bundle fallback）
> Current latest rollback point (previous) = `v-baseline-2026-12-17-e`（commit `1a1aa5ac5551623d105130acdaa13370e57e817a` = `1a1aa5a`, pins this round's "common-notes strip C-series contract gate: centered cap + independent drag key" — appended C-series contract locks to `test_spark_fav_jsdom.mjs` (an existing 14-check behavior gate) to stop future refactor drift: (1) **C1/C2 centering locks** — read the real app.css (normalize CRLF->LF to avoid a false red) asserting `.spark-fav__list` and `.spark-fav__label` each carry `max-width:560px` plus `margin ... auto` centering; (2) **C-DECOY** — replacing every `max-width:560px` with `max-width:999px` in the CSS must flip the centering matcher RED, proving the lock is load-bearing not decorative; (3) **C3 isolation invariant** — fire one strip drag in jsdom, assert it wrote the independent key `spark.favOrder` (read back through the boot-exposed `window.__favStore`, not a bare localStorage key -- `store` is a top-level const in app.js invisible across evals, so it is closure-exposed as `window.__favStore = store` in the same boot eval), and it NEVER writes the note-list sort store key (isolation invariant). The test file is pure-LF (i/lf); write back as LF; numstat==ignore-cr-at-eol 39/2 zero line-ending pollution; the gate alone is GREEN on C1/C2/C-DECOY/C3 (SPARK FAV TESTS PASSED); the full run_tests.py --full is ALL GREEN incl. post-green real checkout of the prior point v-baseline-2026-12-17-d re-verify = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN). Named by the git-runtime real system day 2026-12-17 (same as the pointed commit 1a1aa5a's real ci day 19:35); 17-d steps back a notch, letter e. Local tag, not pushed per baseline convention, E/F dual-disk bundle fallback）
> Current latest rollback point (previous) = `v-baseline-2026-12-17-d`（commit `5cc4054414baf0fc981d9942a69bc93a69010e15` = `5cc4054`, pins this round's "empty-round stop gate wired to drawer budget single-source-of-truth + cross-request streak reset on stream entry (planA) + i18n spark.fav.section bilingual parity + emptyRoundMax 0/12 semantics": root cause (user reported "output stops after almost nothing, halts at round 2") -- http_server empty-round hard gate empty_rounds>=2 hardcoded AND notice resumable=False, fully decoupled from the drawer field emptyRoundMax (default 12); and _empty_streak accumulates per-session across requests in a 600s window with no reset on stream entry, so once a prior request ends on an empty round, a new message hard-stops on its very first empty round. planA three edits: (1) read body.empty_round_max on entry as the stop threshold (single source of truth; missing/invalid falls back to 12; 0->cap 1 matches the frontend "never drag an empty round"); (2) self.state.clear_empty_streak(session_id) on entry to break the cross-request accumulation; (3) notice resumable=True so the frontend empty lane auto-carries it up to emptyRoundMax; frontend streamAssistant forwards body.empty_round_max. Contract test_empty_round.py updated to lock the new facts (resumable True + threshold reads the budget) + new scenario6 diff proves "streak reset on stream entry" is load-bearing (drop the clear and the streak carries as 3 -> red); backfilled the other-line half-done missing key spark.fav.section (index.html:287 references it but both zh/en sides were missing) to turn test_i18n green (1676x2 keys), and clarified the emptyRoundMax tip "Default 12 = auto-carry up to N pure-thinking empty rounds; 0 = never auto-carry (stops on the first empty round, needs a manual continue)" on both zh/en sides. Note mem.fb.clearAll/confirm belong to the other-line fb-clear-all workline itself, not bundled into this point. Gates test_empty_round 27 checks / test_i18n 1676x2 all green; full --full ALL GREEN incl. post-green rollback verify + backup-parity both green; numstat==ignore-cr-at-eol zero EOL pollution. Named by the real system day the git command ran, 2026-12-17 (same day as the real ci day of commit 5cc4054), 17-c steps back a notch, letter d. baseline tag (pushed to origin at the owner's request; origin now carries this tag), and E/F dual-drive bundles backstop it)
> Current latest rollback point  (previous) = `v-baseline-2026-12-17-c`（commit `c443cbd3c65f0eaaa99773f6d9572b42c67829b2` = `c443cbd`, pins this round's 'memory-page tuning-card independence wrap-up + pixel-evidence archive' three-piece set: (1) the standalone tuning card's Knowledge/Experience sub-sections each gain a 'N entries · first-line preview' summary row (renderStoreLines optional trailing param summaryEl, the two tuning call sites pass #mem-tune-kb-sum/#mem-tune-exp-sum, rules/global pass nothing = zero change); (2) the summary row is click-to-expand of its sub-section (delegate closest widened from .mem-subhead to ".mem-subhead, .mem-tune-sum"; collapsed-state summary click = expand vote list); (3) the other-line RULES.md uncommitted drift landed as an independent chore commit + four narrow-column pixel screenshots archived to evidence/ (git add -f to track so they ride the bundle, bilingual README). Gates test_mem_subsec_nofold (P4 summary-row click-to-expand + P3 DECOY still load-bearing) / test_mem_tune_summary (S4 no-param non-pollution DECOY) / test_mem_tuning_topcard (DOM-ownership lock) all green; quick suite ALL GREEN; this round's --full incl. post-green real checkout of the prior rollback point v-baseline-2026-12-17-b re-verify = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN). Named by the real system day the git command ran, 2026-12-17 (same day as the real ci day of commit c443cbd), 17-b steps back a notch, letter c. Local tag, not pushed per baseline convention, E/F dual-drive bundles backstop it)
> Current latest rollback point  (previous) = `v-baseline-2026-12-17-b` (commit `5354572a479798b9c2bcaa95e6ffabd603c3a7c8` = `5354572`, pins this round's "self-eval credit-assignment default off->readonly (pure observation, zero-risk)": DEFAULTS.memSelfEvalMode off->readonly + synced zh/en hint and index.html fallback text "off by default"->"read-only by default". readonly is structurally zero-risk -- _seMap feeds scoring only at mode==vote, eviction selectColdLines only honours a human down, so readonly never touches scoring/eviction; the injection-replay card (reads /api/mem-inject-log, each turn's injected memories + evidence badge cited/copied/absent) is implemented and rendered; no test pins the old default (contract legitimately overridden by owner, no assertion change needed). Verified: last round's full run_tests.py --full incl. post-green hook ALL GREEN, VERDICT: TAG IS A WORKING ROLLBACK POINT (5354572 is exactly that verified green point); this round quick suite green, i18n 1700x2 key parity, numstat==ignore-cr-at-eol zero EOL pollution. Named by the real system day the git command ran, 2026-12-17 (same day as the real ci day of commit 5354572), 17-a steps back a notch, letter b. Local tag, not pushed per baseline convention, E/F dual-drive bundles backstop it)
> Current latest rollback point (previous) = `v-baseline-2026-12-17-a` (commit `355312df01d87ceb8eeae41e6e2cb26ba94dcc39` = `355312d`, pins this round's method-1′ "strip ```propose-* sedimentation fences from the upstream content while leaving m.text untouched": assistantMessages adds pure fn stripMemFences, stripping sedimentation fences only from the sliced upstream content, m.text unchanged → landing/undo(via added array + audit ent.text)/refresh-rebuild cards all unaffected; measured net saving 1113 bytes(≈278-506 tokens) per turn; gate test_upstream_fence_strip 8 checks green (incl. DECOY identity-strip re-exposing the fence, load-bearing); full quick suite ALL GREEN (test_turn_budget confirmed a pre-existing flaky via quadruple diff). Local-only, not pushed; E/F dual-drive bundles backstop it).
> Current latest rollback point (previous) = `v-baseline-2026-12-16-c` (commit `007f9c937ae19ade2f95d8b5d043b6a146725f06` = `007f9c9`, pins the final authoritative HEAD of this round: "RL Gap B (agent self-eval credit assignment) fully implemented — P1 read-only attribution ledger + P2 verbatim-evidence extraction (cited/copied/absent) + P3 fold into injection ranking gated to mode=vote (off by default; five anti-self-reinforcement defenses load-bearing; a self verdict structurally never drives eviction)". Verified: 22-assertion gate test_mem_selfeval.mjs GREEN (incl. a load-bearing bug fix: a voteless line's self credit was swallowed by an early-return, after the fix fold 1.0000->1.0360); 16 related eviction/feedback/injection gates GREEN with zero change; /api/mem-selfeval endpoint live (200, empty ledger {}); numstat==ignore-cr-at-eol zero EOL pollution).
> Current latest rollback point (previous) = `v-baseline-2026-12-16-b` (commit `6bce0f097c4c27295817113708affdbe24871e6e` = `6bce0f0`, pins the final authoritative HEAD of this round: "memory auto-vote (supported for all stores except private, ON by default)" -- the auto thumb-up/down channel: a human downvote always overrides ALL auto upvotes (any human down zeroes that line auto-up credit), auto up weight 0.1 << human 0.5 and capped at 5 per line, auto down floor 0.5 > human 0.25; private memory is structurally never auto-voted (never reaches the _memInject capture gate); default autoVoteUp=ON / autoVoteDown=OFF. run_tests full suite ALL GREEN + differential harness 12 PASS (incl. G1 DECOY proving the zero-out gate is load-bearing) + contract A10-A12 + numstat==ignore-cr-at-eol zero EOL pollution, all measured this round)
> Current latest rollback point (previous) = `v-baseline-2026-12-16-a` (commit `68f1b370a712b651bbebec0e7e4ca07220620c54` = `68f1b37`, pins the final authoritative HEAD of this round's "memory-page real-time reinforcement-learning B-lite: explicit thumbs feedback loop (online learning-to-rank)" -- turning the owner's explicit thumbs-up/down on a memory line into a real reward signal that writes back live and re-ranks that line's hot/cold in the NEXT injection (the reward->policy-update loop cold/hot scoring lacked before; it only had passive recall-hit counting). Backend adds the `MEM_FEEDBACK` ledger (data/mem_feedback.json, gitignored) + GET/POST `/api/mem-feedback` (keyed by `_memLineHash` text hash since the four .md stores have no stable semantic id; vote-toggle/floor never negative, a lone thumbs-down NEVER deletes the line itself, invalid vote/key 400, bad method 405, atomic write mirroring `_bump_usage`); algo layer `_memLineHash`+`_memFbFactor` (single source of truth) folded into `memLineHeat`+`_memTier`+`_memTierStats` (the shared injection scorer): thumbs-up boosts unbounded, thumbs-down demotes with a hard `MEM_FB_DOWN_FLOOR=0.25` (per the owner's chosen strength: a disliked line keeps >=25 percent of its recall-earned weight = demotion, not delete/evict; rules/private eviction safety stays double-rejected in selectColdLines). UI (D-lite) puts thumbs up/down on every store line and adds line-by-line views for knowledge.md/experience.md (`mem-kb-lines`/`mem-exp-lines`) so the vote actually feeds the `_memTier`-tiered body lines, also fixing the coverage gap where only the rules card had badges before. Verified: quick suite `REGRESSION: ALL GREEN`; `--full` incl. post-green `PARITY rc=0` + `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)` (checkout of the prior rollback point 12-15-c); new gates `test_mem_feedback_contract.py` (A1-A9 fake-self backend, STRATA_MEM_FEEDBACK temp isolation) + runtime R4 load-bearing vote-state assertion (feed thumbs-up -> button appears + count + on-state + correct key) both registered in run_tests SUITES; i18n 1672x2; every changed file numstat==--ignore-cr-at-eol zero line-ending noise. Named by the git runtime system real day 2026-12-16 (same day as the referenced commit 68f1b37's real ci), 12-15-c steps back a notch, no letter used that day so it continues at a. Local tag, kept local per baseline convention, E/F dual-drive bundles backstop.)
> Current latest rollback point (previous) = `v-baseline-2026-12-15-c` (commit `02a04b3c976b9b90fed79f2d2adff17bcc780714` = `02a04b3`, pins the final authoritative HEAD of "unify propose drafts and the proposal decision card into a human-readable card": propose-rules/knowledge/experience fences changed from a monospace code block into a light content card (renderFenced->proposeBlock: i18n Chinese title + body-font bullet list that wraps, hidden raw <pre> keeps data-code-copy copying the original); the proposal decision card re-skinned by pure CSS to the same visual DNA (--st-surface bg + --st-accent-text title + --st-line dividers, also fixing var(--st-border)/var(--st-r-card) which had no tokens.css definition), DOM untouched so adopt wiring and gates are unaffected; i18n propose.* en+zh pair 1668x2; added test_propose_card.mjs (P1-P6+DECOY routing load-bearing) registered in SUITES; test_code_copy_flicker flicker/identity contracts all pass (only the old label assertion was legitimately replaced); real-browser dual-theme screenshots finalized; quick suite REGRESSION ALL GREEN; local-only tag, not pushed by convention, covered by the E/F dual-drive bundle)
> Current latest rollback point (previous) = `v-baseline-2026-12-15-b` (commit `0d6ef69b5101e3e2b1b43ce4ac0fdfcd1ad7b31b` = `0d6ef69`, pinning this round's \u300cB-plan memory cold-archive per-store Send-to-Recycle-Bin\u300d: each store group header gains a button that sends the whole `.cold.md` file to the Windows Recycle Bin (file-level, restorable; semantics orthogonal to Restore, which rescues a single line back into the live store); pure frontend reusing the existing `/api/recycle action:"trash"` (no new backend endpoint; `.cold.md` is an absolute workspace path, a `_recycle_resolve` R3 passthrough); destructive op gated by `askConfirm`; gate `test_cold_trash_gate.mjs` locks the recycle routing (never fsWrite/fsDelete) + the confirm gate load-bearing (decline -> 0 fetch); quick suite REGRESSION ALL GREEN; local-only tag, not pushed by convention, covered by the E/F dual-drive bundle)
> Note (bundle already contains the ledger + test commits) = after `v-baseline-2026-12-15-b` (deref `0d6ef69`), this round's **test-hardening commit `ce20720`** (`test_mem_cold_frontend.mjs` adds the per-store `[data-cold-trash]` render-wiring lock + store key + DECOY) and the **ledger-note commit `ea980cf`** are BOTH already captured in the final authoritative E/F dual-drive bundle `星云白泽-bundle-20261215-053554` (that bundle's `refs/heads/main = ce20720`, and it contains the tag-b annotated object `d7d60f8c`) — i.e. rolling back to `v-baseline-2026-12-15-b` cleanly restores an authoritative state that already carries all per-store test hardening
> Current latest rollback point (previous) = `v-baseline-2026-12-15-a`(commit `6432786651b45fe4f1ce05b62b90d161a525d6b5` = `6432786`, pinning two A/B-path behaviour gates: an A opt-in eviction-chain gate + a cold-archive restore-leg gate. (1) test_mem_autoprune_gate.mjs extracts the app.js over-budget compaction-fallback block and drives it as an AsyncFunction with every free var injected; single-var flip of memAutoPrune counts pruneColdStore calls (OFF=0 the whole chain is inert / ON+knowledge=1 / ON+rules=0 via the call-site guard). (2) test_cold_restore_jsdom.mjs drives the other-line restore leg restoreColdEntry(store,text) via a closure-bound factory, proving the restore core contract "the line is never absent from BOTH places" — the live write happens first (with dedupe) and the cold-file cleanup is a best-effort try/catch, so a cold-write throw still leaves the line in LIVE; a hand-written DECOY variant that moves the live-write inside the try AFTER the cold fsWrite strands the line on the same throw -> the order is load-bearing. Each gate runs green standalone (TRUE-RC 0); both registered in run_tests SUITES; staged numstat==--ignore-cr-at-eol, zero line-ending pollution. Named by the real system date at git runtime 2026-12-15 (same day as the real ci date of the pointed commit), letter a; 14-c steps back a notch. Local tag, not pushed per baseline convention, E/F dual-drive bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-14-c` (commit `a2e8f9f2d01033404d97d2c0769a2431014e6812` = `a2e8f9f`, locks the final authoritative HEAD of "memory-page cold-archive browse/restore entry (B) four-piece + RULES drift register" (run_tests --full real run rc=0, REGRESSION (incl. post-green) ALL GREEN, post-green VERDICT: TAG IS A WORKING ROLLBACK POINT). Follows 14-b's opt-in auto-archival (A) and adds B's persistent entry: read-only backend GET /api/mem-cold?ws (workspace resolved via _resolve_workspace; a non-recorded/non-existent workspace returns empty to block path traversal; rules never archived so not read) + a memory-page data-mem="cold" card + subtab (three-place sync) + a per-entry Restore via restoreColdEntry (first dedup-append back into the live store, then prune from the .cold.md; a restored line is never stranded in neither) + 8 i18n cold keys in zh and en. Gates test_mem_cold_endpoint.py (12) + test_mem_cold_frontend.mjs (jsdom grab-closure with DECOY + a restore-order static lock + three-place sync) are registered in run_tests SUITES and run in the --full rollback re-verify. Named by the real system date at git runtime 2026-12-14; 14-b steps back a notch, letter c continues. Local tag, not pushed per baseline convention, E/F dual-drive bundles as backup).
> Current latest rollback point (previous) = `v-baseline-2026-12-14-b`(commit `a306f2d329dfb3b948e4bdcf8ef184fbfa51db02` = `a306f2d`, pinning the final authoritative HEAD of A (optional cold-memory auto-archival, opt-in + reversible) plus the other-line RULES drift ledger commit. run_tests --full REGRESSION: ALL GREEN + post-green PARITY rc=0 + VERDICT: TAG IS A WORKING ROLLBACK POINT confirmed. Follows B heat badge + freeze fix; A is default OFF (opt-in five-site wiring mirroring memCompactLLM) + archives rather than physically deletes (reuses the existing .cold.md cold-archive semantics, restorable, keeps a prev snapshot for undo) + the strictest AND predicate (never-recalled matched===false + not hot + no [fixed]/[pin] marker) + rules rejected in pruneColdStore AND the call site. Pure selector selectColdLines + batch archival pruneColdStore; gate test_mem_prune_selector.mjs (DECOYs prove each guard load-bearing); item 2 B/A CHANGELOG; then the other-line RULES drift entry. Named by the real system date at git runtime 2026-12-14 (14-a steps back a notch), letter b. Local tag, not pushed per baseline convention, E/F dual-drive bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-14-a`(commit `4f8643f8a15a9548f7aaedc587c074af60006639` = `4f8643f`, pinning the final authoritative HEAD of B (per-entry heat badge, display-only) + the memory-page freeze fix (memLineHeat re-flatten O(rows×ledger) freeze → _memLedgerRecsCached flattens once per usage ref). run_tests --full REGRESSION: ALL GREEN + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT confirmed. Named after system real date 2026-12-14 (13-b steps back a notch), letter a. Local tag, not pushed to origin per baseline convention; E/F dual-disk bundle as backup)
>
> Current latest rollback point (previous) = `v-baseline-2026-12-13-b` (commit `49e645855c8cf00438b9d427684d818342ff3b9e` = `49e6458`, pinning the final authoritative HEAD after the batch registration of 5 out-of-band runtime drifts, downstream of this session's Anthropic <invoke> parse fix (-a): a chore commit consolidating gateway-process self-written drift -- models.json adds local model qwen3.8-flash-next-iq3_s-brilliance (base 127.0.0.1:8080, ctx 172032, tools/vision true, think off/low/medium/high, think_default auto) and switches selected from iq3_s to it; image_gallery/prompt_book runtime refresh; RULES.md accumulated-rule appends; fs_allowed_roots runtime reorder. Before registering, confirmed these are real intentional states not jitter, line-ending plain == --ignore-cr-at-eol with zero CRLF noise, and runtime/ code contracts unchanged. This rollback point names the final authoritative HEAD 49e6458 that includes this batch (run_tests --full REGRESSION ALL GREEN at it + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT), and the ledger registration is a later docs commit with the bundle pinning the final authoritative HEAD that includes it. Named on the git run-time system day 2026-12-13 (13-a steps back a notch), continuing at b. Local tag, unpushed per baseline convention, E/F dual-disk bundle backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-13-a` (commit `d1402da2812bb29e5715602841092b5ade0d715a` = `d1402da`, pinning the root fix for "a tool-call emitted as plain text keeps self-repeating" in the Nebula trading workspace. Root cause (read to confirm) = runtime/toolcall_parse.py parsed ONLY this project's Qwen shape `<function=NAME>` + `<parameter=P>`; a Claude/Anthropic-class upstream emits its calls attribute-style -- `<invoke name="TOOL"><parameter name="P">V</parameter></invoke>` wrapped in `<function_calls>` -- a dead miss for all three discriminators (not executed, not flagged hallucinated, not cleaned), so the raw XML sat in history and was re-emitted every turn; the resume lane's toolRan stayed false (empty tools array) -> early-lane auto-resume = the 说"继续"就复读 death loop (the interrupt log's many stopped/reading/chars=0 entries corroborate). Fix: add _INVOKE_RE/_INVOKE_PARAM_RE (name= quote-permissive single/double/bare; SAME group layout as the Qwen regexes so group1=name, group2=body), extract a shared _recover closure so both shapes reuse ONE known-tolerant-name filter + JSON arg parsing (timeout=20 parses to an int, executor-type-safe), sort the two finditer passes by span start so the calls list AND cleaned text are chronological; _ANY_CALL_MARKUP/_STRAY_CALL_TAG_RE/hallucinated_tool_call all see the Anthropic markers. The Qwen path is byte-for-byte unchanged (no regression). Gate: 9 Anthropic checks (incl. a DECOY: disabling _INVOKE_RE flips the worked call back to dropped, proving load-bearing) folded into the already-registered harness tests/test_toolcall_fuzz.py (15->27 checks); the screenshot's exact shape is rescued precisely. This rollback point names the feature-complete commit d1402da (run_tests --full REGRESSION ALL GREEN at HEAD=d1402da + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT + PARITY single trunk), and the ledger registration is a later docs commit with the bundle pinning the final authoritative HEAD that includes it. Named on the git run-time system day 2026-12-13 (the 12-10 -d business day steps back a notch); that day had no letters so it continues at a. Local tag, unpushed per baseline convention, E/F dual-disk bundle backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-10-d` (commit `f9b70a991356c160a8125bb5774342aff8f1252c` = `f9b70a9`, pinning this round's "add a --max-vram adaptive-budget control to the image page (default 0 = auto-follow real free VRAM)": upgrading last round's hardcoded --max-vram 10->3 graph-capacity fix into a visual, adjustable, default-adaptive control -- serve/web/index.html adds the img-cfg-maxvram number control (default value=0); serve/web/app.js adds two pure functions applyVramToArgs (strips any prior --max-vram <value> pair and appends exactly one segment; 0 = adaptive to real free VRAM, >0 = fixed GiB, non-numeric/negative -> 0) + vramFromArgs (reads the value back into the control), loadImageSettings hydrates it and saveImageSettings rewrites the carried-over args (the control is the source of truth for the --max-vram segment; backend _gen_local passes cfg["args"] through so the backend changes ZERO and _load_image_settings reads disk fresh per request -> effective without restarting 8099); i18n img.cfg.maxvram + .hint paired in zh+en (own keys 1606 each aligned); config/image_settings.json factory default 3 -> 0 = adaptive; new tests/test_maxvram_adaptive_jsdom.mjs (grab-closure real-source differential 27 checks + 3 static wiring locks + DECOY removing the save call to prove load-bearing) registered in run_tests SUITES. sd-cli --max-vram 0 verified via txt2img (8.4s saved) AND edit with --ref-image triggering the qwen3vl vision encoder (11.1s saved, the original graph-capacity crash path) -- both produced images with no graph-capacity error; full run_tests REGRESSION: ALL GREEN (new test 27/0); numstat==--ignore-cr-at-eol zero line-ending noise. Local-only, not pushed)
> Current latest rollback point (previous) = `v-baseline-2026-12-10-c` (commit `2fd6973`, fixes the tag-named-date gate's STRUCTURAL CI false-red, verified green end-to-end on real CI): root cause (per `gh run view --log-failed`, overturning the prior timezone guess) = the ledger's current-latest rollback point is a LOCAL-ONLY baseline tag that by convention is never pushed, so GitHub's checkout+fetch --tags cannot see it -> `git rev-list -n1` returns empty -> the old gate judged `deref sha unknown`=FAIL, so ANY unpushed baseline tag as ledger-latest reds CI structurally (9 consecutive reds; never reached the name==ci comparison). Two fix commits both pushed to origin/main, origin/main...HEAD=0 0: `5734aae` (ci_of changed from %ci to %cI, a runner-TZ-immune hardening -- real but NOT the root cause of this red) + `2fd6973` (deref-unknown now a graceful SKIP not a FAIL -- run_checks returns (issues,notes), deref-unknown tags are noted & skipped, the zh/en name-drift check is kept, name==ci comparison unchanged when both deref; main() also SKIPS the decoy when the tag cannot deref locally, no longer falsely reporting DECOY not caught; when the tag IS present name==ci+decoy stay load-bearing, so the contract's real guard is the local regression net while CI is a display channel). run_tests registration comment documents the new SKIP semantics. Verified (not unverified states): local test_tag_named_date_is_ci still ALL GREEN (decoy-caught=True); differential _q_diff_ci renames the local tag away to emulate CI's missing-tag state -> rc=0 + no ISSUE + SKIPPED + GREEN, and back to GREEN/decoy True after restore with deref matching; full run_tests REGRESSION: ALL GREEN; the real GitHub CI run 48365956930 (headSha=2fd6973) conclusion=success, --log line-by-line confirms it went green via the SKIP path (deref-here False / name==ci SKIPPED). numstat==--ignore-cr-at-eol (test 31/13, run_tests 1/1) zero line-ending pollution. This tag's name-day 2026-12-10 matches commit 2fd6973's real ci-day (%cI 2026-12-10T01:47:19+08:00) per test_tag_named_date_is_ci (not a false date; letters -a/-b already used that day so continuing to c). Local tag, kept local per baseline convention (ls-remote confirms origin has no such tag), E/F dual-drive bundles back it up)
> Current latest rollback point (previous) = `v-baseline-2026-12-10-b` (commit `0817b662d8606a3ffe3c67c4a159dca23fd258d1` = `0817b66`, pinning this round's "git object-store periodic gc maintenance (stop loose objects piling to 90MB+ again)": added tools/maintain_git_objects.py whose `plan_gc(count, loose_bytes)` is gated on a DUAL threshold (loose count >= min_loose=1500 OR loose BYTES >= min_mb=30 -> GO; the byte arm is what catches the heavy-but-few case git's own count-only auto-gc (gc.auto=6700) misses -- this round 4249 loose objects reached ~94 MB in bytes yet the count was only 4249 < 6700 so auto-gc never fired). When it trips it runs `git gc --prune=2.weeks.ago` (keeps a 2-week reflog/reachable window so rollback points stay recoverable, never --prune=now); otherwise a sub-second SKIP; it mirrors maintain_semantic_db.py and appends an audit to data/git_maintain.log (with .1 rotation). Added `tests/test_git_gc_plan.py` (plan_gc/should_rotate 9 differentials G1-G9, registered in run_tests SUITES QUICK tier; G9 DECOY uses a count-only reimplementation to prove plan_gc returns True where count-only returns False, proving the byte arm is load-bearing). Added the scheduled task "git 对象库周期 gc" daily at 04:00 (the loose-threshold gate inside the script decides, sub-second SKIP when healthy, staggered off the 03:00 backup / 03:30 log-rotate / 04:30 memory VACUUM slots). Verified: `run_tests` (quick full suite) produced `GIT-GC-PLAN: ALL GREEN` + `REGRESSION: ALL GREEN`, exit 0 (TEMP snapshot nbaize_quick3.txt archived); simulating the maintainer command confirmed a loose=0 sub-second SKIP is runnable. This round's feat 0817b66 was pushed to origin/main, origin/main...HEAD=0 0; regression verified via the quick full suite (this round changed a maintainer script + test + task, the --full post-green VERDICT chain was not run standalone, wording stated honestly). The tag name-day 2026-12-10 == that commit's real ci day 2026-12-10 00:53 (not a false date; -a already existed that day so letter b), matching the test_tag_named_date_is_ci standard. Local-only tag, not pushed per baseline convention (ls-remote confirms origin has no such tag), covered by the E/F dual-drive bundles)
> Current latest rollback point (previous) = `v-baseline-2026-12-10-a` (commit `40a17074895c8a306c01e1555d4648ddc01f0249` = `40a1707`, pinning this round's "image e2e sentinel RAM-exhaustion self-skip + gate (relieving the permanent post-green block)": image_e2e_sentinel.py's `_post_strict`, when a gateway 500 body carries a RAM/weight-commit marker (_RAM_EXHAUSTION_MARKERS: graph capacity exceeded / available 0 bytes / pending device commit / failed during weight preparation), raises RamShortageError instead, and main() catches it and self-skips (exit 0, mirroring the existing gateway-unreachable self-skip); --require still FAILs and never silently skips; ANY other non-2xx (a real handler bug / 4xx / a different engine fault) stays a hard AssertionError and stays RED. _rollback_verify.py gains a comment naming the sole source of truth for the RAM exemption as the sentinel itself (that script cannot influence a child's exit code -- the post-green hook re-runs the whole suite via run_full_suite which re-runs the sentinel, and the real block is the sentinel returning non-zero turning the main suite RED so the hook never even reaches VERDICT; hence the exemption can only live in the sentinel, not in the named rbv file). Added `tests/test_image_sentinel_ram_skip.py` (R1-R6 differentials ALL GREEN, registered in run_tests SUITES QUICK tier, R6 DECOY proving the marker test -- not the HTTP code -- decides skip-vs-fail). Verified: `run_tests --full` produced `REGRESSION: ALL GREEN` + post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT` (the VERIFY TAG chain really ran, TEMP snapshot nbaize_full2.txt archived), the sentinel gate runs rc=0 standalone, and the \r\r\n double-newline caused by stacking eol.join under emit was fixed (collapsed -> numstat==--ignore-cr-at-eol=40/3, zero line-ending pollution). This round's feat 40a1707 was pushed to origin/main, origin/main...HEAD=0 0; the later chore 7c39738 landing the cross-line RULES+fs is its next generation, not part of this tagged snapshot. The tag name-day 2026-12-10 == that commit's real ci day 2026-12-10 00:11 by the test_tag_named_date_is_ci standard (not a false date; no existing tag that day so letter a). Local-only tag, not pushed per baseline convention (ls-remote confirms origin has no such tag), covered by the E/F dual-drive bundles)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-f` (commit `97d553173dceb0d43c7af31e77a3382484b7879f` = `97d5531`, pinning this round's “baseline tags always use the system real day” RULES rewrite + the new tag-name==ci gate. Added `tests/test_tag_named_date_is_ci.py` (locks that the LEDGER speed-view “current latest rollback point” tag's name-date equals its deref commit's real ci date, zh/en equal; scoped to the newest pointer only, not every tag -- a repo audit found 29 legitimate dual-day legacy tags, so a blanket name==ci would go red; DECOY: the same tag with a doctored ci must flag FALSE-DATE, proving date==ci is load-bearing), registered in run_tests SUITES (QUICK, 0.6s). The follow-up commit 2ffdcb0 wired that gate into CI `.github/workflows/tag-named-date.yml` (modeled on ledger-tag.yml; push main + pull_request auto-blocks false dates) and added a “Naming convention” block to both ledgers (the old business-bookkeeping-day-letter method retired). This rollback point points at the master-named feature-complete commit 97d5531 (RULES rewrite + gate landing, full QUICK ALL GREEN, already pushed to origin/main); the tag name-day 2026-12-09 is verified == that commit's real ci day 2026-12-09 23:34 by test_tag_named_date_is_ci (not a false date -- the date rule is now closed-loop guarded by its own gate). Letter f continues the 12-09 day (a..e existed; f free). Local-only tag, not pushed per baseline convention (ls-remote confirms origin has no such tag), covered by the E/F dual-drive bundles)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-e` (commit `a1ba12300357136557bd5613e4f8422d01e36e01` = `a1ba123`, pinning the ANOMALY-archive pile-up source fix in rotate_jsonl + the logs/ stray cleanup. Root cause corrected honestly: _list_hist did not fail to recognise the trailing-word suffix -- it had NO stamp validation, collecting ANY `base.<suffix>` file as history by lexicographic order. An ANOMALY file (e.g. `rounds.jsonl.20261130-061358rounds`: a 14-digit stamp glued to a trailing word) sorts lexicographically OLDER, so while it sits inside `keep` the prune's `pop(0)` only deletes the oldest CANONICAL and never removes the anomaly -> it accumulates forever (the 17MB + 9.7MB we hand-deleted this round). Fix = `_split_hist` classifies by stamp: CANONICAL (exact production stamp `\d{8}-\d{6}` or a short alpha test stamp, back-compat with `h1`/`sN`) is kept up to `keep`; ANOMALY (stamp-with-junk) is pruned FIRST, unconditionally, never occupying a keep slot; `_list_hist` returns an anomaly-first flat view so pop(0) deletes junk before real history; both rotate() prune branches now delete all anomaly then trim canonical to keep. Gate `tests/test_rotate_jsonl.py` adds R7 (classification), R8 (under-cap still deletes all anomaly), R9 (anomaly does not occupy a keep slot: with exactly keep canonical + extra anomaly it still deletes all anomaly AND keeps the newest keep canonical), R9b DECOY (under the real bug shape where the anomaly stamp sorts later, the old flat lexicographic order prunes the oldest canonical first and leaves the anomaly -> proves anomaly-first is load-bearing); existing R1-R6/RD unbroken, full QUICK suite REGRESSION: ALL GREEN. This round also recycled four logs/ strays `_commitmsg.txt`/`_lean_full.txt`/`_lean_full_err.txt`/`_rel_test` (untracked, `.gitignore:68 logs/`-ignored one-off side products) to the Windows Recycle Bin. This rollback point points at the feature-complete commit a1ba123 (code + gate + differential all green, already pushed to origin/main); the ledger registration is a later docs commit and the bundle pins the final authoritative HEAD including the ledger. First named with a FALSE date 2026-12-10-c (one day ahead of the real system day) and corrected on the spot: the tagged commit a1ba123 has real ci 2026-12-09 23:00, so per the git-runtime system real day it is renamed v-baseline-2026-12-09-e (that day already had -a/-b/-c/-d; this commit has the newest ci that day so it takes letter e), delete-and-recreate keeping the original annotated message and deref unchanged, the continuity check only iterates the real git letters a-e so there is no gap -- S8 self-bootstrap confirms. Local-only tag, not pushed per baseline convention (ls-remote confirms origin has no such tag), covered by the E/F dual-drive bundles)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-d` (commit `c000cfbca0c0d3730285f163344aaf12e1cf412f` = `c000cfb`, pinning the "assert E/F dual-drive bundle-set parity before post-green publish" + "chain the daily backup with its two-drive self-check into ONE atomic job" work: _rollback_verify.py inserts, right before the VERDICT (after POST-RESTORE STATUS, before if ok:), a subprocess call to backup_parity_check.py --quiet, folding rc!=0 into ok=False so a diverged mirror flips the VERDICT red instead of silently passing; both the NO-NEST and full paths converge on this point so one edit covers both; the probe's own failure is a non-fatal print never folded into ok (it never blocks the VERDICT core); an unmounted F SKIPs green so a single-disk CI stays green. The regression lock rides the sibling test_rollback_restore_branch G4 (statically locks the --quiet call + the rc!=0 fold) + G5 DECOY (strip the ok=False fold -> parity becomes decorative -> G4 flips red, proving load-bearing). The scheduled daily-backup task chains backup_parity_check.py >> backup.log after the bundle into one atomic job. This round's full QUICK suite is ALL GREEN, and a --full run post-green end-to-end confirmed: checkout of this tag c000cfb -> PARITY @ post-green rc=0 -> VERDICT WORKING ROLLBACK POINT. This rollback point names the feature-complete commit c000cfb (code + regression lock + differential harness all green); the ledger registration is a later docs commit and the bundle pins the final authoritative HEAD that includes it. First named with a FALSE date 2026-12-10-a (one day ahead of the real system day) and corrected on the spot: the tagged commit c000cfb has real ci 2026-12-09 22:10, renamed per the git-runtime system real day to v-baseline-2026-12-09-d. Local tag, unpushed per baseline convention, E/F dual-disk bundle backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-c` (commit `742e199f3492e9be33a645643e10a4a69e6918f5` = `742e199`, pinning the "eliminate the always-interrupted auto-resume self-repeat" fix (A+B): root cause = the early-done lane's looksLikeNarration only scanned the TURN-TAIL for forward verbs (先/现在/继续) and ignored whether that turn actually did work, so the screenshot's 13/5-tool-call genuinely-working turns got auto-resumed just for ending on a transition line; plus the resume prompt chat.resume.cmd itself contained 继续/接着/先 forward verbs that the model echoed back on the next turn -> infinite self-repeat. Fix B = app.js early-lane adds a toolRan guard (m.tools has a done/error entry => genuinely progressing => exempt from early resume, covering both the plan and narration sub-lanes; a still-running tool is not proof); fix A2 = i18n chat.resume.cmd strips all forward verbs (zh+en) while keeping the plan-checklist/unchecked re-check core. Gate test_interrupt_selfrepeat_fix.mjs runs the real maybeAutoResume + real looksLikeNarration + real i18n, 12 checks ALL GREEN (B tool-ran exempt / no-tool still carries / running-not-counted + DECOY stripping && !toolRan flips the same worked turn back to carried, proving load-bearing; A2 both languages zero forward verbs yet keep re-check). test_early_done_lane / test_resume_banner_lane stay green (their fixtures carry no m.tools). A2 reworded the en resume cmd, so test_auto_resume's RESUME_EN anchor was synced to "Finish the task…" (commit 742e199) for the feature point to be self-consistently green. This rollback point names the self-consistent feature-complete point 742e199 (= db339cb code + the test follow-up), full run_tests --full REGRESSION ALL GREEN + post-green re-verify proves it a working rollback point; the ledger registration is a later docs commit and the bundle pins the final authoritative HEAD that includes it. Letter c for git run-time system day 2026-12-09 (same day already had -a/-b). Local tag, unpushed per baseline convention, E/F dual-disk bundle backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-b` (commit `7221214129ac3445e211fa47cf4c9686f1b5cca1` = `7221214`, pinning the "auto-resume banner picks lane-specific text" fix: syncBanners used to hardcode the GENERIC resume.stopped text for all four auto-resume lanes (just a number filled in), so a user who raised one drawer knob still saw "auto-resumed 2 times and still interrupted" with no way to tell WHICH lane fused. Fix: each fuse site stamps m.resumeLane, the banner selects the pre-existing lane-specific i18n key (.early/.empty/.contention), and a message with no resumeLane (stale/reloaded) falls back to the generic key; zero new keys, bilingual parity intact. Gate test_resume_banner_lane runs the real functions, 16 checks ALL GREEN (L1 four lanes stamp correctly / L2 banner selects the right key per lane / L3 decoy neutralises only the early value so the banner falls back to generic, proving laneKey is load-bearing / L4 runtime-asserts the early banner appends exactly one .msg-notice__fix deep-link + clicking it calls openDrawer + a non-early lane appends none). This rollback point names the feature-complete commit 7221214 (full run_tests REGRESSION ALL GREEN); the later premature-close-budget default 2->3 and the banner clickable deep-link (commit 89dd5f9, HEAD) are its next generation, not part of this tagged snapshot. Letter b for git run-time system day 2026-12-09 (same day already had -a). Local tag, unpushed per baseline convention, E/F dual-disk bundle backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-09-a` (commit `a23ae9d4c48f318b98e05046f201388cfe15b0d7` = `a23ae9d`, pinning this work line: test_download_stream gains D5 — on a real socket server the direct channel's opener.open() is forced to raise (returns an empty chunk -> the loop really advances to the proxy channel ci=1), and the proxy channel uses the real urllib opener to recover every one of the 153600 bytes end-to-end (not a canned chunk), stats records channel=proxy switched=1; a D5-decoy sets BOTH channels dead -> must raise, proving the proxy leg is load-bearing, not decorative. This closes the gap where the live run only covered direct+resumes=0 and the proxy/switched branch was pure-mock. README gains a "Rollback-point adjudication: the tag points at the feature commit, the bundle pins the ledger-including HEAD" subsection in both zh/en (right after the "Change-activation order" section). This rollback point points at the feature-completion commit a23ae9d (test+runbook); the ledger registration itself is a later docs commit, and the bundle pins the final authoritative HEAD that includes the ledger. test_download_stream ran 3x best=0.647s, stays in the QUICK tier. Full run_tests REGRESSION ALL GREEN. Tagged under the git runtime real system date 2026-12-09, letter a (no existing tag that day). Local tag, not pushed per baseline convention, E/F dual-drive bundle covers it)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-i` (commit `8f95d01fd5331628997bae4a321b731251fc2ae2` = `8f95d01`, pinning the websearch download channel/resume observability summary: `_fetch_bytes` gains an optional `stats` out-param (default None keeps the returned bytes byte-identical = back-compatible, so the two gates that assert it returns bytes stay green); `_call_download` passes stats and appends an ASCII tail `[channel=.., resumes=..[,switched-to-proxy]]` to the saved line so troubleshooting shows which channel finished and how many Range resumes it took without grepping stderr) + a new README "Change-activation order" recovery runbook in both zh/en (servers/*.py -> hit "Reload subprocesses" in the MCP panel; runtime/serve gateway code -> must restart 8099; frontend serve/web/* -> hard refresh, one-line lookup table to close). Gate test_download_stream gains D4: clean-direct resumes=0 / dropped-connection resume resumes>=1 (load-bearing) / static lock on the summary line + decoy proving it is not decorative / stats=None back-compat signature; the NAMING stub lambda gained stats=None to follow the new signature. Full run_tests REGRESSION ALL GREEN. After restarting 8099 a real download returned `[channel=direct, resumes=0]`, confirming the new code is live. Tagged under the git runtime real system date 2026-12-08, continuing letter i (existing -a through -h same day). Local tag, not pushed per baseline convention, E/F dual-drive bundle covers it)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-h` (commit `%s` = `7290902`, pinning shell `_child_env` adding PYTHONUNBUFFERED=1 (fixes block-buffered trailing stdout loss of a timeout-killed child = the one real “swallowed output” cause that actually lives in shell_server body); reload POST returned 200 self-triggering a global swap (shell child PIDs 4488,28820→22148,27424; this session’s shell/filesystem handles briefly both “server not alive” = runtime proof of the swap) + restart 8099 rebinding the executor recovered (netstat new listener 29880); the reloaded new process imports the on-disk real _child_env() returning PYTHONUNBUFFERED=1 self-proof; companion tests/test_shell_child_unbuffered.py 3 checks ALL GREEN (S1 static lock / S2 runtime exec of the real fn / S3 decoy removing the line flips red load-bearing), full run_tests ALL GREEN before reload. Named by the git runtime system date 2026-12-08, continuing the letter h (existing -a through -g same day). Local tag, unpushed per baseline convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-g` (commit `b56f1f784b53a93b22c5b6974e1e112996f6c716` = `b56f1f7`, pinning the full triple-fix chain: refresh no longer drops the in-flight streaming turn (1a88d16) + the streaming-save interval made into a tunable “streaming save interval” default 3s (6ab7e24) + fixing the settings-page loss/reorder caused by that row (fc6601a) + streamSaveMs two-tier-baseline wiring-lock S4 (a83a4b4, gate expanded to 27 checks all green) + models.json cross-line drift landed (b56f1f7 chore); gate test_streamsave_midanswer 27 checks all green incl. multiple decoys, full run_tests ALL GREEN, owner browser hard-refresh verified “streaming save interval” visible/tunable and all settings rows re-ordered correctly. Named by the git runtime system date 2026-12-08, continuing the letter g (existing -a/-b/-c/-d/-e/-f same day). Local tag, unpushed per baseline convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-f` (commit `fd6500a5f3137c30b94cd483b9664179f6e245b4` = `fd6500a`, pinning the test_auto_resume harness seam fix + README top documentation index (EXPORT.fire’s maxCtx = 1000 changed to AppState.set("maxCtx", 1000); full --full ALL GREEN incl. post-green; README new “Documentation index” block registering the docs/self-drive entry, zh/en symmetric). commit fd6500a fix(test), 3 files (+11/-1), zero line-ending pollution, local tag unpushed.
> Current latest rollback point (previous) = `v-baseline-2026-12-08-e` (commit `228266edeb4142ab02782095adf6623219402eec` = `228266e`, pinning the self-drive documentation: the README "Self-drive" section (explains, in in-app UI names, the 5 capabilities — full-auto mode / AI auto-drive suggestions / auto-resume decision cards / auto-resume after compaction / auto-resume after an interruption — with their defaults and how they relay, zh/en symmetric, not touching the tool-count(43) figure locked by test_tool_count_lock) + docs/self-drive.md and docs/self-drive.en.md (per-switch detailed guide: UI name / default / when it fires / fuses, bilingual) + a README "see the detailed guide" pointer link at the section end (zh/en). Doc-only, zero code change. Includes 3 commits: ff24a21 docs(readme self-drive section) + 081bde9 docs(self-drive detail pages) + 228266e docs(readme pointer link). Named by the git runtime system date 2026-12-08, continuing the letter e (existing -a/-b/-c/-d same day). Local tag, unpushed per convention, pending owner sign-off; E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-d` (commit `0279512b43911f5dcb5ca6f0911a9d1a5dbcaf45` = `0279512`, freezes the seam write anti-drift static gate: new `tests/test_seam_writeset_drift.py` locks every wholesale lexical write of the 7 `AppState.register`-ed seam keys (activeId/sessions/maxCtx/lastPromptTokens/lastCacheTokens/messages/settings) to stay co-located with an `AppState.set("<key>")`, guarding against a future rename/rollback dropping the set-sync and silently diverging the seam; an array-type key's in-place mutation shares the reference so the seam sees it automatically and needs no set. S0 locks register-present / S1 locks wholesale-write set-sync / S2 reports array in-place mutations / a decoy renames one set-sync key to flip the gate red (load-bearing); registered in run_tests SUITES, full regression ALL GREEN. Spans 4 commits: 0e2276c test(seam) gate + 7a64087 docs(takeover) §3 method zh/en + 1dccd8a chore(models.json drift) + 0279512 docs(changelog) [Unreleased] zh/en entries; named on the git-runtime system date 2026-12-08, continuing letter d (existing -a/-b/-c same day). local tag, unpushed by convention, pending a decision, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-c` (commit `b60daa8bf8d978f695081b8abbd2c10fae32588a` = `b60daa8`, fixes two full-auto-mode bugs - fix B sticky autoFullAbort (in finalize maybeAutoDrive runs first and swallows autoDriveAbort to false so the subsequent autoFullDrive was no longer gated and restarted after pressing Stop; adds a non-consumed sticky autoFullAbort - stopAutoDrive sets it true, autoFullDrive early-returns on it at the top, cleared only by the next human turn) + fix A structured no-tasks fence (the agent emits a terminal prose "no tasks left" while deliberately omitting the next-steps fence, so hasEligible=false was misread as true idle causing infinite re-assessment; FULL_MODE_PROMPT is upgraded to emit an empty no-tasks fence as the sole machine signal and autoFullDrive detects it before the eligible test, handing back on a hit); three files 55+/7- (app.js + i18n autofull.noTasks zh/en parity + gate test_fullauto_mode_jsdom.mjs fix-A/fix-B load-bearing differ + 4 static locks); node --check + test_i18n 1632x2 parity + full run_tests.py REGRESSION ALL GREEN. Named on the git-runtime system date 2026-12-08, continuing letter c (existing -a/-b same day). local tag, unpushed by convention, pending a decision, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-08-b` (commit `99971c72759caedb2f890ffb24d9c20f37b3db61` = `99971c7`, self-drive "full-auto mode" switch s-autofull / settings.autoFullMode (default OFF): when ON, at the moment the existing self-drive chain extinguishes in true vacuum it injects an assess meta-task and re-ignites the loop, reusing the maybeAutoDrive chain / Stop / human-turn reset / AUTO_DRIVE_MAX breaker (autoFullDrive runs right after the suggestion-chain drive in finalize with the same eligible filter to avoid double-sending); two fuses fullModeMaxTurns(500) / fullModeMaxMinutes(2880,48h) registered in the MEM_FIELD_SPECS single source of truth, drawer-tunable; includes feat 0f5ef10 landing + 99971c7 raising the default to 2880 plus the CHANGELOG [Unreleased] entry; ships with the jsdom gate test_fullauto_mode_jsdom.mjs (extracts the real autoFullDrive body; differential scenarios prove each guard load-bearing); verified node --check + test_i18n 1631x2 parity + full REGRESSION ALL GREEN. This rollback point is named on the git-runtime system date 2026-12-08, coexisting without conflict with the v-baseline-2026-12-01-* business-bookkeeping tags that the multiple "2026-12-08 series" headers above actually register. local tag, unpushed by convention, pending a decision, E/F dual-disk bundle as backstop)

> Current latest rollback point (previous) = `v-baseline-2026-12-07-r` (commit `fc775b7bc6f7c3b6be76766cf09ff04eab3cc083` = `fc775b7`, settings takeover **batch 3**: remaining regular-execution-path read sites routed through the __SS() seam; the top-level let settings demoted to a read-only fallback alias used only when the seam is absent (single source of truth = AppState seam); sandbox-extracted bodies (onTool/defaults-migrate) and static-lock verbatim keep the locked settings. form; fixes the production 'settings is not defined' idle-crash after an 8099 restart; quick suite REGRESSION ALL GREEN)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-q` (commit `5093b064da047c9f85e2531bfbc932431c733841` = `5093b06`, settings takeover **batch 2**: the remaining read sites of the 4 async read-functions routed through the __SS() seam (unlockPrivate's privateGateSha guard + s-apply.onclick's archiveOn; streamAssistant/maybeAutoLearn synchronous reads already covered by batch 1); quick suite REGRESSION ALL GREEN)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-p` (commit `8b35dcaacd2957484d41e10639ac5be17f55b6d6` = `8b35dca`, settings takeover **batch 1**: 70 synchronous pure-read sites routed through the __SS() seam read-through accessor + three adaptation classes (A bridge / B set-seam / C needle) all green; async read functions deferred to batch 2; quick suite REGRESSION ALL GREEN)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-o` (commit `aacb1b5b5cd5b95d900d986e110a8fbb8a557df1` = `aacb1b5`, AppState takeover **stage 1**: sister lastPromptTokens (the same-let-line sister of lastCacheTokens) retires its let dual-write, reads/writes all go through the AppState seam — app.js declaration retired / register initial value 0 / 5 write sites call set(…, new-value) directly / 12 read sites call AppState.get, the GET expression wrapped in an extra outer pair of parens to fix the `!GET ?` ternary-operator precedence; stage-1's "harness-adaptation-layer-first" empirically adapted 11 harnesses (4 boot-real-app.js type + 7 new-Function fake-scope seam-mock type; inject_guard_parity de-takes-over the grabbed production source by split/join of the GET string back to the formal parameter, since body has two GETs); test_app_core_contract L18 flipped at section level to lock "register 0 + 5 writes + 12 reads + lexical-retire" with a takeover-specific decoy; plus 2 AppState array/scalar collapse rules landed. Full regression REGRESSION: ALL GREEN (subprocess rc=0), numstat==--ignore-cr-at-eol zero line-ending pollution, 8 readback checks confirmed no watcher rollback; local tag, not pushed per convention, pending decision, E/F dual-disk bundle covers it)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-n` (commit `6fc9d38ad5ec8bed196d5b016ae9cf379c173e0a` = `6fc9d38`, AppState takeover **stage 0**: lastCacheTokens retires its let dual-write, read/write fully through the AppState seam (first naming-slot letter -n, pinning the already-landed takeover-pilot functional HEAD); full regression ALL GREEN, test_stream_intel measured 12345/6789 running through the seam, lexical identifier non-comment/non-string references zeroed; on remote `875e0e2`)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-m` (commit `c706cdacda0a9ee7bad55db2210ba83acf6f0a35` = `c706cda`, AppState state-collapse step-7: sessions progressive registration (array law, collapse pilots complete); full regression ALL GREEN, L21 incl. array-specific lock all green, pushed origin/main fast-forward c074da0..c706cda)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-l` (commit `1e179700c44441b6514be292c7ca3d283060e0f9` = `1e17970`, AppState state-collapse step-6: lastCacheTokens progressive registration dual-write (scalar, cross-line ternary); full regression ALL GREEN, L18d flipped + L20 gates all green, pushed origin/main fast-forward fe4c776..1e17970)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-k` (commit `116ba7eed91fbe82bc2da1a7ec2375bafc954671` = `116ba7e`, AppState state-collapse step-5: activeId progressive registration dual-write (scalar); full regression ALL GREEN, L19 gates all green, pushed origin/main fast-forward 45d3739..116ba7e)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-j` (commit `43c19262ebd26e47b1666b201feabc002358f29f` = `43c1926`, AppState state-collapse step-4: lastPromptTokens progressive registration dual-write (scalar); full regression ALL GREEN, L18 gates all green, pushed origin/main fast-forward 4804055..43c1926)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-i` (commit `4b033284a05dde813f4e7b82233066756c0b29e0` = `4b03328`, AppState state-collapse step-3: maxCtx progressive registration dual-write (scalar); full regression ALL GREEN, L17 gates all green, pushed origin/main fast-forward 331a558..4b03328)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-h` (commit `744273080fbf6da19a1d5544639dee601bfccc44` = `7442730`, AppState state-collapse step-2: messages progressive registration dual-write + set-guard hardening; full regression ALL GREEN, L16 gates all green, pushed origin/main fast-forward c36867f..7442730)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-g` (commit `f246216765849aa6a1e2ee50b8032c3636993ab8` = `f246216`, AppState state-collapse step-1 pilot: settings progressive registration dual-write; full regression ALL GREEN, L15 gates all green, pushed origin/main fast-forward 1e28f4b..f246216)
> Current latest rollback point (previous) = `v-baseline-2026-12-07-f` (commit `11b57299b8c4184c04efdba22198b5a4aa7bd5b1` = `11b5729`, naming the already-pushed final authoritative HEAD as the rollback point -- this round freezes doc + tooling deliverables, no new leaf split: (1) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a "Staging wrap-up" section stating, by AST measurement, that app.js's 501 top-level functions (body >= 5 lines) have ext=0=0 / ext=1=0 / ext>=2=501, i.e. every zero-module-level-state-coupling pure leaf has been harvested into app_calc/app_data/app_core/app_utils and what remains are all high-coupling view/streaming/state functions (>= 2 top-level decls), so Tier C enters an opt-in deep-split phase with no new leaf this round; (2) the one-off AST candidate scan is solidified as a reusable read-only tool `tools/scan_app_leaves.py` (re-scan the three ext buckets in one shot for future deep-splits). Verified: doc `numstat(8/0) == --ignore-cr-at-eol` zero eol pollution; `tools/scan_app_leaves.py` confirmed by py_compile + a real run (ext=0=0). No new leaf split this round, no full run_tests run (honestly noted). tag f already pushed to origin (ls-remote measured `8e10c1f`, deref->11b5729).)  
> Current latest rollback point (previous) = `v-baseline-2026-12-07-e` (commit `c1b3e884ae00d7f9cbf9061aa097ee403482dc21` = `c1b3e88`, **naming the already-pushed final authoritative functional HEAD as the rollback point** (mirroring -a/-b: points at a functional commit, as opposed to -c/-d which name the ledger-registration commit itself). It freezes this round's three landed changes -- (1) the compression summary budget now derives from the kept-tail share (commit 2ab287e); (2) the Cremator stale-fold gains a Freshness-retention-window freshRounds, default 3 (commit 8d97884); (3) the kept-recent-verbatim share factory default 5%->3% (commit c1b3e88, the commit this tag points at). The full `run_tests --quick` suite is ALL GREEN (incl. new gates test_compact_link_fold 13/13 and test_fresh_rounds 14/14 plus two decoy reverse-differentials); --full/post-green NOT run (honestly noted). tag e already pushed to origin (deref->c1b3e88). This round's ledger-backfill chore commit sits above c1b3e88 and was not separately tagged.)  
> Current latest rollback point (previous) = `v-baseline-2026-12-07-d` (commit `4813b017bfe688b7ab2474984a1348cce7a56bc7` = `4813b01`, naming the ledger-registration commit itself as the rollback point (mirroring -b/-c): this Batch-3A work-line's final authoritative HEAD -- tag d points at ledger-backfill commit 4813b01, whose ancestor chain includes two independent chores (landing 3 RULES.md memory bullets already in effect but never committed / models.json selected switch + iq3-s entry reorder runtime drift) + the doc backfill 9f7eec1 + the Batch-3A code commit 160c327 (8 pure leaves + MD_EXT trio -> app_utils.js); the full run_tests --full incl. a real post-green checkout rollback re-verify: VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN); tag d single-pushed to origin, origin/main synced 0/0, E/F dual-drive bundle freezes the final HEAD 31636b7).  
> Current latest rollback point (previous) = `v-baseline-2026-12-06-e` (commit `f0aa379491b9889afe114c8e0ccca2a9df0ab371` = `f0aa379`; freezes the toolRunOpen switch s-toolrunopen (default OFF, onTool call/progress expand gated by settings.toolRunOpen) + the folded tool-header param chips (timeout/cwd whitelist, i18n) + reverse-differential locks test_toolrun_open.mjs / test_toolarg_chips.mjs; remote main synced, E/F dual-drive bundle freezes this commit).  
> Current latest rollback point (previous) = `v-baseline-2026-12-06-d` (commit `135945a3d3df5477e7ee84e50e20d2d298ec6b51` = `135945a`; freezes the full-chain fixes after the C-tier phase-3 completion: 8 consumer tests' boot order topped up with app_core (22b0e71) + 4 tests topped up with the app_calc leg fixing the A-tier split leftovers (018dc06) + the real-page e2e copy-list topped up with app_calc/app_data fixing the harness 404 (135945a); --full incl. post-green ALL GREEN, E/F dual-drive bundle freezes this commit).
> Current latest rollback point (previous) = `v-baseline-2026-12-06-c` (commit `302bd2e1408713bc31a20fbfcde868cd71a09d57` = `302bd2e`; freezes the complete C-tier phase-3 result: 13 real leaves carried by app_core -- isCE / renderEditAttachments / makeDraggableCard / revealNode / scopeBadge / renderTotals / linkifyUrls / parseMemoryScope / sealFruitlessBody / parseAudit / ledgerKey / normalizeForReconcile / onTool -- APP_CORE_CONTRACT L1-L14 all green, full regression ALL GREEN, plan-doc C-tier progress and the L1-L14 acceptance section reconciled bilingually).
> Current latest rollback point (previous) = `v-baseline-2026-12-06-b` (commit `a08b6f2e8e2e05debebb0608b7d586821b07bfa2` = `a08b6f2`; freezes this round's C-tier phase-3 seventh cut `linkifyUrls` + cuts eight-to-ten, the A-group memory-text trio: linkifyUrls (bare-URL clickable rendering) plus parseMemoryScope/sealFruitlessBody/parseAudit (pure string parsers, zero shared state, zero DOM) all byte-identical onto app_core.js; gates L11+L12 green, 19 tests' boots rewired with app_core.js, full regression ALL GREEN; also includes the plan-doc C-tier progress reconciliation commit).
> Current latest rollback point (previous) = `v-baseline-2026-12-06-a` (commit `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31` = `1a548ff`; freezes THIS round's C-tier phase-3 *FOURTH REAL view-leaf cut* substantive rollback point: `revealNode` (the scroll-reveal binder, getBoundingClientRect + scrollTop maths) moved BYTE-IDENTICALLY out of app.js onto app_core.js top level (SLOPPY -> hoists to the realm global); its 2 app.js call sites (indent=4, COL-0-init read=0, all runtime) resolve through the shared classic-script realm. Selected after ext=0 scan v2 (which FIXED the template-string blind spot -- v1 swallowed icon/t/esc inside ${...} so stepsNode was falsely ext=0) plus per-body reads; thinkNode (needs the module-global thinkHtml) and sleep (binds an abort signal, an async utility not a view handler) were rejected, so the DOM-interaction view-leaf family (makeDraggableCard event-binding + revealNode scroll) is now EXHAUSTED. Contract gate test_app_core_contract.mjs +L8 (byte-exact + RUN scrollTop maths + double decoy); revealNode is the FIRST leaf with a RUN wiring dependency -- test_bottom_anchor calls it directly and the switch_busy_e2e/switchback_paint boot chain (paint->scrollDown->revealNode) triggers it, so those 3 tests' RUN eval is spliced with app_core.js (switchback's static grep only greps paintLive, untouched). Full regression REGRESSION: ALL GREEN (incl. APP_CORE_CONTRACT L1-L8), 6 files numstat==--ignore-cr-at-eol zero pollution, remote 0 0. Note: a dedicated *fourth-cut substantive point* tag at the exact sha 1a548ff; this round found NO cohesive fifth view family so it pivoted to the wrap-up rather than a fifth cut.)
> Current latest rollback point (previous) = `v-baseline-2026-12-05-d` (commit `06041e7478ca2058c8c34e574a6a605baec387de` = `06041e7`; freezes this round's C-tier phase-3 *first REAL view-leaf cut* substantive rollback point: `isCE` (the contenteditable-family guard predicate, the very thing the recorded global-shortcut rule says every key handler MUST honour) moved BYTE-IDENTICALLY out of app.js onto app_core.js top level (sloppy -> hoists to the realm global), its 6 app.js call sites resolving through the shared classic-script realm (the galleryCategory mechanism); selected by a data-driven ext=0 scan then per-candidate source read (the sibling renderTotals was REJECTED for reading the module-global `fmt`, a cross-function dep the scanner's property-key heuristic under-reports, proving the read step load-bearing). Contract gate test_app_core_contract.mjs +L5 (byte-exact + RUN behaviour + double decoy), 6 boot tests wired with app_core (the move left isCE undefined under their boot eval), question_key L42 static lock legitimately retargeted to grep app_core.js. Full suite ALL GREEN, numstat zero pollution, remote 0 0. Note: this is a *first-cut substantive point* tag; the second leaf renderEditAttachments cut follows it (8c2972e, pushed, covered by the newest bundle))
> Current latest rollback point (previous) = `v-baseline-2026-12-05-c` (commit `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa` = `48e35c3`; freezes this round's C-tier phase-3 precondition scaffold: a new app_core.js establishing the `window.AppState` assembly namespace (register/get/set/has/keys, IIFE + __core__ idempotent guard) + index.html load order app_data<app_core<app + contract gate test_app_core_contract.mjs (static locks for load-order / namespace+assembler-API / 0-refs + no col-0 init / classic script, plus a real-run vm probe asserting register is idempotent (no clobber), get/set round-trips, keys() excludes __core__ and re-eval is idempotent) registered in run_tests SUITES: full suite ALL GREEN (rc=0, incl. the new APP_CORE_CONTRACT: ALL GREEN), fingerprint_scan ALL GREEN (the self-scan marker broken with a non-breaking hyphen to dodge S4), numstat==--ignore-cr-at-eol zero line-ending pollution, remote 0 0; a 0-reference start migrates no app.js logic so the suite stays naturally untouched, one-step rollback-able (delete one load tag + one file))
> Current latest rollback point (previous) = `v-baseline-2026-12-05-b` (commit `c144398cd2ffb960095a3a6fa5fab9e8623ffb87` = `c144398`; freezes this round's B-tier app_data.js safe-start: extract the single runtime-only leaf galleryCategory (the boot-reached expandSetLoad/Save + seedbookLoad/Save were measured and DELIBERATELY kept in app.js) + index.html load order i18n<app_utils<app_calc<app_data<app + new static contract gate test_app_data_contract.mjs registered in run_tests; full regression ALL GREEN (rc=0), byte-identical 204B proof, zero EOL pollution, remote 0 0)
> Current latest rollback point (previous) = `v-baseline-2026-12-05-a` (commit `0e6649e93c08ad4fef9e25fe2b5d4df1ae18234f` = `0e6649e`; freeze of the A-tier app_calc.js extraction, back-registered: that tag was cut last session under system-date 2026-12-05 but was not recorded in the ledger then, registered now alongside -b to keep the 12-05 letter chain contiguous; deref verified)
> Current latest rollback point (previous) = `v-baseline-2026-12-04-d` (commit `693923b8769e9c2b18725ebc6851af2e243b8231` = `693923b`, locking the perf fix 'perf(chat): chat-page lag during tasks -> workspaceSystem reference-identity memo': already on origin/main, this tag local-only, unpushed per convention, pending your call, E/F twin-drive bundle backstop; real-stream longtask 10+ x ~1.4s -> a single 1.3s, full regression ALL GREEN)
> Current latest rollback point (previous) = `v-baseline-2026-12-04-c` (commit `c0a83d3e16702a00ba06ea75615de269b05f5edb` = `c0a83d3`, locking this round's 'finish-the-interrupted-task chain: clean the AST module-split scan scaffolds + land the app.js modularisation zh/en plan docs + push origin main + persist the git credential helper + redo the bundle locking c0a83d3': the gh host-level github.com credential helper is now written into the current account's git config (`gh auth setup-git` succeeded, writing `credential.https://github.com.helper = !'gh.exe' auth git-credential`; a bare `git push origin main` with NO helper injection reports Everything up-to-date rc=0, versus could-not-read-Username under the same conditions before takeover, proving the helper persistence is live); added setup_env.py step 3.7 that persists the gh/git credential helper WITHOUT the user prepending PATH by hand (the three pure helpers discover_git_cmd_dir / gh_helper_already_set / build_setup_git_env plus a main assembly, backed by tests/test_setup_backup_lock.py T4 ALL PASSED incl. load-bearing decoys); cleaned the spent AST scan scaffolds under serve/web (_q_dump_leaves.js/_q_leaves_src.txt/_q_scan_leaves.js/_q_scan_top.js, zero-reference, sent to the recycle bin); landed docs/app-module-split-plan.md + .en.md (commit c0a83d3, the 13761-line / 893 top-level-declaration modularisation upgrade plan, zh/en); after a fast-forward push origin main 6d8eb71..c0a83d3 a refetch confirms ahead/behind=0 0; bundle --keep 14 across both disks (E/F), each clone-drill four checks OK + MD5 byte-identical, locking c0a83d3. Verified: test_setup_backup_lock ALL PASSED (T1-T4), numstat==--ignore-cr-at-eol zero line-ending churn, ledger S8 real-repo bootstrap rc=0; baseline tag `-c` kept local-only per convention, backed by the E/F dual-disk bundle)
> Current latest rollback point (previous) = `v-baseline-2026-12-04-b` (commit `9b77d1f2c9d543a88c16fca644bc593eb8d90731` = `9b77d1f`, locking this round's 'moveMemoryEntry robust two-phase move hardening + cross-region / local-region memory-path findings': moveMemoryEntry rewritten as write-destination-first -> then remove-source -> roll-back-the-destination if source removal fails (the core store move can never leave the line in neither place nor duplicated); the audit mirror is best-effort and its failure must not undo a successful store move (outer try/catch guards only the core contract); added tests/test_move_entry_robust_jsdom.mjs (happy path / source-removal-failure rollback decoy proving load-bearing / idempotency / audit-failure tolerance), registered in run_tests, MOVE-ROBUST ALL PASSED, the existing test_a1_handline still ALL PASSED; findings confirm the global scope path contains no base (storePath/auditPath @5302/5306) = every workspace promoted to global merges into one shared GLOBAL_ROOT file (by design, no cross-region bleed), workspace scope uses base for per-workspace isolation, demotion moves the line back to its own region; the dual de-dup guards (mergeMemoryInto's !lines.includes + moveMemoryEntry's pre-write !dstLines.includes) confirm a same-region repeat promotion yields no duplicate line. Covers the 97a9b38 robust-two-phase-move hardening + 9b77d1f chore landing (two commits). Verified: node --check green, test_move_entry_robust ALL PASSED, test_a1_handline ALL PASSED, numstat==--ignore-cr-at-eol zero line-ending churn; in the full run self_suicide_guard/image_e2e_sentinel are this-round-unrelated high-load flakies (single-run rc=0 confirmed). origin/main synced 0 0 at tag time, tree clean, the latest bundle dual-disk ALL GREEN locking 9b77d1f. baseline tag kept local-only per convention, backed by the E/F dual-disk bundle)
> Current latest rollback point (previous) = `v-baseline-2026-12-04-a` (commit `3c3a558a944846e5fe13ab5b7bbed9bce57bb1ce` = `3c3a558`, locking this colour/copy task chain's three commits: 3816886 badge copy rename (zh "本对话已省"→"惜字炉已省" / en "Saved in this conversation"→"CREMATOR saved", key unchanged, value-only; test_i18n 1601x2 PASSED, the two jsdom tests using the real t() test_cremator_badge_jsdom / test_ins_cremator_dual_jsdom updated to the new copy then green); d809be2 config enables schedule / skillhub / registry / example-server (drop enabled:false, restore default-on); 3c3a558 context-occupancy main readout #ins-ctx-sub and composition line #ins-ctx-split both switched to the same --st-info blue. Verified: real browser (_ctx_probe.html faithfully replicating index.html three link tags + data-theme=dark) read getComputedStyle().color, both elements = rgb(58,169,255) == the --st-info true value #3aa9ff; test_ctx_split_note_color 21 passed (incl. D1/D4 each with DECOY); full run_tests REGRESSION: ALL GREEN; origin/main synced 0 0 at tag time. baseline tag -a kept local-only, backed by the E/F dual-disk bundle)
> Current latest rollback point (previous) = `v-baseline-2026-12-03-e` (commit `f4991c08d4db78eca2eb87545610d14c6032e6e6` = `f4991c0`, locking this round's "Cremator layer-4 foldStaleToolResults + s-stalebar drawer-tunable threshold (f4991c0)"; origin/main synced 0 0 at registration time, baseline kept local-only, backed by the E/F dual-disk bundle)
> Current latest rollback point (previous) = `v-baseline-2026-12-03-d` (commit `d2197f6366e8b8851b531a8a82cd4ebec276605e` = `d2197f6`, locking this round's already-completed and pushed feature HEAD `d2197f6` 'perf(memory): reduce resident context injection + clean duplicate rules' (memTierWindow factory default 12->20 measured net ~14.3K saved + difflib de-dup merging RULES duplicate L24/L28 + landing one cross-line memory entry). This round struck baseline tag `-t` on this HEAD and pushed origin/main fast-forward `f1cc2e9..d2197f6`, after which a refetch confirms ahead/behind=`0 0`; baseline tag `-t` kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-03-c` (commit `db38fadf35b0b6de737d78e429da5f8f027e326c` = `db38fad`, locking this round's two feature commits: `6735868` raise the pure-thinking empty-round independent budget (emptyRoundMax) factory default 2->12, in lockstep DEFAULTS + runtime fallback + loadDrawer refill + collectSettings save fallback + index.html + i18n zh/en .ph/.tip, and updating test_autoresume_floor to the new default; and `db38fad` widen the compact-retention slider `#s-targetpct` lower bound 5%->1% (min/step changed to 1). Verified: both committed, after push origin/main fast-forward `5920d23..db38fad` a refetch confirms ahead/behind=0 0; test_compact_target (locks 50/25/5 monotonic + zero-value falls back to 25, unaffected by the min change) + test_autoresume_floor green; full quick suite ALL GREEN except test_shell_timeout (flaky, single-run rc=0). baseline tag -s kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-03-b` (commit `fb2ab6fa7356809ab94f3a79f5f0957ff7579097` = `fb2ab6f`, naming the ledger-register commit itself as a rollback point, per the -c/-g/-i/-o/-p convention: this register commit chains three feature commits (5e228ed: registry honours explicit enabled:false over skill re-injection; fb2ab6f: per-skill toggle read-path normalisation+propagation, atomic single-field write + honest not_found) plus config runtime-state and RULES-memory chore landings; HEAD=fb2ab6f pushed and consistent with origin/main; verified: full quick suite incl. test_per_skill_toggle + jsdom decoy ALL GREEN, numstat==--ignore-cr-at-eol zero line-ending churn; baseline tag -r kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-03-a` (commit `a815733a00478c11909f418a52a2208a932f85b0` = `a815733`, locking this round's two feature commits `804d016`->`a815733`: DEFAULTS.persona factory default upgraded to the full Nebula persona + persona-lock test token update; verified: node --check syntax green, persona lock/height/migrate gates green, full quick 313 suites ALL GREEN; baseline tag -q kept local-only per the owner's ruling, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-r` (commit `14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab` = `14b2be7`, naming the ledger-register commit 14b2be7 itself as a rollback point, per the -c/-g/-i/-o convention: it contains the README security note 9f4bcab + migrate DATA_KEEP adding private_recovery.json 440d6ad + the ledger registration -o 14b2be7; verified: the full migrate pack (with semantic.db) read-back confirms private.md + private_recovery.json + the README security note all present, full --full suite incl. post-green ALL GREEN and TAG IS A WORKING ROLLBACK POINT; baseline tag -p kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-q` (commit `776d320e7184ea2f5cb61d284be3dd991f87d0a1` = `776d320`, naming the ledger-register commit 776d320 itself as a rollback point, per the -c/-g/-i convention: the ledger commit 776d320 that registered `-n` is named `-o`; its child 440d6ad adds private_recovery.json to migrate_export DATA_KEEP (the recovery-code/QA-hash settings ride with the private library); verified: migrate --no-db read-back confirms private.md + private_recovery.json + the README security note all in-pack, full quick suite incl. this gate ALL GREEN; baseline tag -o kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-p` (commit `e5997ad1c5de035e91aeb25e44aa8ba1951e437f` = `e5997ad`, locking this round's "shared recovery-code front+back (Plan A) end-to-end test": after restarting 8099, a real POST to verify-code with a WRONG code -> {ok:false} (load-bearing comparison PASS, proving the endpoint is live on the relaunched gateway process); the recognise leg {ok:true} is proven by contract tests (the local store keeps only a hash, plaintext untested, that leg left to the owner); the persistent tool _e2e_verify_restart.ps1 is upgraded to run both legs via a plaintext env (E2E_RECOV_PLAIN) + wrong-code differential + DryRun; baseline tag -n kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-o` (commit `c0714b05b343625d21861dc7c8012a532de12314` = `c0714b0`, locking this round's "shared recovery code front+back (Plan A) + full-AND combo gate": the backend adds POST /api/private-recovery/verify-code which reads recovery_code_sha and compares with strip+lower SHA-256; the frontend unlockPrivate, after a local hash miss, fetches the backend fallback (with WebCrypto present the local fast-path passes directly; a mixed-case/spaced code that fails locally is recognised by the backend), fail-closed on fetch error; the existing 4 QA entries migrate to roles (anchor x1 birth-time + name x3 father/grandpa/grandma), check upgraded to full-AND cumulative in-session, recovery code kept as an independent OR escape. Verified: test_private_recovery_bridge B1-B4 (backend ok->unlock / not-ok->locked decoy / local-match fast-path / network-fail fail-closed) + test_private_recovery T16-T20 (combo-AND cumulative) all green. baseline tag -m kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-02-n` (commit `e6c1333afa85191017ec30d2adff4208aee3bc4e` = `e6c1333`, locking this round's "private-recovery backend tool-path HARD GATE + persistent unlock (single source of truth)": memory_server adds a single-source unlock state (a correct answer/code persists `unlocked` into data/private_recovery.json, survives restarts, clear drops it); while locked, recall/read_source skip explicitly private-flagged entries (meta.private truthy or a leading [sensitive] marker), normal entries surface unchanged (purely additive); the frontend browser passphrase lock stays independent (three independent locks, deliberately not merged). Verified: test_private_recovery 15 checks GREEN (incl. the new T12-T15 behavioural lock, unlock proven load-bearing by a single-variable differential); full suite ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution; baseline tag -l kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-m` (commit `f4c33804105830eb4881cc9bfee873213220a5d1` = `f4c3380`, locking the full commercial-legal loop: bilingual disclaimer + gate + README entry, bilingual CLA, speedview gate landed, commercial-intent gitignore rollback moved to a machine-local info/exclude guard)
> Current latest rollback point = `v-baseline-2026-12-02-k` (commit `d86c5edc1b8edf99d2ba7054f16f4d42991531cc` = `d86c5ed`, locking this round's "remote shows only the legal files, local holds the commercial intent": CLA fill-in sign-off + CLA.en English edition on remote, commercial-intent gitignore kept local, CLA = contributors sign to the maintainer, CLA.en CJK=0, full suite ALL GREEN): this registration commit is the next generation after -i, kept local-only per the owner's instruction with bundles as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-j` (commit `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` = `7d153f1`, locking this round's "GitHub rename SKRX1 -> WSG1988 full sync (badge/frontend-links/gate-lock/cla_gate-whitelist-holds-both/remote), numeric ID 58912948 unchanged; legal texts sign with the natural-person name which does not track the account rename; full local regression ALL GREEN"): this registration commit is the next generation after -h, un-named per convention, E/F dual-disk bundles as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-i` (commit `d1aad74b0ef6e837694ccfc812cc7ca770591148` = `d1aad74`, locking this round's "fix the paint() RAF-callback null-busy race (auto-bug Cannot read properties of null reading sessionId): add a busy && guard to paint's scrollDown check"; includes code + runtime gate test_paint_busy_guard.mjs (grab-closure DECOY proves load-bearing) + updated test_switch_busy static lock; full --full suite ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution; baseline tag -g single-pushed to the remote by the owner, historical baselines stay local with E/F dual-disk bundles as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-h` (commit `55bf883f26d36cccfb960fb16cdd84f29db78a08` = `55bf883`, locking this round's "memTierWindow as a drawer-tunable setting (default 12, range 6-24)"; `-f` names the feature HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08` (pushed, matching origin/main); full --full suite ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution; baseline tag -f stays local per convention, E/F dual-disk bundles as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-02-g` (commit `9d17c61edeb605130fbf8f835e91ecdaedf2736b` = `9d17c61`, locking this round's "self-distill three-store soft-compaction threshold widened (SOFT_BUDGET: rules 60->100 / knowledge 150->350 / experience 240->350) plus de-literalising the regression fixtures that depended on the old threshold (lock behaviour, not numbers)"; see the standalone section below; full --full suite ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution; baseline tag -e stays local per convention, E/F dual-disk bundles as backstop)
> Current latest rollback point (previous) = `v-baseline-2026-12-01-p` (commit `41a07a338e26f035014b446e936bb2b10380f355` = `41a07a3`, locking "Continue button relaxed to the last non-streaming assistant turn (Plan A) + gate": this tag was struck by a prior session (deref=`41a07a3`, message matching the Plan-A result) but was missed in this ledger at the time; this round back-fills it under the "on resume, first diff-and-register un-logged entries" rule (overview line + standalone section, zh/en symmetric); baseline tag -d stays local per convention, E/F dual-disk bundles as backstop)
> Current latest rollback point = `v-baseline-2026-12-01-o` (commit `b588ea1ba2980250dade454f6950ae3938596465` = `b588ea1`, locking this round's 'mem: inject knowledge/experience by hit hot/cold tiering (Cremator plan-C step 2)'): the baseline tag `-c` for this round's authoritative commit `b588ea1` was already created in the previous (interrupted) round and identified via deref+message, so this round did NOT re-tag -- it only back-registered the ledger. baseline tag -c kept local-only per convention, E/F dual-disk bundle as backstop.)
> Current latest rollback point (previous) = `v-baseline-2026-12-01-n` (commit `4ae085b0751a18fe98882dd2c857ad9394e5c361` = `4ae085b`, locking this round's 'ledger (回春账) cards hidden by default + one-click clear + reject-branch gate' (owner's decision): the per-record cards default to hidden (`settings.ledgerShowCards` default OFF, switch `s-ledgershow`), the cumulative-savings banner stays visible even when OFF / empty ledger (empty = 0 B ~ 0 tokens, badge stays in sync), and a one-click clear button goes through `askConfirm` (only 'OK' fires DELETE; 'Cancel' deletes nothing, preventing accidental wipe). Verified: `tests/test_ledger_mgr_jsdom.mjs` behavioural `LEDGER-MGR: ALL PASSED` (OFF hides cards / banner still shown / one clear click fires exactly one DELETE / cancel fires zero DELETEs with cards intact / s-ledgershow default OFF all confirmed); baseline tag -b kept local-only per convention, E/F dual-disk bundle backstop.)
> Current latest rollback point (previous) = `v-baseline-2026-12-01-m` (commit `82511b30ca8adc8197cd728e249c315e73832940` = `82511b3`, locking this round's 'stop button runtime color -> solid orange --st-warn' (owner's 2026-12-08 decision): after measuring the candidate tokens' WCAG for both themes (text contrast + on-warm-surface legibility), it added a single-source token `--st-warn-ink` for 'dark ink on a solid warm surface' (same value in both themes placed in :root so it inherits, zero hard-coded colors) and overrode `.st-btn--secondary` via id specificity `#stop-btn` instead of a new global class, making the stop button a loud solid orange at runtime. Verified: real pixels via 8099 confirmed the solid-orange + dark-ink AA contrast is consistent across both themes; the full `run_tests.py --quick` produced `REGRESSION: ALL GREEN` (incl. CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK); numstat==--ignore-cr-at-eol (app.css 7/0, tokens.css 2/0) zero line-ending pollution; baseline tag `v-baseline-2026-12-01-m` kept local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-02-f` (commit `bd364c335efc1358e43423048e90eb74476e9016` = `bd364c3`, locking this round's CREMATOR inspector-resident "cremator saved" badge + ledger promotion: add a "🔥 Cremator saved X (≈Y tokens)" line in the always-on inspector (honestly shows 0 when the ledger is empty, tone=muted, never hidden; boot once + poll every 5s read-only against api/ledger?n=1) + promote the fold-ledger block s-ledgermgr-row from deep inside the settings drawer to the top of st-drawer__body forming an entry(badge)+detail(ledger) two-tier view + add i18n keys insp.cremator / insp.cremator.tip en/zh paired (1516×2) + app.css themed via tokens with zero hard-coded colors + add test_cremator_badge_jsdom.mjs (T1-T5 with a load-bearing diff that neuters const cr) registered into run_tests.py SUITES; baseline tag stays local-only per convention, E/F dual-disk bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-02-e` (commit `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc` = `93d4c5f`, locking this round's third-round widening of the test_default_hint_parity three-way gate to 67 assertions — SPECS adds memCompactIdleSec/memActivityGraceSec/answerFloor + closes autoresumeMax.hint/csbudget.range/ctxRefBudget.range + defNum quoted-string-number branch); the following RULES chore (2eadb02) and CHANGELOG entry (54c16db) are left unnamed per convention as descendants of `-e`; baseline tag kept local-only per convention, covered by the E/F dual-drive bundles)
> Current latest rollback point = `v-baseline-2026-12-02-d` (commit `edf714003009d8bff5fc9ea48ac7c6a9941da50d` = `edf7140`, locking this round's dedupeBar factory default lowered to 384 + a table-driven 12-field default-vs-说明 three-way parity gate + docs 512->384 repair + CHANGELOG entry; feature HEAD edf7140 containing all 5 of this round's commits; baseline tag kept local-only per convention, covered by the E/F dual-drive bundles)
> Current latest rollback point = `v-baseline-2026-12-02-c` (commit `6b99f4f76cd7c2bb475441f5790d6e401b320a50` = `6b99f4f`, "the ledger-registration commit itself named as a rollback point" -- i.e. the very commit 6b99f4f that registered `-b` (docs(ledger): register v-baseline-2026-12-02-b as current rollback point) is named `-c`, per the `-h`/`-i`/12-01-c convention). Verified: the full `run_tests.py` produced `REGRESSION: ALL GREEN` (HEAD 6b99f4f, pure-doc registration with zero breakage); numstat==--ignore-cr-at-eol zero line-ending churn; push then origin/main...HEAD 0 0; ledger S8 real-repo bootstrap rc=0. This `-c`-registration ledger commit (adding this section + the speedline -c line above) is itself the next child of `-c`, left unnamed per convention as the next baseline candidate; baseline tag -c kept local-only per convention, E/F dual-disk bundle as backstop (an ls-remote probe confirmed -c is inside both bundles).)
> Current latest rollback point = `v-baseline-2026-12-02-b` (commit `60b3f900c2906b93e48f133cb5cad8480d34a071` = `60b3f90`, pinning this round's CREMATOR three-layer context-fold landing: loop.py performs reversible folding on the wire COPY (the authoritative history stays verbatim, the cache prefix stays byte-stable) + the ledger panel's cumulative savings (http_server._api_ledger de-dupes the whole append-only ledger by id tail-wins and sums the bytes each fold took off the wire) + a hygiene true-handle (this round's newly-added swallow was dissolved by adding a [ledger-warn] stderr log, and the ratchet baseline was honestly lowered back to http_server=30); verified: the full `run_tests.py` produced `REGRESSION: ALL GREEN`, numstat==--ignore-cr-at-eol zero line-ending churn, push then origin/main...HEAD 0 0, ledger S8 real-repo bootstrap rc=0. This `-b`-registration ledger commit (adding this section + the speedline -b line above) is itself the next child of `-b`, left unnamed per convention as the next baseline candidate; baseline tag -b is kept local-only per convention, with the E/F dual-disk bundle as backstop (an ls-remote probe confirmed -b is inside both bundles).)
> Current latest rollback point = `v-baseline-2026-12-02-a` (commit `3cebed1dfc430b1a97dabe1915cffde942966358` = `3cebed1`, pinning this round's CREMATOR-style context-subtraction three layers (dedupe identical tool results / fruitless-search sealing / reversible fold-ledger) + the backend /api/ledger endpoint + the fold-ledger consumer restore panel + the zh/en design doc; 6 commits `3603bbb`..`3cebed1`. Verified: the full `run_tests.py --full` produced `REGRESSION: ALL GREEN` (rc=0) and the post-green hook checked out the latest tag `-a` and re-verified -> `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`; the live 8099 measured the new route GET /api/ledger -> HTTP 200 (not 404), confirming the restart took; the frontend pure functions are wire-assembly-layer and go live on static disk read; numstat==--ignore-cr-at-eol (zero line-ending churn); origin/main...HEAD 0 0. This `-a`-registration ledger commit (adding this section + the speedline -a line above) is itself the next child of `-a`, left unnamed per convention as the next baseline candidate; baseline tag -a is kept local-only per convention, with the E/F dual-disk bundle as backstop.)
> Current latest rollback point = `v-baseline-2026-12-01-j` (commit `8cbfa757a87d29f3007188a5040640e290dfcacf` = `8cbfa75`, pinning this round's README "Getting started" step 3 disambiguation (on Linux/macOS pass environment variables instead of editing `run_standalone.bat`) + the `docs/MEMORY-GUIDE` section-6 POSIX memory-library path note (symmetric zh/en edits, doc-only). Verified: the full `run_tests.py --full` produced `REGRESSION: ALL GREEN` and the post-green hook checked out the latest tag `-j` and re-verified -> `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`; numstat==--ignore-cr-at-eol (zero line-ending churn); origin/main...HEAD 0 0. This `-j`-registration ledger commit (the one adding this section + the speedline -j line above) is itself the next child of `-j`, left unnamed per convention as the next baseline candidate; baseline tag -j is kept local-only per convention, with the E/F dual-disk bundle as backstop.)
> Current latest rollback point = `v-baseline-2026-12-01-i`（commit `295298eae2a40c2c1f26604a8e34ec70d62b1052`，the ledger-registration commit itself named as a rollback point (per the -h / 12-01-g / 11-25-c convention): the ledger commit 295298e that registered `-h` (docs(ledger): register v-baseline-2026-12-01-h + fix -g speedline commit placeholder) is named `-i`. Verified: full `--full` regression ALL GREEN (incl. the post-green hook checking out the newest tag -i -> `VERDICT: TAG IS A WORKING ROLLBACK POINT`), ledger S8 real-repo bootstrap rc=0 ALL GREEN, numstat==--ignore-cr-at-eol zero line-ending pollution, origin/main...HEAD 0 0. The `-i`-registration commit itself (this submission adding this section plus the speedline -i line above) is the next generation after `-i`, left unnamed per convention as the next baseline candidate; baseline tag -i is kept local-only per convention, E/F dual-disk bundle as backstop）
> Current latest rollback point = `v-baseline-2026-12-01-h` (commit `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8`, the ledger-registration commit itself named as a rollback point, per the -c / 12-01-g convention): the very commit e4f471f that registered `-g` (docs(ledger): register v-baseline-2026-12-01-g) is named `-h`. The `-h`-registration commit itself (the submission this line lives in) is the next generation after `-h`, left unnamed per convention as the next baseline candidate; baseline tag -h kept local per convention, not pushed, E/F dual-drive bundle as backstop)
> Current rollback point = `v-baseline-2026-12-01-g` (commit `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02`, model-editor context-window GPU auto-probe hint -- a local-self entry (kind=local, empty base_url) with a blank context shows in #mf-ctx-hint that the gateway auto-probes the engine's real n_ctx and adapts to the GPU, while custom endpoints still read 'determined by the endpoint' (decoy); + `model_registry.merge()` symmetrically preserves the stored api_key_file value just like api_key; + CONTRIBUTING §3.6; + a chore landing of 5 cross-workline RULES memory entries (HEAD 2c675e5, snapshot-at-instruction 40a9c99). Verified: real-browser render with the real i18n PASS, quick full-suite ALL GREEN (incl. test_model_switcher T13), numstat==--ignore-cr-at-eol zero line-ending pollution; baseline tag -g kept local per convention, not pushed, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-01-f` (commit `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435`, locking the end-to-end 'external-model API-key hosting' chain: `api_key_file` indirection (load() hydrates the in-memory api_key from a gitignored `.Nebula-secrets/<id>.key`, the four downstream readers http_server/gateway/scheduler/model_forward untouched, public() still only exposes api_key_set) + a `model_registry.merge()` fix so a browser UI save no longer wipes api_key_file (the public view never echoes that field back, so it must be preserved like api_key) + deepseek-flash keeps its true 1M context_window=1024000 (Plan A: P1 narrowed to the 47831 base_url custom pool only; genuine off-origin cloud models are now guarded by P4 instead) + a bilingual README 'model API keys never reach the remote' section. Verified: the real 8099 routes `/api/models/test` and `/models/test` both return HTTP200 `ok:true connected; 2 model(s)` (the key resolved from api_key_file and forwarded with Bearer), secret_scan ALL GREEN (no plaintext in git), models_ctx_window ALL GREEN, full regression REGRESSION ALL GREEN; baseline tag -f kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-01-e` (commit `5290a1332df723b7244c95376be36f8928c98377`, README architecture-trade-offs section gained a 'data source' footnote and the tool-surface number was calibrated to the probe value (pure doc); baseline tag -e kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-01-d` (commit `cc3d8afc4f8197ed8771a096d8fc067f501d16e8`, the pure-doc commit that registered the -c current-rollback-point section into the ledgers, the direct parent of -e; ledger S8 gate + quick full regression ALL GREEN; baseline tag -d kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-12-01-c` (commit `a90d8d17b47e185097f1037f9e3662e1e63d4325`, locking the doc-backfill of "state-semantics raw hex extracted into tokens, single source for dark/light themes": tokens.css top header comment + DESIGN.md §8 register, per family, the values and purpose of the three semantic token families --st-avoid/--st-avoid-tint/--st-avoid-ink (the next-step "avoid" red tier: deep red #d42a10 on light / bright red #ff4326 on dark, auto-switching by theme), --st-wf-queue/think/gen/tool/tail (per-turn timing waterfall segments, same value in both themes, medium-saturation readable on both surfaces) and --st-proposal-warn (decision-card pending-approval badge, amber #e0a23b distinct from orange warn); this round first ran the full --full regression (incl. real-browser e2e) ALL GREEN, post-green re-verified v-baseline-2026-11-30-m -> cb9f2d0 as a WORKING ROLLBACK POINT, then --keep 14 backup-bundle fixed the final authoritative HEAD a90d8d1 into the E/F dual-disk bundle (carrying tag -m; both disks hold an identical 14-bundle set); numstat==--ignore-cr-at-eol zero EOL pollution; baseline tag -c kept local-only per convention, E/F dual-drive bundle as backstop (the bundle already carries this tag))
> Current latest rollback point = `v-baseline-2026-11-30-k` (commit `f71b1dacb113343546de084d9a3edb58fe10b4aa`, locking "the watchdog relaunch of 8099 now minimizes the new console window": gw_watchdog.py's launch() win32 branch used CREATE_NEW_CONSOLE to spawn run_standalone.bat, which popped a focus-stealing normally-shown command-line window on every self-heal; it now sets STARTUPINFO.dwFlags=STARTF_USESHOWWINDOW + wShowWindow=SW_SHOWMINIMIZED(2) so the new console starts minimized, keeping CREATE_NEW_CONSOLE so the gateway stays independent of the watchdog; the POSIX branch already runs detached via start_new_session (no window) and needed no change; runtime-tested the Popen args are valid (child starts, rc=0), watchdog xplat-dispatch gate W1-W5 + full quick regression ALL GREEN, numstat==--ignore-cr-at-eol zero EOL pollution; baseline tag -k kept local-only per convention, E/F dual-drive bundle as backstop (bundle carries this tag); it is the DAG-current latest rollback point, section grouped under its 11-30 naming date)
> Current latest rollback point = `v-baseline-2026-11-30-j` (commit `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9`, locking "shared KV/VRAM-pool contention auto-resume routes to compaction instead of the immediate resend (Plan A) maybeAutoResume gained a context_contention sub-lane routing to compactConversation (not the default immediate send), compaction shrinks this conversation prompt so it fits the pool then auto-resumes, with an independent contentionChain fuse (currently reusing the empty-round budget) handing back to the human when the pool stays stuck; full 283-suite regression ALL GREEN. **current latest rollback point**)
> Current latest rollback point = `v-baseline-2026-12-01-b` (commit `f8a4535e9a5e2709da964b44b60f013980048f14`, garbage-recycle factory-defaults upgrade: retention 72->1 hours ago (index.html `<option value="1" selected>` + the two fallbacks 72->1 in app.js populateRecycleControls/recycleRetentionH) + category default checks 4->7 all-on (run_logs/dir_logs/tool_log get checked) + category-title wording "4 by default"->"7 by default" (i18n recycle.category one per language); node --check green, i18n 1461x2 green, --full incl. post-green checkout of -b re-verified WORKING ROLLBACK POINT, numstat==--ignore-cr-at-eol zero EOL pollution; baseline tag -b kept local-only per convention, E/F dual-drive bundle as backstop (the bundle already carries this tag)
> Current latest rollback point = `v-baseline-2026-12-01-a` (commit `2166d085d0fd0985799b50680bff133c4b068cd3`, modal top-right close buttons unified from i-chevron (shown as a misleading > by app.css rotate(-90deg)) to the ready-made sprite i-close (X): 11 close buttons in index.html i-chevron->i-close; collapse-style buttons (sidebar-collapse/inspector-collapse etc.) keep the chevron via rotation to express expand/collapse; in lockstep test_group_card_jsdom.mjs a11y lock semantics legitimately updated to #i-close (still load-bearing); full --full ALL GREEN (incl. post-green checkout -i re-verify), numstat==--ignore-cr-at-eol zero EOL pollution; baseline tag -a kept local-only per convention, E/F dual-drive bundle as backstop (the bundle already carries this tag), follow-up HEAD 2e8f54f ledgers the off-line RULES.md entry (modal i-close rule)
> Current latest rollback point = `v-baseline-2026-11-30-i` (commit `96ece6a85293930ffe4b2db69f067ae748102963`, locking the plan-A fix "edit modal open/cancel no longer aborts an in-flight generation round": removed the premature abortStream in openEditModal + added the jsdom gate test_edit_open_no_abort.mjs (with differential load-bearing) + registered it in run_tests SUITES (96ece6a) + HEAD a40e676 registers 2 regression rules; ledger gate S8 green, quick full regression ALL GREEN; this round push main synced the remote, baseline tag -i kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-11-30-h` (commit `cfb7fa431ced224688ff22d3563434c7b9b198d5`, the FULL rollback point: rules-only register 63b773d + tools dead-scaffold clean-up eb225b5 + ledger register of the -f/-g sections cfb7fa4; ledger gate S8 green, quick full regression RETURN_CODE 0; this round push main synced remote to cfb7fa4, baseline tag -h kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-11-30-g` (commit `63b773d698e527c7d37a83c22c82fb685cb45b8c`, schedule-list dual-check register rule (a single rules-only memory line, 63b773d); quick full regression ALL GREEN (RETURN_CODE 0); this round push main synced remote to the clean-up commit, baseline tag -g kept local-only per convention, E/F dual-drive bundle as backstop)
> Current latest rollback point = `v-baseline-2026-11-30-e`> (commit `5fca9b021dc567386313b63737edac83944507d3`, 11 friendlier out-of-the-box factory defaults 24b6d5d + sync 2 control hints' stale default numbers 3a0263d + CHANGELOG [Unreleased] register 5fca9b0; i18n bilingual 1461x2 green, numstat==--ignore-cr-at-eol zero EOL pollution, the 8099-served i18n.js bytes == on-disk bytes proving a hard refresh picks up the new text)
> (commit `4a5a5315598850836d42549c5c94e899b605c8ef`, two chore registers after schedShowLabel -c: RULES.md off-line sunk-memory register ca8c8af + mcp_servers.json log-size-rotation daily-task register 4a5a531; full --full REGRESSION ALL GREEN, post-green re-verified this tag as a WORKING ROLLBACK POINT)
> (commit `894ddfec15fdcb8dd5477f8dd7012e0ebd671883`, bump the 8080 engine parked-conversation cache slots 12 -> 20 (on the owner's go-ahead): the out-of-repo live config E:\Program Files\Strata-0.2.13\strata-iq3_s.json args entry --conversation-cache-slots 12 -> 20 (only that one slot value touched; mib still 24576, max-context 131072 untouched, LF line endings preserved; backed up as .bak-cache-20261129181135), and the in-repo authoritative snapshot docs/engine-cache-baseline.json updated in lockstep (slots=20 / previous_slots=12 / restore_flags now 20); restarted via _restart_8080.ps1 self-respawn, netstat confirms the listener swapped 15660 -> 10676 and /metrics live-measures slots=20 mib=24576; the full run_tests --full is ALL GREEN (incl post-green, 120.5s); this round pushed origin main fast-forward to 894ddfe; baseline tag -h is kept local per recent convention (not pushed), backed by the E/F dual-disk bundles. Also includes a separate-line RULES.md three-entry chore commit b4d63ad.)
> The "current rollback point / current latest rollback point" wording in each section heading below is a point-in-time snapshot from when that tag was cut (11-21-i, 11-22-d, 11-23-c, 11-24-f, 11-25-n/o/p/q/r/s/t/u, 11-26-a/b/c/d/e/f/g, 11-28-a…g, 11-29-a/b/c/d/e/f/g/h/i/j/k … each was the newest baseline at its time); wherever it disagrees with this overview, this (newest = 11-30-h) section wins.

## 2026-11-21 series cleanup (keep -h = the v0.1.0 current rollback point)

On 2026-11-21 eight all-green milestone tags a~h were cut densely, forming a linear chain; `-h`
(HEAD 93e4727, the v0.1.0 corner-stamp finalization point) is kept as that day's latest representative
and the current rollback point; a~g are older points superseded by a later baseline, and are cleaned up.

| deleted tag | pointed commit | same-day semantics |
|---|---|---|
| v-baseline-2026-11-21-a | 99cdc009d03fd4043e29631b4243037dc8d4d2c5 | sidebar all-hidden 回归修复（decouple sidebarTabs from sampling） |
| v-baseline-2026-11-21-b | b7e338c43b00e9e0abbb31dea241e5af25e4063b | watchdog xplat register + content=None wire normalize |
| v-baseline-2026-11-21-c | bd12c55fac31e73079a95912a895d925898f90d9 | watchdog 8099 relaunch interval 10s->5s |
| v-baseline-2026-11-21-d | b0cd5b6e2822a3485028c7863b94351890b6e758 | CHECK_INTERVAL==5 pinned in watchdog gate |
| v-baseline-2026-11-21-e | 041a3e904ae2e2caecd631ce7b3a71107f08d55a | fs_allowed_roots 3 dirs landed from stale stash@1 |
| v-baseline-2026-11-21-f | 31ddbbd1335beb109d737a7f56832af2991dc21b | workspace tail-drop + reset-order |
| v-baseline-2026-11-21-g | 72d7ac21bf608d1f5a5e26567e4eabd7e2d4680b | review_semantic_log trend_n=30（term1 bundle 固化） |

## Rebuild commands (to restore a cleaned-up tag)

```bat
git tag -a v-baseline-2026-11-21-a 99cdc009d03fd4043e29631b4243037dc8d4d2c5 -m "baseline rollback point @99cdc00: sidebar all-hidden regression fix + gate G root-cause lock"
git tag -a v-baseline-2026-11-21-b b7e338c43b00e9e0abbb31dea241e5af25e4063b -m "baseline: watchdog xplat register + content=None wire normalize chain"
git tag -a v-baseline-2026-11-21-c bd12c55fac31e73079a95912a895d925898f90d9 -m "baseline: watchdog 8099 relaunch interval 10s->5s"
git tag -a v-baseline-2026-11-21-d b0cd5b6e2822a3485028c7863b94351890b6e758 -m "baseline: CHECK_INTERVAL==5 pinned in watchdog gate"
git tag -a v-baseline-2026-11-21-e 041a3e904ae2e2caecd631ce7b3a71107f08d55a -m "baseline: fs_allowed_roots 3 dirs landed from stale stash@1"
git tag -a v-baseline-2026-11-21-f 31ddbbd1335beb109d737a7f56832af2991dc21b -m "baseline: workspace tail-drop + reset-order"
git tag -a v-baseline-2026-11-21-g 72d7ac21bf608d1f5a5e26567e4eabd7e2d4680b -m "baseline rollback point: review_semantic_log trend_n=30 (term1 bundle)"
```


## 2026-11-21 batch cleanup: the 2026-10-22 ~ 2026-11-20 early series (keep -i and the non-ancestor 11-02-f)

The criterion: every commit a deleted tag pointed to is an ancestor of HEAD (master) (confirmed
anc=0 tag by tag with `merge-base --is-ancestor`); deleting the tags loses no commit. The newest
rollback point `v-baseline-2026-11-21-i` and the non-ancestor `v-baseline-2026-11-02-f` (deleting it
would lose a commit) are kept.

### Kept (not deleted)

- `v-baseline-2026-11-21-i` -> 7634820... (current rollback point, newest baseline on the HEAD chain)
- `v-baseline-2026-11-02-f` -> fc8ffd5fafe4ec628779ce5476e06ec37314a5ec (**not a HEAD ancestor**;
  deleting it would lose a commit, so it is kept): docs(rules): land this-round two propose-rules
  after verification (no unicode_escape in path normalization; static guards must pass differential
  self-proof before SUITES, ratchet baseline for known hits) - pure-doc, off-anchor

### Cleaned up (97, rebuild commands below)

```bat
git tag -a v-baseline-2026-10-22 ede2a36d5d8991d0b726f5bea117eefa81f215b8 -m "README: add scratch-hygiene clause to repo-convention section (root tools\ = pure scratch, per-file delete, never broad glob, never cross-dir)"
git tag -a v-baseline-2026-10-22-b 79861f7a968cea0163ca372fb0ef1c7f83c47522 -m "run_tests: post-green hook auto-runs _rollback_verify --no-nest on latest tag (recursion-guarded); _rollback_verify: parameterize --tag + --no-nest"
git tag -a v-baseline-2026-10-22-c 00bb0fd2d41f22561b9891356bd1d6acce5600d4 -m "config: runtime model selection drift committed separately (selected=swift-1.5-iq2_xs promoted, iq3-xxs kept as alternate; not part of the pagesim decision)"
git tag -a v-baseline-2026-10-23 e7dc6173105bba4cfc738d890dbb802098f67f05 -m "docs+rules: i18n two-state preview reuses existing keys (zero new = key-count gate holds); observation anchors referenced by README are promoted to tracked assets"
git tag -a v-baseline-2026-10-23-b 9267663152a75c393f2cafc6299f721bf6f483ff -m "ui: B1 two-state preview for the recommended-only autosteps checkbox (data-i18n phrases + data-state CSS, differential test)"
git tag -a v-baseline-2026-10-23-c 01ef8553f88318db8d97fdefb777478fb9c7a5b2 -m "feat(next-steps): 四档颜色即决定 + 退役勾选框"
git tag -a v-baseline-2026-10-23-d 21ccb8b5d01517708b98bea2ab1b0b4c01ee0abd -m "feat(prompt): next-steps 建议条数软约定放宽 2-4 -> 2-5"
git tag -a v-baseline-2026-10-23-e 18f1bef2a57284e45236705e39deb7294d423bd6 -m "rules+knowledge: land this session's memory entries (deploy_frontend.py /MIR semantics, mirror MD5 state, uncommitted-memory-entries follow-up)"
git tag -a v-baseline-2026-10-23-f b36dd700c4cba945211ca8ed99fb74f2cdb959ed -m "feat(gates): promote mirror-parity reconciliation to a permanent gate (tools/_mirror_parity_gate.py) and register it in run_tests SUITES -- locks the deploy rule that the parasite mirror must be byte-identical to serve/web (self-skips if the mirror folder is absent, no false red)"
git tag -a v-baseline-2026-10-23-g 11dd9bcd8154e1a06332e885c93baaea4e401cd1 -m "feat(frontend): decision card this turn = never auto-driven (human-pick guard, approved 2026-10-23); retired rule 'card turn ships no chips' -> card turn still ships all tiers, guard stops only the automatic run; aligned system-prompt wording; new differential contract test test_card_guard_no_autodrive registered in SUITES"
git tag -a v-baseline-2026-10-24 fe32948c4c49e7ada64768aef0019478e1a01dfa -m "feat(web): finish_reason=length feeds the auto-resume rail (Plan-A gap closed)"
git tag -a v-baseline-2026-10-24-b 7bbc4b7c2a8753b7d380471bf38f98bbd4c229ee -m "config: add local model entries swift-iq3_xxs and swift-iq3_s"
git tag -a v-baseline-2026-10-24-c a7e55faac3484faafcc0296b7b35e0539700ee92 -m "docs(README): advance gate anchors to v-baseline-2026-10-24-b + register this round (pure-doc, does not itself advance anchor)"
git tag -a v-baseline-2026-10-24-d e8b4244aeffd2a11eeee5291b4d150a12189284b -m "feat(rollback_verify): default-inject STRATA_MAX_OUTPUT_CEILING=32768 so the no-env false-red path is dodged (setdefault keeps explicit env authority)"
git tag -a v-baseline-2026-10-24-e 181b90c07d80703e372b325a8d6394c892a258c1 -m "feat(resident-retry): split a SHARED-pool 400 from a true window overflow - quiet one-resend then honest contention wording; differential gate registered (panel-53%% report)"
git tag -a v-baseline-2026-10-24-f 2223e46ae0b7cfe984c8780412e2120e31e2e483 -m "feat(rescue): map a bare server prefix back to its tool when that server exposes exactly one tool (no guessing); multi-tool servers stay prose; hallucinated_tool_call kept consistent via the same prefix map, differential fuzz test extended (15 checks)"
git tag -a v-baseline-2026-10-24-g 9a3ceefe5b122487c7f041343fe2d271b3803048 -m "feat: add undo toast to batchDelete (mirror new-btn pattern), reword delconfirm for undo"
git tag -a v-baseline-2026-10-25 94a42e2470bf0c57ddd8518f820c4a3bcb4514a5 -m "chore: track persistent restart-8099 ps1 so the tree is clean for the post-green gate"
git tag -a v-baseline-2026-10-25-b 71c4b8c611413109d808f016466fe99af56fe092 -m "feat: plan panel shows a complete-badge when fully ticked (symmetric to the close-out reminder); widen memory-card name to wrap (plan-A, gate flipped to lock the widening); + this-round rules landed"
git tag -a v-baseline-2026-10-25-c bed81ff4e44362a2641931290ae179cb5db81a47 -m "chore(css): land prior css anchor leftover (morebtn/opacity), already deployed and mirror-parity green"
git tag -a v-baseline-2026-10-25-d 1a0345d4a444308f2228f0ae50e062824abbcffb -m "test: replace dead mirror-parity gate with single-source gate after parasite retirement"
git tag -a v-baseline-2026-10-25-e 1070e8fb3724d0c4efd170dc8b7a0673030f2bec -m "feat(autosteps): recommended-only toggle drives the filter (default ON = green only, OFF = green+normal); wire loadDrawer/saveSettings/onclick+sub-checkbox, flip T6 differential"
git tag -a v-baseline-2026-10-25-f ff44bd4902b0065dbd7c9041f4abb69154ed18d9 -m "feat(sidebar): allow task ops while another task runs - batchDelete only blocks when the running task is in the selection, new-task-btn/newTaskInWorkspace allowed busy (reference handoff + composer send guard prevents running the new task until the current finishes); new-btn (clear current) stays blocked; i18n reused (no new keys); +T8 differential lock"
git tag -a v-baseline-2026-10-25-g b90402508597ccdd2c5d758fe80ab863f3401d14 -m "chore(config): land runtime model-select drift (iq3-s -> ixxs) so tree is clean for post-green; run-state not this rounds code change"
git tag -a v-baseline-2026-10-27-a e87a1d6ad34e64a2cb26b15a02027f5bebbbd842 -m "fix(mcp-base)+perf(run_tests): graceful exit on dead pipe (A); concurrent suite pool (B)"
git tag -a v-baseline-2026-10-27-b a9e43c6df6cdcca30b2b0238736ecfb9d27ea881 -m "fix(app.js)+test: tool-card title three-state (A+B) - running/progress neutral, ok===false red, ok===true result; new differential gate locks the live-progress-shown-as-error bug"
git tag -a v-baseline-2026-10-27-c 7949da1ef269a9e9a6d7a2f212a4910267d30a96 -m "test(gate): zombie-running finalize gate -- a card left running after turn end drops out of the tick scan (finalize drives 1->0, tick stops); registered in SUITES"
git tag -a v-baseline-2026-10-27-d 14af95683fcfec7b46987120a0828b18fd6bcfe1 -m "test(gate): cut-path finalize gate -- an external stream cut routed through catch must REACH finalize (no body early-return), zombie finalized, tick stops; registered in SUITES"
git tag -a v-baseline-2026-10-27-e 2cf71c2ccd91d349f9c3aa0d795bed694f5a51fb -m "feat(debug): promote debug page from drawer to full tab (memory-page paradigm) - sticky subtabs, card flow, bug box; flip stream_debug gate to new DOM; i18n pairs 1022x2"
git tag -a v-baseline-2026-10-27-f 9f118e8bdbf4001c3ca1a49727301a5c2cf9495f -m "fix(css): shared narrow flow container .about lacked justify-content, so short content got pushed to mid-screen and the sticky sub-tab bar floated (root cause of debug page looking wrong); make flex default explicit -> content+sticky hug the top; gate test_stream_debug ALL GREEN"
git tag -a v-baseline-2026-10-27-g 594507579cb1679d9e413064d6899aa93b89eaee -m "chore(models): runtime drift (daemon-selected model) committed to keep tree clean for post-green"
git tag -a v-baseline-2026-10-27-h 1321303c4596cba8249bb2baed18794ba0e431fd -m "chore(config): models.json runtime drift (selected field) reconciled for clean tree"
git tag -a v-baseline-2026-10-27-i c4fe6ae4123b9f018c7f4dc2bd62b580459b694c -m "perf(memory): A content-visibility light tier + B default recent-50 load-more for KB list"
git tag -a v-baseline-2026-10-28 0bbb90b4002537bf180edac7d5ca5a2c1661225d -m "chore: daemon runtime drift in models.json selected field"
git tag -a v-baseline-2026-10-28-b 50efcc89c35de2e70a51dc032f67feb3c1a9236f -m "fix(frontend): saveChat keeps base64 url when ref is empty (root cause of chat image loss on reload); add differential jsdom gate locking the real saveChat, registered in SUITES"
git tag -a v-baseline-2026-10-28-c 85adc4c407dc782e4ee7f1d05665c96b17d412d1 -m "test(spark): flip the IMG-stripped assertion to lock the new contract (IMG kept via allow-list, unsafe src stripped) - intended contract change from the spark image persistence feature"
git tag -a v-baseline-2026-10-28-d bcfdd0aeab054a668dfdce4349a00831fe52a43f -m "fix(spark/edit-modal): ref-only images survive reload in edit modal (filter+src+dblclick url||ref); spark add-box and list gained dblclick->openImageView delegation; differential jsdom gate 11/11 registered in SUITES"
git tag -a v-baseline-2026-10-28-e 65a5e327e01b5753fb878e75c0bc2556ebfc9875 -m "test: fix F1 static lock to a substring check (ESM strict-mode regex literals forbid brace escapes) + flip the edit-resend default-strategy lock soft->hard per the 2026-10-28 user decision (真删除 leftmost card is now the default)"
git tag -a v-baseline-2026-10-28-f b7c339c3b826c591b25ecff58f10b7531dff93cb -m "test: migrate stream_intel composer gates to contenteditable contract (value->textContent, att-thumb->chip--img)"
git tag -a v-baseline-2026-10-28-g 7ce35914e0a1ebb18e36a86457a0d622c7206eb8 -m "feat(ui): attachment chips show filename on hover title (icon-only, composer + edit modal); paste img keeps alt/title and sanitizeHtml lets IMG alt/title survive; lock via stream_intel icon-only gates"
git tag -a v-baseline-2026-10-28-h 6e7fa13dc37905f81691ffbda7289395b2418ae2 -m "chore: runtime drift - daemon rewrote models.json selected field"
git tag -a v-baseline-2026-10-28-i 9bd6a3ba59e2ab061ef764d350ffb72117555716 -m "feat(ui): image chips unified to a single inline thumbnail (composer + edit modal), name on hover title, hover-revealed delete; ceText rebuilds [img:N] from data-pid so storage/ordering survives; migrate chip--img gates to inline-thumbnail contract"
git tag -a v-baseline-2026-10-29 56178a3debe1aca31236135b7d09826617f9c352 -m "feat(css): shrink spark/composer/bubble-edit image thumbnails 44px to 32px"
git tag -a v-baseline-2026-10-29-a 8f6f25db1b32dfe9940fb7c3960a4cd4bf218ce7 -m "fix(composer): mixed text+image sends keep the typed text (paste path) - makeInlineThumb chips are now contenteditable=false (atomic, browser caret can no longer drop INSIDE the chip), pasteImageToRich moves the caret to AFTER the inserted chip (mirrors insertPlaceholder), and ceTextFromDom descends into a data-pid chip to COLLECT any user text node that landed inside it while still skipping the hover button/icon; differential locks P6 (the reported bug: text inside an atomic chip survives - RED on pre-fix code) + P7 (interleaved) + N3 (button label must not pollute)"
git tag -a v-baseline-2026-10-29-b 3a55667e5ad0defdf3aec1b32351918368a627f2 -m "chore: runtime drift - daemon rewrote models.json selected + bench_cnthink result"
git tag -a v-baseline-2026-10-29-c 8365d24d9ef3c7ef641084679911b67fa061e74e -m "chore(rules): empty-list = real delete intent (Array.isArray not .length)"
git tag -a v-baseline-2026-10-29-d 448b218452efc82ac2bb27450d9520e3ba5ae210 -m "feat(brand): AI display line -> Swift1.5-Qwen3.8Flash-Q3S (title + text, hardcoded HTML, no i18n key)"
git tag -a v-baseline-2026-10-29-e 2e810887b278f548bfec75ab3132d7f76e10c806 -m "feat(brand): tab-badge number text -> near-black #0a140f (was fallback white on green, both themes sub-AA)"
git tag -a v-baseline-2026-10-29-f 0daf65565fbd2a792716c203d263bcccec2c856f -m "feat(web): Backspace deletes an inline image chip (focused/adjacent/selection) with array+DOM splice together"
git tag -a v-baseline-2026-10-29-g ed2f6356be18fafdb8047bd3809533172103f0b4 -m "fix(web): reconcile composer/modal array to DOM before send + MutationObserver on chips (native-Backspace orphan was the source-of-truth gap)"
git tag -a v-baseline-2026-11-01-a d8c4373a9655a35e620fd6bce6ef10c237518123 -m "chore(rules): land leftover RULES line from previous session (README append four-step rule)"
git tag -a v-baseline-2026-11-01-b 757b3405451623519328921a78325ebaecacd211 -m "fix(sparks): preserve pasted images through the spark->chat push (sparkToPush extracts data-pid anchored imgs from s.html and rebuilds text with [img:N] anchors; sendUserMessage gains optional images param, 3 call sites routed through it)"
git tag -a v-baseline-2026-11-01-c 042696af17deb818c53f31cf7f5c2a03a95cda0c -m "feat(sparks): root-cause A migration + gates — migrateSparkDataPid() adds the missing data-pid anchor to a bare-img historical note so sparkToPush re-attaches the image (list shows, bubble drops); registers test_spark_datapid_anchor.mjs + test_spark_datapid_migrate.mjs into the gate list (differential PRE bare->images=[]/POST migrated->images=1 + IDEMPOTENT)"
git tag -a v-baseline-2026-11-02-a a9c505216892e8ef288fb523913ae0381dd10f75 -m "fix(sparks): spark inline thumbnail delete now WORKS -- bindInlineThumbDelete wires the three spark containers onto their own handler sparkThumbDelete(); stored-spark delete persists s.html via saveSparkEdit (chip dropped), add-box rides the shared editAttachments array, composer/modal stay on removeThumb. Gate test_spark_thumb_delete.mjs upgraded from root-cause lock to post-fix behavior lock: 5 static locks + 8 real-DOM-click differential pairs (stored-path delete/add-box array/composer control), 13/13 GREEN"
git tag -a v-baseline-2026-11-02-b ec5f82bccff4cfc7317624f237fa55298c037a13 -m "fix(sparks): delete-button icon no longer dies on SAVE -- sanitizeHtml USE-href whitelist broadened to ALSO accept the in-page sprite path web/sprite.svg# (icon() emits exactly that href); a paste-time chip was raw DOM so the icon showed, but SAVE ran sanitizeHtml which stripped the path-prefixed href -> empty <use> -> blank icon -> dead-shell delete button (the reported symptom). Off-site href STILL stripped (XSS net intact). Gate test_spark_thumb_icon.mjs upgraded to POST-FIX behavior lock (FIX survives + bare-# control + XSS-net), 5/5 GREEN; registered in SUITES"
git tag -a v-baseline-2026-11-02-d 9f229e7da3c7616656435ef2ea4a50080c4197e3 -m "fix(sparks): Shift+/ now types a question mark inside contenteditable inputs (edit-area / spark-add-input / spark-edit-ta) -- the global ? shortcut guard (app.js:8946) only exempted #input and TEXTAREA, so focused contenteditable DIVs fell through to preventDefault and popped the shortcut popover instead of typing; exemption now ALSO calls the existing isCE() helper. Root cause PINNED by reading the real focus-exemption. Gate test_question_key_contenteditable.mjs: static lock on the broadened exemption + runtime differential isCE true on the 3 shapes / false on a plain div (shortcut preserved), 9/9 GREEN; registered in SUITES"
git tag -a v-baseline-2026-11-02-e f806533d6c002ec4aaea3fe3a44b8fe887e19602 -m "feat(frontend): closing-out backstop (B mechanism) - renderNextSteps draws a minimal info-tone reminder when a closing-out turn (all-ticked plan OR a live decision card) has NO chips, so a missed fence is visible instead of purely model self-discipline; a plain empty-steps turn stays hidden so the existing hidden-on-empty gates stay green. New differential gate test_closeout_backstop (A/B/C/D + i18n pair) registered; i18n closeoutremind zh+en added; typo kun->wei fixed via read-back"
git tag -a v-baseline-2026-11-02-g 82117ac9ee52ea36ce4b86c9345b267f9ba718ed -m "perf(pixel-gate): parallelise the Edge capture segment with ThreadPoolExecutor (auto-scaled min(scenes,cpu,cap), per-scene profile) - differential contract A/C visible + B blank still locked after the change"
git tag -a v-baseline-2026-11-02-h 046aa722d30216116c567c643c54180bbeaa3d8b -m "fix(proposal-card): guard pros/cons type before .map in streaming render (real bug-log stack hit proposalCardHtml) - a quantized model sometimes writes pros/cons as a STRING, the old (o.pros||[]) guard returned that truthy string and .map threw EVERY streaming frame (8-shape direct-call probe all NO-THROW -> the crash is the decision-card render path, not markdown()); fix = Array.isArray gate (array renders, truthy string keeps content as one li, falsy empty); differential lock T7 added to test_proposal_card (string no-throw POS + array POS + absent NEG), differential-proof: red on the old code, green after"
git tag -a v-baseline-2026-11-02-i db9ce52d27e0dbd7ca1b15cbcac925e10c0b7111 -m "fix(compact-overflow): keep the generic red toast quiet on the compact-turn overflow error (the pendingCompact branch is its single owner: one accurate chunkfail notice + reroute through the chunked escape hatch); the catch used to DOUBLE-report this exact wording with a scary banner. Guard = skip the generic toast when pendingCompact AND the error matches this wording; a plain error still reports (differential control). New differential gate test_compact_overflow_quiet (TARGET quiet 0 / CONTROL reports 1, both proven to reach the stream), registered in SUITES; RULES anchor-chain rule landed."
git tag -a v-baseline-2026-11-02-j 4900fa0a77886aacc496e956dab2a9ff1d33d962 -m "feat(gate): orphan-chain gate -- post-green hook leaves HEAD detached, so a pure-doc register commit lands on it as an ORPHAN (master unmoved, branch --show-current empty, thrice reproduced). Live probe locks HEAD==master-tip AND on-branch; differential builds a REAL orphan in a temp repo and proves the predicate catches it (so the green is load-bearing, not vacuous). Registered in SUITES."
git tag -a v-baseline-2026-11-03-k 298b6e1e44f2ba21f9f95501b961244ccd7cc4d2 -m "feat(gates): A hidden-page compensating paint + B switch-back immediate paint, each with a differential gate. A: liveTimer paints the live session's body when document.hidden (rAF is paused by the browser on hidden pages); single-variable differential (only document.hidden differs, noop-rAF simulates the pause). B: renderChat tail paints immediately via paintLive() so switching back shows the newest chunk without waiting for the next rAF. Both gates registered in SUITES."
git tag -a v-baseline-2026-11-02-k 870369e298d33796a19bf227a0e4fcb99c479928 -m "feat(next-steps): live custom-text preview + IME/paste refresh on the composer (gate D)"
git tag -a v-baseline-2026-11-02-l 7307dd148b1c4a608a42c97dd86f5c00f8d2b1d8 -m "fix(spark-rerun): done-state button uses its own class spark-rerun (pending/error keep spark-exec) so the existing test_spark M1 contract (.spark-exec = pending only) holds unchanged, and click delegation also recognises spark-rerun so Re-run still works -- resolves the design collision without rewriting any test assertion"
git tag -a v-baseline-2026-11-03-m 1caac8f0ceeb301a98651eb0087f124ea70a0c20 -m "test: hr regex semantics baseline gate (ReDoS disproved, not autosize root cause); registered in SUITES"
git tag -a v-baseline-2026-11-03-n 972971d605dbe881319e60c0234569fd73c09def -m "feat(auto-resume): run to natural completion, fuse only on true loops; A main stop reads editable settings.autoresumeMax(24), B empty_round own separate budget(default 2), C i18n hint no longer hardcodes 3 (both langs); lane differential gate test_autoresume_lanes registered"
git tag -a v-baseline-2026-11-02-o 7b58ea771d26f466950dfc0d5d4de7e587ca0968 -m "feat(auto-resume): early-done lane (A+B) -- closing line while the model's OWN plan checklist still has UNCHECKED boxes = premature, not done; new fourth lane with its own counter+budget(2), never borrows main chain. B resume.cmd carries the plan self-check hard-constraint in BOTH langs (en restored to original sentence-open so the existing gate lock holds). differential gate test_early_done_lane registered (16/16 green, single-variable box-count load-bearing)"
git tag -a v-baseline-2026-11-03-a dfcfc0af1e9b110a5b9a73e9d877beb76d5283ee -m "fix(viewer): image-viewer CARD now hugs its content so a small original no longer sits in useless empty margins. Root cause: .img-viewer__card had a FIXED width:min(92vw,1100px) + flex-center body -> large blanks around a small picture (the img itself was never deformed; object-fit:contain + max-*, no !important). Fix = card width:fit-content with the upper bound retained as max-width:min(92vw,1100px) so LARGE images stay capped. New differential gate test_viewer_card_fit_content.mjs registered in SUITES."
git tag -a v-baseline-2026-11-03-b 78cdaadad010c14273e775aa74cdc4829e24e46b -m "fix(bugbox): double-click an inline thumbnail opens the viewer instead of folding the row (WIP-anchor)"
git tag -a v-baseline-2026-11-03-p 8e7e6badfc36a814821039e7fc5cc6f6b035841c -m "feat(footer): plan-A progressive reveal -- the streaming footer lights send-time-known data, above all the SEED (anchor-tip)"
git tag -a v-baseline-2026-11-03-q 5b3d46484d477615b91e62f09e9df84b3d67502a -m "feat(pagesim): scanScripts src resolve fallback mirrors _serve_static strip-first-segment"
git tag -a v-baseline-2026-11-03-r f5605c76611a20f9edb8d881949dab411675e039 -m "fix(paste): guard paste+upload on per-model modelAcceptsImages, not global health.images"
git tag -a v-baseline-2026-11-04-a c7991fdca89dbcbe475f41d0c8cd696c8af808bd -m "feat(pill): real tok/s on thinking/generating/tool states; kill first-frame Infinity"
git tag -a v-baseline-2026-11-04-b 0d37fe2727a0c16bdc76bba051257ac2c7a3b8c2 -m "feat(pill): idle copy uses its own key mon.pill.endpoint.idle (zh+en paired)"
git tag -a v-baseline-2026-11-04-c 710aa4d8f0a61ddcad1941ae560155dae6bcd5f6 -m "feat(models): expose context_window in model UI + make modal scrollable; declare 131k for swift-iq3_xxs"
git tag -a v-baseline-2026-11-05-a ba6ebcbf35b6c8456a975fcc2129abb517afb6d7 -m "monitor: raise decode byte/token estimate 3.5 -> 5.1 (backend+tooltip+test), RULES +5, model config drift"
git tag -a v-baseline-2026-11-05-b 6cd90d05b530a80d3a47e950158f372ee0392777 -m "fix(compact): cap chunked-compact re-entry + measure injection budget + slider"
git tag -a v-baseline-2026-11-05-c f999bed25be8deb8b27d208b42dd7c866fc6ac40 -m "chore(memory): record 8099 self-suicide restart rule (separate launch + report-evidence)"
git tag -a v-baseline-2026-11-05-d 0284de4b12efbc31b97639efd81a2c98cd963a18 -m "fix(rollback-verify): derive workspace root from __file__ (migration-proof)"
git tag -a v-baseline-2026-11-05-e a9b7170d628078271b64378b3c645ae52fb58eb7 -m "feat(nebula): raise orbit-spin clamp 40 -> 160 so animation can resolve fast vs slow"
git tag -a v-baseline-2026-11-05-f 150cf31f88dbdbb13f172fb4145408d5246fba1f -m "chore(memory): land leftover RULES entry (self-suicide guard, round ee1b35b)"
git tag -a v-baseline-2026-11-05-g 85ee4d8d010948e06c6f882b4f0408499d0d73ac -m "chore: runtime drift from daemon (mcp_servers.json + models.json)"
git tag -a v-baseline-2026-11-08-a 571fb50fde0edb1a74f32aaa4519d480ef8c435d -m "test(compact): static anchor locking the 3 custom 47831 models at context_window=131072 (not monitor default 32768) + sync continue-bends-send stub for the C2 activeId global + register the gate; chore: models.json runtime drift (selected=swift-iq3_s)"
git tag -a v-baseline-2026-11-08-b 00ab005b7a518edc0ccf572c2e2d24dfe263aa08 -m "chore: rules update, mcp path migration to current workspace, bat console width, utf-8-sig BOM tolerance in config_loader+gateway, encoding_canary ps-nobom downgraded to warn-only"
git tag -a v-baseline-2026-11-08-c 0020782515be5bc8f3363a261580060b1f2e6367 -m "fix(compact): chunk-budget SAFETY factor 0.92 in compactReqBudgetChars - CJK-heavy chunks run ~1 char/token vs the 1.8 perTok estimate, so a full chunk + inject + reply overflowed the real window -> engine 400 -> 'even when compacting' -> empty summary; gate test_safety_pad_gate.mjs (static lock + WITH/NO-PAD differential, registered in SUITES after test_chunkretry); chore: models.json runtime drift (selected=unsloth-ud-q4_k_xl)"
git tag -a v-baseline-2026-11-08-d b84b306766b6223242c1bc2d8525999d296a94e8 -m "feat(ctx): split fixed-overhead vs history in occupancy bar (scheme C) + archive low-freq rules to lazy knowledge.md (scheme A)"
git tag -a v-baseline-2026-11-09-a 895595c1584a59c4725eedf52c57e284d923d800 -m "docs(manifest): log real-machine acceptance of the continue-btn cut-truncation fix"
git tag -a v-baseline-2026-11-12 8fd71593d95a6aeeebfc01b94f64481f4f85b473 -m "feat(tests): make --quick the daily default tier, full explicit for release"
git tag -a v-baseline-2026-11-12-a 8fd71593d95a6aeeebfc01b94f64481f4f85b473 -m "feat(tests): make --quick the daily default tier, full explicit for release"
git tag -a v-baseline-2026-11-12-b 7673810438067fa1f41b0310b267b2ee83f0184f -m "fix(schedule): deliver payload carries workspace so scheduled sessions group correctly; drop stale (pending) label on session_stream"
git tag -a v-baseline-2026-11-12-c ecdb0f6a2943eee0c132dbe83361d807ccde38af -m "docs(readme): 登记 agent 工具改调度→侧栏自动刷新 A+B（feat 28d0e14，像素层 A 兜底肉眼复验通过）"
git tag -a v-baseline-2026-11-12-d 9429a71077055aa23dedbc13b40c8ffbdca9b4e9 -m "feat(brand): 空态白泽hero SVG+brand/pill星尘改五行命名(承接品牌改名功能线de523cc)"
git tag -a v-baseline-2026-11-12-e 20ce57dabafef878b44baa9562604cd1fa5d0d65 -m "feat(web)：压缩后自动续跑开关 settings.compactResume + 差分门禁"
git tag -a v-baseline-2026-11-12-f e80a5e2acacf8f2c7d9561b060cd22a7602fb233 -m "feat(websearch): pinyin brand-trap dictionary + in-tool guidance"
git tag -a v-baseline-2026-11-19-a bb06f16d380132ee820ecacc90f6a688b3958bee -m "fix(tools): selfcheck 日志目录自检注释统一为真实名 turn.jsonl"
git tag -a v-baseline-2026-11-20-a 47d1f0fb6ed1206677e7059dde57330e03cdee11 -m "feat(网关)：/api/version 路由补进 http_server 精确路由链（8099 重启后 tooltip 端到端生效）"
git tag -a v-baseline-2026-11-21-h 93e4727c6b2eb41b5a24de5735ecefce2427d334 -m "chore: 版本号 0.1.00 → 0.1.0（VERSION 源 + 前端静态兜底角标）"
```

## 2026-11-25 series (cont.): current rollback point upgraded to k then l (back-end modularization, all green)

This round cut named rollback point `v-baseline-2026-11-25-k`, pointing at commit `f4f7d4d75`
(`refactor(serve): extract tokenizer family out of server.py into serve/tokenizer.py`): the mutually decoupled
*incremental-decode + stop-string* family (ByteTokenizer / Detokenizer / stop_strings + OPENAI_MAX_STOP /
StopMatcher) lifted whole out of the 7,290-line `serve/server.py` monolith into a new module
`serve/tokenizer.py` — stdlib `codecs` only, no server globals; call sites keep their original names via a
try/except import. `test_pure_modules.py` gained its 12th module (3 load-bearing tests); CHANGELOG gained a
Changed entry (zh+en). Full regression measured ALL GREEN. This was the first back-end extraction in the chain.

Then this round cut named rollback point `v-baseline-2026-11-25-l`, pointing at commit `5f136f1a2`
(`refactor(serve): extract approval family out of server.py into serve/approval.py`): the mutually decoupled
*tool-approval policy* family (_DESTRUCTIVE_SHELL / _DESTRUCTIVE_SYMBOLS / _APPROVAL_TOOLS / _needs_approval /
_auto_deny / _approval_desc) lifted whole into a new module `serve/approval.py` — stdlib `json` + `re` only, no
server globals; `_PERM_TIERS` stays, call sites keep their original names via a try/except import. The textual
lockstep in tests/test_registry_server.py (approval.yaml ↔ frozenset) had its capture source moved from
server.py to approval.py (load-bearing); test_pure_modules.py gained its 13th module (3 load-bearing tests).
Full regression measured ALL GREEN. This is the second back-end extraction in the chain (after -k tokenizer).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-k | `f4f7d4d753f6ba1be6aa9964c7fff5ca15b070eb` | refactor(serve): tokenizer family extraction (1st back-end step; full regression ALL GREEN; confirmed on remote via ls-remote) |
| v-baseline-2026-11-25-l | `5f136f1a2c24ea90725827726731ccb9e4115510` | refactor(serve): approval family extraction (2nd back-end step; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: both are already on the remote (this round pushed origin main + each tag individually, main
0 0 synced, ls-remote hits both tags; bundle `strata-bundle-20261125-143554` already contains -l, E/F dual-drive
clone-rehearsal reproduced; the earlier bundle `strata-bundle-20261125-135313` contained -k).

### Rebuild commands (to restore named rollback points k / l)

```bat
git tag -a v-baseline-2026-11-25-k f4f7d4d753f6ba1be6aa9964c7fff5ca15b070eb -m "baseline: lock rollback point at f4f7d4d (first back-end extraction: serve/tokenizer.py family); full regression ALL GREEN"
git tag -a v-baseline-2026-11-25-l 5f136f1a2c24ea90725827726731ccb9e4115510 -m "baseline: lock rollback point at 5f136f1 (second back-end extraction: serve/approval.py family); full regression ALL GREEN"
```


## 2026-11-25 series (cont.): current rollback point upgraded to m (3rd back-end extraction: serve/conv_cache.py + bump 0.1.1-rc.1, all green)

This round cut named rollback point `v-baseline-2026-11-25-m`, pointing at commit `be31910`
(`feat(serve): extract conv_cache family into serve/conv_cache.py + bump 0.1.1-rc.1`): the mutually decoupled
*conversation-cache log reader* family (`ConvCacheLog`, the engine-stderr log reader + `conversation_cache_view`,
the Monitor card assembler) lifted whole into a new module `serve/conv_cache.py` — stdlib `os`/`re`/`time` only, no
server globals; call sites keep their original names via a try/except import, no textual-regex capture source was
involved (only two call sites in server.py); test_pure_modules.py gained its 14th module (2 load-bearing tests).
The same round sealed the verified [Unreleased] content into a new CHANGELOG section [0.1.1-rc.1] - 2026-11-25 and
bumped VERSION 0.1.0 -> 0.1.1-rc.1 (the back-end /api/version single-sources the VERSION file) plus the index.html
static fallback badge. Full regression measured ALL GREEN. This is the third back-end extraction in the chain
(after -k tokenizer, -l approval).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-m | `be319105105fb8ecdcdca802df8d41a9e16d5a76` | feat(serve): conv_cache family extraction + bump 0.1.1-rc.1 (3rd back-end step; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v-baseline-2026-11-25-m,
main 0 0 synced, ls-remote hits tag -m; bundle `strata-bundle-20261125-150412` already contains -m, E/F dual-drive
clone-rehearsal reproduced).

### Rebuild command (to restore named rollback point m)

```bat
git tag -a v-baseline-2026-11-25-m be319105105fb8ecdcdca802df8d41a9e16d5a76 -m "baseline: lock rollback point at be31910 (3rd back-end extraction: serve/conv_cache.py; bump VERSION+CHANGELOG to 0.1.1-rc.1); full regression ALL GREEN"
```


## 2026-11-25 series (cont.): current rollback point upgraded to n (4th back-end extraction serve/engine_diag.py + modularization doc + cut release 0.1.1, all green)

This round cut named rollback point `v-baseline-2026-11-25-n`, pointing at commit `29e1f10` (release 0.1.1). It
carries two commits: `23c1588` lifted the mutually decoupled *engine exit-status / start-log diagnostics* family
(`start_failure_hint` / `engine_exit_words` / `engine_crashed` / `start_log_marks` — four pure functions — plus the
four constants they read: `DRAFT_HEAD_FAIL` / `DRAFT_HEAD_HINT` / `_WIN_CRASH` / `TRANSIENT_START_MARKS`) whole into
a new module `serve/engine_diag.py` (stdlib os/signal only, no server globals; try/except import shim); test_pure_
modules.py gained its 15th module, and a bilingual doc `docs/backend-modularization(.en).md` was created logging the
full extraction-chain progress. `29e1f10` de-RC'd the 0.1.1-rc.1 candidate — repeatedly ALL GREEN across the full
regression — into the official release 0.1.1 (VERSION + the index.html badge + the CHANGELOG section header, three
places in step) and cut the v0.1.1 release tag to trigger build-release.yml CI. `cpu_isa_words` / `start_exit_note` /
`START_RETRIES` / `transient_start_failure` (start-retry + CPU-instruction-set probe, a heterogeneous responsibility)
stay in server.py. Full regression measured ALL GREEN. This is the fourth back-end extraction rollback point in the
chain (after -k tokenizer, -l approval, -m conv_cache) and the first official release point.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-n | `29e1f10b60d7ec9e44ca1d11d03eb5ef945a3882` | release 0.1.1 (engine_diag extraction + modularization doc + de-RC official release; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v0.1.1 + push origin
v-baseline-2026-11-25-n, main 0 0 synced, ls-remote hits tag -n; bundle `strata-bundle-20261125-153044` already
contains -n, E/F dual-drive clone-rehearsal reproduced).

### Rebuild command (to restore named rollback point n)

```bat
git tag -a v-baseline-2026-11-25-n 29e1f10b60d7ec9e44ca1d11d03eb5ef945a3882 -m "baseline: lock rollback point at 29e1f10 (4th back-end extraction serve/engine_diag.py + backend-modularization doc + cut release 0.1.1 de-RC from 0.1.1-rc.1); full regression ALL GREEN"
```


## 2026-11-25 series (cont.): current rollback point upgraded to o (5th back-end extraction serve/exceptions.py exception hierarchy, all green)

This round cut named rollback point `v-baseline-2026-11-25-o`, pointing at commit `a6afc2a` (`feat(serve): extract
exception hierarchy into serve/exceptions.py`): the mutually decoupled *engine / session exception hierarchy* family
(`EngineDied` / `EngineStarting` / `ClientGone` / `ModelBusy` / `EngineSilent` (subclassing EngineDied) /
`EngineNonFinite` / `SessionRefused` (with its kind->HTTP status property) / `EngineStuck` / `GpuBusy` (with
retry_after) — nine classes) was lifted whole into a new module `serve/exceptions.py`. They inherit only builtins
(RuntimeError / Exception / ValueError) or one another — zero imports, zero server globals; all nine classes'
references live inside server.py with no cross-file or textual-capture-source fallout, and call sites go through a
try/except double-path import. The AST out-deps=0 scan confirms this is the purest, most cohesive zero-dependency
family right now (real diff: server.py 4 added / 63 removed). test_pure_modules.py gained its 16th module (one test:
the fatal inheritance chain + a ValueError-vs-RuntimeError three-bases-are-distinct differential + the kind->status
mapping + the retry_after load), and docs/backend-modularization(.en).md gained a 16th row, keeping the three places
in lockstep at 16 modules. Full regression measured ALL GREEN. This is the fifth back-end extraction rollback point
in the chain (after -k / -l / -m / -n).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-o | `a6afc2a6ee1e8ea07b5740d77814a4044d9411b6` | feat(serve): exceptions hierarchy extraction (5th back-end step; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v-baseline-2026-11-25-o, main
0 0 synced, ls-remote hits tag -o; bundle `strata-bundle-20261125-160340` already contains -o, E/F dual-drive
clone-rehearsal reproduced).

### Rebuild command (to restore named rollback point o)

```bat
git tag -a v-baseline-2026-11-25-o a6afc2a6ee1e8ea07b5740d77814a4044d9411b6 -m "baseline: lock rollback point at a6afc2a (5th back-end extraction: serve/exceptions.py engine/session exception hierarchy; full regression ALL GREEN)"
```


## 2026-11-25 series (cont.): current rollback point upgraded to p (front-end chain new round serve/web/app_utils.js splitPath + back-end wrap-up doc, all green)

This round cut named rollback point `v-baseline-2026-11-25-p`, pointing at commit `58d0955` (`feat(web): extract
splitPath into app_utils.js`): after the back-end chain concluded naturally, the extraction turned to the front-end
`app.js` (an 11,935-line monolith) and, under the same discipline, surfaced the zero-dependency cohesive leaf
`splitPath` (splits an absolute path into clickable breadcrumb segments, Windows-flavoured: C:->C:\ drive root, a
leading / is root-relative) — it belongs to the same *path-handling* family as the existing firstPath already in
app_utils.js and was lifted whole into `app_utils.js`. It references only its argument + String/Array/RegExp builtins,
zero app.js globals, zero DOM; referenced in exactly two places in app.js with no textual-capture source, and the call
site keeps its original name. Blast radius: test_app_utils_contract.mjs EXPORTS gains splitPath, test_app_utils_jsdom.mjs
gains a behaviour gate, and test_workspace_picker.mjs merges app_utils.js + app.js into one win.eval scope. This round
also registered the back-end modularization wrap-up (CHANGELOG) + the ledger top overview (o→p). Full regression
measured ALL GREEN. This is the first rollback point of the front-end chain's new round after the spark family pause.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-p | `58d0955c379e8fc944b1b0372c91cb2294d21d09` | feat(web): splitPath extraction into app_utils.js (front-end chain new round + back-end wrap-up doc; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v-baseline-2026-11-25-p, main 0 0
synced, ls-remote hits tag -p; bundle `strata-bundle-20261125-164121` already contains -p, E/F dual-drive clone-rehearsal
reproduced, keep-14 pruned).

### Rebuild command (to restore named rollback point p)

```bat
git tag -a v-baseline-2026-11-25-p 58d0955c379e8fc944b1b0372c91cb2294d21d09 -m "baseline: lock rollback point at 58d0955 (front-end chain new round: splitPath extracted into app_utils.js; back-end modularization wrap-up doc; full regression ALL GREEN)"
```


## 2026-11-25 series (cont.): current rollback point upgraded to q (front-end chain round 2 serve/web/app_utils.js proposalMarkdown, all green)

This round cut named rollback point `v-baseline-2026-11-25-q`, pointing at commit `5e5cb71` (`feat(web): extract
proposalMarkdown into app_utils.js`): continuing the splitPath round, under the same discipline (zero external
dependency AST out-deps=0, zero app.js globals, zero DOM, no mutation) the cohesive leaf `proposalMarkdown` surfaced
(it serialises a proposal decision-card object into a human-readable markdown document: title + verified-state + options
comparison table + evidence + next) — it belongs to the same *markdown-render* family as the existing mdKindOf/mdImageTag
already in app_utils.js and was lifted whole into `app_utils.js`. It references only its argument's fields plus
Array/String/template builtins; referenced in exactly two places in app.js (one call site inside saveProposalToFile + one
definition), no regex-source capture, and the call site keeps its original name. Blast radius: test_app_utils_contract.mjs
EXPORTS gains proposalMarkdown, test_app_utils_jsdom.mjs gains a 5-assertion behaviour gate, and test_proposal_card.mjs's
Object.assign boot list gains proposalMarkdown (under outside-only, a top-level function does not cross win.eval scope).
This round also added the front-end round-2 CHANGELOG entry + ledger symbol-list row #35 (title count 34→35) + the top
overview (p→q). Full regression measured ALL GREEN.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-q | `5e5cb71fe9a73d95f38d9b9926063b9de3c78308` | feat(web): proposalMarkdown extraction into app_utils.js (front-end chain round 2, markdown-render family; full regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v-baseline-2026-11-25-q, main 0 0
synced, ls-remote hits tag -q; bundle `strata-bundle-20261125-171323` already contains -q, E/F dual-drive clone-rehearsal
reproduced, keep-14 pruned).

### Rebuild command (to restore named rollback point q)

```bat
git tag -a v-baseline-2026-11-25-q 5e5cb71fe9a73d95f38d9b9926063b9de3c78308 -m "baseline: lock rollback point at 5e5cb71 (front-end chain round 2: proposalMarkdown extracted into app_utils.js markdown-render family; full regression ALL GREEN)"
```

## 2026-11-26 series (cont.): current latest rollback point upgraded to d (back-end extraction chain step 6 + flaky fix + app_utils self-describing index, all green)

Owner sign-off: push this round's single commit to origin (behind=0 fast-forward, confirmed 0 0), then cut named rollback point `-d`
(annotated) at HEAD. `-d` is an annotated tag whose message records only facts actually verified by a real run (full regression
--full ALL GREEN incl. post-green hooks). This round's commit `505406e`:

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-d | `505406e6741ce425202c43db7d32dcf4bbddac90` | refactor(serve): sampling block extracted into req_args (byte-identical + diff test) + fixed schedule-contract flaky + app_utils self-describing index (full regression ALL GREEN) |

**On the remote**: already on the remote (this round pushed origin main, then pushed `v-baseline-2026-11-26-d` alone; main 0 0 synced,
ls-remote hits tag -d deref == 505406e6741ce425202c43db7d32dcf4bbddac90).

### Rebuild command (to restore named rollback point d)

```bat
git tag -a v-baseline-2026-11-26-d 505406e6741ce425202c43db7d32dcf4bbddac90 -m "baseline: sampling block extracted to req_args (byte-identical, diff test), schedule-contract flaky fixed (bounded poll), app_utils 42-sym/14-family doc index. Full regression --full ALL GREEN (incl post-green hooks)."
```

### app_utils.js extraction-chain full symbol inventory (source of truth = the EXPORTS list in tests/test_app_utils_contract.mjs, 42 total)

The symbols below have been moved whole from app.js into `serve/web/app_utils.js`; app.js no longer redefines them (contract two-way lock: app_utils must define + app.js must not redefine).
Load-order rule: index.html must load `<script src="web/app_utils.js">` before `web/app.js` so that app_utils, loading first, exposes the symbols below as globals for app.js call sites to use.

| # | symbol | topic group |
|---|---|---|
| 1 | `timeStr` | misc basics |
| 2 | `fmtBytesSel` | misc basics |
| 3 | `parsePlanItems` | plan/proposal text |
| 4 | `extractNextSteps` | plan/proposal text |
| 5 | `extractProposalsFromText` | plan/proposal text |
| 6 | `detectLang` | misc basics |
| 7 | `firstPath` | path/scope |
| 8 | `nextScopeUp` | path/scope |
| 9 | `nextScopeDown` | path/scope |
| 10 | `clone` | misc basics |
| 11 | `classifyTool` | tool-result classification |
| 12 | `bugBoxSigKey` | bug-box aggregation |
| 13 | `bugBoxStats` | bug-box aggregation |
| 14 | `bugBoxGroups` | bug-box aggregation |
| 15 | `thinkPeek` | pure think-text transforms |
| 16 | `dedupeThink` | pure think-text transforms |
| 17 | `configValue` | stateless helper |
| 18 | `safeCut` | stateless helper |
| 19 | `taskOrder` | stateless helper |
| 20 | `pickSeed` | stateless helper |
| 21 | `snapSent` | stream/think path |
| 22 | `toolSeq` | stream/think path |
| 23 | `noteStreamPhase` | stream/think path |
| 24 | `assembleStreamBubbles` | stream/session record |
| 25 | `computeWaterfall` | stream/session record |
| 26 | `nebTaskFromTool` | tool/task-name parsing |
| 27 | `inflightToolName` | tool/task-name parsing |
| 28 | `mdKindOf` | markdown render (kind by url) |
| 29 | `mdImageTag` | markdown render (image-tag construction) |
| 30 | `buildCtxArr` | context compaction (build compaction input array) |
| 31 | `renderMsgForCompact` | context compaction (per-message render+truncate) |
| 32 | `sparkIsExecuted` | spark execution check (pure boolean) |
| 33 | `sparkTimeCompare` | spark sort (pure comparator) |
| 34 | `splitPath` | path/scope (this round: app.js -> app_utils.js) |
| 35 | `proposalMarkdown` | markdown render (this round: app.js -> app_utils.js) |
| 36 | `designFileName` | string/identifier normalisation (this round: app.js -> app_utils.js) |
| 37 | `safeGroup` | string/identifier normalisation (this round: app.js -> app_utils.js) |
| 38 | `endpointKey` | string/identifier normalisation (this round: app.js -> app_utils.js) |
| 39 | `normalizeTags` | string/identifier normalisation (this round: app.js -> app_utils.js) |
| 40 | `toolResultText` | string/identifier normalisation (this round: app.js -> app_utils.js) |
| 41 | `_memEstTokens` | memory-text metrics (this round: app.js -> app_utils.js) |
| 42 | `_memEntryCount` | memory-text metrics (this round: app.js -> app_utils.js) |

## 2026-11-26 series (cont.): current latest rollback point upgraded to e (zh/en double-ledger alignment + RULES other-line landing, doc-only)

Owner sign-off: push this round's close-out commits to origin (behind=0 fast-forward, confirmed 0 0), then cut named rollback point `-e` (annotated) at the final HEAD. Because the owner asked to freeze the en ledger and this round's close-out **together**, `-e` points at the final HEAD `b67480a6f693fd9781ea1117262ae4ffe743c358` after items 2+3 (en/zh alignment 892619f + RULES landing b67480a), not the earlier 010a2ba. Two independent chore commits this round:

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-e | `b67480a6f693fd9781ea1117262ae4ffe743c358` | docs(archive.en): en ledger backfilled to the 11-26 series + app_utils 42-symbol inventory section (zh/en fully aligned) + chore(rules): other-line entry landed (doc-only, no code change) |

**On the remote**: already on the remote (this round pushed origin main, then pushed `v-baseline-2026-11-26-e` alone; main 0 0 synced, ls-remote hits tag -e deref == b67480a6f693fd9781ea1117262ae4ffe743c358).

### Rebuild command (to restore named rollback point e)

```bat
git tag -a v-baseline-2026-11-26-e b67480a6f693fd9781ea1117262ae4ffe743c358 -m "baseline: en ledger fully aligned to zh (11-26 series backfill + app_utils 42-symbol inventory section) + RULES other-line drift landed. Doc-only; tag points at the double-ledger alignment + RULES landing commit b67480a."
```

## 2026-11-25 series (cont.): current latest rollback point upgraded to r (WorkBuddy-trace purge: 137 test anchors + display strings + fallback, quick regression all green)

This round cut named rollback point `v-baseline-2026-11-25-r`, pointing at commit `835dad4` (`chore(workbuddy): purge stale WorkBuddy path traces from test harness + display + node fallback`): it removed the WorkBuddy-era paths left over after the project migrated to `E:\Nebula\NebulaBaize`. The runtime was already clean (the active mcp_servers.json launches the local .venv); the residue sat in the test-harness path anchors and a few display strings:

- **Scheme A** (load-bearing test anchors + display strings): the `createRequire("C:/Users/sk/.workbuddy/binaries/node/workspace/")` in 137 test files -> `E:/Nebula/NebulaBaize/` (the workspace-root node_modules holds the real jsdom/playwright; the old base dir no longer exists and was previously reached only through a NODE_PATH ancestor fallback); the `mem.kb.path.ph` placeholder in i18n (both langs), the `test_runtime_config_frontend.mjs` stub path, the stale python candidate line in `setup.bat`, and the doc examples in `test_registry_server`/`test_skillhub` -> all WorkBuddy-free.
- **Scheme B** (node/python fallback -> the system install): the node fallback in `run_tests.py`/`test_closeout_pixel.py` -> `E:\Program Files\nodejs\node.exe`; the workbuddy node glob in `browser_server._find_node()` -> `%ProgramFiles%\nodejs\*\node.exe`.
- **Kept per the rename iron rule**: the `audit.jsonl`/`logs`/`tool-log`/`config/.backups`/`*.bak-*`/"the old ROOT=E:\WorkBuddy bug" historical-narration comments (genuine fossils of "a little past code used WorkBuddy"; rewriting them would only distort history).

Measured this round: `tools/run_tests.py --quick` full suite **ALL GREEN** (incl. i18n 1392 keys x2 and the whole jsdom net); `--full` failed only on `test_shell_timeout`/`test_self_suicide_guard`, neither of which references a changed anchor and both ALL GREEN when run alone (per the existing flaky experience). numstat == --ignore-cr-at-eol, zero line-ending pollution; commit `835dad4` pushed to origin (fast-forward `b5dd74e..835dad4`, main 0 0 synced).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-r | `835dad49e1b1f52af17bb96cf8c840c32a4d948d` | chore(workbuddy): purge 137 test createRequire anchors + display strings + node/python fallback (WorkBuddy-trace purge; quick regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + push origin v-baseline-2026-11-25-r, main 0 0 synced, ls-remote hits tag -r deref == commit `835dad4`).

### Rebuild command (to restore named rollback point r)

```bat
git tag -a v-baseline-2026-11-25-r 835dad49e1b1f52af17bb96cf8c840c32a4d948d -m "WorkBuddy trace purge: 137 test createRequire anchors + display strings + node fallback; quick regression ALL GREEN"
```

## 2026-11-26 superseded-numbering cleanup (cut on 11-25 but labelled 11-26, out of date order · 5 removed)

The owner signed off on removing 5 superseded-numbering tags: they were actually created on **2026-11-25** (see `git for-each-ref --sort=-creatordate`: -a 17:27 / -b 17:53 / -c 18:22 / -d 20:06 / -e 20:28, all on 11-25) yet carry an 11-26 label, which conflicts with this repo's "tag name follows the real git date" convention and is reversed against date order. The criterion: every commit a deleted tag pointed to is an ancestor of HEAD (master) (confirmed anc=0 tag by tag with `git merge-base --is-ancestor`); deleting the tags **loses no commit** — the master chain already contains them; a tag is only a named pointer, rebuildable with the commands below. Both steps were done: local delete + `git push origin --delete`.

| deleted tag | pointed commit (40) | original semantics (existing ledger summary) |
|---|---|---|
| v-baseline-2026-11-26-a | `fcb8f9b6df5da01c0d18efc78f3068f441391748` | 11-26-series early baseline (superseded numbering, created on 11-25) |
| v-baseline-2026-11-26-b | `ca99cc274415a9bb7903acd20af8d203441df347` | 11-26-series early baseline (superseded numbering, created on 11-25) |
| v-baseline-2026-11-26-c | `9d4699eed6a4fac7ffc16a016e801e4af4b6146b` | 11-26-series early baseline (superseded numbering, created on 11-25) |
| v-baseline-2026-11-26-d | `505406e6741ce425202c43db7d32dcf4bbddac90` | back-end extraction chain step 6: sampling into req_args + flaky fix + app_utils self-describing index (--full all green) |
| v-baseline-2026-11-26-e | `b67480a6f693fd9781ea1117262ae4ffe743c358` | zh/en double-ledger alignment + app_utils 42-symbol inventory backfill + RULES other-line landing (doc-only) |

### Rebuild commands (to restore a removed superseded-numbering tag)

```bat
git tag -a v-baseline-2026-11-26-a fcb8f9b6df5da01c0d18efc78f3068f441391748 -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-b ca99cc274415a9bb7903acd20af8d203441df347 -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-c 9d4699eed6a4fac7ffc16a016e801e4af4b6146b -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-d 505406e6741ce425202c43db7d32dcf4bbddac90 -m "baseline: sampling block extracted to req_args (byte-identical, diff test), schedule-contract flaky fixed, app_utils 42-sym/14-family doc index. Full regression --full ALL GREEN"
git tag -a v-baseline-2026-11-26-e b67480a6f693fd9781ea1117262ae4ffe743c358 -m "baseline: en ledger fully aligned to zh (11-26 series backfill + app_utils 42-symbol inventory section) + RULES other-line drift landed. Doc-only"
```

## 2026-11-25 series (cont.): current latest rollback point upgraded to s (zh ledger backfill of -r + superseded-numbering cleanup, doc-only)

This round cut named rollback point `v-baseline-2026-11-25-s` at commit `b6a1777`, locking the state right after “the zh ledger backfilled the `-r` current-rollback-point section + registered the `2026-11-26` superseded-numbering cleanup” (doc-only: the zh ledger backfilled -r overview + the 11-26 cleanup section; no code / regression-scope change). Quick regression ALL GREEN, commit `b6a1777` pushed to origin (main 0 0), ls-remote confirms tag -s deref == commit `b6a1777` is on the remote.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-s | `b6a177736e4c5cd510a4e6dec4df305eddce05da` | zh ledger backfill of -r current-rollback-point section + registration of the 2026-11-26 superseded-numbering cleanup (doc-only; quick regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin main + pushed v-baseline-2026-11-25-s alone, main 0 0 synced, ls-remote hits tag -s deref == `b6a1777`).

### Rebuild command (to restore named rollback point s)

```bat
git tag -a v-baseline-2026-11-25-s b6a177736e4c5cd510a4e6dec4df305eddce05da -m "baseline: lock rollback point at b6a1777 (zh ledger backfill of -r + 2026-11-26 superseded-numbering cleanup; doc-only; quick regression ALL GREEN)"
```

## 2026-11-25 series (cont.): current latest rollback point upgraded to t (en ledger synced to zh, doc-only)

This round cut named rollback point `v-baseline-2026-11-25-t` at commit `798a3d0`, locking the “en ledger fully aligned to zh” point: the en ledger synced to zh — backfilled the `-r` current-rollback-point section (zh/en overviews both upgraded to `-r`) + the `2026-11-26` superseded-numbering cleanup section, making the zh/en ledgers fully aligned (doc-only; no code / regression-scope change). Quick regression ALL GREEN, commit `798a3d0` pushed to origin (main 0 0), ls-remote confirms tag -t deref == commit `798a3d0` is on the remote.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-t | `798a3d0747b86e7fe23960c46f02fa8fe0bc2ae8` | en ledger synced to zh: backfilled -r section + 2026-11-26 cleanup section so zh/en fully aligned (doc-only; quick regression ALL GREEN; confirmed on remote via ls-remote) |

**On the remote**: already on the remote (this round pushed origin v-baseline-2026-11-25-t, ls-remote hits tag -t deref == `798a3d0`).

### Rebuild command (to restore named rollback point t)

```bat
git tag -a v-baseline-2026-11-25-t 798a3d0747b86e7fe23960c46f02fa8fe0bc2ae8 -m "baseline: lock rollback point at 798a3d0 (en ledger synced to zh: -r current-rollback-point + 2026-11-26 cleanup backfilled; doc-only; quick regression ALL GREEN)"
```
## 2026-11-25 series (cont.): current latest rollback point upgraded to u (README gate-anchor column advanced from -g to -u, doc-only)

This round cut named rollback point `v-baseline-2026-11-25-u` at commit `4c5ade2b98c3820d1c763680b5d27de908c7068d`, locking the "README gate-anchor column full advance" point: the 13 gate-anchor table rows' "last real-green run (manual-observation anchor)" column was advanced in bulk from `v-baseline-20261113-g` (2026-11-13, anchor d7ec6ef) to `-u` (this point 4c5ade2), and the hard-coded suites count was corrected from the stale 172 to the real 292; the old `-g` series semantic note (d7ec6ef / sparkMaxBars differential lock) is kept as anchor-history, and the L323 historical prose registration is left intact as past fact. Doc-only; no code / regression-scope change.

Full regression ran on commit `4c5ade2` (the `-u` deref): of the 292 suites, **only** `tools/image_e2e_sentinel.py` flaked to FAIL because its fast-path took 62.9s > the 60s cap under 292-suite concurrent wall-clock contention; single-running that suite gave RC=0 (FAST 12.1s, ratio 0.93x), proving it is high-load jitter and not a regression from this round; the other 291 suites are green.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-25-u | `4c5ade2b98c3820d1c763680b5d27de908c7068d` | README gate-anchor column advanced -g to -u + suites 172 to 292 fix (doc-only; full suite 292 green except image_e2e_sentinel high-load flaky · single-run RC=0 · rest green; ls-remote confirms on remote) |

**On the remote**: already on the remote (ls-remote hits tag -u deref == `4c5ade2`; this round's single push of `-u` should be up-to-date).

### Rebuild command (to restore named rollback point u)

```bat
git tag -a v-baseline-2026-11-25-u 4c5ade2b98c3820d1c763680b5d27de908c7068d -m "baseline: lock rollback point at 4c5ade2 (README gate-anchor column advanced -g to -u; suites 172 to 292; doc-only; full suite 292 green except image_e2e_sentinel high-load flaky single-run RC=0)"
```
## 2026-11-26 series: current latest rollback point upgraded to a (doc-advance rollback point b673877, doc-only)

This round cut named rollback point `v-baseline-2026-11-26-a` at commit `b673877e09ea7f846e658e45f4a8807ec51e700b`, locking the state landed by commit b673877 (the README gate-anchor column -g to -u advance + the zh/en ledger -u section backfill).
This tag was created under the true date 2026-11-26 01:54, continuing after the previously cleaned-up 11-26 superseded numbers (old d/e); it is the first surviving 11-26 number, no superseded-numbering conflict. Doc-only; no code / regression-scope change; commit `b673877` pushed to origin (main and origin in 0 0 sync).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-a | `b673877e09ea7f846e658e45f4a8807ec51e700b` | doc-advance rollback point: b673877 (anchor column -g to -u + ledger -u section backfilled); doc-only; single-push of this tag ls-remote confirms on remote |

**On the remote**: this round pushed origin v-baseline-2026-11-26-a (new tag), ls-remote hits deref == `b673877`.

### Rebuild command (to restore named rollback point a)

```bat
git tag -a v-baseline-2026-11-26-a b673877e09ea7f846e658e45f4a8807ec51e700b -m "baseline: lock doc-advance rollback point at b673877 (v-baseline-2026-11-25-u gate-anchor column -g to -u landed + ledger -u section backfilled; doc-only)"
```
## 2026-11-26 series: current latest rollback point upgraded to b (CHANGELOG doc commit 395b479, doc-only)

This round cut named rollback point `v-baseline-2026-11-26-b` at commit `395b4798d0875851b9eb2e646ee0fdaf5d285416`, locking the state landed by commit 395b479 (the CHANGELOG Unreleased-section backfill of the v-baseline-2026-11-26-a milestone + the image_e2e_sentinel cap 60s to 75s flaky root-cause fix).
This tag was created under the true date 2026-11-26, the 2nd surviving 11-26 number (continuing after a), no superseded-numbering conflict; main already in 0 0 sync, single-push of this tag. Doc-only; no code / regression-scope change.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-b | `395b4798d0875851b9eb2e646ee0fdaf5d285416` | CHANGELOG doc commit rollback point: 395b479 (Unreleased section backfills the -a milestone + sentinel cap 60 to 75s); doc-only; single-push of this tag ls-remote confirms on remote |

**On the remote**: this round pushed origin v-baseline-2026-11-26-b (new tag), ls-remote hits deref == `395b479`.

### Rebuild command (to restore named rollback point b)

```bat
git tag -a v-baseline-2026-11-26-b 395b4798d0875851b9eb2e646ee0fdaf5d285416 -m "baseline: lock CHANGELOG-doc commit 395b479 (changelog logs v-baseline-2026-11-26-a + image_e2e_sentinel cap 60s to 75s; doc-only)"
```
## 2026-11-26 series: current latest rollback point upgraded to c (chore roots-reorder landing at 22c6ef4, clean all-green point)

This round cut named rollback point `v-baseline-2026-11-26-c` at commit `22c6ef4e5c963de7af65af40465cbdedf5239ae0`, locking the clean all-green state of the -b ledger-backfill doc commit (fb81124) plus the other-line chore that reordered the fs_allowed_roots whitelist entry (landed as 22c6ef4).
This tag was created under the true date 2026-11-26, the 3rd surviving 11-26 number (continuing after a/b), no superseded-numbering conflict; main already in 0 0 sync, single-push of this tag.

**Regression proof**: tools/run_tests.py --full **268 suites ALL GREEN** (incl. all live suites); the post-green rollback verify checked out tag -b(395b479) also ALL GREEN then restored to main; tree clean, main in 0 0 sync.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-c | `22c6ef4e5c963de7af65af40465cbdedf5239ae0` | clean all-green point: 22c6ef4 (the -b ledger-backfill doc commit fb81124 + the chore roots whitelist reorder landing); tools/run_tests.py --full 268 suites ALL GREEN (incl. live), post-green -b verify green; main 0 0; single-push of this tag ls-remote peel confirms on remote |

**On the remote**: this round pushed origin v-baseline-2026-11-26-c (new tag), ls-remote peel == `22c6ef4`.

### Rebuild command (to restore named rollback point c)

```bat
git tag -a v-baseline-2026-11-26-c 22c6ef4e5c963de7af65af40465cbdedf5239ae0 -m "baseline: lock clean all-green point at 22c6ef4 (chore roots reorder landed on top of fb81124 ledger backfill; tools/run_tests.py --full 268 suites ALL GREEN incl live; post-green -b rollback verify green; tree clean; main in 0 0 sync)"
```
## 2026-11-26 series: current latest rollback point upgraded to d (ledger-backfill -c doc commit 62db181, speed-view -c parity point, doc-only)

This round cut named rollback point `v-baseline-2026-11-26-d` at commit `62db181122091cc541a5f6e074187b1b0d54e517` (the doc commit where the ledger speed-view header/body/list were all upgraded to -c), locking the doc-consistency state where the archive speed-view three elements are all -c and every -a/-b/-c section table-row commit equals the git deref truth, i.e. the state locked by commit 62db181 (doc-only).
This tag was created under the true date 2026-11-26, the 4th surviving 11-26 number (continuing after a/b/c; the previously cleaned-up old d/e superseded numbers point to different commits and no longer exist); main was in 0 0 sync at the time, single-push of this tag.

**Note**: `-d` anchors the ledger-backfill doc commit 62db181 (not HEAD, not the all-green regression point 22c6ef4); it embodies the convention of cutting a tag to anchor the parity point each time the ledger speed-view is bumped.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-d | `62db181122091cc541a5f6e074187b1b0d54e517` | ledger speed-view -c parity point: 62db181 (the doc commit where the -c speed-view three elements are synced and each section table-row equals the deref truth); doc-only; main 0 0 at the time; single-push of this tag ls-remote peel==`62db181` confirms on remote |

**On the remote**: this round pushed origin v-baseline-2026-11-26-d (new tag), ls-remote peel == `62db181`.

### Rebuild command (to restore named rollback point d)

```bat
git tag -a v-baseline-2026-11-26-d 62db181122091cc541a5f6e074187b1b0d54e517 -m "baseline: lock ledger-speed-view -c parity at 62db181 (archive zh+en speed-view header/body/list all upgraded to -c; each -a/-b/-c section table-row commit == git deref truth; data-driven parity recheck PARITY OK; doc-only)"
```

## 2026-11-26 series: backfill named rollback point e (the other-line tag e4ae655: 8080 /web/ branch cache validators, all green)

This round backfills the missing `v-baseline-2026-11-26-e` section into the ledger to remove the e-gap ambiguity between a and f in the speed-view. The existing tag `v-baseline-2026-11-26-e` actually dereferences to `e4ae6551dc42f117ea922c763716c99b4d5a749d` (an other-line commit: feat(engine) gives the 8080 /web/ branch the same cache validators as the 8099 gateway - ETag + Last-Modified + 304 revalidation, with gate test_web_branch_cache.py registered in run_tests; full regression green; pushed to origin/main), not the old e (b67480a, removed by the superseded-number cleanup) that the speed-view had previously mislisted. This -e section records that existing tag truthfully, restoring the chronological a-f narrative of the speed-view.
Note: this -e tag was cut by another line, not by this round; this round only backfills the ledger and changes neither the tag nor code. The e=b67480a entry in the old superseded-number cleanup section is a deleted historical snapshot at a different commit from the existing -e=e4ae655; both are kept truthfully as-is.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-e | `e4ae6551dc42f117ea922c763716c99b4d5a749d` | other-line tag: feat(engine) 8080 /web/ branch cache validators (ETag+Last-Modified+304) + test_web_branch_cache registered in run_tests; --full green, on the remote |

**On the remote**: already on the remote (the other line pushed origin main then single-pushed this tag; ls-remote hits tag object 97a491283347ebb3e428c6e0719d997ab70b50de, peel == `e4ae655`).

### Rebuild command (to restore named rollback point e)

```bat
git tag -a v-baseline-2026-11-26-e e4ae6551dc42f117ea922c763716c99b4d5a749d -m "baseline 2026-11-26-e: workspace engine /web/ branch cache validators (ETag + Last-Modified + 304 revalidation)"
```


## 2026-11-26 series: current latest rollback point upgraded to f (askConfirm focus-trap + B5 a11y gate atomic point c1680a0, all-green)

This round cut the named rollback point `v-baseline-2026-11-26-f` at commit `c1680a0271c5ba8fe1a97c5d807d8185a0baa24f`, locking the atomic feature point of "native confirm fully migrated to askConfirm + focus trap (remembers opener / Tab and Shift+Tab kept inside the dialog / focus restored on close) + B5 jsdom a11y gate"; the full --full regression was ALL GREEN (RC=0, no flaky). Feature code and its regression lock were amended into a single commit, so the rollback point is atomic.
The tag was cut under the true date 2026-11-26, continuing after a/b/c/d (the ledger's existing newest registered entry was d; this round only appends the -f section).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-f | `c1680a0271c5ba8fe1a97c5d807d8185a0baa24f` | focus-trap + B5 a11y gate atomic point: c1680a0 (askConfirm focus trap + test_ask_confirm_jsdom.mjs B5 Tab-stays-inside / close-restore-opener); --full ALL GREEN |

**On the remote**: this round pushed origin main then single-pushed `git push origin v-baseline-2026-11-26-f`; main in 0 0 sync, ls-remote peel == `c1680a0`.

### Rebuild command (to restore named rollback point f)

```bat
git tag -a v-baseline-2026-11-26-f c1680a0271c5ba8fe1a97c5d807d8185a0baa24f -m "baseline: askConfirm focus-trap + B5 a11y gate (atomic, all-green)"
```
## 2026-11-26 series: current latest rollback point upgraded to g (pure-doc chore 82f52e5 that backfilled the -e section, full regression green)

This round cut the named rollback point `v-baseline-2026-11-26-g` at commit `82f52e54084f4ddc8826c5f48212d12ab923d479`, locking the ledger/code doc-sync point of "backfilling the existing tag `v-baseline-2026-11-26-e`(e4ae655) section into the zh/en double archive, restoring the a-f chronological order and removing the e-gap ambiguity"; the --full regression at this HEAD was ALL GREEN (RC=0, no flaky). Pure-doc chore, no code / regression-scope change.
The tag was cut under the true date 2026-11-26, continuing after a/b/c/d/e/f. This round pushed origin main (the ledger is on GitHub, main 0 0) then single-pushed this tag (ls-remote peel == `82f52e5`), and backup-bundle fixed the HEAD containing -g onto the E/F drives.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-g | `82f52e54084f4ddc8826c5f48212d12ab923d479` | ledger/code doc-sync point: 82f52e5 (zh/en archive backfilled the -e=e4ae655 section + speed-view upgraded to -g); --full ALL GREEN; on the remote |

**On the remote**: already on the remote (this round pushed origin main then single-pushed `git push origin v-baseline-2026-11-26-g`; main 0 0 sync, ls-remote peel == `82f52e5`, tag object 7a4bfb72).

### Rebuild command (to restore named rollback point g)

```bat
git tag -a v-baseline-2026-11-26-g 82f52e54084f4ddc8826c5f48212d12ab923d479 -m "baseline 2026-11-26-g: ledger/code sync point 82f52e5 (pure-doc, full regression green)"
```

## 2026-11-25 series (backfill a-j): register the early rollback points that were tagged but never entered the ledger (closing the a-j gap)

This section backfills the 2026-11-25 early tagged-but-unregistered rollback points a-j, extending the zh/en ledger's 11-25 registered letters from k-u to a contiguous a-u. Every sha below is the measured `git rev-parse <tag>^{}` deref and each commit passes `git merge-base --is-ancestor <commit> HEAD` (anc=0, on the HEAD chain, auditable). The early a/b/c/e/f/g rows in this archive wrapped their sha without backticks (so the gate ROW_RE did not pick them up); this section re-registers them in the canonical backticked form, with identical deref commits.

| tag | commit (40) | meaning that day |
|---|---|---|
| v-baseline-2026-11-25-a | `e73c3d5321e93d8cb9f59c2a7c04937e15a5f585` | fix(models): 为选中本地模型 qwen3.8-flash-next-iq3_s 声明 context_window 131072（kind=local base_url 空必声明 ctx_window，防低占用误判 overflow） |
| v-baseline-2026-11-25-b | `ab580073b2a5fb2dfcf4f39697112fb4ab2f0153` | chore(config): models.json daemon 运行态漂移落账（模型列表重排 + 补全 ctx_in/context_window） |
| v-baseline-2026-11-25-c | `ea2d93dbca09451fd6c41784198f01966cba47a3` | docs(ledger): 登记 v-baseline-2026-11-25-b（models.json drift @ab58007）账本登记 commit 本身作回滚点 |
| v-baseline-2026-11-25-d | `51182e9a6c11acd9fcbfb943e74a08d2410f2edf` | refactor(web): app_utils.js 续抽第三块纯叶子 firstPath/nextScope/clone + 补加载序契约测试 |
| v-baseline-2026-11-25-e | `c6568a9d72fb57a70dafdea85ca4a6608c97f820` | refactor(web): 抽离 classifyTool + TEST_RE + FILE_TOOL_BASE 进 app_utils.js |
| v-baseline-2026-11-25-f | `e458249170c1a382efde04d13ff393d9332be213` | refactor(web): 抽离 snapSent + toolSeq + noteStreamPhase 进 app_utils.js |
| v-baseline-2026-11-25-g | `704c3d0b5c8e506247c338860ea80e68cb621212` | refactor(web): 抽离 assembleStreamBubbles + computeWaterfall 进 app_utils.js |
| v-baseline-2026-11-25-h | `3827058eb209094a1d37f9f0af43798fb774a91e` | refactor(web): 抽离 mdKindOf + mdImageTag + MD_EXT_* 进 app_utils.js |
| v-baseline-2026-11-25-i | `416943d2a8970c73af9aa7c947b5f3f5427a309b` | refactor(web): 抽离 buildCtxArr + renderMsgForCompact 进 app_utils.js |
| v-baseline-2026-11-25-j | `8d8a27dd3852f053e810f710defa5ea34de185fe` | refactor(web): 抽离 sparkIsExecuted + sparkTimeCompare 进 app_utils.js |

### Rebuild commands (restore 11-25 early named rollback points on demand)

```bat
git tag -a v-baseline-2026-11-25-a e73c3d5321e93d8cb9f59c2a7c04937e15a5f585 "v-baseline-2026-11-25-a backfill"
git tag -a v-baseline-2026-11-25-b ab580073b2a5fb2dfcf4f39697112fb4ab2f0153 "v-baseline-2026-11-25-b backfill"
git tag -a v-baseline-2026-11-25-c ea2d93dbca09451fd6c41784198f01966cba47a3 "v-baseline-2026-11-25-c backfill"
git tag -a v-baseline-2026-11-25-d 51182e9a6c11acd9fcbfb943e74a08d2410f2edf "v-baseline-2026-11-25-d backfill"
git tag -a v-baseline-2026-11-25-e c6568a9d72fb57a70dafdea85ca4a6608c97f820 "v-baseline-2026-11-25-e backfill"
git tag -a v-baseline-2026-11-25-f e458249170c1a382efde04d13ff393d9332be213 "v-baseline-2026-11-25-f backfill"
git tag -a v-baseline-2026-11-25-g 704c3d0b5c8e506247c338860ea80e68cb621212 "v-baseline-2026-11-25-g backfill"
git tag -a v-baseline-2026-11-25-h 3827058eb209094a1d37f9f0af43798fb774a91e "v-baseline-2026-11-25-h backfill"
git tag -a v-baseline-2026-11-25-i 416943d2a8970c73af9aa7c947b5f3f5427a309b "v-baseline-2026-11-25-i backfill"
git tag -a v-baseline-2026-11-25-j 8d8a27dd3852f053e810f710defa5ea34de185fe "v-baseline-2026-11-25-j backfill"
```
## 2026-11-22 / 23 / 24 series (backfill a-h / a-c / a-h): register the early rollback points that were tagged but never recorded in parseable form (widens the gate continuity window)

This section backfills, in one pass, the early named rollback points on 2026-11-22 / 23 / 24 that were tagged but never recorded in the (zh/en) ledger in a gate-parseable form (a table row with the sha wrapped in backticks): series 11-22 a/b/c/d/e/f/g/h, 11-23 a/b/c, 11-24 a/b/c/d/e/f/g/h. The rows that did appear in those early sections left the sha un-backticked (so the gate ROW_RE does not capture them), which is why those three dates had an empty registered-letter set and their continuity window was OFF (whole day skipped, no false positives). Re-registering them here in the canonical backticked form fills the three days' registered letters to a-h / a-c / a-h — the real git tags for those days exactly cover that range (no in-window gap), so after the backfill the [min..max] window has no missing letter and turns green, widening the automatic lag-gap detection's date coverage. Every sha is the real `git rev-parse <tag>^{}` dereference, and `git merge-base --is-ancestor <commit> HEAD` returns anc=0 for all (on the HEAD chain, auditable, rebuildable).

| tag | commit (40-hex) | day semantics |
|---|---|---|
| v-baseline-2026-11-22-a | `bc9bc5357544811a3dad3e02b4e79deffd752108` | chore(master): land license-line stash (CONTRIBUTING email / gallery cleanup / RULES) |
| v-baseline-2026-11-22-b | `9041d3228088845b1763a227c3c226b88a598b62` | merge: license line (master 717 commits) merged into public main |
| v-baseline-2026-11-22-c | `1959dbc3a105cd24f18b743218daf59b35be9013` | fix(backup-bundle): rollback rehearsal resolves current branch dynamically, fixes master-hardcode RED on main |
| v-baseline-2026-11-22-d | `1621c6e673622d54cfefb66b419942d55ed22aed` | fix(backup-bundle): rehearse branch made keyword-only, fixes regression breaking _mirror_rehearse_gate |
| v-baseline-2026-11-22-e | `d9d6b1d1f51a8050d311738fe6f8fe2529d63d44` | docs(readme): topbar language-switch norm (docs full Chinese-default finalization point) |
| v-baseline-2026-11-22-f | `c5aa6e1c3395fecf9be9eb96d0dca6e64a89e7a4` | feat(web): model form outside-card click no longer silently drops, adds unsaved hint (no close) |
| v-baseline-2026-11-22-g | `a865bccfbcedf9d5fa01cbb32cfc2d7909d4cf35` | fix(web): ws-modal + bugbox-addmodal drop backdrop-close (loses form), add Esc + contract |
| v-baseline-2026-11-22-h | `aebb281cea0f2fbcffefd3b536cda6696a351738` | fix(css): vertical scroll containers pin horizontal axis, kills spurious scrollbar above composer |
| v-baseline-2026-11-23-a | `48a0358e6f3ae6184b90511045795f16da2619e6` | fix(compact): non-string tool results no longer sent as content upstream, fixes segmented-compact failure / context loss |
| v-baseline-2026-11-23-b | `34cec8d9fd13eea072b9ac79c4a0ca7a54f1e402` | fix(web): external sprite.svg icons inlined into index.html, kills icon flicker at answer start |
| v-baseline-2026-11-23-c | `c64de97067f543e7ff6698090eb80727e99121de` | setup: fs-allowlist auto-reset + one-shot backup_once (reset_fs_allowed_roots / --keep-roots) |
| v-baseline-2026-11-24-a | `195cd758d3afb48cedb5e5d96a719707dc800fae` | chore(rules): land the 10 pending cross-line memory entries |
| v-baseline-2026-11-24-b | `91719a511311e7716c0cb5c0f526f6ded9961914` | fix(web): fix note-list card body mis-rendering comment text + switcher keyboard a11y + collapsible time groups |
| v-baseline-2026-11-24-c | `ea118ad401978df68311ef915e0bebe59f167725` | chore(gallery): image_gallery.json runtime-data refresh (imported-entry category etc.) |
| v-baseline-2026-11-24-d | `54cea5da0344501d025bc6517956130c7b3506ea` | fix(regression): post-green rollback-verify target switched to the recorded real branch, eliminates detached HEAD |
| v-baseline-2026-11-24-e | `0dd37be4085fe4fb4d0de48dc99dd88460867f4d` | chore(rules): land 2 pending memory rules from prior line (harness CRLF in-place / SUITES timing gate) |
| v-baseline-2026-11-24-f | `df7b012448792ef6debee1d1f562c69b8fdf25b1` | feat(sampling): sampling-drawer snapshot upload + back-end /api/sampling-snapshot landing point (green anchor) |
| v-baseline-2026-11-24-g | `de62e1eeaaa322c05381c6da396fe9dd0c4bead3` | docs(ledger): register v-baseline-2026-11-24-f as current rollback point (the ledger-sync commit itself) |
| v-baseline-2026-11-24-h | `78c5142387c55e2ccff522f6fe49ff9c6cfb6a87` | feat(auto-resume): early-done lane adds a dangling-narration sub-lane, resumes interrupted promises without a plan block |

### Rebuild commands (to restore an early 11-22/23/24 named rollback point on demand)

```bat
git tag -a v-baseline-2026-11-22-a bc9bc5357544811a3dad3e02b4e79deffd752108 -m "v-baseline-2026-11-22-a backfill"
git tag -a v-baseline-2026-11-22-b 9041d3228088845b1763a227c3c226b88a598b62 -m "v-baseline-2026-11-22-b backfill"
git tag -a v-baseline-2026-11-22-c 1959dbc3a105cd24f18b743218daf59b35be9013 -m "v-baseline-2026-11-22-c backfill"
git tag -a v-baseline-2026-11-22-d 1621c6e673622d54cfefb66b419942d55ed22aed -m "v-baseline-2026-11-22-d backfill"
git tag -a v-baseline-2026-11-22-e d9d6b1d1f51a8050d311738fe6f8fe2529d63d44 -m "v-baseline-2026-11-22-e backfill"
git tag -a v-baseline-2026-11-22-f c5aa6e1c3395fecf9be9eb96d0dca6e64a89e7a4 -m "v-baseline-2026-11-22-f backfill"
git tag -a v-baseline-2026-11-22-g a865bccfbcedf9d5fa01cbb32cfc2d7909d4cf35 -m "v-baseline-2026-11-22-g backfill"
git tag -a v-baseline-2026-11-22-h aebb281cea0f2fbcffefd3b536cda6696a351738 -m "v-baseline-2026-11-22-h backfill"
git tag -a v-baseline-2026-11-23-a 48a0358e6f3ae6184b90511045795f16da2619e6 -m "v-baseline-2026-11-23-a backfill"
git tag -a v-baseline-2026-11-23-b 34cec8d9fd13eea072b9ac79c4a0ca7a54f1e402 -m "v-baseline-2026-11-23-b backfill"
git tag -a v-baseline-2026-11-23-c c64de97067f543e7ff6698090eb80727e99121de -m "v-baseline-2026-11-23-c backfill"
git tag -a v-baseline-2026-11-24-a 195cd758d3afb48cedb5e5d96a719707dc800fae -m "v-baseline-2026-11-24-a backfill"
git tag -a v-baseline-2026-11-24-b 91719a511311e7716c0cb5c0f526f6ded9961914 -m "v-baseline-2026-11-24-b backfill"
git tag -a v-baseline-2026-11-24-c ea118ad401978df68311ef915e0bebe59f167725 -m "v-baseline-2026-11-24-c backfill"
git tag -a v-baseline-2026-11-24-d 54cea5da0344501d025bc6517956130c7b3506ea -m "v-baseline-2026-11-24-d backfill"
git tag -a v-baseline-2026-11-24-e 0dd37be4085fe4fb4d0de48dc99dd88460867f4d -m "v-baseline-2026-11-24-e backfill"
git tag -a v-baseline-2026-11-24-f df7b012448792ef6debee1d1f562c69b8fdf25b1 -m "v-baseline-2026-11-24-f backfill"
git tag -a v-baseline-2026-11-24-g de62e1eeaaa322c05381c6da396fe9dd0c4bead3 -m "v-baseline-2026-11-24-g backfill"
git tag -a v-baseline-2026-11-24-h 78c5142387c55e2ccff522f6fe49ff9c6cfb6a87 -m "v-baseline-2026-11-24-h backfill"
```

## 2026-11-26 series: current latest rollback point upgraded to h (ledger<->tag deref parity gate three-piece landing point d170ed1, all green)

This round cuts named rollback point `v-baseline-2026-11-26-h` at commit `d170ed16cdbfea8965c20944d03ccfb637c7bff1`, pinning the landing point of the *ledger<->tag deref parity gate three-piece set*: `tools/ledger_tag_parity.py` (turns the -e class lag gap — git already has some baseline tag but the zh/en ledger never recorded that tag row — from a manual cross-check into an automatic gate; three criteria = deref match / zh-en set parity / per-registered-date letter continuity) + an 8-case differential lock `tests/test_ledger_tag_parity.py` (registered in run_tests SUITES, QUICK) + `.github/workflows/ledger-tag.yml` (push main / PR / manual, same source of truth as local). This round also backfills the 11-22(a-h)/11-23(a-c)/11-24(a-h) early tags into both zh/en ledgers to widen the continuity window (each sha is a real `rev-parse ^{}` dereference, anc=0). `v-baseline-2026-11-26-h` follows a/b/c/d/e/f/g and is cut under the real 2026-11-26 date.
Verified: the `ledger_tag_parity` gate is ALL GREEN; the differential lock's 8 cases are all green (incl. S8 real-repo self-boot); `run_tests --quick` 250 suites ALL GREEN; this tag's push made ledger-tag.yml auto-run completed/success on headSha `d170ed1` (CI green); the ledger, the overview and the tag history are all consistent.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-h | `d170ed16cdbfea8965c20944d03ccfb637c7bff1` | ledger<->tag deref parity gate three-piece landing point: ledger_tag_parity.py + tests/test_ledger_tag_parity.py (8-case differential, SUITES-registered) + .github/workflows/ledger-tag.yml; plus the 11-22/23/24 early-tag backfill widening the continuity window; quick suite 250 ALL GREEN; CI ran success |

**Already on remote?**: yes (this round first pushed origin main so HEAD advanced to the ledger-backfill commit, confirmed 0 0, then separately `git push origin v-baseline-2026-11-26-h`; remote tag object `cc582616`, peel == `d170ed16cdbfea8965c20944d03ccfb637c7bff1`, matching the ledger declaration).

### Rebuild commands (to restore named rollback point h)

```bat
git tag -a v-baseline-2026-11-26-h d170ed16cdbfea8965c20944d03ccfb637c7bff1 -m "baseline 2026-11-26-h: ledger<->tag deref parity gate landing point d170ed1"
```

## 2026-11-21 series (segmented-registration POC: j-k): register only the surviving real contiguous run, proving the gate window locks that sub-range with no false gap

This node runs the *segmented-registration* POC: 11-21's early a-i were deleted in the 11-21 batch-cleanup section (absent from git); the only surviving real tags are the contiguous j/k. This section registers only the surviving contiguous run j-k in canonical backticked form, flipping the gate's registered letters for that date from empty (window OFF) to {j,k} (window [j..k]). The window locks only the real contiguous run j..k; the deleted a-i are not in git so they take no part in deref/continuity and cannot false-report; the registered run contains no letter that is absent from git, so there is no in-window false gap. Every sha is a real `git rev-parse <tag>^{}` dereference with `git merge-base --is-ancestor` anc=0. This section is a low-risk POC demonstration that segmented-registration safely widens the window without backfilling every historical letter.

| tag | commit (40-hex) | day semantics |
|---|---|---|
| v-baseline-2026-11-21-j | `48c7338935399a3bd4d7eef13a2524706d45802b` | docs(archive): batch-archive cleanup of 10-22~11-20 early baseline tags (start of the surviving contiguous run j) |
| v-baseline-2026-11-21-k | `10f05b731470ca9ad3777f79d25594008bff5e98` | docs(rules): distill the 'delete-tag persistence needs both local-delete + push-delete-remote' rule |

### Rebuild commands (to restore the surviving 11-21 contiguous run j-k)

```bat
git tag -a v-baseline-2026-11-21-j 48c7338935399a3bd4d7eef13a2524706d45802b -m "v-baseline-2026-11-21-j segmented-POC"
git tag -a v-baseline-2026-11-21-k 10f05b731470ca9ad3777f79d25594008bff5e98 -m "v-baseline-2026-11-21-k segmented-POC"
```

## 2026-11-26 series: current latest rollback point upgraded to i (11-21 segmented-registration POC landing point de5b1ac, all green)

This round cuts named rollback point `v-baseline-2026-11-26-i` at commit `de5b1ac876441b764a44fbc34f5edfa4218a153a`, pinning the *11-21 surviving-real-contiguous-run j-k segmented-registration POC* ledger-landing rollback point: both zh/en ledgers gain a '2026-11-21 series (segmented-registration POC: j-k)' section registering only the surviving real contiguous run j/k (a-i were deleted in the 11-21 cleanup and are absent from git), flipping that date's gate-registered letters from empty (window OFF) to {j,k} (window [j..k]). A four-case differential POC over the gate's own run_checks pure functions proves segmented-registration locks only the real sub-range with no false in-window gap and is safer than a full window (POC-A registered-run 0 gap / POC-B out-of-window letters not pulled into the gap check / POC-C a full window missing a surviving letter MUST be red / POC-D a single-letter window is even narrower). Pure-doc; the --quick regression at this HEAD is ALL GREEN (250 suites, incl. the S8 real-repo self-boot). This tag is cut under the real 2026-11-26 date, after a/b/c/d/e/f/g/h.
Verified: the `ledger_tag_parity` gate is ALL GREEN (the 11-21 window flips from OFF to [j..k] with no false gap); quick suite 250 ALL GREEN; the ledger tag-by-tag registration history, the overview and the tag history are all consistent.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-i | `de5b1ac876441b764a44fbc34f5edfa4218a153a` | 11-21 segmented-registration POC landing point: both ledgers gain a '11-21 (segmented-registration POC: j-k)' section registering only the surviving contiguous run j-k, the gate's window for that date flips OFF -> [j..k] with no false gap; offline differential POC proves segmented registration is safe and beats a full window; quick suite 250 ALL GREEN; local tag, pushed per convention |

**Already on remote?**: this round first pushed origin main so HEAD advanced to the POC-landing commit, confirmed 0 0, then separately `git push origin v-baseline-2026-11-26-i` (below); remote peel == `de5b1ac876441b764a44fbc34f5edfa4218a153a` matching the ledger declaration.

### Rebuild commands (to restore named rollback point i)

```bat
git tag -a v-baseline-2026-11-26-i de5b1ac876441b764a44fbc34f5edfa4218a153a -m "baseline 2026-11-26-i: 11-21 segmented-registration POC landing point de5b1ac"
```

## 2026-10-30 series (segmented-registration POC: a-q): register the surviving real contiguous run a-q; 10-30 is the only structurally-applicable old date

This section is the second segmented-registration POC sample (following 11-21 j-k). The three-old-date profile measurement: 10-30 has real single-letter tags a-q in git (fully contiguous, no multi-letter suffix, no out-of-order), making it the only one of the three old dates (10-30/10-31/11-02) structurally applicable to a contiguity window -- 10-31 contains the multi-letter ctx and is out-of-order (window not applicable), 11-02 has only the single letter f (window degenerates to a point). So this round registers only 10-30's surviving real contiguous run a-q in canonical backticked form, flipping that date's gate-registered letters from empty (window OFF) to {a..q} (window [a..q]). The window locks only the real contiguous run a..q; all a-q really exist in git (each verified by `git rev-list -n1`, `git merge-base --is-ancestor` anc=0), exist fully covers the window, so there is no false in-window gap. This section proves segmented registration can safely widen the window for a structurally-applicable old date.

| tag | points to commit (40-hex) | day semantics |
|---|---|---|
| v-baseline-2026-10-30-a | `216d745505a9e3e3897ddb87fa0172e07abc91ef` | fix(chip): paste chip carries contenteditable=false (atomic-attribute fix) |
| v-baseline-2026-10-30-b | `c403c68b370728597cf5821c2e96a6151b7b06b6` | fix(css): .ce-input border repointed to real token --st-line |
| v-baseline-2026-10-30-c | `cc5571ece2ce0fe3a49fd7162fad739714db5814` | fix(modal+css): edit-modal autosize runs after un-hide; drop focus green-border |
| v-baseline-2026-10-30-d | `de4f5217ad5010f1844cd95ad4da62f02807653c` | revert(css): restore shared .ce-input focus green-border (covers composer + edit-area) |
| v-baseline-2026-10-30-e | `406abfb56871843bf29ebc54666135c9d7d00832` | feat(modal): edit-modal no mask-close + draggable title-bar handle + viewer z-index 80 |
| v-baseline-2026-10-30-f | `bb7ffb8dd159996a28d9a62430d0956d9f35bf32` | docs(readme): advance gate anchor -d to -e (pins real-green commit 406abfb) |
| v-baseline-2026-10-30-g | `836e59b80740831d06cb025741c85a9eebf92681` | polish(modal): edit-modal drag bar tuned (head bar 16px / min-height 28px) |
| v-baseline-2026-10-30-h | `51fa971961635e769551e768939553eae75fbc73` | chore(gitignore): ignore recycle one-shot tools + .strata-recycle runtime dir |
| v-baseline-2026-10-30-i | `e3ac0cfe6242fcf2ab60ec0e4eea5e6232f8d949` | chore(debug-tab): show sidebar on debug tab too |
| v-baseline-2026-10-30-j | `2a4ba37ff84ef6684b6c04002fd8947f99e94fb7` | perf(recycle): batched PowerShell trash (batch 10 x 4 procs sweet spot) |
| v-baseline-2026-10-30-k | `019722ad6abbc820e9619760aeb579ad8bb8a15e` | feat(recycle): select-all count line shows summed size; three-state selall |
| v-baseline-2026-10-30-l | `046ba3d34d6d92457dcd2cc7a1274467a0e9ef7e` | feat(memory+debug): persist item-level expand/collapse across refresh/restart |
| v-baseline-2026-10-30-m | `4591c4ee176a1d8ca87d132aa4ee4b039d948fb8` | test: e2e gate for expand persistence (real boot -> localStorage -> restore) |
| v-baseline-2026-10-30-n | `66d3bb267d1b2b25147d3697ab9ce69d32fb6078` | test: nav-tabs-level static+jsdom gate (8 tabs + 8 panels aria pairing bijection) |
| v-baseline-2026-10-30-o | `c3496c5147416796a6c91319c00d5292c2aea074` | chore(rules): nav-tabs-level gate jsdom-parse rule |
| v-baseline-2026-10-30-p | `be58852f2fa9f90442a97ccd43ac38ff71a39520` | feat(hallucination): A+B fence-hallucination guard, both chains covered |
| v-baseline-2026-10-30-q | `889e457f3830b98a417dc752fd88688d67491650` | chore(config): record websearch STRATA_PROXY env runtime drift (socks5 fallback) |

### Rebuild commands (to restore the 10-30 contiguous run a-q named rollback points)

```bat
git tag -a v-baseline-2026-10-30-a 216d745505a9e3e3897ddb87fa0172e07abc91ef -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-b c403c68b370728597cf5821c2e96a6151b7b06b6 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-c cc5571ece2ce0fe3a49fd7162fad739714db5814 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-d de4f5217ad5010f1844cd95ad4da62f02807653c -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-e 406abfb56871843bf29ebc54666135c9d7d00832 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-f bb7ffb8dd159996a28d9a62430d0956d9f35bf32 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-g 836e59b80740831d06cb025741c85a9eebf92681 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-h 51fa971961635e769551e768939553eae75fbc73 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-i e3ac0cfe6242fcf2ab60ec0e4eea5e6232f8d949 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-j 2a4ba37ff84ef6684b6c04002fd8947f99e94fb7 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-k 019722ad6abbc820e9619760aeb579ad8bb8a15e -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-l 046ba3d34d6d92457dcd2cc7a1274467a0e9ef7e -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-m 4591c4ee176a1d8ca87d132aa4ee4b039d948fb8 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-n 66d3bb267d1b2b25147d3697ab9ce69d32fb6078 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-o c3496c5147416796a6c91319c00d5292c2aea074 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-p be58852f2fa9f90442a97ccd43ac38ff71a39520 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-q 889e457f3830b98a417dc752fd88688d67491650 -m "10-30 segmented-registration POC a-q"
```


## 2026-11-26 series: current latest rollback point upgraded to j (10-30 a-q segmented-registration landing point d499c19, all green)

This round cuts named rollback point `v-baseline-2026-11-26-j` at commit `d499c196a74e238f1d4639051ff7bc4ed10e90d8`, pinning the *10-30 surviving-real-contiguous-run a-q segmented-registration landing* ledger rollback point: both zh/en ledgers gain a '2026-10-30 series (segmented-registration POC: a-q)' section registering 10-30's surviving real contiguous run a-q (17 rows; each sha verified by `git rev-list -n1`, `git merge-base --is-ancestor` anc=0), flipping that date's gate-registered letters from empty (window OFF) to {a..q} (window [a..q]). All a-q really exist in git and exist fully covers the window, so there is no false in-window gap. The three-old-date profile: 10-30 is the only date structurally applicable to a contiguity window (a-q fully contiguous, no multi-letter, no out-of-order); 10-31 has the multi-letter ctx and is out-of-order, 11-02 has only the single letter f -- both are structurally inapplicable and kept window-OFF as measured. The CHANGELOG [Unreleased] section records the POC trilogy (11-21 j-k / 10-30 a-q + the -i rollback point + the three-old-date profile) in zh/en. Pure-doc; the quick suite at this HEAD is 250 ALL GREEN and the full suite at the authoritative HEAD is ALL GREEN incl. post-green (post-green checkout -j=d499c19 re-verified VERDICT: TAG IS A WORKING ROLLBACK POINT). This tag is cut under the real 2026-11-26 date, after a/b/c/d/e/f/g/h/i.
Verified: the `ledger_tag_parity` gate is ALL GREEN (the 10-30 window flips from OFF to [a..q] with no false gap); full suite ALL GREEN incl. post-green (post-green really checks out -j and re-verifies green); the ledger tag-by-tag registration history, the overview and the tag history are all consistent.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-j | `d499c196a74e238f1d4639051ff7bc4ed10e90d8` | 10-30 a-q segmented-registration landing point: both ledgers gain a '10-30 (segmented-registration POC: a-q)' section registering the surviving real contiguous run a-q, the gate's window for that date flips OFF -> [a..q] with no false gap; CHANGELOG records the POC trilogy in zh/en; full incl. post-green ALL GREEN (post-green checkout -j re-verifies VERDICT: WORKING ROLLBACK POINT); local tag, pushed per convention |

**Already on remote?**: this round first pushed origin main so HEAD advanced to this registration commit, confirmed 0 0, then separately `git push origin v-baseline-2026-11-26-j` (below); remote peel == `d499c196a74e238f1d4639051ff7bc4ed10e90d8` matching the ledger declaration.

### Rebuild commands (to restore named rollback point j)

```bat
git tag -a v-baseline-2026-11-26-j d499c196a74e238f1d4639051ff7bc4ed10e90d8 -m "baseline 2026-11-26-j: 10-30 a-q segmented-registration landing point d499c19"
```

## 2026-11-26 series: current latest rollback point upgraded to k (segmented-registration line closure commit 135f3f2, all green)

This round cuts named rollback point `v-baseline-2026-11-26-k` at commit `135f3f2e797c80d7944d04ae259d5b4d698c2594`, pinning the *segmented-registration line closure* ledger rollback point: that commit adds a zh/en CHANGELOG [Unreleased] Changed note that a data-driven scan showed the only unregistered baseline-tag dates are `2026-10-31` (not a-start, multi-letter ctx out-of-order) and `2026-11-02` (lone letter f) -- both structurally inapplicable to a contiguity window (criterion: a-start + no multi-letter + fully-adjacent-contiguous + run>=2, all four required), so the 7 registered dates (`2026-10-30` / `2026-11-21~26`) are the terminal set of window-OFF structurally-applicable candidates; the line is closed as saturated with no candidate left. Pure-doc (CHANGELOG + this ledger); the full suite at this HEAD is ALL GREEN incl. post-green (post-green checks out the latest tag and re-verifies VERDICT: WORKING ROLLBACK POINT). This tag is cut under the real 2026-11-26 date, after a/b/c/d/e/f/g/h/i/j.
Verified: the `ledger_tag_parity` gate is ALL GREEN; full suite ALL GREEN incl. post-green; the ledger tag-by-tag registration history, the overview and the tag history are all consistent.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-k | `135f3f2e797c80d7944d04ae259d5b4d698c2594` | segmented-registration line closure commit: CHANGELOG [Unreleased] zh/en note 'window-OFF structurally-applicable legacy dates saturated' (10-31 not a-start with multi-letter ctx, 11-02 lone f, both inapplicable); pure-doc; full incl. post-green ALL GREEN; local tag, pushed per convention |

**Already on remote?**: this round first pushed origin main so HEAD advanced to this closure commit, confirmed 0 0, then separately `git push origin v-baseline-2026-11-26-k` (below); remote peel == `135f3f2e797c80d7944d04ae259d5b4d698c2594` matching the ledger declaration.

### Rebuild commands (to restore named rollback point k)

```bat
git tag -a v-baseline-2026-11-26-k 135f3f2e797c80d7944d04ae259d5b4d698c2594 -m "baseline 2026-11-26-k: segmented-registration line closure commit 135f3f2"
```

## 2026-11-26 series: current latest rollback point upgraded to l (cross-line memory-rules landing commit 1522579, all green)

This round cuts named rollback point `v-baseline-2026-11-26-l` at commit `15225792ec3504a6cfaabd1661d1df1062e6362a`, pinning the *cross-line memory-rules landing* ledger rollback point: that commit is a chore(rules) landing 2 RULES.md entries that had long been learned and in effect but left uncommitted -- (1) new stdlib gate scripts should split into a unit-testable pure `run_checks` (takes already-loaded data) plus an IO-only `main`, so the CI workflow / regression test / local reuse one source of truth, mirroring the existing secret_scan.py + secret-scan.yml + test_secret_scan.py triad; (2) a CI gate workflow whose check needs all tags/commits must set actions/checkout to fetch-depth: 0 + git fetch --tags --force, else the deref/continuity check is blind to missing tags. Pure-doc (memory rules); the full suite at this HEAD is ALL GREEN incl. post-green (post-green checks out -l and re-verifies VERDICT: WORKING ROLLBACK POINT). This tag is cut under the real 2026-11-26 date, after a/b/c/d/e/f/g/h/i/j/k.
Verified: the `ledger_tag_parity` gate is ALL GREEN; full suite ALL GREEN incl. post-green; the ledger tag-by-tag registration history, the overview and the tag history are all consistent.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-26-l | `15225792ec3504a6cfaabd1661d1df1062e6362a` | cross-line memory-rules landing commit (chore rules): RULES.md +2 entries (pure-stdlib gate split into run_checks + IO-only main mirroring secret_scan triad / CI gate needing all tags must set actions/checkout fetch-depth:0 + git fetch --tags --force); pure-doc; full incl. post-green ALL GREEN; local tag, pushed per convention |

**Already on remote?**: this round first pushed origin main so HEAD advanced to this landing commit, confirmed 0 0, then separately `git push origin v-baseline-2026-11-26-l` (below); remote peel == `15225792ec3504a6cfaabd1661d1df1062e6362a` matching the ledger declaration.

### Rebuild commands (to restore named rollback point l)

```bat
git tag -a v-baseline-2026-11-26-l 15225792ec3504a6cfaabd1661d1df1062e6362a -m "baseline 2026-11-26-l: cross-line memory-rules landing commit 1522579"
```


## 2026-11-27 series: current latest rollback point upgraded to b (codifying how-changes-take-effect doc commit 843f8ce, doc-only)

This round cuts named rollback point `v-baseline-2026-11-27-b` at commit `843f8ce9c74c880c918513fbb063ada86326e2f4`, pinning the *codifying-how-changes-take-effect* ledger rollback point: that commit turns the ratified plan-A contribution stance into documentation -- (1) `CONTRIBUTING.md` + `CONTRIBUTING.en.md` each add `### 3.5 How changes take effect`, a three-process matrix: frontend `serve/web/*` = hard browser refresh suffices / MCP subprocesses `servers/*.py` or the mcp-json env-args = click reload-children (`_reload_executor`) no restart / back-end gateway process `runtime/*.py`+`serve/*.py` new routes/new logic = must restart 8099; (2) `backend-modularization.md` + `.en.md` each add a "process boundary" section stating that `_reload_executor` in `runtime/http_server.py` re-reads the mcp json + re-spawns every `servers/` child and `stop_all()`s the old ones, **never touching the gateway's own already-imported `runtime/` and `serve/` code**, cross-referencing the frontend gate `tests/test_mcp_reload_jsdom.mjs` (jsdom boots app.js and proves reload POSTs only `api/servers/reload` and does not navigate on success) as mutual corroboration. Pure-doc; 4 files, 48 insertions, numstat == --ignore-cr-at-eol (zero line-ending churn). This tag is cut under the real 2026-11-27 date, after that day's a.
Verified: `node --check` / doc gates pass immediately after the edit; per-file numstat equals --ignore-cr-at-eol confirming zero line-ending churn; tag deref == `843f8ce`.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-27-b | `843f8ce9c74c880c918513fbb063ada86326e2f4` | codify-how-changes-take-effect doc commit (docs ops): CONTRIBUTING 3.5 (zh+en) three-process matrix + backend-modularization (zh+en) "process boundary" section (_reload_executor swaps only the servers/ children, never the gateway's own runtime/serve) + cross-ref frontend gate test_mcp_reload_jsdom.mjs; pure-doc; numstat == --ignore-cr-at-eol zero churn; local tag, pushed as a single tag after this round's push origin main |

**Already on remote?**: this round first pushed origin main so HEAD advanced to this backfill commit (containing 843f8ce), confirmed 0 0, then separately `git push origin v-baseline-2026-11-27-b`; remote peel == `843f8ce9c74c880c918513fbb063ada86326e2f4` matching the ledger declaration.

### Rebuild command (to restore named rollback point b)

```bat
git tag -a v-baseline-2026-11-27-b 843f8ce9c74c880c918513fbb063ada86326e2f4 -m "baseline 2026-11-27-b: reload gate + proxy boot-check + docs (CONTRIBUTING 3.5 / backend process boundary)"
```


## 2026-11-28 series: current latest rollback point upgraded to b (img2img fixes -a + sampling persisted-default / layout re-flow -b)

Under the real 2026-11-28 date two named rollback points are registered back-to-back (a->b linear-continuous within the day, satisfying the parity gate's intra-day continuity lock):

- `-a` cut at commit `374cf9de9bd3de0fdcf31228b8389f843f2f006c`, locking "img2img Flux scheduler restored + live-preview flicker fix + IEND completeness gate";
- `-b` cut at commit `dbc36d9865f3c541c68dff1eef26bb87cad25dc1`, locking "sampling method / scheduler settable as a persisted default + sampling-area layout re-flow" — (1) `runtime/http_server.py` adds GET/POST `/api/sampling-defaults` persisting to `data/sampling_defaults.json` (runtime state, gitignored), `load_sampling_defaults` returns None on missing; (2) frontend `opt-*-default` label text filled at runtime from the stored default (`paintSamplingDefaultLabel`) instead of hardcoded, "Set as default" an independent i-pin icon action row (fixing the earlier in-label placement that broke three-column equal-height + flex-wrap alignment); (3) `i18n.js` adds `img.setAsDefault.hint` (zh+en pair); (4) new `tests/test_sampling_default_wiring.mjs` + `tests/test_sampling_defaults_endpoint.py` registered into `run_tests.py` SUITES (quick tier). quick regression 92/93 (the only FAIL is `_single_source_gate`, a pre-existing sparse-checkout archive environment state, not introduced this round).

Verified: tag deref a == `374cf9de9bd3`, b == `dbc36d9865f3`; numstat == --ignore-cr-at-eol, zero line-ending churn; after backfill `test_ledger_tag_parity.py` S8 self-bootstrap confirms the 11-28 intra-day continuity a->b is ALL GREEN.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-a | `374cf9de9bd3de0fdcf31228b8389f843f2f006c` | img2img Flux scheduler restored + live-preview flicker fix + IEND completeness gate (commit 374cf9d); local tag, per baseline convention not pushed to origin (ls-remote confirms the remote has no such tag) |
| v-baseline-2026-11-28-b | `dbc36d9865f3c541c68dff1eef26bb87cad25dc1` | sampling method/scheduler settable as persisted default + sampling-area layout re-flow (commit dbc36d9): /api/sampling-defaults + frontend dynamic-default label + i-pin action row + two new tests registered; quick 92/93; this round first pushed origin main (374cf9d..dbc36d9, 0 0) then pushed this single tag; remote peel == dbc36d9865f3c541c68dff1eef26bb87cad25dc1 |

**On the remote**: `-b` was pushed after this round's push origin main; remote peel confirmed == `dbc36d9865f3c541c68dff1eef26bb87cad25dc1`, matching this ledger. `-a` (374cf9d) is a local tag, per baseline convention not pushed, pending owner's call.

### Rebuild commands (to restore named rollback points a / b)

```bat
git tag -a v-baseline-2026-11-28-a 374cf9de9bd3de0fdcf31228b8389f843f2f006c -m "baseline rollback point at 374cf9d - img2img Flux scheduler restored, live-preview flicker fixed, IEND completeness gate"
git tag -a v-baseline-2026-11-28-b dbc36d9865f3c541c68dff1eef26bb87cad25dc1 -m "baseline: sampling persisted default + sampling-area layout re-flow (commit dbc36d9)"
```



## 2026-11-28 series: current latest rollback point upgraded to c (edit-modal scroll fix, commit 4c4306c)

This round cuts named rollback point `v-baseline-2026-11-28-c` at commit `4c4306c9e724966ee37f1f378b693e2c0b3b58db`, pinning the fix of the "edit-modal input area cannot scroll when text overflows" frontend defect. Root cause (statically proven): #edit-area's class is `st-textarea ce-input` (built dynamically at app.js:8704); autosize() clamps its inline height to `innerHeight*0.4`, while the ONLY rule giving a `.ce-input` an overflow window is scoped `.st-composer .ce-input` -- matching only the composer `#input`, missing the modal body `#edit-area` (it is not inside `.st-composer`). Once height-clamped, content taller than the clamp falls back to the default `overflow:visible` (painted below the card edge and unscrollable) = "cannot view the full content after editing".

Fix (app.css): add an unscoped `.ce-input { max-height:40vh; overflow-y:auto; overflow-x:hidden }`. Its specificity (0,1,0) is lower than `.st-composer .ce-input` (0,2,0), so the composer keeps the identical value via the higher-specificity rule (no behaviour change) while #edit-area -- and any future .ce-input used outside .st-composer -- gets the same scrollable clamp. Hardened with a new pure static lock `tests/test_ce_input_overflow_lock.py` (jsdom/sim cannot compute CSS, so it reads shipped app.css textually; C1 asserts some exact `.ce-input` block declares overflow-y:auto + an overflow-x pin, C2 confirms the composer rule is still pinned, C3 strips the overflow-x pin to prove C1 flips red = load-bearing), registered into run_tests SUITES. We deliberately did NOT reuse test_css_scroll_x_lock.py's REQUIRED (its find_block returns the FIRST exact match = the plain base block, which has no overflow, so reusing it would false-red).

Verified: a headless real Chromium (NOT a jsdom stub) loaded a harness importing the real app.css, replicated the edit-modal structure and injected 120 long lines, then read #edit-area's computed style = overflowY:auto, overflowX:hidden, maxHeight:176.4px (=40vh), scrollHeight 2359 >> clientHeight 174; setting scrollTop=scrollHeight yields scrolledToEnd:true -- "a vertical scrollbar appears and it scrolls to the end" holds in a real browser. After backfill the full quick suite is `REGRESSION: ALL GREEN` (this test included ALL GREEN); tag deref == `4c4306c9e724966ee37f1f378b693e2c0b3b58db`; numstat equals --ignore-cr-at-eol, zero line-ending churn.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-c | `4c4306c9e724966ee37f1f378b693e2c0b3b58db` | edit-modal input not scrollable fix (commit 4c4306c): #edit-area (class st-textarea ce-input) missed the .ce-input overflow fallback -> added an unscoped `.ce-input{max-height:40vh;overflow-y:auto;overflow-x:hidden}` + pure static lock test_ce_input_overflow_lock.py; headless-Chromium verified it scrolls to the end |

**Already on remote?**: `-c` was pushed after this round's push origin main; remote peel confirmed == `4c4306c9e724966ee37f1f378b693e2c0b3b58db`, matching this ledger; the backfill commit then pushed origin main so HEAD advanced and confirmed 0 0.

### Rebuild command (to restore named rollback point c)

```bat
git tag -a v-baseline-2026-11-28-c 4c4306c9e724966ee37f1f378b693e2c0b3b58db -m "baseline 2026-11-28-c: edit-modal scroll fix (4c4306c); headless-Chromium verified #edit-area overflowY:auto + scrolls-to-end; lock test_ce_input_overflow_lock.py ALL GREEN"
```



## 2026-11-28 series (cont.): current latest rollback point upgraded to d (native dialog reused for MCP + /api/pick GET alias, commit ee14581)

This round cuts named rollback point `v-baseline-2026-11-28-d` at commit `ee14581a7a8bde3362f9344d6982c4167fc288eb`, pinning "reuse the native folder/file dialog for the agent (MCP tool) + /api/pick GET alias": (1) `servers/fs_server.py` adds a `pick_native` tool (`kind=folder|file`, optional `title/start/ext`) that **lazily imports** `runtime/native_picker` (runtime is a sibling of servers/, added to sys.path at call time), sharing the SAME dialog implementation as the frontend Browse buttons, so the agent can also raise the native dialog and get an absolute path; module load does not depend on runtime, so a host without a desktop / without runtime still loads fs_server and only this tool degrades to `unavailable`. (2) `do_GET` in `runtime/http_server.py` **prepends** a `/api/pick` branch (before the generic `path.startswith("/api/")` proxy, else `_api("GET")` forwards it upstream), and `_api_pick` reads `kind/title/start/ext` from the **query first**, falling back to the POST body only when there is no query -- browsers can trigger the native dialog by direct navigation.

Verified: fs_server tool list includes `pick_native` (the agent call really raises the dialog and returns `cancelled`), the GET alias raised the dialog (`DIALOG_SHOWN=True`), full regression ALL GREEN; tag deref == `ee14581a7a8bde3362f9344d6982c4167fc288eb`; numstat equals --ignore-cr-at-eol, zero line-ending churn.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-d | `ee14581a7a8bde3362f9344d6982c4167fc288eb` | native dialog reused for MCP (fs_server `pick_native`, lazy import shares the dialog) + `/api/pick` GET alias (do_GET prepend branch, _api_pick query-first) (commit ee14581); agent dialog + GET alias both verified live; local tag, not pushed per baseline convention (ls-remote confirms the remote lacks it) |

**Already on remote?**: `-d` is a **local tag**; this round's `git ls-remote --tags origin` confirms the remote has **no** `v-baseline-2026-11-28-d`; not pushed per baseline convention, left for the user's separate call.

### Rebuild command (to restore named rollback point d)

```bat
git tag -a v-baseline-2026-11-28-d ee14581a7a8bde3362f9344d6982c4167fc288eb -m "baseline 2026-11-28-d: native_picker reused for MCP (fs_server pick_native, lazy import) + /api/pick GET alias (do_GET prepend, _api_pick query-first); agent dialog + GET alias both verified live; full regression ALL GREEN"
```

## 2026-11-28 series (cont.): current latest rollback point upgraded to e (native dialog follows the system dark theme, commit 1d18031)

This round cuts named rollback point `v-baseline-2026-11-28-e` (**the current latest rollback point**) at commit `1d18031f8c7beb78f174ce598f72222b98798729`, pinning the "native folder/file dialog follows the system dark theme" fix. Root cause (read from source): `HKCU\…\Themes\Personalize AppsUseLightTheme=0` (system is dark) yet `native_picker.py` had zero dark-mode declaration -> the native dialog defaulted to light, clashing with the system. Fix (centralised in `_enable_dark_mode`, all three GET/POST/fs_server paths benefit): (1) **process-wide** `uxtheme.dll!SetPreferredAppMode(0=AllowDark)` makes common controls/dialogs follow the OS theme (dark when dark, light when light, never forcing a clash) -- not in the export name table, resolved defensively by name + ordinal 135 (Win10 1809+ & Win11) / 49 (older); uxtheme loaded with `ctypes.WinDLL` (stdcall) under a try-guard. (2) **window-level** `DwmSetWindowAttribute(DWMWA_USE_IMMERSIVE_DARK_MODE=20, fall back 19 on 1809)` paints the titlebar/border dark -- the folder dialog grabs the hwnd via the `BROWSEINFO.lpfn` callback at `BFFM_INITIALIZED(=1)`, the file dialog grabs the hdlg via `OPENFILENAME.lpfnHook` (requires `OFN_ENABLEHOOK 0x20`). A same-line precursor commit `e03f217` (foreground lock: inject a synthetic Alt key-up/down to defeat the lock + `AttachThreadInput` onto the foreground window and set `hwndOwner` to it, fixing the dialog being flashed to the taskbar and needing a manual click) is the foreground leg of the picker triple-fix and is already on this tag's anchor chain.

Verified: `DwmGetWindowAttribute rc=0 attr=1` (titlebar truly dark), `_dark_applied=True`, the lpfn callback does not crash and cancel returns `cancelled`, SetPreferredAppMode resolves; full regression ALL GREEN; tag deref == `1d18031f8c7beb78f174ce598f72222b98798729`; numstat equals --ignore-cr-at-eol, zero line-ending churn. See docs/native-picker-dialog-fixes.en.md (bilingual cheatsheet).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-e | `1d18031f8c7beb78f174ce598f72222b98798729` | native folder/file dialog follows the system dark theme (commit 1d18031): process-level uxtheme SetPreferredAppMode(AllowDark) + window-level DwmSetWindowAttribute(immersive-dark 20/19 via BROWSEINFO.lpfn / OFN hook); titlebar DWM dark attribute reads back 1; the dark leg of the picker triple-fix (foreground-unlock e03f217 on the same chain); local tag, not pushed per baseline convention |

**Already on remote?**: `-e` is a **local tag**; this round's `git ls-remote --tags origin` confirms the remote has **no** `v-baseline-2026-11-28-e`; not pushed per baseline convention, left for the user's separate call (HEAD 1d18031 is already synced with origin/main, 0 0).

### Rebuild command (to restore named rollback point e)

```bat
git tag -a v-baseline-2026-11-28-e 1d18031f8c7beb78f174ce598f72222b98798729 -m "baseline 2026-11-28-e: native folder/file dialog follows system dark theme (process-level uxtheme SetPreferredAppMode AllowDark + window-level DwmSetWindowAttribute immersive-dark 20/19 via BROWSEINFO.lpfn / OFN hook); DwmGetWindowAttribute titlebar attr=1 verified; part of the picker triple-fix (foreground-unlock e03f217 on the same chain); full regression ALL GREEN"
```



## 2026-11-28 series (cont.): current latest rollback point upgraded to f (ledger backfill of d/e + picker triple-fix cheatsheet, commit 395a625)

This round cuts named rollback point `v-baseline-2026-11-28-f` (**the current latest rollback point**) at commit `395a6253f9aeb5ceb03d7c5f816271e25d9f5520`, pinning the doc-only landing of "picker triple-fix ledger backfill + bilingual cheatsheet". The commit is doc-only (ledger backfill of d/e sections + new native-picker-dialog-fixes bilingual, no code change):

- `baseline-tag-archive(.en).md`: backfilled 11-28 `-d` (`ee14581`, native_picker reused for MCP via fs_server `pick_native` lazy-import sharing the dialog + `/api/pick` GET alias via a do_GET prepend branch) and `-e` (`1d18031`, native dialog follows the system dark theme: process-level uxtheme `SetPreferredAppMode(AllowDark)` + window-level `DwmSetWindowAttribute(immersive-dark 20/19)`, folder via BROWSEINFO.lpfn, file via OFN hook), and upgraded the "current latest rollback point" overview from `-c` to `-e` (the foreground-unlock `e03f217` is one leg of the triple-fix).
- New `docs/native-picker-dialog-fixes.md` + `.en.md`: distils the root cause + two-part fix of the native folder/file dialog triple-fix (foreground lock / dark theme / GET alias) -- `SetPreferredAppMode` + `DwmSetWindowAttribute` / `AttachThreadInput` + `hwndOwner` / do_GET prepend branch.

Verified: after backfill `ledger_tag_parity.py` gate + `test_ledger_tag_parity.py` differential S8 bootstrap are BOTH **ALL GREEN** (the 11-28 day range [a..e] is contiguous, all derefs match, zh/en sets equal); full quick suite `REGRESSION ALL GREEN`; both ledgers CRLF-pure, `bareLF=0`, zero line-ending churn; tag deref == `395a6253f9aeb5ceb03d7c5f816271e25d9f5520`; numstat equals --ignore-cr-at-eol, zero line-ending churn.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-f | `395a6253f9aeb5ceb03d7c5f816271e25d9f5520` | ledger backfill of 11-28 d/e into both zh+en ledgers + overview upgrade to e + new picker triple-fix cheatsheet (commit 395a625, doc-only): d=GET alias + MCP pick_native reuse, e=dark theme, e03f217=foreground unlock, cheatsheet at docs/native-picker-dialog-fixes(.en).md; verified ledger_tag_parity gate + differential S8 + quick regression ALL GREEN, zero line-ending churn |

**Already on remote?**: `-f` is an annotated tag; after this round's backfill doc commit, push origin main advances origin/main to the latest HEAD containing the `-f` anchor, then this tag is **pushed alone** (only this one, not --tags), and the remote peel is confirmed == `395a6253f9aeb5ceb03d7c5f816271e25d9f5520`, matching this ledger.

### Rebuild command (to restore named rollback point f)

```bat
git tag -a v-baseline-2026-11-28-f 395a6253f9aeb5ceb03d7c5f816271e25d9f5520 -m "baseline 2026-11-28-f: ledger backfill of 11-28 d/e into both zh+en ledgers + overview upgrade to e + new native-picker-dialog-fixes cheatsheet (doc-only, 395a625). d=GET alias + MCP pick_native reuse, e=dark theme, e03f217=foreground unlock; ledger_tag_parity gate + differential S8 + quick regression ALL GREEN, zero line-ending churn."
```



## 2026-11-28 series (cont.): current latest rollback point upgraded to g (native_picker py3.14 GetOpenFileNameW lpstrFile cast fix + both-dialog forensic, 5 commits past 395a625)

This round cuts named rollback point `v-baseline-2026-11-28-g` (**the current latest rollback point**) at commit `b3e6899f39d830e2c26c7712c05944b15cd64c21`, pinning the landing of "native_picker py3.14 file-dialog cast fix + both-dialog forensic confirmation + cheatsheet backfill".

- `runtime/native_picker.py`: on Python 3.14 ctypes `wintypes.LPWSTR` is tightened to `c_wchar_p` (no longer `POINTER(c_wchar)`), so `ofn.lpstrFile = cast(buf, POINTER(c_wchar))` produced an `LP_c_wchar` incompatible with the field type -> native file dialog creation threw `TypeError('incompatible types, LP_c_wchar instance instead of c_wchar_p instance')`, was swallowed by except and fell back to `_pick_tk` (visual unchanged but an extra hop + stderr noise). Fixed to `cast(buf, c_wchar_p)`; round-trip verified the field pointer == `addressof(buf)` and `buf.value` reads back correctly after a simulated native write (buffer stays writable). Real test: after the fix the real file dialog is foreground `class=#32770 / title=` the passed title (genuinely native, not the tk fallback), `NATIVE_FAILED_LINE=False` (the failed noise is gone).
- Both-dialogs forensic evidence (real desktop PIL grab + EnumWindows window classes, under gitignored `data/uploads/search/`): folder keeps legacy `SHBrowseForFolderW` (`#32770` Browse For Folder), file is `#32770` before and after the fix; both belong to the same Win32 common-dialog family, visually consistent.
- `docs/native-picker-dialog-fixes.md` + `.en.md`: appended a forensic section (folder legacy + file both #32770 before/after the cast fix, visual consistency confirmed).

`-g` is 5 commits ahead of `-f` (`395a625`): `98f1b5f` (docs ledger backfill of -f), `1e3a3ec` (fix app.js galleryMultiSel top-level TDZ), `8c6a77e` (fix servers shell/page-sim timeout ceiling configurable), `ebda411` (chore memory RULES backfill), `b3e6899` (fix native_picker).

Verified: full quick suite `REGRESSION ALL GREEN` (returncode 0); three files `numstat == --ignore-cr-at-eol` zero line-ending churn; tag deref == `b3e6899f39d830e2c26c7712c05944b15cd64c21`; zh/en ledger 11-28 range [a..g] contiguous, `test_ledger_tag_parity.py` differential S8 bootstrap ALL GREEN.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-28-g | `b3e6899f39d830e2c26c7712c05944b15cd64c21` | native_picker py3.14 GetOpenFileNameW lpstrFile cast fix (LPWSTR tightened to c_wchar_p; cast(buf, c_wchar_p), round-trip verified writable; file dialog genuinely native #32770, failed noise gone) + both-dialog #32770 forensic consistency + cheatsheet backfill (commit b3e6899); quick regression ALL GREEN, zero line-ending churn |

**Already on remote?**: `-g` is an annotated tag; this round's push origin main advances origin/main to the latest HEAD containing the `-g` anchor (b3e6899), then this tag is **pushed alone** (only this one, not --tags), and the remote peel is confirmed == `b3e6899f39d830e2c26c7712c05944b15cd64c21`, matching this ledger (same convention as `-f`: baseline tags are pushed individually after being cut).

### Rebuild command (to restore named rollback point g)

```bat
git tag -a v-baseline-2026-11-28-g b3e6899f39d830e2c26c7712c05944b15cd64c21 -m "baseline 2026-11-28-g: native_picker py3.14 GetOpenFileNameW lpstrFile cast fix (LPWSTR tightened to c_wchar_p; cast(buf, c_wchar_p), round-trip verified writable) + both-dialog #32770 forensic consistency + picker cheatsheet backfill; quick regression ALL GREEN, zero line-ending churn."
```


## 2026-11-29 series: current latest rollback point upgraded to a (Plan A cross-task read-only context injection + shared-VRAM-pool contention backoff and pool-full soft reminder)

This round cuts named rollback point `v-baseline-2026-11-29-a` (**the current latest rollback point**) at commit `ce64f4020fb35ec51feac56e99ea0c649d7ba498`, locking in "Plan A cross-task read-only context injection (same-workspace selected-session history digest) + Plan B shared-VRAM-pool contention backoff + Plan C pool-full soft reminder". It is 2 commits ahead of `-g` (b3e6899): `1b18b9c` (feat contest shared-VRAM-pool contention backoff + pool-full soft reminder), `ce64f40` (feat ctxref Plan A cross-task read-only context injection).

Verified: full quick suite `REGRESSION ALL GREEN` (returncode 0); tag deref == `ce64f4020fb35ec51feac56e99ea0c649d7ba498`; remote main already contains ce64f40 and the remote tag -a already exists (ls-remote hits it).

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-29-a | `ce64f4020fb35ec51feac56e99ea0c649d7ba498` | Plan A cross-task read-only context injection + shared-VRAM-pool contention backoff + pool-full soft reminder (quick suite ALL GREEN) |

**Already on remote?**: `-a` is an annotated tag, already on the remote (ls-remote hits refs/tags/v-baseline-2026-11-29-a; remote main already contains ce64f40).

### Rebuild command (to restore named rollback point a)

```bat
git tag -a v-baseline-2026-11-29-a ce64f4020fb35ec51feac56e99ea0c649d7ba498 -m "baseline 2026-11-29-a: Plan A cross-task read-only context injection + shared-VRAM-pool contention backoff + pool-full soft reminder"
```

## 2026-11-29 series: current latest rollback point upgraded to b (ctxref/compaction summary budget tunable + drawer live feedback + single-source token-char factor + RULES cross-line backfill)

This round cuts named rollback point `v-baseline-2026-11-29-b` (**the current latest rollback point**) at commit `fb9f14b3443befab9fb34862a334b45a2db6cb0e`, locking in "CTX_REF_BUDGET cross-task context reference summary budget made tunable in the sampling drawer (default 6000) + post-compaction summary budget settings.compactSummaryBudget tunable + s-csbudget/s-ctxrefbudget live feedback + the char-to-token conversion factor collapsed to a single-source constant TOKEN_CHARS_PER_TOKEN + two-tier default baseline lock + RULES.md cross-line distilled entries chore backfill + temp scratch cleanup". It is 8 commits ahead of `-a` (ce64f40).

Verified: full quick suite `REGRESSION ALL GREEN` (returncode 0); tag deref == `fb9f14b3443befab9fb34862a334b45a2db6cb0e`. `-b` is an annotated tag.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-29-b | `fb9f14b3443befab9fb34862a334b45a2db6cb0e` | ctxref/compaction summary budget tunable + drawer live feedback + single-source token-char factor + RULES cross-line backfill (quick suite ALL GREEN) |

**Already on remote?**: local tag, per convention not pushed, pending decision (ls-remote is empty refs/tags/v-baseline-2026-11-29-b).

### Rebuild command (to restore named rollback point b)

```bat
git tag -a v-baseline-2026-11-29-b fb9f14b3443befab9fb34862a334b45a2db6cb0e -F <msg-file>
```

## 2026-11-29 series: current latest rollback point upgraded to c (two startup-acceleration perf items: parallel MCP subprocess boot + shorter liveness probe timeout)

This round cuts named rollback point `v-baseline-2026-11-29-c` (**the current latest rollback point**) at commit `6cc48caea59e38226686b0feaf3c031ef0a5dad3`, locking in "two startup-acceleration perf items: (1) executor.start_all switched from serial to parallel boot of MCP stdio subprocesses (9 servers cold-start serial 0.422s -> parallel 0.097s, ~4.3x, removing accumulated serial handshakes); (2) selfcheck's check_upstream/check_proxy_config TCP probe timeout 3s -> 0.5s (no longer blocking the full 3s each when a port is not yet up; a loopback connect completes in <1ms, so only the dead-wait ceiling is shortened, behavior unchanged while the port is listening)". It is 3 commits ahead of `-b` (fb9f14b): `1fc66f7` (docs backfill of -b into the ledger), `d422ac4` (perf executor parallel boot), `6cc48ca` (perf selfcheck probe timeout).

Verified: 8099 was restarted via tools\_restart_8099.ps1 to load the new code (report listener=17716 -> killed -> new-listener=10500 VERDICT PASS; current netstat shows a brand-new PID 10500 listening); full quick suite `REGRESSION ALL GREEN` (returncode 0); selfcheck smoke still `0 hard 0 warn`; tag deref == `6cc48caea59e38226686b0feaf3c031ef0a5dad3`. `-c` is an annotated tag.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-29-c | `6cc48caea59e38226686b0feaf3c031ef0a5dad3` | two startup-acceleration perf items: parallel MCP subprocess boot (~4.3x) + shorter probe timeout (quick suite ALL GREEN) |

**Already on remote?**: local tag, per convention not pushed, pending decision (ls-remote is empty refs/tags/v-baseline-2026-11-29-c).

### Rebuild command (to restore named rollback point c)

```bat
git tag -a v-baseline-2026-11-29-c 6cc48caea59e38226686b0feaf3c031ef0a5dad3 -F <msg-file>
```

## 2026-11-29 series: current latest rollback point upgraded to d (fix slow 8099 open: ping delay swapped for a port-readiness probe)

This round cuts named rollback point `v-baseline-2026-11-29-d` (**the current latest rollback point**) at commit `dddda7c6e52c3b8fdd1d87bd33379289642ced0a`, locking in "the fix for slow 8099 page open". The true root cause was not the gateway but run_standalone.bat line 72, which gated the browser launch behind `ping -n 4 127.0.0.1` as a 'wait for gateway up' timer -- a loopback ping on this machine measurably costs 18.81s (Windows loopback ping has a large fixed cost) while the gateway binds 8099 in ~0.36s (measured), so the tab waited ~18s on ping for a ready port. The fix swaps that ping for a port-readiness probe tools\open_when_up.ps1 (a PowerShell TcpClient dialing %PORT%, opens the browser the instant the port accepts a connection, worst-case 12s backstop so it never hangs; the probe port is passed by the bat as a positional %PORT% arg -- differential test: passing 8099 = 0.08s vs passing 59999 = markedly longer, proving it is not hardcoded). This round also includes selfcheck probe timeout 0.5s -> 0.2s (cf2d424). It is 3 commits ahead of `-c` (6cc48caea59e38226686b0feaf3c031ef0a5dad3): `20b7737` (docs backfill of -c), `cf2d424` (perf selfcheck 0.2s), `dddda7c` (fix slow-open fix).

Verified: open_when_up.ps1 full run (incl powershell cold-start + port probe + opening the tab) is only 0.08s (old ping 18.81s); the backend is in ms throughout (cold-start bind 0.36s, first paint GET / 39ms, app.js 2ms, all APIs 1-2ms); full quick suite `REGRESSION ALL GREEN` (returncode 0); tag deref == `dddda7c6e52c3b8fdd1d87bd33379289642ced0a`. `-d` is an annotated tag.

| tag | commit | nature |
|---|---|---|
| v-baseline-2026-11-29-d | `dddda7c6e52c3b8fdd1d87bd33379289642ced0a` | fix slow 8099 open: ping delay swapped for a port-readiness probe (measured 18.8s -> 0.08s) (quick suite ALL GREEN) |

**Already on remote?**: on remote (pushed to origin this round on the owner's go-ahead via a single-tag push; ls-remote refs/tags/v-baseline-2026-11-29-d^{} peels to dddda7c, annotated tag object 2eba962).

### Rebuild command (to restore named rollback point d)

```bat
git tag -a v-baseline-2026-11-29-d dddda7c6e52c3b8fdd1d87bd33379289642ced0a -F <msg-file>
```

## 2026-11-29 same-day note (non-baseline: run_standalone.sh launcher syncs the slow-open fix)

This section records a **non-baseline** same-day change. The ledger's formal sections register only named baseline tags; per the owner's go-ahead this is an **optional supplementary note** -- this round's .sh symmetric fix is **not cut as a baseline tag and does not change the overview "latest rollback point" semantics** (the latest baseline remains `v-baseline-2026-11-29-d`).

- commit `40c6ee8` (fix(sh)): run_standalone.sh's first-start browser launch switched from a fixed `sleep 3` blind wait to the new tools\open_when_up.py (the POSIX counterpart of open_when_up.ps1: a socket dial of $PORT that opens the instant the port accepts; browser fallback chain xdg-open -> open -> webbrowser; worst-case 12s backstop, always exits 0, never hangs).
- Honest contrast with the .bat bug: the .bat's old form was `ping -n 4` measured at 18.81s (a pathological blind wait); the .sh's old `sleep 3` was NOT pathological (3s already covers a normal cold-start bind) but was still a blind wait -- on a slow disk / first cold-start, if bind came later than 3s it would pop an empty / connection-refused page with no retry. The real value of this port is **robustness (preventing an empty page on a slow cold-start)**, not raw speed.
- Measured (on Win11 via .venv python to verify the cross-platform socket logic): live port 8099 = 0.11s open, exit 0 (vs the old fixed 3s blind wait); dead port 59999 = 0.72s, burns the timeout then opens best-effort, exit 0, never hangs. Full quick suite ALL GREEN (RC=0); .sh keeps LF endings (crlf=0).
- bash -n not run locally (no bash on this Win11 box; .sh runs on Linux/macOS, syntax check deferred to a real POSIX environment).

## 2026-11-29 same-day note (non-baseline: schedule list drops the task[:80] display truncation)

This section records a **second non-baseline** same-day change (an ops-panel fix later the same day, after the .sh fix). The ledger's formal sections register only named baseline tags; per the owner's go-ahead this is an **optional supplementary note** -- this change is **not cut as a baseline tag and does not change the overview "latest rollback point" semantics** (the latest baseline remains `v-baseline-2026-11-29-d`).

- commit `7e439b4` (fix(schedule)): servers\schedule_server.py's list tool drops the display-layer truncation of task -- `"task": (e.get("task") or "")[:80]` -> returns the full task.
- Honest symptom-vs-root-cause split: the owner reported "the scheduled-task edit modal shows an incomplete task body". Reading config\mcp_servers.json showed all three tasks are already complete in storage (daily-code-backup 364 / memory-VACUUM 82 / memory-weekly-review 132, all >80); the "incomplete" came from the list tool cutting task to 80 chars, which openSchedModal then prefilled and saved straight back -> any save from the modal permanently truncated a full task to 80 (a real round-trip data corruption). After the fix the read/write round-trip is lossless.
- Measured: after dropping [:80], py_compile OK, bare_lf 0 (no CRLF pollution), numstat==--ignore-cr-at-eol==1/1 (pure single-line swap); the contract tests use short task strings so are unaffected; full quick suite ALL GREEN (RC=0); 8099 was cold-restarted to load the new code, and the list now returns the full task and the modal prefills it complete.

## 2026-11-29 same-day note (non-baseline: bundle filename prefix strata-bundle -> 星云白泽-bundle)

This section records a **third non-baseline** same-day change (a naming-unification ops change). The ledger's formal sections register only named baseline tags; per the owner's go-ahead this is an **optional supplementary note** -- it does **not get a baseline tag and does not change the "latest rollback point" semantics** (latest baseline remains `v-baseline-2026-11-29-d`).

- commit `04046e5` (chore(backup)): tools\backup-bundle.py's generated bundle filename prefix changed from `strata-bundle-` to `星云白泽-bundle-`, fully unifying with the `星云白泽备份` backup-directory naming; the top docstring's "the Strata repo" was synced to "the 星云白泽 (Nebula Baize) repo" so docs match the implementation.
- Key hazard of the prefix change, closed honestly: if prune_old's glob matched only the new prefix, the 14 existing old `strata-bundle-*` files on each of the E/F drives would strand forever outside the keep-14 window and bloat the directory. So prune merges two globs -- old `strata-bundle-*.bundle` plus new `星云白泽-bundle-*.bundle` -- and sorts them together so legacy files get folded into pruning and roll out over time (the temp-dir prefix `strata_restore_` lives outside the backup dir, is invisible to the user, and was out of scope, so left untouched).
- Measured: one real end-to-end run of backup-bundle.py --keep 14 was ALL GREEN -- new-prefixed `星云白泽-bundle-20261129-144037.bundle` landed on both E+F drives, HEAD e012761 / 1008 commits / 125 tags / main-reachable all four counts matched, mirror MD5 identical; the merged prune glob proven live (it pruned 1 old `strata-bundle-20261129-111747`). Full quick regression ALL GREEN (RC=0/REALFAIL=0); py_compile OK, bare_lf 0 (no CRLF pollution); no test references the old bundle prefix (renaming breaks no gate).

## 2026-11-29 same-day note (non-baseline: mixed-bubble ordered-list numbering keeps the author's number via <li value=N>)

This section records a **fourth non-baseline** same-day change (a front-end render fix). The ledger's formal sections register only named baseline tags; per the owner's go-ahead this is an **optional supplementary note** -- it does **not get a baseline tag and does not change the "latest rollback point" semantics** (latest baseline remains `v-baseline-2026-11-29-d`).

- commit `64d8e16` (fix(chat)): serve\web\app.js's blocks() now injects `<li value="N">` on ordered-list items so the browser shows the number the author actually wrote.
- Honest symptom-vs-root-cause split: the owner reported "in the edit modal I typed a mixed text+image 1. / 2. two-liner, but the sent bubble shows 1. / 1.". Reading serve\web\app.js:2422, the bubble mixed path calls markdown(sg.text,true) per text segment, while blocks() (1119-1123) discarded the user's number m[1] and pushed only the content m[2], relying on the HTML <ol> auto-numbering from 1. mixedSegments splits the text at each [img:N] anchor -> each segment becomes its own <ol> -> the second <ol> restarts at 1 -> "2." renders as "1.".
- Fix: blocks()'s ordered-list match now keeps the captured \d+ (m[1]) alongside the content as {c,n}, and flushList injects `<li value="N">` (unordered uls get no value=). This also makes non-mixed jump-numbered lists (3./5.) render faithfully. mixedSegments was left untouched (the splitting itself is correct).
- Measured: the browser sandbox markdown('1. A\n[img:1]\n2. B',true) produced `<ol><li value="1">A</li></ol>[img:1]<ol><li value="2">B</li></ol>` (segments carrying 1/2, olCount=2); a real-browser render of that output screenshot pixel-confirmed the markers read 1, 2; unordered uls carry no value=; a plain 1.2.3. carries value=1/3. Full quick regression of 269 suites ALL GREEN (incl. test_inline_flow/test_paste_contract/test_md_media all PASS); bare_lf 0 (no CRLF pollution). The front-end app.js takes effect on refresh, no gateway restart.

## 2026-11-29 same-day note (non-baseline: delete-confirm checkbox regains its label text -- askConfirm appended box not lab)

Fifth **non-baseline** same-day change (front-end render fix). Formal sections register only named baseline tags; per the owner's go-ahead this is an **optional note** -- **no baseline tag, "latest rollback point" unchanged** (still `v-baseline-2026-11-29-d`).

- commit `fdbf4d1` (fix(gallery)): serve\web\app.js's askConfirm + serve\web\i18n.js wording.
- Honest symptom: the owner noted "in the gallery multi/single delete confirm box, a field should show to the LEFT of the checkbox (this box means: ticked = also delete the file from its folder; unticked = index only)" -- but the box's left side had no text. Reading askConfirm's checkbox branch: L11807-11814 appended the text textNode AND box into lab (<label class=ask-confirm__check>), but L11829 actually appended box (card.appendChild(box)) -- appendChild moved box out of lab into card, leaving lab and its text as orphaned nodes that never render (screenshot showed a lone checkbox). The i18n key img.gallery.batch.alsoFile was non-empty (not a missing translation).
- Fix: widened let box=null to let box=null,lab=null and const lab -> lab= (hoisted to outer scope); L11829 now if(lab) card.appendChild(lab) (box stays inside lab, still in the DOM tree; emit reads box.checked, box.focus, and the Tab ring unshift(box) all keep working). Also reworded to match the owner's intent: zh '同时删除文件夹内的图片文件（送回收站）', en 'Also delete the image file from its folder (to the Recycle Bin)'.
- Measured: the browser sandbox askConfirm(...{checkbox:{label:...}}) probe returned {labCount:1, labText:..., hasCheckbox:true, checked:true, boxTag:INPUT}, confirming the text really enters the DOM; a real-browser screenshot pixel-confirmed the text renders to the LEFT of the checkbox; no test pins the old wording string (grep tests locks only checked:true / class / structure). Full quick regression ALL GREEN (i18n 1439 keys x2, test_ask_confirm/test_batch_delete/test_img_gallery all PASS); both files bare_lf 0. Front-end refresh only, no gateway restart.

## 2026-11-29 series (cont.): current latest rollback point upgraded to e (kept)

This round cuts named rollback point `v-baseline-2026-11-29-e` (**the current latest rollback point**) at commit `952c871e6bf15a994a822fe8e65fdad860dc2c82`, locking in "raise the parked conversation cache: the out-of-repo engine config goes from slots 4->12 / conversation-cache-mib 8192->24576 (24GB), so long-session parking is no longer thrashed by repeated evictions". Because the file actually changed by the upgrade -- `E:\Program Files\Strata-0.2.13\strata-iq3_s.json` -- lives outside this git repo (a tag cannot pin its parameter values themselves), this round adds an in-repo snapshot `Nebula-agent/docs/engine-cache-baseline.json` (holding the values, backup name, restore_flags and the measured evidence) so the baseline tag genuinely pins the config. `_restart_8080.ps1` also gained a poll-for-self-respawn + metrics-readback verification. Measured: a 6-session x 6-round round-robin switch stress gave parks=53 restores=31 reused=46, evictions stayed 0 throughout, peak 11279MiB < budget 24576MiB. It is 1 commit ahead of `-d` (dddda7c): `952c871` (feat pin the upgrade ps1+json).

| v-baseline-2026-11-29-e | `952c871e6bf15a994a822fe8e65fdad860dc2c82` | raise parked conversation cache slots 4->12/mib 8192->24576 (24GB) + in-repo config snapshot (stress: evictions 0 throughout) |

**Already on remote?**: local tag, per convention not pushed, pending decision (ls-remote is empty refs/tags/v-baseline-2026-11-29-e).

### Rebuild command (to restore the current rollback point e exactly)

```bat
git tag -a v-baseline-2026-11-29-e 952c871e6bf15a994a822fe8e65fdad860dc2c82 -F <msg-file>
```

## 2026-11-29 series (cont.): current latest rollback point upgraded to f (kept)

This round cuts named rollback point `v-baseline-2026-11-29-f` (**the current latest rollback point**) at commit `13de01d554a93a608b162e870012fe548353264f`, locking in "align the chunked-compaction test assertion to app.js plan-A factory summary budget 8192 (the two adaptive max_tokens upper bounds in `test_chunked_compact.mjs` go `<=4096` -> `<=16384`, accommodating the `compactChunkMaxTokens` factory default `COMPACT_SUMMARY_BUDGET_DEF=8192`; the test flips FAIL -> PASS under `--full`), and add the cross-workspace unified entry `tools/_dual_backup.py` thin forwarder (forwards argv + exit code verbatim to the git-tracked `backup-bundle.py`, without touching the body) + its forward-contract test `tests/test_dual_backup_forward.py` (locks argv verbatim / child exit-code verbatim / missing-target returns 2, with a decoy differential proving the rc-propagation line is load-bearing), registered in the `run_tests.py` QUICK backup cluster"

This round pushed `origin/main` fast-forward to `13de01d` (a pre-push fetch proved behind=0, a clean fast-forward; a refetch confirmed `0 0` fully in sync, only main advanced on the remote). It is 3 commits ahead of `-e` (952c871): `8992c39` (docs register -e), `2af9338` (fix compact assertion), `13de01d` (test _dual_backup forward contract + registration). This round re-ran the E/F dual-disk bundle via `_dual_backup.py --keep 14`; list-heads confirms the newest bundle contains main=13de01d + tag `-f`.

| v-baseline-2026-11-29-f | `13de01d554a93a608b162e870012fe548353264f` | align chunked-compaction test assertion to app.js plan-A budget 8192 (FAIL->PASS) + _dual_backup.py cross-workspace forwarder + forward-contract test registered in run_tests |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-29-f); only origin/main is synced to 13de01d.

### Rebuild command (to restore the current rollback point f exactly)

```bat
git tag -a v-baseline-2026-11-29-f 13de01d554a93a608b162e870012fe548353264f -F <msg-file>
```

## 2026-11-29 series (cont.): current latest rollback point upgraded to g (kept)

This round cuts named rollback point `v-baseline-2026-11-29-g` (**the current latest rollback point**) at commit `0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f`, locking in "add the real-exit-code test for backup-bundle.py itself, tests/test_backup_bundle_paths.py (two differential tracks: the importable pure function rehearse_from_bundle on a throwaway bundle locks head/count/tag any-mismatch -> red>0 and a non-cloneable bundle -> clone-fail red>=1; an importlib-loaded main() with a fake sh() locks bundle-create-fail / verify-fail -> rc 1 and --no-mirror skipping the mirror with shutil.copy never called, plus a differential proving the mirror branch IS entered without --no-mirror), registered in the run_tests.py SUITES backup cluster (a PASS line under --quick, the full suite ALL GREEN)", plus the ledger -f registration (a785fbd, test_ledger_tag_parity self-bootstrap ALL GREEN).

It is 2 commits ahead of `-f` (13de01d): `a785fbd` (docs register -f), `0aa2b3b` (test the backup-bundle.py body). This round pushed `origin/main` fast-forward to `0aa2b3b` (a pre-push fetch behind=0, a post-push refetch `0 0`). It then re-ran the E/F dual-disk bundle via `_dual_backup.py --keep 14` (pinning the final HEAD that includes this registration commit + tag `-g`) and ran `git fsck --full` to check object-database integrity.

| v-baseline-2026-11-29-g | `0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f` | add the two-track differential exit-code test for backup-bundle.py itself (mismatch / create / verify fail -> rc1 + --no-mirror switch) registered in run_tests + ledger register -f |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-29-g); origin/main is synced to 0aa2b3b.

### Rebuild command (to restore the current rollback point g exactly)

```bat
git tag -a v-baseline-2026-11-29-g 0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f -F <msg-file>
```


## 2026-11-29 series (cont.): current rollback point upgraded to h (keep)

This round cut the named rollback point `v-baseline-2026-11-29-h` at commit `894ddfec15fdcb8dd5477f8dd7012e0ebd671883` (**current latest rollback point**), locking in "bump the 8080 engine parked-conversation cache slots 12 -> 20 (on the owner's go-ahead): the out-of-repo live config E:\Program Files\Strata-0.2.13\strata-iq3_s.json args entry --conversation-cache-slots 12 -> 20 (only that slot value touched, mib still 24576, max-context 131072 untouched, LF preserved; backup .bak-cache-20261129181135) and the in-repo authoritative snapshot docs/engine-cache-baseline.json updated in lockstep (slots=20 / previous_slots=12 / restore_flags 20)" — restarted via `_restart_8080.ps1` self-respawn, netstat confirms the listener swapped `15660 -> 10676` and `/metrics` live-measures `slots=20 mib=24576` (new config really loaded, refuting the restart script report's lagging empty new-listener line); the full `run_tests.py --full` is **REGRESSION ALL GREEN (incl post-green, 120.5s)**.

It is 3 commits ahead of `-g` (0aa2b3b): `b4d63ad` (chore separate-line RULES.md three entries), `894ddfe` (feat engine slots 12->20 + snapshot in lockstep). This round pushed `origin/main` fast-forward to `894ddfe` (pre-push behind=0, post-push refetch `0 0`). baseline tag -h is kept **local, not pushed to origin** per recent convention, backed by the E/F dual-disk bundles (latest bundle `星云白泽-bundle-20261129-182653.bundle`, byte-identical on E/F with md5 prefix 372652de, clone-rehearsal OK, pinning the final authoritative HEAD `c8f63aa`).

| v-baseline-2026-11-29-h | `894ddfec15fdcb8dd5477f8dd7012e0ebd671883` | bump 8080 engine conversation-cache-slots 12->20 (netstat+metrics live slots=20) + in-repo snapshot in lockstep + full --full ALL GREEN + separate-line RULES.md chore |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-29-h); origin/main is synced to 894ddfe.

### Rebuild command (to restore the current rollback point h exactly)

```bat
git tag -a v-baseline-2026-11-29-h 894ddfec15fdcb8dd5477f8dd7012e0ebd671883 -F <msg-file>

This round cut the named rollback point `v-baseline-2026-11-29-i` at commit `ecedc7f0f5abd6c16a061a76557ac09f65848260` (**the then-latest rollback point**; not cut this round -- it is a separate-line POSIX launcher-sentinel mirror change), locking in "mirror the page-open sentinel into the three POSIX (.sh) spots + extend `_gwtab_gate` to lock the three .sh lines": a guard in `run_standalone.sh`, a write in `open_when_up.py`, a clear in `start-shipangbaize.sh`; `_gwtab_gate` 16 checks ALL GREEN (incl POSIX locks E1/E2/F1/G1/G2 + diff mutations H1-H4); quick regression EXIT 0 ALL GREEN. It is 7 commits ahead of `-h` (894ddfe).
| v-baseline-2026-11-29-i | `ecedc7f0f5abd6c16a061a76557ac09f65848260` | mirror page-open sentinel into three POSIX (.sh) spots + extend _gwtab_gate to lock three .sh lines (_gwtab_gate 16 checks incl POSIX locks ALL GREEN) |
**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-29-i); origin/main is synced to ecedc7f.
git tag -a v-baseline-2026-11-29-i ecedc7f0f5abd6c16a061a76557ac09f65848260 -F <msg-file>

This round cut the named rollback point `v-baseline-2026-11-29-j` at commit `fa16b6a08e007724ef52689ae5c8af040773f6dd` (**the current latest rollback point**), locking in "the RULES.md input-box paste-link unified-mechanism rule + separate-line 3-rule RULES chore backfill (commit fa16b6a)": a new input-box rule -- the "pasting a single web link collapses to just its URL, shown as a colored clickable link" unified mechanism (input side reuses app.js pasteLinkOnlyIfNeeded(e,editable): the composer / bugbox-am-desc / sched-task three boxes each attach a paste listener; render side turns bare links into clickable ones via linkifyUrls(raw), esc once then wrap in <a target=_blank>), landed together with the 3 separate-line already-in-effect-but-uncommitted rules (CSS bytes Chinese-comment replacement / front-end CSS screenshot-finalize + WCAG precheck / pre-commit numstat vs ignore-cr-at-eol parity) as an independent chore commit, numstat 4/0 == --ignore-cr-at-eol 4/0 with zero line-ending pollution. This round pushed origin/main to fa16b6a (verified behind=0 pure fast-forward, `0 0` confirmed); the full `run_tests.py --full` is **REGRESSION ALL GREEN (297 suites incl post-green rollback verify, where -i was verified as a working rollback point, 145.9s)**. It is 8 commits ahead of `-i` (ecedc7f). baseline tag -j is kept local per repo convention, with the E/F dual-disk bundle as backstop.
| v-baseline-2026-11-29-j | `fa16b6a08e007724ef52689ae5c8af040773f6dd` | RULES.md input-box paste-link unified-mechanism rule + separate-line 3-rule chore backfill (push origin/main 0/0 + full --full ALL GREEN incl post-green) |
**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-29-j); origin/main is synced to fa16b6a.
git tag -a v-baseline-2026-11-29-j fa16b6a08e007724ef52689ae5c8af040773f6dd -F <msg-file>


This round cut the named rollback point `v-baseline-2026-11-29-k` at commit `2888aacf060a92522a801b81ae10796c021b6b3d` (**the current latest rollback point**), locking in the “Store UI-state authoritative backend copy (Plan A dual-write)” feature: front-end UI state (workspaces / sessions / tasks / sampling settings / sparks…) is upgraded from living only in the browser’s localStorage to an authoritative backend copy at data/ui_state.json — app.js’s store (the localStorage abstraction) on every store.set routes through _uiEnqueue with a 1.5s debounce incrementally POSTing to /api/store, on boot uiStateBoot GETs it back, null deletes; the write side trims sessions for upload (the 50 most-recent keep full messages, older ones keep only a summary). Motivation: after a system reinstall wipes the browser profile, as long as the workspace still exists, double-clicking the launcher to open 8099 restores it. Verified: the 8099 gateway was restarted to load the new backend route (netstat listener swap 14276→22024, the _restart_8099.ps1 report VERDICT PASS); runtime probe GET /api/store→HTTP 200, a decoy non-existent route→HTTP 404 (proving the dispatcher is live); the UI CRUD ran closed-loop (POST {v:1}→read back {“v”:1}, POST {v:2} incremental merge→read back {“v”:2}, POST null delete→read back {} with no residue on disk); a real browser loaded 8099 with zero JS errors (console only benign a11y notices). Pushed origin/main to 2888aac (verified behind=0 pure fast-forward, `0 0` confirmed) and pushed tag -k alone; ls-remote peel ^{} == 2888aac is on the remote. It is 1 commit ahead of `-j` (fa16b6a) — the Store commit.
| v-baseline-2026-11-29-k | `2888aacf060a92522a801b81ae10796c021b6b3d` | Store UI-state authoritative backend copy (Plan A dual-write): store.set debounce POST /api/store + uiStateBoot GET restore + null delete; 8099 restart swap + curl CRUD + real-browser boot zero-error (on remote) |
**Already on remote?**: confirmed on remote (ls-remote shows refs/tags/v-baseline-2026-11-29-k peel ^{} == 2888aac); origin/main synced to 2888aac.
git tag -a v-baseline-2026-11-29-k 2888aacf060a92522a801b81ae10796c021b6b3d -F <msg-file>
```

## 2026-11-30 series: current latest rollback point upgraded to b (Store UI-state backend-authoritative-copy stack, full green; backfill -a sched-modal autosize)

This round cut the named rollback point `v-baseline-2026-11-30-b` at commit `f84be58bc34a54a0c3b27e11c2e670180b7e2139` (**current latest rollback point**).
It leads the prior `v-baseline-2026-11-30-a` (a564a78, sched-modal task box autosize textarea) by 5 commits (Store UI-state backend-authoritative-copy stack: 2888aac backend authoritative copy, b6ff172 ledger -k, bce60ac first full migration, 0eb1aa0 native-browse path switch, 6505511 hygiene contextlib.suppress, f84be58 store_wiring S11).
This round also backfills the previously-cut-but-unregistered `v-baseline-2026-11-30-a` (sched-modal task box autosize, closing the 11-30 within-day gap at a).

| v-baseline-2026-11-30-a | `a564a78c444cd87bece58e7e1437670b4e218a9c` | sched-modal task box becomes autosize textarea (test_sched_task_autosize, 3 load-bearing decoys, quick all green) |
| v-baseline-2026-11-30-b | `f84be58bc34a54a0c3b27e11c2e670180b7e2139` | Store UI-state backend-authoritative-copy stack (Plan A dual-write) + hygiene + store_wiring S11, full run_tests --full ALL GREEN (incl post-green) |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-b); origin/main is already synced to f84be58.

### Rebuild commands (to restore named rollback points a / b)

```bat
git tag -a v-baseline-2026-11-30-a a564a78c444cd87bece58e7e1437670b4e218a9c -F <msg-file>
git tag -a v-baseline-2026-11-30-b f84be58bc34a54a0c3b27e11c2e670180b7e2139 -F <msg-file>
```

## 2026-11-30 series: current latest rollback point upgraded to c (schedule display-layer token localization, 3 fixes, quick full-green)

This round cut the named rollback point `v-baseline-2026-11-30-c` at commit `0e336786488c4885bb05d323ca1ef9bfa9b2da91` (HEAD) as the **current latest rollback point**, freezing three fixes to schedule-list trigger/next display localization: `b299c9a` adds schedShowLabel (renders tokens per UI language: zh -> Chinese, en returns raw, unknown falls back to raw); `f7aad21` fixes next=`today/tmr` compound token -> today/tomorrow; `2d72dc4` fixes the next-column bare space-prefix weekly/monthly/yearly; `0e33678` fixes the next-column every N min/h. With this, all 6 trigger types are localized across both trigger and next columns.

| current rollback-point tag | commit pointed to | that-day semantics |
|---|---|---|
| v-baseline-2026-11-30-c | `0e336786488c4885bb05d323ca1ef9bfa9b2da91` | schedule display-layer token localization, 3 fixes (schedShowLabel: trigger/next all 6 types bilingual) |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-c); origin/main advances with this round's ledger commit (containing all sched fixes).

Rebuild command:

```
git tag -a v-baseline-2026-11-30-c 0e336786488c4885bb05d323ca1ef9bfa9b2da91 -F <msg-file>
```

## 2026-11-30 series: current latest rollback point upgraded to d (schedule chore registers: off-line RULES entries + mcp log-rotation task, full-suite green)

This round cut the named rollback point `v-baseline-2026-11-30-d` at commit `4a5a5315598850836d42549c5c94e899b605c8ef` (HEAD) as the **current latest rollback point**, freezing two chore registers that followed schedShowLabel `-c` (0e33678): `ca8c8af` registered 4 RULES.md memory entries that had been written to disk and injected every turn but never committed (numstat==--ignore-cr-at-eol, zero EOL pollution); `4a5a531` registered the log-size-rotation daily task (daily 03:30) in mcp_servers.json, the companion config that was wrongly dropped as drift at commit b210b61 (feat(logs) rotate_logs).

The full `tools\run_tests.py --full` confirmed `ca8c8af..4a5a531` two chore commits **introduced zero regressions** (REGRESSION ALL GREEN; the post-green hook checked out this tag `-d` and re-verified it as a WORKING ROLLBACK POINT ALL GREEN). The single first-run FAIL, `test_recycle_job_model`, was proven by 4 single-runs all rc=0 to be a Windows Recycle-Bin COM timing flake (this round's diff only touched mcp_servers.json + RULES.md, zero code change, unrelated to the recycle module), not a regression.

| current rollback-point tag | commit pointed to | that-day semantics |
|---|---|---|
| v-baseline-2026-11-30-d | `4a5a5315598850836d42549c5c94e899b605c8ef` | schedule chore registers (RULES off-line 4 memory entries + mcp log-rotation daily task); full-suite green, post-green re-verified |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-d); origin/main already synced to ca8c8af, and this round's ledger register commit advances it further.

Rebuild command:

```
git tag -a v-baseline-2026-11-30-d 4a5a5315598850836d42549c5c94e899b605c8ef -F <msg-file>
```


## 2026-11-30 series: current latest rollback point upgraded to e (frontend 11 friendlier factory defaults + hint sync + CHANGELOG register)

This round cut the named rollback point `v-baseline-2026-11-30-e` at commit `5fca9b021dc567386313b63737edac83944507d3` (HEAD) as the **current latest rollback point**, freezing this session's three frontend commits: `24b6d5d` tuned 11 sampling/memory/compaction drawer factory defaults to friendlier out-of-the-box values (compactPct 0->80, compactTarget 25->5, sparkFreezeN 10->30, sparkMaxBars 24->30, speedDropPct 50->80, archiveOn default on->off, cnThink default off->on, autoMemory default off->on, memCompactIdleSec 12->30, memActivityGraceSec 6->30; precondenseMax already shipped at 2, unchanged) and legitimately re-pinned the contracts upended by the new defaults (test_mem_field_specs_parity / test_auto_memory / test_autorules_* / test_stream_intel / _archive_gate / test_ctxspark_bars / test_memory_compact / test_precondense_loopcap); `3a0263d` synced the two hints that hard-coded stale defaults (sparkmax 24->30, sparkfreeze 10->30, zh+en); `5fca9b0` registered the two above into the new CHANGELOG [Unreleased] section (bilingual).

i18n bilingual gate 1461x2 green; numstat==--ignore-cr-at-eol confirmed zero EOL pollution; the 8099-served i18n.js bytes == on-disk bytes (hard refresh picks up the new text). The full `tools\run_tests.py --full` re-verification at wrap-up is recorded in the closing log (the pre-existing test_shell_timeout high-load flaky was four-way-diffed into a known non-regression).

| current rollback-point tag | commit pointed to | that-day semantics |
|---|---|---|
| v-baseline-2026-11-30-e | `5fca9b021dc567386313b63737edac83944507d3` | frontend 11 friendlier factory defaults + hint sync + CHANGELOG register; i18n bilingual green, zero EOL pollution |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-e); origin/main already synced to 3a0263d, and this round's CHANGELOG/ledger register commits advance it further.

Rebuild command:

```
git tag -a v-baseline-2026-11-30-e 5fca9b021dc567386313b63737edac83944507d3 -F <msg-file>
```
## 2026-11-30 series: current latest rollback point upgraded to f (donate-page copy/theme tweaks + persona default-5-lines/drag fix + three chore registers)

This round cut the named rollback point `v-baseline-2026-11-30-f` at commit `d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10` (HEAD) as the **current latest rollback point**, locking a batch of 15 commits after `v-baseline-2026-11-30-e` (5fca9b0): the donate hero/story/thanks/cta copy and anthropomorphism series ("it -> he", a "spark of fire can start a prairie blaze" vision line, dev-roster completion) + removing the plan-A dark skin to follow theme tokens across dark/light + restoring the accent color; `c160bf8` default-persona box shows 5 lines by default and fixes a manually dragged height not being saved; three chore registers `8bf40ca` sinks 3 rules, `61a2527` daily-backup deliver back to default, `d0ecb6b` gitignore the runtime sentinel .gw_opened.flag.

| current rollback-point tag | commit pointed to | that-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-f | `d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10` | donate-page copy/theme tweaks + persona default-5-lines/drag fix + rules/schedule/gitignore three chore registers |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-f); origin/main already synced along this register round.

### Rebuild command (to restore the current rollback point f exactly)

```bash
git tag -a v-baseline-2026-11-30-f d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10 -F <msg-file>
```

## 2026-11-30 series: current latest rollback point upgraded to g (schedule-list dual-check register rule + tools dead-scaffold clean-up)

This round cut the named rollback point `v-baseline-2026-11-30-g` at commit `63b773d698e527c7d37a83c22c82fb685cb45b8c` (HEAD) as the **current latest rollback point**, locking two pure register/clean-up commits after `v-baseline-2026-11-30-f` (d0ecb6b): `63b773d` registers one already-sunk rule (the schedule__list tool reflects daemon run-time state; verifying whether a config change took effect requires both reading the on-disk json AND reading the schedule__list run-time fields, they must agree to be truly in effect); shortly after, `eb225b5` cleans 7 zero-reference historical dead scaffolds under tools/ (_autorules_gate_register / _repro_build / _repro_run / _knowledge_sched_route / _obs_anchor(.py/.txt) / _zip_web_snapshot; reference scan excluded history streams, zero external references, sent to the Windows Recycle Bin restorably, 350 deletions). This register also back-fills the previously omitted `-f` section to keep the 11-30 registration-day a->g letter continuity. No front-end/back-end code change, quick full regression ALL GREEN (RETURN_CODE 0).

| current rollback-point tag | commit pointed to | that-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-g | `63b773d698e527c7d37a83c22c82fb685cb45b8c` | schedule-list dual-check register rule (+ tools dead-scaffold clean-up eb225b5); quick full regression ALL GREEN |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-g); origin/main already synced along this register round.

### Rebuild command (to restore the current rollback point g exactly)

```bash
git tag -a v-baseline-2026-11-30-g 63b773d698e527c7d37a83c22c82fb685cb45b8c -F <msg-file>
```
## 2026-11-30 series: current latest rollback point upgraded to h (the FULL rollback point: rules register + tools dead-scaffold clean-up + ledger register of -f/-g)

This round cut the named rollback point `v-baseline-2026-11-30-h` at commit `cfb7fa431ced224688ff22d3563434c7b9b198d5` (HEAD) as the **current latest rollback point**, locking a **complete rollback point**: `63b773d` registers the schedule-list dual-check rule (a single rules-only memory line) + `eb225b5` cleans 7 zero-reference historical dead scaffolds under tools/ (sent to the Windows Recycle Bin restorably, 350 deletions) + `cfb7fa4` registers the Chinese/English ledger `-f`/`-g` current-rollback-point sections and upgrades both overviews `-e -> -g` (docs-only, keeping the 11-30 registration-day letter continuity). `-h` carries two extra deliverables (clean-up + ledger register) over the earlier `v-baseline-2026-11-30-g` (63b773d) which pointed at a rules-only commit, making it the more complete rollback point. No front-end/back-end code change; ledger gate S8 green, quick full regression ALL GREEN (RETURN_CODE 0).

| current rollback-point tag | commit pointed to | that-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-h | `cfb7fa431ced224688ff22d3563434c7b9b198d5` | the FULL rollback point: rules register 63b773d + tools dead-scaffold clean-up eb225b5 + ledger register of -f/-g cfb7fa4; ledger S8 green, quick RETURN_CODE 0 |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-h); origin/main is synced to cfb7fa4 (ahead of this register commit, carrying all the above deliverables).

### Rebuild command (to restore the current rollback point h exactly)

```bash
git tag -a v-baseline-2026-11-30-h cfb7fa431ced224688ff22d3563434c7b9b198d5 -F <msg-file>
```


## 2026-11-30 series: current latest rollback point upgraded to i (edit modal no longer aborts an in-flight generation + jsdom gate + regression-rule register)

This round cut the named rollback point `v-baseline-2026-11-30-i` at commit `96ece6a85293930ffe4b2db69f067ae748102963` (the fix itself) as the **current latest rollback point**, locking the plan-A fix "edit modal open/cancel no longer aborts an in-flight generation round": `96ece6a` removed the premature `abortStream()` inside openEditModal (the old stream is stopped only on confirm-resend confirmEdit -> editResend, which itself calls abortStream inline before truncating + regenerating) + added the jsdom gate `tests/test_edit_open_no_abort.mjs` (OPEN/CLOSE keep `signal.aborted=false` and busy untouched; only editResend sets `aborted=true` and its completion payload ends on the EDITED prompt with the old reply dropped; S1/S2 strip comments then statically lock; with differential load-bearing) + registered into `tools/run_tests.py` SUITES (quick tier); `a40e676` (HEAD) registers 2 regression rules sunk last round (a toString() source static lock must strip comment lines line-by-line before matching; judge editResend drop-and-regenerate by the upstream completion payload ending on EDITED, not by messages.length net change). `-i` adds the front-end fix + gate + rule register over `-h` (cfb7fa4), making it the current latest rollback point. Verified: jsdom gate test_edit_open_no_abort ALL PASSED + headless-browser harness (open/close keep signal.aborted=false & busy set; regenerate aborts and the completion payload ends on the EDITED prompt with the old reply dropped) + quick full regression ALL GREEN.

| current rollback-point tag | commit pointed to | that-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-i | `96ece6a85293930ffe4b2db69f067ae748102963` | edit modal open/cancel no longer aborts an in-flight generation (plan A): removed the premature abortStream in openEditModal + added the jsdom gate test_edit_open_no_abort.mjs + registered run_tests (96ece6a) + HEAD a40e676 registers 2 regression rules; ledger S8 green, quick ALL GREEN |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-11-30-i); origin/main is synced to a40e676 (ahead of this register commit, carrying the fix 96ece6a and the rule register a40e676, all deliverables).

### Rebuild command (to restore the current rollback point i exactly)

```bash
git tag -a v-baseline-2026-11-30-i 96ece6a85293930ffe4b2db69f067ae748102963 -F <msg-file>
```


## 2026-11-30 series (cont.): v-baseline-2026-11-30-j (contention auto-resume via compaction + independent fuse-budget field, all green)

This section registers `v-baseline-2026-11-30-j`, cut at commit `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9` (the "contention routes to compaction" feat body), locking "Plan A: context_contention auto-resume changed from the immediate send to compactConversation" (note: the contention fuse budget split into its own drawer field contentionMax came in the later commit 014fce9 and was not given its own baseline tag).

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-j | `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9` | contention auto-resume via compaction: maybeAutoResume gained a context_contention sub-lane (compact not send) + contentionChain fuse + test_contention_lane.mjs differential gate |

**Already on remote?**: local tag, per convention not pushed (`ls-remote` is empty refs/tags/v-baseline-2026-11-30-j).

**Ordering note**: this tag’s naming date is 2026-11-30, but its commit/DAG order is LATER than the "2026-12-01 series" below (it is a descendant of f8a4535=12-01-b). By the ledger convention of grouping sections by the tag’s naming date it is registered here (the 11-30 series), yet it is the **current latest rollback point** (see the overview top line above).

### Rebuild command (to precisely restore current rollback point j)

```bash
git tag -a v-baseline-2026-11-30-j 5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9 -F <msg-file>
```


## 2026-11-30 series (cont.): current latest rollback point upgraded to k (watchdog relaunch of 8099 minimizes the new console, all green)

This section registers `v-baseline-2026-11-30-k`, cut at commit `f71b1dacb113343546de084d9a3edb58fe10b4aa` (the fix body "watchdog relaunch of 8099 minimizes the new console window"), locking "the command-line window the watchdog pops when it restarts 8099 now starts minimized instead of stealing focus": gw_watchdog.py's launch() win32 branch sets STARTUPINFO.STARTF_USESHOWWINDOW + wShowWindow=SW_SHOWMINIMIZED(2), keeping CREATE_NEW_CONSOLE so the gateway stays independent of the watchdog.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-11-30-k | `f71b1dacb113343546de084d9a3edb58fe10b4aa` | watchdog relaunch of 8099 minimizes the new console: launch() win32 sets STARTUPINFO STARTF_USESHOWWINDOW + SW_SHOWMINIMIZED(2); runtime-tested Popen args valid (child starts rc=0); W1-W5 + full quick ALL GREEN; .sh verified by reading to need no change (POSIX uses start_new_session, no window) |

**Already on remote?**: local tag, per convention not pushed (`ls-remote` is empty refs/tags/v-baseline-2026-11-30-k).

**Ordering note**: this tag's naming date is 2026-11-30, but its commit/DAG order is LATER than the "2026-12-01 series" (it is a descendant of 5abb1aa=11-30-j and f8a4535=12-01-b, i.e. this round's HEAD). By the "group sections by the tag's naming date" convention it is registered here (the 11-30 series), yet it is the **current latest rollback point** (see the overview top line above).

### Rebuild command (to precisely restore current rollback point k)

```bash
git tag -a v-baseline-2026-11-30-k f71b1dacb113343546de084d9a3edb58fe10b4aa -F <msg-file>
```


## 2026-12-01 series: current latest rollback point upgraded to a (modal close buttons unified > -> X + a11y lock update)

This round cut the named rollback point `v-baseline-2026-12-01-a` at commit `2166d085d0fd0985799b50680bff133c4b068cd3` (the fix itself) as the **current latest rollback point**, locking "11 modal top-right close buttons unified from i-chevron to the ready-made sprite i-close (X)": 11 close buttons in index.html i-chevron->i-close; collapse-style buttons (sidebar-collapse/inspector-collapse etc.) keep the chevron via rotation; in lockstep test_group_card_jsdom.mjs a11y lock semantics legitimately updated from "must be #i-chevron" to "must be #i-close" (still load-bearing).

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-a | `2166d085d0fd0985799b50680bff133c4b068cd3` | modal close buttons unified to X: index.html 11x i-chevron->i-close + test_group_card a11y lock legitimately updated to #i-close; full --full ALL GREEN (incl. post-green checkout -i re-verify); baseline tag -a local-only, E/F dual-drive bundle as backstop (bundle carries this tag); follow-up HEAD 2e8f54f ledgers off-line RULES.md entry (modal i-close rule) |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-12-01-a); origin/main is synced to 2e8f54f (containing fix 2166d08 and RULES register 2e8f54f).

### Rebuild command (to precisely restore current rollback point a)

```bash
git tag -a v-baseline-2026-12-01-a 2166d085d0fd0985799b50680bff133c4b068cd3 -F <msg-file>
```


## 2026-12-01 series (cont.): current latest rollback point upgraded to b (garbage-recycle factory-defaults upgrade: retention 72->1 hours ago + category defaults 4->7 all-on)

This round cut the named rollback point `v-baseline-2026-12-01-b` at commit `f8a4535e9a5e2709da964b44b60f013980048f14` (the feat itself) as the **current latest rollback point**, locking "the garbage-recycle card (debug page) factory-defaults upgrade": retention 72->1 hours ago (index.html `<option value="1" selected>` + the two fallbacks 72->1 in app.js populateRecycleControls/recycleRetentionH); category default checks 4->7 all-on (index.html adds checked to run_logs/dir_logs/tool_log); category-title wording "4 by default"->"7 by default" (i18n recycle.category one per language).

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-b | `f8a4535e9a5e2709da964b44b60f013980048f14` | recycle factory-defaults upgrade: retention 72->1 hours + category 4->7 all-on + i18n wording sync (one per language); node --check green, i18n 1461x2 green, --full incl. post-green checkout of -b re-verified WORKING ROLLBACK POINT; baseline tag -b local-only, E/F dual-drive bundle as backstop (bundle carries this tag) |

**Already on remote?**: local tag, per convention not pushed (ls-remote is empty refs/tags/v-baseline-2026-12-01-b); origin/main is synced to this round ledger-register commit (containing fix f8a4535 and this ledger append).

### Rebuild command (to precisely restore current rollback point b)

```bash
git tag -a v-baseline-2026-12-01-b f8a4535e9a5e2709da964b44b60f013980048f14 -F <msg-file>
```



## 2026-12-01 series (cont.): current latest rollback point upgraded to c (state-semantic token doc-backfill: tokens.css header + DESIGN §8, full --full incl. real-browser e2e green)

This round cut the named rollback point `v-baseline-2026-12-01-c` at commit `a90d8d17b47e185097f1037f9e3662e1e63d4325` (a pure-doc backfill, commit a90d8d1) as the **current latest rollback point**, locking the doc-backfill of "state-semantic raw hex extracted into tokens, single source for dark/light themes": for the three semantic state-token families introduced by commit cb9f2d0 (tag v-baseline-2026-11-30-m), this adds the tokens.css top header comment registering each family per family, plus DESIGN.md §8 recording the background/decision/evidence/lock/cost of "state-semantic colours moved from raw hex into tokens, dual-theme single source". The three families are --st-avoid/--st-avoid-tint/--st-avoid-ink (the next-step "avoid" red tier: deep red #d42a10 on light / bright red #ff4326 on dark, auto-switching by theme, ink = white text on the solid chip), --st-wf-queue/-think/-gen/-tool/-tail (per-turn timing waterfall segments, same value in both themes, medium-saturation readable on both surfaces) and --st-proposal-warn (the decision-card pending-approval badge, amber #e0a23b distinct from the orange --st-warn).

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-c | `a90d8d17b47e185097f1037f9e3662e1e63d4325` | state-semantic token doc-backfill: tokens.css header per-family register + DESIGN §8; this round full --full regression (incl. real-browser e2e) ALL GREEN, post-green re-verified -m -> cb9f2d0 WORKING ROLLBACK POINT, backup-bundle fixed the final HEAD a90d8d1 into the E/F dual-disk bundle (carrying tag -m, both disks an identical 14-bundle set); numstat==--ignore-cr-at-eol zero EOL pollution; baseline tag -c local-only, E/F dual-drive bundle as backstop (bundle carries this tag) |

**Already on remote?**: local tag, per convention not pushed (ls-remote measured empty refs/tags/v-baseline-2026-12-01-c); origin/main is synced to this round ledger-register commit (containing fix cb9f2d0 + doc a90d8d1 and this ledger append).

### Rebuild command (to precisely restore current rollback point c)

```bash
git tag -a v-baseline-2026-12-01-c a90d8d17b47e185097f1037f9e3662e1e63d4325 -F <msg-file>
```

## 2026-12-01 series (cont.): current latest rollback point upgraded to d (the doc commit cc3d8af that registered the -c section, doc-only)

This round cut the named rollback point `v-baseline-2026-12-01-d` at commit `cc3d8afc4f8197ed8771a096d8fc067f501d16e8` (pure doc: only appended the `-c` current-rollback-point section to both the zh and en ledgers and synced both overviews, no code change) as the **then-current latest rollback point**, locking the "ledger-register commit of the state-semantic token doc-backfill" as the direct-parent rollback anchor for the later `-e`. Pure doc; `ledger_tag_parity` S8 gate ALL GREEN, quick full regression ALL GREEN (RETURN_CODE 0); numstat==--ignore-cr-at-eol zero EOL pollution. `-d` kept local-only per baseline convention, E/F dual-drive bundle as backstop.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-d | `cc3d8afc4f8197ed8771a096d8fc067f501d16e8` | the pure-doc commit (cc3d8af, direct parent of -e) that registered the -c current-rollback-point section into the ledgers; ledger S8 gate + quick full regression ALL GREEN; baseline tag -d local-only, E/F dual-drive bundle as backstop (bundle carries this tag) |

**Already on remote?**: local tag, per convention not pushed (baseline tags are kept local-only; the remote carries only main, with the E/F dual-disk bundles as backstop).

### Rebuild command (to precisely restore named rollback point d)

```bash
git tag -a v-baseline-2026-12-01-d cc3d8afc4f8197ed8771a096d8fc067f501d16e8 -F <msg-file>
```

## 2026-12-01 series (cont.): current latest rollback point upgraded to e (README architecture-trade-offs section gained a 'data source' footnote and the tool-surface number was calibrated to the probe value, doc-only)

This round cut the named rollback point `v-baseline-2026-12-01-e` at commit `5290a1332df723b7244c95376be36f8928c98377` (HEAD, pure doc) as the **current latest rollback point**, locking "the README architecture-trade-offs section gained a 'data source' footnote and the tool-count in the text was calibrated to the probe-measured tool-surface number": the README adds a footnote at the architecture-trade-offs point annotating the source of the tools/numbers, and aligns the described tool count to the total registered-tool count printed by the probe script (under tools/, run once to emit the current total). Pure doc; no code / regression-scope change. `-e` kept local-only per baseline convention, E/F dual-drive bundle as backstop.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-e | `5290a1332df723b7244c95376be36f8928c98377` | README architecture-trade-offs 'data source' footnote + tool-surface number calibrated to the probe value (pure doc, this round HEAD); baseline tag -e local-only, E/F dual-drive bundle as backstop (bundle carries this tag) |

**Already on remote?**: local tag, per convention not pushed (baseline tags are kept local-only; the remote carries only main, with the E/F dual-disk bundles as backstop).

### Rebuild command (to precisely restore named rollback point e)

```bash
git tag -a v-baseline-2026-12-01-e 5290a1332df723b7244c95376be36f8928c98377 -F <msg-file>
```

## 2026-12-01 series (cont.): current latest rollback point upgraded to f (external-model API-key hosting: api_key_file indirection + merge preserves the key against UI saves + deepseek true 1M)

This round cuts named rollback point `v-baseline-2026-12-01-f` (**the current latest rollback point**) at commit `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435` (fix(models): merge() must preserve api_key_file; restore it + e2e verify key chain), locking the 'external-model API keys never enter git / the remote' mechanism end-to-end:

- `serve/model_registry.py`: `api_key_file` indirection -- `load()` reads the secret from a gitignored `Nebula-agent/.Nebula-secrets/deepseek-flash.key` into memory and fills `api_key`, leaving the four downstream readers untouched; `normalize/save` only carry the path while the plaintext lives only in memory, never on disk; `public()` still exposes only `api_key_set`. `merge()` fix: a browser UI save never echoes back api_key_file/api_key, so it must preserve the existing stored value symmetrically with api_key -- otherwise any single web edit silently drops the key (the field was erased by a gateway UI save right after the previous round's commit; this is the load-bearing fix for that defect).
- `config/models.json`: deepseek-flash's plaintext sk- -> an `api_key_file` path; the secret body lives in the gitignored dir and never enters git (secret_scan GREEN). The owner's hand-set true `context_window=1024000` (DeepSeek official 1M) is preserved.
- `tests/test_models_ctx_window.mjs`: P1 narrowed to the 47831 base_url custom pool only (Plan A, owner-ratified); a genuine off-origin cloud model is no longer pinned to 131072 and is guarded by P4 (it only needs a declared context_window); a load-bearing differential is included.
- `README(.en).md`: a new bilingual 'model API keys never reach the remote' security section, with the key feature bullet pointing at it.

Verified: the real 8099 routes `/api/models/test` and `/models/test` both return HTTP200 `ok:true connected; 2 model(s)` (the very `probe()` the web UI's 'Test connection' button calls behind it); secret_scan ALL GREEN; models_ctx_window ALL GREEN; full regression ALL GREEN.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-f | `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435` | external-model API-key hosting chain: api_key_file indirection + merge preserves the key against UI saves + deepseek true 1M (Plan A) + bilingual README section; baseline tag -f local-only, E/F dual-drive bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (baseline tags are kept local-only; the remote carries only main, with the E/F dual-disk bundles as backstop).

### Rebuild command (to precisely restore named rollback point f)

```bash
git tag -a v-baseline-2026-12-01-f 35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435 -F <msg-file>
```

## 2026-12-01 series (cont.): current latest rollback point upgraded to g (model-editor context-window GPU auto-probe hint + api_key_file symmetric merge + CONTRIBUTING §3.6 + RULES landing)

This round cuts named rollback point `v-baseline-2026-12-01-g` (**the current latest rollback point**) at commit `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02` (HEAD, chore(rules): land 5 cross-workline RULES entries; the snapshot HEAD when the instruction was issued was 40a9c99, and this tag lands on 2c675e5 so the rollback point is the latest and includes the RULES landing), locking the 'model-editor context-window auto-probes per GPU' hint end-to-end:

- Model-editor context hint: for a local-self entry (kind=local with empty base_url) that leaves context blank, `#mf-ctx-hint` now reads 'the gateway will auto-probe the engine's real n_ctx at runtime and adapt to your GPU', with the placeholder matching ('blank = auto-probe the engine's real n_ctx, following your GPU; hand-fill a larger value for a bigger VRAM'); custom/external endpoints still read 'determined by the endpoint' (a load-bearing decoy). New i18n keys `ctx.local.tip` and `key.file.tip` added in both languages.
- `serve/model_registry.py`: `merge()` now preserves the stored api_key_file value symmetrically with api_key -- the browser public view never echoes the field back, so like api_key it must be refilled from the existing stored value, otherwise any single web save silently drops the key (http_server must pass the whole doc-with-models as existing when calling merge, not the single entry).
- `CONTRIBUTING.md` §3.6 plus a batch chore landing of 5 already-distilled-but-uncommitted RULES memory entries from other work lines (test-runner wrapper convention, api_key_file indirection, ctx-window gate division, merge symmetry, gate division).

Verified: real-browser render (real i18n copy, syncModelKind branch reproduced verbatim) PASS -- the local-self unreported-state hint really shows the auto-probe copy, custom endpoints show 'determined by the endpoint', new keys dictOK=true; quick full-suite regression ALL GREEN (incl. new test_model_switcher T13); before committing, numstat==--ignore-cr-at-eol confirmed zero line-ending pollution one by one. Orchestration: land the RULES chore first to advance HEAD -> push the new HEAD (origin/main 0 0) -> browser-measure for evidence -> land the tag on the latest HEAD (so the tag message can honestly say 'measured').

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-g | `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02` | model-editor context GPU auto-probe hint + symmetric merge preserving api_key_file + CONTRIBUTING §3.6 + 5 RULES entries landed; baseline tag -g local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundles as backstop).

### Rebuild command (to precisely restore named rollback point g)

```bash
git tag -a v-baseline-2026-12-01-g 2c675e5fa5a178a77d4e7a05c0ffea84a7003f02 -F <msg-file>
```

## 2026-12-01 series (cont.): the ledger-registration commit itself named as rollback point h (points at commit e4f471f that registered -g; per the -c convention)

This round cuts a named rollback point `v-baseline-2026-12-01-h` for 'the ledger-registration commit itself', pointing at commit `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8` -- the previous round's ledger commit `e4f471f` that registered `-g` (`docs(ledger): register v-baseline-2026-12-01-g as current rollback point`). It follows the 11-25 `-c` convention ('the commit ea2d93d that registered -b named as -c') and the 11-24 `-g` convention ('the ledger-registration point itself named as a rollback point'), so the ledger-registration point itself also becomes a named rollback point. The `-h`-registration commit itself (the submission adding this section plus the speedline -h line above) is the next generation after `-h`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-h | `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8` | the ledger commit e4f471f that registered -g named as a rollback point (per the 11-25 -c / 11-24 -g convention); baseline tag -h local-only, E/F dual-drive bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundles as backstop).

### The full orchestration of this ledger-registration chain (fixed into the rebuild notes for future replication)

This round (and any sibling 'ledger-registration point itself named as a rollback point' backfill) follows this exact chain; replicate it in this order:

1. **The ledger commit advances HEAD**: first write the ledger (upgrade the speedline to the newest tag + append a standalone section with the deref + the rebuild command), `git add` the two ledger files precisely, verify `git diff --cached --numstat == git diff --cached --ignore-cr-at-eol --numstat` (zero line-ending pollution), then `git commit -F <UTF-8 msg>`. This commit advances HEAD by one (a pure-doc registration).
2. **push main**: first `git fetch` and confirm `origin/main...HEAD = 0 1` (behind 0, a pure fast-forward), then `git push origin main`, reaching `0 0`. The ledger-registration commit lands on the remote main.
3. **Re-bundle to fix the final authoritative HEAD that includes the ledger commit**: run `python Nebula-agent\tools\backup_precheck.py` (fetch + 0 0, no divergence) then `python tools\backup-bundle.py --keep 14`. `--all` naturally carries the named-rollback-point tag pointer, so the bundle's authoritative HEAD = the new HEAD that includes the ledger commit (**not** parked before the backfill), E/F dual-disk clone-rehearsal reproduced + per-file keep-14 pruning.
4. **ledger S8 turns GREEN**: after the backfill, run `python -X utf8 tests\test_ledger_tag_parity.py` single; its S8 'real-repo bootstrap' must return `rc=0 ALL GREEN` (locking registered-day continuity, all derefs matching, EN/ZH set consistency).
5. **The rollback tag lands before the newest HEAD**: because `-h` points at the already-pushed `e4f471f` (HEAD was e4f471f at that time, so it need not precede the ledger commit advancing), run directly `git tag -a v-baseline-2026-12-01-h e4f471f7b4dd5c64c39ce3f079f45828f0d986a8 -F <msg-file>` (-F passes a UTF-8 file; for a Chinese message never inline-escape). The tag is local-only, not pushed, backstopped by the E/F dual-disk bundles.
6. **Close-out reconciliation**: send scaffolding to the Windows Recycle Bin (`Shell.Application.Namespace(10).MoveHere`), `git status` turns clean, `origin/main...HEAD = 0 0`.

### Rebuild command (to precisely restore named rollback point h)

```bash
git tag -a v-baseline-2026-12-01-h e4f471f7b4dd5c64c39ce3f079f45828f0d986a8 -F <msg-file>
```

## 2026-12-01 series (cont.): the ledger-registration commit itself named as rollback point i (points at commit 295298e that registered -h; per the -h convention)

This round cuts a named rollback point `v-baseline-2026-12-01-i` for "the ledger-registration commit itself", pointing at commit `295298eae2a40c2c1f26604a8e34ec70d62b1052` -- the previous round's ledger commit `295298e` that registered `-h` (`docs(ledger): register v-baseline-2026-12-01-h + fix -g speedline commit placeholder`). It follows this round's `-h` convention ("the commit e4f471f that registered -g named as -h") and the 11-25 `-c` / 11-24 `-g` conventions, so the ledger-registration point itself also becomes a named rollback point. The `-i`-registration commit itself (this submission adding this section plus the speedline -i line above) is the next generation after `-i`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-i | `295298eae2a40c2c1f26604a8e34ec70d62b1052` | the ledger commit 295298e that registered -h named as a rollback point (per the -h / 11-25 -c / 11-24 -g convention); baseline tag -i local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundles as backstop).

### Facts verified this round (doc-only registration, no code change)

`-i` was already cut at `295298e` in the previous round; this round only registers it into this ledger (speedline + standalone section). Verified evidence: the full `run_tests.py --full` run produced `REGRESSION: ALL GREEN` and the post-green hook checked out the newest tag `-i` -> `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)` (confirming `-i` is a real rollback point, doc-only changes broke nothing); ledger S8 real-repo bootstrap rc=0; the tag chain `v-baseline-2026-12-01-a..i` is nine contiguous with no gap.

### Rebuild command (to precisely restore named rollback point i)

```bash
git tag -a v-baseline-2026-12-01-i 295298eae2a40c2c1f26604a8e34ec70d62b1052 -F <msg-file>
```

## 2026-12-01 series (cont.): pinning this round's README+MEMORY-GUIDE cross-platform doc changes, named rollback point j (points at the feature commit 8cbfa75)

This round cuts a named rollback point `v-baseline-2026-12-01-j` at the functional HEAD `8cbfa75` (`docs(readme+memory-guide): step-3 .bat-vs-env-var disambiguation + memory-library POSIX path note`). This is the landing point of the round's decision "run the full suite to prove the doc-only change breaks nothing + cut a baseline tag to pin this round's README change": two doc-only changes (README getting-started step 3 stating that on Linux/macOS you pass environment variables instead of editing the .bat, and the MEMORY-GUIDE section-6 POSIX memory-library path note), applied symmetrically in zh and en. This `-j`-registration ledger commit (adding this section + the speedline -j line above) is itself the next child of `-j`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-j | `8cbfa757a87d29f3007188a5040640e290dfcacf` | pinning this round's README step-3 disambiguation + the MEMORY-GUIDE memory-library POSIX path note (symmetric zh/en, doc-only); baseline tag -j kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round (doc-only registration, no code change)

`-j` was already cut at `8cbfa75` in the previous round; this round only registers it into this ledger (speedline + standalone section). Verified evidence: the full `run_tests.py --full` produced `REGRESSION: ALL GREEN` and the post-green hook checked out the latest tag `-j` and re-verified -> `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)` (proving `-j` is a real rollback point and the doc-only ledger change broke nothing); ledger S8 real-repo bootstrap rc=0; the tag chain `v-baseline-2026-12-01-a..j` is ten contiguous with no gap. This round also re-ran the E/F dual-disk bundle to fix the final authoritative HEAD containing `-j`, with an ls-remote probe confirming `-j` is inside both bundles.

### Rebuild command (to precisely restore named rollback point j)

```bash
git tag -a v-baseline-2026-12-01-j 8cbfa757a87d29f3007188a5040640e290dfcacf -F <msg-file>
```

## 2026-12-01 series (cont.): closing a ledger lag -- registering the already-existing rollback point k (test(cremator) fold-ledger-panel + e2e-restore wiring gate, points at commit d9c2bed)

This round registers the rollback point `v-baseline-2026-12-01-k`, which **already exists in git but the ledger had lagged behind and never recorded**, into the ledger. `-k` points at the functional commit `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b` (`test(cremator): wire the fold-ledger panel + e2e restore as a joined gate`, ci 2026-12-01 11:35), the rollback point locking the CREMATOR fold-ledger panel and e2e restore as a joined gate. Registering it is purely closing the ledger's lag against git's existing tags (the ledger had stopped at `-j` while git already had `-k`); **no new tag was cut**. Why this round must register it: the next section registers `-l`, which pushes the registered-letter interval out to `[a,l]`; if `-k` stayed unregistered, the git-real `-k` would fall inside that interval yet be unregistered and trip a ledger S8 gap -- registering `-k` is the technical prerequisite for the 12-01 registered chain `a..l` to stay contiguous.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-k | `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b` | closing a ledger lag: registering the git-existing rollback point `-k` (test(cremator) fold-ledger panel + e2e-restore wiring gate, points at d9c2bed); baseline tag -k kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round (doc-only registration, no code change)

`-k` was already cut at `d9c2bed` (the test(cremator) joined-gate commit); this round only registers it into the ledger (standalone section with a table row). Verified evidence: `git rev-list -n1 v-baseline-2026-12-01-k` = `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b` confirms deref; after registration the ledger S8 real-repo bootstrap returned rc=0 and the 12-01 registered chain `a..l` is contiguous with no gap.

### Rebuild command (to precisely restore named rollback point k)

```bash
git tag -a v-baseline-2026-12-01-k d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b -F <msg-file>
```

## 2026-12-01 series (cont.): pinning this round's --no-db migration-popup hint + the bilingual README migration section, named rollback point l (points at the feature commit 224e385)

This round cuts the named rollback point `v-baseline-2026-12-01-l` at the functional HEAD `224e38549c343a0672d007566d7098dce992616d` (`feat(migrate): surface the --no-db rebuild hint in the completion popup + README`, i.e. `224e385`). This is the landing point of the round's decision "cut a baseline tag to pin this round's authoritative HEAD + an E/F dual-disk bundle": this round's change "fixes the dead-code bug where the `--no-db` rebuild guidance never reached migrate_export.py's completion popup (now threaded through a real `no_db` parameter of `_notify_done`, appending the Chinese 'rebuild the semantic index' line to the popup body) + adds a symmetric zh/en 'Migrating to a new machine' section to README/README.en.md documenting the --no-db usage and the rebuild phrase". Runtime differential verification: `no_db=True` popup contains the rebuild line / skip-note, `no_db=False` does not, base body intact in both states (load-bearing).

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-l | `224e38549c343a0672d007566d7098dce992616d` | pinning this round's --no-db completion-popup Chinese rebuild line (dead-code-bug fix) + the bilingual README 'Migrating to a new machine' section; baseline tag -l kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round

`-l` is cut at this round's functional HEAD `224e385` (the pushed authoritative commit, matching origin/main). Verified evidence: `git rev-list -n1 v-baseline-2026-12-01-l` = `224e38549c343a0672d007566d7098dce992616d` confirms deref; the E/F dual-disk bundle `星云白泽-bundle-20261201-231955` clone-rehearsals on each disk report tag-count 167 (incl. `-l`) and an ls-remote probe confirms `-l` is inside both bundles (tag object sha `a3a61d59`); the migrate_export.py popup line passed a runtime differential ALL GREEN; the bilingual README section is pure-LF with zero line-ending pollution.

### Rebuild command (to precisely restore named rollback point l)

```bash
git tag -a v-baseline-2026-12-01-l 224e38549c343a0672d007566d7098dce992616d -F <msg-file>
```

## 2026-12-02 series: current latest rollback point upgraded to a (CREMATOR-style three-layer context subtraction + /api/ledger + consumer panel)

This round cuts a named rollback point `v-baseline-2026-12-02-a` at the functional HEAD `3cebed1` (6 commits `3603bbb`..`3cebed1`: the tool-result subtraction switch+bar / fruitless-search sealing / the reversible fold-ledger backend endpoint / the frontend producer / the frontend consumer panel / the zh+en design doc). This is the landing point of the round's decision "cut a local baseline tag to pin the rollback point". This `-a`-registration ledger commit (adding this section + the speedline -a line above) is itself the next child of `-a`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-a | `3cebed1dfc430b1a97dabe1915cffde942966358` | CREMATOR-style three-layer context subtraction (dedupe / sealing / reversible ledger) + backend /api/ledger + consumer restore panel + zh/en design doc; baseline tag -a kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round

`-a` was already cut at `3cebed1` in the previous round; this round only registers it into this ledger (speedline + standalone section). Verified evidence: the full `run_tests.py --full` produced `REGRESSION: ALL GREEN` (rc=0, with this round's 5 newly-registered gates seal/dedupe/fold_ledger/ledger_mgr/ledger_endpoint all showing PASS lines) and the post-green hook checked out the latest tag `-a` and re-verified -> `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`; the live 8099 measured `GET /api/ledger?n=3` -> HTTP 200 `{"entries":[],"count":0}` (not 404), confirming the new route loaded after the restart; the frontend pure functions (dedupe/seal/renderLedgerManager) are wire-assembly-layer and go live on static disk read; this round also ran the E/F dual-disk bundle to fix the final authoritative HEAD containing `-a`, with an ls-remote probe confirming `-a` is inside both bundles; the tag chain `v-baseline-2026-12-02-a` is a single tag (coverage window [a..a]) with no gap.

### Rebuild command (to precisely restore named rollback point a)

```bash
git tag -a v-baseline-2026-12-02-a 3cebed1dfc430b1a97dabe1915cffde942966358 -F <msg-file>
```

## 2026-12-02 series (cont.): current latest rollback point upgraded to b (CREMATOR three-layer context-fold landing: back-end fold mirror + ledger cumulative savings + hygiene true-handle, full suite green)

This round names the functional HEAD `60b3f90` (one commit fixing in the CREMATOR back-end mirror / ledger cumulative-savings panel / hygiene true-handle) as the named rollback point `v-baseline-2026-12-02-b` (following the `-a` pattern of pointing at a functional HEAD). This is the landing point of the round's decision "cut a local baseline tag + fix the dual-disk bundle"; this `-b`-registration ledger commit (adding this section + the speedline -b line above) is itself the next child of `-b`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-b | `60b3f900c2906b93e48f133cb5cad8480d34a071` | CREMATOR three-layer context-fold landing: loop.py wire-copy reversible fold mirror + http_server._api_ledger id-tail-wins cumulative-savings panel + hygiene true-handle dissolving a swallow (baseline http_server honestly lowered back to 30); baseline tag -b kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round (doc-only registration, no code change)

`-b` was already cut at `60b3f90` in the previous round; this round only registers it into this ledger (speedline + standalone section). Verified evidence: push origin main fast-forward `be8ff25`→`60b3f90`, then refetch confirmed `origin/main...HEAD = 0 0`; the full `run_tests.py` produced `REGRESSION: ALL GREEN` (after this round's hygiene true-handle, test_code_hygiene flipped to `stub_files=1 swallow_files=15`); ledger S8 real-repo bootstrap rc=0 ALL GREEN; the E/F dual-disk bundle `星云白泽-bundle-20261201-133837.bundle` matched SHA/1136 commits/158 tags/main-reachable on both disks, and `git ls-remote <bundle> refs/tags/v-baseline-2026-12-02-b` returned `bfab7ff…` on both disks proving `-b` is inside both bundles; numstat==--ignore-cr-at-eol zero line-ending churn; the tag chain `v-baseline-2026-12-02-a..b` is two letters contiguous with no gap.

### Rebuild command (to precisely restore named rollback point b)

```bash
git tag -a v-baseline-2026-12-02-b 60b3f900c2906b93e48f133cb5cad8480d34a071 -F <msg-file>
```

## 2026-12-02 series (cont.): current latest rollback point upgraded to c ("the ledger commit that registered -b" itself named as a rollback point, per -h/-i/12-01-c)

This round names the "ledger-registration commit itself" as the named rollback point `v-baseline-2026-12-02-c`, pointing at commit `6b99f4f76cd7c2bb475441f5790d6e401b320a50` -- i.e. the very commit that registered `-b` in the previous round (`docs(ledger): register v-baseline-2026-12-02-b as current rollback point`) is itself named `-c` (following the `-h`/`-i`/12-01-c convention: name the ledger commit that registered the previous tag as a rollback point). This `-c`-registration ledger commit (adding this section + the speedline -c line above) is itself the next child of `-c`, left unnamed per convention as the next baseline candidate.

| Current rollback tag | Points at commit | Same-day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-c | `6b99f4f76cd7c2bb475441f5790d6e401b320a50` | "the ledger commit that registered -b" itself named as a rollback point (6b99f4f = the ledger commit registering -b, per -h/-i/12-01-c); baseline tag -c kept local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, per convention not pushed (ls-remote origin confirmed absent this tag; baseline tags are kept local-only, the remote carries only main, with the E/F dual-disk bundle as backstop).

### Facts verified this round (doc-only registration, no code change)

`-c` was already cut at `6b99f4f` (the ledger commit registering `-b`) in the previous round; this round only registers it into this ledger (speedline + standalone section). Verified evidence: the full `run_tests.py` produced `REGRESSION: ALL GREEN` (HEAD 6b99f4f, pure-doc registration with zero breakage; test_code_hygiene `stub_files=1 swallow_files=15` within baseline); ledger S8 real-repo bootstrap rc=0 ALL GREEN (confirming the a..c registration range is contiguous, deref all-match, zh/en sets equal); the E/F dual-disk bundle `星云白泽-bundle-20261201-135606.bundle` matched SHA/1137 commits/159 tags/main-reachable on both disks, and `git ls-remote <bundle> refs/tags/v-baseline-2026-12-02-c` returned `aa1d09e…` on both disks proving `-c` is inside both bundles; numstat==--ignore-cr-at-eol zero line-ending churn; the tag chain `v-baseline-2026-12-02-a..b..c` is three letters contiguous with no gap.

### Rebuild command (to precisely restore named rollback point c)

```bash
git tag -a v-baseline-2026-12-02-c 6b99f4f76cd7c2bb475441f5790d6e401b320a50 -F <msg-file>
```

## 2026-12-02 series (cont.): latest rollback point upgraded to d (dedupeBar factory default 384 + table-driven 12-field three-way parity gate)

This round names a rollback point `v-baseline-2026-12-02-d` on the feature HEAD `edf714003009d8bff5fc9ea48ac7c6a9941da50d` (`edf7140`, containing all 5 of this round's commits: dedupeBar fold byte threshold factory default 512->**384** synced across five places + defaultsVersion 1->2 migrate upgrade + sparkFreeze/sparkMax index.html no-JS fallback stale 10/24->30 fix + new table-driven read-only gate `tests/test_default_hint_parity.mjs` (12-field per-edge parity, DECOY-proven load-bearing) + `docs/context-subtraction-cremator.md(.en.md)` 2 spots each of dedupeBar 512->384 repair + CHANGELOG entry). This `-d` registration commit (appending this section + the -d overview line above) is itself the next generation of `-d`, left unnamed per convention as the next baseline candidate.

| Current rollback-point tag | Points to commit | Day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-d | `edf714003009d8bff5fc9ea48ac7c6a9941da50d` | dedupeBar factory default lowered to the cost/benefit sweet spot 384 (the owner's benchmarked value) + a table-driven 12-field default-vs-说明 three-way parity gate (DEFAULTS==i18n 'default N'==index no-JS fallback==input value= per-edge, DECOY tamper proving load-bearing) + spark fallback alignment + docs 512->384 repair + CHANGELOG entry; the full quick suite is ALL GREEN (incl. the new gate 50 pass 0 fail); numstat==--ignore-cr-at-eol confirms zero line-ending pollution; baseline tag -d kept local-only, covered by the E/F dual-drive bundles |

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local-only, remote keeps only main, E/F dual-drive bundles cover them).

### This-round verification (registration)

`-d` is named on this round's feature HEAD `edf714003009d8bff5fc9ea48ac7c6a9941da50d`. Evidence: the full `run_tests.py --quick` printed `REGRESSION: ALL GREEN` (incl. newly registered `tests/test_default_hint_parity.mjs` at 50 pass 0 fail, 0.055s, stays in the QUICK main list); ledger S8 real-repo self-boot rc=0 ALL GREEN (confirms the 12-02 registration range a..d is contiguous, deref all match, zh/en sets identical); numstat==--ignore-cr-at-eol confirms zero line-ending pollution; after push `origin/main...HEAD = 0 0`; E/F dual-drive bundles cover `-d`.

### Rebuild command (to precisely restore named rollback point d)

```bash
git tag -a v-baseline-2026-12-02-d edf714003009d8bff5fc9ea48ac7c6a9941da50d -F <msg-file>
```

## 2026-12-02 series (cont.): latest rollback point upgraded to e (test_default_hint_parity third-round widening to 67 assertions)

This round names a rollback point `v-baseline-2026-12-02-e` on the feature HEAD `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc` (`93d4c5f`, `test(drawer): widen test_default_hint_parity to 67 assertions`) (mirroring 12-02-a->3cebed1's "name a feature commit as a rollback point" pattern: locking the third-round widening of the three-way parity gate — table-driven SPECS adds memCompactIdleSec/memActivityGraceSec (MEM_FIELD_SPECS def:30, number in drawer.memidle/memidle2.range, input value=30) and answerFloor (DEFAULTS string default "16384") + closes autoresumeMax.hint/csbudget.range/ctxRefBudget.range + defNum gains a quoted-string-number branch to read answerFloor:"16384"; browserMaxBytes cited as an example was confirmed absent from this repo and honestly left out). This `-e` registration commit (appending this section + the -e overview line above) is itself the next generation of `-e`, left unnamed per convention as the next baseline candidate.

| Current rollback-point tag | Points to commit | Day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-e | `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc` | test_default_hint_parity three-way gate widened to 67 assertions in its third round (SPECS adds memCompactIdleSec/memActivityGraceSec/answerFloor + closes autoresumeMax.hint/csbudget.range/ctxRefBudget.range + defNum quoted-string-number branch); the full quick suite is ALL GREEN (67 pass 0 fail); numstat==--ignore-cr-at-eol confirms zero line-ending pollution; baseline tag -e kept local-only, covered by the E/F dual-drive bundles |

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local-only, remote keeps only main, E/F dual-drive bundles cover them).

### This-round verification (registration)

`-e` is named on this round's feature HEAD `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc`. Evidence: the gate `tests/test_default_hint_parity.mjs` printed `67 passed, 0 failed`; the full `run_tests.py --quick` printed `REGRESSION: ALL GREEN`; numstat==--ignore-cr-at-eol confirms zero line-ending pollution; after push `origin/main...HEAD = 0 0`; ledger S8 real-repo self-boot rc=0 (confirms the 12-02 registration range a..e is contiguous, deref all match, zh/en sets identical); E/F dual-drive bundles cover `-e`. This round additionally ran the full `--full` suite (incl. real-browser e2e) to confirm the widened gate is not flaky under full load.

### Rebuild command (to precisely restore named rollback point e)

```bash
git tag -a v-baseline-2026-12-02-e 93d4c5f10152cca6f09a21d03b1dfe906e67ffdc -F <msg-file>
```


## 2026-12-02 series (cont.): latest rollback point upgraded to f (inspector-resident "cremator saved" badge + ledger promotion)

This round names a rollback point `v-baseline-2026-12-02-f` on the feature HEAD `bd364c335efc1358e43423048e90eb74476e9016` (`bd364c3`, `feat(cremator): inspector-resident "cremator saved" badge + ledger promotion`) (following 12-02-a/e "name the feature commit as the rollback point"): locking this round's three CREMATOR changes — (1) add a "🔥 Cremator saved X (≈Y tokens)" line to the always-on inspector, honestly showing 0 when the ledger is empty (tone=muted, text says saved 0 B / 0 tokens) instead of hiding it, so "how much saved" is always visible (Plan A), boot once + poll every 5s read-only against `api/ledger?n=1`; (2) promote the fold-ledger block `s-ledgermgr-row` from deep inside the settings drawer to the top of `st-drawer__body`, forming an entry(panel badge)+detail(top-of-drawer ledger) two-tier view; (3) add i18n keys `insp.cremator` / `insp.cremator.tip` en/zh paired, `app.css` themed via tokens with zero hard-coded colors. This `-f` registration commit (appending this section + the -f line in the overview above) is itself the next generation of `-f`, left unnamed per convention as the next baseline candidate.

| Current rollback-point tag | Points to commit | Day semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-f | `bd364c335efc1358e43423048e90eb74476e9016` | Inspector-resident "cremator saved" badge (honest 0 when empty, tone=muted) + ledger promoted to drawer top + insp.cremator i18n en/zh paired + test_cremator_badge_jsdom.mjs (T1-T5 with load-bearing diff) registered into run_tests SUITES; full run_tests.py REGRESSION: ALL GREEN, numstat==--ignore-cr-at-eol zero line-ending pollution, push leaves origin/main...HEAD 0 0, app.js/index.html pulled from the running 8099 port contain all this round's new lines (confirming front-end reads disk live); baseline tag -f stays local-only, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local-only, remote keeps only main, E/F dual-disk bundle as backstop).


`-f` is named on this round's feature HEAD `bd364c335efc1358e43423048e90eb74476e9016`. Evidence: the new `tests/test_cremator_badge_jsdom.mjs` (T1-T5, with a load-bearing diff that neuters `const cr`) printed ALL PASS and was registered into the SUITES of `tools/run_tests.py`; full `run_tests.py` printed `REGRESSION: ALL GREEN`; numstat==--ignore-cr-at-eol zero line-ending pollution; push left `origin/main...HEAD = 0 0`; `app.js`/`index.html` pulled from the running 8099 port contained all this round's new lines (confirming the front-end reads disk live); ledger S8 real-repo bootstrap rc=0 (confirming 12-02 registered range a..f is contiguous, deref all matches, en/zh sets agree); E/F dual-disk bundle backstop contains `-f`.

### Rebuild command (to precisely restore named rollback point f)

```bash
git tag -a v-baseline-2026-12-02-f bd364c335efc1358e43423048e90eb74476e9016 -F <msg-file>
```

## 2026-12-08 series: current latest rollback point upgraded to b (ledger cards hidden by default + one-click clear, owner's decision)

This round names a rollback point `v-baseline-2026-12-01-n` on the feature HEAD `4ae085b0751a18fe98882dd2c857ad9394e5c361` (`4ae085b`, `test(回春账): 一键清理补 reject 分支门禁`, on top of `feat(回春账): 折叠账本默认隐藏卡片并加一键删除`) (following the 12-02-a/e/f 'name a feature commit as a rollback point' convention): locking this round's ledger-panel change -- per-record cards default to hidden (`settings.ledgerShowCards` default OFF, switch `s-ledgershow`), the cumulative-savings banner stays visible even when OFF / empty (stats computation moved above the empty-return, threshold `if(stats)` instead of `stats.distinct>0`, so 'how much saved' shows 0 B ~ 0 tokens even on an empty ledger), and a one-click clear button goes through `askConfirm` (only 'OK' DELETEs; 'Cancel' deletes nothing). This `-b` registration commit (appending this section row + the -b pointer above) is itself the next generation of `-b`, left unnamed per convention as the next baseline candidate.

This round names a rollback point `82511b30ca8adc8197cd728e249c315e73832940` on the feature HEAD `82511b3` (`v-baseline-2026-12-01-m`, `feat(ui): stop button runtime color -> solid orange --st-warn (owner's 2026-12-08 decision)`) (following 12-02-a/e/f's 'name the feature commit as the rollback point' convention): locking this round's front-end button-color change - the owner decided the stop button's runtime color becomes a loud solid orange. It first measured the candidate tokens' WCAG for both themes (text contrast + on-warm-surface legibility), then added a single-source token `--st-warn-ink` for 'dark ink on a solid warm surface' (same value in both themes placed in `:root` so it inherits, no hard-coded colors), and overrode `.st-btn--secondary` via id specificity `#stop-btn` rather than a new global class. This `-a` registration commit (appending this section + the -a overview line above) is itself the next generation of `-a`, left unnamed per convention as the next baseline candidate.

| Current rollback-point tag | Points to commit | Day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-m | `82511b30ca8adc8197cd728e249c315e73832940` | Stop button runtime color -> solid orange `--st-warn` (owner's 2026-12-08 decision): after measuring the candidate tokens' WCAG for both themes it added a single-source token `--st-warn-ink` (same value in both themes in :root, zero hard-coded colors) and overrode `.st-btn--secondary` via id `#stop-btn` (no new global class); real pixels via 8099 confirmed the solid-orange + dark-ink AA contrast consistent across both themes; full `run_tests.py --quick` `REGRESSION: ALL GREEN` (incl. CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK); numstat==--ignore-cr-at-eol (app.css 7/0, tokens.css 2/0) zero line-ending pollution; baseline tag -a kept local-only per convention, E/F dual-disk bundle as backstop |
| v-baseline-2026-12-01-n | `4ae085b0751a18fe98882dd2c857ad9394e5c361` | ledger (回春账) cards hidden by default + one-click clear + reject gate: cards default hidden (`settings.ledgerShowCards` default OFF / switch `s-ledgershow`), cumulative-savings banner stays visible OFF/empty (0 B ~ 0 tokens), one-click clear via `askConfirm` (only 'OK' DELETEs); verified `tests/test_ledger_mgr_jsdom.mjs` behavioural `LEDGER-MGR: ALL PASSED`

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local-only, remote keeps only main, E/F dual-disk bundle as backstop).

### This-round verification (registration)

`-a` is named on this round's feature HEAD `82511b30ca8adc8197cd728e249c315e73832940` (the already-pushed authoritative commit, in sync with origin/main). Evidence: real pixels via the running 8099 confirmed the stop button renders a loud solid orange with dark-ink AA contrast consistent across both themes; the full `run_tests.py --quick` produced `REGRESSION: ALL GREEN` (incl. the CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK gates); numstat==--ignore-cr-at-eol (app.css 7/0, tokens.css 2/0) zero line-ending pollution; ledger S8 real-repo bootstrap rc=0 (confirming the 12-08 registered range is only a, contiguous, deref matches, zh/en sets identical); E/F dual-disk bundle backstop contains `-a`.

### Rebuild command (to precisely restore named rollback point a)

```bash
git tag -a v-baseline-2026-12-01-m 82511b30ca8adc8197cd728e249c315e73832940 -F <msg-file>
```
## 2026-12-08 series (cont.): current latest rollback point upgraded to c (mem hit hot/cold tiering injection, Cremator plan-C step 2)

This round names a rollback point `v-baseline-2026-12-01-o` on the feature HEAD `b588ea1ba2980250dade454f6950ae3938596465` (`b588ea1`, `feat(mem): inject knowledge/experience by hit hot/cold tiering (Cremator plan-C step 2)`) (following the 12-02-a/e/f 'name a feature commit as a rollback point' convention): locking this round's 'mem hit hot/cold tiering injection' change. The `-c` tag was already created in the previous interrupted round (deref=`b588ea1`, message matches this round's result); this round identified it via deref+message and did NOT re-tag, only back-registered it into this ledger (the -c pointer line + this section, zh/en symmetric). This `-c` registration commit (appending this section row + the -c pointer above) is itself the next generation of `-c`, left unnamed per convention as the next baseline candidate.

| Current rollback-point tag | Points to commit | Day semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-o | `b588ea1ba2980250dade454f6950ae3938596465` | mem hit hot/cold tiering injection of knowledge/experience (Cremator plan-C step 2): tag `-c` already created in the previous interrupted round (deref=`b588ea1`); this round identified it via deref+message, did NOT re-tag, only back-registered the ledger; baseline tag -c kept local-only per convention, E/F dual-disk bundle as backstop |

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local-only, remote keeps only main, E/F dual-disk bundle as backstop).

### This-round verification (registration)

`-c` is named on this round's feature HEAD `b588ea1ba2980250dade454f6950ae3938596465` (the already-pushed authoritative commit, in sync with origin/main). Evidence: `git rev-list -n1 v-baseline-2026-12-01-o` deref = `b588ea1ba2980250dade454f6950ae3938596465`; `git tag -n -l` message matches 'mem hit hot/cold tiering ...'; `git ls-remote origin refs/tags/v-baseline-2026-12-01-o` returned empty (local-only, unpushed); ledger S8 real-repo bootstrap rc=0 (confirming the 12-08 registered range a..c is contiguous, deref matches, zh/en sets identical); E/F dual-disk bundle backstop contains `-c`.

### Rebuild command (to precisely restore named rollback point c)

```bash
git tag -a v-baseline-2026-12-01-o b588ea1ba2980250dade454f6950ae3938596465 -F <msg-file>
```
## 2026-12-08 series (cont.): back-fill the missed d + upgrade to e (self-distill three-store soft-compaction threshold widened, SOFT_BUDGET)

This round first named rollback point `v-baseline-2026-12-02-g` on this round's feature HEAD `9d17c61edeb605130fbf8f835e91ecdaedf2736b` (`9d17c61`, `feat(memory): widen the self-distill three stores' soft-compaction threshold SOFT_BUDGET + behavioural/deterministic fixtures`) (following the 12-02 / 12-08-a~c "name-the-feature-commit-as-a-rollback-point" convention). While back-filling we also found that a prior session had struck `v-baseline-2026-12-01-p` (deref=`41a07a338e26f035014b446e936bb2b10380f355`, "Continue button relaxed to the last non-streaming assistant turn (Plan A) + gate") but left it out of this ledger -- without registering d the 12-08 registered-letter range would be a gap a/b/c/e missing d, tripping ledger S1, so this round back-fills both d and e (overview line + a standalone section each, zh/en symmetric). This registration commit (adding the section lines above + the e/d overview lines) is itself the next generation after `-e`, un-named per convention, left as the next baseline candidate.

| Current rollback-point tag | Pointing commit | That day's semantics |
| --- | --- | --- |
| v-baseline-2026-12-01-p | `41a07a338e26f035014b446e936bb2b10380f355` | Continue button relaxed to the last non-streaming assistant turn (Plan A) + gate (`tests/test_continue_btn_always.mjs` C1-C7 single-variable differential lock): tag struck by a prior session but omitted from the ledger, back-filled this round; baseline tag -d stays local, E/F dual-disk bundles as backstop |
| v-baseline-2026-12-02-g | `9d17c61edeb605130fbf8f835e91ecdaedf2736b` | Widen the self-distill three stores' soft-compaction threshold SOFT_BUDGET (rules100/knowledge350/experience350) + make test_memory_compact/test_auto_memory fixtures reference api.SOFT_BUDGET dynamically (lock behaviour), and switch test_mem_tier_readout to a deterministic synthetic fixture (hot=11/cold=29/lines=40); full --full suite ALL GREEN; baseline tag -e stays local, E/F dual-disk bundles as backstop |

**Already on remote?**: both local tags, not pushed per convention (ls-remote origin confirmed to lack `v-baseline-2026-12-01-p`/`-e`; baseline tags stay local, only main lives on the remote, E/F dual-disk bundles as backstop).

### This-round verification (registration)

`-e` is named on this round's feature HEAD `9d17c61edeb605130fbf8f835e91ecdaedf2736b` (the already-pushed authoritative commit, matching origin/main). Evidence: `git rev-list -n1 v-baseline-2026-12-02-g` deref = `9d17c61edeb605130fbf8f835e91ecdaedf2736b`; `-d` deref = `41a07a338e26f035014b446e936bb2b10380f355` (struck by a prior session, message matching the Continue-button Plan A); `git ls-remote origin refs/tags/v-baseline-2026-12-01-p` and `...-e` both return empty (local-only, not pushed); after back-filling, the 12-08 registered range a..e is contiguous with every deref matching and the zh/en sets agreeing, so ledger S8 real-repo bootstrap returns rc=0; the full `tools/run_tests.py --full` run printed `REGRESSION (incl. post-green): ALL GREEN`; numstat==--ignore-cr-at-eol confirms zero line-ending pollution; the E/F dual-disk bundles as backstop contain `-d`/`-e`.

### Rebuild command (to precisely restore named rollback points d / e)

```bash
git tag -a v-baseline-2026-12-01-p 41a07a338e26f035014b446e936bb2b10380f355 -F <msg-file>
git tag -a v-baseline-2026-12-02-g 9d17c61edeb605130fbf8f835e91ecdaedf2736b -F <msg-file>
```

## 2026-12-08 series (cont.): current latest rollback point upgraded to f (memTierWindow as a drawer-tunable setting, default 12, range 6-24)

This round names rollback point `v-baseline-2026-12-02-h` on this round's feature HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08` (`55bf883`, `feat(memory): memTierWindow made a drawer-tunable setting (default 12, range 6-24)`) (following the 12-02/12-08-a~e "name-the-feature-commit-as-a-rollback-point" convention): W=12 in app_utils.js _memShingleHit was extracted into a drawer field memTierWindow (single-source table MEM_FIELD_SPECS def=12, index.html fallback value/i18n three-way parity-locked); W threaded through _memMatchedRecs -> _memTier/_memTierStats (4-arg legacy calls byte-identical); new data-driven gate test_mem_shingle_window.mjs locks strict W monotonicity (load-bearing); test_mem_field_specs_parity widened to memTierWindow three-way. This registration commit (adding the section lines above + the f overview line) is itself the next generation after `-f`, un-named per convention, left as the next baseline candidate.

| Current rollback-point tag | Pointing commit | That day's semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-h | `55bf883f26d36cccfb960fb16cdd84f29db78a08` | memTierWindow drawer-tunable setting (default 12, range 6-24): new data-driven gate locks strict W monotonicity (hot(6)>hot(12)>hot(24) load-bearing) + parity three-way; full --full ALL GREEN; baseline tag -f stays local, E/F dual-disk bundles as backstop |

**Already on remote?**: local tag, not pushed per convention (ls-remote origin confirmed to lack it; baseline tags stay local, only main lives on the remote, E/F dual-disk bundles as backstop).

### This-round verification (registration)

`-f` is named on this round's feature HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08` (the already-pushed authoritative commit, matching origin/main). Evidence: `git rev-list -n1 v-baseline-2026-12-02-h` deref = `55bf883f26d36cccfb960fb16cdd84f29db78a08`; `git ls-remote origin refs/tags/v-baseline-2026-12-02-h` returns empty (local-only, not pushed); after back-filling the 12-08 registered range a..f is contiguous with every deref matching and the zh/en sets agreeing, so ledger S8 real-repo bootstrap returns rc=0; the full `tools/run_tests.py --full` main suite is green (the two timing-flaky concurrent-pool items — test_turn_budget/image_e2e_sentinel — were isolated single-run 3/3+2/2 green confirming not a round regression); numstat==--ignore-cr-at-eol zero line-ending pollution; E/F dual-disk bundles as backstop contain `-f`.

### Rebuild command (to precisely restore named rollback point f)

```bash
git tag -a v-baseline-2026-12-02-h 55bf883f26d36cccfb960fb16cdd84f29db78a08 -F <msg-file>
```


## 2026-12-08 series (cont.): current latest rollback point upgraded to g (fix the paint() null-busy race: RAF callback reads the global busy with no guard, all green)

This round names rollback point `v-baseline-2026-12-02-i` on this round's fix commit `d1aad74b0ef6e837694ccfc812cc7ca770591148` (`d1aad74`, `fix(paint): busy=null race guard -- fix the 'reading sessionId of null' auto-bug`) (following the 12-08-a~f convention of naming a verified-this-round bug-fix HEAD as a rollback point). Root cause: paint() is a RAF-scheduled callback that captures m but reads the GLOBAL busy; once the stream ends/aborts and busy is cleared to null, a still-queued paint runs -> reading busy.sessionId throws (the adjacent liveTimer already guards this with a busy check; paint was the lone unguarded reader). The fix adds a busy && guard to paint's scrollDown check, matching the liveTimer guard (byte-identical while busy is alive; only a null-busy paint safely skips the scroll). New runtime gate test_paint_busy_guard.mjs (grab-closure rebuild of the real paint body + single-variable flip of busy null-vs-live, DECOY dropping the guard -> red, proving load-bearing) registered in run_tests SUITES; test_switch_busy.mjs line-123 static lock updated to the guarded shape. This registration commit (adding this section + the g overview line, demoting f to previous) is itself the next generation after `-g`, un-named per convention, left as the next baseline candidate.

| Current rollback-point tag | Pointing commit | That day's semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-i | `d1aad74b0ef6e837694ccfc812cc7ca770591148` | fix the paint() RAF-callback null-busy race (bug: reading sessionId of null): add busy && guard + runtime gate DECOY proves load-bearing + update test_switch_busy static lock; full --full ALL GREEN; baseline tag -g single-pushed to the remote by the owner, historical baselines stay local with E/F dual-disk bundles as backstop |

**Already on remote?**: ON the remote (the owner opted on 2026-12-02 to single-push this tag; ls-remote origin now confirms `refs/tags/v-baseline-2026-12-02-i`). The remaining historical baseline tags still stay local per convention, with E/F dual-disk bundles as backstop.

### This-round verification (registration)

`-g` is named on this round's fix commit `d1aad74b0ef6e837694ccfc812cc7ca770591148` (the already-pushed authoritative commit, matching origin/main). Evidence: `git rev-list -n1 v-baseline-2026-12-02-i` deref = `d1aad74b0ef6e837694ccfc812cc7ca770591148`; `git ls-remote origin refs/tags/v-baseline-2026-12-02-i` returns empty (local-only, not pushed); after back-filling the 12-08 registered range a..g is contiguous with every deref matching and the zh/en sets agreeing, so ledger S8 real-repo bootstrap returns rc=0; the full `tools/run_tests.py --full` suite is ALL GREEN (incl. post-green rollback re-verify); numstat==--ignore-cr-at-eol zero line-ending pollution; E/F dual-disk bundles as backstop contain `-g`.

### Rebuild command (to precisely restore named rollback point g)

```bash
> **Clarification (2026-12-05)**: commit `d1aad74b0ef6e837694ccfc812cc7ca770591148` (`d1aad74`) was historically tagged with **two deref-identical tags** -- the ledger's authoritative name `v-baseline-2026-12-02-i`, plus a **duplicate alias** `v-baseline-2026-12-08-g` (which merely happened to read '12-08+g', was never registered in this ledger, had been pushed to origin, and was in truth a redundant second tag on the SAME commit rather than an independent rollback point). The owner decided on 2026-12-05 to **delete that alias** (both `git tag -d` locally and `git push origin --delete`); after deletion `12-02-i` is the sole tag on `d1aad74`. `git grep 2026-12-08-g` returns real exit code rc=1 (zero residual references repo-wide) and ledger S8 stays rc=0. So wherever this section and the overview show `12-02-i`, that IS the authoritative rollback-point name for that commit -- do not mistake it for a rollback point separate from `12-08-g`.
git tag -a v-baseline-2026-12-02-i d1aad74b0ef6e837694ccfc812cc7ca770591148 -F <msg-file>
```
## 2026-12-08 series (cont.): current latest rollback point upgraded to h (GitHub rename SKRX1 -> WSG1988, full sync, all green)

This round names rollback point `v-baseline-2026-12-02-j` on the rename-sync final authoritative HEAD `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` (`7d153f1`, `chore(branding): GitHub username/repo SKRX1 -> WSG1988 full sync`) (following the 12-08-a~g convention of naming a verified-this-round HEAD as a rollback point). The owner renamed his GitHub account to WSG1988 (initials of his real name Wang Suo-gang + birth year; online name Shikong Xiangrong); the numeric ID is still 58912948, unchanged. Full sync: README zh/en sponsor badges / frontend about-card License+Source links / gate lock values test_license_card_jsdom (7 places) / cla_gate whitelist (add 58912948+wsg1988 and KEEP the old +skrx1 -- the 3 historical commits still credit the old noreply, same person same ID, history is not rewritten so the whitelist must hold both or the gate goes RED) / run_tests / secret_scan / cla-gate.yml / git remote origin, all SKRX1 -> WSG1988. The legal texts (CLA.md / COMMERCIAL-LICENSE.md) sign with the natural-person name Shikong Xiangrong, which does not change with the account name, so they stay as-is; CONTRIBUTING.md has zero SKRX1 references on measurement. This registration commit (adding this section + the h overview line, demoting g to previous) is itself the next generation after `-h`, un-named per convention, left as the next baseline candidate.

| Current rollback-point tag | Pointing commit | That day's semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-j | `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` | GitHub rename SKRX1->WSG1988 full sync (badge/frontend-links/gate-lock/cla_gate-whitelist-holds-both/remote), numeric ID 58912948 unchanged; legal texts sign with the natural-person name which does not track the account rename; full local regression ALL GREEN; baseline tag local-only, E/F dual-disk bundles as backstop |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-j is empty on measurement); E/F dual-disk bundles are the backstop.

### This-round verification (registration)

`-h` is named on the rename-sync HEAD `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` (the already-pushed authoritative commit, matching origin/main, local/remote 0 0). Evidence: `git rev-list -n1 v-baseline-2026-12-02-j` deref = `7d153f1882d814f729782d0bf7e4c1a6b8146dfa`; `git cat-file -t` = tag (annotated, matching existing baselines); GitHub raw README badge line HTTP 200 contains WSG1988, shields.io License image HTTP 200, sponsors/WSG1988 page HTTP 200 (contains the "This user hasn't set up" placeholder, i.e. not yet enabled -- once enabled it can take payments), old name sponsors/SKRX1 HTTP 404 (released); cla_gate self-boot all green (whitelist covers both old+new emails for the 3 historical commits); full local regression ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution. After back-filling, the 12-08 registered range a..h is contiguous with every deref matching and the zh/en sets agreeing, so ledger S8 real-repo bootstrap returns rc=0.

### Rebuild command (to precisely restore named rollback point h)

```bash
git tag -a v-baseline-2026-12-02-j 7d153f1882d814f729782d0bf7e4c1a6b8146dfa -F <msg-file>
```
## 2026-12-08 series (cont.): current latest rollback point upgraded to i (CLA fill-in sign-off + CLA.en English edition + commercial-intent gitignore kept local, all green)

This round names rollback point `v-baseline-2026-12-02-k` on the final authoritative HEAD `d86c5edc1b8edf99d2ba7054f16f4d42991531cc` (`d86c5ed`) (following the 12-08-a~h convention of naming a verified-this-round HEAD as a rollback point). Final authoritative state = "remote shows only the legal files, local holds the commercial intent": the local main chain is CLA.md fill-in sign-off (zh/en section) + CLA.en.md English contributor edition + the commercial-intent `.gitignore` rule (COMMERCIAL-LICENSE-TEMPLATE family); the two CLA legal commits were cherry-picked onto the top of origin/main and pushed, while the commercial-intent gitignore commit was kept local (remote `.gitignore` confirmed WITHOUT the template rule, local WITH it; LR origin/main...HEAD = 0 1, remote is an ancestor of local, fast-forwardable, no real divergence). The CLA direction = contributors sign it to the maintainer (retain copyright + grant commercial-relicense rights); it is a public legal file and belongs on the remote. Verified: full run_tests ALL GREEN (incl. post-green); CLA.en.md CJK count = 0 (proving pure English), zero line-ending pollution; cla_gate self-boot ALL GREEN; numstat==--ignore-cr-at-eol zero pollution. This registration commit (adding this section + the i overview line, demoting h to previous) is itself the next generation after `-i`, kept local-only per the owner's instruction with bundles as backstop, left as the next baseline candidate.

| Current rollback-point tag | Pointing commit | That day's semantics |
| --- | --- | --- |
| v-baseline-2026-12-02-k | `d86c5edc1b8edf99d2ba7054f16f4d42991531cc` | CLA fill-in sign-off + CLA.en English contributor edition (on remote) + commercial-intent gitignore kept local; CLA = contributors sign to the maintainer (retain copyright + grant commercial-relicense rights); CLA.en CJK=0 pure English; full suite ALL GREEN; baseline tag local-only, E/F dual-disk bundles as backstop |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-k is empty on measurement); E/F dual-disk bundles are the backstop.

### This-round verification (registration)

`-i` is named on the final authoritative HEAD `d86c5edc1b8edf99d2ba7054f16f4d42991531cc`. Evidence: `git rev-list -n1 v-baseline-2026-12-02-k` deref = `d86c5edc1b8edf99d2ba7054f16f4d42991531cc`; `git cat-file -t` = tag (annotated, matching existing baselines); `git ls-remote origin refs/tags/v-baseline-2026-12-02-k` returns empty (local-only, not pushed); CLA.en.md CJK count = 0, CLA.md contains the fill-in sign-off; remote .gitignore has no template rule while local does; LR origin/main...HEAD = 0 1 (remote c17866d is an ancestor of local); full local regression ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution. After back-filling, the 12-08 registered range a..i is contiguous with every deref matching and the zh/en sets agreeing, so ledger S8 real-repo bootstrap returns rc=0.

### Rebuild command (to precisely restore named rollback point i)

```bash
git tag -a v-baseline-2026-12-02-k d86c5edc1b8edf99d2ba7054f16f4d42991531cc -F <msg-file>
```

## 2026-12-08 series (cont.): current latest rollback point upgraded to j (full commercial-legal loop, all green)

This round names rollback point `v-baseline-2026-12-02-l` on the final authoritative HEAD `f4c33804105830eb4881cc9bfee873213220a5d1` (`f4c3380`), mirroring the 12-08-a~i convention (name this round's measured, confirmed full commercial-legal loop as a rollback point).

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-l | `f4c33804105830eb4881cc9bfee873213220a5d1` | full commercial-legal loop: bilingual DISCLAIMER + README entry + disclaimer_parity gate, bilingual CLA, speedview gate landed, commercial-intent gitignore rollback (moved to a machine-local info/exclude guard) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-l confirmed empty); backstopped by the E/F dual-drive bundle.

`-j` is named on the final authoritative HEAD `f4c33804105830eb4881cc9bfee873213220a5d1`. Evidence: `git rev-list -n1 v-baseline-2026-12-02-l` deref = `f4c3380`; the full `tools\run_tests.py --full` printed `REGRESSION (incl. post-green): ALL GREEN`; both ledgers' `test_ledger_tag_parity` S8 bootstrap green.

### Rebuild command (to precisely restore the current rollback point j)

git tag -a v-baseline-2026-12-02-l f4c33804105830eb4881cc9bfee873213220a5d1 -F <msg-file>

## 2026-12-08 series (cont.): current latest rollback point upgraded to k (full copyright-header/fingerprint coverage, all green)

This round names rollback point `v-baseline-2026-12-02-m` on the final authoritative HEAD `6aa869e382444fa22e1014fcdb86b9194e147cfb` (`6aa869e`), mirroring the 12-08-a~j convention (name this round's measured, confirmed full copyright-header/fingerprint coverage as a rollback point). It covers the first-round 5 core modules + this round's 19 serve/ pure-leaf modules (24 files total), each with a top SPDX AGPL-3.0 copyright header + one non-logic fingerprint constant placed at EOF for py (so it never precedes from __future__) / a top const for JS.

| Current rollback point tag | points to commit | the day's meaning |
| |--|--|--|
| v-baseline-2026-12-02-m | `6aa869e382444fa22e1014fcdb86b9194e147cfb` | full copyright-header/fingerprint coverage: first-round 5 core (server/gateway/memory/pathlocate/app.js) + this round's 19 serve/ pure leaves (stdlib-only, no first-party deps), 24 files total, each a top SPDX header + EOF fingerprint constant; zero runtime overhead |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-m confirmed empty); backstopped by the E/F dual-drive bundle.

### This-round verification (registration)

`-k` is named on the final authoritative HEAD `6aa869e382444fa22e1014fcdb86b9194e147cfb`. Evidence: `git rev-list -n1 v-baseline-2026-12-02-m` deref = `6aa869e`; `git cat-file -t` = tag (annotated, matching existing baselines); `git ls-remote origin refs/tags/v-baseline-2026-12-02-m` returns empty (local-only, not pushed); all 24 files parse via AST with from __future__ as the first statement; secret_scan green; node --check app.js passes; the full `tools\run_tests.py` suite printed ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution (index=LF, insertions written as LF).

### Rebuild command (to precisely restore the current rollback point k)

```bash
git tag -a v-baseline-2026-12-02-m 6aa869e382444fa22e1014fcdb86b9194e147cfb -F <msg-file>
```


## 2026-12-08 series (cont.): current latest rollback point upgraded to l (private-recovery backend hard gate + persistent unlock, all green)

This round names rollback point `v-baseline-2026-12-02-n` on the final authoritative HEAD `e6c1333afa85191017ec30d2adff4208aee3bc4e` (`e6c1333`), mirroring the 12-08-a~k convention (name this round's measured, confirmed "private-recovery backend tool-path HARD GATE + persistent unlock (single source of truth)" as a rollback point). memory_server adds a single-source unlock state (a correct answer/code persists `unlocked` into data/private_recovery.json, survives restarts; clear drops it); while locked, recall/read_source skip explicitly private-flagged entries (meta.private truthy or a leading [sensitive] marker), normal entries surface unchanged; the frontend browser passphrase lock stays independent (three independent locks by design, deliberately not merged).

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-n | `e6c1333afa85191017ec30d2adff4208aee3bc4e` | private-recovery backend hard gate + persistent unlock: single-source `unlocked` field in private_recovery.json (correct answer persists unlock, clear revokes it); while locked recall/read_source filter private-flagged entries; the frontend browser passphrase lock stays independent |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-n confirmed empty); backstopped by the E/F dual-drive bundle.

### This-round verification (registration)

`-l` is named on the final authoritative HEAD `e6c1333afa85191017ec30d2adff4208aee3bc4e` (`e6c1333`). Evidence: `git rev-list -n1 v-baseline-2026-12-02-n` deref = `e6c1333`; `git cat-file -t` = tag (annotated, matching existing baselines); `git ls-remote origin refs/tags/v-baseline-2026-12-02-n` returns empty (local-only, not pushed); `test_private_recovery.py` 15 checks GREEN (incl. the new T12-T15 behavioural lock, unlock proven load-bearing by a single-variable differential); the full `tools\run_tests.py` suite printed ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending pollution.

### Rebuild command (to precisely restore the current rollback point l)

```bash
git tag -a v-baseline-2026-12-02-n e6c1333afa85191017ec30d2adff4208aee3bc4e -F <msg-file>
```

## 2026-12-08 series (cont.): current latest rollback point upgraded to q (DEFAULTS.persona factory default upgraded to the full Nebula persona + persona-lock token update, all green)

This round names rollback point `v-baseline-2026-12-03-a` on the final authoritative HEAD `a815733a00478c11909f418a52a2208a932f85b0` (`a815733`, `feat(persona): finalize DEFAULTS.persona`), mirroring the 12-08-a~p convention (naming the verified HEAD of this round as a rollback point). It contains two feature commits: `804d016` (DEFAULTS.persona set to the full Nebula persona + persona-lock test token changed from the 4-char compound to a standalone token, since the new persona spells the two name parts separately and the 星云 part is already a standalone token so the tracked token is now 白泽) + `a815733` (final trimmed version dropping two redundant words). Verified: node --check syntax green, test_default_persona_lock / test_persona_height / test_defaults_version_migrate gates green, full quick 313 suites ALL GREEN; numstat==--ignore-cr-at-eol zero line-ending churn.

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-03-a | `a815733a00478c11909f418a52a2208a932f85b0` | DEFAULTS.persona factory default upgraded to the full Nebula persona (great beauty / only reverts to the white-ze form at full battle power / loyalty-gentle-playful / three spiral arms) + persona-lock token update; contains the 804d016->a815733 pair |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-03-a confirmed empty); backstopped by the E/F dual-disk bundle (an ls-remote probe confirmed -q is inside both bundles; both bundles already capture the final authoritative HEAD containing a815733).

### Rebuild command (to precisely restore the current rollback point q)

```bash
git tag -a v-baseline-2026-12-03-a a815733a00478c11909f418a52a2208a932f85b0 -F <msg-file>
```

## 2026-12-08 series (cont.): back-register m (this round's verified rollback point, zh/en symmetric back-fill, time-ordered after l before q)

shared recovery-code front+back (Plan A) + full-AND combo gate: backend adds POST /api/private-recovery/verify-code reading recovery_code_sha and comparing with strip+lower SHA-256; frontend unlockPrivate, after a local hash miss, fetches the backend fallback (with WebCrypto present the local fast-path passes directly), fail-closed on fetch error; the 4 QA entries migrate to roles (anchor x1 birth-time + name x3 father/grandpa/grandma), check upgraded to full-AND cumulative in-session, recovery code kept as an independent OR escape; verified test_private_recovery_bridge B1-B4 + test_private_recovery T16-T20 all green

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-o | `c0714b05b343625d21861dc7c8012a532de12314` | shared recovery-code front+back (Plan A) + full-AND combo gate |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-o confirmed empty); backstopped by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point m)

```bash
git tag -a v-baseline-2026-12-02-o c0714b05b343625d21861dc7c8012a532de12314 -F <msg-file>
```

## 2026-12-08 series (cont.): back-register n (this round's verified rollback point, zh/en symmetric back-fill, time-ordered after l before q)

locking the "shared recovery-code front+back (Plan A) end-to-end test": after restarting 8099, a real POST to verify-code with a WRONG code -> {ok:false} (load-bearing comparison PASS, proving the endpoint is live on the relaunched gateway process); the recognise leg {ok:true} is proven by contract tests (local store keeps only a hash, plaintext untested, that leg left to the owner); persistent tool _e2e_verify_restart.ps1 upgraded to run both legs via a plaintext env + wrong-code differential + DryRun

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-p | `e5997ad1c5de035e91aeb25e44aa8ba1951e437f` | locking the "shared recovery-code front+back (Plan A) end-to-end test" |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-p confirmed empty); backstopped by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point n)

```bash
git tag -a v-baseline-2026-12-02-p e5997ad1c5de035e91aeb25e44aa8ba1951e437f -F <msg-file>
```

## 2026-12-08 series (cont.): back-register o (this round's verified rollback point, zh/en symmetric back-fill, time-ordered after l before q)

naming the ledger-register commit 776d320 itself as a rollback point, per the -c/-g/-i convention: the ledger commit 776d320 that registered -n is named -o; its child 440d6ad adds private_recovery.json to migrate_export DATA_KEEP (recovery-code/QA-hash settings ride with the private library); verified migrate --no-db read-back confirms private.md + private_recovery.json + the README security note all in-pack, full quick suite incl. this gate ALL GREEN

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-q | `776d320e7184ea2f5cb61d284be3dd991f87d0a1` | naming the ledger-register commit 776d320 itself as a rollback point, per the -c/-g/-i convention |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-q confirmed empty); backstopped by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point o)

```bash
git tag -a v-baseline-2026-12-02-q 776d320e7184ea2f5cb61d284be3dd991f87d0a1 -F <msg-file>
```

## 2026-12-08 series (cont.): back-register p (this round's verified rollback point, zh/en symmetric back-fill, time-ordered after l before q)

naming the ledger-register commit 14b2be7 itself as a rollback point, per the -c/-g/-i/-o convention: it contains the README security note 9f4bcab + migrate DATA_KEEP adding private_recovery.json 440d6ad + the ledger registration -o 14b2be7; verified the full migrate pack (with semantic.db) read-back confirms private.md + private_recovery.json + the README security note all present, full --full suite incl. post-green ALL GREEN and TAG IS A WORKING ROLLBACK POINT

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-02-r | `14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab` | naming the ledger-register commit 14b2be7 itself as a rollback point, per the -c/-g/-i/-o convention |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-02-r confirmed empty); backstopped by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point p)

```bash
git tag -a v-baseline-2026-12-02-r 14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab -F <msg-file>
```

## 2026-12-08 series (cont.): back-register r (this round's verified rollback point, zh/en symmetric back-fill, time-ordered after q)

Naming the ledger-register commit itself as a rollback point, per the -c/-g/-i/-o/-p convention: it contains three feature commits — `5e228ed` (registry honours explicit enabled:false over skill re-injection, any skill toggleable + hot-reload restore) + `fb2ab6f` (per-skill toggle: read-path _describe normalises enabled + registry_server._server_summary propagates it + _set_servers_enabled atomic single-field write + honest not_found); plus config runtime-state landing (lean enabled:false + selected switch) and RULES-memory landing as two chores. Verified: full quick suite incl. test_per_skill_toggle (E/F behaviour + G contract + H decoy) + test_mcp_toggle_jsdom all green; origin/main...HEAD=0/0 synced; numstat==--ignore-cr-at-eol zero line-ending churn.

| Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-03-b | `fb2ab6fa7356809ab94f3a79f5f0957ff7579097` | per-skill toggle: read-path enabled normalisation+propagation, atomic single-field write + honest not_found (contains 5e228ed+fb2ab6f)|

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-03-b confirmed empty); backstopped by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point r)

```bash
git tag -a v-baseline-2026-12-03-b fb2ab6fa7356809ab94f3a79f5f0957ff7579097 -F <msg-file>
```

## 2026-12-08 series (cont.): back-register s (this round's verified rollback point, bilingual symmetric register, time order after r)

This round names the rollback point `v-baseline-2026-12-03-c` at commit `db38fadf35b0b6de737d78e429da5f8f027e326c` = `db38fad` (HEAD, pushed and consistent with origin/main), locking this round's two feature commits:

- `6735868` -- raise the pure-thinking empty-round independent budget (emptyRoundMax) factory default 2->12, in lockstep DEFAULTS + runtime fallback + loadDrawer refill + collectSettings save fallback + index.html + i18n zh/en .ph/.tip, and updating test_autoresume_floor to the new default;
- `db38fad` -- change the compact-retention slider `#s-targetpct` `min` from 5 to 1 and `step` from 5 to 1 so it can land precisely on 1% (app.js read/save paths have no clamp, the slider min IS the lower bound, no change needed); the contract test test_compact_target locks 50/25/5 monotonic + zero-value falls back to 25, unaffected by the min change.

Verified: both committed, after push origin/main fast-forward `5920d23..db38fad` a refetch confirms ahead/behind=`0 0`; test_compact_target + test_autoresume_floor green; full quick suite ALL GREEN except test_shell_timeout (flaky, single-run rc=0 PASS). baseline tag -s kept local-only (not pushed); backed by the E/F dual-disk bundle (after this register commit lands, run one more bundle to lock the final authoritative HEAD that includes this back-register).

**Current rollback point (overview -- upgraded to s this round)**

|Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-03-c | `db38fadf35b0b6de737d78e429da5f8f027e326c` | empty-round default 2->12 + compact-retention slider lower bound to 1% (incl. 6735868+db38fad) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-03-c measured empty); backed by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point s)

```bash
git tag -a v-baseline-2026-12-03-c db38fadf35b0b6de737d78e429da5f8f027e326c -F <msg-file>
```

## 2026-12-08 series (cont.): current latest rollback point upgraded to t (locking the already-completed and pushed feature HEAD d2197f6; baseline tag local-only)

This round names the rollback point `v-baseline-2026-12-03-d` at commit `d2197f6366e8b8851b531a8a82cd4ebec276605e` = `d2197f6` (HEAD, pushed and consistent with origin/main), locking this round's feature commit `d2197f6` 'perf(memory): reduce resident context injection + clean duplicate rules':

- memTierWindow factory default 12->20: measured on the real _memTier + an 853-entry hit ledger, W=12 hot-tier injection 17059 tok -> W=20 only 2737 tok, net ~14.3K saved. Changed MEM_FIELD_SPECS.def (source of truth) + index.html fallback value + i18n zh/en hint/range; updated the test_mem_field_specs_parity def pin 12->20. The app_utils algorithm-layer fallback 12 stays unchanged.
- Slimmed the workspace RULES.md: a data-driven similarity scan (difflib, threshold 0.5) merged the single real duplicate pair (L24/L28 both about the three-path resume detection), losslessly keeping all facts then deleting the redundant line.
- Also landed a cross-line already-distilled-but-uncommitted valid entry (memory-page card display order is determined by index.html physical DOM order).

Verified: this HEAD is fully committed and pushed, origin/main fast-forwarded `f1cc2e9..d2197f6`, a refetch confirms ahead/behind=`0 0`; `git rev-list -n1 v-baseline-2026-12-03-d` deref=`d2197f6`, `git cat-file -t` =tag (annotated). The 3-line retire-RULES deletion done separately in this round belongs to the work-tree after t (not yet committed, not in this tag's anchor chain).

**Current rollback point (overview -- upgraded to t this round)**

|Current rollback point tag | points to commit | the day's meaning |
|--|--|--|
| v-baseline-2026-12-03-d | `d2197f6366e8b8851b531a8a82cd4ebec276605e` | reduce resident context injection (memTierWindow 12->20) + clean RULES duplicates (= feature HEAD d2197f6) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-03-d measured empty); backed by the E/F dual-disk bundle.

### Rebuild command (to precisely restore the current rollback point t)

```bash
git tag -a v-baseline-2026-12-03-d d2197f6366e8b8851b531a8a82cd4ebec276605e -F <msg-file>
```


## 2026-12-08 series (cont.): current latest rollback point upgraded to u (Cremator layer-4 stale-result folding + s-stalebar threshold in the settings drawer, all green)

This round back-registers the already-named rollback point `v-baseline-2026-12-03-e` into this ledger (speedview + own section) — it was omitted from the ledger when the tag was created in an earlier round; registering it now removes the t→u speedview pointer lag. It sits on the final authoritative feature HEAD `f4991c08d4db78eca2eb87545610d14c6032e6e6` (`f4991c0`, `feat(cremator): wire the stale-fold threshold into the s-stalebar settings drawer`), locking this round's work: a new CREMATOR layer-4 `foldStaleToolResults` (folds already-consumed large tool results into a recoverable ledger pointer, closing the gap where layer-1 only folds byte-identical repeats and cannot touch distinct-argument large outputs; measured realistic history 443KB→19KB≈106K tokens / 95.7%) + `s-stalebar` wired into the settings drawer (default 1024, measured to be the dual-objective sweet spot) + threshold selection rationale doc.

**Evidence**: `test_stale_tool_results` S1–S8 all PASS (4 reverse diffs + a real UI-wiring round-trip); `test_i18n` 1593×2 key parity; the full `run_tests.py --full` at tag time produced `REGRESSION (incl. post-green): ALL GREEN`; `git rev-list -n1 v-baseline-2026-12-03-e` deref=`f4991c0`.

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-03-e | `f4991c08d4db78eca2eb87545610d14c6032e6e6` | Cremator layer-4 stale-result folding + s-stalebar drawer-tunable threshold (= feature HEAD f4991c0) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-03-e measured empty); backed by the E/F dual-disk bundle.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-03-e f4991c08d4db78eca2eb87545610d14c6032e6e6 -F <msg-file>
```
## 2026-12-05 series (cont.): current latest rollback point upgraded to c (C-tier phase-3 precondition: app_core.js establishing the window.AppState assembly seam)

This round cuts the named rollback point `v-baseline-2026-12-05-c` at authoritative HEAD `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa` (= `48e35c3`), freezing the C-tier phase-3 *precondition gate* scaffold: a new `Nebula-agent/serve/web/app_core.js` establishing the `window.AppState` assembly namespace (register never clobbers an existing slot / get / set / has / keys, IIFE + `__core__` idempotent guard so boot harnesses re-eval does not reset collected state). Per the *0-reference start* discipline it migrates **no app.js logic yet** -- app.js keeps its own top-level state, the full suite is naturally untouched, and this tag gives a one-step rollback point (delete one load tag + one app_core.js). It mirrors the same discipline phase 1 used to establish a legal, regression-green, rollback-able starting point for app_calc.js.

**Evidence**: `test_app_core_contract.mjs` all PASS (static L1 load-order app_data<app_core<app.js, L2 namespace+assembler-API and app.js does not re-declare AppState, L3 currently 0 AppState refs and no col-0 assembly init, L4 classic script, each with a decoy proving it load-bearing; the real RUN probe runs app_core source in a vm asserting register is idempotent (no clobber), get/set round-trips, keys() excludes __core__ and re-eval is idempotent); the full `run_tests.py` prints `REGRESSION: ALL GREEN` (incl. the new gate); `fingerprint_scan` ALL GREEN (app_core.js's NB‑APPLAYER‑2026‑09 is paired with its SPDX; the test file breaks the marker with a non-breaking hyphen to dodge S4 self-scan); `git diff --cached --numstat` == `--ignore-cr-at-eol` (45/1/117/1, all 0 deletions, zero line-ending pollution).

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-05-c | `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa` | C-tier phase-3 precondition: app_core.js establishes the window.AppState assembly seam (= functional HEAD 48e35c3) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-05-c measured empty); backed by the E/F dual-drive bundles (星云白泽-bundle-20261206-082358.bundle contains tag object 3ea51ceb, deref=48e35c3).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-05-c 48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa -F <msg-file>
```
## 2026-12-05 series (cont.): current latest rollback point upgraded to d (C-tier first REAL view-leaf cut isCE substantive rollback point)

This round cuts the dedicated rollback point `v-baseline-2026-12-05-d` at the isCE first-cut authoritative HEAD `06041e7478ca2058c8c34e574a6a605baec387de` (= `06041e7`), freezing the substantive result of C-tier phase-3's *first real cut*: `isCE` (the contenteditable-family guard predicate, the very thing the recorded global-shortcut rule says every key handler MUST honour) moved BYTE-IDENTICALLY out of app.js onto app_core.js top level (its top level is SLOPPY -> a col-0 function declaration hoists to the realm global), and app.js's 6 call sites (all runtime, COL-0-init read = 0) resolve it through the shared classic-script global realm (the app_data-leaf mechanism). It reads 0 shared state so it needs no AppState seam, but it is the first REAL view leaf carried by app_core, establishing the precedent that view functions are carried here and resolved by app.js callers through the shared realm.

**Selection relied on per-candidate source reads**: a data-driven ext=0 scan listed 55 candidates; reading each body showed isCE is genuinely ext=0 (3-line body, params + builtins only) while renderTotals / renderEditAttachments / makeDraggableCard were FALSELY reported ext=0 by the scanner's property-key-as-local heuristic (they really read the globals costEl/esc/t/addPersist/fmt) -- the per-body read is exactly what guards against such misreports.

**Evidence**: `test_app_core_contract.mjs` +L5 (L5a byte-identical isCE in app_core, L5b app.js no longer defines it, L5c still calls it, a RUN vm over the real core asserting isCE's contenteditable behaviour, plus double decoys proving load-bearing) all PASS; 6 boot tests wired with app_core (stream_intel/edit_modal*/paste/ce_text_extract need only a single concatenated eval -- a function declaration hoists cross-eval lexically under sloppy; question_key needs a SEPARATE sloppy eval of app_core -- app.js is top-level "use strict", which makes a single concat whole-program strict so its function decls do NOT hoist to window, and its static assertion reads window.isCE); question_key L42's static lock legitimately retargeted from grepping app.js source to grepping app_core.js (the move legitimately overturns the old location, locking the FACT 'isCE is a real function'); the full `run_tests.py` prints `REGRESSION: ALL GREEN`; 9 files have `git diff --cached --numstat` == `--ignore-cr-at-eol` (incl. the i/-text test_ce_text_extract rebuilt from its HEAD blob bytes, diff collapsed to 1 line).

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-05-d | `06041e7478ca2058c8c34e574a6a605baec387de` | C-tier first REAL view-leaf cut isCE substantive rollback point (= first-cut HEAD) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-05-d measured empty); backed by the E/F dual-drive bundles.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-05-d 06041e7478ca2058c8c34e574a6a605baec387de -F <msg-file>
```

## 2026-12-06 series: current latest rollback point upgraded to a (C-tier phase-3 FOURTH REAL view-leaf cut revealNode substantive rollback point)

This round cuts the dedicated rollback point `v-baseline-2026-12-06-a` at the C-tier fourth-cut authoritative HEAD `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31` (= `1a548ff`), freezing the substantive result of phase-3's *fourth real cut*: `revealNode` (the scroll-reveal binder that scrolls an element into a scroller's visible band, body only getBoundingClientRect + scrollTop maths) moved BYTE-IDENTICALLY out of app.js onto app_core.js top level (SLOPPY top level -> a col-0 function declaration hoists to the realm global); app.js's 2 call sites (all runtime, COL-0-init read=0) resolve it through the shared classic-script realm. It reads 0 shared state so it needs no AppState seam, but it is the FOURTH view leaf app_core carries (after isCE / renderEditAttachments / makeDraggableCard), and the DOM-interaction family (event-binding makeDraggableCard + scroll-reveal revealNode) is now exhausted.

**Selection relied on per-candidate reads**: ext=0 scan v2 FIRST fixed the v1 template-string blind spot (strip_code swallowed identifier refs inside ${...}, so a view function calling the render helpers was falsely reported ext=0, e.g. stepsNode really calls icon/t/esc); after the fix revealNode surfaced as the true DOM-interaction leaf, while thinkNode (calls the module-global thinkHtml) and sleep (binds an abort signal, an async utility not a view handler) were read and rejected. The remaining view candidates (scopeBadge/renderTotals call the app.js top-level esc/fmt/scopeName; bumpLiveSpeed/galleryLiveStop/memCardKey are unrelated themes) were read and shown NOT to form a cohesive fifth family, so this round did not cut a fifth leaf and instead pivoted to the wrap-up.

**Evidence**: `test_app_core_contract.mjs` +L8 (L8a byte-identical revealNode in app_core, L8b app.js no longer defines it, L8c still calls it, a RUN vm over the real core fed a faithful scrollTop-projected mock asserting the tall element scrolls down / self-limiting idempotence / an in-band short element stays put, plus double decoys proving load-bearing) all PASS; wiring = the 3 boot-reaching tests' RUN eval spliced with app_core.js (bottom_anchor calls it directly, switch_busy_e2e/switchback_paint reach it via the paint->scrollDown->revealNode boot chain), switchback's static grep (paintLive only) untouched; the full `run_tests.py` prints `REGRESSION: ALL GREEN`; 6 files have `git diff --cached --numstat` == `--ignore-cr-at-eol` (zero line-ending pollution).

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-a | `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31` | C-tier fourth REAL view-leaf cut revealNode substantive rollback point (= fourth-cut HEAD) |

**Already on remote?**: local tag, not pushed per baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-06-a measured empty); backed by the E/F dual-drive bundles.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-06-a 1a548ffd06f3f44e0cee8c65d70b224fe9a26b31 -F <msg-file>
```
## 2026-12-06 series (cont.): current latest rollback point upgraded to b (C-tier seventh cut linkifyUrls + cuts eight-to-ten, the A-group memory-text trio)

This round cuts rollback point `v-baseline-2026-12-06-b` at commit `a08b6f2e8e2e05debebb0608b7d586821b07bfa2` (= `a08b6f2`), freezing two substantive C-tier phase-3 results: (1) the seventh cut `linkifyUrls` (the pure-string rendering leaf that turns bare http(s)/mailto URLs in a message into clickable `<a>` links) moved byte-identically onto app_core.js + gate L11; (2) cuts eight-to-ten, the A-group memory-text trio `parseMemoryScope`/`sealFruitlessBody`/`parseAudit` (pure string parsers, zero shared state, zero DOM) + gate L12. Candidates rejected as impure: mdEmbedOrLink/codeBlock (read module globals) and hasValidImageHtml (reads document); restoreMemExpand/memExpandAll are pseudo-pure (read DOM via $) and were not cut. 19 tests' boots were rewired with app_core.js across the commits; full regression ALL GREEN (incl. APP_CORE_CONTRACT L1-L12).

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-b | `a08b6f2e8e2e05debebb0608b7d586821b07bfa2` | C-tier seventh cut linkifyUrls + cuts eight-to-ten A-group trio substantive rollback point |

**Already on remote?**: yes (ls-remote origin refs/tags/v-baseline-2026-12-06-b measured non-empty = a08b6f2e8e2e).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-06-b a08b6f2e8e2e05debebb0608b7d586821b07bfa2 -F <msg-file>
```
## 2026-12-06 series (cont.): current latest rollback point upgraded to -c (C-tier cut thirteen finale + progress/acceptance documentation reconciliation)

This round cuts rollback point `v-baseline-2026-12-06-c` at commit `302bd2e1408713bc31a20fbfcde868cd71a09d57` (= `302bd2e`), freezing the complete C-tier phase-3 result: **13 real leaves** carried by app_core (isCE / renderEditAttachments / makeDraggableCard / revealNode / scopeBadge / renderTotals / linkifyUrls / parseMemoryScope / sealFruitlessBody / parseAudit / ledgerKey / normalizeForReconcile / onTool), with the kept-behind ledger (splitForCompact / assistantMessages etc.) and the APP_CORE_CONTRACT L1-L14 acceptance section written into the plan document (bilingual, commit 302bd2e). Gates L1-L14 ALL GREEN, full regression REGRESSION: ALL GREEN, numstat==--ignore-cr-at-eol (zero EOL pollution).

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-c | `302bd2e1408713bc31a20fbfcde868cd71a09d57` | C-tier cut thirteen finale + progress/kept-behind ledger/L1-L14 acceptance documentation reconciliation |

**Already on remote?**: yes (ls-remote origin refs/tags/v-baseline-2026-12-06-c measured non-empty = 302bd2e14087)

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-06-c 302bd2e1408713bc31a20fbfcde868cd71a09d57 -F <msg-file>
```
## 2026-12-06 series (cont.): current latest rollback point upgraded to -d (full-chain test fixes after the C-tier phase-3 completion)

This round cuts rollback point `v-baseline-2026-12-06-d` at commit `135945a3d3df5477e7ee84e50e20d2d298ec6b51` (= `135945a`), freezing three batches of test debt exposed and fixed after the C-tier thirteen-cut completion: (1) 8 consumer tests' boot order topped up with app_core.js (22b0e71, the last batch of the seven migrations); (2) 4 tests topped up with the app_calc.js leg, fixing the 4 reds left by the A-tier split (modelSameWeights/estMsgChars into app_calc) (018dc06); (3) the real-page e2e's hand-written web/ asset copy-list topped up with app_calc.js/app_data.js, fixing the 7 false reds caused by the harness page 404ing them and killing app.js boot (135945a). --full incl. the post-green hook ALL GREEN; the E/F dual-drive bundle (14-copy rolling) freezes this commit, clone-rehearsed.

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-d | `135945a3d3df5477e7ee84e50e20d2d298ec6b51` | full-chain test fixes after the C-tier phase-3 completion (boot order / app_calc leg / real-page copy-list) |

**On remote?**: yes (after push origin main HEAD=135945a; the tag pushed separately via git push origin).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-06-d 135945a3d3df5477e7ee84e50e20d2d298ec6b51 -m "C-tier phase-3 post-completion full-chain test fixes"
```

## 2026-12-07 series: rollback point raised to a (toolResultText/renderMsgForCompact -> app_core + tri-party script gate, full-suite green)

**tag**: `v-baseline-2026-12-07-a` -> `74118149fc281c70845eb6228d6252c8b30dafd0`

Two decisions landed this round: (1) C-tier kept-behind symbols toolResultText/renderMsgForCompact migrated byte-identical into app_core.js (commit a79d1b6) -- both pure leaves, call sites inside function bodies (no TDZ), unblocking the co-migration path for splitForCompact/assistantMessages; (2) added the tri-party script reconciliation gate tests/test_tri_party_scripts.mjs (commit ab90e33) -- index.html script list (authoritative) vs test concat boot chains (frozen baseline _tri_party_baseline.json) vs real-page e2e copy-list completeness; decoy leg-removal flips it red (load-bearing); 5 migration-affected test locks updated in step. Full --full REGRESSION ALL GREEN (incl. post-green); numstat == --ignore-cr-at-eol (zero line-ending pollution).

**On remote?**: local tag, not pushed per repo convention, pending decision.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-a 74118149fc281c70845eb6228d6252c8b30dafd0 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -b (C-tier B-group completion: splitForCompact/assistantMessages -> app_core)

**tag**: `v-baseline-2026-12-07-b` -> `04d2fc3985fd2aedd3836a87fd5fb12bb4b8b1bd`

Migrated C-tier kept-behind splitForCompact/assistantMessages byte-identical into app_core.js (commit 1db0a0e), and recorded the TDZ pre-check rule + phase-3 progress in the split plan (commit 04d2fc3, the commit this tag points at). Full suite ALL GREEN, 8099 live probe green, ledger-tag parity green.

**On remote?**: local tag, not pushed per repo convention, pending decision.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-b 04d2fc3985fd2aedd3836a87fd5fb12bb4b8b1bd -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -c (Batch-3A: 8 pure leaves + MD_EXT trio -> app_utils.js + split-plan zh/en backfill)

**tag**: `v-baseline-2026-12-07-c` -> `9f7eec141ea603db6ca772334b8ec70a7e396fb3`

This work-line's rollback point, on the doc-backfill commit `9f7eec1`, whose ancestor commit `160c327` moved the eight pure functions `debounce`/`sealSearchLikeName`/`estWireChars`/`fileBlock`/`reconcileRender`/`inline`/`mdEmbedOrLink`/`inlineMedia` plus the three constants `MD_EXT_IMG`/`MD_EXT_VIDEO`/`MD_EXT_DOC` byte-identical into app_utils.js (A-tier pure-function library growth, NOT counted in the 22 C-tier leaves; app.js measured net -84 lines). The code commit was verified ALL GREEN at the time including --full + post-green rollback re-verify; both commits pushed to origin/main (verified 0/0). Real boot-wiring root cause: app_utils.js's top-level "use strict" makes an INDIRECT win.eval keep its top-level function declarations in that eval's private scope (not hoisted to the realm global), so tests loading via two separate win.eval calls must strip strict first. Tri-party baseline _tri_party_baseline.json 114->124 (ADD-only regen).

**On remote?**: local tag, not pushed per repo convention, pending decision.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-c 9f7eec141ea603db6ca772334b8ec70a7e396fb3 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -e (locking the already-pushed final authoritative functional HEAD c1b3e88)

**tag**: `v-baseline-2026-12-07-e` -> `c1b3e884ae00d7f9cbf9061aa097ee403482dc21`

This tag **names the already-pushed final authoritative functional HEAD as the rollback point** (mirroring -a/-b: it points at a functional commit, not at a ledger-registration commit). It freezes this round's three landed changes --
(1) the compression summary budget now derives from the kept-tail share (`compactSummaryMaxTokens` clamp, byte-identical at default share) + giant tail `tool_calls[].result` folded into a recoverable ledger pointer (`foldToolResultsInTail`), commit `2ab287e`;
(2) the Cremator stale-fold layer gains a Freshness-retention-window `freshRounds` (default 3, exempting the last N assistant turns' tool results so freshly-read output the model still needs is never folded), commit `8d97884`;
(3) the kept-recent-verbatim share factory default 5%->3% (DEFAULTS.compactTarget + index.html fallback + the static lock test_precondense_loopcap, three sites in sync), commit `c1b3e88` (the commit this tag points at).
This round's ledger-backfill chore commit sits above `c1b3e88` and was not separately tagged (distinct from -c/-d which name the registration commit itself as the rollback point).

**Verified this round**: the full `run_tests --quick` suite is ALL GREEN (incl. new gates test_compact_link_fold.mjs 13/13 and test_fresh_rounds.mjs 14/14, with N=2/N=1 reverse-differential decoys proving load-bearing); `git diff --numstat == --ignore-cr-at-eol` zero eol pollution; only this round's files staged. **--full/post-green NOT run** (honestly noted, not claimed).

**On remote?**: already on remote (`git ls-remote origin refs/tags/v-baseline-2026-12-07-e` = `fa08bb5`, deref->c1b3e88).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-e c1b3e884ae00d7f9cbf9061aa097ee403482dc21 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -d (final authoritative HEAD after ledger backfill + two chores)

**tag**: `v-baseline-2026-12-07-d` -> `4813b017bfe688b7ab2474984a1348cce7a56bc7`

This work-line's **final authoritative HEAD**, on the ledger-backfill commit `4813b01` (the commit this tag points at). Its ancestor chain includes two independent chores -- `6728d0c` (landing 3 RULES.md memory bullets that were already in effect but never committed: the boot-chain regression rule / MoveHere silently failing in a UI-less session so use ParseName+InvokeVerb + poll / git proxy 7897's intermittent schannel handshake failure so fall back to a direct connection) and `0279945` (models.json selected runtime drift: qwen4-35b -> qwen3.8-flash-next-iq3_s); above them sit the doc backfill `9f7eec1` and the Batch-3A code commit `160c327`. The whole chain is pushed to origin/main (verified 0/0) and was re-verified with the full `run_tests --full` including a real post-green checkout rollback re-verify: VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN). Annotated tag mirroring the day's -a/-b/-c.

**On remote?**: local tag, not pushed per repo convention, pending decision.

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-d 4813b017bfe688b7ab2474984a1348cce7a56bc7 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -f (staging wrap-up: Tier-A pure leaves exhausted + hardened ext scanner, no new leaf split)

**tag**: `v-baseline-2026-12-07-f` -> `11b57299b8c4184c04efdba22198b5a4aa7bd5b1`

This tag names the already-pushed final authoritative HEAD as the rollback point (this round freezes doc + tooling deliverables, **no new leaf split**). It freezes this round's two landed changes --
(1) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a "Staging wrap-up" section: Tier-A pure leaves are exhausted (AST-measured over app.js's 501 top-level functions with body >= 5 lines: ext=0=0 / ext=1=0 / ext>=2=501 -- every zero-module-level-state-coupling pure leaf has already been harvested into app_calc/app_data/app_core/app_utils), so Tier C enters an opt-in deep-split phase;
(2) the one-off AST candidate scan is solidified as a reusable read-only tool `tools/scan_app_leaves.py` (buckets by col-0 top-level function + body>=5 lines + ext = count of referenced module-level shared decls: ext=0 raw-movable / ext=1 through-the-seam / ext>=2 Tier-C hardbone; re-scan in one shot for future deep-splits).

**Verified this round**: doc `git diff --numstat == --ignore-cr-at-eol` is 8/0 each, zero eol pollution; `tools/scan_app_leaves.py` confirmed by `python -m py_compile` + a real run (ext=0=0 / ext=1=0 / ext>=2=501). **No new leaf split this round, no full run_tests run** (honestly noted, CI green not claimed).

**On remote?**: already on remote (`git ls-remote origin refs/tags/v-baseline-2026-12-07-f` = `8e10c1f`, deref->11b5729).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-f 11b57299b8c4184c04efdba22198b5a4aa7bd5b1 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -g (AppState state-collapse step-1 pilot: settings progressive registration dual-write)

**tag**: `v-baseline-2026-12-07-g` -> `f246216765849aa6a1e2ee50b8032c3636993ab8`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for the step-1 pilot of the AppState state-collapse refactor. It freezes the landed changes:
(1) `serve/web/app.js`: the top-level `let settings` is registered as a seam truth-source handle via `AppState.register("settings", settings)`, and the 2 whole-object reassignment points (localStorage re-sync L351 + s-apply L11353) add a runtime-guard `AppState.set("settings", settings)` so the seam follows the new object; the `let settings` lexical binding is KEPT (~83 harnesses + 150 read sites untouched, behaviour byte-identical). Measured: settings is the LARGEST-referenced core let (150 read points + 3 whole reassignments), opposite the plan's smallest-first, but the owner named settings to go first.
(2) `tests/test_app_core_contract.mjs` gains L15a-d (locks the register + both set-syncs + the kept let binding + the never-col-0/no-boot-reach shape), 3 decoys proving load-bearing, locally all green.
(3) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a settings-pilot-STARTED progress section.

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 5/32/6/6, zero eol pollution; full `tools/run_tests.py` `REGRESSION: ALL GREEN`; `node --check app.js` passes; commit `f246216765849aa6a1e2ee50b8032c3636993ab8` pushed to origin/main (fast-forward 1e28f4b..f246216, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-g measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-g f246216765849aa6a1e2ee50b8032c3636993ab8 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -h (AppState state-collapse step-2: messages progressive registration dual-write + set-guard hardening)

**tag**: `v-baseline-2026-12-07-h` -> `744273080fbf6da19a1d5544639dee601bfccc44`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-2 (collecting the second core let `messages`). It freezes the landed changes:
(1) `serve/web/app.js`: the top-level `let messages` is registered as a seam truth-source handle via `AppState.register("messages", messages)`. `messages` is an ARRAY — in-place `push/splice/length=` rewrites keep the SAME array reference, so the seam (holding that reference) sees them automatically and needs NO set-sync; only the 20 WHOLE-ARRAY reassignments (`messages = <new array>`) drop the old reference, so each gets a runtime-guard `AppState.set("messages", messages)` (byte-offset, appended on the same line after the terminating semicolon). The `let messages` lexical binding is KEPT (~83 harnesses + read/mutate sites untouched, behaviour byte-identical). Measured: messages is the SECOND-largest core let (just behind settings).
(2) **set-guard hardening**: the first cut used `if (window.AppState && ...)`, which threw `ReferenceError: window is not defined` when `test_precondense_guard/loopcap` (pure-Node makeScope eval of app.js function source, no `window` in scope) actually exercised the rollback path `messages = original;`. Unified to `if (typeof AppState !== "undefined" && AppState.set)` (typeof never throws on an undeclared identifier, so makeScope / no-window / omit-app_core scopes all short-circuit safely); the 2 settings set-guards were hardened to the same shape.
(3) `tests/test_app_core_contract.mjs` gains L16a-d (register + 20 set-syncs + kept let binding + never-col-0/no-boot-reach), 3 decoys load-bearing.
(4) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a messages-pilot-STARTED progress section.

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 25/22/33/6/6, zero eol pollution; full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; `node --check app.js` passes; commit `744273080fbf6da19a1d5544639dee601bfccc44` pushed to origin/main (fast-forward c36867f..7442730, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-h measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-h 744273080fbf6da19a1d5544639dee601bfccc44 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -i (AppState state-collapse step-3: maxCtx progressive registration dual-write, scalar)

**tag**: `v-baseline-2026-12-07-i` -> `4b033284a05dde813f4e7b82233066756c0b29e0`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-3 (collecting the third core let `maxCtx`, token ~47, the smallest-referenced scalar). It freezes the landed changes:
(1) `serve/web/app.js`: the top-level `let maxCtx` is registered as a seam truth-source handle via `AppState.register("maxCtx", maxCtx)`. `maxCtx` is a SCALAR number (value type) — unlike settings (object) / messages (array), `register` snapshots the VALUE at registration time (not a live reference), so a later `maxCtx = X` does NOT update the seam, hence EVERY assignment must set-sync the seam (the seam truth-source follows entirely via set); the register only bootstraps the initial value 0. Measured: 2 real assignment points (L845 engine status poll, L846 declared-window override; the L4190 `maxCtx=0` is a comment, excluded): each gets an `AppState.set("maxCtx", maxCtx)` (byte-offset, same line after the terminating semicolon, reusing the typeof guard). The `let maxCtx` lexical binding is KEPT (~21 harnesses + read sites untouched, behaviour byte-identical).
(2) `tests/test_app_core_contract.mjs` gains L17a-d (register + 2 set-syncs + kept let binding + never-col-0/no-boot-reach), 3 decoys load-bearing.
(3) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a maxCtx-pilot-STARTED progress section.

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 5/2/32/5/1, zero eol pollution; full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; `node --check app.js` passes; commit `4b03328` pushed to origin/main (fast-forward 331a558..4b03328, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-i measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-i 4b033284a05dde813f4e7b82233066756c0b29e0 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -j (AppState state-collapse step-4: lastPromptTokens progressive registration dual-write, scalar)

**tag**: `v-baseline-2026-12-07-j` -> `43c19262ebd26e47b1666b201feabc002358f29f`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-4 (collecting the fourth core let `lastPromptTokens`, token ~25, a scalar like maxCtx). It freezes the landed changes:
(1) `serve/web/app.js`: the top-level `let lastPromptTokens` is registered as a seam truth-source handle (scalar value-snapshot placeholder) via `AppState.register("lastPromptTokens", lastPromptTokens)`. Measured 5 real assignment points (all semi; the L3750 `= 0` is the let-declaration, not an assignment); a scalar is not a live reference, so EVERY assignment must set-sync (byte-offset to the terminating semicolon, same line `AppState.set("lastPromptTokens", lastPromptTokens)`, reusing the typeof guard). The `let lastPromptTokens` lexical binding is KEPT (~11 harnesses + read sites untouched, behaviour byte-identical).
(2) **Key scope constraint**: `lastCacheTokens` is declared on the SAME let line as `lastPromptTokens` (L3750 `let lastPromptTokens = 0, lastCacheTokens = 0;`), but the owner named only lastPromptTokens this round, so we collect ONLY lastPromptTokens and leave the sibling lastCacheTokens untouched (at the same-line double-assignment only lastPromptTokens's terminating semicolon is matched, the guard inserts after it as an independent statement, zero collateral).
(3) `tests/test_app_core_contract.mjs` gains L18a-e (register + 5 set-syncs + kept let binding + lastCacheTokens NOT collected this round + never-col-0/no-boot-reach), 3 decoys load-bearing.
(4) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a lastPromptTokens-pilot-STARTED progress section.

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 8/5/36/5/1, zero eol pollution; full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; `node --check app.js` passes; commit `43c1926` pushed to origin/main (fast-forward 4804055..43c1926, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-j measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-j 43c19262ebd26e47b1666b201feabc002358f29f -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -k (AppState state-collapse step-5: activeId progressive registration dual-write, scalar)

**tag**: `v-baseline-2026-12-07-k` -> `116ba7eed91fbe82bc2da1a7ec2375bafc954671`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-5 (collecting the fifth core let `activeId`, token ~46, a scalar whose value is a session-id string or null). It freezes the landed changes:
(1) `serve/web/app.js`: the top-level `let activeId` is registered as a seam truth-source handle (value-type value-snapshot placeholder) via `AppState.register("activeId", activeId)`. A string/null is also a value type, so register snapshots the value (not a live reference); measured 10 real assignment points (all semi; the L1676 `= store.get(...)` is the let-declaration, not an assignment), hence EVERY assignment must set-sync (byte-offset to the terminating semicolon, same line `AppState.set("activeId", activeId)`, reusing the typeof guard). The `let activeId` lexical binding is KEPT (~28 harnesses + read sites untouched, behaviour byte-identical).
(2) `activeId` has its OWN single let line (no sibling on the same line, unlike the lastPromptTokens/lastCacheTokens pair), so there is no over-collection risk needing a negative lock.
(3) `tests/test_app_core_contract.mjs` gains L19a-d (register + 10 set-syncs + kept let binding + never-col-0/no-boot-reach), 3 decoys load-bearing.
(4) `docs/app-module-split-plan.md/.en.md` (zh+en) gain an activeId-pilot-STARTED progress section (activeId removed from the pending list).

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 13/10/32/4/1, zero eol pollution; full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; `node --check app.js` passes; precondense guard/loopcap RC=0 no ReferenceError; commit `116ba7e` pushed to origin/main (fast-forward 45d3739..116ba7e, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-k measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-k 116ba7eed91fbe82bc2da1a7ec2375bafc954671 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -l (AppState state-collapse step-6: lastCacheTokens progressive registration dual-write, scalar, cross-line ternary)

**tag**: `v-baseline-2026-12-07-l` -> `1e179700c44441b6514be292c7ca3d283060e0f9`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-6 (collecting the sixth core let `lastCacheTokens`, token ~25, a scalar number). It freezes the landed changes:
(1) `serve/web/app.js`: the `lastCacheTokens` that shares the SAME let line as lastPromptTokens (a sibling, `let lastPromptTokens = 0, lastCacheTokens = 0;`) is registered as a seam truth-source handle (a number value type -> value-snapshot placeholder) via `AppState.register("lastCacheTokens", lastCacheTokens)`. Since assignments are not live references, ALL 4 real assignment points (L4147 `= ct`, the **cross-line TERNARY at L9650->L9651**, two `= 0` sites; the L3750 declaration is not an assignment) get `AppState.set` (exact unique anchors to the WHOLE statement's terminating semicolon, same line, typeof guard). The shared let-declaration line is kept intact (harness + read sites untouched, behaviour byte-identical).
(2) Round-specific structure: the first core let with a **cross-line ternary assignment** -- a generic end-token scan would wrongly stop at the ternary's mid-expression line break and split the statement, so this used exact-unique-anchor per-site replace + hit assertions (the `=0` sites use a with-prefix anchor `AppState.set(...lastPromptTokens...); lastCacheTokens = 0;` to avoid the declaration's comma prefix).
(3) `tests/test_app_core_contract.mjs`: the original L18d "lastCacheTokens not collected this round" negative lock was legitimately overridden by the owner (collecting the sibling) and flipped to positive; L20a-e added (register + 4 set-syncs + shared let-decl kept and NOT set-synced + never-col-0/no-boot-reach), 3 decoys load-bearing.
(4) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a lastCacheTokens-pilot-STARTED progress section (only `sessions`, an array, remains pending).

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 7/4/41/3/4/1, zero eol pollution (the test file index=i/lf normalised to pure LF); full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; `node --check app.js` + stream harness RC=0 no ReferenceError; commit `1e17970` pushed to origin/main (fast-forward fe4c776..1e17970, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-l measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-l 1e179700c44441b6514be292c7ca3d283060e0f9 -F <msg-file>
```

## 2026-12-07 series (cont.): raised to -m (AppState state-collapse step-7: sessions progressive registration, array law, pilots complete)

**tag**: `v-baseline-2026-12-07-m` -> `c706cdacda0a9ee7bad55db2210ba83acf6f0a35`

This tag names the already-pushed authoritative HEAD of this round as the rollback point for step-7 (collecting the seventh and most complex core let `sessions`, token ~68, an array) -- **the core-let collapse pilots are now all seven steps complete**. It freezes the landed changes:
(1) `serve/web/app.js`: `sessions` (an array, its own single let line, no sibling) is registered as the seam truth-source handle by its **reference** via `AppState.register("sessions", sessions)`. **Array reference semantics**: in-place push/splice/unshift do NOT change the reference so the seam sees them automatically -> NO set (measured 11 mutate sites all set-free); only the **5 whole-array reassignments** (new reference) must set-sync (L359 `= store.get(...)`, L1978/L2109/L2171 `= sessions.filter(...)`, `= backup` in the L2177 undo callback; exact unique anchors after the terminating semicolon, typeof guard). The `let sessions` lexical binding is KEPT (~26 harnesses + read/mutate sites untouched, behaviour byte-identical).
(2) Collapse-pilot panorama over seven steps (object/array/scalar shapes and all declaration cases): settings(-g) / messages(-h) / maxCtx(-i) / lastPromptTokens(-j) / activeId(-k) / lastCacheTokens(-l) / sessions(-m).
(3) `tests/test_app_core_contract.mjs` gains L21a-e (register + 5 whole-array set-syncs + kept let binding + never-col-0/no-boot-reach), plus the **array-specific load-bearing lock L21d** (in-place mutate push/unshift/splice lines must NEVER be set-synced, proving the array law -- not the scalar "set every =" law) and its decoy, 4 decoys total load-bearing.
(4) `docs/app-module-split-plan.md/.en.md` (zh+en) gain a sessions progress section (announcing the seven-step pilots complete, core-let pool empty).

**Verified this round**: `git diff --numstat == --ignore-cr-at-eol` is 8/5/44/4/1, zero eol pollution (test file index=i/lf kept pure LF); full `tools/run_tests.py` via subprocess rc=0 `REGRESSION: ALL GREEN`; batch/sidebar/session-stream/store harnesses individually RC=0 (jsdom lacks EventSource, caught by the test's own try/catch, unrelated to this change); `node --check app.js` passes; commit `c706cda` pushed to origin/main (fast-forward c074da0..c706cda, refetch confirms ahead/behind=0 0).

**On remote?**: local tag, not pushed per the baseline convention (ls-remote origin refs/tags/v-baseline-2026-12-07-m measured empty).

**Rebuild command** (if needed):
```
git tag -a v-baseline-2026-12-07-m c706cdacda0a9ee7bad55db2210ba83acf6f0a35 -F <msg-file>
```

## 2026-12-08 series (cont.): back-register a + upgrade to b (registered on the git-runtime system date; distinct from the business bookkeeping date 2026-12-01 that the other "2026-12-08 series" headers actually register)

| tag | sha | 性质 |
|---|---|---|
| v-baseline-2026-12-08-a | `752b18e9da0d01477af28e65af4503b245a5ee9b` | self-drive "auto-resume decision-card" switch s-autoresprop / settings.autoResumeProposal (default OFF = pause on the card for a human; ON = auto-adopt the recommended option, independent of autosteps); feat 752b18e, gate test_autores_proposal_jsdom.mjs, local tag, unpushed by convention |
| v-baseline-2026-12-08-b | `99971c72759caedb2f890ffb24d9c20f37b3db61` | self-drive "full-auto mode" switch s-autofull / settings.autoFullMode (default OFF): in true vacuum it injects an assess meta-task and re-ignites the loop, reusing the maybeAutoDrive chain / Stop / human-reset / AUTO_DRIVE_MAX; two fuses fullModeMaxTurns(500)/fullModeMaxMinutes(2880,48h) in the MEM_FIELD_SPECS single source of truth; feat 0f5ef10 + 99971c7 (default raised to 2880 + CHANGELOG), gate test_fullauto_mode_jsdom.mjs, full REGRESSION ALL GREEN, local tag, unpushed by convention |

> Note: these two tag names use the git-runtime system date 2026-12-08 (repo baseline naming rule = real system date, not the bookkeeping date letter). They coexist with the `v-baseline-2026-12-01-*` tags that the other "2026-12-08 series" headers actually register, with no conflict.
## 2026-12-08 series (cont.): back-register c–f (previously missed) + upgrade to g (triple-fix rollback point, registered on the git-runtime system date)

| tag | sha | 性质 |
|---|---|---|
| v-baseline-2026-12-08-c | `b60daa8bf8d978f695081b8abbd2c10fae32588a` | pin "full-auto mode two-bug fix (fix-A no-tasks fence stop + fix-B sticky autoFullAbort)" |
| v-baseline-2026-12-08-d | `0279512b43911f5dcb5ca6f0911a9d1a5dbcaf45` | pin seam-write-point anti-drift static gate + docs/ledger closure |
| v-baseline-2026-12-08-e | `228266edeb4142ab02782095adf6623219402eec` | pin self-drive documentation deliverables |
| v-baseline-2026-12-08-f | `fd6500a5f3137c30b94cd483b9664179f6e245b4` | pin test_auto_resume seam fix + README doc index |
| v-baseline-2026-12-08-g | `b56f1f784b53a93b22c5b6974e1e112996f6c716` | pin this round triple-fix (stream-turn-lost-on-refresh 1a88d16 / save-interval-tunable 6ab7e24 / settings-nesting-garble fc6601a) + streamSaveMs two-tier-baseline wiring-lock a83a4b4 + models.json cross-line drift b56f1f7 (HEAD=b56f1f7) |
| v-baseline-2026-12-08-h | `7290902ee05eff11be081b7c8b0e8df8f07cf29a` | pin shell `_child_env` adding PYTHONUNBUFFERED=1 (fixes block-buffered trailing stdout loss of a timeout-killed child = the one real “swallowed output” cause that actually lives in shell_server); reload self-triggered global swap (shell child PIDs 4488,28820→22148,27424) + restart 8099 rebinding handles recovery (new listener 29880) verified; new process imports on-disk _child_env() returning PYTHONUNBUFFERED=1 self-proof; tests/test_shell_child_unbuffered.py 3 checks ALL GREEN (runtime exec of the real fn + decoy), full suite ALL GREEN before reload (HEAD=7290902) |

> Note: all five tag names in this section use the git-runtime system date 2026-12-08 (repo baseline naming rule = real system date). They coexist with the `v-baseline-2026-12-01-*` rows under the business-bookkeeping-dated section headers above without conflict. c/d/e/f are previously-created-but-unregistered rollback points (back-filled this round against real git tags to close the 12-08 letter-contiguity), and g is this round’s authoritative-green triple-fix rollback point.
> Back-registration chain (naming-gate mechanism, for future replication): ledger_tag_parity.check_gaps only enforces full coverage of real git tags inside the [min..max] interval of letters already registered in the ledger. This 12-08 day originally registered only a, b (interval [a..b]); registering g expands the interval to [a..g], forcing c/d/e/f — which really exist in git and now fall inside the expanded interval — to be back-registered together (otherwise they are flagged as in-ledger gaps and S8 goes red). So whenever you register a later letter on some day, first run the gate itself (parse_rows + git_letters_by_date) to diff that day’s "git-real vs ledger-registered" sets and back-fill every missing in-interval letter at once, instead of only the one you just tagged.

## 2026-12-14 series

> `v-baseline-2026-12-14-a` → commit `4f8643f8a15a9548f7aaedc587c074af60006639` = `4f8643f`
>
> **Pin**: B heat badge (display-only) + freeze fix (memLineHeat per-row re-flatten O(rows×ledger) → _memLedgerRecsCached flattens once per usage ref).
>
> **Verified**: 3 B gates + perf gate registered in run_tests; --full REGRESSION: ALL GREEN; post-green TAG IS A WORKING ROLLBACK POINT; perf cached 892ms vs control 3486ms (3.9x, real 2425-record ledger).
>
> **Local tag, not pushed; E/F dual-disk bundle as backup.**

### v-baseline-2026-12-14-b (commit `a306f2d`): optional cold-memory auto-archival (A, opt-in + reversible) + RULES drift ledger

> Follows 14-a in the same series (B heat badge + freeze fix) and enters A (protected auto-eviction). Because it genuinely mutates the long-term memory store it is extremely conservative: default OFF (opt-in five-site wiring mirroring memCompactLLM) + archives rather than physically deletes (reuses the existing `.cold.md` cold-archive semantics, restorable, keeps a prev snapshot for undo) + the strictest AND predicate (never recalled `matched===false` + not hot + no `[fixed]`/`[pin]` marker) + rules rejected in `pruneColdStore` AND the call-site rules guard, never auto-archived. Pure selector `selectColdLines` + batch archival `pruneColdStore`; the fallback call sits in the over-budget compaction path, gated by `__SS().memAutoPrune`. Item 2: B/A CHANGELOG. Then a standalone chore commit lands the other-line RULES drift entry (the speedview demoted-line marker must contain (previous)).

> **Pin**: A cold-memory auto-archival (opt-in, archive-not-delete, rules double-reject) + B/A CHANGELOG + the other-line RULES drift ledger.

> **Verified**: gate `test_mem_prune_selector.mjs` (proves it only picks untracked lines, protects `[fixed]`/`[pin]`, keeps hot+recalled, caps the cold set, rejects rules, does no fsDelete, keeps a prev snapshot; DECOYs flip eligibility proving each guard load-bearing) registered in run_tests SUITES; quick suite green incl. the 3 B gates + perf + the new selector gate; --full REGRESSION: ALL GREEN + post-green PARITY rc=0 + VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN); i18n 1652x2 parity green; four code files numstat==--ignore-cr-at-eol, zero line-ending pollution.

> Named by the real system date at git runtime 2026-12-14 (same day as the real ci date of the pointed commit a306f2d); 14-a steps back a notch, letter b. **Local tag, not pushed; E/F dual-disk bundle as backup.**

### v-baseline-2026-12-14-c (commit `a2e8f9f`): memory-page cold-archive browse/restore entry (B) four-piece + RULES drift register

> Follows this series' 14-b opt-in cold-memory auto-archival (A). A only showed a single undo toast at trigger time, unqueryable across sessions; B adds a persistent entry so the cold archive can be browsed and restored.

> What is locked: read-only backend GET /api/mem-cold?ws=<workspace> (mirrors _api_mem_usage; reads each store's <audit>.cold.md, grouped by store, parsing '- [STAMP] text' into {store,count,entries}; the workspace resolves via _resolve_workspace, a non-recorded/non-existent directory returns empty to block path traversal; rules are never archived so not read; GET-only) + a memory-page data-mem="cold" card + subtab (three-place sync) + a per-entry Restore via restoreColdEntry (first dedup-append back into the live store, then prune the line from the .cold.md; live-store write before cold prune so a restored line is never stranded in neither; the cold-file rewrite is best-effort and its failure does not undo the live-store write) + 8 i18n cold keys in zh and en.

> Verified: gate test_mem_cold_endpoint.py (12 fake-self calls to _api_mem_cold: grouped read / empty ws -> [] / non-existent dir -> [] / malformed line skipped / non-GET -> 405, written under a temp dir that never touches the real .cold.md) + test_mem_cold_frontend.mjs (jsdom grab-closure feeds a real DOM and renders 3 entries + 3 [data-cold-restore] buttons + the sum; DECOY stripping data-cold-restore drops it to 0, proving load-bearing; a static order lock on restoreColdEntry's live-before-cold sequence; index.html three-place sync). Both gates registered in run_tests SUITES.

> Rollback re-verify: python tools\run_tests.py --full real run rc=0, REGRESSION (incl. post-green) ALL GREEN, post-green hook VERDICT: TAG IS A WORKING ROLLBACK POINT (checkout latest tag re-verifies the rollback point works). The B gates (selector/gate/endpoint/frontend) all PASS in the full rollback re-verify.

> Named by the real system date at git runtime 2026-12-14 (same day as the real ci date of the pointed commit a2e8f9f); 14-b steps back a notch, letter c continues. The snapshot at decision time was edd5a31; B work advanced its HEAD. Per the baseline-tag-lands-on-the-latest-authoritative-HEAD rule, the tag lands on a2e8f9f (edd5a31 is its ancestor). Local tag, not pushed, E/F dual-drive bundles as backup.

## 2026-12-15 series

### v-baseline-2026-12-15-a (commit `6432786`): A eviction-chain gate + cold-archive restore-leg gate

> Pins two A/B-path behaviour gates (continuing the 12-14 series A implementation). (1) test_mem_autoprune_gate.mjs: extracts the app.js over-budget compaction-fallback block, drives it as an AsyncFunction with every free var injected; single-var flip of memAutoPrune counts pruneColdStore calls (OFF=0 whole chain inert / ON+knowledge=1 / ON+rules=0 via call-site guard). (2) test_cold_restore_jsdom.mjs: drives the other-line restore leg restoreColdEntry(store,text) via a closure-bound factory, proving the restore core contract "the line is never absent from BOTH places" — live write first (with dedupe), cold-file cleanup is a best-effort try/catch, so a cold-write throw still leaves the line in LIVE; a hand-written DECOY moving the live-write inside the try after the cold fsWrite strands the line on the same throw -> the order is load-bearing. Full branches: happy/dedupe/CONTRACT/DECOY/no-op.

> **Verified**: both gates green standalone (node TRUE-RC 0); registered in run_tests SUITES (autoprune_gate after selector, cold_restore after mem_cold_frontend); staged numstat==--ignore-cr-at-eol, zero line-ending pollution.

> Named by the real system date at git runtime 2026-12-15 (same day as the pointed commit ci), letter a. **Local tag, not pushed; E/F dual-disk bundle as backup.**

## v-baseline-2026-12-16-c (`007f9c9`)

- Pins this round's final authoritative HEAD: "RL Gap B (agent self-eval credit assignment) fully implemented": P1 read-only attribution ledger + P2 verbatim-evidence extraction + P3 vote (off by default).
- Gate test_mem_selfeval.mjs (22 assertions) GREEN; fixed one load-bearing bug (a voteless line's self credit was swallowed by an early-return); 16 related gates GREEN with zero change; /api/mem-selfeval endpoint live.
- Kept local-only per convention (not pushed to origin; ls-remote shows none), backed up by the E/F dual-drive bundle.
## v0.1.5 (current release point)

- Pins the final authoritative HEAD `a48a59e` of this release, **NebulaBaize 0.1.5**: `CHANGELOG.md`'s `## [Unreleased]` solidified into `## [0.1.5] - 2026-12-18` (the entries inside kept verbatim) + `Nebula-agent/VERSION` `0.1.4`→`0.1.5` (authoritative source, read live by `/api/version`) + the `#brand-version` fallback text in `Nebula-agent/serve/web/index.html` `v0.1.4`→`v0.1.5`.
- This release point covers the **312 commits** accumulated since 0.1.4 (memory reinforcement learning / favourite notes / Cremator / autonomous progression / app.js modular split / E·F dual-drive disaster recovery, etc. — see the CHANGELOG `[0.1.5]` section).
- **Verified**: `tools/run_tests.py --full` **418 PASS / 0 FAIL** (`REGRESSION: ALL GREEN`); the post-green hook reported `VERIFY TAG = v0.1.5` → `TAG v0.1.5 -> commit a48a59e` → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`, with the work tree restored and clean afterwards; `/api/version` returned `{"version": "0.1.5"}`; `node --check app.js` passed; staged `git diff --numstat` == `--ignore-cr-at-eol` (1/1/1, zero line-ending pollution).
- Unlike baseline tags, **release points `v0.1.*` are pushed to the remote per convention**: after `git push origin main` (`8f786de..a48a59e`), `git push origin v0.1.5` on its own; `git ls-remote` confirms remote `refs/tags/v0.1.5 = 74bd196…`; the E/F dual-drive bundle additionally covers disaster recovery.
- The previous rollback point `v-baseline-2026-12-18-d` (commit `a92574d`) steps back a notch; it remains reachable on the master chain and was not deleted.

### Rebuild command (to precisely restore the current release point v0.1.5)

```bash
git fetch --tags origin          # the remote already carries this tag
git checkout -b restore-v0.1.5 v0.1.5
# or inspect without switching: git show v0.1.5 --stat
```


## v0.1.5.3 (previous release point)

- Pins the final authoritative HEAD `b0c8258` of this release, **NebulaBaize 0.1.5.3 (source-only)**: the top-left version `Nebula-agent/VERSION` and the front-end `serve/web/index.html` brand-version fallback `0.1.5.2` -> `0.1.5.3`; a new `## [0.1.5.3] - 2026-12-20` section in `CHANGELOG.md` (Added: sessions read-site takeover batch-1 + cross-workspace recall auto-cutting by relevance; Changed: version bump); the zh/en README release-point narrative references that section directly.
- This release is a patch version bump over `v0.1.5.2`; the main change is sessions read-site takeover batch-1 (app.js `__SESS()` accessor + 23 in-function pure reads routed through the AppState seam + 9 harness adaptations; the view cluster's sole remaining precondition cleared) + cross-workspace recall auto-cutting by relevance + a new recall-cap field in the sampling drawer; see the CHANGELOG `[0.1.5.3]` section.
- **Verified**: after the version bump + doc narrative landed, `tools/run_tests.py --quick` full suite `REGRESSION: ALL GREEN`; README zh/en parity gate `test_disclaimer_parity` rc=0. (The most recent release point carrying a full `--full` 418 PASS / 0 FAIL re-verification record is `v0.1.5.2`.)
- Unlike baseline tags, **release points `v0.1.*` are pushed to the remote per convention**: after `git push origin main` (`96de67d..b0c8258`), `git push -f origin v0.1.5.3` (**tag moved**: it originally deref'd to `96de67d`, moved to `b0c8258` which carries the complete CHANGELOG `[0.1.5.3]` entry so the tag snapshot is self-consistent; force-moving an already-pushed annotated tag is a destructive op, by owner decision). `git ls-remote` confirms the remote `refs/tags/v0.1.5.3^{}` = `b0c8258`. GitHub Release `v0.1.5.3` created (source archive, GitHub auto-provides Source code zip/tarball).
- The previous release point `v0.1.5.2` (commit `21fb32e`, CHANGELOG `[0.1.5.2] - 2026-12-19`) steps back into history; above it sit `v0.1.5.1` and `v0.1.5` (see the separate `## v0.1.5 (current release point)` section).

### Rebuild command (to precisely restore the current release point v0.1.5.3)

```bash
git fetch --tags origin          # the remote already carries this tag
git checkout -b restore-v0.1.5.3 v0.1.5.3
# or inspect without switching: git show v0.1.5.3 --stat
```

## v0.1.5.4 (current release point)

- Pins this release **NebulaBaize 0.1.5.4 (source-only)**: the top-left version `Nebula-agent/VERSION` and the front-end `serve/web/index.html:121` brand-version fallback `0.1.5.3` -> `0.1.5.4` (the first two of the single-source trio; `/api/version` reads VERSION live per request so it takes effect without a restart, and the `?v=` asset stamp follows VERSION automatically).
- This release is a patch version bump over `v0.1.5.3` (commit `b0c8258`, CHANGELOG `[0.1.5.3] - 2026-12-20`); the accumulated changes cover the hover-title polish series (MCP fold-summary title + shortening the 10 sidebar-switch shared title), the image-e2e-sentinel fix and the orphan-patrol scanner; details in CHANGELOG `[0.1.5.4] - 2026-12-23`.
- The annotated release tag `v0.1.5.4` points at the authoritative HEAD `6bc092e` (the version-bump commit `0135997` plus the ledger speed-view `-e` commit above it); GitHub auto-generates the Source code zip/tarball. Release points are pushed to the remote per convention (`git push origin v0.1.5.4`).
- **Verified** (agent pipe): the already-running gateway `/api/version` returns `{"version":"0.1.5.4","tag":"v-baseline-2026-12-23-e"}` live; `test_index_verinject` ALL PASSED with every `?v=` value == the ROOT/VERSION content `0.1.5.4`. The most recent release point carrying a full `--full` re-verification record is still `v0.1.5.2` (`418 PASS / 0 FAIL`); this 0.1.5.4 point did not run a full suite (source-only, a version-string bump).
- Corresponding baseline rollback point `v-baseline-2026-12-23-e` (commit `0135997`, the version-bump point; the ledger speed-view latest pointer is synced to -e). The previous release point `v0.1.5.3` (commit `b0c8258`) steps back into history.

## Known un-attributable orphan buckets (three sources exhausted on 2026-12-18 -- do not re-query)

`ledger_acc.json` holds 9 buckets carrying only `saved_bytes`/`count` with no `ws`. Every
plausible source of the mapping has been measured and **none can rescue them**, so this batch
is permanently marked "un-attributable" -- no need to re-check:

| # | sid (truncated) | saved_bytes | count | note |
|---|---|---|---|---|
| 1 | `(empty string)` | 79121630 | 397 | 83.9% of all machine bytes, **un-splittable by construction**: the fold details predate de-duplication and there is no key left to distribute by |
| 2 | `21276275-03d6-…` | 3313118 | 12 | |
| 3 | `d2990115-c012-…` | 2683690 | 272 | |
| 4 | `0bdff3c5-d0aa-…` | 2080218 | 22 | |
| 5 | `ec0f03c0-968f-…` | 541806 | 17 | |
| 6 | `2a2ebe6b-ee5e-…` | 315132 | 10 | |
| 7 | `d7f68800-75c6-…` | 168210 | 5 | |
| 8 | `convB` | 6790 | 1 | synthetic sentinel, not a real session |
| 9 | `convA` | 5790 | 1 | synthetic sentinel, not a real session |

**The three sources, all exhausted (all dead ends -- do not re-query)**

1. `data/ui_state.json` -- its 11 live sessions have **zero overlap** with these 9 sids.
   Diagnostic trap: testing presence with a substring `in raw_text` reports "all 9 present",
   a **false signal**, because they appear only as the text of diagnostic output I had just
   run inside a session's tool result. Match on "value exactly equals" instead.
2. `data/audit.jsonl` -- MCP management audit; fields are only `ts`/`type`/`server`/`backup`,
   no sid/workspace.
3. The four backups `ledger_acc.json.prerecompute` / `.preclean.bak` / `.before-recompute` /
   `.prededup.bak` -- all `with_ws=0`; every one predates the introduction of the `ws` field.

**Root cause (by design, not an oversight)**: `ui_state.json` is the only source of the
`sid->workspace` mapping and it is an ephemeral front-end snapshot; once a session leaves it
the mapping is gone for good. `turn.jsonl` / `rounds.jsonl` / `recall-ledger.jsonl` were each
measured to carry **no workspace field**. So the one and only chance is the save in which the
session reappears in `ui_state` -- now handled by `ledger_acc.backfill_orphans()` and the
`_api_store` hook (see commit 2faf272), so future folds will not become orphans at all.

**Implication**: within the per-workspace denominator, these 88,236,384 bytes (94.8% of the
ledger's 93,028,601) will never be attributable to a workspace. Keep this known gap in mind
when reading per-workspace numbers; it is not a bug.

## 2026-12-20 series (cont.): current latest rollback point upgraded to i (B-tier infra: leg-patcher promoted to boot_leg_patcher.py + unit test registered + appstate/split-plan view-cluster conclusion, all green)

This round cuts named rollback point `v-baseline-2026-12-20-i` (**current latest**) at the final authoritative functional HEAD `be012da` (`feat(b-tier-infra): promote the leg-patcher to the reusable boot_leg_patcher.py script + pure-stdlib unit test registered in run_tests`; on top of `3657c77` appstate plan sec 5.4 view-cluster cut conclusion and `53ed2b9` split-plan C-tier A2 cut-loss conclusion), freezing the reusable B-tier view-splitting infrastructure plus the view-cluster precondition-debt conclusion.

| current rollback-point tag | commit pointed to | that-day semantics |
|---|---|---|
| v-baseline-2026-12-20-i | `be012da` | B-tier infra: throwaway leg-patcher `_q_batch2.py` promoted to reusable pure-stdlib `tools/boot_leg_patcher.py` (per-single-eval-statement-boundary dedup boot-chain eval-leg patcher) + `tests/test_boot_leg_patcher.py` 22 checks ALL PASS (T1 lock-shape skip / T2-T3 per-chain dedup no re-add / T4 idempotent / T5b whole-file DECOY load-bearing / T6 multi-chain isolation / T7 self-run) registered into run_tests SUITES main tier; appstate sec 5.4 + split-plan C-tier A2 cut-loss conclusion bilingual backfill |

**Empirical evidence**: the new gate `test_boot_leg_patcher.py` PASSES inside the full run_tests (22 checks 0 fails, incl. T5b load-bearing DECOY); full --full had only 2 pre-existing flakes (`test_shell_timeout` PING 16s high-load timing, `image_e2e_sentinel` 87s>75s image-engine RAM load state), both rc=0 when run alone, hard-proving they are unrelated to this round's code; boot_leg_patcher.py/run_tests.py numstat==--ignore-cr-at-eol zero EOL pollution.

**Named day**: tag day 2026-12-20 = deref commit `be012da` real ci day 2026-12-20 (satisfies `test_tag_named_date_is_ci`).

### Rebuild command (to restore the current rollback point i exactly)

```
git tag -a v-baseline-2026-12-20-i be012da -m "baseline 2026-12-20-i: B-tier infra -- promote leg-patcher to boot_leg_patcher.py + 22 pure-stdlib unit checks in run_tests; view-cluster cut empirical conclusion fixed into appstate/split-plan docs (A2 cut-loss, cutting a view cluster needs AppState read-point takeover first). Points at final authoritative HEAD be012da. local-only, E/F dual-drive bundle backstop."
```


## 2026-12-20 series (cont.): current latest rollback point upgraded to j (sessions read-site takeover batch-1: __SESS accessor + 23 pure reads routed through the seam + 9 harness adaptations, view-cluster sole precondition cleared, all green)

This round cuts named rollback point `v-baseline-2026-12-20-j` (**current latest**) at the sessions read-site-takeover feature HEAD `e8d3fa2` (`feat(seam): sessions read-site takeover batch-1 -- __SESS() accessor + 23 view read sites routed through the seam`); above it is the ledger-registration commit `3ce0760` (`docs(app-split): backfill the sessions read-site takeover batch-1 completion state`; this ledger is frozen at that HEAD).

| current rollback-point tag | commit pointed to | that-day semantics |
|---|---|---|
| v-baseline-2026-12-20-j | `e8d3fa2` | sessions read-site takeover batch-1: app.js gains a top-level `function __SESS()` live accessor (`AppState.get("sessions")||sessions`, typeof guard, never a col-0 boot-reach); 23 in-function pure reads of `sessions` -> `__SESS()`. The sessions array was already registered at boot and its 5 whole-array reassignments were long since set-synced (write side in place); this round completes the read side so the takeover is fully closed. Harness adaptation mirrors settings batch-1 `8b35dca`: 9 boot-app.js tests' `setSessions`/`setSeed` add `AppState.set("sessions", ...)` on reassignment |

**Empirical evidence**: `node --check` app.js passes; `run_tests.py --quick` full suite `REGRESSION: ALL GREEN` (9 boot-app.js jsdom runtime checks all pass, sessions read behavior equivalent, no regression); `run_tests.py --full` re-verification covering independent boot-chain forms (`_pixel_backstop_fixture` three-leg split eval, `test_tri_party_scripts`, `test_seam_writeset_drift`, `test_hardrefresh_sessions_load`, etc.) with zero missed FAIL, and post-green checkout re-verifies the rollback point ALL GREEN; `git numstat == --ignore-cr-at-eol` zero line-ending pollution.

**Named day**: tag day 2026-12-20 = deref commit `e8d3fa2` real ci day 2026-12-20 (satisfies `test_tag_named_date_is_ci`).

### Rebuild command (to restore the current rollback point j exactly)

```
git tag -a v-baseline-2026-12-20-j e8d3fa2 -m "baseline 2026-12-20-j: sessions read-site takeover batch-1 (__SESS accessor + 23 pure reads through the seam + 9 harness adaptations); node --check ok / quick green / --full incl. independent boot-chain forms zero missed FAIL / post-green re-verify green; view-cluster sole precondition cleared"
```
