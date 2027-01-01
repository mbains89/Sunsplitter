#!/usr/bin/env node
// SUN-SEAMS-DEATHS: what is said after somebody has died, where two features meet. Drives the real scripts.
// - The ending of somebody whose partner was Lena names the one who died on her line, whoever was vented after that.
// - What Remains, and the lines with a number of people in them, go by who is left.
// - With one person left, or nobody, there aren't "people" at your door or on the ladders.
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

  // One left with you, or nobody: nobody else is in the corridors.
  const others = /\\bpeople\\b|somebody|everybody|\\bthe crew\\b/i, said = () => document.getElementById("story").innerHTML + gameplayChoiceButtons().map(btn => btn.innerHTML).join(" ");
  for (const left of [[], ["mira"]]) for (const [id, flags] of [["breath_after", { breath_word: "refused", breath_answer: "trunks" }], ["breath_after", { breath_word: "refused" }], ["custody_after", { custody_answer: "possession" }], ["cold_water"], ["warmth_music"]]) {
    if (!left.length && id === "cold_water") continue;
    start(flags, LIVING_CREW_KEYS.filter(who => !left.includes(who))); open(id);
    const words = said().replace("somebody gets burned", "").replace("somebody gets cold", "").replace("Everybody washes", "").replace("without asking anybody", "").replace("Somebody has fixed a little speaker", "").replace(left.length ? "Return to the crew" : "-", "");
    is(id + " with " + (left.join() || "nobody"), !others.test(words));
  }
  for (const line of [{ customs: "all" }, { sail: "told" }]) { start(line, LIVING_CREW_KEYS); is("the late corridor, " + Object.keys(line), !others.test(morePlacesLateLine())); }
  start({}, LIVING_CREW_KEYS); state.integrity = 30; is("nobody to go outside with", !eveningOffers().some(offer => offer.next === "outside_lock"));

  return errors;
})())`, 60_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-seams-deaths: the dead are blamed on the right order, nobody who has died keeps anything or is counted, and a ship with one left has no crowds in it");
