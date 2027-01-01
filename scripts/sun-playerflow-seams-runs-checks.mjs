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
  quarrel(); if (!/half a patch/.test(crewEpilogues())) told("epilogue", "the plain case has lost its line");
  quarrel(); state.flags.others = "panel"; if (/half a patch/.test(crewEpilogues())) told("epilogue", "half a patch, after the whole of a panel");
  const doors = other => { let n = 0; for (let i = 0; i < 20; i++) { quarrel(); state.flags.others = other; state.scene = "act3_spine_next"; if (at("act3_spine_next").some(c => c.next === "pair_seal_ledger")) n++; } return n; };
  if (!doors("")) told("pair_seal_ledger", "the plain case has lost its door"); if (doors("panel")) told("pair_seal_ledger", "a quarrel over half of the paste, which all went for food");
  return wrong;
})())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SEAMS-RUNS PASS: later-run orders answer what their telling asks, and nobody forgets them afterward");
