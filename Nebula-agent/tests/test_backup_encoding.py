#!/usr/bin/env python3
"""Lock: the backup scripts that write CJK to data/backup.log must pin their own stdout
encoding, instead of inheriting whatever console code page happens to launch them.

Why (2026-12-18, root-caused from a real mojibake report): backup.log accumulated three
different byte encodings. The child processes printed CJK (drive paths like
E:\\星云备份\\星云白泽) with no explicit encoding, so Python used the console code page;
under a GBK console the bytes written were GBK (\\xd0\\xc7\\xd4\\xc6...), and any later
reader that assumed UTF-8 showed 鏄熶簯鐧芥辰. Proven by A/B: the unpatched child emitted
GBK bytes and decoded as 鏄熶簯鐧芥辰, the patched child emitted UTF-8 and decoded to
星云白泽 -- even with PYTHONIOENCODING/PYTHONUTF8 cleared from the environment.

This gate is static and needs no runtime: for every script in BACKUP_SCRIPTS it asserts
the explicit stdout pin exists, so a future backup script that forgets it fails here
rather than silently polluting the log again.
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, "tools")

# scripts whose stdout/stderr is appended to data/backup.log (they print CJK drive paths)
BACKUP_SCRIPTS = [
    "backup-bundle.py",
    "backup_precheck.py",
    "backup_parity_check.py",
    "rotate_log.py",
]

PIN = 'sys.stdout.reconfigure(encoding="utf-8"'


def run_checks(sources):
    """Pure: given {name: source text}, return a list of failure strings (empty = green)."""
    fails = []
    for name, src in sources.items():
        if PIN not in src:
            fails.append("%s: missing explicit stdout pin (%s)" % (name, PIN))
        if "sys.stderr.reconfigure" not in src:
            fails.append("%s: missing explicit stderr pin" % name)
    return fails


def main():
    sources = {}
    missing = []
    for name in BACKUP_SCRIPTS:
        p = os.path.join(TOOLS, name)
        if not os.path.exists(p):
            missing.append(name)
            continue
        raw = open(p, "rb").read()
        try:
            sources[name] = raw.decode("utf-8")
        except UnicodeDecodeError:
            sources[name] = raw.decode("gbk", errors="replace")

    fails = []
    if missing:
        fails.append("missing script files: %s" % ", ".join(missing))
    fails.extend(run_checks(sources))

    if fails:
        print("BACKUP-ENCODING: RED")
        for f in fails:
            print("  -", f)
        return 1
    print("BACKUP-ENCODING: ALL GREEN (%d scripts pin stdout+stderr to UTF-8)"
          % len(sources))
    return 0


if __name__ == "__main__":
    sys.exit(main())
