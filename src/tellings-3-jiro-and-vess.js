// Sunsplitter — tellings-3-jiro-and-vess.js
// Finding Jiro, the watch before Vess, and Vess coming aboard, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  course_open: () => {
    const f = state.flags, reach = courseReach(), second = f.course_leg === "second";
    if (reach.length === 1) return `There's one more trip in the small tanks, thanks to the tender, and then they're dry.

The other mark hasn't gone anywhere. It ${COURSE_PLACES[reach[0]].sight}.`;
    let t = second
      ? `The small tanks have filled up again. Nobody put anything in them. It's drips, from everywhere, and it's enough to take the ship round the corner once and bring it back.`
      : `There's a bit of fuel in the small tanks. You couldn't land on it, and you couldn't save anybody with it. You could go round the corner and come back.`;
    t += `

${second ? `Two things are near enough, one on each side of you.` : `The one that you left for later is still on the board, and it's too far. But there are two others that are near enough, one on each side of you.`}

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
    if (second && f.course === "blister" && isAlive("jiro")) t += `\n\n"There are two more of them," says Jiro. "I'm sorry. I only do where."`;
    else if (isAlive("jiro")) t += `\n\n"I can tell you where they are," says Jiro. "Then people ask me the next question, and I have to say that I don't know. I've never got used to it."`;
    else if (second && isAlive("elias")) t += `\n\n"One," says Elias. "And you don't find out about the other. You'd think it'd get easier."`;
    else if (isAlive("elias")) t += `\n\n"You'll wonder about the one you don't pick," says Elias. "I would. It doesn't help."`;
    if (second && isAlive("mira")) t += !courseSeen().length
      ? `\n\n"Or we stay in," says Mira. "The frames liked it last time. I have the graph."`
      : `\n\n"Or we stay in," says Mira. "One of the aft frames has started to tick. It's a very regular tick. I've had six nights of it, and everybody tells me that they can't hear anything."`;
    else if (isAlive("mira")) t += `\n\n"Or we stay in," says Mira, "and I take the weight off the aft frames. Nobody ever hears 'aft frames' and looks pleased. I've been watching your faces."`;
    return t;
  },

  act3_reckoning_heading: () => {
    const f = state.flags;
    let t = `You can reach the blister once. It's on the end of a piece of the spine that has folded, and you couldn't get back to it if you missed.

It takes a burn to get there, and the fuel for the burn is the fuel that you've been saving for the other end. That's what you were going to stop with. If you have it, you can arrive the way that anybody arrives. If you don't, there's one line in, and it's about as wide as a door.

You have to say so now, out loud, and have it written down. That's before anybody has seen a single one of Jiro's numbers. ${f.planet === "committed" ? `You told these people that they'd walk on that planet. This is what you were going to do it with.` : `He may well have a number that says you shouldn't have come.`}`;
    if (isAlive("mira")) t += `\n\n"I want forty minutes," says Mira. "What I have from the blister is eleven days old, and I've never checked it. In forty minutes I can tell you how wrong it is. If we go now, it'll be wrong by some amount, and I won't know the amount." She looks quite ill at the idea.`;
    if (isAlive("elias")) t += f.tether_rushed ? `\n\n"We went in fast for the last one, and we bent something," says Elias. "I'd still go fast. He's on his own air, and we can't see the gauge."`
      : f.water_vented ? `\n\n"Last time, we had the clock," says Elias. "Nine hours. This time he's got it, and he can't tell us what it says. I'd go now."`
        : leftBehind("tomas") ? `\n\n"We let the last one go," says Elias. "I'm not bringing it up. This one's on his own air, and we can't see the gauge. That's all I'm saying."`
          : `\n\n"He's on his own air," says Elias. "We can't see the gauge. I'd go now."${isAlive("mira") ? ` He says it to you, and he keeps his back to Mira while he does.` : ``}`;
    if (isAlive("tomas") && state.recovered.tomas) t += f.trays_dead
      ? `\n\nTomas stands up to say it. "Commander, you've lost one garden already getting a man home, and I can't very well complain, because I was the man. But that fuel is how we get down. If we get there and we can't stop, there'll be good ground going past the window, and all of us looking at it, and I'd like it written down that somebody said so."`
      : `\n\nTomas stands up to say it. "I'd like this written down, Commander. That fuel is how we get down. You mean to spend it on one man who can read the stars, and I'd want to go and get him too, but if we get there and we can't stop, there'll be good ground going past the window, and all of us looking at it, and him as well."`;
    return t;
  },

  act3_reckoning_pattern: () => {
    const f = state.flags, entry = act3ReckoningAllusionsOnEntry;
    let t;
    if (isAlive("mira")) {
      t = `${{
        chase: `${f.tug === "shut" ? `The last thing that kept repeating itself was a tug, and there was nobody alive in it.`
          : f.tug ? `The last thing that kept repeating itself was two people asking for their berths, and you were four days late for them.`
            : `The last thing that kept repeating itself turned out to be nobody.`} So Mira has checked this one six times.`,
        ignore: `You logged the last thing that kept repeating itself, and you flew on. So Mira has brought you this one on paper, and she stands there until you've read it.`,
        study: `You once gave Mira three hours of power to listen to the dark with, and she got into the habit.`
      }[f.signal] || `Mira hasn't sat down. That's how you know.`}

She taps it out for you on the edge of the console. Four taps, and a rest, and four taps.

"That's the ring," she says. "It's been nudging itself, a very little, every six hours, for nineteen days. I put it down as a bad sensor, and I was wrong. A bad sensor isn't punctual. That's somebody's hand, and it's coming from the blister."`;
      if (state.promises.mira === "made" && (entry.mira || (renderingSavedScene && f.prom_mira_alluded))) {
        t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
      }
    } else if (isAlive("elias")) {
      t = `Elias finds it, because he's the one who reads the wear log now. "Four nudges on the ring," he says. "A rest. Four more. Every six hours, for nineteen days." He turns the page round, so that you can see. "Machines don't rest."`;
    } else {
      t = `It's in the wear log, if anybody had been reading the wear log. The ring has been nudging itself, a very little, every six hours, for nineteen days. Four nudges, and a rest, and four more. Machines don't rest.`;
    }
    t += `\n\nThe blister is where the navigators sat. It came off in the breach, on the end of a piece of the spine. It has no radio. It has its own air, and nobody thought that it could be enough. Jiro was on watch in it. He was on the first list of the dead.`;
    if (leftBehind("tomas")) t += `\n\nNobody says anything. You're all thinking about a green light.`;
    if (isAlive("tomas") && state.recovered.tomas) t += `\n\n"If that's Jiro," says Tomas, "then he's been sitting out there ${f.priority === "ration" ? "while you all went short, and you thought that he was one of the reasons" : "for nineteen days, listening to nobody come, and I know what that's like"}, and I've got something to say to him as well, and it's going to wait until he's had something hot to drink."`;
    if (isAlive("lena")) {
      t += `\n\n"Nineteen days of his own breath," says Lena. "${f.crisis === "self" ? "You had four minutes of it, and you couldn't do up your buttons. " : ""}He'll be dried out, he'll have a headache you could photograph, and he'll have been right about something. Go and get him."`;
      if (state.promises.lena === "made" && (entry.lena || (renderingSavedScene && f.prom_lena_alluded))) {
        t += `\n\nShe has her two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
      }
    }
    if (isAlive("sela")) {
      t += `\n\n"Every six hours," says Sela, "and he did not know whether anybody was counting. That is the whole of what I believe. He has done it with a thruster."`;
      if (state.promises.sela === "made" && (entry.sela || (renderingSavedScene && f.prom_sela_alluded))) {
        t += `\n\nThen she says something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one sentence. I have used a little of it today."`;
      }
    }
    return t;
  },

  // SUN-SECOND-TELLING-02: what comes out of the hole, in order.
  act3_reckoning_cut: () => {
    const f = state.flags;
    let t = `It takes six hours to cut through, and it can't be put back afterward. Everybody has been told that. The buckled piece comes away, and lies on the deck, ticking. ${isAlive("elias")
      ? f.elias_power === "limited"
        ? `Elias waited until you'd said the word, and then he picked up the torch, and he hasn't put it down since.`
        : `Elias did all of it. Two people offered him a rest, and he told each of them that he was nearly there.`
      : `You did it an hour each. Nobody talked.`}

The air that comes out has been breathed too often. Then a roll of paper comes out, end first, and you take it, because it's being held out to you. Then there's another one. It's star charts, nineteen days of them, with a position every four hours, worked out by hand. The corrections go up the margins in smaller and smaller writing. There wasn't anybody that he could send them to.

After the last roll there's a man. Jiro looks at the edge of the hole, and runs his thumb along it. "It's a straight cut," he says. He sounds as if he'd been worrying about it.`;
    // SUN-SECOND-RUN-01: he comes back to the crew this run still has
    if (f.crisis === "vent" && !isAlive("amara") && !isAlive("sela")) t += ` Then he counts the people who've come to meet him. You can see him do it. He does it a second time, and after that he looks at the floor.`;
    else if (isAlive("sela")) t += ` Sela is standing nearest. She doesn't say anything. She holds up ten fingers, and then nine. He nods.`;
    if (f.burn_unverified) t += `\n\n"May I see the burn?" he says, before anybody has given him any water. Somebody finds him the log. He reads all of it, and hands it back, and doesn't tell you what he thought.`;
    if (isAlive("tomas") && state.recovered.tomas && !f.tomas_scapegoated) t += `\n\nTomas has come down as well, and he's standing a long way back. "There was Rourke," he says, when Jiro sees him. He doesn't say any more than that. Jiro shuts his eyes. When he opens them, Tomas is already walking away.`;
    else if (isAlive("tomas") && state.recovered.tomas) t += `\n\nSomebody went to tell Tomas, and he hasn't come. Everybody has left a space where he'd be standing.`;
    return t + `\n\nHis name goes up on the board. He checks the spelling.

"I can tell you where we are," says Jiro. "I can tell you to inside forty kilometers. I think that you should sit down first."`;
  },

  act3_reckoning_briefing: () => {
    const f = state.flags;
    let t = `Jiro has asked for the big table, and he has covered all of it. He's holding the corners of the charts down with cups.

"We're here," he says, and he puts his finger on it. He leaves it there for a moment. "I couldn't have done that yesterday. It's right to forty kilometers. The window opens on day one hundred and eighty-one, counting from the breach, and it closes on day one hundred and eighty-four. There's one line in, and we may try it once.${f.planet ? ` You were told fourteen months. That was at the old thrust.` : ``}${f.margin_spent_extra ? ` It was a wider line, before we waited a day. It was still only one.` : ``}"

Under one of the cups he has written what it takes to go down: ten in the stores, six people, a hull that's nearly whole, a vault that's nearly full.${f.vault_sacrifice === "living" ? ` He has drawn a small line next to the vault. He moves the cup, so that you can see he isn't hiding it.` : ` "I'd start putting the ten aside," he says.`}`;
    if (f.planet === "deferred") t += `\n\nNobody has to ask what it's a window onto. It's the planet from the first sweep, the one you said could wait. It has waited. You still haven't given the order.`;
    else if (f.planet !== "committed") t += `\n\nSomebody asks what it's a window onto. It's a planet, he says, and it has no star. It's rock, with ice on it. "I'm not telling you that we should," he says. "I'm only telling you when." Nobody has given that order.`;
    t += f.planet === "committed" ? `\n\nYou gave them this planet when it was a smudge, and they took your word for it. Now it has a date, and it's a date that you could miss. People keep putting out a hand and touching the paper.`
      : `\n\nFor weeks nobody has known anything, so everybody has been able to hope for whatever they liked. You can see them round the table, giving things up one at a time.`;
    if (isAlive("lena")) {
      t += `\n\n"I had him do mine while he was at it," says Lena. "Don't make that face. Ninety to a hundred and twenty cycles. He wouldn't round it up."

"It didn't need rounding," says Jiro.

"Nobody else has told me the truth about it," says Lena, "and I'm including me."

One hundred and eighty-one is up on the board behind her, quite large. Nobody does the sum.`;
      if (f.rourke === "stopped") t += `\n\n"Rourke's chart still says treatment stopped, by order," she says, to nobody in particular. "I've left it alone. It was correct. It can stay correct."`;
    }
    if (isAlive("sela")) t += `\n\n"It is a small window," says Sela. "I would rather be told that it is small. If somebody would rather not have been told, they should not be angry with Jiro. He did not make it."`;
    if (isAlive("amara")) t += `\n\nAmara takes the pencil out from behind Jiro's ear. She writes something on the back of her hand, and when you look round again she has gone.`;
    return t;
  },

  // SUN-SECOND-TELLING-02: she takes her own blood. The two ways out, and the ten, are the same.
  act3_lethal_lena_clock: () => {
    const f = state.flags;
    let t = state.promises.lena === "kept" || state.promises.lena === "broken" ? `The two of you got past the shared line. There was always another entry on her chart, underneath it.\n\n` : ``;
    t += `Lena is taking somebody's blood. She's doing it one-handed, with the strap in her teeth. You're all the way into the treatment bay before you see that it's her own arm.

She feeds the sample in, and an alarm goes off. She reaches up and stops it without looking.

"That'll be me," she says. ${leftBehind("jiro") ? `"I set that limit. I set it high, so that it'd be a surprise."` : `"I set that limit when I did Jiro's. I thought that I'd better have one too."`} She writes her own name on the triage slate, and after it she writes RED. Then she has to hold on to the bench.`;
    if (f.lena_authority === true) t += `\n\nShe signs for it herself. On the first day you said that you'd never ask her to explain one. She looks as if she'd be glad if you didn't start now.`;
    else if (f.lena_authority === false) t += `\n\nShe turns the slate round and gives you the stylus. "Every major intervention," says Lena. "It's your rule. Sign there, please, and don't read it out."`;
    if (f.lena_regen) t += `\n\n"The last regenerative bought me months," she says. "These were the months. There isn't another one."`;
    if (state.romance.lena) t += `\n\nShe says the next part to the slate. "If you do anything, do it because you need a doctor. Don't do it because of the ${state.pursuit.lena ? "nights" : "night"}. I'd know. Then I'd have to be grateful."`;
    t += `

She tells you the rest the way she'd tell anybody's family. ${state.supplies >= 8 ? `There are enough sterile packs left, and enough stabilizer, to build a sealed trauma circuit. It wouldn't cure her. It would keep her on her feet. Or there's` : `A sealed trauma circuit wouldn't cure her, but it would keep her on her feet. There aren't enough sterile packs left to build one. There's`} the power line to the vault cradles, which is clean enough to do it without the packs. The vault's viability would drop by ten while you borrowed it.

"Or neither," says Lena. "Then I finish the watch, and that's what I finish. It's a perfectly good watch."`;
    return t + livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
  },

  act3_lethal_lena_sterile: () => `Eight packs. She opens them herself, because you'd only tear them, and it takes her two goes to find the corner of the first.

The circuit leaks. She swears at it, quietly, and for some time. The second time it leaks less. The third time, the trace on the wall comes down under the red line, and Lena watches it for a whole minute, in case it's lying.

"That'll do," she says. "I'm not better. I'm working." She looks past you, at the hatch. "Is that somebody waiting? Send them in."`,

  act3_lethal_lena_power: () => `You can hear the outer pumps stopping, one after another, all the way down in the vault. The number there drops by ten. It won't be coming back up.

In medical the lamps get brighter. Lena's trace comes down under the red line, and it holds. She doesn't look at it. She's reading the other one.

"I'd have liked to do it the other way round," she says. "I don't know what the other way round would be." She writes both numbers on the slate, and hangs it where you'll see it from the hatch. "There. That's two patients. Don't let me lose either."`,

  act3_lethal_lena_end: keptVault => `${keptVault ? `The number for the vault holds, all through the watch. In medical there are only the small lamps.

Everything has been left where the next person would look for it. The packs are on the tray, with the seals still on. She could have asked you again, and she didn't. There's a time on the board next to every name. The last one is 03:17, and it's next to Lena's.`
    : `${visibleLivingCrewCount() > 1 ? `Lena saw everybody. They came in with a cough, or a thumb, and some of them hadn't got anything, and she saw those as well.

The last one was a burn. She put a dressing on it, and said to come back on Thursday, and wrote THURSDAY on the board.` : `There was hardly anybody to see, so Lena saw you. She looked at your hands, and said to come back on Thursday, and wrote THURSDAY on the board.`} There's one more line under that, and it's her own. It has a time on it, 03:17, and nothing else.`}

Afterward she'd lain down on the first cot, and pulled the sheet up herself, so that nobody would have to. She had hung up her coat first.`,

  lena_last_hour: () => `"I'm not going to lie down," says Lena. "I'd only listen to myself."

So the two of you do the stocktake. It isn't due until the end of the week. She opens the cabinet, and she pulls a stool up to it for you, and gives you the slate and the pencil. She doesn't take a stool. "You're the hands tonight," she says. "I'm the auditor. There's one person aboard who can find things in here with the lights off, and that's bad practice."

You call it out by lot and she says yes, or she says nothing until you've looked again. Sutures. Saline. A box marked DO NOT USE that she tells you to count as well. "It's not a warning," she says. "It's a lot number with an opinion."

On the second shelf she stops you with one finger, takes a small glass ampoule out of her own pocket, and gives herself what's in it. She does it the way other people look at a watch. Then she takes the slate out of your hand and writes it down, with the time, and gives it back. Her writing goes downhill a little at the end. "Next shelf," she says.

${state.romance.lena ? `When you've done the bottom row she calls you by the name that only she uses. It's twice tonight. You both know what she charges for it. "Somebody's going to say that I should've spent this hour on the ward," she says. "Somebody can put it in writing. I'm where I want to be."` : `When you've done the bottom row she looks at you for a while. "You sat with me once, and you didn't try to make anything of it," she says. "It was the right call. I'm only saying so because it's late."`}

You add it up. She adds it up. The two numbers are the same, to the ampoule, and she writes a zero in the last column and draws a box round it.

"Good," says Lena. "Now there are two of us who can do this in the dark. If it goes the wrong way, you show the next one. If it doesn't, I'll stand behind them and tut." She locks up, puts the lamp out over the sterilizer, and holds out her hand for the pencil.

"Go on," she says. "They'll want their Commander."`,

  // SUN-SECOND-TELLING-02: heard through the door. Noor, and the count, are the same.
  act3_vault_face: () => {
    let t = `The door to the vault is open by the width of a hand. It's the third watch, and nobody is on the roster for the vault, and there's a light on. ${{
      living: `You look at the gauges first. Some of them are lower than they used to be. You know who lowered them.`,
      future: `You look at the gauges first. They're all where they were on the day that you gave the order.`
    }[state.flags.vault_sacrifice] || `It's very cold, and it doesn't smell of anything.`}`;
    if (isAlive("sela")) return t + `

Somebody is talking in there. You stop to listen, because it's only one side of a conversation.

"E-6103," says the voice. "Female. Both donors deceased. Jakarta arcology. Name, Noor." Then there's a gap, about as long as it would take somebody to answer.

It's Sela. She's on a crate at the manifest terminal, with a blanket round her. "You may come in," she says. "I have got to the end of her."

She makes a small mark next to the line.

"I do one each day," she says. "There are one hundred forty thousand and six. I have done the division, and I am going to be very late, so I did not begin at the first. I began near her, because she has a name. Most of them do not have one. The form says that it may be left blank. Her parents did not leave it blank. They never met her, and I will not meet her, and now there are two of us who know what she is called."`;
    if (isAlive("elias")) return t + `

Somebody is talking in there. It sounds like a list.

"E-6103," says the voice. "That one's got a name. Noor. Jakarta. Both parents dead." It clears its throat. "Present," it says.

It's Elias. He's standing up very straight in front of the manifest terminal with his hands behind his back. When he sees you, he goes dark red.

"It's a roll call," he says. "You can't have people aboard and not call the roll. I do one a shift. I've done twenty-seven. I went on ahead for her, because she'd got a name." He looks down the racks. "It's a hundred and forty thousand and six. I know what that comes to. Somebody has to have started."`;
    return t + `

There isn't anybody in there. The manifest terminal is on, and it's open at the first page. You sit down to turn it off, and you read it instead.

There are one hundred forty thousand and six lines. There's a number, and a sex, and where the donors were from. Then there's a box for a name, and the box is empty. The next one is empty too, and you get used to it. Then you come to E-6103, female, both donors deceased, Jakarta arcology, and somebody has filled in the box. It says NOOR.

You say it, to find out what it sounds like in here. Your breath hangs in the air for a while afterward.`;
  },

  vess_signal: () => {
    const f = state.flags;
    let t = `There's a program that does nothing all day but throw noise away. Tonight there's something that it won't throw away.${isAlive("mira") ? ` Mira goes to have a word with it, and she comes back for her headphones.` : ``}

It's a voice. It has been there underneath everything else for eleven months, and that's longer than the ship has had a crew.${{
      chase: f.tug ? ` It isn't the tug. The tug is a long way behind you.` : ` It isn't the one that you turned the ship for. That one never became anybody.`,
      ignore: ` It isn't the one that you logged and left. That one only said the same thing over and over. This one stops, to give you a chance to answer.`,
      study: ` It isn't the one that you got forty percent of. This one gives its whole name.`
    }[f.signal] || ``}

"Authentication request, protocol three. This is Dawnbreak, or the part of it that's still got me in it. Sole survivor. I'd like to dock on your aft collar. Acknowledge."

Then she reads out the time. She's been her own captain for six years. She sounds as if she has read out the time every night, and nobody has ever written it down.`;
    if (isAlive("mira")) t += `\n\n"We can meet her once," says Mira. "If we miss her, there isn't a second time, on this heading. It takes fuel, and we don't get it back. And her relay has to run on our power, so everything else will run on less." She has already drawn it.`;
    else t += `\n\nThe board has already drawn it. You can meet her once, and there isn't a second time. Her relay would have to run on your power, so everything else would run on less.`;
    if (isAlive("elias")) t += `\n\n"She's had her ear against our wall for eleven months," says Elias. "She knows our number. I'd let her in. Then I'd ask her what else she knows."`;
    return `${t}

It means a burn, and it means now. ${f.power === "cut" ? `The lights that you cut would have to stay cut` : `The outer ring would have to be dimmer`}, and the air would go round more slowly.

${anyLeftBehind() ? `She's still waiting. Nobody mentions the last person who waited for you.` : `She's still waiting. You can hear it. She's very good at it.`}`;
  },

  vess_boarding: () => {
    const f = state.flags;
    let t = `${f.collar_end ? `The pressure comes level, with a groan that goes the whole length of the ship.` : `Her fragment can't steer. You bring the whole ship round to it, and the collars meet, and there's a groan that goes from one end to the other.`} The hatch opens. She's standing exactly in the middle of it, as if there were a mark on the floor.

This is Vess, Dawnbreak's comms officer. She's twenty-two, and she's tall, and most of her is elbows. Her suit has been mended so often, by the same person, that you can't tell what color it was. Her hair is long and nearly white, and it's tied back so neatly that you wonder who it was for.${{
      living: ` It's warm on your side. She puts one hand out into it, and turns the hand over, before the rest of her comes through.`,
      future: ` It's dark on your side, because the vault has the power. She nods at it, as if it were somebody that she knew.`
    }[f.vault_sacrifice] || ``}

"Commander," she says. "You're in my log. Your hull is. Eleven months. I read out our dead every night, so that somebody had, and then I read out your number, and then I turned off the light."

Her voice is quite level until the last word. She stops, and coughs, and tells you what time it is.

Somebody has put her name on the board before she has got her boots off.`;
    if (isAlive("lena")) t += `\n\nLena has her by the elbow. "Six years of the same air," she says. "I want your blood first, and then I want to look at your bones. You can have five minutes. You can't have ten."`;
    if (isAlive("amara")) t += `\n\nAmara has brought something hot, in a cup, and she doesn't say what it is. Vess holds it under her face with both hands. It's a while before she remembers that you can drink it.`;
    return t;
  },

  // SUN-SECOND-TELLING-02: the same offer, on a form.
  vess_offer: () => {
    const f = state.flags;
    let t = `Vess has filled in a form. She holds it out to you in the observation blister, at the full length of her arm, and looks out of the window while you read it. REQUEST, it says, and after that, in block capitals, ONE (1) ATTEMPT. There are three lines under REASON. All three have been crossed out.

She has got out of the suit, and into a clean underlayer, and her hair is still wet.${{
      relieved: ` "I'd three hours with nothing to do," she tells the window. "So there were drafts."`,
      stripped: ` There's a coil of good wire round her wrist, like a bracelet. She doesn't seem to know.`
    }[f.dawn_end] || ``}${f.dawn_door === "waited" ? ` She has put the gray jumper down next to her, folded very square.` : ``}

"I could've just said it," says Vess. "I practiced. It came out like a docking request. And it's too soon. I know it's too soon. I've had six years of waiting for a better time." She turns round. "I looked up what the manuals say about two people and a long way to go. They're against it. I'd like to try it anyway. You can say no. I'll write down that you said no, and in the morning I'll pass you the salt, and that's all that'll happen."`;
    if (f.vault_sacrifice === "future") t += `\n\n"I've read your traffic," she says. "You kept the vault whole. I'd have done the same. I'd have been sorry about it all by myself, and I don't recommend that."`;
    else if (f.vault_sacrifice === "living") t += `\n\n"I've read your traffic," she says. "You spent some of the vault to keep people warm. I'd been cold for eleven months when I read that. I read it twice."`;
    const lost = (state.dead || []).filter(k => k !== "rourke" && crew[k]);
    if (lost.length) t += `\n\n"And I saw who isn't here. ${whatRemainsJoinNames(lost)}. I said ${lost.length === 1 ? "it" : "them"} out loud when it came over the beacon. There wasn't anyone to hear. It seemed rude not to."`;
    const warm = ["lena", "mira", "amara", "sela"].filter(k => state.romance[k] && isAlive(k));
    t += warm.length
      ? `\n\n"I know about ${whatRemainsJoinNames(warm)}," she says. "I could pick that channel up from outside the ship. You ought to have it looked at. I'm not asking you to hang up on anybody. I'm asking whether there's another line."`
      : `\n\n"I talked for eleven months, and then somebody answered," she says. "It might only be that. I want you to know that it might only be that. I've checked, and I don't think it is."`;
    return t + `\n\nShe goes to put her hands in her pockets, and finds that she hasn't got any. She waits.`;
  }
});

Object.assign(TOLD_THIRD, {
  course_open: () => {
    const f = state.flags, reach = courseReach(), second = f.course_leg === "second";
    if (reach.length === 1) return `The tender's fuel will do one more stop. After that the small tanks are empty, and there's nothing left to fill them with.

There's only the other mark now. It ${COURSE_PLACES[reach[0]].sight}.`;
    let t = second
      ? `Somebody has been round the small tanks with a dipstick again. It's the leavings of everything else. It comes to one more trip, out and home.`
      : `The small tanks have a hand's width of fuel in the bottom. You won't reach a rescue on that, and you won't set her down anywhere. It's enough to go and look at something, and come home.`;
    t += `

${second ? `You can get to two marks with that, and neither of them is on the way to the other.` : `The mark that you put off is still out of reach. Two more have come up on the board since then, close by, and neither of them is on the way to the other.`}

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
    if (second && f.course === "blister" && isAlive("jiro")) t += `\n\n"Two positions," says Jiro. "They're very good ones. Nobody ever says so."`;
    else if (isAlive("jiro")) t += `\n\n"They're both exactly where I say they are," says Jiro. "I'd like to tell you more than that. I've never liked guessing out loud."`;
    else if (second && isAlive("elias")) t += `\n\n"Pick one," says Elias. "I still think about the last lot."`;
    else if (isAlive("elias")) t += `\n\n"There's fuel for one," says Elias. "So we'll never know if it was the right one. I don't mind that. Some people do."${isAlive("mira") ? ` He doesn't say who, and he doesn't look at Mira.` : ``}`;
    if (second && isAlive("mira")) t += !courseSeen().length
      ? `\n\n"Or I could have it for the frames again," says Mira. "They've been quiet since the last time. I keep stopping to listen to it."`
      : `\n\n"Or I could have it for the frames," says Mira. "There's one aft that moves when you put your hand on it. It's a millimeter. It should be none.${isAlive("elias") ? ` Elias said, 'Only a millimeter.' I'm not speaking to Elias.` : ``}"`;
    else if (isAlive("mira")) t += `\n\n"Or I could have it for the aft frames," says Mira. "Four minutes, and they stop talking for a month. I know it isn't a story. I know you'll all want the story."`;
    return t;
  },

  act3_reckoning_heading: () => {
    const f = state.flags;
    let t = `There's a red line on the propellant gauge. Somebody painted it there before you ever left, and under it they painted DO NOT.

What's below the line is for stopping. If you still have it at the other end, you can come in slowly, and look about, and pick your spot. If you haven't, there's one way in, and you'll be taking it at a run.

The blister's out on the end of a bent piece of the spine, and there's one approach to it, and it would use up nearly everything under the line. The order has to go in the log now. ${f.planet === "committed" ? `You've promised these people a planet, and you'd be giving that order in front of them, with nothing to show them for it.` : `You'd be giving it with nothing to show anybody.`} The only good numbers on the ship are in there with Jiro.`;
    if (isAlive("mira")) t += `\n\n"The last thing that I had from that blister is eleven days old," says Mira. "I haven't checked it. It might be fine." She holds up four fingers. "Forty minutes. Then I can give you a figure, and if it's wrong, you can be angry with me. If you burn now, there isn't a figure, and there's nobody to be angry with."`;
    if (isAlive("elias")) t += f.tether_rushed ? `\n\n"We hit the last one too hard," says Elias. "I know. I'd still go now. It's his air, and he's the only one who can read the gauge."`
      : f.water_vented ? `\n\n"We knew what the last one had," says Elias. "It was nine hours. Ask me what this one has." He waits. "That's why I'd go now," he says.`
        : leftBehind("tomas") ? `\n\n"We didn't go for the last one," says Elias. "That's done. There's a man breathing in there, and I don't know how much he's got to breathe."`
          : `\n\n"I don't know how much air he's got," says Elias. "He does. I'd go before he has to do the sum."`;
    if (isAlive("tomas") && state.recovered.tomas) t += f.trays_dead
      ? `\n\n"I'll say it, because nobody else will want to," says Tomas. He says it to the log, and he calls you by your rank. "You broke a garden getting me home, Commander, so I know how it looks when it's me that says it. But whoever painted that line was thinking about a day when we've come all that way, and there's the ground, and we can't stop. I'd like it put down that I could see that day from here."`
      : `\n\n"I'll say it, because nobody else will want to," says Tomas. He says it to the log, and he calls you by your rank. "You came for me, Commander, and I'd be out there yet if you hadn't, so I know how it looks. But whoever painted that line was thinking about a day when we've come all that way, and there's the ground, and we can't stop. I'd like it put down that I could see that day from here."`;
    return t;
  },

  act3_reckoning_pattern: () => {
    const f = state.flags, entry = act3ReckoningAllusionsOnEntry;
    let t;
    if (isAlive("mira")) {
      t = `${{
        chase: `${f.tug === "shut" ? `The last time that something out there said the same thing over and over, it was a tug that nobody had been alive in for days.`
          : f.tug ? `The last time that something out there said the same thing over and over, you went, and you were four days late.`
            : `The last time that something out there said the same thing over and over, you went to look, and it stopped.`} So Mira has waited until she was sure, and then she has come to fetch you.`,
        ignore: `The last time that something out there said the same thing over and over, you told everybody to keep going. So Mira hasn't sent you a report. She has come to fetch you.`,
        study: `Mira leaves the noise on when she's working now, ever since you let her listen to it. She says that it's company. This isn't in the noise, but it's how she got into the habit of hearing things. She has come to fetch you.`
      }[f.signal] || `It's the middle of the watch, and Mira has come to fetch you. She won't tell you what for. She walks quite fast.`}

"Stand here," she says. "Don't read it. Only look."

It's the attitude log, nineteen days of it on the one screen, so small that the numbers are only gray. There's something in the gray, like the stitches along a hem. Four dots, and a space, and four dots. Then there's a long gap, and it's there again.

"It's the ring, being nudged," says Mira. "It's every six hours. I had it down as a bad sensor. A sensor can go wrong, but it doesn't go wrong on time. The blister still has its thrusters. There's somebody's thumb on the button."`;
      if (state.promises.mira === "made" && (entry.mira || (renderingSavedScene && f.prom_mira_alluded))) {
        t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
      }
    } else if (isAlive("elias")) {
      t = `"The ring's moving," says Elias. He has taken on the wear log, because nobody else had the hours for it. "Four nudges, a gap, four more. Then nothing for six hours, and then it does it again. It's done it for nineteen days. Nobody told it to." He thinks about that. "Somebody's telling it to," he says.`;
    } else {
      t = `There's a flag on the wear log. The ring has been moving, a hair at a time: four nudges, a gap, four more, and then nothing for six hours. It has done that for nineteen days. Nobody aboard has told it to.`;
    }
    t += `\n\nThat can only be the navigation blister. It was torn away in the breach with a length of the spine still on it. It couldn't call you, and nobody went to look, because there couldn't have been anybody. It was Jiro's watch. His name's still on the board, with a line through it.`;
    if (leftBehind("tomas")) t += `\n\nNobody mentions the annex. You can hear them not mentioning it.`;
    if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas has to sit down. "${f.priority === "ration" ? "You all went short, and somebody will have said a few words over the paste, and all that time there he was" : "I used to tell myself that nobody had it worse than I did, out there, and all that time there he was"}, working," he says. "I've a thing to say to that man. I've had it ready since the breach, and it'll keep until he's had a wash."`;
    if (isAlive("lena")) {
      t += `\n\n"Get him in before he's too tired to do it," says Lena. "${f.crisis === "self" ? "You had four minutes of that, and you tried to tip me. " : ""}He's been breathing the same air since the breach. He'll have a head like a dropped plate, he'll be as dry as a biscuit, and he won't make any fuss. I don't like it when they don't make any fuss."`;
      if (state.promises.lena === "made" && (entry.lena || (renderingSavedScene && f.prom_lena_alluded))) {
        t += `\n\nShe has her two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
      }
    }
    if (isAlive("sela")) {
      t += `\n\n"He could not see if anybody had noticed," says Sela. "He did it again anyway, and he was not late. People ask me what the circles are for. I have never been able to say. I am going to tell them about this."`;
      if (state.promises.sela === "made" && (entry.sela || (renderingSavedScene && f.prom_sela_alluded))) {
        t += `\n\nThen she says something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one sentence. I have used a little of it today."`;
      }
    }
    return t;
  },

  act3_reckoning_cut: () => {
    const f = state.flags;
    let t = `Before the torch is lit, somebody says, "Listen." There's a tapping on the other side of the metal. He's giving you the time.

It takes six hours. What you cut out of the spine can't be put back, and you can hear him all the way through it, once a minute. ${isAlive("elias")
      ? f.elias_power === "limited"
        ? `Elias wouldn't light the torch until he'd had it from you as an order. Now he has it, and he won't let anybody spell him.`
        : `Elias has the torch, and he won't let anybody spell him.`
      : `You pass the torch along when your arms go.`} Then the last edge drops, and the tapping stops, as if somebody had put down a pencil.

You can smell how long it's been. Then you see the paper. It's pinned to the walls, and it's hung across the middle on a wire, like washing. He has worked out where he was every four hours, by hand, for nineteen days, and he has kept every sheet. Jiro is taking them down for you, in order.

He won't come out until you've got them all. "Mind that one," he says. "It isn't quite dry."`;
    // SUN-SECOND-RUN-01: he comes back to the crew this run still has
    if (f.crisis === "vent" && !isAlive("amara") && !isAlive("sela")) t += ` Then he's out, and he looks for two people who aren't there. He doesn't ask. He looks at you until you have to look at something else.`;
    else if (isAlive("sela")) t += ` There's a row of chalk marks on the deck where he steps out. They're in fives, with four left over at the end. Sela has the chalk. "Yes," says Jiro. "That's what I made it."`;
    if (f.burn_unverified) t += `\n\n"Somebody flew here on my old numbers," he says. He holds out his hand for the burn log. He reads it standing up. When he gives it back, he uses both hands, and he looks a little pale.`;
    if (isAlive("tomas") && state.recovered.tomas && !f.tomas_scapegoated) t += `\n\nTomas is at the back. He's been there for the whole of it, and he hasn't said why. "Rourke died," he says to Jiro. He looks as if he'd meant there to be more to it than that. Then he goes, before anybody can help him.`;
    else if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas isn't there. You'd had him asked. He'd sent back that he was busy, and he hadn't said what with.`;
    return t + `\n\nThey've already chalked him up on the board, where the line used to be. He looks at it for longer than it takes to read.

"We aren't lost," says Jiro. "I'd like to say that first. I can show you to the kilometer where we are. It's only that there's nothing near it."`;
  },

  act3_reckoning_briefing: () => {
    const f = state.flags;
    let t = `Jiro has turned off the galley lights and stood one lamp on the floor. "That's where we started," he says. Then he walks away from it, counting under his breath, out of the hatch and down the corridor, until all you've got is his voice. "This is us," it says. "To inside forty kilometers. You can put the lights on."

He comes back with the rest of it on a card.

"The window opens on day one hundred and eighty-one, and it closes on day one hundred and eighty-four," says Jiro. "I'm counting from the breach. There's one way in, and one go at it.${f.planet ? ` The fourteen months was from the first sweep, at the old thrust. You can stop using it.` : ``}${f.margin_spent_extra ? ` We waited a cycle before we burned, so it's a narrower way in than it was.` : ``} To go down we'd want ten out of the stores, and six people, and most of a hull, and most of a vault.${f.vault_sacrifice === "living" ? ` We don't have most of a vault. I thought that I'd better be the one to say so.` : ` I'd like somebody else to remember the ten, in case I don't.`}"`;
    if (f.planet === "deferred") t += `\n\nIt's the planet that you'd said could wait. Everybody knows that it is, and they're all careful not to look at you. It has a date now. It hasn't got an order.`;
    else if (f.planet !== "committed") t += `\n\n"A way into what?" somebody says. He'd forgotten that you wouldn't know. He draws it on the back of the card. It's a circle. It's a planet, he says, ice over rock, and it doesn't belong to any star. He looks at the circle, and then he shades it in. Nobody has said that you're going.`;
    t += f.planet === "committed" ? `\n\nYou'd told them about that planet when it was hardly more than a rumor. Now it has opening hours. Three days isn't very long. People have been late for things by more than that.`
      : `\n\nIt has gone quiet. It was easier when nobody knew. You could've been nearly anywhere, and some of it was nice.`;
    if (isAlive("lena")) {
      t += `\n\n"He's done one for me as well," says Lena. "I asked him to. It's ninety to a hundred and twenty cycles, and it's sound. I went over it for mistakes, and I was quite thorough."

"I'm sorry," says Jiro.

"Don't be. You've got lovely clear figures."

The card's on the table, with one hundred and eighty-one on it. They all look at that, and then they all find something else to look at.`;
      if (f.rourke === "stopped") t += `\n\nShe has Rourke's chart under hers. "'Treatment stopped, by order,'" she reads. "I was going to tidy that up. I don't think I will. It's right, and it's short."`;
    }
    if (isAlive("sela")) t += `\n\n"I am glad that I have been told," says Sela. "I expect to be less glad later on. I would like it remembered, for Jiro, that I was glad first."`;
    if (isAlive("amara")) t += `\n\nAmara has the loan of his pencil. She writes on the back of her hand, and reads it, and pulls her sleeve down over it. By the time that he wants the pencil back, she's gone.`;
    return t;
  },

  act3_lethal_lena_clock: () => {
    const f = state.flags;
    let t = state.promises.lena === "kept" || state.promises.lena === "broken" ? `The shared line was the one that you'd both been dreading. This isn't that one.\n\n` : ``;
    t += `You've only come for a headache pill. Lena gets it down for you, and pours the water, and gives you the cup. Then she sits down on the deck. She does it quite neatly, as if there had been a chair.

Something over the bench has started to ring. "Would you turn that off?" she says. "It's only me."

It's her blood count, going over the red limit. ${leftBehind("jiro") ? `She'd picked the limit herself.` : `She'd picked the limit herself, on the night that Jiro gave her the number.`} She has you pass her the triage slate. She writes her name on it, and RED, and the time, and she gets the time right.`;
    if (f.lena_authority === true) t += `\n\nHer initials go next to it. You'd told her on the first day that she needn't ask, and she isn't asking. She's letting you know.`;
    else if (f.lena_authority === false) t += `\n\nThen she holds the slate up to you, from the deck. "You'd better," says Lena. "It's your rule. You've signed for everybody else. If I leave you off mine, it'll look like favoritism."`;
    if (f.lena_regen) t += `\n\n"I've had the regenerative," she says. "It was very good. It got me to about here."`;
    if (state.romance.lena) t += `\n\nShe waits until your head's down next to hers. "I won't have it be on account of the ${state.pursuit.lena ? "nights" : "night"}," she says. "Do it for the ship's doctor, or leave it. The other one couldn't stand to be a reason."`;
    t += `

She goes through what there is with her eyes shut, to keep it in order. ${state.supplies >= 8 ? `You could open all of the sterile packs that are left, and the last of the stabilizer, and build a sealed circuit out of them. It would keep her working. It wouldn't make her well. Or you could` : `A sealed circuit would keep her working. It wouldn't make her well. It takes more sterile packs than there are. You could`} run her off the line to the vault cradles. That's clean power, and it would take ten off what the vault can keep alive.

"Or you could let me be," says Lena. "I'd get to the end of the watch. I'd like that to be on your list, so I've put it on."`;
    return t + livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
  },

  act3_vault_face: () => {
    const f = state.flags;
    let t = `Nobody leaves a lamp burning in the vault, because of the power. Tonight somebody has brought their own. ${{
      living: `By its light you can see the gauges. They're lower than they were, and it's by the amount that you said.`,
      future: `By its light you can see the gauges. They haven't moved. You'd had to come down here with your sleeve over your hand, because the rail was too cold to hold.`
    }[f.vault_sacrifice] || `There's frost on everything that it shines on.`}`;
    if (isAlive("sela")) return t + `

It's Sela. She's sitting on a crate at the manifest terminal, with the lamp beside her. She holds up one finger, without turning round. You wait.

"E-6103," she reads. "Female. Both donors deceased. Jakarta arcology. Name, Noor." The finger comes down. "Thank you," she says. "I do not like to stop in the middle of a person."

She has a pencil on a string, and she makes a tick with it.

"I read one out every day, so that somebody has," says Sela. "There are one hundred forty thousand and six, and I know how that will end. So I started close to Noor. I wanted to be sure of meeting one who was called something. There is a box for it, and nearly everybody has left it empty. I think that they were being kind. These two could not manage to be kind. They had a daughter for the length of one form."

She moves the lamp, and shifts along. There's room on the crate for somebody else.`;
    if (isAlive("elias")) return t + `

"Twenty-seven," somebody is saying. "Present."

It's Elias. He has stood his flashlight on a shelf, and he's at attention in front of the manifest terminal. He sees you. He finishes the line that he's on, because it would be worse to stop.

"It's the roll," he says. "I call one a shift. There are one hundred forty thousand and six." He turns the terminal round, so that you can see it. "I went ahead, once. I wanted to know if any of them had a name. This one has. E-6103. Noor. Her people were in Jakarta. They're dead. They'd filled in the box."

He squares the terminal up with the edge of the shelf.

"I've counted everybody that I ever had charge of," says Elias. "Twice a day. It didn't seem right that there wasn't anybody counting these."`;
    return t + `

There's nobody with it. It's standing on an upturned drum, next to the manifest terminal, and it's nearly flat. You turn the terminal round, to see how far they'd got.

It's one hundred forty thousand and six lines long. Every line ends in a box for a name, and every box is empty. You go on reading for a long time. You couldn't say why. E-6103 is female, and her donors were in Jakarta, and they're both dead, and the box says NOOR.

You read that one again, out loud. It sounds like somebody being called in for supper.`;
  },

  // SUN-THIRD-RUN-02: the time, read out to nobody.
  vess_signal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = `The long-range board is telling you the time.

It's a woman's voice, and it's quite flat. It says the hour, and the minute, and then it says a date. ${mira ? `Mira has her hand up for quiet. "It isn't ours," she says. "I've been taking the noise off that channel since breakfast. She was underneath."` : `It isn't the ship's voice. The filters have been taking the noise off that channel since breakfast, and she was underneath.`} The log says that there's been something on that channel for eleven months. There's been a crew for less than that.${{
      chase: f.tug ? ` The tug never sounded like this.` : ` You turned the ship round once for a signal, and it never turned into anybody. This is somebody.`,
      ignore: ` You logged a signal once, and left it. It never stopped to breathe. This one does.`,
      study: ` You got forty percent of a name out of a signal once. This isn't that name. You can hear all of it.`
    }[f.signal] || ``}

"Authentication request, protocol three," she says. "Dawnbreak fragment. One aboard. That's me. I'm the survivor, there isn't another. Request docking on your aft collar. Acknowledge." Then she tells you the time again.

She's had nobody to tell for six years.`;
    if (mira) t += `\n\nMira is drawing on the back of her hand, because it's nearer than the board. "She goes past us once," she says. "There. We'd have to burn to meet her, and we don't get that back. And she's got a relay that has to be kept running, and it'd be running off us."`;
    else t += `\n\nThe board has drawn two lines, and they cross once. You'd have to burn to meet her, and you don't get that back. She has a relay that has to be kept running, and it would be running off you.`;
    if (isAlive("elias")) t += `\n\n"She has our number," says Elias. "She's had it all this time, and she waited till she was close to say so. I'd have done the same. That's what worries me."`;
    return `${t}

It has to be now. ${f.power === "cut" ? `You wouldn't be able to turn the lights back on that you cut` : `The lights in the outer ring would have to come down`}, and the air would take longer to get round.

${anyLeftBehind() ? `Nobody says anything about the last time. She has stopped reading out the minutes.` : `She has stopped reading out the minutes. It's so that she'll hear you.`}`;
  },

  // SUN-THIRD-RUN-02: everybody at the collar, before the hatch.
  vess_boarding: () => {
    const f = state.flags;
    let t = `Nobody has arranged it, but everybody who can be spared is standing at the aft collar, and somebody has swept the deck.

${f.collar_end ? `The needle comes up to the line and stays there, and the ship lets out a long, low complaint.` : `The fragment can't steer. You've had to put the collar over it, like a cup over a spider, and the whole ship complains about it.`} The hatch opens about a hand's width, and stops. "Is it all right?" says somebody on the other side. Then it opens.

It's a very tall young woman in a suit that's mostly patches. She's twenty-two. She has to duck, and she's so used to ducking that she does it again on your side, where there isn't anything. Her hair's nearly white. It comes down past her collar, and there isn't a strand of it out of place. She's Vess, and she did the comms on Dawnbreak.${{
      living: ` The warm air has got to her. You can see it go up her sleeves. She shuts her eyes, and she doesn't seem to know that she's done it.`,
      future: ` She looks along the dark corridor behind you. "You're feeding something," she says. "Good. I turned mine off a bit at a time as well."`
    }[f.vault_sacrifice] || ``}

"I had something ready," she says to you. "I've had eleven months, with your number in my log, every night. First I did the names of my crew, out loud. Then I did you. You were the only one on the list who could've answered." It goes wrong on "answered." She puts it right, and says it again.

Somebody has already found a pen, and put VESS on the board.`;
    if (isAlive("lena")) t += `\n\n"I'm a doctor, and I'm going to be a nuisance," says Lena. She already has two fingers on Vess's wrist. "That's six years of one person's air. I'll want blood, and I'll want to see you walk. You may say hello first."`;
    if (isAlive("amara")) t += `\n\nAmara gives her a cup. It's hot, and she doesn't say what's in it. Vess thanks her for it, and then she thanks the cup.`;
    return t;
  },

  // SUN-THIRD-RUN-02: written on her hand.
  vess_offer: () => {
    const f = state.flags;
    let t = `"Hold on," says Vess. "I've got it written down." She turns her hand over, and looks at the palm of it, and then she shuts it again. She has washed her hair. It has run.

You've come up to the observation blister to look at the stars, and she was here first. She's out of the suit. It's the first time that you've seen where her shoulders are. Everything that she has on is clean, and it's all been folded in the same places for years.${{
      relieved: ` "Somebody took my watch," she says. "I'd three hours with my hands empty. This is what came of it."`,
      stripped: ` She has hung her coil of good wire on the rail, where other people would put a coat.`
    }[f.dawn_end] || ``}${f.dawn_door === "waited" ? ` The gray jumper is over the rail, inside out, to air.` : ``}

"It said, good evening," says Vess. "Then it said that I'd like to be with you, if you'd like that. There was a bit in the middle about the statistics. They're terrible. I read all of the manuals, and there's a table." She rubs her hand on her leg. "I know that it's early. I did six years of not early. If it's no, you say no, and I'll log it, and I'll still save you a seat."`;
    if (f.vault_sacrifice === "future") t += `\n\n"I saw the vault order go by," she says. "You kept all of them. I'd have kept them. Then I'd have wanted somebody to come and sit with me, so I thought that I'd say."`;
    else if (f.vault_sacrifice === "living") t += `\n\n"I saw the vault order go by," she says. "You took from the vault, and you kept your people warm. I didn't know that anybody was still doing that. I looked up who'd signed it."`;
    const lost = (state.dead || []).filter(k => k !== "rourke" && crew[k]);
    if (lost.length) t += `\n\n"I've put ${whatRemainsJoinNames(lost)} on my list," she says. "The one that I read out at night. I never met ${lost.length === 1 ? "that one" : "any of them"}. I hope that's all right."`;
    const warm = ["lena", "mira", "amara", "sela"].filter(k => state.romance[k] && isAlive(k));
    t += warm.length
      ? `\n\n"And there's ${whatRemainsJoinNames(warm)}," she says. "I do comms. I'd have to be very bad at it not to know. I wouldn't want you to stop. I've shared one cupboard with nobody for six years. I think that I could share."`
      : `\n\n"It might be that I'd like anybody who answered," she says. "I thought of that. So I went round and stood next to everybody for a bit. It's you."`;
    return `${t}

She has run out of hand. She looks at you, and it's plain that this is the part with no table.`;
  }
});

Object.assign(THIRD_LATE, {
  // scenes-15.js
  observation_nightshift: () => `Jiro has his charts out under the big window. He's got one small lamp, and he keeps moving it, and it hasn't helped.

"I've taken the night shift back," he says. "You could always trust the instruments more when nobody was walking about."

"I wanted to know how long it took somebody to work out the burn that got us off the pad," says Jiro. "I'd thought, one very bad night. It was finished nine weeks before the cascade. It was asked for in June." He turns a sheet of paper round, and puts his finger under the line for the name. There isn't one.`
});
