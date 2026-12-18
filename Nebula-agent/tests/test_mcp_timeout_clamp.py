"""Contract test: mcp.timeout_s (transport per-command timeout) is range-clamped [10,3600]
when read by executor.configure() — closing the gap where a config typo (0 / negative /
99999) was silently accepted via bare float() and flowed into every server ceiling.

Owner decision (Plan A): add a min/max range to mcp.timeout_s. The per-server 30s floor +
30s margin stay in shell_server/browser_server and are NOT exercised here — this test locks
ONLY the transport-side clamp + its static wiring + cross-file upper-bound parity.

Pure stdlib. Loads executor from runtime/ via importlib (needs runtime on sys.path for its
`from textenc import ...`). Run:  python -X utf8 tests/test_mcp_timeout_clamp.py
"""
import importlib.util
import io
import os
import re
import sys
import contextlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RUNTIME = os.path.join(ROOT, 'runtime')
if RUNTIME not in sys.path:
    sys.path.insert(0, RUNTIME)

fail = []
def check(ok, msg):
    print(('  OK   ' if ok else '  FAIL ') + msg)
    if not ok:
        fail.append(msg)

# ---- load executor module from file ----
spec = importlib.util.spec_from_file_location('executor_under_test', os.path.join(RUNTIME, 'executor.py'))
ex = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ex)

# ---- C1: constants defined with the owner-approved range ----
check(getattr(ex, 'MCP_TIMEOUT_MIN', None) == 10.0, 'C1 MCP_TIMEOUT_MIN == 10.0')
check(getattr(ex, 'MCP_TIMEOUT_MAX', None) == 3600.0, 'C2 MCP_TIMEOUT_MAX == 3600.0')

# ---- C3: a value BELOW the floor is clamped UP to the floor ----
ex.configure({'timeout_s': 0})
check(ex.current_defaults()['timeout_s'] == 10.0, 'C3 timeout_s=0 clamped up to floor 10')
ex.configure({'timeout_s': -5})
check(ex.current_defaults()['timeout_s'] == 10.0, 'C4 timeout_s=-5 clamped up to floor 10')

# ---- C5: a value ABOVE the ceiling is clamped DOWN ----
ex.configure({'timeout_s': 99999})
check(ex.current_defaults()['timeout_s'] == 3600.0, 'C5 timeout_s=99999 clamped down to 3600')

# ---- C6: an in-range value passes through byte-identical (backward compat) ----
ex.configure({'timeout_s': 330})
check(ex.current_defaults()['timeout_s'] == 330.0, 'C6 timeout_s=330 passes through (shipped value unchanged)')
ex.configure({'timeout_s': 30})
check(ex.current_defaults()['timeout_s'] == 30.0, 'C7 timeout_s=30 (==floor-ish, in range) unchanged')

# ---- C8: clamping is VISIBLE on stderr (no silent accept of a bad number) ----
buf = io.StringIO()
with contextlib.redirect_stderr(buf):
    ex.configure({'timeout_s': 0})
logged = buf.getvalue()
check('clamped' in logged and 'allowed range' in logged,
      'C8 clamping prints a stderr warning (visible, not silent)')

# ---- C9: a bad type still falls back to the prior default via the existing except (no crash) ----
before = ex.current_defaults()['timeout_s']
with contextlib.redirect_stderr(io.StringIO()):
    ex.configure({'timeout_s': 'not-a-number'})
check(ex.current_defaults()['timeout_s'] == before,
      'C9 non-numeric timeout_s leaves the prior value (except path intact)')

# ---- DECOY (static): strip the clamp -> the behavioral guards above would have failed;
#      prove the clamp expression is load-bearing in the source, not just the constants ----
src = io.open(os.path.join(RUNTIME, 'executor.py'), 'rb').read().decode('utf-8')
m = re.search(r'clamped\s*=\s*max\(MCP_TIMEOUT_MIN,\s*min\(v,\s*MCP_TIMEOUT_MAX\)\)', src)
check(m is not None, 'C10 static: configure() has max(MIN,min(v,MAX)) clamp expression')
check('DEFAULTS["timeout_s"] = clamped' in src, 'C11 static: assignment uses the clamped value')
check('MCP_TIMEOUT_MIN = 10.0' in src and 'MCP_TIMEOUT_MAX = 3600.0' in src,
      'C12 static: both bound constants present')

# ---- C13: cross-file upper-bound parity — the transport ceiling clamp's upper bound (3600)
#      must match the per-server ceiling clamp's upper bound (shell_server _env_int hi=3600).
#      If someone raises one and not the other, the two layers silently drift again. ----
shell = io.open(os.path.join(ROOT, 'servers', 'shell_server.py'), 'rb').read().decode('utf-8')
browser = io.open(os.path.join(ROOT, 'servers', 'browser_server.py'), 'rb').read().decode('utf-8')
check('STRATA_SHELL_MAX_TIMEOUT", 300, 30, 3600' in shell,
      'C13a shell_server ceiling clamp upper bound is 3600 (== MCP_TIMEOUT_MAX)')
check('3600' in shell and '3600' in browser,
      'C13b both per-server files carry a 3600 ceiling upper bound')


# ---- C14: BACKEND single source — http_server._RT_EXEC_RANGES for timeout_s MUST reference
#      the SAME executor constants configure() clamps with, never hardcoded 10/3600. This is
#      what makes the drawer's displayed range and the live clamp one and the same. ----
hs = io.open(os.path.join(ROOT, 'runtime', 'http_server.py'), 'rb').read().decode('utf-8')
mrange = re.search(r'_RT_EXEC_RANGES\s*=\s*\{(.*?)\}', hs, re.S)
check(mrange is not None, 'C14a static: _RT_EXEC_RANGES dict present in http_server')
if mrange:
    body = mrange.group(1)
    check('_executor.MCP_TIMEOUT_MIN' in body and '_executor.MCP_TIMEOUT_MAX' in body,
          'C14b range references executor constants (single source, not hardcoded)')
    # DECOY load-bearing: a hardcoded numeric tuple inside the dict would defeat single source.
    check(re.search(r'\(\s*\d', body) is None,
          'C14c no hardcoded numeric bound inside _RT_EXEC_RANGES (would drift from clamp)')

# ---- C15: FRONT-END single source — the card renders + validates from k.min/k.max (the
#      payload), NOT a hardcoded timeout number. Mirrors the code; proves no second source. ----
ap = io.open(os.path.join(ROOT, 'serve', 'web', 'app.js'), 'rb').read().decode('utf-8')
check('const mn = (k.min != null ? k.min : 0)' in ap and
      'const mx = (k.max != null ? ` max="${k.max}"` : "")' in ap,
      'C15a render reads per-key min/max from the payload (k.min/k.max)')
check('if (k.min != null ? num < k.min : num < 0)' in ap and
      'if (k.max != null && num > k.max)' in ap,
      'C15b rt-save validation honours per-key floor + ceiling from the payload')

print('MCP-TIMEOUT-CLAMP: ' + ('ALL GREEN' if not fail else '%d FAIL' % len(fail)))
sys.exit(1 if fail else 0)
