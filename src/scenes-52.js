// Sunsplitter — scenes-52.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: pairs + warmth
// Strict scene shape only: text | choices | onEnter | image
// SUN-EVERY-SCENE-03: four of them speak at supper. Whoever has something of this run to say is one of them (voicesInTurn, src/state.js).
// SUN-WEAKEST-TEN-01: Elias does the berth row by ear at four in the morning, and there's music in it now.
function musicAsked() { return isAlive("elias") && !nearlyAlone(); }
// SUN-WEAKEST-TEN-01: somebody has to be on watch while the rest of them eat, and it's the one who never sits down to it.
const MEAL_WATCH = ["elias", "mira", "jiro", "vess", "sela", "lena"];
function mealWatch() { return nearlyAlone() ? "" : MEAL_WATCH.find(isAlive) || ""; }
function mealAsks() {
  const who = mealWatch(), name = who && crewFirstName(who), he = ["elias", "jiro"].includes(who);
  if (!who) return "";
  return "\n\n" + (toldAgain() ? `Tomas: ${name} goes up on watch in five minutes, and that's another supper eaten standing up. There's one place left on this bench, and there are two of you. Who has it?`
    : `Tomas: It's ${name}'s watch again in five minutes, and ${he ? "he" : "she"} hasn't once sat down to ${he ? "his" : "her"} supper in here. I've kept a place for you as well. Who goes?`);
}
function mealVoices(say) { return voicesInTurn(say, 4, [livesMealLine() && "elias", /pepper/.test(say.amara) && "amara"]); }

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

Tomas puts out his hand without turning round, and Jiro puts a wrench in it. ${bayBare() ? `"The galley pump wants bleeding in forty minutes," says Jiro. The pump is nothing to do with him. He has just started to keep track of what Tomas looks after.` : `"The third rack wants water in forty minutes," says Jiro. The racks are nothing to do with him. He has just started to keep track of them.`}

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

Amara: You've a favorite, love. It's Sela. I do the watering in here. I know what it looks like when one bed's getting all of it.\n\n`;
      if (!state.romance.amara && !state.romance.sela) {
        t += `There's a small cloth-bound book on the bench. It's the one that Sela reads to her at yellow. Amara has put her hand on it. She doesn't move the hand, and she doesn't say anything about it.\n\n`;
      }
      t += `Amara: She thinks that everybody gets talked to like that. One day somebody's going to tell her that they don't, and they won't be nice about it. So go and sit with somebody else now and again, where people can see.`;
      return t;
    },
    choices: [
      { text: "\"You're right.\"", next: "act3_spine_next", affinity: { amara: 1 }, reply: [{ who: "amara", text: `"I know, love. Agreeing's the cheap part." Amara turns back to the pump log. "The rest you pay out where the whole garden can see it."` }] },
      { text: "\"That's no concern of yours.\"", next: "act3_spine_next", affinity: { amara: -1 }, reply: [{ who: "amara", text: `"Everyone aboard is my concern. I wrote that job description myself." Amara lets the pumps have the silence. "Go on, then. I've said it once. I'll not nag."` }] },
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

"You never asked who I do this for," he says to the bulkhead. "It was Mira."${livesLove() && isAlive("lena") ? `

"Lena knows that," he says. "She worked it out before I did."` : ""}

He squares up the report with the edge of the desk. After that it's "Commander," and nothing on either side of it.

His hatch is open when you go by that night. There's a jacket on the table, torn at the shoulder, with his sewing kit next to it. The kit's shut.`;
    },
    choices: [ // SUN-WEAKEST-TEN-02: he still says it once (L-020). Going in gets you no more words out of him.
      { text: "Go in. Hold the edge for him.", flag: { said_open: "in" }, next: "faction_split", reply: [{ who: "elias", text: `You hold the torn shoulder flat. Elias opens the kit. He threads the needle, and he gets as far as that. After a while he folds the jacket over it, and shuts the lid. "Commander," he says. He doesn't ask you to go, so you don't.` }] },
      { text: "Go on past.", flag: { said_open: "past" }, next: "faction_split" }
    ]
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
      // SUN-PAIR-WORDS-02
      let t = `Lena has finished with Tomas's eyes, and he's reading her board on his way out. There's a line across the bottom of it. Under the line ${state.dead.length > 1 ? `the first name is` : `there's one name, and it's`} Rourke's.\n\n`;
      t += {
        stopped: `Tomas: Rourke. It says: Treatment stopped, by order. I wasn't here to be asked about that. I keep a list as well, and he goes on it, by name.

Lena: He had a chest full of the docking ring. He'd had the last of the stabilizers already. The order changed when he died. It didn't change whether.`,
        stayed: `Tomas: It says that somebody sat with him. That's the first thing I've seen on this ship that I'd have done myself. I keep a list as well, and he goes on it, by name.

Lena: He had a chest full of the docking ring. He was lost when I first looked at him. Somebody sat down, and I was glad of it, and it isn't medical.`,
        tried: `Tomas: Forty-three minutes. That's a lot of supplies, for a man you'd already given up on. I keep a list as well. He goes on it, by name, and so do the minutes.

Lena: I knew at minute one. I went on knowing it for forty-two more. Put the minutes down to me.`
      }[state.flags.rourke] || `Tomas: He died while they were still sorting out who was in charge. I keep a list as well, and he goes on it, by name.

Lena: He had a chest full of the docking ring. He'd have died of it whoever was in charge.`;
      t += `

Tomas: I count everybody who was ever on the ship. I don't take people off because they've died.

Lena turns the board face down.

Lena: Mine's for people that I can do something about. So whose list is the right one, Commander?`;
      return t;
    },
    // SUN-OPEN-PATHS-01 (L-057): the answer is the reply; its own screen, which had one button, is retired.
    get choices() {
      const own = !state.flags.tomas_scapegoated;
      return [
        { text: "\"Lena's is. It's a list for the living.\"", next: "act3_reckoning_pattern", flag: { pair_triage: "chart" }, affinity: { lena: 2, tomas: -1 },
          remember: "ruled Rourke a prognosis, not a name, with Tomas at the hatch",
          reply: [`"Then I'll keep mine in my pocket," says Tomas. "Good night, Commander." ${own ? "He had been going to sit down." : "He goes off along the corridor with one hand on the wall."}`,
            `Lena turns the board round again. She looks at the line for a bit, and runs her thumb along it, from one end to the other.`] },
        { text: "\"Tomas's is. Put Rourke on it, by name.\"", next: "act3_reckoning_pattern", flag: { pair_triage: "count" }, affinity: { tomas: 2, lena: -1 },
          remember: "put Rourke in Tomas's count by name, in Lena's margin",
          reply: [`Lena turns the board back, and writes it in the margin: Marcus Rourke. She has to write it quite small. "It won't do him any good," she says.`,
            `"It isn't for him," says Tomas. He copies it onto his own list, with a stub of pencil, and holds it up close to his eyes to check. "${state.dead.length > 1 ? "It's longer than I'd like" : "That's one"}," he says. "Thank you${own ? `." He says your name after it.` : `, Commander." He hasn't thanked you before.`}`] },
        { text: "\"Keep one each.\"", next: "act3_reckoning_pattern", flag: { pair_triage: "open" },
          remember: "left Lena's chart and Tomas's count to disagree about Rourke",
          reply: [`You tell them that they can have one each. Tomas thinks it over. He puts his in his pocket, and goes. Lena turns the board back the right way.`,
            `"It'll come back," she says. "That sort of thing does. I'd give it a week."`] }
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
      let t = `Elias is checking the Deck 4 door, the way he does every watch. Tomas has come down from the galley with the slate that he keeps the food on.\n\n`;
      if (mem === "open_wound") {
        t += `Tomas: We ate the ten days of paste that was meant for that seal. I'd have done the same. It still has to go down as eaten.\n\n`;
        t += `Elias: There's a hole behind this, where a seal ought to be. I slept next to it. I know what it sounds like.\n\n`;
      } else if (mem === "jury_rig") {
        t += `Tomas: Half the paste, and half a patch. So people are hungry, and they aren't safe either.\n\n`;
        t += `Elias: It's a thin patch. It'll go. You'll hear about it from me, and I'll tell you which section.\n\n`;
      } else {
        t += `Tomas: Ten days of paste went into that patch. That's thirty meals for every one of us. I'm not saying that it was wrong. I'm asking who I write it down to.\n\n`;
        t += `Elias: The seal holds. I've checked it twice today.\n\n`;
      }
      if (state.flags.ship_interrupt === "deferred") {
        t += `Elias: It made a noise, the last time it moved. Somebody was late answering. That's written down too.\n\n`;
      }
      t += `Tomas: Somebody pays for ${spend} in the end. There's a column here for every person aboard. I'd like to put it under their names.\n\n`;
      t += `Elias: Put it under the bulkhead. A bulkhead won't mind. People mind.\n\n`;
      t += `Tomas: That's why.\n\n`;
      t += `They both look at you. Tomas has the chalk out. Who does it go under?`;
      return t;
    },
    get choices() {
      const spend = state.flags.ship_memory === "jury_rig" ? "the halves" : "the ten days";
      return [
        { text: "Put it under the bulkhead. Leave people out of it.", next: "act3_spine_next", flag: { pair_seal: "bulkhead" }, affinity: { elias: 2, tomas: -1 },
          remember: "ruled the Deck 4 feedstock a bulkhead line, not a name",
          reply: [`"Bulkhead," says Elias. He takes his hand off the door, and he goes on with his round.`,
            `Tomas writes it at the bottom, under the last name. It's the shortest thing on the slate. "I've put it down, Commander," he says. "When it eats something, I'll put that down as well."`] },
        { text: `Put ${spend} under people's names.`, next: "act3_spine_next", flag: { pair_seal: "names" }, affinity: { tomas: 2, elias: -1 },
          remember: "put the Deck 4 feedstock on Tomas's slate under names",
          reply: [`Tomas writes it down name by name, with the days next to each one. It takes him some time. Elias stands and watches him do it.`,
            `"That slate doesn't hold any air in," says Elias. "This does. Look at it when you go by." He goes on with his round.`,
            `Tomas gets to the end of the column. Then he puts his own hand flat on the door, to see what it is that Elias does. "It's cold," he says.`] },
        { text: "Write it down both ways. You won't choose.", next: "act3_spine_next", flag: { pair_seal: "both" },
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
      let t = `Mira and Jiro are in the records bay, with their elbows touching, because there's only the one screen. The burn that fetched him still has to go in the log. They can't agree how to write it.\n\n`;
      if (state.flags.burn_unverified) {
        t += `Mira: I did finish checking the burn. I finished after we'd flown it. The numbers were eleven days old, and that's why we can't be sure where we are.\n\n`;
        t += `Jiro: I don't need to know why. I need to know how far out we could be. In meters, if you've got it.\n\n`;
        t += `Mira: Then whoever opens this next will see how far, and there'll be no reason next to it, and it's got my name at the top.\n\n`;
      } else if (state.flags.margin_spent_extra) {
        t += `Mira: The numbers were checked, and they were right. We lost fuel because the ship spent a day arguing before it would burn.\n\n`;
        t += `Jiro: I flew that by hand. Eight corrections, six hours apart. I can tell you to the meter what it cost. It's one number, and I'd like to write it down.\n\n`;
        t += `Mira: If you write it down without the reason, whoever reads it next is going to blame my numbers.\n\n`;
      } else {
        t += `Mira: Ninety-four percent. I told you that before the burn. It hasn't changed.\n\n`;
        t += `Jiro: What's the other six, in kilometers? I can't steer by a percent.\n\n`;
        t += `Mira: I can work it out. But the ninety-four's the answer. The rest is only arithmetic.\n\n`;
        t += `Jiro: It took thirty-eight minutes of my air to get that answer. I was counting them. I'd like it in something that I can measure.\n\n`;
      }
      t += `Mira: It goes in the log tonight. How do we write it, Commander?`;
      return t;
    },
    get choices() {
      const rootCause = state.flags.burn_unverified || state.flags.margin_spent_extra;
      return [
        { text: rootCause ? "Mira's way. The number, and the reason for it." : "Mira's way. Ninety-four percent, and that's all.", next: "act3_spine_next", flag: { pair_burn: "finding" }, affinity: { mira: 2, jiro: -1 },
          remember: rootCause ? "logged the burn as Mira's fault report, root cause and figure" : "logged the burn as Mira's finding, ninety-four and nothing under it",
          reply: [rootCause ? `Mira types it in. There's the figure, and there's the reason under it, in her own words, with the time.` : `Mira types it in. There's the figure, with the time, and there's nothing under it.`,
            rootCause ? `Jiro reads it once. "The reason's yours," he says. "I'm only going to use the top line." He copies the top line onto the back of his hand.`
              : `Jiro reads it once. "I'll do the kilometers myself, then," he says. He does them on the back of his hand. It takes him about a minute, and Mira checks it upside down.`] },
        { text: rootCause ? "Jiro's way. How far, to the meter, and no reason." : "Jiro's way. How far, to the meter.", next: "act3_spine_next", flag: { pair_burn: "width" }, affinity: { jiro: 2, mira: -1 },
          remember: "logged the burn as Jiro's width, nothing under it",
          reply: [!state.flags.burn_unverified && state.flags.margin_spent_extra ? `Jiro types it in himself, to the meter. He checks it once against his slate, and then he checks it against Mira's face.` : `Mira reads it out, and Jiro types it in, to the meter. He looks at it for a while. It's a good deal smaller than he'd been afraid of.`,
            rootCause ? `"I've put in my own log that I was told to leave the reason out," says Mira. "It has a time on it." She isn't angry. She'd want somebody to tell her.`
              : `"It's still ninety-four," says Mira. She shuts the log.`,
            `"We're in the same place that we were before," says Jiro. "I only know it better."`] },
        { text: "Both ways. Let the log disagree with itself.", next: "act3_spine_next", flag: { pair_burn: "both" },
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
      // SUN-PAIR-WORDS-02
      const t = `Jiro and Vess don't agree about where the ship is. He has drawn one line on the tracker board. She has put her night log down next to it, and nobody had asked her to.

Vess: I heard your hull ID every night for eleven months. I wrote down which way it came from, and how loud it was. You went right across my sky. That's a track.

Jiro: It says where you were when you heard us. This says where we are. It's good to forty kilometers.

Vess: On Dawnbreak, when two logs didn't agree, we went with whichever one still had somebody to keep it.

She turns round to you.

Vess: I'm the one that never missed a night. Which one are we flying, Commander?`;
      return t;
    },
    choices: [
      { text: "Fly by Jiro's. The ship keeps one log.", next: "act3_spine_next", flag: { pair_fix: "fix" }, affinity: { jiro: 2, vess: -1 },
        remember: "flew Jiro's fix as the ship's one column",
        reply: [`"Copied," says Vess. She shuts the log. "Ears standing down." She doesn't seem to know what to do with her hands.`,
          `Jiro reads her out the position, and then the time. He does it slowly. After a moment she opens the log again, and writes it in.`] },
      { text: "Put Vess's on the board as well. Hers is longer.", next: "act3_spine_next", flag: { pair_fix: "track" }, affinity: { vess: 2, jiro: -1 },
        remember: "put Vess's eleven-month track on the board beside Jiro's fix",
        reply: [`Jiro draws it in, under his own. He takes a lot of trouble over it. The two lines go along side by side, and they don't quite touch.`,
          `"I'll leave them both up until one of them's wrong," he says.`,
          `"Yours is thinner," says Vess. "That's all I can see." She hangs her log on the corner of the board, where he keeps his pencils.`] },
      { text: "Have them go through both logs now, together.", next: "act3_spine_next", flag: { pair_fix: "both" }, affinity: { jiro: 1, vess: 1 },
        remember: "Jiro and Vess reconciled the board, and the ship took it as gospel",
        reply: [`It takes them most of an hour. She reads one out, and he finds it on the board and says "Yes," and she reads out the next. They do all eleven months.`,
          `The line hasn't moved. "Position holds," says Jiro. "Copied," says Vess. They both look a bit let down.`,
          `By the next watch the whole ship has heard about it. If those two have agreed, people say, then that's where we are.`] }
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
        const cut = state.flags.said_tomas === "annex"; // SUN-WHOLE-RUN-02: everything green in the annex went with it, so this was picked that morning
        t += `It's the first meal that you've grown yourselves, and it steams.${cut ? ` Tomas had picked it that morning, and it was in the pot when the annex went.` : ``} Tomas serves everybody. Then he puts one bowl down on the soil, at the end of ${cut ? `the beans` : `the bed`}. "One for the soil," says Tomas. "It's owed."${deadNames.length ? ` Then he says who it's from: ${deadNames.join(", ")}.` : ``}\n\n`;
      } else {
        t += `It's paste, and you all eat it together at the empty racks, on purpose. "We eat it in here so that the room stays a room," says Tomas.`;
        // SUN-DEATH-REACTIONS-01: the table Tomas shared keeps its empty places (the soil bed above names them).
        const gone = deadSinceTether();
        if (gone.length) t += ` He has left a space at the rack for ${whatRemainsJoinNames(gone)}, and nobody stands in it.`;
        t += `\n\n`;
      }
      const say = {};
      if (isAlive("lena")) say.lena = `Lena takes her dose on the dot, in between two mouthfuls.\n\nLena: Eat slower. You all eat as if somebody was chasing you.\n\n`;
      if (isAlive("elias")) say.elias = `Elias eats standing up, where he can see the hatch. He has seconds. For Elias, that's a speech.\n\n${livesMealLine()}`;
      if (isAlive("mira")) say.mira = state.flags.trays_dead ? `"It's the same paste," says Mira. "It tastes better in here. I can't account for that." She has thirds.\n\n` : `"It's got forty percent more in it than the paste has," says Mira, "and it has a flavor." You ask her if that means she likes it. "It means that it has a flavor," says Mira. She has thirds.\n\n`;
      if (isAlive("jiro")) say.jiro = `"${state.flags.trays_dead ? "Nothing on this ship has had a season in it since the breach" : "That's the first thing with a season in it since the breach"}," says Jiro. He writes it down.\n\n`;
      if (isAlive("amara")) say.amara = `Amara's watching who passes what to whom. She fills the cup of the one person that nobody has thought of.${["table", "both"].includes(state.flags.amara_rows) && !state.flags.trays_dead ? ` "There's no pepper yet," she says. "There's four flowers and a rumor."` : ``}\n\n`;
      if (isAlive("sela")) say.sela = `"I will say the old grace," says Sela. "It is short. It is only the living, counted out loud." She counts them. She gets it right.\n\n`;
      if (isAlive("vess")) say.vess = `"All bands quiet tonight," says Vess. "First time I've liked it." She looks round, half a beat late, to see whether that was all right. It was.`;
      return (t + mealVoices(say)).trim() + mealAsks();
    },
    get choices() {
      const who = mealWatch(), name = who && crewFirstName(who);
      const second = { who: "tomas", text: `Tomas fills your bowl again before you can ask. "I count the seconds as well," he says, "because it's the only way that I ever find out what people think of it."` };
      const back = { who: "tomas", text: `"Bring the bowl back," Tomas calls after you, "and bring yourself, some night, because I've got you down for a place."` };
      return who ? [
        { text: `Stay and eat. ${name} goes.`, flag: { said_meal: "sat", meal_watch: who }, next: "act3_spine_next", reply: [`${name} goes, and takes the bowl along. You stay for the second pot, and for the scraping of it.`, second] },
        { text: `Take the watch. ${name} can sit down.`, flag: { said_meal: "watch", meal_watch: who }, next: "act3_spine_next", reply: [`You take your bowl and go. Behind you there's some shoving, and then a bench creaks. That's ${name}.`, back] }
      ] : [
        { text: "Stay for the second pot.", flag: { said_meal: "second" }, next: "act3_spine_next", reply: [`You stay for the second pot, and for the scraping of it.`, second] },
        { text: "Take yours and go.", flag: { said_meal: "go" }, next: "act3_spine_next", reply: [`You take your bowl and go.`, back] }
      ];
    }
  },

  warmth_laughter: {
    image: "images/corridor.jpg",
    onEnter: () => {
      state.flags.warmth_laughter = true;
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.warmth_laughter(); // SUN-SECOND-TELLING-04
      const living = LIVING_CREW_KEYS.filter(isAlive);
      let t = `You stop just short of the corner, because there's somebody round it telling a joke.\n\n`;
      t += isAlive("vess") ? `It's Vess. She tells it half a beat late, all the way through, like somebody reading music off the page. ` : `Whoever it is keeps stopping, to see how it's going down. `;
      t += `It's one of Rourke's. You can tell by how long it takes to get anywhere. It gets to the end, and there's a second when you think that nothing's going to happen. Then somebody laughs. It's short, and it's ugly, like something that hasn't been let out for a while.`;
      if (living.length <= 3) {
        t += `\n\nThere used to be a whole mess hall for that. Now it takes two of them, one to tell it and one to laugh. They've managed.`;
      }
      t += `\n\nIf you go round that corner they'll stop. They stand up, when it's you. Do you go round it?`; // SUN-WEAKEST-TEN-01
      return t;
    },
    choices: [
      { text: "Stay in the dark, and listen.", flag: { said_joke: "listened" }, next: "act3_spine_next", reply: [`You give it the minute. There's a second joke, and it's worse than the first, and it gets a laugh as well. Then you go round by the long way, so that they'll never know they had anybody listening.`] },
      { text: "Go round, and sit down with them.", flag: { said_joke: "joined" }, next: "act3_spine_next", reply: [`They stop. Somebody gets up. You sit down on the deck, and you ask for that one again.`, { who: "vess", text: `Vess: From the top, Commander?\n\nShe tells it all over again, for you. She gets one of the gaps right, and it's you who makes the noise.` }] }
    ]
  },

  warmth_music: {
    image: "images/corridor.jpg",
    onEnter: () => {
      state.flags.warmth_music = true;
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.warmth_music(); // SUN-SECOND-TELLING-04
      let t = `Somebody has fixed a little speaker low down on a post in the berth rows, and it's playing a dead person's music at half volume. There are two hundred fourteen berths along here. Hardly any of them was ever slept in.\n\n`;
      if (isAlive("vess")) {
        t += `Vess is sitting on the deck at the end of the row. "Somebody ought to play them something," she says. "I used to read the manifest out, in the dark. This is better. Same job. Fewer names."\n\n`;
      } else {
        t += `${nearlyAlone() ? "You never found out whose it was" : "Nobody will say whose it is"}. It's on a timer, off the maintenance bus. Whoever put it up wanted it to go on after they'd gone to bed.\n\n`;
      }
      if (isAlive("sela")) {
        t += `Sela is at the far end of the row with her eyes shut. She's keeping time with one finger.\n\n`;
      }
      if (musicAsked()) return t + `Elias: I can't hear the hull over that. If something goes back here at night, I'll be ten seconds late. So is it on, or off?`; // SUN-WEAKEST-TEN-01
      t += nearlyAlone() ? `You slow down as you go by. You don't turn it off.` : `People slow down as they go by. Nobody turns it off.`;
      return t;
    },
    get choices() {
      if (musicAsked()) return [
        { text: "Leave it on. Somebody ought to play them something.", flag: { said_track: "on" }, next: "act3_spine_next", reply: [{ who: "elias", text: `Elias: Understood. Then somebody sits here and listens for the rest.\n\nHe looks round for a chair.` }, { who: "vess", text: `Vess: Logged. Not as a complaint.` }] },
        { text: "Off at night. Elias has to hear the hull.", flag: { said_track: "off" }, next: "act3_spine_next", reply: [{ who: "elias", text: `Elias: At ten, then.\n\nHe takes his hand off the switch. It's twenty to. He stays where he is.` }, { who: "vess", text: `Vess: I'll do the names, after ten. I still know them.` }] }
      ];
      return [
        { text: "Stay until the track ends.", flag: { said_track: "stay" }, next: "act3_spine_next", reply: [`You stay until it's finished. It finishes on a long note that's too much for the little speaker. Then the next one starts, and nobody gets up to stop it.`, { who: "vess", text: `Vess doesn't look over. "You stayed," she says, half a beat late. "Logged. Not as a complaint."` }] },
        { text: "Go.", flag: { said_track: "go" }, next: "act3_spine_next", reply: [`You go. Behind you it carries on, playing to two hundred fourteen berths.`] }
      ];
    }
  }
});
