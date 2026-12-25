// Sunsplitter — scenes-24.js
// 0.28.1c size hygiene. Pure mechanical. late: mira board + reserve + end (collar result is a reply, SUN-DIET-REPLY-FOLD-01)
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

act3_lethal_mira_board: {
  onEnter: () => {
    if (isGameVersionBefore(loadedGameVersion, "0.25")) {
      return "faction_split";
    }
    if (!isAlive("mira")) return "faction_split";
    // SUN-PROMISE-FORWARD-01 (decision 27c): Mira's directive test runs before her lethal. Its outcomes
    // return here. PRE: crisisPath null. WRITES: none here.
    if (state.crisisPath == null && state.promises.mira === "made") return "prom_direct";
  },
  get text() {
    if (!isAlive("mira")) return `Engineering answers with automatic traces and no living engineer.`;
    if (miraLeftOneOut()) return miraLeftOneOutText(); // SUN-TWO-ALARMS-01, src/late-alarms.js
    if (toldAgain()) return toldOtherwise("act3_lethal_mira_board"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03

    // SUN-PROMISE-FORWARD-01 seam: pre-crisis, a resolved directive promise was tested just before this.
    const seam = state.promises.mira === "kept" ? `"Ours" includes the next fault.\n\n`
      : state.promises.mira === "broken" ? `Eleven percent less often is not never.\n\n` : ``;
    let t = seam + `The secondary transfer loop loses phase during a routine load shift.

Two pumps begin driving against each other. The remote cutout reports OPEN. Temperature says it is lying. Every correction adds heat to the same sealed bay.`;

    if (state.flags.coolant === "loop") {
      t += `\n\nThe earlier tank bought three weeks and a clean maintenance window. Both are spent. The welded contactor is a new failure on the same old line.`;
    } else if (state.flags.coolant === "medical") {
      t += `\n\nThe tank went to Lena, for Mira's arm. All that's left behind the loop is the sealed reserve, and that only works once.`;
    } else if (!state.flags.coolant) { // SUN-EARLY-EVENTS-01: nobody ever had to choose about the tank in this run
      t += `\n\nThere was never a tank to spare for this loop. There's only the sealed reserve, and that works once.`;
    } else {
      t += `\n\nThe tank was split. Both systems lasted longer. Neither has enough margin now.`;
    }

    t += `\n\nMira asks the question she trusts.

"What's broken?"

She answers from the trace.

"Cross-feed contactor welded. Remote drive stripped. ${{
      burn: `The capacitors would have thrown the contactor clear, and we burned the capacitors. `,
      risk: `The contactor carried the cross-tie's load for as long as it could. `
    }[state.flags.power] || ``}Twelve minutes until heat reaches the pressure envelope."

The sealed reserve can flood the bay and force the contactor open. The transfer collar can be cut loose, taking a permanent piece of the drive with it. The clean repair is local: one person at the phase board until both traces lie flat, with the access door sealed against the heat.`;

    t += `\n\nThe phase cannot flatten before the bay exceeds suit tolerance.`;

    if (state.romance.mira && state.pursuit.mira) {
      t += `\n\nMira removes her command key and places it in your palm.

"I'm taking local. You can overrule me with coolant or with the collar. Don't confuse what was private with a veto."`;
    } else {
      t += `\n\nMira points once at the local station.

"I can flatten phase before the envelope fails. No one else can. You still have to authorize local."`;
    }
    // SUN-CALLBACKS-01: the answer she was given at the schematic, applied. Text only.
    if (hasMark("mira", "drive_first")) t += `\n\n"You told me once the ship comes first. On the board then. Still on the board. Apply it."`;
    else if (hasMark("mira", "people_first")) t += `\n\n"You told me once the people come first. I'm a person. I'm also the repair. Both readings are on the board."`;
    return t + livesBoardLine() + roomsWayLine("mira"); // SUN-CREW-LIVES-02, SUN-REBUILD-SHIP-01
  },
  get choices() {
    if (!isAlive("mira")) {
      return [{ text: "Continue without engineering.", next: "faction_split" }];
    }

    if (miraLeftOneOut()) return miraLeftOneOutChoices(); // SUN-TWO-ALARMS-01

    const volunteer = state.romance.mira && state.pursuit.mira;
    return [
      {
        text: "Crack the sealed reserve. Flood the hot bay and force the contactor open.", flag: { said_mira: "reserve" },
        next: "act3_lethal_mira_reserve",
        effects: { supplies: -9 },
        requires: { supplies: { min: 9 } },
        alive: "mira"
      },
      // SUN-DIET-REPLY-FOLD-01 (L-057): the collar result is the reply, with its exit (a partner is
      // asked for the root cause, SUN-ROMANCE-ARC-02); act3_lethal_mira_collar retired.
      {
        text: "Cut the transfer collar loose. Save Mira and accept a permanently weaker drive.", flag: { said_mira: "collar" },
        next: state.romance.mira ? "mira_root_cause" : "faction_split",
        effects: { integrity: -8 },
        requires: { integrity: { min: 18 } },
        alive: "mira",
        reply: [
          `The collar separates on the third charge. A section of transfer hardware turns slowly beyond the observation strip, still glowing at the cut.`,
          `The cross-feed vanishes because half the system no longer exists. The drive returns inside a smaller envelope.`,
          { who: "mira", text: `Mira reads the limit twice. "Cross-feed gone. Post the lower ceiling."` }
        ]
      },
      ...livesPhaseChoice(state.romance.mira ? "mira_root_cause" : "faction_split"),
      ...roomsWayChoice("mira", state.romance.mira ? "mira_root_cause" : "faction_split"), // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
      ...(tugTanksAboard() ? [tugTanksOrder(state.romance.mira ? "mira_root_cause" : "faction_split")] : []), // SUN-BRANCHES-LATER-01
      {
        text: volunteer
          ? "Accept her decision. Seal the bay behind her."
          : "Order Mira to local. Seal the bay behind her.",
        next: "act3_lethal_mira_end",
        alive: "mira"
      }
    ];
  },
  image: "images/quiet_mira.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_mira_reserve
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Mira — The Cross-Feed
// SPINE:    off-spine, reached via act3_lethal_mira_board choice 1
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('mira')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   writes NOTHING.
//
// DEATH EXPOSURE: none
// DEAD-SPEECH CHECK: Mira dialogue/action guarded by isAlive('mira'); dead
//   entry redirects before image/text/choices
// IMAGE: images/quiet_mira.jpg [REUSE live Mira portrait; EXISTS; NO BAKED TEXT]
// ═════════════════════════════════════════════════════════════════
act3_lethal_mira_reserve: {
  onEnter: () => {
    if (!isAlive("mira")) return "faction_split";
  },
  get text() {
    if (!isAlive("mira")) return `The reserve reads empty. Engineering has no living witness.`;
    // SUN-PAIR-WORDS-01
    return `The reserve goes into the hot bay all at once, with a noise like a train. The window turns white.

Mira doesn't need the window. She's watching two lines on a screen. They come down, and they come together, and they stay there. She makes you wait for a full minute, to be sure.

"That was all of it," she says. "There isn't any more. If that happens again, somebody has to go in." She hears how it sounded. "I'm not complaining. I'm in favor of not having been in there. I only want you to know what it cost."`;
  },
  get choices() {
    // SUN-ROMANCE-ARC-02 (L-050): a partner is asked for the root cause before the watch resumes.
    return [{ text: "Write EMPTY on the reserve.", next: state.romance.mira ? "mira_root_cause" : "faction_split" }];
  },
  image: "images/quiet_mira.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: mira_root_cause           TICKET: SUN-ROMANCE-ARC-02 (L-050, Wave 1)
// PRE: Mira living and romance.mira; reached only from act3_lethal_mira_reserve or the
//   act3_lethal_mira_board collar choice, i.e. after the Commander overrode local to keep her.
// WRITES: none on entry. The three answers write flags.mira_root_cause ("drive" | "you" |
//   "both") plus affinity/trust; no resource change.
// DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to faction_split when Mira is dead or
//   not a partner (onEnter + living-cast contract in scenes-55).
// IMAGE: REUSE images/quiet_mira.jpg (the board scene's own plate). No new art.
// ═════════════════════════════════════════════════════════════════
mira_root_cause: {
  onEnter: () => {
    if (!isAlive("mira") || !state.romance.mira) return "faction_split";
  },
  get text() {
    if (!isAlive("mira")) return `Engineering answers with automatic traces and no living engineer.`;
    let t = `The bay cools by the numbers. Mira stays at the phase board until the line has been flat for the five minutes she gives it. Then she turns from the console to you.\n\n`;
    if (state.pursuit.mira) {
      t += `"I handed you my key and told you private wasn't a veto. You overrode local anyway. The log has what you spent. It doesn't have why."\n\n`;
    } else {
      t += `"I told you I could flatten phase before the envelope failed, and you spent the ship's margin to keep me out of that bay. The log has what you spent. It doesn't have why."\n\n`;
    }
    if (state.flags.pursuit_mira_cost === "disclosed") {
      t += `"The status board already carries the first night's audio. Everyone aboard has a root cause they'd assign to this. Their variance isn't my problem. Yours is."\n\n`;
    } else if (state.flags.pursuit_mira_cost === "partial") {
      t += `"The status board carries the vault talk and not the rest. The crew will assign a root cause from half a record. That's their variance. I want yours."\n\n`;
    } else {
      t += `"The crew will read the margin on the board. They won't read the rest. They'll assign a root cause from outside the bay. I want yours."\n\n`;
    }
    t += `"Root cause. Was it the drive, or was it me? I can't verify the answer from the trace. Say it anyway."`;
    return t;
  },
  get choices() {
    if (!isAlive("mira")) return [{ text: "Continue without engineering.", next: "faction_split" }];
    return [
      { text: "The drive. The ship needs its engineer.", next: "mira_root_cause_logged", flag: { mira_root_cause: "drive" }, trust: { mira: 4 } },
      { text: "You.", next: "mira_root_cause_logged", flag: { mira_root_cause: "you" }, affinity: { mira: 8 } },
      { text: "Both. The variance is unresolved.", next: "mira_root_cause_logged", flag: { mira_root_cause: "both" }, affinity: { mira: 4 }, trust: { mira: 2 } }
    ];
  },
  image: "images/quiet_mira.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: mira_root_cause_logged    TICKET: SUN-ROMANCE-ARC-02 (L-050, Wave 1)
// PRE: Mira living; flags.mira_root_cause set by mira_root_cause. Her answer to the answer.
// WRITES: none. DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects when Mira is dead.
// IMAGE: REUSE images/quiet_mira.jpg. No new art.
// NOTE: the "you" branch spends CHARACTER_BIBLE's spoken self fault-log ("Mira. Error. ...
//   Corrective action: ...") here, once.
// ═════════════════════════════════════════════════════════════════
mira_root_cause_logged: {
  onEnter: () => {
    if (!isAlive("mira")) return "faction_split";
    if (!state.flags.mira_root_cause) return "faction_split";
  },
  get text() {
    if (!isAlive("mira")) return `Engineering answers with automatic traces and no living engineer.`;
    let t;
    if (state.flags.mira_root_cause === "drive") {
      t = `Mira turns back to the board before she answers.\n\n"Logged. Root cause, drive. Confidence sixty percent. The other forty isn't yours to measure."\n\nA pause the length of a trace settling.\n\n"Sixty is more than I had."`;
    } else if (state.flags.mira_root_cause === "you") {
      t = `"Then the ledger is wrong, and I know what to file."\n\nShe says it to the board, not to you, in the voice she keeps for the fault log.\n\n"Mira. Error. Public margin spent on a private root cause. Root cause: me. Corrective action: none available. Status: operating."\n\nShe does not turn around for a while. When she does, the reading is steady.`;
    } else {
      t = `"Variance unresolved."\n\nShe writes it on the status board, beside the number you just paid.\n\n"That's a measurement. I can run a drive under a measurement. I couldn't run one under a rumor."`;
    }
    t += `\n\nThe traces hold flat. She posts the numbers that are true and nothing that is not.`;
    return t;
  },
  choices: [
    { text: "Back to the watch.", next: "faction_split" }
  ],
  image: "images/quiet_mira.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_mira_end
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Mira — The Cross-Feed
// SPINE:    off-spine, reached via act3_lethal_mira_board final choice;
//   routes through the one-shot Elias pair consequence when eligible
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('mira')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   romance-volunteer onEnter sets: state.dying.mira = 'would not leave the board'
//   ordered onEnter sets: state.dying.mira = 'finished the repair'
//   onEnter calls: kill('mira', state.dying.mira)
//   kill appends 'mira' to state.dead, decrements state.survivors by 1,
//     and sets state.deathCause.mira = state.dying.mira
//   writes NOTHING else.
//
// DEATH EXPOSURE: Mira dies onEnter
// DEAD-SPEECH CHECK: post-onEnter text contains no Mira dialogue or action;
//   only traces, temperature, completed work, and witnessed absence
// IMAGE: images/corridor_variant.jpg [REUSE; shows Amara + Jiro, NOT death-neutral; engine renders
//   corridor_variant_2.jpg unless both are alive and aboard; EXISTS; NO BAKED TEXT]
// ═════════════════════════════════════════════════════════════════
act3_lethal_mira_end: {
  onEnter: () => {
  // SUN-LEGACY-DEATHBEAT-01: a resume without the sceneEntered marker re-runs onEnter after this
  // scene already wrote the death; render the beat instead of redirecting past it.
    if (state.dead.includes("mira") && state.deathCause &&
        ["would not leave the board", "finished the repair"].includes(state.deathCause.mira)) return;
    if (!isAlive("mira")) {
      return isAlive("elias") && miraDiedByCommanderCall() && !state.flags.pair_shield
        ? "pair_shield_cold"
        : "faction_split";
    }
    state.dying.mira = state.romance.mira && state.pursuit.mira
      ? "would not leave the board"
      : "finished the repair";
    kill("mira", state.dying.mira);
  },
  get text() {
    // SUN-LATE-ALARMS-01
    let t = `On the board the two lines come together, until there's only one line.

The shudder goes out of the deck. You hadn't noticed how long you'd been clenching your teeth. It's a clean repair. It will still be a clean repair in ten years.

The door to the bay is too hot to open, and it goes on being too hot for longer than there's air in a suit. When it does open, the screen at the station says COMPLETE. Her tools are back in their roll, in order of size.`;

    if (state.dying && state.dying.mira === "would not leave the board") {
      t += `\n\nYou're still holding her command key. You've held it so hard that you can read the number off your palm.`;
    } else {
      t += `\n\nThe order is in the log, with the time on it, and your name.`;
    }
    return t;
  },
  get choices() {
    const next = isAlive("elias") && miraDiedByCommanderCall() && !state.flags.pair_shield
      ? "pair_shield_cold"
      : "faction_split";
    // SUN-DEATH-REACTIONS-01: one living voice answers the death, once, at the top of the next screen.
    // Elias answers it himself in pair_shield_cold, so that route carries no reply.
    if (next === "pair_shield_cold") return [{ text: "Leave the completed trace on the board. Continue.", next }];
    const reply = isAlive("jiro") && livesPaired() // SUN-CREW-LIVES-02
      ? { who: "jiro", text: `"Mira Solis," says Jiro. "Cross-feed bay, local station. Final position." He writes down the time. It is half a second out. He looks at it, and he leaves it.` }
      : isAlive("jiro")
      ? { who: "jiro", text: `Jiro logs it in the nav record the moment the suit feed stops. "Mira Solis. Cross-feed bay, local station. Final position."` }
      : isAlive("tomas")
        ? { who: "tomas", text: `Tomas stands at the bay door until it is cool enough to touch. "She kept the drive turning and never once called it a kindness."` }
        : `The drive board shows the corrected phase. Nobody signs for it.`;
    return [
      { text: "Leave the completed trace on the board. Continue.", next, reply: [reply] }
    ];
  },
  image: "images/corridor_variant.jpg"
},

});
