// Sunsplitter — scenes-124.js
// SUN-SLOW-BURN-01 (L-069, L-050): what comes before a first night. A note on the door, a near miss, and a first date.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: almost, almost_lena, almost_mira, almost_amara, almost_sela, almost_late, almost_left
// SPINE: one of the run's early crew stories (LIVES_STORIES.early, src/state.js), played by livesHandoff and left by lives_back.
//   almost        before time_pass: four people have each asked for an hour. The player picks one, or none
//   almost_<name> the hour itself, straight after it
//   almost_late   before course_open: the first date, if she's alive
//   almost_left   before vault_sacrifice: her note, if she isn't
// STATE WRITES: flags almost (whose hour it was, or "none"), almost_did ("near" | "talk" | "slow"), almost_end ("kiss" | "wait" | "friend" |
//   "kept" | "given"); affinity, trust and cohesion. No romance is started, barred or ended here: every door later on opens as it did.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: only somebody living has left a note, and only she speaks. Anyone else is read from isAlive.
// CANON: nothing here is a private hour, and none of those is changed. Lena doesn't say that she's ill before aftermath has said it.
// IMAGE: REUSE lena.jpg, mira.jpg, quiet_mira.jpg, hydroponics_amara.jpg, hydroponics.jpg, sela.jpg, observation_bridge_alt_2.jpg, sun_drawing.jpg, corridor_pressure_4.jpg.
//   Wanted: four notes in a spring clip on a cabin door; Amara at a bench in the growing bay with one strawberry on a plate.
// ═════════════════════════════════════════════════════════════════

const ALMOST_WHO = ["lena", "mira", "amara", "sela"];
function almostAsked() { return ALMOST_WHO.filter(isAlive); }
function almostWith() { return ALMOST_WHO.includes(state.flags.almost) ? state.flags.almost : null; }
const ALMOST_NOTES = {
  lena: `Lena's is on a prescription form. ONE HOUR, it says. TO BE TAKEN WITH WHISKEY.`,
  mira: `Mira's says that the drive bay is at 26 degrees tonight. Underneath she has put, "I am telling you because the rest of the ship is at 14."`,
  amara: `Amara's is in pencil, on a seed packet. "You owe me for the bread. Come and dig."`,
  sela: `Sela's is folded in four. "I would like to show you something," it says. "It is not urgent. I would like it to be soon."`
};
const ALMOST_GO = {
  lena: `Fill Lena's prescription.`, mira: `Go down to where it's warm.`, amara: `Go and dig.`, sela: `Go and see what Sela wants to show you.`
};

Object.assign(LIVES_BEATS, {
  almost: { cast: [], due: id => id === "time_pass" && livesHas("almost") && !state.flags.almost && almostAsked().length > 1 },
  almost_late: { cast: [], due: id => id === "course_open" && !!almostWith() && isAlive(almostWith()) && !state.flags.almost_end },
  almost_left: { cast: [], due: id => id === "vault_sacrifice" && !!almostWith() && !isAlive(almostWith()) && !state.flags.almost_end }
});

// The hour: a near miss with each of them. `reply` is by almost_did.
const almostHour = (who, image, text, choices) => ({
  image,
  onEnter: () => { if (!isAlive(who) || state.flags.almost !== who) return "lives_back"; },
  text,
  choices: choices.map(([did, words, trust, affinity, reply]) => ({ text: words, next: "lives_back", flag: { almost_did: did }, trust: { [who]: trust }, affinity: { [who]: affinity }, effects: { cohesion: 1 }, reply }))
});

// The date. `kiss`, `wait` and `friend` are what's said to her at the end of it. When the two of you have already had a night,
// nobody says that it's only friendship, and `again` is what she says to the kiss.
const ALMOST_DATES = {
  lena: {
    image: "images/observation_bridge_alt_2.jpg",
    text: () => `Lena has put a crate by the observation window, and a clean surgical drape over the crate. There's a menu, in her handwriting. It has three dishes on it, and they're all the same dish.

"I've booked," she says. "They nearly didn't have a table."

There's a specimen jar next to the forks. Anybody who says something medical has to put a washer in it. It's her rule. By the end of the soup she's four washers down.

${state.dying && state.dying.lena ? `"I've got months, and you've seen the chart," she says. "So I'm not spending any of it on small talk. What's your favorite color? Quickly."` : `"I'm no good at small talk," she says. "I only ever meet people when they're bleeding. What's your favorite color? Quickly."`}

You tell her. She thinks about it with her whole face, as if it were a symptom, and then she catches herself doing it, and puts another washer in the jar.

It's the longest you've ever seen her go without looking at anybody's hands. Then she's looking at yours.`,
    kiss: [`Kiss her, across the menu.`, `The jar goes over. There are washers all along the deck.`, `"Leave them," says Lena, against your mouth. A bit later she says, "That's an elevated pulse," and she feels about on the crate for a washer, without looking.`],
    wait: [`"Same table tomorrow?"`, `"They're very busy," says Lena. She gets a pen out, and looks down the empty page of a ward diary, and takes her time over it. She writes you in. She writes you in for the day after as well.`],
    friend: [`"I needed a friend more than I needed dinner."`, `Lena doesn't pretend that she hasn't understood. She turns her cup round by the handle. "I've got a vacancy for one," she says. "The hours are terrible." She puts the last of the soup into your bowl.`]
  },
  mira: {
    image: "images/quiet_mira.jpg",
    text: () => `Mira wakes you at 0304. She has a blanket, and a wrench for tapping on things, and a plan.

"I looked up what people do," she says. "There was dinner, or there was music. I can't cook."

She takes you down behind the drive bay, to a place where one of the big ribs of the hull comes in through the wall. She puts the blanket round both of you, because it's cold there. She puts her ear against the metal. Then she takes you by the chin, and puts yours there too, the way that she'd seat a valve.

"The sun side cools at ten past three," she says. "It shortens by two millimeters. Wait."

You wait. You can feel her counting.

It's one note, very low, and it goes on for eleven seconds. It comes up through your teeth. It's as if somebody the size of a town had thought of something nice.

"Nobody else knows that she does that," says Mira. Her face is about four inches away. She's still listening, only it isn't to the ship.`,
    kiss: [`Kiss her.`, `She holds perfectly still for about a second. Then she doesn't.`, `"I had that down for the fourth date," says Mira, some time afterward. She sounds out of breath, and pleased. "We're ahead of schedule."`],
    again: `"I've kissed you before," says Mira, some time afterward. She sounds out of breath, and pleased. "That one had music. I'll have to log it separately."`,
    wait: [`"Does she do it every night?"`, `"Every night," says Mira. "Ten past three. It's very reliable." She tucks the blanket in on your side. "You could come and check that it's reliable. You'd need a lot of nights, to be sure."`],
    friend: [`"Thank you for telling me. I'm glad I'm your friend."`, `"Friend," says Mira. She tries how it fits, and she nods. "That's a good fitting. It doesn't work loose." She lets you keep the blanket. She stays to hear it stop ringing, with her shoulder against yours.`]
  },
  amara: {
    image: "images/hydroponics.jpg",
    text: () => `There's a plate on the bench in the growing bay, and one strawberry on the plate. It's about the size of a thumbnail.

Amara has combed the soil out of her hair. She has made herself a pair of earrings out of copper wire, and she keeps touching one of them to see that it's there.

"That's the first off the plant," she says. "I had it hid from everyone. I've been turning it to the light for nine days like a baby. Sit down, love."

She cuts it in two with a grafting knife. She looks at the halves. She moves the bigger one over to your side, and dares you to say something.

You both make it last. It takes you about four minutes to eat half a strawberry. She shuts her eyes.

"I'd a boyfriend once who brought me to a hotel," she says. "There was a fella in the corner with a harp." She licks the knife. "This is better. I could never talk to that harp." She starts to hum something. It isn't in tune. She puts out a hand for you to get up and dance.

There's room for about two steps in any direction. You go round and round the beans.`,
    kiss: [`Kiss her.`, `She tastes of strawberry, and so do you.`, `"There, now," says Amara. She has left a handprint on the back of your shirt, in soil. She turns you round to have a look at it, and she won't tell you what's funny.`],
    wait: [`"When's the next one ripe?"`, `"There's one that'll be ready Thursday week," says Amara. "It's a small one. You'd have to come and talk to it." She goes on dancing. She has her chin on your shoulder. "Every day, I'd say. They notice."`],
    friend: [`"You're the best friend I've got on this ship."`, `"Ah," says Amara. It takes her once round the beans. Then she gives you a squeeze that you can feel in your ribs. "I'd sooner be told than be left guessing, love," she says. "You still owe me for the bread, so."`]
  },
  sela: {
    image: "images/corridor_pressure_4.jpg",
    text: () => {
      const told = [isAlive("lena") && `Lena said that I should wash.`, isAlive("elias") && `Elias said that I should not be late.`, isAlive("mira") && `Mira said ninety minutes, with a break.`,
        isAlive("amara") && `Amara said that I should let you talk about yourself, and that I would find that you did not need any help with it.`, isAlive("tomas") && `Tomas said that I should bring something to eat.`].filter(Boolean).slice(0, 4);
      return `Sela is outside your door at the exact minute. She has washed. She has two biscuits in a clean cloth.

"I have not been on one of these before," she says. "I asked everybody how it is done. ${told.length ? told.join(" ") : `Nobody had been on one lately.`} I have done all of it. I do not know what comes next. I believe that we walk."

You walk. It's a big ship, and she knows all of it by hand. She shows you a pipe that's warm for no reason, and a door that says PULL and has to be pushed. She shows you a place where somebody in the shipyard wrote HELLO on the inside of a panel, for nobody.

At the far end she gives you one of the biscuits. She has been wanting to eat hers for an hour. You can tell, because she eats it in two bites, and then she looks at yours.

"Is this it?" she says. "Is it going well? I would not know. I am asking because I am happy, and I would like to be sure that I am happy about the correct thing."`;
    },
    kiss: [`"It's going very well." Kiss her.`, `She keeps her eyes open for the first part, so as not to miss it. Then she shuts them.`, `"Nobody told me about that," says Sela. She thinks back over it. "Nobody warned me at all. I will have to speak to them."`],
    again: `"I had thought that I knew about that already," says Sela. She thinks back over it. "It is different when one has been for a walk first. I will have to go for more walks."`,
    wait: [`"It's going well. It isn't finished, either."`, `"Good," says Sela. "I would not have liked to use it all up." She takes your arm for the walk back. She does it carefully, as if she had read how. She doesn't let go of it at your door until she has worked out when the next one is.`],
    friend: [`"It's a good walk with a friend."`, `"I see," says Sela. She does see. She looks at the word HELLO for a little while. "Then I have been on a walk with a friend," she says, "and that is something that I had not done before, either." She breaks the last of the biscuit, and gives you the larger piece.`]
  }
};

registerScenes({

  // PRE: before time_pass, two or more of the four living | WRITES: almost by choice | DEATH: none
  // IMAGE: images/four_notes_door.jpg when there are four notes, or REUSE images/corridor_pressure_4.jpg
  almost: {
    get image() { return almostAsked().length === 4 ? "images/four_notes_door.jpg" : "images/corridor_pressure_4.jpg"; },
    onEnter: () => { if (almostAsked().length < 2) return "lives_back"; },
    text: () => {
      const asked = almostAsked(), many = numberWord(asked.length);
      return `There's a spring clip on your cabin door, for orders. Tonight there are ${many} pieces of paper in it, and none of them is an order.

${asked.map(who => ALMOST_NOTES[who]).join("\n\n")}

You read them standing up, in the corridor, with your boots half undone. None of them is about work. You go through them again to make sure.

You've got one free hour before the next watch. You had been going to sleep in it.`;
    },
    get choices() {
      return [...almostAsked().map(who => ({ text: ALMOST_GO[who], next: `almost_${who}`, flag: { almost: who } })),
        { text: `Put them all in your pocket, and go to sleep.`, next: "lives_back", flag: { almost: "none" }, effects: { integrity: 1 },
          reply: [`You sleep for the whole hour. In the morning you tell each of them the same thing, that you were asleep, and each of them says that she only meant if you were passing.`] }];
    }
  },

  // PRE: Lena living, almost "lena" | WRITES: almost_did | DEATH: none | IMAGE: REUSE images/lena.jpg
  almost_lena: { ...almostHour("lena", "images/lena.jpg", `Lena has poured the whiskey into two medicine cups, up to the first line. She holds yours up to the light, to see that it's a fair dose.

"I don't do this," she says. "I want that on the record. I've got a rule about patients."

"I'm not ill."

"That's what I told the rule."

She sits on the second cot with her boots off. She asks how you've been sleeping, and she doesn't write down the answer. Then she takes hold of your wrist, out of habit, and looks at the clock.

It goes on for longer than a pulse takes. The clock goes all the way round. She isn't looking at it any more. Neither are you. There's a pen behind her ear. There's always a pen behind her ear, and you've never been near enough before to read what it says on it.

"A hundred and four," she says quietly. "Did you run here?"

"I walked."

She hasn't let go. She leans in, or you do.

There's a knock on the hatch. Somebody has got a splinter.`, [
    ["near", `Give her your other wrist. "Better check."`, 2, 6, [{ who: "lena", text: `"Go away," says Lena, to the hatch. "Hold it under the cold tap." She does check the other one. She gets a hundred and twelve. "I'd keep an eye on that," she says, and then she really does have to go and see about the splinter.` }]],
    ["talk", `"What's yours?"`, 6, 2, [{ who: "lena", text: `Lena puts two fingers on her own neck, and counts, and her eyebrows go up. "I'm not telling you that," she says. "It's confidential." She goes to the hatch in her socks. You hear her being extremely nice to somebody about a splinter.` }]],
    ["slow", `Do up your cuff. "Same dose next week?"`, 4, 4, [{ who: "lena", text: `"Repeat as needed," says Lena. She writes it on the form, and signs it, and folds it into your top pocket. She pats the pocket flat. Then she shouts at the hatch that she's coming.` }]]
  ]) },

  // PRE: Mira living, almost "mira" | WRITES: almost_did | DEATH: none | IMAGE: REUSE images/mira.jpg
  almost_mira: { ...almostHour("mira", "images/mira.jpg", `It's lovely and warm in the drive bay. Mira has put two seat cushions on the deck, next to each other. There's a gap between them. She has clearly thought about the gap.

She has a list on the back of her hand.

"One, sit down," she reads. "Two, ask about your day. How was your day?"

You tell her. She listens to every word of it, frowning, as if you were a noise in a pump. After a while you notice that the gap isn't there any more. You don't know which of you moved.

"You were ninety centimeters away when you came in," says Mira. "It's eleven now. I haven't been doing it on purpose."

"What's three?" you ask. "On your list."

She looks at the back of her hand. She goes pink, all the way down to the collar.

"I left three blank," she says. "I thought it would be obvious by then." She turns her face to you. "It is quite obvious."

Four centimeters. Behind her a light on the board goes from green to amber, and something begins to beep.`, [
    ["near", `"Leave it for ten seconds."`, 2, 6, [{ who: "mira", text: `Mira shuts her eyes and puts her forehead against yours, and she counts to ten out loud. At ten she's up and across the bay. "It's a real one," she calls back, from inside the panel. She sounds furious. "I was hoping that it wouldn't be."` }]],
    ["talk", `Pass her the wrench. "What does it say?"`, 6, 2, [{ who: "mira", text: `It says that a valve has stuck. You hold the light for her. It takes most of the hour. "This is what I'd have asked for," says Mira, from underneath, "if I'd known that you could ask for it."` }]],
    ["slow", `Write "Continued" next to number three.`, 4, 4, [{ who: "mira", text: `You have to hold her hand still to do it. Mira reads it while she's opening the panel. She reads it again. For the next three days she washes round it.` }]]
  ]) },

  // PRE: Amara living, almost "amara" | WRITES: almost_did | DEATH: none | IMAGE: REUSE images/hydroponics_amara.jpg
  almost_amara: { ...almostHour("amara", "images/hydroponics_amara.jpg", `Amara hands you a trowel. She really did want you to dig.

You do a whole bed between you, on your knees, from opposite ends. She tells you about a cow that she knew. She tells you that you hold a trowel like somebody signing a treaty, and that it's no wonder the beans are frightened of you.

"I hold it like a commander."

"Is that what that is?" says Amara. "God help us."

You meet in the middle. She sits back on her heels and looks at you, and starts to laugh.

"You've soil on your face, love," she says. "No. There. Come here to me."

She does it with her thumb, along your cheekbone. Her thumb's dirtier than you are, so she's making it a good deal worse, and she knows it, and she's taking her time. She has stopped laughing. You can count the freckles.

"There," she says again. She doesn't take the hand away.

Then it's nine o'clock, and the misters come on.`, [
    ["near", `Stay exactly where you are.`, 2, 6, [{ who: "amara", text: `The water's freezing. Neither of you moves. It runs down her nose, and drips off the end. "You're a stubborn article," says Amara, with her teeth chattering, and she holds out for about four seconds more. Then she screams, and runs for the towels.` }]],
    ["talk", `"What happened to the cow?"`, 6, 2, [{ who: "amara", text: `You sit it out under the bench, with your knees up, sharing a sack. "She'd open gates," says Amara. "She'd let all the others out, and then she'd go back in herself, and lie down." She tells you all of it. The misters stop after ten minutes, and it's a lot longer than that before either of you notices.` }]],
    ["slow", `Put a thumbprint on her nose. "Now we're even."`, 4, 4, [{ who: "amara", text: `"We are not," says Amara. "I'm keeping an account." She leaves it on. She's still got it at breakfast, and she looks everybody straight in the eye.` }]]
  ]) },

  // PRE: Sela living, almost "sela" | WRITES: almost_did | DEATH: none | IMAGE: REUSE images/sela.jpg
  almost_sela: { ...almostHour("sela", "images/sela.jpg", `Sela takes you down a flight of steps, and round behind the steps, to a place where there's nothing at all.

"You have to lie down," she says.

You lie down on the deck, on your backs, with your heads together and your feet pointing opposite ways. Up on the underside of the stairs, where nobody would ever look, there's a yellow circle. It's a small one. It's the neatest that you've seen.

"The others are for everybody," says Sela. "This one can only be seen from here, and there is only room here for two. I painted it before I knew who the other one would be."

The deck lights go to yellow for the evening, and the circle lights up like a lamp.

"It lasts for nine minutes," she says. "I had a plan. I was going to be brave at the sixth."

You turn your head. She has turned hers. She's upside down, and very close, and extremely serious. You can feel her breathe.

"What minute is it?" you say.

"It is the eighth," says Sela. "I have been putting it off."

The lights go white.`, [
    ["near", `Stay there in the white light. "Be brave anyway."`, 2, 6, [{ who: "sela", text: `Sela looks at you for some time. Then she puts one finger on the end of your nose, quickly, as if it might be hot. "That was the first part of it," she says. "The rest needs the lights." She gets up very fast, and walks into the stairs.` }]],
    ["talk", `"Who did you hope it would be?"`, 6, 2, [{ who: "sela", text: `"Somebody who would lie down when I asked, and not say why," says Sela. She thinks. "You did not say why. I had to stop myself from explaining." You stay until the deck gets too cold, and she explains it anyway.` }]],
    ["slow", `"It comes on again tomorrow."`, 4, 4, [{ who: "sela", text: `"Yes," says Sela. "It does it every day. I had forgotten that I could rely on that." She lies there for a moment longer. "I will aim for the fourth minute," she says. "Then I will have some to spare."` }]]
  ]) },

  // PRE: after the first rescue, she's living | WRITES: almost_end by choice | DEATH: none | IMAGE: REUSE, by who it is
  almost_late: {
    get image() { return (ALMOST_DATES[almostWith()] || ALMOST_DATES.lena).image; },
    onEnter: () => { if (!almostWith() || !isAlive(almostWith())) return "lives_back"; },
    text: () => almostWith() ? ALMOST_DATES[almostWith()].text() : `The watch goes on.`,
    get choices() {
      const who = almostWith();
      if (!who) return [{ text: "Go on.", next: "lives_back" }];
      const date = ALMOST_DATES[who], [kiss, first, then] = date.kiss, been = !!state.romance[who];
      return [
        { text: kiss, next: "lives_back", flag: { almost_end: "kiss" }, affinity: { [who]: 8 }, trust: { [who]: 3 }, effects: { cohesion: 2 }, reply: [first, { who, text: been && date.again || then }] },
        { text: date.wait[0], next: "lives_back", flag: { almost_end: "wait" }, affinity: { [who]: 4 }, trust: { [who]: 7 }, effects: { cohesion: 2 }, reply: [{ who, text: date.wait[1] }] },
        ...(been ? [] : [{ text: date.friend[0], next: "lives_back", flag: { almost_end: "friend" }, trust: { [who]: 5 }, effects: { cohesion: 2 }, reply: [{ who, text: date.friend[1] }] }])
      ];
    }
  },

  // PRE: she's dead | WRITES: almost_end by choice | DEATH: none | DEAD SPEECH: none, only her note, already read | IMAGE: REUSE images/sun_drawing.jpg
  almost_left: {
    image: "images/sun_drawing.jpg",
    onEnter: () => { if (!almostWith() || isAlive(almostWith())) return "lives_back"; },
    text: () => {
      const who = almostWith();
      if (!who) return `The watch goes on.`;
      return `You're looking for a pen. You go through the pockets of the jacket that you had on that week, and there's a piece of paper in one of them, folded small.

${{
        lena: `ONE HOUR, it says. TO BE TAKEN WITH WHISKEY.`,
        mira: `It says that the drive bay is at 26 degrees tonight.`,
        amara: `It's a seed packet. You owed her for some bread, it says, and you were to come and dig.`,
        sela: `She would like to show you something, it says. It isn't urgent. She would like it to be soon.`
      }[who]}

${{
        lena: `You had the hour. There was a splinter, and she went to see to it in her socks.`,
        mira: `You had the hour. It was four centimeters, and then something beeped.`,
        amara: `You had the hour. There was soil all down one side of your face, and then the misters came on.`,
        sela: `You had the hour. There was one minute of it left when you turned your head.`
      }[who]}

You'd both thought that there would be another one.`;
    },
    choices: [
      { text: "Put it back in the same pocket.", next: "lives_back", flag: { almost_end: "kept" }, effects: { cohesion: 1 },
        reply: [`You go and borrow a pen. For the rest of the week you keep a hand in that pocket, and nobody asks you what's in it.`] },
      { text: "Put it with the rest of her things.", next: "lives_back", flag: { almost_end: "given" }, effects: { integrity: 1 },
        reply: [`There's a box, and there isn't much in it. You lay the note on the top, open, so that whoever looks next will know that she'd asked somebody.`] }
    ]
  }
});

// The endings. Text only.
function livesAlmostEnding() {
  const who = almostWith(), end = state.flags.almost_end;
  if (!who || !isAlive(who)) return "";
  if (end === "friend") return "";
  return {
    lena: { kiss: `There's a specimen jar on the crate by the observation window, with a good many washers in it. Lena says that she's letting you win.`,
      wait: `Lena's ward diary has your name in it, once a day, as far as the pages go.` },
    mira: { kiss: `At ten past three every night the ship sings one note, and there are two people behind the drive bay under one blanket. Mira says that they're checking it.`,
      wait: `At ten past three every night the ship sings one note. Mira has a column for the nights that you were there to hear it. It's getting to be a long column.` },
    amara: { kiss: `Amara has washed that shirt of yours four times, and there's still a handprint on the back of it. She says it must be the soap.`,
      wait: `There's a strawberry plant with your initials on the pot. You talk to it every day. It has got fatter, and Amara says that so have you.` },
    sela: { kiss: `There's a yellow circle under the stairs that only two people have ever seen. It gets brighter by the week. Somebody keeps going over it.`,
      wait: `Once a day you and Sela walk the whole length of the ship, and she tells you what it's all for. You haven't got to the end of it yet.` }
  }[who][end] || "";
}
// What Remains: one sentence on the person it belongs to. Text only.
function livesAlmostRemains(who) {
  if (almostWith() !== who) return "";
  const f = state.flags;
  if (f.almost_end === "given" || f.almost_end === "kept") return ` She left a note on your door once, and you had an hour of it.`;
  if (f.almost_end === "friend") return ` She asked you to dinner, more or less, and got a friend out of it.`;
  return {
    lena: ` She once wrote you a prescription for an hour with her, to be taken with whiskey.`,
    mira: ` She let you hear the note that the ship sings at ten past three.`,
    amara: ` She gave you the bigger half of a strawberry.`,
    sela: ` She took you for a walk, and asked you whether it was going well.`
  }[who] || "";
}
