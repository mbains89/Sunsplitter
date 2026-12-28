// Sunsplitter — scenes-61.js
// SUN-NIGHT-RADIO-01 (L-064): a night watch with Vess and the recordings she brought from Dawnbreak.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: radio_desk, radio_first, radio_second, radio_record, radio_round, radio_private
// SPINE: off-spine, once per run, offered at act3_spine_next from the fourth visit on, while Vess lives.
//   Every exit returns to act3_spine_next. Two of the three spools fit in one watch.
// WHAT IT DOES: Dawnbreak ran two logs, "nav and ears" (pair_fix_track). These are the ears. The player
//   then chooses what goes on the last blank spool, and radioEndingLine below says what became of it.
// STATE WRITES: flags radio ("none" | "ship" | "voices" | "blank" | "private"), radio_one and radio_two (the
//   spools heard), radio_voices (how many living crew were recorded, as text); small trust, affinity and
//   cohesion; one private memory.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Vess is required and checked on entry; every other voice is
//   gated on isAlive. Nobody recorded here is ever played back after a death: the ending counts, it does not quote.
//   The spools hold no Earth broadcast and no other survivor, so they settle nothing about the cascade.
// IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free) and images/vess.jpg (Vess is required).
//   No new art.
// CHRONOLOGY: VC-09, one watch in the post-vault corridor. Six years and eleven months are the figures of VC-08.
// ═════════════════════════════════════════════════════════════════

const RADIO_SPOOLS = {
  tick: {
    label: "The one marked \"CONTACT\", with the word crossed out.",
    text: `A tick. Then two together. Then a gap, and a tick.

"Year three," Vess says. "Four days I answered that. Protocol three, twice a watch. I had my boots on the whole time, in case somebody came."

"What was it?"

"A pipe. Cooling." She listens to it a little longer, with her head on one side. "I kept answering. It was very regular company."`
  },
  hail: {
    label: "The one with the neat label, gone gray from eleven months of thumbs.",
    text: `Hiss. You are about to say that there is nothing there. Then there is something under the hiss, three notes going down, so thin that you stop breathing to hear them.

"That's you," says Vess. "Oh-two-fifty, the first night. That's your hull ID."

You have lived inside that ship all this time and you have never once heard it from the outside. It sounds very small. It sounds like somebody whistling to keep their nerve up.

"That's us," Vess says. Then she hears what she has said, and becomes extremely busy with the level.`
  },
  cargo: {
    label: "The one that she has turned to face the wall.",
    text: `"Year five," says Vess. "The recorder had been left running. I'm not excusing it."

It is her own voice, reading a cargo manifest aloud to an empty ship. Then it is two voices, both hers, and they're haggling. The buyer wants forty crates of lamp oil. The seller has never been so insulted. It goes on for some time, and there is a door slammed in it, done with the tongue.

"Who won?" you ask her.

"Nobody," Vess says. She has gone pink to the ears. "We're still in talks."`
  }
};

// What each of them says when Vess holds up the microphone and asks for a level.
const RADIO_VOICES = {
  lena: `"Drink some water," Lena tells it. "That's for whoever's listening. I don't need to know who."`,
  elias: `Elias gives his name and the time. Then he tells the microphone that the hatch behind Vess is open.`,
  mira: `"This is a test," says Mira. "It's working. I can see that it's working. Why am I still talking?"`,
  tomas: `Tomas starts a joke, laughs in the middle of it, and has to be told that he never got to the end.`,
  amara: `"Is it on, love?" says Amara. "Has anybody fed it?"`,
  jiro: `Jiro reads out the ship's position, and then the error on it. "Which will be wrong by the time you hear this," he adds. "Everything on there will be. That's what it's for."`,
  sela: `Sela looks at the microphone for so long that Vess checks the needle. "That was mine," Sela says. "I would like it kept."`
};

const RADIO_COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

function radioLiving() {
  return LIVING_CREW_KEYS.filter(isAlive).length;
}

// The endings: what became of the last spool. Counted, never played.
function radioEndingLine(title) {
  const f = state.flags;
  if (!f.radio || f.radio === "none") return "";
  if (!isAlive("vess") && f.radio === "private") return `One spool in Vess's rack has no label. You are the only one who knows why. Nobody has moved it.`;
  if (!isAlive("vess")) return f.radio === "blank" ? "" : `The last spool is still in the rack where Vess put it. The label is in her writing. Nobody has moved it.`;
  if (f.radio === "ship") {
    if (title === "Landfall") return `Vess has a spool of the engines, with a date on it. She plays it when the quiet gets too big.`;
    if (title === "Fracture") return `Vess has a spool of the engines, with a date on it. Some nights you hear it through the hatch.`;
    return `Vess has a spool of the engines, with a date on it. Some nights she plays it, and tells you what has changed since.`;
  }
  if (f.radio === "blank") return `There is still one blank spool in Vess's rack. She has written the date on it, in case.`;
  if (f.radio === "private") return `One spool in Vess's rack has no label. If anybody asks, she says that it's blank. She says it too fast.`;
  const then = Number(f.radio_voices) || 0, gone = then - radioLiving();
  if (gone <= 0) return `There are ${RADIO_COUNT[then].toLowerCase()} voices on the last spool in Vess's rack. She can still match every one of them to a footstep.`;
  return `There are ${RADIO_COUNT[then].toLowerCase()} voices on the last spool in Vess's rack. She has marked ${gone === 1 ? "one place" : `${RADIO_COUNT[gone].toLowerCase()} places`} on it in grease pencil, so that nobody comes to ${gone === 1 ? "it" : "them"} by accident.`;
}

function radioSpoolChoices(slot, next) {
  return Object.keys(RADIO_SPOOLS).filter(id => state.flags.radio_one !== id).map(id => ({ text: RADIO_SPOOLS[id].label, next, flag: { [slot]: id } }));
}

registerScenes({

  // PRE: hub offer, Vess living | WRITES: radio_one by choice, or radio "none" | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  radio_desk: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: () => toldAgain() ? TOLD_AGAIN.radio_desk() : `Night watch, in the relay bay. Vess has the long-range board in front of her, and there is nothing on it. There has been nothing on it for days. She listens to it anyway, with one side of the headset, and she holds the other side out to you without looking round.

"Nothing," she says. "It's a good clear nothing. You can sit."

You sit. After a while she reaches under the console and brings out a rack of spools, each about as big as a coin. "These are the ears," says Vess. "Dawnbreak's. Six years. It's mostly this." She nods at the board. "I've got favorites, though. There's time for two before the watch turns."`,
    get choices() {
      return [
        ...radioSpoolChoices("radio_one", "radio_first"),
        { text: "Not tonight. Leave her to her nothing.", next: "act3_spine_next", flag: { radio: "none" }, trust: { vess: 1 }, reply: [{ who: "vess", text: `"Confirmed," Vess says. She leaves the other half of the headset where you put it down, on your side.` }] }
      ];
    }
  },

  // PRE: radio_desk | WRITES: radio_two by choice | DEATH: none
  // IMAGE: REUSE images/vess_signal_2.jpg
  radio_first: {
    image: "images/vess_signal_2.jpg",
    onEnter: () => { if (!isAlive("vess") || !RADIO_SPOOLS[state.flags.radio_one]) return "act3_spine_next"; },
    text: () => `${(RADIO_SPOOLS[state.flags.radio_one] || RADIO_SPOOLS.tick).text}\n\nShe takes the spool out and fits it back in its slot, the right way up. "One more," says Vess.`,
    get choices() { return radioSpoolChoices("radio_two", "radio_second"); }
  },

  // PRE: radio_first | WRITES: small trust and affinity | DEATH: none
  // IMAGE: REUSE images/vess_signal_3.jpg
  radio_second: {
    image: "images/vess_signal_3.jpg",
    onEnter: () => { if (!isAlive("vess") || !RADIO_SPOOLS[state.flags.radio_two]) return "act3_spine_next"; },
    text: () => (RADIO_SPOOLS[state.flags.radio_two] || RADIO_SPOOLS.hail).text,
    choices: [
      { text: "\"Play it again.\"", next: "radio_record", trust: { vess: 3 }, affinity: { vess: 4 }, reply: [{ who: "vess", text: `She plays it again. This time she watches you instead of the dial.` }] },
      { text: "Tell her that you talk to the ship too, when nobody is about.", next: "radio_record", trust: { vess: 5 }, affinity: { vess: 3 }, reply: [{ who: "vess", text: `"I know," says Vess. "I talked to her for eleven months before anybody answered. I've had the other side of that."` }] }
    ]
  },

  // PRE: radio_second | WRITES: radio, radio_voices by choice; cohesion | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  radio_record: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!isAlive("vess") || !state.flags.radio_two) return "act3_spine_next"; },
    text: () => toldAgain() ? TOLD_AGAIN.radio_record() : `The last slot in the rack has a blank in it.

"The rule was one a year," Vess says. "So if anybody ever found us, they'd know what we'd sounded like." She turns the little spool over on her palm. "I've been here a while now and I haven't cut one. I didn't know what to put. The captain picks. I was the captain. It's harder with people." She winds the end of the headset wire round one finger. "What do we sound like?"${[state.flags.radio_one, state.flags.radio_two].includes("hail") ? "" : `\n\nShe hears the "we" go by, and lets it.`}`,
    get choices() {
      const opts = [];
      if (radioLiving() >= 2) opts.push({ text: "\"Like all of them. Go round and get everybody.\"", next: "radio_round", effects: { cohesion: 4 }, affinity: { vess: 3 }, flag: { radio: "voices", radio_voices: String(radioLiving()) } });
      opts.push({ text: "\"Like the engines at four in the morning. Get that.\"", next: "act3_spine_next", effects: { cohesion: 2 }, affinity: { vess: 3 }, flag: { radio: "ship" },
        reply: [{ who: "vess", text: `She tapes the microphone to the bulkhead, and the two of you sit without moving for the whole length of the spool. The drive. Pumps. Air. Somebody's bare feet, a long way off, going for water. "That's a good one," Vess whispers, when it's over, as if it could still hear her.` }] });
      if (landfallPartners().includes("vess") && state.flags.vess_intimate) opts.push({ text: "Shut the hatch, and tell her to start it.", next: "radio_private", tag: "private", flag: { radio: "private" }, trust: { vess: 3 }, affinity: { vess: 5 } });
      opts.push({ text: "\"Ask me again in a year.\"", next: "act3_spine_next", effects: { cohesion: 1 }, trust: { vess: 4 }, flag: { radio: "blank" },
        reply: [{ who: "vess", text: `"A year," says Vess. She does the sum. You can see her doing it, and you can see it come out to a date, an ordinary one, with her in it. She puts the blank back in its slot. "Logged."` }] });
      return opts;
    }
  },

  // PRE: radio_record, "everybody" | WRITES: none | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  radio_round: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: () => [`Vess goes round with the microphone held out in front of her like a lit match. "Say anything," she tells them. "It's for level."`,
      ...Object.keys(RADIO_VOICES).filter(isAlive).map(who => RADIO_VOICES[who]),
      `She does her own last, at the console, facing away from you. "Vess. Comms." The needle waits. "Crew of this ship," she says, and stops the spool.`].join("\n\n"),
    choices: [
      { text: "Watch her write the label.", next: "act3_spine_next", reply: [{ who: "vess", text: `She writes the date. Then she writes everybody's name, small, to get them all on.` }] }
    ]
  },

  // PRE: radio_record with Vess a living partner, vess_intimate and her promise not broken
  // WRITES: one private memory | DEATH: none | IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  radio_private: {
    image: "images/lingerie_vess.jpg", // SUN-NIGHT-PICTURES-01
    onEnter: () => {
      if (!isAlive("vess") || !state.flags.vess_intimate || !landfallPartners().includes("vess")) return "act3_spine_next";
      remember("One spool with Vess, on the night watch. It has no label.");
    },
    text: `Vess shuts the hatch. She thinks about it, for as long as it takes to be sure that she's thought about it, and then she sets the level. She does that properly too. "Say something," she tells you.

You tell her what you would like to do. The needle jumps. She looks at it with real interest, and then at you.

"Say that one slower," says Vess. She keeps her headset on. She wants to hear it the way that the tape does.

She sits up on the edge of the console and pulls you in between her knees, and the two of you find out what moves it. Your thumb on the inside of her wrist, hardly at all. Your mouth under her ear, a quarter of the scale. The underlayer comes down, and then off, and she holds your head where she wants it, and the needle starts to swing. Then you go down on your knees on the deck and put your mouth on her, and it goes over against the stop and stays there. Vess has kept her eyes on a dial through six years of watches. She shuts them.

She's loud. Nobody could have guessed it, Vess least of all. She pushes you flat on your back between the racks and gets astride you, with her white hair coming down in both your faces, and neither of you is any use at all at keeping quiet, and somewhere above your heads a very small motor goes round and round and takes down every bit of it.

The spool runs out, and the loose end slaps, and slaps, and slaps. Nobody gets up to stop it.

"Over level," Vess says into your neck. She has started to laugh, and her voice goes out from under it. "The whole thing's over level. I'm not recutting it."`,
    choices: [
      { text: "Let her put it in the rack herself.", next: "act3_spine_next", reply: [{ who: "vess", text: `She holds the pen over the label for a good long time. Then she puts the cap back on the pen.` }] }
    ]
  }
});
