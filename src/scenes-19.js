// Sunsplitter — scenes-19.js
// 0.28.1c size hygiene. Pure mechanical. late: lena clock + sterile
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

// SUN-PROMISE-FORWARD-01 (decision 27c): Lena's shared-line test runs here, before her clock, when her
// promise is made and a patient is aboard (pre-crisis the patient ladder is Jiro, then Vess). Its
// outcomes return here. PRE: crisisPath null. WRITES: none here (prom_line owns its writes).
act3_lethal_lena_clock: {
  onEnter: () => {
    if (state.crisisPath == null && state.promises.lena === "made" && isAlive("lena") &&
        state.dying && state.dying.lena && ["jiro", "vess"].some(k => isAlive(k))) return "prom_line";
    if (!isAlive("lena") || !state.dying || !state.dying.lena) {
      return "act3_vault_face";
    }
  },
  get text() {
    if (!isAlive("lena")) return `Medical is empty. The watch continues.`;
    if (lenaSaysNo()) return lenaSaysNoText(); // SUN-TWO-REFUSALS-01, src/late-alarms.js
    const told = toldOtherwise("act3_lethal_lena_clock"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
    if (told) return told;

    // SUN-PROMISE-FORWARD-01 seam: the clock only ever follows a tested shared line pre-crisis.
    const seam = (state.promises.lena === "kept" || state.promises.lena === "broken")
      ? `The shared line was the first crash. Her chart always listed a second.\n\n` : ``;
    let t = seam + `The treatment-bay alarm is not a patient call. It is Lena's blood chemistry crossing the red limit she posted ${leftBehind("jiro") ? "for herself" : "after Jiro's prognosis"}.

She catches herself on the sterile-field frame, looks past the red trace, and reaches for the triage slate.

"Who's hurt?"

She reads the trace again.

"Me. Put it under my name."`;

    // SUN-OPENING-01: the first order you gave her comes back on her own chart. Text only.
    if (state.flags.lena_authority === true) {
      t += `\n\nShe signs the line herself. You gave her that on the first day, without question, and she does not look up to see whether you still mean it.`;
    } else if (state.flags.lena_authority === false) {
      t += `\n\nShe fills in the line, turns the slate around and holds out the stylus.\n\n"You wanted your name on every major intervention. If it were anyone else bleeding, I wouldn't wait for it. This one is me. Sign."`;
    }

    if (state.flags.lena_regen) {
      t += `\n\nThe last regenerative bought months. It did not become a second dose. The cold drawer is empty.`;
    }
    // SUN-ROMANCE-ARC-01 (L-050): the private debt lands inside the hard decision. Text only.
    if (state.romance.lena) {
      t += `\n\nShe lowers her voice for two sentences, the way she does when they are for you and not for the board. "Don't put the ${state.pursuit.lena ? "nights" : "night"} on this chart. The packs are for a physician the ship still needs, or they're for nobody."`;
    }

    t += `\n\nA sealed trauma circuit can be built from the remaining sterile packs and light stabilizer ampoules. It will keep her functional; it will not reverse the exposure. The other clean power source is the vault cradle bus. The vault's viability figure will lose ten in the transfer.

Without either, Lena can finish the watch. The clock will finish with her.`;
    return t + livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
  },
  get choices() {
    if (!isAlive("lena")) {
      return [{ text: "Continue without medical.", next: "act3_vault_face" }];
    }

    if (lenaSaysNo()) return lenaSaysNoChoices(); // SUN-TWO-REFUSALS-01
    const opts = [
      {
        text: "Open the sterile packs. Build the trauma circuit and keep Lena functional.", flag: { said_lena: "sterile" },
        next: "act3_lethal_lena_sterile",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "lena"
      },
      {
        text: "Take the vault cradle bus. Keep Lena alive and accept the viability loss.", flag: { said_lena: "power" },
        next: "act3_lethal_lena_power",
        effects: { embryos: -10 },
        requires: { embryos: { min: 10 } },
        alive: "lena"
      }
    ];

    opts.push(...livesBloodChoice(), ...roomsWayChoice("lena")); // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    opts.push({
      text: state.flags.vault_sacrifice === "future"
        ? "Keep the cradle bus on the vault. Let Lena finish the watch on the time left."
        : "Keep the packs and power committed elsewhere. Let Lena finish the watch on the time left.",
      next: "act3_lethal_lena_end",
      alive: "lena"
    });
    return opts;
  },
  image: "images/medbay_dim.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_lena_sterile
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Lena — The Last Sterile Field
// SPINE:    off-spine, reached via act3_lethal_lena_clock choice 1
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('lena')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   onEnter deletes: state.dying.lena
//   writes NOTHING else.
//
// DEATH EXPOSURE: none
// DEAD-SPEECH CHECK: Lena dialogue/action guarded by isAlive('lena'); dead entry
//   redirects before image/text/choices
// IMAGE: images/medbay_dim.jpg [REUSE generic medical plate; EXISTS; ART-HONEST]
// ═════════════════════════════════════════════════════════════════
act3_lethal_lena_sterile: {
  onEnter: () => {
    if (!isAlive("lena")) return "act3_vault_face";
    delete state.dying.lena;
  },
  get text() {
    if (!isAlive("lena")) return `Medical is empty. The expenditure remains on the board.`;
    if (state.flags.alarm_lena) return lenaTreatedText(); // SUN-TWO-REFUSALS-01
    if (toldAgain()) return TOLD_AGAIN.act3_lethal_lena_sterile(); // SUN-AFTER-THE-RING-01
    return `The stores board drops by eight as sealed packs come open.

The circuit takes two attempts to hold pressure. On the third, Lena's blood trace comes back under the red line and stays there.

She inventories the empty wrappers before she sits down.

"Functional," she says. "Not cured. Who's next?"`;
  },
  choices: [
    { text: "Leave the empty shelf visible. Continue.", next: "act3_vault_face" }
  ],
  image: "images/medbay_dim.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_lena_power
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Lena — The Last Sterile Field
// SPINE:    off-spine, reached via act3_lethal_lena_clock choice 2
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('lena')
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   onEnter deletes: state.dying.lena
//   writes NOTHING else.
//
// DEATH EXPOSURE: none
// DEAD-SPEECH CHECK: Lena dialogue/action guarded by isAlive('lena'); dead entry
//   redirects before image/text/choices
// IMAGE: images/medbay_dim.jpg [REUSE generic medical plate; EXISTS; NO BAKED TEXT]
// ═════════════════════════════════════════════════════════════════
});
