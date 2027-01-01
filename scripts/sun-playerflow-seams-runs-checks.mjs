#!/usr/bin/env node
// Where a later run's own orders meet the scenes that were written before them. Each one was seen in a run of the game.
// A: the order that a later run offers answers what that run's telling asks, in the fifth and the sixth run too. B: what the others say of it afterward.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], at = id => { const c = scenes[id].choices; return typeof c === "function" ? c.call(scenes[id]) : c; }, words = id => { const t = scenes[id].text; return String(typeof t === "function" ? t.call(scenes[id]) : t); };
  // Six runs in a row on one slot: every round in both tellings.
  const nextRun = () => { beginFreshCampaign({ persist: false }); cancelCinematic(); return state.flags; };
  const fresh = (round, telling) => { cancelCinematic(); localStorage.clear(); resetRunState(); const f = nextRun(); state.recovered.jiro = true; f.round = round; f.telling = telling; return f; };
  const told = (who, text) => wrong.push(who + ": " + text);

  cancelCinematic(); localStorage.clear(); resetRunState();
  const met = [];
  for (let run = 1; run <= 6; run++) {
    const f = nextRun(), by = "run " + run; met.push(f.round + f.telling);
    for (const [id, words2, words3] of [["intro_elias", "Somebody knocks", "Hang them"], ["lead_prompt", "Write under it", "By turns"]]) {
      const other = at(id).find(c => (c.flag || {}).others), line = /ANYONE WHO DOESN'T TURN UP|WHO SAID YOU COULD/.test(words(id));
      if (!laterRound()) { if (other) told(by, id + " has an order of a later run"); continue; }
      if (!other || !other.text.replace(/^"/, "").startsWith(line ? words2 : words3)) told(by, id + " asks one thing and offers the answer to another: " + (other || {}).text);
    }
  }
  if (new Set(met).size !== 6) told("rounds", "six runs aren't six kinds: " + met);

  // What's in Elias's hands.
  for (const [round, telling] of [["1", "b"], ["2", "a"], ["3", "b"], ["3", "a"]]) for (const [id, thing] of [["intro_elias", "door"], ["lead_prompt", "cup"]]) {
    fresh(round, telling).habits = "names"; const button = habitChoices(id, at(id)).find(c => c.tag === "names"), said = choiceReplyLines(button.reply).map(l => l.text).join(" ");
    if (said.includes(" " + thing) && !words(id).includes(" " + thing)) told(id + " " + round + telling, "there's no " + thing + " in it");
  }

  // He was asked for his numbers (round 3), or held a page up to the window: he knew that somebody was there.
  const hello = () => /Nobody signalled/.test(SMALL_ANSWERS.hello.lines.going);
  fresh("3", "b"); if (!hello()) told("hello", "the plain case has lost its line");
  state.flags.others = "askhim"; if (hello()) told("hello", "nobody signalled, after Mira asked him for his heading");
  fresh("1", "b"); Object.assign(state.flags, { blister_trouble: "page", blister_end: "waited" }); if (hello()) told("hello", "he heard cutting, after he held up a page before the torch was lit");
  fresh("3", "b"); Object.assign(state.flags, { blister_trouble: "quiet", blister_end: "cut" }); if (/tapping/.test(words("act3_reckoning_cut"))) told("act3_reckoning_cut", "he taps, a moment after nobody could hear him");
  fresh("3", "b"); state.flags.margin_spent_extra = true; if (/four left over/.test(words("act3_reckoning_cut"))) told("act3_reckoning_cut", "twenty days in fives, with four left over");

  // All of the drum went for food, and the patch came out of your cabin (round 3): there's no half of it to quarrel over.
  const quarrel = () => { fresh("3", "b"); state.recovered.tomas = true; Object.assign(state.flags, { feedstock: "thin", ship_memory: "jury_rig" }); };
  quarrel(); if (!/only half done/.test(crewEpilogues())) told("epilogue", "the plain case has lost its line");
  quarrel(); state.flags.others = "panel"; if (/only half done/.test(crewEpilogues())) told("epilogue", "half a patch, after the whole of a panel");
  const doors = other => { let n = 0; for (let i = 0; i < 20; i++) { quarrel(); state.flags.others = other; state.scene = "act3_spine_next"; if (at("act3_spine_next").some(c => c.next === "pair_seal_ledger")) n++; } return n; };
  if (!doors("")) told("pair_seal_ledger", "the plain case has lost its door"); if (doors("panel")) told("pair_seal_ledger", "a quarrel over half of the paste, which all went for food");

  // The roster that he gives you in telling a is a finished one: his notebook doesn't wait for the first.
  for (const [telling, waits] of [["b", true], ["a", false]]) { fresh("1", telling).elias_power = "limited"; if (/wait for a roster/.test(notebookText("elias", "Landfall")) !== waits) told("notebook", "Elias and his roster, telling " + telling); }

  // The ring froze and everybody moved in behind the vault; then the vault's heat went through that ring.
  const heat = vault => { fresh("2", "a"); state.crisisPath = "custody"; Object.assign(state.flags, { vault_sacrifice: vault, custody_answer: "possession" }); return whatRemainsCrisisFact() + " " + crisisAfterLine(false); };
  if (!/where the crew slept/.test(heat("future"))) told("the heat", "the plain case has lost its line");
  if (/inhabited|where the crew slept/.test(heat("behind"))) told("the heat", "a frozen ring, and everybody lives in it");

  // Amara's house, told another way (a later run): a cat lies on you only where somebody has seen one.
  const house = cat => { fresh("2", "a"); if (cat) state.flags.cat = cat; return LOVE_STORIES.close_amara.more[0].replies[0]().map(l => l.text).join(" "); };
  if (!/the cat on you/.test(house("fed"))) told("close_amara", "the cat has gone"); if (/the cat on you/.test(house(""))) told("close_amara", "a cat, on a ship without one");

  // The third way at the vault is on a button in every second run, told either way: somebody has to have said what it is.
  for (const telling of ["a", "b"]) {
    fresh("2", telling).power = "risk"; if (!at("vault_sacrifice").some(c => c.next === "behind_vault")) told("vault_sacrifice " + telling, "the third way isn't offered");
    if (!/gap/.test(words("vault_sacrifice"))) told("vault_sacrifice " + telling, "a third way on the button, and nobody has spoken of it");
    if (/I looked for a third way|no third option/.test(words("vault_sacrifice"))) told("vault_sacrifice " + telling, "Mira looked for a third way, and there's one on the button");
    fresh("2", telling).vault_sacrifice = "behind"; if (/got half|both hurt/.test(words("act3_crisis_declare")) || !/behind the vault|back of the vault/.test(words("act3_crisis_declare"))) told("act3_crisis_declare " + telling, "the vault kept all its power, and is said to have gone short");
  }

  // The sixth run has the third telling and the roster on the wall, which he has just given you.
  for (const [telling, waits] of [["b", true], ["a", false]]) { fresh("3", telling).elias_power = "limited"; if (/told if there's a roster/.test(words("status")) !== waits) told("status 3" + telling, "Elias and his roster"); }
  return wrong;
})())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SEAMS-RUNS PASS: later-run orders answer what their telling asks, and nobody forgets them afterward");
