// Sunsplitter — second-chapters.js
// SUN-SECOND-CHAPTERS-01: each of the eight has a second chapter, for a player who has had the first (src/scenes-145.js, 146.js) in an earlier run.
//
// - The scenes are in src/scenes-160.js (Lena), 161 (Elias), 162 (Mira), 163 (Tomas), 164 (Amara), 165 (Jiro), 166 (Sela) and 167 (Vess). Each of those
//   files ends with one call of secondChapter(), which has everything else that belongs to the chapter: headings, buttons, and what is said of it later.
// - It is one more story in that person's row of OWN_STORIES (src/state.js), right after the first. So it comes in the place of a story, never on top of
//   one, all eight keep their equal turns, and no run is longer.
// - two_<who> is the first screen, two_<who>_on (Mira has one) follows straight after it, and two_<who>_end comes some weeks later.
// - Another of the crew (`other`) is in the middle of each. Without them it can't begin, and the person has their first story again (twoOr).
// - two_left is for whoever has died between the two halves of theirs: nobody speaks for them, and there's something in their own writing. Once a run.
// STATE WRITES: two_left ("kept" | "there"), two_<who>, two_<who>_on, two_<who>_end by choice; want_at. The words that each may hold are read from the choices (twoDomains).
// To take one out: take its name out of its row in OWN_STORIES.

const TWO = {};
function secondChapter(who, chapter) { TWO[who] = chapter; }
function twoSays(who, what) { const line = TWO[who]?.[what]; return line && line[state.flags[`two_${who}_end`]] || ""; }
// One table out of everybody's, by scene: twoTable("heads").
function twoTable(what) { return Object.assign({}, ...Object.values(TWO).map(chapter => chapter[what])); }
function twoDomains() {
  return Object.fromEntries(Object.keys(TWO).flatMap(who => [`two_${who}`, `two_${who}_on`, `two_${who}_end`]).filter(id => scenes[id]).map(id => [id, scenes[id].choices.map(c => c.flag[id])]).concat([["two_left", ["kept", "there"]]]));
}
// Not Amara, Sela or Vess, who can't die once theirs has begun.
function twoGone() { return Object.keys(TWO_LEFT).find(who => state.flags[`two_${who}`] && !state.flags[`two_${who}_end`] && state.dead.includes(who)); }
const TWO_LEFT = {
  lena: `You're looking for a bandage in medbay, and you find a page that Lena left in the drawer. It's a drawing of her own stomach, with arrows. CUT HERE, it says, and NOT HERE.

On the back she has written out what to do for everybody else aboard, one after another. She never told anybody that she was doing it.`,
  elias: `Elias's mattress is still on the floor of the suit bay. There's a list on the wall over it, in his writing: all the ways that somebody could put him on the floor, and which of them work.

There are five. Then there's a six, with nothing after it.`,
  mira: `It's Thursday evening, and you've come to the engine room because nobody has tested Mira's pumps. Her notebook is on the bench.

THINGS THAT AMARA LAUGHED AT, it says on the last page. 1. THE SOUP. 2. ME. I FELL OVER A BUCKET. She has put the time next to it, and underlined it twice.`,
  tomas: `You find a card in Tomas's bunk, tucked in behind the pillow. SHUT, it says, in big letters, with a string to hang it up by. He never used it.

On the back there's a list of who had come to him that week, so that he'd remember to ask how they were. He hasn't written down what any of them said.`,
  jiro: `Jiro's book is open in observation, at the last page that he did. There's a word in the margin, very small, in pencil. ANYBODY?

You turn back. It's on every page, next to his number, with room left for an answer.`
};
registerScenes({
  // PRE: LIVES_BEATS.two_left | WRITES: two_left by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  two_left: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { if (!twoGone()) return "lives_back"; },
    get text() { return `${TWO_LEFT[twoGone()] || ""}\n\nDo you take it with you?`; },
    choices: [
      { text: "Take it. You want to have it.", next: "lives_back", flag: { two_left: "kept" }, remember: "You kept something that one of the crew had written before they died.",
        reply: [`You put it in your locker. You take it out again that night, and read it once more.`] },
      { text: "Leave it there. Somebody may need it.", next: "lives_back", flag: { two_left: "there" }, remember: "You left something where one of the crew had put it before they died.",
        get reply() { return [nearlyAlone() ? `It's still there in the morning, just as you left it.` : `Somebody has read it by the morning. It's been put back very straight.`]; } }
    ]
  }
});
function twoStart(who) { return isAlive(TWO[who].other) ? ownStart(who) : "lives_back"; }
// The story that this person really has: the first one again, when the other isn't there for the second, or Mira and Amara are a couple already.
function twoOr(key) {
  const who = key.startsWith("two_") && TWO[key.slice(4)] && key.slice(4);
  return who && !state.flags[key] && (!isAlive(TWO[who].other) || (who === "mira" && spoonTogether())) ? OWN_STORIES[who][0] : key;
}
