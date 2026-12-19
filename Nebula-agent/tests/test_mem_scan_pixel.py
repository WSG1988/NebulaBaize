# -*- coding: utf-8 -*-
r"""Pixel-level regression gate for the 记忆体检 card (方案1 阶段 C, 2026-12-19).

jsdom (test_mem_scan_frontend.mjs) proves the 生效/被覆盖 DOM + classes are DRAWN, but jsdom does
NOT run layout nor COMPUTE stylesheet cascade, so "class in DOM" != "the accent-green 生效 /
warn-amber 被覆盖 colours actually PAINT on pixels". This gate closes that gap on a REAL headless
Edge: it reads the computed background/border of the win/lose layers + badges (real getComputedStyle,
which jsdom fakes) and counts non-white / saturated-coloured pixels in a real screenshot, so the
配色 is LOCKED in the regression net, not assumed.

Fixture (tests/_pixel_scan_fixture.mjs) runs the REAL renderMemScanCard (grab-closure), serialises
the rendered DOM into a standalone HTML with the REAL tokens.css + app.css inlined, and bakes a
computed-style probe into document.title. NO app.js boot -> avoids the untrustworthy boot / the
no-token 降级 that hides real pixels on headless screenshots. tokens.css `:root` (no data-theme) is
the LIGHT theme, so every colour is asserted against the light-theme token values.

Differential contract (both sides locked so a colour relaxation breaks the gate):
  FULL  (c1 cluster + c2 conflict): is-win + is-lose layers exist; win layer bg = accent-tint
        rgb(236,253,245); lose layer bg = warn-tint rgb(255,246,224); win_bg != lose_bg (two
        distinct colours -> the highlight is load-bearing, not one shared colour); win badge bg =
        accent rgb(16,185,129); lose badge border = warn rgb(227,155,11); a [data-scan-merge] button
        is present; the PNG carries coloured (saturated, non-white/non-grey) content.
  EMPTY (no c1/c2): no scan layer / no badge / no merge button, empty-state text only; the PNG
        carries NEITHER highlight tint (win_tint and lose_tint exact-colour pixel counts stay ~0).

On a machine with no renderable browser the gate SKIPS (exit 0) so CI stays deterministic.

Run standalone: python tests/test_mem_scan_pixel.py
"""
from __future__ import annotations
import json, os, re, shutil, struct, subprocess, sys, zlib
import tempfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "servers"))
import browser_server as bs   # reuse _find_browser / _run_capture / BASE_FLAGS (same as closeout_pixel)

FIXTURE = os.path.join(HERE, "tests", "_pixel_scan_fixture.mjs")
BASELINE = os.path.join(HERE, "tools", "baseline")
NODE = shutil.which("node") or r"E:\Program Files\nodejs\node.exe"

# light-theme token ground truth (tokens.css :root), expressed as computed rgb() substrings.
WIN_LAYER_BG   = "rgb(236, 253, 245)"   # --st-accent-tint #ecfdf5
LOSE_LAYER_BG  = "rgb(255, 246, 224)"   # --st-warn-tint  #fff6e0
WIN_BADGE_BG   = "rgb(16, 185, 129)"    # --st-accent     #10b981
LOSE_BADGE_EDGE = "rgb(227, 155, 11)"   # --st-warn       #e39b0b

# pixel thresholds: a coloured scan card is loaded with large tint blocks + an accent badge; the
# empty-state control only has grey text (near-white, low saturation). We count SATURATED pixels
# (max-min channel spread big AND not near-white) so the two-colour highlight is what we measure.
COLORED_MIN = 60        # FULL must carry at least this many saturated (chromatic) pixels
# the two highlight tints are the load-bearing colour lock (pale hues a spread test misses):
# FULL renders large win/lose tint blocks; the EMPTY control renders neither (only grey text,
# whose antialiased edges are the only chroma noise -> tint counts stay ~0).
TINT_MIN = 300          # FULL: each of win_tint / lose_tint at least this many exact pixels
TINT_EMPTY_MAX = 50     # EMPTY: both tint counts stay below this (control has no layers)


# ---- pure-stdlib PNG decoder (8-bit RGB/RGBA, non-interlaced, filters 0-4) ---------------
def decode_png(path):
    data = open(path, "rb").read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    pos = 8
    w = h = bitdepth = colortype = interlace = 0
    idat = b""
    while pos < len(data):
        ln = struct.unpack(">I", data[pos:pos + 4])[0]
        typ = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + ln]
        if typ == b"IHDR":
            w, h, bitdepth, colortype, _, _, interlace = struct.unpack(">IIBBBBB", chunk)
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
        pos += 12 + ln
    if interlace != 0 or bitdepth != 8 or colortype not in (2, 6):
        return None
    channels = 4 if colortype == 6 else 3
    raw = zlib.decompress(idat)
    stride = w * channels
    out = bytearray(); prev = bytearray(stride); i = 0
    for _ in range(h):
        f = raw[i]; i += 1
        line = bytearray(raw[i:i + stride]); i += stride
        if f == 1:
            for x in range(channels, stride): line[x] = (line[x] + line[x - channels]) & 255
        elif f == 2:
            for x in range(stride): line[x] = (line[x] + prev[x]) & 255
        elif f == 3:
            for x in range(stride):
                a = line[x - channels] if x >= channels else 0
                line[x] = (line[x] + ((a + prev[x]) >> 1)) & 255
        elif f == 4:
            for x in range(stride):
                a = line[x - channels] if x >= channels else 0
                b = prev[x]; c = prev[x - channels] if x >= channels else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 255
        out += line; prev = line
    return (w, h, channels, out)


# the two light-theme tints that ONLY the 生效(win)/被覆盖(lose) highlight layers paint:
WIN_TINT_RGB = (236, 253, 245)    # --st-accent-tint #ecfdf5  (生效层 background)
LOSE_TINT_RGB = (255, 246, 224)   # --st-warn-tint  #fff6e0  (被覆盖层 background)
def stats(path):
    """count SATURATED chromatic pixels AND pixels exactly equal to the two win/lose tint
    colours. The tint counts are the load-bearing lock: those two hues are painted ONLY by the
    is-win/is-lose layers, so a coloured-pixel spread alone (which the pale tints do not trip,
    their channel spread is <40) is not enough -- we count the EXACT highlight colours."""
    d = decode_png(path)
    if not d:
        return None
    w, h, ch, px = d
    colored = 0; win_tint = 0; lose_tint = 0
    for i in range(0, len(px), ch):
        r, g, b = px[i], px[i + 1], px[i + 2]
        spread = max(r, g, b) - min(r, g, b)
        if spread >= 40 and not (r >= 235 and g >= 235 and b >= 235):
            colored += 1
        if (r, g, b) == WIN_TINT_RGB:
            win_tint += 1
        elif (r, g, b) == LOSE_TINT_RGB:
            lose_tint += 1
    return {"w": w, "h": h, "colored": colored, "win_tint": win_tint, "lose_tint": lose_tint}


def main() -> int:
    browser = bs._find_browser()
    if not browser:
        print("PIXEL GATE SKIP: no renderable Chromium/Edge on this machine (CI stays green)")
        return 0

    work = tempfile.mkdtemp(prefix="memscan_pixel_")
    fx = subprocess.run([NODE, FIXTURE, work], capture_output=True, text=True,
                        timeout=120, cwd=HERE)
    if "SNAPSHOTS_WRITTEN" not in (fx.stdout or ""):
        print("FAIL: fixture produced no snapshots\n" + (fx.stdout or "") + (fx.stderr or ""))
        return 1
    for line in (fx.stdout or "").splitlines():
        if line.startswith("  jsdom"):
            print("  " + line)

    fails = []
    shots = {}
    for scene in ("FULL", "EMPTY"):
        profile = tempfile.mkdtemp(prefix="pxscan_prof_")
        snap = os.path.join(work, "snap_%s.html" % scene)
        url = "file:///" + snap.replace("\\", "/")
        out, _ = bs._run_capture([browser, *bs.BASE_FLAGS, "--user-data-dir=" + profile,
                                  "--timeout=8000", "--dump-dom", url], timeout=60, cwd=HERE)
        m = re.search(r"<title>PROBE::(.*)</title>", out)
        probe = json.loads(m.group(1)) if m else None
        png = os.path.join(work, "shot_%s.png" % scene)
        bs._run_capture([browser, *bs.BASE_FLAGS, "--user-data-dir=" + profile, "--timeout=8000",
                         "--window-size=900,620", "--hide-scrollbars",
                         "--screenshot=" + png, url], timeout=60, cwd=HERE)
        shots[scene] = (probe, stats(png), png)

    # ---- FULL differential: win/lose colours correct AND distinct (load-bearing highlight) ----
    pf, csf, pngf = shots["FULL"]
    def chk(cond, msg):
        nonlocal fails
        if cond:
            print("  OK   " + msg)
        else:
            print("  FAIL " + msg); fails.append(msg)

    if pf is None:
        chk(False, "FULL probe parsed")
    else:
        chk(pf.get("win_exists") is True, "FULL is-win 层存在")
        chk(pf.get("lose_exists") is True, "FULL is-lose 层存在")
        chk(pf.get("win_bg") == WIN_LAYER_BG,
            "FULL 生效层背景 = accent-tint %s (实=%s)" % (WIN_LAYER_BG, pf.get("win_bg")))
        chk(pf.get("lose_bg") == LOSE_LAYER_BG,
            "FULL 被覆盖层背景 = warn-tint %s (实=%s)" % (LOSE_LAYER_BG, pf.get("lose_bg")))
        chk(pf.get("win_bg") != pf.get("lose_bg"),
            "FULL 生效/被覆盖两色确不相同 (高亮 load-bearing): win=%s lose=%s"
            % (pf.get("win_bg"), pf.get("lose_bg")))
        chk(pf.get("winbadge_bg") == WIN_BADGE_BG,
            "FULL 生效徽标底 = accent %s (实=%s)" % (WIN_BADGE_BG, pf.get("winbadge_bg")))
        chk(pf.get("losebadge_edge") == LOSE_BADGE_EDGE,
            "FULL 被覆盖徽标边 = warn %s (实=%s)" % (LOSE_BADGE_EDGE, pf.get("losebadge_edge")))
        chk(pf.get("merge_exists") is True, "FULL [data-scan-merge] 一键合并按钮渲染")
    chk(csf and csf["colored"] >= COLORED_MIN,
        "FULL 截图含彩色像素 >= %d (实=%s)" % (COLORED_MIN, ("%d" % csf["colored"]) if csf else "UNDECODABLE"))
    if csf:
        chk(csf["win_tint"] >= TINT_MIN,
            "FULL 生效层 accent-tint 精确色像素 >= %d (实=%d)" % (TINT_MIN, csf["win_tint"]))
        chk(csf["lose_tint"] >= TINT_MIN,
            "FULL 被覆盖层 warn-tint 精确色像素 >= %d (实=%d)" % (TINT_MIN, csf["lose_tint"]))

    # ---- EMPTY differential: no win/lose layers, near-zero saturated colour blocks ----
    pe, cse, pnge = shots["EMPTY"]
    if pe is None:
        chk(False, "EMPTY probe parsed")
    else:
        chk(pe.get("win_exists") is False, "EMPTY 无 is-win 层")
        chk(pe.get("lose_exists") is False, "EMPTY 无 is-lose 层")
        chk(pe.get("merge_exists") is False, "EMPTY 无合并按钮")
        chk(pe.get("empty_visible") is True, "EMPTY 显示空态文案(且无任何 scan 层)")
    if cse:
        chk(cse["win_tint"] <= TINT_EMPTY_MAX and cse["lose_tint"] <= TINT_EMPTY_MAX,
            "EMPTY 生效/被覆盖 tint 精确色像素各 <= %d(空态无高亮层; win_tint=%d lose_tint=%d)"
            % (TINT_EMPTY_MAX, cse["win_tint"], cse["lose_tint"]))

    if not fails:
        os.makedirs(BASELINE, exist_ok=True)
        for scene in ("FULL", "EMPTY"):
            _, _, png = shots[scene]
            shutil.copyfile(png, os.path.join(BASELINE, "mem_scan_pixel_%s.png" % scene))
        print("  BASELINE: 2 success screenshots written to tools/baseline/ "
              "(mem_scan_pixel_FULL = 生效绿/被覆盖琥珀高亮可见, mem_scan_pixel_EMPTY = 空态控制)")
        print("PIXEL GATE OK")
        return 0
    print("FAILURES:", len(fails))
    return 1


if __name__ == "__main__":
    sys.exit(main())
