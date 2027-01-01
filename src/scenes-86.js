// Sunsplitter — scenes-86.js
// SUN-CREW-LIVES-04 (L-069): Amara and Vess, Tomas and Jiro, and a club. The group declaration is in scenes-85.js.
// Strict scene shape only: text | choices | onEnter | image
// IMAGE: REUSE vess.jpg, quiet_amara.jpg, corridor_variant_2.jpg, jiro.jpg, tomas.jpg.
//   Wanted: Tomas asleep in a blanket in the corridor against a closed hatch, with Jiro's face low down in the gap;
//   three people on upturned crates round one lamp in the outer lock; Vess at attention with a card in Amara's writing.

Object.assign(LIVES_BEATS, {
  phrases: { cast: ["amara", "vess"], due: id => CALL_SCENES.includes(id) && livesHas("phrases") && isRecovered("vess") && !state.flags.phrases },
  phrases_late: { cast: ["amara", "vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.phrases && !state.flags.phrases_end },
  phrases_left: { cast: ["amara"], due: id => LATE_WATCH.includes(id) && !!state.flags.phrases && !state.flags.phrases_end && !isAlive("vess") },
  sill: { cast: ["tomas", "jiro"], due: id => ["vess_signal", ...CALL_SCENES].includes(id) && livesHas("sill") && isRecovered("tomas") && isRecovered("jiro") && !state.flags.sill },
  sill_late: { cast: ["tomas", "jiro"], due: id => LATE_WATCH.includes(id) && !!state.flags.sill && !state.flags.sill_end },
  sill_left: { cast: [], due: id => LATE_WATCH.includes(id) && !!state.flags.sill && !state.flags.sill_end && !!sillLeft() },
  minutes: { cast: ["vess"], due: id => CALL_SCENES.includes(id) && livesHas("minutes") && isRecovered("vess") && clubMembers().some(isAlive) && !state.flags.minutes },
  minutes_late: { cast: ["vess"], due: id => LATE_WATCH.includes(id) && !!state.flags.minutes && !state.flags.minutes_end }
});

// Whichever of Tomas and Jiro is left, when the other has died.
function sillLeft() {
  const left = ["tomas", "jiro"].filter(isAlive);
  return left.length === 1 ? left[0] : null;
}
// The club, besides Vess: the men who were brought back.
function clubMembers() { return ["tomas", "jiro"].filter(isRecovered); }
// The ones who were at the first meeting and have died since. A save from before minutes_with counts everybody.
function clubGone() { return (state.flags.minutes_with ? state.flags.minutes_with.split("_") : clubMembers()).filter(who => !isAlive(who)); }

// ─── The endings. Text only. ───

function livesPhrasesEnding() {
  const f = state.flags;
  if (!f.phrases || !isAlive("amara")) return "";
  if (isAlive("vess")) return {
    pipe: `Last thing at night there are eleven short messages on the pipes. They're all about jam.`,
    outed: `Vess greets you every morning at the top of her voice, in the words that Amara taught her. She knows exactly what she's saying.`,
    lesson: `You know eleven ways to say good morning now. You couldn't use any of them in front of a child.`
  }[f.phrases_end] || "";
  return {
    said: `Every night Amara goes to the relay bay hatch and tells it to feck off. Then she waits a moment, and turns out the light.`,
    card: `There is a card in the back of the ship's log, in two different hands. It is filed under PROTOCOL.`,
    spread: `Last thing at night somebody taps on the pipes. It says that Amara steals the jam. She does it herself.`
  }[f.phrases_end] || "";
}

function livesSillEnding() {
  const f = state.flags, tomas = isAlive("tomas"), jiro = isAlive("jiro");
  if (!f.sill) return "";
  if (tomas && jiro) return {
    open: `There is a berth on this ship with no door. Two men sleep on either side of where it was. They argue about the draft.`,
    talk: f.turn_cost !== "room" && `Tomas and Jiro sleep on either side of one door. At eleven every night Tomas says, "Four centimeters," and Jiro says, "Confirmed."`,
    three: `There is a dent in the deck outside Jiro's door, where people sit. There's room for three.`
  }[f.sill_end] || "";
  if (jiro) return {
    kept: `Jiro steps over a piece of empty deck every morning. It's one meter eighty-four long.`,
    lay: `Jiro's report about the obstruction ${f.sill === "closed" ? `is open again` : `has never been closed`}. He has changed the word "obstruction" to "Tomas".`,
    shut: `Jiro's bunk is back against the far wall. He turns over every forty minutes. He listens, and then he goes back to sleep.`
  }[f.sill_end] || "";
  if (tomas) return {
    kept: `There is a bunk pushed up against the inside of a door. Nobody is allowed to straighten it.`,
    lay: `Tomas sleeps in Jiro's bunk now, up against the door. Now and then he knocks on it, from the inside, in fours.`,
    shut: `Tomas sleeps in his own berth. He gets up every forty minutes and turns over, on the minute.`
  }[f.sill_end] || "";
  return "";
}

function livesMinutesEnding() {
  const f = state.flags;
  if (!f.minutes || !isAlive("vess")) return "";
  return {
    rota: `If you wake at three, there's always somebody going past your door. They drop something. They say sorry. It's a different person every night.`,
    served: `Some of you can't sleep when it's too quiet. On Wednesdays it's your turn to go past the doors at three, and drop a spoon.`,
    off: `You told the club to leave you off the rota. Every night at three, somebody drops a spoon outside your door.`,
    quorum: `The club meets on Thursdays, in the ${f.minutes === "moved" ? "galley" : "outer lock"}. There are two members. One of them is only there because of a technicality.`,
    read: `The club's minutes are kept with the ship's log. Vess reads out the apologies for absence first, and she takes her time.`,
    galley: `The club meets in the galley now. Everybody comes. Nobody has been asked if they qualify.`
  }[f.minutes_end] || "";
}

registerScenes({

  // ═══ Amara and Vess ═══════════════════════════════════════════════

  // PRE: Vess aboard, Amara living, before one of the calls | WRITES: phrases by choice | DEATH: none
  // IMAGE: REUSE images/vess.jpg
  phrases: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("phrases")) return "lives_back"; },
    text: () => `Vess stands up when you come onto the bridge. She puts her heels together.

"Good morning, Commander," she says. "Would you ever feck off."

She says it very pleasantly. She waits.

"Say again?" you say.

"Would you ever feck off," says Vess. "It's a greeting. I was out of practice with greetings, so I requested support. Amara gave me a card." She has it in her top pocket. It's in green ink. She reads it to you, with her finger under the words. "Good morning: would you ever feck off. Thank you: you're some gobshite. To a superior: the state of you. There are eleven. I'm learning two a day."

You ask her how it's going.

"Very well," says Vess. "People are pleased to see me. ${isAlive("lena") ? `I used number four on Lena, and she had to hold on to the wall.` : `People laugh. They come back later, to hear another one.`}${isAlive("elias") ? ` I said number seven to Elias. He looked at me for five seconds. Then he said it back.` : ``}" She does up the pocket. "On Dawnbreak I only had 'Received,' and I had to say it to myself. This is much better."

Behind her, on the other side of the hatch glass, is Amara. She has both hands over her mouth, and there are tears running down over them. She shakes her head at you. Then she puts her palms together and begs.`,
    choices: [
      { text: "\"The state of you, Vess.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { phrases: "played" }, affinity: { vess: 3, amara: 3 },
        reply: [{ who: "vess", text: `Vess lights up all the way to the ears. "That one's for a superior," she tells you kindly. "But thank you. You're some gobshite, Commander."` }, `On the other side of the glass Amara slides slowly down out of sight.`] },
      { text: "\"Amara. Come in here and tell her what they mean.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { phrases: "told" }, trust: { vess: 4, amara: -2 },
        reply: [{ who: "amara", text: `Amara tells her, all eleven, with her eyes on the deck. It takes a while. One of them needs a diagram.` }, { who: "vess", text: `Vess hears it out. She gets out a pencil and makes a small correction to number nine. "Understood," she says. "I'll need to apologize to the pump."` }] },
      { text: "\"Hand over the card. You're an officer on watch.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { phrases: "stopped" }, trust: { vess: -4, amara: -4 },
        reply: [{ who: "vess", text: `She unbuttons the pocket and gives it to you. She isn't angry. "Acknowledged," says Vess. "They smiled, though. I hadn't got anything else that did that."` }] }
    ]
  },

  // PRE: phrases, both living, late | WRITES: phrases_end by choice | DEATH: none
  // Vess has known all along. IMAGE: REUSE images/quiet_amara.jpg
  phrases_late: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!livesCast("phrases_late")) return "lives_back"; },
    text: () => `${{
      played: `The greetings have got out. People say them at breakfast.`,
      told: `Vess forgave Amara for the greetings. She did it straight away, and in writing.`,
      stopped: `You took the card away, and for a week nobody got a word out of Vess but "Acknowledged". Amara couldn't stand it. She went and said sorry.`
    }[state.flags.phrases] || `Vess and Amara have made it up.`} And Vess has offered to teach her something in return: how to say good night in hull code, the way that they said it on Dawnbreak.

So for eleven nights Amara has gone round the ship with a spanner, at lights out, and tapped it on every pipe. Her eyes fill up when she does it. She says it makes her feel that they're all still there, somehow, the poor souls.

You did code, once. Tonight you're lying in the dark, and you follow it through${state.flags.request === "denied" && state.flags.request_end ? "" : " for the first time"}.

I STEAL THE JAM.

You lie there. It comes round again, slowly, with great feeling.

I STEAL THE JAM. I STEAL THE JAM. AMARA.

You find Vess in the relay bay. She is sitting up very straight, with her hands folded, and she is looking directly ahead of her.

"I looked up 'feck' on the first day," says Vess. "By lunch. It's in the ship's dictionary." Her mouth has started to go at one corner, and she's fighting it. "I knew all of them. I went on saying them because people smiled. I didn't want it to stop." She gets the corner under control. "She'd gone to so much trouble. I thought that I should go to some."

There is a tap on the pipe over her head. It wishes you both a good night, and mentions the jam.`,
    choices: [
      { text: "Pick up a wrench. Tap back: WE KNOW.", next: "lives_back", effects: { cohesion: 4 }, flag: { phrases_end: "pipe" }, affinity: { amara: 3, vess: 3 },
        reply: [`There is a silence. Then there are feet, coming from a long way off, and getting faster.`, { who: "amara", text: `"What do you know?" says Amara, in the hatch, with the spanner. Vess tells her. Amara looks at her for some time. "You're some gobshite," she says, and she has to sit down.` }] },
      { text: "\"Tell her, Vess. In the morning. In front of everybody.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { phrases_end: "outed" }, trust: { vess: 5 },
        reply: [{ who: "vess", text: `"Commander," says Vess at breakfast, on her feet, at attention, "would you ever feck off. Amara, the pipes say that you steal the jam. I have known what everything means since the first day. That's all. Thank you."` }, { who: "amara", text: `It's the only time you've ever seen Amara with nothing to say. She has jam on her sleeve.` }] },
      { text: "\"I only ever learned the two. Teach me number nine.\"", next: "lives_back", effects: { cohesion: 2, integrity: 1 }, flag: { phrases_end: "lesson" }, affinity: { vess: 4 },
        reply: [{ who: "vess", text: `She teaches you number nine. She corrects your vowels. "No," says Vess. "You've got to sound as if you're very fond of them."` }] }
    ]
  },

  // PRE: phrases, Vess dead, Amara living, late | WRITES: phrases_end by choice | DEATH: none
  // Vess is quoted only from her own notebook. IMAGE: REUSE images/quiet_amara.jpg
  phrases_left: {
    image: "images/quiet_amara.jpg",
    onEnter: () => { if (!livesCast("phrases_left") || isAlive("vess")) return "lives_back"; },
    text: () => `Amara is sitting in the relay bay, in Vess's chair. She has a notebook open on her knee, and she's making a noise. You think that she's crying, and then you think that she isn't, and then you see that it's both.

${state.promises.amara === "broken" ? `"I'm still not speaking to you," she says. "But I've nobody else to show."` : `"Come here to me," she says. "Come and look what she's done."`}

It's in square capitals. It has been ruled into columns.

OPERATION: JAM. TARGET: AMARA. REASON: SHE WENT TO SO MUCH TROUBLE.

There are nine stages. Stage one is to forgive her. Stage two is to offer to teach her how to say good night in hull code. Stage three is what the code will really say. It's I STEAL THE JAM.

Amara turns back a page, to the front. There is a list there of eleven greetings, copied out neatly, and next to each of them Vess has put what it means. The date at the top is her first day aboard. ${{
      played: `Under it she has written: DO NOT TELL AMARA. COMMANDER KNOWS AND SAID ONE BACK. IT IS THE BEST THING HERE.`,
      told: `Under it she has written: AMARA EXPLAINED ALL ELEVEN TODAY. LOOKED SURPRISED FOR HER. MUST PRACTICE SURPRISED.`,
      stopped: `Under it she has written: CARD TAKEN BY COMMANDER. NO IMPACT. KNOW THEM BY HEART.`
    }[state.flags.phrases] || `Under it she has written: DO NOT TELL AMARA.`}

"She knew," says Amara. "By lunch on the first day. There was me behind the glass with my fist in my mouth, thinking I was the funniest woman in space." She wipes her face with the end of her sleeve. "She'd got as far as stage one," she says. "She forgave me on Thursday. ${state.flags.phrases === "played" ? "I asked her what for, and she said that it would come to me." : "I thought it was a bit sudden."}"`,
    choices: [
      { text: "\"The state of you, Amara.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { phrases_end: "said" }, affinity: { amara: 4 },
        reply: [{ who: "amara", text: `"Would you ever feck off," says Amara. It takes her two goes. She looks round at the console as she says it, to see how it has gone down.` }] },
      { text: "\"Write the twelfth one under it. Then it goes in the log.\"", next: "lives_back", effects: { integrity: 1, cohesion: 1 }, flag: { phrases_end: "card" }, trust: { amara: 5 },
        reply: [{ who: "amara", text: `She thinks for a long time about the twelfth one. She writes it very small, and puts her hand over it so that you can't see. "That's between ourselves," says Amara. She means her and the notebook.` }] },
      { text: "Give Amara the spanner. \"Stage two.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { phrases_end: "spread" }, affinity: { amara: 3 },
        reply: [`It takes her an hour to learn it off the page. At lights out she goes round the whole ship.`, { who: "amara", text: `I STEAL THE JAM, say the pipes, slowly, with a great many mistakes. When you come past she's sitting on the deck with her cheek against the metal. "Go on," Amara is telling it. "Stage four, you brat. What's stage four?"` }] }
    ]
  },

  // ═══ Tomas and Jiro ═══════════════════════════════════════════════

  // PRE: both aboard and living | WRITES: sill by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  sill: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!livesCast("sill")) return "lives_back"; },
    text: () => `Jiro has reported an obstruction. He has done it in writing.

OBSTRUCTION, EXTERNAL, AT MY HATCH. LENGTH 1.84 METERS. PRESENT 23:00 TO 05:00, NINE NIGHTS RUNNING. WARM. BREATHES.

So at half past eleven you go and look. It's Tomas. He's lying on the deck in a blanket, with his back up against Jiro's door. He opens one eye.

"It's a corridor," says Tomas. "I'm allowed."

${state.flags.pair_grudge ? `You tell him you'd heard that the two of them had settled it.

"We have," says Tomas. "We're settled. We still don't chat."` : `You tell him you'd heard that he wasn't speaking to Jiro, on account of Rourke.

"I'm not speaking to him now," says Tomas. "I'm asleep."`}

He shuts the eye. After a while he goes on, without opening it.

"There was a door on the annex. I used to lie up against that. I knew there was nobody on the other side, because I'd have heard them." He pulls the blanket up. "I can hear him. He turns over every forty minutes, on the minute. I can't get off without it. I could have picked anybody's door. But I was angry with him, and it turned out that's a kind of company."

Behind his head the door slides open by the width of a hand. There's a face in the gap. It's sideways, and it's a good deal nearer to the floor than it ought to be. Jiro's bunk belongs against the far wall. It's right up against the door.

"Is it still there?" says Jiro.

"Yes," you tell him.

"I see," says Jiro. He looks at the back of Tomas's head. "It isn't urgent."

The door closes, very quietly.`,
    choices: [
      { text: "Close the report. Write: \"Leave where it is.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { sill: "closed" }, affinity: { tomas: 2, jiro: 2 },
        reply: [{ who: "jiro", text: `Jiro sends it back in the morning with one correction. After "obstruction" he has added, "load-bearing".` }] },
      { text: "\"Tomas. Knock, and go in.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { sill: "knock" }, trust: { tomas: 2, jiro: 2 },
        reply: [{ who: "tomas", text: `He goes in, with his blanket. They lie there all night at opposite ends of the cabin, being polite. Neither of them sleeps at all. The next night Tomas is back in the corridor.\n\nTomas: It was too close. I couldn't hear him for breathing.` }] },
      { text: "\"It has to be kept clear. Go to your own berth.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { sill: "berth" }, trust: { tomas: -3, jiro: -3 },
        reply: [{ who: "jiro", text: `There's another report on your desk in the morning. The time on it is ten past four. OBSTRUCTION REMOVED, it says. REQUEST ITS RETURN.` }] }
    ]
  },

  // PRE: sill, both living, late | WRITES: sill_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  sill_late: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!livesCast("sill_late")) return "lives_back"; },
    text: () => `At ten to three the power dips, and Jiro's door locks itself, with Jiro inside.

It would be nothing, on another door. The lights in there are out. The fan has stopped. It's a small, dark place with a hatch that won't open, and he has already done nineteen days in one of those.

You can hear him from the end of the corridor. He isn't shouting. He's reading out numbers, very fast, and none of them are the right ones.

${state.flags.sill === "berth" ? `You ordered Tomas off this piece of deck. He's here before you all the same, in his socks.` : `Tomas got there first. He only had to turn over.`} He has both hands flat against the door, and his forehead between them.

"I'm here," says Tomas. "I'm on the other side. I'm not going anywhere."

The numbers stop.

"State your position," says Jiro. His voice is much too high.

Tomas: I'm at the door.

Jiro: That's not a position.

Tomas thinks. He looks at the edge of the frame, where you can see how thick the door is.

"Four centimeters," says Tomas.

There is a long breath on the other side.

"What's the error?" says Jiro.

"There isn't one," says Tomas. "I've got my hand on it."

${isAlive("mira") ? `Mira is on her way, with the crank. She says twenty minutes.` : visibleLivingCrewCount() > 2 ? `There's a crank for these doors. It's four decks down. Somebody has gone for it.` : `The lock has a clock of its own. It says twenty minutes.`}`,
    choices: [
      { text: "Get a bar in the frame. \"Stand back, Jiro.\"", next: "lives_back", effects: { integrity: -3, cohesion: 3 }, flag: { sill_end: "open" }, affinity: { jiro: 3, tomas: 3 },
        get reply() { return [`It takes both of you, and it ruins the door. It goes over with a noise that ${visibleLivingCrewCount() > 2 ? "wakes the ship" : "you can feel in the deck"}.`, { who: "jiro", text: `Jiro is standing there in his shorts, with a pencil. He looks at Tomas. "Zero," says Jiro. Then he holds on to him by both ears, for some time, as if he were a thing that might float off.` }]; } },
      { text: "Let Tomas talk. Hold the light for him.", next: "lives_back", effects: { cohesion: 2 }, flag: { sill_end: "talk" }, trust: { tomas: 5, jiro: 3 },
        reply: [{ who: "tomas", text: `He tells Jiro about the annex. He has never told anybody all of it. He starts with the door. When it opens, twenty minutes later, he hasn't finished, and Jiro says, "Go on," and sits down on the sill.` }] },
      { text: "Sit down against the door as well. \"Two of us, Jiro.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { sill_end: "three" }, affinity: { jiro: 3, tomas: 2 },
        reply: [{ who: "jiro", text: `"Position?" says the door. "Four centimeters," you say. There's some scratching. "Then I can take a fix," says Jiro. His voice has come down. "You need two for a fix. You're both a little to the left of where you think you are."` }] }
    ]
  },

  // PRE: sill, one of them dead, late | WRITES: sill_end by choice | DEATH: none
  // Two versions, by who is left. IMAGE: REUSE images/jiro.jpg or images/tomas.jpg
  sill_left: {
    get image() { return isAlive("jiro") ? "images/jiro.jpg" : "images/tomas.jpg"; },
    onEnter: () => { if (!sillLeft()) return "lives_back"; },
    text: () => isAlive("jiro")
      ? `Jiro has come to amend a report.${state.flags.sill === "closed" ? ` It's one that you closed.` : ``}

"It's the obstruction," he says. ${state.flags.sill === "closed" ? `"I've had to open it again." ` : ``}He puts the sheet down on your desk, and lines it up. "I open it at 23:00 every night, and I close it at 05:00. I've got it down as absent, every night since. It isn't accurate." He takes out his pencil. "An obstruction is a thing that stops you getting out. I can get out. I open the door, and I can walk straight out."

You wait.

"I don't," says Jiro. "I step over it. I did it this morning. I had a cup in each hand. It's one meter eighty-four long and there's nothing there, and I stepped over it, and I didn't spill any." He looks down at the sheet. "I brought two cups," he says. "I've only just noticed that."

${state.flags.pair_grudge ? `"We'd settled it," says Jiro. "Everybody says how good it is that we settled it. We settled it by not saying anything. I'd got as far as the first sentence of something. I was going to say it through the door."` : `"He never forgave me," says Jiro. "I'd like that to be in the record. He came every night, and he never forgave me. I found it very restful. I don't know how to log it."`}`
      : `Tomas is lying in the corridor, with his blanket, against Jiro's door. It's four in the afternoon. The door is open, and there's nobody on the other side of it.

"Look at this," he says.

There are marks on the deck inside the cabin. The bunk ought to be against the far wall. Somebody has moved it toward the door, a little at a time, and each time he has ruled a line where the leg was, in pencil, with the date.

"Eleven centimeters," says Tomas. "Every night. He's measured it. He'd got right up to the door." He puts his hand on the end of the bunk, and then on the place where his own back goes. They're about as far apart as the pages of a book. "I was that close. I was lying there being angry with him, and he was that close, and he'd measured it."

He looks up at you.

"You knew," says Tomas. "You saw him, that night, when he stuck his head out. You saw where his bed was."

You did. You didn't say so.`,
    get choices() {
      const jiro = isAlive("jiro");
      return [
        { text: jiro ? "\"Keep stepping over it.\"" : "\"I thought he'd tell you himself.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { sill_end: "kept" }, affinity: jiro ? { jiro: 4 } : { tomas: 3 },
          reply: [jiro ? { who: "jiro", text: `"Is that an order?" says Jiro. You tell him that it can be. He writes it down. "Thank you," he says. "I was going to do it in any case. I prefer to have it in writing."` }
            : { who: "tomas", text: `"He was working up to it," says Tomas. "Eleven centimeters at a time." He starts to laugh, and it goes wrong halfway, and he puts the blanket over his face until it's finished.` }] },
        { text: jiro ? "\"Leave it open. Change the word.\"" : "\"Get off the deck, Tomas. Have the bunk.\"", next: "lives_back", effects: { cohesion: 1, integrity: 1 }, flag: { sill_end: "lay" }, trust: jiro ? { jiro: 5 } : { tomas: 4 },
          reply: [jiro ? { who: "jiro", text: `He looks at the word for a long time. He rubs it out, and he blows the dust off the page. Then he writes in the right one. It fits the space exactly. "Tomas," Jiro reads, "absent." He nods. "That's accurate."` }
            : { who: "tomas", text: `He gets onto it carefully, a bit at a time. It's too short for him. He turns on his side, with his back to the door. "He's worn a dip in it," says Tomas. "It's in the wrong place." He stays where he is.` }] },
        { text: jiro ? "\"Close the report, Jiro. Put your bunk back.\"" : "Help him move the bunk back to the wall.", next: "lives_back", effects: { integrity: 2 }, flag: { sill_end: "shut" },
          reply: [jiro ? { who: "jiro", text: `"Yes," says Jiro. He signs it. It takes him nine nights to put the bunk back. He does it eleven centimeters at a time.` }
            : { who: "tomas", text: `It weighs nothing. You do it in one go, and it only takes a minute. Tomas won't let you rub out the lines.` }] }
      ];
    }
  },

  // ═══ The club ═════════════════════════════════════════════════════

  // PRE: Vess aboard, and Tomas or Jiro living and brought back, before one of the calls | WRITES: minutes by choice
  // DEATH: none | IMAGE: REUSE images/vess.jpg
  minutes: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("minutes") || !clubMembers().some(isAlive)) return "lives_back"; },
    text: () => {
      const who = clubMembers().filter(isAlive), tomas = who.includes("tomas"), jiro = who.includes("jiro");
      let t = `The outer lock is shut, and there's a sheet of paper stuck to it. MEETING IN PROGRESS. You knock. It opens by about the width of a hand, and Vess looks out.

"Members only," says Vess.

Past her shoulder you can see a lamp on the deck, with some crates round it. ${tomas && jiro ? `Tomas is on one of them, and Jiro is on another. They're not doing anything.` : `${tomas ? "Tomas" : "Jiro"} is sitting on one of them. He isn't doing anything.`} ${tomas && jiro ? "They look" : "He looks"} very comfortable.

You ask her what it's a club for.

"People who've been by themselves," says Vess. "You need seven days to get in. We voted on it."\n\n`;
      if (jiro) t += `"Nineteen," says Jiro, from his crate.\n\n`;
      if (tomas) t += `"I lost count," says Tomas. "${jiro ? "They" : "Vess"} let me in on the seeds."\n\n`;
      t += `"I'm in the chair," says Vess. "I've got two thousand one hundred and ninety-one." She has a notebook. She turns it round so that you can see the agenda.

1. NOISES THAT TURNED OUT TO BE NOBODY.
2. WHAT YOU SAID TO THE WALL.
3. PEOPLE WHO ASK IF YOU'RE ALL RIGHT. (Carried over.)

"Mostly we just sit here," says Vess. "It's quiet, and there's somebody in it. You can't get that anywhere else on the ship." She looks you over, and she isn't being rude. She has a form to fill in. "Have you ever been by yourself, Commander? Seven days, consecutive?"`;
      return t;
    },
    get choices() { const minutes_with = clubMembers().filter(isAlive).join("_"); return [
      { text: "\"No. I'll leave you to it.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { minutes: "left", minutes_with }, trust: { vess: 4 },
        reply: [{ who: "vess", text: `"That's the right answer," says Vess. "Most people say that we're all alone, really. We've got a stamp for that." She shows you the stamp. It says NO. The door closes, and just before it does she says, "Thank you for knocking."` }] },
      { text: "\"Most nights. At about three.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { minutes: "joined", minutes_with }, affinity: { vess: 4 },
        get reply() { return [{ who: "vess", text: `"That isn't consecutive," says Vess. She looks round at ${clubMembers().filter(isAlive).length > 1 ? "the others" : crewFirstName(clubMembers().find(isAlive))}, and then the door closes, and you stand there in the corridor for four minutes while they vote on you.` }, `It opens again. There's a crate. Nobody asks if you're all right. You hadn't known how tired you were of being asked.`]; } },
      { text: "\"That's an airlock, Vess. Hold it in the galley.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { minutes: "moved", minutes_with }, trust: { vess: -3 },
        reply: [{ who: "vess", text: `"Acknowledged," says Vess. On Thursday there's a table in the galley where nobody says anything. People keep going over to ask if they're all right.` }] }
    ]; }
  },

  // PRE: minutes, Vess living, late | WRITES: minutes_end by choice | DEATH: none
  // Two versions: the club has somebody left in it besides her, or it hasn't. IMAGE: REUSE images/vess.jpg
  minutes_late: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("minutes_late")) return "lives_back"; },
    text: () => {
      const here = clubMembers().filter(isAlive), gone = clubGone().map(crewFirstName), f = state.flags;
      if (!here.length) return `${f.minutes === "moved" ? `It's Thursday. The paper is up on the end table in the galley, where you sent them. MEETING IN PROGRESS.

The lamp is on. There are the chairs, in a ring, and Vess is on one of them, with the notebook on her knee. She's by herself.${livesOthers("vess").length > 1 ? " People go round her with their cups, on tiptoe." : livesOthers("vess").length ? ` ${crewFirstName(livesOthers("vess")[0])} goes round her with a cup, on tiptoe.` : ""}` : `It's Thursday. The paper is up on the outer lock. MEETING IN PROGRESS.

${f.minutes === "joined" ? `You're late. She has left it off the latch for you.` : `You knock, and nobody comes, so you open it.`} The lamp is on. There are the crates, in a ring, and Vess is on one of them, with the notebook on her knee. She's by herself.`}

"Apologies for absence," says Vess. She reads out ${gone.length > 1 ? `two names` : `one name`}. She doesn't look up. "${f.minutes === "joined" ? `It needs three for a quorum. It's in the rules. So even with you it isn't a meeting.` : `It needs two for a quorum. It's in the rules. So this isn't a meeting.`} I'm just sitting here." She turns over a page. "I've been not having a meeting for some time."

It's very quiet. It's the kind that has nobody in it.

"I was good at this," says Vess. "I did two thousand one hundred and ninety-one days. I thought that I'd be able to go back to it. I thought it would be like riding a—" She stops. "I never had one of those," she says. "It's just what people say. I've lost the knack, Commander. I've only been out of it for a few weeks, and I can't do it anymore."`;
      return `At three in the morning, somebody drops a spoon outside your door.

It's the fourth time this week. You've got used to it. You're usually awake. There's a clatter, and a voice says sorry, and there are feet going away. It's oddly easy to get to sleep afterward.

Tonight you open the door. It's Vess. She has the spoon in one hand and a notebook in the other, and she has the look of somebody who has been caught signaling.

"Motion four," says Vess, after a moment. "It was carried unanimously." She holds out the notebook.

THAT NOBODY ON THIS SHIP SHALL WAKE UP AT THREE AND THINK THERE'S NOBODY THERE.

Under it there's a rota. It covers every door on the ship. ${gone.length ? `It has ${here.map(crewFirstName).join(" and ")} on it, and Vess, and it still has ${gone.join(" and ")}, down for ${gone.length > 1 ? "Mondays and Tuesdays" : "Mondays"}. Next to that, in pencil, it says "Apologies for absence", and Vess has done those nights herself.` : `It has ${here.map(crewFirstName).join(" and ")} on it, and Vess. They've been doing it for weeks.`}

"You can't knock," says Vess. "If you knock, they say that they're all right. We discussed it. It's got to be an accident." She looks at the spoon. "You only need to hear somebody. It doesn't matter who. We all said the same thing."

Your name is on the list, at the top. There's a note beside it. It says, "Always awake."`;
    },
    get choices() {
      const { minutes } = state.flags;
      const other = LIVING_CREW_KEYS.filter(who => who !== "vess" && isAlive(who)); // SUN-REVIEW-GPT-STORY-01: nobody comes in who isn't there
      if (!clubMembers().some(isAlive)) return [
        { text: minutes === "joined" ? "Sit down on your crate. \"Then change the rules.\"" : minutes === "moved" ? "Sit down in the ring. \"That makes two.\"" : "Sit down on a crate. \"That makes two.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { minutes_end: "quorum" }, affinity: { vess: 5 },
          reply: [{ who: "vess", text: `${minutes === "joined" ? `"That takes a vote," says Vess. You put your hand up. She looks at it, and she puts up hers. "Carried," she says.` : `She looks up the rule. She takes a good while over it. "You're provisional," says Vess.`} Her voice is all over the place. "Meeting opens at 21:14. Item one." You both listen, and there isn't a sound, and there are two of you hearing it.` }] },
        { text: "\"Read me the minutes. From the start.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { minutes_end: "read" }, trust: { vess: 5 },
          reply: [{ who: "vess", text: `She reads them the way she reads names, with one fact for each. By the third meeting you're both laughing. There is a motion about the pump. It was very close.` }] },
        ...(other.length ? [{ text: minutes === "moved" ? "Stop the next person who tiptoes past. \"Sit down. Don't say anything.\"" : "\"Bring your notebook. We're going to the galley.\"", next: "lives_back", effects: { cohesion: 3, integrity: -1 }, flag: { minutes_end: "galley" }, affinity: { vess: 3 },
          reply: [`${minutes === "moved" ? `They sit down.${other.length > 1 ? " So does the one after that." : ""}` : `You put the lamp in the middle of the table. ${other.length > 1 ? "People come in for water and sit down." : `${crewFirstName(other[0])} comes in for water, and sits down.`}`} Nobody asks what it's for.`, { who: "vess", text: `Vess counts heads. "We're quorate," she says. She writes it down, and underlines it.` }] }] : [])
      ];
      return [
        { text: "\"So that was you. Every night.\"", next: "lives_back", effects: { cohesion: 3 }, flag: { minutes_end: "rota" }, affinity: { vess: 4 },
          reply: [{ who: "vess", text: `"Not every night," says Vess. "I'm Wednesdays and Saturdays." She isn't sure what to do now. The minutes don't cover it. "Sorry," she says, and drops the spoon again, and goes.` }] },
        { text: "\"Put me on the rota.\"", next: "lives_back", effects: { cohesion: 4, integrity: -1 }, flag: { minutes_end: "served" }, trust: { vess: 6 },
          reply: [{ who: "vess", text: `She gives you the spoon. "You've got to mean it to be an accident," says Vess. She watches you do it once, outside the medbay. "That was deliberate," she says. "Again."` }] },
        { text: "\"Take me off it, Vess. I'm all right.\"", next: "lives_back", effects: { integrity: 1 }, flag: { minutes_end: "off" }, trust: { vess: 2 },
          reply: [{ who: "vess", text: `"Acknowledged," says Vess. She writes it in the notebook, and shows you, so that there's no mistake. She has written, "Says that they're all right." Then she has stamped it.` }] }
      ];
    }
  }

});
