// Sunsplitter — scenes-59.js
// SUN-OUTSIDE-SHIFT-01 (L-064): one shift on the outer hull, with one person of the player's choice.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: outside_lock, outside_hull, outside_dark, outside_cycle
// SPINE: off-spine, once per run, offered at act3_spine_next while the hull is at 70 or lower or the stores are at 25 or lower. Every
//   exit returns to act3_spine_next.
// WHY: the rescues between here and the last order are paid in hull and stores, so a run that saves everybody
//   often reached final_choice too weak or too empty to be allowed the burn (Landfall). This is an earned way back.
// PRECONDITIONS: the companion is living and recovered; every later screen checks again on entry.
// STATE WRITES: flags outside_with (a crew key, or "none" when the job is turned down),
//   outside_weld ("nine" | "four" | "lockers"), outside_cycle (true); declared hull, supplies and cohesion;
//   small trust and affinity; one private memory for the lock.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: only the companion speaks. Vess's lock names Tomas, who is
//   always aboard before she is; nobody else is named.
// IMAGE: REUSE of people-free plates only (corridor_variant_3, ship_exterior_2). No new art.
// CHRONOLOGY: VC-09, one more interval in the post-vault corridor. The ship spins, so outside, down is outward.
// ═════════════════════════════════════════════════════════════════

const OUTSIDE = {
  lena: {
    hull: `"Nobody can tell me this is bad for me," Lena says, going out first. "I've seen my numbers. This is a rounding error with a view."

She sets plates the way she closes wounds, in quick small tacks from the middle outward. "It's all the same job," she says. "Find the edges. Bring them together. Don't let it see you're worried."`,
    dark: `"Do you know what I can't hear?" Lena says. "Anybody. No call bell. Nobody breathing wrong." The radio hisses for a while. "Fourteen years I've slept with one ear open. I think it just closed. Somebody should write down the time."`,
    say: { text: "\"Twenty-two forty.\"", reply: `"Twenty-two forty," Lena repeats. "Patient quiet. No complaints." Then she says your name, the one she hardly ever uses. "Thank you for bringing me."` },
    hush: `You let her have it. For four minutes nobody on that whole ship needs Lena for anything, and you don't tell her that you counted.`
  },
  elias: {
    hull: `Elias clips your line to his, and his to the rail, and checks both, and checks yours again. "One hand on the rail," he says. "Always." He takes the side with nothing beyond it. He does it the way another person would hold a door.

He works without talking. When you fumble a plate he has it before you know that it's gone. "Not today," Elias tells the plate.`,
    dark: `"No exits," Elias says. It takes you a moment to follow him. "I looked. Nothing to go through. Nobody can come in." You can hear him breathing, and it is slow. "Safest I've been in a year. Don't repeat that."`,
    say: { text: "\"We could stay out another ten minutes.\"", reply: `"Nine," Elias says. "Air." He takes all nine.` },
    hush: `You don't answer, and he doesn't need it answered. When the lamp comes back Elias is facing outward with one hand closed on your line, and it has plainly been there the whole time.`
  },
  mira: {
    get hull() { return `${state.flags.custody_answer === "severed" ? `"The cold from the junction is still in me," Mira says at the lock. "I've allowed for it."\n\n` : ""}Mira goes along the rail hand over hand and does not once look down. She is reading the plates through her gloves.

"This one is mine," she says. "The week of the breach. I was tired. Observe the bead." You observe it. To you it is a weld. "It's a confession," says Mira. "I'll do that one again myself. You may hold the lamp."`; },
    dark: `"I'm not looking at the stars," Mira says. "I want that understood. I have my hand on the hull, and I'm listening." A long breath over the radio. "From inside, you hear what's failing. From here you hear how much isn't."`,
    say: { text: "\"What does she sound like?\"", reply: `"Like somebody who has been ordered to rest and has no intention of it," Mira says. "I'm fond of her. Don't put that in the log."` },
    hush: `Neither of you says anything. After a while Mira's glove raps the rail twice, beside yours. It is a diagnostic. You are nearly sure that it is also company.`
  },
  tomas: {
    hull: `Tomas crosses himself at the lock. It's an old habit of the arm, he says, and he lets the arm do as it likes.

Outside he is slow, and careful, and not graceful. He wants to know what is behind each plate before he fixes it. Storage. Laundry. Forty berths that nobody ever slept in. He leaves his palm on every finished one for about as long as you would leave it on a shoulder.`,
    dark: `"Some nights in the annex I could see you," Tomas says. "When the ship came round the right way. One light. I didn't know if there was anybody behind it. I used to tell it good night." The radio hisses. "I've just worked out that this is the place. I've wondered what it looked like from this end."`,
    say: { text: "\"There was somebody behind it.\"", reply: `"I know that now," says Tomas. "I've seen you at it. You're up half the night." He finds your shoulder in the dark and pats it firmly, twice, as if he had just put something in the ground there.` },
    hush: `You leave it with him. Presently, under his breath, Tomas says good night to the light, out of habit. Then he laughs at himself. Then he says it again, properly.`
  },
  amara: {
    hull: `"Oh, I don't like it," says Amara, with all of herself still inside the lock. "I don't like it one bit. Where's the floor gone?" Then she is out, holding on to the rail and to your arm with exactly equal faith.

She hums while she works, a little flat, and forgets that the radio carries it. She talks to the plates as well.\n\nAmara: In you go, now. Nobody's going to hurt you.`,
    dark: `"There's nothing growing," Amara says. "In all of that. I knew it, sure. Everybody knows it. I'd only never stood in front of it." Her glove finds yours. "And here's us, squabbling over whose turn it is to scrub the pots. Would you look at the cheek of it."`,
    say: { text: "\"Something had to go first.\"", reply: `"Some bit of slime with notions," says Amara. She squeezes your hand through both gloves. "I'd like to think we're related."` },
    hush: `You hold on, and so does she. When the lamp comes back Amara lets go first, very brisk, and tells you that your welding is a disgrace.`
  },
  jiro: {
    hull: `Jiro stops with one boot out of the lock. He had nineteen days of this through a window. You wait. "It's the same sky," he says finally. "I was checking."

Then he climbs out into it, and he is neat. Every plate goes down square to the one before. With the next one ready in his other hand he points his torch, without looking down, at a star like all the others. "That's the one I used," he says. "When I was down to one."`,
    dark: `"I reported to it," Jiro says. "The star. Every four hours I gave it our position. It was the only other party on the channel." You hear him check his clip. "On day twelve I told it we'd be fine. I had no data for that."`,
    say: { text: "\"You weren't wrong.\"", reply: `"I was early," Jiro says. "That's a separate category of error." And then, after a second or two: "Thank you."` },
    hush: `In the dark, quietly, Jiro gives the star your position. He gives the heading and the spin. At the end he adds one item that was never in the old reports: "Two aboard this section."`
  },
  sela: {
    // She may have ridden the tether to the annex (act2_tether_hand_sela).
    get hull() {
      return state.flags.tether_hand_sela ? `Sela has been outside once. "I was counting range," she tells you at the lock. "I did not look. I would like to look." Then she does, and she is silent for so long that you check her air.

"I had thought of it as a great deal of dark, with some stars in it," she says. "It is not that. It is..." She does not finish the sentence. She holds out her hand for a plate.`
        : `Sela has never been outside. She tells you so at the lock, as a fact you might need. Then she looks, and she is silent for so long that you check her air.

"I had been told," she says. "I had imagined a great deal of dark, with some stars in it. It is not that. It is..." She does not finish the sentence. She holds out her hand for a plate.`;
    },
    dark: `"I am asked sometimes why I draw a sun," Sela says, "when there is not one here." Her voice is quite level. "There are thousands. I can see them. I expect that somebody is standing beside one of them now, and is too warm, and is complaining of it. I do not need it to be me. I am only glad to have checked."`,
    say: { text: "\"Which one is yours?\"", reply: `She takes the question seriously. She points, and then moves her arm a little to the left. "That one," says Sela. "It is not the brightest. It looked as though nobody had asked it."` },
    hush: `You say nothing. Beside you, Sela lifts one thumb and covers a star with it, and uncovers it, and covers it again, like somebody making sure that a lamp works.`
  },
  vess: {
    hull: `Vess goes out of the lock like somebody stepping off a curb. She does not clip on until she sees you looking. "Sorry. Habit," she says. "There wasn't anybody to look."

She is better at this than anyone you have ever seen. She hangs from the rail by her knees and lays bead as fast as you can hand her the plates. "Six years," Vess says. "Nobody ever handed me one before. It's twice as fast. That's just arithmetic. But still."`,
    dark: `"This is where I'd sing," Vess says. "On Dawnbreak, when the lamp cut out. To check that the radio worked." The answer after that is slow in coming, as slow as she gets. "I hadn't started. I only noticed just now that I hadn't."`,
    say: { text: "\"Sing anyway.\"", reply: `She does. It's a jingle for a cargo line, with half of the words missing. Her voice cracks on the high part, so she goes back and does the high part again.` },
    hush: `You listen to each other breathe. After a minute Vess says, very quietly, "Radio check." You tell her that you read her. Nobody says anything else until the lamp comes back.`
  }
};

const OUTSIDE_CYCLE = {
  lena: `The lock is the size of a cupboard. The pressure comes up on a clock that neither of you can hurry, and you have each other's helmets off before it's halfway.

"Rapid breathing," Lena says. "Flushed. Pupils." She has one glove between her teeth and her bare hand inside your suit. "I'd diagnose it, but I think it's going around."

There is no room to lie down, and she doesn't want any. She wants the wall at her back, and your weight, and her legs around you, and she wants all of it before the clock runs out, because she has never in her life been able to leave a clock alone. She beats it with most of a minute to spare. She bites your shoulder, hard, for no reason but wanting to, and then informs you, out of breath, that somebody ought to look at that.

The inner door chimes.

"Occupied," says Lena.`,
  mira: `Mira starts the cycle and puts her hand flat over the panel. "Nine minutes," she says. "I know how to make it three. I am not going to."

She opens your seals by touch, from the top down, like something that she intends to put back together. Her fingers are freezing. She lays them on your bare stomach regardless, and watches what that does. "Thermal shock," says Mira, with interest.

You return it. The sound she makes goes around the lock and comes back to her, and she hears it, and something in her face stops being an instrument. After that she has one boot on, and a knee over your hip, and her back to the cold door, and she is saying "there," and then she takes your wrist and corrects you by a centimeter, and does not need to say it again.

Neither of you hears the first chime.

"The seal is good," Mira says at last. Her eyes are shut. "I have not looked. I am just telling you."`,
  amara: `Amara is still shaking when the outer door shuts. Then she is laughing. Then she has you by the harness. "Two hours I've been dangling over nothing," she says. "I want something under me."

So it's you, flat on a heap of suit liners on the floor of the lock, with Amara kneeling over you and shedding the last of hers. She is warm in every place the suit wasn't. She plants both hands on your chest and settles, and takes her time about it, as though a floor had been put there for her especially and she meant to get the good of it.

"There it is," she says. "I knew I'd left it somewhere."

When it takes her, one hand flies up and grabs the rail above her head, out of pure habit. She sees herself do it. It is a good while before either of you can stand, and most of that is the laughing.`,
  sela: `Sela takes off her helmet and holds it in front of her. Her hair is stuck to her forehead.

"I have been looking at a very great distance," she says. "I would like there not to be any."

You see to it. She undoes the suit, and the liner after it, and comes up against you in the little red light with nothing between you anywhere. She is particular to begin with. She tells you where, with her mouth beside your ear, and each word is in its place. Then she stops telling you and shows you, with her hand over yours. Then both her arms are around your neck and her feet have left the deck, and she says "closer," although there is no closer, and you find some.

The door chimes. Sela rests her forehead on your collarbone and lets it.

"It may wait," she says. "I have been very patient with doors."`,
  vess: `"After a walk it's strip, check, log," says Vess. She is out of her suit in the time it takes you to find your first seal. "Stripped."

She watches you struggle. She comes over to help, and it isn't help. "Checking," she says, and does it with her hands, and then she looks up at you, slowly, and does it with her mouth, and goes on giving you findings for as long as she can still talk.

You pull her up and she goes up the wall as if she weighed nothing, strong and quick, one boot braced on the far wall. She keeps her eyes on the red light over the door the whole time, like the first schedule that she has ever been glad to miss. When it turns green she says a word that she can only have learned aboard this ship.

"Log?" you ask her, once you can.

Vess thinks about it. "Two out," she says. "Two in."`
};

// Who can be asked. Not somebody with an arm in a sling, strapped ribs or bandaged hands after the late crisis (src/scenes-144.js, src/scenes-141.js).
function outsideCrew() {
  const hurt = postsHurt().map(at => at.who);
  return LIVING_CREW_KEYS.filter(who => OUTSIDE[who] && isAlive(who) && !(who === "amara" && state.promises.amara === "broken") && !pressHands(who) && !(["lena", "elias", "tomas", "sela"].includes(who) && hurt.includes(who)));
}

// The person outside with you, or "" when they can no longer be there.
function outsideCompanion() {
  const who = state.flags.outside_with;
  return OUTSIDE[who] && isAlive(who) ? who : "";
}

registerScenes({

  // PRE: hub offer | WRITES: outside_with by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  outside_lock: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.outside_lock(); // SUN-SECOND-TELLING-05
      let t = `Nine plates on the outside of the ship have worn through. They've been on the work board since the week of the breach, and there was always something more urgent. Every hard hour since then has gone through that piece of the hull.\n\n`;
      if (state.integrity < 45) t += `With your palm on the inner wall, you can feel it tick.\n\n`;
      t += `Somebody has to go out there and weld new ones on. You'll do it yourself. ${state.flags.room_suits ? "You take your suits out of their cases" : "There are two suits"}, and nobody goes out alone.\n\nWho do you want on the other end of your line?`;
      return t;
    },
    get choices() {
      const opts = outsideCrew().map(who => ({
        text: `Ask ${crewFirstName(who)}.`, next: "outside_hull", alive: who, flag: { outside_with: who }
      }));
      opts.push({ text: "Not this shift. Leave it on the board.", next: "act3_spine_next", flag: { outside_with: "none" } });
      return opts;
    }
  },

  // PRE: a living companion | WRITES: outside_weld by choice; declared hull and supplies | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  outside_hull: {
    image: "images/ship_exterior_2.jpg",
    onEnter: () => { if (!outsideCompanion()) return "act3_spine_next"; },
    text: () => {
      const who = outsideCompanion();
      let t = `The ship turns, and out here the turning wants to be rid of you. You hang from the rail by your hands and your clip, with the hull over your head like a ceiling, and every star there is below your boots.`;
      if (who) t += `\n\n${OUTSIDE[who].hull}`;
      t += `\n\nThere are nine bad plates. There's good plate in the crate for all of them, and some scrap that would do for the worst. Farther along, the hatch of the dead section is hanging open. Nobody has ever emptied the lockers in there.`;
      return t;
    },
    choices: [
      { text: "All nine, in good plate. Do it once and do it right.", next: "outside_dark", requires: { supplies: { min: 5 } }, effects: { integrity: 10, supplies: -5 }, flag: { outside_weld: "nine" },
        reply: `It takes most of the shift. The ninth plate goes down, and the ticking stops, and you had not known how long you had been hearing it.` },
      { text: "The four worst, in scrap. Keep the plate.", next: "outside_dark", effects: { integrity: 5 }, flag: { outside_weld: "four" },
        reply: `Four plates, no two of them the same color. It is not handsome. It is a good deal better than it was.` },
      { text: "The two worst. Spend the rest of the shift stripping the lockers in the dead section.", next: "outside_dark", effects: { integrity: 2, supplies: 8 }, flag: { outside_weld: "lockers" },
        reply: `Nobody has opened those lockers since the breach. There is sealed paste, and wire, and medical tape, and forty tins with a cartoon fish on the label. You fill the crate and clip it to the rail, and it hangs there straight out from the ship, pulling like a dog.` }
    ]
  },

  // PRE: outside_hull | WRITES: small trust, affinity, cohesion; outside_cycle by choice | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  outside_dark: {
    image: "images/ship_exterior_2.jpg",
    onEnter: () => { if (!outsideCompanion()) return "act3_spine_next"; },
    text: () => {
      const who = outsideCompanion();
      let t = `Then the lamp cuts out. The power pack does that. It wants four minutes to think, and the two of you can only hang there in the dark and wait.\n\nYour eyes let go of the ship. It's only a place without stars now.`;
      if (who) t += `\n\n${OUTSIDE[who].dark}`;
      return t;
    },
    get choices() {
      const who = outsideCompanion();
      if (!who) return [{ text: "Go back in.", next: "act3_spine_next" }];
      const talk = OUTSIDE[who];
      const opts = [
        { text: talk.say.text, next: "act3_spine_next", flag: { said_outside: "talk" }, effects: { cohesion: 1 }, trust: { [who]: 4 }, affinity: { [who]: 4 }, reply: [{ who, text: talk.say.reply }] },
        { text: "Say nothing. Keep hold of the rail.", next: "act3_spine_next", flag: { said_outside: "hush" }, effects: { cohesion: 1 }, trust: { [who]: 5 }, affinity: { [who]: 3 }, reply: [{ who, text: talk.hush }] }
      ];
      if (OUTSIDE_CYCLE[who] && landfallPartners().includes(who) && (who !== "vess" || state.flags.vess_intimate)) {
        opts.push({ text: "\"The lock takes nine minutes to cycle.\" Say it on the private channel.", next: "outside_cycle", tag: "private", flag: { outside_cycle: true }, trust: { [who]: 3 }, affinity: { [who]: 5 } });
      }
      return opts;
    }
  },

  // PRE: outside_dark with a living partner whose promise is not broken | WRITES: one private memory
  // DEATH: none | IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  outside_cycle: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => {
      const who = outsideCompanion();
      if (!OUTSIDE_CYCLE[who] || !landfallPartners().includes(who)) return "act3_spine_next";
      remember(`Nine minutes in the outer lock with ${crewFirstName(who)}, and nobody hurried the clock.`);
    },
    text: () => OUTSIDE_CYCLE[outsideCompanion()] || `The lock finishes its cycle. The inner door opens.`,
    choices: [
      { text: "Go in.", next: "act3_spine_next", reply: `You go in one at a time, a minute apart, which fools nobody. The crew has left the corridor tactfully empty, and somebody has left two bulbs of water on the deck.` }
    ]
  }
});
