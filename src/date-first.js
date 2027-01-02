// Sunsplitter: date-first.js
// SUN-DATE-FIRST-01 (Manraj, 2027-01-01: "Date first, then the night"): her date comes first, and the first night on a later evening.
// HOW: an evening door that would have opened on somebody's first night opens on her date (src/scenes-128.js, src/love-again.js) for as
//   long as she hasn't had it. The next time her lamp is on, it's the night, and those scenes are word for word what they were.
// SPINE: the quiet evening (intimacy_window), once more in front of the course map if somebody's night is owed (secondEvening), and the
//   corridor's evenings. Vess used to ask on the screen after she came aboard. Now she has
//   a lamp like the other four. Lena's hand in the blister (lena_dying) is only her hand, and romance_lena_1 is the evening when you go back for it.
// BEFORE THE CRISIS: a night that is owed comes back after one other evening, or at once if the corridor has nothing else left (privateEvening).
// PRECONDITIONS: a run that counts its evenings. A save in which the two of you have begun goes on as it was: dateFirst asks for no romance yet.
// STATE WRITES: flags date_<name> as before, said_months "hand", night_back ("open" from the second evening until the map, then "done"), lives_next and date_at, how many walks you had taken when the last date began (dateFirstBack).
// DEATH: none. DEAD SPEECH/APPEARANCE: eveningFirst and vessEvening ask isAlive.

// You've been out together, and nothing more has happened yet.
function courted(who) { return !!state.flags[`date_${who}`] && !state.romance[who]; }
function dateFirst(who) { return eventOrderDrawn("act1") && !state.romance[who] && !state.flags[`date_${who}`]; }
function vessEvening() { return eventOrderDrawn("act1") && eveningCounted() && isRecovered("vess") && romanceOpen("vess") && !state.dying.vess; }
function nightsOwed() { return eventOrderDrawn("act1") && (EVENING_WHO.some(who => courted(who) && eveningFirst(who)) || courted("vess") && vessEvening()); }

const VESS_NIGHT_DOOR = { text: "Climb up to the observation blister. Vess has gone up there with her hair brushed.", next: "vess_offer" };
const LENA_BLISTER_DOOR = { text: "Go up to the blister with Lena. Take her hand again.", next: "romance_lena_1" };
const LENA_HAND = { text: "Keep hold of her hand. Ask her for an evening, when there is one.", flag: { said_months: "hand" }, next: "prom_make_lena", effects: { cohesion: 4 }, affinity: { lena: 8 },
  reply: [{ who: "lena", text: `"An evening," says Lena. She turns your hand over, and looks at it. "People usually ask me for a second opinion." She doesn't let go of it straight away. "Go on, then. When there is one."` }] };

function lenaFromBlister() { return eventOrderDrawn("act1") && state.flags.said_months === "hand"; }
// Sela and Vess ask to share a cabin (src/scenes-84.js). They used to ask after Vess had asked you. Now she waits for an evening, so they
// wait for three of the corridor's visits to go by, and for as long as you're going out with either of them.
function requestMay() { return !courted("sela") && !courted("vess") && (!vessEvening() || act3SpineSpent() >= 3); }

// The door of an evening: her date, or the night that it used to be.
function dateFirstDoor(who, night, tonight) {
  if (dateFirst(who)) return { text: loveDate(`date_${who}`)?.door || ARC_DOORS[who].date, next: `date_${who}`, alive: who, tag: "private", ...tonight };
  const door = who === "lena" && lenaFromBlister() ? LENA_BLISTER_DOOR : night;
  return { ...door, alive: who, tag: "private", ...tonight };
}
// Where a date goes back to, when it was an evening's door and no moment of the crew's own.
function dateFirstBack() {
  const f = state.flags;
  f.date_at = spineWalks();
  if (f.night_back === "open") f.lives_next = "course_open";
  else if (!f.lives_next) f.lives_next = f.evening || rescueSettled("tomas") ? "act3_spine_next" : "debt_notice";
}
// A second quiet evening, once a run, when the first rescue is over and somebody is waiting for hers: in front of the course map, where the
// date of a run's first partner used to be. So she may come along to the places on the map as your partner, the night in the honeymoon suite included.
function secondEvening(id) {
  const f = state.flags;
  if (id !== "course_open" || f.night_back || state.crisisPath != null || !eveningCounted() || !nightsOwed()) return false;
  f.night_back = "open";
  f.evening_from = privateHours();
  delete f.evening_with;
  return true;
}
// That evening is for whoever has been out with you. Nobody new begins on it.
function eveningHers(who) { return state.flags.night_back !== "open" || courted(who); }
// Whether you've been to see anybody else since the last date. The date itself is one of the walks that are counted.
function dateWhileAgo() { return spineWalks() > (state.flags.date_at ?? -1) + 1; }
