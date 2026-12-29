// SUN-HER-OWN-STORY-01 (L-097) — Mira, Amara and Vess each come and find you, twice in a run. Drives the real scripts through simulate.loadGame. Checks that:
//   1. two of the three have a story in a run, a different one sits out in each of three runs, and a partner, the dead and a broken promise give their place up;
//   2. each half comes where it is due, once, survives Continue, goes on to the scene it stood in front of, and costs nothing;
//   3. it never comes straight after a private hour, and the second half waits for two hours of the corridor or for the end of the late crisis;
//   4. nobody who is dead speaks or is spoken of as living, and no picture shows her;
//   5. each second half leaves a line for the ending and one for What Remains;
//   6. they take none of the corridor's hours, so the late alarms stay apart.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  hisStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own, and come first where both are due
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], r = { errors: [], rows: [], pictures: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, telling = "a", promises = {}, romance = [], late = false, doors = 0 } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); Object.assign(state.promises, promises); for (const w of romance) state.romance[w] = true;
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60, scene: "crew_walk" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling, vault_sacrifice: "split", hour: "lena", water_joint: "held", list_held: "asked", list_told: "all", list_chart: "read", frame: "mine", spine_late: late, both: "both", farewell: "names", order_by: "wait", close_did: "x", quarrel: "x" }, flags);
    if (late) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; }
    ["warmth_meal", "warmth_music", "warmth_laughter"].slice(0, doors).forEach(key => { state.flags[key] = true; }); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const due = (id, before, o) => { start(o); if (o && o.from) state.scene = o.from; return LIVES_BEATS[id].cast.every(isAlive) && !!LIVES_BEATS[id].due(before); };
  const stories = o => ["1", "2", "3"].map(round => { start({ ...o, flags: { ...(o || {}).flags, round } }); return herStories().join(); }).join(" / ");

  r.stories = stories();
  r.love = ["mira", "amara", "vess"].map(who => stories({ romance: [who] })); r.pair = stories({ romance: ["amara_tomas"] }); r.dead = stories({ dead: ["mira"] }); r.broken = stories({ promises: { amara: "broken" } });
  r.begun = stories({ romance: ["mira"], flags: { tune: "fast" } });
  r.places = {
    tune: due("tune", "act2_spine_next"), tuneNoVault: due("tune", "act2_spine_next", { flags: { vault_sacrifice: undefined } }), tuneOut: due("tune", "act2_spine_next", { flags: { round: "3" } }), tuneDoor: [0, 1].map(doors => due("tune", "act3_spine_next", { doors })),
    tuneNext: due("tune", "act2_spine_next", { from: "favor_mira" }), tunePrivate: due("tune", "act3_spine_next", { doors: 2, from: "pursuit_amara_sex" }), jar: due("jar", "act3_vault_face", { flags: { round: "2" } }), jarDone: due("jar", "act3_vault_face", { flags: { round: "2", jar: "boots" } }),
    words: [0, 1].map(doors => due("words", "act3_spine_next", { doors })), wordsAlarm: due("words", "act3_lethal_elias_order"), wordsCrisis: due("words", "act3_lethal_elias_order", { late: true }),
    second: [1, 2, 3].map(doors => due("hair", "act3_spine_next", { doors, flags: { tune: "fast", her_at: 1 } })), jarSecond: [2, 3].map(doors => due("jar_open", "act3_spine_next", { doors, flags: { jar: "boots", her_at: 1 } })),
    early: ["words_right", "tune_left"].map(id => due(id, "act3_spine_next", { doors: 3, flags: { words: "yours", tune: "fast", her_at: 0 } })),
    never: ["hair", "tune_left", "jar_open", "words_right"].map(id => due(id, "spine_late", { late: true })) };

  const read = () => { const s = scenes[state.scene]; return [value(s.text), ...value(s.choices).flatMap(c => [c.text, ...[].concat(c.reply || []).map(l => l.text || l)])].join("\\n"); };
  const walk = (name, id, to, o) => {
    start(o); show(to); if (state.scene !== id) { r.errors.push(name + ": went to " + state.scene); return; }
    r.pictures[resolveSceneImage(id, scenes[id])] = 1; const n = value(scenes[id].choices).length, all = read();
    for (let i = 0; i < n; i++) {
      start(o); show(to); const c = value(scenes[id].choices)[i], key = Object.keys(c.flag)[0], at = name + "/" + i;
      if (Object.entries(c.effects || {}).some(([k, v]) => k !== "cohesion" || v < 0)) r.errors.push(at + ": has a price");
      saveGame(); if (!reload() || state.scene !== id) { r.errors.push(at + ": Continue lost it"); continue; }
      clear(); makeChoice(value(scenes[id].choices)[i]);
      if (state.scene !== to) r.errors.push(at + ": went on to " + state.scene); if (state.flags.lives_next !== undefined) r.errors.push(at + ": bookmark left behind");
      if (!reload() || state.flags[key] !== c.flag[key]) r.errors.push(at + ": the answer is lost on Continue");
      if (LIVES_BEATS[id].due(to)) r.errors.push(at + ": due again");
      const half = /_end$/.test(key), who = { tune_end: "mira", jar_end: "amara", words_end: "vess" }[key];
      r.rows.push({ name: at, id, dead: o.dead || [], all, half, end: half ? herEndingLine() : "", remains: half ? herRemains(who) : "", answer: key + "=" + c.flag[key] });
    } };
  for (const telling of ["a", "b"]) for (const dead of [[], ["elias"], ["lena", "sela"]]) {
    walk("tune " + telling + dead, "tune", "act3_vault_face", { telling, dead });
    walk("jar " + telling + dead, "jar", "act3_vault_face", { telling, dead, flags: { round: "2", tune: "fast" } });
    walk("words " + telling + dead, "words", "act3_spine_next", { telling, dead, doors: 2, flags: { round: "3", jar: "boots", her_at: 9 } });
  }
  const LATE = "spine_late";
  for (const dead of [[], ["elias"], ["lena", "sela", "tomas", "jiro"]]) for (const tune of ["fast", "slow", "hum", "no"]) walk("hair " + tune + " without " + dead, "hair", LATE, { late: true, dead, flags: { tune } });
  for (const dead of [["mira"], CREW.filter(w => w !== "lena")]) walk("tune_left without " + dead, "tune_left", LATE, { late: true, dead, flags: { tune: "hum" } });
  for (const dead of [[], ["elias"], ["elias", "mira"]]) walk("jar_open without " + dead, "jar_open", LATE, { late: true, dead, flags: { jar: "boots" } });
  for (const words of ["supper", "straight", "yours"]) for (const dead of [[], ["amara"], CREW.filter(w => w !== "vess")]) walk("words_right " + words + " without " + dead, "words_right", LATE, { late: true, dead, flags: { words } });
  for (const [id, { cast }] of Object.entries(LIVES_BEATS).filter(([key]) => HER_SCENES.includes(key))) for (const lost of cast) { start({ dead: [lost], late: true }); const src = resolveSceneImage(id, scenes[id]);
    if (!/corridor_|art_r2|onboarding|berth_door/.test(src)) r.errors.push(id + " shows " + lost + " dead: " + src); }

  start(); const hours = [arcHours()]; for (const key of ["tune", "jar", "words"]) { state.flags[key] = "x"; hours.push(arcHours()); } r.hours = hours;
  start(); r.silent = herEndingLine() + ["mira", "amara", "vess"].map(herRemains).join("");
  return r;
})())`.replace("HER_SCENES", `["tune", "hair", "jar", "jar_open", "words", "words_right"]`)));

assert.deepEqual(out.errors, []);
assert.equal(out.stories, "mira,vess / amara,mira / vess,amara", "a different one sits out each time");
assert.deepEqual(out.love, ["vess,amara / amara,vess / vess,amara", "mira,vess / mira,vess / vess,mira", "mira,amara / amara,mira / amara,mira"], "a partner gives her place up");
assert.equal(out.pair, "mira,vess / mira,vess / vess,mira"); assert.equal(out.dead, "vess,amara / amara,vess / vess,amara"); assert.equal(out.broken, "mira,vess / mira,vess / vess,mira");
assert.equal(out.begun, "mira,vess / amara,mira / vess,amara", "a story that has begun keeps its place");
assert.deepEqual(out.places, { tune: true, tuneNoVault: false, tuneOut: false, tuneDoor: [false, true], tuneNext: false, tunePrivate: false, jar: true, jarDone: false, words: [false, true], wordsAlarm: true, wordsCrisis: false,
  second: [false, false, true], jarSecond: [false, true], early: [false, false], never: [false, false, false, false] });
for (const src of Object.keys(out.pictures)) assert.ok(existsSync(resolve(ROOT, src)), src);
const NAME = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const row of out.rows) {
  assert.doesNotMatch(row.all, /undefined|NaN|\[object|—/, row.name);
  for (const who of row.dead) assert.doesNotMatch(row.all, new RegExp(`\\b(says|said) ${NAME[who]}\\b|\\b${NAME[who]} (says|said|looks|moves|came)\\b`), `${row.name}: ${who} is dead`);
  if (row.half) { assert.ok(row.end.length > 20, `${row.name}: no line for the ending`); assert.ok(row.remains.length > 20, `${row.name}: nothing in What Remains`); }
}
const answers = new Set(out.rows.map(row => row.answer));
for (const want of ["tune=fast", "tune=slow", "tune=hum", "tune=no", "tune_end=nine", "tune_end=dusted", "tune_end=played", "tune_end=logged", "tune_end=wound", "jar=rules", "jar=noise", "jar=boots", "jar_end=crowd", "jar_end=elias", "jar_end=step",
  "words=supper", "words=straight", "words=yours", "words_end=known", "words_end=said", "words_end=looked"]) assert.ok(answers.has(want), `${want} can't be reached`);
const text = name => out.rows.find(row => row.name.startsWith(name)).all;
assert.match(text("jar a/"), /Elias won't look/); assert.doesNotMatch(text("jar aelias"), /Elias/); assert.match(text("jar_open without /"), /"Condensation," says Elias/); assert.doesNotMatch(text("jar_open without elias/"), /Elias/);
assert.match(text("words_right yours without /"), /Amara came past/); assert.match(text("words_right yours without amara/"), /the ship's book of names/);
assert.deepEqual(out.hours, [0, 0, 0, 0]); assert.equal(out.silent, "", "a run without them says nothing");
console.log(`her own story: OK (${out.rows.length} walks, ${answers.size} answers, two women in every run)`);
