// Sunsplitter — scenes-143.js
// SUN-WHO-LEADS-01: at the end of a later private hour there is one more button, and a question: who leads, you, her, or nobody.
// She remembers the answer the next time. The hours themselves stay word for word as they are.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE DECLARATION ═══════════════════════════════════════════
// SCENE_ID: lead_tonight
// SPINE: no fixed place. Reached only by the last button of the hours in LEAD_AFTER (leadOffer), and it leaves for where that hour was
//   going. Always optional: one more tap. Twice in a run with the same person, and never the same words twice.
// STATE WRITES: flags lead_from (the hour), lead_<who> ("me" | "her" | "slow", then "me-slow" and so on). No numbers.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: the hour's own partner only, still aboard and living; entry redirects otherwise.
// ONE WOMAN AT A TIME: not offered with Amara and Tomas, or with everybody.
// IMAGE: the one that the hour has.
// ═════════════════════════════════════════════════════════════════

// Where each hour goes when it's over.
const LEAD_AFTER = {
  cards_private: "act3_spine_next", suite_night: "course_back", baths_hour: "lives_back", baths_slow: "lives_back",
  circle_evening_hour: "circle_log", landfall_night_hour: "landfall_threshold", turn_watch_hour: "turn_who"
};

// ask: the first time. me, her, slow: what she says when that was the answer last time. The answers have two tellings each, first and second time.
const LEADS = {
  lena: {
    ask: `"You're not tired," says Lena. "Nor am I. It isn't a medical problem." She puts a cold foot on your ankle. "I've run things all day, and so have you. One of us has to do it. Who leads?"`,
    me: `"Last time it was you," says Lena. "I had a bruise, and I was very proud of it, and I told nobody. Well? Who leads?"`,
    her: `"Last time you let me," says Lena. "I was insufferable for two days. People got better just to get away from me. Who leads?"`,
    slow: `"Last time you said slowly," says Lena. "I'd forgotten that I could. I've thought about it since, in some very dull places. Who leads?"`,
    answers: {
      me: [`"Do you, now?" says Lena. She leans back to see what you'll do about it. You put her hands up over her head, and you tell her to keep them there. She manages it for longer than you'd have thought. You take your time, with your mouth, and whenever she starts to give you directions you stop, until she has learned not to. "Oh, that's low," she says, and then she can't say anything. When it takes her she breaks the rule about the hands. She's got them both in your hair.`,
        `"Then get on with it," says Lena, and you do. You turn her over, and you go down the whole length of her back an inch at a time, and you ask her for the name of each bone as you get there. She's very good. She gets as far as the fourth lumbar. By then you've got a hand round to the front of her, and you're inside her, and what she's telling you isn't anatomy. "Five," she says, a long while later, into her own arm. "There are five. I'd like it known that I knew."`],
      her: [`"Good," says Lena. "Don't help." She gets astride you, and she takes you in as if there was all the time in the world, and then she stops, and looks down, and waits for your pulse to come up. She finds it with two fingers. "There," she says. "Now you may move. No. Less." She knows exactly how close you are. It's her job. She brings you up to the edge of it three times, and leaves you there, and the third time she's laughing too much to do it properly, and you both go over.`,
        `Lena puts one finger on your mouth. "Not a word," she says. "That's the rule. You can breathe." She makes it very hard to keep. She uses her mouth, and her hands, which have got warm at last, and she stops and looks up whenever you make a noise. You make a good many. She keeps hold of you right through it, until you've stopped shaking. "You'll live," says Lena, and she wipes her chin. "I've seen worse. I haven't, actually."`],
      slow: [`"Slowly," says Lena, as if it was a word in another language. You don't do anything clever. You kiss her for so long that she stops waiting for the next thing. When you move into her, you hardly move. She keeps her forehead against yours, and her eyes open, and for once she isn't listening for a bell. It builds so gradually that it surprises both of you. She opens her mouth afterward to make a joke, and then she puts her face in your neck instead.`,
        `"I'm timing it," says Lena. "If it's under an hour, I want it back." She doesn't time it. You're behind her, with one arm round her and your hand between her legs, and the two of you rock like a boat that's tied up somewhere. She talks for a while, about nothing, about soup. Then she's only breathing. When she comes it's very quiet, and it goes on and on, and she holds your hand where it is until it's over, and for some time after that.`]
    }
  },
  mira: {
    ask: `Mira holds up one finger. It means that she has a question, and that it has been in there for some time. "There are three ways to do the next part," she says. "I lead, or you lead, or nobody does, and it takes longer. I have no preference." She thinks about that. "That isn't true. I'd like to hear yours first."`,
    me: `"Last time you led," says Mira. "I've been over it since. I found one fault, and it's that it stopped." She waits. "Who leads?"`,
    her: `"Last time I led," says Mira. "There were six parts, and I got four of them in the right order. I've kept the others." She waits. "Who leads?"`,
    slow: `"Last time you said slowly," says Mira. "I made a note." She tells you what's in it. It has the time that you started, and the time that you finished, and a line under the difference. "Who leads?"`,
    answers: {
      me: [`"Acknowledged," says Mira. She puts both hands flat at her sides, and waits for instructions. You give them to her one at a time. She's very exact about it. Left knee up. Further. Hold that. You use your mouth on her until her hands have come up, and you tell her to put them back, and she does, and her arms are shaking. "I would like it recorded that I'm complying," says Mira, through her teeth. Then she isn't. She gets you round the neck with both legs, and that's the end of the instructions.`,
        `You tell her not to count. It's the only order that you give her, and she looks at you as if you'd told her to stop her heart. Then you're inside her, and you can see her lips start, and you stop moving until they stop. "That isn't fair," says Mira. "I do it without knowing." You start again. After a time her lips are only open. She has no idea how long it has been. When she comes she says so, out loud, in surprise, and afterward she lies there blinking. "I've lost some minutes," says Mira. "I don't want them back."`],
      her: [`"Good. I had a plan," says Mira. "It has six parts." She has you flat on your back for all of them. In the first she kneels over your mouth, and tells you what's working. The second is further down, and she does that one herself, with a great deal of attention. By the fourth she's riding you hard, with her hands on your shoulders and the sweat running off her chin, and she has lost her place. "Skip to six," says Mira. "Skip to six."`,
        `You aren't to touch her. That's the whole of the plan. "I'd like to see what you do when you can't help," says Mira. She moves on you in her own time, and she watches your hands the way that she'd watch a gauge. They hold out for longer than you'd expected. Then she takes hold of them, and puts them on her breasts, and leans into them. "Now," she says. "All of it. Now." You don't have to be told twice. "That was inside what you'll bear," she says, when she can talk. "I wasn't sure."`],
      slow: [`"How slowly?" says Mira. You show her. It takes you a quarter of an hour to get from her ankle to her knee. She starts to say something at that point, and gives it up. By the time that you get to where you're going she's so wet, and so quiet, that you look up to see if she's all right. She nods. She goes on nodding. It goes through her like something heavy being set down with great care. "That's a much better method," says Mira. "Why does anybody do it the other way?"`,
        `You're face to face, and you're inside her, and for a long time neither of you does anything about it. "I can feel your pulse," says Mira. "I mean in there." She holds still, to feel it. She moves once, to see what it does, and then she has to do it again, to be certain. It's the longest test that either of you has ever run. At the end she has got her eyes tight shut, and she's holding your hand so hard that the knuckles crack. "Confirmed," says Mira, in a very small voice.`]
    }
  },
  amara: {
    ask: `"Are you done in, love?" says Amara. You aren't. "Good. I'd only have woken you." She puts her chin on your chest, and looks up at you. "I'm forever telling people where to stand. You're the same. So which of us is it to be?"`,
    me: `"You'd the running of it last time," says Amara. "I walked into a tray the morning after. I said it was the light. So which of us is it to be?"`,
    her: `"I'd the running of it last time, love," says Amara. "You did everything that you were told. I've thought of more things since. Which of us is it to be?"`,
    slow: `"Last time you said slowly," says Amara. "I've a whole bay of plants would tell you the same. They were unbearable about it. Which is it to be?"`,
    answers: {
      me: [`"Go on, so," says Amara. You get both her wrists into one hand, behind her back, and you tell her that she isn't to say a word. That's the hard part. She has the whole of her lip between her teeth, and you've got her bent forward, and you're going into her as slowly as you can stand to, and she's shaking with laughing, and then it isn't laughing. "Oh, sweet Jesus," says Amara. You stop. "That was a prayer," she says. "Prayers don't count. Don't you dare stop."`,
        `You tell her to show you. "Show you what?" says Amara, and then she sees what you mean, and for once in her life she goes red, all the way down. She does it, though. She gets comfortable, and she puts her own hand between her legs, and she looks you in the eye. For the first minute you get a commentary. Then it comes in bits. You let her get very nearly there, and then you move her hand away, and you put yourself where it was. She calls you a name that you'd have to look up. She holds on to you with everything that she's got.`],
      her: [`"Right," says Amara. "Down you go." She means it. She gets a good hold of your hair, and she puts you where she wants you, and she tells you what to do there in plain words, the way that she'd show somebody how to pot up. Not like that. There. Gentler. There, love, now stay at it. You stay at it. She gives up on the instructions and just swears, in two languages, and her thighs shut over your ears, so that you miss the best of it. "We'll make a gardener of you," says Amara.`,
        `Amara sits down in your lap with her back to you, and takes your hands, and puts one on her breast and the other one lower down. "There's your post," she says. "Don't leave it." Then she does the rest of it herself. She rolls her hips like somebody who's got a tune going. You can't see her face. You can hear it. She reaches round behind her to get hold of your neck, and she goes faster, and she tells the ceiling exactly what you're like. It's very flattering. Some of it might even be true.`],
      slow: [`"Slowly, is it?" says Amara. "I'm a grower. I can do slowly." She can't, as it turns out. She wriggles. You keep your hand where it is, and you hardly move it, and you kiss the freckles on her shoulder one after another, and she tells you that she's dying, and that you'll be sorry. Then something in her lets go, and she stops trying to get there. That's when it comes. She doesn't shout. She says "Oh," very low, like somebody opening a door and finding the garden.`,
        `She goes quiet, and that's rare enough for you to stop and look. You're on top of her, barely moving, with your weight on your elbows, and she has her feet hooked over the backs of your legs. She puts her hand on your face. "I'm just having a look at you, love," says Amara. "I don't get the time." You don't hurry her. You both go over in the end without either of you having tried. She's laughing, and her eyes are wet. "That's only the damp," she tells you.`]
    }
  },
  sela: {
    ask: `Sela has been looking at you for some time. "I would like to ask you something practical," she says. "I think that we are not finished. Somebody must decide what happens next. Do you want to decide it, or shall I? Or we can let it take as long as it takes."`,
    me: `"Last time you decided," says Sela. "I had thought that I would mind. I have gone back over it, to find the place where I minded. There is no such place. Who decides tonight?"`,
    her: `"Last time you gave it to me," says Sela. "I did not sleep afterward. I was too pleased with myself. Who decides tonight?"`,
    slow: `"Last time you asked for slowly," says Sela. "I waited for you to become bored. You did not. I have been thinking about that. Who decides tonight?"`,
    answers: {
      me: [`"Then I am in your hands," says Sela. She means it as a fact. You ask her to tell you what she feels, out loud, while you do it. She is conscientious. "That is your mouth," she says. "It is at the hip. It is moving inward. That is." There's a gap. "I do not have a word for that one." You do it again, so that she can find one. She goes through three languages. When she comes she's holding on to your wrist with both hands, and what she says is your name, as if that had been the word.`,
        `You tell her to look at you, and not to shut her eyes. "That is all?" says Sela. It turns out to be a good deal. You've got her legs round you, and you're as deep in her as you can get, and everything that it does to her goes across her face, and she lets you see it. She has gone pink to the collarbones. Twice her eyes start to close, and you stop, and she opens them. "This is unkind," she says. "Please continue." She keeps them open right to the end. It's like watching a light come on in a house.`],
      her: [`"Thank you," says Sela. "I have had an idea for some weeks." She folds a shirt into a band, and she ties it over your eyes. After that you've only got her hands to go by, and her hair, and then her mouth. She doesn't tell you where. All of it is a surprise. When she gets astride you at last she does it with no warning whatever, and she laughs out loud at the sound that you make. "There," says Sela. "I wanted to know what you sound like when you are not being the Commander."`,
        `She draws it first. She does it with one fingertip, on your chest: a line down, and a line across, and a small cross at the end. "That is the route," says Sela. "I shall follow it exactly." She does, with her tongue. She stops at the turning for a long time, to torment you. When she gets to the cross she looks up, to see that you're paying attention, and then she takes you in her mouth. You don't last. She puts her cheek down on your stomach, delighted. "It was a short road," says Sela.`],
      slow: [`"Yes," says Sela. "I was hoping for that one." She arranges the two of you as if she had all night to do it, her back against your chest, and your arm where she wants it. You come into her like that, a little at a time. She holds your hand flat against her stomach, so that you can feel it from both sides. Nobody says anything. It's like a tide. You only see where it has got to. At the end she turns her head round to find your mouth, and that's the one thing in the whole of it that's quick.`,
        `She asks you to go back to the beginning. So you kiss her as if you'd only just met, and weren't sure that you were allowed to. She's smiling against your mouth. It's an hour before your hand gets below her waist, and by then she's trembling, and she puts her own hand over yours and presses, and that's all that it takes. She stays quite still afterward. "I wanted to know whether I would choose it again, with nothing hurrying me," she says. "I did."`]
    }
  },
  vess: {
    ask: `"Query," says Vess, up at the ceiling. "Who has the watch?" Half a beat. "On this. I had every watch for six years. I could take it. Or you could. Or we leave the chair empty and see what the ship does. I've never been asked. I'd like to hear what you say."`,
    me: `"Your watch, last time," says Vess. "Nothing to report. I reported it anyway, to the relay rack. It didn't know where to look." Half a beat. "Who has it tonight?"`,
    her: `"My watch, last time," says Vess. "Log reads: all well. I've written that every day for years. It's the first time that I've had to stop and check it was spelled right." She looks at you. "Who has it tonight?"`,
    slow: `"Last time you said slowly," says Vess. "I'd thought I was finished with slowly. I'd had a lot of it. Turns out that I'd only had the one kind." Half a beat. "Who has the watch?"`,
    answers: {
      me: [`"Your watch," says Vess. "I stand relieved." She says it as a joke, and then you see it go in. She lies back with her arms out, and she doesn't do one thing. You do it all. You find out that she's ticklish at the back of the knee, and that if you put your mouth between her legs she says "Oh, hello," quite politely. She isn't polite for long. She shouts, when it comes. Then she lies there and listens to where it went. "That was me," says Vess.`,
        `You tell her that she has to ask for it. Anything she likes, but out loud, and one thing at a time. "On an open channel?" says Vess. She starts small. Her neck. The other side of her neck. Then she gets the idea, and they come in so fast that you have to put them in order. She wants all of your weight. She wants you in her, and harder, and to be told that it's you, so you tell her. "Say again?" says Vess. You say it again, and you go on saying it until she's had enough. It takes a while.`],
      her: [`"I have the watch," says Vess. She sits up very straight. Then she looks at you, all the way down and all the way up, and it's clear that she hasn't a plan of any kind. "I'm going to try things," she says. She does. She bites your ear, and asks you how that was. She gets on top of you facing the wrong way, and then the right way, and finds out that she likes it best if she leans back. "Oh, that's good," she says. "Nobody said." She goes on until her legs give out. "Watch handed over," says Vess, flat on her face.`,
        `This time she's got a list, and she has it by heart. "One," says Vess, and she puts your hand on her breast. "Two." That one takes your breath away. She reads the whole lot off in the voice that she uses for a stores count, sitting on you, with you inside her, and she only moves at the end of each line. You ask her, as nicely as you can, to read faster. Half a beat. "Five," says Vess. "Read faster." She's very pleased with that. It's the last thing on the list that either of you can follow.`],
      slow: [`"Slowly," says Vess. "I know about slowly." She does. She fits herself along you, and takes you in, and stays there, and talks into your ear about nothing at all: what a wall looks like on a Tuesday, and a noise that a pump used to make. It's some time before you notice that she has begun to move. She stops in the middle of a word. Her whole face goes open. Then, after a bit, she finishes the word.`,
        `She wants to be touched all over, and she wants none of it missed. "There's a lot of me that's had nobody for six years," says Vess. "It's not complaining. It'd just like a turn." So you do it by parts: the backs of her hands, and behind her ears, and the bottoms of her feet. She gets heavier and heavier. When you come to the middle of her she only sighs, and lets her knees fall open, and it goes through her as quietly as somebody turning over in their sleep. "All accounted for," says Vess.`]
    }
  }
};
const LEAD_ANSWERS = { me: "\"I lead tonight.\"", her: "\"You lead. I'll do as I'm told.\"", slow: "\"Nobody leads. Slowly.\"" };

// Every value of lead_<who>: one answer, or the two in order.
function leadValues() { const all = Object.keys(LEAD_ANSWERS); return [...all, ...all.flatMap(a => all.map(b => `${a}-${b}`))]; }
function leadBefore(who) { return String(state.flags[`lead_${who}`] || "").split("-").filter(Boolean); }
// The last button of the hour. Her own hour, and not a third time.
function leadOffer(hour) {
  const who = privateHoursWho(hour);
  if (!LEADS[who] || !isAlive(who) || leadBefore(who).length > 1) return [];
  return [{ text: "Don't go yet. Neither of you is tired.", next: "lead_tonight", tag: "private", flag: { lead_from: hour } }];
}
function leadWho() { return LEAD_AFTER[state.flags.lead_from] ? privateHoursWho(state.flags.lead_from) : ""; }

registerScenes({

  // PRE: the last button of an hour in LEAD_AFTER | WRITES: lead_<who> | DEATH: none | IMAGE: the hour's own
  lead_tonight: {
    get image() { const from = state.flags.lead_from; return LEAD_AFTER[from] ? resolveSceneImage(from, scenes[from]) : "images/art_r2_empty_berths.jpg"; },
    onEnter: () => { const who = leadWho(); if (!LEADS[who] || !isAlive(who) || leadBefore(who).length > 1) return LEAD_AFTER[state.flags.lead_from] || "act3_spine_next"; },
    text: () => { const who = leadWho(); return LEADS[who] ? LEADS[who][leadBefore(who)[0] || "ask"] : `The berth is empty. The lamp has been left on.`; },
    get choices() {
      const who = leadWho(), before = leadBefore(who), next = LEAD_AFTER[state.flags.lead_from] || "act3_spine_next";
      if (!LEADS[who]) return [{ text: "Go back.", next }];
      return Object.keys(LEAD_ANSWERS).map(how => ({ text: LEAD_ANSWERS[how], next, tag: "private", flag: { [`lead_${who}`]: [...before, how].slice(0, 2).join("-") },
        reply: [LEADS[who].answers[how][Math.min(before.length, 1)]] }));
    }
  }
});
