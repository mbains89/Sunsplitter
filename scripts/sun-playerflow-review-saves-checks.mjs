#!/usr/bin/env node
// SUN-REVIEW-SAVES-01: what an outside code review found in saving and in starting a run.
//   A. a slot whose import was cut short keeps the run in its backup when the next save fails, whichever write it fails at;
//   B. when a failed save can't put the old run back, the slot still opens the old run, as the message says;
//   C. a new run's first save already has the Commander's name, the harder start, and the form still to sign;
//   D. a reload on "Sign the log" doesn't leave a hole in the Backlog;
//   E. the line about a run that can't be read goes when that run has gone;
//   F. an import makes room the way a save does; the last run is read the way Continue reads it;
//   G. the same ship has the same late alarms, from What Remains and by link, and an older link still opens;
//   H. a first run takes nothing from the hidden form.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
Object.assign(rt.context, { btoa, atob }); // every browser has them
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], keys = saveSlotKeys(1), store = localStorage, set = store.setItem.bind(store), remove = store.removeItem.bind(store);
  const say = (ok, what) => { if (!ok) wrong.push(what); };
  const status = () => document.getElementById("title-save-status").textContent;
  const fresh = () => { cancelCinematic(); store.setItem = set; store.removeItem = remove; store.clear(); resetRunState(); for (const slot of [1, 2, 3]) { delete saveSlotSeen[slot]; delete saveSlotTaken[slot]; } activeSaveSlot = 1; };
  const run = supplies => { resetRunState(); state.scene = "act3_spine_next"; state.supplies = supplies; return JSON.stringify(snapshotState()); };
  const supplies = () => { const raw = readRawSave(1); return raw ? JSON.parse(raw).supplies : null; };
  const failAt = (fails, act) => { let n = 0; store.setItem = (k, v) => { if (fails(k, v, ++n)) throw new Error("full"); set(k, v); }; try { return act(); } finally { store.setItem = set; } };

  // A.
  for (let at = 1; at <= 5; at++) {
    fresh(); const old = run(41), other = run(7);
    set(keys.live, other); set(keys.staging, other); set(keys.backup, old);
    say(supplies() === 41, "the fixture"); loadGame(); cancelCinematic(); state.supplies = 40;
    const seen = supplies();
    const saved = failAt((k, v, n) => n >= at, () => persistSave({ silent: true }));
    say(supplies() === (saved ? 40 : seen), "A" + at + ": the slot holds " + supplies());
    say(persistSave({ silent: true }) && supplies() === 40 && store.getItem(keys.staging) === null, "A" + at + ": no save after it");
  }
  // B.
  fresh(); run(33); persistSave({ silent: true }); state.supplies = 9; set(keys.legacy, run(20)); state.supplies = 9;
  store.removeItem = k => { if (k === keys.legacy) throw new Error("no"); remove(k); };
  let live = 0; say(!failAt(k => k === keys.live && ++live > 1, () => persistSave({ silent: true, retireLegacy: true })), "B: it saved");
  store.removeItem = remove; say(supplies() === 33, "B: the slot holds " + supplies());

  // C, H.
  const form = { commanderCallsign: "Wren", commanderSeal: "", commanderOath: "", terms: "hull", before: "", day: "2026-12-25", again: false, ship: null }, readForm = readCommanderCreateDraft;
  for (const later of [false, true]) {
    fresh(); pendingNewRunSlot = 1; readCommanderCreateDraft = () => form;
    let first = null; store.setItem = (k, v) => { if (k === keys.live && !first) first = JSON.parse(v); set(k, v); };
    commitNewRunWithCommander(later ? { sign: "later" } : undefined); store.setItem = set; readCommanderCreateDraft = readForm; cancelCinematic();
    if (later) say(first.flags.first === "unsigned" && !first.flags.day && !first.flags.terms && !first.commanderCallsign, "H: " + JSON.stringify([first.flags.first, first.flags.day, first.flags.terms]));
    else say(first.commanderCallsign === "Wren" && first.flags.terms === "hull" && first.integrity === 46, "C: the first save is bare");
  }
  // D.
  fresh(); pendingNewRunSlot = 1; commitNewRunWithCommander({ sign: "later" }); cancelCinematic();
  const press = () => { document.getElementById("choices").children.find(b => !b.disabled && typeof b.onclick === "function").onclick(); cancelCinematic(); };
  for (let i = 0; i < 12 && !commanderSigning; i++) press();
  say(!!commanderSigning, "D: the form didn't come"); commanderSigning = null; hideCommanderCreate(); setCommanderSigning(false);
  loadGame(); cancelCinematic(); say(!!commanderSigning, "D: the form didn't come back"); signCommander(); press();
  say(!runBacklog.gap && runBacklog.entries.some(e => e.id === "intro_elias" || e.scene === "intro_elias" || JSON.stringify(e).includes("Elias")), "D: a hole in the Backlog");

  // E.
  fresh(); set(saveSlotKeys(2).live, "{broken"); refreshTitleResumeUI(); say(/can't be read/.test(status()), "E: no line");
  remove(saveSlotKeys(2).live); refreshTitleResumeUI(); say(status() === "", "E: still says " + status());
  flashSaveStatus("Saved", false, true); refreshTitleResumeUI(); say(status() === "Saved", "E: took another line");

  // F.
  fresh(); const file = run(12), room = privateHoursMakeRoom, marks = readBeforeMakeRoom; let full = true;
  readBeforeMakeRoom = () => { full = false; return true; };
  say(failAt(() => full, () => commitImportedSave(file, 1)) !== false && supplies() === 12, "F: the import made no room"); readBeforeMakeRoom = marks;
  fresh(); run(5); state.flags.aside = "chess"; set(keys.legacy, JSON.stringify(snapshotState())); resetRunState();
  say(lastRuns(1).some(f => f.aside === "chess"), "F: an older save isn't the last run");

  // G.
  const start = opts => { cancelCinematic(); beginFreshCampaign({ persist: true, slot: 1, ...opts }); cancelCinematic(); };
  fresh(); const real = Math.random, orders = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    Math.random = seededRandom(seed); start({}); const calls = state.flags.calls_left; orders.add(calls); state.flags.calls_left = "none";
    const link = shipFromCode(shipCode(lastShip(1))); start({ again: true });
    say(state.flags.calls_left === calls, "G: other alarms"); start({ ship: link }); say(state.flags.calls_left === calls, "G: other alarms by link");
    const older = lastShip(1); delete older.flags.calls_drawn; delete older.flags.calls_left; const opened = shipFromCode(shipCode(older));
    start({ ship: opened }); say(opened && state.flags.again && state.flags.calls_left === state.flags.calls_drawn && eventOrders("calls").includes(state.flags.calls_left), "G: an older link");
  }
  Math.random = real; say(orders.size > 3, "G: one order for everybody");
  return [...new Set(wrong)];
})())`, 90_000));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-review-saves (cut-short saves, first save, signing, ship orders)");
