# -*- coding: utf-8 -*-
"""Contract gate: websearch download channel priority (2026-12 rework).

This LOCKS THE NEW (A+B) download direction, which deliberately REVERSES the old
2026-11 "proxy-first, fall back to direct" behaviour. The owner-approved design is
"direct-first, switch to proxy only when a channel is stalled"; _fetch_bytes now runs
a streaming loop over a channel list [direct, proxy?], resuming via Range and only
moving to the next channel when the current one makes no progress.

No network: _build_opener + _dl_stream_channel + _proxy_parts are monkeypatched so
each channel's per-attempt outcome (chunk, eff_start, complete, total) is scripted.
Assertions are control flow + the ASCII operator-log text (Chinese is display only,
never a match target, per house rule).

Scenarios (channel order is now [direct, proxy]):
  P1  proxy configured, direct works first try -> direct used, proxy NEVER attempted
  P2  direct stalls (no progress) -> switches to proxy, resumes from the got offset
  P3  direct OK after a partial+resume within the same direct channel -> all bytes
  P4  proxy opener unavailable (build_opener None) -> channel skipped + logged
  P5  no proxy configured -> only the direct channel is ever used
  P6  both channels dead -> raises (never returns a silent partial)

Run: python tests/test_websearch_proxy_retry.py
"""
import io
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "servers"))
import websearch_server as W  # noqa: E402

FAILURES = []


def check(label, cond, extra=""):
    print(("  OK   " if cond else "  FAIL ") + label + (("  " + extra) if extra else ""))
    if not cond:
        FAILURES.append(label)


class _Opener:
    """Tagged stand-in so _dl_stream_channel knows which channel it is on."""
    def __init__(self, tag):
        self.tag = tag


def run_case(proxy_ret, direct_behaviour, proxy_behaviour=None):
    """Scripted run of _fetch_bytes. A behaviour is fn(start)->(chunk, eff_start,
    complete, total). Returns (result_or_exc, stderr_text, seen).

    seen records, per channel, the `start` offsets that were requested so we can prove
    resume-from-offset and channel ordering.
    """
    seen = {"direct": [], "proxy": []}
    orig_parts, orig_build, orig_stream, orig_err = (
        W._proxy_parts, W._build_opener, W._dl_stream_channel, sys.stderr)
    W._proxy_parts = lambda: proxy_ret

    def build(pu):
        return _Opener("proxy") if pu else _Opener("direct")
    W._build_opener = build

    def stream(opener, url, headers, start, budget_end):
        beh = direct_behaviour if opener.tag == "direct" else proxy_behaviour
        seen[opener.tag].append(start)
        return beh(start)
    W._dl_stream_channel = stream
    buf = io.StringIO()
    result = exc = None
    try:
        sys.stderr = buf
        try:
            result = W._fetch_bytes("https://example.com/img.png")
        except Exception as e:            # noqa: BLE001 - the test inspects the error
            exc = e
    finally:
        W._proxy_parts, W._build_opener, W._build_opener, W._dl_stream_channel, sys.stderr = (
            orig_parts, orig_build, orig_build, orig_stream, orig_err)
    return result, exc, buf.getvalue(), seen


# ---- P1 proxy configured, direct works first try: proxy NEVER attempted ----
res, exc, err, seen = run_case(
    "http://127.0.0.1:7897",
    direct_behaviour=lambda s: (b"D" * 100, 0, True, 100),
    proxy_behaviour=lambda s: (b"P" * 100, 0, True, 100))
check("P1 direct-first used", res == b"D" * 100, repr(res))
check("P1 proxy NEVER attempted", seen["proxy"] == [], repr(seen["proxy"]))
check("P1 no fallback log", err.strip() == "", repr(err))

# ---- P2 direct stalls (no new bytes) -> switch to proxy, resume from got offset ----
def direct_partial(s):
    # first attempt: 40 of 100, not complete, subsequent direct attempts return b"" (dead)
    return (b"D" * 40, 0, False, 100) if s == 0 else (b"", 40, False, 100)
res, exc, err, seen = run_case(
    "socks5://127.0.0.1:1080",
    direct_behaviour=direct_partial,
    proxy_behaviour=lambda s: (b"P" * 60, s, True, 100))   # proxy resumes from start (40)
check("P2 completed via proxy after direct stall", res == b"D" * 40 + b"P" * 60, repr(res))
check("P2 proxy resumed from got offset", seen["proxy"] == [40], repr(seen["proxy"]))

# ---- P3 direct self-resumes within one channel (206 rest) -> all bytes, no proxy ----
def direct_two_legs(s):
    # first leg half (not complete), second leg (start=50) returns the rest -> complete
    return (b"D" * 50, 0, False, 100) if s == 0 else (b"D" * 50, 50, True, 100)
res, exc, err, seen = run_case(
    "http://127.0.0.1:7897",
    direct_behaviour=direct_two_legs,
    proxy_behaviour=lambda s: (_ for _ in ()).throw(AssertionError("proxy should not run")))
check("P3 direct self-resumed to complete", res == b"D" * 100, repr(res))
check("P3 proxy never needed", seen["proxy"] == [], repr(seen["proxy"]))

# ---- P4 direct dead THEN proxy opener unavailable (None) -> skipped + logged, raises ----
orig_build = W._build_opener
orig_parts2, orig_stream2, orig_err2 = W._proxy_parts, W._dl_stream_channel, sys.stderr
W._proxy_parts = lambda: "socks5://no-pysocks"
def build_skip(pu):
    return None if pu else _Opener("direct")     # proxy channel unavailable
W._build_opener = build_skip
def stream_dead(opener, url, headers, start, budget_end):
    return (b"", start, False, 100)              # direct makes no progress
W._dl_stream_channel = stream_dead
buf4 = io.StringIO()
res4 = exc4 = None
try:
    sys.stderr = buf4
    try:
        res4 = W._fetch_bytes("https://example.com/img.png")
    except Exception as e:                        # noqa: BLE001 - inspect expected failure
        exc4 = e
finally:
    W._proxy_parts, W._build_opener, W._dl_stream_channel, sys.stderr = (
        orig_parts2, orig_build, orig_stream2, orig_err2)
check("P4 direct-dead -> proxy-skip -> raise", res4 is None and exc4 is not None, repr(exc4))
check("P4 log says channel unavailable/skip", "unavailable" in buf4.getvalue(), repr(buf4.getvalue()))

# ---- P5 no proxy -> only direct channel, proxy never attempted ----
res, exc, err, seen = run_case(None, direct_behaviour=lambda s: (b"D" * 100, 0, True, 100))
check("P5 no proxy -> direct", res == b"D" * 100, repr(res))
check("P5 proxy channel absent", seen["proxy"] == [], repr(seen["proxy"]))

# ---- P6 both channels dead -> raises, never a silent partial ----
def dead(start):
    return (b"", start, False, 100)          # no progress, incomplete
res, exc, err, seen = run_case("http://127.0.0.1:7897", dead, dead)
check("P6 both-dead raises (no silent partial)",
      res is None and exc is not None and "download" in str(exc), repr((res, str(exc))))

print("\n" + ("WEBSEARCH-DL-CHANNEL: ALL PASSED" if not FAILURES
              else "WEBSEARCH-DL-CHANNEL: SOME FAILED " + str(FAILURES)))
sys.exit(1 if FAILURES else 0)
