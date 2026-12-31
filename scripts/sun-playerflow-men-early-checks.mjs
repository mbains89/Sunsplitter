// SUN-MEN-EARLY-01 — time with the men from the first days (src/scenes-147.js): the sofa, and the second group story on the way into the
// corridor. Drives the real scripts through simulate.loadGame. Checks that:
//   1. each part comes where it is due, once, survives Continue, goes on to the scene it stood in front of, and costs nothing;
//   2. nobody who is dead, not aboard or not on terms with you is in it, and each picture shows only somebody who's there;
//   3. every answer leaves a line for the ending, and the men a line for What Remains that doesn't give the secret away;
//   4. nothing is long: 80 words or so before the buttons, 40 in an answer, six in a button's first sentence;
//   5. in whole runs the first time with Elias comes before the ring breaks, somebody's first night follows, and by Sela's map at least four
//      screens with the men have been, and six and a half on average.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const real = [hisStories, herStories, bandStories, blueShut, ownStories], r = { errors: [], rows: [] };
  ownStories = () => null; hisStories = herStories = bandStories = () => []; blueShut = () => true; // their scenes have checks of their own
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, promises = {}, here = ["tomas", "jiro", "vess"], late = false } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of here) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    Object.assign(state.promises, promises); Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60, scene: "crew_walk" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling: "a", vault_sacrifice: "split", hour: "lena", water_joint: "held", vault_count: "asked", list_held: "asked", list_told: "all", list_chart: "read", frame: "mine", both: "both", farewell: "names", order_by: "wait", close_did: "x", quarrel: "x", star: "told", spine_late: late }, flags);
    if (late) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; } };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const due = (id, before, o) => { start(o); return livesCast(id) && !!LIVES_BEATS[id].due(before); };
  const EARLY = { here: [], flags: { act1_left: "coolant-seal", act1_now: "power" } }, SAT = { sofa: "sat" }, SHUT = { elias: "broken" };
  r.places = {
    early: [due("sofa", "coolant_trade", EARLY), due("sofa", "coolant_trade", { ...EARLY, flags: { act1_left: "seal-coolant-power" } }), due("sofa", "vault_sacrifice", EARLY), due("sofa", "coolant_trade", { ...EARLY, dead: ["elias"] })],
    first: [due("sofa_new", "act2_spine_next", { here: ["tomas"], flags: SAT }), due("sofa_new", "observation_nightshift", { here: ["jiro"], flags: SAT }), due("sofa_new", "act2_spine_next", { here: ["jiro"], flags: SAT }),
      due("sofa_new", "act2_spine_next", { flags: { ...SAT, sofa_new: "cups" } }), due("sofa_new", "act2_spine_next", { flags: SAT, promises: SHUT }), due("sofa_new", "act2_spine_next", { flags: SAT, dead: ["tomas"] })],
    out: [due("sofa_out", "spine_late", { late: true, flags: SAT }), due("sofa_out", "spine_late", { late: true }), due("sofa_out", "spine_late", { late: true, flags: SAT, promises: SHUT }), due("sofa_out", "act3_spine_next", { flags: SAT }),
      due("sofa_out", "act3_spine_next", { flags: { ...SAT, warmth_meal: true, warmth_music: true } })] };
  // The second group story waits on the way into the corridor, before any door, and not once a door has been opened or it has been.
  bandStories = real[2]; const TAP = { tap: "door", tap_by: "elias-tomas-jiro", band_at: 0, months: "watch" };
  r.second = [due("rob", "act3_spine_next", { flags: TAP }), due("rob", "act3_spine_next", { flags: { ...TAP, rob: "feet" } }), due("rob", "act3_vault_face", { flags: TAP }), due("tap", "act3_spine_next", { flags: { months: "watch" } })];
  bandStories = () => [];
  const walk = (name, id, to, o) => {
    const open = () => { start(o); show(to); };
    open(); if (state.scene !== id) { r.errors.push(name + ": went to " + state.scene); return; }
    const n = value(scenes[id].choices).length, src = resolveSceneImage(id, scenes[id]);
    for (const [face, file] of [["elias", /elias/], ["tomas", /tomas/], ["jiro", /jiro/]]) if (file.test(src) && !isAlive(face)) r.errors.push(name + ": shows " + face);
    for (let i = 0; i < n; i++) {
      open(); const c = value(scenes[id].choices)[i], key = Object.keys(c.flag)[0], at = name + "/" + i;
      const all = [value(scenes[id].text), ...value(scenes[id].choices).flatMap(c => [c.text, c.remember, ...[].concat(c.reply).map(l => l.text || l)])].join("\\n");
      if (Object.entries(c.effects).some(([k, v]) => k !== "cohesion" || v < 0)) r.errors.push(at + ": has a price");
      saveGame(); if (!reload() || state.scene !== id) { r.errors.push(at + ": Continue lost it"); continue; }
      clear(); makeChoice(value(scenes[id].choices)[i]);
      if (state.scene !== to) r.errors.push(at + ": went on to " + state.scene);
      if (!reload() || state.flags[key] !== c.flag[key]) r.errors.push(at + ": the answer is lost on Continue");
      if (LIVES_BEATS[id].due(to)) r.errors.push(at + ": due again");
      r.rows.push({ name: at, id, src, dead: o.dead || [], here: o.here || [], all, words: [value(scenes[id].text), ...[].concat(c.reply).map(l => l.text || l), c.text.split(/[.?!]/)[0]].map(t => t.split(/\\s+/).length), answer: key + "=" + c.flag[key], end: sofaEndingLine(), remains: ["elias", "tomas", "jiro"].map(sofaRemains) });
    } };
  for (const telling of ["a", "b"]) walk("sofa " + telling, "sofa", "coolant_trade", { here: [], flags: { ...EARLY.flags, telling } });
  for (const dead of [[], ["elias"]]) { walk("tomas " + dead, "sofa_new", "act2_spine_next", { here: ["tomas"], dead, flags: SAT }); walk("jiro " + dead, "sofa_new", "observation_nightshift", { here: ["jiro"], dead, flags: SAT }); }
  const CREW = CREW_ORDER.filter(w => w !== "rourke");
  for (const dead of [[], ["tomas"], ["jiro"], ["tomas", "jiro"], ["elias"], ["elias", "tomas"], ["lena"], CREW.filter(w => w !== "elias"), CREW.filter(w => w !== "lena")]) walk("out after " + dead, "sofa_out", "spine_late", { late: true, dead, here: ["tomas", "jiro", "vess"], flags: { ...SAT, sofa_new: "asked", months: "watch" } });
  start(); r.silent = sofaEndingLine() + CREW.map(sofaRemains).join("");

  // Whole runs.
  [hisStories, herStories, bandStories, blueShut, ownStories] = real; persistSave = () => true; r.runs = [];
  const MEN = ["history_elias", "bond_elias", "bond_elias_mending", "coat_measure", "coat_done", "tap", "tap_flood", "tap_part", "rob", "rob_night", "rob_back", "lander", "lander_crowd", "lander_down", "pot", "pot_up", "jiro_gap", "star", "bond_jiro", "bond_jiro_distance", "bond_tomas", "quiet_tomas", "sofa", "sofa_new", "sofa_out",
    "locked_in", "off_duty", "confession", "penance", "two_for_it", "full_house", "rounded", "rounded_after", ...Object.keys(HANGOUTS).filter(id => ["elias", "tomas", "jiro"].includes([].concat(HANGOUTS[id].who)[0]))]; // their own stories (L-107), and what you can do with them in free time
  for (let run = 0; run < 24; run++) { Math.random = seededRandom(900 + run * 71); beginFreshCampaign({}); const seq = [];
    for (let i = 0; i < 500 && state.scene !== "ending_check" && !state.flags.list_chart; i++) { seq.push(state.scene); let open = value(scenes[state.scene].choices).filter(choiceIsOpen); if (!open.length) break;
      const stay = open.filter(c => c.text !== SPINE_LEAVE && !/^(left_|act2_leave)/.test(c.next || "")); if (stay.length) open = stay; makeChoice(open[Math.floor(Math.random() * open.length)]); }
    r.runs.push({ men: seq.filter(id => MEN.includes(id)).length, sofa: seq.indexOf("sofa"), ring: seq.indexOf("crisis"), night: seq.includes("sofa_new"), all: ["elias", "tomas", "jiro"].every(isAlive) && !hisShut("elias"), chart: !!state.flags.list_chart }); }
  return r;
})())`, 100000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.places, { early: [true, false, false, false], first: [true, true, false, false, false, false], out: [true, false, false, false, true] });
assert.deepEqual(out.second, [true, false, false, false]);
const NAME = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const row of out.rows) {
  assert.ok(existsSync(resolve(ROOT, row.src)), row.src);
  assert.doesNotMatch(row.all + row.end + row.remains.join(""), /undefined|NaN|\[object|—|\bboys\b|\blads\b|the men\b/, row.name);
  assert.ok(row.words[0] <= 85 && row.words[1] <= 42 && row.words[2] <= 7, `${row.name}: long, ${row.words}`);
  assert.doesNotMatch(row.all, / {2}|\n{3}/, `${row.name}: a gap in the text`);
  for (const who of row.dead) assert.doesNotMatch(row.all, new RegExp(`\\b(says|said) ${NAME[who]}\\b|\\b${NAME[who]} (says|said|looks|moves|comes|leans|lies|puts)\\b`), `${row.name}: ${who} is dead`);
  if (row.id !== "sofa_out") for (const who of ["tomas", "jiro"].filter(w => !row.here.includes(w))) assert.doesNotMatch(row.all, new RegExp(NAME[who]), `${row.name}: ${who} isn't aboard`);
  if (row.id === "sofa_out") assert.ok(row.end.length > 20 && /legs/.test(row.remains[0]), row.name);
  else { assert.equal(row.end, "", row.name); assert.match(row.remains[0], /checkpoint/, `${row.name}: the secret is still his`); }
}
const answers = new Set(out.rows.map(row => row.answer));
for (const [key, all] of Object.entries({ sofa: "push sat saw", sofa_new: "slept asked pass sat ruler cups", sofa_end: "stuck room legs" })) for (const value of all.split(" ")) assert.ok(answers.has(`${key}=${value}`), `${key}=${value} can't be given`);
assert.equal(out.silent, "", "nothing about a sofa in a run without one");

for (const run of out.runs) if (run.ring > 0) assert.ok(run.sofa > 0 && run.sofa < run.ring, "the sofa comes before the ring breaks");
const whole = out.runs.filter(run => run.all && run.chart), mean = whole.reduce((sum, run) => sum + run.men, 0) / whole.length;
assert.ok(whole.length >= 8, `${whole.length} runs with all three`);
assert.ok(whole.every(run => run.men >= 4), JSON.stringify(whole));
assert.ok(whole.filter(run => !run.night).length <= 1, JSON.stringify(whole)); // Mira's dose and the long middle can take both of its places, about once in twenty runs
assert.ok(mean >= 6.5, `${mean} screens with the men before the map`);
console.log(`Men early: ${out.rows.length} answers; ${whole.length} whole runs, ${mean.toFixed(1)} screens with the men before Sela's map.`);
