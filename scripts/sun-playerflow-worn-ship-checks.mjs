#!/usr/bin/env node
// SUN-WORN-SHIP-01: The Living Ship and The Yellow Circle say what a worn-out hull is like to live on, and which order it went on (wornShipLine, src/run-dry.js).
//   1. nothing at 22 or more, the old line from 15, and under 15 and under 8 one of its own, other words in a second run; no ending moves because of it;
//   2. each order that spent the hull is named if it was given, but never the lower ring or the vault, which the endings tell already;
//   3. it stands once in each of the two endings.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const errors = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], seen = new Set();
  const start = (integrity, flags = {}) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "died with company"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state, { integrity, supplies: 50, cohesion: 80, embryos: 72 }); Object.assign(state.flags, { orders: "big", vault_sacrifice: "living", crisis: "cut", final: "endure", round: "1" }, flags); };
  for (const round of ["1", "2", "3"]) for (const at of [0, 3, 7, 8, 14, 15, 21]) {
    start(at, { round }); const line = wornShipLine(), ahead = endingAhead(); seen.add(line.replace(hullSaid(), ""));
    if (/shut for good now/.test(line) !== at >= 15 || /Part of that/.test(line)) errors.push(at + ": " + line);
    for (const text of [buildLivingShipText([], [], state.embryos, "endure"), buildYellowCircleText("living")]) if (text.split(line).length !== 2) errors.push("not once in an ending at " + at);
    state.integrity = 60; if (endingAhead() !== ahead) errors.push("the hull moved the ending at " + at); if (buildLivingShipText([], [], 72, "endure").includes("The hull is at")) errors.push("said of a whole ship");
  }
  if (seen.size !== 5) errors.push("wordings: " + seen.size);
  for (const [flag, answer, , did] of DRY_CAUSES.hull) { start(5, { [flag]: answer }); const told = !["crisis", "vault_sacrifice"].includes(flag), line = wornShipLine(); if (line.includes("you " + did) !== told) errors.push(flag + " " + answer + ": " + line); if (line.split(" ").length > 60) errors.push("too long: " + line); }
  return [...new Set(errors)]; })())`, 60_000));
assert.deepEqual(errors, []);
console.log("SUN-WORN-SHIP-01 PASS — five ways to live on a worn-out ship, each with the order that it went on, once in each of the two endings.");
