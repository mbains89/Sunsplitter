// Sunsplitter — tellings.js
// SUN-SECOND-TELLING-01 and SUN-THIRD-RUN-01. The scenes that every run goes through, told a second way and a third. The first
// two take turns, so two runs in a row never open on the same words (flags.telling, drawn in beginFreshCampaign), and every
// third run has the third. An older save has no flag and reads the telling in the scene files. SUN-NEW-PLAYER-01: a player's
// first run is told the second, the plainer of the two.
//
// The words are in five files, by part of the story, with every telling of a scene in the same one:
//   tellings-1-first-orders.js, tellings-2-vault.js, tellings-3-jiro-and-vess.js, tellings-4-corridor.js, tellings-5-last-order.js
// A scene that gets another telling goes in the file for its part.
//
// Only the text is there. Each scene keeps its own choices, gates, writes and image, and asks toldAgain(), toldThird() or
// toldOtherwise() at the top of its text. The same things are true in all the tellings: whoever is dead is in none of them, every
// order that the first answers the others answer too, and any figure that a choice depends on is said. So a new fact, line or
// condition in one of these scenes goes in all of them. scripts/sun-playerflow-second-telling-checks.mjs and
// sun-playerflow-third-late-checks.mjs read them against each other.

const TOLD_AGAIN = {}; // the second telling, by scene
const TOLD_THIRD = {}; // the third, for scenes that have all three
const THIRD_LATE = {}; // the third, for scenes that have both of their first two in their own files, and call it by name

function toldAgain() { return state.flags.telling === "b"; }

// The next run's telling. was: the last run's, or null when there was no last run, or one from before there were two.
function nextTelling(was) {
  return was === "b" ? "a" : "b";
}

// SUN-THIRD-RUN-01: two tellings take turns, so a third run is told what the first was. Scenes that every run meets more
// than once go by the round instead: 1, 2, 3, and then 1 again. A save from before rounds goes by its telling.
const RUN_ROUNDS = ["1", "2", "3"];
function runRound() { return Number(state.flags.round) || (toldAgain() ? 1 : 2); }
function byRound(ways) { return ways[runRound() - 1]; }
// was: the last run's round, or null; told: the last run's telling, or null.
function nextRound(was, told) {
  const last = Number(was) || (told ? (told === "b" ? 1 : 2) : 0);
  return String(last % RUN_ROUNDS.length + 1);
}

// True in every third run, whichever of the two the run before was told.
function toldThird() { return state.flags.round === "3"; }
// One line that has a wording for each telling.
function inTelling(first, second, third) { return toldThird() ? third : toldAgain() ? second : first; }
// The words for a scene that has more than one telling, or null when this run has the ones in the scene itself.
function toldOtherwise(id) {
  if (toldThird() && TOLD_THIRD[id]) return TOLD_THIRD[id]();
  return toldAgain() ? TOLD_AGAIN[id]() : null;
}
