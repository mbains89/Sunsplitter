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
            : state.flags.tug ? `The last time something repeated, it was two people asking for their berths, and you were four days late.`
            : `The last time something repeated, you turned the ship for it, and it thinned out to nothing.`} So Mira sits with the attitude log for an hour before she says it out loud.`,
          ignore: `The last time something repeated, you logged it and held course. So Mira sits with the attitude log for an hour, until she has something nobody can just log.`,
          study: `Mira has never stopped reading the noise since you gave her three hours of spare power to do it. That is why she is an hour deep in the attitude log when she finally says it.`
        }[state.flags.signal] || `Mira has been staring at the attitude log for an hour when she finally says it.`}

Mira: The ring's been correcting itself for nineteen days. It's four small pushes, a pause, and four more, every six hours, to within a second. A fault doesn't keep time. Somebody in the blister is doing it by hand.`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.mira === "made" &&
            (act3ReckoningAllusionsOnEntry.mira || (renderingSavedScene && state.flags.prom_mira_alluded))) {
          t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
        }
      } else if (isAlive("elias")) {
        t = `It's Elias who finds it, checking the ring for wear, because nobody else had the time.

Elias: Four corrections. A pause. Four more. Every six hours, to the second. That's a drill. A fault doesn't drill.`;
      } else {
        t = `It turns up when you check the ring for wear: four small corrections, a pause, four more, every six hours, to the second. A fault doesn't keep time. Somebody in the blister is doing it by hand.`;
      }
      t += `\n\nThe astrogation blister went in the breach, on the end of a piece of the spine. It has its own air and no radio, and it was crossed off in the first count. It was Jiro's station.`;
      if (leftBehind("tomas")) t += `\n\nFor a moment nobody looks at anybody. The last one was four kilometers away.`; // SUN-LEFT-BEHIND-01
      // SUN-FEWER-TAPS-01: one of the three says something, and what Sela thinks of it can be asked for (src/scene-asks.js).
      t += firstSaid(
        isAlive("tomas") && state.recovered.tomas && `\n\nTomas: If that's Jiro, he's been alive out there the whole time ${state.flags.priority === "ration" ? "you grieved him at half-rations" : "you had him down as dead. I know something about that"}. There's more that I think about it, and he can be the one to hear it.`,
        isAlive("sela") && `\n\nSela: He has corrected our course for nineteen days. Has anybody told him that we noticed?`,
        isAlive("lena") && `\n\nLena: Nineteen days of the same air. ${state.flags.crisis === "self" ? "You had four minutes of it, and I kept you a day. " : ""}He'll be half poisoned, dried out, and right about everything. Bring him in before the first two kill him.`);
      // 0.27.2 allusion carriers: one-shot, anti-gotcha only
      if (isAlive("lena") && state.promises.lena === "made" &&
          (act3ReckoningAllusionsOnEntry.lena || (renderingSavedScene && state.flags.prom_lena_alluded))) {
        t += `\n\nThere are two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
      }
      if (isAlive("sela") && state.promises.sela === "made" &&
          (act3ReckoningAllusionsOnEntry.sela || (renderingSavedScene && state.flags.prom_sela_alluded))) {
        t += `\n\nThen there's something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one promise. I have used a little of it today."`;
      }
      t += `\n\n${mira ? `Mira: Nobody has ever answered him. What are your orders?` : `Nobody has ever answered him. What are your orders?`}`;
      return t;
    },
    choices: [
      { text: "Go and get him.", flag: { said_hello: "going" }, next: "act3_reckoning_heading", reply: [`Nobody says anything against it. That'll come later.`, { who: "mira", text: `Mira: Good. I'd already started.` }] },
      { text: "Answer Jiro first. Blink the lights, four times and four times.", flag: { said_hello: "lights" }, next: "act3_reckoning_heading", reply: [`The running lights go out and come back: four, a pause, four more. Nothing, for seven minutes. Then the ring twitches once, off its schedule.`, { who: "mira", text: `Mira: That isn't navigation. That's hello.` }] }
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
      let t = `The blister hangs off the hull on a piece of the spine that has buckled. One good push from the ship would swing it back in against the wall, where you could cut him out. There's only fuel for one, and it's the fuel that you've been keeping to stop with. Without that there's one way in to a planet, and it's narrow.

${state.flags.planet === "committed" ? state.flags.crisis === "vent" ? `You promised these people a landing, and lost it at the lower ring. Now you'd be betting the arrival on numbers that you haven't seen.` : `You promised these people a landing. You'd be betting it on numbers that you haven't seen.` : `You'd be betting the arrival on numbers that you haven't seen.`}`;
      if (mira) t += `\n\nMira: Give me forty minutes, and I'll turn his last telemetry into a heading, with a figure for how sure of it I am. If we burn before that, I can't even tell you how wrong we are. I hate that.`;
      if (elias) {
        t += state.flags.tether_rushed
          ? `\n\nElias: You caught the last one fast and paid for it. This time Jiro's air loop is the clock, and we can't read it. Every hour is his.`
          : state.flags.water_vented
            ? `\n\nElias: For the last one we could read the clock. Nine hours. This time the clock is Jiro's air, and we can't read it. Every hour is his.`
            : leftBehind("tomas")
              ? `\n\nElias: You let the last one go. I'm not arguing it. This one is on his own air loop, and we can't read the clock. Every hour is his.` // SUN-LEFT-BEHIND-01
              : `\n\nElias: We can't see his gauge. He can.${mira ? ` That's forty minutes of his air.\n\nHe says it to you. He won't say it to Mira.` : ``}`;
      }
      if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas: Commander, I'd like this in the log. ${state.flags.crisis === "vent" ? `We can't land, not since the lower ring. That fuel's still the only way we have to stop.` : `That fuel is the difference between landing on soil and starving in orbit over it.`}${state.flags.trays_dead ? ` You've broken one garden for a man already, and I was the man.` : ` The stars will still be there. The food won't.`}`;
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
      opts.push({ text: "Go slowly, and save some fuel. It'll take a day longer.", next: "act3_reckoning_cut", effects: spareable("cohesion", 2), flag: { burn_unverified: true, course_option_lost: true, margin_committed: true },
        remember: "Committed a slow correction burn on unverified blister telemetry.", // SUN-GPT-DIALOGUE-01: its answer was the fast burn's, and spent the fuel that it saves
        reply: [`It's a small burn, on numbers that are eleven days old. When it ends there's still a little fuel in the tanks.`, `It takes a day longer, and that's another day of breathing his own air.`] });
      // SUN-LEFT-BEHIND-01 (L-066)
      opts.push({ text: "Keep the fuel. Leave Jiro out there.", next: "left_jiro", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { sela: -6 }, trust: { sela: -8, mira: -4, lena: -4, tomas: -4 } });
      return opts;
    }
  },

});
