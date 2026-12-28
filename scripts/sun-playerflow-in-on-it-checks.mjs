// SUN-IN-ON-IT-01 (L-099) — the Commander, Elias, Tomas and Jiro do something stupid together, twice in a run, and Vess has a game for two. Drives the
// real scripts through simulate.loadGame. Checks that:
//   1. two of the three are in a run, a different one sits out in each of three runs, and it takes two of the men (and Mira, for the tap);
//   2. each part comes where it is due, once, survives Continue, goes on to the scene it stood in front of, and costs nothing;
//   3. the later part knows what happened in the first, and has its own version when one of them has died;
//   4. nobody who is dead or isn't there speaks or is spoken of as living, and no picture shows him;
//   5. each story leaves a line for the ending and one for What Remains;
//   6. a second half lets the story it stood in front of have its turn, one after the other;
//   7. a first half takes one of the corridor's hours, but only once two of the late alarms have been, and the laughter behind a door gives way to it.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  hisStories = () => []; herStories = () => []; // their scenes have checks of their own, and come first where both are due
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], r = { errors: [], rows: [], pictures: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, telling = "a", promises = {}, romance = [], late = false, doors = 0 } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); Object.assign(state.promises, promises); for (const w of romance) state.romance[w] = true; state.dying = { lena: !dead.includes("lena") };
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60, scene: "crew_walk" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling, months: "watch", vault_sacrifice: "split", hour: "lena", water_joint: "held", vault_count: "asked", list_held: "asked", list_told: "all", list_chart: "read", frame: "mine", spine_late: late, both: "both", farewell: "names", order_by: "wait", close_did: "x", quarrel: "x", star: "told", blue: "blue", blue_end: "move" }, flags);
    if (late) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; }
    ["warmth_meal", "warmth_music", "warmth_laughter"].slice(0, doors).forEach(key => { state.flags[key] = true; }); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const due = (id, before, o) => { start(o); if (o && o.from) state.scene = o.from; return LIVES_BEATS[id].cast.every(isAlive) && !!LIVES_BEATS[id].due(before); };
  const stories = o => ["1", "2", "3"].map(round => { start({ ...o, flags: { ...(o || {}).flags, round } }); return bandStories().join(); }).join(" / ");

  r.stories = stories(); r.without = Object.fromEntries(["mira", "elias", "tomas", "jiro"].map(who => [who, stories({ dead: [who] })]));
  r.pair = stories({ dead: ["elias", "tomas"] }); r.broken = stories({ promises: { elias: "broken" } }); r.begun = stories({ dead: ["elias"], flags: { rob: "feet" } });
  const NEW = { blue: undefined, blue_end: undefined }, LENA = "act3_lethal_lena_clock", DOOR = "act3_spine_next", LATE = "spine_late";
  r.places = {
    months: due("tap", LENA), noMonths: due("tap", LENA, { flags: { months: undefined } }), other: due("rob", LENA), secondRound: due("lander", LENA, { flags: { round: "2" } }),
    vault: due("tap", "act3_vault_face"), alarm: due("tap", "act3_lethal_elias_order"), done: due("tap", LENA, { flags: { tap: "door", tap_by: "elias-tomas-jiro" } }),
    second: [1, 2].map(doors => due("rob", DOOR, { doors, flags: { tap: "door", tap_by: "elias-tomas-jiro", band_at: 1 } })), secondEarly: due("rob", DOOR, { doors: 2 }),
    back: [1, 2].map(doors => due("tap_part", DOOR, { doors, flags: { tap: "door", tap_by: "elias-tomas-jiro", band_at: 0 } })), never: ["tap_part", "rob_back", "rob_left", "lander_down", "blue_log"].map(id => due(id, LATE, { late: true })),
    blue: [1, 2].map(doors => due("blue", DOOR, { doors, flags: NEW })), blueLove: due("blue", DOOR, { doors: 2, romance: ["vess"], flags: NEW }), blueAlarm: due("blue", "act3_lethal_elias_order", { doors: 2, flags: NEW }) };
  start(); delete state.recovered.jiro; state.recovered.jiro = false; r.places.waits = LIVES_BEATS.tap.due(LENA);

  // Out of the long middle and straight into it, and on to Lena's alarm.
  start({ flags: { months: undefined } }); show(LENA); const seen = [state.scene];
  for (let i = 0; i < 6 && state.scene !== LENA; i++) { const c = value(scenes[state.scene].choices); clear(); makeChoice(c[c.length - 1]); seen.push(state.scene); } r.months = seen;

  const read = () => { const s = scenes[state.scene]; return [value(s.text), ...value(s.choices).flatMap(c => [c.text, ...[].concat(c.reply || []).map(l => l.text || l)])].join("\\n"); };
  const ENDS = { tap: "tap_over", rob: "rob_say", lander: "lander_how" };
  const walk = (name, id, to, o) => {
    const open = pick => { start(o); show(to); if (pick !== undefined) { clear(); makeChoice(value(scenes[id].choices)[pick]); } };
    open(); if (state.scene !== id) { r.errors.push(name + ": went to " + state.scene); return; }
    const picks = ENDS[id] ? value(scenes[id].choices).map((c, i) => i) : [undefined];
    if (ENDS[id]) { r.pictures[resolveSceneImage(id, scenes[id])] = 1; const all = read(); value(scenes[id].choices).forEach(c => r.rows.push({ name, id, dead: o.dead || [], away: o.away || [], all, answer: id + "=" + c.flag[id] })); }
    for (const pick of picks) {
      open(pick); const at2 = state.scene, n = value(scenes[at2].choices).length, all = read(); r.pictures[resolveSceneImage(at2, scenes[at2])] = 1;
      if (ENDS[id] && at2 === id) { r.errors.push(name + ": stuck"); continue; }
      for (let i = 0; i < n; i++) {
        open(pick); const c = value(scenes[at2].choices)[i], key = Object.keys(c.flag)[0], at = name + "/" + (pick === undefined ? "" : pick + "/") + i;
        if (Object.entries(c.effects || {}).some(([k, v]) => k !== "cohesion" || v < 0)) r.errors.push(at + ": has a price");
        saveGame(); if (!reload() || state.scene !== at2) { r.errors.push(at + ": Continue lost it"); continue; }
        clear(); makeChoice(value(scenes[at2].choices)[i]);
        if (state.scene !== to) r.errors.push(at + ": went on to " + state.scene); if (state.flags.lives_next !== undefined) r.errors.push(at + ": bookmark left behind");
        if (!reload() || state.flags[key] !== c.flag[key]) r.errors.push(at + ": the answer is lost on Continue");
        if (LIVES_BEATS[id].due(to)) r.errors.push(at + ": due again");
        const half = /_end$/.test(key), who = { tap_end: "mira", rob_end: "elias", lander_end: "jiro", blue_end: "vess" }[key];
        r.rows.push({ name: at, id, dead: o.dead || [], away: o.away || [], all, half, end: half ? (id === "blue_log" ? blueEndingLine() : bandEndingLine("The Long Coast") + bandEndingLine("Landfall")) : "",
          remains: half ? (who === "vess" ? blueRemains(who) : bandRemains(who)) : ENDS[id] === "tap_over" ? "elias tomas jiro".split(" ").filter(w => isAlive(w)).map(bandRemains).join("") : "", answer: key + "=" + c.flag[key] });
      }
    } };
  const MEN = { all: [], elias: ["elias"], tomas: ["tomas"], jiro: ["jiro"] };
  for (const telling of ["a", "b"]) for (const lost of ["", "elias", "tomas", "jiro"]) for (const how of ["dead", "away"]) {
    if (lost !== "elias" && how === "away") continue;
    const o = how === "dead" ? { dead: MEN[lost] || [] } : { away: [lost], promises: { [lost]: "broken" } }, tag = telling + (lost ? " without " + lost + " " + how : "");
    walk("tap " + tag, "tap", LENA, { telling, ...o });
    if (lost !== "elias") walk("rob " + tag, "rob", DOOR, { telling, doors: 2, ...o, flags: { tap: "door", tap_by: "elias-tomas-jiro", band_at: 1 } });
    if (lost !== "jiro") walk("lander " + tag, "lander", LENA, { telling, ...o, flags: { round: "2" } });
  }
  const ALL = "elias-tomas-jiro", tap = { tap: "wrench", tap_over: "game", tap_by: ALL, band_at: 0 };
  for (const dead of [[], ["mira"], ["elias"], ["tomas"], ["jiro"], ["mira", "tomas"], ["elias", "tomas"], CREW.filter(w => w !== "lena")]) walk("tap_part after " + dead, "tap_part", LATE, { late: true, dead, flags: tap });
  for (const by of ["elias-tomas", "elias-jiro", "tomas-jiro"]) for (const dead of [[], ["mira"]]) walk("tap_part " + by + dead, "tap_part", LATE, { late: true, dead, flags: { ...tap, tap_by: by } });
  for (const rob of ["glue", "feet", "laces"]) {
    for (const dead of [[], ["tomas"], ["jiro"], CREW.filter(w => w !== "elias")]) walk("rob_back " + rob + " after " + dead, "rob_back", LATE, { late: true, dead, flags: { rob, rob_say: "won" } });
    for (const dead of [["elias"], CREW.filter(w => w !== "lena")]) walk("rob_left " + rob + " after " + dead, "rob_left", LATE, { late: true, dead, flags: { rob, rob_say: "won" } });
  }
  for (const dead of [[], ["elias"], ["tomas"], ["elias", "tomas"], ["vess"], CREW.filter(w => w !== "jiro")]) walk("lander_down after " + dead, "lander_down", LATE, { late: true, dead, flags: { lander: "go", lander_how: "bet", lander_by: ALL } });
  for (const telling of ["a", "b"]) walk("blue " + telling, "blue", DOOR, { telling, doors: 2, flags: { ...tap, tap_end: "on", rob: "glue", rob_end: "bed", ...NEW } });
  for (const blue of ["blue", "new", "like"]) for (const blue_late of [undefined, true]) walk("blue_log " + blue + (blue_late || ""), "blue_log", "aftermath_seal", { late: true, flags: { blue, blue_late, blue_end: undefined } });
  for (const id of ["tap", "tap_flood", "tap_part", "rob_night", "rob_left", "lander", "lander_crowd", "lander_down", "blue", "blue_log"]) for (const lost of CREW) {
    if (/^lander/.test(id) && lost !== "jiro" || /^blue/.test(id) && lost !== "vess") continue;
    start({ dead: [lost], late: true, flags: { ...tap, rob: "glue", lander: "go", lander_by: ALL } }); const src = resolveSceneImage(id, scenes[id]), shows = (PLATE_FACES[src] || (/elias/.test(src) ? ["elias"] : []));
    if (shows.includes(lost)) r.errors.push(id + " shows " + lost + " dead: " + src); }

  start({ flags: { calls_left: "elias-mira" } }); state.flags.tap = "x"; const hours = [arcHours()]; start(); for (const key of ["tap", "rob"]) { state.flags[key] = "x"; hours.push(arcHours()); } r.hours = hours;
  // A second half in the corridor lets whoever it stood in front of have a turn, and then goes on.
  start({ doors: 2, flags: { ...tap, rob: "glue", rob_end: "bed", ...NEW } }); show(DOOR); r.chain = [state.scene];
  for (let i = 0; i < 2; i++) { clear(); makeChoice(value(scenes[state.scene].choices)[0]); r.chain.push(state.scene); } r.chain.push(state.flags.lives_more === undefined);

  start({ flags: NEW }); r.silent = bandEndingLine("Landfall") + blueEndingLine() + CREW.map(bandRemains).join("") + CREW.map(blueRemains).join("");
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.equal(out.stories, "tap,rob / lander,rob / tap,lander", "a different one sits out each time");
assert.deepEqual(out.without, { mira: "rob,lander / lander,rob / lander,rob", elias: "tap,lander / lander,tap / tap,lander", tomas: "tap,rob / lander,rob / tap,lander", jiro: "tap,rob / rob,tap / tap,rob" });
assert.equal(out.pair, " /  / ", "it takes two"); assert.equal(out.broken, out.without.elias); assert.equal(out.begun, "tap,rob / lander,rob / tap,lander", "a story that has begun keeps its place");
assert.deepEqual(out.places, { months: true, noMonths: false, other: false, secondRound: true, vault: true, alarm: true, done: false, second: [false, true], secondEarly: false, back: [false, true], never: [false, false, false, false, false],
  blue: [false, true], blueLove: false, blueAlarm: true, waits: false });
assert.deepEqual(out.months.filter((id, i, all) => id !== all[i - 1]), ["long_middle", "tap", "tap_flood", "act3_lethal_lena_clock"]);
for (const src of Object.keys(out.pictures)) assert.ok(existsSync(resolve(ROOT, src)), src);
const NAME = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const FIRST = ["tap", "rob", "lander"];
for (const row of out.rows) {
  assert.doesNotMatch(row.all + (row.end || "") + (row.remains || ""), /undefined|NaN|\[object|—|\bboys\b|\blads\b|the men\b/, row.name);
  assert.doesNotMatch(row.all.replace(/\$/g, ""), / {2}|\n{3}/, `${row.name}: a gap in the text`);
  for (const who of row.dead) assert.doesNotMatch(row.all, new RegExp(`\\b(says|said) ${NAME[who]}\\b|\\b${NAME[who]} (says|said|looks|moves|comes)\\b`), `${row.name}: ${who} is dead`);
  if (FIRST.includes(row.id)) for (const who of [...row.dead, ...row.away].filter(w => w !== "mira")) assert.doesNotMatch(row.all, new RegExp(NAME[who]), `${row.name}: ${who} isn't there`);
  if (row.half) { assert.ok(row.end.length > 20, `${row.name}: no line for the ending`); assert.ok(row.remains.length > 20, `${row.name}: nothing in What Remains`); }
}
const answers = new Set(out.rows.map(row => row.answer));
const WANT = { tap: "wrench manual door bed", tap_over: "pocket told game", tap_end: "mira graph on kept elias tomas jiro", rob: "glue feet laces", rob_say: "won slow sit", rob_end: "guard bed boot pair stolen",
  lander: "go watch secret", lander_how: "shout out bet", lander_end: "like list sat", blue: "blue new like", blue_end: "manners move birthday" };
for (const [key, values] of Object.entries(WANT)) for (const one of values.split(" ")) assert.ok(answers.has(`${key}=${one}`), `${key}=${one} can't be reached`);
const text = name => out.rows.find(row => row.name.startsWith(name)).all;
assert.match(text("tap_part after /"), /I wrote DO NOT TOUCH on it/); assert.match(text("tap_part after mira/"), /NOT FROM ANYTHING/); assert.match(text("tap_part after tomas/"), /MAY NOT COME UP/);
assert.match(text("rob_left glue"), /still won't come up/); assert.match(text("lander_down after elias/"), /STILL UP/); assert.match(text("lander_down after tomas/"), /ONE LANDING/);
assert.deepEqual(out.chain, ["tap_part", "blue", "act3_spine_next", true]);
assert.deepEqual(out.hours, [0, 1, 2], "none while the late alarms are still to come"); assert.equal(out.silent, "", "a run without them says nothing");
console.log(`in on it: OK (${out.rows.length} rows, ${answers.size} answers, two of the three in every run)`);
