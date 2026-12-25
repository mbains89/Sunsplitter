#!/usr/bin/env node
// SUN-RING-VOICES-01 (L-067): the people behind the wall can be heard before the first great order (src/scenes-107.js).
//   1. offered once, in a drawn run with both of them in there, never in an older save; it costs nothing;
//   2. the three orders there have the prices, flags and exits that they have in crisis, and there is always one to give;
//   3. it survives Continue and an import; the vent scene knows, and nobody who died in it says anything on that screen;
//   4. Amara remembers it later, and nobody dead does; Sela never shortens a word.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], r = { errors, vented: {} }, ASK = "Open the channel. Talk to them first.";
  const start = ({ drawn = true, stats = {}, dead = [] } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 50, supplies: 50, cohesion: 50, embryos: 60 }, stats);
    if (drawn) Object.assign(state.flags, { act1_left: "none", calls_left: "none" }); for (const who of dead) kill(who, "test"); showScene("crisis"); cancelCinematic();
  };
  const press = text => { const c = [].concat(scenes[state.scene].choices).find(x => x.text === text); if (!c) { errors.push(state.scene + ": no " + text); return null; } makeChoice(c); cancelCinematic(); return c; };
  const words = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, " ");
  const offered = () => scenes.crisis.choices.some(c => c.text === ASK);
  start(); if (!offered()) errors.push("not offered");
  for (const who of ["amara", "sela"]) { start(); state.promises[who] = "made"; const c = scenes.crisis.choices.find(x => x.next === "ring_channel"); if (!/^Answer them/.test(c.text)) errors.push(who + " has spoken already"); makeChoice(c); if (!words().includes("You again")) errors.push("Amara doesn't know who it is"); }
  start({ drawn: false }); if (offered()) errors.push("offered in an older save");
  start({ dead: ["sela"] }); if (offered()) errors.push("offered with one of them gone");
  const plain = o => JSON.stringify([o.next, o.effects, o.flag, o.lean, o.affinity]);
  for (const id of ["cut_out", "vent", "self_risk"]) {
    start(); const was = { ...state }; press(ASK); if (state.scene !== "ring_channel") { errors.push("went to " + state.scene); continue; }
    for (const k of ["integrity", "supplies", "cohesion", "embryos"]) if (state[k] !== was[k]) errors.push("asking costs " + k);
    const raw = JSON.stringify(snapshotState()); if (!validImportedSnapshot(JSON.parse(raw))) errors.push("can't be imported");
    resetRunState(); if (!importSaveText(raw) || !resumeGame() || state.scene !== "ring_channel") errors.push("Continue"); cancelCinematic();
    if (offered()) errors.push("offered twice"); r.said = words();
    const here = scenes.ring_channel.choices.find(c => c.next === id), there = scenes.crisis.choices.find(c => c.next === id);
    if (plain(here) !== plain(there)) errors.push(id + ": not the same order"); const before = { ...state }; press(here.text);
    if (state.scene !== id) errors.push(id + ": went to " + state.scene); for (const k of ["integrity", "supplies", "cohesion"]) if (state[k] !== before[k] + (here.effects[k] || 0)) errors.push(id + " pays " + k);
    if (id === "vent") r.vented.asked = words(); else r[id] = words();
  }
  start(); press(scenes.crisis.choices.find(c => c.next === "vent").text); r.vented.plain = words();
  // The orders that can be given are the same ones on both screens, however little there is.
  const live = () => Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick).length;
  for (const stats of [{ integrity: 15, supplies: 0, cohesion: 0 }, { integrity: 1, supplies: 0, cohesion: 100 }, { integrity: 10, supplies: 6, cohesion: 17 }, {}]) {
    start({ stats }); const n = live() - 1; press(ASK); if (n < 1 || live() !== n) errors.push(n + " orders in crisis and " + live() + " here, at " + JSON.stringify(stats));
  }
  r.later = SMALL_ANSWERS.wall.lines.asked; r.who = SMALL_ANSWERS.wall.who;
  return r;
})())`, 200_000));
assert.deepEqual(out.errors, []);
assert.match(out.said, /You are allowed to say it/);
for (const [, line] of out.said.matchAll(/"([^"]*)," says Sela/g)) assert.doesNotMatch(line, /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");
assert.match(out.vented.asked, /You say it to them first/);
assert.doesNotMatch(out.vented.asked, /screaming|says (Amara|Sela|Jiro)/);
assert.match(out.vented.plain, /The screaming on the intercom/);
assert.match(out.cut_out, /That's the good noise/);
assert.match(out.self_risk, /Please hurry/);
assert.deepEqual(out.who, ["amara"]);
console.log("SUN-RING-VOICES-01 PASS — the same three orders, at the same prices, from the other end of the channel.");
