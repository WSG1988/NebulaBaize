# -*- coding: utf-8 -*-
# 门禁：auto-distill 写入侧净化 recall_tool_log 占位符（堵 RULES.md 污染源头）。
# 不 import 整个 loop.py（依赖链 llm_client），用 AST 抽 _TOOLLOG_PH_PREFIX +
# _strip_toollog_placeholders 源码单独 exec，再断言净化契约 + DECOY 差分证 load-bearing。
import ast, os, io
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LP=os.path.join(ROOT,"runtime","loop.py")
src=io.open(LP,encoding="utf-8",errors="replace").read()
tree=ast.parse(src)
# 抽目标常量/函数 + _distill（证入口已净化）
def find(name):
    for n in ast.walk(tree):
        if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id==name for t in n.targets):
            return ast.get_source_segment(src,n)
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name==name:
            return ast.get_source_segment(src,n)
    return None
CONST=find("_TOOLLOG_PH_PREFIX"); FN=find("_strip_toollog_placeholders"); DIST=find("_distill")
checks=0
def ok(c,m):
    global checks; assert c,m; checks+=1
ok(CONST is not None,"_TOOLLOG_PH_PREFIX 常量缺失")
ok(FN is not None,"_strip_toollog_placeholders 函数缺失")
ok(DIST is not None,"_distill 缺失")
ns={}; exec(CONST+"\n"+FN,ns)
s=ns["_strip_toollog_placeholders"]
# C1: 净化后无占位符 + 真实结论保留
real='采用双轨制决策卡(FULL output saved as tool-log id=tl_a0394cfbdcd6; call recall_tool_log("tl_a0394cfbdcd6") to read all 60512 chars)保留原文'
r=s(real)
ok("tool-log id=" not in r,"净化后仍含占位符")
ok("采用双轨制" in r and "保留原文" in r,"净化误删真实结论")
# C2: 干净文本原样返回(不误伤)
ok(s("正常规则文本")=="正常规则文本","干净文本被改动")
# C3: 嵌套括号(占位符内含 recall_tool_log("...")) 正确闭合到外层右括号
ok(s('A(FULL output saved as tool-log id=tl_x; call recall_tool_log("tl_x") to read all N chars)B')=="AB","嵌套括号净化错")
# C4: 空/None 安全
ok(s("")=="" and s(None) is None,"空值不安全")
# DECOY: _distill 入口必须真调用净化(否则占位符仍进两层)
ok("final = _strip_toollog_placeholders(final)" in DIST,"_distill 未净化 final(load-bearing)")
ok("user_message = _strip_toollog_placeholders(user_message)" in DIST,"_distill 未净化 user_message")
# DECOY 负向: 若把净化调用去掉，对应断言应能翻红——静态确认调用点恰各1
ok(DIST.count("_strip_toollog_placeholders(final)")==1,"final 净化调用非唯一")
# C5 (root-cause 2026-12-18): SECOND leak form - bracketed truncation note is scrubbed
ok("[truncated" not in s("真实结论 …[truncated to 60000 chars]"), "bracket 截断标记未净化")
ok("真实结论" in s("真实结论 …[truncated to 60000 chars]"), "bracket 净化误删真实结论")
ok(s("X[truncated to 600 chars — see (tool-log id=tl_9)]Y")=="XY", "嵌套括号+截断净化错")
# C6: a legit sentence merely USING the word "truncated" (no bracket note) stays intact
ok(s("超过上限则 truncated 一次")=="超过上限则 truncated 一次", "裸词 truncated 被误删")
# C7: bare "[tool-log id=...]" bracket note also scrubbed
ok("tool-log id=" not in s("结论[see tool-log id=tl_ab]"), "bare tool-log 方括号注释未净化")
print("STRIPOUT-GATE: ALL %d CHECKS PASSED"%checks)
