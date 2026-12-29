// SUN-TIGHT-RUN-01: screens that only finish what the last order started are told on the next screen.
// Checks, through the real engine:
//   1. the list: every folded screen exists, is written without an ending, and none is an adult scene or a
//      death; each plate one would have shown is shown by a scene that keeps its screen,
//      on this run or on every other (SHARED_PLATES, SUN-FEWER-TAPS-01);
//   2. an older run (event order never drawn) shows every one of them as its own screen, and so does a save made on one;
//   3. a folded screen's entry writes, its words and the words of the order before it all reach the next screen, in order;
//   4. a real choice, a broken promise to Tomas, and a corridor about to quote him always get the screen;
//   5. seeded whole runs: no folded or passed screen with a bare exit is ever left standing, nothing gets stuck, every run
//      ends, and no dead crew member is given a line in the folded words;
//   6. the three long screens lose only paragraphs from their own list, and only over the limit.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const run = (code, ms = 110000) => JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((()=>{ persistSave = () => true; ${code} })())`, ms));

const list = run(`
  beginFreshCampaign({}); state.dead = []; Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
  const uses = {};
  for (const [telling, round] of [["b", "2"], ["a", "3"], ["a", "1"]]) for (const [id, scene] of (Object.assign(state.flags, { telling, round }), Object.entries(scenes))) (uses[resolveSceneImage(id, scene)] ||= []).push(id);
  const all = [...FOLDED_SCREENS, ...PASSED_SCREENS];
  return {
    missing: all.filter(id => !scenes[id]),
    adult: all.filter(id => isIntimateScene(id, scenes[id]) || /sex|romance|rear|intimate/.test(id)),
    deaths: all.filter(id => /_end$/.test(id)),
    // A corridor is passed only when nothing in it is open, so its own picture shows on every other visit (SUN-NEW-PICTURES-01).
    alone: all.filter(id => id !== "vault_sacrifice" && !["act2_spine_next", "act3_spine_next", "spine_late"].includes(id) && uses[resolveSceneImage(id, scenes[id])].every(other => all.includes(other))), // the vault order shows its own plate first
    older: all.filter(id => { resetRunState(); return foldedExit(id) !== null; })
  };`);
assert.deepEqual(list, { missing: [], adult: [], deaths: [], alone: [], older: [] });

const told = run(`
  const fresh = () => { beginFreshCampaign({}); state.dead = []; Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); state.flags.vault_sacrifice = "future"; };
  const story = () => document.getElementById("story").innerHTML;
  const out = {};
  fresh(); state.scene = "act3_vault_face"; pendingChoiceReply = choiceReplyLines("THE ORDER BEFORE IT.");
  showScene("act3_vault_face_read");
  out.read = { scene: state.scene, order: story().indexOf("THE ORDER BEFORE IT."), words: story().indexOf("E-6104"), wrote: state.flags.vault_face_read === true };
  fresh(); showScene("act3_vault_face_read", { resume: true }); out.resumed = state.scene;
  fresh(); showScene("act3_vault_face_read", { skipOnEnter: true }); out.skipped = state.scene;
  fresh(); state.crisisPath = "custody"; state.flags.custody_answer = "possession"; state.promises.tomas = "made"; showScene("custody_after"); out.broken = [state.scene, state.promises.tomas];
  fresh(); state.crisisPath = "custody"; state.flags.custody_answer = "thawed"; state.promises.tomas = "made"; showScene("custody_after"); out.kept = [state.scene === "custody_after", state.promises.tomas];
  fresh(); showScene("pregnancy_check"); out.lena = state.scene;
  fresh(); state.dead = ["lena"]; showScene("pregnancy_check"); out.noLena = state.scene === "pregnancy_check";
  fresh(); delete state.flags.vault_sacrifice; state.flags.water_joint = "held"; showScene("vault_sacrifice"); out.vault = state.scene;
  // Jiro can't answer from the top of the screen that he is carried in on.
  fresh(); delete state.crisisPath; out.jiro = [null, "made"].map(promise => { state.promises.lena = promise; return !!foldedExit("observation_nightshift_ask"); });
  out.result = !!foldedExit("vault_sacrifice");
  // A thing to notice (SUN-FIRST-NIGHT-01) is a real choice, so the screen that carries it opens.
  fresh(); state.crisisPath = "custody"; const bare = !!foldedExit("custody_after"), clues = nightChoices;
  nightChoices = (id, choices) => [...choices, { text: "Look closer.", next: "names_up" }]; out.clue = [bare, foldedExit("custody_after")]; nightChoices = clues;
  return out;`);
assert.deepEqual([told.jiro, told.result], [[true, false], true]);
assert.deepEqual(told.clue, [true, null], "a clue keeps the screen");
assert.equal(told.read.scene === "act3_vault_face_read", false);
assert.ok(told.read.wrote && told.read.order >= 0 && told.read.words > told.read.order, `the order, then the folded words: ${JSON.stringify(told.read)}`);
assert.deepEqual([told.resumed, told.skipped], ["act3_vault_face_read", "act3_vault_face_read"]);
assert.deepEqual(told.broken, ["custody_after", "broken"], "a broken promise keeps its own screen");
assert.deepEqual(told.kept, [false, "kept"]);
assert.equal(told.lena, "pregnancy_check");
assert.equal(told.noLena, false);
assert.equal(told.vault, "vault_sacrifice", "the vault order itself is a screen");

const runs = run(`
  const fold = foldScreen, seen = {}, problems = [], lengths = []; let folds = 0;
  foldScreen = (id, exit) => {
    seen[id] = (seen[id] || 0) + 1; folds++;
    const text = scenes[id].text, words = FOLDED_SCREENS.has(id) ? String(typeof text === "function" ? text() : text) : "";
    for (const key of state.dead) if (crew[key] && new RegExp("(says|said) " + crew[key].first + "\\\\b|" + crew[key].first + " (says|said)\\\\b").test(words)) problems.push(id + " gives a line to " + key);
    fold(id, exit);
  };
  for (let r = 0; r < 40; r++) {
    const rnd = Math.random = seededRandom(5150 + r); beginFreshCampaign({}); let steps = 0;
    for (; steps < 500; steps++) {
      if (state.scene === "ending_check") break;
      const at = scenes[state.scene];
      if (!at) { problems.push("missing " + state.scene); break; }
      if (foldedExit(state.scene)) problems.push("left standing: " + state.scene);
      const open = (typeof at.choices === "function" ? at.choices() : at.choices).filter(choiceIsOpen);
      if (!open.length) { problems.push("stuck at " + state.scene); break; }
      makeChoice(open[Math.floor(rnd() * open.length)]);
    }
    if (steps === 500) problems.push("run " + r + " never ends");
    lengths.push(steps);
  }
  return { problems, seen, folds, lengths };`);
assert.deepEqual(runs.problems, []);
assert.ok(runs.folds / 40 >= 4, `a run folds several screens: ${runs.folds / 40}`);
assert.ok(Object.keys(runs.seen).length >= 14, `most of the list is met: ${Object.keys(runs.seen)}`);

const long = run(`
  const out = [];
  for (const [id, [limit, spare]] of Object.entries(SPARE_PARAGRAPHS)) {
    const body = Array(limit).fill("word").join(" "), lines = spare.map((words, i) => "p" + i + " " + words + " q");
    beginFreshCampaign({});
    const full = [body, ...lines, "THE END."].join("\\n\\n");
    out.push([id, tightText(id, full) === [body, "THE END."].join("\\n\\n"), tightText(id, lines.slice(0, 2).join("\\n\\n")) === lines.slice(0, 2).join("\\n\\n")]);
    resetRunState(); out.push([id + " older", tightText(id, full) === full, true]);
  }
  return out;`);
for (const [id, cut, whole] of long) assert.ok(cut && whole, `${id}: cuts only its own spare paragraphs, and only over the limit`);

console.log(`PASS sun-playerflow-tight-run: ${(runs.folds / 40).toFixed(1)} screens a run told on the next one, ${Object.keys(runs.seen).length} different; older runs, saves, real choices and a broken promise keep the screen; 40 runs end`);
