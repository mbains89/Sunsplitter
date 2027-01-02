#!/usr/bin/env node
// SUN-FAIR-NUMBERS-01: what only the end of a run used to tell you is said while there's time to mend it (src/run-dry.js).
//   1. each of the two warnings comes once a run, when it's true, never in an old run, and never on a screen that warns of the hull or the food;
//   2. nobody dead gives one, it's there again on Continue, and the save with it can be opened;
//   3. it says the same as the endings do: LANDING_TAKES is what landfallObstacle asks for;
//   4. the vault can be saved by a Commander whose crew has nothing left to give, for what there is.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const errors = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = ({ stats = {}, dead = [], flags = {} } = {}) => {
    cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left", lull: "sat", orders: "big" }, flags);
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 80 }, stats); for (const who of dead) kill(who, "test"); state.scene = "vess_offer";
  };
  const go = (id = "breath_hub", opts) => { showScene(id, opts); cancelCinematic(); return document.getElementById("story").innerHTML; }, told = () => state.flags.told_ahead;
  const CREW = /two crews|DO IT WITHOUT YOU/, LAND = /land on that planet|a landing in this|TO LAND/;
  const cases = [
    ["a crew that has had enough", { stats: { cohesion: 25 } }, CREW, "crew"], ["one point better", { stats: { cohesion: 26 } }, null], ["an old run", { stats: { cohesion: 5 }, flags: { orders: undefined } }, null],
    ["three of you", { stats: { cohesion: 5 }, dead: ALL.slice(3) }, null],
    ["a worn hull, and the vault", { stats: { integrity: 34 }, flags: { vault_sacrifice: "future" } }, LAND, "land"], ["the third answer", { stats: { integrity: 34 }, flags: { vault_sacrifice: "behind" } }, LAND, "land"],
    ["a tired crew, and the vault", { stats: { cohesion: 49 }, flags: { vault_sacrifice: "future" } }, LAND, "land"],
    ["fit to land", { stats: { integrity: 35, cohesion: 50 }, flags: { vault_sacrifice: "future" } }, null], ["the ring", { stats: { integrity: 30 }, flags: { vault_sacrifice: "living" } }, null],
    ["nobody left to land it", { stats: { integrity: 30 }, flags: { vault_sacrifice: "future" }, dead: ALL.slice(5) }, null], ["the airlock", { stats: { integrity: 30 }, flags: { vault_sacrifice: "future", crisis: "vent" } }, null]
  ];
  for (const [name, how, want, key] of cases) {
    start(how); const html = go(), has = CREW.test(html) ? "crew" : LAND.test(html) ? "land" : undefined;
    if (has !== key || told() !== key || want && !want.test(html)) errors.push(name + ": " + has + ", " + told());
    if (!key) continue;
    if (!want.test(go(state.scene, { resume: true }))) errors.push(name + ": gone on Continue");
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(name + ": does not import");
    if (want.test(go("faction_split"))) errors.push(name + ": said twice");
  }
  // The hull and the food come first, and one warning is enough for a screen.
  start({ stats: { integrity: 18, cohesion: 20 }, flags: { vault_sacrifice: "future" } }); const first = go(); if (!/aft hold/.test(first) || CREW.test(first) || LAND.test(first) || told()) errors.push("two warnings on one screen");
  const second = go("custody_hub"); if (!CREW.test(second) || LAND.test(second)) errors.push("the crew isn't next");
  // Nobody dead says it.
  for (const who of ["elias", "amara"]) { start({ stats: { cohesion: 20 }, dead: who === "amara" ? ["elias", "amara"] : ["elias"] }); const html = go("spine_late"); if (!CREW.test(AHEAD.crew.says()) || AHEAD.crew.says().startsWith(crewFirstName(who) + ":")) errors.push(who + " warns you, and is dead"); }
  for (const dead of [["mira"], ["mira", "jiro"]]) { start({ stats: { integrity: 30, cohesion: 40 }, dead, flags: { vault_sacrifice: "future" } }); const says = AHEAD.land.says(); if (!LAND.test(says) || dead.some(who => says.startsWith(crewFirstName(who) + ":"))) errors.push("the landing, without " + dead + ": " + says); }
  // It says what the ending asks for.
  start({ flags: { vault_sacrifice: "future", leadership: "together" } }); for (const who of ALL) state.trust[who] = 100;
  for (const stat of Object.keys(LANDING_TAKES)) { state[stat] = LANDING_TAKES[stat]; if (landfallObstacle()) errors.push("can't land at " + stat + " " + state[stat]); state[stat]--; if (!landfallObstacle()) errors.push("lands at " + stat + " " + state[stat]); state[stat] = 60;
    if (!statPanelHtml(stat).includes("To land, it has to be " + LANDING_TAKES[stat] + "%")) errors.push("the menu of " + stat); }
  state.cohesion = 40; if (!statPanelHtml("cohesion").includes("they split up")) errors.push("the menu doesn't say that they split up");
  // The vault, with a crew that has nothing left to give.
  for (const cohesion of [0, 5, 60]) { start({ stats: { cohesion } }); const list = weighedChoices("vault_sacrifice", scenes.vault_sacrifice.choices), save = list.find(c => c.flag.vault_sacrifice === "future"); if (!choiceIsOpen(save) || (save.effects.cohesion || 0) !== -Math.min(cohesion, -BIG_NUMBERS.vault_sacrifice.future[1])) errors.push("the vault at " + cohesion + ": " + JSON.stringify(save.effects)); }
  // SUN-KEPT-PROMISES-01: a button that says what the ship gets or gives up has a number, in a run that plays by the big ones.
  const KEPT = { turn_over: ["Stop hard", "Stop gently"], favor_mira: ["Open it"], dawn_loose: ["Strip it first"], tug_trunks: ["Open them"], left_crate: ["Plant them"], list_boat: ["Take the coat"], trouble_beacon: ["Pull its cell"], farewell: ["Give each", "Keep the boots"],
    circle_table: ["Open the good stores"], still_green: ["The vault", "The plate", "The food"], outside_hull: ["All nine", "The four", "The two"], trouble_drums: ["net"] };
  for (const [id, words] of Object.entries(KEPT)) { start(); const all = scenes[id].choices, list = weighedChoices(id, all); for (const word of words) { const c = list.find(c => c.text.includes(word)); if (!c || !c.effects || !(c.effects.integrity || c.effects.supplies)) errors.push(id + ": " + word + " promises, and moves nothing"); } }
  return [...new Set(errors)]; })())`, 60_000));
assert.deepEqual(errors, []);
console.log("SUN-FAIR-NUMBERS-01 PASS — the crew and the landing are each warned of once, in time, by somebody alive, and the vault is never shut to you for want of a happy crew.");
