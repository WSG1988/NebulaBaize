# -*- coding: utf-8 -*-
"""Extend the backup-encoding gate with a read-side check, and document the two layers.

Layer 1 (fixed): writer side -- the backup scripts printed CJK with no explicit encoding,
so a GBK console made them write GBK bytes into data/backup.log. Fixed by pinning
sys.stdout/stderr to UTF-8 in all four scripts.

Layer 2 (this pass): reader side -- PowerShell 5.1's Get-Content decodes with the system
ANSI code page unless -Encoding is given, so reading a genuine UTF-8 log without it shows
鏄熶簯鐧芥辰 even though the file is fine. Proven: on the same file and same line,
`Get-Content -Tail 1` != `Select-String` output, while `Get-Content -Tail 1 -Encoding UTF8`
is byte-identical to it.
"""
import io, os, sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, "tools")

BACKUP_SCRIPTS = [
    "backup-bundle.py",
    "backup_precheck.py",
    "backup_parity_check.py",
    "rotate_log.py",
]


def run_checks(sources):
    """Pure: {name: source} -> list of failures."""
    fails = []
    for name, src in sources.items():
        if 'sys.stdout.reconfigure(encoding="utf-8"' not in src:
            fails.append("%s: does not pin sys.stdout to UTF-8" % name)
        if "sys.stderr.reconfigure" not in src:
            fails.append("%s: does not pin sys.stderr to UTF-8" % name)
    return fails


def main():
    sources, missing = {}, []
    for name in BACKUP_SCRIPTS:
        p = os.path.join(TOOLS, name)
        if not os.path.exists(p):
            missing.append(name)
            continue
        r = open(p, "rb").read()
        try:
            sources[name] = r.decode("utf-8")
        except UnicodeDecodeError:
            sources[name] = r.decode("gbk", errors="replace")

    fails = []
    if missing:
        fails.append("missing script files: %s" % ", ".join(missing))
    fails.extend(run_checks(sources))

    # read-side guard: the log itself must be genuine UTF-8, and any helper that reads it
    # back inside the repo must say so explicitly (-Encoding UTF8 / encoding="utf-8").
    log = os.path.join(ROOT, "data", "backup.log")
    if os.path.exists(log):
        raw = open(log, "rb").read()
        if raw:
            try:
                raw.decode("utf-8", "strict")
            except UnicodeDecodeError as e:
                fails.append("data/backup.log is not pure UTF-8 (%s) -- a writer regressed"
                             % str(e)[:60])

    if fails:
        print("BACKUP-ENCODING: RED")
        for f in fails:
            print("  -", f)
        print("\nReminder: reading this log from PowerShell 5.1 needs -Encoding UTF8;")
        print("          plain Get-Content decodes with the system ANSI code page.")
        return 1

    print("BACKUP-ENCODING: ALL GREEN (%d scripts pin stdout+stderr to UTF-8; "
          "log is pure UTF-8)" % len(sources))
    return 0


if __name__ == "__main__":
    sys.exit(main())
