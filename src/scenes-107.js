// Sunsplitter — scenes-107.js
// SUN-RING-VOICES-01 (L-067): the people behind the wall, before the first great order. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: ring_channel
// SPINE: off crisis (src/scenes-01.js), by a fourth answer there that costs nothing. It gives the same three orders, with the same
//   prices, flags and exits, so nothing after it moves. Not in an older save, and only with both Amara and Sela behind the wall.
// PRECONDITIONS: isAlive amara and sela, and state.flags.crisis unset; otherwise the entry goes back to crisis.
// STATE WRITES: said_wall "asked" (src/small-answers.js), by the answer in crisis. The three orders write what they always did.
// DEATH EXPOSURE: none here. vent kills on entry, as before, and nobody who dies there speaks after this screen.
// DEAD SPEECH/APPEARANCE: every speaker is gated by isAlive.
// IMAGE: REUSE of a people-free plate. Wanted: an intercom grille by a warped door, with a small red light on it.
// ═════════════════════════════════════════════════════════════════

// Somebody who was promised something has already said so over the intercom, in crisis.
function ringSpokeAlready() { return ["amara", "sela"].some(who => state.promises[who] === "made"); }
function ringChannelChoice() {
  return eventOrderDrawn("act1") && ringBothInside() && !state.flags.said_wall
    ? [{ text: ringSpokeAlready() ? "Answer them. Tell them how it is." : "Open the channel. Talk to them first.", next: "ring_channel", flag: { said_wall: "asked" }, trust: { amara: 2, sela: 2 } }] : [];
}

registerScenes({

  // PRE: crisis, before the order; Amara and Sela living | WRITES: none of its own | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  ring_channel: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { if (!ringBothInside() || state.flags.crisis) return "crisis"; },
    get text() {
      if (!ringBothInside()) return `Nobody answers.`;
      let t = `You hold the switch down. For a while it's only coughing.

${ringSpokeAlready() ? `"You again," says Amara. "Good. Well, how bad is it?` : `"Who's that?" says Amara. You tell her. "I'm grand, love," she says. "How bad is it?`} Don't be dressing it up."

You tell her about the door, and about the clock. You don't say anything about the lever.

"There is a lever," says Sela. "I have seen it on the drawings. You are allowed to say it."

Nobody says anything, on either side of the wall.

"We're sitting down," says Amara, in the end. "You use less air, sitting down. I've Sela's feet in my lap. They're like ice."`;
      if (isAlive("jiro")) t += `\n\n"Two minutes fifty," says Jiro, from farther off. "I'd rather that nobody rounded it."`;
      return t + `

"Whichever it is," says Sela, "please say it to us first. I would not like to find out from the noise."`;
    },
    get choices() {
      if (!ringBothInside()) return [{ text: "Let go of the switch.", next: "crisis" }];
      const [cut, vent, self] = scenes.crisis.choices;
      return [
        { ...self, text: "Tell them that you're coming in yourself.", reply: [{ who: "sela", text: `"That is not sensible," says Sela. Then, quite quickly, "Please hurry."` }] },
        { ...vent, text: "Tell them. Then vent the section." },
        cut.next === "other_side" ? { ...cut, text: "Tell Sela to light the torch. You're giving them our air.", reply: [{ who: "sela", text: `"I have only used it on a tin," says Sela. "Which end is hot?"` }, { who: "amara", text: `"She's joking," says Amara. Nobody says anything. "Sela, love. Tell them that you're joking."` }] } // SUN-OTHER-SIDE-01
          : { ...cut, text: "Tell them that you're cutting.", reply: [{ who: "amara", text: `"There'll be some noise, so," says Amara. She says it to Sela, and not to you. "That's the good noise."` }] }
      ];
    }
  }
});
