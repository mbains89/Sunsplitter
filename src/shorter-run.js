// Sunsplitter — shorter-run.js
// SUN-BIG-ORDERS-01 (Manraj 2026-12-31): what makes a run shorter. Two side stories a run, one in the first days and one later, and a small one beside
// them. The others wait for later runs, and whoever has waited longest is first (sides_was). Small steps around an order are walked through or told in a
// line or two on the next screen. Nothing is taken out of the game, and a run from before this (no flag `orders`) plays every one of them.
// STATE WRITES: orders ("big"), early_side, side_long, side_small and side_turn, drawn with the run; sides_was, carried over from the last one.

// By the names of the moments that start or carry each story: LIVES_BEATS and LATER_SCENES (scenes-77.js and scenes-80.js).
const SIDE_EARLY = { aside: [], evening: [], mouse: [], hum: [], birthday: [], locked: [], life: ["poppies", "sunlamp", "plate", "dose", "stripe", "spoon", "cat"], almost: [] };
const SIDE_MANY = ["aside", "life"]; // six stories behind each of these, so one of the two is there in every other run
const SIDE_LONG = {
  sofa: ["sofa", "sofa_new", "sofa_out"], tap: ["tap", "tap_part"], rob: ["rob", "rob_back", "rob_left"], lander: ["lander", "lander_down"],
  roll: ["roll_one", "roll_two", "roll_three"], dream: ["dream_one", "dream_two", "dream_three"], tooth: ["tooth_one", "tooth_two", "tooth_three"],
  ten: ["ten_minutes", "still_green"], hour: ["hour_chair"], nico: ["nico_heard", "nico_fans"], // nico_found is in two of them, and has a guard of its own
  gabriel: ["gabriel_found", "gabriel_clue", "gabriel_torch"], two_men: ["two_door", "two_fire"], mind: ["mind_one", "mind_two", "mind_three", "mind_last"], paws: ["paws_one", "paws_two", "paws_three", "paws_last"], secret: [], voice: [], interrupt: []
};
const SIDE_SMALL = { vote: ["hands_after"], names: ["names_up"], both: ["both_right"], frame: ["frame_twice"], farewell: ["farewell"], count: ["vault_count", "water_joint"],
  did: ["ship_did"], chart: [], night: [] };
// What every run used to have, and now has in turn. `steps`: the small steps around the two rescues have their own screens again, with their pictures.
const SIDE_TURN = { boat: ["list_string", "list_chart"], months: [], manifest: [], drift: [], steps: [] };
const SIDE_EVENTS = { mouse: "mouse", hum: "hum", birthday: "birthday", locked: "course" }; // the ones that are an early event of their own
const EARLY_ALARMS = ["power", "stores", "coolant", "plants", "cold"];
const SIDES_KEPT = 40; // how many of the last ones a run remembers: all of them, so that whichever waited longest is next

function sidesOf(f) { return [f.early_side, f.side_long, f.side_small, f.side_turn]; }
// Is this story waiting for another run?
function sideWaits(side = "aside") { return bigRun() && !sidesOf(state.flags).includes(side); }
function isSideList(value) {
  const all = [SIDE_EARLY, SIDE_LONG, SIDE_SMALL, SIDE_TURN].flatMap(Object.keys), list = typeof value === "string" ? value.split("-") : [];
  return list.length > 0 && list.length <= SIDES_KEPT && new Set(list).size === list.length && list.every(key => all.includes(key));
}
// What the runs before this one had, the latest first: for sides_was of the next.
function lastSides(slot) {
  const last = lastRuns(slot).find(flags => flags.orders === "big" && isSideList(sidesOf(flags).join("-")));
  if (!last) return null;
  const had = sidesOf(last);
  return [...had, ...(isSideList(last.sides_was) ? last.sides_was.split("-").filter(key => !had.includes(key)) : [])].slice(0, SIDES_KEPT).join("-");
}
function drawBigOrders() {
  const f = state.flags, was = flagList("sides_was"), events = flagList("act1_was");
  // One that hasn't been for longest: never had, by chance, and then whichever is furthest down the list.
  const pick = (keys, had) => { const fresh = keys.filter(key => !had.includes(key)); return fresh.length ? fresh[Math.floor(chance() * fresh.length)] : [...keys].sort((a, b) => had.indexOf(b) - had.indexOf(a))[0]; };
  f.orders = "big";
  f.evenings = 0; // SUN-WEEKS-01, src/weeks.js
  // The notes on your door are an evening with somebody already, so a run that has them has no other side story in its first days.
  const lastEarly = was.find(key => key in SIDE_EARLY), early = Object.keys(SIDE_EARLY).filter(key => key !== "almost" && (!lastEarly || SIDE_MANY.includes(key) !== SIDE_MANY.includes(lastEarly)));
  f.early_side = flagList("lives_draw").includes("almost") ? "almost" : pick(early, was);
  f.side_long = pick(Object.keys(SIDE_LONG).filter(key => key !== "two_men" || was.includes("nico") || was.includes("gabriel")), was); // both men only after a run with one of them
  f.side_small = pick(Object.keys(SIDE_SMALL), was);
  // SUN-LATE-BOAT-PAYS-01: where Sela's card leads is the second run's, when the card has been read once. It used to be left to chance.
  const turns = Object.keys(SIDE_TURN).filter(key => key !== "boat" || was.length || f.day), turn = pick(turns, was);
  f.side_turn = was.length && !was.includes("boat") && !f.day ? "boat" : turn;
  const firstAlarm = pick(EARLY_ALARMS, events), other = f.round === "2" && !f.day && pick(EARLY_ALARMS.filter(key => key !== firstAlarm), events); // SUN-OTHER-ORDERS-01: every second run has two alarms and no last drum
  f.act1_left = f.act1_drawn = drawnOrder([firstAlarm, other || "seal", ...(SIDE_EVENTS[f.early_side] ? [SIDE_EVENTS[f.early_side]] : [])]);
  // Three of the crew have a story of their own, not four. An alarm is an order, so it stays, and whoever waits is first in the next run.
  const own = f.own.split("-"), alarm = own.find(key => Object.values(OWN_ALARMS).includes(key)), gives = [...own].reverse().find(key => key !== alarm);
  f.own = own.filter(key => key !== gives).join("-");
  if (f.round === "1" && !f.day && !was.length) f.calm = "on"; // SUN-FEWER-EMERGENCIES-01, src/first-run.js
  drawAlarms(); // SUN-OTHER-FOUR-01, src/whose-alarms.js
  if (["gabriel", "two_men"].includes(f.side_long)) gabrielDraw(); // whether he knew
  if (MATTERS[f.side_long]) f.matter = f.side_long; else delete f.matter;
  // Something goes wrong at one of the three rescues, not at all of them.
  const trouble = drawnOrder(Object.keys(RESCUE_TROUBLES)).split("-")[0];
  for (const place of Object.keys(RESCUE_TROUBLES)) if (place !== trouble) delete f[`${place}_trouble`];
  // The baths are always one of the five doors, now that only one of them is opened.
  const rooms = f.rooms_draw.split("-");
  if (!rooms.includes("baths")) {
    const had = flagList("rooms_was"), out = drawnOrder(rooms.filter(key => key !== f.rooms_frail)).split("-").sort((a, b) => had.includes(b) - had.includes(a))[0]; // one that the last run had, if it can be
    f.rooms_draw = ROOM_KEYS.filter(key => key === "baths" || rooms.includes(key) && key !== out).join("-");
  }
}

// A story that waits for another run is never due. The rest of its moments follow from its first, or are listed with it.
for (const [side, moments] of [SIDE_EARLY, SIDE_LONG, SIDE_SMALL, SIDE_TURN].flatMap(Object.entries)) for (const key of moments) {
  const from = LIVES_BEATS[key] || LATER_SCENES[key], due = from.due;
  // SUN-GEMINI-FULL-04: whoever said "Then we count again" is asked again, in every run.
  from.due = id => (!sideWaits(side) || key === "hands_after" && state.flags.vote_how === "half") && due(id);
}

// ─── Steps with no screen of their own ───

// Who goes out on the line: whoever trusts you most.
function lineRider() { return ["elias", "mira", "sela"].filter(isAlive).sort((a, b) => state.trust[b] - state.trust[a])[0]; }
function sentOut() { const who = lineRider(); return !who ? { next: "act2_tether_dock" } : { next: "act2_tether_hand_" + who }; }

const walked = step => sideWaits("steps") ? step : null;
const reported = id => ({ next: scenes[id].choices[0].next, told: scenes[id].text().split("\n\n"), plate: id });

// Each gives where the run goes on, and may write a flag and tell a line or two at the top of the next screen. Null shows the screen after all.
const STEPS = {
  vault_voice: () => sideWaits("voice") && !nightClueAt("vault_voice") ? { next: "arc_fork" } : null,
  long_middle: () => sideWaits("months") ? { next: "lives_back", flag: { months: "watch" }, told: [`Nothing goes wrong for two months. You take the night watch.`] } : null,
  act3_vault_face: () => sideWaits("manifest") ? { next: "hold_bolts", ...(lateWearTakes("act3_vault_face") && { told: [LATE_WEAR_LINES.act3_vault_face()] }) } : null, // the wear is taken here all the same
  hold_bolts: () => sideWaits("manifest") && !nightClueAt("hold_bolts") ? { next: "act3_spine_next" } : null,
  // The second of the two rescues begins with the order: what was found is told over it.
  act3_reckoning_pattern: () => state.flags.course === "annex" && isAlive("mira") && sideWaits("steps") && !nightClueAt("act3_reckoning_pattern") ? { next: "act3_reckoning_heading", told: [`Mira: The ring's been correcting itself for nineteen days, to within a second. A fault doesn't keep time. Somebody's doing it by hand, in the blister that we crossed off. Jiro's station.`] } : null,
  observation_nightshift: () => sideWaits("night") && !nightClueAt("observation_nightshift") && state.promises.lena !== "made" ? { next: "act3_lethal_lena_clock" } : null,
  // Nobody has to choose which of the two comes first: the ship is nearer to one of them.
  course_men: () => { const annex = String(state.flags.course_marks).length % 2 === 0; return { next: annex ? "act2_tether_sighting" : "act3_reckoning_pattern", flag: { course: annex ? "annex" : "blister" } }; },
  // The way back past everybody's doors, unless there is somebody to tell why you never came.
  debt_notice: list => list.some(choice => choice.trust) || nightClueAt("debt_notice") ? null : { next: list[0].next },
  act2_tether_vent: () => walked({ ...sentOut(), told: [state.flags.tether_jiro ? `Jiro does it in four short vents, with his eyes shut, counting under his breath. Half of the water goes out of the back as fog. The other half stays in the tanks, where he said it would.` : `The whole ship shudders, all the way along, and the water goes out of the back as fog.`] }),
  act2_tether_rush: () => walked({ ...sentOut(), told: [...(isAlive("amara") ? [`Amara: Eleven meters a second, Commander. You're going to catch a greenhouse by running into it.`] : [`The water stays in the tanks, and you come in at eleven meters a second.`])] }),
  act2_tether_lie: () => walked({ next: "act2_spine_next", told: [`You write it yourself: GERMPLASM SHORTFALL, BREACH LOSS. It doesn't take long to type.`, ...(isAlive("amara") ? [`Two days later Amara finds you alone.\n\nAmara: That seed never went out through any hole, love. I can count. I'm the only one who's noticed, and I'd sooner that I wasn't.`] : [])] }),
  // SUN-FOLD-REPORTS-01 (Manraj 2027-01-02): these two only said how the trip began, so they are the answer to the order in every run, on their own picture.
  act3_reckoning_burn_stale: () => reported("act3_reckoning_burn_stale"),
  act3_reckoning_delay: () => reported("act3_reckoning_delay"),
  act3_reckoning_burn_verified: () => walked({ next: "act3_reckoning_cut", told: [`Mira: I'm ninety-four percent sure of the heading. I've looked for the other six, and I can't find them.`, `The burn lasts for ninety seconds. The needle for the landing fuel goes down, and it stays down.`] })
};
// The way on from a step that this run walks through, or null.
function stepOn(id) {
  if (!bigRun() || !STEPS[id]) return null;
  const list = scenes[id].choices, step = STEPS[id](typeof list === "function" ? list() : list);
  return step && scenes[step.next] ? step : null;
}
function takeStep(step) {
  if (step.told) pendingChoiceReply = [...(pendingChoiceReply || []), ...choiceReplyLines(step.told)];
  if (step.flag) Object.assign(state.flags, step.flag);
  if (step.plate) turnHoldOn(resolveSceneImage(step.plate, scenes[step.plate]), sceneImages[step.plate]);
  showScene(step.next);
}
