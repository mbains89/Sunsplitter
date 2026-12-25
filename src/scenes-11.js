// Sunsplitter — scenes-11.js
// 0.28.1c size hygiene. Pure mechanical. crises: tether hands + dock
// Strict scene shape only: text | choices | onEnter | image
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
    choices: [
      { text: "Bring it home.", next: "act2_tether_dock" }
    ]
  },

  act2_tether_hand_mira: {
    image: "images/self_risk.jpg",
    onEnter: () => { state.flags.tether_hand_mira = true; },
    text: () => {
      const rushed = !!state.flags.tether_rushed;
      return `"I'm the only person who knows where that collar breaks," says Mira, through the last of the gap in her helmet. "So I'm the right one to send. I'm also the wrong one to lose. I'd like both of those written down."

She reads you numbers all the way out: how far, how fast, how cold the seam is. She hardly stops to breathe. Somewhere past halfway it's down to one number at a time, and then there aren't any. You can hear that she's looking at it.

${rushed ? `"I said fourteen millibars a second," says Mira, "and it's going to be fourteen. I was hoping that I'd got it wrong. Ready."` : `"Two meters a second," says Mira. "The collar could take forty times that. It's very beautiful, you know. Nobody told me. Ready."`}`;
    },
    choices: [
      { text: "Bring it home.", next: "act2_tether_dock" }
    ]
  },

  act2_tether_hand_sela: {
    image: "images/self_risk.jpg",
    onEnter: () => { state.flags.tether_hand_sela = true; },
    text: () => `Nobody has to show Sela twice how the suit goes on. "I have caught things before," she says. "They were smaller. I believe that it is done in the same way."

On the line she gives you the range, and nothing else. At two hundred meters she says something that isn't a number. "There is green light coming through the strip," says Sela. "It is the correct color. I wanted somebody else to know that, in case I am busy afterward."`,
    choices: [
      { text: "Bring it home.", next: "act2_tether_dock" }
    ]
  },

  act2_tether_dock: {
    image: "images/bulkhead.jpg",
    onEnter: () => {
      if (!isRecovered("tomas")) {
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
        t = `The catch bangs. The whole spine rings with it, and through the observation strip the green goes over in one motion — rack after rack of sprouting trays slapping flat, soil and water sheeting off the walls. The collar seals. The seals were never the question.

The hatch opens on wet ruin. Grey-green mash where the trays were.`;
      } else {
        t = `The catch takes eight minutes and sounds like nothing at all — the tether singing once as it loads, the collar meeting the ring, a kiss and a seal. Through the strip the trays stand in their racks, rank on rank of green, untouched.

The hatch opens on the smell of soil. Nobody aboard has smelled ${state.flags.tug_tree ? `this much soil` : `soil`} in a long time.`;
      }
      // Rider-comm payoffs (guarded)
      if (state.flags.tether_hand_sela && isAlive("sela")) {
        t += state.flags.tether_rushed
          ? `\n\nSela's last call was a single word: "Sealed." Then silence until the hatch.`
          : `\n\nSela's last call was clean range and a quiet "Green light holds." She does not celebrate.`;
      } else if (state.flags.tether_hand_mira && isAlive("mira")) {
        t += `\n\nMira's last transmission was the seal pressure, read once, then "Collar holds."`;
      } else if (state.flags.tether_hand_elias && isAlive("elias")) {
        t += `\n\nElias comes off the line the same way he went on it: three checks, then the hatch.`;
      } else if (!["sela", "mira", "elias"].some(who => state.flags[`tether_hand_${who}`])) {
        t += `\n\nYou rode it yourself. The line sang under your hands the whole way in. Nobody else was available to hear the report.`;
      }
      t += `\n\nTomas comes through it on his own feet, barely. Gaunt to the bone, soil under every nail, eyes lamp-burned to a permanent squint. `;
      if (state.flags.tether_rushed) {
        t += `He is holding one tray against his chest. He braced it with his body through the catch. It is the only green thing left.`;
      } else {
        t += `He puts a hand on the nearest rack on his way out, the way other men touch a doorframe of a house they are leaving.`;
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
