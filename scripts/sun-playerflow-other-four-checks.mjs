#!/usr/bin/env node
// SUN-OTHER-FOUR-01, src/whose-alarms.js: a run has the emergencies of some of the crew, and the next run has the others'.
//   A. draws in a row: two of Tomas, Elias and Mira and two of the other four; the next run has the other two of those, and whoever was left out;
//   B. every order of three can be walked, plays each once and in that order, and goes on to the crisis;
//   C. somebody who can't have theirs gives the place to somebody who can, and nobody has two;
//   D. a save in the middle comes back to the same run, a made-up order is refused, and a run from before this plays its own three;
//   E. Tomas has an emergency with no garden left to save, and the last order only looks back on a breach that happened;
//   F. whole runs, three in a row: they all end, every late alarm that came is finished, none comes twice, and something quiet stands between one of the
//      other four's and the next person's.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = [], DEADLY = Object.keys(EVENT_GROUPS.calls.entries), OWN = Object.keys(OWN_ALARMS);
  const pay = c => (!c.alive || isAlive(c.alive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects);
  const start = (drawn, extra = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90, embryos: 90 });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { orders: "big", evenings: 0, own: "unfit-locked_in-cold_water", vault_sacrifice: "living", ship_memory: "jury_rig", coolant: "split", act1_left: "none", calls_left: drawn, calls_drawn: drawn, lull: "sat" }, extra); };
  const SCREEN = { ...EVENT_GROUPS.calls.entries, ...OWN_ALARMS }, WHO = Object.fromEntries(Object.entries(SCREEN).map(([who, id]) => [id, who]));
  // From the corridor's way out to whatever comes after the calls. Never an answer that kills.
  const walk = () => { const seen = []; showScene("act3_lethal_elias_order");
    for (let i = 0; i < 40; i++) { if (WHO[state.scene] && seen[seen.length - 1] !== WHO[state.scene]) seen.push(WHO[state.scene]);
      if (!WHO[state.scene] && !/^(act3_lethal|prom_|mira_root|lives_back)|_after$/.test(state.scene)) return [seen, state.scene];
      const c = weighedChoices(state.scene, scenes[state.scene].choices).filter(pay).find(x => !/_end$/.test(x.next)); if (!c) { bad.push("no way on from " + state.scene); return [seen, state.scene]; } makeChoice(c); }
    return [seen, "lost"]; };
  const orders = eventOrders("calls").filter(o => o.split("-").length === 3 && o.split("-").filter(k => OWN_ALARMS[k]).length === 1);
  livesHandoff = id => id; laterHandoff = id => id;
  ${body} })())`, 100_000));

const draws = run(`
  const firsts = new Set(), people = {}; let last = null; beginFreshCampaign({ persist: false }); // SUN-FEWER-EMERGENCIES-01: somebody's first run has fewer, and a check of its own (first-run)
  for (let i = 0; i < 300; i++) { Math.random = seededRandom(i * 97 + 5); beginFreshCampaign({ persist: false }); const f = state.flags, calls = f.calls_drawn.split("-"), own = f.own.split("-"), mine = own.find(key => OWN.some(who => OWN_ALARMS[who] === key));
    const two = calls.filter(who => DEADLY.includes(who)), four = [...calls.filter(who => OWN_ALARMS[who]), ownWho(mine)];
    if (calls.length !== 3 || two.length !== 2 || new Set(four).size !== 2) bad.push(i + " drew " + f.calls_drawn + " and " + f.own);
    if (own.length !== 3 || own.some(key => calls.includes(ownWho(key)) && OWN_ALARMS[ownWho(key)]) || !isOwnDraw(f.own)) bad.push(i + " quiet ones " + f.own + " beside " + f.calls_drawn);
    if (last && (four.some(who => last.four.includes(who)) || !two.includes(DEADLY.find(who => !last.two.includes(who))))) bad.push(i + " has " + [...two, ...four] + " after " + [...last.two, ...last.four]);
    if (!validImportedSnapshot(snapshotState())) bad.push(i + " doesn't import");
    firsts.add(f.calls_drawn); for (const who of [...two, ...four]) people[who] = (people[who] || 0) + 1; for (const who of OWN) if (four.includes(who)) f[OWN_ALARMS[who]] = "x"; last = { two, four }; }
  return { bad, orders: firsts.size, people };`);
assert.deepEqual(draws.bad, []);
assert.ok(draws.orders > 60, `only ${draws.orders} orders were drawn`);
for (const who of ["tomas", "elias", "mira"]) assert.ok(draws.people[who] > 170 && draws.people[who] < 230, `${who}: ${draws.people[who]} of 300`);
for (const who of ["amara", "jiro", "sela", "vess"]) assert.ok(draws.people[who] > 120 && draws.people[who] < 180, `${who}: ${draws.people[who]} of 300`);

const walks = run(`
  let walked = 0;
  for (const order of orders) for (const promised of [false, true]) { start(order); if (promised) Object.assign(state.promises, { elias: "made", mira: "made" }); const [seen, exit] = walk();
    if (seen.join("-") !== order || exit !== "act3_crisis_declare") bad.push(order + " played " + seen + " to " + exit);
    if (state.flags.calls_left !== "none" || state.flags.call_now || state.flags.calls_had !== order || state.flags.lives_next) bad.push(order + " leaves " + JSON.stringify(state.flags)); walked++; }
  // C. one of them can't
  const cant = { dead: who => kill(who, "test"), away: who => { state.recovered[who] = false; }, yours: who => { state.romance[who] = true; } };
  for (const order of orders) for (const who of order.split("-")) for (const [why, set] of Object.entries(cant)) { if (why === "away" && !["tomas", "jiro", "vess"].includes(who) || why === "yours" && !["amara", "sela"].includes(who)) continue;
    start(order); set(who); const [seen, exit] = walk(); if (seen.length !== 3 || new Set(seen).size !== 3 || seen.includes(who) || exit !== "act3_crisis_declare") bad.push(order + ", " + who + " " + why + ": " + seen + " to " + exit); walked++; }
  start("elias-amara-mira", { own: "rounded-unfit-locked_in" }); kill("amara", "test"); if (walk()[0].includes("jiro")) bad.push("Jiro's own alarm comes as a late call");
  start("elias-amara-mira"); for (const who of ["lena", "tomas", "elias", "mira", "amara", "jiro", "sela"]) kill(who, "test"); { const [seen, exit] = walk(); if (seen.length || exit === "lost") bad.push("nearly alone: " + seen + " to " + exit); }
  return { bad, walked };`);
assert.deepEqual(walks.bad, []);

const saves = run(`
  for (const order of ["amara-elias-tomas", "elias-sela-mira", "tomas-mira-vess"]) { start(order); showScene("act3_lethal_elias_order"); const at = state.scene;
    if (at !== SCREEN[order.split("-")[0]]) bad.push(order + " opens on " + at);
    persistSave({ silent: true }); const held = JSON.stringify(state.flags); loadGame(); if (state.scene !== at || JSON.stringify(state.flags) !== held) bad.push(order + ": a reload moves on to " + state.scene);
    const snap = JSON.parse(JSON.stringify(snapshotState())); if (!validImportedSnapshot(snap)) bad.push(order + " doesn't import");
    for (const [key, wrong] of [["calls_drawn", "amara-amara"], ["calls_had", "lena"], ["alarms_was", "vess-tomas"], ["call_now", "wire"]]) { const was = snap.flags[key]; snap.flags[key] = wrong; if (validImportedSnapshot(snap)) bad.push("imports " + key + " " + wrong); if (was === undefined) delete snap.flags[key]; else snap.flags[key] = was; } }
  start("mira-tomas-elias"); { const [seen] = walk(); if (seen.join("-") !== "mira-tomas-elias" || state.flags.calls_had) bad.push("a run from before plays " + seen); }
  // E. the door that's closing, and what the last order looks back on
  start("tomas-amara-mira", { trays_dead: true }); showScene("act3_lethal_tomas_cost"); if (state.scene !== "act3_lethal_tomas_cost" && !tomasPaysForVault()) bad.push("no emergency for Tomas without a garden");
  start("mira-tomas-elias", { trays_dead: true }); if (tomasPaysForVault()) bad.push("a run from before has the door too");
  for (const telling of ["a", "b"]) for (const round of ["1", "3"]) for (const [drawn, had, met] of [["elias-amara-mira", "elias-amara-mira", true], ["tomas-amara-mira", "tomas-amara-mira", false], ["mira-tomas-elias", undefined, true]]) {
    start(drawn, { telling, round, ...(had && { calls_had: had }) }); if (/B-four/.test(lastOrderLooksBack()) !== met) bad.push(telling + round + " " + drawn + ": the last order " + (met ? "forgets" : "makes up") + " B-four"); }
  return { bad };`);
assert.deepEqual(saves.bad, []);

const rt2 = createStressRuntime(ROOT), whole = JSON.parse(rt2.evaluate(`JSON.stringify((() => { const bad = [], t = { runs: 0, fresh: 0, pairs: 0 };
  for (let p = 0; p < 20; p++) { localStorage.clear(); resetRunState(); let before = null;
    for (let n = 0; n < 3; n++) { const rnd = seededRandom(p * 701 + n * 13 + 3); Math.random = rnd; cancelCinematic(); document.getElementById("ending-title").textContent = ""; beginFreshCampaign({ persist: false });
      const seen = [];
      for (let i = 0; i < 500 && !document.getElementById("ending-title").textContent; i++) { cancelCinematic(); const open = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick), kind = open.filter(b => !whoDiesOf(b.__ssChoice || {}).length);
        if (seen[seen.length - 1] !== state.scene) seen.push(state.scene);
        if (!open.length) { bad.push(p + "." + n + " stuck at " + state.scene); break; } const from = kind.length ? kind : open; from[Math.floor(rnd() * from.length)].onclick(); }
      t.runs++; if (!document.getElementById("ending-title").textContent) bad.push(p + "." + n + " has no ending");
      const f = state.flags, had = CALL_KEYS.filter(who => flagList("calls_had").includes(who) || f[OWN_ALARMS[who]]);
      for (const who of Object.keys(OWN_ALARMS)) if (f[OWN_ALARMS[who]] && !f[OWN_ALARMS[who] + "_end"] && isAlive(who) && !nearlyAlone()) bad.push(p + "." + n + ": " + OWN_ALARMS[who] + " has no second half");
      const alarms = Object.keys(CALL_AT), twice = alarms.filter(id => seen.filter(x => x === id).length > 1), straight = seen.filter((id, i) => i && alarms.includes(id) && Object.values(OWN_ALARMS).includes(seen[i - 1]));
      if (twice.length || straight.length) bad.push(p + "." + n + ": twice " + twice + ", straight after another's " + straight);
      if (before) { t.pairs++; t.fresh += had.filter(who => !before.includes(who)).length / had.length; } before = had; } }
  return { bad, t }; })())`, 250_000));
assert.deepEqual(whole.bad, []);
assert.ok(whole.t.fresh / whole.t.pairs > 0.5, `only ${Math.round(100 * whole.t.fresh / whole.t.pairs)}% of a run's emergencies are other people's than the last run's`);
console.log(`PASS sun-playerflow-other-four: ${draws.orders} orders in 300 draws; ${walks.walked} walked; ${whole.t.runs} whole runs end, and ${Math.round(100 * whole.t.fresh / whole.t.pairs)}% of their emergencies are other people's than in the run before`);
