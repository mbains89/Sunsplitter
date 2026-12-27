// SUN-SHIP-WRITES-01 (L-083) — the ship writes back (src/scenes-129.js). Drives the real scripts through simulate.loadGame. Checks that:
//   1. it asks what it may do once its reply about Tube 3 has been answered, never before, never twice, never in an older save;
//   2. every answer pays what it says, sends the run on and survives Continue, with nothing left as well;
//   3. what comes of it stands on the run's own road after the last order, once, and has no effect on any number;
//   4. every road, by what the ship was allowed and what it was told, reads whole for every crew that can be left, names nobody
//      dead, and Sela never shortens a word;
//   5. each answer has its own line in the ending, in place of the one about Tube 3, and an older save keeps that one.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], MAY = ["small", "all", "ask"], BY = ["wait", "kane", "told"], value = v => typeof v === "function" ? v() : v;
  const clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, old = false, stats = {} } = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { crisisPath: "breath", integrity: 50, supplies: 40, cohesion: 50, scene: "act3_spine_next" }, stats);
    Object.assign(state.flags, { telling: "a", names_up: "done", farewell: "names", both: "sit_let", hour: "lena", order_by: "wait" }, flags); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : isAlive(l.who) ? l.text : "").join("\\n");
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const r = { due: {}, errors: [], rows: [], roads: {}, ends: [], effects: [] };
  const at = (name, o, to = "faction_split") => { start(o); r.due[name] = show(to) === "ship_asks"; };
  at("split", {}); at("payoff", {}, "sun_payoff"); at("elsewhere", {}, "offshift_open"); at("unanswered", { flags: { order_by: undefined } }, "sun_payoff"); at("twice", { flags: { leave_to: "all" } }); at("old", { old: true });
  const casts = [[], ["elias"], ["sela"], ["elias", "mira", "tomas"], ALL.filter(w => w !== "sela"), ALL.filter(w => w !== "elias"), ALL.filter(w => !["mira", "lena"].includes(w)), ALL];
  const add = (at, dead, text, choices) => r.rows.push({ at, dead, all: [text, ...choices.map(c => c.text + "\\n" + said(c))].join("\\n") });
  for (const dead of casts) {
    for (const order_by of BY) for (const [telling, round] of [["a", "2"], ["b", "1"], ["a", "3"]]) { start({ dead, flags: { order_by, telling, round } }); add("asks " + round + " " + order_by, dead, value(scenes.ship_asks.text), value(scenes.ship_asks.choices)); }
    for (const leave_to of MAY) for (const order_by of BY) for (const road of Object.keys(SHIP_DID)) { start({ dead, flags: { leave_to, order_by, landfall_site: order_by === "wait" ? "basin" : "shelf" } });
      const choices = shipDidChoices[road](); add([road, leave_to, order_by].join(" "), dead, shipDidText[road](), choices); r.effects.push(...choices.filter(c => c.effects || c.trust || c.affinity || c.lean).map(c => c.text));
      if (choices.map(c => c.flag).join() !== SHIP_DID[road].join()) r.errors.push(road + ": the flags are not the ones on the list");
      for (const ship_did of SHIP_DID[road]) { state.flags.ship_did = ship_did; r.ends.push({ ship_did, dead, line: replyEndingLine(), all: replyEndingLine() }); } }
    for (const leave_to of MAY) for (const id of ["final_choice", "winter_cradle", "turn_light", "circle_log"]) { start({ dead, flags: { leave_to } }); add("note " + id, dead, shipNote(id), []); }
  }
  for (const stats of [{}, { supplies: 0, cohesion: 0, integrity: 1 }]) for (let n = 0; n < 3; n++) { start({ stats }); show("sun_payoff"); saveGame(); if (!reload() || state.scene !== "ship_asks") r.errors.push("Continue lost the question");
    const c = value(scenes.ship_asks.choices)[n], was = [state.integrity, state.cohesion]; if (!canAffordEffects(c.effects)) continue; clear(); makeChoice(c);
    ["integrity", "cohesion"].forEach((k, i) => { if (state[k] !== was[i] + statChange(k, c.effects[k] || 0, was[i])) r.errors.push("paid " + k + " wrong"); });
    if (!scenes[state.scene] || state.scene === "ship_asks" || state.flags.leave_to !== MAY[n] || state.flags.lives_next !== undefined) r.errors.push("went on to " + state.scene);
    if (!reload() || state.flags.leave_to !== MAY[n]) r.errors.push("the answer is lost on Continue"); }
  // The roads: three have a scene of their own to stand in front of, and the rest stand in front of the last one.
  const LAST = { "The Quiet Ship": { survivors: 4 }, "The Long Dark": { cohesion: 5 }, other: {} };
  const roads = { ground: ["winter_cold", { final: "hold", landfall_first: "walk", winter_built: "hall" }], turn: ["turn_who", { final: "turn" }], circle: ["circle_table", { final: "comfort" }] };
  for (const [road, [id, flags]] of Object.entries(roads)) for (let n = 0; n < 3; n++) { start({ flags: { ...flags, leave_to: "all" } }); if (show(id) !== "ship_did" || shipRoadNow() !== road) { r.errors.push(road + ": went to " + state.scene); continue; }
    saveGame(); if (!reload() || state.scene !== "ship_did" || shipRoadNow() !== road) r.errors.push(road + ": Continue lost it"); const was = JSON.stringify([state.integrity, state.cohesion, state.supplies, state.embryos, state.dead]);
    clear(); makeChoice(value(scenes.ship_did.choices)[n]); if (state.scene !== id || state.flags.ship_did !== SHIP_DID[road][n]) r.errors.push(road + ": went on to " + state.scene);
    if (JSON.stringify([state.integrity, state.cohesion, state.supplies, state.embryos, state.dead]) !== was) r.errors.push(road + ": moved a number"); if (!reload() || !state.flags.ship_did) r.errors.push(road + ": lost on Continue"); }
  for (const [name, stats] of Object.entries(LAST)) { start({ stats, flags: { final: "endure", leave_to: "ask" } }); const last = lastScene(); if (last === "ending_check") { r.errors.push(name + ": no last scene"); continue; }
    r.roads[name] = [endingAhead(), show(last)]; state.flags.last_order = "stars"; r.roads[name].push(show(last), shipRoadNow()); clear(); makeChoice(value(scenes.ship_did.choices)[0]); r.roads[name].push(state.scene === (aboardNext() || last)); }
  start({ flags: { final: "turn", leave_to: undefined } }); r.off = show("turn_who");
  start({ flags: { leave_to: "all" } }); r.before = replyEndingLine();
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.effects, [], "the last order has been given: nothing after it moves a number");
assert.deepEqual(out.due, { split: true, payoff: true, elsewhere: false, unanswered: false, twice: false, old: false });
assert.equal(out.off, "turn_who"); assert.match(out.before, /^Every door on this ship waits/);
for (const [name, [ending, first, second, road, on]] of Object.entries(out.roads)) assert.deepEqual([first, second, road, on], ["order_out", "ship_did", ending === "The Quiet Ship" ? "quiet" : "draft", true], `${name}: ${ending}`);
assert.equal(out.roads["The Quiet Ship"][0], "The Quiet Ship");
for (const [round, first] of [["1", /^The light in your cabin/], ["2", /galley/], ["3", /^The ship has been writing rules/]]) assert.match(out.rows.find(row => row.at.startsWith(`asks ${round}`)).all, first, `run ${round}`);
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const { at, dead, all } of [...out.rows, ...out.ends.map(e => ({ ...e, at: `ending ${e.ship_did}` }))]) {
  assert.ok(all.trim(), `${at} without ${dead}: nothing`); assert.doesNotMatch(all, /undefined|\[object|\bNaN\b|\bnull\b|\u2014/, `${at} without ${dead}`);
  for (const who of dead) assert.ok(!all.replace(/E\. KANE/g, "").includes(NAMES[who]), `${at}: ${who} is dead`);
  if (dead.length > 6) assert.doesNotMatch(all, /everybody (has|went)|People (are|have)|Half the crew|a queue/, `${at}: a crowd, and there isn't one`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
assert.equal(new Set(out.ends.filter(e => !e.dead.length).map(e => e.ship_did)).size, 15);
if (process.argv.includes("--print")) for (const { at, dead, all } of out.rows) console.log(`\n=== ${at} without ${dead}\n${all}`);
console.log(`SUN-SHIP-WRITES PASS: ${out.rows.length} readings, ${out.ends.length} endings, five roads`);
