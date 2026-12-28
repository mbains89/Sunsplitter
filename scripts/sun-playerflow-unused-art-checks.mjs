// SUN-UNUSED-ART-SCENES-01 (L-093) — ten good pictures that had never been shown. Drives the real scripts through simulate.loadGame. Checks that:
//   1. each of the eight swaps shows only when everybody in the picture is alive and aboard, and what was there before shows when they aren't;
//   2. the words agree with the picture;
//   3. the two new scenes come where they are due, one in a run at most, survive Continue, go on to the scene they stood in front of, and price nothing.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], r = { errors: [], pictures: {}, rows: [], places: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, telling = "a", causes = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, causes[w] || "test");
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60 }); Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling }, flags); };
  const picture = id => resolveSceneImage(id, scenes[id]);
  // scene, picture, who is in it, what it shows without them, flags
  const SWAPS = [
    ["lena_dying", "lena_star_window", ["lena"], ["observation_bridge_alt_2"]],
    ["priority_repairs", "repairs_three", ["mira", "amara", "elias"], ["corridor_variant_2", "priority_repairs"]],
    ["refuse_ring", "mira_arms_folded", ["mira"], ["corridor_variant_2", "corridor_variant_3"]],
    ["bond_elias_mending", "elias_sews_jacket", ["elias"], ["onboarding_background"]],
    ["empty_berths", "amara_berths_list", ["amara"], ["corridor_variant_2"]],
    ["act3_reckoning_pattern", "reckoning_pattern_three", ["mira", "tomas", "elias"], ["observation_bridge_alt_2"], ["lena"]],
    ["mend_mira", "mira_bunk_lamp", ["mira"], ["corridor_variant_2", "corridor_variant_3"]],
    ["water_joint", "amara_leak", ["amara"], ["corridor_variant_2", "corridor_variant_3"]],
    ["vault_count", "jiro_vault_count", ["jiro"], ["corridor_variant_2", "corridor_variant_3"]]
  ];
  for (const [id, plate, cast, without, gone = []] of SWAPS) for (const lost of [null, ...CREW]) {
    if (id === "act3_reckoning_pattern" && lost === "jiro") continue; // the scene is about looking for him: it never opens when he is dead
    start({ dead: [...new Set([...gone, lost].filter(Boolean))] }); const src = picture(id), want = !cast.includes(lost);
    r.pictures[src] = 1; if ((src === "images/" + plate + ".jpg") !== want) r.errors.push(id + " without " + lost + ": " + src);
    if (!want && !without.some(name => src === "images/" + name + ".jpg")) r.errors.push(id + " without " + lost + " falls back to " + src);
  }
  start(); r.everybody = picture("act3_reckoning_pattern"); start({ dead: ["lena", "elias"] }); r.noElias = picture("act3_reckoning_pattern");
  r.berths = [["a", "1"], ["b", "2"], ["a", "3"], ["b", "1"], ["a", "2"], ["b", "3"]].map(([telling, round]) => { start({ telling, flags: { round } }); return picture("empty_berths"); }); start({ flags: { manifest: "read" } }); r.read = picture("empty_berths");
  start({ dead: ["mira"], causes: { mira: "vented with the lower ring" } }); r.needle = [miraDiedByCommanderCall(), picture("bond_elias_mending")];
  for (const lost of [null, "mira", "amara", "sela", "elias"]) for (const first of CREW) {
    start({ dead: lost ? [lost] : [], flags: { vault_sacrifice: "living" } }); for (const w of CREW) state.trust[w] = w === first ? -80 : 60;
    const reads = handsVoters().up[0], src = picture("hands_up"), want = reads === "tomas" && !lost; r.reads = (r.reads || 0) + want;
    if ((src === "images/tomas_reads_motion.jpg") !== want) r.errors.push("hands_up, " + reads + " reads without " + lost + ": " + src);
  }
  start(); r.words = [value(scenes.lena_dying.text), value(scenes.lena_dying.choices).map(c => c.text).join(), value(scenes.refuse_ring.text), value(scenes.bond_elias_mending.text)];

  // The two scenes.
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const due = (id, from, o) => { start(o); const was = state.scene; state.scene = "crew_walk"; return LIVES_BEATS[id].cast.every(isAlive) && LIVES_BEATS[id].due(from); };
  r.places = {
    leak: due("water_joint", "vault_sacrifice"), leakRooms: due("water_joint", "rooms_plan", { flags: { rooms_stop: "1" } }), leakFirstStop: due("water_joint", "rooms_plan", { flags: { rooms_stop: "0" } }),
    leakSecond: due("water_joint", "vault_sacrifice", { telling: "b" }), leakThird: due("water_joint", "vault_sacrifice", { flags: { round: "3" } }), leakDone: due("water_joint", "vault_sacrifice", { flags: { water_joint: "held" } }), leakDead: due("water_joint", "vault_sacrifice", { dead: ["amara"] }),
    count: due("vault_count", "act3_spine_next", { telling: "b" }), countAfterLeak: due("vault_count", "act3_spine_next", { flags: { water_joint: "shut" } }), countDone: due("vault_count", "act3_spine_next", { flags: { vault_count: "asked" } }), countDead: due("vault_count", "act3_spine_next", { dead: ["jiro"] }),
    countVessLost: due("vault_count", "act3_spine_next", { dead: ["vess"] }) };
  for (const [id, from, dead] of [["water_joint", "vault_sacrifice", []], ["water_joint", "vault_sacrifice", ["mira"]], ["vault_count", "act3_spine_next", []]]) for (let n = 0; n < 3; n++) {
    const at = id + (dead.length ? ", no Mira" : "") + "/" + n; start({ dead, telling: id === "vault_count" ? "b" : "a" }); state.scene = "crew_walk";
    if (show(from) !== id) { r.errors.push(at + ": went to " + state.scene); continue; }
    const s = scenes[id], c = value(s.choices)[n]; if (!canAffordEffects(c.effects) || Object.keys(c.effects).join() !== "cohesion") r.errors.push(at + ": has a price");
    saveGame(); if (!reload() || state.scene !== id || state.flags.lives_next !== from) r.errors.push(at + ": Continue lost it");
    clear(); makeChoice(value(s.choices)[n]); if (state.scene !== from) r.errors.push(at + ": went on to " + state.scene);
    if (!reload() || state.flags[id] !== c.flag[id]) r.errors.push(at + ": the answer is lost on Continue");
    r.rows.push({ name: at, dead, all: [value(s.text), c.text, ...[].concat(c.reply).map(l => l.text || l), ordinaryRemains(id === "water_joint" ? "amara" : "jiro")].join("\\n") });
  }
  return r;
})())`));

assert.deepEqual(out.errors, []);
for (const src of Object.keys(out.pictures)) assert.ok(existsSync(resolve(ROOT, src)), src);
assert.equal(out.everybody, "images/act3_reckoning_pattern.jpg", "the picture of four stays when all four are there");
assert.equal(out.noElias, "images/observation_bridge_alt_2.jpg");
assert.deepEqual(out.berths, ["amara_berths_list", "empty_berths", "berths_manifest", "empty_berths", "amara_berths_list", "amara_berths_list"].map(n => `images/${n}.jpg`), "six runs, three pictures");
assert.notEqual(out.read, "images/amara_berths_list.jpg", "not once the list has been read");
assert.deepEqual(out.needle, [true, "images/quiet_elias.jpg"], "he doesn't sew on the night that he can't");
assert.ok(out.reads > 0, "Tomas reads at least once");
const [lena, hand, ring, jacket] = out.words;
assert.match(lena, /gives you one of them to hold/); assert.match(hand, /Keep hold of her hand/); assert.match(ring, /with her arms folded/); assert.match(jacket, /out on the table/);
assert.deepEqual(out.places, { leak: true, leakRooms: true, leakFirstStop: false, leakSecond: false, leakThird: true, leakDone: false, leakDead: false,
  count: true, countAfterLeak: false, countDone: false, countDead: false, countVessLost: true });
for (const { name, dead, all } of out.rows) {
  assert.doesNotMatch(all, /undefined|\[object|\bnull\b|\u2014/, name);
  if (dead.includes("mira")) assert.doesNotMatch(all, /Mira/, `${name}: Mira is dead`);
}
if (process.argv.includes("--print")) for (const { name, all } of out.rows) console.log(`\n=== ${name}\n${all}`);
console.log(`SUN-UNUSED-ART PASS: ten pictures, ${out.rows.length} readings`);
