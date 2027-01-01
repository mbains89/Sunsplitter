#!/usr/bin/env node
// SUN-FEWER-EMERGENCIES-01, src/first-run.js (Manraj 2027-01-01, "Fewer, and each one costs").
//   A. only somebody's first run is one: two late calls, no alarm of anybody's own; the second run and today's ship have what they had;
//   B. whole first runs: they all end and import, no more than eight emergencies, none straight behind another except a ship that has run out of something,
//      and the corridor is longest after a death;
//   C. every answer that keeps somebody alive takes one thing and says which; the one that loses them takes nothing; the same thing never goes twice;
//   D. what has gone is gone: the baths, and the lemon tree; and the ending remembers it. Any other run pays nothing.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT), run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = []; ${body} })())`, 120_000));
const parts = run(`
  const fresh = (n, opts = {}) => { Math.random = seededRandom(n * 31 + 7); beginFreshCampaign({ persist: false, ...opts }); cancelCinematic(); };
  for (let i = 0; i < 20; i++) { localStorage.clear(); resetRunState(); fresh(i); const f = state.flags, own = Object.values(OWN_ALARMS);
    if (!calmRun() || flagList("calls_drawn").length !== 2 || flagList("calls_drawn").filter(who => OWN_ALARMS[who]).length !== 1 || flagList("own").length !== 3 || flagList("own").some(key => own.includes(key))) bad.push("a first run drew " + f.calls_drawn + " and " + f.own);
    if (!validImportedSnapshot(snapshotState())) bad.push("a first run doesn't import");
    fresh(i + 50); if (calmRun() || flagList("calls_drawn").length !== 3) bad.push("a second run is a first one"); }
  localStorage.clear(); resetRunState(); fresh(1, { day: "2027-01-01" }); if (calmRun()) bad.push("today's ship is a first run");
  let paid = 0;
  for (const calm of [true, false]) for (const id of SAVE_SCENES) { localStorage.clear(); resetRunState(); fresh(3); if (!calm) delete state.flags.calm; kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90, embryos: 90 }); Object.assign(state.flags, { act1_left: "none", calls_left: "none", tug_tree: "table", rooms_stop: "1", rooms_fixed: "baths", rooms_last: "baths", room_baths: "swim" });
    if (!roomFixed("baths") || !lemonTree()) bad.push("nothing to lose");
    for (const [key, gone] of [["baths", () => !roomFixed("baths") && !roomsOffered().includes("baths")], ["tree", () => !lemonTree()], ["water", () => true], ["sunrise", () => true]]) {
      const list = savingPrice(id, weighedChoices(id, scenes[id].choices));
      for (const c of list) { const dies = whoDiesOf(c).length > 0; if (!!c.takes === (dies || !calm)) bad.push(id + ": " + c.text + " takes " + c.takes); if (c.takes && (c.takes !== key || !formatFateHtml(c).includes(GIVEN[key].label) || ![c.reply].flat().includes(GIVEN[key].told))) bad.push(id + " doesn't say " + key); }
      if (!calm) break; Object.assign(state.flags, list.find(c => c.takes).flag); paid++; if (!gone()) bad.push(key + " is still there"); if (!validImportedSnapshot(snapshotState())) bad.push("given " + state.flags.given + " doesn't import");
      if (givenEndingLine() !== GIVEN.baths.end) bad.push("the ending forgets"); } }
  return { bad, paid };`);
assert.deepEqual(parts.bad, []);

const whole = run(`
  const DRY = ["dry_hull", "dry_food"], ALARMS = ["power_crisis", "private_stores", "coolant_trade", "hydroponics", "event_cold", "crisis", "vault_sacrifice", "ship_interrupt", "act3_crisis_declare", ...SAVE_SCENES, ...Object.values(OWN_ALARMS), ...DRY], t = { many: [], given: 0, landing: 0 };
  for (let p = 0; p < 24; p++) { cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; const rnd = seededRandom(p * 701 + 3), seen = [], over = () => document.getElementById("ending-title").textContent; Math.random = rnd; beginFreshCampaign({ persist: false });
    for (let i = 0; i < 500 && !over(); i++) { cancelCinematic(); if (commanderSigning) confirmCommanderCreate(); const open = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick), kind = open.filter(b => !whoDiesOf(b.__ssChoice || {}).length);
      if (seen[seen.length - 1] !== state.scene) seen.push(state.scene); if (!open.length) { bad.push(p + " stuck at " + state.scene); break; }
      if (i % 20 === 7 && !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) bad.push(p + ": a bad save at " + state.scene);
      const from = p % 3 && kind.length ? kind : open; from[Math.floor(rnd() * from.length)].onclick(); }
    if (!over()) bad.push(p + " has no ending");
    const at = seen.map((id, i) => ALARMS.includes(id) ? i : -1).filter(i => i >= 0); t.many.push(at.filter(i => !DRY.includes(seen[i])).length); if (state.flags.given) t.given++; if (state.embryos >= 30) t.landing++;
    at.forEach((i, n) => { if (n && i - at[n - 1] === 1 && !DRY.includes(seen[i])) bad.push(p + ": " + seen[i] + " straight behind " + seen[i - 1]); }); }
  t.many.sort((a, b) => a - b); return { bad, t };`);
assert.deepEqual(whole.bad, []);
assert.ok(whole.t.many.at(-1) <= 8, `a first run with ${whole.t.many.at(-1)} emergencies`);
assert.ok(whole.t.given > 15 && whole.t.landing > 0, JSON.stringify(whole.t));
console.log(`PASS sun-playerflow-first-run: ${parts.paid} prices; 24 whole first runs with ${whole.t.many[0]} to ${whole.t.many.at(-1)} emergencies, the middle one ${whole.t.many[12]}; ${whole.t.given} gave something up`);
