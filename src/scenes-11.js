// Sunsplitter — scenes-11.js
// 0.28.1c size hygiene. Pure mechanical. crises: tether hands + dock
// Strict scene shape only: text | choices | onEnter | image
// SUN-HOLD-IT-01: you're at the winch while somebody rides the line. Letting go of it isn't a disaster. It's only noticed.
const TETHER_LOOSE = {
  elias: `The drum runs, and then it stops running. Elias has got it. He brings the last of it in by himself, hand over hand, and it takes him six minutes. "Next time, say," says Elias.`,
  mira: `The drum runs, and then it stops running. "I've got it," says Mira. She brings the last of it in by herself, and she gives you the load on every meter. "I'm not complaining," she says. "I'm telling you what it weighs."`,
  sela: `The drum runs, and then it stops running. "You have let go," says Sela, on the line. She isn't cross. She sounds interested. She brings the last of it in by herself, and she says nothing else until it's done.`
};
function tetherOrders(who) {
  return [
    { text: "Bring it home.", next: "act2_tether_dock" },
    { text: `Take your hand off the winch. Let ${crewFirstName(who)} do it.`, next: "act2_tether_dock", trust: { [who]: -2 }, reply: [{ who, text: TETHER_LOOSE[who] }] }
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
      let t = `Elias suits up in the order that he always does it. He checks the shackle, and then he checks it again, and then he checks it again. He says that three is the number.`;
      if (isAlive("mira")) {
        t += `\n\nMira catches him at the lock. "If the first ring jams, you've got twelve seconds before the second one goes," she says. "I told everybody else that the collar is safe. It is, for them." She does up a strap on his shoulder that was done up already.`;
      }
      t += `\n\nThen there are four kilometers of nothing under his boots, and you can't hear any difference in his voice. "There's light round the aft seam," he says. "${rushed ? "Coming in fast. It's going to bang." : "Coming in slow. It'll hold."} Ready."`;
      return t;
    },
    get choices() { return tetherOrders("elias"); }
  },

  act2_tether_hand_mira: {
    image: "images/act2_tether_hand_mira.jpg",
    onEnter: () => { state.flags.tether_hand_mira = true; },
    text: () => {
      const rushed = !!state.flags.tether_rushed;
      return `"I'm the only person who knows where that collar breaks," says Mira, through the last of the gap in her helmet. "So I'm the right one to send. I'm also the wrong one to lose. I'd like both of those written down."

She reads you numbers all the way out: how far, how fast, how cold the seam is. She hardly stops to breathe. Somewhere past halfway it's down to one number at a time, and then there aren't any. You can hear that she's looking at it.

${rushed ? `"I said fourteen millibars a second," says Mira, "and it's going to be fourteen. I was hoping that I'd got it wrong. Ready."` : `"Two meters a second," says Mira. "The collar could take forty times that. It's very beautiful, you know. Nobody told me. Ready."`}`;
    },
    get choices() { return tetherOrders("mira"); }
  },

  act2_tether_hand_sela: {
    image: "images/act2_tether_hand_sela.jpg",
    onEnter: () => { state.flags.tether_hand_sela = true; },
    text: () => `Nobody has to show Sela twice how the suit goes on. "I have caught things before," she says. "They were smaller. I believe that it is done in the same way."

On the line she gives you the range, and nothing else. At two hundred meters she says something that isn't a number. "There is green light coming through the strip," says Sela. "It is the correct color. I wanted somebody else to know that, in case I am busy afterward."`,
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
      if (state.flags.tether_rushed) {
        t = `It hits hard, and the whole spine rings. Through the strip you see the trays go over, all in one movement, rack after rack of them, and the soil and the water come down the walls after them. The collar holds. Nobody had been worried about the collar.

The hatch opens, and it's wet inside. Where the trays were there's gray-green mash.`;
      } else {
        t = `It takes eight minutes, and there's hardly any noise. The tether hums once as it takes the weight, and then the collar closes. Through the strip the trays are still standing in their racks, row after row of them, all green.

The hatch opens, and you can smell soil. Nobody aboard has smelled ${state.flags.tug_tree ? `this much soil` : `soil`} in a long time.`;
      }
      // Rider-comm payoffs (guarded)
      if (state.flags.tether_hand_sela && isAlive("sela")) {
        t += state.flags.tether_rushed
          ? `\n\nSela says one word on the line, "Sealed," and nothing else until the hatch.`
          : `\n\nSela reads out the last of the range. "The green light is holding," she says. She doesn't sound surprised.`;
      } else if (state.flags.tether_hand_mira && isAlive("mira")) {
        t += `\n\nMira reads out the seal pressure, once. "Collar holds," she says.`;
      } else if (state.flags.tether_hand_elias && isAlive("elias")) {
        t += `\n\nElias comes off the line the same way he went on it: three checks, then the hatch.`;
      } else if (!["sela", "mira", "elias"].some(who => state.flags[`tether_hand_${who}`])) {
        t += `\n\nYou rode it in yourself. There was nobody else to send. You could feel the line humming through your gloves the whole way.`;
      }
      t += `\n\nTomas comes out on his own feet, only just. He's very thin, there's soil under all of his nails, and the lamps have left him with a squint. `;
      if (state.flags.tether_rushed) {
        t += `He has one tray held against his chest. He put his body round it when the ships met. It's the only green thing left.`;
      } else {
        t += `On his way out he puts a hand on the nearest rack, the way you'd touch the door of a house that you were leaving.`;
      }
      // SUN-COURSE-MAP-01: the two of them meet at this hatch when Jiro was brought in first.
      if (isAlive("jiro")) t += `\n\nJiro is standing at the hatch, with a chart in his hand that he has forgotten about. "Who did we lose?" Tomas asks him. "Rourke," says Jiro. "First." He is the one who looks away.`;
      t += `\n\nHis name is on the board before anyone finds him a bunk.`;
      t += `\n\n${isAlive("jiro") ? `"You went for the navigator before me," he says to you, after a moment. "Well. So would I."` : `He looks at you before he looks at anyone else.`}\n\n"Count the trays before you thank me. Then decide whether you still want to."`;
      return t;
    },
    // SUN-FIRST-WORDS-01: the player's first words to each person brought aboard. Affinity only; no flag.
    get choices() {
      return [
        { text: "Thank him first. Count afterward.", flag: { said_trays: "thank" }, next: "act2_tether_manifest", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: `"You've done that in the wrong order," says Tomas. Then his knees go, quite slowly, and he sits down on the deck and laughs until it turns into coughing.` }] },
        { text: "Count the trays.", flag: { said_trays: "count" }, next: "act2_tether_manifest", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: state.flags.trays_dead
            ? `"One," you say. "One," Tomas agrees, after a while. "That's what there is, then. I wanted somebody else to have counted it."`
            : `You lose your place at forty and start again. Tomas does not help. When you give him your number, he corrects it by three. "But you stopped for it," he says. "I'll remember that."` }] },
        { text: "Get him to medbay.", flag: { said_trays: "medbay" }, next: "act2_tether_manifest", reply: state.flags.trays_dead ? [`He goes where he's pointed. He won't put the tray down, so it goes too.`, { who: "lena", text: `"Sit," says Lena. She doesn't ask him to let go of it. She works round it.` }]
          : [`He goes where he's pointed. He keeps looking back over his shoulder at the trays.`, { who: "lena", text: `"They'll still be there," says Lena. "Sit."` }] }
      ];
    }
  },

});
