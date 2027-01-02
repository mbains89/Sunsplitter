// Sunsplitter — scenes-01.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: time_pass + crisis
// Strict scene shape only: text | choices | onEnter | image
// time_pass, the first telling: the days, and what your orders have made of them. The second is in src/tellings-1-first-orders.js.
function daysPassText() {
  let base = `There isn't any sun, so you take the clock's word for what day it is.${{
    together: ` People have started to turn up for meals at the same time.`,
    hard: ` Every shift starts on the minute.${state.flags.rules === "please" ? " Somebody has gone over the PLEASE in ink." : ""}`,
    watch: ` People stop talking a little before you come in.`
  }[state.flags.leadership] || ``}\n\nSomething in the dark part of the ship goes knock, now and then. It's the metal, getting cold. Everybody has been to see who it was, once.`;

  if (state.flags.priority === "repairs") {
    base += `\n\nThe seals that Mira did first are still holding. You notice it mostly because nothing happens.`;
  } else if (state.flags.priority === "ration") {
    base += `\n\nThe rations are holding out.`;
    if (isAlive("sela")) base += ` Sela has stopped asking for more paste.`;
    if (isAlive("amara")) base += ` Amara weighs every tray twice.`;
  } else if (state.flags.priority === "planet") {
    if (isAlive("jiro") && isAlive("sela")) base += `\n\nJiro has the planet's numbers out at every meal. He has started to teach Sela how you go round something that hasn't got a sun. She listens as if it might turn into a sky.`;
    else if (isAlive("jiro")) base += `\n\nJiro has the planet's numbers out at every meal. Nobody has asked him to put them away.`;
    else base += `\n\nThe planet's numbers keep coming in. Somebody reads them every day, and there's nobody aboard who can check them.`;
  }

  if (state.flags.hydro === "full") {
    base += `\n\nThe trays in hydroponics are coming up green again. People stop at the bay on their way to somewhere else, and stand there.`;
    if (isAlive("amara")) base += ` Amara isn't sleeping much. She's talking a lot.`;
  } else if (state.flags.hydro === "minimal") {
    base += `\n\nThere isn't much left alive in hydroponics, and what there is doesn't look well. The bay smells of wet cardboard.`;
    if (isAlive("amara")) base += ` Amara works without singing.`;
  }

  if (state.flags.power === "cut") {
    base += `\n\nHalf the ship's still dark. People keep to the half with the lights on, and sit closer together than they need to.`;
  } else if (state.flags.power === "burn") {
    if (isAlive("mira")) base += `\n\nEverything's still running. Mira has told you what that cost. She doesn't expect to get the main drive back to full power now, and she has taken it off her list.`;
    else base += `\n\nEverything's still running. Nobody expects to get the main drive back to full power now. It has been taken off the list.`;
  }

  if (state.flags.planet === "committed") {
    base += `\n\nYou're still on course for the planet with no sun. It's fourteen months. Nobody talks about turning back, and nobody talks about getting there.`;
  } else {
    base += `\n\nYou still haven't said where the ship's going. Nobody has brought it up. They leave a little gap in the conversation, where it would go.`;
  }

  // v0.08 delayed personal echoes
  if (hasMark("sela", "spoken") && isAlive("sela")) {
    base += `\n\nSela has painted another yellow circle, five paces on from the last one. It's the same size, and the edge is better. Nobody has asked her how many there are going to be.`;
  }
  if (hasMark("mira", "drive_first") && isAlive("mira")) {
    base += `\n\nMira has started to leave you notes on the engineering hatch. They don't ask for anything. They say things like PUMP 2 IS LOUDER THAN PUMP 1, and the time.`;
  }
  if (hasMark("amara", "plants_matter") && isAlive("amara")) {
    base += `\n\nAmara has left another leaf on the table in the common area. It's going brown already. Nobody likes to throw it away.`;
  }
  if (state.deathCause.rourke) {
    base += `\n\nSomebody has moved Rourke to a colder part of the ship.`;
  }
  return base;
}

// SUN-LESS-SLOG-01: in a run that draws its emergencies this screen has one button, so it's two taps: how the crew is, and the two
// paragraphs that matter most. What is found here (the hole in the power log) goes first, then what the drive cost, then what the emergencies left behind,
// then what has become of the last orders. Everything else is still told in the undrawn run, and in the scenes that use it.
const DAYS_FIRST = [/hole in the power log/, /drive back to full power|off her list|FOR OTHER THINGS|about the drive/, /blanket|beans|certificates|The doors open when|chip marks|WARM|birthday again|has said its name|sing over their work|one low note/, /your own voice comes out/,
  /locked cabinet|were where they|are where they were|galley shelf now/, /Lena.s? coat|pocket of Lena|underside of/];
function daysToTwoTaps(text) {
  const all = text.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  if (!eventOrderDrawn("act1") || all.length < 4) return all.join("\n\n");
  const rank = p => { const at = DAYS_FIRST.findIndex(what => what.test(p)); return /only the hull|metal, getting cold/.test(p) ? 99 : at < 0 ? DAYS_FIRST.length : at; };
  const room = ["sleep", "count"].includes(state.flags.priority) ? 1 : 2; // those two orders have a line of their own here (src/other-orders.js)
  return [all[0], ...all.slice(1).sort((a, b) => rank(a) - rank(b)).slice(0, room).sort((a, b) => a.length - b.length)].join("\n\n"); // the short one goes beside the first
}

// SUN-GRIPPING-ALARMS-01: why the alarm was late or the ring was dark, when it was one of the early orders. One line at most,
// and only where the coolant hasn't said it already. Text only.
function ringWhyText(sung, dark) {
  const f = state.flags;
  return f.coolant ? `` : f.hum === "kept" ? ` ${sung}` : f.power === "cut" ? ` ${dark}` : ``;
}

registerScenes({


  time_pass: {
    onEnter: (entry = {}) => { if (!entry.resume) drawSecret(); }, // SUN-CREW-SECRET-01 (L-067)
    get text() {
      let base = toldOtherwise("time_pass") || daysPassText(); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04

      // SUN-DIET-TRIMS-01: the remembered-choice lines below open their own paragraph; the alarm closes the scene.
      base += `\n\n`;
      if (isAlive("mira") && state.flags.power === "risk") {
        base += ` The grid that Mira wasn't sure about is still holding. She hasn't said anything. She has stopped sleeping next to it.`;
      }
      if (storesPassedText()) base += `\n\n${storesPassedText()}\n\n`; // SUN-WEAK-SCENES-01
      else if (state.flags.stores === "seize") {
        if (isAlive("elias")) base += ` What was taken out of people's lockers is in a cabinet, with a lock on it. Elias checks the lock twice a day.`;
        else base += ` What was taken out of people's lockers is in a cabinet, with a lock on it. Somebody still checks the lock twice a day.`;
      } else if (state.flags.stores === "ignore") {
        base += ` Somewhere aboard there are still a few private lockers with food in them. Everybody knows whose.`;
      }
      if (state.flags.ship_memory === "open_wound") {
        base += ` Deck 4's soft seal is on the list every morning, and somebody always reads it out.`;
      } else if (state.flags.ship_memory === "jury_rig") {
        base += ` The seal on Deck 4 is holding. Mira has labeled it TEMPORARY, and underlined it.`;
      }

      base += earlyEventsText(); // SUN-EARLY-EVENTS-01
      base += wakeupDaysLine(); // SUN-WAKE-UP-CALL-01
      base += livesEarlyLine(); // SUN-CREW-LIVES-01
      base += secretLogText(); // SUN-CREW-SECRET-01: the first clue
      return `${daysToTwoTaps(base)}\n\nThen the alarm sounds.`;
    },
    choices: [
      { text: "Answer the alarm.", next: "crisis" }
    ]
  },
  // PRE: from time_pass | WRITES: choice flags/effects/affinity only; nothing on entry
  // DEATH: none here (vent kills on its own entry) | DEAD SPEECH/APPEARANCE: trapped names, Elias/Lena/Tomas lines
  //   and the SUN-PROMISE-AT-STAKE-01 intercom lines are isAlive-gated
  // IMAGE: images/mira_warped_hatch.jpg while Mira is alive, via the engine's crisis guards
  crisis: {
    get text() {
      const told = toldOtherwise("crisis"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return saysNoLanding(told);
      // 0.22.0: Jiro/Tomas may still be missing; name only the living trapped
      const trapped = [];
      if (isAlive("amara")) trapped.push("Amara Vale");
      if (isAlive("jiro")) trapped.push("Jiro Okada");
      if (isAlive("sela")) trapped.push("Sela");
      const countWord = ["No", "One", "Two", "Three"][trapped.length];
      const f = state.flags, mira = isAlive("mira"), elias = isAlive("elias");
      let t = `It isn't a loud alarm. Life support has gone on the lower habitation ring, and the CO₂ is climbing. ${countWord} ${trapped.length === 1 ? "person is" : "people are"} shut in behind a bulkhead that has bent: ${inWords(trapped)}. Their bad air is leaking out round it, into the rest of the ship.${ringBothInside() ? ` Amara was on shift. Sela had only taken her a cup of tea.` : ``}`;
      const why = `${{
        loop: ` The loop that got the coolant is holding. Nothing else down there is.`,
        medical: ` The secondary loop went first. The coolant that it needed is in Lena's sterile field.`,
        split: ` The secondary loop went first. It was running on half a tank.`
      }[f.coolant] || ``}${ringWhyText(`It had been off for some time before anybody knew. You'd let the long duct sing, and you can't hear anything behind it.`, `It's dark in there, too. That was one of the lamps that you had cut.`)}${f.priority === "ration" ? ` Everybody has been on short rations for two days, and so have they. They haven't got as much to last on.` : ``}`.trim();
      if (why) t += `\n\n${why}`;
      if (torchInside()) t += `\n\nMira: I can vent the section, and nobody out here gets hurt. I can't cut them out. My torch is in there with them. Sela took it this morning, to open a tin of paint.`; // SUN-OTHER-SIDE-01
      else if (mira) t += f.priority === "repairs" ? `\n\nMira: We did those seals early, and that gives us a few minutes. I can vent the section, or I can try to cut them out. The cut isn't as likely to spread as it would have been.`
        : `\n\nMira: I can vent the section, and nobody out here gets hurt. Or I can try to cut them out. A cut can run. If it runs, it comes through here, and we lose more than ${countWord.toLowerCase()}.`;
      if (elias) t += f.elias_power === "high" ? `\n\nElias: Vent it. It takes me nine seconds.`
        : f.elias_power === "limited" ? `\n\nElias: Vent it. I'm waiting on your order.` : `\n\nElias: Vent it. Quickly.`;
      if (isAlive("lena") && isAlive("sela")) t += `\n\nSomebody's knocking on the metal, from the inside. It's three knocks, and a gap, and three more.\n\nLena: That'll be Sela. ${f.lena_authority === false ? `Do you need it in writing?` : elias ? `Say it again, Elias. Look at me this time.` : ``}`.trimEnd();
      // SUN-PROMISE-AT-STAKE-01 (decision 27a): venting here kills the holder, so the promise is never
      // resolved here; a living holder behind the bulkhead alludes to it instead (never quotes it).
      // This scene renders once per run, so no one-shot flag. WRITES: none.
      if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara: You told me you'd never open that valve on the living, love. Well, I'm living.`;
      if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela: Commander. I can hear that you are all afraid out there. You said that you would not let them have me.`;
      if (isAlive("tomas")) t += `\n\nTomas looks at you, and at nobody else.`;
      if (torchInside()) return saysNoLanding(`${t}\n\nMira: Sela could cut from that side, if she had longer. I can give them our air, and then we're the ones who are short.\n\nMira: They've got less than four minutes. Vent it, go in, or give them our air?`);
      return saysNoLanding(`${t}\n\n${mira ? `Mira: ` : ``}${mira ? `We've` : `You've`} got less than four minutes. Vent it, or go and get them?`);
    },
    get choices() { return [
      torchInside() ? { text: "Give them our air. Sela can cut her own way out.", next: "other_side", effects: { supplies: -8, cohesion: 8 }, flag: { crisis: "lent" }, lean: { living: 5 }, affinity: { amara: 10, sela: 10, elias: -4 } }
        : { text: "Cut the door open, and get them out.", next: "cut_out", effects: { integrity: -14, cohesion: 12 }, flag: { crisis: "cut" }, lean: { living: 5 }, affinity: { amara: 10, sela: 10, elias: -6 } },
      { text: "Let the air out. They die, and we can never land.", next: "vent", effects: { integrity: 5, cohesion: -18 }, flag: { crisis: "vent" }, lean: { future: 5 }, affinity: { elias: 10, lena: -15, tomas: -12 } },
      { text: "Go in yourself, and get them out. There's a service hatch at the back.", next: "self_risk", effects: { integrity: -7, cohesion: 8, supplies: -4 }, flag: { crisis: "self" }, lean: { living: 3 }, affinity: { mira: 6, lena: 8 } },
      ...ringChannelChoice() // SUN-RING-VOICES-01, src/scenes-107.js
    ]; }
  },
});
// SUN-SAY-NO-LANDING-01: after this order nobody answers fast enough to land the ship (landfallObstacle, "vent"). It's said before the order, in front of the question.
function saysNoLanding(text) {
  // Each telling in its own words: with Mira, and without her.
  const [hers, plain] = inTelling(
    [`Mira: If we vent it, we can never land this ship. Landing takes six people who do what you say the second you say it. After that, they won't.`,
      `If you vent it, you can never land this ship. Landing takes six people who do what you say the second you say it. After that, they won't.`],
    [`Mira: You should know what else goes. To set her down, I need six of us answering at once. Nobody answers at once to somebody who opened that valve. We'd never land.`,
      `Something else goes with them. To set her down takes six people answering at once. Nobody answers at once to somebody who opened that valve. You'd never land.`],
    [`Mira: There's something else. Six people have to jump when you speak, or nobody puts us down on a planet. If you do this, the rest won't jump. So that's no landing, ever.`,
      `And it's the end of any landing. Six people have to jump when you speak, or nobody puts a ship down on a planet. If you do this, the rest won't jump.`]);
  const line = isAlive("mira") ? hers : plain, at = text.lastIndexOf("\n\n");
  return `${text.slice(0, at)}\n\n${line}${text.slice(at)}`;
}
