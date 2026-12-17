# -*- coding: utf-8 -*-
# 项2：决策卡 adopt「点第 N 行采第 N 条」oi 路由运行时门禁（坐实 + DECOY 证 load-bearing）。
# 抽 handleProposalAction 真身，注入 $/ceSetText/renderProposals/t/esc mock，喂 act="adopt" + 不同 oi。
# adopt 分支只碰 ceSetText+focus，纯 node async 求值即可(无需真 jsdom)。纯 stdlib。
import io, os, re, json, tempfile, subprocess
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP=os.path.join(HERE,"serve","web","app.js")
app=io.open(APP,encoding="utf-8",errors="replace").read()

def extract(name):
    i=app.index("async function "+name) if "async function "+name in app else app.index("function "+name)
    b=app.index("{",i); depth=0; started=False; j=b
    while j<len(app):
        c=app[j]
        if c=="{": depth+=1; started=True
        elif c=="}":
            depth-=1
            if started and depth==0: return app[i:j+1]
        j+=1
    raise RuntimeError("unbalanced "+name)
HA=extract("handleProposalAction")
assert "handleProposalAction" in HA, "extract failed"

def node_run(src, p_json, oi, decoat=False):
    if decoat:
        src=src.replace('(oi != null && p.options && p.options[oi])','(false)')
    js=r'''
let inputText=null;
function ceSetText(el,txt){inputText=txt;}
function renderProposals(){}
function esc(s){return String(s);}
function t(k){return k;}
function $(id){return {focus(){}};}
'''+src+r'''
(async function(){
  const p = JSON.parse(process.argv[2]);
  const oi = process.argv[3]==="null"?null:+process.argv[3];
  await handleProposalAction(null, null, p, "adopt", oi);
  process.stdout.write(JSON.stringify({inputText}));
})();
'''
    tmp=os.path.join(tempfile.gettempdir(),"_oi_test.js")
    io.open(tmp,"w",encoding="utf-8").write(js)
    r=subprocess.run(["node",tmp,json.dumps(p_json,ensure_ascii=False),str(oi)],
                     capture_output=True,text=True,encoding="utf-8",errors="replace")
    if r.returncode!=0: raise RuntimeError("node fail: %s"%r.stderr)
    return json.loads(r.stdout.strip())["inputText"]

checks=0
def ok(c,m):
    global checks; assert c,m; checks+=1

P={"dismissed":False,"title":"选方案","next":"做这个",
   "options":[{"label":"方案A原文","verdict":"不推荐"},
              {"label":"方案B原文","verdict":"推荐"},
              {"label":"方案C原文","verdict":""}]}

t0=node_run(HA,P,0)
ok(t0=="方案A原文","oi=0 must adopt option#0 verbatim, got %r"%t0)
t2=node_run(HA,P,2)
ok(t2=="方案C原文","oi=2 must adopt option#2 verbatim, got %r"%t2)
ok("采纳建议" not in t0 and "选 " not in t0 and "下一步" not in t0,
   "adopt fills PURE option original text, no 采纳建议/选/下一步 wrapper, got %r"%t0)
tn=node_run(HA,P,"null")
ok(tn=="方案B原文","oi=null falls back to recommended option, got %r"%tn)

d0=node_run(HA,P,0,decoat=True)
ok(d0!="方案A原文","DECOY load-bearing: removing oi routing makes oi=0 NOT pick option#0 (got %r)"%d0)
print("DECOY: real oi=0 ->%r | de-oi-routing oi=0 ->%r"%(t0,d0))
print("PROPOSAL-ADOPT-OI: ALL %d CHECKS PASSED"%checks)
