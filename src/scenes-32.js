// Sunsplitter — scenes-32.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: pursuit_window + pursuit_mira + sex
// Strict scene shape only: text | choices | onEnter | image
// SUN-ONE-EVENING-01: once this evening's hour is spent, only the person it was spent with can still come looking.
function pursuitTonight(who) {
  if (!state.romance[who] || state.pursuit[who] || !isAlive(who)) return false;
  return !eveningSpent() || state.flags.evening_with === who && eveningAgain(who);
}

registerScenes({

  // SUN-V035-PLAYTEST-VESS-RECAP-01: acknowledge Vess separately from second approaches.
  // PRE: existing private-window route; pending ship interruption still redirects.
  // WRITES: entry/render none; choices route only (unchanged).
  // DEATH: none. DEAD SPEECH/APPEARANCE: current isAlive/recovery and debtor guards.
  // IMAGE: existing state-map plate; no art work or new encounter ladder.
  pursuit_window: {
    onEnter: () => {
      if (!state.flags.ship_interrupt_fired && !sideWaits("interrupt") && (state.flags.ship_memory === "jury_rig" || state.flags.ship_memory === "open_wound")) {
        return "ship_interrupt";
      }
    },
    get text() {
      const open = [];
      for (const who of ["mira", "amara", "sela", "lena"]) {
        if (pursuitTonight(who)) open.push(who);
      }
      // SUN-ONE-STORY-01: the window explains itself once. A return only says who is left.
      const again = Object.values(state.pursuit).some(Boolean) || !!state.favors.mira; // SUN-WHOLE-RUN-02: asking Mira for the parts comes back here too
      let t = again ? `There is a little of the night left, and not much.\n\n` : `There's about an hour of the night left, and nothing that needs you.\n\n`;
      if (state.romance.vess && isAlive("vess")) {
        t += `Vess has the night watch. She has left your channel open, and you can hear her not saying anything on it.\n\n`;
      }
      if (open.length) {
        t += again ? `${namesOf(open)} would still have you back tonight.\n\n` : `${whatRemainsJoinNames(open)} would have you back tonight. Once is a night. If it's twice, the crew will have a word for it.\n\n`;
      } else {
        t += `Nobody is coming to look for you.\n\n`;
      }
      if (!eveningSpent() && hasOpenRomanceGates()) {
        t += `There's time to knock on somebody else's door instead.\n\n`;
      }
      const debt = relationshipDebtors();
      if (debt.length && !again) {
        t += `${whatRemainsJoinNames(debt)} ${debt.length === 1 ? "goes" : "go"} quiet when you walk past. It's about who gets your evenings.`;
      }
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: no trailing "\n\n" when no one has gone quiet
    },
    get choices() {
      const opts = [];
      if (!eveningSpent() && hasOpenRomanceGates()) {
        opts.push({ text: "Knock on somebody else's door. There's still time.", next: "intimacy_window" });
      }
      for (const who of ["mira", "amara", "sela", "lena"]) {
        if (pursuitTonight(who)) opts.push({ text: PURSUIT_LABELS[who], next: "pursuit_" + who, alive: who });
      }
      if (isAlive("mira") && !state.favors.mira && (state.trust.mira || 0) >= 45) {
        opts.push({ text: "Ask Mira for a quiet favor. She has parts that nobody else can get at.", next: "favor_mira", alive: "mira" });
      }
      // 0.23.3: close private hours into debt_notice so recovery spine (Tomas/Jiro + vault face) is reachable
      const waits = ["mira", "amara", "sela", "lena"].find(pursuitTonight);
      const enough = { mira: { said_enough: "mira" }, amara: { said_enough: "amara" }, sela: { said_enough: "sela" }, lena: { said_enough: "lena" } }[waits]; // who'd have had you back, src/small-answers.js
      opts.push({ text: "That's enough for one night. Go back to work.", next: "debt_notice", ...(enough ? { flag: enough } : {}) });
      return opts;
    }
  },

  pursuit_mira: {
    text: `The drive bay hatch isn't locked. Mira is standing on the other side of it with nothing on, holding a clipboard.

"This is a form," she says. "I'd like you to read it before you look at anything else."

You do try. The ship kept the first time, the form says. It has it as intimate audio fragments, four of them. It has put them in the same file as what you've said about the vault, in here, on other nights. It was listening then as well.

"It goes on the status board," says Mira. "The whole file, the vault talk and us. Not a summary. I won't have something on this ship that I'd be ashamed for somebody to find. If you want me again, then that's what it costs. The door doesn't shut any more. They'll know what we said." She turns the clipboard round, so that you can see the bottom of the page. "There's a box for no. I made it the same size as the other one."

There's a pencil behind her ear. She has been standing on a steel deck in her bare feet for some time, and it shows, all over.

"Don't rush," says Mira. "But I'm cold."`,
    choices: [
      { text: "Say yes to all of it. The whole file goes up on the board. Stay.", next: "pursuit_mira_sex", effects: { cohesion: -5, integrity: -1 }, lean: { future: 2 }, affinity: { mira: 12, tomas: -3, elias: -3 }, trust: { mira: 7 }, flag: { pursuit_mira_cost: "disclosed", mira_memory_public: true } },
      { text: "Put the vault talk on the board, and keep the two of you off it. Stay.", next: "pursuit_mira_sex", effects: { cohesion: -2 }, lean: { future: 1 }, affinity: { mira: 8 }, trust: { mira: 3 }, flag: { pursuit_mira_cost: "partial" } },
      { text: "Point at the box for no.", next: "debt_notice", affinity: { mira: 2 }, trust: { mira: 1 }, mark: { mira: "pursuit_declined" },
        reply: [{ who: "mira", text: `"Refused," says Mira. She puts a tick in the box. Then she gets into her suit, and does it up from the bottom, in order. "I priced it so that you could. I'd have thought less of a yes that you hadn't read."` }] }
    ],
    onEnter: () => { if (!isAlive("mira")) return "pursuit_window"; },
    image: "images/lingerie_mira.jpg"
  },

  pursuit_mira_sex: {
    get text() {
      let t = `She has made up a bed on the deck plates, up against the drive, with proper corners. "The ship's still listening," says Mira. "So it may as well be accurate."

She says it up at the ceiling, quite clearly, in the voice that she uses for a pressure test. The time. The date. Your name, and hers. "Commander's mouth," says Mira. "Left breast. Good. Moving down." You move down. "Stomach. Inside of the thigh. The Commander is going the long way round, and I'd like that noted." Then you stop going the long way round, and the next entry's only a breath. She tries again. She gets as far as the time.

It isn't like the first night. Nobody's angry, and there's nobody to be quiet for. When she has had all that she can stand of your mouth she hauls you up by the ears, and puts you on your back, and gets on top of you. She takes you in an inch at a time with her eyes open, looking straight down at you, and it's the looking that nearly finishes you. The drive comes up through the deck into both of you. She rocks on it, and on you, slowly, and then not slowly, with her hands braced on your chest and the sweat running down between her breasts. She makes the ship one more entry, at the very end, a good deal louder than the others. It's just your name.

Then she lies flat out across the sheets, and grins at the ceiling. "End of entry," says Mira.\n\n`;
      if (state.flags.pursuit_mira_cost === "disclosed") {
        t += `"It'll be on the board by the morning," she says. "The vault, and us. They'll skip to us. I'm not cutting any of it. You said yes with the door open, and that's what it sounds like."\n\n`;
      } else {
        t += `"They get the vault talk," she says. "This part stays sealed. It's less than the whole truth. It's enough that it isn't only the two of us who have to know it."\n\n`;
      }
      t += `Still naked, she turns over, and takes your hand, and puts it flat on the deck, where the drive is.

"If a repair ever needs one body behind a sealed hatch," says Mira, "I'll tell you if it's going to be me. I'll be the one who decides it. What we did in here's a fact. It isn't a veto." You can feel it running, down there, quite steady. She keeps her hand on top of yours for some time.`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Walk out of there with her, before anybody's up.", next: "debt_notice", affinity: { mira: 8 } },
        // Edit D: drop cohesion gate on afterglow choice 2
        { text: "\"They can know that we did. Can we keep how?\"", next: "debt_notice", effects: { cohesion: -2 }, affinity: { mira: 4 } }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("mira") && !state.flags.mira_rear_done) {
        opts.push({ text: "Stay a bit longer, and look at her.", next: "mira_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("mira")) return "debt_notice";
      if (!state.pursuit.mira) {
        state.pursuit.mira = true;
        addAffinity("mira", 22);
        if (state.flags.mira_memory_public) {
          remember("Mira came back. Sex with her a second time forced full disclosure of the retained intimate and vault record. The closed door is gone.");
        } else {
          remember("Mira came back. Partial disclosure of the vault talk. The pattern is public enough.");
        }
      }
    },
    image: "images/afterglow_mira.jpg"
  },

});
