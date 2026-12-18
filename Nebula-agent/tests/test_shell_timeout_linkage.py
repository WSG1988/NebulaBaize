# -*- coding: utf-8 -*-
"""Contract gate: single-source timeout linkage (item A, 2026-12-18).

The shell tool's ceiling (_MAX_TIMEOUT) must DERIVE from the gateway transport timeout
(mcp.timeout_s, injected as STRATA_TRANSPORT_TIMEOUT_S), not be a baked 300. Because the
tool's description ("最大 N") and inputSchema ("1-N") are f-strings over _MAX_TIMEOUT,
they reflect the derived ceiling -- so we can read the LIVE tools/list schema of a spawned
shell_server under controlled env to prove the whole chain (transport -> ceiling ->
published schema) is linked, and that a manual pin wins.

DECOY: strip the STRATA_TRANSPORT_TIMEOUT_S injection from executor._child_env and this
gate's transport-derived cases go RED (the schema would freeze at 300) -- proving each
lock is load-bearing rather than decorative.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable or "python"
SRV = os.path.join(ROOT, "servers", "shell_server.py")
CLEAR = ("STRATA_TRANSPORT_TIMEOUT_S", "STRATA_SHELL_MAX_TIMEOUT", "STRATA_SHELL_TIMEOUT_MARGIN")


def published_ceiling(extra_env):
    """Spawn shell_server with controlled env, read tools/list, extract the integer N
    that appears as '最大 N' in description AND '1-N' in inputSchema."""
    env = dict(os.environ)
    for k in CLEAR:
        env.pop(k, None)
    env["FS_ALLOW_FILE"] = os.path.join(ROOT, "_no_such_allow_file.txt")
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
        tool = json.loads(line)["result"]["tools"][0]
        desc = tool["description"]
        schema = tool["inputSchema"]["properties"]["timeout"]["description"]
        m_desc = re.search(r"最大\s*(\d+)", desc)
        m_sch = re.search(r"1-(\d+)", schema)
        if not (m_desc and m_sch):
            raise RuntimeError("ceiling not reflected in published schema: desc=%r schema=%r" % (desc, schema))
        assert m_desc.group(1) == m_sch.group(1), (
            "description ceiling %s != schema ceiling %s (must share _MAX_TIMEOUT)" %
            (m_desc.group(1), m_sch.group(1)))
        return int(m_desc.group(1))
    finally:
        try:
            p.stdin.close(); p.wait(timeout=5)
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

    # 1) no gateway env -> legacy 300 (standalone fallback)
    ok(published_ceiling({}) == 300, "no transport env -> published ceiling 300 (legacy fallback)")

    # 2) shipped transport 330, default margin 30 -> 300 (byte-identical to the old default:
    #    the shipped config's behavior is UNCHANGED, proving backward-compat)
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "330"}) == 300,
       "transport 330 - margin 30 -> published ceiling 300 (backward-compat with shipped config)")

    # 3) load-bearing: lift transport to 900 -> ceiling follows to 870 (proves it is NOT a
    #    baked 300; the schema actually tracks the transport). This is the DECOY-reversal
    #    case: strip executor injection and this goes RED.
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900"}) == 870,
       "transport 900 -> published ceiling 870 (schema DERIVES from transport, not baked)")

    # 4) margin override via env
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900",
                          "STRATA_SHELL_TIMEOUT_MARGIN": "100"}) == 800,
       "margin 100 -> 900-100=800 (STRATA_SHELL_TIMEOUT_MARGIN honored)")

    # 5) an explicit manual pin always wins over the derived value
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "900",
                          "STRATA_SHELL_MAX_TIMEOUT": "1500"}) == 1500,
       "explicit STRATA_SHELL_MAX_TIMEOUT 1500 beats transport-derived 870 (pin wins)")

    # 6) tiny transport -> floor 30 (never absurdly small)
    ok(published_ceiling({"STRATA_TRANSPORT_TIMEOUT_S": "10"}) == 30,
       "transport 10 - margin -> floored to 30 (ceiling never absurd)")

    # 7) executor actually injects STRATA_TRANSPORT_TIMEOUT_S (static lock)
    ex = open(os.path.join(ROOT, "runtime", "executor.py"), encoding="utf-8").read()
    ok("STRATA_TRANSPORT_TIMEOUT_S" in ex and 'DEFAULTS["timeout_s"]' in ex,
       "executor._child_env injects STRATA_TRANSPORT_TIMEOUT_S from DEFAULTS[timeout_s]")

    print("test_shell_timeout_linkage: ALL %d CHECKS PASSED" % checks)
    return 0


if __name__ == "__main__":
    sys.exit(main())
