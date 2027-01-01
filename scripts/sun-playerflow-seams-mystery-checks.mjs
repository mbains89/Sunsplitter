#!/usr/bin/env node
// Things that an order spent, moved or let die, and what is still said about them. Drives the real scripts.
// - When everybody has moved in behind the vault, the frozen ring isn't where they all sleep, but somebody may.
// - With the garden gone into the air, nobody talks to the plants, and nobody has a leaf in their hair, and Amara doesn't sing to the beans.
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
    for (const press of ["sent", "self"]) { start({ breath_answer, press, press_who: "amara", press_how: "asked" }); state.crisisPath = "breath"; const at = text("home_amara") + scenes.home_amara.choices.map(c => JSON.stringify(c.reply)).join();
      is("an evening in the bay, " + press + ", " + breath_answer, /the beans|a leaf|all the leaves|tomatoes/.test(at) === !dead); }
  }

  // Everybody sleeps behind the vault, and one heater is left on in the ring.
  start({ round: "2", vault_sacrifice: "behind" }); is("somewhere to lie down in the ring", text("behind_vault").includes("one heater")); is("the heat through a frozen ring", !text("custody_hub").includes("where we sleep"));
  start({}); is("the heat through the ring", text("custody_hub").includes("the ring's where we sleep"));
  return errors;
})())`));
assert.deepEqual(errors, []);
console.log("seams, mystery: ok");
