// Sunsplitter — tellings-2-vault.js
// The voice in the vault, the vault order, and the way to Tomas, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  transmission: () => {
    const f = state.flags;
    if (state.past_known_by && state.past_known_by.elias) {
      return `The signal is still going when you get back, the same few letters and the same position. Nobody has touched it. Somebody has put a cup of something down next to it.`;
    }
    if (isAlive("jiro")) return `Jiro has written it on a card, because he didn't want to say it in the corridor. HUMAN VOICE, it says. REPEATING. NOT US.

"I've checked it six times," he says. "It says some letters, and then it gives a position. There's nothing at the position, on any chart that I have."

He takes the card back, and looks for somewhere to put it.

"What it would cost to go and look, I can tell you to the liter. It's fuel and days, and we wouldn't get them back. If we don't go, then we heard it and we didn't go. It may be somebody who needs help. It may be somebody who's looking for us. I can't tell you which, and I dislike that very much."`;
    if (isAlive("mira")) return `${{
      burn: `You left Mira no drive to look after, so she has been listening to the radio. She hands you the headset.`,
      risk: `Mira is on her way from one end of the cross-tie to the other. She hands you a headset without stopping, and you have to walk with her to hear it.`
    }[f.power] || `Mira hands you a headset. She doesn't tell you what it is. She wants to see whether you hear it, too.`}

It's very faint. It's a voice, or it was one once. It says a few letters and some numbers, and then it says them again.

"It's a person," says Mira. "It isn't an echo of us. I checked for us first. The numbers are a position, and there's nothing there on any chart that I have.

"${f.planet === "committed" ? "You gave us a course. Going to look means coming off it, and it" : "Going to look"} costs fuel, and days, and we wouldn't get them back. If we don't go, then we heard it, and we didn't go. It could be somebody who needs help. It could be somebody who's looking for us. I have no percentage for that."`;
    return `The receiver has found something, and there's nobody on watch to tell. It's a voice, or it was one once. It says a few letters and a position, and then it says them again. There's nothing at that position on any chart you've got.

The board has worked out what it would cost to go and look: fuel, and days, and you wouldn't get them back. It has no figure for what it costs not to.`;
  },

  vault_voice: () => {
    const f = state.flags, vented = f.crisis === "vent" && !isAlive("amara") && !isAlive("sela");
    let t = `You hear it from the end of the corridor, and you take it for a child.

It's the panel by the vault hatch, reading the mission briefing in a small clear voice. In between, it reads out everybody who has died. ${vented
      ? `It finishes with Marcus Rourke, Amara Vale and Sela.${f.ring === "fault" ? ` After the last two it gives a cause. ORDERED, it says. That isn't what you've got in the log.` : ``} Nobody has told it about them.`
      : `It finishes with Marcus Rourke. Nobody has told it about him.`}${["berthed", "stripped", "answered"].includes(f.tug)
      ? ` Then it leaves a gap, about as long as a breath, and it reads the two off the tug, with their berths.` : ``}`;
    const why = { living: `You took its power away. It thinks that must mean we have arrived.`, future: `You kept its power on when you turned down everything else. So it stayed up.` }[f.vault_priority]
      || `The power dipped, and it woke up, and it thinks that we have arrived.`;
    if (isAlive("mira")) t += `\n\n"It was going to tell somebody how everything was, when we got there," says Mira. "${why} It's doing as it was told, for people who aren't coming. I find that I mind that more."`;
    else t += `\n\nIt's a speaker and a list. Somebody was going to stand here, when the ship got there, and it was going to tell them how everything was. It isn't alive. It's only doing as it was told.`;
    if (isAlive("tomas")) t += `\n\nTomas is on the floor with his back against the hatch. He has been coming down here every night. He asks you not to tell anybody.`;
    if (isAlive("mira") || isAlive("tomas")) {
      const say = isAlive("mira") ? "Mira" : "Tomas";
      t += `\n\n"People come down here," says ${say}.`;
      const extra = [];
      if (isAlive("amara")) extra.push(`Amara brought it a cutting, in a cup.`);
      if (isAlive("sela")) extra.push(`Sela asked it what it was called, and it read her the serial number.`);
      if (isAlive("elias")) extra.push(`Elias wants it turned off.`);
      if (extra.length) t += ` "${extra.join(" ")}"`;
    }
    return t;
  },

  arc_fork: () => {
    const shape = ideologyShape();
    return `There's one work crew, and there are two jobs.

The first is at the cold end of the ship: the drive, the course and the vault. None of it will ever thank you, and without it there's nowhere to arrive. The other is at the warm end, and it's the air, and the food, and the people, who are arguing about whose turn it is.

${shape === "future" ? `They all think that they know which it'll be. Whenever it has come to it, you've gone to the cold end.`
      : shape === "living" ? `They all think that they know which it'll be. Whenever it has come to it, you've gone to the warm end.`
        : `There's a bet on it. So far you've been so fair to both of them that nobody can work out the odds.`} ${{
      together: `You said that this crew would hold together. Now it'll have to do it from both ends of a ship.`,
      hard: `Whichever it is, it'll go up on the wall with the rest, and it'll be done.`,
      watch: `Two people have asked you today, very casually, what you're thinking. One of them is going to tell Elias.`
    }[state.flags.leadership] || `You can only be standing in one of them.`}${secretForkText()}`;
  },

  arc_future_1: () => {
    let t = `It's too hot in engineering, and it smells like a burned plug.\n\n`;
    if (isAlive("mira")) {
      t += `Mira Solis has the drive schematic up on three screens. All three are cracked, and she has moved them about until the lines join up.\n\n`;
      t += `"The main drive is dead," she says. "The small one won't push a colony burn. I can make a part of it start again, if I take the relays out of the habitation ring." She follows a wire across all three screens with her thumb. "The relays in the ring are how people breathe. So I'd like to be told."\n\n`;
      if (hasMark("mira", "drive_first")) t += `You told her once that the drive came first. It's written on the edge of the middle screen, with the date.\n\n`;
      if (state.flags.leadership === "hard") t += `She has been quicker since the hard rules came in. She has stopped saying good morning.\n\n`;
    } else {
      t += `The drive schematic is still up on three cracked screens. The chair in front of them has been pushed in.\n\n`;
    }
    if (isAlive("elias")) t += `Elias is leaning in the hatch. "It's nice and warm up in the ring," he says. "That comes out of the package's battery, an hour at a time."`;
    return t.trimEnd();
  },

  arc_future_2: () => {
    const emb = state.embryos || 100;
    let t = ``;
    if (isAlive("jiro")) {
      t += `Jiro has brought the vault's figures out into the corridor. He didn't want to say them in front of the cylinders.\n\n"Viability is ${emb}%," he says. "That's today. We're spending more power than we have, and every day that we don't say so it'll be a smaller number."\n\n"I can put the vault into conservation. Then the ring goes dark and cold, in turns, and everybody learns where they stand. Or the ring stays lit, and the cylinders lose a little each day, and that doesn't come back."\n\n`;
    } else {
      t += `There's a chair outside the vault hatch and nobody in the chair. Somebody ought to be on watch. The board tells the chair anyway. Embryo viability, ${emb}%. Power, overdrawn.\n\n`;
      t += isAlive("mira")
        ? `Mira reads it over your shoulder. "It can be paid for in two places," she says. "The vault goes into conservation, and the ring goes dark and cold by turns. Or nobody sits in the dark, and the vault loses some every day, for good. I've done this three times. I didn't want it to be those two."\n\n`
        : `It can be paid for in two places. The vault goes into conservation, and the ring goes dark and cold by turns. Or nobody sits in the dark, and the vault loses some every day, for good.\n\n`;
    }
    if (emb < 70) t += `It has lost a good many already. Conservation would keep the rest of them. It wouldn't bring any back.\n\n`;
    if (isAlive("elias") && state.flags.leadership === "together") t += `"They'll hold together in the dark as well as they do in the light," says Elias. "But they'll want to know who turned it off."`;
    else if (isAlive("elias")) t += `Elias has a list of all the lamps in the ring. He has already put a line through some of them.`;
    else if (isAlive("lena")) t += `"If you put people in the cold, they come to me," says Lena. "I'm not arguing. I'd only like to be warned."`;
    return t.trimEnd();
  },

  arc_future_3: () => {
    let t = `It takes two keys to open the cascade records. You have one. The other one is on the ground.\n\n`;
    t += isAlive("mira")
      ? `"The lock is very good," says Mira. "The wall that it is in belongs to Maintenance." She has it open in four minutes. She was looking for a drive table, and this isn't one.\n\n`
      : `But the lock was put in by one department, and the wall was put in by Maintenance, and there's a panel. It ought to be drive tables in there, and it isn't.\n\n`;
    t += `It's a guest list. It has drafts. There's a timetable for the boarding, and a column that says who goes first, and a graph of the air running out. The graph has a date on it, and the date is weeks before the sirens. The people at the pads were told hours. A few of them were told two days, to stop them running. Somebody upstairs had already done the seating.\n\n`;
    if (isAlive("jiro")) t += `Jiro goes down the column with a pencil. "It isn't a list of who was near," he says. "It's a spread. One of each. You'd do the same with rocks."\n\n`;
    if (isAlive("elias")) t += `"So nobody forgot the ones in the empty bunks," says Elias. "Somebody left them out. I can work with that. It's when it's nobody's fault that people go to pieces."\n\n`;
    if (isAlive("lena")) t += `"You can call them what you like," says Lena. "They all bleed the same. Mind how you tell them."\n\n`;
    return t + `The vault is on the first page. It has the good berth. Everybody else is under OTHER.`;
  },

  arc_future_4: () => {
    let t = `There's a red light on over the abandoned section, down in the cargo spine. ${isAlive("mira") ? `Mira has` : `The board has`} been saying all along that it would come on. It's losing pressure in there.\n\n`;
    t += `The door is cold, and it whistles. It's one note, very quiet, and it never stops for breath.\n\n`;
    t += `Nobody can tell you what's inside. It might be parts. It might be stores that somebody sealed up, or the gear for moving the vault. You know what's outside, because you're standing in it. This is how people get to bed.\n\n`;
    if (state.flags.cascade_truth === "open" && isAlive("tomas")) t += `Tomas has got there before you, and he has his hand flat on the door. "If it's for the vault, tell them it's for the vault," he says. "Don't tell them that you did it to keep them safe."\n\n`;
    if (state.flags.leadership === "hard" && isAlive("mira")) t += `"They're your rules," says Mira. She has the cutter with her. "I'm only waiting for you to say it out loud."\n\n`;
    if (hasMark("mira", "people_first") && isAlive("mira")) t += `The corridor has been cleared, boots and blankets and all. Mira did it in the night. "People first," she says. "That was you. I've got it in writing."\n\n`;
    return t + `You could open it, or you could leave it be. Somebody could get hurt either way. The only difference is when.`;
  },

  arc_living_1: () => {
    let t = `It's nearly warm in the habitation ring, and that's the best you can say for it. The tap gives you nine seconds of hot water, if you're quick. One of the lamps wants hitting, and there's a dent in the wall beside it, at about the height of a fist.\n\n`;
    if (isAlive("amara")) {
      t += `Amara Vale is under the wash bench with a wrench, moving a water line. The house key from Lagos has slid up under her chin, and she keeps blowing it out of the way.\n\n`;
      if (state.flags.ring === "mask_amara") t += `She has hung a mask on the tap, with your name on it. "You can have that back," she says. "I'd sooner owe money."\n\n`;
      t += `"It's like this," she says, from under there. "Give me a bit out of the stores, and I'll keep the trays going, and people can wash. Or I turn the green off, and the recyclers have an easier life of it."\n\n`;
      if (hasMark("amara", "plants_matter")) t += `"You told me living things matter," says Amara. "I've been wondering was that a policy, or were you only being nice."\n\n`;
      if (hasMark("amara", "math_first")) t += `She says all of it to the pipe. You gave her the math once, when she'd asked you for something else.\n\n`;
    } else {
      t += `The trays are still lit. Somebody waters them, off a card in somebody else's handwriting.\n\n`;
    }
    if (isAlive("lena") && state.flags.leadership === "hard") t += `Lena has come along for her nine seconds. "You can give those trays all the orders you like," she says. "They grow when they're fed."`;
    return t.trimEnd();
  },

  arc_living_2: () => {
    if (!isAlive("sela")) return `There's half a yellow circle on the bulkhead. It was going to be number twenty-three. When people wipe the wall down, they go round it.`;
    const f = state.flags; // SUN-SELA-ARC-01
    let t = `You go past Sela on Tuesday, and she's painting a yellow circle. You go past her again on Wednesday, and it's the same one.\n\n"It is number twenty-three," says Sela. She's using a very small brush. "It is the last on the card, and then that will be all that I was given to do. The man who was to tell me what came next did not get aboard." She does a little more of it, and stops, and lets it dry.\n\n`;
    t += f.power === "cut" ? `"There was a sunrise here every morning, on the panels," she says. "You asked me, and I turned it off. I still wake up for it. So I may as well do some of this."\n\n` : `Behind her the panels start on their sunrise. She waits politely until it's over. "It is not true," says Sela, "but it is always on time."\n\n`;
    if (f.sela_attention === "ignored") t += `You came past her here once, and you kept going. She has moved her things in to the wall, so that there's more room to do it.\n\n`;
    if (f.sela_attention === "present" || hasMark("sela", "spoken")) t += `There's a second cloth folded on the deck beside hers. It's for your knees.\n\n`;
    t += `"I have been in to look at the vault," she says. "It is very quiet, and there are a great many of them. I thought that I might read to them. One name every day, or the number, if there is not a name. It is not on the card. Nobody has said that I should." She turns round to look at you. "Can one do that? Can one just decide?"`;
    if (isAlive("jiro")) t += `\n\n"That's three hundred and eighty-three years," says Jiro, from the hatch. He has only just come. "At one a day. I'm not saying don't."`;
    return t;
  },

  arc_living_4: () => {
    let t = `Three red lines come up together, before breakfast: power, food and hull.\n\n`;
    t += `One piece of wall in the ring still has some heat in it. It's about as long as a bus. ${isAlive("lena") ? `Lena has been writing up her patients against it. ` : ``}${isAlive("amara") ? `The seedlings are lined up along the foot of it, and Amara has put a rag down in front, so that they won't get kicked. ` : ``}Everybody who goes by goes by slowly.\n\n`;
    t += isAlive("mira")
      ? `"That isn't a fault," says Mira. "It's warm because I feed it, and I feed it out of the stores. If you tell me to stop, I'll stop. I've been deciding it by myself every morning, and I don't want to."\n\n`
      : `It isn't a fault. Stores are being burned to feed it, and they'll go on being burned until you say stop.\n\n`;
    if (hasMark("conflict", "held") && isAlive("tomas")) t += `Tomas listens to all of it and doesn't say a word. He had something to say the last time, and you held the line.\n\n`;
    if (hasMark("conflict", "backed") && isAlive("elias")) t += `"You gave way once," says Elias. "They'll have noticed what it cost them. It was nothing."\n\n`;
    if (state.flags.cascade_truth === "open") t += `There's a yellow circle in the corner of the status board. It isn't a very round one. Sela didn't do it.\n\n`;
    return t + `Power, food, hull. You can keep two of them going, for a while, out of the third. All that anybody wants from you is which one.`;
  },

  records_changeorders: () => `"I have two pieces of paper that nobody signed," says Mira.

They're at the back of the commissioning log. She has marked the place with a feeler gauge. Change order 4417 brings the launch forward. Change order 4491 brings it forward again, inside the same month. Under REASON there's a box on each of them, about the size of a stamp, and both of the boxes are empty.

"I've measured everything on this ship that has a size," she says. "This is a hole, and I can give you its edges. I can't give you what was in it." She squares the two pages up against the desk. The record terminal is on, a hand's width away. She looks at that, and then at you.`,

  vault_sacrifice: () => {
    const f = state.flags, hat = f.vault_sacrifice;
    if (hat === "living") return `The heating comes back on in the ring. In the vault the number goes down, and it stops, and it won't be going up again. For the first time in weeks it's warm enough to take your coat off. Nobody does.`;
    if (hat === "future") return `The vault comes back up, and the number holds. In the ring the pipes tick for a while as they cool, and then they stop ticking. People go and get their other blankets.`;
    if (hat === "split") return `You give half to each. Both of the numbers go down, and both of them stop, a little lower than you could have stood if there'd been only one.`;
    const pri = f.vault_priority || "both";
    let t = `The power goes in the vault and in the habitation ring at once. Half of it comes back.

${isAlive("mira") ? `Mira has a hand on each breaker. "I can bring one of them back all the way," she says. "The other one won't get better."` : `The board can bring one of them back all the way. The other one will be hurt, and it won't get better.`}`;
    if (f.embryo_ceiling === "lowered") t += `\n\nThe vault was already losing. You signed for that, a while ago. Whatever goes now comes off the smaller number.`;
    // SUN-GRIPPING-ALARMS-01: Elias at the glass, Lena on the intercom from the berths.
    if (isAlive("elias")) t += `\n\nElias is at the glass, reading it out. "First row's gone amber," he says. "That's sixty of them. Now the second.${f.elias_power === "high" ? " You had me keep this ship quiet. This is what it was quiet for." : " I can't stop it from here."}"`;
    if (isAlive("jiro")) t += `\n\n"The ship was for them," says Jiro. "We were put in to look after it."`;
    if (isAlive("lena")) t += `\n\nLena's on the intercom, from the berths. "It's two degrees in here," she says. "${{
      vent: "I've two bunks that nobody's going to sleep in. I don't want a third",
      cut: ringBothInside() ? "The two that you cut out of that wall are in one bunk. They're breathing slower than I am" : "I can see my breath",
      self: ringBothInside() ? "The two that you went in and fetched are in one bunk. They're breathing slower than I am" : "I can see my breath"
    }[f.crisis] || "I've got people in one bunk, under everything I own. They're breathing slower than I am"}."`;
    if (isAlive("tomas")) t += `\n\n"It'll have to be carried, whichever it is," says Tomas, "and I'll take an end of it."`;
    if (isAlive("amara")) t += `\n\n"${{
      minimal: "I've the one row in with us, love",
      rebuild: "I've the ugly little garden in with us, love"
    }[f.hydro] || "I've the best of the trays in with us, love"}," says Amara's voice.`;
    if (isAlive("sela")) t += `\n\n"Somebody ought to tell the ones in the glass, as well," says Sela.`;
    t += pri === "future" ? `\n\nYou've always said that this was for the ones in the vault.${isAlive("elias") ? ` Elias has stopped counting, to see if you'll say it now.` : ``}`
      : pri === "living" ? `\n\nYou've always said that the living come first. The screen next to you is still counting the others.`
        : `\n\nYou've kept them both going until now. It was a good trick, and it's over.`;
    if (isAlive("mira")) t += `\n\n"${{
      cut: "I've turned down everything that turns down. ",
      burn: "There are no capacitors to burn this time. ",
      risk: "I looked for a third way. "
    }[f.power] || ""}${isAlive("elias") && pri !== "future" ? "Elias, I can see it. Stop reading it out. " : ""}Say which," says Mira.`;
    return t;
  },

  ship_interrupt: () => {
    const waiting = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", bond_lena: "lena" }[state.flags.interrupt_return];
    let t = waiting
      ? `You've got as far as putting your hand up to knock when the lights go red.\n\n`
      : `The lights go red first. The alarm comes a second or so after them, as if it had been hoping somebody else would do it.\n\n`;
    t += `It's Deck 4. The board says so, and so do your feet, because the floor has started to hum. `;
    if (state.flags.ship_memory === "jury_rig") t += `The patch that was meant to last a week has lasted a good deal longer, and now it's peeling, from one corner, like a label.`;
    else if (state.flags.ship_memory === "open_wound") t += `You said no to the feedstock for that seal, and it was sensible at the time. The seam is letting the air out with a long, low whistle.`;
    else if (state.flags.ship_memory === "proper_seal") t += `The seal is good, because you paid for a good one. It's the frame round it that has shifted, and a bolt the size of your arm wants turning back before the seal has to find out.`;
    else t += `There's air going out of it somewhere. There's time to do something about that, and there isn't time to do two things.`;
    t += waiting
      ? `\n\nBehind the door, you hear ${crew[waiting].first} get up. The same lights will be on in there.`
      : `\n\nYou aren't by yourself, and whoever you're with hasn't let go of your sleeve. They haven't pulled at it, either.`;
    return t;
  },

  bond_elias: () => `Elias has put two cups out in the common area. One of them is where he sits. The other one is where you'd have to sit, if you sat.

There's a bulb of something next to them with a wax seal on it, and a customs stamp, and no label. "I confiscated it," he says. "In dock. I was going to do the paperwork."

He breaks the seal and pours. He's very exact about it. He bends down to see that they're level.

"That was Rourke's seat," he says. "After a docking run he'd sit there and tell me that the ship was going to outlive the lot of us. He'd bang the table when he said it." He looks at the table. "He got as far as himself."

He doesn't say anything after that. He isn't waiting for you to, either. The fans go round. It's the first time today that nobody has wanted a decision.`,

  bond_elias_mending: () => {
    if (!isAlive("mira") && miraDiedByCommanderCall()) return `Elias has the mending box open on the next chair, so that nobody can sit there. The jacket on top of it has a torn cuff. He has threaded the needle, and that's as far as he's got.

He puts the lid on when he sees you.

"It'll keep," he says.

You say good night. He says it too, a little late.`;
    return `"One more thing," says Elias, and he lifts a biscuit tin down from the shelf. There are no biscuits in it. It's all thread.

He has somebody's work jacket, and one of the cuffs has come away. You hold it flat for him. It takes a quarter of an hour, and he doesn't talk while he's sewing. Your thumb gets stitched to the jacket once, very lightly. He says that it happens.

"Whose is it?" you ask him.

He looks inside the collar, where the name ought to be, and then he shows you. It has been washed out. "Medium," he says. "They'll find it."

He bites the thread. He puts the jacket over the back of the chair by the hatch, with the mended cuff showing.`;
  },

  // SUN-SECOND-TELLING-02: the boots first, or the needle first.
  lamp_on: () => {
    const f = state.flags, mira = isAlive("mira");
    if (livesTaken()) return `Somebody is swearing outside medbay, very quietly, at two in the morning.

It's Elias. He's cross-legged on the deck with his back against the hatch, trying to thread a needle by the light of the exit sign. There's a doctor's coat in his lap, with one of the pockets pulled inside out.

"Hold that," he says, and he gives you the end of the thread. So you hold it.

"It's always this pocket. She keeps an oxygen key in it, and the corner goes through." He gets the needle threaded, and takes his end back. "She thinks it's the laundry. She left them a note."

${state.romance.lena
      ? `He does four stitches before he says the rest. "I've got the doors at night. So I know which ones you go in at, Commander, and what time you come out. There isn't a report. I thought that I'd tell you there isn't."`
      : `He does four stitches before he says the rest. "The night you sat up with her, I had the doors. I heard something, and I went for my sidearm. It was her, laughing." He pulls the thread tight. ${mira ? `"Mira told me to put it away."` : `"I put it away again. Nobody saw."`}`}

"Have you ever told her?"

"It's one sentence," says Elias. "I started on it after the lower ring. I've had the verb in three different places."

He turns the pocket the right way out, and puts his whole fist in it, to see if it holds. Then he lifts the coat up to you by the shoulders, as if there were somebody in it.`;
    let t = `You see the boots first. They're under the second cot in medbay, with the toes in line and the laces tucked in. It's after two in the morning, and somebody has left a lamp on.

Elias Kane is in the cot. His feet stick out at the end of the blanket, in one gray sock and one blue one, and he's snoring. You'd have said that he didn't know how.

Lena has the chair, and she has her bare feet up on the edge of his mattress. She's wearing her doctor's coat, and nothing that you can see under it. She's writing up somebody's blood pressure. She notices you looking, and she finishes the line.

"If you wake him I'll have you arrested," says Lena, "and he'd have to do it. He's been asleep since ten."\n\n`;
    t += {
      self: `"It was when you were in that bed," she says. "I couldn't get him out of the room. He'd been carrying your ship about all day, and he didn't know where to put it down. I said that he could put it down there."`,
      vent: `"It was the lower ring," she says. "Mira wouldn't eat with him, and she wouldn't eat with me. You were eating in your quarters. He put his tray down across from mine, and said that somebody had to. He didn't say what."`,
      cut: `"It was after the wall," she says. "He brought me the hull figure, at three in the morning. I hadn't asked for it. The night after that he brought it again, and it hadn't changed. I said, sit down, Elias."`
    }[f.crisis] || `"He brought me the hull figure one night, at three in the morning," she says. "I hadn't asked for it. The night after that he brought it again, and it hadn't changed. I said, sit down, Elias."`;
    if (mira) t += `\n\nShe caps her pen. "He stops outside engineering first. He does it every night. He waits there until he hears Mira drop something, and then he comes along here. I've decided that I like it."`;
    if (hasMark("lena", "declined")) t += `\n\n"I did ask you before I asked him," says Lena. "You'll remember. I'd like us both to go on not talking about it."`;
    return t + `

She looks along the blanket at the socks.

"We're not hiding. Nobody asked. He wanted to know how many months I've got, and he wanted it on paper, so I wrote it on paper. He read it. He folded it up, and put it in his boot, and then he took the boot off."

Behind you the corridor goes all the way down into the dark, with a door every few meters. Nobody has tried one of the handles since ten o'clock.`;
  },

  course_men: () => {
    let t = `It's a slow watch, and you read back through the log, because there isn't anything else to read.

Somebody has noted a green light astern. They've noted it again and again, on different watches and in different handwriting, and every time they've put a question mark.

There's another thing that comes up as often, and it isn't a light. RING ATTITUDE, it says, SMALL CHANGE. A few hours later it says it again. Nobody has put a question mark. Nobody thought that it was a question.`;
    if (isAlive("mira")) t += `\n\n"You've found them both," says Mira. "I hoped that it was only me. I have hands enough for one of them today. The other can have whatever we have left."`;
    else if (isAlive("elias")) t += `\n\n"I've got hands for one of those today," says Elias. "The other one waits. It might not wait. Pick."`;
    else t += `\n\nThere are hands enough to go after one of them today. The other will have to wait, and it might not.`;
    return t;
  },

  act2_tether_sighting: () => {
    const f = state.flags, jiro = isAlive("jiro"), lately = rescueSettled("jiro") ? "" : "just ";
    let t = `It has been a smudge on the scope for a while. This morning the smudge has windows.

It's the agri-annex. It came away in the breach with the garden still in it, and it's four kilometers behind you, and nothing is pushing it. The windows are green. Somebody has been keeping the lamps on. There's one name on the annex roster: Brother Tomas, grower. He was a hospital chaplain, before.

${{
      future: `You've ${lately}turned off the heat in the corridors, for people who haven't been born. This one has. He has left a light on.`,
      living: `You've ${lately}taken power from the vault, so that everybody aboard could be warm. It turns out that it wasn't everybody.`
    }[f.vault_sacrifice] || (jiro ? `You went out for Jiro, and you were glad about it for days. This was behind you the whole time.` : `Four kilometers. You could walk it in an hour, if there were anything to walk on.`)}`;
    if (isAlive("mira")) t += `\n\n"It's falling behind by eleven meters a second, and getting worse at it," says Mira. "In nine hours it starts to turn end over end, and then nobody can catch it. We can slow down and meet it. That takes eleven hundred liters of the reserve water, out of the back, and we don't get it back." She writes the number on the glass. "It won't be less if we wait. People always ask."`;
    else t += `\n\nThe board has the sum done already. In nine hours it starts to turn end over end, and then nobody can catch it. To slow down and meet it takes eleven hundred liters of the reserve water, out of the back. It won't be less if you wait.`;
    if (isAlive("elias")) {
      t += `\n\n"Nine hours," says Elias. "One of them's suits. So, eight." ${{
        chase: { berthed: `He looks at the green. "We turned round for two dead people, Commander. I'd turn round for a live one."`, stripped: `He looks at the green. "We turned round for two dead people, Commander. I'd turn round for a live one."`,
          answered: `He looks at the green. "We turned round for two dead people, Commander. I'd turn round for a live one."`, shut: `He looks at the green. "We turned round for that tug, and we didn't open it. I'd like to open this one."` }[f.tug]
          || `He looks at the green. "We went after a voice, and there was nobody on the end of it. This one's on the list."`,
        ignore: `He looks at the green. "We let the last one go by. I said that was right. I'm not saying it now."`
      }[f.signal] || ``}`;
      if (state.promises.elias === "made" && (act2TetherAllusionsOnEntry.elias || (renderingSavedScene && f.prom_elias_alluded))) {
        t += `\n\n"Deck Four pushed back another fragment last night," says Elias, to you and nobody else. "It isn't a name yet. When it is, I'm first."`;
      }
    }
    if (isAlive("lena")) t += `\n\n"He'll have been living on seeds," says Lena. "He'll be thin, and after all that light he won't see much. I can treat both. ${f.crisis === "vent" ? "I couldn't treat the lower ring." : "I can't treat dead."}"`;
    if (isAlive("amara")) {
      t += `\n\nAmara has her forehead against the glass. "${{
        full: "I've a few trays in here that I'm very proud of, and there's the whole rest of the world out there, on a bit of string.",
        minimal: "You left me the one row, and there's an entire garden out there, with a man in it, on a bit of string."
      }[f.hydro] || "That's every growing thing there is, and poor Tomas, on a bit of string."} It's only water, love. I know what I'm saying. I'm the one who'll be short of it."`;
      if (state.promises.amara === "made" && (act2TetherAllusionsOnEntry.amara || (renderingSavedScene && f.prom_amara_alluded))) {
        t += `\n\nThen she says it lower, to you. "The beds are holding," says Amara. "So is your line in my book. I read it over when the air's thin."`;
      }
    }
    if (jiro) t += `\n\nJiro has been doing sums on the back of his hand. "We burned our engine, and it's still there," he says. "That isn't possible, unless somebody has been throwing his own water out behind him to keep up. He must be nearly out of it." He looks up. "I can fly the match on half of that number. I'd like to."`;
    if (isAlive("sela")) t += `\n\n"It was built to keep the seeds alive until there was somebody to plant them," says Sela. "I think that it has done it the other way round."`;
    return t;
  },

  // SUN-SECOND-TELLING-02: the hatch at the end of the tether, by what you'd got ready for.
  act2_tether_dock: () => {
    const f = state.flags, jiro = isAlive("jiro");
    let t = f.tether_rushed
      ? `You'd braced for a bang, and it's worse than that. It goes all the way up the spine and comes back. Through the strip you watch the trays go over, one rack and then the next, like books on a shelf. Then there's only mud, running down the inside of the glass. The collar has sealed. It sealed perfectly.

The hatch opens, and something wet slides out over the sill. It was green this morning.`
      : `You'd braced for a bang, and there isn't one. The tether takes the weight, eight minutes of it, and the collar closes on the ring with a noise like somebody putting down a cup. Through the strip you can see the trays, all of them, green to the edges. Not one of them has moved.

The hatch opens, and the smell gets to you before anything else does. It's soil. ${f.tug_tree ? `You've had one tree's worth already. This is a whole field.` : `You'd forgotten that it had a smell.`}`;
    if (f.tether_hand_sela && isAlive("sela")) t += f.tether_rushed
      ? `\n\n"It has sealed," says Sela, on the line, from outside. Nobody asks her for anything more.`
      : `\n\nSela rode it in. "The light is green," she says on the line, and a moment later, "It is still green."`;
    else if (f.tether_hand_mira && isAlive("mira")) t += `\n\nMira rode it in. She reads out the pressure at the seal. Then she reads it out again, more slowly, in case anybody would like to write it down.`;
    else if (f.tether_hand_elias && isAlive("elias")) t += `\n\nElias rode it in. He climbs down, and he checks the hatch, and the line, and the hatch. Then he breathes out.`;
    else if (!["sela", "mira", "elias"].some(who => f[`tether_hand_${who}`])) t += `\n\nYou rode it in, with your own two hands on the line. It hummed the whole way. It takes you a minute to let go of it.`;
    t += `\n\nThen there's a man in the hatch, holding on to the frame. He's very thin. He has his eyes screwed up against the light, and there isn't much light. There's soil in every line of his hands. `;
    t += f.tether_rushed
      ? `He has one tray, and he's got both arms round it. You can see from the way he's standing that he took the bang with his back. It's still green. Nothing else is.`
      : `He doesn't come out straight away. He turns round first, and tells the trays that he won't be long.`;
    if (jiro) t += `\n\nJiro has come down with a chart. He has been holding it upside down for some time. "Is there anybody who didn't make it?" says Tomas. "Rourke," says Jiro. "He was the first." Tomas waits, to see whether there's going to be a list. Jiro turns the chart the right way up.`;
    t += `\n\nSomebody writes his name on the board, before anybody has thought about where he's going to sleep.`;
    t += `\n\nHe works out which one of you it is by who's standing still. ${jiro ? `"They tell me that you got Jiro first," says Tomas. "You did right. You can't steer by a turnip."\n\nThen he remembers something, and he stops smiling. "You'd` : `"You'd`} better go in and count the trays before you shake my hand," he says. "Then see how you feel about it."`;
    return t;
  },

  // SUN-SECOND-TELLING-02: Tomas hands over the list, where the first telling has him say it to the ceiling.
  act2_tether_manifest: () => {
    const f = state.flags, lena = isAlive("lena");
    let t = `They've turned the lights in medbay down for his eyes. ${lena
      ? `Lena has given him a drip, a blanket and a spoon, and told him that he isn't to use the spoon until tomorrow.`
      : `He has a drip in his arm and a blanket up to his chin, and he's holding on to a spoon.`}`;
    if (f.tether_hand_elias && isAlive("elias")) t += ` Elias is still in decon. You can hear him timing the rinse.`;
    else if (f.tether_hand_mira && isAlive("mira")) t += ` Mira is still in decon. She has asked twice what the third rinse is for.`;
    else if (f.tether_hand_sela && isAlive("sela")) t += ` Sela is still in decon, and it's very quiet in there.`;
    t += `

There's a notebook on the blanket. He waits until the hatch has shut, and then he pushes it across to you.

"You'll have to read it for yourself," says Tomas. "I can't see my own writing yet, and I'd as soon not hear it in my own voice."

It's in pencil, in columns. There's a date, and a name, and a weight. The first date is the sixth day. The first name is Hokkaidō cold-line rice.

"${lena && f.vault_sacrifice === "future"
      ? `Your doctor tells me that you left the corridors cold sooner than touch the vault. So you'll know what I was supposed to do.`
      : lena && f.vault_sacrifice === "living"
        ? `Your doctor tells me that you took from the vault yourself, so that people could breathe. So I'm not the first. I'm only the first who chewed.`
        : `You'd have had it from the stock count by Friday, and I wanted to get in ahead of the stock count.`} That's a third of the seed vault, near enough. I sprouted it in the trays, and I ate it. The rice was meant for the first field that anybody plowed, and it was the cleanest protein I had, and it didn't taste of anything at all. I told myself that I'd stop there. Then I told myself that I'd write every one of them down, which is what a man does when he isn't going to stop."

You turn the page, and there's another page. At the bottom of each one there's a line in smaller writing. It's the same line every time. It says WITH THANKS.

"I'd like them to be told," says Tomas. "That's only what I'd like. You've a ship to run, and you'll put down whatever you think it can stand to hear. But that's the true one, and I'd ask you not to lose it."`;
    // SUN-WEAK-SCENES-01: how the lower ring was written up
    if (f.ring === "fault") t += `\n\nHe turns his face to the wall. "I could make out your casualty board," he says. "It's in good big letters. Lower ring, two names, pressure failure. I was a chaplain for a long time, Commander. Nobody lowers their voice for a pressure failure."`;
    else if (f.ring === "carried") t += `\n\nHe turns his face to the wall. "I could make out your casualty board," he says. "It's in good big letters. Lower ring, two names. Under that, in another hand, it says that you went in and brought them out yourself. I don't suppose you asked for that to be put up. But I thought, that's somebody I could give the book to."`;
    else if (f.ring === "named") t += `\n\nHe turns his face to the wall. "I could make out your casualty board," he says. "It's in good big letters. Lower ring, two names, and then your own, and ORDERED. I don't say that I like it. But I thought, that's somebody I could give the book to."`;
    return t;
  },

  act2_tether_lie: () => {
    let t = `The form wants a cause for every kilo of seed that isn't there. You put BREACH LOSS. It's a good answer. There was a breach, and things were lost.`;
    if (isAlive("tomas")) t += `\n\nTomas has to countersign. He reads it down to the bottom, and then he reads the bottom again. "You'd have been let off for the truth," he says. He calls you by your name, which he hasn't done since the dock, and he signs.`;
    if (isAlive("amara")) t += `\n\nIt takes Amara two days. She comes and stands beside you while you're washing your hands, with a tablet under her arm, and she takes the towel down, and holds on to it.

"I'd an aunt who kept two sets of books," she says. "Lovely woman. It was how neat they were that gave her away." She hands you the towel. "I do the vault's sums as well as my own, love, and yours don't meet. That's all. I've not said it to a soul, and I'd rather not be the only one you've got to keep quiet for you."`;
    return t;
  }
});

Object.assign(TOLD_THIRD, {
  transmission: () => {
    const f = state.flags;
    if (state.past_known_by && state.past_known_by.elias) {
      return `You go back to the signal, and it's just where you'd left it, telling an empty room the same few letters and the same place. The log's open next to it. There's a line on the page for your order, and there's nothing on the line.`;
    }
    if (isAlive("jiro")) return `Jiro asks you to sit down. He has never asked anybody to sit down. He turns the speaker round so that it's facing you.

It's faint. There are some letters, and there's a position, and then there are the same letters.

"That's a person, or it was made out of one," says Jiro. "It isn't us, and it isn't the vault. I've looked up the position on every chart aboard, and it's empty. I asked myself if I'd made a mistake, and I've listed the ones that I could have made, and I hadn't."

He turns it down, but not off.

"If we go, it's fuel and it's days, and we don't get those again. If we don't go, it carries on, and I'll know that it's carrying on. It might not be anybody friendly. I'd sooner say that now than have you think of it later, on your own."`;
    if (isAlive("mira")) return `${{
      burn: `There's no drive for Mira to look after, so she has been going round turning things off, to hear what's left. This is what's left.`,
      risk: `Mira has the cross-tie in one ear, and something else in the other. She takes that one out, and gives it to you.`
    }[f.power] || `Mira has turned off everything in the room that hums. She holds up one finger. After a while you can hear it, too.`}

It's a few letters, and then a position, very faint. Then it's the same letters, after exactly the same gap.

"It's somebody," says Mira. "It isn't ours, and it isn't the vault's. Those were the first two things that I ruled out. The position's real enough. I've looked, and there isn't anything at it."

She has ruled two columns on the back of a work order. The one that says GO is full. "${f.planet === "committed" ? "We'd be coming off the course that you gave us. That's fuel, and that's days" : "That's fuel, and that's days"}, and it's all spent for good," says Mira. The other column says DON'T GO, and there isn't anything in it. "I've been at that one for an hour. I don't know what to put."`;
    return `There's something on the receiver. It's been there for days, by the look of the log, and nobody was listening. It's a few letters and a position, in what used to be a voice. You look up the position, and it's empty.

You work out what it would cost to go. It's fuel, and it's days, and you'd never see either of them again. Then you try to work out what it would cost to leave it, and you find that you've ruled a line, and written nothing under it.`;
  },

  vault_voice: () => {
    const f = state.flags, vented = f.crisis === "vent" && !isAlive("amara") && !isAlive("sela");
    let t = `Somebody has left a cup of tea on the deck outside the vault. There's nobody there. The panel on the wall is talking.

It has a small, careful voice, like a child who's been told to speak up. Halfway through a sentence about cargo, it starts on the dead. ${vented
      ? `The last three are Marcus Rourke, Amara Vale and Sela.${f.ring === "fault" ? ` With the last two there's a reason. ORDERED, it says. The log says something different, and it was you who wrote the log.` : ``} You go back through the records, and nobody ever put them in.`
      : `The last of them is Marcus Rourke. Nobody ever put him in the records.`}${["berthed", "stripped", "answered"].includes(f.tug)
      ? ` Then there are two more, off the tug, and it has the numbers of their berths.` : ``}`;
    const why = { living: `You took some of its power, and that woke it up.`, future: `You left its power on when you turned everything else down, so it never went to sleep.` }[f.vault_priority]
      || `The power dipped, and that woke it up.`;
    if (isAlive("mira")) t += `\n\n"At the other end, there'd have been a crew here who wanted to know how the cargo was," says Mira. "${why} So it's telling them. It has a job, and it hasn't been told that this isn't the place."`;
    else t += `\n\nAt the other end, there'd have been a crew here who wanted to know how the cargo was. The power dipped, and that woke it up, and so it's telling them. There isn't anybody in there. It has a job, and it hasn't been told that this isn't the place.`;
    if (isAlive("tomas")) t += `\n\nTomas gets up when he sees you. He'd been sitting in the dark, a little way along. "I only come to keep it company," he says. "I'd be obliged if that didn't get about."`;
    if (isAlive("mira") || isAlive("tomas")) {
      const extra = [];
      if (isAlive("amara")) extra.push(`Amara's given it a plant.`);
      if (isAlive("sela")) extra.push(`Sela wished it good night, and then she waited, in case.`);
      if (isAlive("elias")) extra.push(`Elias would like the wire cut.`);
      t += `\n\n"It's getting visitors," says ${isAlive("mira") ? "Mira" : "Tomas"}.${extra.length ? ` "${extra.join(" ")}"` : ``}`;
    }
    return t;
  },

  vault_sacrifice: () => {
    const f = state.flags, hat = f.vault_sacrifice;
    if (hat === "living") return `You give it to the ring. The fans pick up, and you can feel it on your face. In the vault the number starts to drop, and it goes on for longer than you'd thought, and then it stops. That's the number now. Nobody can make it go back.`;
    if (hat === "future") return `You give it to the vault. The number there holds. It's the same as it was this morning. Then the fans in the ring run down, one after another, and you can hear people working out what that means.`;
    if (hat === "split") return `You give each of them some, and it isn't enough for either. They both stay on. There are two numbers up on the board now that will only ever get smaller.`;
    const pri = f.vault_priority || "both";
    let t = `Two breakers go at once, with a bang that you can feel in your teeth. One of them's the vault. The other's the ring that you all live in.

${isAlive("mira") ? `Mira has got to them already. "I can save one of these properly," she says. "The other one gets burned while I'm doing it, and it won't be the same again."` : `You can save one of them properly. The other one gets burned while you're doing it, and it won't be the same again.`}`;
    if (f.embryo_ceiling === "lowered") t += `\n\nYou'd already signed for a lower figure in the vault. Whatever goes today goes from that.`;
    // SUN-GRIPPING-ALARMS-01: Elias in the doorway of the one, and Lena in the other.
    if (isAlive("elias")) t += `\n\nElias is in the door of the vault, with his hand flat on the nearest cylinder. "This was colder a minute ago," he says.${f.elias_power === "high" ? ` "You had me stand over people so that this would get there."` : ``}`;
    if (isAlive("jiro")) t += `\n\n"It says on the flight plan who the passengers are," says Jiro. "It's them. We're down as crew."`;
    if (isAlive("lena")) t += `\n\n"It's four degrees down here," says Lena, over the intercom. "${{
      vent: "You've already emptied one section on me, and I'd like to keep the rest",
      cut: "You cut a hole in a ship to get some of these people out, and I'd like to keep them",
      self: "You breathed something horrible to get some of these people out, and I'd like to keep them"
    }[f.crisis] || "I've got a ring full of people, and I'd like to keep them"}."`;
    if (isAlive("tomas")) t += `\n\n"There isn't a clean one," says Tomas. "I've looked at the pair of them for you."`;
    if (isAlive("amara")) t += `\n\n"${{
      minimal: "I've put the one row to bed in my own bunk, love",
      rebuild: "I've put the bit of scrub to bed in my own bunk, love"
    }[f.hydro] || "I've put the trays to bed in my own bunk, love"}," says Amara, farther off.`;
    if (isAlive("sela")) t += `\n\n"I am quite warm enough," says Sela. It takes her three goes to say it.`;
    t += pri === "future" ? `\n\nThe ones in the vault come first. You've told people so.${isAlive("elias") ? ` Elias was there when you said it, and he hasn't taken his eyes off you.` : ``}`
      : pri === "living" ? `\n\nThe people out here come first. You've told them so. You'd never noticed before how bright the vault's number was.`
        : `\n\nYou've been saying "both" since the day you came aboard. There isn't enough left to say it with.`;
    if (isAlive("mira")) t += `\n\n"${{
      cut: "I've already turned off whatever we could do without. ",
      burn: "There aren't any capacitors to throw at it. ",
      risk: "There isn't a clever way round this one. "
    }[f.power] || ""}I have one hand free," says Mira. "Tell me which of them it goes on."`;
    return t;
  },

  // SUN-THIRD-RUN-02: the reel of thread, or her hand up for quiet.
  lamp_on: () => {
    const f = state.flags, mira = isAlive("mira");
    if (livesTaken()) return `A reel of black thread comes rolling down the corridor at two in the morning. It goes past your boot, and hits the wall, and falls over.

You follow it back. At the other end there's Elias, on the deck outside medbay, with a needle between his teeth and a doctor's coat over his knees. He holds out his hand for the reel. You give it to him.

"The pocket," he says, when he's got the needle out. "She carries an oxygen key in it. It weighs more than the pocket does." He wets the thread. "I do it when she's asleep. It's been every week. She told me that they've got a very good laundry here."

${state.romance.lena
      ? `He sews for a bit. "I'm on this door at night," he says. "You go in, and you come out, and I look at the other wall. I thought you should know that there's somebody looking at the other wall."`
      : `He sews for a bit. "You kept her company, one night," he says. "I could hear it from here. She's got a laugh. ${mira ? `I asked Mira if it was a pump.` : `I'd put it down as a pump.`} I've still got it in the log as a pump."`}

You ask him if he's ever going to say anything.

"I had it worked out, by the lower ring," says Elias. "It was one sentence. Then I took a word out, and it fell down."

He bites the thread off. He folds the coat in three, with the pocket on top, and he holds it out to you on both hands, like something with a flag on it.`;
    let t = `Lena puts her hand up before you're properly through the door. It means stop, and it means be quiet. It's after two in the morning. There's one lamp on in medbay, with a chart propped in front of it to keep the light off the bed.

She has the chair pulled up to the second cot, and one bare leg over the edge of the mattress. Her doctor's coat is open, and what she has on under it was never meant for visitors. Elias Kane is asleep on the cot, on his face. He has one hand shut round her ankle, as if somebody had told him to guard it.

"I can't move," she says, very low. She seems pleased about it. "It's been four hours. I've done all of the charts that I can reach."\n\n`;
    t += {
      self: `"I'd got you in this bed, with your lungs," she says. "He was running your ship, and he'd come in every hour, and look at you, and go out again. About the ninth time I moved my feet, so that he could sit on the end."`,
      vent: `"You remember what supper was like, after the lower ring," she says. "Mira took hers away, and you didn't come. There were six chairs, and him, and me. He moved down one every night. It took him till the Thursday."`,
      cut: `"You'd cut the wall," she says. "He came at three in the morning, to tell me what the hull was. I told him that I was a doctor. He came the next night, and told me again. So I got up, and put the kettle on."`
    }[f.crisis] || `"He came at three in the morning, to tell me what the hull was," she says. "I told him that I was a doctor. He came the next night, and told me again. So I got up, and put the kettle on."`;
    if (mira) t += `\n\nShe reaches for another chart, and can't get to it. "He goes the long way round, past engineering," she says. "He likes to know that Mira's still in there, being rude to something. Then he comes here. I'd think less of him if he didn't."`;
    if (hasMark("lena", "declined")) t += `\n\n"You had the first offer," says Lena. "You were very nice about it. That's the last time that either of us brings it up."`;
    return `${t}

His boots are by the bed. They're side by side, and they've been polished.

"We'd have told you, if you'd asked," says Lena. "He asked me how long I've got, and I said months. He asked for that in writing. I thought, well, that's that. Then he sat down there and unlaced his boots."

It's a good lock on that hatch, and nobody has checked it since ten. The ship seems to be managing.`;
  },

  course_men: () => {
    let t = `Somebody has pinned a card to the board, with a pencil on a string. It has two headings.

The first one says GREEN LIGHT, ASTERN. Under it, people have written STILL THERE, one after another, all the way down.

The second one says RING MOVED AGAIN. There aren't any words under that. There are only ticks, with a time next to each of them. If you stand back, you can see how even the spaces are.`;
    if (isAlive("mira")) t += `\n\n"I put that up, and I was hoping that somebody would write that it was nothing," says Mira. "I can spare people for one of them today. The other gets me, when I've finished. You'd better say which."`;
    else if (isAlive("elias")) t += `\n\n"I can crew one of those today," says Elias. "I've tried it on paper with two. Somebody has to be in both places."`;
    else t += `\n\nThere are people enough to go and see about one of them today. You pick up the pencil, to put a ring round it, and then you stand there.`;
    return t;
  },

  act2_tether_sighting: () => {
    const f = state.flags, jiro = isAlive("jiro"), lately = rescueSettled("jiro") ? "" : "just ";
    let t = `There's a line on the roster through Brother Tomas. He was the grower in the agri-annex, and he'd been a hospital chaplain before that, and the annex went in the breach.

This morning the scope has found the annex. It's four kilometers astern, all in one piece, and it's drifting. It's lit up green from the inside. Plants don't turn on their own lamps.

${{
      future: `You've ${lately}let the corridors go cold, for people who'll need somebody to show them how to grow things. There he is.`,
      living: `You've ${lately}spent some of the vault, to keep everybody warm. You'd counted everybody, and you were out by one.`
    }[f.vault_sacrifice] || (jiro ? `You've had Jiro home for days. There were two of them out there, and only one of them had a way to knock.` : `From the window it's about as big as the light over a fire exit.`)}`;
    if (isAlive("mira")) t += `\n\n"It's going away from us at eleven meters a second, and that figure's going up," says Mira. "After nine hours it starts to roll, and you can't dock with something that's rolling. To match it, we'd have to throw something out of the back of us. All we've got enough of is water. It's eleven hundred liters, from the reserve. I've been trying to get that number down. That's it down."`;
    else t += `\n\nThe board gives it nine hours. After that it starts to roll, and nothing can dock with it. To match it, you'd have to throw eleven hundred liters of the reserve water out of the back of the ship. That's as low as the number goes.`;
    if (isAlive("elias")) {
      const dead = `He puts his finger on the roster, on the line. "We went after that tug, and they'd been dead for days. This one's got his lamp on."`;
      t += `\n\n"It's nine hours, and I want one of them for the suits," says Elias. "You can have the other eight to think." ${{
        chase: { berthed: dead, stripped: dead, answered: dead,
          shut: `He puts his finger on the roster, on the line. "We went all the way to that tug, and we never looked inside. I'd like to look inside this."` }[f.tug]
          || `He puts his finger on the roster, on the line. "That signal never told us who it was. I know who this is."`,
        ignore: `He puts his finger on the roster, on the line. "I told you to leave the last one. I had a lot to say about fuel. I haven't today."`
      }[f.signal] || ``}`;
      if (state.promises.elias === "made" && (act2TetherAllusionsOnEntry.elias || (renderingSavedScene && f.prom_elias_alluded))) {
        t += `\n\n"Deck Four pushed back another fragment last night," says Elias, to you and nobody else. "It isn't a name yet. When it is, I'm first."`;
      }
    }
    if (isAlive("lena")) t += `\n\n"If it's him, he's been eating seeds, and staring at grow lamps," says Lena. "So I'll be getting somebody who's half blind, and about half the size. I've got things for that. ${f.crisis === "vent" ? "I hadn't got anything for the lower ring." : "I haven't got anything for dead."}"`;
    if (isAlive("amara")) {
      t += `\n\n${{
        full: `"And me so proud of my few green trays," says Amara. "He's had the whole garden out there with him, in the cold."`,
        minimal: `"You left me the one row," says Amara, "and there he is with the whole garden, out in the cold."`
      }[f.hydro] || `"That's Tomas, and that's the whole garden," says Amara. "I'd said goodbye to the pair of them."`} She has her hand flat on the scope, as if you could warm it. "Spend the water, love. I'll go thirsty, and I'll complain, and you're not to listen to me."`;
      if (state.promises.amara === "made" && (act2TetherAllusionsOnEntry.amara || (renderingSavedScene && f.prom_amara_alluded))) {
        t += `\n\nThen she says it lower, to you. "The beds are holding," says Amara. "So is your line in my book. I read it over when the air's thin."`;
      }
    }
    if (jiro) t += `\n\n"He ought to be ninety kilometers back," says Jiro. "We burned the engine when you came for me, and he's still there. So he's been throwing out his own water, to stay with us. I make it that he has about a day of that left." He already has the plot out, with a line on it. "I could match him on half of what you've been told. I'd be glad of something to fly."`;
    if (isAlive("sela")) t += `\n\n"He has been keeping a garden for people who could not see it," says Sela. "I would like to tell him that we can see it now."`;
    return t;
  },

  act2_tether_dock: () => {
    const f = state.flags, jiro = isAlive("jiro");
    let t = f.tether_rushed
      ? `You hit it, and it hits you back. Somebody's cup goes the whole length of the corridor. Through the strip you see the garden get up, all of it, and lie down again the other way, and after that you can't see anything, because the glass is brown. There's nothing the matter with the collar. It's as tight as a drum.

The hatch opens, and it comes out over your boots. It's water, and soil, and a great many small leaves.`
      : `It takes eight minutes, and you only know that it's over because people have started to breathe. The ring has the collar. Through the strip there's a garden, in rows, and nobody has spilled a spoonful of it.

The hatch opens, and for a moment nobody goes in. ${f.tug_tree ? `It's what that one tree smelled of, and there are four walls of it.` : `It's the smell. It's wet soil, and you'd have said that you didn't miss it.`}`;
    if (f.tether_hand_sela && isAlive("sela")) t += f.tether_rushed
      ? `\n\nSela was on the line for it. She says one word, and it's that it has sealed, and she stays out there for some time afterward.`
      : `\n\nSela was on the line for it. "I could see the light for the whole of the way," she says. "It did not go out once."`;
    else if (f.tether_hand_mira && isAlive("mira")) t += `\n\nMira was on the line for it. She gives you the pressure at the collar, to two places. "That's a good number," she says, and you can hear how long she'd been waiting to say it.`;
    else if (f.tether_hand_elias && isAlive("elias")) t += `\n\nElias was on the line for it. He checks the line, the collar and the hatch, and he says the name of each of them out loud. Then he says, "In."`;
    else if (!["sela", "mira", "elias"].some(who => f[`tether_hand_${who}`])) t += `\n\nYou were on the line for it yourself. There wasn't anybody to tell how it was going, so you'd told the line.`;
    t += `\n\nHe comes out sideways, feeling along the wall, because he can't see where the sill is. He's had grow lamps in his eyes since the breach, and nothing to eat that you'd call a meal. His jacket would go round him twice. His fingernails are black. `;
    t += f.tether_rushed
      ? `There's one tray held against his front, and it's green. He'd put himself between it and the wall.`
      : `He goes back in for a moment, to turn down a lamp. He'd never have left a room with them all on.`;
    if (jiro) t += `\n\nJiro's there to meet him. He has brought a chart with him, and he can't think why. "Who's dead?" says Tomas. "Rourke," says Jiro. "He went first." Then he opens out the chart, and looks at that.`;
    t += `\n\nThe chalk's already out. He's up on the board before he's got as far as the bend, and nobody has found him a bed.`;
    t += `\n\n${jiro ? `"You'll be the Commander," says Tomas. "You fetched the man with the maps before the man with the beans. I'd have worried about you, if you hadn't."` : `"You'll be the Commander," says Tomas. "They all looked at you before they looked at me."`} He gets hold of your sleeve. "Don't you thank me yet. You go in there and count the trays. Then come back and do it, if it's still what you want to do."`;
    return t;
  },

  act2_tether_manifest: () => {
    const f = state.flags, lena = isAlive("lena");
    let t = lena
      ? `Lena has put Tomas in the bed by the wall, and hung up a blanket to keep the light off him. "He'll do," she says. "He's had his fluids, and he's had a talking-to." Then she finds that there's something she needs from next door.`
      : `Somebody has put Tomas in the bed by the wall, and hung up a blanket to keep the light off him. There's a drip in his arm. He's been told not to touch it, and he's looking at it.`;
    if (f.tether_hand_elias && isAlive("elias")) t += ` Elias is still in decon, standing up straight for it.`;
    else if (f.tether_hand_mira && isAlive("mira")) t += ` Mira is still in decon, having words with the timer.`;
    else if (f.tether_hand_sela && isAlive("sela")) t += ` Sela is still in decon. She has asked if she can keep the soil.`;
    t += `

"I've buried a good many people," says Tomas. "There's a way to begin, and once you've begun, it goes along by itself. I've been lying here looking for the way to begin this, and I don't believe that there is one."

He puts his hands together on the blanket, and takes them apart again.

"${lena && f.vault_sacrifice === "future"
      ? `Your doctor says that you put your own people in the dark, sooner than hurt the vault. I rather wish that she hadn't told me that first.`
      : lena && f.vault_sacrifice === "living"
        ? `Your doctor says that you hurt the vault yourself, so that people could breathe. It was kind of her to tell me that first.`
        : `It'll be in the stock list, so I'd like to say it before the stock list does.`} I had the seeds for the vault out there with me, and I ate them. I had a third, near enough. I sprouted them in the trays, a kind at a time, and there were thirty-one kinds. I began on the sixth day with the Hokkaidō rice. That was for the first field. It kept me alive, and it tasted of nothing whatever, and I said grace."

Then he gives you the names. He does all thirty-one, in order, and he doesn't hurry. It's the voice that he'd have for a graveside. When he's finished, you find that you've stood up.

"That's the whole of it," says Tomas. "What you say to the rest of them is for you to settle. I'd sooner that they knew. But you know what they can bear, and I don't, and if you ask me to keep it shut, I can do that. I've had the training."`;
    // SUN-WEAK-SCENES-01: how the lower ring was written up
    if (f.ring === "fault") t += `\n\nHe's quiet for a bit. "There's a board across from this bed, with the casualties on it," he says. "I've been practicing my reading. Lower ring, two names, pressure failure. Nobody has mentioned it to me. People can't generally stop telling you about a pressure failure."`;
    else if (f.ring === "carried") t += `\n\nHe's quiet for a bit. "There's a board across from this bed, with the casualties on it," he says. "I've been practicing my reading. Lower ring, two names, and somebody has written next to them that it was you who went in for them. It doesn't say who gave the order. I've nothing to say to you about it yet. But it made this easier to say."`;
    else if (f.ring === "named") t += `\n\nHe's quiet for a bit. "There's a board across from this bed, with the casualties on it," he says. "I've been practicing my reading. Lower ring, two names, and next to those there's yours, and ordered. I've nothing to say to you about it yet. But it made this easier to say."`;
    return t;
  }
});

Object.assign(THIRD_LATE, {
  // scenes-73.js
  left_tomas: () => {
    let t = `You don't give the order, and that's all there is to it. Nobody has to do anything. The ship goes on.

There's a green light aft, a little below you. You look at it, and you go away and do something useful, and you look at it again. You couldn't swear that it's any smaller.`;
    if (isAlive("mira")) t += `\n\n"We've kept eleven hundred liters," says Mira. She has the board open at that page, and she doesn't turn it over.`;
    if (isAlive("jiro")) t += `\n\nJiro is looking at his plot. "Half would have done it," he says. "I could have done it on half."`;
    t += `

Nobody has been sent to the aft glass, and there's always somebody at it. When one goes, there's another one waiting to come.

In the seventh hour the far end of the annex goes dark. Then the piece next to it does. It's coming this way, a rack at a time.`;
    t += isAlive("amara") ? `\n\n"That's not a fault," says Amara. "It's bedtime. You put them out one by one, love, or they sulk." She's counting the racks. "He'll be telling them all good night."`
      : `\n\nSomebody goes to find out what has failed. Nothing has. It's bedtime for the beans, and he's putting the lamps out by hand.`;
    return `${t}\n\nThe one by the hatch stays lit.\n\nIt'll be two hours yet before the annex starts to tumble.`;
  },

  // scenes-136.js
  coat_measure: rack => `"Hold that," says Elias. It's a piece of string, and you're holding it against your own collar before you've asked why. He takes the other end down to your knee, and ties a knot. "That jacket," he says. "${rack}"

He's very quick. You ask where he learned, and you get it in pieces. His uncle had a shop. Elias did the buttonholes, from when he was ten. There was a customer who was ill, and hadn't told anybody, and every spring there was more room in his suit. His uncle took it in overnight. He said that cloth stretches.

Then he does your arms, more slowly.

"Two men came in who didn't want a suit," he says. "I was under the table. I could see their shoes." He ties a knot. "It was a good shop. It had one door, with a bell on it." He ties another. "I count them now."

He runs his thumb along the knots. "You don't ask a customer what he wants," says Elias. "You ask where he's going in it. So."`
});
