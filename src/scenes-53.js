// Sunsplitter — scenes-53.js
// 0.28.1c size hygiene. Pure mechanical. exclusive: crisis router + declare + breath onset (word folded into its replies)
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // SUN-OPEN-PATHS-01: the ship's two failures arrive together, and the Commander says which one is fixed and which one is
  // fought by hand. The order given at the vault fault used to settle it unseen, so almost nobody met the heat.
  // PRE: crisisPath null. WRITES: none here; each onset records its own path. DEATH: none. DEAD SPEECH: every voice is living-gated.
  act3_crisis_router: {
    onEnter: () => "act3_crisis_declare",
    text: () => "",
    choices: []
  },

  act3_crisis_declare: {
    image: "images/corridor_pressure_1.jpg",
    text: () => {
      const told = toldOtherwise("act3_crisis_declare"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03
      if (told) return told;
      const sac = state.flags.vault_sacrifice;
      let t = `Two alarms go off inside the same hour, at opposite ends of the ship.\n\n`;
      t += `One is the air. Something is growing in the scrubber trunks, and it's eating the filters. The other is the vault. The spine that carries the heat away from it is full, and the hatch is getting warm.\n\n`;
      if (sac === "living") t += `The vault has gone short since the fault, because you gave its power to the corridors. Nobody is surprised about the hatch.\n\n`;
      else if (sac === "future") t += `The corridors have gone short since the fault, because you gave their power to the vault. The scrubbers are on the same line. Nobody is surprised about the air.\n\n`;
      else t += `They were both hurt in the fault, and neither of them was ever put right.\n\n`;
      t += isAlive("mira") ? `Mira has carried the last spare pump up from engineering, and now she's sitting on it. "It goes on the scrubbers or it goes on the spine," she says. "Whichever one gets it is fixed. I'll sign that. The other one we do by hand, and I won't sign anything."\n\n`
        : `There's one spare pump left in engineering. It will go on the scrubbers, or it will go on the spine. Whichever one gets it is fixed. The other one will have to be done by hand.\n\n`;
      if (isAlive("lena") && isAlive("jiro")) t += `"People can't hold their breath while you think about it," says Lena.\n\n"Nor can the others," says Jiro. He means the vault.\n\n`;
      else if (isAlive("lena")) t += `"People can't hold their breath while you think about it," says Lena.\n\n`;
      else if (isAlive("jiro")) t += `"The hatch goes up a degree while you think about it," says Jiro. "I'm only telling you the rate."\n\n`;
      if (isAlive("tomas") && state.promises.tomas === "made") t += `Tomas doesn't say anything. He asked you once what kind of answer you'd be, on a day like this one.`;
      else t += Object.keys(crewLean).some(who => who !== "rourke" && isAlive(who)) ? closeDeclareLine() || `Everybody has stopped talking, so that you can.` : `The alarms go on. There's nobody else to turn them off.`;
      return t;
    },
    choices: [
      { text: "Put the pump on the vault. We'll fight for the air by hand.", next: "breath_onset",
        reply: [{ who: "mira", text: `"On the vault," says Mira, and picks it up. "Then tell everybody to breathe slowly. I mean it. It helps."` }] },
      { text: "Put the pump on the air. We'll save the vault by hand.", next: "custody_onset",
        reply: [{ who: "mira", text: `"On the air," says Mira, and picks it up. An hour later the corridors smell of nothing at all, and she's back. "That's the easy one done. Bring gloves."` }] }
    ]
  },

  // ═════════════════════════════════════════════════════════════
  // THE BREATH THEY COST (Living path)
  // ═════════════════════════════════════════════════════════════

  breath_onset: {
    image: "images/breath_onset.jpg",
    onEnter: () => {
      if (state.crisisPath == null) state.crisisPath = "breath";
    },
    text: () => {
      // SUN-DEATH-REACTIONS-01: the load line and the rumor are true only while their people exist.
      let t = deadSinceTether().length
        ? `A corrosive biofilm has bloomed through the primary air loop. The scrubbers are choking on the load anyway. The empty berths have bought them no slack.\n\n`
        : state.flags.vault_sacrifice === "future" ? `A corrosive biofilm has bloomed through the primary air loop. The scrubbers have run slow since the vault took their power, and now they're choking.\n\n` // SUN-OPEN-PATHS-01
        : `A corrosive biofilm has bloomed through the primary air loop. The scrubbers are choking on the load of every body you insisted on keeping alive.\n\n`;
      const accusers = ["lena", "elias", "mira", "amara", "sela"].some(isAlive);
      if (isAlive("tomas")) {
        t += `Tomas meets you at the bulkhead. His voice is steady and public.\n\n`;
        t += accusers
          ? `"Commander. There's people saying we should vent whoever came aboard last, so the rest can breathe. I came aboard last, or near enough. I need to hear you say the rescued won't be treated as the cause."`
          : `"Commander. Everyone left aboard but you came in through a rescue hatch. When the air runs short, that's an easy line to draw. I need to hear you say the rescued won't be treated as the cause."`;
        // SUN-CALLBACKS-01: who pays, through a present habit. Text only.
        const first = typeof firstAttributableDeath === "function" ? firstAttributableDeath() : null;
        if (first && leftBehind(first.who)) t += `\n\n"I count the mouths every night. Then I count ${crewFirstName(first.who)}, who never got as far as a plate. Somebody ought to. The air is about to stop me."`; // SUN-LEFT-BEHIND-01
        else if (first) t += `\n\n"I still count ${(crew[first.who] && crew[first.who].first) || first.name} when I count the mouths. I haven't stopped. The air is about to stop me."`;
      } else {
        t += accusers && noLateArrivals() ? `The rumor is already moving. There are no late arrivals to point it at, so it is going round the rest of you by name. No one stands in front of it.` // SUN-LEFT-BEHIND-01
          : accusers
          ? `The rumor is already moving: vent the late arrivals, save the filters. No one stands in front of it.`
          : `Everyone left aboard but you came in through a rescue hatch. When the air runs short, that is an easy line to draw, and no one is left to stand in front of it.`;
      }
      return t;
    },
    // SUN-DIET-REPLY-FOLD-01 (L-057): the word writes breath_word on the choice (it was the answer
    // screens' only entry write) and its answer is the reply; breath_word_given/_refused retired.
    // SUN-PROMISE-BREATH-01 (decision 27, Hex design A step 5): when Sela's promise is made and she
    // lives, her petition test (prom_price, Breath variant) runs between the word and the hub, and its
    // outcomes return to breath_hub. Otherwise the word goes straight to the hub, as before.
    get choices() {
      const accusers = ["lena", "elias", "mira", "amara", "sela"].some(isAlive);
      const next = state.promises.sela === "made" && isAlive("sela") ? "prom_price" : "breath_hub";
      const given = isAlive("tomas")
        ? [{ who: "tomas", text: `Tomas nods once. The public word is given.` },
           { who: "tomas", text: `"Then we'll hold to that, the pair of us, and I'll go and see what can be done. You won't like any of it."` }]
        : [accusers ? `The public word is given into the rumor. No one stands beside it to make it heavier.`
             : `The public word is given into the quiet. No one stands beside it to make it heavier.`,
           `The crisis options still have to be prepped. None of them are clean.`];
      return [
        {
          text: noLateArrivals() ? '"Nobody aboard will be treated as the cause. We find another way."' : '"The rescued will not be treated as the cause. We find another way."',
          next,
          flag: { breath_word: "given" },
          reply: given
        },
        {
          text: '"I make no promises. Survival is hard math."',
          next,
          flag: { breath_word: "refused" },
          reply: [accusers || isAlive("tomas") ? `You haven't promised, and everybody heard you not do it.` : `You haven't promised.`,
            { who: "tomas", text: `Tomas does not argue. "Understood, Commander. The math is yours."` },
            accusers ? `The rumor does not die. It only goes quieter.` : `Nobody says anything else. It's not a hard sum.`]
        }
      ];
    }
  },

});
