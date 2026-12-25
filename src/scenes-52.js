// Sunsplitter — scenes-52.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: pairs + warmth
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  pair_grudge_settle: {
    image: "images/observation.jpg",
    onEnter: () => {
      state.flags.pair_grudge = true;
      remember("Tomas and Jiro settled the aft-trunk account");
    },
    get text() {
      // SUN-PAIR-WORDS-01
      return `They're counting spares in the trunk. There's one of them at each end of it, and there's a lot of trunk in the middle.

Tomas puts out his hand without turning round, and Jiro puts a wrench in it. "The third rack wants water in forty minutes," says Jiro. The racks are nothing to do with him. He has just started to keep track of them.

Nobody's going to say sorry. You can tell that from the hatch.

"I used to lie there and work out where you'd got to," says Tomas. He says it to a crate. "Every night. I've stopped now. I sleep better."

Jiro thinks about that. "I'd have told you," he says. "I didn't know either."

Then there's only one crate left, and it takes two. They pick it up. They aren't the same height. They come out sideways, arguing about which of them has the heavy end.`;
    },
    choices: [
      { text: "Leave them to it.", flag: { said_corner: "left" }, next: "act3_spine_next", reply: [`You leave them to it. From the far end of the corridor you can still hear the argument about the weight. Neither of them is winning, and neither of them wants to.`] },
      { text: "Carry the third corner.", flag: { said_corner: "carried" }, next: "act3_spine_next", reply: [`You take the third corner without asking.`, { who: "jiro", text: `"Load per person down a third," Jiro reports, flat. "The argument about the weight continues at the same volume."` }, { who: "tomas", text: `Tomas takes some of the weight off your corner when he thinks you are not looking.` }] }
    ]
  },

  // Pair 3 confront
  pair_favor_confront: {
    image: "images/hydroponics_amara.jpg",
    onEnter: () => {
      state.flags.pair_favor = true;
    },
    get text() {
      // SUN-PAIR-WORDS-01
      let t = `Amara waits for the pumps to come on before she says it, so that nobody else can hear.

"You've a favorite, love," she says. "It's Sela. No, don't tell me. I do the watering in here. I know what it looks like when one bed's getting all of it."\n\n`;
      if (!state.romance.amara && !state.romance.sela) {
        t += `There's a small cloth-bound book on the bench. It's the one that Sela reads to her at yellow. Amara has put her hand on it. She doesn't move the hand, and she doesn't say anything about it.\n\n`;
      }
      t += `"She hasn't noticed. She thinks that everybody gets talked to like that. And one day somebody's going to tell her that they don't, and they won't be nice about it, and she'll still have to sit down to supper with the lot of them. So mind her by all means. Only go and sit with somebody else now and again, where people can see you do it."`;
      return t;
    },
    choices: [
      { text: "You're right.", next: "act3_spine_next", affinity: { amara: 1 }, reply: [{ who: "amara", text: `"I know, love. Agreeing's the cheap part." Amara turns back to the pump log. "The rest you pay out where the whole garden can see it."` }] },
      { text: "She's not your concern.", next: "act3_spine_next", affinity: { amara: -1 }, reply: [{ who: "amara", text: `"Everyone aboard is my concern. I wrote that job description myself." Amara lets the pumps have the silence. "Go on, then. I've said it once. I'll not nag."` }] },
      { text: "Say nothing.", next: "act3_spine_next", reply: [`Amara reads the silence the way she reads a yield sheet. She nods once, as if you had answered, and lets the pumps have the room.`] }
    ]
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: pair_shield_cold
  // PRECONDITIONS: Elias alive; Mira dead by Commander call (miraDiedByCommanderCall: an
  //   attributable cause, or the shared medical line moved to Lena);
  //   pair_shield not already spent on fresh entry
  // STATE WRITES: eligible fresh entry sets pair_shield and records one memory;
  //   invalid or spent fresh entry redirects to faction_split
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: Elias speech is predicate-guarded; a saved invalid
  //   scene-entry marker renders neutral fallback text instead of dead speech
  // IMAGE: images/bond_elias_close.jpg only while the same roster/cause predicate holds;
  //   engine resolves invalid saved state to a roster-neutral corridor plate
  // ═════════════════════════════════════════════════════════════════
  pair_shield_cold: {
    image: "images/bond_elias_close.jpg",
    onEnter: () => {
      if (!isAlive("elias") || isAlive("mira") || !miraDiedByCommanderCall() || state.flags.pair_shield) {
        return "faction_split";
      }
      state.flags.pair_shield = true;
      remember("Elias said she was what the job was for");
    },
    get text() {
      if (!isAlive("elias") || isAlive("mira") || !miraDiedByCommanderCall()) {
        return `The watch report remains in the command log. There is no private accounting to add. The ship moves on.`;
      }
      // SUN-PAIR-WORDS-01: the words in L-020's register are kept.
      return `Elias gives the watch report in whole sentences. He never does that. There's nothing in any of them. When he has finished, he doesn't go.

"You never asked what the job was for," he says. "She was what the job was for."

He says it to the bulkhead, and he only says it the once.

"You did the math. I'm not arguing the math. Live in it like I have to."

He squares up the report with the edge of the desk. After that it's "Commander," and nothing on either side of it.

His hatch is open when you go by that night. There's a jacket on the table, torn at the shoulder, with his sewing kit next to it. The kit's shut.`;
    },
    choices: [ { text: "Go on past.", next: "faction_split" } ]
  },

  // ═══════════════════════════════════════════════════════════════
  // CREW FRICTION — SUN-CREW-FRICTION-01 (ROADMAP §14A Wave 1, workstream 3)
  // Four one-shot pair scenes where two crew disagree with each other in front of the Commander,
  // each answering their own reflex question (CHARACTER_BIBLE ensemble rule). One flag per pair,
  // written by the Commander's answer; no resource effects; the reply scene shows both of them
  // acting on the ruling. Dead or unrecovered crew never render: living-cast contracts in
  // scenes-55 plus an onEnter redirect on each scene.
  // ═══════════════════════════════════════════════════════════════

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: pair_triage_chart          TICKET: SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3)
  // PRE: Lena and Tomas living; reached only from act2_spine_next (Tomas just recovered, Rourke
  //   already dead on every path); pair_triage unset. Text keys on flags.rourke.
  // WRITES: none on entry. Each answer writes flags.pair_triage ("chart" | "count" | "open") and a
  //   small affinity nudge; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to act3_reckoning_pattern when either is
  //   dead (onEnter + living-cast contract); Rourke is named as a chart entry, never speaks.
  // IMAGE: REUSE images/corridor_pressure_2.jpg (Tomas in the frosted corridor; face-gated to Tomas;
  //   no baked text). Lena is out of frame. No new art.
  // ═════════════════════════════════════════════════════════════════
  pair_triage_chart: {
    image: "images/corridor_pressure_2.jpg",
    onEnter: () => {
      if (!isAlive("lena") || !isAlive("tomas")) return "act3_reckoning_pattern";
    },
    get text() {
      if (!isAlive("lena") || !isAlive("tomas")) return `The medbay hatch is shut. The boards keep working.`;
      let t = `Lena has signed Tomas out of the chair and is writing him up on the hatch board without looking at him. "Sprouted stock and reclaimed water. Lamp burn, both corneas. Malnourished. Treatable." The last word goes to the board. He stands in the corridor where the frost still hasn't come off the pipes and reads the board through the open hatch, upside down, the way he reads a tray schedule, and he has found the line below the living.\n\n`;
      const r = state.flags.rourke;
      if (r === "stopped") {
        t += `"Rourke," Tomas says. "Treatment stopped. By order." He reads it the way he'd read a seed count that came up short. "I wasn't aboard to be asked about that. I'm aboard now. He goes in the count. A name, not an entry."\n\n`;
        t += `"He goes in the chart as what he was." Lena caps the pen. "Chest full of shrapnel from the ring. The last stabilizers were in him before anyone gave an order. The order moved the time of death. It didn't move the death. That line is for prognoses."\n\n`;
      } else if (r === "stayed") {
        t += `"Rourke," Tomas says. "Died with company." He reads it twice. "Somebody sat with him. That's the first thing I've found on this ship I'd have done myself. He goes in the count. A name, not an entry."\n\n`;
        t += `"He goes in the chart as already lost on first look." Lena caps the pen. "Chest full of shrapnel from the ring. The last stabilizers were in him before anyone sat down. The sitting was for the room. I don't chart the room. That line is for prognoses."\n\n`;
      } else if (r === "tried") {
        t += `"Rourke," Tomas says. "Forty-three minutes." He reads it the way he'd read a seed count that came up short. "Forty-three minutes of supplies went into a man she'd already called, because you asked her to. Somebody breathing pays for those minutes down the line. I count him. I count the minutes too."\n\n`;
        t += `"I knew at minute one what I knew at forty-three." Lena caps the pen. "Chart the minutes as mine, not the ship's. He stays on that line as what he was: ring shrapnel, chest, already lost. That line is for prognoses."\n\n`;
      } else {
        t += `"Rourke," Tomas says. He reads the cause twice. "Died while the room was getting itself a Commander. That's a sentence I'd like out of the count, and I can't have it out. He goes in. A name, not an entry."\n\n`;
        t += `"He died of the ring." Lena caps the pen. "Chest full of shrapnel. The last stabilizers were in him before the room did anything at all. Who was in charge isn't a medical finding. That line is for prognoses."\n\n`;
      }
      t += `"A manifest with a dead man on it is still a manifest," Tomas says, "and he goes in it the same as every tray and every mouth that ever fed this ship goes in it, because a count that leaves out the dead isn't a count, it's a menu. Who paid for the line below the living? Everyone on it. That's why I keep it."\n\n`;
      t += `"Who's hurt on the line below the living? Nobody." Lena turns the board face down. "That's why I don't."\n\n`;
      t += `Neither of them looks at you. The pen is capped. The count is open.`;
      return t;
    },
    // SUN-OPEN-PATHS-01 (L-057): the answer is the reply; its own screen, which had one button, is retired.
    get choices() {
      const own = !state.flags.tomas_scapegoated;
      return [
        { text: "The chart stands. That line is for prognoses.", next: "act3_reckoning_pattern", flag: { pair_triage: "chart" }, affinity: { lena: 2, tomas: -1 },
          remember: "ruled Rourke a prognosis, not a name, with Tomas at the hatch",
          reply: [`Tomas straightens up off the frame carefully, the way a man straightens who has been half-blind for a while. "Then the count's mine," he says. "I'll keep it where it doesn't need a line on her board." He uses the rank on the way down the corridor.${own ? " At the manifest it was your name." : ""}`,
            `Lena turns the board face up and does not amend it. "Prognosis stands," she says, to the board. "It did before he came out."`] },
        { text: "Count him. Names go on the list, the dead included.", next: "act3_reckoning_pattern", flag: { pair_triage: "count" }, affinity: { tomas: 2, lena: -1 },
          remember: "put Rourke in Tomas's count by name, in Lena's margin",
          reply: [`Lena writes it. Not on the line; beside it, in the margin where she keeps the things that are true and not medical. A name, the cause, nothing softer. "That's a margin note," she says. "It doesn't change the prognosis. Nothing does."`,
            `Tomas reads it upside down through the hatch and nods once, the way he nods at a tray that came up full. "That's the count," he says. "${state.dead.length > 1 ? "It was never only him" : "It isn't a long one yet"}. ${own ? `Thank you." He uses your name for it, the way he did at the manifest.` : `Thank you, Commander." The rank, still. The thanks is new.`}`] },
        { text: "Leave them both their lists.", next: "act3_reckoning_pattern", flag: { pair_triage: "open" },
          remember: "left Lena's chart and Tomas's count to disagree about Rourke",
          reply: [`Nobody rules. Tomas takes the count with him when he goes, and uses the rank at the bend in the corridor.${own ? " At the manifest it was your name." : ""} Lena turns the board face up and leaves the line as it was.`,
            `"It'll come up again," she says. "It presents that way."`] }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: pair_seal_ledger           TICKET: SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3)
  // PRE: Elias and Tomas living; Tomas not scapegoated; reached from the act3_spine_next pair block;
  //   pair_seal unset. Text keys on flags.ship_memory and flags.ship_interrupt.
  // WRITES: none on entry. Each answer writes flags.pair_seal ("bulkhead" | "names" | "both") and a
  //   small affinity nudge; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to act3_spine_next when either is dead
  //   (onEnter + living-cast contract). Amara, who argued the paste, is not named and does not appear.
  // IMAGE: REUSE images/arc_living_3.jpg (Tomas and Elias in the red-lit corridor, Commander's back;
  //   Muse roster 2026-11-05, face-gated to both; no baked text). Never shown before. No new art.
  // ═════════════════════════════════════════════════════════════════
  pair_seal_ledger: {
    image: "images/arc_living_3.jpg",
    onEnter: () => {
      if (!isAlive("elias") || !isAlive("tomas")) return "act3_spine_next";
    },
    get text() {
      if (!isAlive("elias") || !isAlive("tomas")) return `Deck 4 is quiet. The boards keep working.`;
      const mem = state.flags.ship_memory;
      const spend = mem === "jury_rig" ? "the halves" : "the ten days";
      // SUN-PAIR-WORDS-01: the same quarrel, in words that somebody would say.
      let t = `Elias is on his round. He has got as far as the Deck 4 door, and he has his hand flat on the dog, the way he does every watch. Tomas has caught up with him there. He has brought the slate from the galley.\n\n`;
      if (mem === "open_wound") {
        t += `"The ship ate the ten days," says Tomas. "I'd have done the same. It still has to go down as eaten."\n\n`;
        t += `"There's a hole behind this where a seal ought to be," says Elias. "I said so when it was decided. I don't say things twice."\n\n`;
      } else if (mem === "jury_rig") {
        t += `"Half the paste, and half a patch," says Tomas. "So people are hungry, and they aren't safe either."\n\n`;
        t += `"It's a thin patch. It'll go," says Elias. "You'll hear about it from me, and I'll tell you which section."\n\n`;
      } else {
        t += `"Ten days of paste went into that patch," says Tomas. "That's thirty meals for every one of us. I'm not saying that it was wrong. I'm asking who I write it down to."\n\n`;
        t += `"The seal holds," says Elias. "I've checked it twice today."\n\n`;
      }
      if (state.flags.ship_interrupt === "deferred") {
        t += `He thinks of something else. "It talked back, the last time it moved," he says. "Somebody was late answering. That's written down too."\n\n`;
      }
      t += `"Somebody pays for ${spend} in the end," says Tomas. "There's a column on here for every person aboard. I'd like to put it under their names."\n\n`;
      t += `"Put 'bulkhead,'" says Elias. "A bulkhead won't mind. People mind."\n\n`;
      t += `"That's why," says Tomas.\n\n`;
      t += `Then they both look at you. Tomas has the chalk out.`;
      return t;
    },
    get choices() {
      const spend = state.flags.ship_memory === "jury_rig" ? "the halves" : "the ten days";
      return [
        { text: "The bulkhead is the line. Keep the slate to the living.", next: "act3_spine_next", flag: { pair_seal: "bulkhead" }, affinity: { elias: 2, tomas: -1 },
          remember: "ruled the Deck 4 feedstock a bulkhead line, not a name",
          reply: [`"Bulkhead," says Elias. He takes his hand off the door, and he goes on with his round.`,
            `Tomas writes it at the bottom, under the last name. It's the shortest thing on the slate. "I've put it down, Commander," he says. "When it eats something, I'll put that down as well."`] },
        { text: `Put ${spend} under names. Tomas keeps the slate.`, next: "act3_spine_next", flag: { pair_seal: "names" }, affinity: { tomas: 2, elias: -1 },
          remember: "put the Deck 4 feedstock on Tomas's slate under names",
          reply: [`Tomas writes it down name by name, with the days next to each one. It takes him some time. Elias stands and watches him do it.`,
            `"That slate doesn't hold any air in," says Elias. "This does. Look at it when you go by." He goes on with his round.`,
            `Tomas gets to the end of the column. Then he puts his own hand flat on the door, to see what it is that Elias does. "It's cold," he says.`] },
        { text: "Keep both accounts. The section will present one of them.", next: "act3_spine_next", flag: { pair_seal: "both" },
          remember: "left Elias's dog and Tomas's slate both open on Deck 4",
          reply: [`So it's written down in two places, in two different ways. Tomas goes off with the slate under his arm. Elias gives the dog a quarter turn that it doesn't need.`,
            `Nobody has won, and they've both missed supper.`] }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: pair_burn_archive          TICKET: SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3)
  // PRE: Mira and Jiro living; margin_committed (a reckoning burn happened); reached from the
  //   act3_spine_next pair block; pair_burn unset. Text keys on burn_unverified / margin_spent_extra.
  // WRITES: none on entry. Each answer writes flags.pair_burn ("finding" | "width" | "both") and a
  //   small affinity nudge; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to act3_spine_next when either is dead
  //   (onEnter + living-cast contract). Lane rule kept: Mira diagnostic, Jiro positional.
  // IMAGE: REUSE images/arc_future_3.jpg (Mira and Jiro at a console in the records bay, Commander's
  //   back; Muse roster 2026-11-05, face-gated to both; no baked text). Never shown before. No new art.
  // ═════════════════════════════════════════════════════════════════
  pair_burn_archive: {
    image: "images/arc_future_3.jpg",
    onEnter: () => {
      if (!isAlive("mira") || !isAlive("jiro")) return "act3_spine_next";
    },
    get text() {
      if (!isAlive("mira") || !isAlive("jiro")) return `The records bay is dark. The boards keep working.`;
      // SUN-PAIR-WORDS-01: the same quarrel, in words that somebody would say.
      let t = `They're both at the console in the records bay, with their elbows touching, because there's only the one screen. There's a file on it, and it's shut. Mira has her finger on the key that opens it. She isn't pressing it.\n\n`;
      if (state.flags.burn_unverified) {
        t += `"I did finish checking the burn," says Mira. "I finished after we'd flown it. So it doesn't help anybody."\n\n`;
        t += `"It helps me," says Jiro. "I've been steering by a number with a question mark after it. I'd like to know how big the question mark is. In meters, if you've got it."\n\n`;
        t += `"It's big because the burn was ordered on numbers that were eleven days old, and I hadn't checked them. If I give you the one, I'm writing down the other."\n\n`;
        t += `"I don't need to know why," says Jiro. "I need to know how far."\n\n`;
        t += `"Then whoever opens this log next will see how far, and there'll be no reason next to it, and it's got my name at the top."\n\n`;
      } else if (state.flags.margin_spent_extra) {
        t += `"It was checked," says Mira. "It was right. We lost margin because the ship spent a whole cycle arguing before it would burn. There was nothing wrong with the figures."\n\n`;
        t += `"I flew that cycle by hand," says Jiro. "Eight corrections, six hours apart. I can tell you to the meter what it cost. It's one number, and I'd like to write it down."\n\n`;
        t += `"If you write it down without the reason, whoever reads it next is going to blame the figures."\n\n`;
        t += `"There's one pass, on day one hundred and eighty-one," says Jiro. "After that I don't think that anybody's going to read it."\n\n`;
      } else {
        t += `"Ninety-four percent," says Mira. "I told you that before the burn. It hasn't changed."\n\n`;
        t += `"What's the other six?" says Jiro.\n\n`;
        t += `"Everything that I don't control."\n\n`;
        t += `"I meant in kilometers," says Jiro. "I can't steer by a percent."\n\n`;
        t += `"I can work out the kilometers from the ninety-four. But the ninety-four's the answer. The rest is only arithmetic."\n\n`;
        t += `"It took thirty-eight minutes of my air to get that answer," says Jiro. "I was counting them. I'd like to have what I paid for in something that I can measure."\n\n`;
      }
      t += `Mira looks round, and sees you. Her finger's still on the key. "It goes in the log tonight," she says. "Somebody had better say how."`;
      return t;
    },
    get choices() {
      const rootCause = state.flags.burn_unverified || state.flags.margin_spent_extra;
      return [
        { text: rootCause ? "Log Mira's finding, with its root cause." : "Log Mira's finding. Ninety-four, nothing under it.", next: "act3_spine_next", flag: { pair_burn: "finding" }, affinity: { mira: 2, jiro: -1 },
          remember: rootCause ? "logged the burn as Mira's fault report, root cause and figure" : "logged the burn as Mira's finding, ninety-four and nothing under it",
          reply: [rootCause ? `Mira presses the key. There's the figure, and there's the reason under it, in her own words, with the time.` : `Mira presses the key. There's the figure, with the time, and there's nothing under it.`,
            rootCause ? `Jiro reads it once. "The reason's yours," he says. "I'm only going to use the top line." He copies the top line onto the back of his hand.`
              : `Jiro reads it once. "I'll do the kilometers myself, then," he says. He does them on the back of his hand. It takes him about a minute, and Mira checks it upside down.`] },
        { text: "Log Jiro's width, to the meter. Nothing under it.", next: "act3_spine_next", flag: { pair_burn: "width" }, affinity: { jiro: 2, mira: -1 },
          remember: "logged the burn as Jiro's width, nothing under it",
          reply: [`Mira reads it out, and Jiro types it in, to the meter. He looks at it for a while. It's a good deal smaller than he'd been afraid of.`,
            rootCause ? `"I've put in my own log that I was told to leave the reason out," says Mira. "It has a time on it." She isn't angry. She'd want somebody to tell her.`
              : `"It's still ninety-four," says Mira. She shuts the file.`,
            `"We're in the same place that we were before," says Jiro. "I only know it better."`] },
        { text: "Log both, and let the record disagree.", next: "act3_spine_next", flag: { pair_burn: "both" },
          remember: "let the burn stand in two logs that disagree",
          reply: [`So there are two entries, at the same minute. Hers has ${rootCause ? "a figure and a reason" : "a percentage"}. His has a distance.`,
            `"The log disagrees with itself now," says Mira. "That's accurate." She moves up, so that he can get at the keys.`,
            `Jiro types with two fingers. "Ask us again on day one hundred and eighty-one," he says.`] }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: pair_fix_track             TICKET: SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3)
  // PRE: Jiro and Vess living (Vess recovered); position_certain (Jiro's fix exists); reached from
  //   the act3_spine_next pair block; pair_fix unset.
  // WRITES: none on entry. Each answer writes flags.pair_fix ("fix" | "track" | "both") and a small
  //   affinity nudge; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to act3_spine_next when either is dead or
  //   unrecovered (onEnter + living-cast contract). Vess's Dawnbreak dead are a count she keeps,
  //   not speakers. The held item from her night log (offshift_vess) is not named here.
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free, text-free; the chart
  //   table at the bridge window). No crew faces. No new art.
  // ═════════════════════════════════════════════════════════════════
  pair_fix_track: {
    image: "images/observation_bridge_alt_2.jpg",
    onEnter: () => {
      if (!isAlive("jiro") || !isAlive("vess")) return "act3_spine_next";
    },
    get text() {
      if (!isAlive("jiro") || !isAlive("vess")) return `The tracker board is dark. The boards keep working.`;
      if (toldAgain()) return TOLD_AGAIN.pair_fix_track(); // SUN-SECOND-TELLING-05
      let t = `Jiro has the fix on the tracker board: one line, one bar, the number under it to the meter. Vess has her night log on a slate beside it, eleven months long, and she has set the two down next to each other without being asked to.\n\n`;
      t += `"Eleven months of your hull ID," she says. "Every night. Bearing and strength, timestamped. It walked across my sky at a rate. The rate has a number. I'm not rounding it."\n\n`;
      t += `"A bearing is a direction with a time on it." Jiro says it to the board. "A fix is where. Your log says where you were when you heard us. It doesn't say where we were."\n\n`;
      t += `"It says what was out there listening, and from where. That's a track. Dawnbreak ran two logs. Nav and ears."\n\n`;
      t += `"And when they disagreed?"\n\n`;
      t += `"We trusted the one that was still alive." Flat. Timestamp, stop. It is not a joke, and she does not check whether it was allowed to be one.\n\n`;
      t += `"The one that's still alive is on the board," Jiro says. "Inside forty kilometers, fixed from independent sources since I came out. Yours is one source."\n\n`;
      t += `"One source that never missed a night. Eleven months." She doesn't look at him. "Two logs, Commander. Which one does the ship fly?"`;
      return t;
    },
    choices: [
      { text: "The fix is the ship's. One log.", next: "act3_spine_next", flag: { pair_fix: "fix" }, affinity: { jiro: 2, vess: -1 },
        remember: "flew Jiro's fix as the ship's one column",
        reply: [`Jiro leaves the one line on the board. Vess closes the night log.`, `"Confirmed," she says. "Ears stand down. Say again if the board changes."`,
          `"It will, inside the bar," he says, and gives her the number under it, to the meter, with a timestamp, the way she keeps hers.`] },
      { text: "Vess's track goes on the board. The ears have the longer record.", next: "act3_spine_next", flag: { pair_fix: "track" }, affinity: { vess: 2, jiro: -1 },
        remember: "put Vess's eleven-month track on the board beside Jiro's fix",
        reply: [`Jiro puts her track on the board under his line and does not take his line down. The two run close and not together.`,
          `"The ears have eleven months," he says. "The board has one bar. I'll hold both until one of them is wrong."`,
          `"Negative on wrong," Vess says. "One of them is coarser." It is the first thing she has corrected him on, and she does it in the register she keeps for her dead: exact, in order, nothing rounded.`] },
      { text: "Both logs on the board. Reconcile them, now, together.", next: "act3_spine_next", flag: { pair_fix: "both" }, affinity: { jiro: 1, vess: 1 },
        remember: "Jiro and Vess reconciled the board, and the ship took it as gospel",
        reply: [`They put the two logs on the board together and run them against each other, out loud, for most of an hour. Bearing against position. Rate against bar. Timestamp against timestamp.`,
          `The ears and the nav agree to inside his bar. Neither of them says so. Jiro changes nothing on the board. Vess closes the log. "Confirmed," she says. "Position holds," he says.`,
          `By the next watch the whole ship has it: the two of them agreed, so the board is where the ship is, and nobody asks again.`] }
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // SCHEDULED WARMTH
  // ═══════════════════════════════════════════════════════════════

  warmth_meal: {
    image: "images/hydroponics.jpg",
    onEnter: () => {
      if (!isAlive("tomas")) return "act3_spine_next";
      state.flags.warmth_meal = true;
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.warmth_meal(); // SUN-SECOND-TELLING-03
      let t = "";
      if (!state.flags.trays_dead) {
        const deadNames = (state.dead || []).filter(k => k !== "rourke").map(k => (crew[k] && crew[k].name) || k);
        t += `The first grown meal. Bowls that steam. Tomas serves everyone, then sets one portion on the soil bed${deadNames.length ? `, names attached` : ``}`;
        if (deadNames.length) t += ` — ${deadNames.join(", ")}`;
        t += ` — "One for the soil. It's owed," and that's the whole ceremony.\n\n`;
      } else {
        t += `Paste, eaten together at the empty racks on purpose. Tomas: "We eat it here so the room stays a room."`;
        // SUN-DEATH-REACTIONS-01: the table Tomas shared keeps its empty places (the soil bed above names them).
        const gone = deadSinceTether();
        if (gone.length) t += ` He leaves a space at the rack for ${whatRemainsJoinNames(gone)}, and nobody stands in it.`;
        t += `\n\n`;
      }
      if (isAlive("lena"))  t += `Lena doses herself on the exact schedule, mid-meal, not mid-task, and tells the table: "Eat slower. You all metabolize like you're being chased."\n\n`;
      if (isAlive("elias")) t += `Elias eats standing where he can see the hatch. He takes seconds. From him that's a toast.\n\n${livesMealLine()}`;
      if (isAlive("mira"))  t += `Mira: "Nutrient density up forty percent on the paste. Flavor: present. That's a measurement, not praise." She has thirds.\n\n`;
      if (isAlive("jiro"))  t += `Jiro: "${state.flags.trays_dead ? "Nothing on this ship has had a season since the breach." : "First thing with a season in it since the breach."} Logging it."\n\n`;
      if (isAlive("amara")) t += `Amara watches who passes dishes to whom, and pours for the one who poured for no one.${["table", "both"].includes(state.flags.amara_rows) && !state.flags.trays_dead ? ` "There's no pepper yet," she says. "There's four flowers and a rumor."` : ``}\n\n`;
      if (isAlive("sela"))  t += `Sela: "I will say the grace of the old way. It is short. It is the count of the living, said aloud." She counts. The count is exact.\n\n`;
      if (isAlive("vess"))  t += `Vess: "It's quiet on every band tonight. First time I've liked that." Half a beat late, checking the room. The room lets her have it.`;
      return t.trim();
    },
    choices: [
      { text: "Stay for the second pot.", flag: { said_meal: "second" }, next: "act3_spine_next", reply: [`You stay for the second pot, and for the scraping of it.`, { who: "tomas", text: `Tomas fills your bowl again without asking. "Seconds are a vote," he says. "I count those too."` }] },
      { text: "Take yours and go.", flag: { said_meal: "go" }, next: "act3_spine_next", reply: [`You take your bowl and go.`, { who: "tomas", text: `"Bring the bowl back," Tomas calls after you. "And yourself, some night. The table keeps a count."` }] }
    ]
  },

  warmth_laughter: {
    image: "images/corridor.jpg",
    onEnter: () => {
      state.flags.warmth_laughter = true;
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.warmth_laughter(); // SUN-SECOND-TELLING-04
      const living = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"].filter(isAlive);
      let t = `You stop short of the bend and don't round it. `;
      if (isAlive("vess")) {
        t += `There are two voices, and one of them is Vess. She is telling a joke a half-beat behind her own timing, like reading music at sight.`;
      } else {
        t += `There are two voices, and one of them is telling a joke, timing it by the other.`;
      }
      t += ` The setup is old. Rourke's, by the shape of it. Someone else lands it now, and the laugh that comes back is real — short, ugly, the kind that survives on this ship because it has to be fed so little.`;
      if (living.length <= 3) {
        t += `\n\nIt's two voices where there used to be a mess hall of them, and it is quieter, and it still counts. It counts more.`;
      }
      return t;
    },
    choices: [
      { text: "Listen one more minute from the dark.", flag: { said_joke: "listened" }, next: "act3_spine_next", reply: [`You give it the minute. There is a second joke, worse than the first, and it gets a laugh too. When you walk on, you take the long way round, so they never learn they had an audience.`] },
      { text: "Move on.", flag: { said_joke: "moved" }, next: "act3_spine_next", reply: [`You go back the way you came. The laugh follows you a few hatches down the corridor, then drops below hearing, which is not the same as stopping.`] }
    ]
  },

  warmth_music: {
    image: "images/corridor.jpg",
    onEnter: () => {
      state.flags.warmth_music = true;
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.warmth_music(); // SUN-SECOND-TELLING-04
      let t = `A small speaker, rigged low on a stanchion, cycling somebody's dead playlist down the berth rows at half volume — music from a world that doesn't exist, playing to two hundred fourteen berths, and hardly any of them were ever slept in.\n\n`;
      if (isAlive("vess")) {
        t += `Vess is sitting against the row's end, not hiding, not performing. "Somebody should hear music in them," she says. "I used to read the manifest to the dark. This is better. Fewer names, same job."\n\n`;
      } else {
        t += `No one claims the speaker. It's wired off a maintenance bus with a timer, set by a hand that wanted it to outlast shifts, or people.\n\n`;
      }
      if (isAlive("sela")) {
        t += `Sela stands at the far end of the row, listening, filling no silence. From her that is participation.\n\n`;
      }
      t += `Crew pass, and slow, and don't turn it off.`;
      return t;
    },
    choices: [
      { text: "Stay until the track ends.", flag: { said_track: "stay" }, next: "act3_spine_next", reply: [`You stay until the track ends. It ends on a held note the little speaker cannot quite carry, and then the next one starts, and nobody moves to stop it.`, { who: "vess", text: `Vess doesn't look over. "You stayed," she says, a half-beat late. "Logged. Not as a complaint."` }] },
      { text: "Go.", flag: { said_track: "go" }, next: "act3_spine_next", reply: [`You go. Behind you the music keeps playing to the empty berths at the same half volume, as if it expected nothing else.`] }
    ]
  }
});
