// Sunsplitter — scenes-140.js
// SUN-IN-ON-IT-01 (L-099): Vess has played a game for two against herself for six years, and now there's somebody else.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: blue, blue_log
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-138.js.
//   blue       once Vess is aboard: the corridor, two hours in, or the second stop. Every run where she isn't the partner. It takes no corridor hour.
//   blue_log   after the late crisis has been answered (hisLate).
//   To take it out: take its lines out of LIVES_BEATS below.
// PRECONDITIONS: Vess living, not the Commander's partner when it starts, and no promise to her broken (herShut).
// STATE WRITES: flags blue, blue_end; cohesion; trust and affinity for Vess; one memory each. No price.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: she is the only speaker, and she's the cast.
// CANON: 2,191 days alone on Dawnbreak, one game a day: 1,094 to Vess and 1,097 to Blue. Six birthdays. Nobody else was ever there; Blue was Vess.
// IMAGE: REUSE vess_signal_3.jpg and vess_transmission.jpg. Wanted: Vess on the deck with a crate lid on her knees, and steel washers on it, half of them blue.
// CHRONOLOGY: a night in the corridor; a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

function blueShut() { return herShut("vess"); }
livesAhead({ // scenes-139.js
  blue: { cast: ["vess"], due: id => (bandCorridor(id) ? act3SpineSpent() >= 2 : id === "spine_late" && hisLate(id)) && hisClear(id) && !state.flags.blue && !blueShut() && !hisJust("vess") && state.scene !== "words" },
  blue_log: { cast: ["vess"], due: id => hisLate(id) && !!state.flags.blue && !state.flags.blue_end && !hisJust("vess") && state.scene !== "blue" && state.flags.lives_last !== "words_right" && !(id === "spine_late" && state.flags.blue_late) }
});

// ─── The endings and What Remains. Text only. ───
function blueEndingLine() {
  if (!isAlive("vess") || !state.flags.blue_end) return "";
  return { manners: `There's a score up in the relay bay, in chalk. It has three columns. You're a long way behind both of them.`, move: `The crate lid is always out in the relay bay, set up for three. Nobody touches the blue ones. Now and then one of them has moved.`,
    birthday: `Vess has had a birthday. She lost four games that day, and she made you write down every one.` }[state.flags.blue_end];
}
function blueRemains(who) {
  return who === "vess" && state.flags.blue_end ? ` She played one game against herself every day for six years, and she let herself win on her birthdays.` : "";
}

registerScenes({

  // PRE: LIVES_BEATS.blue | WRITES: blue by choice | DEATH: none | IMAGE: REUSE images/vess_signal_3.jpg
  blue: {
    image: "images/vess_signal_3.jpg",
    onEnter: () => { if (!livesCast("blue")) return "lives_back"; bandMore(); if (state.crisisPath != null) state.flags.blue_late = true; },
    get text() {
      const open = toldAgain() ? `Vess is sitting on the deck of the relay bay with the lid of a crate on her knees. She doesn't see you.

She has scratched squares on it. There are steel washers on the squares, and half of them have been painted blue. She moves one. She turns the lid round, and frowns at it, and bites her thumb. "Oh, very nice," she says, and she moves a blue one.

She turns the lid round again.

"Who's winning?" you ask her.`
        : `Vess has the lid of a crate on her knees. There are squares scratched on it, and there are two lots of pieces, which are all steel washers. Half of them have been painted blue.

She makes a move. She turns the lid round. She looks at it for a while with her chin on her fist, and she makes another one. Then she turns it round again.

"Who's winning?" you ask her.`;
      return `${open}

"Blue," says Vess. "Blue's always a bit ahead. It's one thousand and ninety-seven to one thousand and ninety-four."

She hears that half a beat after you do.

"It's a game for two," says Vess. "There was a person short."

You sit down on the other side of the lid. She thinks about whether to tell you the rest.

"Blue cheats," she says. "I've never worked out how."`;
    },
    choices: [
      { text: "\"Can I be Blue?\"", next: "lives_back", flag: { blue: "blue" }, affinity: { vess: 7 }, trust: { vess: 4 }, remember: "Vess has a game for two that she played by herself for six years. You sat down on the other side.",
        reply: [{ who: "vess", text: `She looks at the blue side, as if she was asking it something. "Blue says all right," says Vess.\n\nYou move a washer. She stares at it. "Blue would never do that," she says. "That's a terrible move." She's sitting up very straight. She hasn't the least idea what you're going to do next, and it's the best thing that has happened to her all week. "Go again," says Vess.` }] },
      { text: "\"Deal me in. I'll be somebody new.\"", next: "lives_back", flag: { blue: "new" }, affinity: { vess: 6 }, trust: { vess: 5 }, remember: "Vess has a game for two that she played by herself for six years. You sat down on the other side.",
        reply: [{ who: "vess", text: `She finds you some brass nuts to be going on with. She beats you in six moves, and she's so surprised that she checks it.\n\n"I've never beaten anybody else," says Vess. She looks at you, and she can't stop looking. "There's a face on it," she says. "When you lose. Do it again."` }] },
      { text: "\"What's Blue like?\"", next: "lives_back", flag: { blue: "like" }, affinity: { vess: 5 }, trust: { vess: 7 }, remember: "Vess has a game for two that she played by herself for six years. You sat down on the other side.",
        reply: [{ who: "vess", text: `"Patient," says Vess. "Bit smug. Doesn't say much." She turns a washer over. "I had a fever once. It was a whole week. Blue didn't move a piece until I was better. You'd have to call that good manners, in a cheat."\n\nThen she turns the lid round, so that the blue ones are on your side.` }] }
    ]
  },

  // PRE: LIVES_BEATS.blue_log | WRITES: blue_end by choice | DEATH: none | IMAGE: REUSE images/vess_transmission.jpg
  blue_log: {
    image: "images/vess_transmission.jpg",
    onEnter: () => { if (!livesCast("blue_log") || !state.flags.blue) return "lives_back"; bandMore(); },
    get text() {
      return `${state.flags.blue_late ? `You've had a game every night since.` : `It has got to be a habit. An hour after the late watch, you're on the deck of the relay bay with the crate lid between you.`} She has beaten you every time but three, and she has written them all down.

Tonight the washers aren't out. She has a log open on the lid.

"I kept the moves," says Vess. "All of them, both sides. I've been going through it to see how Blue cheats."

She turns it round, so that you can read it. She has put a pencil mark next to one day in the first year, and one in the second. There are six.

"Blue had me beaten, there. It's one move. It's right in front of you," says Vess. "Blue didn't make it. Then there, a year later, the same thing. And there." She's going a bit too fast. "I thought it was a fault. Then I looked at the dates. They're my birthdays."

You look at the six pencil marks.

"That's how," says Vess. "That's the cheating. Blue let me win." Her voice cracks on it, and she waits until it's level. "That was me. There wasn't anybody else there. I must have done that, and I don't remember doing it."`;
    },
    get choices() { return [
      { text: state.flags.blue === "like" ? "\"You said that Blue had good manners.\"" : "\"Then somebody was looking after you.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { blue_end: "manners" }, affinity: { vess: 6 }, trust: { vess: 6 }, remember: "Vess found out how Blue cheated. Blue let her win on her birthdays.",
        reply: [{ who: "vess", text: `"I'd thought that nobody was looking after me," says Vess. Half a beat. "I was quite good at it."\n\nShe gets the washers out. She sets up her own, and she sets up yours. Then she sets up the blue ones as well, along the side, so that they can see.` }] },
      { text: "Get out the blue ones. \"It's Blue's move.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { blue_end: "move" }, affinity: { vess: 7 }, trust: { vess: 5 }, remember: "Vess found out how Blue cheated. Blue let her win on her birthdays.",
        reply: [{ who: "vess", text: `You play it with three sides. It doesn't work at all. Vess does Blue's moves with her left hand, and she tells you what Blue thinks of yours, and it isn't kind. You both lose.\n\n"One thousand and ninety-eight," says Vess. She chalks it up. She looks very pleased for somebody.` }] },
      { text: "\"When's the next one?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { blue_end: "birthday" }, affinity: { vess: 8 }, trust: { vess: 4 }, remember: "Vess found out how Blue cheated. Blue let her win on her birthdays. There's another one coming.",
        reply: [{ who: "vess", text: `She has to work it out. "Sixteen days," says Vess. Then she sees your face. "You're not to let me win."\n\nYou tell her that you've never once had to.\n\nIt takes half a beat. She laughs so suddenly that she frightens herself. "Received," says Vess.` }] }
    ]; }
  }
});
