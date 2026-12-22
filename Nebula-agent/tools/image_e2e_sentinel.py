"""Image generation end-to-end sentinel — live-if-up gate.

默认档（GPU快路径，CPU卸载不勾）真跑一张512，断言：
  - 返回非空 b64_json（base64 可解码为 PNG）
  - PNG 尺寸 == 512x512
  - 耗时 < 75s（宽松上界；实测单跑~12s，含模型在E盘/temp在C盘跨卷copy的IO结构性代价；由60s放宽到75s以消除292套件全套并发墙钟争用下 fast-path 60~63s 的反复flaky）
  - 勾上 CPU 卸载的慢路径耗时 < 快路径 x 3（快基线~40s含copy，慢路径须同含copy，绝对值更高但比值锁不变）

如果 8099 网关不可达则 self-skip（exit 0），不阻塞 CI。

Usage:
    python tools/image_e2e_sentinel.py
    python tools/image_e2e_sentinel.py --require   # force live, fail if engine down
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import struct
import sys
import time
import urllib.request
import urllib.error

GATEWAY_URL = "http://127.0.0.1:8099"
PROMPT = "a small red apple on a white table, simple, centered"
SIZE = "512x512"
# Where the gateway persists generated images (for self-cleanup below): the install root is
# one level up from tools/, mirroring the backend GENERATED_DIR. The sentinel generates real
# apples via the gateway, so it MUST delete exactly what it created or every --full run leaks
# an orphan image the owner never keeps (owner fix 2026-12-23).
_INSTALL_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_GENERATED_IMAGES = os.path.join(_INSTALL_ROOT, "data", "generated", "images")
FAST_TIMEOUT_S = 75.0       # 宽松上界（单跑实测~12s，含跨卷 staging copy 代价；2026-11-26 由60s放宽到75s：消除292套件全套并发墙钟争用下 fast-path 60~63s 的反复flaky；SLOW_RATIO_MAX 不动）
SLOW_RATIO_MAX = 3.0        # 慢路径/快路径 ≤3x（实测仅1.2x，给显存不足场景余量）

# RAM-exhaustion self-skip (2026-12-10, owner): the live generate can answer 500 with the
# engine-side fault "RAM graph capacity exceeded ... available 0 bytes" when the machine's
# free RAM is saturated by a resident model (e.g. strata holding ~95 GB). That is an
# ENVIRONMENT condition, not a built-in-handler bug, and it must not permanently block the
# post-green rollback gate (_rollback_verify.py re-runs this sentinel inside --full). So a
# 500 whose body matches one of these markers degrades to SKIP (exit 0), exactly like the
# existing gateway-unreachable self-skip. ANY other non-2xx (a real handler bug / 4xx / a
# different engine fault) still raises AssertionError and stays RED.
_RAM_EXHAUSTION_MARKERS = (
    "ram graph capacity exceeded",
    "graph capacity exceeded",
    "available 0 bytes",
    "pending device commit",
    "failed during weight preparation",
)


class RamShortageError(Exception):
    """raised by _post_strict when the gateway 500 is the RAM/weight-commit exhaustion
    fault (an environment condition -> the caller may self-skip), NOT a handler bug."""
    pass


def _reachable(url: str, timeout: float = 3.0) -> bool:
    try:
        urllib.request.urlopen(url + "/v1/models", timeout=timeout)
        return True
    except Exception:
        return False


def _post(payload: dict, timeout: float = 120.0) -> dict:
    req = urllib.request.Request(
        f"{GATEWAY_URL}/v1/images/generations",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def _post_strict(payload: dict, timeout: float = 120.0) -> dict:
    """_post, but a non-2xx from the built-in handler is a REAL bug -> clean FAIL (not silenced),
    surfacing the handler's JSON body (the actual sd-cli error). A pure transport failure
    (connection refused / timeout) means unreachable -> the reachability gate owns the skip.
    A 4xx is a client/contract problem -> also a real FAIL, not a skip."""
    req = urllib.request.Request(
        f"{GATEWAY_URL}/v1/images/generations",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", "replace")
        except Exception:
            pass
        # server RESPONDED (we are reachable). A 500 carrying the RAM/weight-commit
        # exhaustion fault is an environment condition -> surface RamShortageError so the
        # caller can self-skip (like the unreachable gate). ANY other non-2xx is a real
        # failure -> keep it RED (NOT a skip).
        low = body.lower()
        if e.code == 500 and any(m in low for m in _RAM_EXHAUSTION_MARKERS):
            raise RamShortageError(f"gateway 500 = RAM-exhaustion (environment) -> skip: {body[:400]}")
        raise AssertionError(f"gateway responded {e.code} (NOT a skip; built-in handler bug): {body[:400]}")
    except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
        # transport-only failure: the reachability gate already decided; surface as a clean FAIL
        raise AssertionError(f"gateway became unreachable mid-call (should have self-skipped): {e!r}")


def _png_dims(b64: str) -> tuple:
    raw = base64.b64decode(b64)
    if raw[:8] != b"\x89PNG\r\n\x1a\n":
        raise AssertionError(f"response is not PNG (got {raw[:8]!r})")
    w, h = struct.unpack(">II", raw[16:24])
    return (w, h)


def _cleanup_gen(resp: dict) -> int:
    """Remove ONLY the files THIS generation persisted, so a --full run leaves no orphan behind.
    The gateway returns the absolute saved_path (primary) and a served url (fallback) for each
    image. We assert on the b64 body, so the on-disk copy is no longer needed; deleting it here is
    safe. Anything that is not under _GENERATED_IMAGES is left alone (never touch a user image)."""
    removed = 0
    for item in (resp.get("data") or []):
        if not isinstance(item, dict):
            continue
        path = item.get("saved_path")
        if not (isinstance(path, str) and path):
            url = item.get("url") or ""
            if url.startswith("/data/generated/images/"):
                leaf = url[len("/data/generated/images/"):].split("?")[0]
                path = os.path.join(_GENERATED_IMAGES, leaf)
        if not (isinstance(path, str) and path):
            continue
        ap = os.path.abspath(path)
        if not ap.startswith(os.path.abspath(_GENERATED_IMAGES) + os.sep):
            continue          # refuse to delete anything outside the generated-images dir
        try:
            if os.path.isfile(ap):
                os.remove(ap)
                removed += 1
        except OSError as e:
            print(f"  [warn] could not delete test image {ap}: {e}")
    return removed


def run_fast() -> float:
    payload = {"prompt": PROMPT, "size": SIZE, "response_format": "b64_json"}
    t0 = time.time()
    resp = _post_strict(payload)
    elapsed = time.time() - t0
    b64 = (resp.get("data") or [{}])[0].get("b64_json") or ""
    assert b64, "b64_json must be non-empty"
    dims = _png_dims(b64)
    assert dims == (512, 512), f"expected (512,512), got {dims}"
    assert elapsed < FAST_TIMEOUT_S, f"fast path took {elapsed:.1f}s > {FAST_TIMEOUT_S}s cap"
    _cleanup_gen(resp)            # remove this run's on-disk apple so --full leaks nothing
    print(f"  FAST  {elapsed:.1f}s  size={dims}  b64={len(b64)}")
    return elapsed


def run_slow() -> float:
    payload = {"prompt": PROMPT, "size": SIZE, "response_format": "b64_json",
               "cpu_offload": True}
    t0 = time.time()
    resp = _post_strict(payload)
    elapsed = time.time() - t0
    b64 = (resp.get("data") or [{}])[0].get("b64_json") or ""
    assert b64, "b64_json must be non-empty (slow path)"
    dims = _png_dims(b64)
    assert dims == (512, 512), f"expected (512,512), got {dims}"
    _cleanup_gen(resp)            # remove this run's on-disk apple (slow path) too
    print(f"  SLOW  {elapsed:.1f}s  size={dims}  b64={len(b64)}")
    return elapsed


def main() -> int:
    ap = argparse.ArgumentParser(description="Image e2e sentinel (live-if-up)")
    ap.add_argument("--require", action="store_true",
                    help="fail if engine/gateway is down (no skip)")
    args = ap.parse_args()

    if not _reachable(GATEWAY_URL):
        if args.require:
            print("FAIL: gateway unreachable and --require was set")
            return 1
        print("SKIP: gateway unreachable (self-skip, not blocking)")
        return 0

    try:
        fast_t = run_fast()
        slow_t = run_slow()
    except RamShortageError as e:
        # RAM/weight-commit exhaustion on a REACHABLE gateway: an environment fault. Degrade
        # to skip unless --require demands a live green engine.
        if args.require:
            print(f"FAIL: RAM-exhaustion on live generate and --require was set: {e}")
            return 1
        print(f"SKIP: RAM-exhaustion (engine returned capacity-exceeded; not a handler bug, not blocking): {e}")
        return 0

    ratio = slow_t / fast_t if fast_t > 0 else 0
    print(f"\n  SLOW/FAST ratio = {ratio:.2f}x  (lock cap < {SLOW_RATIO_MAX}x)")

    if ratio > SLOW_RATIO_MAX:
        print(f"FAIL: ratio {ratio:.2f}x exceeds cap {SLOW_RATIO_MAX}x — 快慢分界漂移")
        return 1

    print("\nIMAGE E2E SENTINEL PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
