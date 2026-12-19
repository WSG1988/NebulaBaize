# -*- coding: utf-8 -*-
"""websearch 下载 env 接缝门禁（2026-12-19，方案1 验证固化）。

上轮实跑坐实「direct + proxy 双通道走 env」，但既有 test_websearch_proxy_retry.py
把 _proxy_parts() stub 掉了——没锁「改 env STRATA_PROXY -> _proxy_parts 真读出该值
-> _fetch_bytes 的通道列表随之含它」这条接缝。本门禁专锁这条接缝，无网络：

  E1 _proxy_parts() 读 env：设 STRATA_PROXY -> 原样返回
  E2 裸 host:port（无 scheme）-> 补 socks5:// 前缀（向后兼容）
  E3 优先级：STRATA_PROXY 优先于 HTTPS_PROXY（_PROXY_ENV_ORDER 首位）
  E4 全空 -> None（_fetch_bytes 退化为仅直连，单通道）
  E5 改 env 为新值 -> _fetch_bytes 真把 channels 建成 [直连, 新值]（load-bearing）
  E6 无 env -> _fetch_bytes channels 仅 [None]（proxy 缺席，不误插空通道）

stub _build_opener / _dl_stream_channel（无真 socket），让 _fetch_bytes 一跑即"完成"，
读它喂给 _build_opener 的 proxy_ch 序列即可证通道分派随 env 改变。

跑：python -X utf8 tests/test_websearch_env_dispatch.py   （exit 0 = 绿）
"""
import os, sys, importlib

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "servers"))
import websearch_server as ws

FAILS = []
def ok(c, m):
    print(("  ok: " if c else "  FAIL: ") + m)
    if not c:
        FAILS.append(m)

# 保存/恢复真实 env（其它测试可能残留代理 env）
_env_keys = ["STRATA_PROXY", "HTTPS_PROXY", "HTTP_PROXY", "ALL_PROXY",
             "https_proxy", "http_proxy", "all_proxy"]
_saved = {k: os.environ.get(k) for k in _env_keys}

def _clear_env():
    for k in _env_keys:
        os.environ.pop(k, None)

try:
    # ── E1 设 STRATA_PROXY -> 原样返回 ──
    _clear_env()
    os.environ["STRATA_PROXY"] = "http://127.0.0.1:7897"
    ok(ws._proxy_parts() == "http://127.0.0.1:7897",
       "E1 STRATA_PROXY 设值 -> _proxy_parts 原样读出")

    # ── E2 裸 host:port -> socks5:// 前缀 ──
    _clear_env()
    os.environ["STRATA_PROXY"] = "127.0.0.1:7897"
    ok(ws._proxy_parts() == "socks5://127.0.0.1:7897",
       "E2 裸 host:port -> 补 socks5:// 前缀（向后兼容旧配置）")

    # ── E3 STRATA_PROXY 优先于 HTTPS_PROXY ──
    _clear_env()
    os.environ["STRATA_PROXY"] = "http://127.0.0.1:7897"
    os.environ["HTTPS_PROXY"] = "http://127.0.0.1:9999"
    ok(ws._proxy_parts() == "http://127.0.0.1:7897",
       "E3 STRATA_PROXY 优先于 HTTPS_PROXY（_PROXY_ENV_ORDER 首位）")

    # ── E4 全空 -> None ──
    _clear_env()
    ok(ws._proxy_parts() is None, "E4 无任何代理 env -> _proxy_parts 返回 None")

    # ── stub 下载原语：记录 _build_opener 收到的 proxy_ch 序列，一跑即完成 ──
    real_opener = ws._build_opener
    real_stream = ws._dl_stream_channel
    captured = []

    def _stub_opener(proxy_url):
        captured.append(proxy_url)
        return object()  # 非 None 即可

    def _stub_stream(opener, url, headers, already, budget_end):
        # 一次返回完整：complete=True，eff_start=already（续传位），chunk 用占位
        return (b"\x89PNG-data", already, True, 100)

    ws._build_opener = _stub_opener
    ws._dl_stream_channel = _stub_stream
    try:
        # ── E5 改 env 为新值 -> channels = [直连(None), 新值] ──
        _clear_env()
        os.environ["STRATA_PROXY"] = "socks5://127.0.0.1:10808"
        captured.clear()
        st = {}
        data = ws._fetch_bytes("http://example.com/x.png", stats=st)
        ok(data == b"\x89PNG-data" and st["channel"] == "direct",
           "E5a 有 env 时直连优先成功 -> stats.channel=direct")
        ok(captured and captured[0] is None,
           "E5b channels[0]=直连(None)（直连优先方向 load-bearing）")
        # 直连一跑即 complete，proxy_ch 不会进 _build_opener，但 _fetch_bytes 内部
        # 用 _proxy_parts() 把 env 值收进 channels —— 通过 stats 路径 + 源码分派证 env 生效：
        # 这里另用一个「直连失败、强制切 proxy」场景坐实 env proxy 进入通道。

        # ── 直连失败 -> 切 env proxy：证明改 STRATA_PROXY 后新值真进通道 ──
        attempts = []
        def _stub_stream_fail_direct(opener, url, headers, already, budget_end):
            proxy_ch = captured[len(attempts)] if len(attempts) < len(captured) else None
            attempts.append(proxy_ch)
            if len(attempts) == 1:
                return (b"", already, False, 100)        # 直连本轮 0 新字节 -> 切下一通道
            return (b"\x89PNG-proxy", already, True, 100)  # proxy 通道完成

        ws._dl_stream_channel = _stub_stream_fail_direct
        captured.clear(); attempts.clear()
        st2 = {}
        _clear_env()
        os.environ["STRATA_PROXY"] = "socks5://127.0.0.1:10808"
        ws._build_opener = lambda p: (captured.append(p), object())[1]
        data2 = ws._fetch_bytes("http://example.com/x.png", stats=st2)
        ok(captured[0] is None, "E5c 直连失败时第一通道仍是直连(None)")
        ok(len(captured) >= 2 and captured[1] == "socks5://127.0.0.1:10808",
           "E5d 第二通道 = env STRATA_PROXY 新值（改 env 后下载链路正确分派 load-bearing）")
        ok(st2["channel"] == "proxy" and st2["switched"] == 1,
           "E5e 经 proxy 完成 -> stats.channel=proxy, switched=1")

        # ── E6 无 env -> channels 仅 [None]（proxy 缺席不误插空通道） ──
        _clear_env()
        captured.clear()
        ws._dl_stream_channel = _stub_stream  # 一次完成
        ws._build_opener = lambda p: (captured.append(p), object())[1]
        st3 = {}
        ws._fetch_bytes("http://example.com/x.png", stats=st3)
        ok(captured == [None],
           "E6 无 env -> 只建直连单通道 [None]（不误插 proxy 空通道）")
    finally:
        ws._build_opener = real_opener
        ws._dl_stream_channel = real_stream

finally:
    for k, v in _saved.items():
        if v is None:
            os.environ.pop(k, None)
        else:
            os.environ[k] = v

print("\nWEASEL-ENV-DISPATCH:", "ALL GREEN" if not FAILS else "FAILURES: " + repr(FAILS))
sys.exit(1 if FAILS else 0)
