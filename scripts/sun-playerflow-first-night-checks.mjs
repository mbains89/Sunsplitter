#!/usr/bin/env node
// SUN-FIRST-NIGHT-01 (L-070): what tore the docking ring open, found out over several runs.
//   A. played through: a run has up to three things to notice, each after the scene's own text and orders, free, and leaving by the
//      scene's own free exit, so no screen is added; none comes back once it was found; a player who always looks can show the answer by the end of the fourth run at the latest;
//   B. nobody dead speaks a clue; an older save shows nothing; today's ship has the same three for everybody and forgets nothing; imports are checked;
//   C. a wrong answer meets something that was found, the right one says what it lacks, and two of each kind show it;
//   D. the board is empty until a run has found something, lists only that, and prints the account only once it is shown; Rourke's hands follow it; forgetting the ship clears it.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const proto = Object.getPrototypeOf(document.getElementById("title-screen"));
  if (typeof proto.replaceChildren !== "function") proto.replaceChildren = function () { this.children = []; this.textContent = ""; };
  const wrong = [], realRandom = Math.random;
  const seeded = seed => { let v = seed >>> 0; return () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; }; };
  const start = (seed, opts) => { cancelCinematic(); Math.random = seeded(seed); if (!beginFreshCampaign({ persist: true, slot: 1, ...opts })) wrong.push("did not start"); cancelCinematic(); };
  const free = c => !c.effects && !c.requires;
  const flags = c => Object.fromEntries(Object.entries(c.flag || {}).filter(([key]) => !key.startsWith("said_"))); // SUN-SMALL-ANSWERS-01: what was said, and no more
  const night = () => shipMemoryRead().night;

  // A.
  const seen = {}; let looks = 0, atRun = [];
  for (let player = 1; player <= 12; player++) { // enough of them that every clue is met by somebody
    localStorage.clear(); shipMemoryForget(); resetRunState();
    let run = 0;
    while (run++ < 6) {
      start(player * 100 + run, {});
      const before = nightList(state.flags.night_known), drawn = nightList(state.flags.night), rnd = seeded(player * 1000 + run);
      if (drawn.some(id => before.includes(id))) wrong.push("gives a found one again");
      document.getElementById("ending-title").textContent = "";
      for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
        const open = document.getElementById("choices").children.filter(b => !b.disabled && typeof b.onclick === "function");
        if (!open.length) { wrong.push("stuck at " + state.scene); break; }
        const clue = nightClueAt(state.scene);
        if (!clue) { open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic(); continue; }
        const scene = scenes[state.scene], own = typeof scene.choices === "function" ? scene.choices() : scene.choices;
        // The night shift's own two exits are free, and each is one screen from there: this one skips it.
        const exit = own.find(c => c.next === clue.next && free(c)) || own.find(c => free(c) && !Object.keys(flags(c)).length && scenes[c.next].choices.some(on => on.next === clue.next && free(on)));
        if (!exit || JSON.stringify(flags(exit)) !== JSON.stringify(clue.flag || {})) wrong.push(clue.id + ": the scene has no such free exit of its own");
        const see = typeof clue.see === "function" ? clue.see() : clue.see;
        if (!document.getElementById("story").innerHTML.includes(sceneTextHtml(see))) wrong.push(clue.id + ": not on the screen");
        const stats = JSON.stringify([state.integrity, state.supplies, state.cohesion, state.embryos]);
        const last = open[open.length - 1], entry = scenes[clue.next].onEnter; let after = "";
        scenes[clue.next].onEnter = () => { after = JSON.stringify([state.integrity, state.supplies, state.cohesion, state.embryos]); return entry && entry(); };
        last.onclick(); scenes[clue.next].onEnter = entry;
        if (after && after !== stats) wrong.push(clue.id + ": costs something");
        const reply = clue.reply.map(line => typeof line === "string" ? line : line.text);
        if (state.scene === clue.next && !reply.every(line => document.getElementById("story").innerHTML.includes(line))) wrong.push(clue.id + ": the reply was not printed");
        if (!nightList(state.flags.night_found).includes(clue.id)) wrong.push(clue.id + ": was not kept");
        seen[clue.id] = 1; looks++;
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(clue.id + ": does not import");
      }
      const found = night().found;
      if ([...before, ...nightList(state.flags.night_found)].some(id => !found.includes(id))) wrong.push("the board missed one");
      if (nightSolved({ found, answer: "boat" })) break;
    }
    atRun.push(run);
  }

  // B.
  localStorage.clear(); shipMemoryForget(); resetRunState();
  start(1, {}); const all = NIGHT_IDS;
  for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
  for (const id of all) {
    const clue = NIGHT_CLUES[id]; state.flags.night = id;
    if (!nightClueAt(clue.at)) wrong.push(id + ": not offered");
    if (nightClueAt("wake")) wrong.push(id + ": offered in another scene");
    // SUN-FIRST-NIGHT-03: both men are back. The warm bunks sent a late evening back to the first rescue.
    if (clue.at === "debt_notice" && !scenes.debt_notice.choices.some(c => c.next === nightClueAt(clue.at).next)) wrong.push(id + ": leads somewhere that the scene doesn't");
    if (clue.who) { state.dead = [clue.who]; if (nightClueAt(clue.at) || nightText(clue.at, "x") !== "x" || nightChoices(clue.at, []).length) wrong.push(id + ": the dead speak"); state.dead = []; }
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
  if (without > 5) wrong.push("cannot be shown without Vess: " + state.flags.night_known);
  state.flags.night_known = nightJoin(all); start(5, {});
  if (state.flags.night !== "none" || !validImportedSnapshot(snapshotState())) wrong.push("a run with nothing left to notice");
  const raw = JSON.stringify(snapshotState());
  for (const key of ["night", "night_known", "night_found"]) for (const bad of ["", "boat", "key-twelve", "key-key", true, 3, null]) {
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
  return { wrong: [...new Set(wrong)].slice(0, 12), seen: Object.keys(seen).length, looks, atRun, words, image: NIGHT_IMAGE };
})())`, 110_000));
assert.deepEqual(out.wrong, []);
assert.equal(out.seen, 10);
assert.ok(out.atRun.every(run => run >= 3 && run <= 4), `shown after runs ${out.atRun}`);
assert.ok(existsSync(resolve(ROOT, out.image)), "the picture is in the tree");
// The breach only: nothing here settles the cascade, the berths or the Commander's boarding (ROADMAP §2).
for (const line of out.words) assert.doesNotMatch(line, /cascade|manifest|selection|projection|Commander/i);
assert.doesNotMatch(readFileSync(resolve(ROOT, "src/first-night.js"), "utf8"), /Math\s*\.\s*random|shipMemory\w*\(/);
console.log(`PASS sun-playerflow-first-night (10 clues, ${out.looks} looked at in play; ${out.atRun.length} players could show the answer after runs ${out.atRun.join(", ")})`);
