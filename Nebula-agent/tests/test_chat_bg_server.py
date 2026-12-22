# -*- coding: utf-8 -*-
"""Gate for the chat-background backend (owner adopted 2026-12-22 "A global unified").

Two halves, both load-bearing / differential:

  Pure helpers (chat_bg_import_local / chat_bg_url_exists), imported from runtime/http_server.py:
    * chat_bg_import_local copies a picked LOCAL image into a temp bg dir, returns a servable
      /data/generated/images/bg/<name> URL; DECOY flips: a non-existent path / a wrong extension
      must be REJECTED (an endpoint that blindly copied anything would serve garbage or crash later).
    * idempotence: re-picking the SAME image -> same hashed leaf, no second copy (a naive
      uuid-name impl would litter duplicates -> fails).
    * chat_bg_url_exists: a /data/generated/images/bg/<missing>.png maps to a real-file check that
      returns False (this is what lets GET degrade a dangling background to "none", not a 404 wall);
      an http(s) URL is trusted True (cannot stat).

  Endpoint round-trip via a fake self (never boots the long-lived server), STRATA_CHAT_BG isolated:
    * POST {url: gallery pick} stores it verbatim, GET reads it back.
    * POST {src_path: a local image copied in (isolated dir)} -> stored URL is under the bg prefix.
    * POST {} (clear) -> stored url "" and GET returns url "".
    * POST a *dangling* bg-prefixed url then GET -> url degrades to "" (the honest-not-404 rule).

  Plan-C default layer (the set-as-default button; owner chose it 2026-12-23): the same json now also
  carries the backward-compatible fields default_url / default_dim / default_name -- the user-chosen
  DEFAULT that the Restore-default button returns to (the brand banner stays the FINAL fallback when
  this layer is empty).
    * POST {action:"set-default", url, dim} promotes the CURRENT image into default_* while PRESERVING
      the current url; POST {action:"clear-default"} blanks ONLY default_* and PRESERVES current (the
      gate caught an initial bug where clear-default also wiped current -- it now reads current from
      prev); POST with no action == the legacy "set current" behaviour, fully backward-compatible.
    * EVERY action reads the previous file and MERGES the untouched layer (the old whole-file json.dump
      would have wiped default_* on any plain set; this read-prev merge is load-bearing -- reverting it
      to a blind rewrite reddens the "a plain set keeps the existing default" differential check).
    * GET additionally returns default:{url,name,dim} and degrades a *dangling* default image to ""
      exactly like it already does for the current url (same chat_bg_url_exists honest-not-404 rule).

The json file is isolated via STRATA_CHAT_BG set BEFORE import; the copy dir is passed explicitly so
the test never litters the real data/generated/images/bg. Pure standard library. Registers in tools/run_tests.py.
"""
import io
import json
import os
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent

# isolate the authoritative json BEFORE importing http_server (the CHAT_BG constant is module-level)
_tmp_json = os.path.join(tempfile.mkdtemp(prefix="chatbg_"), "chat_bg.json")
os.environ["STRATA_CHAT_BG"] = _tmp_json

sys.path.insert(0, os.path.join(ROOT, "runtime"))
from http_server import (  # noqa: E402
    chat_bg_import_local,
    chat_bg_serve_url_from_local,
    chat_bg_url_exists,
    GatewayHandler,
    CHAT_BG_URL_PREFIX,
    CHAT_BG_EXTS,
    WEB_DIR,
)

fails = []


def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + ((" -> " + extra) if extra else ""))
    if not cond:
        fails.append(name)


# ── pure: chat_bg_import_local ──
tmp_bg = tempfile.mkdtemp(prefix="chatbg_dir_")
srcdir = tempfile.mkdtemp(prefix="chatbg_src_")
# write a tiny fake png (header bytes are irrelevant to the helper; only ext + existence matter)
png = os.path.join(srcdir, "pic.png")
io.open(png, "wb").write(b"\x89PNG\r\n\x1a\n" + b"x" * 32)

ok, url, err = chat_bg_import_local(png, tmp_bg, CHAT_BG_URL_PREFIX, CHAT_BG_EXTS)
check("import a real png -> ok + bg-prefixed URL", ok and url.startswith(CHAT_BG_URL_PREFIX), "ok=%s url=%s err=%s" % (ok, url, err))
leaf = url[len(CHAT_BG_URL_PREFIX):] if ok else ""
check("copied file physically lands in the temp bg dir", ok and os.path.isfile(os.path.join(tmp_bg, leaf)), "leaf=%s" % leaf)

# idempotence: re-pick same image -> SAME leaf, copy count stays 1
ok2, url2, _ = chat_bg_import_local(png, tmp_bg, CHAT_BG_URL_PREFIX, CHAT_BG_EXTS)
check("idempotent: same source -> same hashed leaf (no duplicate)", ok2 and url2 == url, "first=%s second=%s" % (url, url2))
copies = sorted(os.listdir(tmp_bg))
check("idempotent: exactly ONE file after two imports", len(copies) == 1, "files=%s" % copies)

# DECOY rejections (load-bearing): a missing path and a non-image ext must be rejected
ok3, u3, e3 = chat_bg_import_local(os.path.join(srcdir, "ghost.png"), tmp_bg, CHAT_BG_URL_PREFIX, CHAT_BG_EXTS)
check("reject a non-existent source path (not blind-copy)", (not ok3) and u3 == "", "ok=%s err=%s" % (ok3, e3))
txt = os.path.join(srcdir, "note.txt")
io.open(txt, "wb").write(b"hello")
ok4, u4, e4 = chat_bg_import_local(txt, tmp_bg, CHAT_BG_URL_PREFIX, CHAT_BG_EXTS)
check("reject a non-image extension (.txt)", (not ok4) and u4 == "", "ok=%s err=%s" % (ok4, e4))

# ── pure: chat_bg_url_exists ──
check("dangling bg url -> exists False (lets GET degrade, not 404 wall)",
      chat_bg_url_exists("/data/generated/images/bg/definitely_missing_zzz.png", ROOT) is False)
check("http(s) url is trusted True (cannot stat)", chat_bg_url_exists("https://x.example/a.png", ROOT) is True)
# Seed a real, self-owned bg image under the REAL ROOT bg dir so the "file exists" assertion is
# deterministic and independent of any user/running-state png (the old preset baize-portrait.png
# the owner dropped, which is gitignored). Cleaned up at the end of the file.
_REAL_BG = os.path.join(ROOT, "data", "generated", "images", "bg")
os.makedirs(_REAL_BG, exist_ok=True)
_SEED_LEAF = "_gate_seed_bg.png"
_SEED_URL = "/data/generated/images/bg/" + _SEED_LEAF
_seed_abs = os.path.join(_REAL_BG, _SEED_LEAF)
_seed_absent = not os.path.exists(_seed_abs)   # only delete on cleanup if WE created it
io.open(_seed_abs, "wb").write(b"\x89PNG\r\n\x1a\n" + b"g")
check("an existing bg image under real ROOT -> exists True",
      chat_bg_url_exists(_SEED_URL, ROOT) is True,
      "uses the self-seeded real bg file under ROOT, not the temp copy")


# ── endpoint round-trip via a fake self ──
class Fake:
    def __init__(self):
        self.code = None
        self.payload = None
        self._body = {}

    def _read_json(self):
        return self._body

    def _json(self, code, payload):
        self.code = code
        self.payload = payload


def call(method, body):
    f = Fake()
    f._body = body
    GatewayHandler._api_chat_bg(f, method)
    return f.code, f.payload


# 1) POST a gallery-pick url (verbatim, no FS copy), GET reads it back
code, _ = call("POST", {"url": _SEED_URL})
check("POST gallery url -> 200", code == 200, "code=%s" % code)
code, pl = call("GET", {})
check("GET reads back the stored gallery url", pl.get("settings", {}).get("url") == _SEED_URL, "pl=%s" % pl)

# 2) POST a src_path (local image) -> stored URL under the bg prefix (uses module CHAT_BG_DIR copy, isolated json only)
code, pl = call("POST", {"src_path": png})
stored = (pl or {}).get("settings", {}).get("url", "")
check("POST src_path copies in and returns a bg-prefixed URL (200)", code == 200 and stored.startswith(CHAT_BG_URL_PREFIX), "code=%s stored=%s" % (code, stored))

# 2b) REFERENCE-IN-PLACE (owner 2026-12-22): a picked image ALREADY under a served root is referenced,
#     not copied (saves disk, single original). _seed_abs lives under ROOT/data/generated/images/bg (a
#     served root) -> the endpoint must return the ORIGINAL-name url (== _SEED_URL) + a "name", NOT a
#     bg_<hash> copy. DECOY: drop the reference branch -> it would copy -> stored becomes a bg_ hash
#     (!= _SEED_URL) and name would still echo, so the stored==_SEED_URL check reddens. Load-bearing.
code, pl = call("POST", {"src_path": _seed_abs})
stored_ref = (pl or {}).get("settings", {}).get("url", "")
check("POST src_path INSIDE a served root -> references the original-name url (no bg_ copy)",
      code == 200 and stored_ref == _SEED_URL and not stored_ref.rsplit("/", 1)[-1].startswith("bg_"),
      "code=%s stored=%s" % (code, stored_ref))
check("reference branch echoes the ORIGINAL filename as name (show-real-name, backend half)",
      (pl or {}).get("name", "") == _SEED_LEAF, "name=%s" % (pl or {}).get("name"))
# pure-helper differential: in-tree (generated) file -> its data/generated url; outside every root ->
# "" so the caller falls back to copying. DECOY: removing the containment check returns "" for the
# in-tree path too (loses the no-copy win) -> the in-tree assertion reddens. png is a tempfile OUTSIDE
# ROOT so _out_ref must be "" (forces copy); _seed_abs is inside ROOT so _in_ref must be a /data/generated url.
_in_ref = chat_bg_serve_url_from_local(_seed_abs, ROOT, WEB_DIR, "", "", os.path.join(ROOT, "data", "generated"), "")
_out_ref = chat_bg_serve_url_from_local(png, ROOT, WEB_DIR, "", "", os.path.join(ROOT, "data", "generated"), "")
check("pure helper: in-tree (generated) file -> its data/generated url", _in_ref.startswith("/data/generated/"), "ref=%s" % _in_ref)
check("pure helper DECOY: path outside every root -> empty (forces copy)", _out_ref == "", "ref=%s" % _out_ref)

# 3) POST {} clears -> url ""
call("POST", {})
code, pl = call("GET", {})
check("POST {} (clear) -> GET returns empty url", (pl or {}).get("settings", {}).get("url", "x") == "", "pl=%s" % pl)

# 4) POST a dangling bg url then GET -> degrades to "" (honest-not-404)
call("POST", {"url": "/data/generated/images/bg/no_such_zzz.png"})
code, pl = call("GET", {})
check("GET degrades a dangling bg url to empty (honest, not 404)", (pl or {}).get("settings", {}).get("url", "x") == "", "pl=%s" % pl)

# 5) a foreign url that is NOT under generated/images is rejected by the verbatim branch
code, pl = call("POST", {"url": "/etc/passwd.png"})
check("reject a non-generated url on the verbatim branch", code == 400, "code=%s" % code)

# 6) wrong method -> 405
code, _ = call("PUT", {})
check("unsupported method -> 405", code == 405, "code=%s" % code)

# plan-C: user-customizable DEFAULT layer (the set-as-default button).
# 5b) set-default promotes the current image into the default layer, preserving it as the stored default.
call("POST", {"url": _SEED_URL})   # set current = seed
code, pl = call("POST", {"action": "set-default", "url": _SEED_URL, "dim": False})
check("set-default promotes to default layer -> 200", code == 200, "code=%s" % code)
check("set-default echoes the promoted default url", (pl or {}).get("settings", {}).get("url") == _SEED_URL, "pl=%s" % pl)
check("set-default name echoes the original filename", (pl or {}).get("name") == _SEED_LEAF, "name=%s" % (pl or {}).get("name"))
# GET must expose the default field.
code, pl = call("GET", {})
defl = (pl or {}).get("default", {})
check("GET exposes the stored default url (plan-C)", defl.get("url") == _SEED_URL, "default=%s" % defl)
# CRITICAL differential: a plain set of the CURRENT must NOT wipe the default (the old whole-file
# rewrite would have lost default_*). DECOY: reverting to json.dump({url,dim,name}) with no read-prev
# merge -> default_url is dropped -> GET default becomes "" -> this reddens. Load-bearing.
call("POST", {"url": _SEED_URL})   # a plain set must keep the existing default
code, pl = call("GET", {})
check("a plain set keeps the existing default (read-prev merge, load-bearing)", (pl or {}).get("default", {}).get("url") == _SEED_URL, "pl=%s" % (pl or {}).get("default"))
# seed2 lets us test the reverse (clear-default keeps current) while keeping chat_bg_url_exists True.
_SEED2_LEAF = "_gate_seed_bg2.png"
_SEED2_URL = "/data/generated/images/bg/" + _SEED2_LEAF
_seed2_abs = os.path.join(_REAL_BG, _SEED2_LEAF)
_seed2_absent = not os.path.exists(_seed2_abs)
io.open(_seed2_abs, "wb").write(b"\x89PNG\r\n\x1a\n" + b"2")
call("POST", {"url": _SEED2_URL})   # current = seed2
call("POST", {"action": "clear-default"})
code, pl = call("GET", {})
check("set current then clear-default: current stays seed2", (pl or {}).get("settings", {}).get("url") == _SEED2_URL, "pl=%s" % (pl or {}).get("settings"))
check("clear-default blanks the default layer", (pl or {}).get("default", {}).get("url") == "", "default=%s" % (pl or {}).get("default"))
# 5c) a deleted default image degrades GET default to "" (same honest rule as current).
call("POST", {"action": "set-default", "url": _SEED2_URL, "dim": False})
if _seed2_absent and os.path.exists(_seed2_abs):
    os.remove(_seed2_abs)
code, pl = call("GET", {})
check("GET degrades a deleted default image to empty default", (pl or {}).get("default", {}).get("url") == "", "default=%s" % (pl or {}).get("default"))

# -- chat-bg/dir endpoint: open the background folder + picker-start anchor --
# stub os.startfile so the test never pops a real Explorer window, and isolate CHAT_BG_DIR to a temp
# dir so neither GET nor POST litters the repo's real bg dir. The dir endpoint is what powers the
# "open background folder" button + makes the native picker open INSIDE the folder the user drops
# their own images into, then they pick one in the UI.
import http_server as HS  # noqa: E402
_orig_startfile = getattr(HS.os, "startfile", None)
_orig_dir = HS.CHAT_BG_DIR
HS.CHAT_BG_DIR = os.path.join(tempfile.mkdtemp(prefix="chatbg_opendir_"), "bg")
opened = []
def _fake_startfile(p):
    opened.append(p)
HS.os.startfile = _fake_startfile


def call_dir(method, body=None):
    f = Fake()
    f._body = body or {}
    HS.GatewayHandler._api_chat_bg_dir(f, method)
    return f.code, f.payload


# 7) GET -> 200 carrying the absolute bg dir (the picker start anchor the frontend fetches)
code, pl = call_dir("GET")
check("GET /chat-bg/dir -> 200 with abs dir + url_prefix",
      code == 200 and (pl or {}).get("dir") == HS.CHAT_BG_DIR and (pl or {}).get("url_prefix") == CHAT_BG_URL_PREFIX,
      "code=%s pl=%s" % (code, pl))
# 7b) GET must create the dir if missing so the very first open/copy always has a target
check("GET creates the bg dir if missing", os.path.isdir(HS.CHAT_BG_DIR), "dir=%s" % HS.CHAT_BG_DIR)

# 8) POST -> opens the folder via os.startfile(dir) exactly once, returns 200
code, pl = call_dir("POST")
check("POST /chat-bg/dir -> 200", code == 200, "code=%s" % code)
check("POST calls os.startfile on the bg dir (load-bearing)", opened == [HS.CHAT_BG_DIR], "opened=%s" % opened)

# 9) DECOY: if startfile raises (e.g. headless session with no shell), the endpoint must 500 honestly
#    rather than crash -- the frontend then just toasts. Removing the try/except would make this raise.
def _boom(p):
    raise OSError("no shell")
HS.os.startfile = _boom
code, pl = call_dir("POST")
check("DECOY startfile failure -> 500 (honest, no crash)", code == 500, "code=%s pl=%s" % (code, pl))

# 10) unsupported method -> 405
code, _ = call_dir("PUT")
check("chat-bg/dir unsupported method -> 405", code == 405, "code=%s" % code)

# restore module globals so a later import in the full-suite process sees the real values
if _orig_startfile is not None:
    HS.os.startfile = _orig_startfile
HS.CHAT_BG_DIR = _orig_dir
# teardown the self-seeded real bg png only if this run created it (never touch a pre-existing file)
if _seed_absent and os.path.exists(_seed_abs):
    try:
        os.remove(_seed_abs)
    except OSError as _e:
        print("[chat-bg] seed cleanup failed: %s" % _e, file=sys.stderr)

if stored.startswith(CHAT_BG_URL_PREFIX):
    leaf2 = stored[len(CHAT_BG_URL_PREFIX):]
    p = os.path.join(ROOT, "data", "generated", "images", "bg", leaf2)
    try:
        if os.path.isfile(p) and leaf2.startswith("bg_"):
            os.remove(p)
    except OSError as e:
        print("(note) bg cleanup skipped: %s" % e)

if fails:
    print("\nFAILED: " + ", ".join(fails))
    sys.exit(1)
print("\nALL CHAT-BG BACKEND TESTS PASSED")
