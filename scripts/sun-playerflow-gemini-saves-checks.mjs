#!/usr/bin/env node
// SUN-GEMINI-FULL-02: what Gemini's review found in saves and in the endings, and was true. Checks that:
//   A. an import that is cut short at any moment leaves a run that can be read: the old one or the new one;
//   B. a save that still names a scene that has gone, as the place to come back to or where the promise broke, opens, and goes on from that scene's exit;
//   C. an import stops when another tab filled the slot while the question was open;
//   D. "Forget this ship" in another tab forgets the hours that this tab still holds;
//   E. another tab that is halfway through a write into a deleted slot isn't taken for a newer version of the game;
//   F. What Remains says who you were with, however many died, in six lines at most;
//   G. no ending says two opposite things of one person, tells one evening twice, or sends you to ask people who aren't there, and The Yellow Circle names the dead.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], keys = saveSlotKeys(1), store = localStorage, said = {};
  const set = store.setItem.bind(store), get = store.getItem.bind(store), remove = store.removeItem.bind(store);
  const say = (ok, what) => { if (!ok) wrong.push(what); };
  const fresh = () => { store.setItem = set; store.removeItem = remove; store.clear(); resetRunState(); for (const slot of [1, 2, 3]) { delete saveSlotSeen[slot]; delete saveSlotTaken[slot]; } activeSaveSlot = 1; };
  const run = (supplies, flags) => { resetRunState(); state.scene = "act3_spine_next"; state.supplies = supplies; Object.assign(state.flags, flags); return JSON.stringify(snapshotState()); };
  const supplies = () => { const raw = readRawSave(1); return raw ? JSON.parse(raw).supplies : null; };

  // A: what the slot reads as after every single write or removal
  fresh(); run(41); persistSave({ silent: true }); const theirs = run(7), seen = [];
  store.setItem = (k, v) => { set(k, v); if (k.includes("save")) seen.push(supplies()); }; store.removeItem = k => { remove(k); if (k.includes("save")) seen.push(supplies()); };
  say(commitImportedSave(theirs, 1), "A: not imported"); store.setItem = set; store.removeItem = remove;
  said.steps = seen.length; say(seen.every(n => n === 41 || n === 7), "A: " + seen.join()); say(supplies() === 7, "A: ends with " + supplies());

  // B
  for (const id of Object.keys(RETIRED_SCENE_EXITS)) {
    const snap = JSON.parse(run(41, { later_next: id, lives_next: id, terms: "every", terms_broken: "lena", terms_broken_at: id }));
    if (!validImportedSnapshot(snap)) { say(false, "B: " + id + " can't be brought in"); continue; }
    applySnapshot(snap); say(scenes[state.flags.later_next] && scenes[state.flags.lives_next], "B: " + id + " goes on to " + state.flags.later_next);
  }
  applySnapshot(JSON.parse(run(41))); say(!("later_next" in state.flags) && !("lives_next" in state.flags), "B: a flag out of nothing");

  // C
  fresh(); const mine = run(9), other = run(63), ask = window.confirm; window.confirm = () => { set(keys.live, other); return true; };
  say(importSaveText(mine, 1) === false && supplies() === 63, "C: the slot holds " + supplies()); window.confirm = () => true; say(importSaveText(mine, 1) && supplies() === 9, "C: a plain import"); window.confirm = ask;

  // E
  fresh(); run(41); persistSave({ silent: true }); store.clear(); saveSlotTaken[1] = "deleted"; set(keys.staging, theirs);
  repaintingForOtherTab = true; saveSlotTakenElsewhere(1); const half = saveSlotTaken[1]; set(keys.live, theirs); remove(keys.staging); saveSlotTakenElsewhere(1); repaintingForOtherTab = false;
  say(half === "deleted" && saveSlotTaken[1] === "tab", "E: " + half + ", " + saveSlotTaken[1]);

  // F
  fresh(); for (const who of ["rourke", "jiro", "lena", "mira"]) kill(who, "his oxygen ran out");
  Object.assign(state.romance, { amara: true }); Object.assign(state.flags, { terms: "every", crisis: "seal" }); state.crisisPath = "breath"; state.promises.tomas = "kept"; state.promises.amara = "kept";
  const facts = whatRemainsFacts(); said.facts = facts.length; say(facts.length <= 6 && /romance with Amara/.test(facts.join(" ")), "F: " + facts.join(" | "));

  // G
  fresh(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); state.trust.sela = 90; state.affinity.sela = 90; state.romance.sela = true; state.promises.sela = "broken";
  const near = closestLiving(); say(near.away && near.who === "sela", "G: not turned away"); say(!/Sela[^.]* stood by you/.test(opinionEndingLine(near)), "G: " + opinionEndingLine(near));
  fresh(); kill("lena", "her oxygen ran out"); say(/Voss[^\\n]*still says the name at supper/.test(buildYellowCircleText("living")), "G: the dead of The Yellow Circle");
  fresh(); state.flags.lena_last_hour = true; remember("You counted Lena's cabinet with her, line by line, variance zero."); say(!endingShares("The Quiet Ship").here.some(l => /counting the cabinet/.test(l)), "G: the cabinet twice");
  fresh(); for (const who of ["rourke", "amara", "sela", "elias", "tomas", "jiro", "vess"]) kill(who, "his oxygen ran out"); say(!/Ask any of them/.test(buildEndingFooter([], "The Quiet Ship", { favored: "lena" })), "G: nobody to ask");
  return { wrong, said };
})())`, 60_000));
assert.deepEqual(out.wrong, []);

// D, in a page of its own, with the listener that a browser calls
const { readFileSync } = await import("node:fs"), vm = await import("node:vm"), heard = [];
const kept = new Map(), page = vm.createContext({ LIVING_CREW_KEYS: ["lena"], console, onScreenChange() {}, localStorage: { getItem: k => kept.has(k) ? kept.get(k) : null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) } });
page.window = { addEventListener: (type, fn) => type === "storage" && heard.push(fn) }; page.document = { getElementById: () => null, addEventListener() {} };
vm.runInContext(readFileSync(new URL("src/private-hours.js", `file://${ROOT}/`), "utf8"), page);
const notes = () => vm.runInContext("Object.keys(privateHoursRead().notes).length", page);
vm.runInContext(`privateHoursNoteNotebook("lena", "A page."); privateHoursMakeRoom()`, page); assert.equal(notes(), 1, "D: this tab still holds it");
heard[0]({ key: "something_else", newValue: null }); assert.equal(notes(), 1, "D: another key is none of its business");
heard[0]({ key: vm.runInContext("PRIVATE_HOURS_KEY", page), newValue: null }); assert.equal(notes(), 0, "D: forgotten here too");
console.log(`PASS sun-playerflow-gemini-saves: an import read whole at each of ${out.said.steps} steps, and ${out.said.facts} lines with the romance in them`);
