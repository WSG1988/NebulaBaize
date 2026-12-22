#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Image-orphan patrol -- reusable, offline, dry-by-default triage of the gateway's generated-image dirs.

Motivation (owner fix 2026-12-23): the live image-e2e-sentinel used to leak a real "an apple" PNG into
data/generated/images/ on every --full run because the gateway ALWAYS persists generations and the
sentinel never cleaned up. The fix made the SENTINEL self-clean, but the same kind of drift (a generated
PNG that nothing references piling up) can reappear in OTHER generated-image dirs. This tool generalises
the SAME triage to every image dir so the owner can patrol on demand.

It is deliberately a REPORTER (dry), not a deleter:
  * it builds the reference set from EVERY json under the install root (config/ + data/), because the
    gallery index is backend-JSON authoritative (config/image_gallery.json) AND also mirrored in
    data/ui_state.json -- scanning only one of them under-counts and would mis-flag a kept image as orphan.
  * each image is classified referenced / orphan, and each ORPHAN carries a PROTECTED flag that depends on
    WHICH dir it lives in. saved_images is the owner's curated gallery (user-saved keeps) so its orphans are
    PROTECTED -- they are reported but must NEVER be auto-deleted (the gallery may be mid-sync from a browser
    localStorage that the backend json has not ingested yet). Only the gateway scratch dir
    data/generated/images is in the deletable candidate set. uploads/ is out of scope (websearch cache).

run_patrol(root) is a PURE function (takes root, returns a structured report) so a unit test can drive it
on a fabricated tree with zero disk mutation; main() only assembles IO. Exit 0 always (it is a patrol, not a
gate) unless --strict, where any unprotected orphan -> exit 1.
"""
from __future__ import annotations

import argparse
import json
import os
import sys

IMG_EXT = (".png", ".jpg", ".jpeg", ".webp")

# Managed image roots, relative to install root. `protected` = orphans here are reported but NEVER become a
# delete candidate (user-owned content). `deletable` = orphans here are the cleanup target (machine scratch).
# Order = report order. uploads is scanned but neither protected nor deletable (separate cache lifecycle).
MANAGED_DIRS = (
    # url = the served-path prefix the gateway/gallery jsons use ("/data/<...>/"). It MUST match what
    # config/image_gallery.json + data/ui_state.json store verbatim, else a kept image reads as a false
    # orphan. rel is the ON-DISK path under the install root; url is its served twin (never derive one
    # from the other by adding "/data/" -- that produced the "/data/data/" double-prefix bug).
    {"rel": os.path.join("data", "generated", "images"), "url": "/data/generated/images/", "key": "generated/images", "deletable": True,  "protected": False},
    {"rel": os.path.join("data", "saved_images"),          "url": "/data/saved_images/",     "key": "saved_images",      "deletable": False, "protected": True},
)


def collect_reference_set(root: str) -> set:
    """Return the set of served url tokens ("/data/<dir>/<name>") referenced by ANY json under root.

    Byte-read each json and normalise backslashes so Windows-escaped paths ("C:\\\\data\\\\..") do not break
    token splitting; we only care about tokens that START with a known url prefix, so we split on double
    quotes and strip query strings. Missing/undecodable files are skipped, never fatal.
    """
    refs = set()
    prefixes = tuple(s["url"] for s in MANAGED_DIRS) + ("/data/uploads/",)
    for dp, dn, fn in os.walk(root):
        if os.sep + ".git" in dp or os.sep + "__pycache__" in dp:
            continue
        for f in fn:
            if not f.lower().endswith(".json"):
                continue
            try:
                raw = open(os.path.join(dp, f), "rb").read().decode("utf-8", "replace").replace("\\", "/")
            except OSError:
                continue
            for tok in raw.split('"'):
                for p in prefixes:
                    if tok.startswith(p):
                        refs.add(tok.split("?")[0])
    return refs


def run_patrol(root: str, refs: set | None = None) -> dict:
    """Pure scan: classify every image under each managed dir as referenced or orphan.

    Returns {"dirs": {key: {dir, image_total, referenced, orphans:[{name,path,bytes,dims,protected}]}}}
    Performs NO deletion. `refs` may be precomputed (for tests); when None it is built via
    collect_reference_set(root).
    """
    if refs is None:
        refs = collect_reference_set(root)
    report = {"root": root, "dirs": {}}
    for spec in MANAGED_DIRS:
        d = os.path.join(root, spec["rel"])
        entry = {"dir": spec["key"], "image_total": 0, "referenced": 0,
                 "orphans": [], "protected": spec["protected"], "deletable": spec["deletable"]}
        if os.path.isdir(d):
            for f in sorted(os.listdir(d)):
                if not f.lower().endswith(IMG_EXT):
                    continue
                fp = os.path.join(d, f)
                if not os.path.isfile(fp):
                    continue
                entry["image_total"] += 1
                url = spec["url"] + f          # served twin of the disk path (single source, no double "data")
                if url in refs:
                    entry["referenced"] += 1
                    continue
                try:
                    size = os.path.getsize(fp)
                except OSError:
                    size = 0
                entry["orphans"].append({
                    "name": f, "path": fp, "bytes": size,
                    "protected": spec["protected"], "deletable": spec["deletable"],
                })
        else:
            entry["missing"] = True
        report["dirs"][spec["key"]] = entry
    return report


def candidate_orphans(report: dict) -> list:
    """The deletable subset of all orphans: only non-protected (gateway scratch) orphans qualify.

    saved_images orphans carry protected=True and are EXCLUDED here -- that exclusion IS the safety model
    (a user's saved artwork is never an auto-delete candidate even if currently unreferenced).
    """
    out = []
    for entry in report["dirs"].values():
        for o in entry["orphans"]:
            if not o["protected"]:
                out.append(o)
    return out


def _fmt(o) -> str:
    return "%-26s %7d B" % (o["name"], o["bytes"])


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Image-orphan patrol (dry report; never touches saved_images)")
    ap.add_argument("--root", default=None, help="install root (default: this file's parent's parent)")
    ap.add_argument("--strict", action="store_true",
                    help="exit 1 if any UNPROTECTED orphan exists (turn the patrol into a gate)")
    ap.add_argument("--list-deletable", action="store_true",
                    help="print the absolute paths of deletable (non-protected) orphans, one per line, "
                         "to stdout AFTER the report (for piping to a recycler). Does not delete.")
    args = ap.parse_args(argv)

    root = args.root or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    refs = collect_reference_set(root)
    rep = run_patrol(root, refs)

    print("IMAGE-ORPHAN-PATROL  root=%s  reference-set-tokens=%d" % (root, len(refs)))
    total_orphan = 0
    total_protected = 0
    for key in ("generated/images", "saved_images"):
        e = rep["dirs"][key]
        tag = "PROTECTED(user-keeps)" if e["protected"] else "SCRATCH(deletable)"
        if e.get("missing"):
            print("  [%s] %s  (dir absent)" % (key, tag)); continue
        total_orphan += len(e["orphans"])
        protected_here = sum(1 for o in e["orphans"] if o["protected"])
        total_protected += protected_here
        print("  [%s] %s  total=%d referenced=%d orphan=%d (protected=%d)" % (
            key, tag, e["image_total"], e["referenced"], len(e["orphans"]), protected_here))
        for o in e["orphans"]:
            print("      %s" % _fmt(o))

    del_orphans = candidate_orphans(rep)
    print("\n  ORPHANS total=%d  protected(user-keeps, NEVER auto-deleted)=%d  deletable-candidates=%d" % (
        total_orphan, total_protected, len(del_orphans)))

    if args.list_deletable:
        for o in del_orphans:
            print(o["path"])

    if args.strict and del_orphans:
        print("STRICT: %d unprotected orphan(s) -> FAIL" % len(del_orphans))
        return 1
    print("PATROL done (dry, no files removed).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
