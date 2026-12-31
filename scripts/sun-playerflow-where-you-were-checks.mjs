// SUN-WHERE-YOU-WERE-01 — coming back to a run after three hours or more, the first screen opens under the last few
// orders. Drives the real scripts through simulate.loadGame. Checks that:
//   1. nothing shows before three hours, on a first screen, with no backlog, or with a clock set back;
//   2. it lists the last three orders in the order they were given, each with the opening words of its screen, leaves
//      out a bare "Continue.", and never says anything of the screen that is up;
//   3. what it prints was printed before, and is escaped;
//   4. reading it changes neither the run, the backlog nor storage, and Continue asks for it once, with the save's time.
//   5. SUN-AWAY-NOTE-01: the note is from the partner, or whoever trusts you most, aboard and alive; every row can be got; no row
//      names somebody who isn't there; nobody writes before the first order, and Sela never shortens a word.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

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
  // The note.
  const WHO = Object.keys(AWAY_NOTES), got = new Set(), bad = [];
  const note = () => { const n = awayNote("six hours"); if (n) { got.add(n.text); if (state.dead.includes(n.who)) bad.push(n.who + " is dead"); for (const k of WHO) if (k !== n.who && n.text.includes(crewFirstName(k)) && !isAlive(k)) bad.push(n.who + " names " + k); } return n; };
  resetRunState(); out.early = note(); state.flags.priority = "repairs"; state.trust.elias = 90; out.friend = note().who;
  state.romance.amara = true; out.partner = note().who; state.promises.amara = "broken"; out.broken = note().who;
  for (const who of WHO) for (const love of [0, 1]) for (const scene of ["corridor", "romance_x"]) for (const stage of ["", "ring", "crisis", "over", "loss"]) for (const alone of [0, 1]) {
    resetRunState(); Object.assign(state.flags, { priority: "repairs", tomas_recovered: true, jiro_recovered: true, vess_recovered: true, vess_signal: "answer" }); state.recovered = { tomas: true, jiro: true, vess: true };
    backlogClear(); for (let i = 0; i < 8; i++) { backlogRecordScreen("corridor", "x"); backlogRecordOrder("corridor", "y"); }
    state.trust[who] = 100; state.romance[who] = !!love;
    state.scene = scene === "corridor" ? scene : Object.keys(PRIVATE_HOURS).find(id => AWAY_NOTE_BED.test(id) && PRIVATE_HOURS[id][0] === who) || "corridor";
    if (alone) state.dead = WHO.filter(k => k !== who);
    if (stage) state.flags.crisis = "vent", state.flags.signal = "x";
    if (stage === "crisis" || stage === "over") state.crisisPath = "breath"; if (stage === "over") state.flags.breath_answer = "x";
    if (stage === "loss") { state.dead = [...new Set([...state.dead, who === "lena" ? "elias" : "lena"])]; state.scene = "vent_x"; }
    const n = note(); if (!n || n.who !== who) bad.push([who, love, scene, stage, alone, n && n.who].join(" "));
  }
  out.missed = WHO.flatMap(who => AWAY_NOTES[who].map(([, t]) => t.replace("{away}", "six hours")).filter(t => !got.has(t)));
  out.bad = [...new Set(bad)]; out.sela = AWAY_NOTES.sela.map(([, t]) => t).filter(t => /'/.test(t));
  out.words = [3, 7.6, 19.9, 24, 50, 24 * 20, 24 * 400].map(h => awayInWords(h * HOUR));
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
assert.match(r.shown, /<\/h2><p>It has been a few hours\.<\/p><ul>/, "no note before the first order is given");
assert.deepEqual([r.early, r.friend, r.partner], [null, "elias", "amara"]);
assert.notEqual(r.broken, "amara", "nobody writes to somebody who broke their word");
assert.deepEqual([r.missed, r.bad, r.sela], [[], [], []]);
assert.deepEqual(r.words, ["three hours", "eight hours", "twenty hours", "a day", "two days", "three weeks", "a long time"]);
console.log("PASS sun-playerflow-where-you-were: three orders and a note after three hours, nothing before; nothing changed");
