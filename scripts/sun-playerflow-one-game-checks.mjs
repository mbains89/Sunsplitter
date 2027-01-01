#!/usr/bin/env node
// SUN-ONE-GAME-01: lines that remember something say only what this run did. Found by reading whole runs of everything merged on 2027-01-01 together. Drives the real scripts.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], flat = value => String(value).replace(/\\s+/g, " "), is = (at, ok) => { if (!ok) errors.push(at); };
  let seed = 7; const start = (flags = {}, dead = []) => { cancelCinematic(); Math.random = seededRandom(seed++); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 80 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1", telling: "a", vault_sacrifice: "living" }, flags); for (const who of dead) kill(who, "test"); };
  const remains = () => flat(JSON.stringify(crewEpilogues())), text = id => flat(typeof scenes[id].text === "function" ? scenes[id].text() : scenes[id].text);

  // What Remains.
  for (const custody_answer of ["possession", "thawed", "severed", "shared"]) { start({ vault_sacrifice: "future", custody_answer }); state.crisisPath = "custody"; is("the heat through the ring: " + custody_answer, remains().includes("sent the heat through the ring to save the vault") === (custody_answer === "possession")); }
  for (const lamp of ["left", "watch", "apart"]) { start({ lamp }); is("the lamp: " + lamp, remains().includes("the lamp in medbay was out by ten") === (lamp === "apart")); }
  for (const lamp of ["asked", "carried", "told"]) { start({ lamp }); is("the pocket: " + lamp, !remains().includes("laundry have the credit")); }
  start({ night_elias: "mine" }, ["elias"]); is("you do the doors yourself", !remains().includes("Nobody counts the doors")); start({}, ["elias"]); is("nobody does the doors", remains().includes("Nobody counts the doors"));

  // Who stood by you: not whoever asked for your keys.
  for (const file of [undefined, "owned"]) { start(file ? { file } : {}); for (const who of ["elias", "mira", "vess"]) state.trust[who] = 95; is("Elias, and the file " + file, / Elias|^Elias/.test(opinionEndingLine().split(" stood by you")[0]) === !file || /Every one of them/.test(opinionEndingLine())); }

  // Words that were said, and words that weren't.
  for (const others of ["", "hiding", "half"]) { start({ list_read: "way", others }); is("Sela's card: " + others, (SMALL_ANSWERS.card.value() === "way") === !others); }
  for (const tug of ["berthed", "shelved"]) { start(tug === "berthed" ? { tug } : { tug_end: tug }); is("the ship waits for 339: " + tug, shipStillWaits() === "339"); }
  start(); is("and for 341 before that", shipStillWaits() === "341");

  // The baths and the mirror, with everybody aboard, with one, and with nobody.
  const rest = LIVING_CREW_KEYS.filter(who => who !== "lena");
  for (const [dead, want] of [[[], "everybody goes"], [rest, "the two of you go"], [LIVING_CREW_KEYS, "You bring a blanket. You lie down"]]) { start({}, dead); is("the baths, " + dead.length + " dead", text("breath_bath").includes(want)); }

  // SUN-ONE-GAME-02: nothing is said twice on one screen.
  const twice = words => { const all = String(words).split("\\n\\n").map(line => line.trim()).filter(Boolean); return all.length !== new Set(all).size; };
  for (const telling of ["a", "b"]) for (const vault_sacrifice of ["future", "living", "split"]) for (const signal of ["", "chase", "ignore"]) for (const dead of [[], ["jiro"], ["jiro", "amara", "lena"], ["jiro", "amara", "sela", "lena", "elias"]]) {
    start({ telling, vault_sacrifice, signal, crisis: dead.includes("amara") ? "vent" : "cut" }, dead); delete state.recovered.tomas; is("the garden astern, " + [telling, vault_sacrifice, signal, dead.length], !twice(scenes.act2_tether_sighting.text)); }
  start(); is("Elias's suit, told at supper", !twice(SECRETS.elias.told.reply()));
  return errors;
})())`, 60_000));
assert.deepEqual(errors, [], errors.join("\n"));
console.log("PASS sun-playerflow-one-game: what is remembered, in scenes, in the endings and on the page after a run, is what this run did");
