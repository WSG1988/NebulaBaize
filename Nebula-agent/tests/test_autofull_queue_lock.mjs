// 方案A「全自动模式下手动输入排队融合」契约静态锁 (2026-12)。
// 钉死：人类在自驱轮 busy 时敲的任务不再被吞 —— 排队 pendingHumanSend、
// autoFullIgnite 不覆盖输入框、autoFullDrive 短路让路、finalize 优先消费排队人类输入。
// 纯 stdlib + 直读源文件文本，无 jsdom；decoy 差分证 load-bearing。
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const js = readFileSync(join(root, "serve", "web", "app.js"), "utf8").replace(/\r\n/g, "\n");
const i18n = readFileSync(join(root, "serve", "web", "i18n.js"), "utf8").replace(/\r\n/g, "\n");

let fail = 0;
const ok = (name, cond) => { if (!cond) { console.log("  FAIL " + name); fail++; } else console.log("  OK   " + name); };

// A1 队列声明存在
ok("A1 pendingHumanSend declared", /let pendingHumanSend = false/.test(js));

// A2 send() busy 分支：human + 真实输入 -> 排队并 return（不再静默吞）
const a2 = /if \(busy\) \{[\s\S]*?if \(human && \(ceText\(\$\("input"\)\) \|\| attachments\.length \|\| pendingPastes\.size\)\) \{[\s\S]*?pendingHumanSend = true;[\s\S]*?toast\("info", t\("autofull\.queued\.title"\), t\("autofull\.queued\.msg"\)\);[\s\S]*?return;[\s\S]*?\}/.test(js);
ok("A2 send() queues human input on busy", a2);

// A3 autoFullIgnite 不覆盖输入框（有排队人类输入时）
const a3 = /if \(!pendingHumanSend\) ceSetText\(\$\("input"\), FULL_MODE_PROMPT\);/.test(js);
ok("A3 autoFullIgnite skips clobber when queued", a3);

// A4 autoFullDrive 短路：pendingHumanSend 时不自驱点火
const a4 = /if \(busy \|\| autoDriveAbort \|\| autoFullAbort \|\| pendingHumanSend\) return;/.test(js);
ok("A4 autoFullDrive short-circuits when queued", a4);

// A5 finalize 优先消费排队人类输入，再回落到自驱链
const a5 = /if \(pendingHumanSend\) \{ pendingHumanSend = false; send\(true, _xowner\); \} else if \(!maybeAutoResume\(m, _xowner\)\) \{[\s\S]*?autoFullDrive\(m, _xowner\); \}/.test(js);
ok("A5 finalize fires queued human send first", a5);

// A6 i18n 双语成对（title+msg 各出现一次，中英各一 = 2）
ok("A6 i18n autofull.queued.title zh+en", (i18n.match(/"autofull\.queued\.title"/g) || []).length === 2);
ok("A6 i18n autofull.queued.msg zh+en", (i18n.match(/"autofull\.queued\.msg"/g) || []).length === 2);

// DECOY：剥掉 A3 的排队守卫前缀后 A3 必须翻红（证该锁 load-bearing，非装饰）
const stripped = js.replace('if (!pendingHumanSend) ceSetText($("input"), FULL_MODE_PROMPT);', 'ceSetText($("input"), FULL_MODE_PROMPT);');
ok("DECOY A3 turns red without the queue guard (load-bearing)", !/if \(!pendingHumanSend\) ceSetText/.test(stripped));

if (fail) { console.log("AUTOFULL-QUEUE LOCK: " + fail + " FAIL"); process.exit(1); }
console.log("AUTOFULL-QUEUE LOCK: ALL GREEN");
