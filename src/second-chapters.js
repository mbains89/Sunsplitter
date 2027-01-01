// Sunsplitter — second-chapters.js
// SUN-SECOND-CHAPTERS-01: each of the eight has a second chapter, for a player who has had the first (src/scenes-145.js, 146.js) in an earlier run.
//
// - The scenes are in src/scenes-160.js (Lena), 161 (Elias), 162 (Mira), 163 (Tomas), 164 (Amara), 165 (Jiro), 166 (Sela) and 167 (Vess). Each of those
//   files ends with one call of secondChapter(), which has everything else that belongs to the chapter: headings, buttons, and what is said of it later.
// - It is one more story in that person's row of OWN_STORIES (src/state.js), right after the first. So it comes in the place of a story, never on top of
//   one, all eight keep their equal turns, and no run is longer.
// - two_<who> is the first screen, two_<who>_on (Mira has one) follows straight after it, and two_<who>_end comes some weeks later.
// - Another of the crew (`other`) is in the middle of each. Without them it can't begin, and the person has their first story again (twoOr).
// STATE WRITES: two_<who>, two_<who>_on, two_<who>_end by choice; want_at. The words that each may hold are read from the choices (twoDomains).
// To take one out: take its name out of its row in OWN_STORIES.

const TWO = {};
function secondChapter(who, chapter) { TWO[who] = chapter; }
function twoSays(who, what) { const line = TWO[who]?.[what]; return line && line[state.flags[`two_${who}_end`]] || ""; }
// One table out of everybody's, by scene: twoTable("heads").
function twoTable(what) { return Object.assign({}, ...Object.values(TWO).map(chapter => chapter[what])); }
function twoDomains() {
  return Object.fromEntries(Object.keys(TWO).flatMap(who => [`two_${who}`, `two_${who}_on`, `two_${who}_end`]).filter(id => scenes[id]).map(id => [id, scenes[id].choices.map(c => c.flag[id])]));
}
function twoStart(who) { return isAlive(TWO[who].other) ? ownStart(who) : "lives_back"; }
// The story that this person really has: the first one again, when the other isn't there for the second, or Mira and Amara are a couple already.
function twoOr(key) {
  const who = key.startsWith("two_") && TWO[key.slice(4)] && key.slice(4);
  return who && !state.flags[key] && (!isAlive(TWO[who].other) || (who === "mira" && spoonTogether())) ? OWN_STORIES[who][0] : key;
}
