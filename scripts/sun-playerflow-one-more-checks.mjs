// SUN-ONE-MORE-01 (L-092) — the day that somebody says it out loud (src/scenes-133.js). Drives the real scripts through simulate.loadGame. Checks that:
//   1. it comes once, after the evening of stories or before Noor, only when the Commander had Lena stock for both outcomes and somebody it could be has lived;
//   2. the picture is of whoever it is, and she's alive;
//   3. every answer survives Continue, moves no number and no ending, and has its words in the ending in place of the old line;
//   4. nobody dead speaks, Sela never shortens a word, and no run without it reads differently.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const NUMBERS = ["integrity", "cohesion", "supplies", "embryos", "survivors"], r = { errors: [], rows: [], pictures: {}, others: {}, plain: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const show = id => { clear(); showScene(id); return state.scene; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : l.text).join("\\n");
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const start = ({ land = false, title = "The Living Ship", romance = [], dead = [], risk = true, flags = {}, trust = {}, promises = {}, stats = {}, dying = false } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    for (const w of romance) { state.romance[w] = true; if (w === "vess") state.flags.vess_intimate = true; }
    Object.assign(state.trust, trust); Object.assign(state.promises, promises); if (dying) state.dying.lena = "test";
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: title === "The Long Dark" ? 45 : 60, embryos: land ? 80 : 60, survivors: Math.max(5, 9 - dead.length), scene: "final_choice" }, stats);
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", position_certain: true, last_order: "self", round: "1", telling: "b", pregnancy_risk: risk },
      land ? { final: "hold", leadership: "together", landfall_first: "walk", winter_built: "hall", winter_name: "none", winter_cold: "dig", winter_out: "stay" }
        : { final: "comfort", ...({ "The Living Ship": { vault_sacrifice: "living" }, "Still Burning": { vault_sacrifice: "future", leadership: "together" }, "The Long Dark": { vault_sacrifice: "future" } })[title],
          aboard_pass: "wave", aboard_alarm: "keep", aboard_day: "swap", aboard_birthday: "take", aboard_told: "new" }, flags); };
  const door = land => land ? "winter_cradle" : lastScene();
  const CASTS = { lena: {}, mira: {}, amara: {}, sela: {}, vess: {}, amara_tomas: {}, "lena, dying": { romance: ["lena"], dying: true }, "mira, no Lena": { romance: ["mira"], dead: ["lena"] }, "amara, no Tomas": { romance: ["amara_tomas", "amara"], dead: ["tomas"] },
    two: { romance: ["lena", "sela"], trust: { sela: 90, lena: 40 } }, all: { romance: ["lena", "mira", "amara", "sela", "vess"], trust: { vess: 95 } } };
  for (const [name, cast] of Object.entries(CASTS)) for (const place of ["land", "The Living Ship", "Still Burning", "The Long Dark"]) for (let n = 0; n < 3; n++) {
    const land = place === "land", at = [name, place, n].join("/"), o = { romance: [name], ...cast, land, title: place };
    start(o); if (!land && endingAhead() !== place) { r.errors.push(at + ": is " + endingAhead()); continue; }
    if (show(door(land)) !== "child_coming") { r.errors.push(at + ": went to " + state.scene); continue; }
    const s = scenes.child_coming, who = childWho(), text = value(s.text), c = value(s.choices)[n], before = NUMBERS.map(k => state[k]).join() + endingAhead();
    r.pictures[name] = resolveSceneImage("child_coming", s); if (!isAlive(who) || !r.pictures[name].includes("pregnancy_" + who)) r.errors.push(at + ": the picture is " + r.pictures[name]);
    saveGame(); if (!reload() || state.scene !== "child_coming" || value(s.text) !== text) r.errors.push(at + ": Continue changed it");
    clear(); makeChoice(value(s.choices)[n]); if (NUMBERS.map(k => state[k]).join() + endingAhead() !== before) r.errors.push(at + ": moved something");
    if (!reload() || state.flags.child_coming !== c.flag.child_coming) r.errors.push(at + ": lost on Continue");
    if (state.scene !== door(land)) r.errors.push(at + ": went on to " + state.scene);
    if (land) state.flags.winter_cradle = "noor"; const line = childLine(); show("ending_check");
    const ending = document.getElementById("ending-text").textContent; if (!ending.includes(line) || ending.includes(ENDING_CHILD_LINE) || line === ENDING_CHILD_LINE) r.errors.push(at + ": the ending forgets it");
    r.rows.push({ name: at, dead: o.dead || [], all: [text, c.text, said(c), line].join("\\n") });
  }
  const other = (name, o) => { start(o); r.others[name] = [show(door(o.land)), childLine() === ENDING_CHILD_LINE].join(); };
  for (const land of [false, true]) { const p = land ? "land, " : "";
    other(p + "nobody", { land }); other(p + "prevented", { land, romance: ["mira"], risk: false }); other(p + "not asked", { land, romance: ["mira"], risk: "unknown" }); other(p + "she died", { land, romance: ["mira"], dead: ["mira"] });
    other(p + "wronged", { land, romance: ["mira"], promises: { mira: "broken" } }); other(p + "Vess, not yet", { land, romance: ["vess"], flags: { vess_intimate: false } }); other(p + "done", { land, romance: ["mira"], flags: { child_coming: "nonsense" } }); }
  start({ romance: ["mira"] }); delete state.flags.aboard_told; clear(); showScene("aboard_told"); makeChoice(value(scenes.aboard_told.choices)[0]); r.after = state.scene;
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.equal(out.after, "child_coming", "it follows the evening of stories");
for (const [name, went] of Object.entries(out.others)) assert.equal(went, `${name.startsWith("land") ? "winter_cradle" : "last_warm"},true`, name);
for (const [name, src] of Object.entries(out.pictures)) assert.ok(existsSync(resolve(ROOT, src)), `${name}: ${src}`);
assert.match(out.pictures.two, /sela/); assert.match(out.pictures.all, /vess/);
const NAMES = { lena: "Lena", mira: "Mira", tomas: "Tomas" };
for (const { name, dead, all } of out.rows) {
  assert.doesNotMatch(all, /undefined|\[object|\bnull\b|\u2014/, name);
  for (const who of dead) assert.doesNotMatch(all, new RegExp(who === "lena" ? `(says|asks) Lena|Lena (goes|is|has)` : NAMES[who]), `${name}: ${who} is dead`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
if (process.argv.includes("--print")) for (const { name, all } of out.rows.filter(row => /land|Living/.test(row.name))) console.log(`\n=== ${name}\n${all}`);
console.log(`SUN-ONE-MORE PASS: ${out.rows.length} readings`);
