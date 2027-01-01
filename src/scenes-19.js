// Sunsplitter — scenes-19.js
// 0.28.1c size hygiene. Pure mechanical. late: lena clock + sterile
// Strict scene shape only: text | choices | onEnter | image
// SUN-WHOLE-RUN-SLIPS-01: the pump with one line (prom_line) comes right before her alarm. Say how she got from the one to the other.
function lenaSincePump() {
  const who = state.flags.prom_line_other;
  if (!who || !crew[who]) return "";
  if (state.promises.lena === "broken") return `The line that ${crew[who].first} died for kept Lena going for a week. `;
  return state.promises.lena === "kept" ? `Lena was up two days after the pump stopped. ` : "";
}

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
    const since = lenaSincePump();
    if (lenaSaysNo()) return since + lenaSaysNoText(); // SUN-TWO-REFUSALS-01, src/late-alarms.js
    const told = toldOtherwise("act3_lethal_lena_clock"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
    if (told) return since + told;

    // SUN-OPENING-01, SUN-ROMANCE-ARC-01 (L-050), SUN-FEWER-TAPS-01: the night you had, or the first order you gave her, or the dose. One of them.
    let t = since + `An alarm goes off in medbay. It's the one for patients, and there aren't any patients. Lena is holding on to the bench. Her own trace is over the red line.

Lena: Oh. It's me. ${firstSaid(
      state.romance.lena && `Don't put the ${state.pursuit.lena ? "nights" : "night"} on this chart. If you spend anything on me, spend it on the doctor.`,
      state.flags.lena_regen && `I've had the one dose that buys months.`,
      state.flags.lena_authority === true && `I'll sign for it. You said that I'd never have to ask.`,
      state.flags.lena_authority === false && `You wanted your name on anything big. Sign.`,
      `Well, put me down.`)}`;
    t += `\n\nLena: ${state.supplies >= (bigRun() ? 10 : 8) ? `Nearly all of the sterile packs would build a circuit, and that'd hold me up. Or run it off the vault's cradles, and they lose ten.`
      : `There aren't enough sterile packs left to build a circuit that'd hold me up. Run it off the vault's cradles, and they lose ten.`}`;
    t += (livesBloodLine() + roomsWayLine("lena") || livesClockLine()); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
    return t + lenaLastLine(`Lena: If it's neither, I can finish the watch. I won't be starting another one. What do I write?`); // SUN-OPINIONS-02
  },
  get choices() {
    if (!isAlive("lena")) {
      return [{ text: "Continue without medical.", next: "act3_vault_face" }];
    }

    if (lenaSaysNo()) return lenaSaysNoChoices(); // SUN-TWO-REFUSALS-01
    const opts = [
      {
        text: "Use the sterile packs. Lena lives.", flag: { said_lena: "sterile" },
        next: "act3_lethal_lena_sterile",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "lena"
      },
      {
        text: "Use the vault's power. Lena lives, and some embryos don't.", flag: { said_lena: "power" },
        next: "act3_lethal_lena_power",
        effects: { embryos: -10 },
        requires: { embryos: { min: 10 } },
        alive: "lena"
      }
    ];

    opts.push(...livesBloodChoice(), ...roomsWayChoice("lena")); // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    opts.push(...lenaOpinionChoices(opts)); // SUN-OPINIONS-02
    opts.push({
      text: state.flags.vault_sacrifice === "future"
        ? "Leave the power where it is. Lena finishes her watch, and she dies."
        : "Do nothing. Lena finishes her watch, and she dies.",
      next: "act3_lethal_lena_end",
      requires: willDo("lena"),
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
    return `The circuit won't hold its pressure, and then it won't again, and then it does. On the wall, Lena's trace comes back under the red line. You both watch it for a while, in case it was only being polite.

There's paper all over the floor. She counts the empty wrappers before she'll sit down.

Lena: I'm not mended. I'll do. Who's next?`;
  },
  get choices() {
    return [{ text: state.flags.alarm_lena === "half" ? "Leave the sign up on the door." : "Leave the shelf empty, where people can see it.", next: "act3_vault_face" }];
  },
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
