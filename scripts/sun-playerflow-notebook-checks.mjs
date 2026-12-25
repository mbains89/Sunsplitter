#!/usr/bin/env node
// SUN-NOTEBOOK-01 (L-065): the two notebooks that are out after an ending.
//   1. two people who are alive have one out, the closest to the Commander first; one when one is left, none when nobody is;
//   2. in random runs every entry is written by somebody, none is broken, and everybody who was lost aboard is named, and nobody else;
//   3. Sela never shortens a word; nobody uses a dash; the Commander has no gender;
//   4. one can be read and not the other; the run, but for the flag, is as it was; the next ending has two again;
//   5. the one that was read is kept to read again from the gallery, a damaged one isn't, and Forget this ship clears it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = new Set(), rnd = seededRandom(4021), one = list => list[Math.floor(rnd() * list.length)], $ = id => document.getElementById(id);
  const WHO = Object.keys(NOTEBOOKS), LATE = ["tomas", "jiro", "vess"], shown = id => !$(id).classList.contains("hidden");
  const TITLES = ["The Quiet Ship", "Landfall", "The Way Back", "Fracture", "The Yellow Circle", "Still Burning"];
  // Every row once, by a mark put in front of its words.
  const rows = new Set(), got = new Set(), real = JSON.stringify;
  for (const who of WHO) NOTEBOOKS[who].forEach((page, p) => {
    if (!Array.isArray(page)) { for (const kind of ["quiet", "landfall", "home", "other"]) { if (!page[kind]) wrong.add(who + ": no " + kind); } return; }
    page.forEach((row, r) => { const id = who + "." + p + "." + r, words = row[1]; rows.add(id); row[1] = c => { got.add(id); return typeof words === "function" ? words(c) : words; }; });
  });
  let texts = 0, longest = 0;
  for (let i = 0; i < 6000; i++) {
    resetRunState(); const f = state.flags;
    for (const who of LATE) if (rnd() < 0.7) state.recovered[who] = true;
    f.rourke = one(["stayed", "stopped", "tried", "ignored"]); f.lena_authority = one([true, false, undefined]); f.elias_power = one(["high", "limited", "low"]);
    f.leadership = one(["together", "hard", "watch", undefined]); f.crisis = one(["cut", "vent", "self"]); f.vault_sacrifice = one(["living", "future", "split"]);
    f.sela_attention = one(["ignored", "present", undefined]); f.planet = one(["committed", "deferred", undefined]); if (rnd() < 0.3) f.tomas_scapegoated = true;
    kill("rourke", "test"); if (f.crisis === "vent") for (const who of ["amara", "sela"]) kill(who, "test"); // venting kills them
    for (const who of WHO) { if (rnd() < 0.25 && isAlive(who)) kill(who, "test"); state.trust[who] = Math.floor(rnd() * 100); state.affinity[who] = Math.floor(rnd() * 60); if (rnd() < 0.2) state.romance[who] = true; if (rnd() < 0.15) state.promises[who] = "broken"; }
    if (rnd() < 0.2) mark("vess", "declined"); if (rnd() < 0.2) mark("tomas", "broke");
    const title = one(TITLES), out = notebooksOut(), alive = WHO.filter(isAlive);
    if (out.length !== Math.min(2, alive.length) || new Set(out).size !== out.length || !out.every(isAlive)) wrong.add("out: " + out);
    const near = closestLiving(); if (near && out[0] !== near.who) wrong.add("the closest isn't first");
    const before = real(state);
    for (const who of out) {
      const t = notebookText(who, title); texts++; longest = Math.max(longest, t.length);
      if (/undefined|null|NaN|\\[object|\\u2014/.test(t) || t.length < 200) wrong.add(who + ": broken: " + t);
      if (who === "sela" && /[a-z]'(t|s|re|ve|ll|d|m)\\b/i.test(t)) wrong.add("Sela shortens a word: " + t);
      if (/Commander[^.]*\\b(he|she|his|her)\\b/.test(t.replace(/Rourke[^.]*\\./g, ""))) wrong.add(who + ": the Commander has a gender: " + t);
      const lost = new Set(state.dead);
      for (const other of WHO) if (other !== who && t.includes(crew[other].first) && !lost.has(other) && !(who === "amara" && other === "elias")) wrong.add(who + " names " + other);
      for (const other of lost) if (other !== "rourke" && (!LATE.includes(other) || isRecovered(other)) && !t.includes(crewFirstName(other))) wrong.add(who + " leaves out " + other);
      for (const other of LATE) if (!isRecovered(other) && t.includes(crew[other].first)) wrong.add(who + " names " + other + ", who never came aboard");
    }
    if (real(state) !== before) wrong.add("looking changed the run");
  }
  // 4. and 5.
  localStorage.clear(); privateHoursSession = null;
  resetRunState(); kill("rourke", "test"); state.flags.rourke = "stayed"; $("ending-title").textContent = "Still Burning"; renderNotebooks();
  const [a, b] = notebooksOut(); if (!shown("notebooks") || !shown("btn-notebook-1") || !shown("btn-notebook-2") || shown("notebook-page")) wrong.add("two aren't offered");
  const run = real(state); $("btn-notebook-2").onclick();
  if (state.flags.notebook !== b || $("notebook-page").textContent !== notebookText(b, "Still Burning") || shown("btn-notebook-1") || shown("btn-notebook-2")) wrong.add("the second wasn't read");
  const kept = () => JSON.parse(localStorage.getItem(PRIVATE_HOURS_KEY) || '{"notes":{}}').notes;
  if (kept()[b] !== notebookText(b, "Still Burning") || Object.keys(kept()).length !== 1 || !privateHoursHas(privateHoursRead())) wrong.add("not kept to read again");
  if (real(privateHoursSanitize({ v: 1, hours: [], endings: {}, notes: { rourke: "x", lena: 3, sela: "y" } }).notes) !== '{"sela":"y"}') wrong.add("keeps a damaged one");
  readNotebook(a); if (state.flags.notebook !== b) wrong.add("both were read");
  if (!validImportedSnapshot(JSON.parse(real(snapshotState())))) wrong.add("does not import");
  const bad = JSON.parse(real(snapshotState())); bad.flags.notebook = "rourke"; if (validImportedSnapshot(bad)) wrong.add("imports the dead man's");
  delete state.flags.notebook; if (real(state) !== run) wrong.add("reading changed the run"); renderNotebooks(); if (!shown("btn-notebook-1") || shown("notebook-page")) wrong.add("not offered again");
  for (const who of WHO.filter(isAlive).slice(1)) kill(who, "test"); renderNotebooks(); if (shown("btn-notebook-2") || !shown("btn-notebook-1")) wrong.add("one left");
  kill(WHO.find(isAlive), "test"); renderNotebooks(); if (shown("notebooks")) wrong.add("nobody left, and a notebook");
  privateHoursForget(); if (privateHoursHas(privateHoursRead())) wrong.add("not forgotten");
  return { wrong: [...wrong].slice(0, 12), never: [...rows].filter(id => !got.has(id)), rows: rows.size, texts, longest };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.deepEqual(out.never, [], "an entry that nobody ever writes");
console.log(`PASS sun-playerflow-notebook (${out.rows} entries, ${out.texts} notebooks read, the longest ${out.longest} letters)`);
