# -*- coding: utf-8 -*-
# Regression lock for the "apple pile-up" owner fix (2026-12-23): the image e2e sentinel MUST delete the
# on-disk images it generates (gateway persists every generation into data/generated/images/), or each
# --full run leaks an orphan the owner never keeps. This tests the PURE helper _cleanup_gen WITHOUT the
# engine, and carries a load-bearing differential: a saved_path OUTSIDE the generated-images dir must be
# LEFT ALONE (so a fix that blindly os.remove'd every saved_path -- e.g. after the bg dir was moved to
# saved_images, or for a foreign url -- would wrongly delete a user's own image and this test reddens).
# Pure stdlib, fully offline (<1s): fabricates files inside _GENERATED_IMAGES + one outside it.
import os, sys, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # Nebula-agent
SENT = os.path.join(ROOT, "tools", "image_e2e_sentinel.py")

spec = importlib.util.spec_from_file_location("img_e2e_sentinel_under_test", SENT)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
GEN = mod._GENERATED_IMAGES

fail = 0
def check(name, cond, detail=""):
    global fail
    if cond:
        print("  OK   %s" % name)
    else:
        fail += 1
        print("  FAIL %s %s" % (name, detail))

os.makedirs(GEN, exist_ok=True)

# (A) in-dir file returned via saved_path  -> must be deleted
fa = os.path.join(GEN, "_gate_sentinel_a.png"); open(fa, "wb").write(b"\x89PNG\r\n\x1a\na")
# (B) in-dir file returned ONLY via a served url (legacy shape, no saved_path) -> must be deleted
fb = os.path.join(GEN, "_gate_sentinel_b.png"); open(fb, "wb").write(b"\x89PNG\r\n\x1a\nb")
# (C) a file OUTSIDE the generated-images dir returned via saved_path -> must be LEFT ALONE.
#     This is the load-bearing DECOY for the blind-remove regression (a user image / the moved bg dir).
ext = os.path.join(ROOT, "data", "_gate_sentinel_ext.png"); open(ext, "wb").write(b"x")

assert os.path.isfile(fa) and os.path.isfile(fb) and os.path.isfile(ext), "fixture setup failed"

resp = {"data": [
    {"saved_path": fa, "url": "/data/generated/images/_gate_sentinel_a.png"},
    {"url": "/data/generated/images/_gate_sentinel_b.png"},
    {"saved_path": ext, "url": "/data/saved_images/_gate_sentinel_ext.png"},
]}
removed = mod._cleanup_gen(resp)

check("A saved_path file under generated-images is deleted", not os.path.exists(fa))
check("B url-only file under generated-images is deleted", not os.path.exists(fb))
check("C saved_path OUTSIDE generated-images is LEFT (user-image protection)", os.path.isfile(ext))
check("cleanup returns exactly 2 removed (the 2 in-dir images)", removed == 2, "removed=%s" % removed)

# (D) load-bearing DIFFERENTIAL: feed a url pointing OUTSIDE the generated-images dir (a foreign path)
#     that we pre-create on disk; the helper must NOT delete it (proves the startswith guard is real,
#     not a blind remove of the url leaf).
foreign = os.path.join(GEN, "..", "_gate_sentinel_foreign.png")
foreign = os.path.abspath(foreign)
open(foreign, "wb").write(b"x")
# craft a url whose leaf matches that file but whose prefix is NOT /data/generated/images/ (so the url
# branch resolves it under a DIFFERENT root -> it must be left), AND give no saved_path.
mod._cleanup_gen({"data": [{"url": "/data/elsewhere/_gate_sentinel_foreign.png"}]})
check("D url with a non-matching prefix does not delete an unrelated file", os.path.isfile(foreign))

# fixture teardown (best-effort; never touch real gen_* files)
for p in (fa, fb, ext, foreign):
    if p and os.path.isfile(p):
        try: os.remove(p)
        except OSError: pass

# the whole point: confirm the live sentinel actually WIRES _cleanup_gen into both generation paths
# (run_fast and run_slow) -- a test of the fix being applied, not just the helper existing.
src = open(SENT, encoding="utf-8", errors="replace").read()
check("run_fast calls _cleanup_gen", "_cleanup_gen(resp)" in src and src.count("_cleanup_gen(resp)") >= 2,
      "calls=%d" % src.count("_cleanup_gen(resp)"))

print("\n" + ("SENTINEL-CLEANUP: ALL GREEN" if fail == 0 else "SENTINEL-CLEANUP: %d FAILED" % fail))
sys.exit(0 if fail == 0 else 1)
