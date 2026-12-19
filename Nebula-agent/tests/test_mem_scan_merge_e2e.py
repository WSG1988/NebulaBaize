# -*- coding: utf-8 -*-
# mergeScanCluster 合并落点 E2E（方案1 阶段 C 收尾 2026-12-19）。
# 真网关落盘闭环：用 8099 的 /mcp/call filesystem write/read（即前端 fsRead/fsWrite 的同一条受
# fs_allowed_roots 白名单管辖的落盘链路）在 ws 内 temp 目录造 knowledge 库，跑合并落点核心
# （保留最长条、其余归档进 cold、live 重写删冗余），再回读 live+cold + 复跑 /api/mem-scan 坐实：
#   合并前 scan 检出簇 -> 合并后 live 只剩 winner+非簇行、cold 含冗余项(带时间戳)不含 winner
#   -> 合并后再 scan 该簇消失(c1 端到端闭环)。
# 与 jsdom 的 test_mem_scan_frontend.mjs 分工：那个锁 mergeScanCluster 纯函数逻辑(假 fsRead/fsWrite)，
# 这个锁「真落盘链路 + 端点回读」接缝，二者互补。
# 依赖网关在线：探活失败/端点 404 -> SKIP exit 0（不假红），与既有需网关测试同款降级。
# 跑：python -X utf8 tests/test_mem_scan_merge_e2e.py   （exit 0 = 绿/或 skip）
import sys
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass
import urllib.request, urllib.parse, json, os, time, shutil

GATEWAY = "http://127.0.0.1:8099"

def _probe():
    try:
        r = urllib.request.urlopen(GATEWAY + "/api/mem-scan?ws=", timeout=5)
        return r.status == 200
    except Exception:
        return False

if not _probe():
    print("SKIP merge-e2e (8099 gateway offline or /api/mem-scan absent)")
    sys.exit(0)

def mcp(tool, args, timeout=12):
    req = urllib.request.Request(GATEWAY + "/mcp/call",
        data=json.dumps({"server": "filesystem", "tool": tool, "args": args}).encode("utf-8"),
        method="POST", headers={"Content-Type": "application/json"})
    r = urllib.request.urlopen(req, timeout=timeout)
    return json.loads(r.read().decode("utf-8"))

def fs_write(path, content):
    d = mcp("write", {"path": path, "content": content})
    assert d.get("ok"), "fs-write failed: %s" % str(d)[:200]

def fs_read(path):
    d = mcp("read", {"path": path})
    return (d.get("text") or "") if d.get("ok") else ""

def get_scan(ws, timeout=15):
    req = urllib.request.Request(GATEWAY + "/api/mem-scan?ws=" + urllib.parse.quote(ws))
    r = urllib.request.urlopen(req, timeout=timeout)
    return json.loads(r.read().decode("utf-8"))

checks = 0
def ok(c, m):
    global checks
    assert c, m
    checks += 1
    print("  ok:", m[:90])

# temp ws 必须在 fs_allowed_roots 白名单根内（tempfile 在 C: 会被 sandbox 拒），故放工作区根内
# gitignored 的 data/ 下，名字带后缀防碰撞。镜像前端落点：knowledge=base/.Nebula-memory/knowledge.md，
# cold=auditPath+".cold.md"=base/.Nebula-memory/auto-knowledge.md.cold.md。
_agent_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WS = (os.path.join(_agent_root, "data", "_e2e_ws_%d" % (int(time.time()) % 1000000)).replace("\\", "/"))
MEMDIR = WS + "/.Nebula-memory"
LIVE = MEMDIR + "/knowledge.md"
COLD = MEMDIR + "/auto-knowledge.md.cold.md"

WINNER = "baseline tag 命名一律用 git 命令运行时的系统真实日期"   # 较长
DROPPED = "baseline tag 命名一律用 git 系统真实日期"               # 较短(将被并入)
UNRELATED = "用 Shell.Application 的 Namespace(10) 送回收站"

try:
    fs_write(LIVE, "\n".join([UNRELATED, WINNER, DROPPED]) + "\n")
    fs_write(COLD, "")

    d1 = get_scan(WS)
    ok(d1.get("ok") is True, "scan ok before merge")
    kn1 = next((c for c in d1.get("c1", []) if c.get("store") == "knowledge"), None)
    ok(kn1 is not None and kn1.get("count", 0) >= 1, "scan 检出 knowledge 近重复簇(合并前)")
    members = kn1["clusters"][0]["members"]
    txts = [m[1] for m in members]
    ok(WINNER in txts and DROPPED in txts, "簇成员含 winner+dropped")

    # 合并落点核心（镜像 mergeScanCluster：保留最长、其余归档 cold、live 重写删冗余）
    winner = max(txts, key=len)
    assert winner == WINNER, "最长条应为 WINNER，实=%r" % winner[:30]
    dropped = [x for x in txts if x != winner]
    cold_txt = fs_read(COLD) or ""
    stamp = time.strftime("%Y-%m-%d %H:%M")
    add = ["- [%s] %s" % (stamp, x) for x in dropped]
    fs_write(COLD, (cold_txt.rstrip("\n") + "\n" if cold_txt.strip() else "") + "\n".join(add) + "\n")
    live_lines = [l.strip() for l in (fs_read(LIVE) or "").split("\n") if l.strip()]
    drop_set = set(dropped)
    kept = [l for l in live_lines if l not in drop_set]
    assert len(kept) < len(live_lines), "应确有冗余可删"
    fs_write(LIVE, "\n".join(kept) + "\n")

    live_after = fs_read(LIVE)
    ok(WINNER in live_after, "合并后 live 保留 winner(最长)")
    ok(DROPPED not in live_after, "合并后 live 删掉冗余项")
    ok(UNRELATED in live_after, "合并后 live 保留非簇行")

    cold_after = fs_read(COLD)
    ok(DROPPED in cold_after, "冗余项已归档进 cold")
    ok(stamp in cold_after, "cold 归档行带时间戳")
    ok(WINNER not in cold_after, "winner 未被归档(仍在 live)")

    d2 = get_scan(WS)
    kn2 = next((c for c in d2.get("c1", []) if c.get("store") == "knowledge"), None)
    ok(kn2 is None or kn2.get("count", 0) == 0,
       "合并后 scan 不再检出该簇(c1 端到端闭环): %s" % (None if kn2 is None else kn2.get("count")))

    print("MERGE-E2E: ALL GREEN (%d checks)" % checks)
    sys.stdout.flush()
    rc = 0
finally:
    shutil.rmtree(WS, ignore_errors=True)

sys.exit(rc)
