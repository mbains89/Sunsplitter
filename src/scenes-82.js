// Sunsplitter — scenes-82.js
// SUN-CREW-LIVES-02 (L-069): Tomas and Sela, Elias and Vess, Mira and Jiro. The group declaration is in scenes-81.js.
// Strict scene shape only: text | choices | onEnter | image
// IMAGE: REUSE tomas.jpg, art_r2_vault_racks.jpg, vess.jpg, elias.jpg, arc_future_3.jpg, corridor_variant_2.jpg,
//   observation_nightshift.jpg, jiro.jpg, mira.jpg. Wanted: one green blade in a cut-down cup, with Tomas and Sela bent over it;
//   Vess four paces behind Elias in the night corridor; Mira asleep on Jiro's shoulder at the nav console.

const CALL_SCENES = Object.values(EVENT_GROUPS.calls.entries);

Object.assign(LIVES_BEATS, {
  eaten: { cast: ["tomas", "sela"], due: id => ["act3_vault_face", "vess_signal"].includes(id) && livesHas("eaten") && isRecovered("tomas") && !state.flags.eaten },
  eaten_row: { cast: ["tomas", "sela"], due: id => LATE_WATCH.includes(id) && !!state.flags.eaten && !state.flags.eaten_row },
  half_second: { cast: ["mira", "jiro"], due: id => id === "vess_signal" && livesHas("half") && isRecovered("jiro") && !state.flags.half && !state.romance.mira && !courted("mira") && !spoonTogether() },
  half_after: { cast: ["mira", "jiro"], due: id => LATE_WATCH.includes(id) && !!state.flags.half && !state.flags.half_end && (!state.romance.mira || shareAgreed("mira")) },
  half_left: { cast: [], due: id => LATE_WATCH.includes(id) && ["signed", "told"].includes(state.flags.half) && !state.flags.half_end && !!halfLeft() },
  rounds: { cast: ["elias", "vess"], due: id => CALL_SCENES.includes(id) && livesHas("rounds") && isRecovered("vess") && !state.flags.rounds },
  rounds_alone: { cast: ["vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.rounds && !state.flags.rounds_end && !isAlive("elias") }
});

// Whichever of Mira and Jiro is left, when the other has died.
function halfLeft() {
  const left = ["mira", "jiro"].filter(isAlive);
  return left.length === 1 ? left[0] : null;
}

// Mira and Jiro are together, or as near to it as either of them would report.
function livesPaired() { return ["signed", "told"].includes(state.flags.half) || state.flags.half_end === "third"; }

// act3_lethal_mira_board: who is reading her the time.
function livesBoardLine() {
  return livesPaired() && isAlive("jiro") && isAlive("mira")
    ? `\n\nJiro is reading her the time over the channel. He is half a second out. She can hear that he is, and she doesn't correct him.` : "";
}

// act3_lethal_elias_order: who is behind him.
function livesRoundsOrderLine() {
  if (!state.flags.rounds || !isAlive("vess") || !isAlive("elias")) return "";
  if (state.flags.rounds === "bed") return `\n\nVess: I can hold a handle.\n\nElias: No. You're off nights.`;
  return state.flags.rounds === "asked"
    ? `\n\nVess is four paces behind him. He looks round at her, once, and then at the hatch, to be sure that she has seen which one it is.`
    : `\n\nVess: I can hold a handle.\n\nElias: No. You've got the other half.`;
}

// ─── The endings. Text only. ───

function livesEatenEnding() {
  const f = state.flags, tomas = isAlive("tomas"), sela = isAlive("sela");
  if (!f.eaten) return "";
  if (tomas && sela) return {
    crossed: `The rye has gone to seed. Tomas counts the grains every night, and Sela writes down the number. Nobody has suggested bread.`,
    added: `The rye has gone to seed. It is number thirty-two on the list. Nobody has suggested bread.`,
    food: `The rye went in the pot, and nobody could taste it. Tomas has unpicked the rest of the coat that it came out of. He goes over the seams with his fingers.`
  }[f.eaten_row] || "";
  if (sela) return `Sela still has the list. Under the last of the seeds she has added a line. It says Tomas.`;
  if (tomas) return `Tomas says the seeds himself now, at yellow. He says the people first, the way she used to. She comes just before the rice.`;
  return "";
}

function livesRoundsEnding() {
  const f = state.flags;
  if (!f.rounds || !isAlive("vess")) return "";
  if (isAlive("elias")) return {
    half: `At twenty to five every morning, two people meet in the middle of the ship and say "Clear" to each other.`,
    bed: `Vess sleeps for seven hours a night now. There is a man outside her hatch with a needle and thread.`,
    asked: `Elias and Vess do the rounds side by side. He has given her the side with the doors on it.`
  }[f.rounds];
  return `Vess does the rounds at four. She logs thirteen exits, and she signs with two names.`;
}

function livesHalfEnding() {
  const f = state.flags, left = halfLeft();
  if (!f.half) return "";
  if (left && f.half === "one") return "";
  if (left) return `One of the clocks on this ship is half a second out. ${crew[left].first} won't have it touched.`;
  if (!isAlive("mira") || state.romance.mira) return "";
  if (f.half === "one" && f.half_end !== "third") return `Every clock on the ship agrees. Mira and Jiro are very polite to each other.`;
  return f.half_end === "third" ? `There are three clocks on this ship that matter, and no two of them agree. The people who keep them are looking into it.`
    : `There are two clocks on this ship that matter, half a second apart. The people who keep them are still looking into it.`;
}

registerScenes({

  // ═══ Tomas and Sela ═══════════════════════════════════════════════

  // PRE: Tomas aboard, Sela living | WRITES: eaten by choice | DEATH: none | IMAGE: REUSE images/art_r2_vault_racks.jpg
  eaten: {
    image: "images/art_r2_vault_racks.jpg",
    onEnter: () => { if (!livesCast("eaten")) return "lives_back"; },
    text: () => {
      let t = `Tomas can't see well yet, so he has done it in very big letters. It covers both sides of four ration sheets. The vault is Sela's, so he has given it to Sela. Now he's standing there with his hands behind him.

It is a list of everything he ate.

"Thirty-one kinds," he says. "The rice went first. You know about the rice. Then the rye, because it looked like food, and then the barleys. There was a bean that came from one village, and the village was four houses and a shop. I know because I read the card. I read every card before I did it. I thought that somebody ought to."\n\n`;
      if (state.flags.manifest_exposed) t += `"They've all been told," says Tomas. "A third of the seed vault. They know how much. Nobody has asked me what it was."\n\n`;
      else if (state.flags.manifest_lie) t += `Sela reads down to the bottom of the last sheet. "The log says that these were lost in the breach," she says. She is looking at you when she says it. "A breach does not have handwriting."\n\n`;
      t += `Sela squares the four sheets against the edge of the rack.

"Nobody will ever grow these again," she says. "I am not saying it to hurt you. I am saying it because it is true, and because it is my job to be the one who says it."

"I know," says Tomas. "That's why I brought it here. I'd like to be told what to do about it."

Sela has never been asked that by a grown man. She looks at you.`;
      return t;
    },
    choices: [
      { text: "\"Read them out at yellow, with the rest of the names.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { eaten: "read" }, affinity: { sela: 2 },
        reply: [{ who: "sela", text: `She reads out all thirty-one, after the people, and at the same speed as the people.` }, { who: "tomas", text: `Tomas stands at the back. When she gets to the bean he says, "That was a good one." Then he has to go and stand in the corridor.` }] },
      { text: "\"Give him thirty-one pots. He can pay it back one at a time.\"", next: "lives_back", effects: { supplies: -4, cohesion: 2 }, flag: { eaten: "owed" }, trust: { tomas: 4 },
        reply: [{ who: "tomas", text: `"They won't be the same ones," says Tomas.` }, { who: "sela", text: `"No," says Sela. "They will be the ones that came afterward. I do not think that anybody is offered more than that." She is already counting out the pots.` }] },
      { text: "\"He was starving. Tear it up.\"", next: "lives_back", flag: { eaten: "torn" }, affinity: { tomas: 3 }, trust: { sela: -3 },
        reply: [{ who: "sela", text: `"No," says Sela. She folds the list in four. "He ate them, and he is alive, and I am glad of it. I am also keeping the list." She says it to you, but it's Tomas who looks as if somebody has let go of his collar.` }] }
    ]
  },

  // PRE: eaten, both living, late | WRITES: eaten_row by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg
  eaten_row: {
    image: "images/hydroponics.jpg",
    onEnter: () => { if (!livesCast("eaten_row")) return "lives_back"; },
    text: () => `There is a cut-down cup on the bench with some dirt in it. One green blade is standing up in the dirt. It's as long as your thumbnail. Tomas has told everybody not to breathe on it.

"It was in the seam of my coat," he says. "The one from the annex. I was unpicking it for patches, and there was one grain. I've gone back over it and over it, and I can't work out if I dropped it or if I hid it." He bends down until his nose is nearly in the cup. "I'd like it if I hid it."

"It is the rye," says Sela. "It is the second one on the list."

She has the four sheets with her, and a ruler, and a pen with the cap off.${state.flags.eaten === "torn" ? ` You told her to tear those up. She sees you remember it, and she doesn't apologize.` : ``}

"If I cross it off, the list says that it was never lost," she says. "If I do not cross it off, the list says that it was lost, and there it is." She looks at the cup. "I have been standing here for some time."`,
    choices: [
      { text: "\"Cross it off.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { eaten_row: "crossed" }, affinity: { tomas: 3 },
        reply: [`She does it with the ruler. It's one line, and it takes her about a minute.`, { who: "tomas", text: `Tomas asks if he can see. He holds the page an inch from his face, and he can't find it. So he goes down the page with one finger until he feels the groove.` }] },
      { text: "\"Leave it. Write it in again at the bottom.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { eaten_row: "added" }, affinity: { sela: 3 },
        reply: [{ who: "sela", text: `"Thirty-two," Sela writes. "Rye. One."` }, { who: "tomas", text: `"That's a funny sort of vault," says Tomas.` }, { who: "sela", text: `"It is the usual sort," says Sela. "It is only smaller."` }] },
      { text: "\"It's one plant. Put it in with the food.\"", next: "lives_back", effects: { supplies: 1, cohesion: -2 }, flag: { eaten_row: "food" }, trust: { sela: -4, tomas: -3 },
        reply: [{ who: "tomas", text: `"That's how it starts, Commander," says Tomas. He says it quite kindly. He would know.` }] }
    ]
  },

  // ═══ Elias and Vess ═══════════════════════════════════════════════

  // PRE: Vess aboard, Elias living, before the first of the calls | WRITES: rounds by choice | DEATH: none
  // IMAGE: REUSE images/vess.jpg
  rounds: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("rounds")) return "lives_back"; },
    text: () => `Elias does his rounds at four in the morning. Tonight there are two sets of footsteps. The second set starts when his does, and it stops when his does.

Vess is four paces behind him. She has been there for three nights. He hasn't turned round.

"Permission to speak," says Vess, when she sees you.

"She doesn't need it," says Elias, to the door he's checking.

"Status," says Vess. "I'm not following him. I walked a route every night for six years. Same time. Same doors, more or less. I can't sleep through it. He's just in front."

"She checks what I've checked," says Elias. "Every one."

Vess: He missed one.

Elias: I didn't miss it.

"He logs twelve exits," says Vess. "There are thirteen. The last one's the collar I came in by. He logs it as a wall."

Elias tries the handle. He tries it a second time, which he never does.

"It was a wall," he says. "It was a wall until she came through it."

He has a pencil behind his ear. You can see him wanting to use it.`,
    choices: [
      { text: "\"Give her half the route.\"", next: "lives_back", effects: { integrity: 2, cohesion: 1 }, flag: { rounds: "half" }, trust: { elias: 3, vess: 5 },
        reply: [{ who: "elias", text: `"Which half?" says Elias.` }, { who: "vess", text: `"The half with the wall in it," says Vess.` }, `They start from opposite ends. At twenty to five they meet in the middle of the ship. They both say "Clear", and they keep walking.`] },
      { text: "\"She's done six years of nights. Send her to bed, Elias.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { rounds: "bed" }, affinity: { vess: 3 },
        reply: [{ who: "elias", text: `"You heard," says Elias, and Vess goes, faster than she means to. He finishes the round. Then he comes back and sits down on the deck outside her hatch with his sewing. "Thirteen," he says, when you go past. "I'm watching the wall."` }] },
      { text: "Wait until Vess has gone ahead. \"What are you training her for?\"", next: "lives_back", effects: { integrity: 1 }, flag: { rounds: "asked" }, trust: { elias: 5 },
        reply: [{ who: "elias", text: `He gets to the end of the row before he answers. "In case you send me through a door, and I don't come back," says Elias. "Somebody has to know the round."` }] }
    ]
  },

  // PRE: rounds, Elias dead, Vess living, late | WRITES: rounds_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (empty corridor)
  rounds_alone: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!livesCast("rounds_alone") || isAlive("elias")) return "lives_back"; },
    text: () => {
      // SUN-WHOLE-RUN-01: what you did about his roster, the evening after (night_after, src/scenes-135.js)
      let t = `${{ mine: `It's four in the morning, and you're the one who has the doors now. Somebody else is out in the corridor, trying them.`,
        shared: `It's four in the morning, and somebody is walking the corridor and trying the doors. There's a name on the roster for tonight. When you put your head out, it isn't them.`,
        turns: `It's four in the morning, and somebody is walking the corridor and trying the doors. It's too slow to be whoever drew the short spoon.`,
        handles: `It's four in the morning, and somebody is walking the corridor and trying the doors. For once it isn't you.` }[state.flags.night_elias]
        || `It's four in the morning, and somebody is walking the corridor and trying the doors. You are out of your bunk before you remember.`}

It's Vess. She does his route, at his speed. She stops at every door. It takes you a while to work out what's wrong with it. She is leaving room. There are four paces in front of her, and there's nobody in them.\n\n`;
      if (state.flags.rounds === "half") t += `Halfway along she stops. "Clear," she says. She waits about as long as you would wait for somebody. Then she goes on.\n\n`;
      if (state.flags.rounds === "asked") t += `"He told me which door," she says, when she sees you. "Before. He walked me past it and he put his hand on it. I thought he was checking the seal."\n\n`;
      t += `"Dawnbreak registry, appendix," says Vess. "Kane, Elias. Security. Thirteen exits."

Her voice goes. She waits for it to come back.

"I took over his book," she says. "It says twelve every night, all the way back. Then the last night it says thirteen. He never told me. He just wrote it down."`;
      return t;
    },
    choices: [
      { text: "Go and walk in the gap.", next: "lives_back", effects: { cohesion: 3 }, flag: { rounds_end: "gap" }, affinity: { vess: 3 },
        reply: [`You try every door, and four paces behind you she tries it again.`, { who: "vess", text: `"You missed one," says Vess, at the end. Her voice is nearly all right. "Show me," you say.` }] },
      { text: "\"You don't have to do his rounds.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { rounds_end: "own" }, trust: { vess: 3 },
        reply: [{ who: "vess", text: `"Confirmed," says Vess. "I'm not doing his. I'm doing mine. They're the same ones."` }] },
      { text: "\"Move up, Vess. It's your route.\"", next: "lives_back", effects: { integrity: 2 }, flag: { rounds_end: "hers" },
        reply: [{ who: "vess", text: `She thinks about it for two more doors. Then she moves up. It takes her four paces, and she doesn't hurry any of them.` }] }
    ]
  },

  // ═══ Mira and Jiro ════════════════════════════════════════════════

  // PRE: Jiro aboard, Mira living and not with the Commander | WRITES: half by choice | DEATH: none
  // IMAGE: REUSE images/arc_future_3.jpg (Mira and Jiro at a console)
  half_second: {
    image: "images/arc_future_3.jpg",
    onEnter: () => { if (!livesCast("half_second")) return "lives_back"; },
    text: () => {
      let t = `There are two clocks on this ship that matter. Mira's runs the drive. Jiro's says where you are. They're supposed to agree, and they are half a second apart.

It's ten at night. Mira and Jiro are side by side on the bench with both logs open, looking for the reason. They have done this every night since he could sit up.

"The error is in the nav clock," says Mira.

"It's in engineering," says Jiro. "Half a second is eleven kilometers. I'd have noticed eleven kilometers."

You read the logs, because you're the Commander, and because they've both stopped talking.

Mira found the fault on the second night. She had her clock dead right at 23:40. At 23:55 somebody put it out again by half a second. The entry is in her own handwriting.

So you read the other one. Jiro had his clock right on the second night as well. He put the error back in at 23:52.

It's a long bench. They are using about a third of it. His sleeve is against her sleeve, and neither of them has reported it.`;
      if (isAlive("elias")) t += `

Elias goes past the hatch. He goes past it every night. Tonight he looks in, and counts two, and doesn't stop.`;
      return t;
    },
    choices: [
      { text: "Sign both logs. \"Carry on.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { half: "signed" }, trust: { mira: 3, jiro: 3 },
        reply: [{ who: "jiro", text: `"Thank you, Commander," says Jiro. "It may take some time." You ask him how long. "Unknown," says Jiro. You have never heard him enjoy the word before.` }] },
      { text: "\"You both fixed this on the second night.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { half: "told" }, affinity: { mira: 2, jiro: 2 },
        reply: [{ who: "mira", text: `"Then there's no technical reason for these meetings," says Mira, after a while. "No," says Jiro. Nobody gets up.` }, { who: "mira", text: `"Twenty-three hundred tomorrow?" says Mira.` }, { who: "jiro", text: `"And half a second," says Jiro.` }] },
      { text: "\"One ship, one time. Set them both now, while I'm here.\"", next: "lives_back", effects: { integrity: 3, cohesion: -2 }, flag: { half: "one" }, trust: { mira: -2, jiro: -2 },
        reply: [`It takes them under a minute. Both clocks say 23:14.`, { who: "jiro", text: `"That's that, then," says Jiro, and closes his log.` }, { who: "mira", text: `Mira stays on the bench after he's gone. She checks the reading again. It's correct.` }] }
    ]
  },

  // PRE: half, both living, late | WRITES: half_end by choice (and half, if you take the order back) | DEATH: none
  // Two versions, by what you said the first time. IMAGE: images/half_after.jpg or images/jiro.jpg
  half_after: {
    get image() { return state.flags.half === "one" ? "images/jiro.jpg" : "images/half_after.jpg"; }, // SUN-GPT-PICTURES-08
    onEnter: () => { if (!livesCast("half_after")) return "lives_back"; },
    text: () => state.flags.half === "one"
      ? `Jiro is on the bench in engineering, by himself, with his log open on his knees. It's ten at night.

"The nav clock has developed an error," he says. "Half a second. I reported it to Mira at ten past two, and again at supper."

"It's not an error," says Mira. She is on the other side of the engine, with only her boots showing. "I tested it. Somebody put it out by hand."

Jiro looks straight ahead of him.

Mira comes out. She has a rag, and she wipes each of her fingers with it, one at a time.

"I was ordered to keep them both right," she says, to you. "One ship, one time. So I set it right this afternoon. And at supper it was wrong again, and he told me about it, with the figure." She looks at the bench. There is a great deal of room on it. "I don't know what I'm supposed to do with that," says Mira. "It's a very small fault. I've thought about it all day."`
      : `There is a pressure alarm on Deck 2, a small one, and it wants Mira. She isn't in her bunk.

You find her in navigation. She's asleep on Jiro's shoulder, in Jiro's shirt, with her bare feet up on the console. Jiro is awake. He is sitting completely still. He has been doing it for so long that his arm has gone gray.

"Four hours, eleven minutes," he says, very quietly. "I've lost the use of the hand. I don't want to report it."

There are two clocks in front of them. They're half a second apart.

"In the blister I could have told you where I was to four places," says Jiro. "Every four hours. It was always the same, and it was no use to anybody." He looks down at the top of her head. "I have no fix on this at all, Commander. I've been trying to work out what to steer by."

On Deck 2 the alarm is still going. You could see to it yourself. Or you could wake her.`,
    get choices() {
      if (state.flags.half === "one") return [
        { text: "\"I was wrong about the clocks.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { half: "told", half_end: "mended" }, affinity: { mira: 3, jiro: 3 },
          reply: [{ who: "mira", text: `Mira thinks about that. Then she goes to the engineering clock and puts it out by half a second, the other way. "That's a whole second," she says to Jiro. "That'll take us all night." She sits down. She uses about a third of the bench.` }] },
        { text: "Put your own watch out by half a second. Show them.", next: "lives_back", effects: { cohesion: 2 }, flag: { half_end: "third" }, trust: { mira: 3, jiro: 3 },
          reply: [{ who: "jiro", text: `"That's three clocks," says Jiro.` }, { who: "mira", text: `"Three clocks is a system," says Mira. She has already sat down. "I'll need to see all of the logs."` }] },
        { text: "\"Then set it right again, Mira. And go to bed.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { half_end: "set" },
          reply: [{ who: "mira", text: `Mira sets it right.` }, { who: "jiro", text: `Jiro thanks her. He closes his log. He has stopped reporting errors, and as far as anybody can tell there aren't any.` }] }
      ];
      return [
        { text: "Leave them there. See to the valve yourself.", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { half_end: "slept" }, affinity: { mira: 2, jiro: 3 },
          reply: [`It takes you forty minutes, and you do it badly.`, { who: "mira", text: `In the morning Mira does it again. She doesn't say anything about it. Your wrench is on your bunk when you get back, and somebody has cleaned it.` }] },
        { text: "Wake her.", next: "lives_back", effects: { integrity: 3 }, flag: { half_end: "woke" },
          reply: [{ who: "mira", text: `Mira is on her feet before you've finished her name. She reads the gauge, and then she looks at Jiro's arm. "You should have woken me at two hours," she tells him. "That's nerve damage." She rubs it until the color comes back. The alarm goes on for the whole time, and she lets it. Then she goes and fixes your valve in his shirt.` }] },
        { text: "\"You could log it, Jiro.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { half_end: "logged" }, trust: { jiro: 5 },
          reply: [{ who: "jiro", text: `He thinks about how. He has to do it with the wrong hand. He writes down the time. Then, where the position goes, he writes "here". By then the alarm has stopped by itself, the way the small ones do.` }] }
      ];
    }
  },

  // PRE: half, one of the two dead | WRITES: half_end by choice | DEATH: none
  // IMAGE: REUSE images/jiro.jpg or images/mira.jpg, whoever is left
  half_left: {
    get image() { return halfLeft() === "mira" ? "images/mira.jpg" : "images/jiro.jpg"; },
    onEnter: () => { if (!halfLeft()) return "lives_back"; },
    text: () => {
      const jiro = halfLeft() === "jiro";
      if (state.flags.half === "told") return jiro ? `It's ten at night, and Jiro is on the bench in engineering, at one end of it. He has both of the logs, and a clock on each side of him.

They are still half a second apart.

"You told us that we'd both fixed it," he says. "We thanked you, and we went on meeting. She said it was the nav clock, and I said it was hers. Neither of us believed a word of it." He lines the two logs up. "I never told her what I was there for. I thought there was time to be wrong for a bit longer."

He looks at the clocks, first one and then the other.

"I can tell you exactly how long," says Jiro.`
        : `It's ten at night, and Mira is on the bench in engineering, at one end of it. She has both of the logs. She has carried the nav clock down from the console and put it next to her own.

They are still half a second apart.

"You told us that we'd both fixed it," she says. "I said there was no technical reason for the meetings. That was correct. Then I went on having them." She lines the two logs up. "I never put down what the reason was. I know what it was. I'd only have liked to report it."

She looks at the empty end of the bench.

"To him," says Mira.`;
      return jiro ? `It's ten at night, and Jiro is on the bench in engineering, at one end of it. He has both of the logs. He has the engineering clock on his left and the nav clock on his right.

They are half a second apart.

"I'd like to correct the record," he says. "The error was in navigation. It was mine. I knew it on the second night, and I let her go on saying so. Every night she said it was the nav clock, and I said it was hers." He lines the two logs up. "She was right. I never told her that she was right. I thought there was time to be wrong for a bit longer."

He looks at the clocks, first one and then the other.

"I can tell you exactly how long," says Jiro.`
      : `It's ten at night, and Mira is on the bench in engineering, at one end of it. She has both of the logs. She has carried the nav clock down from the console and put it next to her own.

They are half a second apart.

"I'd like to correct the record," she says. "The error was in engineering. It was mine. I knew on the second night. I told him every night that it was the nav clock, and that was untrue, and I knew that it was untrue when I said it." She lines the two logs up. "I don't do that. I've gone back through it for the cause, and I know what the cause is. There's nothing to fix. I'd only have liked to report it."

She looks at the empty end of the bench.

"To him," says Mira.`;
    },
    get choices() {
      const jiro = halfLeft() === "jiro", told = state.flags.half === "told"; // told: both of them have known since that night
      return [
        { text: told ? (jiro ? "Show Jiro her log. \"Look at the times.\"" : "Show Mira his log. \"Look at the times.\"") : jiro ? "Show Jiro her log. \"She knew too.\"" : "Show Mira his log. \"He knew too.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { half_end: "knew" }, affinity: jiro ? { jiro: 4 } : { mira: 4 },
          reply: [jiro ? { who: "jiro", text: `You find the page for him. He reads it for a long time. "Twenty-three fifty-five," says Jiro. "I was at fifty-two." He puts his finger on the entry. "She waited for me to go first."` }
            : { who: "mira", text: `You find the page for her. She reads it for a long time. "Twenty-three fifty-two," says Mira. "I was at fifty-five." She puts her finger on the entry. "He went first," she says. "He never goes first."` }] },
        { text: "\"Then log it. I'll sign it.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { half_end: "signed" }, trust: jiro ? { jiro: 4 } : { mira: 4 },
          reply: [jiro ? { who: "jiro", text: `He writes it out in full. ${told ? `Both clocks in error, both by hand. He underlines "both".` : `Engineering clock correct. Navigation clock in error. He underlines "correct".`} You sign it, and he blows on the ink, and he doesn't change the clock.` }
            : { who: "mira", text: `She writes it out in full. ${told ? "Both clocks in error, both by hand." : "Navigation clock correct. Engineering clock in error."} Under "cause" she writes one word, and turns the page so that you can sign without reading it. She doesn't change the clock.` }] },
        { text: "Sit down at the other end of the bench until midnight.", next: "lives_back", effects: { cohesion: 2 }, flag: { half_end: "sat" },
          reply: [`You don't know anything about clocks. You look at them anyway.`, jiro ? { who: "jiro", text: `"Midnight," says Jiro, in the end. "You can go, Commander. That's all it ever was." He nods at the bench. "It was very good."` }
            : { who: "mira", text: `"It's midnight," says Mira, in the end. "You can go. That's all we ever did." She thinks about it. "It was enough. I measured it."` }] }
      ];
    }
  }

});
