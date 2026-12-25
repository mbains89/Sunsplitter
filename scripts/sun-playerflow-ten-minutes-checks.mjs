#!/usr/bin/env node
// SUN-TEN-MINUTES-01 (L-067): the other thing that can happen in a long calm (src/scenes-106.js).
//   1. it stands where still_green does, in the other telling only, once, never in an older save or for fewer than four;
//   2. every order pays, survives Continue, is told in ten_zero, and comes back to where it stood, with nothing left too;
//   3. nobody dead or left behind is named, whoever is missing; Sela never shortens a word; both ends have their line;
//   4. whole runs in the second telling meet it, once, and end.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 200_000));

const out = run(`
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = ({ stats = {}, dead = [], old = false, telling = "b", evening = LONG_CALM } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left" });
    Object.assign(state, { integrity: 50, supplies: 50, cohesion: 50, embryos: 60, crisisPath: "breath" }, stats); Object.assign(state.flags, { telling, spine_late: "done", evening }); for (const who of dead) kill(who, "test"); state.scene = "aftermath";
  };
  const go = id => { showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML;
  start(); if (go("offshift_open") !== "ten_minutes") errors.push("not met: " + state.scene);
  start({ telling: "a" }); if (go("offshift_open") !== "still_green") errors.push("the first telling: " + state.scene);
  for (const o of [{ old: true }, { evening: 0 }, { dead: ALL.slice(2) }]) { start(o); if (go("offshift_open") === "ten_minutes") errors.push("too soon: " + JSON.stringify(o)); }
  const told = [], ends = [];
  for (let n = 0; n < 4; n++) for (let m = 0; m < 2; m++) {
    start(); state.scene = "aftermath"; makeChoice({ text: "On.", next: "offshift_open" }); cancelCinematic(); const raw = localStorage.getItem(SAVE_KEY);
    resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== "ten_minutes") errors.push("Continue");
    cancelCinematic(); const c = scenes.ten_minutes.choices[n], was = { ...state }; makeChoice(c); cancelCinematic();
    for (const k of ["supplies", "integrity", "cohesion", "embryos"]) if (state[k] !== was[k] + ((c.effects || {})[k] || 0)) errors.push(n + " pays " + k);
    if (state.scene !== "ten_zero" || !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(n + " went to " + state.scene);
    if (!m) told.push(scenes.ten_zero.text());
    makeChoice(scenes.ten_zero.choices[m]); cancelCinematic(); if (["ten_minutes", "ten_zero", "later_back"].includes(state.scene) || state.flags.later_next) errors.push(n + "/" + m + ": stuck at " + state.scene);
    const line = tenEndingLine(); if (!endingLeftAboard("The Living Ship").includes(line) || !line) errors.push("no line in What Remains"); ends.push(line);
    if (go("offshift_open") === "ten_minutes") errors.push("twice");
  }
  start({ stats: { supplies: 0, integrity: 0, cohesion: 0, embryos: 0 } }); go("offshift_open"); if (state.scene !== "ten_minutes" || !Array.from(document.getElementById("choices").children).some(b => !b.disabled && b.onclick)) errors.push("nothing left, and no way on");
  for (let a = 0; a < ALL.length; a++) for (let b = a; b < ALL.length; b++) {
    const dead = [...new Set([ALL[a], ALL[b]])]; start({ dead }); go("offshift_open"); const all = html() + JSON.stringify(scenes.ten_minutes.choices); state.flags.ten = "leave"; const more = scenes.ten_zero.text() + JSON.stringify(scenes.ten_zero.choices.map(c => c.reply));
    for (const who of dead) if ((all + more).includes(crewFirstName(who))) errors.push("names " + who + ", who is dead");
  }
  resetRunState(); if (tenEndingLine()) errors.push("a line for a run that never heard it");
  return { errors, told, ends, sela: (state.embryos = 0, TEN_MINUTES.sela() + (state.embryos = 5, TEN_MINUTES.sela())).match(/"[^"]*"/g).join(" ") };`);
assert.deepEqual(out.errors, []);
assert.equal(new Set(out.told).size, 4);
assert.equal(new Set(out.ends).size, 2);
assert.doesNotMatch(out.sela, /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");

const played = run(`
  const wrong = []; let met = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let v = seed * 6151 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); state.flags.telling = "b"; cancelCinematic();
    const trail = [];
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      trail.push(state.scene);
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      list[Math.floor(rnd() * list.length)].onclick(); cancelCinematic();
    }
    const times = trail.filter(s => s === "ten_minutes").length; if (times > 1 || trail.includes("still_green")) wrong.push(seed + ": " + times + " times, or both"); met += times;
  }
  return { wrong, met };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met >= 8, JSON.stringify(played));
console.log(`SUN-TEN-MINUTES-01 PASS — four orders and two ends, each told; 40 whole runs met it ${played.met} times, never twice and never with the dead panel.`);
