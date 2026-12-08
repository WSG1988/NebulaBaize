#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# shell_server._child_env must force child stdout unbuffered.
# 根因防护：被 timeout 杀死的子进程，块缓冲末段 stdout 会真丢（无 UI 会话下尤甚）。
# 两层锁：S1 静态从源码提取 _child_env 函数体断言含 PYTHONUNBUFFERED="1" 赋值；
# S2 运行时真身实测——隔离命名空间 exec 提取出的 _child_env 源码并调用，断言返回
#   env["PYTHONUNBUFFERED"]=="1"（真跑了生产逻辑，不只是 grep）。
# S3 decoy：剥掉该行后 S1 匹配应翻红，证该锁 load-bearing（非装饰）。纯 stdlib。
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent
SRC = os.path.join(ROOT, "servers", "shell_server.py")
src = open(SRC, "rb").read().decode("utf-8", "replace").replace("\r\n", "\n")
fails = 0

def ok(name, cond):
    global fails
    if cond:
        print("  OK   " + name)
    else:
        print("  FAIL " + name); fails += 1

# 提取 _child_env 函数源码（def _child_env ... 直到下一个行首 def/class/@）
m = re.search(r'^def _child_env\(\).*?(?=^def |^class |^@|\Z)', src, re.S | re.M)
body = m.group(0) if m else ""
ok("S1 _child_env sets PYTHONUNBUFFERED to \"1\" in source",
   re.search(r'env\[\s*"PYTHONUNBUFFERED"\s*\]\s*=\s*"1"', body) is not None)

# S2 运行时实测：隔离命名空间 exec _child_env，注入其引用的模块级全局后调用
ns = {"os": __import__("os"), "_GIT_CMD_DIR": None}
exec(compile(body, SRC, "exec"), ns)
env = ns["_child_env"]()
ok("S2 runtime _child_env() returns env with PYTHONUNBUFFERED=='1'",
   env.get("PYTHONUNBUFFERED") == "1")

# S3 decoy：剥掉 PYTHONUNBUFFERED 行后，S1 匹配应消失（证 load-bearing）
decoy = re.sub(r'\n\s*env\[\s*"PYTHONUNBUFFERED"\s*\]\s*=\s*"1"[^\n]*', "", body)
ok("S3 decoy removing the line drops the match (load-bearing)",
   decoy != body and re.search(r'env\[\s*"PYTHONUNBUFFERED"\s*\]\s*=\s*"1"', decoy) is None)

print("SHELL-UNBUF:", "ALL GREEN" if fails == 0 else "%d FAILS" % fails)
sys.exit(0 if fails == 0 else 1)
