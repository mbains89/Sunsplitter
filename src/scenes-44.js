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
      let t = `Tomas is thinning sprouts into a tin he'll eat from later, because nothing green dies twice on his watch.

"I did the arithmetic in the annex every day," he says. "Vault on one side, me on the other. I know exactly what I decided, because I'm standing here and a third of the germplasm isn't."`;
      if (state.flags.manifest_lie) {
        t += `\n\n"You logged my hunger as breach loss. I carry that with you now. So this is me asking the one who shares my books, not the Commander who keeps them."`;
      }
      t += `\n\nHe sets the tin down. "One day the ship puts that sum in front of you with people in it. I'd like to know now what kind of answer you are."`;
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

"Then I'll hold the vault to it too. It's outlived every promise anyone made near it. Not this one. I'll see to that."`
        : `Tomas nods at the tin, not at you. "Fair. The annex taught me the difference between refusing an answer and not having one yet. I'll wait. The vault's patient. Hunger isn't."`;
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
      let t = `Elias is down at the Deck Four seal with a hand lamp. He has got his ear against the frame.`;
      if (state.flags.ship_memory) {
        t += `\n\n"It gave back three pieces last night," he says. "Half a voice. Half of a crew list. I don't know what the other one is. It eats what was in there, and then it puts it together again. Nobody built it to do that."`;
      } else {
        t += `\n\n"Things are coming back up," he says. "The ship takes in what Deck Four used to be, and it comes out as records. Pieces of them. Nobody built it to do that."`;
      }
      t += `\n\nHe turns the lamp off. "Four of my people were in there," he says. "If it gives one of them back, somebody's going to hear it before anybody else does."

He waits. He isn't going to ask.`;
      return t;
    },
    choices: [
      { text: `"If Deck Four comes back, you hear it from me first."`,
        flag: { prom_elias: true },
        remember: "You promised Elias first word if Deck Four comes back.",
        next: "prom_r_elias" },
      { text: "Say nothing.", next: "prom_r_elias" }
    ]
  },

  // PRE: entered from prom_make_elias only | WRITES: onEnter promises.elias (idempotent) | DEATH: none | IMG: reuse
  prom_r_elias: {
    image: "images/work_elias.jpg",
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
      let t = `Sela is adjusting the lamp. She turns the collar by a very small amount, and looks at the wall, and turns it back.

"I have been watching people go past the vault," she says. "They walk faster there. They go without things for the sake of what is in it, and they are not allowed to be angry with it. It has not done anything. So they will need somebody else." She thinks about it quite calmly. "I am the nearest. I paint circles on the walls, and nobody can say what they are for. I cannot say it myself."`;
      if (state.flags.sela_vault_vow === "accepted") {
        t += `\n\n"You have promised that you will not use your rank to put me inside the vault," she says. "I am speaking now of the other direction. One day a number of people may ask you to put me out."`;
      }
      t += `\n\nShe sets the lamp to yellow. "It is not today," says Sela. "I only thought that you would like to know what the weather is."`;
      return t;
    },
    choices: [
      { text: `"No one will use you as the price of their fear."`,
        flag: { prom_sela: true },
        remember: "You promised Sela no one would make her the price of their fear.",
        next: "prom_r_sela" },
      { text: `"I'll answer the crowd when the crowd asks."`,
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
    text: () => `Mira has a panel open, and she has taped a printout up next to it. She has underlined something twice. For Mira, that's shouting.

"Junction eleven said no to me at 0413," she says. "There's a rule. A committee wrote it, eight years before any of this, and they're all dead. So I did it the way that they wanted. Then at 0446 I did it the way that I wanted, and mine held. Theirs was for a ship with nothing wrong with it."

She has gone quite pink. "It checks everything that I do," says Mira. "It checks it twice. It doesn't check them. They signed the form, and then they died, so it does what they say. I would like to know who's in charge. I don't need it to be me. I'd like it to be somebody who's breathing."`,
    choices: [
      { text: `"The living will decide what the future becomes."`,
        flag: { prom_mira: true },
        remember: "You promised Mira the living decide what the future becomes.",
        next: "prom_r_mira" },
      { text: `"The dead built her. They get a vote."`,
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
