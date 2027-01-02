// SUN-LIFE-ABOARD-01 and 02 (L-087, L-088) — the last chapter of a run that flies on (src/scenes-132.js). Drives the real scripts through simulate.loadGame. Checks that:
//   1. it comes before the last scene of The Living Ship, Still Burning and The Long Dark, in order, and of no other ending;
//   2. an older save, a ship that holds course for a planet a few days off, and a ship with two people left, go straight to the last scene as before;
//   3. every answer survives Continue, moves no number and no ending, and has its words in the ending;
//   4. nobody dead speaks or is named, Sela never shortens a word, and whoever the Commander is with stays behind;
//   5. the planet goes by only when everybody has been told about it and the ship wasn't turned, and never after the alarm;
//   6. the evening of stories is told for each partner, for several, for somebody who has died, and for a run with nobody;
//   7. a first run has the birthday, and the evening of stories only with a partner or for one who died; a second and a third run have all of them.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], NUMBERS = ["integrity", "cohesion", "supplies", "embryos", "survivors"];
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const AHEAD = { "The Living Ship": { vault_sacrifice: "living" }, "Still Burning": { vault_sacrifice: "future", leadership: "together" }, "The Long Dark": { vault_sacrifice: "future" } };
  const start = ({ title = "The Living Ship", dead = [], old = false, round = 1, stats = {}, romance = [], flags = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    for (const w of romance) state.romance[w] = true; if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: title === "The Long Dark" ? 45 : 60, embryos: 60, scene: "final_choice" }, stats);
    Object.assign(state.flags, { final: "comfort", position_certain: true, last_order: "self", round: String(round), telling: round % 2 ? "b" : "a" }, AHEAD[title] || {}, flags); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : l.text).join("\\n");
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const r = { errors: [], rows: [], paths: {}, others: {}, stay: {}, first: {} };
  const casts = [[], ["elias"], ["sela", "jiro"], ["lena", "amara", "tomas"], ["mira", "vess", "elias"]];
  for (const title of Object.keys(AHEAD)) for (const dead of casts) for (const round of [1, 2, 3]) for (let n = 0; n < 3; n++) {
    const name = [title, dead.join("+"), round, n].join("/"); start({ title, dead, round, stats: { survivors: Math.max(5, 9 - dead.length) } });
    if (endingAhead() !== title) { r.errors.push(name + ": is " + endingAhead()); continue; }
    const path = []; show(lastScene());
    for (let i = 0; i < 5; i++) {
      const id = state.scene; if (!/^aboard_/.test(id)) break; path.push(id);
      saveGame(); const text = value(scenes[id].text); if (!reload() || state.scene !== id || value(scenes[id].text) !== text) r.errors.push(name + ": Continue changed " + id);
      const c = value(scenes[id].choices)[n], before = NUMBERS.map(k => state[k]).join(); r.rows.push({ name: name + "/" + id, dead, all: [text, c.text, said(c)].join("\\n") });
      clear(); makeChoice(c); if (NUMBERS.map(k => state[k]).join() !== before || endingAhead() !== title) r.errors.push(name + ": " + id + " moved something");
      if (!reload() || state.flags[id] !== c.flag[id]) r.errors.push(name + ": " + id + " is lost on Continue");
    }
    path.push(state.scene); r.paths[title] = r.paths[title] || []; if (!r.paths[title].includes(path.join())) r.paths[title].push(path.join());
    const line = aboardEndingLine(); r.rows.push({ name: name + "/ending", dead, all: line });
    if (line.split(". ").length < 3 || !(show("ending_check"), document.getElementById("ending-text").textContent.includes(line))) r.errors.push(name + ": the ending forgets it");
  }
  const other = (name, o, scene) => { start(o); r.others[name] = show(scene || lastScene()); };
  other("older save", { old: true }); other("three aboard", { title: "", dead: ALL.slice(3), stats: { survivors: 4, embryos: 60 } });
  other("fracture", { title: "", flags: { leadership: "watch" }, stats: { cohesion: 40 } }); other("done", { flags: { aboard_alarm: "keep", aboard_day: "swap", aboard_birthday: "take", aboard_told: "new" } });
  other("not told", { round: 2, flags: { position_certain: false } }); other("turned", { flags: { final: "turn" } }); other("past it already", { round: 2, flags: { aboard_alarm: "keep" } });
  other("first run, not told", { flags: { position_certain: false } }); other("first run, past the alarm", { flags: { aboard_alarm: "keep" } });
  for (const [name, o] of [["nobody", {}], ["a partner", { romance: ["mira"] }], ["a lost partner", { romance: ["mira"], dead: ["mira"] }]]) { start(o); state.flags.aboard_pass = "wave"; const path = []; show(lastScene()); // SUN-AFTER-LAST-ORDER-01
    for (let i = 0; i < 5 && /^aboard_/.test(state.scene); i++) { path.push(state.scene); makeChoice(value(scenes[state.scene].choices)[0]); } r.first[name] = [...path, aboardEndingLine().includes("sock")].join(); }
  other("holding course", { flags: { final: "hold" } });
  other("landing", { title: "", flags: { final: "hold", leadership: "together", landfall_first: "walk" }, stats: { embryos: 80 } }, "aboard_day");
  for (const romance of [[], ["mira"], ["sela"], ["lena", "vess"], ["amara_tomas"]]) { start({ romance }); r.stay[romance.join("+") || "nobody"] = aboardAfter().join(); }
  const evening = (name, o) => { start(o); state.flags.aboard_birthday = "take"; const s = scenes.aboard_told, text = value(s.text), c = value(s.choices);
    r.evenings[name] = c.map(x => { state.flags.aboard_told = x.flag.aboard_told; return aboardEndingLine(); }); r.rows.push({ name: "evening/" + name, dead: (o.dead || []).filter(w => w !== o.lost), all: [text, ...c.flatMap(x => [x.text, said(x)]), ...r.evenings[name]].join("\\n") }); };
  r.evenings = {}; evening("nobody", {});
  for (const w of ["lena", "mira", "amara", "sela", "vess", "amara_tomas"]) evening(w, { romance: [w] });
  evening("several", { romance: ["lena", "sela", "vess"] });
  for (const w of ["lena", "mira", "amara", "sela", "vess"]) evening("lost " + w, { romance: [w], dead: [w], lost: w });
  return r;
})())`));

assert.deepEqual(out.errors, []);
const WAY = "aboard_pass,aboard_alarm,aboard_day,aboard_birthday,aboard_told,";
const SHORT = "aboard_pass,aboard_birthday,"; // the first run of three (SUN-AFTER-LAST-ORDER-01); "elias" and the others who die here were nobody's partner
assert.deepEqual(out.first, { nobody: "aboard_birthday,false", "a partner": "aboard_birthday,aboard_told,false", "a lost partner": "aboard_birthday,aboard_told,false" });
assert.equal(out.others["first run, not told"], "aboard_birthday"); assert.equal(out.others["first run, past the alarm"], "aboard_birthday");
assert.deepEqual(out.paths, { "The Living Ship": [SHORT + "last_warm", WAY + "last_warm"], "Still Burning": [SHORT + "last_lamps", WAY + "last_lamps"], "The Long Dark": [SHORT + "last_calendar", WAY + "last_calendar"] });
assert.equal(out.others["older save"], "last_warm"); assert.equal(out.others["three aboard"], "last_fan"); assert.equal(out.others.fracture, "last_plates"); assert.equal(out.others.done, "last_warm"); assert.equal(out.others["holding course"], "last_warm");
assert.doesNotMatch(out.others.landing, /^aboard_/);
assert.equal(out.others["not told"], "aboard_alarm"); assert.notEqual(out.others.turned, "aboard_pass"); assert.equal(out.others["past it already"], "aboard_day");
assert.equal(Object.keys(out.evenings).length, 13); assert.equal(new Set(Object.values(out.evenings).map(l => l[2])).size, 13, "each evening has its own ending line");
for (const [name, lines] of Object.entries(out.evenings)) assert.equal(new Set(lines).size, 3, `${name}: three answers, three endings`);
assert.equal(out.stay.nobody, ""); assert.match(out.stay.mira, /Mira is still .*I've got/); assert.match(out.stay.sela, /I have another/); assert.match(out.stay["lena+vess"], /Lena and Vess don't/); assert.match(out.stay.amara_tomas, /Amara and Tomas don't/);
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const { name, dead, all } of out.rows) {
  assert.ok(all.trim(), `${name}: nothing`); assert.doesNotMatch(all, /undefined|\[object|\bnull\b|\u2014/, name);
  for (const who of dead) assert.ok(!all.includes(NAMES[who]), `${name}: ${who} is dead`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
if (process.argv.includes("--print")) for (const { name, all } of out.rows) console.log(`\n=== ${name}\n${all}`);
console.log(`SUN-LIFE-ABOARD PASS: ${out.rows.length} readings`);
