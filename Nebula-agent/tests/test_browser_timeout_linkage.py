# -*- coding: utf-8 -*-
"""Contract gate: single-source timeout linkage for browser/sim (item-2, 2026-12-19).

Same shape as test_shell_timeout_linkage but for browser_server's _SIM_MAX_TIMEOUT, which
now derives from STRATA_TRANSPORT_TIMEOUT_S (injected by the shared executor._child_env).
The page-sim schema ("seconds, 1-N") is an f-string over _SIM_MAX_TIMEOUT, so reading the
LIVE tools/list schema of a spawned browser_server proves transport -> ceiling -> published
schema is linked, and that an explicit pin wins.

DECOY: strip the STRATA_TRANSPORT_TIMEOUT_S injection from executor._child_env and the
transport-derived cases go RED (schema freezes at 300) -- proving each lock load-bearing.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable or "python"
SRV = os.path.join(ROOT, "servers", "browser_server.py")
CLEAR = ("STRATA_TRANSPORT_TIMEOUT_S", "STRATA_SIM_MAX_TIMEOUT", "STRATA_SIM_TIMEOUT_MARGIN")


def published_ceiling(extra_env):
    env = dict(os.environ)
    for k in CLEAR:
        env.pop(k, None)
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    env.update(extra_env)
    p = subprocess.Popen([PY, SRV], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                         stderr=subprocess.PIPE, text=True, encoding="utf-8",
                         cwd=ROOT, env=env)
    try:
        p.stdin.write(json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}) + "\n")
        p.stdin.flush(); p.stdout.readline()
        p.stdin.write(json.dumps({"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}) + "\n")
        p.stdin.flush()
        line = p.stdout.readline()
        if not line:
            raise RuntimeError("no tools/list: " + (p.stderr.read() or "")[:300])
        tools = json.loads(line)["result"]["tools"]
        sim = next(t for t in tools if t["name"] == "sim")
        desc = sim["inputSchema"]["properties"]["timeout"]["description"]
        m = re.search(r"1-(\d+)", desc)
        if not m:
            raise RuntimeError("ceiling not reflected in published schema: %r" % desc)
        return int(m.group(1))
    finally:
        try:
            p.stdin.close(); p.wait(timeout=8)
        except Exception:
            p.kill()


def main() -> int:
    checks = 0
    def ok(cond, msg):
        nonlocal checks
        if not cond:
            print("FAIL:", msg); sys.exit(1)
        checks += 1
        print("OK:", msg)

    ok(published_ceiling({}) == 300, "no transport env -> published sim ceiling 300 (legacy fallback)")
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "330"}) == 300,
       "transport 330 - margin 30 -> 300 (backward-compat with shipped config)")
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900"}) == 870,
       "transport 900 -> 870 (schema DERIVES from transport, not baked; DECOY-reversal)")
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900",
                          "STRATA_SIM_TIMEOUT_MARGIN": "100"}) == 800,
       "margin 100 -> 900-100=800 (STRATA_SIM_TIMEOUT_MARGIN honored)")
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900",
                          "STRATA_SIM_MAX_TIMEOUT": "1500"}) == 1500,
       "explicit STRATA_SIM_MAX_TIMEOUT 1500 beats transport-derived 870 (pin wins)")
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "10"}) == 30,
       "transport 10 - margin -> floored to 30 (ceiling never absurd)")

    src = open(os.path.join(ROOT, "servers", "browser_server.py"), encoding="utf-8").read()
    ok("_effective_sim_max_timeout" in src and "STRATA_SIM_TIMEOUT_MARGIN" in src,
       "browser_server has the 3-tier _effective_sim_max_timeout with margin env")
    ok("together, leaving a margin" not in src,
       "old two-knob 'raise together' phrasing removed from browser_server")

    print("test_browser_timeout_linkage: ALL %d CHECKS PASSED" % checks)
    return 0


if __name__ == "__main__":
    sys.exit(main())
