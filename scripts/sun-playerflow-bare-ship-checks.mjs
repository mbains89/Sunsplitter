#!/usr/bin/env node
// SUN-BARE-SHIP-01 (L-067): what happens when there's nothing left (src/scenes-104.js).
//   1. each scene stands in front of a corridor when the stores or the hull are gone, once, and never before that, in an older
//      save, or for a crew of one or nobody;
//   2. every answer pays what it says, writes its flag, goes on to the corridor and survives Continue, and somebody with nothing
//      at all can still answer;
//   3. nobody dead is named, and Sela never shortens a word;
//   4. every answer has its line in What Remains; a run that never ran out has none; the whole of a wasteful run meets it once.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 120_000));

const out = run(`
  const errors = [], lines = [];
  const start = ({ stats = {}, dead = [], old = false, flags = {} } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left", lull: "sat" });
    Object.assign(state, { integrity: 50, supplies: 50, cohesion: 50, embryos: 60 }, stats); Object.assign(state.flags, flags); for (const who of dead) kill(who, "test"); state.scene = "vess_offer";
  };
  const go = id => { showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML;
  const open = () => Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  for (const [scene, flag, stats, enough] of [["stores_bare", "stores_end", { supplies: 0 }, { supplies: 1 }], ["hull_spent", "hull_end", { integrity: 10 }, { integrity: 11 }]]) {
    for (const spot of BARE_CORRIDORS) { start({ stats }); if (go(spot) !== scene) errors.push(scene + ": not in front of " + spot); }
    start({ stats: enough }); if (go("spine_late") === scene) errors.push(scene + ": too early");
    start({ stats, old: true }); if (go("spine_late") === scene) errors.push(scene + ": in an older save");
    start({ stats }); if (go("act3_vault_face") === scene) errors.push(scene + ": not in front of a corridor");
    for (const left of [[], ["lena"]]) { start({ stats, dead: ALL.filter(who => !left.includes(who)) }); if (go("spine_late") === scene) errors.push(scene + ": for a crew of " + left.length); }
    for (const who of ALL) {
      start({ stats, dead: [who] }); go("spine_late"); const c = scenes[scene].choices, name = crewFirstName(who);
      if (state.scene !== scene || html().includes(name)) errors.push(scene + ": names " + name + ", who is dead");
    }
    start({ stats: { integrity: 0, supplies: 0, cohesion: 0, embryos: 0 }, flags: scene === "hull_spent" ? { stores_end: "box" } : {} }); go("spine_late"); if (state.scene !== scene || !open().length) errors.push(scene + ": no way on with nothing left");
    for (let n = 0; n < 3; n++) {
      start({ stats }); makeChoice({ text: "On.", next: "spine_late" }); cancelCinematic(); const raw = localStorage.getItem(SAVE_KEY);
      resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== scene) errors.push(scene + ": Continue");
      cancelCinematic(); const c = scenes[scene].choices[n], was = { ...state }; makeChoice(c); cancelCinematic();
      for (const k of ["supplies", "integrity", "cohesion", "embryos"]) if (state[k] !== was[k] + (c.effects[k] || 0)) errors.push(scene + "/" + n + ": pays " + k + " wrongly");
      if (state.flags[flag] !== c.flag[flag] || state.flags.later_next !== undefined || LATER_SCENES[state.scene]) errors.push(scene + "/" + n + ": went to " + state.scene);
      if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(scene + "/" + n + ": does not import");
      const line = bareShipEndingLine(); if (!line || !endingLeftAboard("The Living Ship").includes(line)) errors.push(scene + "/" + n + ": no line in What Remains"); lines.push(line);
      Object.assign(state, stats); if (go("act3_spine_next") === scene) errors.push(scene + ": twice");
    }
  }
  // Amara's cabinet, Elias's suit, Sela's tin, a cabin that has gone already, and two people.
  for (const [end, dead, offered] of [["kept", [], true], ["told", ["amara"], true], ["ended", [], false]]) {
    start({ stats: { supplies: 0 }, dead, flags: { secret: "amara", secret_end: end } }); go("spine_late"); const c = scenes.stores_bare.choices;
    if ((c.length === 4) !== offered) errors.push("the cabinet, " + end); if (dead.length && !html().includes("Amara's cabinet is still shut")) errors.push("the cabinet of the dead");
    if (offered) { makeChoice(c[3]); cancelCinematic(); if (state.supplies !== 9 || state.flags.stores_end !== "cabinet" || !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("the cabinet pays"); lines.push(bareShipEndingLine()); }
  }
  start({ stats: { supplies: 0 }, flags: { secret: "elias", secret_end: "told" } }); go("spine_late"); if (!html().includes("nine days for one person")) errors.push("Elias's nine days");
  start({ stats: { supplies: 0 }, dead: ["sela"], flags: { stores: "ignore", stores_who: "sela-jiro" } }); if (!scenes.stores_bare.choices[1].reply[0].includes("fourteen sweets")) errors.push("Sela's tin");
  start({ stats: { supplies: 0 }, flags: { hull_end: "cabin" } }); if (/Start with mine/.test(scenes.stores_bare.choices[1].text)) errors.push("a locker that is on the hull");
  start({ stats: { supplies: 0 }, dead: ALL.slice(2) }); if (go("spine_late") !== "stores_bare" || !scenes.stores_bare.choices[2].reply[0].includes("only two people")) errors.push("two people");
  start({ stats: { supplies: 0 } }); if (smallStores()) errors.push("the bare shelves before the bare supper"); state.flags.stores_end = "box"; if (smallStores() !== "bare") errors.push("the bare shelves after it");
  start(); if (bareShipEndingLine()) errors.push("a line for a ship that never ran out");
  const said = JSON.stringify([scenes.stores_bare, scenes.hull_spent].flatMap(s => s.choices.flatMap(c => c.reply)).filter(r => r.who === "sela"));
  return { errors, lines, said };`);
assert.deepEqual(out.errors, []);
assert.equal(new Set(out.lines).size, 7);
assert.doesNotMatch(out.said, /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");

// A wasteful player: always the button that costs the most stores, or the most hull.
const played = run(`
  const met = { stores_bare: 0, hull_spent: 0 }, wrong = [];
  for (const [stat, runs] of [["supplies", 12], ["integrity", 24]]) for (let seed = 1; seed <= runs; seed++) {
    let v = seed * 7927 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic();
    const here = {};
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      if (state.scene in met) here[state.scene] = (here[state.scene] || 0) + 1;
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick), all = scenes[state.scene].choices || [];
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      const cost = b => ((all.find(c => b.innerHTML.includes(String(c.text || "").slice(0, 18))) || {}).effects || {})[stat] || 0;
      const low = Math.min(...list.map(cost)), top = list.filter(b => cost(b) === low); top[Math.floor(rnd() * top.length)].onclick(); cancelCinematic();
    }
    for (const scene of Object.keys(here)) { met[scene]++; if (here[scene] > 1) wrong.push(seed + ": " + scene + " twice"); }
  }
  return { met, wrong };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met.stores_bare >= 6 && played.met.hull_spent >= 8, JSON.stringify(played.met));
console.log(`SUN-BARE-SHIP-01 PASS — seven answers, each with its line; 36 wasteful runs met the empty stores ${played.met.stores_bare} times and the bare hull ${played.met.hull_spent} times, never twice in a run.`);
