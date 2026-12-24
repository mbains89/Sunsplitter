// SUN-TURN-BACK-01 (L-066) — turning the ship around for Earth, and the eighth ending.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the order is offered in final_choice, stands beside the others, and ends the run in The Way Back;
//   2. a run too far gone to arrive never sees the route, and keeps the ending it would have had, which cites the order;
//   3. every way through pays what it says, always has a free way on, survives Continue, and cannot leave the ending's gate;
//   4. nobody dead or never aboard is named as there, and private hours are offered only where they would be welcome;
//   5. no line anywhere says what is left on Earth: the ending stops at the glass;
//   6. the memory store, the board, the ship's echoes and the read-again list all know the ending.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], walks = {}, texts = new Set(), seen = {};
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const start = (o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true;
    for (const w of o.dead || []) kill(w, o.cause || "test"); Object.assign(state, { integrity: 60, supplies: 30, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); Object.assign(state.flags, o.flags);
    for (const w of o.romance || []) { state.romance[w] = true; if (w in state.affinity) state.affinity[w] = 60; } Object.assign(state.promises, o.promises); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => scenes[state.scene].choices;
  const title = () => document.getElementById("ending-title").textContent, ending = () => document.getElementById("ending-text").textContent;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const pick = (c, at) => { const before = [state.supplies, state.cohesion, state.integrity], from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    if (state.scene === from) { errors.push(at + ": stuck on " + from + ": " + c.text); return false; }
    ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== Math.min(100, before[i] + ((c.effects || {})[k] || 0))) errors.push(at + ": " + from + " paid " + k + " wrong for " + c.text); }); return true; };
  const turn = () => list().find(c => c.flag && c.flag.final === "turn");
  const ALL = ["lena", "mira", "amara", "sela", "vess", "amara_tomas"];
  const CASES = { whole: { romance: ALL }, three: { romance: ["amara_tomas"] }, few: { dead: ["lena", "mira", "jiro", "amara"], cause: "vented with the lower ring", stats: { survivors: 5 } }, late: { dead: ["elias", "tomas", "sela"], romance: ["mira"], promises: { mira: "broken" } },
    left: { away: LATE, dead: LATE, romance: ["amara_tomas"] }, thin: { stats: { integrity: 24, supplies: 0, cohesion: 0, survivors: 5 }, flags: { vault_sacrifice: "living" } } };
  for (const [name, o] of Object.entries(CASES)) { let ends = 0;
    const go = trail => { start(o); show("final_choice"); if (!pick(turn(), name)) return;
      for (const n of trail) if (!pick(list()[n], name)) return;
      if (state.scene === "ending_check") { ends++; if (title() !== "The Way Back" || !ending().trim().endsWith("You look.")) errors.push(name + ": ended in " + title()); texts.add(ending());
        if (/undefined|null|\\[object/.test(ending())) errors.push(name + ": broken ending text"); for (const k of ["turn_why", "turn_stop", "turn_watch", "turn_last"]) (seen[k] ||= {})[state.flags[k]] = 1; return; }
      if (!state.scene.startsWith("turn_")) { errors.push(name + ": went astray to " + state.scene); return; }
      if (trail.length < 3) reload(name); const t = text(); texts.add(t);
      if (/undefined|null|\\[object/.test(t)) errors.push(name + ": broken text on " + state.scene);
      if (!wayBackAhead()) errors.push(name + ": fell out of the gate on " + state.scene);
      for (const w of CREW) if (!isAlive(w) && new RegExp(crew[w].first + " (says|has|asks|logs|tells|thinks|is (?!still out|still on))|(says|asks) " + crew[w].first).test(t)) errors.push(name + ": " + w + " is there on " + state.scene);
      if (!list().some(c => !c.requires && !Object.values(c.effects || {}).some(v => v < 0))) errors.push(name + ": no free way on from " + state.scene);
      const open = list().map((c, n) => n).filter(n => meetsRequirements(list()[n].requires || {}) && canAffordEffects(list()[n].effects || {}));
      for (const n of open) go([...trail, n]); };
    go([]); walks[name] = ends; }
  const hours = o => { start(o); state.flags.final = "turn"; show("turn_watch"); return list().filter(c => c.next === "turn_watch_hour").map(c => c.flag.turn_watch); };
  const r = { hours: [hours({ romance: ALL }), hours({ romance: ["mira", "lena"], promises: { mira: "broken" }, dead: ["lena"] }), hours({})] };
  // Too far gone to arrive: the order is honored by the ending the run already had.
  r.lost = [{ survivors: 4 }, { embryos: 20, cohesion: 20 }].map(stats => { start({ stats }); show("final_choice"); pick(turn(), "lost"); return [state.scene, title(), ending().includes("There was not enough left of her to finish the turn.")]; });
  start({ stats: { integrity: 23 } }); show("final_choice"); r.shut = meetsRequirements(turn().requires); r.exits = list().some(c => !c.requires && !c.effects);
  start(); show("final_choice"); r.orders = list().map(c => c.flag.final);
  // The stores that outlive a run.
  start(); show("final_choice"); pick(turn(), "memory"); while (state.scene !== "ending_check") pick(list().at(-1), "memory");
  const memory = shipMemoryRead(); r.memory = [memory.last.ending, memory.last.forks.final]; r.again = privateHoursRead().endings; r.again = Object.keys(r.again || {});
  r.tables = [SHIP_REMEMBERS_TITLE, SHIP_REMEMBERS_WAKE, SHIP_ECHO_LOG, MEMORY_BOARD_ENDING_TITLES, MEMORY_BOARD_NEXT].map(t => t.way_back); r.echo = SHIP_ECHO_FINAL.turn; r.count = [MEMORY_BOARD_ENDING_COUNT, Object.keys(MEMORY_BOARD_ENDING_TITLES).length, SHIP_MEMORY_ENDING_IDS.length, PRIVATE_HOURS_ENDINGS.length];
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 15), walks, seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Object.keys(v).sort()])), texts: [...texts] });
})())`, 300_000));

assert.deepEqual(out.errors, []);
for (const [name, n] of Object.entries(out.walks)) assert.ok(n >= 36, `${name}: only ${n} ways through`);
assert.deepEqual(out.seen, { turn_why: ["home", "look", "unknown"], turn_stop: ["frame", "stores", "vault"],
  turn_watch: ["amara", "amara_tomas", "lena", "listen", "mira", "sela", "vess", "walk"], turn_last: ["call", "dark", "names", "quiet"] });
assert.deepEqual(out.hours, [["lena", "mira", "amara", "sela", "vess"], [], []]);
for (const [scene, title, cited] of out.lost) assert.deepEqual([scene, title, cited], ["ending_check", "The Quiet Ship", true]);
assert.equal(out.shut, false); assert.equal(out.exits, true);
assert.deepEqual(out.orders, ["hold", "comfort", "turn", "transmission", "endure"]);
assert.deepEqual(out.memory, ["way_back", "turn"]); assert.equal(out.again.length, 1);
assert.ok(out.tables.every(Boolean) && out.echo); assert.deepEqual(out.count, [8, 8, 8, 8]);
// The ruling: nothing may say what is left. Lights, cities, fires, green, ruin or an answer on the channel, as a fact.
const told = /you (can )?see (the )?(lights?|cities|fires|smoke|ruins|clouds|green)|there are (no )?lights|a voice answers|somebody answers|nobody answers|Earth is (dead|gone|alive|still)|(alive|empty|burn(ed|ing|t)|green) down there/i;
for (const t of [...out.texts, ...out.tables, out.echo]) assert.doesNotMatch(t.replace("If there are lights, you'll see them. If there aren't, you'll see that.", ""), told);
console.log(`PASS sun-playerflow-turn-back (${Object.values(out.walks).reduce((a, b) => a + b, 0)} ways through)`);
