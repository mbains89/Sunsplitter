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
      let t;
      if (isAlive("mira")) {
        // SUN-SECOND-RUN-01: the second repeating signal is heard through what was done with the first.
        t = `${{
          chase: `${state.flags.tug === "shut" ? `The last time something repeated, it was a dead tug, still asking.` // SUN-TUG-BRANCH-01
            : state.flags.tug ? `The last time something repeated, it was two people asking for their berths, and you were four days late.`
            : `The last time something repeated, you turned the ship for it, and it thinned out to nothing.`} So Mira sits with the attitude log for an hour before she says it out loud.`,
          ignore: `The last time something repeated, you logged it and held course. So Mira sits with the attitude log for an hour, until she has something nobody can just log.`,
          study: `Mira has never stopped reading the noise since you gave her three hours of spare power to do it. That is why she is an hour deep in the attitude log when she finally says it.`
        }[state.flags.signal] || `Mira has been staring at the attitude log for an hour when she finally says it.`}

"The ring's been correcting itself for nineteen days. I logged it as a bad sensor. I was wrong, and I initialed it, so everybody can see that I was wrong. It's four small pushes, a pause, and four more, every six hours, to within a second. A fault doesn't keep time. Somebody in the blister is doing it by hand."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.mira === "made" &&
            (act3ReckoningAllusionsOnEntry.mira || (renderingSavedScene && state.flags.prom_mira_alluded))) {
          t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
        }
      } else if (isAlive("elias")) {
        t = `It's Elias who finds it, checking the ring for wear, because nobody else had the time. "Four corrections. A pause. Four more. Every six hours, to the second." He puts the tablet down. "That's a drill. A fault doesn't drill."`;
      } else {
        t = `It turns up when you check the ring for wear: four small corrections, a pause, four more, every six hours, to the second. A fault doesn't keep time. Somebody in the blister is doing it by hand.`;
      }
      t += `\n\nThe astrogation blister went in the breach, on the end of a piece of the spine. It has its own air and no radio, and it was crossed off in the first count. It was Jiro's station.`;
      if (leftBehind("tomas")) t += `\n\nFor a moment nobody looks at anybody. The last one was four kilometers away.`; // SUN-LEFT-BEHIND-01
      if (isAlive("tomas") && state.recovered.tomas) {
        t += `\n\n"Jiro," says Tomas. It isn't easy for him to say. "If that's him, he's been alive out there the whole time ${state.flags.priority === "ration" ? "you grieved him at half-rations" : "you had him down as dead. I know something about that"}. There's more that I think about it, and he can be the one to hear it, when he's well enough to be told."`;
      }
      if (isAlive("lena")) {
        t += `\n\n"Nineteen days of the same air," Lena says. "${state.flags.crisis === "self" ? "You had four minutes of bad air, and I kept you a day. " : ""}He'll be half poisoned with his own breath, dried out, and right about everything. Bring him in before the first two kill him."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.lena === "made" &&
            (act3ReckoningAllusionsOnEntry.lena || (renderingSavedScene && state.flags.prom_lena_alluded))) {
          t += `\n\nShe has her two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
        }
      }
      if (isAlive("sela")) {
        t += `\n\n"He has corrected our course for nineteen days," Sela says, "and he had no reason to think that anybody would notice. That is either faith or arithmetic. With Jiro I am not certain that there is a difference."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.sela === "made" &&
            (act3ReckoningAllusionsOnEntry.sela || (renderingSavedScene && state.flags.prom_sela_alluded))) {
          t += `\n\nThen she says something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one sentence. I have used a little of it today."`;
        }
      }
      return t;
    },
    choices: [
      { text: "We're going to get him.", flag: { said_hello: "going" }, next: "act3_reckoning_heading", reply: [`Nobody says anything against it. That'll come later.`, { who: "mira", text: `"Good," says Mira. "I'd already started."` }] },
      { text: "Answer him first. Blink the running lights: four, a pause, four more.", flag: { said_hello: "lights" }, next: "act3_reckoning_heading", reply: [`The running lights go out and come back: four, a pause, four more. Nothing, for seven minutes. Then the ring twitches once, off its schedule.`, { who: "mira", text: `"That isn't navigation," Mira says. She has her hand flat on the console. "That's hello."` }] }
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
      let t = `You can only go there once. The blister is on the end of a piece of the spine that has buckled, and it takes a burn to reach it. The burn uses most of the fuel that you've been keeping to stop with, at the other end. Without that, you don't get to choose how you arrive. There's one way in, and it's narrow.

And you have to say so now, in front of everybody, before anyone has seen one of Jiro's figures. ${state.flags.planet === "committed"
        ? `You promised these people a landing. You'd be betting it on numbers that you haven't seen.`
        : `You'd be betting the arrival on numbers that you haven't seen.`}`;
      if (isAlive("mira")) {
        t += `\n\n"Give me forty minutes," Mira says, "and I'll turn his last telemetry into a heading, with a figure for how sure of it I am. If we burn before that, we're steering by numbers that are eleven days old, and I never checked them. I can't even tell you how wrong they are. That's what I don't like."`;
      }
      if (isAlive("elias")) {
        t += state.flags.tether_rushed
          ? `\n\n"You caught the last one fast and paid for it," Elias says. "This time Jiro's air loop is the clock, and we can't read it. Every hour is his."`
          : state.flags.water_vented
            ? `\n\n"For the last one we could read the clock," Elias says. "Nine hours. This time the clock is Jiro's air loop, and we can't read it. Every hour is his."`
            : leftBehind("tomas")
              ? `\n\n"You let the last one go," Elias says. "I'm not arguing it. This one is on his own air loop, and we can't read the clock. Every hour is his."` // SUN-LEFT-BEHIND-01
              : `\n\n"We can't see his gauge," Elias says. "He can.${isAlive("mira") ? ` That's forty minutes of his air." He says it to you. He won't say it to Mira.` : `"`}`;
      }
      if (isAlive("tomas") && state.recovered.tomas) {
        t += state.flags.trays_dead ? `\n\nTomas says it in front of everyone, and he uses your rank. "Commander, that fuel is the difference between landing on soil and starving in orbit over it. You've already broken one garden to bring a man home, and I was the man, so I can say it. The stars will still be there. The food won't, and I've counted the mouths on this ship, and I've counted his."` : `\n\nTomas says it in front of everyone, and he uses your rank. "Commander, I'd like this in the log. That fuel is the difference between landing on soil and starving in orbit over it, and you mean to spend it to bring home one man who reads stars. The stars will still be there. The food won't, and I've counted the mouths on this ship, and I've counted his."`;
      }
      return t;
    },
    get choices() {
      const opts = [
        { text: "Burn now, on the blister's own telemetry.", next: "act3_reckoning_burn_stale", effects: { supplies: -2, integrity: -1 }, lean: { future: 1 } }
      ];
      if (isAlive("mira")) {
        opts.push({ text: "Forty minutes, Mira. Then we burn.", next: "act3_reckoning_burn_verified", effects: { supplies: -3, cohesion: 1 } });
      }
      if (isAlive("tomas") && state.recovered.tomas) {
        opts.push({ text: "One full cycle. We argue it properly, then we go.", next: "act3_reckoning_delay", effects: { supplies: -4, cohesion: -1 } });
      }
      // SUN-REVIEW-STORY-01: it was free, and came to the same as the burn that wasn't. The wait costs something, and never the way out (L-021).
      opts.push({ text: "Make the minimum burn. Accept the wider intercept.", next: "act3_reckoning_burn_stale", effects: spareable("cohesion", 2) });
      // SUN-LEFT-BEHIND-01 (L-066)
      opts.push({ text: "Hold the margin. It can't be spent on one man.", next: "left_jiro", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { sela: -6 }, trust: { sela: -8, mira: -4, lena: -4, tomas: -4 } });
      return opts;
    }
  },

});
