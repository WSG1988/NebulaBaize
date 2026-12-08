# -*- coding: utf-8 -*-
# Soft-gate contract test for the run_tests.py flaky-retry wrapper (added
# 2026-12-08). Locks the load-bearing behaviour of run_suite() ->
# _run_suite_once() wrapper for FLAKY_RETRY suites:
#   C1 flaky first-red -> isolation retry green  => counts GREEN (retried)
#   C2 flaky first-red -> retry also red         => stays RED (real regression never masked)
#   C3 non-flaky first-red                       => pass-through, NO retry
#   C4 non-flaky first-green                     => pass-through, NO retry
# The 4 cases are themselves the single-variable differential: strip the
# wrapper (run_suite = _run_suite_once) and C1/C2 collapse to n=1, so the
# assertions would flip red -> the test is load-bearing.
import os, sys, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
RT = os.path.normpath(os.path.join(HERE, '..', 'tools', 'run_tests.py'))
spec = importlib.util.spec_from_file_location('rt', RT)
rt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rt)   # __main__-guarded, so importing is safe

# Make the isolation-wait instant for this test (the retry itself, not the
# wall-clock, is the contract under test).
rt._FLAKY_RETRY_WAIT = 0.0

FL = 'tests/test_self_suicide_guard.py'
NONFL = 'tests/test_some_other.py'
fails = []

calls = {'n': 0}


def _mk(first_ok=None, always=None):
    def once(rel):
        calls['n'] += 1
        if always is not None:
            return (always, 'attempts=%d' % calls['n'])
        return (first_ok if calls['n'] == 1 else True, 'attempts=%d' % calls['n'])
    return once


# C1 flaky first-red -> retry green => GREEN, calls=2
calls['n'] = 0
rt._run_suite_once = _mk(first_ok=False)
ok, line = rt.run_suite(FL)
if not (ok and calls['n'] == 2 and 'flaky-retry PASSED' in line):
    fails.append('C1 ok=%s n=%d line=%r' % (ok, calls['n'], line))

# C2 flaky both-red => RED (real regression preserved), calls=2
calls['n'] = 0
rt._run_suite_once = _mk(always=False)
ok, line = rt.run_suite(FL)
if not ((not ok) and calls['n'] == 2 and 'STILL FAILED' in line):
    fails.append('C2 ok=%s n=%d line=%r' % (ok, calls['n'], line))

# C3 non-flaky first-red => pass-through, NO retry, calls=1
calls['n'] = 0
rt._run_suite_once = _mk(always=False)
ok, line = rt.run_suite(NONFL)
if not ((not ok) and calls['n'] == 1 and 'flaky-retry' not in line):
    fails.append('C3 ok=%s n=%d line=%r' % (ok, calls['n'], line))

# C4 non-flaky first-green => pass-through, NO retry, calls=1
calls['n'] = 0
rt._run_suite_once = _mk(always=True)
ok, line = rt.run_suite(NONFL)
if not (ok and calls['n'] == 1):
    fails.append('C4 ok=%s n=%d' % (ok, calls['n']))

# Static lock: the FLAKY_RETRY set must name the known-flaky guard suite, and
# the soft-gate wrapper must call _run_suite_once (rename guard against drift).
src = open(RT, encoding='utf-8').read()
if 'FLAKY_RETRY = {"tests/test_self_suicide_guard.py"}' not in src:
    fails.append('STATIC FLAKY_RETRY membership drifted')
if 'def run_suite(' not in src or 'def _run_suite_once(' not in src:
    fails.append('STATIC wrapper/rename missing')

if fails:
    print('FLAKY-RETRY-GATE: FAILURES')
    for f in fails:
        print('  ' + f)
    sys.exit(1)
print('FLAKY-RETRY-GATE: ALL GREEN (C1-C4 differential + static locks)')
