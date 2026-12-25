// Sunsplitter — scenes-13.js
// 0.28.1c size hygiene. Pure mechanical. crises: reckoning pattern + heading
// Strict scene shape only: text | choices | onEnter | image
let act3ReckoningAllusionsOnEntry = { mira: false, lena: false, sela: false };

registerScenes({

  // PRE: reckoning pattern, living speaker, made unalluded promise | WRITES: consumes Mira/Lena/Sela allusion flags on entry
  // DEATH: none | DEAD SPEECH/APPEARANCE: all named prose is living-gated | IMAGE: existing state-map plate
  act3_reckoning_pattern: {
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

"The ring's been micro-correcting for nineteen days. I logged it as sensor drift. It isn't. Four adjustments, a pause, four more — repeating every six hours to within a second. Drift doesn't keep a schedule. Somebody in the severed blister is flying it by hand."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.mira === "made" &&
            (act3ReckoningAllusionsOnEntry.mira || (renderingSavedScene && state.flags.prom_mira_alluded))) {
          t += `\n\n"Junction eleven quoted the dead at me again. I quoted you back. It complied. Precedent noted."`;
        }
      } else if (isAlive("elias")) {
        t = `It's Elias who catches it, running the ring-wear audit nobody else had time for. "Four corrections. Pause. Four more. Every six hours, to the second." He sets the tablet down. "Drift doesn't drill. This does."`;
      } else {
        t = `The ring-wear audit flags it: four micro-corrections, a pause, four more, repeating every six hours to the second. Drift does not keep a schedule. Someone in the severed astrogation blister is flying it by hand.`;
      }
      t += `\n\nThe blister sheared off with the spine section in the breach. No comms, its own air loop, written off in the first casualty count. Jiro's station.`;
      if (leftBehind("tomas")) t += `\n\nFor a moment nobody looks at anybody. The last one was four kilometers away.`; // SUN-LEFT-BEHIND-01
      if (isAlive("tomas") && state.recovered.tomas) {
        t += `\n\n"Jiro." Tomas says the name like it has a hole burned through it. "If that's him, he's been alive out there the whole time ${state.flags.priority === "ration" ? "you grieved him at half-rations" : "you had him down as dead. I know something about that"}. I'll keep the rest of what I think until he can hear it. He's earned that much and exactly that much."`;
      }
      if (isAlive("lena")) {
        t += `\n\n"Nineteen days on a closed air loop," Lena says. "${state.flags.crisis === "self" ? "You had four minutes of bad air, and I kept you a day. " : ""}He'll be hypercapnic, dehydrated, and right about everything. Bring him in before the first two finish the job the breach started."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.lena === "made" &&
            (act3ReckoningAllusionsOnEntry.lena || (renderingSavedScene && state.flags.prom_lena_alluded))) {
          t += `\n\n"Inventory: one promise, stable. I check its vitals more often than yours."`;
        }
      }
      if (isAlive("sela")) {
        t += `\n\n"He kept correcting our course," Sela says. "For nineteen days, with no reason to believe anyone would notice. That is either faith or arithmetic. With Jiro I am not certain there is a difference."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.sela === "made" &&
            (act3ReckoningAllusionsOnEntry.sela || (renderingSavedScene && state.flags.prom_sela_alluded))) {
          t += `\n\n"I have inventoried what you have given me. It is one sentence about fear. It is rationed correctly."`;
        }
      }
      return t;
    },
    choices: [
      { text: "We're going to get him.", flag: { said_hello: "going" }, next: "act3_reckoning_heading", reply: [`Nobody says anything against it. That'll come later.`, { who: "mira", text: `"Good," says Mira. "I'd already started."` }] },
      { text: "Answer him first. Blink the running lights: four, a pause, four more.", flag: { said_hello: "lights" }, next: "act3_reckoning_heading", reply: [`The running lights go out and come back: four, a pause, four more. Nothing, for nine minutes. Then the ring twitches once, off its schedule.`, { who: "mira", text: `"That isn't navigation," Mira says. She has her hand flat on the console. "That's hello."` }] }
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
      let t = `The geometry is unforgiving. The blister rides a buckled spine section that can't be flown to twice — reaching it takes a correction burn, and the burn spends most of the propellant margin held back for orbital insertion at the end of everything. Arrival stops being a landing and becomes a threading problem.

Worse: the heading has to be committed now, publicly, logged — before Jiro's hand-run data is in anyone's hands. ${state.flags.planet === "committed"
        ? `You promised this crew a landing. You would be betting it on numbers you haven't seen.`
        : `You are betting the insertion margin on numbers you haven't seen.`}`;
      if (isAlive("mira")) {
        t += `\n\n"Give me forty minutes," Mira says, "and I turn the blister's last telemetry into a solution with a confidence figure attached. Burn before that and you're steering on eleven-day-old numbers I never checked. I can't put a percentage on that, which is my entire objection."`;
      }
      if (isAlive("elias")) {
        t += state.flags.tether_rushed
          ? `\n\n"You caught the last one fast and paid for it," Elias says. "This time Jiro's air loop is the clock, and we can't read it. Every hour is his."`
          : state.flags.water_vented
            ? `\n\n"For the last one we could read the clock," Elias says. "Nine hours. This time the clock is Jiro's air loop, and we can't read it. Every hour is his."`
            : leftBehind("tomas")
              ? `\n\n"You let the last one go," Elias says. "I'm not arguing it. This one is on his own air loop, and we can't read the clock. Every hour is his."` // SUN-LEFT-BEHIND-01
              : `\n\n"His air loop is the clock we can't read," Elias says. "Every hour is his."`;
      }
      if (isAlive("tomas") && state.recovered.tomas) {
        t += state.flags.trays_dead ? `\n\nTomas puts it on the record, by your rank, in front of everyone. "Commander, that margin is the difference between setting down in soil and starving in orbit above it. You've already broken one garden to bring a man home. I was the man, so I may say it: the stars will keep, and the food won't, and I've counted the mouths at every table on this ship including his."` : `\n\nTomas puts it on the record, by your rank, in front of everyone, the way a man plants a marker he expects to be judged beside later. "Commander, that margin is the difference between setting down in soil and starving in orbit above it, and I want it logged that you're proposing to eat the seed corn to bring home one man who reads stars — and the stars will keep, Commander, and the food won't, and I've counted the mouths at every table on this ship including his."`;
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
      opts.push({ text: "Make the minimum burn. Accept the wider intercept.", next: "act3_reckoning_burn_stale" });
      // SUN-LEFT-BEHIND-01 (L-066)
      opts.push({ text: "Hold the margin. It can't be spent on one man.", next: "left_jiro", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { sela: -6 }, trust: { sela: -8, mira: -4, lena: -4, tomas: -4 } });
      return opts;
    }
  },

});
