# -*- coding: utf-8 -*-
# Gate: image_e2e_sentinel RAM-exhaustion self-skip (2026-12-10, owner).
#
# WHY it exists: the post-green rollback gate (_rollback_verify.py -> run_tests --full -> this
# sentinel) must not be PERMANENTLY blocked by a machine RAM-exhaustion state (the live 500
# "RAM graph capacity exceeded / available 0 bytes" we hit this round). The exemption lives in
# the sentinel itself (mirroring its existing "gateway unreachable -> self-skip" contract): a
# 500 whose body carries a RAM/weight-commit marker -> RamShortageError -> main SKIPs (exit 0);
# ANY other non-2xx (real handler bug / 4xx / a different engine fault) stays a hard FAIL.
#
# DIFFERENTIALS (each isolates ONE variable; a decorative guard would pass all anyway):
#   R1 a 500 WITH a RAM marker -> _post_strict raises RamShortageError (not AssertionError).
#   R2 a 500 WITHOUT a RAM marker (real handler bug) -> AssertionError (NOT RamShortageError).
#   R3 a 4xx -> AssertionError (client/contract error, never a skip).
#   R4 main() with _post_strict raising RamShortageError -> returncode 0 + a SKIP line.
#   R5 main() --require with RamShortageError -> returncode 1 (must not silently skip when the
#      caller demanded a live green engine).
#   R6 (the load-bearing DECOY for the marker check) the exact 500 that triggered this round's
#      red ("RAM graph capacity exceeded ... available 0 bytes ... weight preparation") MUST be
#      classified as RamShortageError, while a same-500 body WITHOUT any marker MUST NOT -> this
#      proves the marker test is what decides skip-vs-fail, not merely the HTTP code.
#
# Pure stdlib (importlib + io + urllib stubs, no network), <1s -> quick tier. ASCII output.
import importlib.util, io, os, sys, urllib.error

AGENT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # Nebula-agent/
SENT = os.path.join(AGENT, "tools", "image_e2e_sentinel.py")

def load_sentinel():
    spec = importlib.util.spec_from_file_location("image_e2e_sentinel_under_test", SENT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def http_error(code, body):
    return urllib.error.HTTPError("http://x/v1/images/generations", code, "err", None,
                                  io.BytesIO(body.encode("utf-8")))

RAM_BODY = ('{"error":{"type":"server_error","message":"local generate failed: sd-cli rc=1: '
            '[E] RAM graph capacity exceeded. Requested 0 bytes, 0 bytes available, 49152 bytes '
            'resident, pending device commit is 1054615552 bytes --- model_manager.cpp:1359 '
            '[E] qwen_image_2_1 segment 1/1 (graph) failed during weight preparation"}}')
BUG_BODY = '{"error":{"type":"server_error","message":"local generate failed: unbound local var x"}}'

FAILS = 0
def check(name, cond, detail=""):
    global FAILS
    print(("PASS" if cond else "FAIL") + " " + name + (("  -- " + detail) if (detail and not cond) else ""))
    if not cond:
        FAILS += 1

def _call_post_strict(mod, code, body):
    def fake_urlopen(req, timeout=None):
        raise http_error(code, body)
    orig = mod.urllib.request.urlopen
    mod.urllib.request.urlopen = fake_urlopen
    try:
        try:
            mod._post_strict({"prompt": "p"})
            return ("NONE", None)
        except mod.RamShortageError as e:
            return ("RAM", e)
        except AssertionError as e:
            return ("BUG", e)
    finally:
        mod.urllib.request.urlopen = orig

def main():
    m = load_sentinel()

    # R1: 500 with RAM marker -> RamShortageError
    kind, _ = _call_post_strict(m, 500, RAM_BODY)
    check("R1 500+RAM-marker -> RamShortageError", kind == "RAM", "got %s" % kind)

    # R2: 500 without marker (real handler bug) -> AssertionError (NOT RamShortageError)
    kind, _ = _call_post_strict(m, 500, BUG_BODY)
    check("R2 500+no-marker -> AssertionError", kind == "BUG", "got %s" % kind)

    # R3: 4xx -> AssertionError (never a skip)
    kind, _ = _call_post_strict(m, 400, BUG_BODY)
    check("R3 4xx -> AssertionError", kind == "BUG", "got %s" % kind)

    # R6 DECOY: this round's exact 500 body (RAM markers) MUST be RAM-classified; a same-shape
    # 500 body carrying NO marker MUST be BUG-classified -> the marker test decides skip-vs-fail.
    kind_ram, _ = _call_post_strict(m, 500, RAM_BODY)
    kind_plain, _ = _call_post_strict(m, 500, "server blew up entirely")
    check("R6 marker discriminator load-bearing (RAM body vs no-marker body split)",
          kind_ram == "RAM" and kind_plain == "BUG",
          "ram=%s plain=%s" % (kind_ram, kind_plain))

    # R4: main() RAM skip -> rc 0 + a SKIP line, honoring --require=False
    import contextlib
    def run_main(require):
        m2 = load_sentinel()
        def boom(payload, timeout=None):
            raise m2.RamShortageError("simulated RAM exhaustion")
        m2._post_strict = boom
        argv = ["x"] + (["--require"] if require else [])
        old = sys.argv; sys.argv = argv
        buf = io.StringIO()
        try:
            with contextlib.redirect_stdout(buf):
                rc = m2.main()
        finally:
            sys.argv = old
        return rc, buf.getvalue()

    rc4, out4 = run_main(False)
    check("R4 main() RAM-skip no-require -> rc0 + SKIP line",
          rc4 == 0 and "SKIP" in out4, "rc=%d out=%r" % (rc4, out4[:80]))

    # R5: --require -> rc1 (must NOT silently skip when a live green engine was demanded)
    rc5, out5 = run_main(True)
    check("R5 main() RAM-skip --require -> rc1",
          rc5 == 1 and "FAIL" in out5, "rc=%d out=%r" % (rc5, out5[:80]))

    if FAILS == 0:
        print("IMAGE-SENTINEL-RAM-SKIP: ALL GREEN")
        return 0
    print("IMAGE-SENTINEL-RAM-SKIP: FAIL (%d)" % FAILS)
    return 1

if __name__ == "__main__":
    sys.exit(main())
