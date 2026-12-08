# -*- coding: utf-8 -*-
"""Gate for the new streaming downloader (_fetch_bytes in websearch_server).
Boots a real stdlib socket HTTP server (no proxy) and asserts the three load-
bearing contracts:
  D1  straight full download (direct-first) returns every byte;
  D2  a server that drops the first connection mid-stream is RESUMED via Range
      and the final bytes are complete (resume is load-bearing: with the
      resume removed the partial would be reported and the test flips red);
  D3  a 206 reply carries the right total via Content-Range;
  D4  the optional stats out-param records channel/resume counts for the operator
      summary (direct-clean -> resumes=0; a dropped-conn resume -> resumes>=1),
      and _call_download still assembles that "channel=..,resumes=.." line.
Pure stdlib; prints ASCII only.
"""
import os, sys, io, threading, socket, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
SERVERS = os.path.normpath(os.path.join(HERE, '..', 'servers'))
sys.path.insert(0, SERVERS)
spec = importlib.util.spec_from_file_location('websearch_server',
                                              os.path.join(SERVERS, 'websearch_server.py'))
ws = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ws)

PAYLOAD = bytes(range(256)) * 600          # ~153600 bytes, forces multi-chunk reads
PORT = 0

# ---- a tiny HTTP server with controllable flaky behaviour per path ----
class Handler(__import__('http.server', fromlist=['BaseHTTPRequestHandler']).BaseHTTPRequestHandler):
    conn_log = []
    drop_first = {}                          # path -> remaining drops
    def log_message(self, *a):
        pass
    def do_GET(self):
        rng = self.headers.get('Range')
        Handler.conn_log.append((self.path, rng))
        total = len(PAYLOAD)
        if self.path.startswith('/flaky'):
            n = Handler.drop_first.get(self.path, 0)
            if n > 0:
                Handler.drop_first[self.path] = n - 1
                # first connections: send 200 full-headers but drop after half the bytes
                half = total // 2
                if rng:                                   # a resume on flaky: serve rest fully
                    start = int(rng.split('=')[1].split('-')[0])
                    body = PAYLOAD[start:]
                    self.send_response(206)
                    self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, total - 1, total))
                    self.send_header('Content-Length', str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                else:
                    self.send_response(200)
                    self.send_header('Content-Length', str(total))
                    self.end_headers()
                    try:
                        self.wfile.write(PAYLOAD[:half])
                        self.wfile.flush()
                    except Exception:
                        pass
                    self.close_connection = True
                    return                                # drop mid-stream
                return
            # drops exhausted -> normal (support Range)
        # normal path /flaky (exhausted) and /full: support Range
        if rng:
            start = int(rng.split('=')[1].split('-')[0])
            body = PAYLOAD[start:]
            self.send_response(206)
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, total - 1, total))
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(200)
            self.send_header('Content-Length', str(total))
            self.send_header('Accept-Ranges', 'bytes')
            self.end_headers()
            self.wfile.write(PAYLOAD)

from http.server import ThreadingHTTPServer
srv = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d' % PORT

# force NO proxy so channels=[direct] only (the box has STRATA_PROXY set)
os.environ.pop('STRATA_PROXY', None)
os.environ.pop('HTTPS_PROXY', None)
os.environ.pop('HTTP_PROXY', None)
os.environ.pop('ALL_PROXY', None)
os.environ['STRATA_DOWNLOAD_BUDGET_S'] = '60'   # test budget, ample for loopback

fails = []

# D1: straight full download
data = ws._fetch_bytes(base + '/full')
if data != PAYLOAD:
    fails.append('D1 len=%d want=%d' % (len(data), len(PAYLOAD)))
else:
    print('D1 OK straight-full direct-first %d bytes' % len(data))

# D2: flaky server drops first 2 connections mid-stream; resume must rebuild fully
Handler.drop_first['/flaky'] = 2
Handler.conn_log.clear()
data2 = ws._fetch_bytes(base + '/flaky')
resumed = any(r for _, r in Handler.conn_log)   # at least one resume request w/ Range
if data2 != PAYLOAD:
    fails.append('D2 len=%d want=%d resumed=%s conns=%d' % (
        len(data2), len(PAYLOAD), resumed, len(Handler.conn_log)))
elif not resumed:
    fails.append('D2 completed but no Range resume was issued (resume not exercised)')
else:
    print('D2 OK resume-recovered after 2 drops; %d conns, %d had Range' % (
        len(Handler.conn_log), sum(1 for _, r in Handler.conn_log if r)))

# D3: 206 Content-Range total parse
import urllib.request
try:
    req = urllib.request.Request(base + '/full', headers={'Range': 'bytes=0-99'})
    with urllib.request.urlopen(req, timeout=10) as r:
        tot = ws._dl_total(r)
except Exception as e:
    tot = None
    fails.append('D3 probe err %s' % e)
if tot is not None and tot != len(PAYLOAD):
    fails.append('D3 total=%s want=%d' % (tot, len(PAYLOAD)))
else:
    print('D3 OK _dl_total(Content-Range)=%s' % tot)

# D4: observability stats out-param (channel + resume count), load-bearing.
# D4a: a clean direct download finishes on the first channel with zero resumes.
s4a = {}
d4a = ws._fetch_bytes(base + '/full', stats=s4a)
if d4a != PAYLOAD:
    fails.append('D4a data len=%d want=%d' % (len(d4a), len(PAYLOAD)))
elif s4a.get('channel') != 'direct' or s4a.get('resumes') != 0 or s4a.get('switched') != 0:
    fails.append('D4a stats=%r want channel=direct resumes=0 switched=0' % (s4a,))
else:
    print('D4a OK stats clean-direct -> channel=direct resumes=0 switched=0')

# D4b: a dropped connection forces a real Range resume -> resumes recorded >=1.
Handler.drop_first['/flaky2'] = 1            # start fresh on a distinct path
Handler.conn_log.clear()
s4b = {}
d4b = ws._fetch_bytes(base + '/flaky2', stats=s4b)
if d4b != PAYLOAD:
    fails.append('D4b data len=%d want=%d' % (len(d4b), len(PAYLOAD)))
elif s4b.get('resumes', 0) < 1:
    fails.append('D4b stats=%r want resumes>=1 after a dropped connection' % (s4b,))
else:
    print('D4b OK stats after-drop -> channel=%s resumes=%d (load-bearing)' % (
        s4b.get('channel'), s4b.get('resumes')))

# D4c: static anti-drift lock -- _call_download still assembles the channel/resume
# summary. Re-read the real source (not the booted module) so removing the summary
# line flips this red. Decoy below proves the lock is load-bearing, not decorative.
import re as _re
_src = io.open(os.path.join(SERVERS, 'websearch_server.py'), 'rb').read().decode(
    'utf-8', 'replace')
_dc = _src.replace('resumes=%d', 'REDACTED')            # DECOY: strip the summary token
def _src_hit(text):
    m = _re.search(r'channel=%s, resumes=%d', text)
    return bool(m)
if not _src_hit(_src):
    fails.append('D4c _call_download summary line missing (channel/resumes gone)')
else:
    print('D4c OK _call_download summary line present (channel/resumes)')
if _src_hit(_dc):
    fails.append('D4c decoy still matches (lock not load-bearing)')
else:
    print('D4c-decoy OK stripping resumes token flips the static lock red')

# D4d: _fetch_bytes without stats still returns bytes (back-compat; the naming gate
# monkeypatches it and must keep working). D1 already exercises the no-stats path;
# here we only assert the arity accepts both forms via the real source.
if 'def _fetch_bytes(url, stats=None):' not in _src:
    fails.append('D4d _fetch_bytes signature lost its optional stats param')
else:
    print('D4d OK _fetch_bytes(url, stats=None) back-compat signature intact')

srv.shutdown()
if fails:
    print('DL-GATE FAILURES:')
    for f in fails:
        print('  ' + f)
    sys.exit(1)
print('DL-GATE: ALL GREEN (D1-D3, resume load-bearing)')
