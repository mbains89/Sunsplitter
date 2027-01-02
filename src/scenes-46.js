// Sunsplitter — scenes-46.js
// 0.28.1c size hygiene. Pure mechanical. promises: line + direct
// Strict scene shape only: text | choices | onEnter | image
// SUN-WEAKEST-TEN-02: nobody put these two on the boarding list. One came with a crate, and the other one came in through the lock.
function notOnTheList() { return ["sela", "vess"].filter(isAlive); }
registerScenes({

  prom_line: {
    // SUN-PICKED-PICTURES-02: Jiro and Lena on one machine, only when it is Jiro
    get image() { return state.flags.prom_line_other === "jiro" ? "images/prom_line.jpg" : "images/medbay_dim_empty.jpg"; },
    onEnter: () => {
      // SUN-PROMISE-FORWARD-01: pre-crisis this runs from act3_lethal_lena_clock and returns there.
      const out = state.crisisPath == null ? "act3_lethal_lena_clock" : "prom_direct";
      if (state.promises.lena !== "made" || !isAlive("lena")) return out;
      const v = (state.flags.custody_answer === "severed" && isAlive("mira")) ? "mira"
              : ["jiro", "vess"].find(k => isAlive(k));
      if (!v) return out;
      state.flags.prom_line_other = v;
    },
    get text() {
      const v = state.flags.prom_line_other;
      if (!v || !crew[v] || !isAlive(v) || !isAlive("lena")) return `The med-loop passes its load test. The watch continues.`;
      const name = crew[v].first, intro = v === "mira"
        ? `The same fault has got Mira. She has been carrying the cold around in her since she cut the junction, and she sits down on the deck, as if somebody had asked her to. You clip her on.

"I went past the margin," she says. "I measured it. I didn't like to say. That's Lena's line. You're not to leave me on it."`
        : v === "jiro"
        ? `Whatever it was, it went through the nav bay first. ${visibleLivingCrewCount() > 2 ? "They carry Jiro in on a door" : "You bring Jiro in on a blanket, along the deck"}, with his hands and his chest burned, and he goes on the line.

${state.promises.amara === "kept"
          ? `"Twice in one watch," he says. "Take the reading, Commander. It's worse than the last one."`
          : `"I've run out of margin twice before," he says. "Take the reading, Commander. Don't round it kindly."`}`
        : `Whatever it was, it went through the relay bench as well. Vess has walked here by herself, with both hands burned. She isn't walking straight, and she says that she is. She goes on the line.

"On Dawnbreak, when there wasn't enough to go round, the rule was that the youngest goes without," says Vess. "I was the youngest for six years, and it never came up." She looks at the floor, where Lena is. "I thought that I'd mention it."`;
      return `There's a bang inside the wall of medbay, in the middle of a test, and the pump stops. When it starts again it'll run one line.

Lena is on the floor before the alarm has finished. ${state.crisisPath == null ? "It's what she got from the docking collar, and it has come early." : "It's what she got from the docking collar. It was always going to pick a day."}

${intro}

Lena gets one eye open. "Two patients," she says. "One line." She has to stop, and start again. "You know what I want. I made you say it."`;
    },
    get choices() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "them";
      return [
        { text: `Keep ${name} on the line. Lena waits.`,
          next: "prom_line_keep",
          effects: { supplies: -2 },
          flag: { prom_line_held: true },
          remember: `You kept the promise to Lena. The line stayed with ${name}.` },
        { text: `Give the line to Lena. ${name} dies.`,
          next: "prom_line_break",
          remember: `You broke the promise to Lena. ${name} died on the shared line.` }
      ];
    }
  },

  // PRE: from prom_line choice 1 | WRITES: onEnter promises.lena="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_line_keep: {
    image: "images/medbay_dim.jpg",
    onEnter: () => {
      if (state.promises.lena === "made") state.promises.lena = "kept";
    },
    get text() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "The other patient";
      let t = `You leave it where it is. In an hour ${v && crew[v] ? `${name} is` : "the other one is"} breathing without having to think about it. Lena does it by herself, on a cot across the room, and some of what it takes from her she doesn't get back.`;
      if (isAlive("lena")) {
        t += `\n\nShe's up in two days. She walks more slowly than she did. She comes and finds you, before you can go and find her.

"Nobody died," says Lena. "It cost some of me. I'm not complaining. I'm charting." She looks at you for a while. "You did what you said. Go away." Before you can, she does up your cuff.`;
      }
      return t;
    },
    get choices() { return [ { text: "Go back to work.", next: state.crisisPath == null ? "act3_lethal_lena_clock" : "prom_direct" } ]; }
  },

  // PRE: from prom_line choice 2 | WRITES: onEnter kill(victim) + promises.lena="broken" (idempotent) | DEATH: victim dies onEnter | IMG: reuse
  prom_line_break: {
    image: "images/covered_body.jpg",
    onEnter: () => {
      if (state.promises.lena === "made") {
        state.promises.lena = "broken";
        if (state.flags.prom_line_other) {
          kill(state.flags.prom_line_other, "lost the shared medical line to Lena");
        }
      }
    },
    get text() {
      const v = state.flags.prom_line_other;
      const name = v && crew[v] ? crew[v].first : "The other trace";
      // SUN-SECOND-READING-01: told as somebody dying, like the other deaths. It was two lines about two traces.
      const own = {
        jiro: `You move the line yourself. It's two clips and a tap. It takes less time than doing up a button.

Jiro has seen what you're doing. He has two fingers on his own neck and his eye on the wall clock. "Ninety-four," he says. A while later he says, "Seventy." It's the voice that he uses for bearings, so that somebody will write them down. You look for a pen.

"Don't round it," says Jiro.

You wait for the next one. His fingers are still on his neck.

Across the bay, Lena's trace has come back under the red. It's quite steady.`,
        vess: `You move the line yourself. It's two clips and a tap. It takes less time than doing up a button.

"Line transferred," says Vess, for the log. She always says it for the log. She looks round for a clock, and she can't see one from there, so you tell her the time.

"Patient comfortable," she says. Then, after a bit, "Don't put that. It isn't true." She asks you to open a channel. It doesn't matter which. She doesn't say anything on it. She only wants to hear it being open.

You don't like to be the one to close it. Across the bay, Lena's trace has come back under the red.`,
        mira: `You move the line yourself. It's two clips and a tap. It takes less time than doing up a button.

"Left one first," says Mira, "or it'll drip." You do the left one first. It doesn't drip.

She nods. She's looking past you at the pump. "It's running rough," she says. "That bearing. It'll see Lena through. Then somebody ought to turn it." She moves two fingers, to show you which way it turns. They go round once, and halfway round again.

Across the bay, Lena's trace has come back under the red.`
      };
      let t = own[v] || `The line moves. Lena's trace comes back under the red.\n\n${name}'s does not.`;
      if (isAlive("lena")) {
        t += `\n\nShe's awake within the day, and the first thing that she reads is the board.

"You said, 'I will never kill one of them to keep you,'" says Lena. There's nothing in her voice at all. She holds out her own chart, and a pencil. "Put it under allergies. Put your name."

Medbay stays open after that. She doesn't.`;
      }
      return t;
    },
    // SUN-CONSENT-WORDING-01 (item 20, L-020): Mira on the line is a death by Commander call, so a
    // living Elias answers it in pair_shield_cold, once, as after her lethal repair. Its exit,
    // faction_split, is where prom_direct sends a dead Mira's run anyway.
    // SUN-PROMISE-FORWARD-01: pre-crisis the test returns to Lena's clock. Mira can be the patient
    // only post-crisis (custody_answer "severed"), so the Elias branch never applies there.
    get choices() {
      if (state.crisisPath == null) return [ { text: "Sign it.", next: "act3_lethal_lena_clock" } ];
      const next = state.flags.prom_line_other === "mira" && !isAlive("mira") && isAlive("elias") &&
        miraDiedByCommanderCall() && !state.flags.pair_shield ? "pair_shield_cold" : "prom_direct";
      return [ { text: "Sign it.", next } ];
    }
  },

  // PRE: promises.mira made && isAlive(mira) | WRITES: none | DEATH: none | IMG: reuse
  prom_direct: {
    image: "images/prom_direct.jpg",
    onEnter: () => {
      // SUN-PROMISE-FORWARD-01: pre-crisis this runs from act3_lethal_mira_board and returns there.
      if (state.promises.mira !== "made" || !isAlive("mira")) return state.crisisPath == null ? "act3_lethal_mira_board" : "faction_split";
    },
    text: () => {
      let t = `It comes up on every screen aboard, all at once. THE FOUNDERS INVITE YOU TO RESTORE FULL DIRECTIVE AUTHORITY, it says. It means all of it: the locks, and the rations, and who gets treated first. The book would decide. It has been signed at the bottom by everybody who wrote it, and they're all dead.

Mira has already done the sums, twice.

"If we say yes, the hull fails eleven percent less often," she says. "And nobody here gets a vote. I've tried to put those two into the same units, and I can't."`;
      // SUN-WEAKEST-TEN-02: what the old rules would do to somebody you know.
      const unlisted = notOnTheList();
      if (unlisted.length) t += `\n\n"There's a line about rations," she says. "Anybody who isn't on the boarding list gets half. That's ${namesOf(unlisted)}. I checked it three times."`;
      // SUN-CALLBACKS-01: an attributable death, measured against the binding. Text only.
      if (state.deathCause && state.deathCause.lena === "resources diverted to the vault") t += `\n\n"Lena died because the power stayed on the vault, and there's an order for that, with your name on it," she says. "Under their rules it would have stayed there just the same, and there wouldn't have been an order, or a name. I'd like you to decide which of those is worse. I have."`;
      return t + `\n\nShe has a cutter in one hand, and a pen in the other. She'd like to know which of them to put down.`;
    },
    choices: [
      { text: "Say no. Whoever's alive decides.",
        next: "prom_direct_keep",
        effects: { integrity: -1 },
        remember: "You refused the Earth-era binding. The living kept authority." },
      { text: "Say yes. The ship's safer under the old rules.",
        next: "prom_direct_break",
        effects: { integrity: 2 },
        remember: "You bound the ark to directives written by the dead." }
    ]
  },

  // PRE: from prom_direct choice 1 | WRITES: onEnter promises.mira="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_direct_keep: {
    image: "images/prom_direct_keep.jpg",
    onEnter: () => {
      if (state.promises.mira === "made") state.promises.mira = "kept";
    },
    get text() {
      let t = `You say no. The old rules live in the ship's memory, and to get them out you have to take out what's stored next to them, and that's a good part of the library. Nobody aboard had read it. Now nobody will.`;
      if (isAlive("mira")) {
        t += `\n\nMira does it herself. She takes the signatures off the locks one at a time, and she says each name before it goes. "I thought that somebody ought to," she says.

When it's finished she puts her ear to the wall. "It's quieter in there," says Mira. She listens for a bit longer. "It's ours."`;
      }
      return t;
    },
    get choices() { return [ { text: "Listen with her for a bit.", next: state.crisisPath == null ? "act3_lethal_mira_board" : "faction_split" } ]; }
  },

  // PRE: from prom_direct choice 2 | WRITES: onEnter promises.mira="broken" (idempotent) | DEATH: none | IMG: reuse
  prom_direct_break: {
    image: "images/prom_direct_break.jpg",
    onEnter: () => {
      if (state.promises.mira === "made") state.promises.mira = "broken";
    },
    get text() {
      let t = `It takes an hour. All over the ship you can hear the locks turning themselves over, one after another. Then the new ration sheet comes up. The signatures at the bottom of it are eight years old, and the numbers are better than yours.`;
      const [half] = notOnTheList();
      if (half === "sela") t += `\n\nThere's half a supper on Sela's plate. She looks at it, and she looks at yours. "I was not invited," says Sela. "I had forgotten." She eats it. She leaves nothing.`;
      if (half === "vess") t += `\n\nThere's half a supper on Vess's plate. "Ration, half," says Vess. "Reason given, not listed." She eats it, and then she says that she wasn't hungry. Nobody asked her.`;
      if (isAlive("mira")) {
        t += `\n\nMira initials it, the way she'd initial anything.

"You said: the people in her." She shuts the panel. "Well, something has been decided," she says. "I'll still get you there, Commander. I don't think that I'd call it arriving. I'd call it being delivered."`;
      }
      return t;
    },
    get choices() { return [ { text: "Take the good numbers, and go.", next: state.crisisPath == null ? "act3_lethal_mira_board" : "faction_split" } ]; }
  },

  // ═══════════════ C. SELA TEST (Custody insertion) ═══════════════

  // PRE: promises.sela made && isAlive(sela); reached only via act3_crisis_declare | WRITES: none | DEATH: none | IMG: reuse
});
