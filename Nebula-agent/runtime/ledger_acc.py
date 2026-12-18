"""CREMATOR per-session fold-savings accumulator (write-side lifetime ledger).

The fold ledger itself (recall-ledger.jsonl) is append-only + rotated (.1 kept once), so its
GET stats only ever reflect the folds that are STILL recoverable -- older generations leave the
sum as they age out of storage. That is the "how much can I still restore" figure.

This accumulator answers a different, monotonic question the owner asked: "how much has folding
saved THIS CONVERSATION so far, counting folds from the very first one onward, even if their
bodies have since rotated out." It is bucketed BY CONVERSATION sid, so a brand-new conversation
starts naturally at 0 (the desired "新会话清0"), and it only ever INCREASES as folds happen.

Design contract (load-bearing, enforced by tests/test_ledger_acc.py):
  - add(sid, saved, n) : monotonic -- never decreases a bucket; missing sid -> created.
  - get(sid)           : read one bucket; absent sid -> zeros (new conversation == 0).
  - reset(sid)         : zero ONE bucket back to 0 (the "重置" affordance, owner-triggered only).
  - clearing/rotating the fold ledger does NOT touch this file (separate path), so the
    cumulative figure survives both. Only reset(sid) lowers a bucket.

Pure stdlib, best-effort: a corrupt/missing file is treated as empty and a write failure never
raises (a bookkeeping blip must never fail the fold write). Path is overridable via
STRATA_LEDGER_ACC so tests isolate it.
"""
from __future__ import annotations

import json
import os
import sys
import contextlib
try:
    import msvcrt  # Windows byte-range locks
except ImportError:  # POSIX fallback
    msvcrt = None
    try:
        import fcntl
    except ImportError:
        fcntl = None

try:
    from config_loader import project_root as _project_root
except Exception:  # standalone layout: this file lives in <root>/runtime
    def _project_root(here):
        return os.path.dirname(os.path.dirname(os.path.abspath(here)))


# provenance fingerprint (NB-APPLAYER marker; assembled to stay out of fingerprint_scan
# self-match). Not used at runtime.
_NB_APPLAYER = "NB" + "-" + "APPLAYER" + "-" + "2026" + "-" + "ACCLOCK"


@contextlib.contextmanager
def _lock_file(path):
    """Serialize the read-modify-write of the accumulator across processes/threads.

    Locks a SEPARATE ".lock" sibling (never the data file itself): add/reset end with
    os.replace(tmp, path) which swaps the data file's inode, so a lock held on the data
    file would be lost across the replace -- exactly the lost-update window this closes.
    Advisory OS locking; failing to acquire degrades to unlocked (best-effort: a bookkeeping
    blip must never fail the fold write).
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
            # Windows LK_LOCK retries ~10x1s then raises; loop tightly with a short sleep.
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
            print("  [ledger-acc-warn] cumulative unlock failed (advisory lock):", repr(_ue), file=sys.stderr)
        fh.close()


def acc_path() -> str:
    env = os.environ.get("STRATA_LEDGER_ACC")
    if env:
        return env
    return os.path.join(_project_root(__file__), "data", "ledger_acc.json")


def _load(path: str) -> dict:
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def add(sid, saved_bytes: int, n: int = 1, path: str = None,
        fold_id: str = None, workspace: str = None) -> None:
    """Accumulate one fold's saving into the conversation's bucket (monotonic).

    saved_bytes/n are clamped to >= 0 so a bogus negative can never lower a cumulative figure
    (that would violate the never-decrease contract).

    fold_id: when given, the bucket keeps a set of already-counted fold ids; a fold whose id
    is already present is SKIPPED, so the SAME tool result re-folded across turns counts once.
    This stops the cumulative "saved" figure from inflating with repeat-folds of one payload.
    When fold_id is None (legacy callers) behavior is unchanged: always accumulate.
    When fold_id is None (legacy callers) behavior is unchanged: always accumulate.
    """
    fid = str(fold_id) if fold_id not in (None, "") else None
    sid = str(sid or "")
    try:
        saved_bytes = int(saved_bytes)
        n = int(n)
    except (TypeError, ValueError):
        return
    if saved_bytes <= 0 and n <= 0:
        return
    saved_bytes = max(0, saved_bytes)
    n = max(0, n)
    p = path or acc_path()
    with _lock_file(p):   # load->mutate->replace serialized (lost-update fix)
        data = _load(p)
        bucket = data.get(sid)
        if not isinstance(bucket, dict):
            bucket = {"saved_bytes": 0, "count": 0}
        seen = bucket.get("seen_ids")
        if not isinstance(seen, list):
            seen = []
        if fid is not None:
            if fid in seen:
                return   # already counted this exact fold -> skip (dedup)
            seen.append(fid)
            bucket["seen_ids"] = seen
        # [attribution 2026-12-19] Stamp the workspace while we still know it. ui_state.json is the ONLY
        # sid->workspace source and it is a front-end snapshot: once a session leaves it, that bucket can
        # never be attributed again (8 orphans today). This bucket outlives the session.
        if workspace:
            bucket["ws"] = str(workspace)
        bucket["saved_bytes"] = max(0, int(bucket.get("saved_bytes", 0))) + saved_bytes
        bucket["count"] = max(0, int(bucket.get("count", 0))) + n
        data[sid] = bucket
        try:
            os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
            tmp = p + ".tmp"
            with open(tmp, "w", encoding="utf-8") as fh:
                json.dump(data, fh, ensure_ascii=False)
            os.replace(tmp, p)   # atomic: a torn write never corrupts the cumulative file
        except OSError as _e:
            print("  [ledger-acc-warn] cumulative add write failed:", repr(_e), file=sys.stderr)


def get(sid, path: str = None) -> dict:
    """Read one conversation's cumulative bucket; absent sid -> zeros (new conversation == 0)."""
    bucket = _load(path or acc_path()).get(str(sid or ""))
    if not isinstance(bucket, dict):
        return {"saved_bytes": 0, "count": 0}
    # seen_ids is internal dedup state -- never expose it in the read contract.
    return {"saved_bytes": max(0, int(bucket.get("saved_bytes", 0) or 0)),
            "count": max(0, int(bucket.get("count", 0) or 0))}


def totals(path: str = None, sids=None) -> dict:
    """Sum every conversation's cumulative saving -> machine-wide, SPLIT BY ATTRIBUTION.

    This is the "历史累计" (all-time) figure: it counts DISTINCT content only (because add())
    dedups by fold_id, never decreases, and survives ledger rotation/clear. A machine with no
    folds yet returns zeros. seen_ids is internal and never summed.

    [attribution split 2026-12-20] `saved_bytes`/`count` are the ATTRIBUTABLE subtotal; the
    remainder is reported separately as `unattributed_saved_bytes`/`unattributed_count`.

    Why a split and NOT a retention window (an earlier proposal that could not work):
      * buckets carry NO timestamp, and the backend never sees the front-end delete, so there
        is no signal to write a deleted_at from;
      * the leak is small: a bucket costs ~758 bytes, so ten deleted sessions a day is ~2.7 MB
        a year, while ledger ROTATION alone produces 8-15 MB/day. Rotation is the real
        bottleneck, not this file;
      * a bucket may still become attributable later (backfill_orphans), so dropping it on
        "delete" would destroy data on a guess.
    `sids` is the live session-id set. A bucket whose sid is absent from it AND carries no
    "ws" stamp belongs to no workspace -> residue. Passing sids=None attributes NOTHING
    (everything lands in unattributed); sum both halves to recover the old undivided total.
    """
    data = _load(path or acc_path())
    known = {str(x) for x in (sids or []) if str(x)}
    total_saved = 0
    total_count = 0
    unattributed_saved = 0
    unattributed_count = 0
    for _sid, _bucket in data.items():
        if not isinstance(_bucket, dict):
            continue
        _saved = max(0, int(_bucket.get("saved_bytes", 0) or 0))
        _count = max(0, int(_bucket.get("count", 0) or 0))
        # Attributable when the sid is a LIVE session (ui_state.json is the only mapping and
        # it is a front-end snapshot) or the bucket carries the "ws" stamp written at fold
        # time (see totals_for_workspace).
        if str(_sid) in known or str(_bucket.get("ws") or "").strip():
            total_saved += _saved
            total_count += _count
        else:
            unattributed_saved += _saved
            unattributed_count += _count
    return {"saved_bytes": total_saved, "count": total_count,
            "unattributed_saved_bytes": unattributed_saved,
            "unattributed_count": unattributed_count}
def totals_for_workspace(sids, path: str = None, workspace: str = None) -> dict:
    """Sum only the conversations that belong to ONE workspace.

    [per-workspace 2026-12-19] The task panel's historical line used to report the
    machine-wide total, which reads as if every fold ever happened here. This restricts
    the same monotonic, distinct-only basis to the given session ids.

    Two honest caveats callers must not paper over:
      * Buckets are keyed by session id and carry NO workspace field, so the caller has
        to supply which sessions live in that workspace (ui_state.json's sessions[].workspace).
        A session that is no longer listed cannot be attributed and drops out.
      * Buckets with an EMPTY sid (written before folds carried a sid) are machine-wide
        residue. They are deliberately EXCLUDED here: including them would charge the
        whole machine's early folds to whichever workspace the caller asks about.
    """
    want = {str(x) for x in (sids or []) if str(x)}
    data = _load(path or acc_path())
    # [attribution 2026-12-19] A bucket counts when EITHER its sid is listed for this
    # workspace (the live ui_state mapping) OR it carries the "ws" stamp written at fold
    # time. The second clause is what makes attribution SURVIVE the session being deleted:
    # ui_state.json is the only other source and it is a front-end snapshot.
    want_ws = str(workspace or "").strip().rstrip("\\").lower()
    total_saved = 0
    total_count = 0
    for sid in sorted(want):
        bucket = data.get(sid)
        if not isinstance(bucket, dict):
            continue
        total_saved += max(0, int(bucket.get("saved_bytes", 0) or 0))
        total_count += max(0, int(bucket.get("count", 0) or 0))
    if want_ws:
        counted = {str(x) for x in want}
        for sid, bucket in sorted(data.items()):
            if sid in counted or not isinstance(bucket, dict):
                continue
            ws = str(bucket.get("ws") or "").strip().rstrip("\\").lower()
            if ws == want_ws:
                total_saved += max(0, int(bucket.get("saved_bytes", 0) or 0))
                total_count += max(0, int(bucket.get("count", 0) or 0))
    return {"saved_bytes": total_saved, "count": total_count}


def backfill_orphans(acc, sid2ws):
    """Stamp workspaces onto buckets whose session is absent, from a session that REAPPEARED.

    acc      -- the accumulator dict {sid: {"saved_bytes","count","seen_ids"[,"ws"]}},
                mutated in place and returned.
    sid2ws   -- {sid: workspace} taken from the CURRENT ui_state.json sessions.

    ui_state.json is a front-end snapshot: a session that leaves it is still a real
    session, and its fold bytes stay in the accumulator. So when such a session comes
    back, its bucket becomes attributable again -- and this is the ONLY moment it can,
    because nothing durable records the workspace (turn.jsonl, rounds.jsonl and
    recall-ledger.jsonl all lack the field; measured).

    A bucket that ALREADY carries a stamp is left alone: the same session may legitimately
    move to another workspace later, and the accumulator's question is where those
    particular folds happened, not where the session lives now.

    Returns [{"sid":..., "ws":...}, ...] for the buckets actually stamped.
    """
    out = []
    if not isinstance(acc, dict) or not isinstance(sid2ws, dict):
        return out
    for sid, ws in sid2ws.items():
        s = str(sid).strip()
        w = str(ws or "").strip()
        if not s or not w:                        # nothing to learn from
            continue
        bucket = acc.get(s)
        if not isinstance(bucket, dict):
            continue
        if str(bucket.get("ws") or "").strip():   # already attributed; do not rewrite history
            continue
        bucket["ws"] = w
        out.append({"sid": s, "ws": w})
    return out


def backfill_from_sessions(sid2ws, path: str = None) -> list:
    """Load the accumulator, back-fill orphan buckets from `sid2ws`, save if anything changed.

    Returns the list of stamps applied (empty when there is nothing to do, so callers can log
    only real events). Best-effort by design: this runs on the UI-store path, where the
    write that just succeeded on disk must not be failed by a back-fill problem.
    """
    p = path or acc_path()
    try:
        with _lock_file(p):
            data = _load(p)
            if not data:
                return []
            stamped = backfill_orphans(data, sid2ws)
            if not stamped:
                return []
            os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
            tmp = p + ".tmp"
            with open(tmp, "w", encoding="utf-8") as fh:
                json.dump(data, fh, ensure_ascii=False)
            os.replace(tmp, p)   # same atomic idiom as add()
            return stamped
    except OSError as e:
        print("  [ledger-acc-warn] back-fill write failed:", repr(e), file=sys.stderr)
        return []


def reset(sid, path: str = None) -> None:
    """Zero ONE conversation bucket back to 0 (owner-triggered 重置 only -- never automatic)."""
    p = path or acc_path()
    with _lock_file(p):   # load->mutate->replace serialized (lost-update fix)
        data = _load(p)
        if str(sid or "") in data:
            data[str(sid or "")] = {"saved_bytes": 0, "count": 0}
            try:
                tmp = p + ".tmp"
                with open(tmp, "w", encoding="utf-8") as fh:
                    json.dump(data, fh, ensure_ascii=False)
                os.replace(tmp, p)
            except OSError as _e:
                print("  [ledger-acc-warn] cumulative reset write failed:", repr(_e), file=sys.stderr)
