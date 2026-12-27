// SUN-WINTER-COUPLES-01 (L-086) — the one door and the first walk in the first winter (src/scenes-131.js). Drives the real scripts through simulate.loadGame. Checks that:
//   1. it comes when there's a partner, a partner who has died, or two of the crew who are together, and in no other landing;
//   2. a partner who was wronged isn't offered it, and a pair is never two people of whom one is with the Commander;
//   3. the walk is only for a living partner who wasn't wronged; every answer sends the run on, survives Continue, has a line in the ending and changes no number;
//   4. somebody who has died is a name on a door and nothing else, and Sela never shortens a word.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const PAIRS = { lena_elias: { lamp: "left" }, mira_jiro: { half: "told" }, sela_vess: { request: "granted" }, amara_mira: { spoon: "told" } };
  const start = ({ with: mine = [], dead = [], wronged = [], flags = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of mine) state.romance[w] = true; for (const w of wronged) state.promises[w] = "broken"; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 30, cohesion: 50, embryos: 80, scene: "winter_name" });
    Object.assign(state.flags, { final: "hold", landfall_pass: "edge", landfall_site: "shelf", landfall_first: "walk", winter_built: "hall", winter_name: "none" }, flags);
  };
  const show = id => { clear(); showScene(id); return state.scene; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : l.text).join("\\n");
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const r = { rows: [], errors: [], keys: [], went: {}, walked: {} };
  const cases = { nobody: {}, wronged: { with: ["mira"], wronged: ["mira"] }, "all five": { with: ["lena", "mira", "amara", "sela", "vess"] }, "two, one dead": { with: ["lena", "vess"], dead: ["lena"] },
    "three": { with: ["lena"], flags: { share_lena: "yes", lamp: "left" } }, "both and a pair": { with: ["amara"], flags: PAIRS.lena_elias }, "pair, his": { with: ["mira"], flags: PAIRS.mira_jiro },
    "pair, one dead": { dead: ["jiro"], flags: PAIRS.mira_jiro }, "lost and a pair": { with: ["amara"], dead: ["amara"], flags: PAIRS.sela_vess } };
  for (const who of ["lena", "mira", "amara", "sela", "vess", "amara_tomas"]) cases[who] = { with: [who] };
  for (const who of ["lena", "mira", "amara", "sela", "vess"]) cases["lost " + who] = { with: [who], dead: [who] };
  for (const [key, flags] of Object.entries(PAIRS)) cases[key] = { flags };
  for (const [name, o] of Object.entries(cases)) {
    start(o); r.went[name] = show("winter_door"); if (r.went[name] !== "winter_door") continue;
    const text = value(scenes.winter_door.text), count = value(scenes.winter_door.choices).length;
    for (let n = 0; n < count; n++) {
      start(o); show("winter_door"); saveGame(); if (!reload() || state.scene !== "winter_door") r.errors.push(name + ": Continue lost it");
      const c = value(scenes.winter_door.choices)[n], before = ["integrity", "cohesion", "supplies", "embryos", "survivors"].map(k => state[k]).join();
      clear(); makeChoice(c);
      if (state.scene !== "winter_cold") r.errors.push(name + ": went on to " + state.scene);
      if (["integrity", "cohesion", "supplies", "embryos", "survivors"].map(k => state[k]).join() !== before) r.errors.push(name + ": a number moved");
      if (!reload() || state.flags.winter_door !== c.flag.winter_door) r.errors.push(name + ": lost on Continue");
      state.flags.winter_cradle = "noor"; const line = doorEndingLine();
      if (!line || !winterEndingText().includes(line)) r.errors.push(name + ": the ending forgets " + c.flag.winter_door);
      r.keys.push(c.flag.winter_door); r.rows.push({ name, dead: o.dead || [], all: [text, c.text, said(c), doorSnowLine(), line].join("\\n") });
    }
    if (count !== 3) r.errors.push(name + ": " + count + " answers");
  }
  for (const [name, o] of Object.entries(cases)) {
    start(o); r.walked[name] = show("winter_out"); if (r.walked[name] !== "winter_out") continue;
    const text = value(scenes.winter_out.text);
    for (let n = 0; n < 3; n++) {
      start(o); show("winter_out"); saveGame(); if (!reload() || state.scene !== "winter_out") r.errors.push(name + ": Continue lost the walk");
      const c = value(scenes.winter_out.choices)[n]; clear(); makeChoice(c);
      if (state.scene !== "winter_cradle") r.errors.push(name + ": walked on to " + state.scene);
      if (!reload() || state.flags.winter_out !== c.flag.winter_out) r.errors.push(name + ": the walk is lost on Continue");
      state.flags.winter_cradle = "noor"; const line = walkEndingLine();
      if (!line || !winterEndingText().includes(line)) r.errors.push(name + ": the ending forgets the walk");
      r.rows.push({ name, walk: true, dead: o.dead || [], all: [text, c.text, said(c), line].join("\\n") });
    }
  }
  return r;
})())`));

assert.deepEqual(out.errors, []);
for (const [name, went] of Object.entries(out.went)) assert.equal(went, ["nobody", "wronged", "pair, one dead"].includes(name) ? "winter_cold" : "winter_door", name);
for (const [name, went] of Object.entries(out.walked)) assert.equal(went, /^(nobody|wronged|pair, one dead|lost .*|[a-z]+_(elias|jiro|vess|mira))$/.test(name) ? "winter_cradle" : "winter_out", name);
assert.deepEqual([...new Set(out.keys)].sort(), ["hers", "open", "ours", "theirs", "turns"]);
const NAMES = { lena: "Lena", jiro: "Jiro", mira: "Mira", amara: "Amara", sela: "Sela", vess: "Vess" };
for (const { name, dead, all } of out.rows) {
  assert.doesNotMatch(all, /undefined|\[object|\bnull\b|\u2014/, name);
  const rest = all.replace(/on [A-Z][a-z]+'s cabin/g, "");
  for (const who of dead) assert.ok(!rest.includes(NAMES[who]), `${name}: ${who} is dead`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=(?:says Sela|she says)\. )"[^"]*"/g)) if (name === "sela") assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
assert.ok(!out.rows.some(row => row.name === "pair, his" && row.all.includes("Jiro")), "a pair with the Commander's partner in it");
if (process.argv.includes("--print")) for (const { name, all } of out.rows) console.log(`\n=== ${name}\n${all}`);
console.log(`SUN-WINTER-COUPLES PASS: ${Object.keys(out.went).length} landings, ${out.rows.length} readings`);
