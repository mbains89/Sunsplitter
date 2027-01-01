// Sunsplitter — scenes-13.js
// 0.28.1c size hygiene. Pure mechanical. crises: reckoning pattern + heading
// Strict scene shape only: text | choices | onEnter | image
let act3ReckoningAllusionsOnEntry = { mira: false, lena: false, sela: false };

registerScenes({

  // PRE: reckoning pattern, living speaker, made unalluded promise | WRITES: consumes Mira/Lena/Sela allusion flags on entry
  // DEATH: none | DEAD SPEECH/APPEARANCE: all named prose is living-gated | IMAGE: existing state-map plate
  act3_reckoning_pattern: {
    // SUN-UNUSED-ART-SCENES-01: Mira, Tomas and Elias, when Lena or Sela can't be in the picture of four.
    get image() { return ["mira", "tomas", "elias"].every(isAlive) && !["lena", "sela"].every(isAlive) ? "images/reckoning_pattern_three.jpg" : "images/act3_reckoning_pattern.jpg"; },
    onEnter: () => {
      act3ReckoningAllusionsOnEntry = {
        mira: isAlive("mira") && state.promises.mira === "made" && !state.flags.prom_mira_alluded,
        lena: isAlive("lena") && state.promises.lena === "made" && !state.flags.prom_lena_alluded,
        sela: isAlive("sela") && state.promises.sela === "made" && !state.flags.prom_sela_alluded
      };
      if (act3ReckoningAllusionsOnEntry.mira) state.flags.prom_mira_alluded = true;
      if (act3ReckoningAllusionsOnEntry.lena) state.flags.prom_lena_alluded = true;
      if (act3ReckoningAllusionsOnEntry.sela) state.flags.prom_sela_alluded = true;
    },
    text: () => {
      const told = toldOtherwise("act3_reckoning_pattern"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03
      if (told) return told;
      const mira = isAlive("mira");
      let t;
      if (mira) {
        // SUN-SECOND-RUN-01: the second repeating signal is heard through what was done with the first.
        t = `${{
          chase: `${state.flags.tug === "shut" ? `The last time something repeated, it was a dead tug, still asking.` // SUN-TUG-BRANCH-01
            : state.flags.tug ? `The last time something repeated, it was two people, and you were four days late.`
            : `The last time something repeated, you turned the ship for it, and it thinned out to nothing.`} So Mira sits with this for an hour before she says it out loud.`,
          ignore: `The last time something repeated, you logged it and held course. So Mira brings you something that nobody can just log.`,
          study: `Mira has never stopped reading the noise since you gave her three hours of spare power to do it.`
        }[state.flags.signal] || `Mira has been staring at the attitude log for an hour when she finally says it.`}

Mira: The ring's been correcting itself for nineteen days. It's four small pushes, a pause, and four more, every six hours, to the second. A fault doesn't keep time. Somebody in the blister does.`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.mira === "made" &&
            (act3ReckoningAllusionsOnEntry.mira || (renderingSavedScene && state.flags.prom_mira_alluded))) {
          t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
        }
      } else if (isAlive("elias")) {
        t = `It's Elias who finds it, checking the ring for wear, because nobody else had the time.

Elias: Four corrections. A pause. Four more. Every six hours, to the second. Somebody's doing that by hand.`;
      } else {
        t = `It turns up when you check the ring for wear: four small corrections, a pause, four more, every six hours, to the second. A fault doesn't keep time. Somebody in the blister is doing it by hand.`;
      }
      t += `\n\nThe astrogation blister went in the breach. It has its own air and no radio, and it was crossed off in the first count. It was Jiro's station.`;
      if (leftBehind("tomas")) t += `\n\nFor a moment nobody looks at anybody. The last one was four kilometers away.`; // SUN-LEFT-BEHIND-01
      // SUN-FEWER-TAPS-01: one of the three says something, and what Sela thinks of it can be asked for (src/scene-asks.js).
      t += firstSaid(
        isAlive("tomas") && state.recovered.tomas && `\n\nTomas: If that's Jiro, he's been alive the whole time ${state.flags.priority === "ration" ? "you grieved him at half-rations" : "you had him down as dead. I know something about that"}.`,
        isAlive("sela") && `\n\nSela: He has corrected our course for nineteen days. Has anybody told him that we noticed?`,
        isAlive("lena") && `\n\nLena: Nineteen days of the same air. ${state.flags.crisis === "self" ? "You had four minutes of it, and I kept you a day. " : ""}He'll be half poisoned, dried out, and right about everything.`);
      // 0.27.2 allusion carriers: one-shot, anti-gotcha only
      if (isAlive("lena") && state.promises.lena === "made" &&
          (act3ReckoningAllusionsOnEntry.lena || (renderingSavedScene && state.flags.prom_lena_alluded))) {
        t += `\n\nThere are two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
      }
      if (isAlive("sela") && state.promises.sela === "made" &&
          (act3ReckoningAllusionsOnEntry.sela || (renderingSavedScene && state.flags.prom_sela_alluded))) {
        t += `\n\nThen there's something else, and it's only to you. "I have kept what you said to me," says Sela. "I used a little of it today. There is a good deal left."`;
      }
      t += `\n\n${mira ? `Mira: Nobody has ever answered him. What are your orders?` : `Nobody has ever answered him. What are your orders?`}`;
      return t;
    },
    choices: [
      { text: "Go and get him.", flag: { said_hello: "going" }, next: "act3_reckoning_heading", reply: [`Nobody says anything against it. That'll come later.`, { who: "mira", text: `Mira: Good. I got his last telemetry out while you were all standing there.` }] },
      { text: "Answer Jiro first. Blink the lights, four times and four times.", flag: { said_hello: "lights" }, next: "act3_reckoning_heading", reply: [`The running lights go out and come back. Nothing, for seven minutes. Then the ring twitches once, off its schedule.`, { who: "mira", text: `Mira: He's never once been off his schedule. He saw the lights.` }] }
    ]
  },

  // PRE: reckoning rescue route | WRITES: paid choices affect resources/lean; governed floor writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira/Elias and recovered-Tomas text/options are living-gated
  // IMAGE: REUSE images/observation_bridge.jpg; no new art request
  act3_reckoning_heading: {
    image: "images/observation_bridge.jpg",
    onEnter: () => {},
    text: () => {
      const told = toldOtherwise("act3_reckoning_heading"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03
      if (told) return told;
      const mira = isAlive("mira"), elias = isAlive("elias");
      let t = `The blister hangs on a piece of the spine that has buckled. One good push would swing it back in against the wall, where you could cut him out. It takes the fuel that you've been keeping to stop with.${state.flags.planet === "committed" ? state.flags.crisis === "vent" ? ` You promised these people a landing, before the lower ring.` : ` You promised these people a landing.` : isAlive("tomas") && state.recovered.tomas ? `` : ` Without that there's one way in to a planet, and it's narrow.`}`;
      if (mira) t += `\n\nMira: Give me forty minutes with his last telemetry. Before that, I can't even tell you how wrong we are.`;
      if (elias) {
        t += state.flags.tether_rushed
          ? `\n\nElias: You caught the last one fast and paid for it. This time it's Jiro's air, and we can't read the gauge. Every hour is his.`
          : state.flags.water_vented
            ? `\n\nElias: The last one had nine hours. This time the clock is Jiro's air, and we can't read it. Every hour is his.`
            : leftBehind("tomas")
              ? `\n\nElias: You let the last one go. I'm not arguing it. This one's on his own air. Every hour is his.` // SUN-LEFT-BEHIND-01
              : `\n\nElias: We can't see his gauge. He can.${mira ? ` That's forty minutes of his air.` : ``}`;
      }
      if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas: ${state.flags.crisis === "vent" || state.flags.vault_sacrifice === "living" ? `We can't land now, but that fuel's the only way we have to stop.` : `That fuel's what we land with. If it's gone, we'll be stuck up above good soil with nothing to eat.`}${state.flags.trays_dead ? ` You've broken one garden for a man already, and I was the man.` : ``}`;
      t += `\n\n${mira ? `Mira: Forty minutes, or now, or not at all?` : elias ? `Elias: Now, or not at all?` : `Is it now, or not at all?`}`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Go now, on the old numbers.", next: "act3_reckoning_burn_stale", effects: { supplies: -2, integrity: -1 }, lean: { future: 1 } }
      ];
      if (isAlive("mira")) {
        opts.push({ text: "Give Mira her forty minutes. Then go.", next: "act3_reckoning_burn_verified", effects: { supplies: -3, cohesion: 1 } });
      }
      if (isAlive("tomas") && state.recovered.tomas) {
        opts.push({ text: "Hear Tomas out first. Then go, a day late.", next: "act3_reckoning_delay", effects: { supplies: -4, cohesion: -1 } });
      }
      // SUN-REVIEW-STORY-01: it was free, and came to the same as the burn that wasn't. The wait costs something, and never the way out (L-021).
      opts.push({ text: "Go slowly, and save some fuel. It'll take half a day longer.", next: "act3_reckoning_cut", effects: spareable("cohesion", 2), flag: { burn_unverified: true, course_option_lost: true, margin_committed: true },
        remember: "Committed a slow correction burn on unverified blister telemetry.", // SUN-GPT-DIALOGUE-01: its answer was the fast burn's, and spent the fuel that it saves
        reply: [`It's a small burn. When it ends there's still a little fuel in the tanks.`, `It takes half a day longer, and Jiro spends it breathing his own air.`] });
      // SUN-LEFT-BEHIND-01 (L-066)
      opts.push({ text: "Keep the fuel. Leave Jiro out there.", next: "left_jiro", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { sela: -6 }, trust: { sela: -8, mira: -4, lena: -4, tomas: -4 } });
      return opts;
    }
  },

});
