#!/usr/bin/env node
// Things that an order spent, moved or let die, and what is still said about them. Drives the real scripts.
// - With the garden gone into the air, nobody talks to the plants, and nobody has a leaf in their hair.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./check-helpers.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], is = (at, ok) => { if (!ok) errors.push(at); }, text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  const start = (flags = {}) => { cancelCinematic(); Math.random = seededRandom(7); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 60 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1", telling: "a", vault_sacrifice: "living" }, flags); };

  // The garden.
  for (const breath_answer of ["garden", "racks"]) {
    const dead = breath_answer === "garden"; state.crisisPath = "breath";
    start({ breath_answer, reckon: "suppress" }); is("talking to the plants, " + breath_answer, text("reckon_suppress").includes("talks to the plants") === !dead);
    start({ breath_answer, round: "2", vault_sacrifice: "behind", behind: "garden" }); is("a bean leaf, " + breath_answer, text("faction_split").includes("bean leaf") === !dead);
  }
  return errors;
})())`));
assert.deepEqual(errors, []);
console.log("seams, mystery: ok");
