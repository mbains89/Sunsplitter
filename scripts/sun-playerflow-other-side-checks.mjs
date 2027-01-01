#!/usr/bin/env node
// SUN-OTHER-SIDE-01 (src/scenes-02.js): in every second run Mira's torch is behind the wall, so the ship gives the lower ring its air, and Sela cuts.
//   1. it stands in the place of cutting, in that run only, at a price of its own, on both screens where the order can be given;
//   2. its three answers are good saves, kill nobody, and are each remembered the day after and in an ending;
//   3. whoever reads how the lower ring went knows of it, and nobody dead is in any of it.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], words = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, list = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const begin = (round = 2, gone = []) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); Object.assign(state.flags, { round: String(round), telling: round === 2 ? "a" : "b" }); kill("rourke", "test");
    Object.assign(state, { integrity: 60, cohesion: 60, supplies: 60 }); for (const who of gone) kill(who, "test"); };
  const goes = id => list(id).map(c => c.next).join();
  for (const round of [1, 3]) { begin(round); if (goes("crisis").includes("other_side") || words("crisis").includes("torch is in there")) wrong.push("in round " + round); }
  begin(); delete state.flags.orders; if (goes("crisis").includes("other_side")) wrong.push("in a run without the big orders");
  for (const who of ["lena", "elias", "mira", "amara", "sela"]) { begin(2, [who]); if (goes("crisis").includes("other_side") || words("crisis").includes("torch is in there")) wrong.push("without " + who); words("other_side"); if (!list("other_side").length) wrong.push("no way on without " + who); }
  for (const from of ["crisis", "ring_channel"]) { begin(); if (goes(from).includes("cut_out") || !goes(from).includes("other_side")) wrong.push(from + ": " + goes(from));
    const c = weighedChoices(from, list(from)).find(x => x.next === "other_side"); if (c.effects.supplies !== -12 || !choiceIsOpen(c)) wrong.push(from + ": its price"); state.supplies = 11; if (choiceIsOpen(c)) wrong.push(from + ": given on a ship that can't pay"); }
  const after = new Set(), ends = new Set(), dead = s => s.dead.join();
  for (let i = 0; i < 3; i++) { begin(); state.scene = "crisis"; makeChoice(weighedChoices("crisis", list("crisis")).find(c => c.next === "other_side")); cancelCinematic(); const was = dead(state);
    if (state.scene !== "other_side") wrong.push("went to " + state.scene); makeChoice(list("other_side")[i]); cancelCinematic(); const ring = state.flags.ring;
    if (state.scene !== "aftermath" || dead(state) !== was) wrong.push(ring + ": " + state.scene + ", dead " + dead(state)); if (!validImportedSnapshot(snapshotState())) wrong.push(ring + ": a save that isn't taken");
    after.add(words("aftermath")); ends.add(ringEndingLine()); if (!ringEndingLine()) wrong.push(ring + ": no line in the ending");
    for (const who of ["lena", "elias", "mira"]) { begin(2, [who]); Object.assign(state.flags, { crisis: "lent", ring }); const name = crewFirstName(who), text = ringReturnText(); if (new RegExp("(^|\\\\n)" + name + ":|" + name + " (is the|has|and)").test(text)) wrong.push(ring + ": " + name + " is dead, and there the day after"); } }
  if (after.size !== 3 || ends.size !== 3) wrong.push("two answers come to the same");
  // Each place that reads how it went.
  const read = { past_leak: () => words("past_leak"), vault: () => words("vault_sacrifice"), book: () => bookSettledLines().join(), before: beforeLeakEnd, opinion: () => String(OPINION_REASONS.filter(([is]) => is(state.flags)).length) };
  for (const [name, get] of Object.entries(read)) { begin(); const plain = get(); state.flags.crisis = "lent"; if (get() === plain) wrong.push(name + " doesn't know of it"); }
  return wrong; })())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SUN-OTHER-SIDE PASS: every second run, in the place of cutting, with three answers that are remembered");
