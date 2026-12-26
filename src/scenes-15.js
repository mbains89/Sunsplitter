// Sunsplitter — scenes-15.js
// 0.29 Cascade Allusive: Jiro night shift + Tomas vault bolts
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════
  // SCENE_IDS: observation_nightshift, observation_nightshift_ask,
  //   observation_nightshift_leave
  // VERSION: 0.29        TICKET: Cascade Allusive 4/6
  // PACKAGE: Night Shift
  // SPINE: adjacent after act3_reckoning_briefing; exits to act3_lethal_lena_clock
  // PRECONDITIONS: isAlive("jiro"); one-shot inherited from briefing route
  // STATE WRITES: none; pure texture; future private hook remains cold
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: every node redirects when !isAlive("jiro")
  // IMAGE: REUSE images/observation.jpg; NO ART_REQUEST
  // LANE RULE: no reference to Mira's change orders, ever
  // ═════════════════════════════════════════════════

  act3_reckoning_briefing: {
    image: "images/cascade_records.jpg",
    onEnter: () => {
      if (isAlive("lena")) state.flags.clock_known = true;
    },
    text: () => {
      const told = toldOtherwise("act3_reckoning_briefing"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03
      if (told) return told;
      // SUN-STORY-CALLS-01 (one day count): days run from the breach. The fourteen months was the first
      // sweep's figure at the old thrust, so only a crew that heard it (flags.planet) is told what changed.
      const sweep = state.flags.planet ? ` The first sweep's fourteen months was a figure at the old thrust.` : ``;
      let t = `Jiro briefs standing, charts spread, voice steadier than his hands.

"Position: confirmed to inside forty kilometers. Arrival window: opens day one hundred eighty-one, closes day one hundred eighty-four, counted from the breach. Insertion: one corridor, one pass. That's what the burn bought, and that's what it cost.${sweep}`;
      if (state.flags.margin_spent_extra) {
        t += ` The cycle we waited narrowed the corridor further. Still one pass. Thinner.`;
      }
      // SUN-NEW-PLAYER-01: what the landing asks for, said while there is still time to keep it. In both tellings.
      t += ` Going down needs ten in the stores, six of us, most of a hull and most of a vault. That's at the bottom of the sheet, so nobody has to find it out on the day.`;
      if (state.flags.vault_sacrifice === "living") t += ` We don't have most of a vault. That's at the bottom as well.`;
      t += `"`;
      // SUN-FINAL-DESTINATION-READ-01: the window names where it opens, and that nobody has ordered
      // the ship through it, so final_choice's "no destination" and its rogue-planet option read true.
      if (state.flags.planet === "deferred") {
        t += `\n\nNobody asks where. Everyone already knows: the rogue planet from the first sweep, the one you told to wait. Now it has a window. Going through it is still an order, and nobody has given that one.`;
      } else if (state.flags.planet !== "committed") {
        t += `\n\nNobody asks where. The charts answer anyway: one body inside the corridor, a rogue planet, starless, ice over rock. Going there would be an order, and nobody has given that one.`;
      }
      if (state.flags.planet === "committed") t += `\n\nThe room goes quiet. You picked that planet when it was a smudge on a sweep and the date was a guess. Now there's a window three days wide, and three days can be missed.`;
      else t += `\n\nThe room goes quiet. For weeks every plan aboard has been a guess, and you could be generous with a guess. Nobody can round anything off anymore.`;
      if (isAlive("lena")) {
        t += `\n\nLena breaks it, because of course she does. "He did my math while he was at it. I asked — don't make faces. Ninety to a hundred twenty cycles, and he refused to give me the kind number. First honest prognosis I've had that I didn't write myself."

"Insufficient data would have been a lie," Jiro says. "You had sufficient data."

Day one hundred eighty-one is on the board behind him. Nobody does the subtraction out loud.`;
        // SUN-CALLBACKS-01: the first order on her chart, cited by the one who charted it. Text only.
        if (state.flags.rourke === "stopped") t += `\n\nLena, to the board: "Rourke's chart still reads: treatment stopped, by order. I haven't amended it. The prognosis under it was mine, and it was correct. Both entries stand."`;
      }
      if (isAlive("sela")) {
        t += `\n\n"I would rather know," Sela says. "I understand if others would not. They may be angry with the ice. They should not be angry with Jiro."`;
      }
      // SUN-ONE-STORY-01: she was silent from here to the vault. The number is on her hand if you follow.
      if (isAlive("amara")) t += `\n\nAmara has borrowed the grease pencil. She writes something on the back of her hand, and she is gone before the charts are rolled up.`;
      return t;
    },
    choices: [
      { text: "Dismissed. Get some rest — that's an order that includes you, Jiro.", flag: { said_brief: "rest" }, next: "observation_nightshift" },
      { text: "Ask him what is down there.", flag: { said_brief: "down" }, next: "observation_nightshift", reply: [`"A surface I can chart, and whatever is under it, which I can't," Jiro says. "It may be water. I have no figure for that." He begins to roll up the charts, and stops. "I can tell you to the hour when we'd find out. I have not been able to say that about anything for some time."`] },
      { text: "Go after Amara.", next: "amara_rows", alive: "amara" }
    ]
  },

  observation_nightshift: {
    image: "images/observation.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_lethal_lena_clock"; },
    text: () => {
      let t = whereToList(); // SUN-LAST-SUPPER-01: src/scenes-116.js
      t += `Jiro has his charts out under the big window, with one small lamp. It isn't enough to work by.\n\n"I always had the night shift," he says. "You could trust the instruments more when nobody was walking about. I've kept it. It's only habit."\n\nHe squares up a sheet of paper. He doesn't look at you.\n\n"I've found the burn that got us off the pad," he says. "It was worked out nine weeks before the cascade. Somebody asked for it in June. There's a line for the name, and there isn't a name on it."`;
      // SUN-CALLBACKS-01: the dead get a final position logged. Text only; no cause named.
      const first = typeof firstAttributableDeath === "function" ? firstAttributableDeath() : null;
      if (first && leftBehind(first.who)) t += `\n\nHe turns over one more chart. "${first.name}," he says. "Last position logged, four kilometers behind a heading that we don't hold any more. I'm less sure of it every day. I keep it up to date."`; // SUN-LEFT-BEHIND-01
      else if (first) t += `\n\nHe turns over one more chart. "${first.name}," he says. "Final position logged. Error, nothing. It's the only one aboard that I can give you to the centimeter." He puts it back exactly where it was.`;
      return t;
    },
    choices: [
      { text: "Ask him who he thinks it was.", flag: { said_june: "ask" }, next: "observation_nightshift_ask", alive: "jiro" },
      { text: "Let it lie.", flag: { said_june: "lie" }, next: "observation_nightshift_leave", alive: "jiro" }
    ]
  },

  observation_nightshift_ask: {
    image: "images/observation.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_lethal_lena_clock"; },
    text: `"Where we are, I can give you to forty kilometers," says Jiro. "Why, I can't give you at all. There isn't a column for it." He moves the lamp an inch, and it isn't any better. "Not tonight."`,
    choices: [ { text: "Return to the work.", next: "act3_lethal_lena_clock" } ]
  },

  observation_nightshift_leave: {
    image: "images/observation.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_lethal_lena_clock"; },
    text: `Jiro rolls up the chart. It makes a small sound, like a door being shut by somebody polite.`,
    choices: [ { text: "Return to the work.", next: "act3_lethal_lena_clock" } ]
  },

  // ═══════════════════════════════════════════════════════════
  // Package C — "Vault needs a face"
  // ═══════════════════════════════════════════════════════════

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════
  // SCENE_IDS: hold_bolts (hold_bolts_again/_silent folded into its replies, SUN-DIET-REPLY-FOLD-01)
  // VERSION: 0.29        TICKET: Cascade Allusive 3/6
  // PACKAGE: The Bolts
  // SPINE: adjacent after act3_vault_face / act3_vault_face_read;
  //   exits to act3_spine_next
  // PRECONDITIONS: isAlive("tomas"); one-shot inherited from vault-face route
  // STATE WRITES: none; pure texture
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: every node redirects when !isAlive("tomas")
  // IMAGE: REUSE images/vault.jpg; NO ART_REQUEST
  // PHRASE: tier-four line remains reserved; do not place in text
  // ═════════════════════════════════════════════════

  // SUN-SPINE-PLATES-01: IMAGE: REUSE images/bridge_briefing_charts.jpg (the vault floor from its gantry, the
  // Commander from behind and faceless); it was never shown before.
  act3_vault_face: {
    image: "images/bridge_briefing_charts.jpg",
    text: () => {
      const told = toldOtherwise("act3_vault_face"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
      if (told) return told;
      let t = `Third watch. You take the long way back. ${leftBehind("tomas") ? "Two decks up there is a collar with nothing on the other side of it" : "Two decks up the annex still smells of soil"}; down here the vault is odorless, ${{
        living: `some of the gauges have stood lower since your order, and a light is on that shouldn't be.`,
        future: `the gauges have not dropped since your order, and a light is on that shouldn't be.`
      }[state.flags.vault_sacrifice] || `and a light is on that shouldn't be.`}`;
      if (isAlive("sela")) {
        t += `\n\nSela is sitting with the manifest terminal, reading aloud to a room of frost and steel. She does not stop when you come in. She finishes the entry first.

"E-6103. Female. Donor pair deceased, Jakarta arcology. Name field completed at deposit: Noor."

She looks up. "Most of the name fields are empty. The parents left the naming to whoever will raise them. Some could not bear to choose. This pair could not bear not to." Her finger rests beside the line, not on it. "I read one entry aloud each day. I did not begin at the first. I began a little way before her, because she has a name. There are one hundred forty thousand and six. I will not finish. But each one that I reach has been said once, out loud, by somebody living, inside the ship that carries her."`;
      } else if (isAlive("elias")) {
        t += `\n\nElias is at the manifest terminal. He doesn't startle, because he heard you thirty meters ago.

"Started at one," he says. "E-0001 through E-0027 so far. One a shift." He turns the tablet so you can see today's line. "This one has a name filled in. E-6103 — I skipped ahead once, to check if any did. Noor. Jakarta. Parents dead."

He sets the tablet down flat. "I count exits. My whole life. These don't have any yet. Somebody should still be counting them."`;
      } else {
        t += `\n\nThe terminal is dark and no one is here to read it, so you read it yourself, for the first time — the manifest, entry by entry, one hundred forty thousand and six lines of the argument the vault has never once made out loud.

Most of the name fields are empty. At E-6103 one isn't. Female. Donor pair deceased, Jakarta arcology. Name field completed at deposit: Noor. Two people on a dying planet filled in a form for a person who does not exist yet, and could not bear to leave that line blank.

You say it out loud, once, to the frost. It is the first name anyone has spoken in this room.`;
      }
      return t;
    },
    get choices() {
      const opts = [];
      if (isAlive("sela") || isAlive("elias")) {
        opts.push({ text: "Read the next one.", next: "act3_vault_face_read" });
      }
      opts.push({ text: "Stay until the entry's done, then go quietly.", next: "hold_bolts", reply: [isAlive("sela") || isAlive("elias") ? `You wait until the line's finished, and the mark has been made beside it. Then you go out the way you'd leave a room with somebody asleep in it.`
        : `The line goes up off the top of the screen, and the next one comes, and the name on it is blank. You wait until that one has gone by as well.`] });
      opts.push({ text: "Leave the light on behind you.", next: "hold_bolts", reply: [isAlive("sela") || isAlive("elias") ? `The board has logged it before you're ten steps away. VAULT LIGHT, ON. Under REASON, somebody has put: READING.`
        : `The board has logged it before you're ten steps away. VAULT LIGHT, ON. NO REASON GIVEN. Nobody goes back to turn it off.`] });
      return opts;
    }
  },

  act3_vault_face_read: {
    image: "images/vault.jpg",
    onEnter: () => { state.flags.vault_face_read = true; },
    text: () => {
      let t = `You read the next line. E-6104. Male. Donor pair deceased. The name field is empty, so you read the emptiness too, the way you'd log a silence on a comm check.`;
      if (isAlive("sela")) {
        t += `\n\nSela does not thank you. She moves her finger down to the following entry and waits — the way people wait for a thing they expect to continue. Tomorrow's line is yours now, if you want it. She will not ask. She has already spent the words.`;
      } else if (isAlive("elias")) {
        t += `\n\nElias slides the tablet the rest of the way over and doesn't watch you read it. He watches the vault. When you finish he takes the tablet back and marks the count forward by one, in his own column, next to yours.`;
      }
      return t;
    },
    choices: [
      { text: "Back to the watch.", next: "hold_bolts" }
    ]
  },

  hold_bolts: {
    image: "images/vault.jpg",
    onEnter: () => { if (!isAlive("tomas")) return "act3_spine_next"; },
    get text() { return `Tomas is torquing the vault's deck bolts. ${{
      future: `He does the ones by the hatch twice, now that you have let the corridors go dark for what is in here.`,
      living: `He does the ones under the dead cylinders as carefully as the rest.`
    }[state.flags.vault_sacrifice] || `They do not need it. He does it anyway, on a schedule only he keeps.`}\n\n"I bolted this down myself. There was the weight for this or for a second printer, and a printer would have kept us in shoes."\n\nHe tips his slate: the load-out deviation, his signature at the bottom of it.\n\n"Somebody had to sign for it, and it was me."`; },
    // SUN-DIET-REPLY-FOLD-01 (L-057): his answer is the reply; hold_bolts_again/_silent retired.
    choices: [
      { text: "You'd sign it again?", flag: { said_bolts: "sign" }, next: "act3_spine_next", alive: "tomas",
        reply: [{ who: "tomas", text: `"Ask me on a day the trays are full," Tomas says. "You'll get a cleaner answer, and it'll be worth less."` }] },
      { text: "Say nothing.", flag: { said_bolts: "nothing" }, next: "act3_spine_next", alive: "tomas",
        reply: [{ who: "tomas", text: `"Check the torque yourself if you want," Tomas says. "The bolts hold. That was never the question."` }] }
    ]
  },

  // Spine after vault face → Vess window (0.24) then tomas_break / pregnancy / faction
});
