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
    image: "images/corridor_pressure_3.jpg",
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
          ? `"That makes four times out of margin," Jiro says over the panel channel. "Last time Lena covered the difference. Take the reading, Commander. Don't be nice to it."`
          : `"I've run out of margin twice before," Jiro says over the panel channel. "Take the reading, Commander. Don't round it kindly."`)
        : (state.promises.lena === "kept" ? `"The last time, it was Lena who went without," says Vess, as if she were reading it out to you. "On Dawnbreak it was the youngest. I'm only mentioning it. The needle's at point nine."` : `"Dawnbreak protocol for ${heat ? "a hot section" : "shared air"} was: youngest yields," says Vess, as if she were reading it out to you. "I'm only mentioning it. The needle's at point nine."`);
      return `${heat
        ? `The heat is not finished. The last of it has gone down to the dead end of the service run, and the ship has already worked out what to do about it. It's going to open that end to space. It has put up a button, so that you can say yes.

${name} is in there. Somebody had to read the needles by hand.`
        : `The biofilm is not finished. There's one more pocket of it, down at the dead end of the service run, and the ship has already worked out what to do about it. It's going to open that end to space. It has put up a button, so that you can say yes.

${name} is in there. Somebody had to read the needles by hand.`}

${line}

Amara has got to the panel before you. She has her hand flat on the wall next to the valve, and not on it. ${heat
        ? `"It says that there's one body in there, and too much heat," she says. "It hasn't said whose body. It wouldn't see why you'd ask."`
        : `"It says that there's one body in there, and bad air," she says. "It hasn't said whose body. It wouldn't see why you'd ask."`}${state.romance.amara && state.flags.amara_vent_delayed ? `

She doesn't look at you for the next bit, and she says it low. "You held a vent for me once, and you put your name up on the board for it. That was roots, love. This is somebody."` : ""}`;
    },
    get choices() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "them";
      return [
        { text: `Hold the vent. Cut ${name} out by hand.`,
          next: "prom_vent_keep",
          effects: { integrity: -2 },
          remember: `You kept the promise to Amara. ${name} came out of the pocket breathing.` },
        { text: `Vent the pocket now. ${name} dies in it.`,
          next: "prom_vent_break",
          ...(state.promises.amara === "made" && v ? leavingCosts() : {}), // SUN-LEFT-WEIGHT-01
          remember: `You broke the promise to Amara. ${name} was vented breathing.` }
      ];
    }
  },

  // PRE: from prom_vent choice 1 | WRITES: onEnter promises.amara="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_vent_keep: {
    get image() { return isAlive("amara") ? "images/prom_vent_keep.jpg" : "images/corridor_pressure_3.jpg"; },
    onEnter: () => {
      if (state.promises.amara === "made") state.promises.amara = "kept";
    },
    get text() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "The reader";
      // SUN-PROMISE-CUSTODY-AMARA-01: on Custody the reader comes out of trapped heat, not the biofilm.
      let t = state.crisisPath === "custody"
        ? `It takes most of a watch to cut through from the other side, and you do some of it yourself. It takes a piece out of the hull that you could have done with. ${name} comes out heat-sick, breathing, and has to be carried the last three meters.

The heat gets back into everything else. The needle goes down to about where it was yesterday.`
        : `It takes most of a watch to cut through from the other side, and you do some of it yourself. It takes a piece out of the hull that you could have done with. ${name} comes out coughing, breathing, and has to be carried the last three meters.

The bad air gets back into everything else. The needle goes down to about where it was yesterday.`;
      if (isAlive("amara")) {
        t += `\n\nAmara takes the order off the ship's list herself, and looks twice to be sure that it has gone. Then she has to sit down on the deck for a minute. "Don't mind me, love," she says. "I'd my other hand all ready to hit you."`;
      }
      return t;
    },
    choices: [ { text: "Put down what it cost.", next: "prom_deck4" } ]
  },

  // PRE: from prom_vent choice 2 | WRITES: onEnter kill(victim) + promises.amara="broken" (idempotent) | DEATH: victim dies onEnter | IMG: reuse
  prom_vent_break: {
    image: "images/corridor_pressure_3.jpg",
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
        t += `\n\nAmara takes her hand away from the wall.

Amara: You said: I will not vent anyone who is still breathing.

She gets out her book, and puts all of it down, with the time, and who. "The next time you say 'living' to me, I'll show you that page," she says. For the rest of the day, whenever you come into a room, she finds that she's needed in another one.`;
      }
      if (v && crew[v]) t += `\n\nSomebody had already laid ${name}'s place for supper. It stays laid. ${nearlyAlone() ? "You eat standing up." : "People move their chairs in a little, away from yours."}`;
      return t;
    },
    get choices() { return [ { text: isAlive("amara") ? "Let Amara keep the page." : "Go on.", next: "prom_deck4" } ]; }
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
    text: () => `The ship has been trying to finish a sentence since before you woke up. At three in the morning it gets to the end.

It's what Deck Four heard on the last day, from the tube. There's a crew list, with berths, and half a minute of sound. It's people getting other people into a line, quite calmly. In front of them there's a door. IS THE DOORWAY CLEAR? it says. It waits, and then it asks again. After that there's only a tone.

You're the only one who has it. There's a small light on the panel, to tell you that nobody else has listened to it yet.`,
    choices: [
      { text: "Take it to Elias first. Whole.",
        next: "prom_deck4_keep",
        effects: { cohesion: -2 },
        remember: "You brought the Deck Four record to Elias first, whole." },
      { text: "Let everybody read it. Take out the worst of it first.",
        next: "prom_deck4_break",
        flag: { prom_deck4_edited: true },
        remember: "You released the Deck Four record edited." },
      { text: "Leave it there, and tell nobody.",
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
      return `Elias stands up to listen to it. He puts his heels together. When it gets to the tone he lets that run too, for a few seconds, and then he turns it off.

"That's Reyes, talking," he says. "The others I only knew to nod to. I know what they're called now."

${nearlyAlone() ? "He plays it again in the empty mess, once," : "By second shift everybody has heard it. He plays it in the mess, once,"} as loud as it'll go, and he stands next to the speaker until it's over.

Elias: They'd got them in a line. They were doing it properly. That's the report.

${nearlyAlone() ? "Neither of you gets" : "Nobody gets"} much done that day.`;
    },
    get choices() { return [ { text: "Let it be a quiet day.", next: state.crisisPath == null ? "act3_lethal_elias_order" : "prom_line" } ]; }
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
        return `You tidy it up before you let it out. There are the names, and the list, and the calm people. You leave out the door, and the tone.

Elias plays it three times. He has spent his life standing next to doors. "There was a door," he says.

"You said: if Deck Four comes back, I hear it from you first." He hands you the slate. "I was first," says Elias. "I was the first to hear the wrong one."`;
      }
      const vessLine = isAlive("vess")
        ? `Nobody finds it for two weeks. Then Vess goes through the old channels, because she can't leave one open without listening to it, and there it is. She sends it to everybody. It's what she'd have wanted for hers.`
        : `Nobody finds it for two weeks. Then the ship clears out its old messages, and plays them all, to see whether anybody wants one.`;
      return `You leave it where it is, and the small light stays on. ${vessLine}

Elias is in the mess when it plays. He hears it standing up, holding a tray${nearlyAlone() ? "" : ", with everybody else"}.

Elias: You said: if Deck Four comes back, I hear it from you first. I heard it from the wall.

He isn't loud about it.`;
    },
    get choices() { return [ { text: "Take it. He's right.", next: state.crisisPath == null ? "act3_lethal_elias_order" : "prom_line" } ]; }
  },

  // PRE: promises.lena made && isAlive(lena) && ladder(mira-if-severed→jiro→vess) | WRITES: onEnter prom_line_other (deterministic recompute) | DEATH: none here | IMG: reuse
});
