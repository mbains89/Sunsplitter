// SUN-MORE-PLACES-01 (L-068): the honeymoon suite, the boat with a sail, the customs post and the door that knocks;
// SUN-MORE-PLACES-02: the beehives, the all-night diner, the old probe and the mirror.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every way through each stop goes by course_back to the vault, writes its flag, pays what it says and survives Continue;
//   2. nobody dead or never recovered is named or speaks at any of them;
//   3. every screen has a free way on, with nothing left in the stores;
//   4. the night in the suite is offered only with a living partner whose promise holds;
//   5. a run draws four of the twelve places, and never one that the run before it had;
//   6. the endings and the late corridor remember each answer, and a run that never went hears nothing.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  lateWear = () => {}; // the vault screen, which every stop leads to, wears the ship: that is sun-playerflow-tenser-numbers' to check
  const errors = [], walks = {}, HOME = "act3_vault_face"; // course_back sends a second stop on to the vault
  const STOPS = { suite: ["stop_suite", "suite_rooms", "suite_night"], sail: ["stop_sail", "sail_talk", "sail_tin"],
    customs: ["stop_customs", "customs_table", "customs_minors"], knock: ["stop_knock", "knock_answer", "knock_open"],
    hive: ["stop_hive", "hive_wall", "hive_telling"], diner: ["stop_diner", "diner_counter", "diner_close"], probe: ["stop_probe", "probe_page", "probe_answer"], mirror: ["stop_mirror", "mirror_lights"] };
  const ALL = ["elias", "mira", "lena", "amara", "sela", "tomas", "jiro", "vess"], LATE = ["tomas", "jiro", "vess"], METERS = ["supplies", "cohesion", "integrity", "embryos"];
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of o.late || []) state.recovered[w] = true;
    for (const w of o.dead || []) kill(w, "test"); Object.assign(state, { integrity: 50, supplies: 30, cohesion: 40, embryos: 60 }, o.stats);
    for (const w of o.love || []) state.romance[w] = true;
    Object.assign(state.flags, { course: "annex", course_leg: "second", course_marks: "suite-sail-customs-knock" }); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => scenes[state.scene].choices.filter(x => !x.alive || isAlive(x.alive));
  const free = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const pick = c => { const before = METERS.map(k => state[k]), from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    if (state.scene === from) { errors.push("stuck on " + from + ": " + c.text); return false; }
    METERS.forEach((k, i) => { if (state[k] !== Math.max(0, Math.min(100, before[i] + statChange(k, (c.effects || {})[k] || 0, before[i])))) errors.push(from + " paid " + k + " wrong for " + c.text); }); return true; };
  const runs = [{ late: LATE, love: ["lena", "mira", "amara", "sela"] }, { late: LATE, love: ["amara_tomas"] }, {}, { late: LATE, dead: ["mira", "lena", "amara"], love: ["mira", "lena", "amara"] },
    { dead: ["elias", "sela", "lena"] }, { dead: ["elias", "mira", "amara", "sela", "lena"], stats: { supplies: 0, integrity: 3, cohesion: 0, embryos: 0 } }];
  for (const [stop, ids] of Object.entries(STOPS)) { walks[stop] = new Set();
    for (const o of runs) { const aboard = ALL.filter(w => !(o.dead || []).includes(w) && (!LATE.includes(w) || (o.late || []).includes(w)));
      const go = trail => { start(o); show(ids[0]);
        for (const n of trail) { const from = state.scene; if (!pick(list()[n])) return; if (state.scene !== HOME) reload(from); }
        if (state.scene === HOME) { if (!state.flags[stop]) errors.push(stop + " came home without an answer"); if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(stop + " does not import"); walks[stop].add(state.flags[stop]); return; }
        if (!ids.includes(state.scene)) { errors.push("went astray to " + state.scene); return; }
        if (/undefined|\\[object|—/.test(text())) errors.push("text at " + state.scene);
        for (const w of ALL) if (!aboard.includes(w) && text().includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
        for (const c of list()) for (const line of [].concat(c.reply || [])) for (const w of ALL) if (!aboard.includes(w) && line.who !== w && !(state.scene === "hive_telling" && state.dead.includes(w)) && String(line.text || line).includes(crew[w].first)) errors.push(w + " is named in an open reply on " + state.scene);
        if (!free()) errors.push("no free way on from " + state.scene);
        list().map((c, n) => Object.entries(c.effects || {}).every(([k, v]) => state[k] + v >= 0) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); } }

  // the night
  const nights = o => { start(o); (o.broken || []).forEach(w => { state.promises[w] = "broken"; }); show("suite_rooms"); return list().filter(c => c.next === "suite_night").map(c => c.flag.suite_with).join(); };
  const offered = [nights({}), nights({ love: ["lena", "sela"] }), nights({ love: ["lena", "sela"], dead: ["lena"] }), nights({ love: ["mira"], broken: ["mira"] }), nights({ love: ["amara_tomas"] }), nights({ love: ["amara_tomas"], late: ["tomas"] })];
  start({ love: ["lena"], dead: ["lena"] }); Object.assign(state.flags, { suite: "night", suite_with: "lena" }); show("suite_night"); if (state.scene === "suite_night" || text().includes("Lena")) errors.push("a night with the dead");

  // the draw: forty new runs one after another, in memory, and then from a save
  const places = {}; let was = null;
  localStorage.clear(); resetRunState();
  for (let i = 0; i < 40; i++) {
    if (i % 3 === 2) state.flags = {}; // the page was closed: only the saved run is left to ask
    beginFreshCampaign({ persist: true, slot: 1 });
    const marks = String(state.flags.course_marks).split("-");
    if (marks.length !== 4 || new Set(marks).size !== 4 || marks.some(k => !COURSE_MARKS.includes(k))) errors.push("drew " + marks);
    if (was && marks.some(k => was.includes(k))) errors.push("run " + i + " repeats a place: " + was + " then " + marks);
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a new run does not import");
    for (const k of marks) places[k] = 1; was = marks;
  }

  // what is remembered
  const say = (flags, title, o) => { start(o); Object.assign(state.flags, flags); return [morePlacesEndingLine(title), morePlacesLateLine()]; };
  const answers = { suite: ["bath", "bar"], sail: ["told", "won", "asked", "silent"], customs: ["signed", "all", "cargo"], knock: ["stores", "shut", "open", "left"] };
  const farther = { hive: ["aboard", "honey", "told"], diner_end: ["closed", "open", "truth"], probe: ["company", "names", "battery", "stripped"], mirror: ["lit", "hull", "home", "cut"] };
  const lines = Object.entries(answers).flatMap(([k, vs]) => vs.map(v => say({ [k]: v }, "Still Burning")[0]));
  for (const [k, vs] of Object.entries(farther)) for (const v of vs) { start(); state.flags[k] = v; lines.push(fartherPlacesEndingLine("Still Burning")); }
  for (const hive_told of ["dead", "going", "quiet"]) for (const t of ["Landfall", "The Way Back"]) { start(); Object.assign(state.flags, { hive: "aboard", hive_told }); const l = fartherPlacesEndingLine(t); if (/undefined/.test(l) || l.length < 80) errors.push("bees at " + t + ": " + l); }
  start(); if (fartherPlacesEndingLine("Landfall") + fartherPlacesLateLine()) errors.push("a run that never went hears of it"); state.flags.mirror = "home"; if (!(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(fartherPlacesEndingLine("Still Burning"))) errors.push("the ending does not print the farther places");
  const night = { suite: "night", suite_with: "mira" }; lines.push(say(night, "Landfall")[0], say(night, "Landfall", { dead: ["mira"] })[0]);
  if (lines[lines.length - 1].includes("Mira")) errors.push("the ending names a dead partner");
  const titled = ["Landfall", "The Way Back", "Still Burning"].map(t => say({ sail: "won", customs: "signed", turn_stop: "vault" }, t)[0]);
  start(); Object.assign(state.flags, { knock: "stores", customs: "signed" }); const ending = (buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning"));
  return { errors: [...new Set(errors)].slice(0, 15), walks: Object.fromEntries(Object.entries(walks).map(([k, s]) => [k, [...s].sort()])), offered, places: Object.keys(places).length, lines, titled,
    printed: morePlacesEndingLine("Still Burning") !== "" && ending.includes(morePlacesEndingLine("Still Burning")),
    none: [...say({}, "Landfall"), ...say({ suite: "stripped", customs: "passed" }, "Landfall")] };
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.walks, { suite: ["bar", "bath", "night", "stripped"], sail: ["asked", "silent", "told", "won"], customs: ["all", "cargo", "passed", "signed"], knock: ["left", "open", "shut", "stores"],
  hive: ["aboard", "honey", "passed", "told"], diner: ["beans", "passed", "pie", "tab"], probe: ["battery", "company", "names", "passed", "stripped"], mirror: ["cut", "home", "hull", "lit"] });
assert.deepEqual(out.offered, ["", "lena,sela", "sela", "", "", "amara_tomas"]);
assert.equal(out.places, 12);
assert.equal(new Set(out.lines).size, out.lines.length); assert.ok(out.lines.every(Boolean));
assert.equal(new Set(out.titled).size, 3);
assert.ok(out.printed, "the ending does not print the places");
assert.deepEqual(out.none, ["", "", "", ""]);
console.log(`PASS sun-playerflow-more-places (${Object.values(out.walks).flat().length} answers at eight stops, 40 draws)`);
