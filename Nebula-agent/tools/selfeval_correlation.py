# -*- coding: utf-8 -*-
"""RL 缺口 B 只读自评观察：核对自评归因(cited/copied -> used)与人工 👍/👎 是否正相关。

只读、不改任何数据。等 mem_selfeval.json 积累几天后一键跑本脚本：
  python -X utf8 tools/selfeval_correlation.py

判读(设计草案 §8 偏见度量的最小可用版):
  - 一致率 agreement = 自评标"used"(证据=cited/copied 且 conf>=0.6) 的行里，人工也投 👍(且无 👎) 的占比
                        -> 高=自评可信；自评赞却人工反对 = 自评在制造污染(D2 失效信号)。
  - 反向对照: 自评 absent/unclear 的行若人工 👍，说明自评漏判(偏保守)。
  - 人工反对票 down>0 且自评标 used 的"冲突行"是重点复查对象(自激/偏见嫌疑)。
样本不足(自评数据 < MIN_SAMPLES)时诚实报 INSUFFICIENT，绝不编造相关系数。
全程 str 输出(走 w())，不用 bytes-literal，规避 emoji/中文进 b"" 的 SyntaxError。
"""
import io, os, sys, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent/
MIN_SAMPLES = 8  # below this, refuse to draw a correlation conclusion

def w(s):
    sys.stdout.buffer.write(s.encode("utf-8"))

def load(sub):
    try:
        d = json.load(io.open(os.path.join(ROOT, sub), encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}

se = load(os.path.join("data", "mem_selfeval.json"))
fb = load(os.path.join("data", "mem_feedback.json"))

w("self-eval entries = %d ; vote entries = %d\n" % (len(se), len(fb)))

def fb_counts(h):
    r = fb.get(h) or {}
    return (int(r.get("up", 0) or 0), int(r.get("down", 0) or 0),
            int(r.get("aup", 0) or 0), int(r.get("adown", 0) or 0))

def self_positive(rec):
    # mirror the gate the production code actually uses in _memFbFactor
    return (rec.get("aid") == "used"
            and rec.get("evidence") in ("cited", "copied")
            and float(rec.get("conf") or 0) >= 0.6)

pos = [h for h, r in se.items() if self_positive(r)]
neg = [h for h, r in se.items() if not self_positive(r)]

if len(se) < MIN_SAMPLES:
    w("\nINSUFFICIENT: only %d self-eval samples (< %d). Keep using normally in 'readonly'; "
      "re-run after the ledger has accumulated a few days.\n" % (len(se), MIN_SAMPLES))
    sys.exit(0)

agree = 0; conflict = 0; human_up = 0
for h in pos:
    up, down, _aup, _adown = fb_counts(h)
    if up > 0 and down == 0:
        agree += 1
    if down > 0:
        conflict += 1
    if up > 0:
        human_up += 1
agree_rate = (agree / len(pos)) if pos else 0.0
conflict_rate = (conflict / len(pos)) if pos else 0.0
missed = sum(1 for h in neg if fb_counts(h)[0] > 0 and fb_counts(h)[1] == 0)

w("\nself-positive(cited/copied&conf>=0.6) lines = %d ; self-negative = %d\n" % (len(pos), len(neg)))
w("  agreement (human also 👍) = %.2f\n" % agree_rate)
w("  conflict  (human 👎 while self said used) = %d  (%.2f)   <-- bias suspects, review these\n" % (conflict, conflict_rate))
w("  missed    (self absent/unclear but human 👍) = %d         <-- self is conservative if high\n" % missed)

if conflict:
    w("\nCONFLICT line hashes (self said used but a human 👎):\n")
    for h in pos:
        if fb_counts(h)[1] > 0:
            w("  %s  self=%s  fb=%s\n" % (h, json.dumps(se[h], ensure_ascii=False), json.dumps(fb.get(h), ensure_ascii=False)))

verdict = "POSITIVE-CORRELATED" if (agree_rate >= 0.6 and conflict_rate <= 0.15) else \
          "MIXED/WATCH" if (agree_rate >= 0.4) else "NOT-CONFIRMED"
w("\nVERDICT: %s  (enable vote ONLY if POSITIVE-CORRELATED for several days; design requires a second explicit sign-off)\n" % verdict)
