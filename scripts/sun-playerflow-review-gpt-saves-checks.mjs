#!/usr/bin/env node
// SUN-REVIEW-GPT-SAVES-01: what a second outside review found in saving and in what the ship remembers. All of it needs a
// browser that refuses a write or a read at one moment, or two tabs, or an old ending opened again.
//   A. a slot that can't be read for a moment isn't taken for an empty one: the run in it stays;
//   B. "Saved" is only said when Continue would open what was saved;
//   C. a save that another tab finishes in the middle of this one stays;
//   D. a run that another tab finished stays when this tab writes again after a refused write, and so does what this tab saw;
//   E. "The ship has forgotten" is only said when it has;
//   F. an old ending opened again isn't another run, whatever has been finished since, and the board doesn't call the last
//      run "this run" under it;
//   G. "It's in the log" and "Continue to load" are only said when they're true.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], keys = saveSlotKeys(1), store = localStorage;
  const set = store.setItem.bind(store), get = store.getItem.bind(store), remove = store.removeItem.bind(store);
  const say = (ok, what) => { if (!ok) wrong.push(what); };
  const text = id => document.getElementById(id).textContent;
  const mend = () => { store.setItem = set; store.getItem = get; store.removeItem = remove; };
  const forget = () => { shipMemorySession = null; shipMemoryRawSeen = undefined; shipMemoryWriteFailed = false; shipMemoryForeign = false; shipMemoryPending = []; };
  const fresh = () => { mend(); store.clear(); resetRunState(); forget(); for (const slot of [1, 2, 3]) { delete saveSlotSeen[slot]; delete saveSlotTaken[slot]; } activeSaveSlot = 1; };
  const run = supplies => { resetRunState(); state.scene = "act3_spine_next"; state.supplies = supplies; return JSON.stringify(snapshotState()); };
  const supplies = slot => { const raw = readRawSave(slot || 1); return raw ? JSON.parse(raw).supplies : null; };
  const refuse = (key, what) => { const real = store[what].bind(store); store[what] = (k, v) => { if (k === key) throw new Error("no"); return real(k, v); }; };

  // A.
  for (const at of [1, 2, 3, 4, 5, 6, 7, 8]) {
    fresh(); run(41); persistSave({ silent: true }); state.supplies = 9;
    let n = 0; store.getItem = k => { if (k === keys.backup && ++n === at) throw new Error("no"); return get(k); }; refuse(keys.staging, "setItem");
    persistSave({ silent: true }); mend(); say(supplies() === 41, "A" + at + ": the slot holds " + supplies());
  }
  // B.
  fresh(); run(41); persistSave({ silent: true }); state.supplies = 9; refuse(keys.staging, "removeItem");
  const saved = persistSave({ silent: false }); mend();
  say(saved === (supplies() === 9), "B: it said " + saved + " and the slot holds " + supplies());
  say(persistSave({ silent: true }) && supplies() === 9, "B: no save after it");
  // C.
  fresh(); run(41); persistSave({ silent: true }); const theirs = run(7); state.supplies = 9;
  store.setItem = (k, v) => { set(k, v); if (k === keys.staging) { store.setItem = set; set(keys.live, theirs); } };
  say(persistSave({ silent: true }) === false && supplies() === 7, "C: the slot holds " + supplies());
  // D.
  fresh(); shipMemoryNoteScene("act3_lethal_lena_clock", 1); const before = get(SHIP_MEMORY_KEY);
  refuse(SHIP_MEMORY_KEY, "setItem"); shipMemoryNoteScene("act3_lethal_mira_board", 1); mend();
  const other = JSON.parse(before); other.runs = 1; other.endings = { landfall: 1 }; other.last = { ending: "landfall", lost: [], forks: {} }; other.prints = ["0000000a"];
  set(SHIP_MEMORY_KEY, JSON.stringify(other)); shipMemoryNoteScene("act3_lethal_tomas_cost", 1);
  let now = JSON.parse(get(SHIP_MEMORY_KEY));
  say(now.runs === 1 && now.trail["1"].length === 3, "D: " + JSON.stringify([now.runs, now.trail]));
  refuse(SHIP_MEMORY_KEY, "setItem"); resetRunState(); state.dead = ["elias"]; shipMemoryRecordRun("Fracture", 1); mend();
  set(SHIP_MEMORY_KEY, JSON.stringify({ ...now, runs: 2 })); resetRunState(); state.dead = ["mira"]; shipMemoryNoteScene("act3_lethal_mira_board", 2);
  now = JSON.parse(get(SHIP_MEMORY_KEY));
  say(now.runs === 3 && now.lost.elias === 1 && !now.lost.mira && now.last.ending === "fracture", "D: the waiting run is " + JSON.stringify([now.runs, now.lost, now.last]));
  refuse(SHIP_MEMORY_KEY, "setItem"); shipMemoryNoteScene("act3_lethal_elias_order", 2); mend(); remove(SHIP_MEMORY_KEY); shipMemoryNoteScene("act3_lethal_lena_clock", 3);
  now = JSON.parse(get(SHIP_MEMORY_KEY)); say(!now.runs && !now.trail["2"] && now.trail["3"].length === 1, "D: it came back after Forget: " + JSON.stringify(now.trail));
  // E.
  for (const key of ["", SHIP_MEMORY_KEY, PRIVATE_HOURS_KEY, READ_BEFORE_KEY]) {
    fresh(); for (const k of [SHIP_MEMORY_KEY, PRIVATE_HOURS_KEY, READ_BEFORE_KEY]) set(k, k === READ_BEFORE_KEY ? "abcde" : '{"v":1}');
    if (key) refuse(key, "removeItem");
    confirmMemoryForget(); mend(); say(/has forgotten/.test(text("title-save-status")) === !key, "E: " + key + " " + text("title-save-status"));
  }
  // F.
  fresh(); state.supplies = 1; shipMemoryRecordRun("Landfall", 1);
  for (let i = 2; i <= 20; i++) { state.supplies = i; shipMemoryRecordRun("The Way Back", 2); }
  state.supplies = 1; shipMemoryRecordRun("Landfall", 1); say(shipMemoryRead().runs === 20, "F: " + shipMemoryRead().runs + " runs");
  const words = el => (el.textContent || "") + Array.from(el.children || []).map(words).join(" ");
  renderMemoryBoard("what-remains"); say(!/This run/.test(words(document.getElementById("memory-endings"))), "F: this run"); 
  showLogLineForm(); say(/not this one/.test(text("log-line-chip")), "F: the line");
  state.supplies = 20; renderMemoryBoard("what-remains"); say(/This run/.test(words(document.getElementById("memory-endings"))), "F: not this run");
  showLogLineForm(); say(!/not this one/.test(text("log-line-chip")), "F: the line, for this run");
  // G.
  document.getElementById("log-line-text").value = "Mind the wind."; writeLogLine(); say(text("log-line-chip") === "It's in the log", "G: " + text("log-line-chip"));
  refuse(SHIP_MEMORY_KEY, "setItem"); document.getElementById("log-line-text").value = "Or don't."; writeLogLine(); mend(); say(/can't be written/.test(text("log-line-chip")), "G: refused, " + text("log-line-chip"));
  fresh(); const file = run(12); run(41); persistSave({ silent: true }); set(SAVE_POINTER_KEY, "1");
  refuse(SAVE_POINTER_KEY, "setItem"); commitImportedSave(file, 2); mend(); say(/Slot 2/.test(text("title-save-status")), "G: " + text("title-save-status"));
  commitImportedSave(file, 2); say(/Continue to load/.test(text("title-save-status")) && supplies(2) === 12, "G: the import " + text("title-save-status"));
  return wrong;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-review-gpt-saves");
