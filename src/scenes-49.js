// Sunsplitter — scenes-49.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: mira + tomas + tomas_r
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  offshift_mira: {
    image: "images/quiet_mira.jpg",
    onEnter: () => {
      if (!lateHour("mira")) state.flags.junctionChoice = "mira";
      state.flags.mira_fault_known = true;
      remember("Mira told you about the weld behind junction seventeen.");
    },
    get text() {
      // SUN-EVERY-SCENE-04: a conversation, with the same facts.
      let t = (lateHour("mira") ? `${lateHourOpener("mira")}, somebody taps on the pipe beside your bunk, nine times, very evenly. You follow it down.\n\n` : ``) + `Mira is on the deck at junction seventeen, with the panel off and a lamp clipped to her collar. She's soldering. It's the first smoke on this ship for weeks that doesn't mean anything.\n\n`;
      // SUN-WHOLE-STORIES-01: she asks in any run now. Her hand was hurt on the severed route only (custody_severed).
      t += state.flags.custody_answer === "severed" ? `She does it with the hand that can still feel heat. The other one's for holding things. She doesn't mention it, so you don't.\n\n`
        : state.flags.alarm_mira === "both" ? `Mira: You can hold a thing where you're told to. I've seen you do it. That's why it's you.\n\n`
        : `She has put a folded coat on the deck next to her, for you to sit on. She has measured the gap.\n\n`;
      t += `Mira: There's a weld behind this. I did it in the dark, on the bad day, with less than half the filler. It's sixty percent that it holds for the rest of the way. I don't put sixty in the log.\n\n`;
      t += `She gives you the lamp, and moves over, so that you can see what she's looking at.\n\nMira: This panel comes off in one move. Nobody else knows that. Now it's two of us. If it goes, you'll know what's behind the alarm before the alarm does.`;
      if (closeCold("mira") && state.romance.mira) {
        t += `\n\nMira: I'd have told whoever came. It isn't about the other thing. You gave our vote away, and I still can't close that one. Do I log this?`;
      } else if (state.romance.mira) {
        // SUN-ROMANCE-ARC-02 (L-050): the answer she filed at the board is still open. Text only.
        if (state.flags.mira_root_cause === "you") t += `\n\nMira: The fault that I filed at the phase board is still open. I put you down as the cause. I've stopped looking for a repair.`;
        else if (state.flags.mira_root_cause === "both") t += `\n\nMira: What I posted at the phase board is still up, the one with two causes. Nobody has worked out how much of each. I didn't expect them to.`;
        else if (state.flags.mira_root_cause === "drive") t += `\n\nMira: The last sixty I logged had a cause. You gave me it. This one hasn't got one.`;
        t += `\n\nMira: Your pulse has come down by eight since you got here. Mine hasn't. I'm only mentioning it. I heat this once, so say before I do. Do I log it, and are you staying?`;
      } else t += ` Do I have to log it?`;
      const close = lateHour("mira") ? "" : closingPartnerLine();
      if (close) t = beforeQuestion(t, close);
      return t;
    },
    get choices() {
      const c = [
        // SUN-ROMANCE-ENDINGS-REACH-01: a partner's late hour follows this one.
        { text: "\"No. That's between the two of us.\"", next: afterHour("mira"), flag: { said_weld: "two" }, reply: [{ who: "mira", text: `"Two of us," says Mira. She writes it down on the inside of the panel, where nobody will see it until it's off. "That's better than one. I can prove that."` }] },
        { text: nearlyAlone() ? "\"Log it. It happened.\"" : "\"Log it. They ought to know.\"", next: afterHour("mira"), flag: { said_weld: "log" }, effects: { cohesion: -1 }, reply: [{ who: "mira", text: `"Sixty percent," says Mira, as she writes it. "I don't like how it looks."${nearlyAlone() ? "" : " By morning there are people walking round junction seventeen on tiptoe."}` }] },
        ...crisisVisit("mira") // SUN-CRISIS-AFTER-01, src/scenes-101.js
      ];
      if (state.romance.mira && !closeCold("mira")) {
        c.push({ text: "Stay while she closes it up.", next: afterHour("mira"), flag: { said_weld: "stay" }, reply: [{ who: "mira", text: `You hold the lamp for her. It takes eleven minutes, and it only needed four. "I was being thorough," says Mira.` }] });
      }
      return c;
    }
  },

  // SUN-V035-PLAYTEST-CHOICE-AUDIT-01 — existing Off-Shift choice repair.
  // PRE: eligTomas() via offshift_open; recovered, living Tomas.
  // WRITES: entry sets flags.junctionChoice; first-vow acceptance sets prom_tomas.
  // DEATH EXPOSURE: none. DEAD-SPEECH: promise-holder ask uses isAlive in text
  // and choices; Tomas attendance uses the existing Off-Shift eligibility guard.
  // IMAGE: images/tomas_supper.jpg, or images/tomas_bare_racks.jpg when the garden has died (SUN-GPT-PICTURES-09)
  offshift_tomas: {
    get image() { return bayBare() ? "images/tomas_bare_racks.jpg" : "images/tomas_supper.jpg"; },
    onEnter: () => {
      state.flags.junctionChoice = "tomas";
    },
    get text() {
      let t = "";
      if (!bayBare()) {
        t += `It's the warmest room on the ship, and it smells of wet soil. Tomas is having his supper standing up, between the rows. He puts a bowl in your hands before you've said anything. The chard in it grew crooked.\n\nTomas: It leans away from the lamp. I've never got to the bottom of that.\n\n`;
      } else {
        t += `Nothing grows up here any more. Tomas is having his paste at the empty racks all the same, and he hands you some before you've said anything.\n\nTomas: I could eat it in the galley. I'd sooner that there was somebody in here.\n\n`;
      }
      // MAKE iff promises.tomas absent
      if (!state.promises.tomas) {
        t += `${bayBare() ? "He runs his thumb along an empty tray" : "He puts a pinch of the soil on his tongue, to see how it is"}, and then he looks at you.\n\nTomas: I want one sentence off you, out loud, where I can hear it. If the vault and the living need the same mercy, the living get it. Will you say that?`;
      } else {
        // BREAK-ASK or FLOOR
        const made = [];
        if (state.promises.lena === "made") made.push("lena");
        if (state.promises.sela === "made") made.push("sela");
        if (state.promises.elias === "made") made.push("elias");
        if (state.promises.mira === "made") made.push("mira");
        // priority lena > sela > elias > mira
        const priority = ["lena", "sela", "elias", "mira"];
        const named = priority.find(p => made.includes(p) && isAlive(p));
        if (named) {
          const names = { lena: "Lena", sela: "Sela", elias: "Elias", mira: "Mira" };
          t += `He puts his bowl down.\n\nTomas: You made ${names[named]} a promise once. I've been working out what it'd cost to keep, and it lands on somebody who's breathing. I kept one like that. You feel very clean, and somebody else is dead.\n\nTomas: If it comes to it, break it, and do it in daylight. I'll stand next to you while you do, and I'll carry my share of it. Will you think about that?`;
        } else {
          t += `He doesn't ask for anything. He tells you how everybody is, by name, one after another, and he leaves you until last.\n\nTomas: And then there's you. That's the lot. Eat up.`;
        }
      }
      return t;
    },
    get choices() {
      if (!state.promises.tomas) {
        return [
          { text: "\"The living get it. You have my word.\"", next: "offshift_tomas_r", flag: { prom_tomas: true } },
          { text: "\"I won't say that. I might have to break it.\"", next: "offshift_tomas_r" }
        ];
      }
      const made = ["lena", "sela", "elias", "mira"].some(p => state.promises[p] === "made" && isAlive(p));
      // SUN-ROMANCE-ENDINGS-REACH-01: a partner's late hour follows this one.
      if (made) {
        return [
          { text: "\"I'll think about it. You'll be there.\"", next: afterHour("tomas"), reply: [{ who: "tomas", text: `"I will," says Tomas. He picks his bowl up again. He looks like a man who has put something heavy down for a minute.` }] },
          { text: "\"A promise is a promise.\"", next: afterHour("tomas"), reply: [{ who: "tomas", text: `"It is," says Tomas. "I said that as well. I said it very nicely." He finishes his supper, and he washes your bowl along with his own.` }] },
          ...crisisVisit("tomas") // SUN-CRISIS-AFTER-01
        ];
      }
      return [
        { text: "Eat with him.", next: afterHour("tomas"), reply: [{ who: "tomas", text: `"You've finished it," says Tomas. He looks into your bowl, to be sure. "You'd be surprised how few people do."` }] },
        { text: "Take your bowl and go.", next: afterHour("tomas"), reply: [{ who: "tomas", text: `"Mind the step," says Tomas. He goes on eating, by himself, between the rows.` }] },
        ...crisisVisit("tomas")
      ];
    }
  },

  offshift_tomas_r: {
    get image() { return bayBare() ? "images/tomas_bare_racks.jpg" : "images/quiet_tomas.jpg"; },
    onEnter: () => {
      // 0.28.1: never leave an untestable "made" from Off-Shift.
      // Accept = pure Off-Shift vow → "kept" immediately; refuse → "declined".
      if (!state.promises.tomas) {
        state.promises.tomas = state.flags.prom_tomas ? "kept" : "declined";
        if (state.promises.tomas === "kept") {
          remember("If the vault and the living need the same mercy, the living get it.");
        }
      }
    },
    get text() {
      let t = "";
      if (state.flags.prom_tomas) {
        t = `Tomas nods, the way he does at a seedling that has taken.\n\nTomas: Heard. There's me for a witness, and there's ${bayBare() ? "the paste" : "the chard"}.\n\nFor the rest of the hour he calls you by your name, and not by your rank.`;
      } else {
        t = `Tomas goes back to ${bayBare() ? "his paste" : "his bowl"}.\n\nTomas: Then I'll go on keeping the count, Commander. Somebody had better.\n\nThat's your rank, and not your name. ${bayBare() ? "It was a cold room already." : "It's still the warmest room on the ship. You wouldn't know it."}`;
      }
      const close = closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() { return [ { text: "Finish the meal.", next: afterHour("tomas") } ]; }
  },

});
