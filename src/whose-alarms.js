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
const callsOf = flag => { const list = state.flags[flag]; return typeof list === "string" && list !== "none" ? list.split("-") : []; };
// Does this run have its own emergencies?
function callsMixed() { return callsOf("calls_drawn").some(who => OWN_ALARMS[who]); }
// Is this one of the late calls in this run, and not a story of their own?
function calledAlarm(key) { return callsOf("calls_had").some(who => OWN_ALARMS[who] === key); }
// Has the door at B-four gone in this run? Every run had that once.
function metDeckFour() { return !callsMixed() || callsOf("calls_had").includes("elias"); }

function alarmPays(key) { // never to a ship that can't pay for a choice of answers. What they won't do for you is still an answer (SUN-OPINIONS-03)
  return payableChoices(key, scenes[key].choices.map(c => ({ ...c, requires: { ...c.requires, opinion: {} } }))).filter(choiceIsOpen).length > 1;
}
function callOpen(who) {
  const key = OWN_ALARMS[who];
  if (!isAlive(who) || (["tomas", "jiro", "vess"].includes(who) && !isRecovered(who)) || callsOf("calls_had").includes(who)) return false;
  return !key || !state.flags[key] && !ownShut(who) && !nearlyAlone() && (who !== "sela" || state.embryos >= 20) && alarmPays(key);
}
// Whose is next, and who is left after that. Somebody who can't have theirs gives the place to the next who can.
function callTurn() {
  const left = eventsLeft(EVENT_GROUPS.calls), own = callsOf("own").find(key => Object.values(OWN_ALARMS).includes(key)), was = callsOf("alarms_was"), quiet = (ownStories() || []).map(ownWho);
  const spare = CALL_KEYS.filter(who => !callsOf("calls_drawn").includes(who) && OWN_ALARMS[who] !== own).sort((a, b) => quiet.includes(a) - quiet.includes(b) || !!OWN_ALARMS[b] - !!OWN_ALARMS[a] || was.includes(a) - was.includes(b));
  for (let i = 0; i < left.length; i++) {
    const next = callOpen(left[i]) ? left[i] : spare.find(callOpen);
    if (next) return { next, left: left.slice(i + 1) };
  }
  return null;
}

// The last run's: whose late calls came, and whose own alarm.
const alarmLists = [1, 2, 3, 4, 5, 6, 7].flatMap(n => listsOf(CALL_KEYS, n)).map(keys => keys.join("-"));
function lastAlarms(slot) {
  const last = lastRuns(slot).find(flags => eventOrders("calls").includes(flags.calls_drawn));
  if (!last) return null;
  const had = String(last.calls_had || last.calls_drawn).split("-");
  return CALL_KEYS.filter(who => had.includes(who) || last[OWN_ALARMS[who]]).join("-") || null;
}
function drawAlarms() {
  const f = state.flags, was = callsOf("alarms_was"), turn = keys => drawnOrder([...keys]).split("-").sort((a, b) => was.includes(a) - was.includes(b));
  const two = turn(Object.keys(EVENT_GROUPS.calls.entries)).slice(0, 2), [call, own] = turn(Object.keys(OWN_ALARMS));
  f.calls_left = f.calls_drawn = drawnOrder([...two, call]);
  const told = String(f.own_was || "").split("-").filter(Boolean), waited = who => { const at = told.findIndex(key => ownWho(key) === who); return at < 0 ? told.length : at; };
  const quiet = drawnOrder(Object.keys(OWN_STORIES).filter(who => who !== call && who !== own)).split("-").sort((a, b) => two.includes(a) - two.includes(b) || waited(b) - waited(a)).slice(0, OWN_DRAW - 2);
  f.own = [OWN_ALARMS[own], ...quiet.map(who => quietStory(who, told))].join("-");
}
