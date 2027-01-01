#!/usr/bin/env node
// SUN-FIRST-NIGHT-01 (L-070): what tore the docking ring open, found out over several runs.
//   A. played through: a run has up to three things to notice, each after the scene's own text, and looking at one is free: it takes no order's place, moves nothing
//      and adds no screen; none comes back once it was found; a player who always looks can show the answer after the second or third run (later, when somebody it needs is dead), and the run after that
//      goes by door six, once (src/scenes-149.js);
//   B. nobody dead speaks a clue; an older save shows nothing; today's ship has the same three for everybody and forgets nothing; imports are checked;
//   C. a wrong answer meets something that was found, the right one says what it lacks, and two of each kind show it;
//   D. a run that was given something and never looked says so on What Remains; the page goes away once it's known what happened;
//   E. the board is empty until a run has found something, lists only that, and prints the account only once it is shown; Rourke's hands follow it; forgetting the ship clears it.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const proto = Object.getPrototypeOf(document.getElementById("title-screen"));
  if (typeof proto.replaceChildren !== "function") proto.replaceChildren = function () { this.children = []; this.textContent = ""; };
  const wrong = [], realRandom = Math.random;
  const start = (seed, opts) => { cancelCinematic(); Math.random = seededRandom(seed); if (!beginFreshCampaign({ persist: true, slot: 1, ...opts })) wrong.push("did not start"); cancelCinematic(); };
  const night = () => shipMemoryRead().night;

  // A.
  const seen = {}; let looks = 0, atRun = [], doors = [];
  const stats = () => JSON.stringify([state.scene, state.integrity, state.supplies, state.cohesion, state.embryos, state.trust, state.affinity]);
  for (let player = 1; player <= 8; player++) {
    localStorage.clear(); shipMemoryForget(); resetRunState();
    let run = 0, shownAt = 0, door = 0;
    while (run++ < 6) {
      start(player * 100 + run, {});
      const before = nightList(state.flags.night_known), drawn = nightList(state.flags.night), rnd = seededRandom(player * 1000 + run);
      if (drawn.some(id => before.includes(id))) wrong.push("gives a found one again");
      if (shownAt && !door && (state.flags.night_door !== "open" || drawn.length)) wrong.push("no door six in the run after");
      if ((!shownAt || door) && state.flags.night_door === "open") wrong.push("door six in a wrong run");
      document.getElementById("ending-title").textContent = "";
      for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
        const open = document.getElementById("choices").children.filter(b => !b.disabled && typeof b.onclick === "function");
        if (!open.length) { wrong.push("stuck at " + state.scene); break; }
        if (state.scene === "door_six") door = run;
        const id = nightClueAt(state.scene);
        if (id) {
          const clue = NIGHT_CLUES[id], see = typeof clue.see === "function" ? clue.see() : clue.see, [ask] = nightAsks(state.scene), was = stats();
          if (!document.getElementById("story").innerHTML.includes(sceneTextHtml(see))) wrong.push(id + ": not on the screen");
          if (!nightList(state.flags.night_met).includes(id)) wrong.push(id + ": not counted as met");
          if (open.some(b => b.__ssChoice && b.__ssChoice.text === clue.look)) wrong.push(id + ": takes an order's place");
          const had = [...before, ...nightList(state.flags.night_found)], tie = clue.ties.find(([other]) => had.includes(other));
          if (ask.answer !== clue.answer + (tie ? "\\n\\n" + tie[1] : "") || !ask.answer.startsWith(clue.answer)) wrong.push(id + ": points back at something that wasn't found");
          ask.asked();
          if (stats() !== was) wrong.push(id + ": costs something");
          if (!nightList(state.flags.night_found).includes(id) || nightAsks(state.scene).length) wrong.push(id + ": was not kept");
          seen[id] = 1; looks++;
          if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(id + ": does not import");
        }
        open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic();
      }
      const found = night().found;
      if ([...before, ...nightList(state.flags.night_found)].some(id => !found.includes(id))) wrong.push("the board missed one");
      if (door) break;
      if (!shownAt && nightSolved({ found, answer: "boat" })) shownAt = run;
    }
    atRun.push(shownAt); doors.push(door);
  }

  // B.
  localStorage.clear(); shipMemoryForget(); resetRunState();
  start(1, {}); const all = NIGHT_IDS;
  for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
  for (const id of all) {
    const clue = NIGHT_CLUES[id]; state.flags.night = id;
    if (!nightClueAt(clue.at)) wrong.push(id + ": not offered");
    if (nightClueAt("wake")) wrong.push(id + ": offered in another scene");
    if (clue.who) { state.dead = [clue.who]; if (nightClueAt(clue.at) || nightText(clue.at, "x") !== "x" || nightAsks(clue.at).length) wrong.push(id + ": the dead speak"); state.dead = []; }
    delete state.flags.night; if (nightClueAt(clue.at) || nightText(clue.at, "x") !== "x") wrong.push(id + ": shown to an older save");
    state.flags.night = id;
  }
  state.flags.night_found = "twelve-light"; state.flags.night_known = "key";
  start(2, { day: "2026-12-25" }); const day = state.flags.night;
  if (state.flags.night_known !== "twelve-key-light") wrong.push("today's ship forgets what was found: " + state.flags.night_known);
  localStorage.clear(); resetRunState(); start(3, { day: "2026-12-25" });
  if (state.flags.night !== day || state.flags.night_known !== undefined) wrong.push("today's ship is not the same for everybody");
  start(4, { again: true }); if (state.flags.night !== day) wrong.push("today's ship again is another one");
  // SUN-FIRST-NIGHT-02: a player who never takes Vess aboard, and looks at everything else, is still given the rest of the list.
  localStorage.clear(); shipMemoryForget(); resetRunState(); let without = 0;
  while (without++ < 8) {
    start(10 + without, {}); state.flags.night_found = nightJoin(nightList(state.flags.night).filter(id => NIGHT_CLUES[id].who !== "vess")) || "none";
    if (nightSolved({ answer: "boat", found: [...nightList(state.flags.night_known), ...nightList(state.flags.night_found)] })) break;
  }
  // One that was on the screen and not looked at is given again. One that the player never came to lets another go first.
  localStorage.clear(); resetRunState(); start(30, {}); const [one, two] = nightList(state.flags.night); state.flags.night_met = one; start(31, {});
  if (!nightList(state.flags.night).includes(one) || nightList(state.flags.night).includes(two)) wrong.push("what comes again: " + state.flags.night);
  if (without > 5) wrong.push("cannot be shown without Vess: " + state.flags.night_known);
  state.flags.night_known = nightJoin(all); start(5, {});
  if (state.flags.night !== "none" || state.flags.night_door !== "open" || !validImportedSnapshot(snapshotState())) wrong.push("a run with nothing left to notice");
  // Today's ship is the same for somebody who knows everything, and has no door six. An older run that was there isn't sent again.
  start(5, { day: "2026-12-25" }); if (state.flags.night !== day || state.flags.night_door) wrong.push("today's ship, for somebody who knows");
  state.flags.night_door = "lit"; start(5, {}); if (state.flags.night_door !== "told" || state.flags.night !== "none") wrong.push("door six twice");
  const raw = JSON.stringify(snapshotState());
  for (const mark of ["name", "circles"]) { state.flags.door_mark = mark; if (!smallLine("sixth") || !/door six/.test(smallLine("sixth").text)) wrong.push("nobody remembers what was put on door six: " + mark); }
  delete state.flags.door_mark;
  if (NIGHT_IDS.length !== Object.keys(NIGHT_CLUES).length || !NIGHT_IDS.every(id => NIGHT_CLUES[id])) wrong.push("a clue that no save can hold");
  for (const list of ["twelve-buckle-hold-key", "bunks-light-push", "line-paint-lamp"]) { // as the saves of close-out .52 have them
    const file = JSON.parse(raw); file.flags.night_known = list; if (!validImportedSnapshot(file)) wrong.push("refuses an older save with " + list);
  }
  for (const key of ["night", "night_met", "night_known", "night_found", "night_door", "door_mark"]) for (const bad of ["", "boat", "key-twelve", "key-key", true, 3, null]) {
    const file = JSON.parse(raw); file.flags[key] = bad; if (validImportedSnapshot(file)) wrong.push("imports " + key + " " + bad);
  }

  // C.
  const verdict = (answer, found) => nightVerdict({ answer, found });
  for (const answer of ["wreck", "ship", "crew"]) {
    if (verdict(answer, []) !== NIGHT_PERHAPS) wrong.push(answer + ": turned down for nothing");
    if (verdict(answer, all) === NIGHT_PERHAPS) wrong.push(answer + ": still stands with everything found");
    if (nightSolved({ answer, found: all })) wrong.push(answer + ": is right");
  }
  for (const id of all) {
    const not = NIGHT_CLUES[id].not;
    if (!Object.keys(not).length || not[NIGHT_TRUTH] || Object.keys(not).some(answer => !NIGHT_ANSWERS[answer])) wrong.push(id + ": speaks against nothing, or against what happened");
  }
  const kinds = Object.keys(NIGHT_CASE).map(part => all.filter(id => NIGHT_CLUES[id].shows === part));
  if (kinds.some(ids => ids.length < 3)) wrong.push("too few of one kind to miss one");
  const least = kinds.flatMap(ids => ids.slice(0, NIGHT_NEEDS));
  if (!nightSolved({ answer: "boat", found: least }) || verdict("boat", least)) wrong.push("two of each kind do not show it");
  for (const id of least) { const found = least.filter(other => other !== id); if (nightSolved({ answer: "boat", found }) || !verdict("boat", found).startsWith("Perhaps. ")) wrong.push("shown without " + id); }

  // D.
  localStorage.clear(); shipMemoryForget(); resetRunState();
  const page = id => document.getElementById("remains-night-" + id), lines = id => page(id).children.map(el => el.textContent), remains = () => { shipMemoryRecordRun("Fracture", 1); renderMemoryBoard("what-remains"); };
  start(6, {}); remains(); if (page("lead").textContent) wrong.push("a page about nothing");
  state.flags.night_met = "twelve"; remains();
  if (page("lead").textContent !== NIGHT_LEAD || !page("missed").textContent.startsWith(NIGHT_CLUES.twelve.missed) || lines("answers").length) wrong.push("what the run walked past");
  state.flags.night_found = "twelve"; remains();
  if (lines("found")[0] !== NIGHT_CLUES.twelve.board || page("missed").textContent || lines("answers").length !== 4) wrong.push("what the run found");
  start(7, {}); state.flags.night_found = state.flags.night_met = nightJoin(least.filter(id => id !== "twelve")); remains();
  if (lines("before")[0] !== NIGHT_CLUES.twelve.board || lines("found").includes(NIGHT_CLUES.twelve.board)) wrong.push("what was found before");
  answerMemoryNight("boat", "remains-night"); if (lines("verdict").at(-1) !== NIGHT_ON || lines("before").length) wrong.push("the answer, after the run");
  start(8, {}); state.flags.night_door = "arrived"; remains(); if (page("lead").textContent) wrong.push("a page about what's known");

  // E.
  localStorage.clear(); shipMemoryForget(); resetRunState();
  const box = document.getElementById("memory-night"), hidden = () => box.classList.contains("hidden");
  const texts = id => document.getElementById("memory-night-" + id).children.map(el => el.textContent);
  start(6, {}); renderMemoryBoard("title"); if (!hidden()) wrong.push("on the board before a run has ended");
  shipMemoryRecordRun("Fracture", 1); renderMemoryBoard("title"); if (!hidden()) wrong.push("on the board with nothing found");
  if (shipRemembersEchoLine("dying")) wrong.push("his hands, unasked");
  state.flags.night_found = "twelve"; shipMemoryRecordRun("Fracture", 1); renderMemoryBoard("title");
  if (hidden() || JSON.stringify(texts("found")) !== JSON.stringify([NIGHT_CLUES.twelve.board])) wrong.push("does not list what was found");
  if (texts("answers").length !== 4 || texts("verdict").length) wrong.push("the question before an answer");
  answerMemoryNight("wreck"); if (texts("verdict")[0] !== NIGHT_CLUES.twelve.not.wreck || night().answer !== "wreck") wrong.push("a wrong answer");
  answerMemoryNight("boat"); if (!/^Perhaps/.test(texts("verdict")[0])) wrong.push("the right answer, not shown");
  if (shipMemoryAnswerNight("elves") || night().answer !== "boat") wrong.push("takes any answer");
  state.flags.night_found = nightJoin(least); shipMemoryRecordRun("Fracture", 1); renderMemoryBoard("title");
  if (texts("answers").length !== 1 || texts("verdict").length !== NIGHT_ACCOUNT.length + 1) wrong.push("the account");
  if (shipRemembersEchoLine("dying") !== SHIP_ECHO_NIGHT) wrong.push("his hands");
  shipMemoryForget(); renderMemoryBoard("title"); if (!hidden() || night().found.length || night().answer) wrong.push("the ship did not forget");
  const words = [...all.flatMap(id => [NIGHT_CLUES[id].board, NIGHT_CLUES[id].look, ...Object.values(NIGHT_CLUES[id].not)]), ...Object.values(NIGHT_ANSWERS), ...NIGHT_ACCOUNT];
  Math.random = realRandom;
  return { wrong: [...new Set(wrong)].slice(0, 12), seen: Object.keys(seen).length, looks, atRun, doors, words, image: NIGHT_IMAGE };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.ok(out.seen >= 6, `${out.seen} clues met`);
// Orders are given at random here, so now and then a run loses whoever it takes: then it's a run or two later, and never out of reach.
assert.ok(out.atRun.every(run => run >= 2 && run <= 5) && out.atRun.filter(run => run <= 3).length >= 7, `shown after runs ${out.atRun}`);
// Door six waits for a place of its own. A run that is full of the crew's own stories may have none, and then the next run goes by it (1 player in 32, 2027-01-01).
assert.ok(out.doors.every((run, n) => run > out.atRun[n] && run <= out.atRun[n] + 2) && out.doors.filter((run, n) => run === out.atRun[n] + 1).length >= 7, `door six in runs ${out.doors}`);
assert.ok(existsSync(resolve(ROOT, out.image)), "the picture is in the tree");
// The breach only: nothing here settles the cascade, the berths or the Commander's boarding (ROADMAP §2).
for (const line of out.words) assert.doesNotMatch(line, /cascade|manifest|selection|projection|Commander/i);
assert.doesNotMatch(readFileSync(resolve(ROOT, "src/first-night.js"), "utf8"), /Math\s*\.\s*random|shipMemory\w*\(/);
console.log(`PASS sun-playerflow-first-night (10 clues, ${out.looks} looked at in play; ${out.atRun.length} players could show the answer after runs ${out.atRun.join(", ")})`);
