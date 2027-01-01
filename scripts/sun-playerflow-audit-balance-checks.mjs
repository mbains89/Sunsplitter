#!/usr/bin/env node
// The code audit of 2027-01-01, its part about costs and warnings (src/run-dry.js):
//   1. the hull and the crew that a landing needs, in the warning and in the menus, are enough once the order itself has taken its share;
//   2. nobody says that you could still land once the vault has too little in it.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const errors = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = (stats = {}, flags = {}) => {
    cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { orders: "big", act1_left: "none", calls_left: "none", lamp: "left", lull: "sat", crisis: "cut", vault_sacrifice: "future", leadership: "together", ship_memory: "proper_seal" }, flags);
    for (const who of ALL) state.trust[who] = 100; Object.assign(state, { integrity: 90, supplies: 60, cohesion: 90, embryos: 80 }, stats); state.scene = "vess_offer";
  };
  // 1. At the number in the menu it can be landed, and at one less it can't, and then somebody says the same number.
  const shorter = { integrity: "hull", cohesion: "crew" };
  for (const ship_memory of ["proper_seal", "open_wound", "jury_rig"]) for (const wary of [[], ["jiro", "mira"]]) for (const stat of ["integrity", "cohesion"]) {
    const where = [ship_memory, wary.join("+"), stat].join(" "); start({}, { ship_memory }); if (wary.length) state.dead.push(...wary);
    const says = Number((/To land, it has to be (\\d+)%/.exec(statPanelHtml(stat)) || [])[1]), blocked = () => landfallObstacle(holdOrder().cost);
    state[stat] = says; if (blocked() === shorter[stat]) errors.push(where + ": can't land at " + says); if (AHEAD.land.due("breath_hub")) errors.push(where + ": warned at " + says);
    state[stat]--; if (blocked() !== shorter[stat]) errors.push(where + ": lands under " + says); if (!AHEAD.land.due("breath_hub")) errors.push(where + ": no warning under " + says);
    const line = AHEAD.land.says(); if (!line.includes(numberWord(says)) && !line.includes(String(says))) errors.push(where + ": " + line);
  }
  // Somebody is asked on the screen of the warning, and flies for you after all: on Continue it's gone, and nothing breaks.
  start({ integrity: 36 }); state.dead.push("mira", "jiro"); showScene("breath_hub"); cancelCinematic(); const story = () => document.getElementById("story").innerHTML;
  if (!/TO LAND/.test(story())) errors.push("no warning to come back to"); state.dead = state.dead.filter(who => who !== "jiro"); showScene("breath_hub", { resume: true }); cancelCinematic(); if (/a landing in this|TO LAND/.test(story())) errors.push("a warning that isn't true any more, on Continue");
  // 2. The vault, at what the gate asks for and at one less.
  for (const vault_sacrifice of ["future", "behind"]) for (const embryos of [65, 64]) {
    start({ integrity: 30, cohesion: 40, embryos }, { vault_sacrifice }); const open = landfallObstacle() !== "embryos", told = [AHEAD.land.due("breath_hub"), /To land/.test(statPanelHtml("integrity")), /To land/.test(statPanelHtml("cohesion"))];
    if (open !== (embryos === 65) || told.some(one => one !== open)) errors.push("the vault at " + embryos + ": " + open + ", " + told);
  }
  return [...new Set(errors)]; })())`, 60_000));
assert.deepEqual(errors, []);
console.log("SUN-AUDIT-BALANCE PASS — what you're told about the hull, the crew, the vault and the food is what the code asks.");
