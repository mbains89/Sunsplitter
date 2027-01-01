// Sunsplitter — scenes-54.js
// 0.28.1c size hygiene. Pure mechanical. exclusive: breath hub through after
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // PRE: Breath crisis route; Amara/Lena options remain living-gated and resource-gated
  // WRITES: the selected choice pays its declared resource effects immediately; garden/blacksleep also write Living lean
  // DEATH: none | DEAD SPEECH/APPEARANCE: Amara/Lena choices are hidden unless alive
  // IMAGE: REUSE images/power_stress_1.jpg; no new art request
  breath_hub: {
    image: "images/power_stress_1.jpg",
    text: () => {
      // SUN-CRISIS-PEOPLE-01: the crisis is met by the people breathing it. Each voice only while alive.
      let t = `The air is turning. You can taste it now, sweet, like fruit left in a locker. ${nearlyAlone() ? "You've started" : "People have started"} taking the ladders slowly.\n\n`;
      if (isAlive("mira")) t += `Mira has drawn the pipes on the deck, in chalk.\n\nMira: The film's from here to here. Don't stand on it. We can kill it, or scrape it, or breathe less. It won't stop by itself.\n\n`;
      if (isAlive("lena")) t += nearlyAlone() ? `Lena: You lay down in the middle of a shift and called it tired. It isn't tired. Don't tell me that you're fine.\n\n` : `Lena: People are lying down in the middle of a shift and calling it tired. It isn't tired. If one more of them tells me that they're fine, I'll scream, and that's air as well.\n\n`;
      // SUN-WEAK-SCENES-01: some of the people breathing it have breathed bad air before
      const ring = state.flags.ring;
      if (["mask_sela", "mask_amara"].includes(ring)) t += `Your chest hasn't been the same since the lower ring, and it doesn't like this at all.\n\n`;
      else if (ring === "mask_kept" && isAlive("sela")) t += `Sela's cough is back. She does it into her sleeve, and looks to see where you are.\n\n`;
      else if (["sela", "amara", "both"].includes(ring) && isAlive("amara")) t += `Amara has stood next to the door, in every room, since the lower ring. ${nearlyAlone() ? "Today you're doing it too." : "Today other people are doing it too."}\n\n`;
      t += crisisWayLines("breath"); // SUN-CRISIS-BRANCHES-01
      t += `${isAlive("lena") ? `Lena: ` : isAlive("mira") ? `Mira: ` : ``}Nobody has to be put out of the lock. Not yet. So how do we clean the air?`;
      return t;
    },
    get choices() { return [
      {
        text: "Use the vault's sterile filters. What's in those racks is lost.",
        next: "breath_racks",
        requires: { embryos: { min: 12 }, cohesion: { min: 2 } },
        effects: { embryos: -12, cohesion: -2 }
      },
      {
        text: nearlyAlone() ? "Go into the pipes yourself. Scrape them out by hand." : "Send people into the pipes. They'll scrape them out by hand.",
        next: "breath_trunks"
      },
      {
        text: "Clean it with the garden. It'll kill the garden.", when: () => !bayBare(), // nothing left to cut down
        next: "breath_garden",
        alive: "amara",
        requires: { supplies: { min: 6 }, cohesion: { min: 1 } },
        effects: { supplies: -6, cohesion: -1 },
        lean: { living: 1 }
      },
      {
        text: "Put the weakest to sleep. They'll breathe less, and Lena stays awake.", when: () => !nearlyAlone(), // she has to have somebody to put to sleep
        next: "breath_blacksleep",
        alive: "lena",
        requires: { supplies: { min: 4 } },
        effects: { supplies: -4, cohesion: 1 },
        lean: { living: 1 }
      }
    ].filter(({ when }) => !when || when()).map(({ when, ...choice }) => choice).concat(crisisWays("breath").map(way => way.choice)); } // SUN-CRISIS-BRANCHES-01: src/scenes-101.js
  },

  // PRE: newly committed racks choice, or a pre-FH-01B save already parked here
  // WRITES: entry records breath_answer; acknowledgement writes nothing and never charges a parked legacy save
  // DEATH: none | DEAD SPEECH/APPEARANCE: Sela reads only while alive
  // IMAGE: REUSE images/vault_interior_alt.jpg; no new art request
  breath_racks: {
    image: "images/vault_interior_alt.jpg",
    onEnter: () => {
      state.flags.breath_answer = "racks";
    },
    text: () => {
      let t = `The racks weren't built to be emptied by hand. Every cylinder is about as long as your forearm. Every one has a number on it, and there's a space next to the number, on the manifest, for a name.\n\n`;
      if (isAlive("sela")) t += `Sela stands at the hatch while they go by, and reads out the ones that have names. It takes her most of an hour. Nobody asks her to hurry.\n\n`;
      t += `The sterile filters go into the air loop, and the cold stock goes in after them, one cylinder at a time. The slime in the pipes begins to die back.\n\n`;
      // SUN-BLEAK-ENDING-HONESTY-01: "came through whole" only while the embryos were at full viability
      // before this choice's -12 (embryos cap at 100, effects are unscaled). This is the embryo vault; the
      // germplasm vault is named apart wherever it is meant (#556).
      t += state.embryos + 12 >= 100
        ? `One hundred forty thousand and six becomes a smaller number. No one can say now that the vault came through whole.`
        : `One hundred forty thousand and six becomes a smaller number. Viability had already fallen; now whole racks are gone.`;
      // SUN-WEAKEST-TEN-02: with no Sela there, somebody has carried the rest, and can't carry this one.
      const who = !isAlive("sela") && ["tomas", "amara", "elias", "mira", "lena", "jiro", "vess"].find(isAlive);
      if (isAlive("sela")) t += `\n\nThere's one left. Sela hasn't read it out. She's holding it in both arms, and she's looking at you.`;
      if (who) t += `\n\n${crewFirstName(who)} has carried every one of them but the last, and has put that one down again on the deck. "It's got a name," says ${crewFirstName(who)}. "I read it. I shouldn't have read it. Could it be you?"`;
      return t;
    },
    get choices() { const sela = isAlive("sela"), name = !sela && visibleLivingCrewCount() > 0; return [
      { text: "Carry the last cylinder yourself.", flag: { said_work: "carried" }, next: "breath_after", reply: [`You carry the last one. It weighs less than a boot. You read the ${name ? "name" : "number"} until you're sure that you'd know it again, and then you ${sela ? "hand it over" : "put it in"}.`] },
      { text: "Go before the last cylinder.", flag: { said_work: "counted" }, next: "breath_after" }
    ]; }
  },

  // PRE: breath_hub's free trunks choice | WRITES: entry records breath_answer; SUN-PROMISE-BREATH-01
  //   (decision 27, Hex design A step 4; Myth read): a made promise to a living Tomas breaks here, but
  //   only if the racks were open at the hub, so the vault could have paid instead. The trunks' own
  //   choices pay after entry, so the resources read here are still the hub's. With the racks closed
  //   the promise stays made (untested, L-024), even if garden or black sleep was open.
  // DEATH: none (the break kills no one, ruling a) | DEAD SPEECH/APPEARANCE: Elias speaks only while alive | IMAGE: reuse
  breath_trunks: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => {
      state.flags.breath_answer = "trunks";
      if (state.promises.tomas === "made" && isAlive("tomas")) {
        const racks = scenes.breath_hub.choices.find(c => c.next === "breath_racks");
        if (meetsRequirements(racks.requires) && canAffordEffects(racks.effects)) {
          state.promises.tomas = "broken";
          remember("You broke the promise to Tomas. Crew went into the trunks.");
        }
      }
    },
    text: () => {
      if (nearlyAlone()) { // SUN-STORY-BIBLE-01: nobody to send
        const name = lastOneName();
        return `You go in head first, in a suit, with a scraper made out of a tray rail. The trunks are sixty centimeters across. ${name ? `${name} is in the next one. You can hear each other the whole way along: a scrape, a stop, somebody coughing inside a helmet, a scrape.` : `You can hear yourself the whole way along: a scrape, a stop, a cough inside the helmet, a scrape.`}\n\nFour hours in, the air behind you starts to move, and all it smells of is cold.\n\nIt's clear as far as frame nine. Frame ten is still foul, and your hands won't close anymore.`;
      }
      let t = `They go in head first, in suits, with scrapers made out of tray rails. The trunks are sixty centimeters across. You can follow the work along the corridor by ear: a scrape, a stop, somebody coughing inside a helmet, a scrape.\n\n`;
      t += `Four hours in, the grille over your head breathes out, and all it smells of is cold.\n\n`;
      if (isAlive("elias")) t += `Elias has the front of the line. He comes on the suit channel. "Clear to frame nine," he says. "Ten's foul. My hands won't close. I can't do ten."\n\n`;
      else t += `The suit channel says that it is clear as far as frame nine. Frame ten is still foul. Whoever is at the front can't close their hands anymore.\n\n`;
      t += `Nobody has asked who chose the names. They all know.`;
      return t;
    },
    get choices() { return [
      {
        text: nearlyAlone() ? "Come out. Log the exposure." : "Pull them out, and write down who went.", flag: nearlyAlone() ? {} : { said_work: "pulled" }, // with nobody else in the trunks there is nobody to come back to it
        next: "breath_after",
        effects: { cohesion: -5, integrity: -1 }, trust: { lena: 5, tomas: 4 },
        reply: nearlyAlone() ? [`You come out with one frame still to do. It all goes on the exposure log, with every minute.`] : [`You call the suits back with one frame still to do. Every name goes on the exposure log, with every minute, where anyone can read who was sent.`, { who: "lena", text: `Lena opens a chart for each name on it. "Logged exposure I can treat," she says. "Unlogged, it's just people coughing in the dark."` }]
      },
      {
        text: "Shut off the foul one. Nobody else goes in.", flag: nearlyAlone() ? {} : { said_work: "sealed" },
        next: "breath_after", trust: { lena: -5, tomas: -4 },
        reply: [`You seal the fouled branch where it is. The suits come out, the hatch dogs shut, and the trunk drops off the air schematic as if it had never carried air.`]
      }
    ]; }
  },

  // PRE: newly committed garden choice with living Amara, or a pre-FH-01B save already parked here
  // WRITES: entry records breath_answer; acknowledgement writes nothing and never charges a parked legacy save
  // DEATH: none | DEAD SPEECH/APPEARANCE: Amara's line is historical to this committed scene
  // IMAGE: REUSE images/hydroponics_amara.jpg; no new art request
  breath_garden: {
    image: "images/hydroponics_amara.jpg",
    onEnter: () => {
      state.flags.breath_answer = "garden";
    },
    text: () => {
      let t = `Amara doesn't look at you while she cuts the old plants down. She does the oldest ones first, and she does them with her own knife.\n\n`;
      t += `"These were to be the first thing planted, wherever we got to," she says. "Now they're a filter, the creatures."\n\n`;
      // SUN-ROMANCE-ARC-04 (L-050): the private debt lands inside the hard decision. Text only.
      if (state.romance.amara && state.flags.amara_vent_delayed) t += `Amara: I kept roots alive on your name once, love, and the ship paid for it on the board. This is the roots paying it back. Don't you go feeling even.\n\n`;
      else if (state.romance.amara) t += `Amara: Don't stand there owing me, love. Stand there breathing.\n\n`;
      t += `It's loud. Nobody had told you that it would be loud. There are the blowers, and there are the stems going through the grille. Half the bay's a brown mat already, and the air has begun to turn. The ration boards aren't going to get over it.`;
      return t;
    },
    choices: [
      { text: "Pick up a crate and help her carry.", flag: { said_work: "crates" }, next: "breath_after", reply: [`You carry, and she lets you. After the fourth crate she puts something small in her pocket. It's a twist of paper with seed in it. She sees you see it, and neither of you says a word.`] },
      { text: "Let her finish the work.", flag: { said_work: "alone" }, next: "breath_after" }
    ]
  },

  // PRE: newly committed black-sleep choice with living Lena, or a pre-FH-01B save already parked here
  // WRITES: entry records breath_answer; acknowledgement writes nothing and never charges a parked legacy save
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena's line is historical to this committed scene
  // IMAGE: REUSE images/medbay_dim_alt.jpg; no new art request
  breath_blacksleep: {
    image: "images/medbay_dim_alt.jpg",
    onEnter: () => {
      state.flags.breath_answer = "blacksleep";
    },
    text: () => {
      let t = `Lena sets the doses herself. The weakest lungs go under first.\n\n`;
      if (isAlive("jiro")) t += `Jiro asks for the interval before he asks for the dose. "Nine hours," Lena tells him. "Then I'll want a fix when I wake," he says, and he lies down as if it were an appointment.\n\n`;
      t += `${visibleLivingCrewCount() > 2 ? "One at a time the voices in the medbay stop. What is left is breathing, slow, all of it on the same count." : "The talk in the medbay stops. What is left is one person breathing, slow, on a count."} She stays awake to watch the margins.\n\n`;
      t += `"I won't sleep until the loop is stable," she says. "If the numbers drift, I correct. If I drift, hit me."`;
      return t;
    },
    choices: [
      { text: "Sit up with her. Keep her talking.", flag: { said_work: "bones" }, next: "breath_after", reply: [`You take the other stool. Around the sixth hour she tells you the name of every bone in the hand, to keep herself awake, and then she makes you say them back.`] },
      { text: "Agree. Then let her work.", flag: { said_work: "terms" }, next: "breath_after" }
    ]
  },

  // PRE: a breath answer is committed | WRITES: SUN-PROMISE-BREATH-01 (decision 27, Hex design A step 4):
  //   racks, garden or black sleep keep a made promise to a living Tomas (breath_trunks breaks it)
  // DEATH: none | DEAD SPEECH/APPEARANCE: Tomas speaks only while alive; a dead Tomas gets no result
  // IMAGE: REUSE images/corridor_variant_3.jpg; no new art request
  breath_after: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => {
      if (state.promises.tomas === "made" && isAlive("tomas") &&
          ["racks", "garden", "blacksleep", ...BREATH_WAYS].includes(state.flags.breath_answer)) {
        state.promises.tomas = "kept";
        remember("You kept the promise to Tomas. The living got the mercy.");
      }
    },
    text: () => {
      let t = `The air is clean. You notice it when you wake up, and you haven't got a headache.\n\n`;
      if (state.flags.breath_word === "given" && isAlive("tomas")) t += nearlyAlone() ? `You gave Tomas your word, and it has held. He hasn't mentioned it again.\n\n` : `${state.flags.breath_list ? "You tore that list down in front of everybody, and nobody has put up another one." : "You said it in front of everybody, and it has held."} When people talk about who came aboard last, they stop if Tomas comes in.\n\n`;
      else if (state.flags.breath_word === "given") t += `${state.flags.breath_list ? "You tore that list down, and nobody has put up another one." : "You said it out loud, and it has held."} ${noLateArrivals() ? "Nobody has gone looking for a name to blame." : "Nobody talks about who came aboard last."}\n\n`;
      else if (state.flags.breath_word === "refused") t += state.flags.breath_list && !nearlyAlone() ? (breathLate().length ? `That list is still up by the mask locker. Somebody has added one more name under the line, and it's in the same handwriting as the rest. It's their own.\n\n` : `That list is still up by the mask locker. Nobody ever drew the line. Somebody has taken the ruler away.\n\n`)
        : nearlyAlone() ? lastOneName() ? `You wouldn't promise, and ${lastOneName()} remembers it. Nobody has asked you again.\n\n` : `You wouldn't promise, and there's nobody left to ask you again.\n\n`
          : `You wouldn't promise, and people remember it. They've stopped asking you where you stand.\n\n`;
      t += crisisWayAfter("breath"); // SUN-CRISIS-BRANCHES-01
      // SUN-PROMISE-BREATH-01: one Tomas line per outcome; the break line is the promise's quote-back on
      // this path (the Custody quote-back is in custody_after, so a run renders at most one of them).
      if (state.promises.tomas === "broken" && state.flags.breath_answer === "trunks" && isAlive("tomas"))
        t += `Tomas has the trunk roster in his hand, every name on it. "You said: if the vault and the living need the same mercy, the living get it. The racks were on that board. I counted them into the trunks and out again, Commander. Same names. Not the same lungs."\n\n`;
      else if (state.promises.tomas === "kept" && state.flags.breath_answer !== "trunks" && isAlive("tomas"))
        t += `Tomas reads the shift board twice, names, not numbers. ${state.flags.breath_answer === "alone" ? "There is one name against the trunks, and it isn't one of theirs." : state.flags.breath_answer === "hearing" ? BEFORE.bench.breath.kept : "Nobody on it went into the trunks."} "Whatever it cost instead," he says, "put me down for a share."\n\n`;
      t += pressAfterLine(); // SUN-UNDER-PRESSURE-01
      t += postsAfterLine(); // SUN-POSTS-01
      if (!visibleLivingCrewCount()) t += state.flags.breath_answer === "trunks" ? `You stop halfway up the ladder to the spine. You wait, and then you go on.` : `You run up the ladder to the spine, just because you can.`; // nobody else is left to do it
      else t += state.flags.breath_answer === "trunks" ? `Somewhere down the spine, somebody stops halfway up a ladder, and waits, and goes on.`
        : `Somewhere down the spine, somebody runs up a ladder, just because they can.`;
      return t;
    },
    choices: [
      { text: "Return to the crew.", next: "prom_vent" }
    ]
  },

  // ═════════════════════════════════════════════════════════════
  // CUSTODY OF TOMORROW (Future path)
  // ═════════════════════════════════════════════════════════════

});
