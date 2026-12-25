#!/usr/bin/env node
// SUN-SECOND-READING-01 (L-067): what a second reading of twenty whole runs found.
//   1. lull (src/scenes-105.js) stands in front of the crisis once, never in an older save or for a crew of one; every answer, an
//      evening too, ends at the crisis; no run meets the crisis straight after another alarm;
//   2. still_green comes after a long calm, once; every answer pays, has its line, and goes back to where it stood;
//   3. the deaths at a broken promise are told, each with its own person in it; nobody dead is named in the new scenes;
//   4. a close crew sits at one table; a split one doesn't share a long table in its ending; the locked baths aren't lit;
//   5. Amara keeps Mira's socks, only if they were lovers.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 200_000));

const out = run(`
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = ({ stats = {}, dead = [], old = false, flags = {}, crisis = null } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left" });
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60, crisisPath: crisis }, stats); Object.assign(state.flags, flags); for (const who of dead) kill(who, "test"); state.scene = "act3_lethal_mira_board";
  };
  const go = id => { showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML;
  const imports = () => validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())));

  start(); if (go("faction_split") !== "lull") errors.push("no lull: " + state.scene);
  start({ old: true }); if (go("faction_split") !== "act3_crisis_declare") errors.push("a lull in an older save");
  start({ dead: ALL.slice(1) }); if (go("faction_split") === "lull") errors.push("a lull for a crew of one");
  start(); state.scene = "lives_back"; if (eveningOffers().length < 3 && LATER_SCENES.lull.due("faction_split")) errors.push("two quiet moments in a row");
  start({ stats: { supplies: 0, integrity: 0, cohesion: 0, embryos: 0 }, dead: ALL.slice(2) }); go("faction_split"); if (!Array.from(document.getElementById("choices").children).some(b => !b.disabled && b.onclick)) errors.push("no way out of the lull");
  for (const [n, how, stat] of [[-2, "sat", "cohesion"], [-1, "mended", "integrity"]]) {
    start(); go("faction_split"); const was = state[stat]; makeChoice(scenes.lull.choices.at(n)); cancelCinematic();
    if (state.scene !== "act3_crisis_declare" || state.flags.lull !== how || state[stat] !== was + 1 || !imports()) errors.push("lull/" + how + ": " + state.scene);
  }
  start({ stats: { integrity: 40 } }); go("faction_split"); const offers = scenes.lull.choices;
  if (offers.length < 3 || offers.length > 4 || offers[0].flag.lull !== "evening") errors.push("no evening in the lull");
  start({ flags: { lull: "evening" } }); if (go("act3_spine_next") !== "act3_crisis_declare") errors.push("an evening in the lull reopened the corridor: " + state.scene);

  const late = { spine_late: "done", evening: LONG_CALM }, ends = [];
  start({ crisis: "breath", flags: late }); if (go("offshift_open") !== "still_green") errors.push("no still_green: " + state.scene);
  for (const o of [{ flags: { spine_late: "done" } }, { flags: { evening: LONG_CALM } }, { flags: late, old: true }, { flags: late, stats: { embryos: 0 } }, { flags: late, dead: ALL.slice(3) }]) { start({ crisis: "breath", ...o }); if (go("offshift_open") === "still_green") errors.push("still_green too soon: " + JSON.stringify(o)); }
  for (let n = 0; n < 4; n++) {
    start({ crisis: "breath", flags: late }); go("offshift_open"); const c = scenes.still_green.choices[n], was = { ...state }; makeChoice(c); cancelCinematic();
    for (const k of ["supplies", "integrity", "cohesion", "embryos"]) if (state[k] !== was[k] + (c.effects[k] || 0)) errors.push("still_green/" + n + " pays " + k);
    if (LATER_SCENES[state.scene] || state.flags.later_next || !imports()) errors.push("still_green/" + n + " went to " + state.scene);
    const line = greenEndingLine(); ends.push(line); if (!line || !endingLeftAboard("The Living Ship").includes(line)) errors.push("still_green/" + n + ": no line in What Remains");
    if (go("offshift_open") === "still_green") errors.push("still_green twice");
  }
  for (const who of ALL) {
    const name = crewFirstName(who);
    start({ dead: [who] }); go("faction_split"); if (html().includes(name)) errors.push("lull names " + name);
    start({ crisis: "breath", flags: late, dead: [who] }); go("offshift_open"); if (state.scene !== "still_green" || html().includes(name)) errors.push("still_green names " + name);
  }

  const deaths = {};
  for (const [scene, holder, victims] of [["prom_line_break", "lena", ["jiro", "vess", "mira"]], ["prom_vent_break", "amara", ["jiro", "vess"]]]) for (const v of victims) {
    start({ crisis: "breath", flags: { prom_line_other: v } }); state.promises[holder] = "made"; showScene(scene); cancelCinematic();
    const text = scenes[scene].text; deaths[scene + "/" + v] = text; if (isAlive(v) || text.split(/\\s+/).length < 120 || !text.includes(crewFirstName(v))) errors.push(scene + ": " + v);
  }

  const supper = (cohesion, again) => { start({ crisis: "breath", stats: { cohesion }, flags: { junctionChoice: "lena", lull: "sat", stores_end: "box" } }); const was = toldAgain; toldAgain = () => again; const t = scenes.faction_split.text; toldAgain = was; return t; };
  const suppers = [supper(95, false), supper(95, true), supper(60, false), supper(60, true)];
  start({ stats: { cohesion: 30 }, flags: { rooms_draw: "baths-kitchen-cinema-lathe-suits", rooms_stop: "3", rooms_fixed: "kitchen-baths", room_baths: "reserve" } });
  const rooms = [roomsEndingLine("Fracture"), roomsEndingLine("The Living Ship")];
  const socks = [["quiet", ["mira"]], ["beans", ["mira"]], ["quiet", ["elias"]]].map(([spoon_end, dead]) => { start({ crisis: "breath", flags: { spoon_end }, dead }); return scenes.offshift_amara.text.includes("pair of socks"); });
  return { errors, ends, deaths, suppers, rooms, socks };`);
assert.deepEqual(out.errors, []);
assert.equal(new Set(out.ends).size, 2);
assert.equal(new Set(Object.values(out.deaths)).size, 5);
assert.match(out.suppers[0], /same table/); assert.match(out.suppers[1], /one supper/);
assert.doesNotMatch(out.suppers[2], /same table/); assert.doesNotMatch(out.suppers[3], /one supper/);
assert.match(out.suppers[0], /scrapes the bowl/); assert.match(out.suppers[3], /wipe out the bowl/);
assert.match(out.rooms[0], /laid at both ends/); assert.match(out.rooms[1], /Everybody has a place at it/);
assert.match(out.rooms[1], /lock on them/); assert.doesNotMatch(out.rooms[1], /lit until midnight/);
assert.deepEqual(out.socks, [true, false, false]);

const played = run(`
  const ALARM = /^(crisis|act3_lethal_\\w+|tomas_break|prom_\\w+_break)$/, wrong = []; let lull = 0, green = 0;
  for (let seed = 1; seed <= 60; seed++) {
    let v = seed * 7927 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); state.flags.telling = "a"; cancelCinematic();
    // SUN-TEN-MINUTES-01: the other telling has ten_minutes there
    const trail = [];
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      trail.push(state.scene);
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      list[Math.floor(rnd() * list.length)].onclick(); cancelCinematic();
    }
    const at = trail.indexOf("act3_crisis_declare"), count = id => trail.filter(s => s === id).length;
    if (at > 0 && ALARM.test(trail[at - 1])) wrong.push(seed + ": straight from " + trail[at - 1]);
    if (count("lull") > 1 || count("still_green") > 1 || count("act3_crisis_declare") > 1) wrong.push(seed + ": twice");
    lull += count("lull"); green += count("still_green");
  }
  return { wrong, lull, green };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.lull >= 15 && played.green >= 10, JSON.stringify(played));
console.log(`SUN-SECOND-READING-01 PASS — five deaths told, one table for a close crew; in 60 runs the quiet hour came ${played.lull} times and the dead panel ${played.green} times, and the crisis never came straight after another alarm.`);
