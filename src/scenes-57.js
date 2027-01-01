// Sunsplitter — scenes-57.js
// SUN-YELLOW-CIRCLE-ROUTE-01 (L-051, ROADMAP §14A Wave 3): the Yellow Circle ending as a route.
// SUN-SELA-ARC-01 (L-098): what the crew are doing in it is hiding twenty-three circles among four hundred. CIRCLE_HOURS is as it was.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: circle_count, circle_brush, circle_table, circle_evening, circle_evening_hour, circle_log
// SPINE: "comfort" and "endure" in final_choice go to circle_count; a hold order reaches it through
//   landfall_window. A run that would not end in The Yellow Circle is redirected on entry to
//   the last scene of the ending that is ahead (lastScene, src/scenes-115.js), before anything renders.
// PRECONDITIONS: canYellowCircle() in src/engine.js, the ending's own gate. No order here can leave
//   it: cohesion only rises, and no order writes survivors, leans, marks, affinity or sela_attention.
// STATE WRITES: flags circle_rule (worse | better | thumb; walls, label and none are in older saves), circle_hand (paint | lamp | names),
//   circle_table (feast | said | knife; paste is in older saves), circle_evening (yellow | sleep | a partner | amara_tomas),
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
      t += f.sun_doctrine === "doctrine" ? `What does change is the walls. You'd said four hundred, and it turns out that four hundred is a lot.\n\n`
        : `What does change is the walls. You'd said to leave them, so nobody has asked you. One night somebody paints a circle next to number nine, the same size. In the morning there are six.\n\n`;
      t += isAlive("elias") ? `"Hundred and twelve," says Elias. "${spineCircles() ? `That's without the spine. ` : ``}One's on a hatch seal. One's on a valve." He waits. "And I can tell you which are hers. I stood at the far end, and I got twenty-three out of twenty-three."\n\n`
        : isAlive("mira") ? `"There are a hundred and twelve${spineCircles() ? `, without the spine` : ``}," says Mira. "I counted, because one of them's on a valve. Then I stood at the far end and tried to pick out hers. I got twenty-three out of twenty-three. It took me a minute and ten seconds."\n\n`
        : `There are a hundred and twelve now${spineCircles() ? `, without the ones along the spine` : ``}, and one of them is on a valve. You stand at the far end of the corridor and try to pick out hers. You get twenty-three out of twenty-three. It takes you about a minute.\n\n`;
      t += `Sela has come to look. She puts her head a little on one side.\n\n"That is because mine are round," she says. She looks at everybody else's, one after another. There's one like a loaf. There's one like an ear. "I see," says Sela. "Then I will have to be worse. I do not know how one does that."\n\n`;
      if (isAlive("mira") && isAlive("elias")) t += `"I'd also like people to be able to read the valve," says Mira.\n\n`;
      if (isAlive("jiro")) t += `"They can't be in any sort of order, either," says Jiro. "If there's a pattern, somebody will find it. I would. I'd try not to, and then I would."\n\n`;
      if (isAlive("vess")) t += `"Dawnbreak had regulation walls," says Vess. "Bow to stern. Six years." She touches the edge of the wet paint, and looks at her finger. "I'd have liked one ear."\n\n`;
      t += `They're all looking at you. It's the smallest thing that anybody has asked you to rule on since the breach.`;
      return t;
    },
    choices: [
      { text: "\"Then you'll have to learn to do a bad one.\"", next: "circle_brush", effects: { cohesion: 1 }, flag: { circle_rule: "worse" },
        reply: [{ who: "sela", text: `"I will practice," says Sela. She does eleven that night, on scrap. She brings them to you in the morning, in a pile, and she's worried. They're all perfect.` }] },
      { text: "\"Then everybody else will have to get better.\"", next: "circle_brush", requires: { supplies: { min: 1 } }, effects: { supplies: -1 }, flag: { circle_rule: "better" },
        reply: [`It goes up on the duty board. TEN ON SCRAP BEFORE YOU TOUCH A WALL. By the end of the shift there's yellow on the kettle, and on the ladder, and on the back of nearly everybody's neck.`] },
      { text: "Go round Sela's tonight, when nobody's about, and smudge them.", next: "circle_brush", flag: { circle_rule: "thumb" },
        reply: [`You do it with your thumb, out of her own tin of yellow. It feels like drawing on somebody's book. At number fourteen, at two in the morning, there's a person on her knees with a lamp.`,
          { who: "sela", text: `"I came to do that one," says Sela. "I have been here for an hour. I cannot make myself." She looks at your thumb. Then she shuts her eyes and says, "Please."` }] }
    ]
  },

  // PRE: circle_count | WRITES: circle_hand | DEATH: none
  // IMAGE: REUSE images/sun_drawing_adult.jpg (Sela painting; she is living and in the scene)
  circle_brush: {
    image: "images/sun_drawing_adult.jpg",
    text: () => {
      let t = `${{ thumb: `That leaves number one. You'd both gone past it in the night, and neither of you had liked to say so. Sela is going to spoil it herself.`, better: `Everybody has got better, and it isn't enough. You could still pick out hers with one eye shut. So Sela is going to spoil number one.` }[state.flags.circle_rule] || `Sela is going to spoil number one.`} It's the first on the card, by the main hatch, and it's the best circle on the ship. Everybody has found a reason to be in the corridor.\n\nShe has been on her knees in front of it for some time.\n\n"I keep going round it," says Sela. "My hand knows where it is supposed to come out."\n\n`;
      if (isAlive("tomas")) t += `"Think of a loaf," says Tomas, who did the loaf.\n\n`;
      if (isAlive("lena")) t += `Lena is watching the hand, and not the paint. "She's never done a thing badly on purpose," she says to you, quite quietly. "I'd write that up, if I had anywhere to send it."\n\n`;
      t += `So Sela shuts her eyes, and she knocks her own elbow with her other hand.\n\nIt has a lump in it now, like a knee under a blanket. She opens her eyes.\n\n"That is the worst thing that I have ever done," says Sela.\n\nNobody breathes. Then she starts to laugh. She isn't very good at it, and once she has begun she can't stop, and she has to give the brush to somebody. She gives it to you.\n\n`;
      t += state.flags.names_up === "helped" ? `"You made half of one, once," she says, when she can. "I made the other half. I had your wrist. I would like to see where it goes by itself."` // SUN-REVIEW-GPT-STORY-01
        : `"You have ordered a great many things on this ship, Commander," she says, when she can. "I do not think that you have made one."`;
      if (state.dead.length) t += `\n\nThe lamp beside her is climbing toward yellow. She has not said the names yet. She is waiting to see what you do.`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Take the brush.", next: "circle_table", effects: { cohesion: 1 }, flag: { circle_hand: "paint" },
          reply: [`It isn't a circle. It has got a corner. You hadn't known that you could put a corner in one.`, { who: "sela", text: `Sela looks at it for some time. "That is much worse than mine," she says. She means it as well as anybody has ever meant anything.` }] },
        { text: "Hold the lamp for whoever wants another turn.", next: "circle_table", effects: { cohesion: 1 }, flag: { circle_hand: "lamp" },
          reply: [`You hold it at shoulder height until your arm shakes, and then you change arms. Nobody asks you to put it down. They just paint faster.`] }
      ];
      if (state.dead.length) opts.push({ text: "Give Sela the brush back. Say the names yourself, so she can paint.", next: "circle_table", flag: { circle_hand: "names" },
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
      let t = `Somebody has carried a table into hydroponics. Nobody will say who. It doesn't fit, and one end of it is under a tray of beans. Everybody has yellow hands. There's yellow on the cups already.\n\n`;
      if (state.flags.breath_answer === "garden") t += `The garden went into the air and died there. These beans are the first thing anyone has got to grow in here since.\n\n`;
      if (amara && tomas) t += `The argument is already going when you get there, and it is about paste.\n\n"It's been my enemy since the day I came aboard," Tomas says. "But it keeps, and it has kept all of us, and I won't hear it called a punishment."\n\n"It's a grand food for a wall," says Amara. "I've beans here in flower, and you want to feed them to a ledger."\n\nThey are both enjoying themselves enormously.\n\n`;
      else if (tomas) t += `Tomas is defending the paste to anyone who will sit still. "It's my enemy, and it keeps," he says. "It keeps, and it keeps people. ${state.dead.includes("amara") ? `Amara would've told me I was wrong, and I'd have liked to hear it.` : `Somebody tell me I'm wrong. It's no good on my own.`}"\n\n`;
      else if (amara) t += `Amara is pricing beans aloud, to nobody. "That's a week off the green stores if we eat them now, and a week on if we don't, and I've been good all my life," she says. "I'm only saying it out loud."\n\n`;
      else t += `The beans are in flower. Everyone has been told what they cost and when they will be ready, and everyone has come to look at them anyway.\n\n`;
      t += `Then somebody asks for the bread, and it goes quiet.\n\nIt's the knife. It still has a line of yellow on it, up by the handle, where it won't wash off. It goes round the table from one person to the next, handle first, very politely, as if it were hot. It gets to Sela.\n\nShe has a look at it. "It is only a knife," says Sela. She wipes it on her sleeve. "Who would like some bread?"\n\nIt turns out that everybody would.\n\n`;
      const voice = isAlive("mira") ? "mira" : isAlive("jiro") ? "jiro" : isAlive("elias") ? "elias" : "";
      t += voice === "mira" ? `"The vault is on the same bus as this table," says Mira. She isn't angry. "I'd like that known by everyone who's eating at it. I'm also eating at it."`
        : voice === "jiro" ? `"There's a count down there that only goes one way," says Jiro. He has a slice in his hand like everybody else. "I'm not asking for anything. I just don't want us to stop saying it."`
        : voice === "elias" ? `"The vault," says Elias. "Somebody should say it. I'm saying it." He goes on eating.`
        : `The vault is on the same power as this table. You can feel it through the floor, if you put your foot flat.`;
      t += `\n\nThey've made room for you at the end with the beans.`;
      return t;
    },
    get choices() { return [
      { text: "Open the good stores. One meal, all of it, tonight.", next: "circle_evening", requires: { supplies: { min: 6 } }, effects: { supplies: -6, cohesion: 2 }, flag: { circle_table: "feast" },
        reply: [`There are peaches. ${state.flags.stores_end ? "Somebody had kept them back, and has been ashamed of it ever since." : "There have been peaches the whole time."} For most of a minute nobody can speak, and then everybody does.`] },
      { text: "Say the vault count out loud, at the table, in the middle of supper.", next: "circle_evening", flag: { circle_table: "said" },
        reply: [`You say it. ${state.embryos} percent. It sits there among the bowls. After a while somebody passes the salt around it.`] },
      { text: "Cut a slice for Sela, and pass it down.", next: "circle_evening", effects: { cohesion: 1 }, flag: { circle_table: "knife" },
        reply: [`It goes down the whole length of the table. By the time it gets to her it has jam on it, and a bean, and nobody will admit to either.`, { who: "sela", text: `Sela eats all of it. "I was once told that I would be back for supper," she says. She looks along the table. "What time is it?" Somebody tells her. "Then I am not late," says Sela.` }] }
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
      t += `At the far end is Sela. She has the card, and the ball of string. She walks forty paces, and stops, and looks at the wall. She goes back, and she does it again.\n\n"Commander," says Sela. "I cannot find number nine."\n\nYou've never seen anybody look so pleased. She goes off to light the lamp, and she nearly runs.\n\n`;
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
    get choices() { return [
      { text: "Stay the night. All of it.", next: "circle_log",
        reply: `You wake before the lamps do. Nothing woke you. You lie there and let it go on being nothing.` },
      { text: "Stay, and talk until the lamps come up.", next: "circle_log",
        reply: `You talk about food, mostly, and a dog somebody had. Neither the ship nor the dark comes into it. When the lamps come up there is not a whole voice left in the room.` },
      ...leadOffer("circle_evening_hour")
    ]; }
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
      t += `There's a card on the console. It has twenty-three lines on it, with a number at each end, and a small yellow thumbprint. It's the only list that there is. Sela has written on the back, in pencil. "I do not need this to know what to do tomorrow. I thought that you should be the one to say."\n\n`;
      t += shipNote("circle_log"); // SUN-SHIP-WRITES-01
      t += `The cursor waits.`;
      return t;
    },
    choices: [
      { text: "\"Nothing to report.\" The card goes in the galley heater.", next: "ending_check", flag: { circle_log: "nothing" } },
      { text: "\"Four hundred and thirty-one.\" Give Sela back her card.", next: "ending_check", flag: { circle_log: "count" } },
      { text: "The name of everybody who held a brush. The card goes in the vault.", next: "ending_check", flag: { circle_log: "names" } },
      { text: "Leave it blank. Light her lamp with the card, and find out who's whistling.", next: "ending_check", flag: { circle_log: "blank" } }
    ]
  }
});
