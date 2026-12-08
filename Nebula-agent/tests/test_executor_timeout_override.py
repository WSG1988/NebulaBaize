# -*- coding: utf-8 -*-
"""Gate: the executor's per-tool timeout override (TOOL_TIMEOUT_S). The executor
runs in the gateway process with persistent MCP children, so we exercise the REAL
code in a fresh import instead of the live gateway:
  E3  websearch__download registered at 660 by default; configure() can override it;
  E1/E2 _req deadline uses the override when given, else falls back to DEFAULTS
      (the exact source expression is located, so the check can't drift);
  E4  static: StdioServer.call looks up TOOL_TIMEOUT_S["{name}__{tool}"] and threads
      timeout=_tmo into _req;
  E5  a real StdioServer (with _send/_req monkeypatched) proves the override value
      actually reaches _req for download, and None (global cap) for other tools.
ASCII only.
"""
import os, sys, importlib.util, re

HERE = os.path.dirname(os.path.abspath(__file__))
RUNTIME = os.path.normpath(os.path.join(HERE, '..', 'runtime'))
sys.path.insert(0, RUNTIME)
spec = importlib.util.spec_from_file_location('executor', os.path.join(RUNTIME, 'executor.py'))
ex = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ex)   # textenc resolves via RUNTIME on path; memory.session optional

src = open(os.path.join(RUNTIME, 'executor.py'), encoding='utf-8').read()
fails = []

# E3 default + configure override
if ex.TOOL_TIMEOUT_S.get("websearch__download") != 660.0:
    fails.append('E3 default=%s want 660' % ex.TOOL_TIMEOUT_S.get("websearch__download"))
ex.configure({"tool_timeouts": {"websearch__download": 900.0}})
if ex.TOOL_TIMEOUT_S.get("websearch__download") != 900.0:
    fails.append('E3b configure=%s want 900' % ex.TOOL_TIMEOUT_S.get("websearch__download"))
ex.configure({"tool_timeouts": {"websearch__download": 660.0}})   # restore
if not fails:
    print('E3 OK default 660 -> configure 900 -> restore 660')

# E1/E2 deadline expression located in source; reproduce its two branches
if not re.search(r'deadline = time\.monotonic\(\) \+ \(timeout if timeout else DEFAULTS\["timeout_s"\]\)', src):
    fails.append('E1/E2 deadline expression not found (drifted?)')
else:
    ovr = 660.0 if 660.0 else ex.DEFAULTS["timeout_s"]
    dft = None if None else ex.DEFAULTS["timeout_s"]
    if ovr != 660.0 or dft != ex.DEFAULTS["timeout_s"]:
        fails.append('E1/E2 override=%s default=%s' % (ovr, dft))
    else:
        print('E1/E2 OK deadline override=660 vs fallback=%s' % dft)

# E4 static wiring in StdioServer.call
cb = src[src.index('def call(self, tool'): src.index('def call(self, tool') + 1400]
if not ('_tmo = TOOL_TIMEOUT_S.get(f"{self.name}__{tool}")' in cb and 'timeout=_tmo' in cb):
    fails.append('E4 StdioServer.call wiring missing')
else:
    print('E4 OK call: TOOL_TIMEOUT_S.get -> _tmo -> timeout=_tmo')

# E5 real StdioServer with _send/_req monkeypatched
ex.DEFAULTS["timeout_s"] = 330.0
srv = ex.StdioServer("websearch", "dummy")
srv._sent = []
srv._send = lambda msg: srv._sent.append(msg)
def _fake_req(method, params, on_progress=None, cancel=None, timeout=None):
    srv.last_timeout = timeout
    return {"content": []}
srv._req = _fake_req

srv.call("download", {"url": "x"})
if getattr(srv, "last_timeout", None) != 660.0:
    fails.append('E5 download last_timeout=%s want 660' % getattr(srv, "last_timeout", None))
else:
    print('E5 OK download delivered timeout=660 to _req')

srv.call("search", {"q": "x"})
if getattr(srv, "last_timeout", "sentinel") is not None:
    fails.append('E5b non-download timeout=%s want None' % srv.last_timeout)
else:
    print('E5b OK non-download passes timeout=None (global cap intact)')

if fails:
    print('EXEC-TIMEOUT-GATE FAILURES:')
    for f in fails:
        print('  ' + f)
    sys.exit(1)
print('EXEC-TIMEOUT-GATE: ALL GREEN (E1-E5)')
