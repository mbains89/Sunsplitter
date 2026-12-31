// Sunsplitter — shorter-run.js
// SUN-BIG-ORDERS-01 (Manraj 2026-12-31): what makes a run shorter. Two side stories a run, one in the first days and one later, and a small one beside
// them. The others wait for later runs, and whoever has waited longest is first (sides_was). Small steps around an order are walked through or told in a
// line or two on the next screen. Nothing is taken out of the game, and a run from before this (no flag `orders`) plays every one of them.
// STATE WRITES: orders ("big"), early_side, side_long and side_small, drawn with the run; sides_was, carried over from the last one.

// By the names of the moments that start or carry each story: LIVES_BEATS and LATER_SCENES (scenes-77.js and scenes-80.js).
const SIDE_EARLY = { aside: [], evening: [], mouse: [], hum: [], birthday: [], locked: [], life: ["poppies", "sunlamp", "plate", "dose", "stripe", "spoon", "cat"], almost: [] };
const SIDE_LONG = {
  sofa: ["sofa", "sofa_new", "sofa_out"], tap: ["tap", "tap_part"], rob: ["rob", "rob_back", "rob_left"], lander: ["lander", "lander_down"],
  roll: ["roll_one", "roll_two", "roll_three"], dream: ["dream_one", "dream_two", "dream_three"], tooth: ["tooth_one", "tooth_two", "tooth_three"],
  ten: ["ten_minutes", "still_green"], hour: ["hour_chair"], secret: [], voice: [], interrupt: []
};
const SIDE_SMALL = { vote: ["hands_after"], names: ["names_up"], both: ["both_right"], frame: ["frame_twice"], farewell: ["farewell"], count: ["vault_count", "water_joint"],
  calm: ["lull"], did: ["ship_did"], chart: [], bolts: [], night: [] };
const SIDE_EVENTS = { mouse: "mouse", hum: "hum", birthday: "birthday", locked: "course" }; // the ones that are an early event of their own
const EARLY_ALARMS = ["power", "stores", "coolant", "plants", "cold"];
const SIDES_KEPT = 18; // how many of the last ones a run remembers

function sidesHere() { const f = state.flags; return [f.early_side, f.side_long, f.side_small]; }
// Is this story waiting for another run?
function sideWaits(side = "aside") { return bigRun() && !sidesHere().includes(side); }
function isSideList(value) {
  const all = [SIDE_EARLY, SIDE_LONG, SIDE_SMALL].flatMap(Object.keys), list = typeof value === "string" ? value.split("-") : [];
  return list.length > 0 && list.length <= SIDES_KEPT && new Set(list).size === list.length && list.every(key => all.includes(key));
}
// What the runs before this one had, the latest first: for sides_was of the next.
function lastSides(slot) {
  const last = lastRuns(slot).find(flags => flags.orders === "big" && isSideList([flags.early_side, flags.side_long, flags.side_small].join("-")));
  if (!last) return null;
  const had = [last.early_side, last.side_long, last.side_small];
  return [...had, ...(isSideList(last.sides_was) ? last.sides_was.split("-").filter(key => !had.includes(key)) : [])].slice(0, SIDES_KEPT).join("-");
}
function drawBigOrders() {
  const f = state.flags, was = String(f.sides_was || "").split("-"), events = String(f.act1_was || "").split("-");
  // One that hasn't been for longest: never had, by chance, and then whichever is furthest down the list.
  const pick = (keys, had) => { const fresh = keys.filter(key => !had.includes(key)); return fresh.length ? fresh[Math.floor(chance() * fresh.length)] : [...keys].sort((a, b) => had.indexOf(b) - had.indexOf(a))[0]; };
  f.orders = "big";
  // The notes on your door are an evening with somebody already, so a run that has them has no other side story in its first days.
  f.early_side = String(f.lives_draw || "").split("-").includes("almost") ? "almost" : pick(Object.keys(SIDE_EARLY).filter(key => key !== "almost"), was);
  f.side_long = pick(Object.keys(SIDE_LONG), was);
  f.side_small = pick(Object.keys(SIDE_SMALL), was);
  f.act1_left = f.act1_drawn = drawnOrder([pick(EARLY_ALARMS, events), "seal", ...(SIDE_EVENTS[f.early_side] ? [SIDE_EVENTS[f.early_side]] : [])]);
  // Three of the crew have a story of their own, not four. An alarm is an order, so it stays, and whoever waits is first in the next run.
  const own = f.own.split("-"), alarm = own.find(key => Object.values(OWN_ALARMS).includes(key)), gives = [...own].reverse().find(key => key !== alarm);
  f.own = own.filter(key => key !== gives).join("-");
  if (MATTERS[f.side_long]) f.matter = f.side_long; else delete f.matter;
  // Something goes wrong at one of the three rescues, not at all of them.
  const trouble = drawnOrder(Object.keys(RESCUE_TROUBLES)).split("-")[0];
  for (const place of Object.keys(RESCUE_TROUBLES)) if (place !== trouble) delete f[`${place}_trouble`];
  // The baths are always one of the five doors, now that only one of them is opened.
  const rooms = f.rooms_draw.split("-");
  if (!rooms.includes("baths")) {
    const out = drawnOrder(rooms.filter(key => key !== f.rooms_frail)).split("-")[0];
    f.rooms_draw = ROOM_KEYS.filter(key => key === "baths" || rooms.includes(key) && key !== out).join("-");
  }
}

// A story that waits for another run is never due. The rest of its moments follow from its first, or are listed with it.
for (const [side, moments] of [SIDE_EARLY, SIDE_LONG, SIDE_SMALL].flatMap(Object.entries)) for (const key of moments) {
  const from = LIVES_BEATS[key] || LATER_SCENES[key], due = from.due;
  from.due = id => !sideWaits(side) && due(id);
}

// ─── Steps with no screen of their own ───

// Who goes out on the line: whoever trusts you most.
function lineRider() { return ["elias", "mira", "sela"].filter(isAlive).sort((a, b) => state.trust[b] - state.trust[a])[0]; }
function sentOut() { const who = lineRider(); return !who ? { next: "act2_tether_dock" } : { next: "act2_tether_hand_" + who }; }

// Each gives where the run goes on, and may write a flag and tell a line or two at the top of the next screen. Null shows the screen after all.
const STEPS = {
  vault_voice: () => sideWaits("voice") && !nightClueAt("vault_voice") ? { next: "arc_fork" } : null,
  hold_bolts: () => sideWaits("bolts") ? { next: "act3_spine_next" } : null,
  observation_nightshift: () => sideWaits("night") && !nightClueAt("observation_nightshift") && state.promises.lena !== "made" ? { next: "act3_lethal_lena_clock" } : null,
  // Nobody has to choose which of the two comes first: the ship is nearer to one of them.
  course_men: () => { const annex = String(state.flags.course_marks).length % 2 === 0; return { next: annex ? "act2_tether_sighting" : "act3_reckoning_pattern", flag: { course: annex ? "annex" : "blister" } }; },
  // The way back past everybody's doors, unless there is somebody to tell why you never came.
  debt_notice: list => list.some(choice => choice.trust) ? null : { next: list[0].next },
  act2_tether_vent: () => ({ ...sentOut(), told: [`The whole ship shudders, all the way along, and the water goes out of the back as fog.`] }),
  act2_tether_rush: () => ({ ...sentOut(), told: [`The water stays in the tanks, and you come in at eleven meters a second.`, ...(isAlive("amara") ? [`Amara: It's a greenhouse, Commander. You're going to catch a greenhouse by running into it.`] : [])] }),
  act2_tether_lie: () => ({ next: "act2_spine_next", told: [`You write it yourself: GERMPLASM SHORTFALL, BREACH LOSS. It doesn't take long to type.`, ...(isAlive("amara") ? [`Two days later Amara finds you alone.\n\nAmara: The vault manifest and the breach report don't shake hands. I'm not asking you anything, love. I'm telling you that I noticed.`] : [])] }),
  act3_reckoning_burn_stale: () => ({ next: "act3_reckoning_cut", told: [`The burn goes at the top of the hour, on numbers that are eleven days old. The needle for the last of the fuel goes down, and it stays down.`] }),
  act3_reckoning_burn_verified: () => ({ next: "act3_reckoning_cut", told: [`Mira asked for forty minutes, and she takes thirty-eight.`, `Mira: Ninety-four percent. I've looked for the other six, and I can't find them.`, `The burn lasts for ninety seconds. The needle for the last of the fuel goes down, and it stays down.`] })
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
  showScene(step.next);
}
