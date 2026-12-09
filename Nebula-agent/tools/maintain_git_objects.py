"""Periodic maintenance for the git object store: `git gc` only when loose objects pile up.

Background: git's own auto-gc fires at gc.auto loose-object count (default 6700). This repo's
objects are large (blobs of source + generated assets that ARE tracked), so loose objects reach
~90 MB well BEFORE the 6700 count is hit -- which is exactly what happened (4249 loose objects
sat at ~94 MB and auto-gc never fired because 4249 < 6700). So we gate on BOTH loose count and
loose BYTES, reclaiming as soon as the bytes get heavy even if the count is still under 6700.

We do NOT use --prune=now: we keep a 2-week reflog/reachable window (same as the manual run) so
recent rollback points / reflog stay recoverable -- never silently drop objects another working
line might still need. gc also naturally runs git rerere/ref packing.

Every run appends one audit line to data/git_maintain.log (timestamp + action + loose->pack
before/after bytes), size-capped with a single .1 rotation, mirroring maintain_semantic_db.py.
A SKIP is healthy (nothing heavy to reclaim). Exit 0 on success / skip.

Run as a scheduled task, e.g. monthly or a few times a week:
    python tools/maintain_git_objects.py
Tunables CLI-overridable:
    python tools/maintain_git_objects.py --min-loose 1500 --min-mb 30
"""
from __future__ import annotations

import argparse
import datetime
import os
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "runtime"))
from config_loader import project_root  # noqa: E402

ROOT = project_root(__file__)
LOG = os.path.join(ROOT, "data", "git_maintain.log")

# Reclaim only when it pays. MIN_LOOSE: below this loose-object count gc gains little.
# MIN_MB: the load-bearing gate for THIS repo -- even a sub-6700 count is worth packing once
# the loose BYTES cross this, because git's default count-only auto-gc misses heavy-but-few.
MIN_LOOSE = 1500
MIN_MB = 30.0
REFLOG_KEEP = "2.weeks.ago"  # never prune newer than this (rollback/reflog safety window)
MAX_LOG_BYTES = 1024 * 1024  # 1 MB audit ceiling (same guard style as the semantic maintainer)


def plan_gc(count: int, loose_bytes: int, min_loose: int = MIN_LOOSE, min_mb: float = MIN_MB) -> bool:
    """Decide whether `git gc` is worth it from (loose_count, loose_bytes) (pure, testable).

    True when the loose count is at/over min_loose OR the loose bytes cross min_mb. The byte
    arm is what catches this repo's "heavy-but-few" failure mode that git's own gc.auto
    (count-only, 6700) misses. False for a small/clean store.
    """
    if count <= 0 and loose_bytes <= 0:
        return False
    if count >= min_loose:
        return True
    return (loose_bytes / (1024.0 * 1024.0)) >= min_mb


def _count_objects(root: str):
    """Return (loose_count, loose_bytes, size_pack_bytes) from `git count-objects -v`."""
    r = subprocess.run(["git", "count-objects", "-v"], cwd=root, capture_output=True,
                       encoding="utf-8", errors="replace")
    if r.returncode != 0:
        return None
    d = {}
    for line in r.stdout.splitlines():
        k, _, v = line.partition(":")
        d[k.strip()] = v.strip()
    try:
        return int(d["count"]), int(d["size"]), int(d.get("size-pack", 0))
    except (KeyError, ValueError):
        return None


def should_rotate(cur_size: int, max_bytes: int = MAX_LOG_BYTES) -> bool:
    if max_bytes <= 0:
        return False
    return cur_size >= max_bytes


def _append_audit(line: str, log_path: str = LOG, max_bytes: int = MAX_LOG_BYTES) -> None:
    """Append one timestamped audit line; best-effort (a failed audit must not fail the run)."""
    stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    try:
        os.makedirs(os.path.dirname(os.path.abspath(log_path)), exist_ok=True)
        try:
            if should_rotate(os.path.getsize(log_path), max_bytes):
                os.replace(log_path, log_path + ".1")
        except OSError:
            pass
        with open(log_path, "a", encoding="utf-8") as f:
            f.write("[%s] %s\n" % (stamp, line))
    except OSError:
        print("audit write failed ->", log_path, file=sys.stderr)


def run_gc(root: str, min_loose: int, min_mb: float, reflog_keep: str, log_path: str,
           max_log_bytes: int = MAX_LOG_BYTES, dry: bool = False) -> int:
    got = _count_objects(root)
    if got is None:
        print("git: count-objects failed (not a git repo?) ->", root, file=sys.stderr)
        return 0
    count, loose_bytes, _ = got
    if not plan_gc(count, loose_bytes, min_loose=min_loose, min_mb=min_mb):
        msg = "SKIP  (loose=%d bytes=%.1fMB below min_loose=%d/min_mb=%.0fMB)" % (
            count, loose_bytes / 1e6, min_loose, min_mb)
        print("git:", msg)
        _append_audit(msg, log_path, max_log_bytes)
        return 0
    if dry:
        print("git: would GC (loose=%d bytes=%.1fMB)" % (count, loose_bytes / 1e6))
        return 0
    # Pack loose objects; keep the reflog/reachable window (never --prune=now) so recent
    # rollback points stay recoverable. gc is heavy but safe; schedule runs it at idle.
    cmd = ["git", "gc", "--prune=" + reflog_keep]
    r = subprocess.run(cmd, cwd=root, capture_output=True, encoding="utf-8", errors="replace")
    got2 = _count_objects(root)
    c2 = got2[0] if got2 else count
    b2 = got2[1] if got2 else loose_bytes
    if r.returncode != 0:
        msg = "GC FAILED rc=%d  loose %d -> %d  err=%s" % (
            r.returncode, count, c2, (r.stderr or "").strip()[:200])
        print("git:", msg, file=sys.stderr)
        _append_audit(msg, log_path, max_log_bytes)
        return 1
    msg = ("GC done  loose %d -> %d  bytes %.1fMB -> %.1fMB  (prune=%s)" %
           (count, c2, loose_bytes / 1e6, b2 / 1e6, reflog_keep))
    print("git:", msg)
    _append_audit(msg, log_path, max_log_bytes)
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Conditionally run `git gc` (loose-object/byte gated).")
    ap.add_argument("--min-loose", type=int, default=MIN_LOOSE,
                    help="GC when loose-object count >= this (default %d)" % MIN_LOOSE)
    ap.add_argument("--min-mb", type=float, default=MIN_MB,
                    help="GC when loose BYTES >= this MB (default %.0f; the anti-heavy-but-few arm)" % MIN_MB)
    ap.add_argument("--reflog-keep", default=REFLOG_KEEP,
                    help="--prune window (default %s; never prune=now)" % REFLOG_KEEP)
    ap.add_argument("--root", default=ROOT, help="git repo root (default project_root)")
    ap.add_argument("--log", default=LOG, help="audit log path (default data/git_maintain.log)")
    ap.add_argument("--max-log-bytes", type=int, default=MAX_LOG_BYTES,
                    help="rotate the audit log to .1 at this many bytes; 0 disables")
    ap.add_argument("--dry-run", action="store_true", help="report the decision without GC")
    a = ap.parse_args(argv)
    return run_gc(a.root, a.min_loose, a.min_mb, a.reflog_keep, a.log, a.max_log_bytes, a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
