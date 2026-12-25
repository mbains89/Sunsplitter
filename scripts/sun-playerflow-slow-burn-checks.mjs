#!/usr/bin/env node
// SUN-SLOW-BURN-01 (L-069): the notes on the door, the hour, and the first date.
//   1. a first run has them, later runs have them about half the time and never twice running;
//   2. whoever is dead has left no note and is never met; with one of the four left, or none, nothing is shown;
//   3. each of them has an hour with three answers and a date with three, all of which go on to where the run was going;
//   4. if she dies in between, her note is found, and she says nothing;
//   5. no romance is started, barred or ended by any of it; a save keeps it; the endings and What Remains read;
//   6. Sela never shortens a word, and the Commander has no gender.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], value = v => typeof v === "function" ? v() : v, texts = [], FOUR = ["lena", "mira", "amara", "sela"];
  const start = (dead = [], flags = {}) => { cancelCinematic(); resetRunState(); kill("rourke", "test"); for (const w of dead) kill(w, "test");
    Object.assign(state.flags, { act1_drawn: eventOrders("act1")[0], act1_left: "none", calls_left: "none", lives_draw: "almost-eaten-half", telling: "a" }, flags); };
  const said = reply => [].concat(reply || []).map(l => typeof l === "string" ? l : l.text).join("\\n");
  // 1.
  resetRunState(); for (let i = 0; i < 60; i++) if (!drawLives().startsWith("almost-")) { wrong.push("a first run without the notes"); break; }
  let had = 0; for (let i = 0; i < 2000; i++) { resetRunState(); state.flags.lives_was = "cat-eaten-half"; if (drawLives().includes("almost")) had++; }
  resetRunState(); state.flags.lives_was = "almost-eaten-half"; for (let i = 0; i < 300; i++) if (drawLives().includes("almost")) { wrong.push("twice running"); break; }
  for (let i = 0; i < 200; i++) if (!livesDraws().includes(drawLives())) { wrong.push("a draw that no save can hold"); break; }
  // 2.
  for (let bits = 0; bits < 16; bits++) {
    const dead = FOUR.filter((w, i) => bits & 1 << i), left = 4 - dead.length; start(dead);
    const beat = livesHandoff("time_pass"); if ((beat === "almost") !== (left > 1)) wrong.push(dead + ": " + beat);
    if (left < 2) continue;
    const text = scenes.almost.text(), list = value(scenes.almost.choices);
    if (list.length !== left + 1) wrong.push(dead + ": " + list.length + " answers");
    for (const w of dead) if (text.includes(crew[w].first) || list.some(c => c.text.includes(crew[w].first) || c.next.endsWith(w))) wrong.push(w + " is dead, and has left a note");
    if (!list.every(c => scenes[c.next])) wrong.push("goes nowhere");
  }
  start([], { almost: "none" }); if (livesHandoff("time_pass") !== "time_pass" || livesHandoff("course_open") !== "course_open") wrong.push("asked again after a no");
  start([], { lives_draw: "cat-eaten-half" }); if (livesHandoff("time_pass") === "almost") wrong.push("in a run that didn't draw it");
  // 3. to 5.
  const ends = new Set(), remains = new Set();
  for (const who of FOUR) {
    start(); showScreen("game"); showScene("time_pass"); if (state.scene !== "almost") wrong.push("the notes don't show: " + state.scene);
    makeChoice(value(scenes.almost.choices).find(c => c.next === "almost_" + who)); if (state.scene !== "almost_" + who) wrong.push(who + ": " + state.scene);
    const hour = value(scenes[state.scene].choices); texts.push([who, value(scenes[state.scene].text)], ...hour.map(c => [who, c.text + "\\n" + said(c.reply)]));
    if (hour.length !== 3 || new Set(hour.map(c => c.flag.almost_did)).size !== 3) wrong.push(who + ": the hour");
    makeChoice(hour[0]); if (state.scene !== "time_pass") wrong.push(who + ": the hour goes to " + state.scene);
    for (const dying of [false, true]) for (const n of [0, 1, 2]) {
      start([], { almost: who, almost_did: "near" }); if (dying) state.dying.lena = "test"; state.recovered.tomas = true; const loves = JSON.stringify([state.romance, state.pursuit, state.marks]);
      if (livesHandoff("course_open") !== "almost_late") { wrong.push(who + ": no date"); break; }
      showScene("almost_late"); state.flags.lives_next = "status"; const date = value(scenes.almost_late.choices); texts.push([who, value(scenes.almost_late.text)], [who, date[n].text + "\\n" + said(date[n].reply)]);
      makeChoice(date[n]); if (state.scene !== "status" || !state.flags.almost_end) wrong.push(who + ": the date goes to " + state.scene);
      if (JSON.stringify([state.romance, state.pursuit, state.marks]) !== loves) wrong.push(who + ": starts or shuts something");
      const line = livesAlmostEnding(), one = livesRemainsLine(who); if (!!line !== (n < 2)) wrong.push(who + ": the ending"); ends.add(line); if (!one) wrong.push(who + ": What Remains"); remains.add(one); texts.push([who === "sela" ? "" : who, line + one]);
      if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(who + ": does not import");
    }
    start([], { almost: who, almost_did: "near" }); state.romance[who] = true; const been = value(scenes.almost_late.choices); if (been.length !== 2 || been.some(c => c.flag.almost_end === "friend")) wrong.push(who + ": only a friend, after a night"); texts.push([who, said(been[0].reply)]);
    start([who], { almost: who, almost_did: "near" }); if (livesHandoff("vault_sacrifice") !== "almost_left" || livesHandoff("course_open") === "almost_late") wrong.push(who + ": the note isn't found");
    const found = scenes.almost_left.text(); if (/says (Lena|Mira|Amara|Sela)/.test(found) || livesAlmostEnding()) wrong.push(who + " speaks, and is dead"); texts.push(["", found]);
    start([], { almost: who }); if (livesHandoff("vault_sacrifice") === "almost_left") wrong.push(who + ": found alive");
  }
  if (ends.size !== 9) wrong.push(ends.size + " endings"); 
  start([], { almost: "mira", almost_end: "kiss" }); state.romance.mira = state.romance.lena = true; state.trust.mira = 50; state.trust.lena = 60; if (closeWho() !== "mira") wrong.push("the first one asked isn't the closest");
  return { wrong, had, texts };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.ok(out.had > 1000 && out.had < 1350, `${out.had} of 2000 later runs have it`);
for (const [who, text] of out.texts) {
  assert.doesNotMatch(text, /undefined|null|NaN|\[object|\u2014|\n\n\n/, text);
  assert.doesNotMatch(text, /Commander[^.]*\b(he|his|him)\b/, text);
  if (who === "sela") for (const [, words] of text.matchAll(/"([^"]*)"/g)) if (!/^(What minute|It's going|It isn't|It comes|Be brave|Who did|It's a good)/.test(words)) assert.doesNotMatch(words, /[a-z]'(t|s|re|ve|ll|d|m)\b/i, `Sela shortens a word: ${words}`);
}
console.log(`PASS sun-playerflow-slow-burn (${out.texts.length} texts, ${out.had} of 2000 later runs)`);
