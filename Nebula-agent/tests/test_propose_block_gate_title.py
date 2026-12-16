# -*- coding: utf-8 -*-
# proposeBlock 标题随 auto-write gate 动态化的行为门禁（文案误导 bug 回归锁）。
# 纯 grab-closure：从真实 app.js 抽 proposeBlock 源码原文，注入 5 个 free-var mock，喂 gate ON/OFF 两态。
# 断言：ON 标题含 .auto 键(已自动写入/one-click undo)、OFF 标题保持草稿·待审批；DECOY 把 .auto 选择
# 固定回写死标题(去掉 _autoOn 分支)应让 ON/OFF 断言翻红 -> 证 gate 分支 load-bearing。纯 stdlib。
import io, os, sys, re, json
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(HERE, "serve", "web", "app.js")
src = io.open(APP, encoding="utf-8", errors="replace").read()

def extract(name):
    i = src.index("function " + name + "(")
    j = src.index("\nfunction ", i + 1)
    return src[i:j]

PB = extract("proposeBlock")
AWO = extract("autoWriteOn")

# ---- 真实 i18n 取 propose.* / propose.*.auto 真实 zh 值（不重写 i18n，用真值防漂移）----
ij = io.open(os.path.join(HERE, "serve", "web", "i18n.js"), encoding="utf-8", errors="replace").read()
def i18n_zh(key):
    m = re.search(r'"%s":\s*"((?:[^"\\]|\\.)*)",' % re.escape(key), ij)
    assert m, "missing i18n key %s" % key
    return json.loads('"'+m.group(1)+'"')
DICT = {k: i18n_zh(k) for k in ["propose.rules","propose.knowledge","propose.experience",
        "propose.rules.auto","propose.knowledge.auto","propose.experience.auto"]}

# 一个极简 boot：注入 t/esc/inline/icon + 可控 autoWriteOn，跑 proposeBlock 返回标题
BOOT = '''
return function run(gateOn) {
  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
  function inline(s){return esc(s);}
  function icon(){return "";}
  function t(k){return DICT[k] || k;}
  function autoWriteOn(store){ return gateOn; }   // 受控 gate：ON->.auto 标题, OFF->草稿标题
  %s   // proposeBlock 真身
  %s   // autoWriteOn 真身(覆盖上面受控桩? 不——下面直接调用真身但 gate 由 __SS 决定)
  // 用真 autoWriteOn 语义: rules 看 autoRulesMemory!==false, 其余看 settings.autoMemory
  function run2(settings){ return autoWriteOn(settings); }
  return proposeBlock("propose-experience", "- some experience line");
}
'''
# 简化：不用真 autoWriteOn，直接受控桩（本测锁的是 proposeBlock 选哪个 i18n 键这一接缝）
def boot(pb_code):
    js = "function mk(DICT){\n" + BOOT % (pb_code, "") + "\n}"
    return js

# 直接用 Python 复刻 proposeBlock 的标题逻辑不可信（那是重写）。改为真跑：node 子进程喂抽出的源码。
import subprocess, tempfile
def node_eval(pb_code, gate_on):
    dtmp = os.path.join(tempfile.gettempdir(), "_pb_dict.json")
    io.open(dtmp, "w", encoding="utf-8").write(json.dumps(DICT, ensure_ascii=False))
    js = r'''
const fs = require("fs");
const DICT = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const gateOn = %s;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function inline(s){return esc(s);}
function icon(){return "";}
function t(k){return DICT[k] || k;}
function autoWriteOn(store){ return gateOn; }
%s
const html = proposeBlock("propose-experience", "- some experience line\n- another");
const title = /propose-card__title">([^<]*)</.exec(html)[1];
process.stdout.write(title);
''' % ("true" if gate_on else "false", pb_code)
    tmp = os.path.join(tempfile.gettempdir(), "_pb_test.js")
    io.open(tmp, "w", encoding="utf-8").write(js)
    r = subprocess.run(["node", tmp, "gate", dtmp],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError("node eval failed: %s" % r.stderr)
    return r.stdout.strip()

checks = 0
def ok(c, m):
    global checks
    assert c, m
    checks += 1

on_title = node_eval(PB, True)
off_title = node_eval(PB, False)
print("ON  title:", on_title)
print("OFF title:", off_title)
ok(on_title != off_title, "title must differ by gate (got ON=%r OFF=%r)" % (on_title, off_title))
# ON: 诚实说明已自动写入（.auto 键值），不含「待审批」误导
ok("待审批" not in on_title, "ON title must NOT claim 待审批 (would mislead): %r" % on_title)
ok(("自动写入" in on_title) or ("one-click undo" in on_title.lower()),
   "ON title must say auto-written/undo: %r" % on_title)
# OFF: 保持草稿·待审批
ok("待审批" in off_title or "awaiting approval" in off_title.lower(),
   "OFF title keeps draft/awaiting: %r" % off_title)

# DECOY: 去掉 _autoOn 分支（固定写死草稿标题）应让 ON 断言翻红
DECOY = PB.replace(
  'const title = t(_autoOn ? ("propose." + key + ".auto") : ("propose." + key));',
  'const title = t("propose." + key);')
assert DECOY != PB, "decoy anchor not found in PB"
d_on = node_eval(DECOY, True)
ok(("待审批" in d_on) or ("one-click undo" not in d_on.lower()),
   "DECOY(load-bearing): fixed draft title -> gate branch is what makes ON honest; decoy ON still says 待审批: %r" % d_on)
print("DECOY ON title (should wrongly say 待审批):", d_on)

print("PROPOSE-BLOCK-GATE-TITLE: ALL %d CHECKS PASSED" % checks)
