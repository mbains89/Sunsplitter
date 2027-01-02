// Sunsplitter — first-night.js
// SUN-FIRST-NIGHT-01 (L-070): what tore the docking ring open on the first night. One truth, the same
// in every run, that no run can show on its own. The game has never said what the breach was, and nobody aboard knows.
//
// A run has three things to notice, one from each NIGHT_PARTS list: a paragraph at the end of a scene that every run (or nearly
// every run) passes. SUN-LATE-BOAT-PAYS-01: "Look closer", beside the scene's orders, says what it is. It costs nothing, takes no order's place and
// adds no screen. What it shows points back at what was noticed before (`ties`), in this run or an earlier one.
//
// After a run, What Remains and the memory board (src/memory-board.js) show what was found and ask what tore the ring. An answer that is wrong is
// met with something the player has already found. The right one has to be shown: two things for each of the three NIGHT_CASE parts.
// The run after that has nothing left to notice. It has one scene in the place of it, at door six (src/scenes-149.js).
//
// The order of the clues: a first run says that somebody was coming (a twelfth strike with no size, twelve warm bunks, orange paint), and the
// second says who let them in (Rourke's key, a lamp that flashed, a rope). The other four are for whoever missed some of those.
//
// STATE WRITES: flags night (this run's three, joined with "-"), night_met (the ones that were on a screen), night_found (the ones looked at) and night_known
//   (what the runs before it found), all in the order of NIGHT_CLUES; night_door (src/scenes-149.js). All absent in an older save, which shows nothing.
// The draw reads the last run's flags, like every other draw, and never the ship memory. It uses no chance except on today's
//   ship. It changes no outcome (L-054).
// The board learns what a run found when the run ends, from the run's own flags. So a run that is given up passes it on to the
//   next one, a save brought over from another device brings it along, and "Forget this ship" loses it until a saved run ends.
// CANON: the late boat, chosen by Manraj from three (docs/SUN_FIRST_NIGHT_PROPOSAL_01.md). It settles the breach only. It says
//   nothing about the cascade, who was given a berth, why the tube shut when it did, or how the Commander came aboard
//   (ROADMAP §2). Nobody says what Rourke was trying to tell anyone. The twelve are never named.
// DEATH: none. DEAD SPEECH: each clue names who must be alive in `who`.

// at      the scene that it's in        who     who must be living      shows   which part of NIGHT_CASE it speaks for
// see     the paragraph                 look    the button; `does`: it's something you do and not something you say
// answer  what it shows                 ties    [what was found before, a last line that points back at it]: the first that fits
// board   how it's written down         missed  what the end of a run says when it was there and nobody looked

const NIGHT_CLUES = {
  // ── before the vault ──
  twelve: { at: "vault_voice", shows: "outside", does: true,
    see: `Now it's reading out what hit the hull on the way up: eleven strikes, each with a size and a speed.\n\n"Door six," it says. "Twelve." It doesn't give a size. None of the others sounded like that.`,
    look: "Make it read the last one again.",
    answer: `"Door six," it says. "Twelve." You ask it how big, and you ask it how fast.\n\n"Door six," it says, very patiently. "Twelve."`,
    ties: [["bunks", `You think of twelve warm bunks.`]],
    board: `The ship has a list of what hit it. Eleven of the lines have a size and a speed. The one after them only says DOOR 6. 12.`,
    missed: `The ship read out a strike that had no size. You didn't ask it again.`,
    not: { wreck: `Then why hasn't the last one got a size?` } },
  key: { at: "past_leak", who: "elias", shows: "door",
    see: `He has a ring of keys on his belt that he didn't have on the first day. They were Rourke's. There's a gap in them.`,
    look: "Which key is missing?",
    answer: `Elias: Six. It's still in the lock. It's been in the lock since the first night, and it's been turned.\n\nYou ask him which way. He has to decide whether to tell you.\n\nElias: Open. I put it down to the bang.`,
    ties: [["paint", `You think of the orange paint beside that door, on the outside.`], ["twelve", `You think of the line on the ship's list that only says DOOR 6. 12.`]],
    board: `The key to door six is still in the lock. It was Rourke's. Somebody turned it to OPEN.`,
    missed: `There was a key gone from Rourke's ring. You didn't ask which one.`,
    not: { wreck: `Then who opened the door?`, ship: `The ship hasn't got hands. Somebody turned a key.`, crew: `Somebody aboard opened a door. That isn't the same thing.` } },
  hold: { at: "vault_voice", shows: "people", does: true,
    see: `In between the names it has begun to say something else, in a much brighter voice. "Thank you for calling," it says. "You are first in the queue."`,
    look: "Ask it who's calling.",
    answer: `"Door six," it says. "Please hold." You ask it how long they've been holding. It gives you the time of the breach, to the minute, and then it takes off four.\n\n"The caller has not hung up," it says.`,
    ties: [["bunks", `You think of twelve warm bunks.`], ["light", `You think of a lamp, flashing.`]],
    board: `The ship has somebody on hold. They rang door six four minutes before the breach.`,
    missed: `The vault thanked somebody for calling. You didn't ask who.`,
    not: { wreck: `Wreckage doesn't ring first.`, ship: `Then who was calling?`, crew: `Then who was calling?` } },
  buckle: { at: "past_leak", who: "elias", shows: "people",
    see: `He has taken something out of his pocket, and he's turning it over in his fingers. It's about as big as a coin.`,
    look: "What have you got there?",
    answer: `Elias: It came out of Rourke. I was told it was off the ring.\n\nHe holds it out. It's half of a buckle, off a seat belt. There's a 7 on it.\n\nElias: There aren't any seats on the ring.`,
    ties: [["light", `You think of a lamp, catching up with you.`], ["bunks", `You think of twelve warm bunks.`]],
    board: `Half of a seat-belt buckle came out of the man who died on the first day. It has a 7 on it. There aren't any seats on the docking ring.`,
    missed: `Elias had something in his hand that had come out of Rourke. You didn't ask what it was.`,
    not: { wreck: `Then who was wearing the seat belt?`, ship: `Then who was wearing the seat belt?`, crew: `Then who was wearing the seat belt?` } },
  // ── while the others are coming back ──
  bunks: { at: "debt_notice", shows: "people", does: true,
    see: () => rescueSettled("tomas") ? `That rail is still warm, halfway along the berths.` // SUN-WHOLE-RUN-02: the second time the private hours end
      : state.flags.vault_sacrifice === "behind" ? `You go and fetch something from the ring, in your coat. It's dark, and there's ice on the handles. Halfway along the empty bunks you put your hand on a rail, and it's warm.` // SUN-LATER-UPDATE-03: nobody sleeps there now
      : `You come back by way of the berths. Halfway down the row you put your hand on the rail of an empty bunk, and it's warm. Nobody has ever slept in it.`,
    look: "Count the warm bunks.",
    answer: `There are twelve, all in a row, with the heaters on low. You ask the ship why. "An hour before arrival," it says, as if it were reading you a rule.\n\nIt has been an hour before arrival since the first night.`,
    ties: [["twelve", `Twelve. You think of door six, and the strike that hasn't got a size.`], ["hold", `You think of whoever is first in the queue.`]],
    board: `Twelve empty bunks have been kept warm since the first night. The ship does that for an hour before somebody arrives.`,
    missed: `There was an empty bunk with a warm rail. You didn't count the others.`,
    not: { wreck: `The ship doesn't warm a bunk for wreckage.` } },
  light: { at: "hold_bolts", who: "tomas", shows: "people",
    see: `He puts the wrench down. "I was at the annex window, the night that it tore," he says. "There was a light out there. I've not said."`,
    look: "What sort of light?",
    answer: `Tomas: A lamp, on the front of something. It was behind us, and it was catching up. It went off and on, the way you'd flash a car that had left its lights on.\n\nHe picks the wrench up again.\n\nTomas: I waved.`,
    ties: [["bunks", `You think of twelve warm bunks. An hour before arrival.`], ["hold", `You think of whoever is first in the queue.`], ["paint", `You think of the orange paint on the ring.`]],
    board: `There was a lamp behind the ship that night. It was catching up, and it was flashing.`,
    missed: `Tomas saw a light outside, on the first night. You didn't ask him what sort.`,
    not: { wreck: `Wreckage doesn't flash its lights.`, ship: `Then what was the light?`, crew: `Then what was the light?` } },
  push: { at: "act3_reckoning_pattern", shows: "outside", get does() { return !isAlive("mira"); },
    see: () => isAlive("mira") ? `Mira has scrolled back past all of it, to the first night. "There's this as well," she says. "I logged it as the breach. I've never liked it."`
      : `Further back in the same log is the first night. Somebody has written BREACH against it. It's the wrong shape.`,
    get look() { return isAlive("mira") ? "What's wrong with BREACH?" : "Look at the shape of it."; },
    get answer() {
      return isAlive("mira") ? `Mira: A strike goes straight through. This leaned on us. Something heavy came up against door six at four meters a second, and it went on leaning until the ring let go.\n\nShe shuts the log.\n\nMira: I don't know what does that. I wrote BREACH because there was a box.`
        : `A strike goes straight through, and it's over before the needle moves. This leaned. Something heavy came up against door six at four meters a second, and it went on leaning until the ring let go.`;
    },
    ties: [["light", `You think of a lamp, catching up with you.`], ["paint", `You think of the orange paint.`]],
    board: `Something heavy came up against door six, about as fast as a person can run. It leaned on the ring until the ring let go.`,
    missed: `The first night is the wrong shape in the log. You didn't ask why.`,
    not: { wreck: `Wreckage goes straight through. It doesn't lean.`, ship: `Then what was leaning on the door?`, crew: `Then what was leaning on the door?` } },
  // ── after everybody who is coming has come ──
  paint: { at: "sun_payoff", shows: "outside", get does() { return !isAlive("sela"); },
    see: () => isAlive("sela") ? `Sela: There is one by the docking ring that is not mine. It is orange. Nobody will tell me who did it.` : `You've been round to look at all of them. There's a mark by the docking ring that isn't one. It's orange.`,
    get look() { return isAlive("sela") ? "Show me the orange one." : "Go and look at the orange one."; },
    get answer() {
      return `All the edges of the ring bend inward, where it's torn. There's orange paint along one of them, right beside door six. It's thick, and it's smeared, the way it is when a car has been along a wall.\n\n` +
        (isAlive("sela") ? `Sela: There is no orange paint on this ship. I have looked. I would have liked to use it.` : `There's no orange paint on this ship. You go round again, to be sure.`);
    },
    ties: [["twelve", `You think of the ship, reading out its list. Door six. Twelve.`], ["bunks", `You think of twelve warm bunks.`], ["key", `You think of Rourke's key, turned to OPEN.`]],
    board: `The torn edges of the ring bend inward. There's orange paint on one of them, beside door six, and there's no orange paint aboard.`,
    missed: `There was an orange mark by the docking ring. You didn't go and look.`,
    not: { ship: `The edges bend inward. It came from outside.`, crew: `The edges bend inward. It came from outside.` } },
  line: { at: "vess_boarding", who: "vess", shows: "door",
    see: `Vess: There's a rope on your door six.`,
    look: "What kind of rope?",
    answer: `Vess: A throwing line. It's made off on your rail, with a proper hitch. The other end has been pulled apart.\n\nShe waits the full interval.\n\nVess: Somebody threw it to somebody. I took the aft collar. I didn't like to use a door that was busy.`,
    ties: [["key", `You think of Rourke's key, turned to OPEN.`], ["light", `You think of a lamp, flashing.`], ["twelve", `You think of the ship, reading out its list. Door six. Twelve.`]],
    board: `There's a throwing line tied to the rail outside door six, with a proper hitch. The other end has been pulled apart.`,
    missed: `Vess saw a rope on door six. You didn't ask her about it.`,
    not: { wreck: `Nobody throws a line to wreckage.`, ship: `Then who was the line for?`, crew: `Somebody aboard threw a line. That isn't the same thing.` } },
  lamp: { at: "observation_nightshift", who: "jiro", shows: "door",
    see: `There's a sighting tube clamped to the rail beside him. It isn't pointed at a star. It's pointed back along the ship.`,
    look: "What's that one for?",
    answer: `Jiro: Door six. There's a lamp outside it. I could see it from the blister. I measured from it the whole time, because it was the one thing out there that I could be sure was us.\n\nHe gives the tube a quarter turn.\n\nJiro: It can only be lit from inside, by hand. I've been meaning to thank somebody.`,
    ties: [["light", `You think of the other lamp, the one that was flashing at you.`], ["key", `You think of Rourke's key, turned to OPEN.`]],
    board: `The lamp outside door six is lit. It can only be lit by hand, from inside.`,
    missed: `Jiro had a sighting tube pointed at the ship. You didn't ask him what for.`,
    not: { wreck: `Nobody lights a lamp for wreckage.`, ship: `Then who lit the lamp?`, crew: `Somebody aboard lit a lamp. That isn't the same thing.` } }
};
// In the order that saves have had them in since the first version: a list in any other order is refused. Which comes first in a run is for NIGHT_PARTS.
const NIGHT_IDS = ["twelve", "buckle", "hold", "key", "bunks", "light", "push", "line", "paint", "lamp"];
// A run is given the first of each list that no run has found yet. One that the last run was given and never came to lets the
// others go first, so that a player who never takes Vess aboard is not given her clue in every run, and nothing else. One that was
// on the screen and not looked at comes again: the end of the run has said that it was there.
const NIGHT_PARTS = [["twelve", "key", "hold", "buckle"], ["bunks", "light", "push"], ["paint", "line", "lamp"]];

// The question on the memory board, its four answers, and what the right one still lacks with nothing or one thing to show for it.
const NIGHT_QUESTION = "What tore the docking ring open?";
const NIGHT_ANSWERS = { wreck: "A piece of wreckage hit it.", ship: "The ship did it. It was never finished.", crew: "Somebody aboard did it.", boat: "Somebody was trying to get in." };
const NIGHT_TRUTH = "boat";
const NIGHT_NEEDS = 2;
const NIGHT_CASE = {
  outside: [`You haven't found anything yet that says it came from outside.`, `You've found one sign that it came from outside. It takes two to be sure, and another run has others to find.`],
  people: [`You haven't found anything yet that says there was anybody there.`, `You've found one sign that there was somebody there. It takes two to be sure, and another run has others to find.`],
  door: [`You haven't found anything yet that says anybody here knew.`, `You've found one sign that somebody here went to the door. It takes two to be sure, and another run has others to find.`]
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
  // SUN-LATE-BOAT-PAYS-01: with enough found to show it, there's nothing more to notice. The run has door six instead, once.
  // Today's ship has the same things to notice for everybody, whatever they know. It only carries on that door six has been seen to.
  const told = runs.some(flags => flags.night_door && flags.night_door !== "open");
  if (told) state.flags.night_door = "told";
  else if (!day && nightEnough(nightList(known))) state.flags.night_door = "open";
  if (state.flags.night_door && !day) { state.flags.night = "none"; return; }
  const met = runs.flatMap(flags => nightList(flags.night_met)), missed = runs.flatMap(flags => nightList(flags.night)).filter(id => !met.includes(id));
  const pick = part => {
    if (day) return part[Math.floor(chance() * part.length)];
    const left = part.filter(id => !nightList(known).includes(id));
    return left.find(id => !missed.includes(id)) || left[0];
  };
  state.flags.night = nightJoin(NIGHT_PARTS.map(pick)) || "none";
}

// What there is to notice in the scene on screen, or null. Continue (`again`) has the one that was looked at on this screen too,
// so that it can be read, and asked about, after the phone dropped the page.
let nightAgain = false;
function nightClueAt(sceneId, again) {
  const found = again ? [] : nightList(state.flags.night_found);
  const id = nightList(state.flags.night).find(key => NIGHT_CLUES[key].at === sceneId && !found.includes(key));
  return !id || (NIGHT_CLUES[id].who && !isAlive(NIGHT_CLUES[id].who)) ? null : id;
}
// Called by showScene for every screen, resumed or not, so every telling of a scene has it.
function nightText(sceneId, text, again) {
  nightAgain = !!again;
  const id = nightClueAt(sceneId, nightAgain), see = id && NIGHT_CLUES[id].see;
  if (!see) return text;
  state.flags.night_met = nightJoin([...nightList(state.flags.night_met), id]);
  // A scene that ends on what you're asked keeps that last.
  const [, body, asked] = /^([^]*?)(\n\n[^\n"]*\?)?$/.exec(String(text).trimEnd());
  return `${body}\n\n${typeof see === "function" ? see() : see}${asked || ""}`;
}
// "Look closer", for the list of what can be asked on a screen (src/conversation.js): [] or one.
function nightAsks(sceneId) {
  const id = nightClueAt(sceneId, nightAgain), clue = NIGHT_CLUES[id];
  return clue ? [{ say: clue.look, does: !!clue.does, answer: nightAnswer(id), asked: () => nightLook(id) }] : [];
}
function nightAnswer(id) {
  const had = nightList(nightJoin([...nightList(state.flags.night_known), ...nightList(state.flags.night_found)]));
  const tie = NIGHT_CLUES[id].ties.find(([other]) => had.includes(other));
  return NIGHT_CLUES[id].answer + (tie ? `\n\n${tie[1]}` : "");
}
function nightLook(id) {
  state.flags.night_found = nightJoin([...nightList(state.flags.night_found), id]);
  if (!preserveCompletedSlotUntilChoice) persistSave({ silent: true });
}

// Has the right answer been given, with enough found to show it? `night` is the ship memory's record.
function nightShown(part, found) { return found.filter(id => NIGHT_CLUES[id].shows === part).length; }
function nightEnough(found) { return Object.keys(NIGHT_CASE).every(part => nightShown(part, found) >= NIGHT_NEEDS); }
function nightSolved(night) { return !!night && night.answer === NIGHT_TRUTH && nightEnough(night.found); }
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
