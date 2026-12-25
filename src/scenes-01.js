// Sunsplitter — scenes-01.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: time_pass + crisis
// Strict scene shape only: text | choices | onEnter | image
// time_pass, the first telling: the days, and what your orders have made of them. The second is in src/second-telling.js.
function daysPassText() {
  let base = `Days pass. Or what pass for days on a ship with no sun.${{
    together: ` People have started eating at the same hour, though nobody told them to.`,
    hard: ` Shifts start on the mark. Nobody sits on at the table afterward.${state.flags.rules === "please" ? " Somebody has gone over the PLEASE in ink." : ""}`,
    watch: ` Conversations stop a little before you arrive and start again a little after.`
  }[state.flags.leadership] || ``}\n\nThe hull produces a recurring metallic knock that people initially mistake for another person moving in the dark sections.`;

  if (state.flags.priority === "repairs") {
    if (isAlive("mira")) base += `\n\nMira's early work on the seals pays off in small ways.`;
    else base += `\n\nMira's early seal work pays off in small ways. Engineering stays occupied even without her.`;
  } else if (state.flags.priority === "ration") {
    base += `\n\nThe rationing is working.`;
    if (isAlive("sela")) base += ` Sela has stopped asking for more paste.`;
    if (isAlive("amara")) base += ` Amara has started weighing every tray twice.`;
  } else if (state.flags.priority === "planet") {
    if (isAlive("jiro") && isAlive("sela")) base += `\n\nJiro spends hours with the planetary data. He has begun teaching Sela the orbital mechanics of a world without a star. She listens as if the numbers might become a sky.`;
    else if (isAlive("jiro")) base += `\n\nJiro spends hours with the planetary data. The orbital mechanics of a world without a star fill the quiet cycles.`;
    else base += `\n\nThe planetary data keeps updating. Someone still reads the orbital mechanics of a world without a star.`;
  }

  if (state.flags.hydro === "full") {
    base += `\n\nThe hydroponics trays have begun to green again. People stop by the bay just to look at something living.`;
    if (isAlive("amara")) base += ` Amara sleeps less and talks more.`;
  } else if (state.flags.hydro === "minimal") {
    base += `\n\nThe remaining plants are barely surviving. The bay smells of damp failure.`;
    if (isAlive("amara")) base += ` Amara works in silence.`;
  }

  if (state.flags.power === "cut") {
    base += `\n\nLarge sections of the ship remain dark. People stay closer together in the lit areas.`;
  } else if (state.flags.power === "burn") {
    if (isAlive("mira")) base += `\n\nSystems remain online, but Mira has already written off any realistic chance of restoring full drive power without a miracle.`;
    else base += `\n\nSystems remain online, but any realistic chance of restoring full drive power has already been written off.`;
  }

  if (state.flags.planet === "committed") {
    base += `\n\nThe course remains locked on the rogue planet. Fourteen months. No one speaks of turning back, but no one speaks of arrival either.`;
  } else {
    base += `\n\nYou still have no destination. Purpose is a resource you have not yet spent.`;
  }

  // v0.08 delayed personal echoes
  if (hasMark("sela", "spoken") && isAlive("sela")) {
    base += `\n\nSela has fixed a second yellow circle beside the first — same diameter, cleaner line. No one has taken either down.`;
  }
  if (hasMark("mira", "drive_first") && isAlive("mira")) {
    base += `\n\nMira has begun leaving short technical notes for you on the engineering hatch. They are not requests. They are facts she wants on the record.`;
  }
  if (hasMark("amara", "plants_matter") && isAlive("amara")) {
    base += `\n\nAmara left a second leaf on the common-area table. It is already browning. No one has thrown it away.`;
  }
  if (state.deathCause.rourke) {
    base += `\n\nSomeone has moved Rourke's body bag to a colder section.`;
  }
  return base;
}

registerScenes({


  time_pass: {
    onEnter: (entry = {}) => { if (!entry.resume) drawSecret(); }, // SUN-CREW-SECRET-01 (L-067)
    get text() {
      let base = toldOtherwise("time_pass") || daysPassText(); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04

      // SUN-DIET-TRIMS-01: the remembered-choice lines below open their own paragraph; the alarm closes the scene.
      base += `\n\n`;
      if (isAlive("mira") && state.flags.power === "risk") {
        base += ` Mira's risky grid still holds. Competence without applause.`;
      }
      if (storesPassedText()) base += `\n\n${storesPassedText()}\n\n`; // SUN-WEAK-SCENES-01
      else if (state.flags.stores === "seize") {
        if (isAlive("elias")) base += ` The seized private stores sit in a locked cabinet Elias checks twice a cycle.`;
        else base += ` The seized private stores sit in a locked cabinet someone still checks twice a cycle.`;
      } else if (state.flags.stores === "ignore") {
        base += ` Somewhere, small private stores remain. The ship has not forgotten the exception.`;
      }
      if (state.flags.ship_memory === "open_wound") {
        base += ` Deck 4's soft seal still appears on every status walk-through. Someone always notices.`;
      } else if (state.flags.ship_memory === "jury_rig") {
        base += ` The jury-rigged Deck 4 seal holds for now. Mira's notes call it provisional.`;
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
  // IMAGE: REUSE images/crisis.jpg via the engine's crisis guards; no new art request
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
      let t = `The alarm is not loud. It does not need to be.\n\nLife support on the lower habitation ring is failing. CO₂ climbing.${{
        loop: ` The secondary loop is holding. It is the only thing down there that is.`,
        medical: ` The secondary loop tripped first. The coolant that would have held it is in Lena's sterile field.`,
        split: ` The secondary loop tripped first, on half a tank.`
      }[state.flags.coolant] || ``} ${countWord} ${trapped.length === 1 ? "person is" : "people are"} trapped behind a warped bulkhead: ${trapped.join(", ")}.\n\n${isAlive("mira") ? "Mira is already at the panel." : ""}`;

      if (isAlive("mira") && state.flags.priority === "repairs") {
        t += `\n\n"The seals we reinforced earlier are buying us minutes. I can try to cut them out. The risk of cascade is lower than it would have been."`;
      } else if (isAlive("mira")) {
        t += `\n\n"I can vent the section, and everyone outside it lives. Or I can try to cut them out. A cut can run. If it runs, we lose more than ${countWord.toLowerCase()}."`;
      }

      if (state.flags.priority === "ration") {
        t += `\n\nThe trapped have been on short rations for two days. They have less in them than they should, and they will not last as long.`;
      }

      if (isAlive("elias")) t += state.flags.elias_power === "high"
        ? `\n\nElias: "Vent it. Now. I can have the section sealed before you finish the sentence."\n\n`
        : state.flags.elias_power === "limited"
          ? `\n\nElias, with his hands well clear of the panel: "Vent it. Now. I'm waiting on your order."\n\n`
          : `\n\nElias: "Vent it. Now."\n\n`;
      if (isAlive("lena") && isAlive("sela")) t += state.flags.lena_authority === false
        ? `Lena: "Sela is in there. Do you need that in writing?"\n\n`
        : `Lena: "Sela is in there."\n\n`;
      // SUN-PROMISE-AT-STAKE-01 (decision 27a): venting here kills the holder, so the promise is never
      // resolved here; a living holder behind the bulkhead alludes to it instead (never quotes it).
      // This scene renders once per run, so no one-shot flag. WRITES: none.
      if (isAlive("amara") && state.promises.amara === "made") {
        t += `Amara, on the intercom, dry even now: "I'm not calling anything in, love. Both books are open at this page. Write in the one you meant."\n\n`;
      }
      if (isAlive("sela") && state.promises.sela === "made") {
        t += `Sela, on the intercom, each word complete: "Commander. The fear on your side of the bulkhead has found its nearest shape. Your sentence is still with the seeds."\n\n`;
      }
      if (isAlive("tomas")) t += `Tomas looks only at you.\n\n`;
      t += `You have less than four minutes.`;
      return t;
    },
    get choices() { return [
      { text: "Cut them out. We do not leave people behind a wall.", next: "cut_out", effects: { integrity: -14, cohesion: 12 }, flag: { crisis: "cut" }, lean: { living: 5 }, affinity: { amara: 10, sela: 10, elias: -6 } },
      { text: "Vent the section. Protect the ship and the majority.", next: "vent", effects: { integrity: 5, cohesion: -18 }, flag: { crisis: "vent" }, lean: { future: 5 }, affinity: { elias: 10, lena: -15, tomas: -12 } },
      { text: "Go yourself. Buy time with your own body.", next: "self_risk", effects: { integrity: -7, cohesion: 8, supplies: -4 }, flag: { crisis: "self" }, lean: { living: 3 }, affinity: { mira: 6, lena: 8 } },
      ...ringChannelChoice() // SUN-RING-VOICES-01, src/scenes-107.js
    ]; }
  },
});
