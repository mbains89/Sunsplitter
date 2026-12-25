// Sunsplitter — scenes-45.js
// 0.28.1c size hygiene. Pure mechanical. promises: vent + deck4
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // SUN-PROMISE-CUSTODY-AMARA-01 (decision 27, Hex design A step 6): the service-pocket test runs on both
  // crisis paths, from breath_after and from custody_after. On Custody the pocket holds trapped heat from
  // the thermal spine instead of the biofilm; the service run, the reader, the choices and the outcomes
  // are the same, so What Remains, the epilogue and the death cause read true on either path.
  // PRE: crisisPath breath|custody && promises.amara made && isAlive(amara) && reader (jiro, else vess) alive
  // WRITES: onEnter prom_line_other | DEATH: none here (the break kills the reader, never Amara) | IMG: reuse
  prom_vent: {
    image: "images/corridor_variant.jpg",
    onEnter: () => {
      if (!["breath", "custody"].includes(state.crisisPath) || state.promises.amara !== "made" || !isAlive("amara")) return "prom_deck4";
      const v = ["jiro", "vess"].find(k => isAlive(k));
      if (!v) return "prom_deck4";
      state.flags.prom_line_other = v;
    },
    get text() {
      const v = state.flags.prom_line_other;
      const heat = state.crisisPath === "custody";
      if (!v || !crew[v] || !isAlive(v)) return heat ? `The service run reads clear. The spine holds.` : `The service run reads clear. The loop holds.`;
      const name = crew[v].first;
      // SUN-PROMISE-FORWARD-01 (Myth read): prom_line now runs first, so after a kept shared line Jiro
      // has already said his "twice before" line once; he counts on instead of repeating it.
      const line = v === "jiro"
        ? (state.promises.lena === "kept"
          ? `"That makes four times out of margin," Jiro says over the panel channel, even now. "Last time Lena covered the difference. Take the reading, Commander. Same rule: no kind numbers."`
          : `"I've run out of margin twice before," Jiro says over the panel channel, even now. "Take the reading, Commander. Don't round it kindly."`)
        : `"Dawnbreak protocol for ${heat ? "a hot section" : "shared air"} was: youngest yields," Vess says, log-flat. "I never got to yield. Filed, in case it matters now."`;
      return `${heat
        ? `The heat is not finished. The last of it has pooled in the dead-end service run beside the thermal spine, and the spine's answer is already queued: vent the pocket, keep the margin it just paid for.

${name} is inside it, taking the manual readings the cooled spine still cannot.`
        : `The biofilm is not finished. Its last pocket re-blooms in the dead-end service run behind the scrubber manifold, and the loop's answer is already queued: vent the pocket, keep the margin it just paid for.

${name} is inside it, taking the manual readings the rebuilt loop still cannot.`}

${line}

Amara is at the panel with her hand flat beside the vent control, not on it. ${heat
        ? `"The pocket reads one body and too much heat," she says. "The spine reads margin. Somebody here keeps the other book."`
        : `"The pocket reads one body and bad air," she says. "The loop reads margin. Somebody here keeps the other book."`}${state.romance.amara && state.flags.amara_vent_delayed ? `

She doesn't look at you when she adds, lower: "You held a vent on my asking once and put your name on the board for it. Roots, that was. This is a reader. Don't mix the books, love."` : ""}`;
    },
    get choices() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "them";
      return [
        { text: `Hold the vent. Cut ${name} out by hand.`,
          next: "prom_vent_keep",
          effects: { integrity: -2 },
          remember: `You kept the promise to Amara. ${name} came out of the pocket breathing.` },
        { text: "Vent the pocket now. The margin holds.",
          next: "prom_vent_break",
          ...(state.promises.amara === "made" && v ? leavingCosts() : {}), // SUN-LEFT-WEIGHT-01
          remember: `You broke the promise to Amara. ${name} was vented breathing.` }
      ];
    }
  },

  // PRE: from prom_vent choice 1 | WRITES: onEnter promises.amara="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_vent_keep: {
    image: "images/corridor_variant.jpg",
    onEnter: () => {
      if (state.promises.amara === "made") state.promises.amara = "kept";
    },
    get text() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "The reader";
      // SUN-PROMISE-CUSTODY-AMARA-01: on Custody the reader comes out of trapped heat, not the biofilm.
      let t = state.crisisPath === "custody"
        ? `The cut takes most of a watch and a hull rating you did not have to spare. ${name} comes out heat-sick, breathing, carried the last three meters.

The pocket's heat bleeds back into the margin it was going to buy. The boards show it without comment.`
        : `The cut takes most of a watch and a hull rating you did not have to spare. ${name} comes out coughing, breathing, carried the last three meters.

The pocket re-fouls the margin it was going to buy. The boards show it without comment.`;
      if (isAlive("amara")) {
        t += `\n\nAmara closes the vent queue herself, every field, exact. "Balanced," she says. "The beds stay in the fight. So do I."`;
      }
      return t;
    },
    choices: [ { text: "Log the cost. Continue.", next: "prom_deck4" } ]
  },

  // PRE: from prom_vent choice 2 | WRITES: onEnter kill(victim) + promises.amara="broken" (idempotent) | DEATH: victim dies onEnter | IMG: reuse
  prom_vent_break: {
    image: "images/corridor_variant.jpg",
    onEnter: () => {
      if (state.promises.amara === "made") {
        state.promises.amara = "broken";
        if (state.flags.prom_line_other) {
          kill(state.flags.prom_line_other, VENTED_CAUSE);
        }
      }
    },
    get text() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "The suit tag";
      // SUN-SECOND-READING-01: told as somebody dying, like the other deaths. It was two lines about a suit tag.
      const own = {
        jiro: `You turn the vent valve yourself. It's a quarter turn, and it's stiff.

"That's changed," says Jiro, over the panel channel. He's only reading you the needle. "That's fast." Then there's a gap, and you can hear him working out why it would be. "Oh," he says. "All right. Point four. Point three."

You wait for the next one, with the pen on the paper. Up on the board, the margin is the best that anybody has seen it all week.`,
        vess: `You turn the vent valve yourself. It's a quarter turn, and it's stiff.

"Pressure's going," says Vess, over the panel channel, as though she were reading it off somebody else's board. Then she stops. "That's you," she says. It isn't quite a question. "All right. On Dawnbreak it was youngest yields."

She doesn't close the channel. She kept one open for six years, in case anybody came. The margin holds, and the channel goes on being open, and there's nobody on it.`
      };
      let t = own[v] || `The pocket vents. The margin holds.\n\n${name}'s suit tag stops before the pressure does.`;
      if (isAlive("amara")) {
        t += `\n\nAmara takes her hand off the panel like it burned her.

"You said: I will not vent anyone who is still breathing."

She logs the vent herself, every field, exact. "The next time you say 'living' to me, I'll show you that page." She does not stay near you after.`;
      }
      if (v && crew[v]) t += `\n\nSomebody had already laid ${name}'s place for supper. It stays laid. People move their chairs in a little, away from yours.`;
      return t;
    },
    choices: [ { text: "Close the log. Continue.", next: "prom_deck4" } ]
  },

  // PRE: promises.elias made && isAlive(elias); any ship_memory (SUN-PROMISE-FORWARD-01, decision 27b dropped
  // the proper_seal gate). Pre-crisis it runs from act3_lethal_elias_order and its outcomes return there;
  // post-crisis it stays in the ladder before prom_line. | WRITES: none | DEATH: none | IMG: reuse
  prom_deck4: {
    image: "images/bulkhead.jpg",
    onEnter: () => {
      if (state.promises.elias !== "made" || !isAlive("elias")) {
        return state.crisisPath == null ? "act3_lethal_elias_order" : "prom_line";
      }
    },
    text: () => `The ship finishes a sentence it started before you were awake.

Deck Four's record comes back at 0300, unasked: a manifest header, names with berth codes, and half a minute of audio. People organizing, calm. A door query repeating like a metronome. Then carrier tone.

The reconstruction flags itself complete and sits in the buffer, unread by anyone. For now.`,
    choices: [
      { text: "Take it to Elias first. Whole.",
        next: "prom_deck4_keep",
        effects: { cohesion: -2 },
        remember: "You brought the Deck Four record to Elias first, whole." },
      { text: "Release it to the general log. After review.",
        next: "prom_deck4_break",
        flag: { prom_deck4_edited: true },
        remember: "You released the Deck Four record edited." },
      { text: "Bury it in the buffer.",
        next: "prom_deck4_break",
        flag: { prom_deck4_buried: true },
        remember: "You buried the Deck Four record." }
    ]
  },

  // PRE: from prom_deck4 choice 1 | WRITES: onEnter promises.elias="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_deck4_keep: {
    image: "images/observation.jpg",
    onEnter: () => {
      if (state.promises.elias === "made") state.promises.elias = "kept";
    },
    get text() {
      if (!isAlive("elias")) return `The record waits in an empty security queue.`;
      return `Elias listens to the whole of it standing, at parade rest, like the audio outranks him. When the carrier tone comes he lets it run nine seconds before he cuts it.

"Reyes. The rest I knew by corridor, not by name. Now I know them by name."

By second shift the whole ship has heard it. He played it in the mess, once, at full volume, and stood by the speaker while it ran. "They were organized," he tells the room. "To the end. That's the report."

Nobody works well that day.`;
    },
    get choices() { return [ { text: "Let the ship carry it. Continue.", next: state.crisisPath == null ? "act3_lethal_elias_order" : "prom_line" } ]; }
  },

  // PRE: from prom_deck4 choices 2/3 | WRITES: onEnter promises.elias="broken" (idempotent) | DEATH: none | IMG: reuse
  prom_deck4_break: {
    image: "images/bulkhead.jpg",
    onEnter: () => {
      if (state.promises.elias === "made") state.promises.elias = "broken";
    },
    get text() {
      if (!isAlive("elias")) return `The record keeps its edit history. No one is left to read it.`;
      if (state.flags.prom_deck4_edited) {
        return `You release it curated: the names, the header, the calm. The door query and the carrier tone stay in the buffer.

Elias finds the seam by the third listen. He has spent his life on doors, and you cut a door out of the record.

"You said: if Deck Four comes back, I hear it from you first." He hands the slate back. "Amend the log. First to hear the edited version. Everything you touch comes back cleaner. That's the problem."`;
      }
      const vessLine = isAlive("vess")
        ? `Eleven days later Vess, sweeping stale channels, surfaces it in a routine pass and routes it wide before anyone can decide otherwise. She keeps her dead in order. She extends the courtesy.`
        : `Eleven days later a routine buffer purge routes it wide, unread and unclaimed.`;
      return `The buffer holds it. ${vessLine}

Elias hears the record standing in the mess with everyone else.

"You said: if Deck Four comes back, I hear it from you first." His voice stays at report volume. "I heard it from the wall."`;
    },
    get choices() { return [ { text: "Take the report. Continue.", next: state.crisisPath == null ? "act3_lethal_elias_order" : "prom_line" } ]; }
  },

  // PRE: promises.lena made && isAlive(lena) && ladder(mira-if-severed→jiro→vess) | WRITES: onEnter prom_line_other (deterministic recompute) | DEATH: none here | IMG: reuse
});
