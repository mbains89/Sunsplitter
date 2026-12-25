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

    // SUN-PROMISE-FORWARD-01 seam: pre-crisis, a resolved Deck Four promise was tested just before this.
    let t = (state.promises.elias === "kept" || state.promises.elias === "broken")
      ? `The ship is not finished with Deck 4.\n\n` : ``;
    if (state.flags.ship_memory === "proper_seal") {
      t += `The Deck 4 seal stays shut. The frame beside it does not.

Metal folds around Station B-four and leaves the pressure dog reporting CLOSED while pressure keeps falling. The feedstock held. The adjacent frame failed.`;
    } else if (state.flags.ship_memory === "open_wound") {
      t += `Deck 4 opens along the seam left underfunded. First a white line of frost. Then the inner plate bows far enough for Station B-four to report CLOSED while pressure keeps falling.`;
    } else {
      t += `Deck 4's thin patch separates one fastener at a time. The jury-rig keeps its shape and loses its seal. Station B-four reports CLOSED while pressure keeps falling.`;
    }

    t += `\n\nElias reads the access map before the gauge.

"What's the threat? The pressure front behind it. Six minutes to habitation. Remote is lying."

The last pressure-rated sealant cartridges can force the dog from this side. The exterior brace can be blown clear, taking a permanent piece of the ship's structural envelope with it. The remaining control is inside the failing section.

A manual hold takes longer than the station suit feed.

Elias keeps one finger on B-four.

"No retrieval until pressure is flat."`;
    return t + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias"); // SUN-BRANCHES-LATER-01, SUN-CREW-LIVES-01 and 02, SUN-REBUILD-SHIP-01
  },
  get choices() {
    if (!isAlive("elias")) {
      return [{ text: "Continue without security.", next: "act3_lethal_mira_board" }];
    }

    if (eliasInside()) return eliasInsideChoices(); // SUN-TWO-ALARMS-01

    const volunteers = hasMark("elias", "bonded") || state.flags.elias_power === "high" || livesEliasVolunteers();
    const opts = [
      {
        text: "Fire the last pressure-rated sealant cartridges. Seat B-four from here.", flag: { said_elias: "sealant" },
        next: "act3_lethal_elias_sealant",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "elias"
      },
      // SUN-DIET-REPLY-FOLD-01 (L-057): the brace result is the reply; act3_lethal_elias_brace retired.
      {
        text: "Blow the exterior brace. Stop the pressure front and let the hull pay.", flag: { said_elias: "brace" },
        next: "act3_lethal_mira_board",
        effects: { integrity: -7 },
        requires: { integrity: { min: 17 } },
        alive: "elias",
        reply: [
          `The brace charges fire in order. Hull integrity drops by seven as the exterior frame turns away into the dark.`,
          `The pressure front follows it out instead of moving toward habitation. B-four seats without anyone crossing the access line.`,
          { who: "elias", text: `Elias reads the narrower structural envelope once. "Threat contained. That side of the ship is no longer ours to spend."` }
        ]
      },
      {
        text: volunteers
          ? "Accept Elias's assessment. Seal him into Station B-four."
          : "Order Elias inside. Close upstream behind him.",
        next: "act3_lethal_elias_end",
        alive: "elias"
      }
    ];
    // SUN-CREW-LIVES-01: the two who would not share a deck, on the same handle.
    if (livesMiraTries()) opts.splice(2, 0, {
      text: "Let Mira try it, with Elias on the other end of the bar.",
      next: "act3_lethal_mira_board",
      effects: { integrity: -3, supplies: -3 },
      requires: { integrity: { min: 13 }, supplies: { min: 3 } },
      aliveAll: ["elias", "mira"],
      reply: [
        { who: "mira", text: `"On three," says Mira. "I count evenly. You don't."` },
        `It takes both of them, and a pipe, and most of a locker of patch stock. The dog goes home with a bang that you feel in your teeth. The gauge goes flat.`,
        { who: "mira", text: `Her sleeve is torn to the elbow. Elias looks at it. "It can wait until Thursday," says Mira.` }
      ]
    });
    opts.splice(2, 0, ...livesHandleChoice(), ...roomsWayChoice("elias", "act3_lethal_mira_board")); // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    if (wireAboard()) opts.splice(2, 0, dawnWireOrder()); // SUN-BRANCHES-LATER-01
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
    return `The cartridges fire together. Grey compound crosses the seam, expands, and hardens around the lying dog.

Pressure falls for another four seconds, then stops. The rack now reads empty.

Elias watches every downstream compartment hold before he releases the board.

"Threat contained. Next breach gets a different answer."`;
  },
  choices: [
    { text: "Log the empty rack. Continue.", next: "act3_lethal_mira_board" }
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
// IMAGE: images/corridor_variant.jpg [REUSE; shows Amara + Jiro, NOT death-neutral; engine renders
//   corridor_variant_2.jpg unless both are alive and aboard; EXISTS; NO BAKED TEXT]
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

You can feel it go past under your feet, all that air, looking for another way in. It doesn't find one. The lamps stay on. In the habitation ring somebody is asking whose turn it is to wash up.

There's a gauge on your side for the pressure behind B-four, and a small one next to it for the station suit. Nobody can go in until the big one is flat. The small one gets there first, by eleven minutes.

It was his own rule. You stand there for all eleven.`;
  },
  // SUN-DEATH-REACTIONS-01: one living voice answers the death, once, at the top of the next screen.
  get choices() {
    const reply = livesEliasEndReply() || (isAlive("mira") // SUN-CREW-LIVES-01
      ? { who: "mira", text: `Mira reads B-four's suit feed down to zero twice before she clears it. "The door held. He checked it three times. It held with him on the wrong side of it."` }
      : isAlive("tomas")
        ? { who: "tomas", text: `Tomas looks at the hatch Elias always ate facing. "He stood there every meal so the rest of us could sit. Somebody tell me who stands there now."` }
        : isAlive("jiro")
          ? { who: "jiro", text: `Jiro enters it in the nav log, where nobody will look for it. "Elias Kane. Deck four, Station B-four. Final position."` }
          : `The security rota prints with a blank where his name was. Nobody fills it.`);
    return [
      { text: "Mark the station sealed. Continue.", next: "act3_lethal_mira_board", reply: [reply] }
    ];
  },
  image: "images/corridor_variant.jpg"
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
