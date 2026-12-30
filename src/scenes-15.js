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
      const f = state.flags, late = f.margin_spent_extra;
      let t = `Jiro stands up to give his report, with the charts spread out. His voice is steadier than his hands.

Jiro: Position, confirmed to inside forty kilometers. We could arrive between day one hundred eighty-one and day one hundred eighty-four, counted from the breach. There's one corridor, and one pass. That's what the burn bought.`;
      if (f.planet || late) t += `\n\nJiro: ${f.planet ? `The first sweep's fourteen months was a figure at the old thrust.` : ``}${f.planet && late ? ` ` : ``}${late ? `The day that we waited has made the corridor thinner.` : ``}`;
      // SUN-FINAL-DESTINATION-READ-01: the window names where it opens, and that nobody has ordered
      // the ship through it, so final_choice's "no destination" and its rogue-planet option read true.
      t += f.planet === "deferred" ? `\n\nNobody asks where. It's the rogue planet from the first sweep, the one you told to wait. Going there is still an order, and nobody has given that one.`
        : f.planet !== "committed" ? `\n\nNobody asks where. The charts show one body inside the corridor: a rogue planet, starless, ice over rock. Going there would be an order, and nobody has given that one.`
          : `\n\nYou picked that planet when it was a smudge on a sweep. Now there's a window three days wide, and three days can be missed.`;
      // SUN-NEW-PLAYER-01: what the landing asks for, said while there is still time to keep it. In both tellings.
      t += `\n\nJiro: Going down needs ten in the stores, six of us, most of a hull and most of a vault. ${f.vault_sacrifice === "living" ? `Ours isn't most of a vault. That's at the bottom of the sheet.` : `It's at the bottom of the sheet, so nobody has to find it out on the day.`}`;
      if (isAlive("lena")) {
        t += `\n\nLena: He did my math while he was at it. I asked, don't make faces. Ninety to a hundred and twenty days, and he refused to give me the kind number.

Jiro: Insufficient data would have been a lie. You had sufficient data.

Day one hundred eighty-one is on the board behind him. Nobody does the subtraction out loud.`;
        // SUN-CALLBACKS-01: the first order on her chart, cited by the one who charted it. Text only.
        if (f.rourke === "stopped") t += `\n\nLena: Rourke's chart still reads: treatment stopped, by order. I haven't amended it. Both entries stand.`;
      }
      if (isAlive("sela")) t += `\n\nSela: I would rather know. I understand if others would not. They may be angry with the ice. They should not be angry with Jiro.`;
      // SUN-ONE-STORY-01: she was silent from here to the vault. The number is on her hand if you follow.
      if (isAlive("amara")) t += `\n\nAmara has borrowed the grease pencil. She writes something on the back of her hand, and she is gone before the charts are rolled up.`;
      t += `\n\nJiro: That's the whole sheet. Are there questions?`;
      return t;
    },
    get choices() { return [
      { text: "\"Get some rest, all of you. You too, Jiro.\"", flag: { said_brief: "rest" }, next: "observation_nightshift" },
      { text: "\"What's down there?\"", flag: { said_brief: "down" }, next: "observation_nightshift", reply: [`Jiro: A surface I can chart, and whatever is under it, which I can't. It may be water. I have no figure for that.`, `He begins to roll up the charts, and stops.`, `Jiro: I can tell you to the hour when we'd find out.`] },
      { text: "Go after Amara.", next: "amara_rows", alive: "amara" },
      ...talkOffer("brief")
    ]; }
  },

  observation_nightshift: {
    image: "images/observation.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_lethal_lena_clock"; },
    text: () => {
      let t = whereToList(); // SUN-LAST-SUPPER-01: src/scenes-116.js
      const third = toldThird() ? THIRD_LATE.observation_nightshift().split("\n\n\n") : null; // what he has found, and what he asks
      t += third ? third[0] : `Jiro has his charts out under the big window, with one small lamp. It isn't enough to work by.\n\nJiro: I always had the night shift. You could trust the instruments more when nobody was walking about.`;
      // SUN-CALLBACKS-01: the dead get a final position logged. Text only; no cause named.
      const first = firstAttributableDeath();
      if (first && leftBehind(first.who)) t += `\n\nHe turns over a chart.\n\nJiro: ${first.name}. Last position logged, four kilometers behind a heading that we don't hold any more. I'm less sure of it every day. I keep it up to date.`; // SUN-LEFT-BEHIND-01
      else if (first) t += `\n\nHe turns over a chart.\n\nJiro: ${first.name}. Final position logged. Error, nothing. It's the only one aboard that I can give you to the centimeter.`;
      t += `\n\n${third ? third[1] : `He squares up a sheet of paper. He doesn't look at you.\n\nJiro: I've found the burn that got us off the pad. It was worked out nine weeks before the cascade. Somebody asked for it in June.\n\nJiro: There's a line for the name, and there isn't a name on it. What do you make of that?`}`;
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
    text: `Jiro: Where we are, I can give you to forty kilometers. Why, I can't give you at all. There isn't a column for it.\n\nHe moves the lamp an inch, and it isn't any better.\n\nJiro: Not tonight.`,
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
  // PHRASE: the tier-four line belongs to The Living Ship ending (L-089); do not place in text
  // ═════════════════════════════════════════════════

  // IMAGE: images/sela_reads_names.jpg while Sela is alive (SUN-NEW-PICTURES-01). Without her, the fallback is
  // images/bridge_briefing_charts.jpg (the vault floor from its gantry, the Commander from behind and faceless).
  act3_vault_face: {
    image: "images/sela_reads_names.jpg",
    text: () => {
      const told = toldOtherwise("act3_vault_face"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
      if (told) return told;
      let t = `It's the third watch, and you're going the long way back.${leftBehind("tomas") ? " Two decks up there's a collar with nothing on the other end of it." : ""} ${{
        living: `Some of the gauges are lower than they were, because of what you ordered. `,
        future: `The gauges are where you told them to stay. `
      }[state.flags.vault_sacrifice] || ``}There's a light on in the vault, and there shouldn't be.`;
      if (isAlive("sela")) {
        t += `\n\nSela's sitting on a crate at the manifest terminal, reading aloud. There's nobody in there to read to. She sees you, and she doesn't stop until she has got to the end of the line.

Sela: E-6103. Female. Both donors deceased. Jakarta arcology. The name was filled in when they left her. It is Noor.

Sela: Most of them do not have a name. Some of the parents could not bear to choose. These two could not bear not to.

Sela: I read one out each day. There are one hundred forty thousand and six, and I will not finish. But each one that I do get to has been said out loud, once, by somebody who is alive.

She has her finger next to the line. She moves it down.

Sela: There is time for one more tonight. Will you read it?`;
      } else if (isAlive("elias")) {
        t += `\n\nElias is at the manifest terminal. He doesn't jump. He heard you thirty meters ago.

Elias: I started at one. I've done twenty-seven. It's one a shift. There are one hundred forty thousand and six.

He turns the tablet round so that you can see.

Elias: That one has a name. E-6103. I went on ahead once, to see if any of them had. Noor. Jakarta. The parents are dead.

Elias: I count doors. I always have. These haven't got any doors yet. I thought that somebody had better count them. Do you want one?`;
      } else {
        t += `\n\nThere's nobody there. The terminal has been left on, so you sit down and read it. You never have before. There's one line for each of them, and there are one hundred forty thousand and six lines.

On nearly all of them, the box for a name is empty. At E-6103 it isn't. Female. Both donors deceased. Jakarta arcology. Noor. Two people had a form to fill in, about somebody who didn't exist yet, and they got as far as that box and couldn't leave it.

You say it out loud, to see what it sounds like. Nobody has ever said a name in here before.`;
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
        t += `\n\nSela does not thank you. She moves her finger down to the following entry and waits — the way people wait for a thing they expect to continue. Tomorrow's line is yours now, if you want it. She will not ask again. She has already spent the words.`;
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
    image: "images/tomas_vault_bolts.jpg",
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
