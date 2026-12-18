"""Shared reader for the fold-ledger rotation cap (snapshot-driven).

The rotation cap is a user-tunable value living in the browser's sampling settings.
The frontend POSTs its whole settings object to data/sampling_snapshot.json (see
http_server._api_sampling_snapshot); this module reads the `ledgerCapMb` field back so
BOTH fold-ledger write chains (http_server._ledger_append and cremator.park_folds, the
latter driven from loop.py) resolve the SAME cap from a single source of truth.

Pure stdlib, best-effort: a missing/invalid/corrupt snapshot falls back to the shipped
default (16 MB). Never raises -- a cap lookup must not fail a fold write.

Field name `ledgerCapMb` mirrors app.js MEM_FIELD_SPECS.ledgerCapMb (single source there too).
"""
from __future__ import annotations

import json
import os

# 16 MB factory default, kept in sync with http_server LEDGER_MAX_BYTES and
# cremator.park_folds cap_bytes default. Domain: 1..1024 MB.
CAP_MB_DEF = 16
CAP_MB_MIN = 1
CAP_MB_MAX = 1024
CAP_BYTES_DEF = CAP_MB_DEF * 1024 * 1024


def snapshot_path() -> str:
    """Locate the sampling snapshot, honouring STRATA_SAMPLING_SNAPSHOT (test isolation),
    mirroring http_server.SAMPLING_SNAPSHOT so both resolve the SAME file."""
    env = os.environ.get("STRATA_SAMPLING_SNAPSHOT")
    if env:
        return env
    # runtimes live in <root>/runtime; project_root maps both the served and the standalone layouts.
    try:
        from config_loader import project_root as _pr
        root = _pr(__file__)
    except Exception:  # config_loader optional; fall back to a path relative to this file
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(root, "data", "sampling_snapshot.json")


def ledger_cap_bytes(path: str = None) -> int:
    """Resolve the rotation byte cap from the sampling snapshot's ledgerCapMb (MB).

    Falls back to CAP_BYTES_DEF when the snapshot is missing/unreadable/corrupt, or when
    ledgerCapMb is absent / out of the 1..1024 MB domain. Cached per (path, mtime, size) so a
    hot fold loop does not re-read+re-parse the file on every append; a snapshot rewrite
    (apply / boot report) bumps mtime and is picked up on the next call.
    """
    p = path or snapshot_path()
    try:
        st = os.stat(p)
        stamp = (st.st_mtime_ns, st.st_size)
    except OSError:
        return CAP_BYTES_DEF
    cache = getattr(ledger_cap_bytes, "_cache", None)
    if cache and cache[0] == (p, stamp):
        return cache[1]
    mb = CAP_MB_DEF
    try:
        with open(p, "r", encoding="utf-8") as fh:
            data = json.load(fh)
        if isinstance(data, dict):
            v = data.get("ledgerCapMb")
            v = float(v)
            if CAP_MB_MIN <= v <= CAP_MB_MAX:
                mb = int(v)
    except (OSError, ValueError, TypeError):
        mb = CAP_MB_DEF
    out = mb * 1024 * 1024
    ledger_cap_bytes._cache = ((p, stamp), out)
    return out
