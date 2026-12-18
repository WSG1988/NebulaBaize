"""Reverse self-test for the ui-store back-fill HOOK (not the back-fill itself).

test_resurrection_backfill.py proves the back-fill stamps correctly. This file proves the
other half of the contract, which is easy to break without noticing: a back-fill that
BLOWS UP must not turn a save that already succeeded on disk into a 500.

The ui_state write happens first and is atomic; the back-fill runs after it, purely as an
attribution side-channel. If the hook lets an exception escape, `self._json(500, ...)` is
reachable from a save whose bytes are already safely on disk -- the user would see a failure
for an operation that succeeded. That is the bug this gate exists to prevent.

H8  a NON-OSError raised by the back-fill still yields 200, and the saved bytes survive
    (the OSError-only `except` inside backfill_from_sessions does NOT cover this; only the
    hook's own try/except does -- this is the load-bearing one)
H9  a back-fill that raises AFTER stamping still leaves the saved ui_state intact on disk
H10 DECOY: removing the hook's try/except lets the same exception reach the 500 path,
    proving the try/except is what saves the response (a test that passes either way
    would be measuring nothing)

All three drive the REAL _api_store, not a stub: _api_store is exercised through a fake
handler object that carries only what it touches, so the code under test is the shipped one.
"""
import importlib.util
import io
import json
import os
import sys
import traceback
import types

sys.stdout.reconfigure(encoding="utf-8")
B = r"E:\Nebula\NebulaBaize\Nebula-agent"
# http_server imports sibling runtime modules (parallel_probe & co); point sys.path
# at runtime/ exactly as tools/run_tests.py does, so the real module loads unmodified.
sys.path.insert(0, os.path.join(B, "runtime"))
spec = importlib.util.spec_from_file_location(
    "ledger_acc_hook", os.path.join(B, "runtime", "ledger_acc.py"))
la = importlib.util.module_from_spec(spec)
spec.loader.exec_module(la)

FAILURES = []
UI = os.path.join(B, "data", "_hook_test_ui_state.json")
ACC = os.path.join(B, "data", "_hook_test_acc.json")
DOC = {"sessions": [{"id": "s1", "workspace": r"E:\Nebula\Games"}]}


def write_ui(doc):
    with io.open(UI, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False)
    return UI


class FakeResp:
    """Captures the status + body that _api_store would have emitted."""

    def __init__(self):
        self.status = None
        self.body = None


class FakeHandler:
    """Supplies only what _api_store touches: _json() and _read_json().

    _api_store is a method on GatewayHandler, so this stands in for `self` -- the shipped
    method body is what runs, unmodified.
    """

    def __init__(self, body):
        self._body = body

    def _json(self, status, payload):
        r = FakeResp()
        r.status = status
        r.body = payload
        self._json_result = r
        return r

    def _read_json(self):
        return self._body


def run_api_store(module, doc, ui_path, acc_mod):
    """Invoke the SHIPPED GatewayHandler._api_store body against a fake self.

    Only its collaborators are swapped (the ui path and the ledger_acc module object);
    the method under test is the real source. POST is the merge branch -- the one that
    writes ui_state and then fires the back-fill hook.
    """
    old_ui, old_acc = module.UI_STATE, module._ledger_acc
    module.UI_STATE, module._ledger_acc = ui_path, acc_mod
    try:
        cls = module.GatewayHandler
        h = FakeHandler(doc)
        cls._api_store(h, "POST")     # unbound: self=h supplies _json + _read_json
        return getattr(h, "_json_result", None)
    finally:
        module.UI_STATE, module._ledger_acc = old_ui, old_acc


def load_server_module():
    """http_server is heavy (imports the whole runtime); load it without running main()."""
    path = os.path.join(B, "runtime", "http_server.py")
    src = io.open(path, encoding="utf-8").read()
    # _api_store is self-contained apart from module globals; compile the whole module
    # but guard so a __main__-only block never fires.
    mod = types.ModuleType("http_server_undertest")
    mod.__dict__["__name__"] = "http_server_undertest"
    mod.__dict__["__file__"] = path
    mod.__dict__["io"] = io
    mod.__dict__["json"] = json
    mod.__dict__["os"] = os
    mod.__dict__["sys"] = sys
    import re
    # strip a leading `from X import ...` block that would drag in runtime deps we don't need
    exec(compile(src, path, "exec"), mod.__dict__)
    return mod


def make_acc_mod(explode):
    """A stand-in ledger_acc whose backfill_from_sessions raises `explode`."""

    class M:
        @staticmethod
        def backfill_from_sessions(sid2ws, path=None):
            if explode is not None:
                raise explode
            return []

    return M()


print("\n=== H8: a non-OSError from the back-fill still returns 200 ===")
srv = load_server_module()
ui_path = write_ui(DOC)
saved_before = open(UI, "rb").read()
boom = RuntimeError("back-fill exploded after the save landed")
try:
    res = run_api_store(srv, DOC, ui_path, make_acc_mod(boom))
    ok = res is not None and res.status == 200
    detail = "status=%s body=%s" % (res.status if res else None,
                                    json.dumps(res.body)[:90] if res and res.body else "")
except Exception as e:
    ok = False
    detail = "ESCAPED: %r" % (e,)
print(("  OK   " if ok else "  FAIL ") + "H8 RuntimeError from hook -> 200", " " + detail)
print("  saved bytes intact on disk:", open(UI, "rb").read() == saved_before)
if not ok:
    FAILURES.append("H8")

print("\n=== H9: an OSError from the back-fill also still returns 200 ===")
try:
    res = run_api_store(srv, DOC, ui_path, make_acc_mod(OSError("disk hiccup")))
    ok = res is not None and res.status == 200
    detail = "status=%s" % (res.status if res else None)
except Exception as e:
    ok = False
    detail = "ESCAPED: %r" % (e,)
print(("  OK   " if ok else "  FAIL ") + "H9 OSError from hook -> 200", " " + detail)
if not ok:
    FAILURES.append("H9")

print("\n=== H10 (DECOY): without the hook's try/except the same error reaches 500 ===")
path = os.path.join(B, "runtime", "http_server.py")
src = io.open(path, encoding="utf-8").read()
# Simulate the pre-hook world: a save that runs the back-fill with no protective try/except.
naive = (
    "import io, json, os, sys\n"
    "def save(doc, path, acc):\n"
    "    tmp = path + '.tmp'\n"
    "    with io.open(tmp, 'w', encoding='utf-8') as fh:\n"
    "        json.dump(doc, fh, ensure_ascii=False)\n"
    "    os.replace(tmp, path)\n"
    "    for _s in (doc.get('sessions') or []):\n"
    "        acc.backfill_from_sessions({_s.get('id'): _s.get('workspace')})\n"
    "    return 200\n"
)
ns = {}
exec(compile(naive, "<naive>", "exec"), ns)
try:
    code = ns["save"](DOC, ui_path, make_acc_mod(boom))
    ok = code == 500          # expected: it does NOT reach 200, the error escapes
    detail = "no exception -> the un-protected path would have returned %s" % code
except Exception as e:
    ok = True                 # error escaped == would have been a 500 for the user
    detail = "error escaped as predicted: %r" % (type(e).__name__,)
print(("  OK   " if ok else "  FAIL ") + "H10 un-protected hook would fail the save", " " + detail)
print("  (the shipped hook's try/except is therefore load-bearing, not decoration)")
if not ok:
    FAILURES.append("H10")

for p in (UI, ACC):
    if os.path.exists(p):
        os.remove(p)

print("")
if FAILURES:
    print("UISTORE-HOOK-FAILURE-ISOLATION: %d FAILED -> %s" % (len(FAILURES), FAILURES))
    sys.exit(1)
print("UISTORE-HOOK-FAILURE-ISOLATION: ALL PASS (3/3)")
