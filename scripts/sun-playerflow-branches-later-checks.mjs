// SUN-BRANCHES-LATER-01 (L-066) — the new branches come back later in the run, according to what was done.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each scene plays only when its branch owes it, once, in front of the scene it names, and never in an older save;
//   2. every answer goes on to that scene, writes its flag, pays what it says and survives Continue, and no screen can
//      trap a player with nothing left;
//   3. nobody dead is named as present, and Dawnbreak's and Elias's scenes need Vess and Elias living;
//   4. what was brought home from the tug and from Dawnbreak is a way out of the two disasters that kill, and only then;
//   5. every answer has its line in the endings or in What Remains, and a run that took no branch reads as before;
//   6. in whole random runs none repeats, leaves its bookmark behind, or costs the player a stop on the course map.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!(o.left || []).includes(w)) state.recovered[w] = true;
    if (!o.old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left" });
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 50 }, o.stats); state.flags.farewell = "names"; state.flags.hour = "lena"; state.flags.vault_count = "asked"; state.flags.list_told = "all"; state.flags.list_chart = "read"; state.flags.frame = "mine"; /* had already (SUN-AN-HOUR-AS-01, SUN-UNUSED-ART-SCENES-01, SUN-SELA-ARC-01) */ Object.assign(state.flags, o.flags); if (o.crisisPath) state.crisisPath = o.crisisPath;
    for (const w of o.left || []) kill(w, LEFT_CAUSE[w]); for (const w of o.dead || []) kill(w, "test"); state.scene = o.from || "vess_offer"; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const show = id => { clear(); showScene(id); return state.scene; };
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const list = () => scenes[state.scene].choices;
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };

  const quiet = { crisisPath: "breath", flags: { spine_late: "done", drift: "none", names_up: "ours" } }, before = { crisisPath: "breath", flags: { junctionChoice: "none" } };
  const cases = {
    tug_row: [{ flags: { tug: "berthed", tug_with: "lena", tug_tree: "table" } }, "act3_vault_face"], tug_radio: [{ flags: { tug: "stripped", tug_with: "lena", tug_tree: "bay" } }, "act3_vault_face"],
    tug_trunks: [{ flags: { tug: "answered", tug_with: "lena" } }, "act3_vault_face"], tug_tape: [{ flags: { tug: "shut" } }, "act3_vault_face"],
    dawn_slips: [{ ...quiet, flags: { ...quiet.flags, dawn_box: "kept", dawn_door: "carried", dawn_end: "stripped" } }, "offshift_open"], dawn_marks: [{ ...quiet, flags: { ...quiet.flags, dawn_door: "carried", dawn_end: "stripped" } }, "offshift_open"],
    dawn_hum: [{ ...quiet, flags: { ...quiet.flags, dawn_end: "stripped" } }, "aftermath_seal"], dawn_leave: [{ ...quiet, flags: { ...quiet.flags, dawn_end: "hand" } }, "offshift_open"],
    left_sign: [{ left: ["tomas"] }, "act3_spine_next"], left_crate: [{ left: ["tomas"], flags: { left_sign: "yes" } }, "hold_bolts", "act3_spine_next"],
    left_heading: [{ ...quiet, left: ["jiro"], flags: { ...quiet.flags, left_jiro: "locked" } }, "aftermath_seal"], left_heading_open: [{ ...quiet, left: ["jiro"], flags: { ...quiet.flags, left_jiro: "open" } }, "offshift_open"],
    left_fact: [{ ...quiet, left: ["vess"] }, "offshift_open"]
  };
  for (const [end, scene] of Object.entries(FILE_LATER)) cases[scene] = [{ ...before, flags: { ...before.flags, file: "held", file_end: end } }, "sun_payoff"];
  const r = { ways: 0, lines: {}, flags: {} };
  const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
  for (const [name, [o, to, landing = to]] of Object.entries(cases)) {
    const scene = name.replace("_open", "");
    start(o); if (show(to) !== scene) { errors.push(name + ": not due, went to " + state.scene); continue; }
    start({ ...o, old: true }); if (show(to) === scene) errors.push(name + ": played in an older save");
    start({ ...o, flags: { ...o.flags, ...Object.fromEntries(Object.keys(o.flags || {}).filter(k => /^(tug|dawn|file|left)/.test(k)).map(k => [k, undefined])) }, left: [] }); if (LATER_SCENES[show(to)]) errors.push(name + ": played with nothing owed, " + state.scene);
    start(o); const answers = (show(to), list().length); if (answers < 3) errors.push(name + ": " + answers + " answers");
    for (let n = 0; n < answers; n++) for (const poor of [false, true]) {
      start(poor ? { ...o, stats: { integrity: 1, cohesion: 0, supplies: 0 }, flags: { ...o.flags, stores_end: "box", hull_end: "seams" } } : o); // SUN-BARE-SHIP-01 has its own check
      go(to); reload(name); if (/undefined|\\[object/.test(text())) errors.push(name + ": broken text");
      if (enabled() < 1) errors.push(name + ": nothing to press with nothing left");
      const c = list()[n]; if (!canAffordEffects(c.effects)) continue; const was = [state.supplies, state.cohesion, state.integrity];
      clear(); makeChoice(c); r.ways++; const flag = Object.keys(c.flag)[0], value = c.flag[flag];
      ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== was[i] + statChange(k, (c.effects || {})[k] || 0, was[i])) errors.push(name + ": paid " + k + " wrong for " + c.text); });
      if (state.scene !== landing) errors.push(name + ": landed on " + state.scene + ", not " + landing);
      if (state.flags.later_next !== undefined) errors.push(name + ": bookmark left behind"); if (state.flags[flag] !== value) errors.push(name + ": did not write " + flag);
      (r.flags[flag] = r.flags[flag] || []).push(value); reload(name + " after");
      state.scene = "vess_offer"; if (show(to) === scene) errors.push(name + ": happened twice");
      const say = title => scene.startsWith("tug") ? tugEndingLine(title) : scene.startsWith("dawn") ? dawnEndingLine() : scene.startsWith("file") ? fileEndingLine() : scene === "left_sign" ? leftSignLine() : leftEpilogue(o.left[0]);
      const line = say("Still Burning"); if (!line || /undefined/.test(line + say("Landfall"))) errors.push(name + ": no line for " + value); r.lines[flag + ":" + value] = line;
      for (const w of ["vess", "amara", "elias"]) if (!state.dead.includes(w)) { kill(w, "test"); if (new RegExp(NAMES[w] + " (is|has|sleeps|puts|cooks|keeps)\\\\b").test(say("Still Burning"))) errors.push(name + ": " + w + " is dead in the ending and " + value + " says otherwise"); state.dead = state.dead.filter(x => x !== w); }
    }
    // With each of the others dead: never named as doing anything here, and never answering.
    for (const w of ALL) { if ((o.left || []).includes(w)) continue; start({ ...o, dead: [w] }); const at = show(to); if (at !== scene) { if (!((scene.startsWith("dawn") && w === "vess") || (scene.startsWith("file") && w === "elias"))) errors.push(name + ": needs " + w); continue; }
      if (text().includes(NAMES[w]) && !(scene === "dawn_leave" && w === "vess")) errors.push(name + ": " + w + " is dead and on the screen");
      for (const c of list()) for (const x of [c.reply || []].flat()) if (x.who !== w && String(x.text || x).includes(NAMES[w])) errors.push(name + ": " + w + " is dead and in the answer to " + c.text); }
  }
  // Everyone gone but the Commander's own hands.
  start({ left: ["tomas", "jiro", "vess"] }); show("act3_spine_next"); r.sheet = text();

  // What came home from the branches.
  const offers = (id, flags, dead) => { start({ flags: { call_now: id === "act3_lethal_elias_order" ? "elias" : "mira", ...flags }, dead }); show(id); return list().map(c => c.text); };
  r.wire = [offers("act3_lethal_elias_order", { dawn_end: "stripped" }), offers("act3_lethal_elias_order", { dawn_end: "hand" }), offers("act3_lethal_elias_order", { dawn_end: "stripped" }, ["vess"])].map(l => l.some(t => t.includes("wire off Dawnbreak")));
  r.tanks = [offers("act3_lethal_mira_board", { tug: "stripped" }), offers("act3_lethal_mira_board", { tug: "answered" })].map(l => l.some(t => t.includes("tanks off the tug")));
  for (const [id, flags, key] of [["act3_lethal_elias_order", { dawn_end: "stripped", call_now: "elias" }, "wire off Dawnbreak"], ["act3_lethal_mira_board", { tug: "stripped", call_now: "mira" }, "tanks off the tug"]]) {
    start({ flags }); show(id); const c = list().find(x => x.text.includes(key)); clear(); makeChoice(c); if (!isAlive("elias") || !isAlive("mira") || state.scene === id) errors.push(key + " did not answer it"); }
  start(); r.none = [tugEndingLine("Still Burning"), dawnEndingLine(), fileEndingLine(), leftSignLine(), leftSignOrderLine()].join("");

  // Whole runs, choosing at random, half of them leaning toward the branches.
  const seen = {}; let runs = 0;
  for (let run = 0; run < 240; run++) {
    Math.random = seededRandom(68 + run * 7919);
    localStorage.clear(); resetRunState(); drawEventOrder(); show("wake"); const mine = [];
    for (let i = 0; i < 400 && state.scene !== "ending_check"; i++) {
      if (LATER_SCENES[state.scene]) mine.push(state.scene);
      const open = list().filter(choiceIsOpen);
      if (!open.length) { errors.push("run " + run + " stuck on " + state.scene); break; }
      const lean = run % 2 && open.filter(c => (c.flag || {}).signal === "chase" || ["dawn_hatch", "dawn_box"].includes(c.next) || (c.flag || {}).dawn_box === "kept" || /^left_/.test(c.next)); const from = lean && lean.length ? lean : open; clear(); makeChoice(from[Math.floor(Math.random() * from.length)]);
    }
    if (state.scene === "ending_check") runs++; if (new Set(mine).size !== mine.length) errors.push("run " + run + " repeats: " + mine);
    if (mine.filter(x => x.startsWith("tug")).length > 1 || mine.filter(x => x.startsWith("dawn")).length > 1) errors.push("run " + run + " was owed too much: " + mine);
    if (state.scene === "ending_check" && state.flags.course && state.flags.course_leg !== "second") errors.push("run " + run + " lost a stop on the map: " + mine);
    if (state.flags.later_next) errors.push("run " + run + " ended with a bookmark"); mine.forEach(b => { seen[b] = (seen[b] || 0) + 1; });
  }
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 14), seen, runs });
})())`, 100_000));

assert.deepEqual(out.errors, []);
assert.equal(out.runs, 240, "every random run ends");
assert.equal(out.none, "", "a run without the branches reads as before");
assert.deepEqual(out.wire, [true, false, false]); assert.deepEqual(out.tanks, [true, false]);
assert.match(out.sheet, /Tomas, Jiro and Vess\. The boxes for NO/);
const values = Object.fromEntries(Object.entries(out.flags).map(([k, v]) => [k, new Set(v).size]));
assert.deepEqual(values, { tug_end: 12, dawn_late: 12, left_sign: 3, left_crate: 3, left_heading: 6, left_fact: 3, file_late: 15 });
assert.equal(new Set(Object.values(out.lines)).size, 54, "every answer has a line of its own");
for (const scene of ["tug_row", "tug_radio", "tug_trunks", "tug_tape", "dawn_slips", "dawn_leave", "left_sign", "left_crate", "left_heading", "left_fact"]) assert.ok(out.seen[scene], `${scene} is never reached in 240 runs`);
console.log(`PASS sun-playerflow-branches-later (${out.ways} answers; in 240 runs ${JSON.stringify(out.seen)})`);
