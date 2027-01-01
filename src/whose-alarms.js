// Sunsplitter — whose-alarms.js
// SUN-OTHER-FOUR-01: whose emergencies a run has. Every run had the same three in the corridor, Tomas's, Elias's and Mira's, and one of the other four's
// besides. Now a run has two of those three and two of the other four, in an order that's drawn, and the next run has whoever this one didn't.
// Lena's own alarm stays in every run, because the story hangs on it.
//
// - Three of them are the late calls (EVENT_GROUPS.calls, src/state.js): two of Tomas, Elias and Mira, and one of Amara, Jiro, Sela and Vess. The fourth is
//   an own story with an alarm in it (OWN_ALARMS), and comes where it always has.
// - Whoever has an emergency has no quiet story of their own. The two quiet ones go to people without one, so that a run is about everybody.
// - When somebody can't have theirs (never brought aboard, dead, or with you), another person has one in its place, and there are still three.
// - A run from before this has the three in calls_drawn that every run had, and plays them.
// STATE WRITES: calls_drawn and calls_left (by the names of people), own, calls_had (whose have been), alarms_was (carried over from the last run).

const CALL_KEYS = [...Object.keys(EVENT_GROUPS.calls.entries), ...Object.keys(OWN_ALARMS)];
// Does this run have its own emergencies?
function callsMixed() { return flagList("calls_drawn").some(who => OWN_ALARMS[who]); }
// Is this one of the late calls in this run, and not a story of their own?
function calledAlarm(key) { return flagList("calls_had").some(who => OWN_ALARMS[who] === key); }
// Has the door at B-four gone in this run? Every run had that once.
function metDeckFour() { return !callsMixed() || flagList("calls_had").includes("elias"); }

function alarmPays(key) { // never to a ship that can't pay for a choice of answers. What they won't do for you is still an answer (SUN-OPINIONS-03)
  return payableChoices(key, scenes[key].choices.map(c => ({ ...c, requires: { ...c.requires, opinion: {} } }))).filter(choiceIsOpen).length > 1;
}
function callOpen(who) {
  const key = OWN_ALARMS[who];
  if (!isAlive(who) || (["tomas", "jiro", "vess"].includes(who) && !isRecovered(who)) || flagList("calls_had").includes(who)) return false;
  return !key || !state.flags[key] && !ownShut(who) && !nearlyAlone() && (who !== "sela" || state.embryos >= 20) && alarmPaysWorn(key);
}
// The same, once the ship has worn a little more (lateWear), which it does as the alarm goes off.
function alarmPaysWorn(key) {
  const { integrity, supplies } = state;
  state.integrity -= Math.round(integrity * LATE_WEAR.integrity); state.supplies -= Math.round(supplies * LATE_WEAR.supplies);
  try { return alarmPays(key); } finally { Object.assign(state, { integrity, supplies }); }
}
// Whose is next, and who is left after that. Somebody who can't have theirs gives the place to the next who can.
function callTurn() {
  const left = eventsLeft(EVENT_GROUPS.calls), own = flagList("own").find(key => Object.values(OWN_ALARMS).includes(key)), was = flagList("alarms_was"), quiet = (ownStories() || []).map(ownWho);
  const spare = CALL_KEYS.filter(who => !flagList("calls_drawn").includes(who) && OWN_ALARMS[who] !== own).sort((a, b) => quiet.includes(a) - quiet.includes(b) || !!OWN_ALARMS[b] - !!OWN_ALARMS[a] || was.includes(a) - was.includes(b));
  for (let i = 0; i < left.length; i++) {
    const next = callOpen(left[i]) ? left[i] : spare.find(callOpen);
    if (next) return { next, left: left.slice(i + 1) };
  }
  return null;
}

// Elias's, Mira's and Tomas's calls each have a screen after the answer, and the other four's have none. So when nothing else would stand between one of
// theirs and the next alarm, its own second half does (scenes-148.js, some weeks later). It was still to come in any case, so no run is longer.
function alarmBreath(next, key = OWN_ALARMS[state.flags.call_now]) {
  const f = state.flags, after = `${key}_after`;
  if (!key || !f[key] || f[`${key}_end`] || nearlyAlone() || !livesCast(after)) return null;
  if (f.call_back === "out" && scenes.act3_spine_next.choices.length > 1) return null; // the corridor comes first
  f.lives_next = next; f.lives_last = after;
  return after;
}
// And behind one of theirs whose answer leads straight on, if somebody's second half is owed.
function alarmOwed() {
  const on = Object.keys(EVENT_GROUPS.calls.entries).find(who => who !== state.flags.call_now); // it only means "whoever is next"
  return callsMixed() && CALL_AT[state.scene] && Object.values(OWN_ALARMS).map(key => key !== state.scene && alarmBreath(EVENT_GROUPS.calls.entries[on], key)).find(Boolean) || null;
}

// The ship wears at two of its late calls (LATE_WEAR, src/state.js). It was always Elias's and Mira's. Now it's the first two that come, whoever's they are.
// Each line says both: the hull, and the food.
const CALL_WEAR_LINES = {
  act3_lethal_tomas_cost: () => inTelling(
    `Another seam has opened by the dry store, and some of the food has gone out through it.`,
    `Two more frames have cracked on the way here. One of them was holding up the shelves in the dry store.`,
    `Something in the hull lets go behind you, and then you can hear tins rolling.`),
  wire: () => inTelling(
    `The heat has already warped a frame, and the nearest of the food has cooked.`,
    `The frame over the shelves has bent, and you can smell supper burning.`,
    `A frame has gone soft in the heat, and a whole crate of beans has burst.`),
  rounded: () => inTelling(
    `The small pieces have already been through the dry store. Some of the food's outside.`,
    `There are new dents all along the corridor, and one of them goes right through to the food.`,
    `One of the small ones has come in through the dry store, and gone out again with some of the rice.`),
  bad_bread: () => inTelling(
    `While nobody could see straight, a seam has opened by the dry store. Some of the food has gone out through it.`,
    `There's a hole in the wall of the dry store. You ask Amara twice, and it's real. There's food going out through it.`,
    `Somebody has been pushing potatoes out through a crack in the hull. The crack was real, and so were the potatoes.`),
  touchdown: () => inTelling(
    `One small hatch was early. It has bent its frame, and some of the food has gone out past it.`,
    `It has let go of two of its own frames, and the shelves in the dry store have come down with them.`,
    `The feet have tried to come down, and cracked a frame. The dry store is over the feet, and there are tins everywhere.`),
  spots: () => inTelling(
    `It was her watch. A seam has opened since, and some of the food has gone out through it.`,
    `Nobody has looked at the frames since she shut it. One has cracked, and let the cold in on the potatoes.`,
    `She'd been on her way to mend a crack by the dry store. It has got longer, and some of the food's outside.`),
  last_drill: () => inTelling(
    `It has gone cold in there so fast that a frame has split, and so has every jar.`,
    `The dry store is on six. The frost has cracked a frame, and spoiled whatever was in glass.`,
    `You can hear a frame crack in the cold behind that door, and then the jars, one after another.`),
  red_light: () => inTelling(
    `The wet has got into a frame behind the wall, and into the food on the other side of it.`,
    `The wall is wet as far as the dry store. It has buckled, and some of the food's spoiled.`,
    `Behind the wall a frame has rusted through, and the water has found the flour.`),
  good_night: () => inTelling(
    `You can hear a frame going, and then the shelves coming down in the dry store.`,
    `A frame cracks, and then there's food all over the galley deck.`,
    `Something gives way aft, and there are tins rolling past the door.`)
};
const CALL_AT = { act3_lethal_tomas_cost: "tomas", act3_lethal_elias_order: "elias", act3_lethal_mira_board: "mira", ...Object.fromEntries(Object.entries(ALARM_PAIRS).flatMap(([who, pair]) => pair.map(key => [key, who]))) };
// true or false for the screen of a late call, and null for any other, or in a run from before this.
function callWears(id) { return CALL_AT[id] && callsMixed() ? [0, 1].includes(flagList("calls_had").indexOf(CALL_AT[id])) : null; }

// The last run's: whose late calls came, and whose own alarm.
const alarmLists = [1, 2, 3, 4, 5, 6, 7].flatMap(n => listsOf(CALL_KEYS, n)).map(keys => keys.join("-"));
function lastAlarms(slot) {
  const last = lastRuns(slot).find(flags => eventOrders("calls").includes(flags.calls_drawn));
  if (!last) return null;
  const had = String(last.calls_had || last.calls_drawn).split("-");
  return CALL_KEYS.filter(who => had.includes(who) || (ALARM_PAIRS[who] || []).some(key => last[key])).join("-") || null;
}
// SUN-NEW-ALARMS-01: which of their two each of the four has (alarm_two). Whoever had theirs last run has the other one now, and whoever didn't keeps what
// they had. With no run before this one it goes by the order that they're drawn in.
const alarmTwos = ["none", ...[1, 2, 3, 4].flatMap(n => listsOf(Object.keys(ALARM_PAIRS), n)).map(keys => keys.join("-"))];
function nextAlarmTwo(slot) {
  const last = lastRuns(slot).find(flags => flags.orders === "big"), two = last && alarmTwos.includes(last.alarm_two) ? last.alarm_two.split("-") : [];
  return last ? Object.entries(ALARM_PAIRS).filter(([who, pair]) => two.includes(who) !== pair.some(key => last[key])).map(([who]) => who).join("-") || "none" : null;
}
const ALWAYS_TOLD = ["sela", "lena", "elias"], ALWAYS_TOLD_WAIT = { sela: 3, lena: 6, elias: 6 }; // in stories told since
function drawAlarms() {
  const f = state.flags, was = flagList("alarms_was"), turn = keys => drawnOrder([...keys]).split("-").sort((a, b) => was.includes(a) - was.includes(b));
  const two = turn(Object.keys(EVENT_GROUPS.calls.entries)).slice(0, 2), [call, own, next] = turn(Object.keys(OWN_ALARMS));
  f.calls_left = f.calls_drawn = drawnOrder([...two, call]);
  const told = flagList("own_was"), lately = told.slice(0, OWN_LATELY), waited = who => { const at = lately.findIndex(key => ownWho(key) === who); return at < 0 ? lately.length : at; };
  // SUN-WHOLE-STORIES-01: Lena's illness, Elias's file and Sela's circles are in every run already, so those three wait longer for a quiet one.
  const wait = who => waited(who) - (ALWAYS_TOLD_WAIT[who] || 0);
  const quiet = drawnOrder(Object.keys(OWN_STORIES).filter(who => who !== call && who !== own)).split("-").sort((a, b) => two.includes(a) - two.includes(b) || wait(b) - wait(a))
    .reduce((two, who) => two.length < OWN_DRAW - 2 && !(OWN_LATE.includes(who) && [own, ...two].filter(one => OWN_LATE.includes(one)).length > 1) ? [...two, who] : two, []); // never all three who come aboard late: there isn't room for it
  f.alarm_two ||= Object.keys(ALARM_PAIRS).filter(who => who === call || who === next).join("-"); // a first run has one of each kind, and so does the run after it
  f.own = [OWN_ALARMS[own], ...quiet.map(who => quietStory(who, told))].join("-");
}
