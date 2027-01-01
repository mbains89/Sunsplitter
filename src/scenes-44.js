// Sunsplitter — scenes-44.js
// 0.28.1c size hygiene. Pure mechanical. promises: make/r tomas + elias + sela + mira
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  prom_make_tomas: {
    image: "images/prom_make_tomas.jpg", // SUN-TIGHT-RUN-01: his answer (prom_r_tomas) is told on the next screen, so the plate is here
    onEnter: () => {
      if (!isAlive("tomas") || state.promises.tomas) {
        return state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt";
      }
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.prom_make_tomas(); // SUN-SECOND-TELLING-03
      let t = `${bayBare() ? "Tomas is going through an empty tray, in case something lived. Nothing did. He puts the dead sprouts in a tin." : "Tomas is thinning sprouts into a tin, for his supper, because nothing green dies twice on his watch."}

Tomas: In the annex I did the arithmetic every day. The vault on one side, and me on the other. I know exactly what I decided, because I'm standing here, and a third of the seed isn't.`;
      if (state.flags.manifest_lie) {
        t += `\n\nTomas: You logged my hunger as breach loss. I carry that with you now. So this is me asking the one who shares my books, not the Commander who keeps them.`;
      }
      t += `\n\nHe sets the tin down.\n\nTomas: One day you'll have to choose like that, with all of us in it. Who comes first, us or the vault?`;
      return t;
    },
    choices: [
      { text: `"If the vault and the living need the same mercy, the living get it."`,
        flag: { prom_tomas: true },
        remember: "You promised Tomas the living get the mercy before the vault.",
        next: "prom_r_tomas" },
      { text: `"You'll get my answer when the ship asks the question."`,
        next: "prom_r_tomas" }
    ]
  },

  // PRE: entered from prom_make_tomas only | WRITES: onEnter promises.tomas (idempotent) | DEATH: none | IMG: reuse
  prom_r_tomas: {
    image: "images/prom_make_tomas.jpg",
    onEnter: () => {
      if (!state.promises.tomas) state.promises.tomas = state.flags.prom_tomas ? "made" : "declined";
    },
    get text() {
      if (!isAlive("tomas")) return `The tin stays where he left it.`;
      return state.promises.tomas === "made"
        ? `Tomas takes the sprouts up again, slower, like the work got lighter and he doesn't trust it.

"Thank you," he says. "I won't let you forget it, mind. But thank you."`
        : `Tomas nods at the tin, not at you. "That's fair," he says. "I'd sooner have no answer than a wrong one. Think about it, though."`;
    },
    get choices() {
      const back = state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt";
      return [ { text: "Leave him to the trays.", next: back } ];
    }
  },

  // PRE: isAlive(elias) && !promises.elias | WRITES: choice flag + remember | DEATH: none | IMG: reuse
  // SUN-SIGNAL-RETURN-01: entered only from the transmission detour, so every exit goes back to the
  // signal decision while flags.signal is unset (vault_voice once it is set).
  prom_make_elias: {
    image: "images/prom_make_elias.jpg",
    onEnter: () => {
      if (!isAlive("elias") || state.promises.elias) return state.flags.signal ? "vault_voice" : "transmission";
    },
    get text() {
      let t = `Elias is down at the Deck Four seal with a hand lamp, and his ear against the frame. Four of his people were on the other side when he shut it, on the day you left.`;
      if (state.flags.ship_memory) {
        t += `\n\nElias: The ship recorded what was said at this door that day. The recording was damaged, and it's mending itself. Last night I got three pieces: half a voice, half of a crew list, and one that I can't make out.`;
      } else {
        t += `\n\nElias: The ship recorded what was said at this door that day, when the boarding tube was still on the other side of it. The recording was damaged. Now it's coming back, in pieces. Nobody built it to do that.`;
      }
      t += `\n\nHe turns the lamp off.\n\nElias: There are four names of mine in there somewhere. If it gives one back, I don't want to read it off a notice.\n\nHe'd like to be told first, and he isn't going to ask. What do you say?`;
      return t;
    },
    choices: [
      { text: `"You'll hear it from me first."`,
        flag: { prom_elias: true },
        remember: "You promised Elias first word if Deck Four comes back.",
        next: "prom_r_elias" },
      { text: "\"Everybody hears it together.\"", next: "prom_r_elias" }
    ]
  },

  // PRE: entered from prom_make_elias only | WRITES: onEnter promises.elias (idempotent) | DEATH: none | IMG: reuse
  prom_r_elias: {
    image: "images/prom_make_elias.jpg",
    onEnter: () => {
      if (!state.promises.elias) state.promises.elias = state.flags.prom_elias ? "made" : "declined";
    },
    get text() {
      if (!isAlive("elias")) return `The seal keeps its own watch.`;
      return state.promises.elias === "made"
        ? `"Right," says Elias. He picks up the lamp. He gets as far as the corner, and stops there, and doesn't turn round.

"First," he says. "Not first after the officers."

You say that you know what first means. He goes off down the corridor, at the same speed as always.`
        : `"Understood," says Elias. He turns the lamp on again, and starts to check the seal, from the top, all the way round. He had just finished checking it when you came.`;
    },
    get choices() {
      return [ { text: "Leave him the corridor.", next: state.flags.signal ? "vault_voice" : "transmission" } ];
    }
  },

  // PRE: isAlive(sela) && !promises.sela | WRITES: choice flag + remember | DEATH: none | IMG: reuse
  prom_make_sela: {
    image: "images/quiet_sela.jpg",
    onEnter: () => {
      if (!isAlive("sela") || state.promises.sela) return "lead_prompt";
    },
    get text() {
      let t = `Sela is adjusting her lamp. She turns the collar by a very small amount, and looks at the wall, and turns it back.

Sela: I have been watching people go past the vault. They go without things for what is in it, and they cannot be angry with it. So one day they will need somebody else to be angry with.

Sela: I am the nearest. I paint circles on the walls, and nobody can say what they are for.`;
      if (state.flags.sela_vault_vow === "accepted") {
        t += `\n\nSela: You have promised that you will not use your rank to put me inside the vault. I am speaking now of the other direction. One day a number of people may ask you to put me out.`;
      }
      t += `\n\nShe sets the lamp to yellow.\n\nSela: It is not today. But when they want somebody to blame, will you let them have me?`;
      return t;
    },
    choices: [
      { text: `"No. I won't let them have you."`,
        flag: { prom_sela: true },
        remember: "You promised Sela no one would make her the price of their fear.",
        next: "prom_r_sela" },
      { text: `"I can't promise. I'll decide on the day."`,
        next: "prom_r_sela" }
    ]
  },

  // PRE: entered from prom_make_sela only | WRITES: onEnter promises.sela (idempotent) | DEATH: none | IMG: reuse
  prom_r_sela: {
    image: "images/quiet_sela.jpg",
    onEnter: () => {
      if (!state.promises.sela) state.promises.sela = state.flags.prom_sela ? "made" : "declined";
    },
    get text() {
      if (!isAlive("sela")) return `The lamp finishes its cycle alone.`;
      return state.promises.sela === "made"
        ? `Sela is twenty. For a moment she looks it, and she can't find anywhere to put her hands.

"I do not keep many of the things that people say to me," she says. "I will keep that one. I will put it with the seeds, where it is cold, and I will know which drawer it is in."`
        : `"I see," says Sela. "Thank you. It is better to know what to pack."

She isn't angry. She goes back to the lamp, and turns the collar by a very small amount, and looks at the wall.`;
    },
    choices: [ { text: "Leave her the lamp's hour.", next: "lead_prompt" } ]
  },

  // PRE: isAlive(mira) && !promises.mira | WRITES: choice flag + remember | DEATH: none | IMG: reuse
  prom_make_mira: {
    image: "images/mira.jpg",
    onEnter: () => {
      if (!isAlive("mira") || state.promises.mira) return "pursuit_window";
    },
    text: () => `Mira has a panel open, and a printout taped up next to it. She has her sleeve rolled up, and there's a bruise the whole way round her arm.

Mira: Junction eleven shut at 0413, with me in the door. There's a safety rule. It had decided that I was the fault.

Mira: A committee wrote that, eight years before any of this, and they're all dead. At 0446 I got the door open my way. It checks my work twice. It never checks theirs.

She has gone quite pink.

Mira: So who decides what happens to us? The people who built her, or the people in her?`,
    choices: [
      { text: `"The people in her. I promise."`,
        flag: { prom_mira: true },
        remember: "You promised Mira that the people in the ship decide, and not the people who built it.",
        next: "prom_r_mira" },
      { text: `"The people who built her get a vote."`,
        next: "prom_r_mira" }
    ]
  },

  // PRE: entered from prom_make_mira only | WRITES: onEnter promises.mira (idempotent) | DEATH: none | IMG: reuse
  prom_r_mira: {
    image: "images/mira.jpg",
    onEnter: () => {
      if (!state.promises.mira) state.promises.mira = state.flags.prom_mira ? "made" : "declined";
    },
    get text() {
      if (!isAlive("mira")) return `The panel closes on schedule.`;
      return state.promises.mira === "made"
        ? `Mira takes the printout down. She folds it in half, and then in half again, and puts it in her top pocket, and does up the button.

"I'm writing down the time that you said that," she says. She does. "I'll hold you to it. I'm not going to allow any tolerance, plus or minus. They can have a memorial. They can't have the controls."`
        : `"A vote," says Mira. She works it out. "There's a handful of us. There are several billion of them." She looks at the panel. "Then I already know how it comes out. It comes out like this."`;
    },
    choices: [ { text: "Leave her the panel.", next: "pursuit_window" } ]
  },

  // ═══════════════ B. POST-CRISIS TEST CHAIN ═══════════════
  // breath_after / custody_after → prom_vent → prom_deck4 → prom_line → prom_direct → faction_split
  // SUN-PROMISE-FORWARD-01 (decision 27c): pre-crisis, prom_line runs from act3_lethal_lena_clock,
  // prom_deck4 from act3_lethal_elias_order and prom_direct from act3_lethal_mira_board, each returning
  // to its lethal. A promise tested there is no longer "made", so this ladder skips it.

  // PRE: crisisPath breath && promises.amara made && isAlive(amara) && ladder(jiro→vess) | WRITES: onEnter prom_line_other | DEATH: none here | IMG: reuse
});
