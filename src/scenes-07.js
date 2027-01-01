// Sunsplitter — scenes-07.js
// 0.29 Cascade Allusive: arc_future_3 change-order insertion
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════
  // SCENE_IDS: records_changeorders; records_changeorders_after (legacy save compatibility only)
  // VERSION: 0.29        TICKET: Cascade Allusive 2/6
  // PACKAGE: The Unsigned Pages
  // SPINE: adjacent after arc_future_3; exits to arc_future_4
  // PRECONDITIONS: isAlive("mira") && !state.flags.changeorders
  // STATE WRITES: choice sets state.flags.changeorders = "logged" | "buried";
  //   writes NOTHING else
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: both nodes redirect when !isAlive("mira")
  // IMAGE: REUSE images/cascade_records.jpg; NO ART_REQUEST
  // LANE RULE: never reference Jiro's contingency file here
  // LOCK: verify cascadeAndMirrorChecks requires three records_changeorders hosts.
  // ═════════════════════════════════

  arc_future_3: {
    onEnter: () => doctrinePackRedirect("future"),
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_future_3(); // SUN-SECOND-TELLING-03
      let t = `The cascade records were not supposed to open without a dual command key.\n\n`;
      if (isAlive("mira")) {
        t += `Mira finds a bypass in a maintenance layer. What comes up is not engineering data.\n\n`;
      } else {
        t += `A maintenance-layer bypass opens them anyway. What comes up is not engineering data.\n\n`;
      }
      t += `Boarding windows. Priority lists. Atmospheric collapse projections dated before the public alerts. The official story — hours, maybe two days — was the story given to the people on the pads. The people who wrote the manifests had longer.\n\n`;
      if (isAlive("jiro")) t += `Jiro reads without blinking. "They knew enough to choose who the ark was for. We weren't a rescue. We were a sample."\n\n`;
      if (isAlive("elias")) t += `Elias: Then the empty bunks weren't bad luck. Somebody counted them first.\n\n`;
      if (isAlive("lena")) t += `Lena's voice is flat. "They had the diagnosis, and they left us in the waiting room."\n\n`;
      t += `The vault is on the other side of that wall. You notice that none of you is looking at it.`;
      return t;
    },
    choices: [
      { text: "Lock it away. There's nothing that the crew could do with it.", next: "records_changeorders", effects: { cohesion: 2, integrity: 1 }, flag: { cascade_truth: "sealed" }, lean: { future: 2 }, affinity: { elias: 5 }, reply: [{ who: "elias", text: `Elias locks the archive himself and hands you the only key. "Good," he says. "One key. If anybody asks you for it, I want the name."` }] },
      { text: "Tell the senior crew. No more official stories between us.", next: "records_changeorders", effects: { cohesion: -5, supplies: -1 }, flag: { cascade_truth: "senior" }, lean: { living: 1 }, affinity: { lena: 4, tomas: 4, jiro: 3 }, reply: [`You tell them in the wardroom with the hatch shut.`, { who: "lena", text: `Lena hears it a second time, on the record, and says, "Thank you for putting it on the chart." That is all she says.` }, { who: "mira", text: `Mira asks for a copy of the projection timestamps, and gets it, and reads it twice before she leaves.` }] },
      { text: "Put it on every screen, for everybody.", next: "records_changeorders", effects: { cohesion: -10, integrity: -2 }, flag: { cascade_truth: "open" }, lean: { living: 2 }, affinity: { tomas: 6, elias: -6 }, trust: { elias: -8, tomas: 6 }, get reply() { return visibleLivingCrewCount() < 4 ? [`It goes out on every screen at once, all along the ring. Everybody who could read it is standing next to you, and has.`, { who: "elias", text: `Elias finds you afterward. "Every screen," he says. "For people who already knew. Well, it's in the log."` }]
        : [`It goes out on every screen at once: boarding windows, priority lists, projections dated before the alerts. The ship reads it in silence. Then someone in the habitation ring laughs, once, the wrong kind of laugh, and someone else tells them to stop.`, { who: "elias", text: `Elias finds you afterward. "You told them they were chosen," he says. "Not saved. Chosen. Watch what that does to a ration line." He is gone before you can answer.` }]; } }
    ]
  },

  records_changeorders: {
    image: "images/cascade_records.jpg",
    onEnter: () => {
      const bounce = doctrinePackRedirect("future");
      if (bounce) return bounce;
      if (!isAlive("mira") || state.flags.changeorders) return "arc_future_4";
    },
    text: () => toldAgain() ? TOLD_AGAIN.records_changeorders() : `Mira has the commissioning log open — to the unsigned pages, the way she keeps it.\n\nMira: Schedule compressed twice in the last month. Change orders 4417 and 4491. Justification field empty on both. That isn't a conclusion. It's a gap where a reason should be.\n\nShe sets the log where the record terminal can image it, or not. Her hands wait.`,
    choices: [
      { text: "Put it in the record.", next: "records_changeorders_after", flag: { changeorders: "logged" }, reply: [{ who: "mira", text: `Mira images the unsigned pages into the record and checks the entry twice. "Entered. It proves the schedule moved. Nothing else. I want that on the same line."` }] },
      { text: "Leave it out.", next: "records_changeorders_after", flag: { changeorders: "buried" }, reply: [{ who: "mira", text: `"Understood." Mira closes the log. She does not close it all the way.` }] }
    ]
  },

  // Current play auto-forwards without rendering this former follow-up.
  // A save already paused here skips onEnter and can still resume normally.
  records_changeorders_after: {
    image: "images/cascade_records.jpg",
    onEnter: () => doctrinePackRedirect("future") || "arc_future_4",
    text: () => state.flags.changeorders === "logged"
      ? `"Entered. It proves the schedule moved. Nothing else. I want that on the same line."`
      : `"Understood."\n\nShe closes the log. She does not close it all the way.`,
    choices: [
      { text: "Continue.", next: "arc_future_4" }
    ]
  },

  arc_future_4: {
    onEnter: () => doctrinePackRedirect("future"),
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_future_4(); // SUN-SECOND-TELLING-04
      let t = `A pressure fault opens in the sealed cargo spine`;
      if (isAlive("mira")) t += ` — the abandoned section Mira has been warning about`;
      else t += ` — the abandoned section the board has been flagging`;
      t += `.\n\n`;
      t += `If you put your ear to the door you can hear it. It sounds like somebody breathing in, and not breathing out.\n\n`;
      t += `There could be parts behind it, or sealed stores, or transit gear for the vault. There is certainly a corridor in front of it, and people use that corridor to get to bed.\n\n`;
      if (state.flags.cascade_truth === "open" && isAlive("tomas")) {
        t += `Tomas finds you before you reach the hatch. "If that door's for the vault, say it's for the vault. Then people can be cross with you honestly."\n\n`;
      }
      if (state.flags.leadership === "hard" && isAlive("mira")) {
        t += `Mira: Under your rules I don't need an order to cut that. I'd like one anyway. In writing.\n\n`;
      }
      if (hasMark("mira", "people_first") && isAlive("mira")) {
        t += `Mira has already had everybody's things moved out of that corridor. "You said people come first," she says. "I wrote it down."\n\n`;
      }
      t += `Nothing about that door is safe. That includes leaving it shut.`;
      return t;
    },
    choices: [
      { text: "Open it, and take what the vault can use.", next: "vault_sacrifice", effects: { supplies: 8, integrity: -8, embryos: 3 }, flag: { abandoned: "opened" }, lean: { future: 3 }, requires: { integrity: { min: 28 } }, reply: [{ who: "mira", text: `Mira takes the seal down by hand. Behind it: cold racks, crated transit gear, two sealed stores, and a corridor's worth of air that leaves faster than anyone likes. "Worth it," she says, reading the haul. "Barely. Log the barely."` }] },
      { text: "Leave it shut. It isn't worth the risk.", next: "vault_sacrifice", effects: { cohesion: 3, integrity: 2 }, flag: { abandoned: "sealed" }, lean: { living: 1 }, reply: [`The seal stays. Someone tapes a handwritten DO NOT OPEN over the fault light, then adds YET, then crosses YET out.`] }
    ]
  },

});
