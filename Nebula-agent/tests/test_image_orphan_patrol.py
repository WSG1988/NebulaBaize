# -*- coding: utf-8 -*-
"""Regression lock for tools/image_orphan_patrol.py (owner fix 2026-12-23, item 2: generalise the
apple-leak triage to EVERY generated-image dir with dir-aware protection).

Pure-stdlib, fully offline: run_patrol() is a pure function driven on a fabricated tmp tree with a
precomputed reference set (no disk mutation, no engine, <1s). The two load-bearing DIFFERENTIALS:
  * C: saved_images orphans must NEVER enter candidate_orphans() -- if the protected-filter were dropped
       the user's saved-but-currently-unreferenced art would be flagged deletable (the exact hazard the
       owner's "NEVER auto-delete saved_images" model forbids). Removing the filter flips this RED.
  * D: a saved_images file referenced with the CORRECT /data/saved_images/<name> prefix must classify as
       referenced -- the original "/data/" + rel double-prefix bug produced /data/data/saved_images/ and
       made every real image a false orphan. Reverting the prefix derivation flips this RED.
Plus A (generated orphan IS a candidate) and B (referenced generated is not) for the positive path.
"""
import os, sys, importlib.util, tempfile, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PATROL = os.path.join(ROOT, "tools", "image_orphan_patrol.py")

spec = importlib.util.spec_from_file_location("image_orphan_patrol_under_test", PATROL)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

fail = 0
def check(name, cond, detail=""):
    global fail
    if cond:
        print("  OK   %s" % name)
    else:
        fail += 1
        print("  FAIL %s %s" % (name, detail))

# ---- fabricated tree: 2 generated (a referenced / b orphan) + 2 saved (keep referenced / drop orphan) ----
root = tempfile.mkdtemp(prefix="orphan_patrol_")
try:
    gdir = os.path.join(root, "data", "generated", "images"); os.makedirs(gdir)
    sdir = os.path.join(root, "data", "saved_images"); os.makedirs(sdir)
    for name in ("a.png", "b.png"):
        open(os.path.join(gdir, name), "wb").write(b"\x89PNG\r\n\x1a\n" + name.encode())
    for name in ("keep.png", "drop.png"):
        open(os.path.join(sdir, name), "wb").write(b"\x89PNG\r\n\x1a\n" + name.encode())

    refs = {
        "/data/generated/images/a.png",     # generated: a referenced
        "/data/saved_images/keep.png",      # saved: keep referenced (D: correct single-"data" prefix)
    }
    rep = mod.run_patrol(root, refs)
    cand = mod.candidate_orphans(rep)
    cand_names = sorted(o["name"] for o in cand)

    g = rep["dirs"]["generated/images"]
    s = rep["dirs"]["saved_images"]

    # A positive: generated orphan 'b' IS a deletable candidate, referenced 'a' is not.
    check("A generated: referenced=1, orphan=[b.png]",
          g["referenced"] == 1 and [o["name"] for o in g["orphans"]] == ["b.png"],
          "g=%s" % g)
    # B positive: candidate list contains the generated orphan.
    check("B candidate_orphans includes generated orphan b.png", "b.png" in cand_names, "cand=%s" % cand_names)
    # C load-bearing DIFFERENTIAL: the saved_images orphan 'drop.png' must NOT be a deletable candidate
    #   (saved_images is PROTECTED user-keeps). If the protected-filter regressed away, drop would appear.
    check("C saved_images orphan is protected & EXCLUDED from candidates (NEVER auto-delete)",
          "drop.png" in [o["name"] for o in s["orphans"]]      # it IS recognised as an orphan (reported)
          and s["protected"] is True                            # but flagged protected
          and "drop.png" not in cand_names,                     # and never a delete candidate
          "s=%s cand=%s" % (s, cand_names))
    # D load-bearing DIFFERENTIAL: keep.png referenced via /data/saved_images/<name> (single 'data') must
    #   classify as referenced. The historical double-prefix bug ("/data/" + rel that already started with
    #   "data/") would have made keep a false orphan and tripped this.
    check("D saved_images keep.png referenced (no /data/data/ double-prefix regression)",
          s["referenced"] == 1 and "keep.png" not in [o["name"] for o in s["orphans"]],
          "s=%s" % s)

    # the candidate set is EXACTLY the generated orphan (nothing from saved_images).
    check("candidate set == exactly [b.png] (deletable-only)", cand_names == ["b.png"], "cand=%s" % cand_names)
finally:
    shutil.rmtree(root, ignore_errors=True)

print("\n" + ("IMAGE-ORPHAN-PATROL: ALL GREEN" if fail == 0 else "IMAGE-ORPHAN-PATROL: %d FAILED" % fail))
sys.exit(0 if fail == 0 else 1)
