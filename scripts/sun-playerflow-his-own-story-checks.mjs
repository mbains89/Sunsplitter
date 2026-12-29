// SUN-HIS-OWN-STORY-01 (L-095) — Elias, Tomas and Jiro each come and find you, twice in a run. Drives the real scripts through simulate.loadGame. Checks that:
//   1. two of the three have a story in a run, a different one sits out in each of three runs, and the third stands in for one who is dead or won't come;
//   2. each half comes where it is due, once, survives Continue, goes on to the scene it stood in front of, and costs nothing;
//   3. the second half knows what you said in the first, and has its own version when he has died, or won't sew;
//   4. nobody who is dead speaks or is spoken of as living, and no picture shows him;
//   5. each second half leaves a line for the ending and one for What Remains;
//   6. a first half takes one of the corridor's hours.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  bandStories = () => []; blueShut = () => true; // SUN-IN-ON-IT-01: its scenes have a check of their own, and stand ahead of these
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], r = { errors: [], rows: [], pictures: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, telling = "a", causes = {}, promises = {}, late = false, doors = 0 } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, causes[w] || "test"); Object.assign(state.promises, promises);
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60, scene: "crew_walk" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling, vault_sacrifice: "split", hour: "lena", water_joint: "held", list_held: "asked", list_told: "all", list_chart: "read", frame: "mine", spine_late: late, both: "both", order_by: "wait" }, flags);
    if (late) { state.crisisPath = "breath"; state.flags.breath_answer = state.flags.breath_answer || "racks"; }
    ["warmth_meal", "warmth_music", "warmth_laughter"].slice(0, doors).forEach(key => { state.flags[key] = true; }); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const due = (id, from, o) => { start(o); if (o && o.from) state.scene = o.from; return LIVES_BEATS[id].cast.every(isAlive) && !!LIVES_BEATS[id].due(from); };
  const NEEDLE = { dead: ["mira"], causes: { mira: "vented with the lower ring" } };

  r.stories = ["1", "2", "3"].map(round => { start({ flags: { round } }); return hisStories().join(); });
  r.standIn = [["elias"], ["tomas"], ["jiro"]].map(dead => ["1", "2", "3"].map(round => { start({ dead, flags: { round } }); return hisStories().join(); }).join(" / "));
  start(NEEDLE); r.needle = hisStories().join(); start({ promises: { elias: "broken" } }); r.broken = hisStories().join();
  start({ dead: ["elias"], flags: { coat: "rain" } }); r.begun = hisStories().join();

  r.places = {
    coat: due("coat_measure", "act2_spine_next"), coatNoVault: due("coat_measure", "act2_spine_next", { flags: { vault_sacrifice: undefined } }), coatOut: due("coat_measure", "act2_spine_next", { flags: { round: "2" } }),
    coatNext: due("coat_measure", "act2_spine_next", { from: "bond_elias_mending" }), coatAlarm: due("coat_measure", "act3_vault_face", { from: "act3_lethal_lena_end" }), coatDoor: [0, 1].map(doors => due("coat_measure", "act3_spine_next", { doors })),
    pot: due("pot", "act3_vault_face", { flags: { round: "3" } }), potOut: due("pot", "act3_vault_face"), potDone: due("pot", "act3_vault_face", { flags: { round: "3", pot: "kept" } }),
    gap: [0, 1].map(doors => due("jiro_gap", "act3_spine_next", { doors })), gapAlarm: due("jiro_gap", "act3_lethal_elias_order"), gapCrisis: due("jiro_gap", "act3_lethal_elias_order", { late: true }), gapNext: due("jiro_gap", "act3_spine_next", { doors: 2, from: "bond_jiro_distance" }),
    early: ["coat_done", "pot_up", "star"].map(id => due(id, "spine_late", { flags: { coat: "rain", pot: "kept", jiro_gap: "kept" } })),
    never: ["coat_done", "coat_left", "pot_up", "pot_left", "star"].map(id => due(id, "spine_late", { late: true })) };

  const read = () => { const s = scenes[state.scene]; return [value(s.text), ...value(s.choices).flatMap(c => [c.text, ...[].concat(c.reply || []).map(l => l.text || l)])].join("\\n"); };
  const walk = (name, id, from, o) => {
    start(o); show(from); if (state.scene !== id) { r.errors.push(name + ": went to " + state.scene); return; }
    const src = resolveSceneImage(id, scenes[id]); r.pictures[src] = 1; const n = value(scenes[id].choices).length, all = read();
    for (let i = 0; i < n; i++) {
      start(o); show(from); const c = value(scenes[id].choices)[i], key = Object.keys(c.flag)[0], at = name + "/" + i;
      if (Object.entries(c.effects || {}).some(([k, v]) => k !== "cohesion" || v < 0)) r.errors.push(at + ": has a price");
      saveGame(); if (!reload() || state.scene !== id) { r.errors.push(at + ": Continue lost it"); continue; }
      clear(); makeChoice(value(scenes[id].choices)[i]); if (state.scene === "jiro_gap_watch") { clear(); makeChoice(value(scenes.jiro_gap_watch.choices)[0]); }
      if (state.scene !== from) r.errors.push(at + ": went on to " + state.scene); if (state.flags.lives_next !== undefined) r.errors.push(at + ": bookmark left behind");
      if (!reload() || state.flags[key] !== c.flag[key]) r.errors.push(at + ": the answer is lost on Continue");
      if (LIVES_BEATS[id].due(from)) r.errors.push(at + ": due again");
      const half = /_end$|^star$/.test(key), who = { coat_end: "elias", pot_end: "tomas", star: "jiro" }[key];
      r.rows.push({ name: at, id, dead: o.dead || [], all, half, end: half ? hisEndingLine() : "", remains: half ? hisRemains(who) : "", answer: key + "=" + c.flag[key] });
    } };
  for (const telling of ["a", "b"]) {
    for (const before of ["", "coat"]) walk("coat_measure " + telling + before, "coat_measure", "act2_spine_next", { telling, flags: before ? { before } : {} });
    for (const dead of [[], ["amara"]]) walk("pot " + telling + dead, "pot", "act3_vault_face", { telling, dead, flags: { round: "3", coat: "rain" } });
    walk("jiro_gap " + telling, "jiro_gap", "act3_spine_next", { telling, doors: 2, flags: { coat: "rain" } });
    walk("star " + telling, "star", "aftermath_seal", { telling, late: true, flags: { jiro_gap: "kept", names_up: "ours" } });
  }
  const LATE = "aftermath_seal";
  for (const coat of ["rain", "supper", "first", "no"]) for (const dead of [[], ["lena"], ["lena", "sela"], ["lena", "sela", "vess"], CREW.filter(w => w !== "elias")]) walk("coat_done " + coat + " without " + dead, "coat_done", LATE, { late: true, dead, flags: { coat } });
  walk("coat_done needle", "coat_done", LATE, { late: true, ...NEEDLE, flags: { coat: "rain" } });
  for (const dead of [["elias"], ["elias", "mira"], CREW.filter(w => w !== "lena")]) walk("coat_left without " + dead, "coat_left", "spine_late", { late: true, dead, flags: { coat: "rain" } });
  for (const pot of ["kept", "asked", "no"]) for (const dead of [[], ["amara"]]) for (const breath_answer of ["racks", "garden"]) walk("pot_up " + pot + dead + breath_answer, "pot_up", LATE, { late: true, dead, flags: { pot, breath_answer } });
  for (const dead of [["tomas"], ["tomas", "amara"]]) for (const breath_answer of ["racks", "garden"]) walk("pot_left " + dead + breath_answer, "pot_left", LATE, { late: true, dead, flags: { pot: "kept", breath_answer } });
  for (const id of ["coat_measure", "pot", "coat_done", "pot_up", "star"]) for (const lost of CREW) { start({ dead: [lost], late: true, flags: { coat: "rain", pot: "kept" } }); const src = resolveSceneImage(id, scenes[id]);
    if (LIVES_BEATS[id].cast.includes(lost) && !/corridor|art_r2|onboarding/.test(src)) r.errors.push(id + " shows " + lost + " dead: " + src); }

  start(); const none = arcHours(); state.flags.coat = "rain"; const one = arcHours(); state.flags.pot = "kept"; r.hours = [none, one, arcHours()];
  start(); r.silent = hisEndingLine() + hisRemains("elias") + hisRemains("tomas") + hisRemains("jiro");
  start(); state.flags.vault_sacrifice = "split"; r.book = [value(scenes.offshift_jiro.text), value(scenes.offshift_jiro.choices).length];
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.stories, ["elias,jiro", "tomas,jiro", "elias,tomas"], "a different one sits out each time");
assert.deepEqual(out.standIn, ["jiro,tomas / tomas,jiro / tomas,jiro", "elias,jiro / jiro,elias / elias,jiro", "elias,tomas / tomas,elias / elias,tomas"], "the third stands in");
assert.equal(out.needle, "jiro,tomas"); assert.equal(out.broken, "jiro,tomas"); assert.equal(out.begun, "elias,jiro", "a story that has begun keeps its place");
assert.deepEqual(out.places, { coat: true, coatNoVault: false, coatOut: false, coatNext: false, coatAlarm: false, coatDoor: [false, true], pot: true, potOut: false, potDone: false, gap: [false, true], gapAlarm: true, gapCrisis: false, gapNext: false,
  early: [false, false, false], never: [false, false, false, false, false] });
for (const src of Object.keys(out.pictures)) assert.ok(existsSync(resolve(ROOT, src)), src);
const NAME = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const row of out.rows) {
  assert.doesNotMatch(row.all, /undefined|NaN|\[object|—/, row.name);
  for (const who of row.dead) assert.doesNotMatch(row.all, new RegExp(`\\b(says|said) ${NAME[who]}\\b|\\b${NAME[who]} (says|said|looks|moves)\\b`), `${row.name}: ${who} is dead`);
  if (row.half) { assert.ok(row.end.length > 20, `${row.name}: no line for the ending`); assert.ok(row.remains.length > 20, `${row.name}: nothing in What Remains`); }
}
const answers = new Set(out.rows.map(row => row.answer));
for (const want of ["coat=rain", "coat=supper", "coat=first", "coat=no", "coat_end=worn", "coat_end=shop", "coat_end=owed", "coat_end=bag", "coat_end=self", "coat_end=theirs", "coat_end=tin", "pot=kept", "pot=asked", "pot=no",
  "pot_end=safe", "pot_end=listed", "pot_end=seed", "pot_end=trays", "pot_end=shelf", "star=told", "star=far", "star=named", "jiro_gap=marked", "jiro_gap=kept", "jiro_gap=watch"]) assert.ok(answers.has(want), `${want} can't be reached`);
const text = name => out.rows.find(row => row.name.startsWith(name)).all;
assert.match(text("coat_done rain without /"), /as far as your ears/); assert.match(text("coat_done no without /"), /cut out by then/); assert.match(text("coat_done rain without /"), /nine buttons/);
assert.match(text("coat_done rain without lena/"), /The third one down was Lena's/); assert.match(text("coat_done needle"), /I can't sew it for you/); assert.doesNotMatch(text("coat_done needle"), /two ways out/);
assert.match(text("coat_measure acoat"), /cut for somebody else/); assert.match(text("pot_up keptgarden"), /isn't anything else growing/); assert.doesNotMatch(text("pot_up keptracks"), /isn't anything else growing/);
assert.match(text("jiro_gap a"), /puts his head round your hatch/);
assert.deepEqual(out.hours, [0, 1, 2]); assert.equal(out.silent, "", "a run without them says nothing");
assert.match(out.book[0], /Celestial Navigation/); assert.equal(out.book[1], 3);
console.log(`his own story: OK (${out.rows.length} walks, ${answers.size} answers, two men in every run)`);
