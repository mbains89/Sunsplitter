// Sunsplitter — scenes-76.js
// SUN-VESS-ARRIVAL-01 (L-067): what happens at the aft hatch before Vess opens it, one of three, drawn per run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: trouble_word, trouble_mike, trouble_beacon
// SPINE: a third place in RESCUE_TROUBLES (src/scenes-69.js). troubleHandoff puts one of these in front of vess_boarding,
//   after the docking is paid for, and every way out goes there.
// PRECONDITIONS: a run with a drawn collar_trouble; Vess neither aboard nor dead.
// STATE WRITES: flag collar_end by choice; declared supplies, integrity and cohesion; small lean.
// DEATH EXPOSURE: none, and nothing here can lose her. DEAD SPEECH/APPEARANCE: every crew line is gated by isAlive. Vess
//   speaks through a closed hatch, alive and not yet aboard. The Dawnbreak dead are not named or counted.
// CANON ADDED, true only in runs that draw it: a countersign she has forgotten; that she practiced saying hello; a
//   distress beacon that has asked for help for six years and stops when it is answered.
// IMAGE: REUSE of people-free plates only. No new art wanted.
// CHRONOLOGY: VC-08, between the docking burn and the hatch.
// ═════════════════════════════════════════════════════════════════

registerScenes({

  // PRE: troubleHandoff, collar_trouble = "word" | WRITES: collar_end by choice; declared integrity and cohesion | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  trouble_word: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      let t = `The collar's holding. There's one hatch left between you, and it's shut.

"Challenge," says a voice on the other side of it. "Protocol three. State the word of the day."

Nobody aboard has ever heard of a word of the day.

"I know who you are," says the voice. "I've known for eleven months. I still need the word."`;
      if (isAlive("elias")) t += `\n\n"She's right," says Elias. He looks more cheerful than he has in weeks. "I wouldn't open it either."`;
      if (isAlive("jiro")) t += `\n\n"There was a book of them," says Jiro. "One for every day. It was on the pad when we left." He thinks. "It was quite a thick book."`;
      if (isAlive("lena")) t += `\n\nLena has got a blanket over one arm and a mask over the other. "I'll give her a word," she says.`;
      if (!["elias", "jiro", "lena"].some(isAlive)) t += `\n\nYou put your ear against the metal. You can hear her breathing. She's a good deal closer than she sounds.`;
      return t;
    },
    choices: [
      { text: "Start guessing.", next: "vess_boarding", flag: { collar_end: "guessed" },
        reply: [`You get as far as eleven. "None of those," says the voice. Then it doesn't say anything for some time. "I've forgotten it too," it says, and the bolts go back.`] },
      { text: "\"There's a new one, starting today. Have you got a pencil?\"", next: "vess_boarding", effects: { integrity: -1, cohesion: 3 }, flag: { collar_end: "supper" }, lean: { living: 1 },
        reply: [`"Always," says the voice. You tell her that it's "supper." You can hear it being written down, on the other side of the door, while the collar creaks. "Supper," she reads back. "Is that a word, or is there some?"`] },
      { text: "Open it from this side. There's an override.", next: "vess_boarding", effects: { integrity: 2, cohesion: -1 }, flag: { collar_end: "breach" },
        reply: [`You've got the handle halfway round. "That's a breach of protocol three," says the voice. "I'll have to note it." You've never heard anybody sound so pleased about a breach.`] }
    ]
  },

  // PRE: troubleHandoff, collar_trouble = "mike" | WRITES: collar_end by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  trouble_mike: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      let t = `The collar's holding, and the air on both sides is nearly the same. There are a few minutes to wait. Somebody has left the channel to the lock open.

"Hello," says the speaker. "I'm Vess."

There's a pause.

"Hello. I'm Vess. No. Hello! I'm Vess." Somebody clears her throat. "Vess. Dawnbreak. Comms. How do you do." There's a longer pause. "Nobody says how do you do."`;
      if (isAlive("amara")) t += `\n\nAmara has both hands over her face. "Oh, love," she says into them.`;
      if (isAlive("mira")) t += `\n\nMira's finger is on the switch. She hasn't pressed it. "I do that," she says, to nobody. "Before meetings."`;
      if (isAlive("tomas")) t += `\n\n"I had one ready as well," says Tomas. "I'd been working on it for weeks. Then the hatch opened, and I told you to count the trays."`;
      if (!["amara", "mira", "tomas"].some(isAlive)) t += `\n\nYou look at the switch. It's a perfectly good switch. You've been standing in front of it for quite a while.`;
      return t;
    },
    choices: [
      { text: "Turn the speaker off. Let her have her few minutes.", next: "vess_boarding", flag: { collar_end: "private" },
        reply: [`You turn it off. When the gauge says that it's time, you turn it on again, and there's just somebody breathing in, and breathing out. "Ready," she says. She isn't saying it to you.`] },
      { text: "\"The third one was the best.\"", next: "vess_boarding", effects: { supplies: -1, cohesion: 4 }, flag: { collar_end: "third" },
        reply: [`Nothing comes out of the speaker at all. It goes on for so long that the lock runs through its whole cycle and has to be filled again. "How much of that was received?" it says. You tell her. "The third one," says the speaker, very stiffly. "Noted."`] },
      { text: "Get everybody down here. We'd better practice too.", next: "vess_boarding", effects: { supplies: -2, cohesion: 5 }, flag: { collar_end: "everyone" }, lean: { living: 1 },
        reply: [`Whatever anybody was doing, they stop doing it. It turns out that no one aboard has said hello to a stranger for a very long time, and no one's any good at it. Somebody bows. You all agree that there won't be any bowing.`] }
    ]
  },

  // PRE: troubleHandoff, collar_trouble = "beacon" | WRITES: collar_end by choice; declared supplies, integrity, cohesion
  // DEATH: none | IMAGE: REUSE images/debris_field_3.jpg (people-free)
  trouble_beacon: {
    image: "images/debris_field_3.jpg",
    text: () => {
      let t = `As soon as the two hulls touch, every speaker on the ship comes on at once.

DAWNBREAK, they say. REQUESTING ASSISTANCE. DAWNBREAK. REQUESTING ASSISTANCE.

It's a recording. It's a man's voice, quite calm, and very loud. It's coming through the metal.

"That's the beacon," says Vess, on the radio. You can hardly hear her. "I'm sorry. I should have said. It does that all the time. It's been doing it for six years." She waits for it to get to the end, and talks in the gap. She's very good at the gap. "It stops when somebody answers. That's how it's made."`;
      if (isAlive("sela")) t += `\n\nSela has put down what she was carrying. "She has slept next to that," she says.`;
      if (isAlive("mira")) t += `\n\n"It has its own cell," Mira shouts. "A good one! It would have to be!"`;
      if (isAlive("elias")) t += `\n\nElias is standing up very straight. It's a moment before you see that he's doing it for the voice.`;
      if (!["sela", "mira", "elias"].some(isAlive)) t += `\n\nREQUESTING ASSISTANCE, say the walls. You've got your hands over your ears, and you can feel it in your teeth.`;
      return t;
    },
    choices: [
      { text: "Answer it.", next: "vess_boarding", flag: { collar_end: "answered" },
        reply: [`You find the frequency, and you give the name of your ship. You say that you're here. It stops in the middle of a word.`, `Nobody moves. On the other side of the hatch you hear somebody sit down on the floor.`] },
      { text: "\"Vess. Do you want to do it?\"", next: "vess_boarding", effects: { supplies: -1, cohesion: 4 }, flag: { collar_end: "hers" }, lean: { living: 1 },
        reply: [`It takes her a while to say anything. It asks for assistance nine more times. "It has to be somebody else," she says. "I've tried." So you hold your radio up against hers, through the metal, and she says it, and it's your ship's voice that it hears. It stops.`] },
      { text: "Pull its cell. We can use it.", next: "vess_boarding", effects: { integrity: 5, cohesion: -2 }, flag: { collar_end: "pulled" }, lean: { future: 1 },
        reply: [`It runs down like a toy. The last thing that it says is DAWN. "Oh," says Vess, on the radio. Then she tells you which way the clips go.`] }
    ]
  }
});
