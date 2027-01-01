// Sunsplitter — scenes-14.js
// 0.28.1c size hygiene. Pure mechanical. crises: reckoning burns + delay + cut
// Strict scene shape only: text | choices | onEnter | image
// How long he was out there: a day longer, if everybody was heard first (SUN-GEMINI-FULL-01).
function blisterDays() { return state.flags.margin_spent_extra ? "twenty" : "nineteen"; }

registerScenes({

  act3_reckoning_burn_stale: {
    image: "images/power_crisis.jpg",
    onEnter: () => {
      state.flags.burn_unverified = true;
      state.flags.course_option_lost = true;
      state.flags.margin_committed = true;
      remember("Committed the correction burn on unverified blister telemetry.");
    },
    text: () => {
      let t = `The numbers are eleven days old, and nobody has checked them. The burn lasts for ninety seconds. The needle for the last of the fuel goes down, and you wait, out of habit, for it to come up again.`;
      if (isAlive("mira")) {
        t += `\n\nMira does the sums anyway, afterward. She looks at the answer for a moment, and closes the page. She gives you time to ask her. You don't.`;
      }
      return t;
    },
    choices: [
      { text: "Go to Jiro.", next: "act3_reckoning_cut" }
    ]
  },

  act3_reckoning_burn_verified: {
    image: "images/power_crisis.jpg",
    onEnter: () => {
      state.flags.margin_committed = true;
      remember("Committed the verified correction burn; spent the insertion margin.");
    },
    text: () => {
      let t = `Mira: I'm ninety-four percent sure of the heading. I've looked for the other six, and I can't find them.

The burn lasts for ninety seconds. The needle for the last of the fuel goes down, and it stays down.`;
      if (isAlive("tomas") && state.recovered.tomas) {
        t += `\n\nTomas: You spent it. I'll remember what it cost every time we all sit down to eat. I'll try not to say so every time.`;
      }
      return t;
    },
    choices: [
      { text: "Go to Jiro.", next: "act3_reckoning_cut" }
    ]
  },

  act3_reckoning_delay: {
    image: "images/observation_bridge.jpg",
    onEnter: () => {
      state.flags.margin_spent_extra = true;
      state.flags.margin_committed = true;
      remember("Delayed one full cycle to hear objections; spent additional propellant margin.");
    },
    text: () => {
      let t = `Tomas takes the whole day. He lays it all out in food, because food's the only money that he believes in.`;
      if (isAlive("amara")) {
        t += `\n\nAmara: He's not wrong, and neither are you, God help us. So it's yours, love, and not a vote.`;
      }
      t += `\n\nAll the way through it, every six hours, the ring gives its four small pushes. The burn goes off a day late, on ${isAlive("mira") ? "Mira's figures" : "the best figures that the boards can make"}, and the needle goes down further than it should have.`;
      return t;
    },
    choices: [
      { text: "Go to Jiro.", next: "act3_reckoning_cut" }
    ]
  },

  act3_reckoning_cut: {
    image: "images/act3_reckoning_cut.jpg",
    onEnter: () => {
      if (!isRecovered("jiro")) {
        state.recovered.jiro = true;
        state.flags.position_certain = true;
        remember("Cut through the buckled spine; recovered Jiro alive from the astrogation blister.");
      }
    },
    text: () => {
      const told = toldOtherwise("act3_reckoning_cut"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
      if (told) return told;
      let t = `It takes six hours with a torch, and it can't be undone. `;
      if (isAlive("elias")) {
        t += state.flags.elias_power === "limited"
          ? `Elias asks for the order first, and then he won't give the torch to anybody.`
          : `Elias does it himself, and he won't give the torch to anybody.`;
      } else {
        t += `The torch is passed round in shifts, and nobody talks.`;
      }
      t += `\n\nInside there's a man, and a great deal of paper: ${blisterDays()} days of positions, one every four hours, worked out by hand. Jiro hands out the logs first. Then he comes out himself.`;
      // SUN-SECOND-RUN-01: he comes back to the crew this run still has. Text only.
      t += firstSaid( // SUN-FEWER-TAPS-01: one of these, and Tomas
        state.flags.crisis === "vent" && !isAlive("amara") && !isAlive("sela") && `\n\nHe looks along the corridor at who has come to meet him. He gets as far as "Where is" and doesn't pick a name.`,
        state.flags.burn_unverified && `\n\nOn the way in he asks for the burn log. He reads it once, top to bottom. "Logged," says Jiro.`,
        isAlive("sela") && `\n\nSela is at the front of the corridor. She holds up ${blisterDays()} fingers, in two goes. He nods. It is the right number.`);
      if (isAlive("tomas") && state.recovered.tomas && !state.flags.tomas_scapegoated) {
        t += `\n\nTomas has come down for it. "Rourke," he says, to Jiro. He doesn't say anything else, and he walks away.`;
      } else if (isAlive("tomas") && state.recovered.tomas && state.flags.tomas_scapegoated) {
        t += `\n\nTomas doesn't come down for it. Everybody notices, and nobody says so.`;
      }
      t += `\n\nJiro: I know exactly where we are. You won't like how far it is. Who do I tell?`;
      return t;
    },
    // SUN-FIRST-WORDS-01: Tomas can be followed only when he was there to walk away.
    get choices() {
      const opts = [{ text: "Offer to carry the charts.", flag: { said_charts: "charts" }, next: "act3_reckoning_briefing", alive: "jiro", affinity: { jiro: 3 },
        reply: [{ who: "jiro", text: `Jiro: Day nine is smudged. I sneezed. It's still correct.` }, `He watches where you put your thumbs.`] }];
      if (isAlive("tomas") && state.recovered.tomas && !state.flags.tomas_scapegoated) {
        opts.push({ text: "Go after Tomas.", flag: { said_charts: "tomas" }, next: "act3_reckoning_briefing", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: `Tomas: I'll be civil by the briefing. You can have that from me. Let me have the hour.` }] });
      }
      opts.push({ text: "\"In an hour. Everybody comes.\"", flag: { said_charts: "hour" }, next: "act3_reckoning_briefing", reply: [{ who: "jiro", text: `Jiro: One hour is fine. I've had it ready for ${blisterDays()} days. All of them are coming?` }] });
      return opts;
    }
  },

});
