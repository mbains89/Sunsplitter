// SUN-WHO-LEADS-01 — after a later private hour she asks who leads, and she remembers the answer (src/scenes-143.js). Drives the
// real scripts through simulate.loadGame. Checks that:
//   1. each of the seven hours keeps its own buttons first, and has the new one last, free, for each of the five women and nobody else;
//   2. each answer leaves for where the hour was going, survives Continue, and changes no number;
//   3. the next hour with her starts with the last answer, uses other words, and there is no third time; another partner starts afresh;
//   4. nobody else is named, no place is named that isn't in every hour, and Sela never shortens a word.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WOMEN = Object.keys(LEADS), HOURS = { cards_private: "cards_private", suite_night: "suite_with", baths_hour: "baths_night", baths_slow: "bath_with", circle_evening_hour: "circle_evening", landfall_night_hour: "landfall_night", turn_watch_hour: "turn_watch" };
  const r = { errors: [], rows: [], hours: Object.keys(LEAD_AFTER), women: WOMEN }, value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = () => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; Object.assign(state, { integrity: 60, supplies: 40, cohesion: 80, crisisPath: "breath" });
    Object.assign(state.flags, { telling: "b", priority: "repairs" }); for (const w of WOMEN) state.trust[w] = 70; };
  const go = (hour, who) => { state.flags[HOURS[hour]] = who; clear(); showScene(hour, { skipOnEnter: true, firstView: true }); return value(scenes[hour].choices); };
  const press = c => { clear(); makeChoice(c); }, numbers = () => JSON.stringify([state.integrity, state.supplies, state.cohesion, state.trust, state.affinity]);
  const reload = () => { saveGame(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  for (const hour of r.hours) {
    for (const who of ["amara_tomas", "all"]) { start(); if (go(hour, who).some(c => c.next === "lead_tonight")) r.errors.push(hour + ": offered with " + who); }
    for (const who of WOMEN) for (const how of Object.keys(LEAD_ANSWERS)) for (const again of Object.keys(LEAD_ANSWERS)) {
      const at = [hour, who, how, again].join(" "); start(); const was = numbers(), list = go(hour, who), offer = list.at(-1);
      if (list.length !== 3 || offer.next !== "lead_tonight" || offer.effects || offer.affinity) { r.errors.push(at + ": no offer"); continue; }
      if (list.slice(0, 2).some(c => c.next !== LEAD_AFTER[hour])) r.errors.push(at + ": the hour goes elsewhere");
      press(offer); if (state.scene !== "lead_tonight" || value(scenes.lead_tonight.text) !== LEADS[who].ask) r.errors.push(at + ": she doesn't ask");
      if (!reload() || state.scene !== "lead_tonight" || value(scenes.lead_tonight.text) !== LEADS[who].ask) r.errors.push(at + ": lost on Continue");
      const first = value(scenes.lead_tonight.choices).find(c => c.flag["lead_" + who] === how); if (first.next !== LEAD_AFTER[hour]) r.errors.push(at + ": leaves for " + first.next);
      press(first); if (!reload() || state.flags["lead_" + who] !== how) r.errors.push(at + ": forgotten");
      const other = WOMEN.find(w => w !== who); press(go(hour, other).at(-1)); if (value(scenes.lead_tonight.text) !== LEADS[other].ask) r.errors.push(at + ": " + other + " remembers " + who + "'s answer");
      const second = go(hour, who).at(-1); if (second.next !== "lead_tonight") { r.errors.push(at + ": no second time"); continue; }
      press(second); if (value(scenes.lead_tonight.text) !== LEADS[who][how]) r.errors.push(at + ": she doesn't remember");
      const next = value(scenes.lead_tonight.choices).find(c => c.flag["lead_" + who] === how + "-" + again); if (next.reply[0] === LEADS[who].answers[again][0]) r.errors.push(at + ": the same words again");
      press(next); if (!reload() || state.flags["lead_" + who] !== how + "-" + again) r.errors.push(at + ": the second is forgotten");
      if (go(hour, who).some(c => c.next === "lead_tonight")) r.errors.push(at + ": a third time"); if (first.effects || next.effects || first.trust || next.trust) r.errors.push(at + ": it costs something");
    }
  }
  for (const who of WOMEN) { const { answers, ...asks } = LEADS[who]; r.rows.push(...Object.values(asks).map(t => [who, t]), ...Object.values(answers).flat().map(t => [who, t])); }
  return r;
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual([out.hours.length, out.women.length, out.rows.length], [7, 5, 50]);
const NAMES = ["Lena", "Elias", "Mira", "Tomas", "Amara", "Jiro", "Sela", "Vess", "Rourke"];
for (const [who, text] of out.rows) {
  assert.doesNotMatch(text, /undefined|\u2014/, text);
  for (const name of NAMES) if (name.toLowerCase() !== who) assert.ok(!text.includes(name), `${who} names ${name}`);
  assert.doesNotMatch(text, /\b(bed|bunk|blanket|sheets?|pillow|shower|tiles|water|couch|corridor|lamp)\b/i, `a place in: ${text}`);
  if (who === "sela") for (const [line] of text.matchAll(/"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
console.log(`SUN-WHO-LEADS PASS: ${out.rows.length} passages, seven hours, five women`);
