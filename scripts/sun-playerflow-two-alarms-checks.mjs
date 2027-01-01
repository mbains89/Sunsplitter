#!/usr/bin/env node
// SUN-TWO-ALARMS-01 (L-067): the breach and the welded switch, asked another way (src/late-alarms.js).
//   1. only in a run told the first way that has no way out of its own; older saves and the other telling keep theirs;
//   2. every answer pays, goes where it says, survives Continue and an import, and is in What Remains; there is always a way on;
//   3. the two deaths have the causes they always had, and nobody dead says anything;
//   4. whole runs meet both forms, and end.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 200_000));
const ORDER = "act3_lethal_elias_order", BOARD = "act3_lethal_mira_board";

const out = run(`
  const errors = [], told = {}, seen = {};
  const start = ({ flags = {}, stats = {}, trust = 40, dead = [], love = false } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, stats); Object.assign(state.flags, { telling: "a", act1_left: "none", calls_left: "none", lull: "sat" }, flags);
    state.trust.elias = state.trust.mira = trust; if (love) { state.romance.mira = state.pursuit.mira = true; state.flags.close = "mira"; state.flags.close_did = "window"; state.flags.close_end = "why"; state.flags.quarrel = "said"; } for (const who of dead) kill(who, "test"); state.scene = "act3_spine_next";
  };
  const go = id => { state.flags.call_now = id === "${ORDER}" ? "elias" : "mira"; showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML, texts = id => scenes[id].choices.map(c => c.text);
  const NEW = { ${ORDER}: "He's on the other side.", ${BOARD}: "There isn't a third one" };
  for (const id of ["${ORDER}", "${BOARD}"]) {
    const mine = o => { start(o); state.scene = id; return scenes[id].text.includes(NEW[id]); };
    if (!mine()) errors.push(id + ": not there");
    for (const o of [{ flags: { telling: "b" } }, { flags: { telling: undefined } }]) if (mine(o)) errors.push(id + ": there in " + JSON.stringify(o));
    for (const love of id === "${BOARD}" ? [false, true] : [false]) for (const trust of [95, 40]) { // SUN-OPINIONS-02: one that trusts you has a way of their own
      start({ trust, love }); state.scene = id; const n = scenes[id].choices.length; if (n !== (id === "${ORDER}" ? 4 : 3) + (trust > 90 ? 1 : 0)) errors.push(id + ": " + n + " answers at trust " + trust);
      for (let i = 0; i < n; i++) {
        start({ trust, love }); if (go(id) !== id) { errors.push(id + " went to " + state.scene); continue; }
        persistSave(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== id) errors.push(id + ": Continue"); cancelCinematic();
        const c = scenes[id].choices[i], was = { ...state }, who = id === "${ORDER}" ? "elias" : "mira"; makeChoice(c); cancelCinematic();
        for (const k of ["supplies", "integrity"]) if (state[k] !== was[k] + statChange(k, (c.effects || {})[k] || 0, was[k])) errors.push(c.text + ": pays " + k);
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(c.text + ": can't be imported");
        if (isAlive(who) === /_end$/.test(c.next)) errors.push(c.text + ": " + who + " alive " + isAlive(who));
        const key = state.flags["alarm_" + who]; told[who + "/" + (key || i)] = state.dead.includes(who) ? state.deathCause[who] : alarmRemains(who) && livesWayRemains(who) === alarmRemains(who) ? "told" : "";
        if (/_end$|_sealant$|_reserve$/.test(c.next)) seen[c.next + (love ? " love" : "")] = html();
      }
    }
    start({ stats: { supplies: 0, integrity: 1, cohesion: 0 } }); go(id); if (!Array.from(document.getElementById("choices").children).some(b => !b.disabled && b.onclick)) errors.push(id + ": no way on with nothing left");
    for (const dead of ["lena", "tomas", "jiro", "vess", "sela", "amara"]) { start({ dead: [dead] }); state.scene = id; const all = scenes[id].text + JSON.stringify(scenes[id].choices); if (all.includes(crewFirstName(dead))) errors.push(id + " names " + dead); }
  }
  start(); if (resolveSceneImage("${ORDER}") !== "images/corridor_pressure_3.jpg") errors.push("a picture of him in front of the door: " + resolveSceneImage("${ORDER}"));
  start({ flags: { telling: "b" } }); if (resolveSceneImage("${ORDER}") !== "images/act3_lethal_elias_order.jpg") errors.push("his picture is gone");
  // With a room, or Lena, or an old quarrel, it still fits; with a way out of his own he is asked as he was.
  const now = f => { start({ flags: f }); return scenes.${ORDER}.text; };
  const roomed = now({ rooms_draw: "surgery-archive-kitchen", rooms_fixed: "archive" });
  if (!roomed.includes("on the other side.") || !roomed.includes("Those aren't the drawings") || !scenes.${ORDER}.choices.some(c => /drawings/.test(c.text) && c.flag.way_elias === "archive")) errors.push("no handle in the drawings: " + roomed);
  if (now({ rooms_draw: "surgery-suits-kitchen", rooms_fixed: "suits" }).includes("on the other side.")) errors.push("the good suits are forgotten");
  if (now({ refusal: "ring", refusal_end: "mine" }).includes("on the other side.")) errors.push("Mira's try is forgotten");
  const heard = {}; for (const m of ["proper_seal", "open_wound", "jury_rig"]) { start({ flags: { ship_memory: m } }); heard[eliasInsideText()] = 1; }
  for (const coolant of ["loop", "medical", "split", undefined]) for (const power of ["burn", "risk", undefined]) { start({ flags: { coolant, power } }); const t = miraLeftOneOutText(); if (/undefined|  /.test(t)) errors.push("a gap: " + coolant + power); heard[t] = 1; }
  return { errors, told, seen, heard: Object.keys(heard).length };`);
assert.deepEqual(out.errors, []);
assert.deepEqual(out.told, { "elias/sealant": "told", "elias/brace": "told", "elias/kept": "told", "elias/out": "told", "elias/stayed": "held the line", "mira/0": "", "mira/1": "", "mira/both": "told", "mira/3": "would not leave the board", "mira/2": "would not leave the board" });
assert.match(out.seen.act3_lethal_elias_end, /You finished the page/);
assert.doesNotMatch(out.seen.act3_lethal_elias_end.replace(/<[^>]+>/g, " "), /says Elias|"/);
assert.match(out.seen.act3_lethal_elias_sealant, /I didn't think you'd spend it/);
assert.match(out.seen["act3_lethal_mira_end love"], /holding her command key/);
assert.equal(out.heard, 15);

const played = run(`
  const wrong = [], met = {};
  calmRun = () => false; // SUN-FEWER-EMERGENCIES-01: each of these is somebody's first run, which has fewer alarms on purpose; played as a later one
  for (let seed = 1; seed <= 50; seed++) {
    const rnd = seededRandom(seed * 5003);
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); state.flags.telling = "a"; cancelCinematic();
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const now = document.getElementById("story").innerHTML;
      if (state.scene === "${ORDER}") { const k = now.includes("He's on the other side.") ? "inside" : "asked"; met[k] = (met[k] || 0) + 1; }
      if (state.scene === "${BOARD}") { const k = now.includes("There isn't a third one") ? "left out" : "listed"; met[k] = (met[k] || 0) + 1; }
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      list[Math.floor(rnd() * list.length)].onclick(); cancelCinematic();
    }
  }
  return { wrong, met };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met.inside >= 12 && played.met["left out"] >= 20, JSON.stringify(played.met));
console.log(`SUN-TWO-ALARMS-01 PASS — seven answers and two deaths, each told; in 50 whole runs ${JSON.stringify(played.met)}.`);
