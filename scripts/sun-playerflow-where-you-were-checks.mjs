// SUN-WHERE-YOU-WERE-01 — coming back to a run after three hours or more, the first screen opens under the last few
// orders. Drives the real scripts through simulate.loadGame. Checks that:
//   1. nothing shows before three hours, on a first screen, with no backlog, or with a clock set back;
//   2. it lists the last three orders in the order they were given, each with the opening words of its screen, leaves
//      out a bare "Continue.", and never says anything of the screen that is up;
//   3. what it prints was printed before, and is escaped;
//   4. reading it changes neither the run, the backlog nor storage, and Continue asks for it once, with the save's time.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const r = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const HOUR = 3600000, now = 1e12, out = {};
  const at = hours => whereYouWereHtml(now - hours * HOUR, now);
  resetRunState(); out.empty = at(30);
  backlogRecordScreen("wake", "The first screen."); out.first = at(30);
  backlogRecordOrder("wake", "Ask for a report.");
  backlogRecordScreen("two", "Short. Then <em>something</em> happens to the ship, and it takes a while to tell.\\n\\nMore."); backlogRecordOrder("two", "Go & see.");
  backlogRecordScreen("three", "A screen with one button on it, and nothing to decide."); backlogRecordOrder("three", "Continue.");
  backlogRecordScreen("four", "word ".repeat(60).trim() + "."); backlogRecordOrder("four", "Leave it.");
  backlogRecordScreen("five", "\\"Who goes there?\\" says somebody. Nobody answers."); backlogRecordOrder("five", "Say <nothing>.");
  backlogRecordScreen("six", "The screen that is up.");
  const before = JSON.stringify([{ ...snapshotState(), savedAt: 0 }, runBacklog]), stored = localStorage.length;
  out.soon = at(2.9); out.back = at(-5); out.none = whereYouWereHtml(undefined, now); out.shown = at(3);
  out.away = [3, 24, 50, 24 * 20, 24 * 400].map(h => at(h).match(/It has been ([^<]*)\\./)[1]);
  out.pure = before === JSON.stringify([{ ...snapshotState(), savedAt: 0 }, runBacklog]) && stored === localStorage.length;
  // Continue passes the time that the save was written.
  localStorage.clear(); beginFreshCampaign({ persist: true, slot: 1 });
  const calls = [], real = showWhereYouWere; showWhereYouWere = t => { calls.push(t); return false; };
  const written = JSON.parse(readRawSave(1)).savedAt; out.resumed = resumeGame(); showWhereYouWere = real;
  out.calls = calls.length === 1 && calls[0] === written;
  return out;
})())`));

for (const key of ["empty", "first", "soon", "back", "none"]) assert.equal(r[key], "", `shown when it should not be: ${key}`);
const items = r.shown.match(/<li>.*?<\/li>/g);
assert.equal(items.length, 3);
assert.match(items[0], /^<li>Short\. Then something happens to the ship, and it takes a while to tell\. .*Go &amp; see\./);
assert.match(items[1], /^<li>(word ){20,29}word… .*Leave it\./);
assert.match(items[2], /Who goes there\?.*Say &lt;nothing&gt;\./);
assert.ok(!/Continue\.|The screen that is up|Ask for a report/.test(r.shown));
assert.match(r.shown, /<button type="button" class="btn" id="where-you-were-close">Carry on<\/button>/);
assert.deepEqual(r.away, ["a few hours", "a day", "2 days", "3 weeks", "a long time"]);
assert.ok(r.pure, "reading it changed something");
assert.ok(r.resumed && r.calls, "Continue asks for it once, with the save's own time");
assert.match(readFileSync(resolve(ROOT, "src/menu-sheet.js"), "utf8"), /where-you-were-close[\s\S]{0,400}main\.scrollTop = 0/, "Carry on opens the screen at its start");
assert.match(readFileSync(resolve(ROOT, "css/menu-sheet.css"), "utf8"), /\.where-you-were \{/);
console.log("PASS sun-playerflow-where-you-were: three orders after three hours, nothing before; only what was read; nothing changed");
