// Sunsplitter — scenes-20.js
// 0.28.1c size hygiene. Pure mechanical. late: lena power + end
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

act3_lethal_lena_power: {
  onEnter: () => {
    if (!isAlive("lena")) return "act3_vault_face";
    delete state.dying.lena;
  },
  get text() {
    if (!isAlive("lena")) return `The vault transfer remains in the power log. Medical is empty.`;
    if (state.flags.alarm_lena === "vault") return lenaVaultText(); // SUN-TWO-REFUSALS-01
    if (toldAgain()) return TOLD_AGAIN.act3_lethal_lena_power(); // SUN-AFTER-THE-RING-01
    return `The pumps at the far end of the vault go off, one at a time. You can hear each of them stop. The number goes down by ten, and only after that do the lamps in medbay come all the way up.

On one screen Lena's trace drops back under the red line. On the other one, the number for the vault stays where it is.

She looks at the vault's first. Then she takes her own pulse.

"That's two patients," says Lena. "Leave them both up on the wall, where I can see them."`;
  },
  choices: [
    { text: "Leave them both up.", next: "act3_vault_face" }
  ],
  image: "images/medbay_dim.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_lena_end
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Lena — The Last Sterile Field
// SPINE:    off-spine, reached via act3_lethal_lena_clock final choice
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   requires: isAlive('lena')
//   requires: Boolean(state.dying.lena)
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   Future branch onEnter sets: state.dying.lena = 'resources diverted to the vault'
//   all other branches onEnter sets: state.dying.lena =
//     'kept working until the clock ran out'
//   onEnter calls: kill('lena', state.dying.lena)
//   kill appends 'lena' to state.dead, decrements state.survivors by 1,
//     and sets state.deathCause.lena = state.dying.lena
//   writes NOTHING else.
//
// DEATH EXPOSURE: Lena dies onEnter
// DEAD-SPEECH CHECK: post-onEnter text contains no Lena dialogue or action;
//   only instruments, work product, and witnessed absence
// IMAGE: images/covered_body.jpg [REUSE rourke_end; EXISTS]
// ═════════════════════════════════════════════════════════════════
act3_lethal_lena_end: {
  onEnter: () => {
  // SUN-LEGACY-DEATHBEAT-01: a resume without the sceneEntered marker re-runs onEnter after this
  // scene already wrote the death; render the beat instead of redirecting past it.
    if (state.dead.includes("lena") && state.deathCause &&
        ["resources diverted to the vault", "kept working until the clock ran out"].includes(state.deathCause.lena)) return;
    if (!isAlive("lena") || !state.dying || !state.dying.lena) {
      return "act3_vault_face";
    }
    state.dying.lena = state.flags.vault_sacrifice === "future"
      ? "resources diverted to the vault"
      : "kept working until the clock ran out";
    kill("lena", state.dying.lena);
  },
  get text() {
    const keptVault = state.dying && state.dying.lena === "resources diverted to the vault";
    if (state.flags.alarm_lena === "hers") return lenaHersText(keptVault); // SUN-TWO-REFUSALS-01
    if (toldAgain()) return TOLD_AGAIN.act3_lethal_lena_end(keptVault); // SUN-AFTER-THE-RING-01
    return keptVault
      ? `The power stays with the vault, so medical stays on the small lamps.

It's quiet in there at the end of the watch. Everybody's treatment is written up, in square capitals, all except one. The last reading on Lena's own line is from 03:17. The sterile packs are on the tray, and nobody has opened them. On the wall the number for the vault hasn't moved.

Her coat is on the hook. ${visibleLivingCrewCount() > 1 ? "There are two people sitting outside, waiting to be seen." : "The bench outside is empty."}`
      : `She worked the whole watch. You can follow it down the board: everybody's treatment is written up, in square capitals, with the times, all except one.

The last reading on Lena's own line is from 03:17. The last thing in her handwriting is about somebody else. It says 110 OVER, and then it doesn't say over what.

Her coat is on the hook. ${visibleLivingCrewCount() > 1 ? "There are two people sitting outside, waiting to be seen." : "The bench outside is empty."}`; // SUN-LATE-ALARMS-01
  },
  // SUN-DEATH-REACTIONS-01: one living voice answers the death, once, at the top of the next screen.
  get choices() {
    const reply = livesLenaEndReply() || (isAlive("tomas") // SUN-CREW-LIVES-01
      ? { who: "tomas", text: `"She told me that I'd live," says Tomas, at the medbay hatch. "She said it in that bored voice. She kept that one for things that were true. Put her on the board as Lena, would you? Don't put medical."` }
      : isAlive("elias")
        ? { who: "elias", text: `Elias takes the keys to medbay off her hook, and puts them on his belt. "Until there's somebody," he says. He goes on standing there.` }
        : isAlive("jiro")
          ? { who: "jiro", text: `Jiro logs it before anyone asks. "Lena Voss. Medical, oh-three-seventeen. Final position."` }
          : `Nobody says anything on the medical channel. The next roster prints without her. Nobody had to tell it.`);
    return [
      { text: visibleLivingCrewCount() ? nearlyAlone() ? `Go and tell ${lastOneName()}.` : "Go out and tell them." : "Shut the door after you.", next: "act3_vault_face", reply: [reply, livesPoppiesEndReply()].filter(Boolean) } // SUN-CREW-LIVES-02
    ];
  },
  image: "images/covered_body.jpg"
},

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: act3_lethal_tomas_cost
// VERSION:  0.25.0        TICKET: Lethal opportunities
// PACKAGE:  Tomas — The Cost Comes Back
// SPINE:    on-spine after tomas_break
//
// PRECONDITIONS (live predicates, evaluated at render — never baked
// at author time; must remain true if later versions add death vectors):
//   rendered branch requires: isAlive('tomas')
//   rendered branch requires: state.recovered.tomas === true
//   pure Future branch requires: flags.vault_sacrifice === 'future' and
//     (flags.tomas === 'future' or hasMark('tomas', 'broke'))
//   pure Future branch also requires: one living stranded cast member
//   recovery-debt branch requires: !flags.trays_dead
//   otherwise onEnter redirects: act3_lethal_elias_order
//
// STATE WRITES (exhaustive — every mutation this scene can cause):
//   choice 1 effects: state.supplies -= 8
//   pure Future choice 2 effects: state.embryos -= 8
//   recovery-debt choice 2 effects: state.integrity -= 7
//   lethal choice writes NOTHING here; destination onEnter owns death
//   writes NOTHING else.
//
// DEATH EXPOSURE: can kill tomas via the final choice
// DEAD-SPEECH CHECK: Tomas dialogue/action guarded by isAlive('tomas'); the
//   stranded named character is chosen through isAlive() and does not speak
// IMAGE: images/tomas_break.jpg [REUSE tomas_break; EXISTS]
// ═════════════════════════════════════════════════════════════════
});
