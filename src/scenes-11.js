// Sunsplitter — scenes-11.js
// 0.28.1c size hygiene. Pure mechanical. crises: tether hands + dock
// Strict scene shape only: text | choices | onEnter | image
// SUN-HOLD-IT-01: you're at the winch while somebody rides the line.
// SUN-WEAKEST-TEN-01: the winch is coming loose, and whoever is on the line tells you to let go of it, for your own sake. So holding on goes
// against them, and letting go is doing what you were told. Flag said_winch ("held" | "let"), read by `rope` in src/small-answers.js.
const TETHER_ASKS = {
  elias: `Elias: That winch was made for crates. If it goes, it takes you with it. Let go, and get behind the door. I'll bring it in by hand.`,
  mira: `Mira: It's rated for nine hundred kilos, and this is eleven hundred. I'd sooner lose the winch than whoever's standing next to it. Let go. I can bring it in by hand.`,
  sela: `Sela: If the line breaks, it will come back to where you are standing. I have thought about it, and I would like you to let go. I have two hands.`
};
const TETHER_LOOSE = {
  elias: `Elias brings it in by himself, hand over hand.\n\nElias: You did what I said. Good.\n\nElias: I didn't think you would.`,
  mira: `Mira brings it in by herself. All you get is her breathing.\n\nMira: It was the right answer. I gave it to you. I don't know why I'm cross.`,
  sela: `Sela brings it in by herself, and it takes her a long time.\n\nSela: I did ask you to. I had not thought that you would say yes.`
};
const TETHER_HELD = {
  elias: `Elias: I said let go.\n\nYou tell him that you heard him.`,
  mira: `Mira: You're still there. That's stupid. Keep it level.`,
  sela: `Sela: You are still holding it. Good. I did not like to say so, but I would rather that you were.`
};
// What everybody can see, just before they say it.
const TETHER_BOLT = `By your knee, one of the four bolts that hold the winch to the deck has started to turn by itself.`;
function tetherOrders(who) {
  return [
    { text: "Hold on. Bring them both in.", next: "act2_tether_dock", flag: { said_winch: "held" }, reply: [`Two of the bolts come out, and roll away. The line takes the skin off your hands. The other two bolts stay in.`, { who, text: TETHER_HELD[who] }] },
    { text: `Let go. ${crewFirstName(who)} brings it in alone.`, next: "act2_tether_dock", flag: { said_winch: "let" }, trust: { [who]: -2 }, reply: [`The drum runs, and then it stops running.`, { who, text: TETHER_LOOSE[who] }] }
  ];
}

registerScenes({

  // PRE: living Elias offered from tether approach; Tomas not dead (requireLivingCast)
  // WRITES: onEnter sets tether_hand_elias
  // DEATH: none here | DEAD SPEECH/APPEARANCE: dead Elias is not offered; requireLivingCast keeps rider living
  // IMAGE: HITL staged plate images/act2_tether_hand_elias.jpg (MEASURE_LIVE_VS_HITL_88 + OWNER HITL wire).
  //   Living Elias only; Mira/Sela tether hands keep tether_ride.jpg. Dead fallback corridor_pressure_3.
  //   Not self_risk.jpg (wet interior corridor wheel). Commander faceless.
  act2_tether_hand_elias: {
    image: "images/act2_tether_hand_elias.jpg",
    onEnter: () => { state.flags.tether_hand_elias = true; },
    text: () => {
      const rushed = !!state.flags.tether_rushed;
      let t = `Elias is going out on the line, to catch Tomas's garden and ride it in. You've got the winch. He checks the shackle three times.`;
      if (isAlive("mira")) {
        t += `\n\nMira catches him at the lock. "If the first ring jams, you've got twelve seconds before the second one goes," she says. "I told everybody else that the collar is safe. It is, for them." She does up a strap on his shoulder that was done up already.`;
      }
      t += `\n\nThen there are four kilometers of nothing under his boots, and you can't hear any difference in his voice. "I've got hold of it," he says. "${rushed ? "It's coming in fast, and it's going to bang." : "It's coming in slow, and it's swinging."}"

${TETHER_BOLT}

${TETHER_ASKS.elias}`;
      return t;
    },
    get choices() { return tetherOrders("elias"); }
  },

  act2_tether_hand_mira: {
    image: "images/act2_tether_hand_mira.jpg",
    onEnter: () => { state.flags.tether_hand_mira = true; },
    text: () => {
      const rushed = !!state.flags.tether_rushed;
      return `Mira is going out on the line, to catch Tomas's garden and ride it in. You've got the winch.

"I'm the only person who knows where that collar breaks," she says, through the last of the gap in her helmet. "So I'm the right one to send. I'm also the wrong one to lose. I'd like both of those written down."

${rushed ? `"I said fourteen millibars a second," says Mira, a long way out, "and it's going to be fourteen. I was hoping that I'd got it wrong. I've got hold of it."` : `"Two meters a second," says Mira, a long way out. "The collar could take forty times that. It's very beautiful, you know. Nobody told me. I've got hold of it."`}

${TETHER_BOLT}

${TETHER_ASKS.mira}`;
    },
    get choices() { return tetherOrders("mira"); }
  },

  act2_tether_hand_sela: {
    image: "images/act2_tether_hand_sela.jpg",
    onEnter: () => { state.flags.tether_hand_sela = true; },
    text: () => `Sela is going out on the line, to catch Tomas's garden and ride it in. You've got the winch. Nobody has had to show her twice how the suit goes on. "I have caught things before," she says. "They were smaller. I believe that it is done in the same way."

On the line she gives you the range, and nothing else. At two hundred meters she says something that isn't a number. "There is green light coming through the strip," says Sela. "It is the correct color. I wanted somebody else to know that, in case I am busy afterward. I have hold of it now."

${TETHER_BOLT}

${TETHER_ASKS.sela}`,
    get choices() { return tetherOrders("sela"); }
  },

  act2_tether_dock: {
    image: "images/bulkhead.jpg",
    onEnter: () => {
      if (!isRecovered("tomas")) {
        const missed = LIVING_CREW_KEYS.filter(who => deadSinceTether().includes(who)).join("_");
        if (missed) state.flags.tomas_missed = missed;
        state.recovered.tomas = true;
        if (state.flags.tether_rushed) state.flags.trays_dead = true;
        remember("Recovered Tomas alive from the agri-annex.");
        if (state.flags.tether_rushed) {
          remember("The sprouting trays died of pressure shock during the hard dock.");
        }
      }
    },
    text: () => {
      const told = toldOtherwise("act2_tether_dock"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-04
      if (told) return told;
      let t;
      const f = state.flags;
      if (f.tether_rushed) {
        t = `It hits hard, and the whole spine rings. Through the strip you see the trays go over, all in one movement, rack after rack of them, and the soil and the water come down the walls after them. The collar holds.

The hatch opens, and it's wet inside. Where the trays were there's gray-green mash.`;
      } else {
        t = `It takes eight minutes, and there's hardly any noise. The tether hums once as it takes the weight, and then the collar closes. Through the strip the trays are still standing in their racks, row after row of them, all green.

The hatch opens, and you can smell soil. Nobody aboard has smelled ${f.tug_tree ? `this much soil` : `soil`} in a long time.`;
      }
      // Rider-comm payoffs (guarded)
      if (f.tether_hand_sela && isAlive("sela")) t += f.tether_rushed ? `\n\nSela: Sealed.\n\nShe doesn't say anything else until the hatch.` : `\n\nSela: The green light is holding.\n\nShe doesn't sound surprised.`;
      else if (f.tether_hand_mira && isAlive("mira")) t += `\n\nMira: Collar holds.`;
      else if (f.tether_hand_elias && isAlive("elias")) t += `\n\nElias comes off the line the same way he went on it: three checks, then the hatch.`;
      else if (!["sela", "mira", "elias"].some(who => f[`tether_hand_${who}`])) t += `\n\nYou rode it in yourself. There was nobody else to send. You could feel the line humming through your gloves the whole way.`;
      t += `\n\nTomas comes out on his own feet, only just. He's very thin, there's soil under all of his nails, and the lamps have left him with a squint. ${f.tether_rushed
        ? `He has one tray held against his chest. He put his body round it when the ships met.`
        : `On his way out he puts a hand on the nearest rack, the way you'd touch the door of a house that you were leaving.`}`;
      // SUN-COURSE-MAP-01: the two of them meet at this hatch when Jiro was brought in first.
      if (isAlive("jiro")) t += `\n\nTomas: Who did we lose?\n\nJiro: Rourke. First.\n\nHe is the one who looks away.\n\nTomas: You went for the navigator before me, Commander. Well. So would I.`;
      else t += `\n\nHe looks at you before he looks at anyone else.`;
      t += `\n\nTomas: Would you count the trays, before you thank me?`;
      return t;
    },
    // SUN-FIRST-WORDS-01: the player's first words to each person brought aboard. Affinity only; no flag.
    get choices() {
      return [
        { text: "Thank Tomas first. Count afterward.", flag: { said_trays: "thank" }, next: "act2_tether_manifest", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: `"You've done that in the wrong order," says Tomas. Then his knees go, quite slowly, and he sits down on the deck and laughs until it turns into coughing.` }] },
        { text: "Count the trays.", flag: { said_trays: "count" }, next: "act2_tether_manifest", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: state.flags.trays_dead
            ? `"One," you say. "One," Tomas agrees, after a while. "That's what there is, then. I wanted somebody else to have counted it."`
            : `You lose your place at forty and start again. Tomas does not help. When you give him your number, he corrects it by three. "But you stopped for it," he says. "I'll remember that."` }] },
        { text: "Get Tomas to medbay.", flag: { said_trays: "medbay" }, next: "act2_tether_manifest", reply: state.flags.trays_dead ? [`He goes where he's pointed. He won't put the tray down, so it goes too.`, { who: "lena", text: `"Sit," says Lena. She doesn't ask him to let go of it. She works round it.` }]
          : [`He goes where he's pointed. He keeps looking back over his shoulder at the trays.`, { who: "lena", text: `"They'll still be there," says Lena. "Sit."` }] }
      ];
    }
  },

});
