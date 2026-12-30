// Sunsplitter — scenes-01.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: time_pass + crisis
// Strict scene shape only: text | choices | onEnter | image
// time_pass, the first telling: the days, and what your orders have made of them. The second is in src/tellings-1-first-orders.js.
function daysPassText() {
  let base = `The days go by. There isn't any sun, so you have to take the clock's word for it.${{
    together: ` People have started to turn up for meals at the same time. Nobody told them to.`,
    hard: ` Every shift starts on the minute. Nobody stays at the table afterward.${state.flags.rules === "please" ? " Somebody has gone over the PLEASE in ink." : ""}`,
    watch: ` People stop talking a little before you come in, and start again a little after you've gone.`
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
    base += `\n\nSela has painted another yellow circle, forty paces on from the last one. It's the same size, and the edge is better. Nobody has asked her how many there are going to be.`;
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
      base += `\n\nThen the alarm sounds.`;
      return base;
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
      if (told) return told;
      // 0.22.0: Jiro/Tomas may still be missing; name only the living trapped
      const trapped = [];
      if (isAlive("amara")) trapped.push("Amara Vale");
      if (isAlive("jiro")) trapped.push("Jiro Okada");
      if (isAlive("sela")) trapped.push("Sela");
      const countWord = ["No", "One", "Two", "Three"][trapped.length];
      let t = `It isn't a loud alarm. Everybody's on their feet before you've heard it properly.\n\nLife support has gone on the lower habitation ring, and the CO₂ is climbing.${{
        loop: ` The loop that got the coolant is holding. Nothing else down there is.`,
        medical: ` The secondary loop went first. The coolant that it needed is in Lena's sterile field.`,
        split: ` The secondary loop went first. It was running on half a tank.`
      }[state.flags.coolant] || ``}${ringWhyText(`It had been off for some time before anybody knew. You'd let the long duct sing, and you can't hear anything behind it.`, `It's dark in there, too. That was one of the lamps that you had cut.`)} ${countWord} ${trapped.length === 1 ? "person is" : "people are"} shut in behind a bulkhead that has bent: ${trapped.length > 1 ? `${trapped.slice(0, -1).join(", ")} and ${trapped.at(-1)}` : trapped.join("")}.${ringBothInside() ? ` Amara was on shift. Sela had only taken her a cup of tea.` : ``}\n\n${isAlive("mira") ? "Mira has got to the panel first." : ""}`;

      if (isAlive("mira") && state.flags.priority === "repairs") {
        t += `\n\n"We did those seals early," she says, "and that gives us a few minutes. I can try to cut them out. It isn't as likely to run as it would have been."`;
      } else if (isAlive("mira")) {
        t += `\n\n"I can vent the section, and nobody out here gets hurt," she says. "Or I can try to cut them out. A cut can run. If it runs, it comes through here, and we lose more than ${countWord.toLowerCase()}."`;
      }

      if (state.flags.priority === "ration") {
        t += `\n\nThey've been on short rations for two days, in there as well. They haven't got as much to last on.`;
      }

      if (isAlive("elias")) t += state.flags.elias_power === "high"
        ? `\n\n"Vent it," says Elias. He has moved everybody back from the door already. "It takes me nine seconds."\n\n`
        : state.flags.elias_power === "limited"
          ? `\n\n"Vent it," says Elias. He's standing well away from the panel. "I'm waiting on your order."\n\n`
          : `\n\n"Vent it," says Elias. "Quickly."\n\n`;
      if (isAlive("lena") && isAlive("sela")) t += state.flags.lena_authority === false
        ? `Somebody's knocking on the metal, from the inside. It's three knocks, and a gap, and three more.\n\n"That'll be Sela," says Lena. "Do you need it in writing?"\n\n`
        : `Somebody's knocking on the metal, from the inside. It's three knocks, and a gap, and three more.\n\n"That'll be Sela," says Lena.${isAlive("elias") ? ` "Say it again, Elias. Look at me this time."` : ``}\n\n`;
      // SUN-PROMISE-AT-STAKE-01 (decision 27a): venting here kills the holder, so the promise is never
      // resolved here; a living holder behind the bulkhead alludes to it instead (never quotes it).
      // This scene renders once per run, so no one-shot flag. WRITES: none.
      if (isAlive("amara") && state.promises.amara === "made") {
        t += `Amara, on the intercom, dry even now: "I'm not calling anything in, love. Both books are open at this page. Write in the one you meant."\n\n`;
      }
      if (isAlive("sela") && state.promises.sela === "made") {
        t += `Sela, on the intercom, each word complete: "Commander. The fear on your side of the bulkhead has found its nearest shape. Your sentence is still with the seeds."\n\n`;
      }
      if (isAlive("tomas")) t += `Tomas looks at you, and at nobody else.\n\n`;
      t += `You've got less than four minutes.`;
      return t;
    },
    get choices() { return [
      { text: "Cut them out. We do not leave people behind a wall.", next: "cut_out", effects: { integrity: -14, cohesion: 12 }, flag: { crisis: "cut" }, lean: { living: 5 }, affinity: { amara: 10, sela: 10, elias: -6 } },
      { text: "Vent the section. The rest of the ship lives.", next: "vent", effects: { integrity: 5, cohesion: -18 }, flag: { crisis: "vent" }, lean: { future: 5 }, affinity: { elias: 10, lena: -15, tomas: -12 } },
      { text: "Go yourself. Buy time with your own body.", next: "self_risk", effects: { integrity: -7, cohesion: 8, supplies: -4 }, flag: { crisis: "self" }, lean: { living: 3 }, affinity: { mira: 6, lena: 8 } },
      ...ringChannelChoice() // SUN-RING-VOICES-01, src/scenes-107.js
    ]; }
  },
});
