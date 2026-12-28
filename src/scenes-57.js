// Sunsplitter — scenes-57.js
// SUN-YELLOW-CIRCLE-ROUTE-01 (L-051, ROADMAP §14A Wave 3): the Yellow Circle ending as a route.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: circle_count, circle_brush, circle_table, circle_evening, circle_evening_hour, circle_log
// SPINE: "comfort" and "endure" in final_choice go to circle_count; a hold order reaches it through
//   landfall_window. A run that would not end in The Yellow Circle is redirected on entry to
//   the last scene of the ending that is ahead (lastScene, src/scenes-115.js), before anything renders.
// PRECONDITIONS: canYellowCircle() in src/engine.js, the ending's own gate. No order here can leave
//   it: cohesion only rises, and no order writes survivors, leans, marks, affinity or sela_attention.
// STATE WRITES: flags circle_rule (walls | label | none), circle_hand (paint | lamp | names),
//   circle_table (feast | said | paste), circle_evening (yellow | sleep | a partner | amara_tomas),
//   circle_log (nothing | count | names | blank); one private memory for the hour. Declared supplies costs.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Sela is living by the gate; every other line and every
//   offer is gated on isAlive.
// IMAGE: REUSE only. Two plates show Sela, who is living and in the scene; the rest are people-free.
// CHRONOLOGY: the cycles after the last order. No day is stated and no arrival is claimed (VC-07, VC-11).
// ═════════════════════════════════════════════════════════════════

const CIRCLE_HOURS = {
  lena: `Lena comes off shift on time. She stands in your doorway holding that fact as if somebody had handed it to her to mind.

"Nobody is dying tonight," she says. "I looked. I included me. I have no reason to be here."

She undoes her own collar. She is unhurried and thorough, and she talks for the first part of it, dry little findings against your throat, and then she stops talking. You have never known her to lose the end of a sentence before. She loses two. Her hands are warm. They are always warm, she tells you later, it is only that you usually meet them in the cold.

"Prognosis," she says afterward, flat on her back and pleased with the ceiling. "Same again tomorrow. I don't get to say that. Let me say it once more."`,
  mira: `Mira arrives with a tool roll, because the panel over your bunk has been ticking for six cycles and she could hear it from the corridor. She fixes it in four minutes. Then there is no sound at all, and she is kneeling on your bed.

"I had not planned past this point," she says. "That is a lie. I had planned it to two decimal places."

She puts your hands where the plan starts. She is strong, and exact, and she says what is working while it is working, until the reports get shorter and then are only breath. She braces one arm on the panel she has just repaired, and it holds.

"Load-tested," she says into the pillow. You feel her work out that it was funny. It takes her a second, and then the whole bunk shakes.`,
  amara: `Amara has soil to the elbows and will not wash it off for you. "You'll take me as the day left me," she says, and you do.

There is no confession in it, and no comfort either, not the kind either of you has been living on. She wants you because it is evening. She says so, laughing, with her mouth against your ear and her knees either side of you, and the bench complains, and somewhere behind her a tray of seedlings goes over and she does not so much as turn her head.

"Leave it," she says. "They've had worse. So have we."

By morning there will be a handprint on your ribs in good black dirt. You will find it at the wash station, and you will be slow about the water.`,
  sela: `The lamp has gone past yellow and she has let it. The names are said. There is nobody else in the room.

"I have a circle to finish," Sela says. "I find that I do not want to finish it."

There is pigment on her fingers. She looks at them, and at you, and makes a decision, and by the time the lamp has burned down there is yellow at your collarbone and along your side and in places nobody but her is going to see. She is quiet about it, and exact, and entirely certain. When she laughs it is one breath long.

"This one will not last," she says. She lays her palm flat over the brightest of them. "Then I will have to make it again. I believe that is the point. I had only ever explained it."`,
  vess: `Vess is waiting in your quarters with the lights on. She says she just wants to see. She gets as far as the lamp, and then she looks back at you over her shoulder and leaves it on.

"Schedule's clear," she says. "I checked it twice. There's nothing on it. Do you know how long since I had a night with nothing on it?"

You know. She kept count aloud for six years. She pulls you down by the front of your suit before you can say the number. She is not quick and not careful. She takes her time over you like somebody reading a letter she had stopped expecting, and she goes back over the parts she likes.

"Again," she says, a while later, wide awake, delighted, in no register at all. "I'm not lonely. I just mean again."`,
  amara_tomas: `Nobody arranges it. Tomas falls asleep against the feed tank, and Amara sits down on one side of him to laugh about it, and you sit down on the other, and after that nobody gets up.

He wakes with both of you leaning on him and takes stock. "Well," he says. "I'm not complaining."

It is a kind, clumsy, wide-awake hour, and all three of you are too tired to be graceful and none of you is too tired. Amara gives directions. Tomas follows them with great goodwill and gets one wrong, and she tells him not to dare correct it.

"No grace said," she remarks afterward.

"I said it," says Tomas, with his eyes shut and an arm across the pair of you. "I was just quick."`
};

registerScenes({

  // PRE: a comfort or endure order, or a hold order by way of landfall_window | WRITES: circle_rule | DEATH: none
  // IMAGE: REUSE images/quiet_sela.jpg (Sela beside a painted circle; she is living and in the scene)
  circle_count: {
    image: "images/quiet_sela.jpg",
    onEnter: () => { if (!canYellowCircle()) return lastScene(); },
    text: () => {
      const f = state.flags;
      let t = f.final === "hold" ? `The course is on the board. For a few cycles people stop in front of it on their way past. Then they stop stopping. It's where the ship is pointed. It isn't what anybody talks about.\n\n`
        : f.final === "comfort" ? `The heat comes up through the deck plates, a little more than the ship can afford. For a few cycles people walk about with their gloves off, looking at their own hands.\n\n`
        : `There was no speech. The cycle after the last order, the lamps come up on time and somebody complains about the paste.\n\n`;
      t += `What does change is the walls.\n\n`;
      t += isAlive("elias") ? `"Thirty-seven," Elias says. "Circles. Thirty-five are fine. One is on a hatch seal. One is on a valve." He waits. "The valve is why I counted."\n\n`
        : isAlive("mira") ? `"Thirty-seven circles," Mira says. "I counted because one of them is on a hatch seal and one is on a valve, and I have opinions about the valve."\n\n`
        : `There are thirty-seven circles now. You count them because one is on a hatch seal and one is painted straight across the label of a pressure valve.\n\n`;
      t += `Sela has come to look at it. She stands with her head a little on one side.\n\n"That one is not mine," she says. "The diameter is wrong, and the hand is heavier. I do not know whose it is." It takes you a moment to understand that she is happy. "I would also like people to be able to read the valve."\n\n`;
      if (isAlive("mira") && isAlive("elias")) t += `"In the dark, with gloves on, somebody reads that label with a thumb," Mira says. "Paint fills the letters."\n\n`;
      if (isAlive("jiro")) t += `"I plotted them," Jiro says. "I thought there'd be a pattern. There isn't one. They're thickest within fifteen seconds' walk of where people sleep, give or take three."\n\n`;
      if (isAlive("vess")) t += `"Dawnbreak had regulation walls," Vess says. "Bow to stern. Six years." She touches the edge of the wet paint and looks at her finger. "I'd have liked one valve like this."\n\n`;
      t += `They are all looking at you. It is the smallest thing anyone has asked you to rule on since the breach.`;
      return t;
    },
    choices: [
      { text: "Paint anywhere you like, except on valves and hatches.", next: "circle_brush", effects: { cohesion: 1 }, flag: { circle_rule: "walls" },
        reply: [`It goes up on the duty board as one line. By the end of the shift somebody has drawn a circle around it.`] },
      { text: "Leave the circle where it is. Cut a new label beside it.", next: "circle_brush", requires: { supplies: { min: 1 } }, effects: { supplies: -1 }, flag: { circle_rule: "label" },
        reply: [`The new plate is cut deep enough to read with a thumb. The circle stays. For the rest of the cycle people find reasons to use that corridor.`] },
      { text: "That isn't an order that I give.", next: "circle_brush", flag: { circle_rule: "none" },
        reply: [`Nobody says anything. In the morning the label has been scraped clean, letter by letter, with something like a needle. The circle has been painted again around it, like a frame.`] }
    ]
  },

  // PRE: circle_count | WRITES: circle_hand | DEATH: none
  // IMAGE: REUSE images/sun_drawing_adult.jpg (Sela painting; she is living and in the scene)
  circle_brush: {
    image: "images/sun_drawing_adult.jpg",
    text: () => {
      let t = `People have asked to be shown how. They stand in the corridor with their sleeves rolled up, not sure where to put themselves. Sela has brought them a stack of scrap plate. Nobody paints on the ship until they have done ten on scrap.\n\n`;
      t += `She kneels at the bulkhead first and goes over an old one, without speaking. Then she speaks.\n\n"There is no secret. It is the same diameter each time, and you try for a cleaner line. It is not a hard thing to do. It is a hard thing to do again."\n\n`;
      if (isAlive("tomas")) t += `Tomas has a go. His comes out wide and low, like a loaf. "That'll do," he says, very satisfied, and passes the brush on.\n\n`;
      if (isAlive("lena")) t += `Lena watches the hands, not the paint. "Two tremors, one old fracture, and nobody hiding any of it," she says to you quietly. "I should have held clinic this way from the start."\n\n`;
      t += `When they have all had a turn, Sela rinses the brush, loads it, and holds it out to you, handle first.\n\n`;
      t += state.flags.names_up === "helped" ? `"You made half of one, Commander," she says. "I made the other half. I had your wrist. I would like to see where it goes by itself."` // SUN-REVIEW-GPT-STORY-01
        : `"You have ordered a great many things on this ship, Commander," she says. "I do not think you have made one."`;
      if (state.dead.length) t += `\n\nThe lamp beside her is climbing toward yellow. She has not said the names yet. She is waiting to see what you do.`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Take the brush.", next: "circle_table", effects: { cohesion: 1 }, flag: { circle_hand: "paint" },
          reply: [`It is not a circle. It has a corner. You did not know it was possible to put a corner in one.`, { who: "sela", text: `Sela considers it for some time. "Leave it," she says. "It is accurate."` }] },
        { text: "Hold the lamp for whoever wants another turn.", next: "circle_table", effects: { cohesion: 1 }, flag: { circle_hand: "lamp" },
          reply: [`You hold it at shoulder height until your arm shakes, and then you change arms. Nobody asks you to put it down. They just paint faster.`] }
      ];
      if (state.dead.length) opts.push({ text: "Give her the brush back. Say the names yourself, so she can paint.", next: "circle_table", flag: { circle_hand: "names" },
        reply: [`${[...new Set(state.dead)].map(crewFirstName).join(". ")}. You say ${new Set(state.dead).size > 1 ? "them" : "it"} slowly, because she always has.`, { who: "sela", text: `Sela's brush does not stop until you do. "I have not heard ${new Set(state.dead).size > 1 ? "them" : "it"} from outside before," she says. "Thank you. It is different."` }] });
      return opts;
    }
  },

  // PRE: circle_brush | WRITES: circle_table | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg (people-free)
  circle_table: {
    image: "images/hydroponics.jpg",
    text: () => {
      const amara = isAlive("amara"), tomas = isAlive("tomas");
      let t = `Somebody has carried a table into hydroponics. Nobody will say who. It does not fit, and one end of it is under a tray of beans.\n\n`;
      if (state.flags.breath_answer === "garden") t += `The garden went into the air and died there. These beans are the first thing anyone has got to grow in here since.\n\n`;
      if (amara && tomas) t += `The argument is already going when you get there, and it is about paste.\n\n"It's been my enemy since the day I came aboard," Tomas says, "and I'll say this for an enemy, it keeps. It keeps, and it keeps people, and I've stood in that hold and counted it so that nobody else had to, and I won't hear it called a punishment."\n\n"It's a grand food for a wall," says Amara. "I've beans here in flower, and you want to feed them to a ledger."\n\nThey are both enjoying themselves enormously.\n\n`;
      else if (tomas) t += `Tomas is defending the paste to anyone who will sit still. "It's my enemy, and it keeps," he says. "It keeps, and it keeps people. ${state.dead.includes("amara") ? `Amara would've told me I was wrong, and I'd have liked to hear it.` : `Somebody tell me I'm wrong. It's no good on my own.`}"\n\n`;
      else if (amara) t += `Amara is pricing beans aloud, to nobody. "That's a week off the green stores if we eat them now, and a week on if we don't, and I've been good all my life," she says. "I'm only saying it out loud."\n\n`;
      else t += `The beans are in flower. Everyone has been told what they cost and when they will be ready, and everyone has come to look at them anyway.\n\n`;
      const voice = isAlive("mira") ? "mira" : isAlive("jiro") ? "jiro" : isAlive("elias") ? "elias" : "";
      t += voice ? `Then there is a gap in the talk, and somebody uses it.\n\n` : `Then there is a gap in the talk, and everybody hears the same thing in it.\n\n`;
      t += voice === "mira" ? `"The vault is on the same bus as this table," Mira says. She is not angry. "I'd like that known by everyone who's eating at it. I'm also eating at it."\n\n`
        : voice === "jiro" ? `"There's a count down there that only goes one way," Jiro says. He has a bowl in his hands like everybody else. "I'm not asking for anything. I just don't want us to stop saying it."\n\n`
        : voice === "elias" ? `"The vault," Elias says. "Somebody should say it. I'm saying it." He goes on eating.\n\n`
        : `The vault is on the same power as this table. You can feel it through the floor if you put your foot flat.\n\n`;
      t += `Nobody leaves. They have made room for you at the end with the beans.`;
      return t;
    },
    get choices() { return [
      { text: "Open the good stores. One meal, all of it, tonight.", next: "circle_evening", requires: { supplies: { min: 6 } }, effects: { supplies: -6, cohesion: 2 }, flag: { circle_table: "feast" },
        reply: [`There are peaches. There have been peaches the whole time. For most of a minute nobody can speak, and then everybody does.`] },
      { text: "Say the vault count out loud, at the table, in the middle of supper.", next: "circle_evening", flag: { circle_table: "said" },
        reply: [`You say it. ${state.embryos} percent. It sits there among the bowls. After a while somebody passes the salt around it.`] },
      { text: "Sit down. Eat the paste. Take a side.", next: "circle_evening", effects: { cohesion: 1 }, flag: { circle_table: "paste" },
        reply: [`You take the side of the paste, on its merits. You are shouted down inside a minute. You cannot remember the last time anyone on this ship shouted you down for nothing.`] }
    ]; }
  },

  // PRE: circle_table | WRITES: circle_evening | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  circle_evening: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      let t = `End of cycle. The corridor lamps go down by halves.\n\nYou wait for the call. There has always been a call: a seal, a voice, somebody running. You stand in the corridor with your hand near the comm and listen to it not come.\n\n`;
      if (isAlive("elias")) t += `Elias passes, checking doors. He checks fewer than he used to. "Quiet," he says, and for once he does not make it sound like a warning.\n\n`;
      if (isAlive("vess") && isAlive("jiro")) t += `Behind a hatch, Vess and Jiro are arguing about whether a day still counts as a day if you missed it. Neither of them wants to win.\n\n`;
      t += `At the far end, Sela's lamp is only at amber.\n\n`;
      t += landfallPartners().length ? `Tomorrow there is nothing in particular. Tonight there is a door that will open if you knock.` : `Tomorrow there is nothing in particular. You are not sure what a person does with that.`;
      return t;
    },
    get choices() {
      const names = { amara_tomas: "Amara and Tomas" };
      const opts = landfallPartners().map(who => ({
        text: `Go to ${names[who] || crewFirstName(who)}. No reason. It is evening.`, next: "circle_evening_hour", tag: "private", flag: { circle_evening: who }
      }));
      if (nightAll()) opts.unshift({ text: "Go home. They'll all be there.", next: "circle_evening_hour", tag: "private", flag: { circle_evening: "all" } }); // SUN-FIRST-DATES-01
      opts.push({ text: "Go and sit with whoever has come to the lamp.", next: "circle_log", effects: { cohesion: 1 }, flag: { circle_evening: "yellow" },
        reply: [`There are more people than the space was meant for. Somebody shifts over without looking up. At yellow nobody turns to see whether you are there.`] });
      opts.push({ text: "Go to bed. Sleep.", next: "circle_log", flag: { circle_evening: "sleep" },
        reply: [`You sleep for nine hours. Nobody wakes you. When you come out, two people look at you and then quickly at something else, smiling.`] });
      return opts;
    }
  },

  // PRE: circle_evening with a living partner whose promise is not broken | WRITES: one private memory
  // DEATH: none | DEAD SPEECH/APPEARANCE: entry redirects unless the partner is living and aboard
  // IMAGE: nightPlate (src/scenes-128.js): the partner's own picture, or REUSE images/art_r2_empty_berths.jpg (people-free)
  circle_evening_hour: {
    get image() { return nightPlate("circle", state.flags.circle_evening); },
    onEnter: () => {
      const who = state.flags.circle_evening;
      if (!landfallPartners().includes(who) && !nightAllHas(who)) return "circle_log";
      remember(`Spent an ordinary night with ${who === "all" ? nightAllNames() : who === "amara_tomas" ? "Amara and Tomas" : crewFirstName(who)}.`);
    },
    text: () => nightAllHas(state.flags.circle_evening) ? nightAllText("circle") : landfallPartners().includes(state.flags.circle_evening)
      ? CIRCLE_HOURS[state.flags.circle_evening] : `The berth is empty. The lamps are down.`,
    choices: [
      { text: "Stay the night. All of it.", next: "circle_log",
        reply: `You wake before the lamps do. Nothing woke you. You lie there and let it go on being nothing.` },
      { text: "Stay, and talk until the lamps come up.", next: "circle_log",
        reply: `You talk about food, mostly, and a dog somebody had. Neither the ship nor the dark comes into it. When the lamps come up there is not a whole voice left in the room.` }
    ]
  },

  // PRE: circle_evening or circle_evening_hour | WRITES: circle_log | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  circle_log: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `The log wants an entry. It has wanted one every cycle since the breach, and you have never once had to think about what to put.\n\n`;
      t += state.flags.final === "hold" ? `The destination is on the screen beside it, a little nearer than it was. It does not need anything from you today.\n\n`
        : `The screen beside it shows a great deal of nothing in every direction. It does not need anything from you today.\n\n`;
      t += `Behind you someone is whistling, badly. Somebody else asks them to stop. Somebody else asks them not to.\n\n`;
      t += `There is a circle on the console. It was not there when you went off shift. It is about the size of a coin, on the blank bit of plate beside your left hand, where nobody but you would ever see it.\n\n`;
      t += shipNote("circle_log"); // SUN-SHIP-WRITES-01
      t += `The cursor waits.`;
      return t;
    },
    choices: [
      { text: "\"Nothing to report.\"", next: "ending_check", flag: { circle_log: "nothing" } },
      { text: "\"Thirty-eight.\"", next: "ending_check", flag: { circle_log: "count" } },
      { text: "The name of everyone who was at the table.", next: "ending_check", flag: { circle_log: "names" } },
      { text: "Leave it blank. Go and find out who is whistling.", next: "ending_check", flag: { circle_log: "blank" } }
    ]
  }
});
