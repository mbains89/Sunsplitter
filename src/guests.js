// Sunsplitter — guests.js
// SUN-GUESTS-01: what the trial stories of somebody new have in common (src/nico.js, src/gabriel.js, src/two-men.js, src/ship-mind.js, src/paws.js). Each is a long
// side story (SIDE_LONG, src/shorter-run.js) with three owed scenes, in the same three places of a run, and no run has two of them. Each file puts its own in here, and
// the game reads them from here, so that any one of them can go in, or be left out, by itself.

// Where the three parts stand: in front of the radio signal, in the quiet before the lower ring is thought about again, and in front of the late crisis.
const GUEST_PLACES = { first: ["transmission"], second: ["act3_reckoning_pattern", "observation_nightshift", "act2_spine_next"], third: ["act3_crisis_declare", "faction_split"] };
// What the one big order of each does to hull, cohesion and supplies (BIG_NUMBERS, src/big-orders.js). Everything else with them is talk.
const GUEST_NUMBERS = {};
// The answers of all of them, for the saves (src/engine-save.js).
const GUEST_ANSWERS = {};
// A question on everybody's sheet: { ask, met(), word(who) } by its id (src/crew-word.js, src/engine-crew-sheet.js).
const GUEST_QUESTIONS = {};
// One line in the big decisions, by scene, and one on the last page. Each function gives a line or "".
const GUEST_LINES = [], GUEST_ENDINGS = [];

const guestHere = side => state.flags.side_long === side;
function guestDue(side, place, more) { return { due: id => guestHere(side) && GUEST_PLACES[place].includes(id) && more(state.flags) }; }
function guestText(id, raw) {
  const line = GUEST_LINES.map(says => says(id)).find(Boolean);
  return line ? beforeQuestion(raw, line, true) : raw;
}
function guestsEndingLine() { return GUEST_ENDINGS.map(says => says()).find(Boolean) || ""; }
function guestQuestions() { return Object.fromEntries(Object.entries(GUEST_QUESTIONS).filter(([, q]) => q.met()).map(([id, q]) => [id, q.ask])); }
function guestWord(who, question) { const q = GUEST_QUESTIONS[question]; return q && q.met() ? q.word(who) : ""; }
// The first few of the living with something to say, in the order that they're written.
function guestVoices(lines, most) { return Object.keys(lines).filter(isAlive).slice(0, most).map(who => lines[who]); }
