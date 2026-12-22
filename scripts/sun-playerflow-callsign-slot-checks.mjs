#!/usr/bin/env node
// SUN-CALLSIGN-SLOT-LEAK-01 — a run's Commander callsign, seal and oath stay with that run.
//
// applySnapshot set the three names only when the save carried them, so loading a run without them
// (Play Again starts one) after a named run kept the named run's Commander, and the next autosave
// wrote that name into the other slot. Checks, in the engine realm:
//   - loading an unnamed run after a named one leaves no callsign, seal or oath, in state or in the
//     slot after its next save, and the slot's line names nobody;
//   - loading the named run again brings its own three names back, byte for byte;
//   - Play Again keeps the finished run's Commander (SUN-PLAY-AGAIN-NAME-01), an unnamed one stays
//     unnamed, and the completed slot is not written until the new run's first order;
//   - a run that carries only a callsign keeps it and takes no seal or oath from the last run.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const game = loadGame(ROOT);
const errors = [];
const expect = (actual, wanted, label) => {
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) errors.push(`${label}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(wanted)}`);
};

game.evaluate(`globalThis.__names = source => ["commanderCallsign", "commanderSeal", "commanderOath"].map(key => source[key] || null);
globalThis.__stored = slot => __names(JSON.parse(localStorage.getItem(saveSlotKeys(slot).live)));`);
const NAMED = ["Ash", "a gull over water", "Keep the living breathing."];
const NOBODY = [null, null, null];

expect(game.evaluate(`beginFreshCampaign({ persist: true, slot: 2 })`), true, "unnamed run in slot 2 starts");
expect(game.evaluate(`__stored(2)`), NOBODY, "slot 2 starts unnamed");
expect(game.evaluate(`beginFreshCampaign({ persist: true, slot: 1 })`), true, "named run in slot 1 starts");
game.evaluate(`[state.commanderCallsign, state.commanderSeal, state.commanderOath] = ${JSON.stringify(NAMED)}; persistSave({ silent: true })`);
expect(game.evaluate(`__stored(1)`), NAMED, "slot 1 is saved with its names");

expect(game.evaluate(`loadSaveSlot(2)`), true, "slot 2 loads");
expect(game.evaluate(`__names(state)`), NOBODY, "the unnamed run in play");
expect(game.evaluate(`persistSave({ silent: true })`), true, "slot 2 saves");
expect(game.evaluate(`__stored(2)`), NOBODY, "slot 2 after its next save");
expect(game.evaluate(`getSaveMeta(2).callsign`), "", "slot 2's line");

expect(game.evaluate(`loadSaveSlot(1)`), true, "slot 1 loads again");
expect(game.evaluate(`__names(state)`), NAMED, "the named run in play");
expect(game.evaluate(`__stored(1)`), NAMED, "slot 1 keeps its names");

game.evaluate(`(() => {
  const data = JSON.parse(localStorage.getItem(saveSlotKeys(2).live));
  data.commanderCallsign = "Wren";
  localStorage.setItem(saveSlotKeys(3).live, JSON.stringify(data));
})()`);
expect(game.evaluate(`loadSaveSlot(3)`), true, "slot 3 loads");
expect(game.evaluate(`__names(state)`), ["Wren", null, null], "a run with only a callsign");

// SUN-PLAY-AGAIN-NAME-01
expect(game.evaluate(`loadSaveSlot(1)`), true, "slot 1 loads for Play Again");
const finished = game.evaluate(`localStorage.getItem(saveSlotKeys(1).live)`);
game.evaluate(`playAgain()`);
expect(game.evaluate(`__names(state)`), NAMED, "Play Again keeps the Commander");
expect(game.evaluate(`[state.scene, state.memories.length <= 1]`), ["wake", true], "Play Again is a fresh run");
expect(game.evaluate(`localStorage.getItem(saveSlotKeys(1).live)`) === finished, true, "Play Again leaves the completed slot alone");
game.evaluate(`makeChoice((typeof scenes.wake.choices === "function" ? scenes.wake.choices() : scenes.wake.choices)[0])`);
expect(game.evaluate(`__stored(1)`), NAMED, "the replay is saved with its Commander");
expect(game.evaluate(`loadSaveSlot(2)`), true, "slot 2 loads for Play Again");
game.evaluate(`playAgain()`);
expect(game.evaluate(`__names(state)`), NOBODY, "Play Again after an unnamed run stays unnamed");

for (const error of errors) console.error(`FAIL callsign-slot: ${error}`);
if (errors.length) process.exit(1);
console.log("PASS callsign-slot: each run keeps its own Commander names across slot loads, saves and Play Again");
