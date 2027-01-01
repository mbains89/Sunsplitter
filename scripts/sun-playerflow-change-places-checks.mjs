#!/usr/bin/env node
// SUN-CHANGE-PLACES-01 (change_places, src/scenes-26.js): in every third run the two sides at supper can be told to argue for each other.
//   1. it stands in the place of having it out, in that run only, at a price of its own, and only while Lena and Elias are both alive;
//   2. its three answers are good saves, kill nobody, and are each remembered before the last order and in an ending;
//   3. nobody dead is in any of it, and the line about the side you took isn't said as well.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], words = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, list = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const begin = (round = 3, gone = []) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { round: String(round), telling: round === 2 ? "a" : "b", vault_sacrifice: "living", junctionChoice: "none" }); state.crisisPath = "breath"; Object.assign(state, { integrity: 60, cohesion: 60, supplies: 60 }); for (const who of gone) kill(who, "test"); };
  const has = () => list("faction_split").some(c => c.next === "change_places"), plain = () => list("faction_split").some(c => c.next === "reckon_public" && !c.flag.side);
  for (const [name, set] of [["round 1", () => begin(1)], ["round 2", () => begin(2)], ["no big orders", () => { begin(); delete state.flags.orders; }], ["no Lena", () => begin(3, ["lena"])], ["no Elias", () => begin(3, ["elias"])]]) { set(); if (has() || !plain()) wrong.push(name); }
  begin(); if (!has() || plain()) wrong.push("a third run");
  const pick = () => weighedChoices("faction_split", list("faction_split")).find(c => c.next === "change_places");
  if (JSON.stringify([pick().effects.integrity, pick().effects.cohesion, pick().effects.supplies]) !== "[-2,12,-6]" || !choiceIsOpen(pick())) wrong.push("its price " + JSON.stringify(pick().effects));
  const ends = new Set(), last = new Set();
  for (let i = 0; i < 3; i++) { begin(); state.scene = "faction_split"; const dead = state.dead.join(); makeChoice(pick()); cancelCinematic(); if (state.scene !== "change_places") wrong.push("went to " + state.scene);
    makeChoice(list("change_places")[i]); cancelCinematic(); const won = state.flags.swap; if (!["elias", "lena", "none"].includes(won) || state.flags.reckon !== "public" || state.dead.join() !== dead || !validImportedSnapshot(snapshotState())) wrong.push(won + ": its save, or a death");
    if ({ elias: "room", lena: "vault" }[won] !== state.flags.side) wrong.push(won + ": side " + state.flags.side);
    const line = swapEndingLine(true); if (!line || !buildShipAfterText().includes(line)) wrong.push(won + ": not in the ending"); ends.add(line);
    const said = ["swap", "side"].filter(key => smallDue(key, "final_choice")); if (said.join() !== "swap") wrong.push(won + ": before the last order, " + said); last.add(smallLine("swap").text); }
  if (ends.size !== 3 || last.size !== 3) wrong.push("two answers come to the same");
  for (const who of ["lena", "elias", "mira"]) { begin(3, [who]); if (words("change_places").includes(crew[who].first) || list("change_places").some(c => c.text.includes(crew[who].first))) { if (who !== "mira" || words("change_places").includes("Mira")) wrong.push(who + " is dead, and there"); }
    for (const swap of ["elias", "lena", "none"]) { state.flags.swap = swap; if (swapEndingLine(true).includes(crew[who].first)) wrong.push(who + " is dead, and in the ending"); } }
  return wrong; })())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SUN-CHANGE-PLACES PASS: every third run, in the place of having it out, with three ways to end it that are remembered");
