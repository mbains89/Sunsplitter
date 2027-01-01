// Sunsplitter — scenes-23.js
// 0.28.1c size hygiene. Pure mechanical. late: elias order + sealant + end (brace result is a reply, SUN-DIET-REPLY-FOLD-01)
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

// PRE: living Elias at Deck 4 / Station B-four; pre-0.25 saves skip this plant
// WRITES: none
// DEATH: none here | DEAD SPEECH/APPEARANCE: dead Elias redirects before text/image/choices
// IMAGE: HITL staged plate images/act3_lethal_elias_order.jpg (MEASURE_LIVE_VS_HITL_88 + OWNER HITL wire).
//   Living Elias order only; sealant keeps work_elias.jpg. Not bond_elias.jpg (quiet seated cup).
//   Dead/saved-absent fallback stays empty corridor_pressure_3.jpg via the resolver. Commander faceless.
act3_lethal_elias_order: {
  onEnter: () => {
    // Lock 5: in-flight saves from <0.25 skip Elias + Mira lethals (new plants)
    if (isGameVersionBefore(loadedGameVersion, "0.25")) {
      return "faction_split";
    }
    if (!isAlive("elias")) return "act3_lethal_mira_board";
    // SUN-PROMISE-FORWARD-01 (decision 27b/c): Elias's Deck Four test runs before his lethal, for every
    // ship_memory state. Its outcomes return here. PRE: crisisPath null. WRITES: none here.
    if (state.crisisPath == null && state.promises.elias === "made") return "prom_deck4";
  },
  get text() {
    if (!isAlive("elias")) return `Security is a set of permissions with no living holder.`;
    if (eliasInside()) return eliasInsideText(); // SUN-TWO-ALARMS-01, src/late-alarms.js
    if (toldAgain()) return toldOtherwise("act3_lethal_elias_order"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03

    let t = {
      proper_seal: `The seal on Deck 4 holds. It was a good seal. It's the frame next to it that goes. The wall folds up round Station B-four, quite slowly, like somebody shutting a book.`,
      open_wound: `Deck 4 opens along the seam that never got its patch. The plate behind it has begun to lean, and it's leaning on Station B-four.`
    }[state.flags.ship_memory] || !state.flags.ship_memory ? `There's a hole in the wall on Deck 4 that wasn't there this morning. It's about as long as your arm, and Station B-four is behind it.` : `The thin patch on Deck 4 has come off. It still has the shape of a patch. It just isn't keeping anything in, and Station B-four is behind it.`;
    t += `

Elias has the map against the wall, and one finger on B-four. The board says that the door there is CLOSED.

Elias: The board's lying. The air's still going. Six minutes, and it's in with the berths.

Elias: I've got sealant for one door. Or the brace comes off the outside, and the leak goes out that way. So does that piece of the ship.

${eliasByHand(`Elias: Or it's done by hand, from the inside. The suit runs out before the leak does. If I go in, nobody comes in after me. Not till the gauge is flat.`)}`;
    return t + eliasHidOneLine() + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias") + `\n\nElias: How do you want it shut, Commander?`; // SUN-BRANCHES-LATER-01, SUN-CREW-LIVES-01 and 02, SUN-REBUILD-SHIP-01
  },
  get choices() {
    if (!isAlive("elias")) {
      return [{ text: "Continue without security.", next: "act3_lethal_mira_board" }];
    }

    if (eliasInside()) return eliasInsideChoices(); // SUN-TWO-ALARMS-01

    const volunteers = !isWary("elias") && (hasMark("elias", "bonded") || state.flags.elias_power === "high" || livesEliasVolunteers());
    const opts = [
      {
        text: "Use the last of the sealant. Nobody goes in.", flag: { said_elias: "sealant" },
        next: "act3_lethal_elias_sealant",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "elias"
      },
      // SUN-DIET-REPLY-FOLD-01 (L-057): the brace result is the reply; act3_lethal_elias_brace retired.
      {
        text: "Blow the brace off. The door drops, and the hull is damaged.", flag: { said_elias: "brace" },
        next: "act3_lethal_mira_board",
        effects: { integrity: -7 },
        requires: { integrity: { min: 17 } },
        alive: "elias",
        reply: [
          `The charges go off in order, and the brace turns away into the dark. B-four bangs shut by itself. Elias rubs out a corner of his map.`,
          { who: "elias", text: `Elias: We don't go down that side anymore.` }
        ]
      },
      {
        text: volunteers
          ? "Let Elias go in. He won't come out."
          : "Send Elias in. He won't come out.",
        next: "act3_lethal_elias_end", requires: { opinion: { elias: "unsure" } }, // SUN-OPINIONS-01: somebody who's wary of you won't
        alive: "elias"
      }
    ];
    // SUN-CREW-LIVES-01: the two who would not share a deck, on the same handle.
    if (livesMiraTries()) opts.splice(2, 0, {
      text: "Let Mira try it, with Elias. Two of them, on one bar, from out here.",
      next: "act3_lethal_mira_board",
      effects: { integrity: -3, supplies: -3 },
      requires: { integrity: { min: 13 }, supplies: { min: 3 } },
      aliveAll: ["elias", "mira"],
      reply: [
        { who: "mira", text: `Mira: On three. I count evenly. You don't.` },
        `It takes both of them, and a pipe, and most of a locker of patch stock. The door goes home with a bang. Elias looks at Mira's sleeve. It's torn to the elbow.`,
        { who: "mira", text: `Mira: It can wait until Thursday.` }
      ]
    });
    opts.splice(2, 0, ...livesHandleChoice(), ...roomsWayChoice("elias", "act3_lethal_mira_board")); // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    if (wireAboard()) opts.splice(2, 0, dawnWireOrder()); // SUN-BRANCHES-LATER-01
    opts.splice(2, 0, ...eliasOpinionChoices(opts)); // SUN-OPINIONS-01
    return opts;
  },
  image: "images/act3_lethal_elias_order.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_elias_sealant
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Elias — Station B-Four
// SPINE:    off-spine, reached via act3_lethal_elias_order choice 1
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('elias')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   writes NOTHING.
//
// DEATH EXPOSURE: none
// DEAD-SPEECH CHECK: Elias dialogue/action guarded by isAlive('elias'); dead
//   entry redirects before image/text/choices
// IMAGE: REUSE images/work_elias.jpg; living Elias at the station board after
//   the sealant cartridges fire. Not bond_elias.jpg (quiet seated cup). Commander
//   faceless. Dead/saved-absent fallback stays empty corridor_pressure_3.jpg
//   via the resolver.
// ═════════════════════════════════════════════════════════════════
act3_lethal_elias_sealant: {
  onEnter: () => {
    if (!isAlive("elias")) return "act3_lethal_mira_board";
  },
  get text() {
    if (!isAlive("elias")) return `The sealant rack is empty. Security is gone.`;
    if (state.flags.alarm_elias === "sealant") return eliasSealedText(); // SUN-TWO-ALARMS-01
    return `The cartridges all go off at once. A lot of gray stuff comes through the seam, and swells up, and sets hard, with the door stuck in the middle of it.

The pressure goes on dropping for another four seconds. Then it stops. The rack's empty.

Elias looks at every other door on the deck until he's sure of it. "That's that one," he says. ${trustsYou("elias") ? `"I've still got the one behind my boots."` : `"There isn't any for the next one."`}`;
  },
  choices: [
    { text: "Hang the empty rack back on its hook.", next: "act3_lethal_mira_board" }
  ],
  image: "images/work_elias.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_elias_end
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Elias — Station B-Four
// SPINE:    off-spine, reached via act3_lethal_elias_order final choice
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('elias')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   onEnter sets: state.dying.elias = 'held the line'
//   onEnter calls: kill('elias', state.dying.elias)
//   kill appends 'elias' to state.dead, decrements state.survivors by 1,
//     and sets state.deathCause.elias = state.dying.elias
//   writes NOTHING else.
//
// DEATH EXPOSURE: Elias dies onEnter
// DEAD-SPEECH CHECK: post-onEnter text contains no Elias dialogue or action;
//   only door state, pressure, suit feed, and witnessed absence
// IMAGE: images/corridor_pressure_3.jpg [REUSE; the service passage, nobody in it; EXISTS; NO BAKED TEXT]
// ═════════════════════════════════════════════════════════════════
act3_lethal_elias_end: {
  onEnter: () => {
  // SUN-LEGACY-DEATHBEAT-01: a resume without the sceneEntered marker re-runs onEnter after this
  // scene already wrote the death; render the beat instead of redirecting past it.
    if (state.dead.includes("elias") && state.deathCause && state.deathCause.elias === "held the line") return;
    if (!isAlive("elias")) return "act3_lethal_mira_board";
    state.dying.elias = "held the line";
    kill("elias", state.dying.elias);
  },
  // SUN-LATE-ALARMS-01
  get text() {
    if (state.flags.alarm_elias === "stayed") return eliasStayedText(); // SUN-TWO-ALARMS-01
    return `The door shuts, and this time it means it.

You can feel it go past under your feet, all that air, looking for another way in. It doesn't find one. The lamps stay on. ${nearlyAlone() ? `In the habitation ring a tap is dripping, and nobody turns it off.` : `In the habitation ring somebody is asking whose turn it is to wash up.`}

There's a gauge on your side for the pressure behind B-four, and a small one next to it for the station suit. Nobody can go in until the big one is flat. The small one gets there first, by eleven minutes.

Elias is dead.

It was his own rule. You stand there for all eleven.`;
  },
  // SUN-DEATH-REACTIONS-01: one living voice answers the death, once, at the top of the next screen.
  get choices() {
    const reply = livesEliasEndReply() || (isAlive("mira") // SUN-CREW-LIVES-01
      ? { who: "mira", text: `Mira has read the small gauge down to nothing twice. "The door held," she says. "He'd checked it three times. It held, and he was on the wrong side of it."` }
      : isAlive("tomas")
        ? { who: "tomas", text: `Tomas is looking at the hatch that Elias always sat facing.\n\nTomas: He watched that at every meal, so that the rest of us could eat. Who's going to watch it now?` }
        : isAlive("jiro")
          ? { who: "jiro", text: `Jiro enters it in the nav log, where nobody will look for it. "Elias Kane. Deck four, Station B-four. Final position."` }
          : `The next roster has a gap in it where his name was. Nobody writes in it.`);
    return [
      { text: "Wait until it's flat. Then go in for him.", next: "act3_lethal_mira_board", reply: [reply] }
    ];
  },
  image: "images/corridor_pressure_3.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_mira_board
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Mira — The Cross-Feed
// SPINE:    on-spine after every Elias-package outcome
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   rendered branch requires: isAlive('mira')
//   otherwise onEnter redirects: faction_split
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   choice 1 effects: state.supplies -= 9
//   choice 2 effects: state.integrity -= 8
//   lethal choice writes NOTHING here; destination onEnter owns death
//   writes NOTHING else.
//
// DEATH EXPOSURE: can kill mira via the final choice
// DEAD-SPEECH CHECK: Mira dialogue/action and lethal choice are guarded by
//   isAlive('mira'); dead entry redirects before image/text/choices
// IMAGE: images/quiet_mira.jpg [REUSE live Mira portrait; EXISTS; NO BAKED TEXT]
// ═════════════════════════════════════════════════════════════════
});
