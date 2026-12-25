// Sunsplitter — third-telling.js
// SUN-THIRD-RUN-03. More of the third tellings (TOLD_THIRD, src/second-telling.js): the words that a player reads on every
// third run, in scenes that the first two runs have used up both ways of telling. A scene is here because every run, or nearly
// every run, goes through it.
//
// The rules are the ones at the top of second-telling.js. The same things are true in all three tellings, the same orders are
// answered, and any figure that a choice depends on is said. scripts/sun-playerflow-second-telling-checks.mjs reads every
// scene here against both of the others. A new fact, line or condition in one of these scenes goes in all three.

Object.assign(TOLD_THIRD, {
  // ─── The corridor, and after it ───

  offshift_open: () => {
    let t = `The alarm panel has nothing to say to you until the next watch. You sit down on your bunk with your boots on, and you try to think what people do.\n\nThe ship has some ideas.\n\n`;
    if (eligLena()) t += `"You've got an hour. I've looked at the board," says Lena, on the medbay channel. "Come and waste it here." The channel stays open. "I'm not going to weigh you," she says.\n\n`;
    if (eligElias()) t += `There are two knocks. You open the hatch, and there's nobody there. He's all the way along at the end of the corridor, with his back to you, checking a lock that he checked this morning.\n\n`;
    if (eligMira()) t += `A piece of paper comes in under the hatch. It's a drawing of deck two, to scale. There's an arrow, and JUNCTION SEVENTEEN, and NINE MINUTES. There's a very small person on it, walking. It seems to be you.\n\n`;
    if (eligTomas()) t += state.flags.trays_dead ? `"I've done the paste in the shape of a fish," says Tomas, from the grow deck. "It has an eye. Come and tell me that it doesn't help."\n\n`
      : `"There's a leaf here as big as my hand," says Tomas, from the grow deck. He's trying to keep his voice down, and he can't. "I've got two bowls out. I'm not a man who puts out two bowls by accident."\n\n`;
    if (eligAmara()) t += `If you lean out, you can see as far as hydroponics, and there's a line of light under the hatch. Amara turns that lamp off every night, and gives it a pat. She hasn't turned it off.\n\n`;
    if (eligJiro()) t += `"I'm in observation," says Jiro, over the speaker. "There's a number that I'd like somebody else to have heard. It isn't a bad one. I've found you a chair."\n\n`;
    if (eligSela()) t += `Somebody has written to you on the back of a seed label, and then on another one. "I do a thing at yellow. You have seen me do it from the corridor." That's all there was room for. "I would like you to see it from the inside. I have not asked before." It's Sela. She has numbered the labels.\n\n`;
    if (eligVess()) t += `RELAY BAY TO COMMANDER, says the screen over your bunk. ONE ITEM HELD. NO ACTION NEEDED. A minute later it says, SOME ACTION.\n\n`;
    return t + (lateHourToCome() ? `It's only the one hour. But there'll be a lamp on somewhere else for a good while after it.` : `It's only an hour, and it'll only stretch to one of them.`);
  },

  tomas_break: () => {
    const f = state.flags;
    let t = `Tomas asks you to help him carry something. When you get there, there isn't anything to carry.

He shuts the door of the grow bay behind you both. His hands aren't steady. He looks at them as if they were somebody else's, and he's sorry for the man.\n\n`;
    t += {
      future: `"It was settled for the vault before I came aboard," he says, "and I don't say that it was wrong. I go round the cold end at night with a lamp. They thank me for the lamp. I've to stand there and be thanked. Last night I went out into the passage and I swore, Commander, out loud, for some time."`,
      living: `"You kept us warm," he says. "I had a hot dinner on Tuesday, and I enjoyed it. Then I thought about what had paid for it, and I went on enjoying it. I've not been right since. It wasn't the dinner."`
    }[f.vault_sacrifice] || `"Somebody came and cried at me last night," he says, "and I said the thing that I say. I was listening to them, and I was listening to me, and I thought, he's very good at this. I don't believe that he means a word of it."`;
    t += `\n\n`;
    const table = deadSinceTether(), names = whatRemainsJoinNames(table);
    if (f.crisis === "vent") t += `There's a crate by the door with cups on it, and there's tea in them, and they've gone cold. "One's for Amara, and one's for Sela," he says. "We were never at a table together, not on this ship.${table.length ? ` I was with ${names}. I pour ${table.length > 1 ? "theirs" : "that one"} last, and I don't watch myself do it.` : ``} It's somewhere to put the tea."\n\n`;
    else if (table.length) t += `There's a crate by the door with ${table.length > 1 ? "cups" : "a cup"} on it, and there's tea in ${table.length > 1 ? "them, and they've" : "it, and it's"} gone cold. "I still pour for ${names}," he says. "It's somewhere to put the tea."\n\n`;
    return t + `He sits down on a drum, all at once.

"I'm who they come to," says Tomas. "There isn't one of those for me. I'm not asking you to be it. I'm telling you that there's a bottom to this, and I've had my foot on it. So the next time that you've to shut somebody out, don't come and tell me that there was nothing else for it. Say who it cost. I can still stand up under that, if it's true."`;
  },

  // ─── Finding Jiro ───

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
        t += `\n\n"Junction eleven quoted the dead at me again. I quoted you back. It complied. Precedent noted."`;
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
        t += `\n\n"Inventory: one promise, stable. I check its vitals more often than yours."`;
      }
    }
    if (isAlive("sela")) {
      t += `\n\n"He could not see if anybody had noticed," says Sela. "He did it again anyway, and he was not late. People ask me what the circles are for. I have never been able to say. I am going to tell them about this."`;
      if (state.promises.sela === "made" && (entry.sela || (renderingSavedScene && f.prom_sela_alluded))) {
        t += `\n\n"I have inventoried what you have given me. It is one sentence about fear. It is rationed correctly."`;
      }
    }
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

  // ─── The watch before Vess, and the four who can be lost ───

  act3_vault_face: () => {
    const f = state.flags;
    let t = `Nobody leaves a lamp burning in the vault, because of the power. Tonight somebody has brought their own. ${{
      living: `By its light you can see the gauges. They're lower than they were, and it's by the amount that you said.`,
      future: `By its light you can see the gauges. They haven't moved. You'd had to come down here with your sleeve over your hand, because the rail was too cold to hold.`
    }[f.vault_sacrifice] || `There's frost on everything that it shines on.`}`;
    if (isAlive("sela")) return t + `

It's Sela. She's sitting on an upturned seed drum, with the lamp between her feet and the manifest terminal in her lap. She holds up one finger, without turning round. You wait.

"E-6103," she reads. "Female. Both donors deceased. Jakarta arcology. Name, Noor." The finger comes down. "Thank you," she says. "I do not like to stop in the middle of a person."

She has a pencil on a string, and she makes a tick with it.

"I read one out every day, so that somebody has," says Sela. "There are one hundred forty thousand and six, and I know how that will end. So I started close to Noor. I wanted to be sure of meeting one who was called something. There is a box for it, and nearly everybody has left it empty. I think that they were being kind. These two could not manage to be kind. They had a daughter for the length of one form."

She moves along the drum. There's room on it for somebody else.`;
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

She goes through what there is with her eyes shut, to keep it in order. You could open all of the sterile packs that are left, and the last of the stabilizer, and build a sealed circuit out of them. It would keep her working. It wouldn't make her well. Or you could run her off the line to the vault cradles. That's clean power, and it would take ten off what the vault can keep alive.

"Or you could let me be," says Lena. "I'd get to the end of the watch. I'd like that to be on your list, so I've put it on."`;
    return t + livesClockLine() + livesBloodLine() + roomsWayLine("lena"); // SUN-CREW-LIVES-01 and 05, SUN-REBUILD-SHIP-01
  },

  act3_lethal_elias_order: () => {
    const f = state.flags;
    let t = (state.promises.elias === "kept" || state.promises.elias === "broken") ? `That wasn't the last of Deck 4.\n\n` : ``;
    t += {
      proper_seal: `You can put your hand on the Deck 4 seal, and it's as good as the day that you paid for it. It's the frame beside it that has gone.

It has bent like a knee, and it has pushed the door of Station B-four half out of its track. The door's reporting CLOSED. There's a sheet of paper on the deck in front of it, and the paper is moving.`,
      open_wound: `Nobody ever mended the seam on Deck 4, and people have been walking past it a little faster every week. Now it's white from one end to the other, and the white has a crack in it. The door of Station B-four is reporting CLOSED. There's a sheet of paper on the deck in front of it, and the paper is moving.`
    }[f.ship_memory] || `The patch on Deck 4 was as thin as it could be and still be a patch. It goes the way that a shirt goes, one button, and then all of them. The door of Station B-four is reporting CLOSED. There's a sheet of paper on the deck in front of it, and the paper is moving.`;
    t += `\n\nElias puts his boot on the paper.

"Six minutes," he says. "Then it's through here, and it's in the berths."

He has been over the ways to do it before you've got your breath back. The good sealant would drive that door home from this side, if you used all of it. There are charges on the outside brace, and if you blew it off the hull, the door would fall shut, and that side of the ship would be weaker for good. Or somebody can go in, and hold the handle down until it's finished. The suit in there hasn't got the air for it.

"If it's the handle, then nobody opens up until the gauge is flat," says Elias. "I don't care who's knocking. I'd like you to say that back to me."`;
    return t + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias");
  },

  act3_lethal_mira_board: () => {
    const f = state.flags;
    let t = state.promises.mira === "kept" ? `You'd told her that it was "ours." She has come to show you some more of it.\n\n` : state.promises.mira === "broken" ? `It happens a little less often now. It's happening today.\n\n` : ``;
    t += `Mira is talking to the drive loop. It's the voice that you'd use to a horse.

There are two pumps in there, and they've fallen out. Each of them is shoving against the other as hard as it can go, and the paint on the bay door has started to blister. There's a cutout that ought to part them. It says that it's OPEN.${{
      loop: ` You'd given this loop a whole tank, back when there was one. It ran cool for three weeks. They were a good three weeks.`,
      medical: ` The tank that was meant for it went to Lena, for Mira's arm. Mira's got the wrench in that hand.`,
      split: ` You'd given it half a tank. It's had its half.`
    }[f.coolant] || (f.coolant ? `` : ` You never had a tank to give it. It's got the reserve, and that's good for one go.`)}

"It's telling me that it's open, and it's welded shut," says Mira. "${{
      burn: "If we still had the capacitors, I could shock it loose. They went on the lights. ",
      risk: "That's the one that I ran the cross-tie through. It has been very patient with me. "
    }[f.power] || ""}In twelve minutes the heat's in the wall. Then we don't have a wall."

She counts the ways off on the pipe with the wrench. Clang: the sealed reserve, all of it, straight into the bay, and the cold cracks the weld. Clang: cut the transfer collar, and the whole loop goes over the side, and some of the drive goes with it, and you don't get that back. Clang: somebody goes in to the phase board, and has the door shut behind them, and brings both of the pumps down by hand.

"That last one mends it," she says. "It takes longer than the suit's good for. I've done the subtraction."`;
    t += state.romance.mira && state.pursuit.mira
      ? `\n\nHer command key is on a cord round her neck. She takes it off, and puts it round yours, and gets it to hang straight.

"I'm going in, unless you stop me," she says. "You've got the reserve, and you've got the collar. You can use either of those. You can't just ask me. I'd stay."`
      : `\n\n"If it's the board, it's me," she says. "You'd need to know what they sound like when they're about to stop. I'm the only one who's ever sat and listened. But I'd want it in the log that you said so."`;
    if (hasMark("mira", "drive_first")) t += `\n\n"You said that the ship comes first," says Mira. "I wrote it up on the board, because I agreed with you. I still do. It's harder to read from here."`;
    else if (hasMark("mira", "people_first")) t += `\n\n"You said that the people come first," says Mira. "I wrote it up on the board. You didn't say what to do when it's one of the people who's the part."`;
    return t + livesBoardLine() + roomsWayLine("mira");
  },

  // ─── The late crisis, the supper, and the last order ───

  act3_crisis_declare: () => {
    const sac = state.flags.vault_sacrifice;
    let t = `Everybody has woken up with the same headache, and everybody has been too polite to mention it.

It's the scrubbers. Something has got into the trunks, and it's growing, and it has gone through a month of filters since midnight. You're still looking at it when the other alarm goes, up at the bow. That one's the vault. The spine that takes the heat away from it is full, and the frost on the hatch has begun to run.\n\n`;
    if (sac === "living") t += `At the fault you moved the vault's power to the corridors. It's had nothing in hand from that day to this.\n\n`;
    else if (sac === "future") t += `At the fault you moved the corridors' power to the vault. The scrubbers have had nothing in hand from that day to this.\n\n`;
    else t += `They both came out of the fault with less than they'd gone in with. Neither of them has had anything in hand from that day to this.\n\n`;
    t += isAlive("mira") ? `Mira is standing halfway between the two, with a pump in her arms. It's heavy, and she won't put it down. "I've got one of these," she says. "It'll cure whichever I put it on. The rest of us will have to go and be the pump for the other one. I can't tell you how long for."\n\n`
      : `There's one good pump left in the stores. It would cure whichever you put it on. The rest of you would have to go and be the pump for the other one, for as long as it took.\n\n`;
    if (isAlive("lena") && isAlive("jiro")) t += `"One of those is people breathing," says Lena. "I know that you know. I'd feel silly if I hadn't said it."\n\n"The other one's a hundred and forty thousand who can't say it," says Jiro. "So I've said it."\n\n`;
    else if (isAlive("lena")) t += `"One of those is people breathing," says Lena. "I know that you know. I'd feel silly if I hadn't said it."\n\n`;
    else if (isAlive("jiro")) t += `"I've timed the two of them," says Jiro. "They'd both get there within the same ten minutes. I'd hoped that it would be a help."\n\n`;
    if (isAlive("tomas") && state.promises.tomas === "made") t += `Tomas has a promise from you, and it was for today. He's looking at his hands, so that you won't feel looked at.`;
    else t += Object.keys(crewLean).some(who => who !== "rourke" && isAlive(who)) ? closeDeclareLine() || `Nobody tells you to hurry. They've all sat down, so as to use less of the air.` : `There's nobody to tell you to hurry. You do it yourself.`;
    return t;
  },

  names_up: () => {
    const f = state.flags;
    let t = `You turn left at the yellow circle, the way you always do, and you walk into a cupboard.

It's a new circle. There's another one after it. There's a whole line of them, going away from you down the spine, and overhead, on every speaker on the ship, somebody is reading. "Sang in the shower," says Vess. "Only knew the two songs. Never once shut a locker." After each of them there's a gap, and you can hear a brush.\n\n`;
    if (f.dawn_end) t += `You've heard some of these before. You'd had a lever in your hand, and it was so cold that it hurt, and she had got through every one of them.\n\n`;
    t += `They're a good way along. Vess is walking backward with the handset, paying out wire. Sela comes after her on her knees, with the tin, and she's yellow to the elbows.

"I asked her for one name," says Sela. "I wanted to know who she reads to at night. She said that it was a list. I said that I had a brush."

"It's all logged," says Vess. "Relay, six hours. Paint, the lot. Where it says what for, we put crew. We've both signed. There was only the one line, so it's quite small."

She looks back down the spine, the way that they've come.

"I always did them sitting down," she says. "I never knew that they'd go round a corner."`;
    t += livesOwnCircle(); // SUN-EMPTY-PLACE-01
    if (state.romance.sela && state.romance.vess) t += `\n\n"You came up," Sela tells you. "It was between the thirtieth and the fortieth."\n\n"We agree about nearly all of it," says Vess.`;
    return t + (["measured", "carried", "waited"].includes(f.dawn_door)
      ? `\n\nThat leaves one. Vess holds the handset against her chest for a moment, and then she presses the key. "My mother," she says. "Stand up straight." Up and down the ship, people do. Sela paints it, and it's the only one that you'd call perfect.`
      : `\n\nThat leaves one. Vess has her thumb on the key for some time before it goes down. "My mother," she says. Then there's only the hum, on every deck, and nobody anywhere turns it down. Sela puts the brush in the tin. She takes hold of the other end of the wire, and stands there with her.`);
  },

  // SPARE_PARAGRAPHS (src/engine.js) knows which of these can go when the supper runs long.
  faction_split: () => {
    const f = state.flags, sac = f.vault_sacrifice, shape = ideologyShape();
    const near = closeSupper(); // SUN-SECOND-READING-01
    let t = near ? `You're late for supper, and they've saved you a place. They've saved you two of them, as it turns out, one by each of the kettles. Everybody's shouting at you to come and sit down.\n\n${voicesFor("future").length && voicesFor("living").length ? `It takes you a moment to see that it's a question.` : `You take the nearest. They cheer, a bit.`}\n\n`
      : `You stop in the hatch of the galley with a cup in your hand. There are two kettles in there now, and you find that you have to think about it.${visibleLivingCrewCount() <= 4 ? ` It's a great many kettles for so few people.` : ``}\n\n`;
    t += fileFactionLine();
    if (roomFixed("kitchen") && smallStores()) t += `There's a loaf from the big kitchen. Somebody has marked it out with a ruler before they cut it.\n\n`; // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += near ? `There was bread, from the big kitchen. There's a crust, and somebody has kept it for you.\n\n` : `The bread's up from the big kitchen. It has been cut down the middle, very fairly, and each half has gone to a kettle.\n\n`; // SUN-REBUILD-SHIP-01
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += `It isn't long since they were all in a heap at one end of a corridor with no weight on, crying with laughter. You'd have thought that it would last out the week.\n\n`;
    else if (f.cards_night) t += `${isAlive("tomas") ? "Tomas's cards" : "The cards"} are on the shelf in the middle. Everybody knows whose deal it is.\n\n`;
    t += livesCupLine(); // SUN-EMPTY-PLACE-01
    t += bareSupperLine();
    const seated = side => voicesFor(side).map(name => name.replace(/^(Dr\.|Brother) /, "").split(" ")[0]);
    const future = seated("future"), living = seated("living");
    if (future.length) t += `Round the dented one it's ${inWords(future)}. They've got the vault down on a piece of paper: how many there are, and how long there is, and what it's come to so far.\n\n`;
    if (living.length) t += `Round the ${future.length ? "other" : "good"} one it's ${inWords(living)}. It's all about who's got a cough, and who's up and walking about at four in the morning${isAlive("amara") || isAlive("tomas") ? `, and what's come through in the trays` : ``}.\n\n`;
    if (!near && !future.length !== !living.length) t += `The other kettle boils, and there's nobody next to it. Somebody gets up, and sees to it, and goes back to where they were.\n\n`;
    if (!future.length && !living.length) t += `Nobody's sitting at either. People come in for hot water, and take it away with them.\n\n`;
    if (isAlive("mira") && !near) t += `Mira has brought her own stool. She has put it down in the hatch, so you have to step over her.\n\n`;
    t += (sac === "future" ? `You sent the heat to the vault. They're all eating with their hats on.`
      : sac === "living" ? `It's lovely and warm. That's the vault's, and the number's up on the wall, to say so.${isAlive("jiro") ? ` Jiro hung a dishcloth over it, and somebody took the dishcloth down.` : ``}`
      : shape === "future" ? `Nobody asks which of them you're coming to. They've seen what you do when it matters. They've felt it, too. It's perishing in the corridors.`
      : shape === "living" ? `Nobody asks which of them you're coming to. They've seen what you do when it matters, and so has the vault. It's up on the wall, in figures, going down.`
      : `You sit by one, and halfway down your cup you get up and go and sit by the other. "Very fair, Commander," somebody says. It isn't a compliment.`) + `\n\n`;
    if ((state.romance.mira && isAlive("mira")) || (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) || (state.romance.lena && isAlive("lena")))
      t += `The ones who've slept in each other's bunks have sat as far apart as the room allows. It's how you can tell.\n\n`;
    if (f.changeorders === "logged") t += `The log's lying open at the change orders, 4417 and 4491. There's a thumbprint on the place where it ought to say why. ${isAlive("mira")
      ? `"I could have tidied that up," says Mira. "I thought that you'd all better see the hole."` : `It's Mira's. She'd had them open at that page a good deal.`}\n\n`;
    else if (f.changeorders === "buried") t += `"So who moved the boarding window?" says somebody. ${isAlive("mira")
      ? `Mira puts down her cup. She's got two pages in her pocket with nobody's name at the bottom, and you'd asked her not to. She picks the cup up again. It's a near thing.`
      : `There's a page about that. You know just where it is, because you're the one who left it out of the log.`}\n\n`;
    if (f.manifest === "read") t += `Somebody is doing the old sum again, two hundred and fourteen berths, and how many of you there are. ${isAlive("amara")
      ? `"And codes by some of the names," says Amara, "and I don't know what for, love, and nor do you. It's when people tell me that they know, that's when I put the list away."`
      : `There were codes by some of the names. Amara got asked about those every week, and every week she said that she didn't know.`}\n\n`;
    else if (f.manifest === "declined") t += `"Is anybody ever going to open that boarding list?" says somebody. ${isAlive("amara")
      ? `Amara pats her pocket. You'd told her that it could stay in there.` : `You'd said that it could stay shut.`} They've each got a guess, and by now the guesses are mostly about each other.\n\n`;
    if (f.manifest_exposed) t += `Somebody counts the seed jars, out loud, and stops when they get to the gap. ${isAlive("tomas")
      ? `"I know," says Tomas. "It's a third. I was there for every one of them. Would you like the names, or would you like to be cross? I've time for both."`
      : isAlive("amara") ? `It's the third that Tomas ate. "And what do you think kept the lamps on over the rest?" says Amara. "You had some of it on Sunday. You'd seconds."`
      : `It's the third that Tomas ate. It has turned into a story, and it gets a bit longer every time. He isn't here to cut it short.`}\n\n`;
    else if (f.manifest_lie) t += `Somebody says what bad luck it was, losing a third of the seeds in the breach. ${isAlive("tomas")
      ? `"Yes," says Tomas. It's only the one word, and he has to put his spoon down after it.`
      : isAlive("amara") ? `Amara looks at you over the kettle. She goes on doing it for some time.` : `You agree that it was. It gets easier.`}\n\n`;
    const fav = favoritism();
    if (fav && crew[fav.favored] && isAlive(fav.favored)) t += `They've left a space on the bench next to ${crew[fav.favored].name}. Nobody arranged it. It's only that everybody knows where you'll want to be.\n\n`;
    if (hasMark("sela", "spoken") && isAlive("sela")) t += `Sela has given each of the kettles a yellow circle. She did them with a cup, so that they'd be the same size.\n\n`;
    if (f.crisis === "vent") t += f.ring === "carried" ? `You opened up the lower ring yourself, the same night. It's still open. When people have to go through it, they hold their breath, and they don't know that they do.\n\n` : `They've all come the long way round to supper. It's on account of the lower ring. Nobody says so.\n\n`;
    if (isAlive("elias")) t += f.file ? `Elias gets up in the middle of it to do the seals, on the minute, and he comes back for the rest of his soup.\n\n` : `Elias has a small notebook out. He looks at each of them, and he looks at who's next to them, and he puts something down.\n\n`;
    return t + factionStanding();
  },

  sun_payoff: () => {
    const f = state.flags;
    let t = ``;
    if (isAlive("sela")) {
      t += `The yellow circles have got into the paperwork. Somebody has reported a leak at SECOND HATCH PAST THE CIRCLE, and somebody else has gone straight there and mended it.\n\nSela has brought you the form. "I did not mean them to be of any use," she says. "I put one where I had stopped, so that the next person would know that it was allowed. Today a person came and asked me for permission to make one." She looks worried. "I said yes. I do not know that I am able to say yes."\n\n`;
      if (state.promises.sela === "kept") t += `"You said it for me, at the petition," she says. "I tried to do it in the same voice."\n\n`;
      else if (state.promises.sela === "broken") t += `"Nobody said it for me, at the petition," she says. "You were in the room. I thought that somebody aboard ought to learn how."\n\n`;
    } else {
      t += visibleLivingCrewCount() ? `Nobody has painted out the yellow circles, and nobody has made any more. But somebody has been round them all with a cloth. They've washed the circles, and nothing else. The wall round each one is still filthy.\n\n`
        : `You've been round all of the yellow circles with a cloth. You washed the circles, and nothing else. The wall round each one is still filthy.\n\n`;
    }
    if (isAlive("jiro")) t += `"There's one at every bend," says Jiro. "I've been over them with a tape. Whoever puts them there does it without a chart, and I couldn't have placed them better with one. I'd rather not say what I conclude."\n\n`;
    if (isAlive("elias")) t += `Elias has the gray paint under his arm. ${{
      held: `He has written NOT THE END ONE on the lid. "That one stays," he says. "I'll do the others, or I won't. You say."`,
      again: `He has written NOT THE END ONE on the lid. "That one stays," he says. "I'll do the others, or I won't. You say."`,
      his: `"I had to bring it," he says. "It's the job." He's standing so that you can't quite see it.`,
      both: `"I had to bring it," he says. "It's the job." He's standing so that you can't quite see it.`
    }[f.stripe_end] || `"A man got told off yesterday for leaning on one," he says. "There wasn't a rule about that on Monday. If you want it stopped, now's when it's cheap."`}\n\n`;
    return t + (nearlyAlone() ? paintAloneLine() : visibleLivingCrewCount() <= 4 ? `That's everybody. You could decide it by a show of hands. They'd sooner that you did it.` : `The corridor has filled up behind him. They've all got work to be at, and they've brought some of it with them, to hold.`);
  },

  final_choice: () => {
    const f = state.flags, again = f.patch === "aborted";
    // Back from the form (reckon_summary): what the ship owes, the course and the price were read a minute ago.
    if (f.form && !again) return `You hang the form back up on its nail. The board's still empty, and the chalk has got warm in your hand.${nearlyAlone() ? `` : ` They've stopped pretending to look at the gauges.`}\n\nWhat goes up on the board?`;
    const breached = !isGameVersionBefore(loadedGameVersion, "0.25"), window = !!f.position_certain;
    const parts = [];
    if (again) parts.push(`You've rubbed it out with your sleeve. You can still read what it said.`);
    else {
      parts.push(roomsFinalLine().trim()); // on the way there
      parts.push(nearlyAlone() ? `The big board on the bridge has every order on it that you've ever given, one on top of another, until you can't make out any of them. You find a cloth, and you wipe it.`
        : `Somebody has wiped the big board on the bridge. It had every order on it that you've ever given, one on top of another, until you couldn't make out any of them. Now it's only black. There's a new stick of chalk on the ledge, and there are people standing about who don't work here.`);
      const hull = [{
        jury_rig: breached ? `Deck 4 is still on its thin patch. It has come off once, at B-four, and been put back. It won't like being turned.`
          : `Deck 4 is still on its thin patch, and it's been singing to itself since the weekend. It won't like being turned.`,
        open_wound: breached ? `Deck 4 never did get mended. It has opened once, and ${f.alarm_elias === "out" ? "the corridor at B-four" : "B-four"} has been shut on it since, and shut isn't mended. A long burn would go looking for that.`
          : `Deck 4 never did get mended. There's a valve, and there's luck. A long burn would go looking for that.`,
        proper_seal: `There's one thing aboard that nobody has had to think about since you paid for it, and it's the Deck 4 seal.${breached ? ` You've had to think about the wall next to it.` : ``} You went short of food for that. It has never once been mentioned.`
      }[f.ship_memory] || `Nothing in the hull is complaining. It's quite unsettling.`];
      if (f.mira_fault_known) hull.push(isAlive("mira") ? `There's a weld at junction seventeen that's sixty percent good, give or take ten. That's Mira's figure, and it has held to it. You could still have that panel off in one move.`
        : `There's a weld at junction seventeen that somebody did in the dark, and it's still good. You could still have that panel off in one move.`);
      hull.push({ nine: `You listen for the plates outside, out of habit. All nine of them keep quiet.`, four: `Four of the plates outside are scrap, and they've outlasted some better ones.`,
        lockers: `Two of the plates outside are new. You ate the other seven. They came as fish, in forty tins.` }[f.outside_weld]);
      parts.push(hull.filter(Boolean).join(" "));
      if (f.sun_doctrine === "doctrine") parts.push(`There's a yellow circle on the corner of the board. ${nearlyAlone() ? `You wiped round it. You hadn't noticed that you were doing it.` : `Whoever wiped the rest has gone carefully round it.`}`);
      else if (f.sun_doctrine === "scrubbed") parts.push(`There's a round place on the wall beside the board where the gray doesn't match. Your eye keeps going back to it.`);
      parts.push(bookMarksLine().trim());
      if (f.departure_truth === "plural") parts.push(nearlyAlone() ? `You know three ways that the boarding went. There's nobody left who minds which.` : `They still don't agree about the boarding. Somebody told it a new way at breakfast, and nobody even put down their spoon.`);
      else if (f.departure_truth === "records") parts.push(nearlyAlone() ? `The boarding records are in their drawer, and they're still correct. It has stopped making any difference.` : `There's only the one story about the boarding now. It's the one in the records. People say it the way you'd say a date.`);
      parts.push(`There's room up there for one more. It doesn't have to be long. The long ones never did as much as you'd thought.`);
    }
    parts.push(again ? (f.planet === "committed" ? `She's still on the line for the planet. You've had one go at holding her to it with the hard burn, and Deck 4 nearly went. It won't give you another.`
      : window ? `She's not on the way to anywhere. There's Jiro's window at the planet, and you've had one go at the hard burn for it. Deck 4 won't give you another.`
        : `She's not on the way to anywhere. You've had one go at the hard burn for the planet, and Deck 4 won't give you another.`)
      : f.planet === "committed" ? `She's on the line for the planet. That was one of yours, a long time ago, and if you put the chalk down now it'll still be true. You can hold her to it. You can put something else.`
        : window ? `She's not on the way to anywhere. Jiro's window is chalked up in the corner, where nobody would dare to wipe it: one corridor, one pass, and at the end of it a planet without a star. You could send her there. You could also decide that this is a place, and that you've been living in it.`
          : f.planet === "deferred" ? `She's not on the way to anywhere. You told a planet to wait, after the first sweep, and it's still there. You could send her to it. You could also decide that this is a place, and that you've been living in it.`
            : `She's not on the way to anywhere. There's a planet on the chart, ice over rock, without a star, and nobody has ever told it yes or no. You could send her there. You could also decide that this is a place, and that you've been living in it.`);
    if (!again) { const order = holdOrder(); parts.push(landfallSaid(order.cost, order.need)); }
    if (f.last_tx_spent) parts.push(!f.vess_intimate ? `You've no last message to send with it. You used up the window on a beacon. It was a dead ship, telling nobody its name, and you thought that somebody ought to answer.`
      : isAlive("vess") ? `You've no last message to send with it. Vess had the window. She got one burst out of it, and she said what she'd wanted to.` : `You've no last message to send with it. Vess had the window. She got one burst out of it. It's in the record, and so is her voice.`);
    if (!again) parts.push(beforeLastOrderLine().trim());
    parts.push(`What goes up on the board?`);
    return parts.filter(Boolean).join("\n\n");
  }
});
