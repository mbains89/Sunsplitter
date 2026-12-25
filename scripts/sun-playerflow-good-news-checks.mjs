#!/usr/bin/env node
// SUN-GOOD-NEWS-01 (L-067): a crew that's fond of you rounds up its reports (src/scenes-108.js).
//   1. it stands where lull does, for a close crew on a sound ship only, once, never in an older save, without Mira, or for fewer than four;
//   2. every order pays, survives Continue, comes back to where it stood, is said again later and has its line at the end;
//   3. nobody dead is named, in either telling, whoever is missing; Sela never shortens a word;
//   4. whole runs meet one of the two, never both, and end.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 200_000));

const out = run(`
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = ({ stats = {}, dead = [], old = false, telling = "a" } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left" });
    Object.assign(state, { integrity: 50, supplies: 50, cohesion: 90, embryos: 60 }, stats); state.flags.telling = telling; for (const who of dead) kill(who, "test"); state.scene = "aftermath";
  };
  const go = id => { showScene(id); cancelCinematic(); return state.scene; };
  for (const telling of ["a", "b"]) { start({ telling }); if (go("faction_split") !== "good_news") errors.push("not met: " + state.scene); }
  start({ stats: { cohesion: 79 } }); if (go("faction_split") !== "lull") errors.push("a cooler crew: " + state.scene);
  for (const stats of [{ integrity: 20 }, { supplies: 10 }]) { start({ stats }); if (go("faction_split") !== "lull") errors.push("a ship too worn to round up: " + state.scene); }
  start({ dead: ["mira"] }); if (go("faction_split") !== "lull") errors.push("without Mira: " + state.scene);
  for (const o of [{ old: true }, { dead: ALL.filter(k => !["mira", "lena", "tomas"].includes(k)) }]) { start(o); if (go("faction_split") === "good_news") errors.push("met: " + JSON.stringify(o)); }
  const ends = [], later = [];
  for (const telling of ["a", "b"]) for (let n = 0; n < 3; n++) {
    start({ telling }); makeChoice({ text: "On.", next: "faction_split" }); cancelCinematic(); const raw = localStorage.getItem(SAVE_KEY);
    resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== "good_news") errors.push("Continue");
    cancelCinematic(); const was = { ...state }, c = scenes.good_news.choices[n]; makeChoice(c); cancelCinematic();
    for (const k of ["supplies", "integrity", "cohesion", "embryos"]) if (state[k] !== was[k] + (c.effects[k] || 0)) errors.push(n + " pays " + k);
    if (["good_news", "later_back", "lull"].includes(state.scene) || state.flags.later_next || !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(n + " went to " + state.scene);
    const line = newsEndingLine(); if (!line || !endingLeftAboard("The Living Ship").includes(line)) errors.push("no line in What Remains"); ends.push(line);
const said = SMALL_ANSWERS.news.lines[state.flags.said_news], text = said.text || said; delete state.flags.said_back; smallAnswersText("lab", "One.", false);
    if (!smallAnswersText("sun_payoff", "One.", false).startsWith(text)) errors.push(state.flags.said_news + " isn't said again"); later.push(text);
    state.scene = "aftermath"; if (["good_news", "lull"].includes(go("faction_split"))) errors.push("twice, or lull after it");
  }
  for (const telling of ["a", "b"]) for (let a = 0; a < ALL.length; a++) for (let b = a; b < ALL.length; b++) for (let c = b; c < ALL.length; c++) {
    const dead = [...new Set([ALL[a], ALL[b], ALL[c]])]; if (dead.includes("mira")) continue; start({ dead, telling }); if (go("faction_split") !== "good_news") { errors.push("not met without " + dead); continue; }
    const all = scenes.good_news.text() + JSON.stringify(scenes.good_news.choices); for (const who of dead) if (all.includes(crewFirstName(who))) errors.push("names " + who + ", who is dead");
  }
  resetRunState(); if (newsEndingLine()) errors.push("a line for a run that never had it");
  return { errors, ends, later, sela: NEWS_KEPT.sela.join(" ") };`);
assert.deepEqual(out.errors, []);
assert.equal(new Set(out.ends).size, 3);
assert.equal(new Set(out.later).size, 3);
assert.doesNotMatch((out.sela.match(/"[^"]*"/g) || []).join(" "), /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");

const played = run(`
  const wrong = []; let news = 0, lull = 0;
  for (let seed = 1; seed <= 48; seed++) {
    let v = seed * 6151 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic();
    const trail = [];
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      trail.push(state.scene);
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      list[Math.floor(rnd() * list.length)].onclick(); cancelCinematic();
    }
    const n = trail.filter(s => s === "good_news").length, l = trail.filter(s => s === "lull").length; if (n + l > 1) wrong.push(seed + ": both, or twice"); news += n; lull += l;
  }
  return { wrong, news, lull };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.news >= 6 && played.lull >= 6, JSON.stringify(played));
console.log(`SUN-GOOD-NEWS-01 PASS — three orders, two ways to find out; 48 whole runs met it ${played.news} times and the quiet hour ${played.lull}, never both.`);
