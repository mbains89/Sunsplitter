#!/usr/bin/env node
// SUN-SEAMS-DEATHS: what is said after somebody has died, where two features meet. Drives the real scripts.
// - The ending of somebody whose partner was Lena names the one who died on her line, whoever was vented after that.
// - What Remains, and the lines with a number of people in them, go by who is left.
// - A voice that isn't a crew member's gets nobody's name from the answer to the last order.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], is = (at, ok) => { if (!ok) errors.push(at); };
  const start = (flags = {}, dead = []) => { cancelCinematic(); resetRunState(); kill("rourke", "died with company"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1", telling: "a" }, flags); for (const who of dead) kill(who, "test"); };
  const open = id => { showScene(id); cancelCinematic(); }, give = words => gameplayChoiceButtons().find(btn => btn.textContent.includes(words) || btn.innerHTML.includes(words)).onclick({ detail: 0, stopPropagation() {} });

  // Both of the promises that somebody else dies of.
  start(); state.promises.lena = state.promises.amara = "made"; state.romance.lena = true;
  open("prom_line"); give("Give the line to Lena"); state.crisisPath = "breath"; open("prom_vent"); give("Vent the pocket now");
  is("Jiro on the line, and then Vess in the pocket", state.dead.join() === "rourke,jiro,vess" && coldReason("lena").includes("let Jiro die to keep her"));

  // Who is left.
  for (const dead of [[], ["elias"]]) { start({ sun_doctrine: "scrubbed" }, dead); is("the gray paint, without " + dead, OTHER_ROADS.find(([id]) => id === "yellow_circle")[1]().includes("Elias") === !dead.length); }
  start({}, ["amara", "sela", "jiro", "lena", "vess", "tomas"]); is("two left", !/four people|Three people/.test(OWN_NOW.mira.right + OWN_NOW.mira.shout));
  start(); is("everybody here", OWN_NOW.mira.right.includes("four people") && OWN_NOW.mira.shout.includes("Three people"));

  return errors;
})())`, 60_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-seams-deaths: the dead are blamed on the right order, and nobody who has died keeps anything or is counted");
