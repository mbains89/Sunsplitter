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
      ? `The two of you got past the shared line. There was always another entry on her chart, underneath it.\n\n` : ``;
    let t = seam + `An alarm goes off in medbay. It's the one for patients, and there aren't any patients.

Lena has got hold of the edge of the bench. She looks round the room for whoever it is, and she picks up the slate, so as to be ready.

"Who's hurt?" she says.

There's only one trace up on the wall. It has gone over the red line. She drew that line herself, ${leftBehind("jiro") ? "and she wouldn't say what it was for" : "on the day that Jiro did her sum for her"}. She looks at it for about as long as it takes to read a name.

"Oh," says Lena. "It's me. Well, put me down."`;

    // SUN-OPENING-01: the first order you gave her comes back on her own chart. Text only.
    if (state.flags.lena_authority === true) {
      t += `\n\nShe signs for it herself. You gave her that on the first day, and said that she'd never have to ask. She doesn't look up to see whether you still mean it.`;
    } else if (state.flags.lena_authority === false) {
      t += `\n\nShe fills in the line. Then she turns the slate round, and holds out the stylus.\n\n"You wanted your name on anything big," she says. "If it was anybody else, I'd have started by now. It's me, so I'll wait. Sign."`;
    }

    if (state.flags.lena_regen) {
      t += `\n\nThere was one dose of the stuff that buys months, and she has had it. The drawer that it was in is still cold.`;
    }
    // SUN-ROMANCE-ARC-01 (L-050): the private debt lands inside the hard decision. Text only.
    if (state.romance.lena) {
      t += `\n\nShe says the next part quietly. "Don't put the ${state.pursuit.lena ? "nights" : "night"} on this chart," says Lena. "If you spend anything on me, spend it on the doctor. I don't want it as a present."`;
    }

    t += `\n\n${state.supplies >= 8 ? `There are enough sterile packs left to build a sealed trauma circuit, if you open nearly all of them, and it would keep her on her feet. It wouldn't mend her. Or you could run it off` : `A sealed trauma circuit would keep her on her feet. It wouldn't mend her. There aren't enough sterile packs left to build one, but you could run it off`} the bus that feeds the vault cradles, and then the number for the vault would go down by ten.

If you don't do either, Lena can finish the watch. She won't be starting another one.`;
    return t + livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
  },
  get choices() {
    if (!isAlive("lena")) {
      return [{ text: "Continue without medical.", next: "act3_vault_face" }];
    }

    if (lenaSaysNo()) return lenaSaysNoChoices(); // SUN-TWO-REFUSALS-01
    const opts = [
      {
        text: "Open the sterile packs, and build it. Lena stays on her feet.", flag: { said_lena: "sterile" },
        next: "act3_lethal_lena_sterile",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "lena"
      },
      {
        text: "Take the power from the vault. Lena lives, and the vault pays.", flag: { said_lena: "power" },
        next: "act3_lethal_lena_power",
        effects: { embryos: -10 },
        requires: { embryos: { min: 10 } },
        alive: "lena"
      }
    ];

    opts.push(...livesBloodChoice(), ...roomsWayChoice("lena")); // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    opts.push({
      text: state.flags.vault_sacrifice === "future"
        ? "Leave the power where it is. Let Lena finish her watch."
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
    return `The number for the stores goes down by eight. There's paper all over the floor.

The circuit won't hold its pressure, and then it won't again, and then it does. On the wall, Lena's trace comes back under the red line. You both watch it for a while, in case it was only being polite.

She counts the empty wrappers before she'll sit down.

"I'm not mended," she says. "I'll do. Who's next?"`;
  },
  choices: [
    { text: "Leave the shelf empty, where people can see it.", next: "act3_vault_face" }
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
