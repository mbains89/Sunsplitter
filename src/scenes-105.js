// Sunsplitter — scenes-105.js
// SUN-SECOND-READING-01 (L-067): a breath before the last alarms, and one thing that goes wrong in the calm after them.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lull, still_green
// SPINE: owed scenes of laterHandoff (src/scenes-77.js), once a run each. `lull` stands in front of the crisis when the crew has
//   no moment of its own due there, or when there are plenty of evenings left. Its two plain answers go on to the crisis by later_back; an evening goes where that evening
//   goes, and act3_spine_next sends the run on to the crisis, because the late calls are over. `still_green` stands in front
//   of offshift_open, after a long calm, and leaves by later_back.
// WHY: the crisis opened straight after another alarm in 23 runs of 80, and a warm run then had about 25 screens, and as
//   many as fifty, in which nothing could go wrong. An evening taken here is one that isn't there afterward.
// PRECONDITIONS: more than one living crew member; eventOrderDrawn("act1") by laterHandoff, so an older save never meets them.
// STATE WRITES: flags lull ("sat" | "mended" | "evening"), green_end ("vault" | "plate" | "store" | "pan"); declared integrity,
//   cohesion, supplies and embryos; trust, lean. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and nobody else is named.
// IMAGE: REUSE of people-free plates. Wanted: an alarm panel with its cover off and one green lamp.
// ═════════════════════════════════════════════════════════════════

// SUN-TIME-PASSES-01: not when the last alarm killed somebody, because that evening has had night_after.
const LONG_CALM = 4; // evenings taken in all, before a calm counts as long
function quietBeforeCrisis(id) { return id === "faction_split" && state.crisisPath == null && !state.flags.lull && !state.flags.said_news && !state.flags[`night_${state.flags.call_now}`] && !nearlyAlone() &&
  (state.scene !== "lives_back" || eveningOffers().length > 2); }
// SUN-GOOD-NEWS-01: a crew that's very close has good_news there instead (src/scenes-108.js).
LATER_SCENES.lull = { due: id => quietBeforeCrisis(id) && !LATER_SCENES.good_news.due(id) };
function longCalm() { return state.crisisPath != null && state.flags.spine_late === "done" && act3SpineSpent() >= LONG_CALM && visibleLivingCrewCount() >= 3; }
// Three things to lose: a vault, a hull and a store. A ship without one of them has ten_minutes there (SUN-THIRD-READING-01).
function greenHasThree() { return state.embryos > 0 && state.supplies > 4; }
// SUN-TEN-MINUTES-01: a run told the second way has ten_minutes there instead (src/scenes-106.js).
LATER_SCENES.still_green = { due: id => id === "offshift_open" && !toldAgain() && greenHasThree() && longCalm() && !state.flags.green_end };

// What Remains, under "Also aboard".
function greenEndingLine() {
  const end = state.flags.green_end;
  if (!end) return "";
  if (end === "pan") return `There's a pan on a hook next to the alarm panel, and a ladle on a string.`;
  return nearlyAlone() ? `You press TEST on the alarm panel every night, on the way to bed. It goes off every time.`
    : `Somebody presses TEST on the alarm panel every night, on the way to bed. It goes off every time.`;
}

registerScenes({

  // PRE: the late calls are over and the crisis hasn't begun | WRITES: lull by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  lull: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const lost = livesLost(true).length > 0;
      const far = state.flags.tap ? `somebody's trying to shut a hatch that sticks` : `a tap's dripping`; // SUN-WHOLE-RUN-02: the tap in the galley has been mended (src/scenes-139.js)
      if (toldAgain()) return `Nobody has shouted for you since four o'clock.

You keep thinking that you've heard it. You've gone out into the spine twice, with one boot on, and there wasn't anybody there.${lost ? ` There was only a jacket on a hook, and you know whose.` : ``}

Somebody has the kettle on. A long way down, ${far}, and somebody else is swearing at it, but not as though it mattered.`;
      return `An hour goes by, and nothing breaks.

You're about halfway through it before you notice. You're at the foot of the ladder with one hand on the rail, waiting to be shouted for, and nobody's shouting.

Somebody is running a tap. Somebody has dropped a pan lid, and it goes round and round on the deck, and stops.${lost ? ` There's a jacket on the hook by the hatch that nobody's going to come for. People go past it sideways.` : ``}`;
    },
    get choices() {
      return [
        ...eveningOffers().slice(0, 2).map(c => ({ ...c, flag: { ...c.flag, lull: "evening" } })),
        { text: "Sit down on the bottom step.", next: "later_back", effects: { cohesion: 1 }, flag: { lull: "sat" },
          reply: `It's warm. There's a pipe behind it. Somebody goes by with a bucket, and says good evening, and doesn't ask you for anything. You'd forgotten that they could do that.` },
        { text: "Mend something that isn't on fire.", next: "later_back", effects: { integrity: 1 }, flag: { lull: "mended" },
          reply: `It's the third rung of the ladder. It has been loose since the launch. You give it four turns, and stand on it, and it doesn't move. It's the first thing in weeks that you've mended before it hurt somebody.` }
      ];
    }
  },

  // PRE: after the crisis and a long calm, four people or more, something left in the vault and the stores | WRITES: green_end by choice
  // DEATH: none | IMAGE: images/alarm_panel_green.jpg (people-free)
  still_green: {
    image: "images/alarm_panel_green.jpg",
    text: () => {
      let t = `The alarm panel's green.

It has been green for two days. People have started to sleep with their boots off. You've stopped looking at it when you go past. Tonight you put your thumb on the button marked TEST, for no particular reason, and you hold it down.

Nothing happens. It goes on being green.`;
      t += isAlive("mira") ? `\n\n"That's a lamp," says Mira, behind you. She's gone very still. "That's only a lamp. Has nobody heard it go off since? Not once?" She has the cover off before you can answer. The green wire goes to the lamp. The other nine have been pulled out, in a hurry.`
        : `\n\nYou get the cover off with a spoon. The green wire goes to the lamp. The other nine have been pulled out, in a hurry.`;
      return `${t}

Somebody must have done it on the bad night, so that people could hear each other. Nobody remembered to put them back.

When they're plugged in again, three red lights come on together. They've been waiting for some time. One's a pump on the bottom row of the vault. One's a plate by the aft lock, letting go a little at a time. One's the cold store, which isn't.

You can be at one of them soon enough.`;
    },
    choices: [
      { text: "The vault. The bottom row can't shout.", next: "later_back", effects: { integrity: -4, supplies: -4 }, flag: { green_end: "vault" }, lean: { future: 1 }, trust: { sela: 4 },
        reply: [`You turn the pump over by hand until morning, and the row stays cold. The plate has gone by then, and so has most of the cheese.`,
          { who: "sela", text: `"They would not have called out," says Sela. She has been holding the lamp for you. "They do not know how to yet."` }] },
      { text: "The plate. The rest of it's no good without a ship round it.", next: "later_back", effects: { embryos: -3, supplies: -4 }, flag: { green_end: "plate" }, trust: { elias: 4 },
        reply: [`You get there with two bolts left out of eight. It's enough. When you come up again, there's a warm row in the vault, and a smell from the stores.`,
          { who: "elias", text: `"Two bolts," says Elias. He has gone down to count them. "I walked past that plate yesterday."` }] },
      { text: "The food. We've been hungry before.", next: "later_back", effects: { integrity: -4, embryos: -3 }, flag: { green_end: "store" }, lean: { living: 1 }, trust: { tomas: 4 },
        reply: [`You carry the cold store out into the corridor, and stack it up against the outside wall, where it's colder than any machine. It keeps. The other two didn't wait for you.`,
          { who: "tomas", text: `"It'd have been the beans first," says Tomas, with his arms full of them. "They'd never have said a word."` }] },
      { text: "All three. Wake everybody up. Use a pan.", next: "later_back", effects: { cohesion: -4 }, flag: { green_end: "pan" },
        reply: [`You go the whole length of the spine in your socks, hitting a pan with a ladle. They come out with one boot on. Nobody asks you what it is. In four minutes there's somebody at every one of the three, and all three of them hold.`,
          `Nobody takes their boots off that night, or the night after.`] }
    ]
  }
});
