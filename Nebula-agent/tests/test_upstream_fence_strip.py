# -*- coding: utf-8 -*-
# 上游剥离门禁（做法①′）：assistantMessages 发往上游的 content 剥离 ```propose-* 沉淀围栏，
# 但 m.text 本体【不被改动】（落盘/撤销/历史重建卡片仍读完整 m.text）。纯 stdlib + node 子进程。
# T1 无 tools 分支：content 不含围栏、保留周围正文。
# T2 有 tools 分支（pos 切片）：每条 assistant content 都不含围栏；tool 结果原样。
# T3 m.text 不被 mutate：调用 assistantMessages 前后 m.text 字节完全相同（含围栏）-> 撤销/重建数据源完整。
# T4 普通 ``` 代码块不被误剥（只剥 propose-* 独占围栏）。
# DECOY：stripMemFences 去掉 replace（恒等返回）-> 发往上游含围栏 -> 断言翻红，证剥离 load-bearing。
import io, os, subprocess, tempfile, json
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE=os.path.join(HERE,"serve","web","app_core.js")
core=io.open(CORE,encoding="utf-8",errors="replace").read()

def grab_span(startname, endname):
    i=core.index("function "+startname)
    j=core.index("\nfunction "+endname, i+1)
    return core[i:j]
# stripMemFences + assistantMessages 连续区块
di=core.index("function stripMemFences")
BLOCK=core[di:]   # assistantMessages is the last function -> take to EOF
assert "stripMemFences" in BLOCK and "assistantMessages" in BLOCK, "grab failed"

def node_run(block, m_json, strip_identity=False):
    if strip_identity:
        # 把剥离 replace 改成恒等（证 load-bearing）
        import re as _re
        block=_re.sub(r'function stripMemFences\(s\) \{[\s\S]*?\n\}',
                      'function stripMemFences(s){ return s || ""; }', block, count=1)
    js=r'''
const m = JSON.parse(process.argv[2]);
function toolResultText(r){ return typeof r==="string"?r:JSON.stringify(r); }
''' + block + r'''
const before = JSON.stringify(m.text);
const out = assistantMessages(m);
const after = JSON.stringify(m.text);
const asst = out.filter(x=>x.role==="assistant").map(x=>x.content);
const tools = out.filter(x=>x.role==="tool").map(x=>x.content);
process.stdout.write(JSON.stringify({asst, tools, mutated: before!==after, mtext:m.text}));
'''
    tmp=os.path.join(tempfile.gettempdir(),"_cut_test.js")
    io.open(tmp,"w",encoding="utf-8").write(js)
    r=subprocess.run(["node",tmp,json.dumps(m_json,ensure_ascii=False)],
                     capture_output=True,text=True,encoding="utf-8",errors="replace")
    if r.returncode!=0: raise RuntimeError("node fail: %s"%r.stderr)
    return json.loads(r.stdout.strip())

checks=0
def ok(c,m):
    global checks; assert c,m; checks+=1

FENCE=("先说一句正文。\n```propose-experience\n- 经验条目A\n- 经验条目B\n```\n"
       "中间还有话。\n```propose-knowledge\n- 知识X\n```\n收尾。")

# T1 无 tools
r1=node_run(BLOCK, {"text":FENCE,"tools":[]})
allc1="\n".join(r1["asst"])
ok("propose-experience" not in allc1 and "propose-knowledge" not in allc1,
   "T1 upstream content must NOT contain fences: %r"%allc1)
ok("先说一句正文" in allc1 and "收尾" in allc1, "T1 prose around fences kept")
ok(not r1["mutated"], "T1 m.text must NOT be mutated")

# T2 有 tools 走 pos 切片：at 放在第一围栏之前 -> rest 含两围栏应被剥
at=FENCE.index("```propose-experience")
r2=node_run(BLOCK, {"text":FENCE,"tools":[
    {"round":0,"at":at,"state":"done","result":"RES","id":"c1","name":"t","arguments":{}}]})
allc2="\n".join(r2["asst"])
ok("propose-experience" not in allc2 and "propose-knowledge" not in allc2,
   "T2 (pos-sliced branch) all assistant content fence-free: %r"%allc2)
ok(r2["tools"]==["RES"], "T2 tool result passed through untouched: %r"%r2["tools"])
ok(not r2["mutated"], "T2 m.text NOT mutated")

# T4 普通 ``` 代码块不被误剥
CODE="用代码:\n```js\nconst x=1;\n```\n结束。"
r4=node_run(BLOCK, {"text":CODE,"tools":[]})
allc4="\n".join(r4["asst"])
ok("const x=1" in allc4 and "```js" in allc4,
   "T4 ordinary ``` code block NOT stripped: %r"%allc4)

# DECOY：identity strip -> 上游含围栏 -> 应翻红（证 load-bearing）
rd=node_run(BLOCK, {"text":FENCE,"tools":[]}, strip_identity=True)
allcd="\n".join(rd["asst"])
ok("propose-experience" in allcd, "DECOY must re-expose fence in upstream (identity strip): %r"%allcd)
print("DECOY (identity) upstream len>real:", len(allcd) > len(allc1))

print("UPSTREAM-FENCE-STRIP: ALL %d CHECKS PASSED"%checks)
