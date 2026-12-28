// Sunsplitter — scenes-14.js
// 0.28.1c size hygiene. Pure mechanical. crises: reckoning burns + delay + cut
// Strict scene shape only: text | choices | onEnter | image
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
      let t = `The burn goes at the top of the hour. The numbers for it are eleven days old, and the man who wrote them down had been breathing his own breath for a week. It lasts for ninety seconds. The needle for the last of the fuel goes down, and you wait, out of habit, for it to come up again.

Nothing feels wrong. You notice that you're checking.`;
      if (isAlive("mira")) {
        t += `\n\nMira does the sums anyway, afterward. She gets to the end of them. She looks at the answer for a moment, and closes the page. "That's filed," she says. She gives you time to ask her. You don't.`;
      }
      return t;
    },
    choices: [
      { text: "Take us to the blister.", next: "act3_reckoning_cut" }
    ]
  },

  act3_reckoning_burn_verified: {
    image: "images/power_crisis.jpg",
    onEnter: () => {
      state.flags.margin_committed = true;
      remember("Committed the verified correction burn; spent the insertion margin.");
    },
    text: () => {
      let t = `Mira asked for forty minutes, and she takes thirty-eight.

"Ninety-four percent," she says. "I've looked for the other six, and I can't find them. They're just out there." She writes the heading in the log, and the ninety-four next to it, and puts her initials on both. The burn goes at the top of the hour. It lasts for ninety seconds. The needle for the last of the fuel goes down, and it stays down.`;
      if (isAlive("tomas") && state.recovered.tomas) {
        t += `\n\nTomas watches the needle the whole way. "You heard what I said, and you spent it," he says, when it has stopped. He isn't angry. "That's your job, Commander. Mine is that I'll remember what it cost, every time we all sit down to eat. I'll try not to say so every time."`;
      }
      return t;
    },
    choices: [
      { text: "Take us to the blister.", next: "act3_reckoning_cut" }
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
      let t = `You give them the cycle. Tomas takes all of it, and he doesn't waste a minute. It's mouths per day, and calories per tray, and he lays the whole thing out in food, because food's the only money that he believes in.`;
      if (isAlive("amara")) {
        t += `\n\n"He's not wrong," Amara says at the end of it, "and neither are you, God help us. So it's yours, love, and not a vote. I only want everybody to have had a good look at the price."`;
      }
      t += `\n\nAll the way through it, every six hours, to the second, the ring corrects itself. There are four small pushes, and a stop, and four more. There's a man out there that you can't hear, and he's keeping his appointment.

The burn goes off a full cycle late, on ${isAlive("mira") ? "Mira's figures" : "the best figures that the boards can make"}, and the waiting has to be paid for. The needle goes down further than it should have. Everybody watches it go.`;
      return t;
    },
    choices: [
      { text: "Take us to the blister.", next: "act3_reckoning_cut" }
    ]
  },

  act3_reckoning_cut: {
    image: "images/cut_out.jpg",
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
      let t = `It takes six hours with a torch, and it can't be undone. Once the spine has buckled it won't seal again, so whatever you open stays open. `;
      if (isAlive("elias")) {
        t += state.flags.elias_power === "limited"
          ? `Elias asks for the order, and gets it, and then he won't give the torch to anybody.`
          : `Elias does it himself, and he won't give the torch to anybody.`;
      } else {
        t += `The torch is passed round in shifts, and nobody talks.`;
      }
      t += `\n\nThe air that comes out is stale. Inside there's a man, and a great deal of paper. It's star charts, with the margins black with pencil: nineteen days of positions, one every four hours, worked out by hand, and nobody to report them to. Jiro hands out the logs first. Then he comes out himself.`;
      // SUN-SECOND-RUN-01: he comes back to the crew this run still has. Text only.
      if (state.flags.crisis === "vent" && !isAlive("amara") && !isAlive("sela")) {
        t += ` He looks along the corridor at who has come to meet him, and then looks along it again. He gets as far as "Where is" and doesn't pick a name.`;
      } else if (isAlive("sela")) {
        t += ` Sela is at the front of the corridor. She holds up nineteen fingers, in two goes. He nods. It is the right number.`;
      }
      if (state.flags.burn_unverified) {
        t += `\n\nOn the way in he asks for the burn log. He reads it once, top to bottom, at his own pace. "Logged," he says, and nothing else.`;
      }
      if (isAlive("tomas") && state.recovered.tomas && !state.flags.tomas_scapegoated) {
        t += `\n\nTomas has come down for it. The two of them look at each other. "Rourke," says Tomas. He doesn't say anything else, and he walks away before anybody can.`;
      } else if (isAlive("tomas") && state.recovered.tomas && state.flags.tomas_scapegoated) {
        t += `\n\nTomas doesn't come down for it. Everybody notices, and nobody says so.`;
      }
      t += `\n\nJiro stands up as straight as nineteen days will let him, with the logs against his chest.\n\n"I know exactly where we are," he says. "You won't like how far it is."`;
      t += `\n\nHis name is on the board before the briefing starts.`;
      return t;
    },
    // SUN-FIRST-WORDS-01: Tomas can be followed only when he was there to walk away.
    get choices() {
      const opts = [{ text: "Offer to carry the charts.", flag: { said_charts: "charts" }, next: "act3_reckoning_briefing", alive: "jiro", affinity: { jiro: 3 },
        reply: [{ who: "jiro", text: `"Day nine is smudged," Jiro says. "I sneezed. It's still correct." He hands them over one roll at a time, in date order, and watches where you put your thumbs.` }] }];
      if (isAlive("tomas") && state.recovered.tomas && !state.flags.tomas_scapegoated) {
        opts.push({ text: "Go after Tomas.", flag: { said_charts: "tomas" }, next: "act3_reckoning_briefing", alive: "tomas", affinity: { tomas: 3 },
          reply: [{ who: "tomas", text: `He has stopped at the second hatch, with one hand flat on it. "I'll be civil by the briefing," says Tomas. "You can have that from me. Let me have the hour."` }] });
      }
      opts.push({ text: "Briefing. One hour.", flag: { said_charts: "hour" }, next: "act3_reckoning_briefing", reply: [{ who: "jiro", text: `"One hour is fine," says Jiro. "I've had it ready for nineteen days."` }] });
      return opts;
    }
  },

});
