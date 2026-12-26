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
      ? `The ship hasn't finished with Deck 4.\n\n` : ``;
    if (state.flags.ship_memory === "proper_seal") {
      t += `The seal on Deck 4 holds. It was a good seal. It's the frame next to it that goes.

The wall folds up round Station B-four, quite slowly, like somebody shutting a book. The board says that the door there is CLOSED. The air's still going out of it.`;
    } else if (state.flags.ship_memory === "open_wound") {
      t += `Deck 4 opens along the seam that never got its patch. First there's a white line of frost. Then the plate behind it begins to lean. The board says that the door at Station B-four is CLOSED, and the air's still going out of it.`;
    } else {
      t += `The thin patch on Deck 4 comes off one bolt at a time. It still has the shape of a patch. It just isn't keeping anything in. The board says that the door at Station B-four is CLOSED, and the air's still going out of it.`;
    }

    t += `\n\nElias looks at the map before he looks at the gauge. "Six minutes," he says. "Then it's in with the berths. That door isn't shut. The board's lying."

You could force it home from this side, with the last of the sealant that's rated for it. You could blow the brace off the outside of the hull, and let the leak go out that way, and you'd never get that piece of the ship back. Or it can be done by hand. There's a wheel, and it's on the inside.

By hand, it takes longer than there's air in the suit.

Elias has put one finger on B-four, on the map, and he leaves it there.

"If somebody goes in, nobody goes in after him," he says. "Not till the gauge is flat."`;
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
          `The charges go off in order. The brace turns away into the dark, with a good deal of the frame still on it, and the hull drops by seven.`,
          `The leak goes out after it. B-four bangs shut by itself, and nobody has had to go near it.`,
          { who: "elias", text: `Elias gets out his map of the ship, and rubs out a corner of it. "We don't go down that side anymore," he says.` }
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
    return `The cartridges all go off at once. A lot of gray stuff comes through the seam, and swells up, and sets hard, with the door stuck in the middle of it.

The pressure goes on dropping for another four seconds. Then it stops. The rack's empty.

Elias looks at every other door on the deck until he's sure of it. "That's that one," he says. "There isn't any for the next one."`;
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
      ? { who: "mira", text: `Mira has read the small gauge down to nothing twice. "The door held," she says. "He'd checked it three times. It held, and he was on the wrong side of it."` }
      : isAlive("tomas")
        ? { who: "tomas", text: `Tomas is looking at the hatch that Elias always sat facing. "He watched that at every meal, so that the rest of us could eat," he says. "Who's going to watch it now?"` }
        : isAlive("jiro")
          ? { who: "jiro", text: `Jiro enters it in the nav log, where nobody will look for it. "Elias Kane. Deck four, Station B-four. Final position."` }
          : `The next roster has a gap in it where his name was. Nobody writes in it.`);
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
