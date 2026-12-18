# -*- coding: utf-8 -*-
"""CREMATOR 惜字炉 — reversible context subtraction, single source shared by both agent chains.

The web UI front-end (app.js ``apiMessages``) already runs the same three layers before it
sends a conversation, so the everyday 8099 path is covered. This module is the BACKEND
mirror so the subtraction also applies on the two paths the front-end does NOT fold:

  * the standalone Strata Agent loop (runtime/loop.py ``AgentLoop.run``), whose history is
    built by ``_commit`` and never passes through ``apiMessages``;
  * raw third-party ``/v1/chat/completions`` clients that talk to the gateway directly
    (the ``system_view_with_fallback`` path) without the built-in web UI.

All three functions are PURE over a copy of the wire message list: they rewrite only the
``content`` of already-redundant TOOL messages (id pairing is never broken, no message is
removed) and return the elided bodies so the caller can park them in the layer-3 ledger.
Because the fold is a deterministic byte-level transform, the request prefix stays byte-
stable for a given history, so Strata's conversation cache keeps hitting exactly as before.

  layer 1  省墨  dedupe_identical   — byte-identical repeats of the SAME tool+args fold away
  layer 2  哑火折 seal_fruitless     — the interior of a run of >= 2 consecutive zero-hit
                                      searches/recalls/greps collapses to a one-line receipt
  layer 3  回春账 lives in http_server (the fold ledger); fold_ledger_key here matches
                                      app.js ledgerKey so a body folded in either place has
                                      the same recall id.

Behaviour is byte-for-byte equivalent to the front-end app.js fold (same placeholders, same
byte bar, same ASCII miss-phrasings), so the two chains can never drift in what they elide.
"""
from __future__ import annotations

import json
import os
import sys
import contextlib
try:
    import msvcrt
except ImportError:
    msvcrt = None
try:
    import fcntl
except ImportError:
    fcntl = None

try:
    from ledger_cap import ledger_cap_bytes as _ledger_cap_bytes
except ImportError:
    # cremator can be loaded by file path (tests / serve.* layouts) where runtime/ is not on
    # sys.path; resolve the sibling ledger_cap.py next to this file, else a hard 8MB default.
    try:
        import importlib.util as _ilu
        _lp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ledger_cap.py")
        _spec = _ilu.spec_from_file_location("ledger_cap", _lp)
        _m = _ilu.module_from_spec(_spec)
        _spec.loader.exec_module(_m)
        _ledger_cap_bytes = _m.ledger_cap_bytes
    except Exception:
        # hard fallback = 8MB factory default (matches ledger_cap.CAP_MB_DEF=8);
        # only reached if ledger_cap.py is unreadable; must not drift from 8MB.
        _ledger_cap_bytes = lambda path=None: 8 * 1024 * 1024

try:
    import ledger_acc as _ledger_acc
except ImportError:
    try:
        import importlib.util as _ilu2
        _ap = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ledger_acc.py")
        _aspec = _ilu2.spec_from_file_location("ledger_acc", _ap)
        _amod = _ilu2.module_from_spec(_aspec)
        _aspec.loader.exec_module(_amod)
        _ledger_acc = _amod
    except Exception:
        _ledger_acc = None

# ---- layer-1 tunables (mirror app.js DEDUP_BAR_BYTES_* / dedupeBarBytes) ----
BAR_BYTES_DEF = 384          # bodies at/over this many bytes are fold candidates
BAR_BYTES_MIN = 64
BAR_BYTES_MAX = 8192
SEAL_MIN_RUN = 2             # fold only when >= this many consecutive misses close the run
_SEAL_NAMES = ("search", "recall", "grep", "find", "glob", "lookup")
# the REAL ASCII strings the MCP servers emit on a miss (survive code-page differences);
# a body longer than 240 chars is treated as a real hit and never sealed.
_MISS_PREFIX = ("no results", "no match", "nothing found", "no chunks for",
                "not found:", "no hits", "0 results")


def fold_ledger_key(s: str) -> str:
    """32-bit FNV-1a hex, identical to app.js ``ledgerKey`` so a fold id is portable across
    the front-end and the backend ledger."""
    h = 0x811C9DC5 & 0xFFFFFFFF
    for ch in s:
        h ^= ord(ch)               # full UTF-16 code unit, like JS charCodeAt (NOT masked to a byte)
        h &= 0xFFFFFFFF            # JS ^ coerces to int32; keep the low 32 bits
        h = (h * 0x01000193) & 0xFFFFFFFF   # emulate JS Math.imul 32-bit wrap
    return "%08x" % h


def _bar_bytes(bar: int | None) -> int:
    try:
        v = int(bar)
    except (TypeError, ValueError):
        return BAR_BYTES_DEF
    if v < 1:
        return BAR_BYTES_DEF
    return max(BAR_BYTES_MIN, min(BAR_BYTES_MAX, v))


def _body_str(content) -> str:
    if isinstance(content, str):
        return content
    try:
        return json.dumps(content, ensure_ascii=False)
    except (TypeError, ValueError):
        return str(content)


def _call_key(fn: dict) -> str:
    name = fn.get("name") or ""
    args = fn.get("arguments")
    if not isinstance(args, str):
        args = json.dumps(args or "", ensure_ascii=False)
    return name + "\u0000" + args


def _tool_owner(out, i):
    """Return (owner_index, function_name) for the tool message at index i, or (-1, '')."""
    msg = out[i]
    tid = msg.get("tool_call_id")
    if tid is None:
        return -1, ""
    for k in range(i - 1, -1, -1):
        a = out[k]
        if isinstance(a, dict) and a.get("role") == "assistant" and a.get("tool_calls"):
            for c in a["tool_calls"]:
                if isinstance(c, dict) and c.get("id") == tid:
                    fn = (c.get("function") or {})
                    return k, (fn.get("name") or "")
    return -1, ""


def dedupe_identical(out, sink, bar=None):
    """Layer 1 省墨: fold byte-identical repeats of the same tool+args. Mutates ``out`` in
    place (only tool-message ``content``) and appends {id,kind,tool,body} to ``sink``.
    Returns ``out``. Pure-ish: structure/id pairing preserved, scratch never rides the wire."""
    if not isinstance(out, list) or len(out) < 2:
        return out
    bar = _bar_bytes(bar)
    seen = {}                      # call key -> first body kept verbatim
    keys = {}                      # tool_call_id -> call key (resolved on the assistant turn)
    for msg in out:
        if not isinstance(msg, dict):
            continue
        if msg.get("role") == "assistant" and msg.get("tool_calls"):
            for c in msg["tool_calls"]:
                if not isinstance(c, dict) or not c.get("id"):
                    continue
                fn = c.get("function") or {}
                if fn.get("name"):
                    keys[c["id"]] = _call_key(fn)
            continue
        if msg.get("role") == "tool" and msg.get("tool_call_id") is not None:
            key = keys.get(msg["tool_call_id"])
            if not key:
                continue
            body = _body_str(msg.get("content"))
            if len(body) < bar:
                continue
            prior = seen.get(key)
            if prior is None:
                seen[key] = body
                continue
            if prior != body:
                seen[key] = body
                continue
            lid = fold_ledger_key(body)
            if sink is not None:
                sink.append({"id": lid, "kind": "dedup", "tool": key.split("\u0000")[0], "body": body})
            msg["content"] = ("[dedup] identical result to an earlier call of the same tool with the "
                              "same arguments (bytes identical); body elided to save context (ledger#" + lid + "). "
                              "Re-run the call or consult the recall ledger to restore it.")
    return out


def seal_fruitless(out, sink):
    """Layer 2 哑火折: collapse the INTERIOR of a run of >= SEAL_MIN_RUN consecutive
    zero-hit search-like tool results to a one-line receipt (first & last stay verbatim).
    Mutates ``out`` in place, appends folds to ``sink``. Returns ``out``."""
    if not isinstance(out, list) or len(out) < 2:
        return out

    def is_miss(i):
        m = out[i]
        if not isinstance(m, dict) or m.get("role") != "tool" or m.get("tool_call_id") is None:
            return False
        owner, name = _tool_owner(out, i)
        if owner < 0:
            return False
        if not any(s in name.lower() for s in _SEAL_NAMES):
            return False
        t = _body_str(m.get("content")).strip().lower()
        if len(t) == 0:
            return True
        if len(t) > 240:
            return False
        return t.startswith(_MISS_PREFIX)

    def owner_args(i):
        m = out[i]
        tid = m.get("tool_call_id")
        owner, _ = _tool_owner(out, i)
        if owner < 0:
            return ""
        for c in out[owner]["tool_calls"]:
            if isinstance(c, dict) and c.get("id") == tid:
                a = (c.get("function") or {}).get("arguments")
                return (a if isinstance(a, str) else json.dumps(a or "", ensure_ascii=False))[:120]
        return ""

    def flush(frm, to):
        if to - frm + 1 < SEAL_MIN_RUN:
            return
        for idx in range(frm + 1, to):        # keep first & last verbatim, fold the interior
            m = out[idx]
            if not isinstance(m, dict) or m.get("role") != "tool":
                continue
            sb = _body_str(m.get("content"))
            lid = fold_ledger_key(sb)
            if sink is not None:
                sink.append({"id": lid, "kind": "seal", "tool": _tool_owner(out, idx)[1], "body": sb})
            m["content"] = ('[sealed] fruitless search for ' + json.dumps(owner_args(idx), ensure_ascii=False) +
                            ' (0 hits, like its neighbours); interior result elided (ledger#' + lid + "). "
                            "Re-run the call or consult the recall ledger to restore it.")

    run_start = -1
    last = -1
    for i in range(len(out)):
        m = out[i]
        if is_miss(i):
            if run_start == -1:
                run_start = i
            last = i
        elif isinstance(m, dict) and m.get("role") == "tool":
            if run_start != -1:
                flush(run_start, last)
                run_start = -1
    if run_start != -1:
        flush(run_start, last)
    return out


def fold_view(messages, sink=None, bar=None):
    """Apply layer-1 then layer-2 to a COPY of ``messages`` (the wire list) and return the
    folded copy plus the collected folds. The caller parks the folds in the layer-3 ledger.

    Returns (folded, folds). Safe to call on every view: already-folded bodies no longer
    match (a [dedup]/[sealed] receipt is not byte-identical to a real body and is not a miss
    prefix), so re-applying on the gateway is idempotent and never double-saves."""
    if not isinstance(messages, list):
        return (messages or []), []
    import copy
    folded = copy.deepcopy(messages)
    folds = [] if sink is None else sink
    seal_fruitless(dedupe_identical(folded, folds, bar=bar), folds)
    return folded, folds


def fold_saved(rec):
    """Single-source net bytes a single fold record took off the wire (elided body minus the
    fixed-shape placeholder that replaced it). net_saved_bytes and the per-session accumulator
    both use this so their 'saved' figures never drift apart."""
    if not isinstance(rec, dict):
        return 0
    body = rec.get("body") if isinstance(rec.get("body"), str) else json.dumps(rec.get("body", ""), ensure_ascii=False)
    ph = 165 if rec.get("kind") == "seal" else 210   # [sealed] / [dedup] placeholder length
    return max(0, len(body.encode("utf-8")) - ph)


def net_saved_bytes(folds):
    """Honest net bytes saved across a fold list (sum of fold_saved per record)."""
    return sum(fold_saved(f) for f in folds)


@contextlib.contextmanager
def _lock_file(path):
    """Serialize a read-modify-write of the ledger jsonl across processes/threads.

    Locks a SEPARATE ".lock" sibling, never the data file: a writer may rotate/replace the
    ledger, which would drop a lock held on the data file itself. Advisory OS locking; failing
    to acquire degrades to unlocked (a ledger blip must never fail the wire fold).
    """
    lock_path = path + ".lock"
    try:
        os.makedirs(os.path.dirname(lock_path) or ".", exist_ok=True)
        fh = open(lock_path, "a+")
    except OSError:
        yield
        return
    got = False
    try:
        if msvcrt is not None:
            import time
            for _ in range(400):
                try:
                    fh.seek(0)
                    msvcrt.locking(fh.fileno(), msvcrt.LK_LOCK, 1)
                    got = True
                    break
                except OSError:
                    time.sleep(0.005)
        elif fcntl is not None:
            fcntl.flock(fh.fileno(), fcntl.LOCK_EX)
            got = True
        yield
    finally:
        try:
            if got:
                if msvcrt is not None:
                    fh.seek(0)
                    msvcrt.locking(fh.fileno(), msvcrt.LK_UNLCK, 1)
                elif fcntl is not None:
                    fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        except OSError as _ue:
            print("  [park-folds-warn] ledger unlock failed (advisory lock): %r" % _ue, file=sys.stderr)
        fh.close()


def _ledger_existing_ids(path: str) -> set:
    """Shared de-dup predicate for BOTH ledger chains (cremator.park_folds and
    http_server._ledger_append): read the current set of stored ids so neither re-parks an id
    already on disk. best-effort -> returns whatever parsed; a read blip yields an empty set
    (callers then append, matching the long-standing never-raise contract).
    """
    have = set()
    _bad = 0
    try:
        if os.path.exists(path):
            for _ln in open(path, "r", encoding="utf-8", errors="replace"):
                try:
                    _i = str(json.loads(_ln).get("id", ""))
                except ValueError:
                    _bad += 1
                    continue
                if _i:
                    have.add(_i)
        if _bad:
            print("  [park-folds-warn] skipped %d unparsable ledger line(s) during id de-dup" % _bad, file=sys.stderr)
    except OSError as _de:
        print("  [park-folds-warn] cannot read ledger history for id de-dup (fall back to append): %r" % _de, file=sys.stderr)
    return have


def park_folds(path: str, folds, cap_bytes: int = None) -> None:  # [snapshot-driven 2026-12-17: None -> live cap from the sampling snapshot (single source: ledger_cap)]
    """Best-effort append of folds to the layer-3 ledger jsonl (creates the dir, rotates past
    the byte cap). The fold already happened on the wire copy, so a ledger blip only lags the
    ledger -- this NEVER raises. Mirrors http_server._ledger_append so both chains agree on
    the record shape."""
    if not folds:
        return
    if cap_bytes is None:
        cap_bytes = _ledger_cap_bytes()   # owner-tunable rotation cap from the sampling snapshot
    try:
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        # [cross-turn idempotency fix 2026-12-18] park_folds runs on EVERY turn and fold_view
        # re-derives the SAME lid for still-redundant wire repeats (dedupe_identical's `seen` is
        # per-call; fold_ledger_key is a pure hash of the body). The append used to be blind, so a
        # fold first parked in turn N was re-appended in N+1..N+k -> k identical ledger lines
        # (observed: id=7796b5f1 x29; these sid-less records all then land in the "" acc bucket).
        # Load the ledger's existing ids once and skip any id already stored (and dedup within this
        # fold list), so re-parking the same body is a no-op. best-effort: a read blip -> append.
        # [chain-A lock 2026-12-18] hold the advisory lock across the WHOLE read->dedup->append
        # ->rotate sequence so two concurrent writers cannot both read a stale `have` set and
        # re-append the same id (the exact lost-update/dup window the lock closes).
        with _lock_file(path):
            have = _ledger_existing_ids(path)
            wrote = set()
            with open(path, "a", encoding="utf-8") as fh:
                for f in folds:
                    if not isinstance(f, dict) or not f.get("id"):
                        continue
                    _id = str(f.get("id"))
                    if _id in have or _id in wrote:
                        continue
                    wrote.add(_id)
                    fh.write(json.dumps({"id": str(f.get("id")), "kind": str(f.get("kind", "dedup")),
                                         "tool": str(f.get("tool", "")),
                                         "body": (f.get("body") if isinstance(f.get("body"), str)
                                                  else json.dumps(f.get("body", ""), ensure_ascii=False))},
                                        ensure_ascii=False) + "\n")
                    # [per-session cumulative 2026-12-18] monotonic bucket keyed by conversation sid
                    # (this loop-chain has no sid -> falls into the "" bucket). Best-effort; add() never raises.
                    if _ledger_acc is not None:
                        _ledger_acc.add(str(f.get("sid", "") or ""), fold_saved(f), 1)
            try:
                if os.path.getsize(path) > cap_bytes:
                    lines = open(path, "r", encoding="utf-8", errors="replace").readlines()
                    open(path + ".1", "w", encoding="utf-8").writelines(lines)
                    open(path, "w", encoding="utf-8").writelines(lines[-max(1, len(lines) // 2):])
            except OSError:
                pass   # a failed rotation must not fail the fold (already applied on the wire)
    except OSError:
        pass   # best-effort by contract: a ledger blip never blocks the chat turn
