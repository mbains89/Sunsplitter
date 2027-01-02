// Sunsplitter — weeks.js
// SUN-WEEKS-01 (Manraj 2026-12-31): free time comes in weeks, and a week has three evenings. You choose who gets them. Then the week is over.
//
// - Every visit from either of the corridor's stops takes an evening, and a night, a date, time alone with one of them or a long story (WEEK_LONG) takes two. With one evening left it
//   takes that one, so nothing is ever out of reach. Two weeks before the crisis and one after it have everybody in them (spineQuiet). After
//   those, whoever you're with still has a door open, as before, so no romance scene is lost; the weeks go on for those as well.
// - Somebody who had something for you, and whom you didn't see that week, has waited. The screen says so. If you let the next week go by as
//   well, one of them cools toward you, whoever minds most (weekDue): that counts against you in their opinion (WEEK_COLD_BY, src/opinions.js) until you come and see them.
//   An evening with everybody at once is not an evening with any one of them.
// A run begun before this has no `evenings`, and keeps its one pool of visits.
// STATE WRITES: flags evenings (how many have gone, counted from the run's first), week_at and week_late (how many had gone when this week, and
//   the first one after the crisis, began), and lists of people: week_here (had something for you when the week began), week_seen, week_wait,
//   week_cold, week_new (cooled at the turn of this week), and week_due (the one whom the screen names all week).

const WEEK_EVENINGS = 3, WEEKS_BEFORE = 2, WEEK_COLD_BY = -8;
const WEEK_LISTS = ["week_here", "week_seen", "week_wait", "week_cold", "week_new", "week_due"];
const WEEK_LONG = /^(bond_\w+|pursuit_\w+|date_\w+|share_\w+|romance_amara_tomas|vess_offer|cards_table|outside_lock|drift_bell|book_slate|radio_desk|cinema_evening)$/;

function weeksOn() { return typeof state.flags.evenings === "number"; }
function weekList(key) { return String(state.flags[key] || "").split("-").filter(who => who && isAlive(who)); }
function weekJoin(list) { return LIVING_CREW_KEYS.filter(who => list.includes(who)).join("-"); }
function isWeekList(value) { return typeof value === "string" && weekJoin(value.split("-")) === value; }
function weekLeft() { return Math.max(0, WEEK_EVENINGS - (state.flags.evenings - (state.flags.week_at || 0))); }
function weekPrice(c) { return Math.min(WEEK_LONG.test(c.next) ? 2 : 1, weekLeft()); }
// Nobody but the people you're with has time for you any more, at this stop.
function weeksOver(late) {
  const f = state.flags;
  return late ? f.week_late !== undefined && f.evenings >= f.week_late + WEEK_EVENINGS : f.evenings >= WEEKS_BEFORE * WEEK_EVENINGS;
}

// SUN-FREE-EVENINGS-01: three evenings can't go round eight people, so one person at most cools in a week, and one evening always prevents it: whoever
// has waited, is free, and would mind most. Somebody you're with comes first, and then whoever has come to think most of you. The screen names them all week.
function weekDue() {
  const here = weekList("week_here"), cold = weekList("week_cold"), mind = who => (state.romance[who] === true ? 1000 : 0) + (state.trust[who] || 0) - START_TRUST[who] + (state.affinity[who] || 0) / 2;
  const wait = weekList("week_wait").filter(who => here.includes(who) && !cold.includes(who)), named = state.flags.week_due;
  return wait.includes(named) ? named : wait.sort((a, b) => mind(b) - mind(a))[0] || ""; // the one who was named, whatever they've come to think of you since
}
// Nobody waits for you, or cools, because you didn't take them up on a night together that you've never had.
function weekPrivate(c) { return /^(bond|pursuit|date|share)_/.test(c.next) && !FRIEND_VISITS[c.next] && !freeDoWho(c).some(who => state.romance[who] === true); }
// What the end of this week leaves behind: the flags for it.
function weekEnds() {
  const here = weekList("week_here"), seen = weekList("week_seen"), wait = weekList("week_wait"), missed = who => here.includes(who) && !seen.includes(who);
  const cold = weekList("week_cold").filter(who => !seen.includes(who)), fresh = [weekDue()].filter(who => who && !seen.includes(who));
  return { week_new: weekJoin(fresh), week_cold: weekJoin([...cold, ...fresh]), week_seen: "",
    week_wait: weekJoin(LIVING_CREW_KEYS.filter(who => isAlive(who) && !seen.includes(who) && !cold.includes(who) && !fresh.includes(who) && (missed(who) || wait.includes(who)))) };
}
// Walking in to either stop (onEnter, never on Continue): a week that is used up is over, and so is one that the crisis broke off.
function weekTurns() {
  const f = state.flags;
  if (!weeksOn()) return;
  const late = state.scene === "spine_late" && f.week_late === undefined, first = f.week_at === undefined;
  const here = weekJoin(scenes[state.scene].choices.filter(c => !weekPrivate(c)).flatMap(freeDoWho));
  if (!first && !late && weekLeft()) { // whoever has no time for you any more this week isn't kept waiting by you
    f.week_here = weekJoin(weekList("week_here").filter(who => here.split("-").includes(who) || weekSeen().includes(who)));
    return;
  }
  // SUN-GEMINI-FULL-01: free time that you leave without seeing anybody is a week gone by too, but not once the two weeks were up.
  if (!first && (f.evenings > f.week_at || !weeksOver(false))) Object.assign(f, weekEnds());
  else f.week_new = "";
  f.week_at = f.evenings;
  if (late) f.week_late = f.evenings;
  f.week_here = here;
  f.week_due = "";
  f.week_due = weekDue();
}
// A stop's buttons, with what each takes of the week. The last one is the way out: once a week has been begun, leaving is the end of it.
function weekChoices(list) {
  if (!weeksOn()) return list;
  const f = state.flags;
  return list.map((c, at) => at === list.length - 1
    ? (state.scene === "spine_late" && (f.evenings > f.week_at || f.week_late === f.week_at) ? { ...c, flag: { ...c.flag, ...weekEnds() } } : c)
    : { ...c, flag: { ...c.flag, evenings: f.evenings + weekPrice(c), week_seen: weekJoin([...weekList("week_seen"), ...freeDoWho(c)]) } });
}

// ─── What it says ───

const WEEK_TURNS = [
  `A week goes by. Most of it is repairs.`, `That was the week. There's another one on the board, with your watches filled in.`, `The week runs out, the way they do. Somebody wipes the board, and draws the lines again.`,
  `Another week. It's got the same seven days in it as the last one.`, `The board says that it's a new week. It looks a good deal like the old one.`
];
const WEEK_COLD = {
  lena: `Lena asks how you are, the way that she'd ask a patient.`, elias: `Elias answers what you ask him, and nothing else.`, mira: `Mira walks past you with her eyes on her slate.`, tomas: `Tomas has gone back to calling you Commander.`,
  amara: `Amara puts your bowl down in front of you, and she doesn't stay.`, jiro: `Jiro has started to bring a book to supper.`, sela: `Sela used to keep the place next to her free. Somebody else is in it.`, vess: `Vess has stopped telling you what time it is.`
};
// Sela's needs somebody else to sit there.
function weekColdLine(who) { return who === "sela" && visibleLivingCrewCount() < 3 ? `Sela used to keep the place next to her free. Her coat is on it now.` : WEEK_COLD[who]; }
// The first visit of a week, instead of the corridor's own line. "" on any other.
function weekTurnText() {
  const f = state.flags;
  if (!weeksOn() || !f.week_at || f.evenings !== f.week_at) return "";
  const cold = weekList("week_new"), rest = cold.slice(2).map(crewFirstName);
  return [state.scene === "spine_late" && f.week_late === f.week_at ? "" : WEEK_TURNS[Math.floor(f.evenings / WEEK_EVENINGS) % WEEK_TURNS.length], ...cold.slice(0, 2).map(weekColdLine),
    rest.length ? `${inWords(rest)} ${rest.length > 1 ? "don't" : "doesn't"} look round any more when you come in.` : ``].filter(Boolean).join(" ");
}
// Where another line takes its place: only if somebody has cooled, and in front of that line.
function weekColdFirst() { return weekList("week_new").length && weekTurnText() ? weekTurnText() + " " : ""; }
function weekLeftWords() { return `${["No evenings", "One evening", "Two evenings", "Three evenings"][weekLeft()]} left this week`; }
// SUN-DAYS-TO-PLANET-01: how far off the planet is, once Jiro has told everybody the date (day 181). It goes down with every evening that you spend, and
// it meets the numbers that are chalked on the galley door later: 44 at the hour off, 16 at the supper, 5 at the last order (DAYS_LEFT, src/scenes-116.js).
const DAYS_TO_PLANET = { first: [79, 60], late: [58, 46] }; // on the first evening, and never fewer than
function daysToPlanet() {
  const f = state.flags, late = state.scene === "spine_late", [from, least] = DAYS_TO_PLANET[late ? "late" : "first"];
  if (!weeksOn() || !supperBriefed() || String(f.both || "").startsWith("count") && f.both !== "count_on") return 0; // they've taken the number down (src/scenes-119.js)
  return Math.max(least, from - Math.floor((f.evenings - (late ? f.week_late ?? f.evenings : 0)) * 7 / WEEK_EVENINGS));
}
function daysToPlanetWords() { const days = daysToPlanet(); return days ? `${days} days to the planet. ` : ""; }
// Under the question, over the faces.
function weekLineHtml() {
  const fresh = state.flags.evenings === state.flags.week_at && weekList("week_new").length > 0;
  // SUN-NEW-PLAYERS-01: it says who, and promises an evening only with somebody who has one. Two lines on a phone: more than three are counted.
  const some = (who, edge) => who.length > 3 ? `${numberWord(who.length)} of them${edge}` : namesOf(who), have = who => who.length > 1 ? "have" : "has";
  const wait = weekWaiting(), cold = weekList("week_new"), here = cold.filter(who => weekList("week_here").includes(who));
  const waits = some(wait, ""), line = wait.length ? `${waits.charAt(0).toUpperCase()}${waits.slice(1)} ${have(wait)} waited a week, and will cool toward you if you don't go.`
    : fresh ? `After two weeks, ${some(cold, " (blue edge)")} ${have(cold)} cooled toward you.${here.length ? ` An evening with ${here.length > 2 ? "each" : namesOf(here)} mends it.` : ""}` : "";
  return `<p class="week-left">${daysToPlanetWords()}${weekLeftWords()}</p>` + (line ? `<p class="week-wait">${line}</p>` : "");
}
// The one who will cool at the end of this week, until you've been to see them.
function weekWaiting() { return weeksOn() ? [weekDue()].filter(who => who && !weekList("week_seen").includes(who)) : []; }
function weekSeen() { return weekList("week_seen"); }
function weekFace(who) { return !weeksOn() ? "" : weekWaiting().includes(who) ? "waiting" : weekList("week_cold").includes(who) && !weekSeen().includes(who) ? "cooler" : ""; }
// With one evening left everything takes it, long or not, so nothing says so by itself.
function weekPriceWords(c) { return weeksOn() && WEEK_LONG.test(c.next) && weekPrice(c) === 2 ? "Takes two evenings" : ""; }
// The same on a button: on somebody's page, and under the faces for what isn't about any one of them.
function weekTakesHtml(c) {
  const takes = ["act3_spine_next", "spine_late"].includes(state.scene) ? weekPriceWords(c) : "";
  return takes ? `<small class="week-takes">${takes}</small>` : "";
}
