// Sunsplitter — tellings-3-jiro-and-vess.js
// Finding Jiro, the watch before Vess, and Vess coming aboard, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  course_open: () => {
    const f = state.flags, reach = courseReach(), second = f.course_leg === "second", mira = isAlive("mira");
    if (reach.length === 1) return `There's one more trip in the small tanks, thanks to the tender, and then they're dry.

The other mark hasn't gone anywhere. It ${COURSE_PLACES[reach[0]].sight}. Do you go?`;
    let t = `${second ? `There's fuel in the small tanks again. It's drips, from everywhere, and it's enough to go round the corner once and come back.` : `There's a bit of fuel in the small tanks. You could go round the corner with it, and come back.`} Two things are near enough to visit, and you can only visit one of them.

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
    if (second && f.course === "blister" && isAlive("jiro")) t += `\n\nJiro: There are two more of them. I'm sorry. I only do where.`;
    else if (isAlive("jiro")) t += `\n\nJiro: I can tell you where they are. I can't tell you what they are. That's usually when people leave the room.`;
    else if (second && isAlive("elias")) t += `\n\nElias: One. And you don't find out about the other. You'd think it'd get easier.`;
    else if (isAlive("elias")) t += `\n\nElias: You'll wonder about the one you don't pick. I still count the ones I left at Tube 3. It doesn't help.`;
    if (second && mira) t += !courseSeen().length
      ? `\n\nMira: Or we stay in, and I mend the hull with it. The frames liked it last time. I have the graph.`
      : `\n\nMira: Or we stay in, and I mend the hull with it. One of the frames has started to tick. Everybody tells me that they can't hear anything.`;
    else if (mira) t += `\n\nMira: Or we stay in, and I mend the hull with it. Nobody ever looks pleased when I say that. I've been watching your faces.`;
    return `${t}\n\n${mira ? `Mira: So where are we going?` : `Where are you going?`}`;
  },

  act3_reckoning_heading: () => {
    const f = state.flags, mira = isAlive("mira"), elias = isAlive("elias");
    let t = `The blister hangs off the hull by a piece of bent spine. If the ship gives one push, the right way, it swings back in against the wall, and you can cut him out. It takes the fuel that you've been saving to stop with, at the other end. If you spend it, there's only one way down to a planet, and it's about as wide as a door.`;
    if (f.planet === "committed") t += `\n\n${f.crisis === "vent" ? `You told these people that they'd walk on that planet. That was before the lower ring. This would only have stopped you there.` : `You told these people that they'd walk on that planet. This is what you were going to do it with.`}`;
    if (mira) t += `\n\nMira: I ran a cable right past him, that first night, and I didn't know he was in there. My figures are eleven days old. I want forty minutes. I'm not missing him twice.`;
    if (elias) t += f.tether_rushed ? `\n\nElias: We went in fast for the last one, and we bent something. I'd still go fast. He's on his own air, and we can't see the gauge.`
      : f.water_vented ? `\n\nElias: With Tomas we knew that we had nine hours. With Jiro we don't know how long there is. I'd go now.`
        : leftBehind("tomas") ? `\n\nElias: We let the last one go. I'm not bringing it up. This one's on his own air, and we can't see the gauge.`
          : `\n\nElias: He's on his own air. We can't see the gauge. I'd go now.`;
    if (isAlive("tomas") && state.recovered.tomas) t += f.crisis === "vent" ? `\n\nTomas: I'd want to go and get him too. But it's the fuel that we stop with. We can't land, I know that, not since the lower ring. I'd still like to be able to stop.`
      : f.trays_dead
      ? `\n\nTomas: You've lost one garden already getting a man home, and I was the man. But if we get there and we can't stop, there'll be good ground going past the window. I'd like it written down that somebody said so.`
      : `\n\nTomas: I'd want to go and get him too. But if we get there and we can't stop, there'll be good ground going past the window, and all of us looking at it, and him as well.`;
    return `${t}\n\n${mira ? `Mira: So do we go, Commander? And do I get my forty minutes?` : elias ? `Elias: So do we go, Commander?` : `Do you go and get him?`}`;
  },

  act3_reckoning_pattern: () => {
    const f = state.flags, entry = act3ReckoningAllusionsOnEntry, mira = isAlive("mira");
    let t;
    if (mira) {
      t = `Mira has found out what keeps nudging the ship. ${{
        chase: `${f.tug === "shut" ? `The last thing that kept repeating itself was a tug, and there was nobody alive in it.`
          : f.tug ? `The last thing that kept repeating itself was two people asking for their berths, and you were four days late for them.`
            : `The last thing that kept repeating itself turned out to be nobody.`} So she has checked this one six times.`,
        ignore: `You logged the last thing that kept repeating itself, and you flew on. So she has put this one on paper, and she stands there until you've read it.`,
        study: `You once gave her three hours of power to listen to the dark with, and she got into the habit.`
      }[f.signal] || `She hasn't sat down. That's how you know it's something.`}

She taps it out for you on the console. Four taps, and a rest, and four taps.

Mira: Every six hours, for nineteen days. That's somebody's hand, in the navigation blister. It's Jiro. He's alive.`;
      if (state.promises.mira === "made" && (entry.mira || (renderingSavedScene && f.prom_mira_alluded))) {
        t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
      }
    } else if (isAlive("elias")) {
      t = `Elias has found out what keeps nudging the ship.

Elias: Four pushes. A rest. Four more. Every six hours, for nineteen days. Machines don't rest. That's Jiro, in the blister.`;
    } else {
      t = `You've found out what keeps nudging the ship. It's in the wear log. Four pushes, and a rest, and four more, every six hours, for nineteen days. Machines don't rest. It's Jiro, in the navigation blister.`;
    }
    t += `\n\nThe blister came off in the breach, with him on watch in it. It has no radio, and nobody thought that there could be enough air. He was on the first list of the missing.`;
    if (leftBehind("tomas")) t += `\n\nNobody says anything. You're all thinking about a green light.`;
    // SUN-FEWER-TAPS-01: one of the two says something
    t += firstSaid(
      isAlive("tomas") && state.recovered.tomas && `\n\nTomas: Then he's been sitting out there ${f.priority === "ration" ? "while you all went short, and you thought that he was one of the reasons" : "for nineteen days, listening for you"}. I used to hold my breath, to hear better.`,
      isAlive("lena") && `\n\nLena: Nineteen days of his own breath. ${f.crisis === "self" ? "You had four minutes of it, and you couldn't do up your buttons. " : ""}Go and get him.`);
    if (isAlive("lena") && state.promises.lena === "made" && (entry.lena || (renderingSavedScene && f.prom_lena_alluded))) {
      t += `\n\nThere are two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
    }
    if (isAlive("sela") && state.promises.sela === "made" && (entry.sela || (renderingSavedScene && f.prom_sela_alluded))) {
      t += `\n\nThen there's something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one promise. I have used a little of it today."`;
    }
    return `${t}\n\n${mira ? `Mira: He thinks that nobody has noticed. What do you want to do?` : `He thinks that nobody has noticed. What do you do?`}`;
  },

  // SUN-SECOND-TELLING-02: what comes out of the hole, in order.,

  // SUN-SECOND-TELLING-02: what comes out of the hole, in order.
  act3_reckoning_cut: () => {
    const f = state.flags;
    let t = `It takes six hours to cut through to Jiro. ${isAlive("elias")
      ? f.elias_power === "limited"
        ? `Elias waited until you'd said the word, and then he picked up the torch, and he hasn't put it down since.`
        : `Elias did all of it. Two people offered him a rest, and he told each of them that he was nearly there.`
      : `You did it an hour each. Nobody talked.`}

A piece of the wall lies on the deck, ticking. A roll of paper comes out through the hole, and then another. It's ${blisterDays()} days of star charts, one every four hours, all worked out by hand.

After the last roll there's a man. He looks at the edge of the hole, and runs his thumb along it.`;
    // SUN-SECOND-RUN-01: he comes back to the crew this run still has. SUN-FEWER-TAPS-01: one of these, and Tomas.
    t += firstSaid(
      f.crisis === "vent" && !isAlive("amara") && !isAlive("sela") && `\n\nHe counts the people who've come to meet him. He does it a second time, and after that he looks at the floor.`,
      f.burn_unverified && `\n\nJiro: May I see the burn?\n\nNobody has even given him any water. He reads all of it, and hands it back, and doesn't tell you what he thought.`,
      isAlive("sela") && `\n\nSela is standing nearest. She holds up ten fingers, and then ${blisterDays() === "twenty" ? "ten more" : "nine"}. He nods.`);
    if (isAlive("tomas") && state.recovered.tomas && !f.tomas_scapegoated) t += `\n\nTomas is standing a long way back. "Rourke's dead, Jiro," he says. "The first day." Jiro shuts his eyes. When he opens them, Tomas is already walking away.`;
    else if (isAlive("tomas") && state.recovered.tomas) t += `\n\nSomebody went to tell Tomas, and he hasn't come.`;
    return `${t}\n\nJiro: I can tell you where we are, to inside forty kilometers. I think that you should sit down first. When do you want it?`;
  },

  act3_reckoning_briefing: () => {
    const f = state.flags;
    let t = `Jiro has covered the big table with charts. He knows where you are, to inside forty kilometers. ${f.planet === "deferred" ? `There's a planet that you can reach. It's the one from the first sweep, the one you said could wait.` : f.planet !== "committed" ? `There's a planet that you can reach. It has no star. It's rock, with ice on it.` : `He has a date for the planet that you gave them.`}

Jiro: ${f.planet ? `It isn't fourteen months anymore. ` : ``}The window opens on day 181, counting from the breach, and it closes on day 184. There's one line in. ${f.margin_spent_extra ? `It was wider before we waited a day.` : `We may try it once.`}`;
    t += `\n\nJiro: To land, we'd want ten percent in the stores, over a third of a hull, two thirds of a vault, and six people who'll do as you say.${f.crisis === "vent" ? `\n\nJiro: We don't have the six. We haven't since the lower ring. So it's a place to go, and not a place to land.` : f.vault_sacrifice === "living" ? ` And the restart package, and we burned that.` : ` I'd start putting the ten aside.`}`;
    if (isAlive("lena")) {
      t += `\n\nLena: I had him work out how long I've got, while he was at it. Ninety to a hundred and twenty days. He wouldn't round it up.

One hundred and eighty-one is up on the board behind her, quite large. Nobody does the sum.`;
    }
    if (isAlive("amara")) t += `\n\nAmara's chair is empty. She was in it a minute ago, and she has taken his pencil.`;
    return `${t}\n\nJiro: ${f.planet === "committed" ? `That's when.` : `I'm not telling you that we should. I'm only telling you when.`} Is there anything else?`;
  },

  // SUN-SECOND-TELLING-02: she takes her own blood. The two ways out, and the ten, are the same.,

  // SUN-SECOND-TELLING-02: she takes her own blood. The two ways out, and the ten, are the same.
  act3_lethal_lena_clock: () => {
    const f = state.flags;
    let t = `Lena is taking somebody's blood, one-handed, with the strap in her teeth. It's her own arm. She feeds the sample in, and an alarm goes off. She reaches up and stops it without looking.

Lena: That'll be me. ${leftBehind("jiro") ? `I set that limit. I set it high, so that it'd be a surprise.` : `I set that limit when I did Jiro's. I thought that I'd better have one too.`}

She writes her own name on the triage slate, and after it she writes RED. Then she has to hold on to the bench.`;
    t += firstSaid(
      state.romance.lena && `\n\nLena: If you do anything, do it because you need a doctor. Don't do it because of the ${state.pursuit.lena ? "nights" : "night"}. I'd know. Then I'd have to be grateful.`,
      f.lena_authority === true && `\n\nShe signs for it herself. On the first day you said that you'd never ask her to explain one.`,
      f.lena_authority === false && `\n\nLena: Every major intervention. It's your rule. Sign there, please, and don't read it out.`,
      f.lena_regen && `\n\nLena: The last regenerative bought me months. These were the months. There isn't another one.`); // SUN-FEWER-TAPS-01
    t += `\n\nLena: ${state.supplies >= (bigRun() ? 10 : 8) ? `There are enough sterile packs left to build a sealed circuit. It wouldn't cure me. It'd keep me on my feet. Or there's the vault's power, and the vault drops by ten.`
      : `A sealed circuit wouldn't cure me, but it'd keep me on my feet. There aren't enough sterile packs left to build one. There's the vault's power, and then the vault drops by ten.`}`;
    t += livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
    return t + lenaLastLine(`Lena: Or neither. Then I finish the watch, and that's what I finish. Which is it?`); // SUN-OPINIONS-02
  },

  // SUN-SECOND-TELLING-02: heard through the door. Noor, and the count, are the same.,

  act3_lethal_lena_sterile: () => `Eight packs. Lena opens them herself, because you'd only tear them, and it takes her two goes to find the corner of the first.

The circuit leaks. She swears at it, quietly, and for some time. The second time it leaks less. The third time, the trace on the wall comes down under the red line, and Lena watches it for a whole minute, in case it's lying.

"That'll do," she says. "I'm not better. I'm working." She looks past you, at the hatch. "Is that somebody waiting? Send them in."`,

  act3_lethal_lena_power: () => `You can hear the outer pumps stopping, one after another, all the way down in the vault. The number there drops by ten. It won't be coming back up.

In medical the lamps get brighter. Lena's trace comes down under the red line, and it holds. She doesn't look at it. She's reading the other one.

Lena: I'd have liked to do it the other way round. I don't know what the other way round would be.

She writes both numbers on the slate, and hangs it where you'll see it from the hatch.

Lena: There. That's two patients. Don't let me lose either.`,

  act3_lethal_lena_end: keptVault => `${keptVault ? `The number for the vault holds, all through the watch. In medical there are only the small lamps.

Everything has been left where the next person would look for it. The packs are on the tray, with the seals still on. She could have asked you again, and she didn't. There's a time on the board next to every name. The last one is 03:17, and it's next to Lena's.`
    : `${visibleLivingCrewCount() > 1 ? `Lena saw everybody. They came in with a cough, or a thumb, and some of them hadn't got anything, and she saw those as well.

The last one was a burn. She put a dressing on it, and said to come back on Thursday, and wrote THURSDAY on the board.` : `There was hardly anybody to see, so Lena saw you. She looked at your hands, and said to come back on Thursday, and wrote THURSDAY on the board.`} There's one more line under that, and it's her own. It has a time on it, 03:17, and nothing else.`}

Afterward she'd lain down on the first cot, and pulled the sheet up herself, so that nobody would have to. She had hung up her coat first.`,

  lena_last_hour: () => `"I'm not going to lie down," says Lena. "I'd only listen to myself."

So the two of you do the stocktake. It isn't due until the end of the week. She opens the cabinet, and she pulls a stool up to it for you, and gives you the slate and the pencil. She doesn't take a stool. "You're the hands tonight," she says. "I'm the auditor. There's one person aboard who can find things in here with the lights off, and that's bad practice."

You call it out by lot and she says yes, or she says nothing until you've looked again. Sutures. Saline. A box marked DO NOT USE that she tells you to count as well. "It's not a warning," she says. "It's a lot number with an opinion."

On the second shelf she stops you with one finger, takes a small glass ampoule out of her own pocket, and gives herself what's in it. She does it the way other people look at a watch. Then she takes the slate out of your hand and writes it down, with the time, and gives it back. Her writing goes downhill a little at the end. "Next shelf," she says.

${state.romance.lena ? `When you've done the bottom row she calls you by the name that only she uses. It's twice tonight. You both know what she charges for it. "Somebody's going to say that I should've spent this hour on the ward," she says. "Somebody can put it in writing. I'm where I want to be."` : lenaKissed() ? `When you've done the bottom row she looks at you for a while. "You sat with me once, and you didn't try to make anything of it," she says. "And you kissed me across a menu. I've got them both down as the right call. I'm only saying so because it's late."` : `When you've done the bottom row she looks at you for a while. "You sat with me once, and you didn't try to make anything of it," she says. "It was the right call. I'm only saying so because it's late."`}

You add it up. She adds it up. The two numbers are the same, to the ampoule, and she writes a zero in the last column and draws a box round it.

"Good," says Lena. "Now there are two of us who can do this in the dark. If it goes the wrong way, you show the next one. If it doesn't, I'll stand behind them and tut." She locks up, puts the lamp out over the sterilizer, and holds out her hand for the pencil.

"Go on," she says. "They'll want their Commander."`,

  // SUN-SECOND-TELLING-02: heard through the door. Noor, and the count, are the same.
  act3_vault_face: () => {
    let t = `There's a light on in the vault, in the middle of the night, and nobody is meant to be in there. ${{
      living: `Some of the gauges are lower than they used to be. You know who lowered them.`,
      future: `The gauges are all where they were on the day that you gave the order.`
    }[state.flags.vault_sacrifice] || `It's very cold, and it doesn't smell of anything.`}`;
    if (isAlive("sela")) return t + `

It's Sela. She's on a crate at the manifest terminal, with a blanket round her, and she's reading out loud.

Sela: E-6103. Female. Both donors deceased. Jakarta arcology. Name, Noor.

Then she waits, about as long as it would take somebody to answer.

Sela: I do one each day. There are one hundred forty thousand and six. I am going to be very late, so I did not begin at the first. I began near her, because she has a name.

Sela: Her parents never met her, and I will not meet her, and now there are two of us who know what she is called. Would you like to do one?`;
    if (isAlive("elias")) return t + `

It's Elias. He's standing up very straight in front of the manifest terminal, with his hands behind his back.

Elias: E-6103. That one's got a name. Noor. Jakarta. Both parents dead. Present.

When he sees you, he goes dark red.

Elias: It's a roll call. You can't have people aboard and not call the roll. I do one a shift. I've done twenty-seven. I went on ahead for her, because she'd got a name.

Elias: It's a hundred and forty thousand and six. I know what that comes to. Somebody has to have started. Do you want the next one?`;
    return t + `

There isn't anybody in there. The manifest terminal is on, and it's open at the first page. You sit down to turn it off, and you read it instead.

There are one hundred forty thousand and six lines. There's a box on each for a name, and the box is empty. You get used to it. Then you come to E-6103, female, both donors deceased, Jakarta arcology, and somebody has filled in the box. It says NOOR.

You say it, to find out what it sounds like in here. Your breath hangs in the air for a while afterward.`;
  },

  vess_signal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = `Somebody is calling you on the long-range radio, and this time it isn't a recording.${{
      chase: f.tug ? ` It isn't the tug. The tug is a long way behind you.` : ` It isn't the one that you turned the ship for. That one never became anybody.`,
      ignore: ` It isn't the one that you logged and left. This one stops, to give you a chance to answer.`,
      answer: ` It isn't the one that you answered. This one leaves you room to do it.`, light: ` It isn't the one that you left a light for. This one's close.`,
      study: ` It isn't the one that you got forty percent of. This one gives its whole name.`
    }[f.signal] || ``}

Vess: Authentication request, protocol three. This is Vess, on Dawnbreak, or the part of it that's still got me in it. Sole survivor. I'd like to dock on your aft collar. Acknowledge.

She has been alone on a wreck for six years. She has been calling this ship for eleven months, since before there was anybody aboard to answer.`;
    if (mira) t += `\n\nMira: I can put us beside her once. If I miss, we've spent the fuel, and she's still out there.

Mira: And her relay has to run on our power. ${f.power === "cut" ? `The lights that we cut would have to stay cut` : f.vault_sacrifice === "future" ? `The berths would have to stay dark` : `The outer ring would have to be dimmer`}, and the air would go round more slowly.`;
    else t += `\n\nYou can meet her once, and there isn't a second time. It takes fuel. And her relay would have to run on your power. ${f.power === "cut" ? `The lights that you cut would have to stay cut` : f.vault_sacrifice === "future" ? `The berths would have to stay dark` : `The outer ring would have to be dimmer`}, and the air would go round more slowly.`;
    if (isAlive("elias")) t += `\n\nElias: She's had her ear against our wall for eleven months. I'd let her in. Then I'd ask her what she knows.`;
    if (anyLeftBehind()) t += `\n\nNobody mentions the last person who waited for you.`;
    return `${t}\n\nVess: I can wait. I'm very good at it. Are you there?`;
  },

  vess_boarding: () => {
    const f = state.flags;
    let t = `${f.collar_end ? `The pressure comes level, with a groan that goes the whole length of the ship.` : `What's left of her ship can't steer. You bring yours round to it, and the collars meet, with a groan that goes from one end to the other.`} The hatch opens.

This is Vess. She's twenty-two, and she's tall, and most of her is elbows. Her hair is long and nearly white, and it's tied back so neatly that you wonder who it was for.${{
      living: `\n\nIt's warm on your side. She puts one hand out into it, before the rest of her comes through.`,
      future: `\n\nIt's dark on your side, because the vault has the power. She nods at it, as if it were somebody that she knew.`
    }[f.vault_sacrifice] || ``}

Vess: Commander. You're in my log. I read out our dead every night, so that somebody had, and then I read out your ship's number, and then I turned off the light.

Her voice is quite level until the last word. She coughs, and tells you what time it is.`;
    if (isAlive("lena")) t += `\n\nLena: Six years of the same air. I want her blood, and I want to look at her bones. You can have her for five minutes.`;
    if (isAlive("amara")) t += `\n\nAmara has brought something hot, in a cup. Vess holds it under her face with both hands. It's a while before she remembers that you can drink it.`;
    return `${t}\n\nVess: I'd a list of things to say to you. Eleven months, it took. I can't find it. What happens now?`;
  },

  // SUN-SECOND-TELLING-02: the same offer, on a form.
  vess_offer: () => {
    const f = state.flags;
    let t = `Vess has filled in a form. She holds it out to you in the observation blister, at the full length of her arm, and looks out of the window while you read it. REQUEST, it says, and after that, in block capitals, ONE (1) ATTEMPT. There are three lines under REASON. All three have been crossed out.

She has got out of the suit, and into a clean underlayer, and her hair is still wet.${{
      relieved: ` "I'd three hours with nothing to do," she tells the window. "So there were drafts."`,
      stripped: ` There's a coil of good wire round her wrist, like a bracelet. She doesn't seem to know.`,
      hand: ``
    }[f.dawn_end] ?? ` You let Dawnbreak go this morning. She pulled the lever herself, and gave the time, and that was all she said about it.`}${f.dawn_door === "waited" ? ` She has put the gray jumper down next to her, folded very square.` : ``}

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
    const f = state.flags, reach = courseReach(), second = f.course_leg === "second", mira = isAlive("mira");
    if (reach.length === 1) return `The tender's fuel will do one more stop. After that the small tanks are empty, and there's nothing left to fill them with.

There's only the other mark now. It ${COURSE_PLACES[reach[0]].sight}. Is it worth the last of the fuel?`;
    let t = `${second ? `Somebody has been round the small tanks with a dipstick again. It comes to one more trip, out and home.` : `The small tanks have a hand's width of fuel in the bottom. It's enough to go and look at something, and come home.`} There are two somethings, and neither of them is on the way to the other.

${reach.map((key, i) => `${i ? "The other" : "One"} ${COURSE_PLACES[key].sight}.`).join(" ")}`;
    if (second && f.course === "blister" && isAlive("jiro")) t += `\n\nJiro: Two positions. They're very good ones. Nobody ever says so.`;
    else if (isAlive("jiro")) t += `\n\nJiro: They're both exactly where I say they are. I've never liked guessing out loud.`;
    else if (second && isAlive("elias")) t += `\n\nElias: Pick one. I still think about the last lot.`;
    else if (isAlive("elias")) t += `\n\nElias: There's fuel for one. So we'll never know if it was the right one.`;
    if (second && mira) t += !courseSeen().length
      ? `\n\nMira: Or I could have it for the hull again. It's been quiet since the last time. I keep stopping to listen to it.`
      : `\n\nMira: Or I could have it for the hull. There's a frame aft that moves when you put your hand on it.`;
    else if (mira) t += `\n\nMira: Or I could have it for the hull. I know it isn't a story. I know you'll all want the story.`;
    return `${t}\n\n${mira ? `Mira: Which one do I spend it on?` : `Which one do you spend it on?`}`;
  },

  act3_reckoning_heading: () => {
    const f = state.flags, mira = isAlive("mira"), elias = isAlive("elias");
    let t = `There's a red line on the propellant gauge. Somebody painted it there before you ever left, and under it they painted DO NOT. What's below the line is for stopping with, at the other end.

A bent piece of the spine is all that holds the blister on. It would take nearly all of what's under that line to swing it back in against the wall, where you could cut Jiro out. ${f.planet === "committed" ? `You've promised these people a planet, and you'd be coming in to it at a run.` : `Wherever you go after that, you'd be coming in at a run.`}`;
    if (mira) t += `\n\nMira: The last thing that I had from that blister is eleven days old. I haven't checked it. Give me forty minutes. Then there's a figure, and if it's wrong, you can be angry with me.`;
    if (elias) t += f.tether_rushed ? `\n\nElias: We hit the last one too hard. I know. I'd still go now. It's his air, and he's the only one who can read the gauge.`
      : f.water_vented ? `\n\nElias: We knew that Tomas had nine hours. Nobody knows what Jiro has. I'd go now.`
        : leftBehind("tomas") ? `\n\nElias: We didn't go for the last one. That's done. There's a man breathing in there, and I don't know how much he's got to breathe.`
          : `\n\nElias: I don't know how much air he's got. I'd go now, before it runs out.`;
    if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas: ${f.trays_dead ? `You broke a garden getting me home, Commander, so I know how it looks when it's me that says it.` : `You came for me, Commander, and I'd be out there yet if you hadn't.`}\n\nTomas: ${f.crisis === "vent" ? `But that fuel's for stopping. I know that we can't land, not since the lower ring. I'd still like to be able to stop.` : `But that fuel's for landing. If we use it now, there may come a day when there's the ground, and we can't stop.`}`;
    return `${t}\n\n${elias ? `Elias: It's your line to cross, Commander. Do we cross it?` : mira ? `Mira: Do we go over the line, or don't we?` : `Do you go over the line for him?`}`;
  },

  act3_reckoning_pattern: () => {
    const f = state.flags, entry = act3ReckoningAllusionsOnEntry, mira = isAlive("mira"), again = `The last time that something out there said the same thing over and over`;
    let t;
    if (mira) {
      t = `${{
        chase: `${again}, ${f.tug === "shut" ? `nobody had been alive in it for days.` : f.tug ? `you went, and you were four days late.` : `you went to look, and it stopped.`} So Mira has waited until she was sure, and then she has come to fetch you.`,
        ignore: `${again}, you told everybody to keep going. So Mira hasn't sent you a report. She has come to fetch you.`,
        study: `Mira leaves the noise on when she's working now, ever since you let her listen to it. This isn't in the noise, but it's how she got into the habit of hearing things. She has come to fetch you.`
      }[f.signal] || `It's the middle of the watch, and Mira has come to fetch you. She won't tell you what for. She walks quite fast.`}

It's the attitude log, nineteen days of it on the one screen, so small that the numbers are only gray. There's something in the gray, like the stitches along a hem. Four dots, and a space, and four dots.

Mira: It's the ring, being nudged, every six hours. A sensor can go wrong, but it doesn't go wrong on time. There's somebody's thumb on the button.`;
      if (state.promises.mira === "made" && (entry.mira || (renderingSavedScene && f.prom_mira_alluded))) {
        t += `\n\nShe drops her voice. "Junction eleven quoted the dead at me again," says Mira. "I quoted you back. It let me in."`;
      }
    } else if (isAlive("elias")) {
      t = `Elias has taken on the wear log, because nobody else had the hours for it.

Elias: The ring's moving. Four nudges, a gap, four more. Then nothing for six hours, and then it does it again. It's done it for nineteen days. Nobody told it to. Somebody's telling it to.`;
    } else {
      t = `There's a flag on the wear log. The ring has been moving, a hair at a time: four nudges, a gap, four more, and then nothing for six hours. It has done that for nineteen days. Nobody aboard has told it to.`;
    }
    t += `\n\nThat can only be the navigation blister. It was torn away in the breach, and nobody went to look, because there couldn't have been anybody. It was Jiro's watch. His name's still on the board, with a line through it.`;
    if (leftBehind("tomas")) t += `\n\nNobody mentions the annex. You can hear them not mentioning it.`;
    // SUN-FEWER-TAPS-01: one of the three says something
    t += firstSaid(
      isAlive("tomas") && state.recovered.tomas && `\n\nTomas: ${f.priority === "ration" ? "You all went short, and somebody will have said a few words over the paste, and all that time there he was" : "I used to tell myself that nobody had it worse than I did, out there, and all that time there he was"}, working. I've a thing to say to that man. It'll keep until he's had a wash.`,
      isAlive("sela") && `\n\nSela: He could not see if anybody had noticed. He did it again anyway, and he was not late. People ask me what the circles are for. I am going to tell them about this.`,
      isAlive("lena") && `\n\nLena: Get him in before he's too tired to do it. ${f.crisis === "self" ? "Four minutes, and you tried to tip me. " : ""}He'll have a head like a dropped plate, and he won't make a fuss. I don't like it when they don't.`);
    if (isAlive("lena") && state.promises.lena === "made" && (entry.lena || (renderingSavedScene && f.prom_lena_alluded))) {
      t += `\n\nThere are two fingers on your wrist before you've noticed. "Inventory: one promise, stable," says Lena, so that only you can hear. "I check it more often than I check you."`;
    }
    if (isAlive("sela") && state.promises.sela === "made" && (entry.sela || (renderingSavedScene && f.prom_sela_alluded))) {
      t += `\n\nThen there's something else, and it's only to you. "I have inventoried what you have given me," says Sela. "It is one promise. I have used a little of it today."`;
    }
    return `${t}\n\n${mira ? `Mira: I haven't touched anything. What do I do?` : `Nobody has touched anything. What do you do?`}`;
  },

  act3_reckoning_cut: () => {
    const f = state.flags;
    const silent = f.blister_trouble === "quiet" && f.blister_end; // trouble_quiet: everybody has just listened for it, and it didn't come
    let t = `${silent ? "" : `Before the torch is lit, somebody says, "Listen." There's a tapping on the other side of the metal. It's Jiro, and he's giving you the time.

`}It takes six hours to cut through to him. ${isAlive("elias")
      ? f.elias_power === "limited"
        ? `Elias wouldn't light the torch until he'd had it from you as an order. Now he has it, and he won't let anybody spell him.`
        : `Elias has the torch, and he won't let anybody spell him.`
      : `You pass the torch along when your arms go.`} Then the last edge drops${silent ? "" : ", and the tapping stops"}.

It's all paper in there, hung up on a wire, like washing. He has worked out where he was every four hours, for ${blisterDays()} days. He won't come out until you've got every sheet.`;
    // SUN-SECOND-RUN-01: he comes back to the crew this run still has
    t += firstSaid( // SUN-FEWER-TAPS-01: one of these, and Tomas
      f.crisis === "vent" && !isAlive("amara") && !isAlive("sela") && `\n\nThen he's out, and he looks for two people who aren't there. He doesn't ask. He looks at you until you have to look at something else.`,
      f.burn_unverified && `\n\nJiro: Somebody flew here on my old numbers.\n\nHe holds out his hand for the burn log, and he reads it standing up. When he gives it back, he looks a little pale.`,
      isAlive("sela") && `\n\nSela has chalked the days on the deck where he steps out. They're in fives, ${blisterDays() === "twenty" ? "and it comes out even" : "with four left over"}.`);
    if (isAlive("tomas") && state.recovered.tomas && !f.tomas_scapegoated) t += `\n\nTomas is at the back. "Rourke died," he says. He'd meant there to be more to it than that. He goes before anybody can help him.`;
    else if (isAlive("tomas") && state.recovered.tomas) t += `\n\nTomas isn't there. He'd sent back that he was busy, and he hadn't said what with.`;
    return `${t}\n\nJiro: We aren't lost. I'd like to say that first. It's only that there's nothing near us. Shall I show you?`;
  },

  act3_reckoning_briefing: () => {
    const f = state.flags;
    let t = `Jiro has stood a lamp on the floor, in the dark. That's where you started. He walks away from it, counting, until all you've got is his voice.

Jiro: This is us, to inside forty kilometers. The window opens on day one hundred and eighty-one, and it closes on day one hundred and eighty-four, counting from the breach. ${f.planet ? `Not fourteen months. ` : ``}${f.margin_spent_extra ? `We waited a day, so it's narrower now.` : `There's one go at it.`}`;
    if (f.planet === "deferred") t += `\n\nIt's the planet that you'd said could wait. Everybody knows that it is, and they're all careful not to look at you. It has a date now. It hasn't got an order.`;
    else if (f.planet !== "committed") t += `\n\nHe'd forgotten that you wouldn't know what it's a way into, so he draws it. It's a planet, ice over rock, and it doesn't belong to any star. He shades the circle in.`;
    else t += `\n\nYou'd told them about that planet when it was hardly more than a rumor. Now it has opening hours.`;
    t += `\n\nJiro: To go down we'd want ten out of the stores, six people, most of a hull, and most of a vault.${f.crisis === "vent" ? `\n\nJiro: The six have to do it the second you say so. Since the lower ring, they don't. So we can't go down.` : f.vault_sacrifice === "living" ? ` We don't have most of a vault. I thought that I'd better be the one to say so.` : ` I'd like somebody else to remember the ten, in case I don't.`}`;
    if (isAlive("lena")) {
      t += `\n\nLena: He's done one for me as well. I asked him to. It's ninety to a hundred and twenty days. I went over it for mistakes, and I was quite thorough.`;
    }
    if (isAlive("amara")) t += `\n\nAmara has the loan of his pencil. She writes on the back of her hand, and pulls her sleeve down over it. By the time that he wants the pencil back, she's gone.`;
    return `${t}\n\nJiro: That's all that I know. What does anybody want to ask me?`;
  },

  act3_lethal_lena_clock: () => {
    const f = state.flags;
    let t = `You've only come for a headache pill. Lena gets it down for you, and pours the water, and gives you the cup. Then she sits down on the deck. She does it quite neatly, as if there had been a chair. Something over the bench has started to ring.

Lena: Would you turn that off? It's only me.

It's her blood count, going over the red limit. ${leftBehind("jiro") ? `She'd picked the limit herself.` : `She'd picked the limit herself, on the night that Jiro gave her the number.`} She has you pass her the triage slate. She writes her name on it, and RED, and the time, and she gets the time right.`;
    t += firstSaid(
      state.romance.lena && `\n\nLena: I won't have it be on account of the ${state.pursuit.lena ? "nights" : "night"}. Do it because you need a doctor, or leave it. I couldn't stand to be saved because of that.`,
      f.lena_authority === true && `\n\nHer initials go next to it. You'd told her on the first day that she needn't ask, and she isn't asking.`,
      f.lena_authority === false && `\n\nLena: You'd better sign. You've signed for everybody else. If I leave you off mine, it'll look like favoritism.`,
      f.lena_regen && `\n\nLena: I've had the regenerative. It was very good. It got me to about here.`); // SUN-FEWER-TAPS-01
    t += `\n\nLena: ${state.supplies >= (bigRun() ? 10 : 8) ? `You could open all of the sterile packs that are left, and build a sealed circuit out of them. I'd work. I wouldn't be well. Or run me off the vault's line, and it loses one in ten.`
      : `A sealed circuit would keep me working. It takes more sterile packs than there are. You could run me off the vault's line, and it loses one in ten.`}`;
    t += livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
    return t + lenaLastLine(`Lena: Or let me be, and I'd get to the end of the watch. I've put that on your list too. Well?`); // SUN-OPINIONS-02
  },

  act3_vault_face: () => {
    const f = state.flags;
    let t = `Nobody leaves a lamp burning in the vault, because of the power. Tonight somebody has brought their own. ${{
      living: `By its light you can see the gauges. They're lower than they were, and it's by the amount that you said.`,
      future: `By its light you can see the gauges. They haven't moved.`
    }[f.vault_sacrifice] || `There's frost on everything that it shines on.`}`;
    if (isAlive("sela")) return t + `

It's Sela. She's sitting on a crate at the manifest terminal. She holds up one finger, without turning round. You wait.

Sela: E-6103. Female. Both donors deceased. Jakarta arcology. Name, Noor. Thank you. I do not like to stop in the middle of a person.

Sela: I read one out every day. There are one hundred forty thousand and six, and I know how that will end. So I started close to Noor, to be sure of meeting one who was called something.

Sela: Nearly everybody has left the box empty. I think that they were being kind. These two could not manage to be kind. They had a daughter for the length of one form.

She moves the lamp, and shifts along. There's room on the crate for somebody else.

Sela: The next one has nothing in the box. Do you want to say it?`;
    if (isAlive("elias")) return t + `

Elias: Twenty-seven. Present.

He has stood his flashlight on a shelf, and he's at attention in front of the manifest terminal. He sees you. He finishes the line that he's on, because it would be worse to stop.

Elias: It's the roll. I call one a shift. There are one hundred forty thousand and six. I went ahead, once. I wanted to know if any of them had a name. This one has.

He turns the terminal round, so that you can see it. E-6103. NOOR. Her people were in Jakarta, and they're dead.

Elias: I've counted everybody that I ever had charge of. Twice a day. It didn't seem right that there wasn't anybody counting these. Will you call one?`;
    return t + `

There's nobody with it. It's standing on an upturned drum, next to the manifest terminal, and it's nearly flat. You turn the terminal round, to see how far they'd got.

It's one hundred forty thousand and six lines long. Every line ends in a box for a name, and every box is empty. You go on reading for a long time. You couldn't say why. E-6103 is female, and her donors were in Jakarta, and they're both dead, and the box says NOOR.

You read that one again, out loud. It sounds like somebody being called in for supper.`;
  },

  // SUN-THIRD-RUN-02: the time, read out to nobody.
  vess_signal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = `The long-range board is telling you the time. It's a woman's voice, and it's quite flat. It says the hour, and the minute, and then it says a date.${{
      chase: f.tug ? ` The tug never sounded like this.` : ` You turned the ship round once for a signal, and it never turned into anybody. This is somebody.`,
      ignore: ` You logged a signal once, and left it. It never stopped to breathe. This one does.`,
      answer: ` You talked to a signal once, and it went on as if you hadn't. This one has stopped talking, so that you can.`, light: ` You left a light behind for a signal once, and nobody ever said if they'd seen it. This is somebody.`,
      study: ` You got forty percent of a name out of a signal once. This isn't that name. You can hear all of it.`
    }[f.signal] || ``}

${mira ? `Mira: It isn't ours. I've been taking the noise off that channel since breakfast. She was underneath.` : `It isn't the ship's voice. The filters have been taking the noise off that channel since breakfast, and she was underneath.`}

Vess: Protocol three, authentication request. Dawnbreak fragment. One aboard. That's me. I'm Vess. I'm the survivor, there isn't another. May I dock on your aft collar? Acknowledge.

She's had nobody to tell for six years. She has been on this ship's channel for eleven months, since before you had a crew.`;
    if (mira) t += `\n\nMira: She goes past us once. We'd have to burn to meet her, and we don't get that back.

Mira: And she's got a relay that has to be kept running, off us. ${f.power === "cut" ? `You wouldn't be able to turn the lights back on that you cut` : `The lights in the outer ring would have to come down`}, and the air would take longer to get round.`;
    else t += `\n\nThe board has drawn two lines, and they cross once. You'd have to burn to meet her, and you don't get that back. She has a relay that has to be kept running, off you. ${f.power === "cut" ? `You wouldn't be able to turn the lights back on that you cut` : `The lights in the outer ring would have to come down`}, and the air would take longer to get round.`;
    if (isAlive("elias")) t += `\n\nElias: She has our number. She's had it all this time, and she waited till she was close to say so. I'd have done the same. That's what worries me.`;
    if (anyLeftBehind()) t += `\n\nNobody says anything about the last time.`;
    return `${t}\n\nVess: I've stopped reading out the time. It's so that I'll hear you. Have you got room?`;
  },

  // SUN-THIRD-RUN-02: everybody at the collar, before the hatch.,

  // SUN-THIRD-RUN-02: everybody at the collar, before the hatch.
  vess_boarding: () => {
    const f = state.flags;
    let t = `Nobody has arranged it, but everybody who can be spared is standing at the aft collar, and somebody has swept the deck. ${f.collar_end ? `The needle comes up to the line and stays there.` : `The fragment can't steer. You've had to put the collar over it, like a cup over a spider.`} The hatch opens about a hand's width, and stops.

Vess: Is it all right?

Then it opens. It's a very tall young woman in a suit that's mostly patches. She's twenty-two. She has to duck, and she's so used to ducking that she does it again on your side, where there isn't anything.${{
      living: `\n\nThe warm air has got to her. She shuts her eyes, and she doesn't seem to know that she's done it.`,
      future: `\n\nVess: It's dark. You're feeding something. Good. I turned mine off a bit at a time as well.`
    }[f.vault_sacrifice] || ``}

Vess: I had something ready. I've had eleven months, with your number in my log. Every night I read out my crew's names, and then your number. You were the only one on the list who could've answered.

It goes wrong on "answered." She puts it right, and says it again.`;
    if (isAlive("lena")) t += `\n\nLena: I'm a doctor, and I'm going to be a nuisance. That's six years of one person's air. I'll want blood, and I'll want to see you walk. You may say hello first.`;
    if (isAlive("amara")) t += `\n\nAmara gives her a cup. It's hot, and she doesn't say what's in it. Vess thanks her for it, and then she thanks the cup.`;
    return `${t}\n\nVess: Is this the part where you say something?`;
  },

  // SUN-THIRD-RUN-02: written on her hand.
  vess_offer: () => {
    const f = state.flags;
    let t = `"Hold on," says Vess. "I've got it written down." She turns her hand over, and looks at the palm of it, and then she shuts it again. She has washed her hair. It has run.

You've come up to the observation blister to look at the stars, and she was here first. She's out of the suit. It's the first time that you've seen where her shoulders are. Everything that she has on is clean, and it's all been folded in the same places for years.${{
      relieved: ` "Somebody took my watch," she says. "I'd three hours with my hands empty. This is what came of it."`,
      stripped: ` She has hung her coil of good wire on the rail, where other people would put a coat.`,
      hand: ``
    }[f.dawn_end] ?? ` Dawnbreak went at noon. She'd asked for ten minutes alone with the lever, and she took four.`}${f.dawn_door === "waited" ? ` The gray jumper is over the rail, inside out, to air.` : ``}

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
  // Two parts, with an empty line more between them: src/scenes-15.js puts the first of your dead there.
  observation_nightshift: () => `Jiro has his charts out under the big window. He's got one small lamp, and he keeps moving it, and it hasn't helped.

Jiro: I've taken the night shift back. I like the ship better when it's only the ship.


Jiro: I wanted to know how long it took somebody to work out our launch. I'd thought, one very bad night. It was finished nine weeks before the cascade. It was asked for in June.

He turns a sheet of paper round. There's a line for the name, and there isn't a name on it.

Jiro: Look at the margins. That's my section. Seven people taught me to rule a margin like that, and one of them did this sum, and came to lunch.

Jiro: I've kept something that each of them wrote. I could find out tonight. Should I?`
});
