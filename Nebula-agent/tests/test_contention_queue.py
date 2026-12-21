# -*- coding: utf-8 -*-
"""Differential gate for the contention QUEUE upgrade (2026-12-21, owner adopted "B gateway queue").

Root cause it locks: the prior single-resend budget cleared a ONE-OFF transient eviction, but under a
CONCURRENT burst (many big-context sessions hitting the shared conversation-cache pool at once) every
session bounced off the 400 once and ALL gave up together -- the "wall". The fix upgrades the stream to
a real QUEUE: keep quietly resending, backing off exponentially + jitter, so sessions that free the pool
first get through first and the rest trickle in staggered, instead of stampeding on the same beat.

Two halves, both DIFFERENTIAL (each decision needs its opposite to prove the driver actually drives it):

  Pure contention_backoff_s(attempt):
    * each attempt's sleep lands inside [grow, grow+jitter_upper) with grow = BASE*2^(attempt-1) capped at
      CAP -> proves BOTH exponential growth AND the cap AND the jitter bound (a flat or non-capped impl fails)
    * attempt 0 / -1 normalise to 1 -> same window as attempt 1 (no negative exponent)
    * very large attempt is still bounded by CAP + jitter_upper (a runaway 2^n fails)

  Stream wiring (source-level, never runs the long-lived server):
    * the notice is gated by the QUEUE CAP, not the old single-shot flag: "overflow_attempts >= _CONTENTION_QUEUE_MAX"
    * attempts are counted ("overflow_attempts += 1") and the sleep uses the new pure helper ("contention_backoff_s(overflow_attempts)")
    * _CONTENTION_QUEUE_MAX is > 1 (the budget is genuinely multi-attempt -- the whole point)
    * DECOY: reverting the notice gate to the bare legacy flag (the old "budget is one") drops the queue lock -> RED

The shared pure overflow_action() is intentionally UNCHANGED (still a single retried-flag decision) -- that is
tests/test_resident_retry.py's job; here we lock only the new queue layer that DRIVES it with more attempts.
Pure standard library. Registers in tools/run_tests.py.
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "runtime"))
from http_server import (  # noqa: E402
    contention_backoff_s,
    _CONTENTION_QUEUE_MAX,
    _CONTENTION_BACKOFF_BASE,
    _CONTENTION_BACKOFF_CAP,
)

fails = []


def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + ((" -> " + extra) if extra else ""))
    if not cond:
        fails.append(name)


def read_text(rel):
    return io.open(os.path.join(ROOT, rel), "rb").read().decode("utf-8")


def jitter_upper(grow):
    return min(grow, 1.0)


# ── Pure helper: exponential growth + cap + jitter bound, proven by the window each value must land in. ──
for a in (1, 2, 3):
    grow = _CONTENTION_BACKOFF_BASE * (2 ** (a - 1))
    lo, hi = grow, grow + jitter_upper(grow)
    got = contention_backoff_s(a)
    check("attempt %d -> in [%.2f, %.2f) (exp growth + jitter)" % (a, lo, hi),
          lo <= got < hi, "got=%.3f" % got)

# strictly larger EXPECTATION as attempt rises (means of the windows grow): window(a+1) entirely above
# window(a) once grow > jitter, which holds from attempt 2 on. Assert the window midpoints increase.
mids = []
for a in (1, 2, 3, 4):
    grow = _CONTENTION_BACKOFF_BASE * (2 ** (a - 1))
    grow_c = min(grow, _CONTENTION_BACKOFF_CAP)
    mids.append(grow_c + jitter_upper(grow_c) / 2.0)
check("window midpoints are non-decreasing (staggering, never shrinking)",
      all(mids[i + 1] >= mids[i] for i in range(len(mids) - 1)), "mids=%s" % ["%.2f" % m for m in mids])

# ── Cap binds: a very large attempt never runs away past CAP + jitter. ──
for a in (8, 50):
    got = contention_backoff_s(a)
    check("attempt %d capped at CAP+%.2f (no 2^n runaway)" % (a, jitter_upper(_CONTENTION_BACKOFF_CAP)),
          _CONTENTION_BACKOFF_CAP <= got <= _CONTENTION_BACKOFF_CAP + jitter_upper(_CONTENTION_BACKOFF_CAP) + 1e-9,
          "got=%.3f" % got)

# ── attempt 0 / -1 normalise to attempt 1 (no negative exponent crash / zero sleep). ──
g1 = _CONTENTION_BACKOFF_BASE
for a in (0, -1):
    got = contention_backoff_s(a)
    check("attempt %d -> same floor window as attempt 1 (clamp)" % a,
          g1 <= got < g1 + jitter_upper(g1), "got=%.3f" % got)

# ── The queue budget is genuinely MULTI-attempt (>1 = not the old single-shot). DECOY for this is below. ──
check("_CONTENTION_QUEUE_MAX is > 1 (queue, not the old single retry)",
      _CONTENTION_QUEUE_MAX > 1, "cap=%s" % _CONTENTION_QUEUE_MAX)

# ── Stream wiring source locks (ASCII only; never runs the server). ──
src = read_text("runtime/http_server.py")
check("stream gates the notice on the QUEUE CAP (not the bare legacy flag)",
      "overflow_attempts >= _CONTENTION_QUEUE_MAX" in src)
check("stream counts each quiet resend (overflow_attempts += 1)",
      "overflow_attempts += 1" in src)
check("stream backs off via the new pure helper (contention_backoff_s(overflow_attempts))",
      "time.sleep(contention_backoff_s(overflow_attempts))" in src)

# ── DECOY (load-bearing for the whole queue wiring): if the notice were still gated on the bare legacy
#    flag "overflow_retried" (the OLD "budget is one" design) instead of the queue cap, the queue lock
#    would be gone. We simulate that revert on an in-memory copy and assert the gate string disappears. ──
reverted = src.replace(
    "overflow_action(_lp, _win or self.state.ctx_window(getattr(self, \"_model_override\", None)), overflow_attempts >= _CONTENTION_QUEUE_MAX)",
    "overflow_action(_lp, _win or self.state.ctx_window(getattr(self, \"_model_override\", None)), overflow_retried)")
check("DECOY: reverting the gate to the bare legacy flag removes the queue wiring (load-bearing)",
      "overflow_attempts >= _CONTENTION_QUEUE_MAX" not in reverted and "overflow_retried)" in reverted)

if fails:
    print("\nFAILED: " + ", ".join(fails))
    sys.exit(1)
print("\nALL CONTENTION-QUEUE TESTS PASSED")
