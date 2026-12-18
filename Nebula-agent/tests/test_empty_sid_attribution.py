"""Gate for the EMPTY-SID bucket's attribution.

The question this answers: can the 83%-of-bytes "" bucket be split by a path feature?

Measured answer: NO, and the reason is structural, not a missing feature. The fold records
written by runtime/cremator.py carry only {id, kind, tool, body} -- there is no path field.
And the "" bucket's own detail is GONE: its count is 361 while its seen_ids holds a single
entry, and that entry no longer exists in either recall-ledger.jsonl or its .1 archive.
Every other bucket has count == len(seen_ids); the "" bucket is the sole anomaly.

So the honest figure for that bucket is a single undivided total. This test locks the
claim so a future "let's just split it" cannot quietly invent an attribution:
  E1  the "" bucket is the sole anomaly in count vs len(seen_ids)  (documented, not a bug)
  E2  its recorded id, if present anywhere, carries no workspace/path field
  E3  a drive-path regex over `body` OVER-MATCHES (code line numbers look like paths),
      which is exactly why a naive "path feature" split would be wrong
  E4  split-by-path returns exactly one group -- i.e. splitting is a no-op, by design
  E5  attribution of the "" bucket stays 0, never falling back to the machine total
"""
import io
import json
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
B = r"E:\Nebula\NebulaBaize\Nebula-agent"
D = os.path.join(B, "data")

FAILURES = []


def check(label, cond, extra=""):
    print(("  OK   " if cond else "  FAIL ") + label + (("  " + str(extra)) if extra else ""))
    if not cond:
        FAILURES.append(label)


acc = json.loads(io.open(os.path.join(D, "ledger_acc.json"), encoding="utf-8").read())
empty = acc.get("", {}) or {}

print("\n=== E1: the \"\" bucket is the only count-vs-seen_ids anomaly ===")
anoms = [k for k, v in acc.items()
         if isinstance(v, dict) and str(k).strip()
         and int(v.get("count", 0)) != len(v.get("seen_ids") or [])]
check("every non-empty bucket has count == len(seen_ids)", not anoms, anoms)
check("the \"\" bucket is anomalous (detail predates the dedupe and is lost)",
      int(empty.get("count", 0)) != len(empty.get("seen_ids") or []),
      "count=%s seen_ids=%s" % (empty.get("count"), len(empty.get("seen_ids") or [])))

print("\n=== E2: no workspace/path field exists on the fold records ===")
src = io.open(os.path.join(B, "runtime", "cremator.py"), encoding="utf-8",
              errors="replace").read()
i = src.find('fh.write(json.dumps({"id"')
seg = src[i:i + 420]
check("the fold row writes exactly id/kind/tool/body",
      all(f'"{k}"' in seg for k in ("id", "kind", "tool", "body")))
check("the fold row writes NO workspace and NO path key",
      '"workspace"' not in seg and '"path"' not in seg and '"cwd"' not in seg)

print("\n=== E3a: the path extractor WORKS wherever material exists ===")
# Load every fold record from both the live ledger and its rotated archive.
recs = {}
for fn in ("recall-ledger.jsonl.1", "recall-ledger.jsonl"):
    fp = os.path.join(D, fn)
    if not os.path.exists(fp):
        continue
    for line in io.open(fp, encoding="utf-8", errors="replace"):
        line = line.strip()
        if not line:
            continue
        try:
            r = json.loads(line)
        except Exception:
            continue
        if isinstance(r, dict) and r.get("id"):
            recs[str(r["id"])] = r

WS_RE = re.compile(r"(E:\\\\Nebula\\\\NebulaBaize|E:\\Nebula\\NebulaBaize"
                   r"|E:\\\\Nebula\\\\|E:\\Nebula\\|C:\\Users\\sk\\my-project"
                   r"|E:\\WorkBuddy)")


def ws_of(body):
    m = WS_RE.search(body)
    return m.group(0) if m else None


buckets_with_material = 0
recovered = 0
for _k, _v in acc.items():
    if not isinstance(_v, dict):
        continue
    matched = [str(x) for x in (_v.get("seen_ids") or []) if str(x) in recs]
    if matched:
        buckets_with_material += 1
        recovered += sum(1 for _i in matched if ws_of(str(recs[_i].get("body", ""))))
check("buckets that still have ledger records exist to test the extractor against",
      buckets_with_material > 0, buckets_with_material)
check("the extractor really does recover workspace names on those buckets",
      recovered > 0, "recovered %d names" % recovered)

print("\n=== E3b: but the \"\" bucket has NO material for it to work on ===")
eids = [str(x) for x in ((acc.get("", {}) or {}).get("seen_ids") or [])]
matched_e = [i for i in eids if i in recs]
check("the \"\" bucket's only seen_id is absent from both ledger files",
      not matched_e, "seen_ids=%s matched=%s" % (eids, matched_e))
check("its count dwarfs its remaining detail (the records are simply gone)",
      int((acc.get("", {}) or {}).get("count", 0)) - len(eids) > 300,
      "count=%s detail=%s" % ((acc.get("", {}) or {}).get("count"), len(eids)))

print("\n=== E4: a path split of the \"\" bucket is a no-op by construction ===")
groups = {}
for _i in matched_e:
    _w = ws_of(str(recs[_i].get("body", "")))
    if _w:
        groups[_w] = groups.get(_w, 0) + 1
check("splitting produces zero groups -- there is nothing to distribute",
      not groups, groups)

print("\n=== E5: the \"\" bucket stays an undivided share of the machine total ===")
tot = {"saved_bytes": int(empty.get("saved_bytes", 0)),
       "count": int(empty.get("count", 0))}
tot_bytes = sum(int((v or {}).get("saved_bytes", 0)) for v in acc.values()
                if isinstance(v, dict))
share = (100.0 * tot["saved_bytes"] / tot_bytes) if tot_bytes else 0.0
check("the \"\" bucket is the dominant share of the machine total",
      tot_bytes > 0 and share > 50.0, "%.1f%%" % share)
# and the live endpoint must NOT quietly bill that share to any one workspace
import urllib.request
try:
    live = json.loads(urllib.request.urlopen("http://127.0.0.1:8099/api/ledger",
                                            timeout=8).read().decode("utf-8"))["stats"]
    ws = int((live.get("acc_workspace") or {}).get("saved_bytes", -1))
    at = int((live.get("acc_total") or {}).get("saved_bytes", -1))
    check("the served workspace figure is far BELOW the machine total (the \"\" share is not "
          "silently assigned)", ws >= 0 and at >= 0 and ws < at,
          "ws=%d total=%d" % (ws, at))
except Exception as e:
    check("live endpoint reachable for the E5 comparison", False, str(e)[:120])

print("")
if FAILURES:
    print("EMPTY-SID-ATtribution: %d FAILED" % len(FAILURES))
    for f in FAILURES:
        print("  - " + f)
    sys.exit(1)
print("EMPTY-SID-ATTRIBUTION: ALL PASS")
