#!/usr/bin/env node
// SUN-SAME-SHIP-01 (L-065, L-067): the last run's ship, flown again.
//   A. the next run has the same draws as the last, down to the secret, however the last one was begun, and says so once;
//   B. today's ship flown again is still that day's; the usual run after it still passes over what it had;
//   C. a run in another slot still follows the last one; with no last run, or a damaged one, a new ship is drawn; a wrong value of the flag is refused at import;
//   D. the Commander panel lists it only when there is a last run, and What Remains starts it for the same Commander.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], realRandom = Math.random;
  const seeded = seed => { let v = seed >>> 0; return () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; }; };
  const start = (seed, opts) => { cancelCinematic(); Math.random = seeded(seed); if (!beginFreshCampaign({ persist: true, slot: 1, ...opts })) wrong.push("did not start"); cancelCinematic(); };
  const ship = () => JSON.stringify(SHIP_DRAWS.map(key => state.flags[key]));
  const fact = "You flew the same ship as the run before.";
  localStorage.clear(); resetRunState();

  // A. The run in memory, and then the run in the slot alone.
  let ends = 0; const ships = {};
  for (let seed = 1; seed <= 16; seed++) {
    start(seed, {}); const was = ship(); ships[was] = 1; const telling = state.flags.telling, rnd = seeded(seed * 77);
    if (whatRemainsFacts().join(" ").includes(fact)) wrong.push("a usual run says it is the same ship");
    document.getElementById("ending-title").textContent = "";
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      const open = document.getElementById("choices").children.filter(b => !b.disabled && typeof b.onclick === "function");
      if (!open.length) { wrong.push("stuck at " + state.scene); break; }
      open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic();
    }
    if (document.getElementById("ending-title").textContent) ends++;
    const who = state.flags.secret; persistSave({ silent: true });
    if (seed % 2) resetRunState();
    start(seed + 500, { again: true });
    if (ship() !== was) wrong.push(seed + ": another ship"); if (state.flags.telling === telling) wrong.push(seed + ": told the same way");
    if (state.flags.act1_left !== state.flags.act1_drawn) wrong.push(seed + ": other early events");
    if (Object.keys(state.flags).some(key => /_was$/.test(key))) wrong.push(seed + ": passes something over");
    if (whatRemainsFacts().join(" ").split(fact).length !== 2) wrong.push(seed + ": What Remains leaves it out");
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(seed + ": does not import");
    if (who) {
      drawSecret(); if (state.flags.secret !== who) wrong.push(seed + ": somebody else has the secret");
      delete state.flags.secret; kill(who, "test"); drawSecret(); if (!isAlive(state.flags.secret)) wrong.push(seed + ": the dead keep the secret");
    }
    // Again, from a run that ended before anybody had a secret.
    start(seed, { again: true }); const kept = state.flags.again; start(seed + 9, { again: true });
    if (ship() !== was || state.flags.again !== kept) wrong.push(seed + ": lost it the third time");
  }
  // B.
  start(3, { day: "2026-12-25" }); const day = ship(); start(4, { again: true });
  if (state.flags.day !== "2026-12-25" || ship() !== day) wrong.push("today's ship was not flown again");
  start(5, {}); start(6, { again: true }); const aside = state.flags.aside; start(7, {});
  if (state.flags.again || state.flags.day || state.flags.aside === aside || state.flags.aside_was !== aside) wrong.push("the usual run after it");
  // C.
  localStorage.clear(); resetRunState(); start(8, { again: true });
  if (state.flags.again || !state.flags.act1_drawn) wrong.push("the same ship as nothing");
  state.flags.lives_draw = "nobody"; start(9, { again: true });
  if (state.flags.again || !validImportedSnapshot(snapshotState())) wrong.push("a damaged run was flown again");
  start(10, { again: true }); const raw = JSON.stringify(snapshotState());
  for (const bad of ["rourke", "yes", true, 1]) { const file = JSON.parse(raw); file.flags.again = bad; if (validImportedSnapshot(file)) wrong.push("imports again " + bad); }
  // After a reload the picker starts on an empty slot. The run before is still the one that Continue opens.
  start(11, {}); const before = { ...state.flags }; resetRunState(); start(12, { slot: 2 });
  if (state.flags.aside_was !== before.aside || state.flags.telling === before.telling || state.flags.course_was !== before.course_marks) wrong.push("another slot forgets the last run");
  const second = ship(); resetRunState(); start(13, { slot: 1, again: true }); if (ship() !== second) wrong.push("flew an older run's ship again");
  resetRunState(); start(14, { slot: 3, again: true }); if (ship() !== second) wrong.push("another slot has no ship to fly again");
  // D.
  const listed = () => !!lastShip(1);
  if (!listed()) wrong.push("not listed after a run");
  state.commanderCallsign = "Wren"; const was = ship(); playAgain(true); cancelCinematic();
  if (ship() !== was || state.commanderCallsign !== "Wren") wrong.push("What Remains started another ship");
  localStorage.clear(); resetRunState(); if (listed()) wrong.push("listed before any run");
  const pick = document.getElementById("commander-ship");
  pick.value = "again"; if (!readCommanderCreateDraft().again || readCommanderCreateDraft().day) wrong.push("the panel does not ask for it");
  pick.value = ""; if (readCommanderCreateDraft().again) wrong.push("the panel asks for it by default");
  Math.random = realRandom;
  return { wrong: [...new Set(wrong)].slice(0, 12), ends, ships: Object.keys(ships).length };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.equal(out.ends, 16);
assert.equal(out.ships, 16);
console.log("PASS sun-playerflow-same-ship (16 ships, each flown again)");
