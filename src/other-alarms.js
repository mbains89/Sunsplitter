// Sunsplitter — other-alarms.js
// SUN-NEW-ALARMS-01: a second emergency each for Amara, Jiro, Sela and Vess. A run has one of each pair (ALARM_PAIRS, src/state.js), and whoever has had
// theirs has the other one next time (drawAlarms, src/whose-alarms.js). So it takes four runs to meet all eight, and no run is longer.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: bad_bread, bad_bread_after (Amara), touchdown, touchdown_after (Jiro), spots, spots_after (Sela), last_drill, last_drill_after (Vess)
// SPINE, PRECONDITIONS: the same as the first ones (src/scenes-148.js), which say when they come and who can have theirs: alarmDue, alarmBack, alarmStart.
//   To take them out: draw no alarm_two (drawAlarms).
// STATE WRITES: flags bad_bread, touchdown, spots, last_drill (what you ordered), the same with _end (what you did about it afterward), alarm_at;
//   integrity, supplies, cohesion; trust and affinity for the one person; one memory each.
// DEATH EXPOSURE: none. Nobody can die in these (as in "Everyone to their posts", Manraj, 2026-12-30).
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. Nobody else is named.
// THEIR OPINION OF YOU: OWN_OPINION in src/opinion-alarms.js, as for the first ones.
// CANON: new: mold on Amara's barley, and the night that everybody but Amara saw things; Jiro put in the numbers for the landing, to see them, and the
//   ship believed him; a child put her doll in Sela's crate, and there was a fever in that house; on Dawnbreak Vess shut the decks down every night to
//   save the air, and she has done it here in her sleep. None of it says what happened to Dawnbreak.
// IMAGE: REUSE corridor_in_mist.jpg, observation_bridge.jpg, form_on_airlock.jpg, corridor_half_dark.jpg (nobody in them), quiet_amara.jpg,
//   jiro_star_window.jpg, sela.jpg, vess.jpg. Wanted: see docs/STORY_BIBLE.md, or the pull request.
// CHRONOLOGY: as the first ones: a night after the vault order; some weeks later, or a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

livesAhead({ // scenes-139.js
  bad_bread: { cast: ["amara"], due: id => OWN_ALARMS.amara === "bad_bread" && alarmDue("amara", id) },
  touchdown: { cast: ["jiro"], due: id => OWN_ALARMS.jiro === "touchdown" && alarmDue("jiro", id) },
  spots: { cast: ["sela"], due: id => OWN_ALARMS.sela === "spots" && alarmDue("sela", id) },
  last_drill: { cast: ["vess"], due: id => OWN_ALARMS.vess === "last_drill" && alarmDue("vess", id) },
  bad_bread_after: { cast: ["amara"], due: id => OWN_ALARMS.amara === "bad_bread" && alarmBack("amara", id) },
  touchdown_after: { cast: ["jiro"], due: id => OWN_ALARMS.jiro === "touchdown" && alarmBack("jiro", id) },
  spots_after: { cast: ["sela"], due: id => OWN_ALARMS.sela === "spots" && alarmBack("sela", id) },
  last_drill_after: { cast: ["vess"], due: id => OWN_ALARMS.vess === "last_drill" && alarmBack("vess", id) }
});

registerScenes({

  // ═══ Amara ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.bad_bread | WRITES: bad_bread, alarm_at; integrity, supplies, cohesion by choice | DEATH: none | IMAGE: REUSE images/corridor_in_mist.jpg
  bad_bread: {
    image: "images/corridor_in_mist.jpg",
    onEnter: () => alarmStart("amara"),
    get text() {
      return `The corridor is breathing. You put a hand on the wall, and the wall moves over to make room.

"Don't sit down${isWary("amara") ? "" : ", love"}," says Amara. There are two of her. "It's my bread. There was mold on the barley, and I thought that I'd got it all. You've all eaten it. I gave mine away."

Somebody's at the aft lock, laughing. They think that it's the sea out there. They'll have it open in five minutes.${ownOpinionLine("amara")}`;
    },
    get choices() { return [
      { text: "Give Amara the command.", next: "lives_back", effects: { integrity: -3 }, requires: { integrity: { min: 13 }, ...willDo("amara") }, flag: { bad_bread: "handed" }, trust: { amara: 9 }, affinity: { amara: 3 }, remember: "There was mold in Amara's bread, and everybody was seeing things but her. You gave her the ship until morning.",
        reply: [{ who: "amara", text: `You give your key to one of her, and luckily it's the right one. She ties you all together with a rope, and walks you to the galley. Something aft burns out, and nobody's fit to go. "Never again," says Amara, in the morning.` }] },
      { text: "Get it out of us. Salt water, now.", next: "lives_back", effects: { supplies: -4 }, requires: { supplies: { min: 4 } }, flag: { bad_bread: "emptied" }, trust: { amara: 3 }, remember: "There was mold in Amara's bread, and everybody was seeing things but her. She got it out of you with salt water and a bucket.",
        reply: [{ who: "amara", text: `She starts at the aft lock, with a bucket, and she has no pity at all. Up comes the bread, and supper, and most of lunch. In an hour the walls have stopped. "That's all the salt gone," says Amara. "And the loaves."` }] },
      { text: "Lock everybody in where they are.", next: "lives_back", effects: { cohesion: -3 }, flag: { bad_bread: "locked" }, affinity: { amara: -2 }, trust: { amara: 2 }, remember: "There was mold in Amara's bread, and everybody was seeing things but her. You had her lock you all in until it was over.",
        reply: [{ who: "amara", text: `She shuts every hatch on the ship, and then yours. You spend nine hours in a cupboard with somebody who isn't there. In the morning people come out, and they don't look at each other. "You all begged me," says Amara.` }] },
      ...ownOpinionChoice("amara")
    ]; }
  },

  // PRE: LIVES_BEATS.bad_bread_after | WRITES: bad_bread_end by choice | DEATH: none | IMAGE: REUSE images/quiet_amara.jpg
  bad_bread_after: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!livesCast("bad_bread_after")) return "lives_back"; },
    get text() {
      return `Nobody has touched the bread for weeks. They tell Amara that they aren't hungry. They're very nice about it.

"${{ handed: `I'd the whole lot of you on a rope, and I got you home`, emptied: `The last thing that I gave you, I'd to get back with a bucket`, locked: `I can still hear you all knocking`, coffee: `That was the last of the coffee, so I can't save you twice` }[state.flags.bad_bread] || "I know what I did"}," says Amara.

There's a new loaf on the bench, with one slice gone.

"That was me. I ate it an hour ago, and I'm grand," she says. She isn't.`;
    },
    choices: [
      { text: "Eat a slice where they can see.", next: "lives_back", effects: { cohesion: 1 }, flag: { bad_bread_end: "slice" }, affinity: { amara: 8 }, trust: { amara: 5 }, remember: "Nobody would touch Amara's bread. You ate a slice of it in front of everybody.",
        reply: [{ who: "amara", text: `You eat it in the galley, standing up, with everybody watching your eyes. "Is the wall moving?" somebody asks. It isn't. Somebody else reaches for the knife. Amara says that she has to go and see to the beans.` }] },
      { text: "Check the barley with her.", next: "lives_back", flag: { bad_bread_end: "ears" }, trust: { amara: 9 }, affinity: { amara: 4 }, remember: "Amara couldn't trust her own eyes after the bread. You go through the barley with her now, one ear at a time.",
        reply: [{ who: "amara", text: `You look at every ear, and then she looks at yours. It takes all evening. You find one with a black tooth in it. "Oh, well done," says Amara. She burns it in a spoon, and the two of you watch it go.` }] },
      { text: "Burn the barley. Plant beans.", next: "lives_back", flag: { bad_bread_end: "beans" }, trust: { amara: 6 }, affinity: { amara: 5 }, remember: "After the bread, you and Amara burned that lot of barley, and you put in beans.",
        reply: [{ who: "amara", text: `It goes up with a smell like toast. Amara leans on the rake. "I feel lighter," she says. "Isn't that terrible?" By supper there are beans in, where the barley was. Nobody has ever seen anything after a bean.` }] }
    ]
  },

  // ═══ Jiro ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.touchdown | WRITES: touchdown, alarm_at; integrity, supplies, cohesion by choice | DEATH: none | IMAGE: REUSE images/observation_bridge.jpg
  touchdown: {
    image: "images/observation_bridge.jpg",
    onEnter: () => alarmStart("jiro"),
    get text() {
      return `WE HAVE ARRIVED, says the ship, on every deck. THANK YOU FOR FLYING WITH US.

You haven't arrived anywhere. There's nothing outside for weeks.

"That was me," says Jiro. "I put in the numbers for the day that we land. I wanted to see what they looked like. The ship believed them."

Somewhere aft, the first bolts let go. THE DOORS WILL OPEN IN SIX MINUTES, says the ship. PLEASE WEAR A COAT.${ownOpinionLine("jiro")}`;
    },
    get choices() { return [
      { text: "Have Jiro tell it the truth.", next: "lives_back", effects: { integrity: -3 }, requires: { integrity: { min: 13 }, ...willDo("jiro") }, flag: { touchdown: "truth" }, trust: { jiro: 8 }, affinity: { jiro: 4 }, remember: "Jiro put in the numbers for the landing, to see them, and the ship thought that it had arrived. You had him tell it where it really was.",
        reply: [{ who: "jiro", text: `Jiro reads it the real position, one figure at a time. ARE YOU SURE? it asks, after each of them. One door is open by a hand's width before it gives in. OH, says the ship. THEN WE WILL KEEP GOING.` }] },
      { text: "Switch the whole ship off.", next: "lives_back", effects: { supplies: -4 }, requires: { supplies: { min: 4 } }, flag: { touchdown: "off" }, trust: { jiro: -2 }, remember: "Jiro put in the numbers for the landing, to see them, and the ship thought that it had arrived. You switched it off until it forgot.",
        reply: [{ who: "jiro", text: `The lights go, and then the fans. You sit in the dark for an hour with your backs against a door. When the ship comes on again, it asks for the date. The cold store has thawed. "It's forgotten," says Jiro. "I haven't."` }] },
      { text: "Let it land. One door only.", next: "lives_back", effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { touchdown: "cargo" }, affinity: { jiro: 6 }, trust: { jiro: 2 }, remember: "Jiro put in the numbers for the landing, to see them, and the ship thought that it had arrived. You let it open one door, and then it asked you all back in.",
        reply: [{ who: "jiro", text: `You let it have the cargo bay. The doors open on the dark, and it plays a tune. HOW IS IT? asks the ship. "Cold," says Jiro, into the microphone. THEN PLEASE COME BACK IN, it says, and it shuts them.` }] },
      ...ownOpinionChoice("jiro")
    ]; }
  },

  // PRE: LIVES_BEATS.touchdown_after | WRITES: touchdown_end by choice | DEATH: none | IMAGE: REUSE images/jiro_star_window.jpg
  touchdown_after: {
    image: "images/jiro_star_window.jpg",
    onEnter: () => { if (!livesCast("touchdown_after")) return "lives_back"; },
    get text() {
      return `Jiro is at the window with a piece of paper. It's the numbers for the landing. He has kept them.

"${{ truth: `The ship asks me every evening whether I'm sure`, off: `I've asked the ship about it, and it doesn't remember`, cargo: `The ship still asks me about the weather`, guests: `The ship is still waiting for the others. It asks if they'll have luggage` }[state.flags.touchdown] || "The ship has never mentioned it"}," he says.

He folds the paper, and then he unfolds it again.

"I look at it every day," says Jiro. "I'd like to get there. I've not told anybody that. I give people the odds."`;
    },
    choices: [
      { text: "Pin it up by the galley.", next: "lives_back", effects: { cohesion: 1 }, flag: { touchdown_end: "pinned" }, affinity: { jiro: 7 }, trust: { jiro: 3 }, remember: "Jiro had kept the numbers for the landing, because he wants to get there. You pinned them up by the galley door.",
        reply: [{ who: "jiro", text: `You don't put up anything to say what it is. By supper somebody has asked him, and Jiro explains it for an hour. "They were interested," he tells you. He sounds as if there might have been a mistake.` }] },
      { text: "\"Tell me what you see in it.\"", next: "lives_back", flag: { touchdown_end: "seen" }, affinity: { jiro: 9 }, trust: { jiro: 3 }, remember: "Jiro wants to get there. You asked him what he sees when he looks at the numbers for the landing.",
        reply: [{ who: "jiro", text: `"Weight, first," says Jiro. "Then noise. Then somebody complaining about their feet." He turns the paper over. "I'd be the one complaining," he says. "I've thought about it a good deal."` }] },
      { text: "Lock it in your drawer till then.", next: "lives_back", flag: { touchdown_end: "receipt" }, trust: { jiro: 9 }, affinity: { jiro: 3 }, remember: "You're keeping the numbers for the landing in your drawer. Jiro has written out a receipt for them.",
        reply: [{ who: "jiro", text: `He watches you turn the key. "When do I get it back?" he asks. On the day, you tell him. Jiro takes out his pen, and he writes out a receipt, and he has you sign it. ONE LANDING, it says.` }] }
    ]
  },

  // ═══ Sela ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.spots | WRITES: spots, alarm_at; integrity, supplies by choice | DEATH: none | IMAGE: REUSE images/form_on_airlock.jpg
  spots: {
    image: "images/form_on_airlock.jpg",
    onEnter: () => alarmStart("sela"),
    get text() {
      return `There's a note on the door of the aft lock. I HAVE SPOTS, it says. PLEASE DO NOT COME IN. SELA.

She's on the other side of the glass in a blanket, and she's shaking.

"A child put her doll in my crate," says Sela. "I slept with it. There was a fever in that house, and I forgot. So I have shut the door. There is half an hour of air in here. I did not think of that until afterward."${ownOpinionLine("sela")}`;
    },
    get choices() { return [
      { text: "Go in, and nurse her yourself.", next: "lives_back", effects: { integrity: -3 }, requires: { integrity: { min: 13 }, ...willDo("sela") }, flag: { spots: "nursed" }, trust: { sela: 6 }, affinity: { sela: 8 }, remember: "Sela had a fever that came aboard in a doll, and she shut herself in the aft lock. You went in, and you nursed her.",
        reply: [{ who: "sela", text: `You take her to a cabin, and you have the door taped up behind you. It's four days. Out there the ship gets on badly without you. On the third night she sleeps. "You also have spots," says Sela, in the morning. She sounds pleased.` }] },
      { text: "Give her the last strong medicine.", next: "lives_back", effects: { supplies: -4 }, requires: { supplies: { min: 4 } }, flag: { spots: "dosed" }, trust: { sela: 5 }, affinity: { sela: 2 }, remember: "Sela had a fever that came aboard in a doll, and she shut herself in the aft lock. You gave her the last of the strong medicine.",
        reply: [{ who: "sela", text: `You open the air to her, and you put the box through on a tray. By morning the fever's down, and the box is empty. "That was for everybody," says Sela. "I did not ask for it." Then she says, "I am glad to have had it."` }] },
      { text: "Open it. Most of us have had it.", next: "lives_back", effects: { integrity: -4 }, requires: { integrity: { min: 14 } }, flag: { spots: "opened" }, affinity: { sela: 5 }, trust: { sela: 2 }, remember: "Sela had a fever that came aboard in a doll, and she shut herself in the aft lock. You opened the door, and it went round the ship.",
        reply: [{ who: "sela", text: `You're right about most of you. The rest are in bed for ten days, and nobody's fit for the hull, or wants any supper. "I have made a list," says Sela, "of everybody that I owe soup." It isn't a short list.` }] },
      ...ownOpinionChoice("sela")
    ]; }
  },

  // PRE: LIVES_BEATS.spots_after | WRITES: spots_end by choice | DEATH: none | IMAGE: REUSE images/sela.jpg
  spots_after: {
    image: "images/sela.jpg",
    onEnter: () => { if (!livesCast("spots_after")) return "lives_back"; },
    get text() {
      return `Sela is at the aft lock with the doll, in a sealed bag. She has been standing there for an hour.

"${{ nursed: `You had the spots from me, and you have not complained of it`, dosed: `You gave me the last of the medicine`, opened: `I have paid back all of the soup`, glass: `You sat outside my door for three nights` }[state.flags.spots] || "I am well now"}," says Sela. "This is the last of it."

The fever will be in the cloth for years. The doll has one button eye, and it's looking at you.

"It ought to go outside," she says. "The child told me that it does not like the dark."`;
    },
    choices: [
      { text: "Boil it. All day, if need be.", next: "lives_back", flag: { spots_end: "boiled" }, affinity: { sela: 9 }, trust: { sela: 3 }, remember: "The doll had a fever in it, and Sela couldn't put it outside. You boiled it all day, and she sewed its smile back on.",
        reply: [{ who: "sela", text: `It goes round in the big pot from breakfast until supper. Its hair comes off, and so does its smile. Sela sews on a new one, and it isn't very straight. "Now it looks as though it knows something," she says.` }] },
      { text: "Let it go, with a lamp on.", next: "lives_back", flag: { spots_end: "lamp" }, trust: { sela: 8 }, affinity: { sela: 4 }, remember: "The doll had a fever in it. Sela tied a lamp round its neck, and the two of you let it go.",
        reply: [{ who: "sela", text: `She ties a small lamp round its neck, and you open the outer door together. You can see it for a long time. "It will not be dark for it until Thursday," says Sela. She has worked it out from the battery.` }] },
      { text: "Seal it in glass. Keep it.", next: "lives_back", flag: { spots_end: "glass" }, affinity: { sela: 6 }, trust: { sela: 6 }, remember: "The doll had a fever in it. Sela keeps it in a sealed glass jar, where it can see the room.",
        reply: [{ who: "sela", text: `It sits on a shelf in a big jar, with the lid sealed down. Every morning Sela turns it round, so that it can see the room. "It did nothing wrong," she says. "It only carried something. As I did."` }] }
    ]
  },

  // ═══ Vess ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.last_drill | WRITES: last_drill, alarm_at; integrity, supplies, cohesion by choice | DEATH: none | IMAGE: REUSE images/corridor_half_dark.jpg
  last_drill: {
    image: "images/corridor_half_dark.jpg",
    onEnter: () => alarmStart("vess"),
    get text() {
      return `The lights go out on deck six. The air stops, and the door shuts.

Vess is at the board in her bare feet. Her eyes are open, and she's fast asleep.

"Deck six, nobody," she says. "Shut down. Deck five, nobody."

She did this on Dawnbreak every night for six years, to save the air. Here there are people asleep on deck two. She'll be there in five minutes, and she won't let go of the board.${ownOpinionLine("vess")}`;
    },
    get choices() { return [
      { text: "Answer her, deck by deck.", next: "lives_back", effects: { integrity: -3 }, requires: { integrity: { min: 13 }, ...willDo("vess") }, flag: { last_drill: "answered" }, trust: { vess: 5 }, affinity: { vess: 8 }, remember: "Vess was shutting the ship down in her sleep, as she did on Dawnbreak. You told her that there was somebody on every deck.",
        reply: [{ who: "vess", text: `"Deck four," says Vess. "Nobody." "Somebody," you say. Her hand stops. Two decks have frozen by now, but you say it for each of them, and she opens them again. At the last one she's crying. She doesn't wake up.` }] },
      { text: "Cut the power to her board.", next: "lives_back", effects: { supplies: -4 }, requires: { supplies: { min: 4 } }, flag: { last_drill: "cut" }, trust: { vess: 4 }, remember: "Vess was shutting the ship down in her sleep, as she did on Dawnbreak. You cut the power to the board, and the freezers went with it.",
        reply: [{ who: "vess", text: `The board goes dead, and so do the freezers. Vess wakes up with her hands on nothing. "Log," she says, and she looks at the doors. "How many did I shut?" Two, you tell her. She's already running to open them.` }] },
      { text: "Ring the bell. Get everybody out.", next: "lives_back", effects: { integrity: -4, cohesion: -1 }, requires: { integrity: { min: 14 } }, flag: { last_drill: "rung" }, trust: { vess: -2 }, affinity: { vess: 3 }, remember: "Vess was shutting the ship down in her sleep, as she did on Dawnbreak. You rang the bell, and she woke up with everybody looking at her.",
        reply: [{ who: "vess", text: `They come out at a run, and they bend two doors open with a bar. Those won't ever shut properly again. Vess wakes up in the middle of it, with everybody looking at her. "Was that me?" she says.` }] },
      ...ownOpinionChoice("vess")
    ]; }
  },

  // PRE: LIVES_BEATS.last_drill_after | WRITES: last_drill_end by choice | DEATH: none | IMAGE: REUSE images/vess.jpg
  last_drill_after: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("last_drill_after")) return "lives_back"; },
    get text() {
      return `Vess has tied her ankle to her bunk with string. There's a bell on the other end of it.

"That's in case I get up," she says. She has hardly slept for weeks. "${{ answered: `You told me there was somebody on every deck. I don't remember it. I dreamed it`, cut: `If you hadn't cut the power, I'd have got as far as the berths`, rung: `They all say that it's fine, and they've all moved their beds nearer the door`, mother: `You won't tell me what you said to me. It worked, so I'd like to know` }[state.flags.last_drill] || "I know who was on deck two"}."

"I count you all when I'm awake," says Vess. "I thought that the rest of me had heard." She pulls the string, and the bell rings.`;
    },
    get choices() { return [
      { text: "Take the string off. Sleep outside.", next: "lives_back", flag: { last_drill_end: "doorway" }, affinity: { vess: 9 }, trust: { vess: 3 }, remember: "Vess was afraid of walking in her sleep. You slept across her door, and she fell over you.",
        reply: [{ who: "vess", text: `You put your mattress across her door. At ten past three somebody falls over you. "Deck two," says Vess, in the dark, wide awake. "One person, in the way." You can hear her laughing all the way back to bed.` }] },
      { text: "Move her bunk in with the rest.", next: "lives_back", effects: { cohesion: 2 }, flag: { last_drill_end: "middle" }, affinity: { vess: 4 }, trust: { vess: 6 }, remember: "Vess was afraid of walking in her sleep. She sleeps where she can hear other people breathing now.",
        reply: [{ who: "vess", text: visibleLivingCrewCount() > 2 ? `She gets the one in the middle of the row, with somebody breathing on each side. "It's VERY loud," says Vess in the morning. She has slept for nine hours. "I counted you in my sleep, and I got it right."`
          : `There's only one other bunk with anybody in it, and hers goes next to that. "It's VERY loud," says Vess in the morning. She has slept for nine hours. "I counted in my sleep, and I got it right."` }] },
      { text: "Paint PEOPLE on every door.", next: "lives_back", flag: { last_drill_end: "signs" }, trust: { vess: 9 }, affinity: { vess: 4 }, remember: "Vess was afraid of walking in her sleep. You painted PEOPLE on every door, at the height of her eyes.",
        reply: [{ who: "vess", text: `You do it together, in big white letters, at the height of her eyes. That night she gets up again. In the morning you find her asleep on the floor outside deck two, and every door on the ship is open.` }] }
    ]; }
  }
});
