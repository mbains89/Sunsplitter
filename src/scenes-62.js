// Sunsplitter — scenes-62.js
// SUN-NO-WEIGHT-01 (L-064): the ship stops turning for an hour, and nobody aboard weighs anything.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: drift_bell, drift_loose, drift_race, drift_garden, drift_blister, drift_medbay, drift_private
// SPINE: off-spine, once per run, offered at spine_late, after the crises, while at least three crew live
//   (SUN-CORRIDOR-PACE-01 moved it there). Every exit goes to act3_spine_next, which passes it on to spine_late.
// WHAT IT DOES: the spin is stopped so that a bearing can be dressed. The crew races the length of the spine,
//   and the player's way of pushing off decides how it goes; then there is time for one other place.
// STATE WRITES: flags drift ("none" | "hard" | "aim" | "belt"), drift_place ("garden" | "blister" | "medbay" |
//   "race" | a partner's key); hull +3 for the bearing; small trust, affinity and cohesion; one private memory.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every name and voice is gated on isAlive; each place is
//   offered only while its person lives, and checks again on entry.
// IMAGE: REUSE of people-free plates only: corridor_variant_3, hydroponics, art_r2_observation_wreck,
//   medbay_dim_empty, art_r2_empty_berths. No new art.
// CHRONOLOGY: VC-09, one hour after the crises. Weight aboard comes from the ship's turning, as in
//   src/scenes-59.js. Vess's fragment had no attitude thrusters (vess_boarding), so it never turned to order.
// ═════════════════════════════════════════════════════════════════

// What each of them does with the first minute.
const DRIFT_FIRST = {
  lena: `"If you're going to be sick," Lena tells the corridor at large, "be sick into something with a lid."`,
  elias: `Elias looks up, and then he looks further up. The room has two more ways out of it than it did a minute ago. He does not care for that.`,
  mira: `Mira holds a wrench out at arm's length, opens her fingers, and watches it stay there. She takes it back and does it again. She has known that it would do that since she was nine years old.`,
  tomas: `Tomas lets go of the rail one finger at a time. When he gets to the last one he makes a noise that carries the length of the deck.`,
  amara: `Amara's hair goes everywhere at once. "Oh, that's grand," says Amara, from somewhere inside it.`,
  jiro: `"Up is a convention," says Jiro, upside down. "It's been suspended."`,
  sela: `Sela has begun to tilt, very slowly, with her hands folded. She does not correct it. She appears to be waiting to see where it goes.`,
  vess: `Vess doesn't do anything. She was at this end of the corridor, and now she is at the other. Nobody saw her push.`
};

// SUN-WHOLE-RUN-02: she did the hour at the wheel (src/scenes-141.js), and her hands are still in bandages.
const DRIFT_MIRA_HANDS = `Mira holds a wrench out between her two bandages, and takes them away, and watches it stay there. It's the first tool that she has let go of in a week without its hurting. She does it again.`;

// How each of them wins it. Vess would win every time, so she gives the others a start and comes second.
const DRIFT_WIN = {
  jiro: `Jiro wins. He touched the wall once, at a place that he had marked beforehand with tape. "I don't race," he says. "I arrive."`,
  amara: `Amara wins, sideways, with her eyes shut. She would like it known that she doesn't recall any of it.`,
  tomas: `Tomas wins. He is a big man, and once he's going there is nothing on that ship that could stop him, and it turns out that this includes Tomas.`,
  mira: `Mira wins by four meters. "Everyone else was steering," she says. "There's nothing to steer with."`,
  elias: `Elias wins. He went straight down the middle, and he was looking behind him the whole way.`,
  sela: `Sela wins. Nobody understands it. She pushed off with one hand, as you would close a door, and nothing got in her way.`,
  lena: `Lena wins, and has to be told so. She had seen somebody bleeding at the far end.`
};

const DRIFT_PRIVATE = {
  lena: `"Shut the hatch," says Lena. "I've about forty minutes of being nobody's weight, and I'm not giving them to the ward."

She has never once let you be careful with her. She has let you see, afterward, what it cost: the hand flat on her hip, the slow way that she sat up. There is nothing to pay for now. You can't lean on her. You couldn't if you tried. She finds that out at about the same time as you do, with her shirt over her head and one ankle hooked round the bed rail, and you watch it arrive in her face.

"Oh, I'm going to be terrible," she says.

She is. She pulls you in as hard as she likes. She turns you both over in the air, twice, for no medical reason. She wants your whole weight and there isn't any, so she takes everything else, with her fingers dug into your back and her heels in behind your knees, and every time you begin to drift off each other she swears at you and hauls you back.

Her shirt goes by, a good deal later, with its arms out. Lena watches it go.

"Nothing hurts," she says. She sounds almost suspicious. "I'd want a second opinion on that."`,
  mira: `"There is a difficulty," Mira says. "You push me. I go that way. You go that way." She shows you with her two hands. "I have thought about it since Tuesday."

She has brought a cargo strap. It goes once around the both of you, at the hips, and she ratchets it down one click, and considers, and gives it another.

"There," says Mira. "Now it is a closed system."

It is the best idea that anybody has had since the launch. There is no floor and no wall, and nothing at all to push against but her, and everything that you do to her comes straight back to you through eight inches of webbing. She finds out what a very small movement is worth. She is delighted by it. She tells you so, in figures, until the figures start coming out in the wrong order, and then stop coming, and she holds on to the strap behind your back with both her fists and shakes.

You turn over slowly in the middle of the room, the two of you, for some time.

"No losses," Mira says. Her face is hot against your neck. "Everything went in. I did not think there was such a thing."`,
  // The garden may have been spent on the air loop by now (breath_garden).
  get amara() { return `${state.flags.breath_answer === "garden" ? "There is nothing left in the racks to water. She has turned on the misters all the same." : "She has turned on the misters."} There is no down for it to fall to, so it hangs, the whole bay of it, a million bits of water as big as seeds with a lamp lit in every one.

"I'll have to dry every ${state.flags.breath_answer === "garden" ? "shelf" : "leaf"} in here by hand," says Amara. "I don't care. Come in to me."

You come in through it, and it breaks over you both, warm as breath. By the time you reach her you're soaked, and so is she, and her clothes are floating off by the pump with their legs crossed. The water doesn't run off. It clings. It slides over her in one long shivering skin, and you chase it down her throat with your mouth, and over her breasts, and down, and she takes a fistful of ${state.flags.breath_answer === "garden" ? "netting" : "vine"} in one hand and a fistful of your hair in the other and lets the rest of herself go where it likes.

There's no keeping still. Each time that she arches the whole two of you go wheeling off through the lights, and she laughs until she can't, and then she's wound round you, arms and legs, with her mouth open on your shoulder, and the drops shiver in the air at the sound of it.

"Well," Amara says, when there's breath for it. She blows at a drop beside your ear, and it goes away across the garden. "That's the watering done."`; },
  sela: `"I would like not to hold on to anything," says Sela.

So you don't. You turn the lamp down. You undress each other in the dark of the berth, and you let each thing go where it wants. Then there are only the two of you, in the middle of the air, with nothing touching you on any side but one another.

Without weight every touch moves her. You kiss her shoulder and she turns. You put your hand at the small of her back and she comes to you the whole way, and goes on coming. She says "slowly," and it is the only way there is. She winds her legs around you and draws you against her, slowly, and you hang there, locked together, and neither of you does anything whatever about it for as long as you can bear to. It is Sela who can't. It is a very small movement. It goes through both of you from end to end.

After that you lose track of which way you had been facing. Her hair comes round you both and shuts out the last of the lamp. At the end she says your name against your mouth, quite clearly, as if somebody had asked her for it.

You come to rest against the ceiling, or a wall. It is some time before either of you wonders which.

"I had always thought that peace would be heavier," Sela says.`,
  vess: `"This is my house," Vess says. "Let go of the rail."

You let go. You start at once to turn over, helplessly, like a boot. She watches that happen with deep attention. Then she puts out two fingers and touches you on the hip, and you stop.

"I got really good," she says. "There was never anybody to show."

She shows you. She undresses you without once letting you touch a wall. She goes around you like something that lives in water, all long white hair and bare skin, and wherever you reach for her she has just been, until she decides that you've got her. She takes hold with her thighs. After that she does something with the small of her back, and the room goes round and you don't, and you hear yourself say something that isn't a word.

"That's nothing," says Vess. "Watch this."

She can't keep it up for very long, in the end. The skill goes first. She grabs at you, any part of you, and hangs on, and the pair of you go bumping end over end along the lockers like luggage, and she's calling out headings, and none of them are real.

You fetch up in a corner.

"I hit the wall," says Vess, amazed. "I never hit the wall."`
};

// Read from the run, so the race has the same winner after Continue, and two runs differ. Nothing between
// drift_loose and drift_race moves these numbers.
function driftWinner() {
  const runners = Object.keys(DRIFT_WIN).filter(isAlive);
  const seed = `${state.integrity}|${state.supplies}|${state.embryos}|${runners.join()}`;
  let hash = 7;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 65521;
  return runners.length ? runners[hash % runners.length] : "";
}

function driftPartner() {
  const who = state.flags.drift_place;
  return DRIFT_PRIVATE[who] && landfallPartners().includes(who) && (who !== "vess" || state.flags.vess_intimate) ? who : "";
}

// Every place lets go the same way.
const DRIFT_DOWN = `The bell goes. The ship begins to turn again, so gently that at first you aren't sure. Then your heels find the deck, and stay there, and everything that nobody tied down comes back to earth together, all along the ship, for about a minute.`;

registerScenes({

  // PRE: hub offer, at least three living | WRITES: drift "none" when it is put off | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  drift_bell: {
    image: "images/corridor_variant_2.jpg",
    text: () => `There's a work order pinned to your door. A bearing in the middle of the ship needs grease, and that can't be done while the ship's turning. The turning is what keeps everybody's feet on the deck. So for an hour nobody would weigh anything.${state.flags.farewell ? ` She has been stopped once already, for the dead. Nobody thought about a bearing that night.` : ``}

Under it there's a list of things to be tied down. It runs to four pages, and somebody has written at the bottom: "and yourselves."

It needs the Commander's initials.`,
    choices: [
      { text: "Sign it. Stop the ship now, and let everybody float.", next: "drift_loose", effects: { integrity: 3 } },
      { text: "Have it done at night, while everybody's strapped in.", next: "act3_spine_next", effects: { integrity: 3 }, flag: { drift: "none" }, reply: `It is done at three in the morning. You wake for a moment, feeling extraordinarily well, and then you go back to sleep.` }
    ]
  },

  // PRE: drift_bell | WRITES: drift by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  drift_loose: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const lines = Object.keys(DRIFT_FIRST).filter(isAlive).map(who => who === "mira" && pressHands("mira") ? DRIFT_MIRA_HANDS : DRIFT_FIRST[who]);
      return [`They've stopped the ship turning, so for an hour nobody weighs anything. The hum that you'd stopped hearing runs down the scale and goes out. Your stomach lifts. Then the rest of you does.`, ...lines,
        `There are ninety straight meters of empty corridor between here and the vault door. All at once everybody is holding on to this end of it. It's going to be a race.`].join("\n\n");
    },
    get choices() {
      const who = driftWinner();
      const opts = [
        { text: "Push off as hard as you can, with both feet.", next: "drift_race", flag: { drift: "hard" }, effects: { cohesion: 3 } },
        { text: "Aim first. Then push gently.", next: "drift_race", flag: { drift: "aim" }, effects: { cohesion: 2 } }
      ];
      if (who) opts.push({ text: `Take hold of ${crewFirstName(who)}'s belt.`, next: "drift_race", alive: who, flag: { drift: "belt" }, effects: { cohesion: 3 }, affinity: { [who]: 2 } });
      return opts;
    }
  },

  // PRE: drift_loose | WRITES: drift_place by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  drift_race: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const who = driftWinner(), how = state.flags.drift;
      let t = how === "hard" ? `For sixty meters you are the fastest thing on the ship. You go by all of them but one. It is somewhere in the last thirty that you begin to think about the vault door, and about stopping, and about how you had only ever planned the one half of this.\n\nIt is a very solid door. The sound is remembered long afterward.`
        : how === "belt" ? `${crewFirstName(who)} goes, and you go too, streaming out behind like washing. Nobody notices until the last ten meters. Then you haul yourself in, hand over hand, and put one foot in the middle of ${crewFirstName(who)}'s back, and step off.\n\nYou win by an arm. There is an immediate inquiry. There is no rule against it, because there are no rules, and you are the Commander, and they are never going to let you forget it.`
        : `You push off as if from the side of a pool. All of them go past you. There are elbows, and a boot, and language. You sail down the exact center of the spine with your arms at your sides, touching nothing, at the speed of a person strolling, and by the time you get there they have all had time to turn round and watch you come.\n\nYou're last. You're also one of the few without a bruise. There is applause.`;
      if (how !== "belt" && who) t += `\n\n${DRIFT_WIN[who]}`;
      if (isAlive("vess")) t += `\n\nVess had given everybody else a count of ten, as a courtesy. She comes in just behind, and asks if there is usually more to it.`;
      return t + `\n\nThere are forty minutes left.`;
    },
    get choices() {
      const opts = [];
      if ((isAlive("amara") || isAlive("tomas")) && state.flags.breath_answer !== "garden") opts.push({ text: "See what the water is doing in the garden.", next: "drift_garden", flag: { drift_place: "garden" } });
      if (isAlive("jiro") || isAlive("sela")) opts.push({ text: "Go up to the blister. The stars should be standing still.", next: "drift_blister", flag: { drift_place: "blister" } });
      if (isAlive("lena") && !landfallPartners().includes("lena")) opts.push({ text: "Look in on Lena. She has gone back to the medbay without a word.", next: "drift_medbay", alive: "lena", flag: { drift_place: "medbay" } });
      landfallPartners().filter(who => DRIFT_PRIVATE[who] && (who !== "vess" || state.flags.vess_intimate)).forEach(who =>
        opts.push({ text: who === "lena" ? "Go after Lena. She has gone back to the medbay. She has left the hatch open, and she is looking at you." : `Go in with ${crewFirstName(who)}. She's holding a hatch open, and looking at you.`, next: "drift_private", alive: who, tag: "private", flag: { drift_place: who }, trust: { [who]: 2 }, affinity: { [who]: 5 } }));
      opts.push({ text: "Again. Back the other way.", next: "act3_spine_next", flag: { drift_place: "race" }, effects: { cohesion: 2 },
        reply: [`You go back the other way. Then somebody says best of five. By the end there are teams, and an injury, and a song.`, DRIFT_DOWN] });
      return opts;
    }
  },

  // PRE: Amara or Tomas living | WRITES: small affinity | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg (people-free)
  drift_garden: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!isAlive("amara") && !isAlive("tomas")) return "act3_spine_next"; },
    text: () => {
      let t = `Somebody has cracked a feed line. The water comes out of it and doesn't fall. It swells on the end of the pipe, and trembles, and lets go, and there is a ball of water as big as your head hanging in the garden with all the lamps in it upside down.\n\n`;
      if (isAlive("amara")) t += `Amara has put a seedling into the middle of it. It hangs there with its roots spread, turning, like something in a museum. "It hasn't the least idea what's happened," she says. "Look at it. It's having the time of its life."`;
      if (isAlive("tomas")) t += `${isAlive("amara") ? "\n\n" : ""}Tomas drifts up to a second one with his mouth open${isAlive("amara") ? `. "Don't," says Amara` : ""}. He drinks it. It takes him all at once, in the face, and for a moment there is a large man wearing a helmet made of water, extremely surprised.`;
      return t;
    },
    get choices() {
      const who = isAlive("amara") ? "amara" : "tomas";
      return [
        { text: "Blow on it, very gently, and send it down the row.", next: "act3_spine_next", affinity: { [who]: 4 }, effects: { cohesion: 2 }, reply: [`It goes off down the row, wobbling, and every leaf that it passes leans after it a little. Nobody says a word until it has got to the end.`, DRIFT_DOWN] },
        { text: "Put your whole head in.", next: "act3_spine_next", affinity: { [who]: 5 }, effects: { cohesion: 1 }, reply: [`It is cold, and green, and perfectly silent. You open your eyes. Everything you are responsible for is out there, tiny and curved and bright. Then you have to be helped out of it.`, DRIFT_DOWN] }
      ];
    }
  },

  // PRE: Jiro or Sela living | WRITES: small trust | DEATH: none
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  drift_blister: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (!isAlive("jiro") && !isAlive("sela")) return "act3_spine_next"; },
    text: () => {
      let t = `Most days they go round. You look out of that glass and the stars wheel by, one turn and then another, until you learn to look at something else.\n\nThey have stopped. Each of them is exactly where it is.`;
      if (isAlive("jiro")) t += `\n\nJiro has nothing in his hands. He has left the tracker switched off. "I take the turning out of every fix," he says. "Every day of this voyage. I've never had it done for me."`;
      if (isAlive("sela")) t += `\n\nSela floats with one palm against the glass. "I keep waiting for the next one to come around," she says. "There is no next one. These are the ones we have."`;
      return t;
    },
    get choices() {
      const who = isAlive("jiro") ? "jiro" : "sela";
      return [
        { text: "Pick one. Look at it until the bell.", next: "act3_spine_next", trust: { [who]: 4 }, effects: { cohesion: 2 }, reply: [`You pick one that isn't bright, low down, on the left. You look at it for thirty-one minutes. You will know it again.`, DRIFT_DOWN] },
        { text: isAlive("jiro") ? "Ask Jiro which one is home." : "Ask Sela to choose one for the ship.", next: "act3_spine_next", affinity: { [who]: 5 }, reply: [{ who, text: isAlive("jiro") ? `He doesn't point at the Sun. He thinks about it, and then he raps with one knuckle on the frame of the window. "Plus or minus nothing," says Jiro.` : `She takes a long time over it. The one she chooses is small and quite yellow. "That one," Sela says. "It is the only one that I can see without moving my head. I think that is how most homes are chosen."` }, DRIFT_DOWN] }
      ];
    }
  },

  // PRE: Lena living | WRITES: small trust | DEATH: none
  // IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  drift_medbay: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => { if (!isAlive("lena")) return "act3_spine_next"; },
    text: `Lena has not strapped anything down. There are rolls of gauze going by, unwinding. Lena is lying on her back a meter above the couch, with her arms a little way out from her sides and her eyes closed.

"I'm not ill," she says. "Well."

A pen turns over between you.

"It's my hip," says Lena. "And the left hand, mostly, and the long bones, at night. I'd got it down to a sort of noise." She opens one eye. "It's stopped. There's nothing pressing on anything. I'd forgotten that I was carrying it."`,
    choices: [
      { text: "Stay, and don't talk.", next: "act3_spine_next", trust: { lena: 5 }, affinity: { lena: 3 }, reply: [`You let go of the hatch and float there beside her. For a while the two of you are the only things in the room that nobody has to look after.`, { who: "lena", text: `At the bell she says, without opening her eyes, "Get your hand under my shoulders. I'd like to go down slowly." You get your hand under her shoulders.` }] },
      { text: "\"I could have them stop it again. Once a week.\"", next: "act3_spine_next", trust: { lena: 3 }, affinity: { lena: 5 }, reply: [{ who: "lena", text: `"You'd wreck the bearing," says Lena. She thinks about it for a good while. "Ask me on a bad day," she says. "I'll say no. But ask me."` }, DRIFT_DOWN] }
    ]
  },

  // PRE: drift_race with a living partner whose promise is not broken (Vess: vess_intimate)
  // WRITES: one private memory | DEATH: none | IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  drift_private: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => {
      if (!driftPartner()) return "act3_spine_next";
      remember(`Forty minutes with ${crewFirstName(driftPartner())}, and neither of you weighed anything.`);
    },
    text: () => DRIFT_PRIVATE[driftPartner()] || `The hatch is closed. Something soft bumps against the other side of it.`,
    choices: [
      { text: "Hold on. Here comes the floor.", next: "act3_spine_next", reply: [`The bell goes. The floor comes back slowly, and finds the two of you all at once.`, `It is a while before you have accounted for all of the clothes, and one boot is never seen again.`] }
    ]
  }
});
