// Sunsplitter — scenes-25.js
// 0.29 Cascade Allusive: Elias post-crisis seal + faction_split
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════
  // SCENE_IDS: aftermath_seal, aftermath_seal_order, aftermath_seal_holds
  // VERSION: 0.29        TICKET: Cascade Allusive 6/6
  // PACKAGE: Eighty Seconds
  // SPINE: first post-crisis private-adjacent beat; precedes offshift_open
  // PRECONDITIONS: isAlive("elias") && !state.flags.junctionChoice;
  //   one-shot inherited from Last Off-Shift routing
  // STATE WRITES: none; flags.elias_question deliberately remains cold
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: every node redirects when !isAlive("elias")
  // IMAGE: REUSE images/corridor_variant.jpg (shows Amara + Jiro); engine renders
  //   corridor_variant_2.jpg unless both are alive and aboard; NO ART_REQUEST
  // PHRASE: spends "Standing question." once, here
  // ═════════════════════════════════

  aftermath_seal: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `Elias is re-checking a seal that does not need checking. He hears you and does not stop.\n\n"The countdown said ninety. I sealed at eighty."\n\nThe wheel takes a quarter turn it did not have to give.\n\n"There were faces in the tube glass. I knew four of them. That is the whole report."`,
    choices: [
      { text: "Whose order was it?", next: "aftermath_seal_order", alive: "elias" },
      { text: "The seal held.", next: "aftermath_seal_holds", alive: "elias" }
    ]
  },

  aftermath_seal_order: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `"Flagged station command. Station command had been dead an hour by the debris log. So whose order did I follow."\n\nHe sets the wheel.\n\n"Standing question."`,
    choices: [ { text: "Let the private hour begin.", next: "offshift_open" } ]
  },

  aftermath_seal_holds: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `"The seal held. That is what I am for."\n\nHe moves to the next seal that does not need him.`,
    choices: [ { text: "Let the private hour begin.", next: "offshift_open" } ]
  },

  // SUN-V035-PLAYTEST-JOIN-TYPO-01: paragraph boundary only; no prose/mechanics changes.
  // PRE: resolved crisisPath + junctionChoice; existing redirects remain otherwise.
  // WRITES: entry/render none; choices retain resource deltas, flags.reckon and ideology.
  // DEATH: none. DEAD SPEECH/APPEARANCE: existing isAlive/voicesFor/debtors guards retained.
  // IMAGE: REUSE images/corridor_variant.jpg; no art work.
  faction_split: {
    onEnter: () => {
      if (state.crisisPath == null) return "act3_crisis_router"; // existing 0.26
      if (!state.flags.junctionChoice) {
        if (spineLateDue()) return "spine_late"; // SUN-CORRIDOR-PACE-01
        if (isAlive("elias")) return "aftermath_seal";
        return "offshift_open";
      }
      if (fileDue()) return "file_spent"; // SUN-ELIAS-FILE-01
    },
    get text() {
      // SUN-ENDINGS-01: with four or fewer left, "no longer one group" is not what the room looks like.
      let t = visibleLivingCrewCount() <= 4 ? `There are not many of you left. It is still enough to disagree.\n\n`
        : `The crew is no longer one group.\n\n`;
      t += fileFactionLine(); // SUN-ELIAS-FILE-01
      // SUN-CORRIDOR-PACE-01: the evening they had together, if they had one.
      if (state.flags.drift && state.flags.drift !== "none") t += `Not long ago all of them were holding on to the same end of a corridor.\n\n`;
      else if (state.flags.cards_night) t += `${isAlive("tomas") ? "Tomas's deck" : "The deck of cards"} is on the galley table, squared off. Nobody has dealt.\n\n`;
      const shape = ideologyShape();
      const futureVoices = voicesFor("future");
      const livingVoices = voicesFor("living");

      if ((state.romance.mira && isAlive("mira")) || (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) || (state.romance.lena && isAlive("lena"))) {
        t += `Those who have shared a bed move differently around each other. Knowledge travels. So does resentment.\n\n`;
      }

      if (state.flags.vault_sacrifice === "future") {
        t += `The vault is intact. Habitation is colder.\n\n`;
      } else if (state.flags.vault_sacrifice === "living") {
        t += `The living are warmer. The embryo counts are lower.`;
        if (isAlive("jiro")) t += ` Jiro has not spoken of it since the numbers updated.`;
        t += `\n\n`;
      }

      // SUN-BLEAK-ENDING-HONESTY-01: one voice is one person, not "They"; the living side's motifs
      // name only what someone still alive carries (Sela's drawings, Amara's or Tomas's plants).
      if (futureVoices.length) {
        const futureSays = `numbers, order, and the mission that justified the escape`;
        t += futureVoices.length === 1
          ? `Future still has a voice: ${futureVoices[0]}, who speaks in ${futureSays}.\n\n`
          : `Future still has a voice: ${futureVoices.join(", ")}. They speak in ${futureSays}.\n\n`;
      }
      if (livingVoices.length) {
        const motifs = ["breath"];
        if (isAlive("amara") || isAlive("tomas")) motifs.push("plants");
        if (isAlive("sela")) motifs.push("drawings");
        const livingSays = `${motifs.join(", ")}${motifs.length > 1 ? "," : ""} and the refusal to treat the present as cargo`;
        t += livingVoices.length === 1
          ? `Living still has a voice: ${livingVoices[0]}, who speaks in ${livingSays}.\n\n`
          : `Living still has a voice: ${livingVoices.join(", ")}. They speak in ${livingSays}.\n\n`;
      }
      if (!futureVoices.length && !livingVoices.length) {
        t += `Too few remain for ideology to have a proper argument. The ship is mostly quiet.\n\n`;
      }

      // SUN-RECAP-HONESTY-01: a vault choice already said above which way the ship went (it sets the
      // shape), so the lean is not restated; nor is a mid-voyage lean that matches it.
      const sac = state.flags.vault_sacrifice;
      if (sac === "future" || sac === "living") { /* said by the vault line */ }
      else if (shape === "future") t += `The ship has leaned Future. The cold is policy now.\n\n`;
      else if (shape === "living") t += `The ship has leaned Living. The warmth has a permanent cost on the screens.\n\n`;
      else t += `Neither side owns the ship. The argument is still live.\n\n`;

      // SUN-MIDGAME-DELAYED-CONSEQUENCE-01: pay unused changeorders write from records_changeorders.
      if (state.flags.changeorders === "logged") {
        t += isAlive("mira")
          ? `Mira does not reopen the commissioning log. She does not have to. Change orders 4417 and 4491 are already on the same line as the cascade hours. Someone quotes the empty justification field as if it were doctrine.\n\n`
          : `The logged change orders surface without Mira. Empty justification fields, read aloud like a charge sheet.\n\n`;
      } else if (state.flags.changeorders === "buried") {
        t += isAlive("mira")
          ? `Mira's log is still not quite closed. The unsigned pages did not enter the record. The crew argues the schedule anyway — they just cannot point at the gap she showed you.\n\n`
          : `Someone asks why the boarding window moved. No one can produce the page. You left it out.\n\n`;
      }

      // SUN-MIDGAME-DELAYED-CONSEQUENCE-02: pay unused manifest write from empty_berths.
      if (state.flags.manifest === "read") {
        t += isAlive("amara")
          ? `Amara does not bring the tablet. She does not have to. Two hundred fourteen confirmed berths are already a number the sides can point at. Someone repeats her refusal to decide what the codes meant.\n\n`
          : `The boarding manifest surfaces without Amara. Two hundred fourteen confirmed berths. Codes no one will gloss.\n\n`;
      } else if (state.flags.manifest === "declined") {
        t += isAlive("amara")
          ? `Someone asks for the boarding list. Amara keeps the tablet face-down. You let the manifest stay closed. The argument uses estimates instead of names.\n\n`
          : `Someone asks for the boarding list. No tablet comes forward. You let the manifest stay closed.\n\n`;
      }

      // SUN-MIDGAME-THIRD-CONSEQUENCE-01: pay unused Green Tether disclosure write.
      if (state.flags.manifest_exposed) {
        t += isAlive("tomas")
          ? `A third of the germplasm vault, eaten to stay alive, is no longer a recovery cost. Tomas is in the room when someone uses it as a charge.\n\n`
          : isAlive("amara")
            ? `Amara still has the arithmetic: a third gone, two-thirds green. Tomas is not here to answer the charge.\n\n`
            : `The crew still remembers the eaten third of the germplasm vault. The man who ate it is not here to answer.\n\n`;
      } else if (state.flags.manifest_lie) {
        t += isAlive("tomas")
          ? `Tomas lets the official line stand. You logged the germplasm shortfall as breach loss.\n\n`
          : isAlive("amara")
            ? `Amara still has two books that do not shake hands. You logged the germplasm shortfall as breach loss.\n\n`
            : `The germplasm shortfall is still logged as breach loss. Someone uses that line as if it were the whole report.\n\n`;
      }

      const fav = favoritism();
      if (fav && crew[fav.favored] && isAlive(fav.favored)) {
        t += `More than one person has noticed how often you turn toward ${crew[fav.favored].name}. The observation is no longer private.\n\n`;
      }
      if (hasMark("sela", "spoken") && isAlive("sela")) {
        t += `Sela's yellow circles have multiplied across spare plating. The ritual is no longer private.\n\n`;
      }
      if (state.flags.crisis === "vent") {
        t += state.flags.ring === "carried" ? `The lower ring has been open since the night that you went in. People still walk the long way round.\n\n` : `The sealed section is still sealed. No one has asked to open it.\n\n`;
      }
      if (isAlive("elias")) t += state.flags.file ? `Elias checks the seals at the same hours as before.` : `Elias has begun keeping his own informal watch list.`;
      if (isAlive("amara")) t += ` Amara has stopped pretending the hydroponics bay is only about food.`;
      t += `\n\nYou can feel the lines hardening. The next order will not be answered the same way by everyone.\n\n`;
      
      // SUN-ENDINGS-01: this screen is followed at once by the stock-taking in reckon_summary, so what
      // stands between the Commander and the crew is told as the four strongest lines, not as all of them.
      const standing = [];
      const f = state.flags;
      if (leftStandingLine()) standing.push(leftStandingLine()); // SUN-LEFT-BEHIND-01
      if (f.cascade_truth === "open") standing.push(`The cascade records are out. Trust is a different shape now.`);
      else if (f.cascade_truth === "sealed") standing.push(`You sealed the cascade records. Someone will unseal them eventually.`);
      if (hasMark("conflict", "held")) standing.push(`You held the line when the corridor refused you. That fact is still walking around.`);
      else if (hasMark("conflict", "backed")) {
        // SUN-BLEAK-ENDING-HONESTY-01: "Neither" needs Elias's sentence before it.
        standing.push(isAlive("elias")
          ? `You backed down a step when the crew pushed. Elias has not forgotten. Neither have the people who needed it.`
          : `You backed down a step when the crew pushed. The people who needed it have not forgotten.`);
      }
      if (f.elias_power === "high") {
        standing.push(isAlive("elias")
          ? `Elias still holds the security authority you gave him. That has not been free.`
          : `The security authority you gave Elias has no holder. The rules he wrote are still being followed.`);
      }
      if (f.file) { /* SUN-ELIAS-FILE-01: the whole ship has heard the file; the top of this screen says so */ }
      else if (f.past === "owned") {
        standing.push(isAlive("elias")
          ? `Your past is not only Elias's private resource now. You owned it once in front of him.`
          : `You owned your past out loud once, in front of Elias. That was the last time it was anyone's leverage.`);
      } else if (f.past === "deflected" || f.past === "denied") {
        standing.push(isAlive("elias")
          ? `Your past is still a lever. Elias has not spent it yet — or has not needed to.`
          : `Your past is still on file somewhere. The man who knew where stopped being able to say.`);
      } else if (f.past === "threatened" && isAlive("elias")) {
        standing.push(`Elias has not spent the file. He has also not forgotten the threat.`);
      }
      if (hasMark("elias", "bonded") && isAlive("elias")) standing.push(`Elias still answers faster when you ask without an audience.`);
      if (hasMark("tomas", "bonded") && isAlive("tomas")) standing.push(`Tomas's silence toward you is less braced.`);
      if (hasMark("jiro", "bonded") && isAlive("jiro")) standing.push(`Jiro's reports carry an extra careful line.`);
      // SUN-RECAP-HONESTY-01: the debtor list prints once, in the ending, not here and at final_choice too.
      if (state.past_known_by && state.past_known_by.lena && isAlive("lena")) {
        standing.push(`Lena knows enough of your ground-side file to factor it into medical priorities. She has not made a speech about it.`);
      }
      if (f.mira_favor && isAlive("mira")) standing.push(`Mira's one-time stock release is already spent. She will not invent another.`);
      if (f.elias_power === "limited" && isAlive("elias")) standing.push(f.packs === "keys" ? `Elias still stops outside the stores, on his round, and looks at the lock. He doesn't have the key to it now.` : `Elias works without freelancing. He has not forgotten the leash.`);
      if (f.mid_arc === shape) { /* same lean as above */ }
      else if (f.mid_arc === "future") standing.push(`The mid-voyage work leaned Future. The living sections felt it.`);
      else if (f.mid_arc === "living") standing.push(`The mid-voyage work leaned Living. The vault sections felt it.`);
      if (standing.length) t += `${standing.slice(0, 4).join("\n\n")}\n\n`;
      if (state.cohesion <= 0) t += `Cohesion is gone. People still obey the minimum. They do not offer anything extra. Conversations stop when you enter a room.\n\n`;
      else if (state.cohesion <= 12) t += `Cohesion is near the floor. Offers of help arrive late or not at all.\n\n`;
      if (state.supplies <= 0) t += `Supplies are at zero. The next real expenditure will come out of bodies or hull.\n\n`;
      else if (state.supplies <= 8) t += `Supplies are thin enough that every request is already an argument.\n\n`;

      return t.trimEnd();
    },
    choices: [
      { text: "Call them together and force the fracture into the open.", next: "reckon_summary", effects: { cohesion: -3, integrity: -2 }, lean: { living: 2 }, requires: { cohesion: { min: 25 }, survivors: { min: 4 } }, flag: { reckon: "public" }, reply: [`The call goes out on the open channel: common area, end of shift, all hands. Nobody acknowledges it. Nobody needs to.`, { who: "elias", text: `Elias takes the common-area hatch himself, an hour early. "A crowd is a threat, Commander," he says. "Even this one."` }] },
      { text: "Keep the work moving. Ignore the sides until you cannot.", next: "reckon_summary", effects: { cohesion: 1, supplies: -2, integrity: 2 }, requires: { supplies: { min: 2 } }, flag: { reckon: "suppress" }, reply: [`You post the next duty roster and nothing else. The work gets done on time. Who trades shifts with whom starts telling its own story, and you let it.`, { who: "mira", text: `Mira signs her section of the roster and adds one line under it: "Fault deferred, not cleared. Load still rising."` }] },
      // SUN-WEAK-SCENES-01: this order never said which side, and always counted as the vault's. Now it is two orders.
      { text: "Pick a side, in front of everyone. The people in this room.", next: "reckon_summary", effects: { cohesion: -4 }, lean: { living: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public" }, reply: [`You say it at the evening meal: if it comes to it again, it will be whoever is at this table. You say that it isn't up for a vote. A few people put down their forks.`, { who: "jiro", text: `"Then I'd like it minuted how many aren't at the table," says Jiro. He knows the number. He says it, and then he passes the salt.` }, { who: "elias", text: `"Then say what we're carrying them for, Commander," says Elias. He waits for a moment, in case you know.` }] },
      { text: "Pick a side, in front of everyone. The ones in the vault.", next: "reckon_summary", effects: { cohesion: -6, integrity: 1 }, lean: { future: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public" }, reply: [`You say it at the evening meal: if it comes to it again, it will be the ones who can't ask. You say that it isn't up for a vote. Some of them look at you. More of them look at each other.`, { who: "amara", text: `"There it is," Amara says quietly. "Now everyone knows whose shade they're standing in."` }] },
      { text: "Give them the right to remember the dead and the near-loss in their own words.", next: "reckon_summary", effects: { cohesion: 2 }, flag: { reckon: "memory" }, lean: { living: 1 }, reply: [`You post it where the whole ship passes: the dead and the near-loss are the crew's to remember, in their own words, and no one will edit them.`, { who: "tomas", text: `Tomas reads the notice twice. Then, under it, he writes the first name himself.` }] },
      { text: "Tell them the truth you have been carrying — planet, odds, and what remains.", next: "reckon_summary", effects: { cohesion: 1 }, flag: { reckon: "truth" }, lean: { living: 1 }, reply: [`You decide to give them all of it, and you spend a shift writing it down first, so nothing gets rounded off in the telling.`, { who: "jiro", text: `Jiro reads your draft and strikes one word: "approximately." "You have the number," he says. "Use it."` }] }
    ]
  },
});
