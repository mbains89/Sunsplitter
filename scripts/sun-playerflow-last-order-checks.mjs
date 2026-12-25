// SUN-LAST-ORDER-01 — each of the four last orders is carried out in a moment of its own. Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. every order that ends in one of the five endings without a route meets it once, on every roster, and then that ending's
//      own last scene; the three endings with a route, an old save past it, and a failed turn never do;
//   2. no answer has an effect or a price, and the ending is the one that was ahead;
//   3. nobody dead or missing is named or speaks, and nothing is addressed to a crowd when two or one are left;
//   4. the four orders read nothing like each other, and each answer is told in the ending, once;
//   5. a save in the middle of it comes back to it, and a value that isn't on the list, or belongs to another order, is dropped.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], ENTRY = { hold: "landfall_window", comfort: "circle_count", endure: "circle_count", transmission: "last_warm", turn: "turn_count" };
  const RUNS = {
    "The Living Ship": { survivors: 8, cohesion: 60, integrity: 60, embryos: 62, flags: { vault_sacrifice: "living" } },
    "Still Burning": { survivors: 8, cohesion: 70, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future", reckon: "memory" } },
    "The Quiet Ship": { survivors: 4, cohesion: 60, integrity: 60, embryos: 70, flags: { vault_sacrifice: "future" } },
    "Fracture": { survivors: 7, cohesion: 20, integrity: 60, embryos: 70, flags: { vault_sacrifice: "future" } },
    "Fracture obeys": { survivors: 7, cohesion: 60, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future", reckon: "suppress" } },
    "The Long Dark": { survivors: 7, cohesion: 42, integrity: 60, embryos: 60, flags: { vault_sacrifice: "split", reckon: "truth" } },
    "Landfall": { survivors: 8, cohesion: 80, integrity: 70, embryos: 80, flags: { vault_sacrifice: "future", reckon: "public" } },
    "The Way Back": { survivors: 8, cohesion: 60, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future" } }
  };
  const begin = (name, final, dead = [], flags = {}) => {
    cancelCinematic(); resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true;
    kill("rourke", "test"); for (const k of dead) kill(k, "test");
    const { flags: own, ...stats } = RUNS[name]; Object.assign(state, stats, { supplies: 60 }); if (name === "The Quiet Ship") state.survivors = Math.max(1, Math.min(4, 9 - dead.length));
    Object.assign(state.flags, { crisis: "cut", sun_doctrine: "silent" }, own, flags, { final });
  };
  const go = id => { showScene(id); return state.scene; }, el = id => document.getElementById(id).textContent;
  const screen = () => String(document.getElementById("story").innerHTML).replace(/<[^>]*>/g, "\\n");
  const named = (text, dead) => dead.filter(k => new RegExp("\\\\b" + crewFirstName(k) + "\\\\b").test(text));
  const stats = () => JSON.stringify([state.integrity, state.supplies, state.cohesion, state.embryos, state.survivors, state.dead, state.affinity, state.trust]);
  const r = { missed: [], routes: [], bad: [], names: [], moved: [], told: [], crowd: [], texts: {}, endings: {}, screens: 0, long: 0 };
  const CROWD = /[Yy]ou all|they're all|[Ss]omebody|People|Nobody (says|was|else)|everybody was/;
  const rosters = [[], ...ALL.map(k => [k]), ["elias", "jiro", "mira"], ["lena", "tomas", "sela", "vess"], ...ALL.map(k => ALL.filter(one => one !== k)), ALL];
  for (const name of Object.keys(RUNS).slice(0, 6)) for (const final of ["hold", "comfort", "endure", "transmission"]) for (const dead of rosters) for (const extra of [{}, { farewell: "lamps" }]) {
    if (dead.length > 6 && name !== "The Quiet Ship") continue;
    const title = name.replace(" obeys", ""), at = [name, final, dead.length > 6 ? "only " + ALL.filter(k => !dead.includes(k)) : dead.join()].join(" / ");
    begin(name, final, dead, extra); if (go(ENTRY[final]) !== "order_out") { r.missed.push([at, state.scene]); continue; }
    const text = screen(); r.screens++; r.long = Math.max(r.long, text.split(/\\s+/).length); (r.texts[final] ??= {})[text] = 1;
    const count = scenes.order_out.choices.length; if (count !== 3 && !(count === 2 && dead.length === 8 && final === "hold")) r.bad.push([at, count]);
    for (let i = 0; i < count; i++) {
      begin(name, final, dead, extra); go(ENTRY[final]); const c = scenes.order_out.choices[i], before = stats();
      if (c.effects || c.affinity || c.trust || c.lean || c.requires) r.moved.push([at, c.text]);
      const said = [text, c.text, ...c.reply].join("\\n"); makeChoice(c);
      if (state.scene !== LAST_NIGHTS[title].scene) { r.missed.push([at, c.text, state.scene]); continue; }
      const line = orderEndingLine(); makeChoice(scenes[state.scene].choices[0]); const end = el("ending-text");
      if (el("ending-title") !== title || stats() !== before) r.moved.push([at, c.text, el("ending-title")]);
      if (!line || end.split(line).length !== 2) r.told.push([at, c.text]);
      r.names.push(...named(said + line, dead).map(k => at + " names " + k)); (r.endings[state.flags.last_order] ??= {})[line] = 1;
      if (/undefined|null|\\[object|NaN|—/.test(said + end) || /\\n\\n\\n/.test(end)) r.bad.push([at, c.text]);
      if (dead.length > 6 && CROWD.test(said + line)) r.crowd.push([at, (said + line).match(CROWD)[0]]);
    }
  }
  const at = (name, final, flags, id) => { begin(name, final, [], flags); return go(id); };
  r.routes = [at("Landfall", "hold", {}, "landfall_window"), at("The Way Back", "turn", {}, "turn_count"), at("Still Burning", "endure", { last_order: "stars" }, "circle_count"), at("Landfall", "hold", {}, "order_out")];
  begin("The Quiet Ship", "turn"); r.routes.push(go("turn_count"));
  begin("The Living Ship", "endure"); mark("sela", "spoken"); state.flags.sela_attention = "present"; r.routes.push(go("circle_count"));
  localStorage.clear(); begin("The Long Dark", "comfort"); go("circle_count"); persistSave({ silent: true }); const text = screen(); resetRunState(); loadGame(); r.save = [state.scene, screen() === text];
  makeChoice(scenes.order_out.choices[1]); const kept = JSON.parse(JSON.stringify(snapshotState())); resetRunState(); r.kept = [applySnapshot(kept), state.flags.last_order];
  state.flags.last_order = "stars"; r.other = orderEndingLine(); state.flags.last_order = "nonsense"; r.nonsense = orderEndingLine();
  begin("The Long Dark", "comfort"); r.old = [orderEndingLine(), buildFinalOrderText("comfort").includes("second blanket")];
  r.shape = Object.fromEntries(Object.entries(r.texts).map(([k, v]) => [k, Object.keys(v)])); r.endings = Object.fromEntries(Object.entries(r.endings).map(([k, v]) => [k, Object.keys(v)])); delete r.texts;
  return r;
})())`, 90_000));

if (process.argv.includes("--read")) { for (const [k, v] of Object.entries(out.shape)) for (const t of v.slice(0, 3)) console.log(`== ${k}\n${t}\n`); console.log(out.endings); }
assert.deepEqual([out.missed, out.bad, out.names, out.moved, out.told, out.crowd].map(list => list.slice(0, 5)), [[], [], [], [], [], []]);
assert.deepEqual(out.routes, ["landfall_window", "turn_count", "last_lamps", "ending_check", "last_fan", "circle_count"]);
assert.deepEqual([out.save, out.kept, out.other, out.nonsense, out.old], [["order_out", true], [true, "spoons"], "", "", ["", true]]);
assert.deepEqual(Object.keys(out.endings).sort(), ["all", "bye", "given", "left", "pocket", "roll", "said", "self", "spoons", "stars", "us", "water", "wrong"]);
for (const [final, texts] of Object.entries(out.shape)) assert.ok(texts.length >= 12, `${final} reads the same whoever is left: ${texts.length}`);
assert.ok(out.long <= 200, `${out.long} words`);
console.log(`Last-order checks passed (${out.screens} screens of at most ${out.long} words, ${Object.keys(out.endings).length} answers told in the endings).`);
