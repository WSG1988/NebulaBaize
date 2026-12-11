# -*- coding: utf-8 -*-
"""Fix-A regression lock (2026-12-12 星云交易系统 restart-storm).

gw_watchdog.launch() used to start a FRESH run_standalone.bat every time 8099 was down even
when a previous launcher was still spinning its :loop; those extra bats each fail to bind 8099
(port in use, rc != 0) and their own :loop re-launches again -- a restart storm. Fix A adds
existing_launcher_pids() + a guard at the top of launch()'s win32 branch. This test locks the
load-bearing contract (the skip / fail-open decision) with cross-platform stubs, so it runs
green in CI regardless of whether a gateway/launcher happens to be alive on the runner.

Pure stdlib, win32-free (stubs sys.platform). Exit 0 = green.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent/
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
import gw_watchdog as W  # noqa: E402

FAIL = 0


def ck(name, cond, extra=None):
    global FAIL
    if cond:
        print("PASS  " + name)
    else:
        FAIL += 1
        print("FAIL  " + name + ("" if extra is None else "  got=%r" % (extra,)))


class _FakePopen:
    def __init__(self, *a, **k):
        self.n = getattr(_FakePopen, "count", 0) + 1
        _FakePopen.count = self.n


def test_existing_launcher_pids_structure():
    """Cross-platform structure contract: ALWAYS a list of ints, never raises (fail-open on
    any query failure so a truly-dead gateway is never parked forever)."""
    for plat in ("win32", "not-win32"):
        old = W.sys.platform
        try:
            W.sys.platform = plat
            r = W.existing_launcher_pids()
            ck("existing_launcher_pids[%s] returns a list" % plat, isinstance(r, list))
            ck("existing_launcher_pids[%s] all ints" % plat,
               all(isinstance(x, int) for x in r), r)
        finally:
            W.sys.platform = old


def test_launch_guard_skip_and_failopen():
    """The load-bearing guard decision (win32 path): skip when a launcher is already alive,
    fire exactly once when none is."""
    orig_popen = W.subprocess.Popen
    orig_fn = W.existing_launcher_pids
    orig_plat = W.sys.platform
    try:
        W.sys.platform = "win32"
        # skip branch
        _FakePopen.count = 0
        W.subprocess.Popen = _FakePopen
        W.existing_launcher_pids = lambda: [99999]
        W.launch()
        ck("guard SKIPS the fresh launch when a launcher is already alive",
           _FakePopen.count == 0, _FakePopen.count)
        # fail-open branch
        _FakePopen.count = 0
        W.existing_launcher_pids = lambda: []
        W.launch()
        ck("guard FIRES exactly once when NO launcher is alive (fail-open)",
           _FakePopen.count == 1, _FakePopen.count)
    finally:
        W.subprocess.Popen = orig_popen
        W.existing_launcher_pids = orig_fn
        W.sys.platform = orig_plat


def main():
    test_existing_launcher_pids_structure()
    test_launch_guard_skip_and_failopen()
    print("\nWATCHDOG-LAUNCHER-GUARD: %s" % ("ALL GREEN" if FAIL == 0 else "%d FAIL" % FAIL))
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
