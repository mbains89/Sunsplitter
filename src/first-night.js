// Sunsplitter — first-night.js
// SUN-FIRST-NIGHT-01 (L-070): what tore the docking ring open on the first night. One truth, the same
// in every run, that no run can show on its own. The game has never said what the breach was, and nobody aboard knows.
//
// A run has three things to notice, one from each NIGHT_PARTS list: a paragraph at the end of a scene that every run (or nearly
// every run) passes, and one more order there, to look closer. Looking costs nothing and pays nothing. It is given instead of
// another order, so the run spends its attention on it, and what it shows is said in the reply. There is no scene of its own, no
// screen is added, and no page in a run lists what was found.
//
// Between runs the memory board (src/memory-board.js) keeps what was found and asks what tore the ring. An answer that is wrong is
// met with something the player has already found. The right one has to be shown: two things for each of the three NIGHT_CASE parts.
//
// STATE WRITES: flags night (this run's three, joined with "-"), night_found (what this run looked at) and night_known (what the
//   runs before it did), all in the order of NIGHT_CLUES. All absent in an older save, which shows nothing.
// The draw reads the last run's flags, like every other draw, and never the ship memory. It uses no chance except on today's
//   ship. It changes no outcome (L-054).
// The board learns what a run found when the run ends, from the run's own flags. So a run that is given up passes it on to the
//   next one, a save brought over from another device brings it along, and "Forget this ship" loses it until a saved run ends.
// CANON: the late boat, chosen by Manraj from three (docs/SUN_FIRST_NIGHT_PROPOSAL_01.md). It settles the breach only. It says
//   nothing about the cascade, who was given a berth, why the tube shut when it did, or how the Commander came aboard
//   (ROADMAP §2). Nobody says what Rourke was trying to tell anyone. The twelve are never named.
// DEATH: none. DEAD SPEECH: each clue names who must be alive in `who`.

const NIGHT_CLUES = {
  // ── before the vault ──
  twelve: { at: "vault_voice", next: "arc_fork", shows: "outside",
    see: `Now it's reading out what hit the hull on the way up: eleven strikes, each with a size and a speed.\n\n"Door six," it says. "Twelve." It doesn't give a size.`,
    look: "Make it read the last one again.",
    reply: [`"Door six," it says. "Twelve." You ask it how big, and you ask it how fast.`, `"Door six," it says, very patiently. "Twelve."`],
    board: `The ship has a list of what hit it. Eleven of the lines have a size and a speed. The one after them only says DOOR 6. 12.`,
    not: { wreck: `Then why hasn't the last one got a size?` } },
  buckle: { at: "past_leak", next: "transmission", who: "elias", shows: "people",
    see: `He has taken something out of his pocket, and he's turning it over in his fingers. It's about as big as a coin.`,
    look: "\"What have you got there?\"",
    reply: [{ who: "elias", text: `"It came out of Rourke," says Elias. "I was told it was off the ring." He holds it out. It's half of a buckle, off a seat belt. There's a 7 on it.` },
      { who: "elias", text: `"There aren't any seats on the ring," he says.` }],
    board: `Half of a seat-belt buckle came out of the man who died on the first day. It has a 7 on it. There aren't any seats on the docking ring.`,
    not: { wreck: `Then who was wearing the seat belt?`, ship: `Then who was wearing the seat belt?`, crew: `Then who was wearing the seat belt?` } },
  hold: { at: "vault_voice", next: "arc_fork", shows: "people",
    see: `In between the names it has begun to say something else, in a much brighter voice. "Thank you for calling," it says. "You are first in the queue."`,
    look: "Ask it who's calling.",
    reply: [`"Door six," it says. "Please hold." You ask it how long they've been holding. It gives you the time of the breach, to the minute, and then it takes off four.`, `"The caller has not hung up," it says.`],
    board: `The ship has somebody on hold. They rang door six four minutes before the breach.`,
    not: { wreck: `Wreckage doesn't ring first.`, ship: `Then who was calling?`, crew: `Then who was calling?` } },
  key: { at: "past_leak", next: "transmission", who: "elias", shows: "door",
    see: `He has a ring of keys on his belt that he didn't have on the first day. They were Rourke's. There's a gap in them.`,
    look: "\"Which key is missing?\"",
    reply: [{ who: "elias", text: `"Six," says Elias. "It's still in the lock. It's been in the lock since the first night, and it's been turned."` },
      { who: "elias", text: `You ask him which way. He has to decide whether to tell you. "Open," he says. "I put it down to the bang."` }],
    board: `The key to door six is still in the lock. Somebody turned it to OPEN.`,
    not: { wreck: `Then who opened the door?`, ship: `The ship hasn't got hands. Somebody turned a key.`, crew: `Somebody aboard opened a door. That isn't the same thing.` } },
  // ── while the others are coming back ──
  bunks: { at: "debt_notice", get next() { return debtNoticeNext(); }, shows: "people",
    see: () => rescueSettled("tomas") ? `That rail is still warm, halfway along the berths.` // SUN-WHOLE-RUN-02: the second time the private hours end
      : `You come back by way of the berths. Halfway down the row you put your hand on the rail of an empty bunk, and it's warm.`,
    look: "Count the warm bunks.",
    reply: [`There are twelve, all in a row, with the heaters on low. You ask the ship why. "An hour before arrival," it says, as if it were reading you a rule.`, `It has been an hour before arrival since the first night.`],
    board: `Twelve empty bunks have been kept warm since the first night. The ship does that for an hour before somebody arrives.`,
    not: { wreck: `The ship doesn't warm a bunk for wreckage.` } },
  light: { at: "hold_bolts", next: "act3_spine_next", who: "tomas", shows: "people",
    see: `He puts the wrench down. "I was at the annex window, the night that it tore," he says. "There was a light out there. I've not said."`,
    look: "\"What sort of light?\"",
    reply: [{ who: "tomas", text: `"A lamp, on the front of something," says Tomas. "It was behind us, and it was catching up. It went off and on, the way you'd flash a car that had left its lights on."` },
      { who: "tomas", text: `He picks the wrench up again. "I waved," he says.` }],
    board: `There was a lamp behind the ship that night. It was catching up, and it was flashing.`,
    not: { wreck: `Wreckage doesn't flash its lights.`, ship: `Then what was the light?`, crew: `Then what was the light?` } },
  push: { at: "act3_reckoning_pattern", next: "act3_reckoning_heading", shows: "outside",
    see: () => isAlive("mira") ? `Mira has scrolled back past all of it, to the first night. "There's this as well," she says. "I logged it as the breach. I've never liked it."`
      : `Further back in the same log is the first night. Somebody has written BREACH against it. It's the wrong shape.`,
    get look() { return isAlive("mira") ? "\"What's wrong with BREACH?\"" : "Look at the shape of it."; },
    get reply() {
      return isAlive("mira") ? [{ who: "mira", text: `"A strike goes straight through. It's over before the needle moves," says Mira. "This leaned on us. Something heavy came up against door six at four meters a second, and it went on leaning until the ring let go."` },
        { who: "mira", text: `She shuts the log. "I don't know what does that," she says. "I wrote BREACH because there was a box."` }]
        : [`A strike goes straight through, and it's over before the needle moves. This leaned. Something heavy came up against door six at four meters a second, and it went on leaning until the ring let go.`];
    },
    board: `Something heavy came up against door six, about as fast as a person can run. It leaned on the ring until the ring let go.`,
    not: { wreck: `Wreckage goes straight through. It doesn't lean.`, ship: `Then what was leaning on the door?`, crew: `Then what was leaning on the door?` } },
  // ── after everybody who is coming has come ──
  line: { at: "vess_boarding", next: "vess_offer", who: "vess", shows: "door",
    see: `Vess: There's a rope on your door six.`,
    look: "\"What kind of rope?\"",
    reply: [{ who: "vess", text: `"A throwing line," says Vess. "It's made off on your rail, with a proper hitch. The other end has been pulled apart." She waits the full interval. "Somebody threw it to somebody."` },
      { who: "vess", text: `"I took the aft collar," she says. "I didn't like to use a door that was busy."` }],
    board: `There's a throwing line tied to the rail outside door six, with a proper hitch. The other end has been pulled apart.`,
    not: { wreck: `Nobody throws a line to wreckage.`, ship: `Then who was the line for?`, crew: `Somebody aboard threw a line. That isn't the same thing.` } },
  paint: { at: "spine_late", next: "faction_split", flag: { spine_late: "done" }, shows: "outside",
    get see() { return state.flags.spine_late === "open" ? "" : `You stop at the docking ring, where it's torn. You've never looked at it for long.`; }, // said once
    get look() { return state.flags.spine_late === "open" ? "Spend what's left of the evening at the torn docking ring." : "Spend what's left of the evening looking at it."; },
    reply: [`All the edges bend inward. There's orange paint along one of them. It has been laid on thick and smeared, the way it is when a car has been along a wall.`, `There's nothing orange on this ship. You go round again, to be sure.`],
    board: `The torn edges of the ring bend inward. One of them has orange paint on it, and nothing on the ship is orange.`,
    not: { ship: `The edges bend inward. It came from outside.`, crew: `The edges bend inward. It came from outside.` } },
  lamp: { at: "observation_nightshift", next: "act3_lethal_lena_clock", who: "jiro", shows: "door",
    see: `There's a sighting tube clamped to the rail beside him. It isn't pointed at a star. It's pointed back along the ship.`,
    look: "Ask him what that one's for.",
    reply: [{ who: "jiro", text: `"Door six," says Jiro. "There's a lamp outside it. I could see it from the blister. I measured from it for nineteen days, because it was the one thing out there that I could be sure was us."` },
      { who: "jiro", text: `He gives the tube a quarter turn. "It can only be lit from inside, by hand," he says. "I've been meaning to thank somebody."` }],
    board: `The lamp outside door six is lit. It can only be lit by hand, from inside.`,
    not: { wreck: `Nobody lights a lamp for wreckage.`, ship: `Then who lit the lamp?`, crew: `Somebody aboard lit a lamp. That isn't the same thing.` } }
};
const NIGHT_IDS = Object.keys(NIGHT_CLUES);
// A run is given the first of each list that no run has found yet. One that the last run was given and did not find lets the
// others go first, so that a player who never takes Vess aboard is not given her clue in every run, and nothing else.
const NIGHT_PARTS = [["twelve", "buckle", "hold", "key"], ["bunks", "light", "push"], ["line", "paint", "lamp"]];

// The question on the memory board, its four answers, and what the right one still lacks with nothing or one thing to show for it.
const NIGHT_QUESTION = "What tore the docking ring open?";
const NIGHT_ANSWERS = { wreck: "A piece of wreckage hit it.", ship: "The ship did it. It was never finished.", crew: "Somebody aboard did it.", boat: "Somebody was trying to get in." };
const NIGHT_TRUTH = "boat";
const NIGHT_NEEDS = 2;
const NIGHT_CASE = {
  outside: [`Nothing says that it came from outside.`, `You've one thing that says it came from outside, and one thing can be a mistake.`],
  people: [`Nothing says that there was anybody there.`, `You've one thing that says there was somebody there, and one thing can be a mistake.`],
  door: [`Nothing says that anybody here knew.`, `You've one thing that says somebody here went to the door, and one thing can be a mistake.`]
};
const NIGHT_PERHAPS = `It could have been. Nothing that you've found says it wasn't.`;
const NIGHT_IMAGE = "images/ship_exterior_2.jpg";
const NIGHT_ACCOUNT = [
  `They came after you.`,
  `When the tube shut there were still people on the other side of it. Twelve of them found a boat. It was orange, and it was only ever meant to go from one side of the yard to the other. It took them half the night to catch up.`,
  `They rang. The ship thanked them for calling, and told them that they were first in the queue.`,
  `One person noticed. His name was Marcus Rourke, and he had the key to door six. He lit the lamp, and he opened the door, and he threw them a line. They caught it.`,
  `They'd used everything they had to reach you. There was nothing left to stop with.`,
  `The ship wrote it down properly. DOOR 6. 12. Everybody took that for the twelfth strike. It was how many there were to let in.`,
  `The bunks are still warm.`
];

// "none", or some of the ids, each once and in written order: the only spellings a save may hold.
function isNightList(value) {
  if (value === "none") return true;
  if (typeof value !== "string" || !value) return false;
  const ids = value.split("-");
  return NIGHT_IDS.filter(id => ids.includes(id)).join("-") === value;
}
function nightList(value) { return isNightList(value) && value !== "none" ? value.split("-") : []; }
function nightJoin(ids) { return NIGHT_IDS.filter(id => ids.includes(id)).join("-"); }

// A new run. `runs` are the flags of the runs that may be the last one (lastRuns, src/engine.js). Today's ship draws from its
// date, so it does not look at them, but it still carries what they found for the run after it.
function drawNight(runs, day) {
  const known = nightJoin(runs.flatMap(flags => [...nightList(flags.night_known), ...nightList(flags.night_found)]));
  if (known) state.flags.night_known = known;
  const missed = runs.flatMap(flags => nightList(flags.night));
  const pick = part => {
    if (day) return part[Math.floor(chance() * part.length)];
    const left = part.filter(id => !nightList(known).includes(id));
    return left.find(id => !missed.includes(id)) || left[0];
  };
  state.flags.night = nightJoin(NIGHT_PARTS.map(pick)) || "none";
}

// What there is to notice in the scene on screen, or null.
function nightClueAt(sceneId) {
  const found = nightList(state.flags.night_found);
  const id = nightList(state.flags.night).find(key => NIGHT_CLUES[key].at === sceneId && !found.includes(key));
  if (!id || (NIGHT_CLUES[id].who && !isAlive(NIGHT_CLUES[id].who))) return null;
  return { id, ...NIGHT_CLUES[id] };
}
// Called by showScene for every screen, resumed or not, so both tellings of a scene have it.
function nightText(sceneId, text) {
  const clue = nightClueAt(sceneId), see = clue && (typeof clue.see === "function" ? clue.see() : clue.see);
  if (!see) return text;
  // A scene that ends on what you're asked keeps that last.
  const [, body, asked] = /^([^]*?)(\n\n[^\n"]*\?)?$/.exec(String(text).trimEnd());
  return `${body}\n\n${see}${asked || ""}`;
}
function nightChoices(sceneId, choices) {
  const clue = nightClueAt(sceneId);
  if (!clue) return choices;
  const exit = choices.find(c => c.next === clue.next && c.flag && "week_cold" in c.flag); // leaving the corridor ends the week, by this door too
  return [...choices, { text: clue.look, next: clue.next, reply: clue.reply, flag: { ...(exit ? exit.flag : {}), ...clue.flag, night_found: nightJoin([...nightList(state.flags.night_found), clue.id]) } }];
}

// Has the right answer been given, with enough found to show it? `night` is the ship memory's record.
function nightShown(part, found) { return found.filter(id => NIGHT_CLUES[id].shows === part).length; }
function nightSolved(night) {
  return !!night && night.answer === NIGHT_TRUTH && Object.keys(NIGHT_CASE).every(part => nightShown(part, night.found) >= NIGHT_NEEDS);
}
// What the board says to the answer that was given.
function nightVerdict(night) {
  if (!night || !NIGHT_ANSWERS[night.answer]) return "";
  if (night.answer !== NIGHT_TRUTH) {
    // The newest thing found that speaks against it.
    const against = [...night.found].reverse().map(id => NIGHT_CLUES[id].not[night.answer]).find(Boolean);
    return against || NIGHT_PERHAPS;
  }
  const lacks = Object.entries(NIGHT_CASE).map(([part, says]) => says[nightShown(part, night.found)]).filter(Boolean);
  return lacks.length ? `Perhaps. ${lacks[0]}` : "";
}
