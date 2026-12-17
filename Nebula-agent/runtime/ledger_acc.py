"""CREMATOR per-session fold-savings accumulator (write-side lifetime ledger).

The fold ledger itself (recall-ledger.jsonl) is append-only + rotated (.1 kept once), so its
GET stats only ever reflect the folds that are STILL recoverable -- older generations leave the
sum as they age out of storage. That is the "how much can I still restore" figure.

This accumulator answers a different, monotonic question the owner asked: "how much has folding
saved THIS CONVERSATION so far, counting folds from the very first one onward, even if their
bodies have since rotated out." It is bucketed BY CONVERSATION sid, so a brand-new conversation
starts naturally at 0 (the desired "新会话清0"), and it only ever INCREASES as folds happen.

Design contract (load-bearing, all enforced by test_ledger_acc.py):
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

try:
    from config_loader import project_root as _project_root
except Exception:  # standalone layout: this file lives in <root>/runtime
    def _project_root(here):
        return os.path.dirname(os.path.dirname(os.path.abspath(here)))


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


def add(sid, saved_bytes: int, n: int = 1, path: str = None) -> None:
    """Accumulate one fold's saving into the conversation's bucket (monotonic).

    saved_bytes/n are clamped to >= 0 so a bogus negative can never lower a cumulative figure
    (that would violate the never-decrease contract).
    """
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
    data = _load(p)
    bucket = data.get(sid)
    if not isinstance(bucket, dict):
        bucket = {"saved_bytes": 0, "count": 0}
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
    return {"saved_bytes": max(0, int(bucket.get("saved_bytes", 0) or 0)),
            "count": max(0, int(bucket.get("count", 0) or 0))}


def reset(sid, path: str = None) -> None:
    """Zero ONE conversation bucket back to 0 (owner-triggered 重置 only -- never automatic)."""
    p = path or acc_path()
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
