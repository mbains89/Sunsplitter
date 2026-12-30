// Sunsplitter — scenes-16.js
// 0.28.1c size hygiene. Pure mechanical. crises: spine_next + vess_signal (the cost screen merged in,
// SUN-DIET-VESS-MERGE-01)
// Strict scene shape only: text | choices | onEnter | image

// SUN-HUB-RESUME-01: the Tomas allusion is due while his promise is made, he lives and the line is
// unspent. Text and choices read only this saved state, so Continue prints exactly what the live
// visit printed: the visit that shows the line keeps it on resume, and a return never replays it.
function act3SpineTomasAllusionDue() {
  return state.promises.tomas === "made" && isAlive("tomas") && !state.flags.prom_tomas_alluded;
}

// SUN-NEW-PLAYER-01: the way out of the corridor says that it is one.
const SPINE_LEAVE = "No more visits. Get back to the work.";

// How many of the hub's own offers this run has taken. One entry per offer, so it rises by one on every
// return. SUN-THE-BOOK-01 moved it here so that the choices can read it as well as the text.
// SUN-ONE-EVENING-01: a private evening is one of them; act3SpineHours is the rest.
function act3SpineSpent() {
  return act3SpineHours() + (state.flags.evening || 0);
}
function act3SpineHours() {
  const f = state.flags;
  return [f.warmth_meal, f.warmth_laughter, f.warmth_music, f.pair_favor, f.pair_grudge,
    f.pair_seal, f.pair_burn, f.pair_fix, f.quiet_tomas_done,
    !eveningCounted() && (state.romance.amara_tomas || hasMark("amara", "privacy_left") || hasMark("amara", "interrupted")),
    hasMark("tomas", "bonded") || hasMark("tomas", "bond_skipped"),
    hasMark("jiro", "bonded") || hasMark("jiro", "bond_skipped"), f.hub_elias_hour, f.cards_night, f.outside_with, f.book, f.radio, f.drift, f.jiro_gap, f.vess_bunk, f.baths_night, f.cinema_end, ...CLOSE_PARTNERS.map(who => f[`bath_${who}`])].filter(Boolean).length;
}

// SUN-SPINE-PLATES-01: a run comes back to the spine about fifteen times, and every time showed one picture.
// Each return now shows the next stretch of it, all people-free plates already in the tree, and a badly hurt
// hull shows its damage. Counted from the same offers as the words, so a reload shows the same stretch.
// corridor_variant_3 stays out: debt_notice, which leads here, shows it.
// SUN-NEW-PICTURES-01: four new stretches. The first visit talks about the light at the vault end, so it shows that.
const SPINE_PLATES = ["images/corridor_vault_ajar.jpg", "images/corridor_growing_light.jpg", "images/corridor_bunks_music.jpg",
  "images/corridor_variant_2.jpg", "images/observation_reckon_3.jpg", "images/corridor_pressure_3.jpg", "images/corridor_pressure_4.jpg"];
const SPINE_PLATES_HURT = ["images/corridor_vault_ajar.jpg", "images/corridor_half_dark.jpg", "images/onboarding_background.jpg",
  "images/corridor_pressure_4.jpg", "images/power_stress_1.jpg", "images/corridor_variant_2.jpg", "images/corridor_pressure_3.jpg"];
// After the crises: spine_late opens on its own picture, and every return to it shows the next one here.
const SPINE_PLATES_LATE = ["images/corridor_half_dark.jpg", "images/corridor_vault_ajar.jpg", "images/corridor_variant_2.jpg", "images/corridor_pressure_4.jpg"];
function spinePlate() {
  const plates = state.scene === "spine_late" ? SPINE_PLATES_LATE : state.integrity <= 45 ? SPINE_PLATES_HURT : SPINE_PLATES;
  return plates[act3SpineSpent() % plates.length];
}

// SUN-CORRIDOR-PACE-01: which part of the ship an offer belongs to. The corridor shows a few of each kind at
// a time, and the rest come up as those are taken, so a phone never opens on fourteen doors. Nothing is lost:
// act3SpineOffers() below is the whole list, and every offer on it gets its turn.
// SUN-OTHER-MIDDLE-01 (L-067): in a run told the first way, Vess asks what she costs, before anybody can answer her.
// The burn, the seal and the refusal are the same three; what you tell her comes back (`mass`, src/small-answers.js).
function costText() {
  const f = state.flags, mira = isAlive("mira");
  let t = `The long-range board lights up. ${mira ? `"There's a voice in this," says Mira. She has been taking noise away from it, a layer at a time, since the start of the watch.` : `The filters have been taking noise away, a layer at a time, since the start of the watch, and there's a voice at the bottom.`} It has been there for eleven months, and that's longer than the ship has had a crew.${{
    chase: f.tug ? ` It isn't the tug. The tug went quiet behind you a long time ago.` : ` It isn't the one that you turned the ship for. That one never became anybody.`,
    ignore: ` It isn't the one that you logged and left. That one only repeated itself.`,
    study: ` It isn't the one that you had forty percent of. This one gives you all of it.`
  }[f.signal] || ``}

"Authentication request. Protocol three. Dawnbreak fragment. Sole survivor. Request docking on your aft collar." It's a woman's voice, quite flat, and it gives the time after every line. Then, before anybody has touched the switch: "Correction. Don't acknowledge yet. I've been working out your mass from your drift. State what I'd cost you."

`;
  t += mira
    ? `Mira has already drawn it. "We can meet her once, on this heading," she says. "It takes all the reaction mass we'd kept spare, and that doesn't come back. Her relay would run off our bus, so ${f.power === "cut" ? `the lights that you cut would stay cut` : `the outer ring would get dimmer`}, and the air would go round more slowly." She looks at the board. "She'll have most of that already. She wants to hear if we'll say it."`
    : `The board has already drawn it. You can meet her once, on this heading. It takes all the reaction mass that you'd kept spare, and that doesn't come back. Her relay would run off your bus, so ${f.power === "cut" ? `the lights that you cut would stay cut` : `the outer ring would get dimmer`}, and the air would go round more slowly.`;
  if (isAlive("elias")) t += `\n\n"She's listened to us for eleven months, and now she wants to know what we're short of," says Elias. "Bring her in, or don't. But think about what you tell her."`;
  return `${t}\n\n${anyLeftBehind() ? `Nobody in the room mentions the last person that you worked this out for.` : `The channel's open.`} She has left you the full interval to answer in.`;
}

const SPINE_KINDS = {
  intimacy_window: "private", romance_amara_tomas: "private", bond_mira: "private", bond_amara: "private", bond_sela: "private", bond_lena: "private",
  pursuit_mira: "private", pursuit_amara: "private", pursuit_sela: "private", pursuit_lena: "private", bond_elias: "bond", bond_tomas: "bond", quiet_tomas: "bond", bond_jiro: "bond", jiro_gap: "bond", vess_bunk: "bond",
  pair_shield_cold: "friction", pair_grudge_settle: "friction", pair_favor_confront: "friction", pair_seal_ledger: "friction",
  pair_burn_archive: "friction", pair_fix_track: "friction",
  warmth_meal: "life", warmth_laughter: "life", warmth_music: "life",
  cards_table: "evening", outside_lock: "evening", book_slate: "evening", radio_desk: "evening", baths_evening: "evening", cinema_evening: "evening", bath_lena: "private", bath_mira: "private", bath_amara: "private", bath_sela: "private", bath_vess: "private"
};
const SPINE_ROOM = { private: 1, bond: 1, friction: 1, life: 1, evening: 2 };
const SPINE_SHOWN = 5; // SUN-CORRIDOR-01: it was six, and with the way out that was seven buttons under a short paragraph
// SUN-ONE-EVENING-01: a first run sees four doors at a time, and its evenings (the cards, the hull, the Book, the radio)
// wait for the second stop.
const FIRST_ROOM = { private: 1, bond: 1, friction: 1, life: 1, evening: 0 };
const FIRST_SHOWN = 4;
// The corridor goes quiet after seven doors, and after eight in all (ten until SUN-SHIP-WRITES-01 and SUN-OVERRULED-01, whose screens take the last two) with the second stop. Nothing is cut: the doors not
// opened are there on the next run. SUN-WARM-MIDDLE-01: it is one limit for every run, and an evening behind somebody's
// own door takes the place of one of the others. A player close to several people used to get all of both, one after
// another. The private evenings themselves are never turned off.
const SPINE_HOURS = 7, SPINE_HOURS_ALL = 8;
function firstRun() { return !!state.flags.first; }
function spinePaced() { return eventOrderDrawn("act1") && eveningCounted(); }
function spineQuiet(most) { return (firstRun() || spinePaced()) && act3SpineSpent() + arcHours() >= most; } // arcHours: SUN-FIRST-DATES-01

// SUN-WARM-MIDDLE-01: a run no longer has room for every door, so each run has an order of its own for them, and what one
// run had no time for comes first in another. Read from what the run drew, so a reload shows the same doors.
function spineTurn(list) {
  if (!spinePaced()) return list;
  const place = c => [...`${state.flags.lives_draw || ""}${state.flags.course_marks || ""}${c.next}`].reduce((n, letter) => (n * 31 + letter.charCodeAt(0)) % 9973, 7);
  return [...list].sort((a, b) => place(a) - place(b));
}

// One line for each return to the corridor (SUN-REPEAT-LINES-01). None names anybody, or a place just left.
const SPINE_RETURNS = [
  `Back in the spine corridor. The deck hums underfoot.`,
  `The corridor again. Down the spine, a hatch cycles shut and settles.`,
  `You step back into the spine. The air handlers hold their one low note.`,
  `One of the corridor lamps has started to flicker. By the time you reach it, it has stopped.`,
  `This stretch of the spine is empty. Your boots ring on the deck plates.`,
  `Somewhere under the deck the hull knocks twice, and leaves it at that.`,
  `Somebody has left a mug on a pipe bracket. It's still warm.`,
  `It's colder at this end of the spine than at the other. Nobody has ever found out why.`,
  `There is a boot print on the wall, at knee height. It wasn't there this morning.`,
  `A fan changes pitch, thinks better of it, and changes back.`,
  `Strips of tape on the deck show where a crate used to stand. People still walk around it.`,
  `The next lamp comes on as you pass under it, a second late, the way it always does.`,
  `You know this corridor well enough by now to walk it with your eyes shut. You try it, for six steps.`,
  `The gauge by the third hatch reads what it read before. You look anyway.`,
  `Somebody has wiped the grime off one wall panel. Just the one, as high as an arm can reach.`,
  `For once, nothing in the spine needs you. It lasts for about a minute.`,
  `One of the hatches has been propped open with a rolled-up work glove. You leave it where it is.`,
  `The deck is warm in one place, over a pipe. There are scuff marks where people have stopped to stand on it.`
];
// SUN-SPINE-LINES-01: the same walk in a run told the second way. These were the most repeated words in the game.
const SPINE_RETURNS_AGAIN = [
  `You come back along the spine with one hand on the rail, out of habit. The deck hasn't so much as twitched all day.`,
  `Somebody has gone past here with soup. You can follow it for twelve meters.`,
  `The third hatch says PUSH. Everybody pulls it. You pull it.`,
  `There's a sock on the ventilator grille, drying. It has been there long enough to have a side that people hang things on.`,
  `The spine makes a noise like somebody putting down a suitcase. You wait to see if they pick it up again.`,
  `Someone has written MIND YOUR HEAD on the low beam, and someone else has written which head.`,
  `You meet your own reflection in a dead screen. It looks as though it was about to ask you something.`,
  `One lamp in the row is a different white from the rest. It came out of a cabin. Nobody has said whose.`,
  `There's a draft along the deck here, at ankle height, and then a meter later there isn't.`,
  `The clock at the bend is four minutes fast. People have started being four minutes early to things.`,
  `You find a screw on the deck, and look up for where it came from. You put it in your pocket with the others.`,
  `Somebody has oiled the noisy hatch. You hadn't known that you were listening for it.`,
  `Two mugs are standing on the pipe, side by side. One of them has been washed.`,
  `There's a handprint on the cold wall, melting. You're only just behind somebody.`,
  `The deck plates ring in order as you walk on them. The ninth one is flat, and it always has been.`,
  `Somebody has turned the emergency chair round to face the wall. You sit down in it. It's a good bit of wall.`,
  `The fans drop to their night speed all together, and for a second it's as if the ship had sat down.`,
  `You've stopped counting the steps along here. Your feet haven't. They slow down by themselves at the end.`
];
// SUN-THIRD-RUN-03: and on every third run.
const SPINE_RETURNS_THIRD = [
  `The spine again. Somebody has swept it, and they've left the broom out so that you'd know.`,
  `There's a smell of hot dust along here. The heating must have come on somewhere that you can't see.`,
  `A ladder has been left under the big pipe, with nobody on it. You go round it, and not under.`,
  `The lamps along here take it in turns to be the one that buzzes.`,
  `You pass the place where the paint changes color. They'd started from both ends, back in the yard, with different tins.`,
  `There's a glove on the rail, palm up, as if it were waiting for its change.`,
  `A pump starts up below you. It runs for about as long as it takes to notice it, and then it stops.`,
  `There's a row of pencil marks beside the fifth hatch. They're people's heights, with the dates. They were all grown up, and they'd still wanted to know.`,
  `The little window in the fourth hatch has frosted over. There's a hole rubbed in it, about as big as an eye.`,
  `An arrow on the wall says THIS WAY. A bit farther on there's another arrow, and it says NO.`,
  `You tread on something that squeaks. You go back and try to do it again, and you can't.`,
  `Somebody has hung a coat over the loudest vent. The spine sounds as if it had its mouth full.`,
  `There's a cable that has hung down here since the breach. It's been tied up out of the way, in a bow.`,
  `You let the hatch close by itself, and wait for the click. It's a good click. You've got fond of it.`,
  `There's a clean square on the deck where a toolbox has stood for weeks. Somebody must have needed it.`,
  `The cold comes up through the gratings in patches. You learn where they are, the way you would in a lake.`,
  `Somebody has chalked a hopscotch on the deck plates, as far as six. It's scuffed, so it's been tried.`,
  `You've come past so many times today that the lamps have stopped going out behind you.`
];

// `taken` is how many of the places other doors have (SUN-FIRST-DATES-01).
function act3SpineShown(offers, taken = 0) {
  const room = Object.assign({}, firstRun() ? FIRST_ROOM : SPINE_ROOM);
  // SUN-CORRIDOR-01: when several crew or several evenings are waiting, they take turns, a different one at each visit, so
  // that the same buttons don't stand here all the way through. Read from the count of visits, so a reload shows the same.
  const turn = act3SpineSpent();
  const rota = kind => { const list = offers.filter(c => SPINE_KINDS[c.next] === kind); return list.map((_, i) => list[(i + turn) % list.length]); };
  // SUN-HIS-OWN-STORY-01: his door came up in one run out of three, so in a run with his story it stands first until it's been opened.
  const first = offers.filter(c => c.next === "bond_jiro" && hisStories().includes("jiro"));
  room.bond += first.length; // the others still take turns behind it
  const queue = [...offers.filter(c => !["bond", "evening"].includes(SPINE_KINDS[c.next])), ...first, ...rota("bond").filter(c => !first.includes(c)), ...rota("evening")];
  const shown = new Set(queue.filter(c => room[SPINE_KINDS[c.next]]-- > 0).slice(0, (firstRun() ? FIRST_SHOWN : SPINE_SHOWN) - taken));
  for (const c of queue) if (shown.size < (firstRun() ? FIRST_SHOWN : SPINE_SHOWN) - taken) shown.add(c);
  return offers.filter(c => shown.has(c));
}

// SUN-ONE-EVENING-01: the evenings after the first. A door opens again once something else in the corridor has filled
// the time between, or once there is nothing else left. Every evening either uses up a door or turns the lamp off.
function privateEvening(othersLeft) {
  const f = state.flags;
  if (!eveningCounted() || f.evening_off || !(EVENING_WHO.some(who => eveningFirst(who) || eveningAgain(who)) || eveningWalkIn())) return [];
  const since = act3SpineHours() - f.evening_at;
  // SUN-WARM-MIDDLE-01: two other doors between one evening and the next, and never two evenings running before the crisis.
  // Whoever is still waiting then has the second stop, where there is always time.
  if (f.evening && spinePaced() && state.crisisPath == null && since < (othersLeft ? 2 : 1)) return [];
  if (f.evening && othersLeft && since < 1 && !(spinePaced() && !f.spine_late)) return []; // the crisis has been the time between
  const flag = { evening: (f.evening || 0) + 1, evening_at: act3SpineHours(), evening_from: privateHours() }, only = eveningOnly();
  if (only) return [{ ...only, tag: "private", flag: { ...flag, ...only.flag } }];
  return [{ text: f.evening ? "It's a quiet night again. Go and see whose lamp is on." : "It's a quiet night. Go and see whose lamp is on.", next: "intimacy_window", tag: "private", flag }];
}
// SUN-WARM-MIDDLE-01: with one lamp on there's nothing to choose between at the turn of the corridor, so the door is on
// the button. Going past it leaves the lamp on.
function eveningOnly() {
  if (!spinePaced()) return null;
  const doors = eveningDoors();
  if (doors.length !== 1) return null;
  const [door] = doors, who = door.alive;
  return { ...door, text: who ? `It's a quiet night, and ${crew[who].first} has left a lamp on. Go and knock.` : `It's a quiet night, and there's a lamp on in the hydroponics bay. Go and see.` };
}

// Everything this corridor still has to offer, before SUN-CORRIDOR-PACE-01 chooses what to show.
function act3SpineOffers() {
  const opts = spineQuiet(SPINE_HOURS) ? [] : act3SpineDoors();
  return [...privateEvening(opts.length > 0), ...opts];
}

function act3SpineDoors() {
  const opts = [];
  // 0.23.3: post-recovery bond reachability (early crew_walk could not offer Tomas/Jiro while missing)
  // One-shot: only if alive and not already bonded/skipped. Reuses existing bond_* scenes.
  if (isAlive("elias") && !hasMark("elias", "bonded") && !hasMark("elias", "bond_skipped")) {
    opts.push({ text: "Share a quiet hour with Elias. No orders.", next: "bond_elias", effects: { cohesion: 1 }, flag: { hub_elias_hour: true }, alive: "elias", tag: "bond" });
  }
  // SUN-WARM-MIDDLE-01: an hour with Tomas over the cards, or one that says nothing at all. Either stands in for the other.
  const oneTomas = spinePaced(), tomasDealt = hasMark("tomas", "bonded") || hasMark("tomas", "bond_skipped");
  if (isAlive("tomas") && !tomasDealt && !(oneTomas && state.flags.quiet_tomas_done)) {
    opts.push({ text: "Play cards with Tomas for very small stakes, if he'll have you.", next: "bond_tomas", effects: { cohesion: 1 }, alive: "tomas", tag: "bond" });
  }
  // 0.28.1b: quiet_tomas was early-only while Tomas starts unrecovered — offer once post-recovery
  if (isAlive("tomas") && !state.flags.quiet_tomas_done && !(oneTomas && tomasDealt)) {
    opts.push({ text: "Sit with Tomas without asking for anything.", next: "quiet_tomas", effects: { cohesion: 3 }, affinity: { tomas: 10 }, alive: "tomas", tag: "bond" });
  }
  // 0.28.1b: Amara+Tomas private — closed by shared encounter OR privacy leave (not a fabricated relationship)
  // SUN-AMARA-WALKIN-GATE-01: asking them to stop closes it too.
  // SUN-ONE-EVENING-01: in a run that counts its evenings, it is one of the evening's doors instead.
  if (!eveningCounted() && eveningWalkIn()) {
    opts.push({ text: "The light's on in the growing bay, and that's Amara laughing. Go in.", next: "romance_amara_tomas", aliveAll: ["amara", "tomas"], tag: "private" });
  }
  if (isAlive("jiro") && !hasMark("jiro", "bonded") && !hasMark("jiro", "bond_skipped")) {
    opts.push({ text: "Sit up with Jiro at the star tracker, and check each other's figures.", next: "bond_jiro", effects: { cohesion: 1 }, alive: "jiro", tag: "bond" });
  }
  // 0.28: pair settle + warmth optional one-shots (gated)
  // SUN-V036-CREW-CONFLICT-01: existing pair offers named as living-vs-living conflict. No new flags.
  if (isAlive("elias") && !isAlive("mira") && miraDiedByCommanderCall() && !state.flags.pair_shield) {
    opts.push({ text: "Elias is still at the board, after Mira. He hasn't finished arguing.", next: "pair_shield_cold" });
  }
  if (isAlive("amara") && isAlive("sela") && stillFavoring("sela") && !state.flags.pair_favor) {
    opts.push({ text: "Hear Amara out. She wants a quiet word about who you keep favoring.", next: "pair_favor_confront" });
  }
  const rows = [];
  if (isAlive("tomas") && isAlive("jiro") && !state.flags.tomas_scapegoated && !state.flags.pair_grudge) {
    rows.push({ text: "Go to the trunk, where Tomas and Jiro are working and not speaking.", next: "pair_grudge_settle" });
  }
  // SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3): crew disagreeing with each other, one-shot,
  // gated on both living and on the run fact they argue about. One flag per pair, written by the answer.
  if (isAlive("elias") && isAlive("tomas") && !state.flags.tomas_scapegoated && state.flags.ship_memory && !state.flags.pair_seal) {
    rows.push({ text: "Go to the Deck 4 dog. Elias and Tomas are arguing about the feedstock.", next: "pair_seal_ledger" });
  }
  if (isAlive("mira") && isAlive("jiro") && state.flags.margin_committed && !state.flags.pair_burn) {
    rows.push({ text: "Go to the records bay. Jiro has asked Mira for her solution, and the pane is closed.", next: "pair_burn_archive" });
  }
  if (isAlive("jiro") && isAlive("vess") && state.flags.position_certain && !state.flags.pair_fix) {
    rows.push({ text: "Go to the tracker board, where Jiro's fix and Vess's night log sit side by side. Jiro and Vess are not looking at each other.", next: "pair_fix_track" });
  }
  // SUN-WARM-MIDDLE-01: two people who won't look at each other over a set of figures. One such quarrel to a run.
  if (!spinePaced()) opts.push(...rows);
  else if (![state.flags.pair_grudge, state.flags.pair_seal, state.flags.pair_burn, state.flags.pair_fix].some(Boolean)) opts.push(...spineTurn(rows).slice(0, 1));
  const life = [];
  if (isAlive("tomas") && !state.flags.warmth_meal) {
    life.push({ text: state.flags.trays_dead ? ((state.dead || []).some(k => k !== "rourke") ? "Follow the sound of everyone left in one room." : "Follow the sound of the whole crew in one room.") : "Follow the smell of green down-corridor.", next: "warmth_meal" });
  }
  if (["lena","elias","mira","tomas","amara","jiro","sela","vess"].filter(isAlive).length >= 2 && !state.flags.warmth_laughter && !bandHours() && !roomFixed("cinema") && !roomFixed("baths")) { // SUN-REBUILD-SHIP-01: those runs have an evening of their own, and warmth_music keeps the picture
    life.push({ text: "There's laughter around the spine bend. Stop before they see you.", next: "warmth_laughter" });
  }
  if (!state.flags.warmth_music) {
    life.push({ text: "Follow the music coming from the empty berths.", next: "warmth_music" });
  }
  opts.push(...spineTurn(life));
  opts.push(...eveningOffers());
  return opts;
}

// The evenings (L-064) that this run has not taken, for either corridor stop.
function eveningOffers() {
  const f = state.flags, opts = [];
  if (cardNightOpen() && !f.cards_night && (hasMark("tomas", "bonded") || hasMark("tomas", "bond_skipped") || spinePaced() && f.quiet_tomas_done)) {
    opts.push({ text: "There's a card game in the galley. Tomas has kept you a crate.", next: "cards_table", alive: "tomas", tag: "bond" });
  }
  // SUN-OUTSIDE-SHIFT-01: while the hull or the stores need it.
  if (!f.outside_with && (state.integrity <= 70 || state.supplies <= 25)) {
    opts.push({ text: "Take the hull job nobody has got to. Two suits, one rail.", next: "outside_lock" });
  }
  // SUN-THE-BOOK-01 and SUN-NIGHT-RADIO-01: found once the corridor has been walked a while.
  if (isAlive("jiro") && !f.book && act3SpineSpent() >= 2) {
    opts.push({ text: "Something is rattling behind the galley heater. Find out what.", next: "book_slate", alive: "jiro" });
  }
  if (isAlive("vess") && !f.radio && act3SpineSpent() >= 3) {
    opts.push({ text: "Vess has the night watch, and a spare half of the headset.", next: "radio_desk", alive: "vess", tag: "bond" });
  }
  // SUN-CREW-ARCS-01: one hour each. His follows the stool he pulled out for you; hers waits until she has been aboard a while.
  if (isAlive("jiro") && !f.jiro_gap && hasMark("jiro", "bonded") && act3SpineSpent() >= 3) {
    opts.push({ text: "It's past three in the morning by the board, and Jiro's lamp is on.", next: "jiro_gap", alive: "jiro", tag: "bond" });
  }
  if (isAlive("vess") && !f.vess_bunk && act3SpineSpent() >= 2) {
    opts.push({ text: "Somebody is standing in the berth row, very straight, holding a blanket.", next: "vess_bunk", alive: "vess", tag: "bond" });
  }
  return [...roomsEvenings(), ...spineTurn(opts)]; // SUN-REBUILD-SHIP-01: the rooms that you opened come first
}

// SUN-CORRIDOR-PACE-01: the second stop, after the crises. SUN-NO-WEIGHT-01's hour waits for it.
function lateSpineOffers() {
  const opts = spineQuiet(SPINE_HOURS_ALL) ? roomsEvenings() : eveningOffers(); // an evening in a room that was opened is always there
  opts.push(...privateEvening(opts.length > 0));
  if (!state.flags.drift && LIVING_CREW_KEYS.filter(isAlive).length >= 3) {
    opts.unshift({ text: "Somebody has left a work order on your door, with four pages pinned to it.", next: "drift_bell" });
  }
  const arcs = arcDoors(opts.length > 0); // SUN-FIRST-DATES-01
  return [...arcs, ...(arcs.length ? act3SpineShown(opts, arcs.length) : opts)].map(c => Object.assign({}, c, { flag: Object.assign({}, c.flag, { spine_late: "open" }) }));
}

function spineLateDue() {
  return state.crisisPath != null && state.flags.spine_late !== "done" && (state.flags.spine_late === "open" || lateSpineOffers().length > 0);
}

// SUN-WHOLE-RUN-02: with several partners, most of what goes on with them takes none of the corridor's hours, so the hours alone
// can't tell one visit from the next. How far each of those stories has got is counted as well, and choosing a door leaves arc_last.
function spineWalks() { return act3SpineSpent() + CLOSE_PARTNERS.reduce((sum, who) => sum + arcSteps(who) + (state.flags[`share_${who}`] ? 1 : 0), state.flags.bunks ? 1 : 0); }
function spineBackFromHer() { return String(state.flags.arc_last || "").endsWith(`-${act3SpineSpent()}`); }

// SUN-ONE-STORY-01: the late corridor is walked up to six times, so it has a line for each.
const LATE_RETURNS = [
  `Still no alarm. The spine is dim, and a long way off somebody is whistling.`,
  `Nothing went wrong while you were away. You check the boards to be sure.`,
  `Someone has left a pair of boots at the foot of the ladder, side by side, so as not to wake anybody.`,
  `The night lamps are on. They make the corridor look longer than it is.`,
  `Two of the boards have been wiped clean. For once it is because the work on them was done.`,
  `You stand still and listen. You can hear the fans, and under the fans, nothing.`
];
const LATE_RETURNS_AGAIN = [
  `It's quiet enough to hear the lamps. You hadn't known that they made a noise.`,
  `You go and look at the alarm panel, and it's green. You look again on the way back, as if it might have been waiting for you to go.`,
  `Behind one of the hatches somebody is snoring, and somebody else is telling them so.`,
  `Someone has turned down the lamps on this side, so that the light doesn't get in under the doors.`,
  `There's a blanket folded on the bottom step, in case anybody sits down there. People do.`,
  `Nothing is dripping. You stand there for a while and enjoy it.`
];
const LATE_RETURNS_THIRD = [
  `There's a light under one of the hatches, and it goes out as you pass. Somebody had been waiting to hear that it was only you.`,
  `The watch log has four entries running that say NOTHING, in four different hands. They've begun to decorate them.`,
  `There's a cup of hot water on the warm pipe, with a saucer over it, and LATE WATCH on a bit of tape.`,
  `The spine creaks, from one end right to the other, and then it's finished, like a house.`,
  `You find that you're walking on the outsides of your boots, so as not to ring the plates.`,
  `You've been listening for so long that you can hear your own collar.`
];

registerScenes({

  // PRE: the crises are resolved and at least one evening is left; faction_split sends the run here once
  // WRITES: spine_late by choice ("open" with an evening, "done" on leaving) | DEATH: none
  // DEAD SPEECH/APPEARANCE: nobody speaks; each offer is gated on its people
  // IMAGE: images/spine_late_night.jpg on the first visit, then one of SPINE_PLATES_LATE (people-free)
  spine_late: {
    get image() { return state.flags.spine_late ? spinePlate() : "images/spine_late_night.jpg"; },
    onEnter: () => {
      delete state.flags.evening_with;
      if (state.crisisPath == null || state.flags.spine_late === "done") return "faction_split";
    },
    text: () => {
      if (!state.flags.spine_late) return `${inTelling(`It is late by the board, and no alarm is going. You walk the whole length of the spine to make sure.\n\nNothing new has gone wrong. There are a few hours here that nobody has claimed.`,
        `You go the whole length of the spine with one hand out, ready for something. It's late, and nothing rings.\n\nIt's all as you left it. There are some hours here, and nobody has put their name on them.`,
        `You stop, because there isn't a noise. You go and look. The spine's dim from one end to the other, and it's late, and there isn't an alarm on any of it.\n\nNothing has broken. You've been given a few hours, and nobody has said what for.`)}${morePlacesLateLine() || fartherPlacesLateLine() || troubleLateLine() ? `\n\n${morePlacesLateLine() || fartherPlacesLateLine() || troubleLateLine()}` : ""}`; // SUN-MORE-PLACES-01 and 02, SUN-RESCUE-TROUBLE-01
      if (!lateSpineOffers().length) return inTelling(`The quiet has held for as long as it is going to.`, `It has been quiet for longer than you'd dared to think. You can feel it coming to an end.`, `That was all the quiet that there was. Somebody down the spine has put a light on.`);
      return inTelling(LATE_RETURNS, LATE_RETURNS_AGAIN, LATE_RETURNS_THIRD)[spineWalks() % LATE_RETURNS.length];
    },
    get choices() {
      return [...lateSpineOffers(), { text: "Go and see who else is awake.", next: "faction_split", flag: { spine_late: "done" } }];
    }
  },

  // PRE: post-vault spine, Vess recovered, living Tomas with made unalluded promise | WRITES: none on entry;
  //   on the visit that shows the Tomas allusion, every exit spends it (choice flag prom_tomas_alluded)
  // DEATH: none | DEAD SPEECH/APPEARANCE: Tomas prose/options are living-gated | IMAGE: REUSE, one of SPINE_PLATES (people-free); distinct from immediate warmth returns
  // SUN-DIET-HUB-01: the corridor paragraph prints on the first visit of a run; a return prints one
  // roster-neutral line instead. The Tomas allusion still fires on whichever visit consumes it.
  act3_spine_next: {
    get image() { return spinePlate(); },
    onEnter: () => {
      delete state.flags.evening_with; // SUN-ONE-EVENING-02: back in the corridor, that evening is over
      // SUN-CORRIDOR-PACE-01: an evening taken at the second stop comes back to it.
      if (state.crisisPath != null) return state.flags.spine_late === "open" ? "spine_late" : "faction_split";
      if (state.flags.lull) return "act3_crisis_router"; // SUN-SECOND-READING-01: the evening before the crisis; the calls are over
      // 0.24: Vess arrival window opens once after vault face. SUN-LEFT-BEHIND-01: she can be refused there.
      if ((!state.recovered || !state.recovered.vess) && !state.dead.includes("vess")) return "vess_signal";
    },
    text: () => {
      // SUN-DIET-HUB-01: a return is read from existing state, never written here. Each key below is
      // spent only by an offer this hub makes after the vault: the warmth, favor and crew-friction pair
      // scenes are offered nowhere else, and the Tomas, Jiro and Amara-Tomas offers elsewhere need a
      // recovered Tomas or Jiro, which the opening walk and the private hours never have. Elias's
      // mark can come from the opening walk, so his hour is read from hub_elias_hour (L-061), which only
      // this hub's own offer writes. An older save without it shows the paragraph again.
      // SUN-HUB-REPEAT-01: one count per offer, so `spent` is the number of this hub's own offers the
      // run has taken, and it rises by one on every return.
      const spent = act3SpineSpent(), again = spineBackFromHer(); // SUN-WHOLE-RUN-02
      let t;
      if (spent || again) {
        // SUN-HUB-REPEAT-01: the vault refrain prints on one return at most, and a later return names
        // only the corridor, so it never claims where the player has just come from. When nothing but
        // the Continue exit is left, the line says so.
        const offersLeft = act3SpineOffers().length + arcDoors(false).length;
        if (!again && state.flags.call_back === spent && visibleLivingCrewCount() > 2 && eventsLeft(EVENT_GROUPS.calls).length < 2) t = inTelling(`They come out of their hatches faster than they did last time, and it takes them longer to go back in. Somebody has brought crackers.`,
          `They were out here before you were, this time, and they'd got their boots on. Somebody had slept in them.`,
          `There's a row of mugs along the deck. Nobody's pretending anymore that they're going back to bed, and somebody has seen to the kettle.`); // SUN-SPACED-ALARMS-01
        else if (!again && state.flags.call_back === spent && visibleLivingCrewCount() > 2) t = inTelling(`Nobody has gone back to bed. They stand about in the spine in their socks and count each other, and pretend that they aren't.`, `The alarm has stopped. There's somebody standing in every hatch along the spine, half dressed, and they're all counting.`,
          `The alarm's off, and nobody trusts it. They've sat down along the spine with their backs to the wall, in their blankets, and they keep looking along the row.`); // SUN-LATE-ALARMS-01
        else if (!offersLeft && act3SpineDoors().length) t = inTelling(`Most of the hatches are shut now, and the lamps are down. People have gone to bed. What's left out here is the work.`, `The spine has gone dark, one hatch at a time. You can hear somebody cleaning their teeth. There's nothing else for you out here tonight but work.`,
          `The hatches have been going shut one after another, and the lamps with them. Whatever's left on the sheet will have to be done without company.`); // SUN-ONE-EVENING-01
        else if (!offersLeft) t = inTelling(`You've been in at every door along the spine. What's left is the work.`, `You've been in at every door along here, and they've all been shut again after you, quite kindly. There's only the one at the end.`,
          `You've been all the way along, and there isn't a door left with anybody behind it who wants you. There's only what's on the sheet.`);
        else if (spent === 1 && !again) t = inTelling(`The vault light is still on. The work order under it hasn't gotten any shorter.`, `The light at the vault end hasn't been turned off. Somebody has added a line to the work order, and it isn't to say that anything is done.`,
          `There's still that light, down at the vault. The sheet by the ladder has got a second sheet behind it.`);
        // SUN-REPEAT-LINES-01: a full run comes back here about fifteen times, so there is a line for each.
        else t = inTelling(SPINE_RETURNS, SPINE_RETURNS_AGAIN, SPINE_RETURNS_THIRD)[(spineWalks() + SPINE_RETURNS.length - 2) % SPINE_RETURNS.length];
      } else {
        // SUN-HUB-REPEAT-01: the first visit follows Vess's arrival, not the vault, so the light is
        // placed down the corridor rather than behind the player.
        t = inTelling(`At the far end of the spine, the vault light stays on.`, `Nobody has turned the vault light off. You can see it from here, right down at the end of the spine, about as big as a coin.`,
          `The spine's dark, except for right at the end. They've left the light on at the vault again, and it reaches about as far as the second bulkhead.`);
        if (isAlive("tomas") && isAlive("jiro")) t += inTelling(` Two men who'd been written off are back aboard, and somebody has had to change the list.`,
          ` Two men who had been crossed out are walking about, complaining of the cold. The line through their names is still on the board, so somebody has written STET.`,
          ` Two men have come off the list of the dead, and they've both been round to ask who's got their blankets.`);
        if (isAlive("vess")) {
          // SUN-NEW-CODE-REVIEW-01: counted from who was brought back, since either man can have been left behind.
          const back = ["tomas", "jiro"].filter(who => state.recovered && state.recovered[who]).length;
          t += inTelling(`\n\n${["There's a new name", "There's a second new name", "There's a third new name"][back]} on the board now. It's Vess's. She's going along the walls, to find out which ones answer.`,
            `\n\nVess is the ${["first", "second", "third"][back]} new name on the board, in chalk. She goes along the spine knocking on the walls, to find out which ones have somebody behind them.`,
            `\n\nSomebody has chalked ${["a new name", "a second name", "a third name"][back]} on the board. It's Vess's, with a question mark after it, about the spelling. She's gone off along the spine with a flashlight, reading what it says on the doors.`);
        }
        // SUN-RECAP-HONESTY-01: the fracture is named only when a private hour was spent.
        if (onlySatUp()) t += inTelling(`\n\nThere's still work. You only talked, in the private hours, and nobody in this corridor believes it.`,
          `\n\nThere's a list of work. People stop talking about something else when you come along to read it. They have quite the wrong idea, and there's no good way to bring that up.`,
          `\n\nThe work's all down on a sheet by the ladder. People give you a look over the top of it. You'd only sat up talking, and there isn't a box on the sheet for that.`);
        else if (privateHourTaken()) t += inTelling(`\n\nThere's still work. People have noticed whose hatch you were behind.`,
          `\n\nThere's a list of work. People stop talking about something else when you come along to read it, and you know what it is, because you were there.`,
          `\n\nThe work's all down on a sheet by the ladder. People give you a look over the top of it. It's quite a friendly look, and it knows where you've been.`);
        else t += inTelling(`\n\nThere's still work.`, `\n\nThere's a list of work.`, `\n\nThe work's all down on a sheet by the ladder.`);
        if (act3SpineOffers().length > act3SpineShown(act3SpineOffers()).length) t += inTelling(` There are more hatches open along here than you can look into at once.`, ` Half the hatches are open, and you can't stand in all of them.`,
          ` There's somebody in every other hatch who'd like a word. You won't get to them all.`);
      }
      // 0.27.2 Tomas allusion carrier — one-shot after make (bond return re-enters here)
      if (act3SpineTomasAllusionDue()) {
        t += `\n\nTomas finds you in the corridor on the way past. "Names first, then numbers. You put the order of mercy on record once. I count easier since."`;
      }
      return t;
    },
    get choices() {
      const offers = act3SpineOffers(), arcs = arcDoors(offers.length > 0), opts = [...arcs, ...act3SpineShown(offers, arcs.length)]; // SUN-FIRST-DATES-01: what goes on with the people you're with
      // Preserve pregnancy check if any romance occurred; then tomas_break is reachable
      // 0.24.2: Vess pregnancy gate keys on physical intimacy (vess_intimate), not offer acceptance
      const anyRomance = !!(state.romance.lena || state.romance.mira || state.romance.amara || state.romance.sela || state.flags.vess_intimate || state.romance.amara_tomas);
      if (anyRomance && state.flags.pregnancy_risk === undefined) {
        opts.push({ text: SPINE_LEAVE, next: "pregnancy_check" });
      } else if (isAlive("tomas") && state.recovered && state.recovered.tomas) {
        opts.push({ text: SPINE_LEAVE, next: "tomas_break" });
      } else {
        opts.push({ text: SPINE_LEAVE, next: "act3_lethal_elias_order" });
      }
      // SUN-HUB-RESUME-01: leaving the visit that shows the allusion spends it, by whichever exit.
      if (act3SpineTomasAllusionDue()) opts.forEach(c => { c.flag = Object.assign({}, c.flag, { prom_tomas_alluded: true }); });
      return opts;
    }
  },

  // ═════════════════════════════════════════════
  // 0.24 — Vess Arrival + short asymmetric 5th romance
  // Structural asymmetry: informed run-reading offer, transmission currency,
  // power stays hers, fewer beats, one explicit sufficient. Not a fifth ladder.
  // ═════════════════════════════════════════════

  // PRE: act3_spine_next routes here once per run while Vess is unrecovered and not dead (the
  // scenes-55 living-cast contract exits to the hub if she is recorded dead)
  // WRITES: none on entry. SUN-LEFT-BEHIND-01: the docking cost is the docking choices' (busDowngraded,
  // reaction_mass_spent), and its two memories are written at vess_boarding, since she can now be refused.
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira's and Elias's lines are living-gated; the plate shows
  // Mira and Elias and is face-gated by PLATE_FACES | IMAGE: images/vess_signal.jpg via the HITL
  // event-plate map (scene.image transmission.jpg is the pre-HITL default it shadows)
  // SUN-DIET-VESS-MERGE-01 (D11 Deep step 1, item C10; Manraj, decision 25, 2026-11-25): the
  // vess_cost screen is merged in below the signal. Its only exit ("Prepare the intercept. Bring her
  // in.") carried no effect, so the two docking choices sit on this screen now, unchanged. The cost
  // paragraph is the author's text, less "The window does not stay open by hesitation.", which
  // restated "no second window" above. A save parked on vess_cost resumes here (RETIRED_SCENE_EXITS)
  // as a live entry.
  vess_signal: {
    image: "images/transmission.jpg",
    text: () => {
      if (toldAgain()) return toldOtherwise("vess_signal"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-02
      if (opensOtherwise()) return costText(); // SUN-OTHER-MIDDLE-01
      let t = `There's somebody in the static. She has been in it for eleven months, and that's longer than the ship has had a crew. `;
      if (isAlive("mira")) {
        t += `Mira has been taking the static off her in layers, like old paint. "There," she says. "Nobody talk."`;
      } else {
        t += `Tonight the filters have got down to her.`;
      }
      // SUN-SECOND-RUN-01: what became of the earlier looping signal (flags.signal), which nothing
      // used to say. It stays unexplained; it only is not her. Text only.
      t += {
        chase: state.flags.tug ? `\n\nIt isn't what you turned the ship for. The tug went quiet behind you a long time ago. This was underneath it.` // SUN-TUG-BRANCH-01
          : `\n\nIt isn't the one that you turned the ship for. That one went thin, and never became anybody. This was underneath it.`,
        ignore: `\n\nThe last one that you logged only repeated itself. This one is asking for something.`,
        study: `\n\nIt isn't the one that you had decoded. That was forty percent of a name, and then nothing. This one gives you all of it.`
      }[state.flags.signal] || ``;
      t += `\n\n"Authentication request, protocol three," says the voice. "Dawnbreak fragment. Sole survivor. Request docking on your aft collar. Acknowledge." It's a woman's voice, quite flat, and she gives the time after it. She has been her own captain for six years. Then, much faster: "Please. That isn't in the protocol."`;
      if (isAlive("mira")) {
        t += `\n\n"We can meet her once, on this heading," says Mira, to the board. "It takes all the reaction mass that we'd kept back. Her relay would hang off our power, so everything else runs low, and I'll be the one who's up with it at four in the morning. I'm not saying don't."`;
      } else {
        t += `\n\nThe board has worked it out. You can meet her once, on this heading. Her relay would hang off your power, so everything else would run low.`;
      }
      if (isAlive("elias")) {
        t += `\n\n"Eleven months she's been listening to us," says Elias. "She has our number. I don't like it. So bring her in, and I can not like it from close up."`;
      }
      t += `\n\nIt would have to be now. What you burn doesn't come back, ${state.flags.power === "cut" ? `the lights that you cut would stay cut` : `the lights would be dimmer on the outer ring`}, and the air would go round more slowly.\n\n${anyLeftBehind() ? `She's waiting. Nobody in the room says what happened the last time that somebody was.` : `She's waiting for an answer.`}`;
      return t;
    },
    get choices() { return saidOtherwise([
      { text: "Bring her in. Make the burn.", next: "vess_boarding", effects: { supplies: -3, integrity: -1 }, flag: { busDowngraded: true, reaction_mass_spent: true }, reply: [{ who: "mira", text: `The burn is clean and expensive. Mira reads the reaction-mass figure aloud once, to the tenth of a percent, and never says it again.` }] },
      { text: "Bring her in with everything turned off. It'll be a rough seal.", next: "vess_boarding", flag: { busDowngraded: true, reaction_mass_spent: true }, reply: [{ who: "mira", text: `The seal takes on the third try. Mira stays at the collar with her palm flat on the weld until the pressure has held for an hour. "Rough," she reports. "Not failing. Rough is a condition I can live with. I'll check it at oh-four-hundred."` }] },
      // SUN-LEFT-BEHIND-01 (L-066)
      { text: "Don't acknowledge. Hold course.", next: "left_vess", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { jiro: -6 }, trust: { jiro: -8, amara: -4, lena: -4, tomas: -6 } }
    ], [
      { text: "\"Nothing that we'll miss.\" Burn, and dock her properly.", flag: { busDowngraded: true, reaction_mass_spent: true, said_mass: "fine" }, reply: [`"Received," says the voice. "Nothing that you'll miss." There's a long gap. "That isn't what I got. Coming in."`, { who: "mira", text: `Mira reads the reaction-mass figure aloud once, to the tenth of a percent, and never says it again.` }] },
      { text: "\"More than we've got. Come in anyway.\" Dock on dead systems, and accept a rough seal.", flag: { busDowngraded: true, reaction_mass_spent: true, said_mass: "much" }, reply: [`There's nothing for eleven seconds. "Received," says the voice. "That's what I got as well. I'll bring my own cup."`, { who: "mira", text: `The seal takes on the third try. "Rough," says Mira, with her palm on the weld. "It isn't failing. I can live with rough. I'll check it at oh-four-hundred."` }] },
      { text: "Don't answer her. Hold course." }
    ]); }
  },

});
