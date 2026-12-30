// Sunsplitter — third-telling.js
// SUN-THIRD-RUN-03 and 04. More of the third tellings (TOLD_THIRD, src/second-telling.js): the words that a player reads on every
// third run, in scenes that the first two runs have used up both ways of telling. A scene is here because every run, or nearly
// every run, goes through it.
//
// The rules are the ones at the top of second-telling.js. The same things are true in all three tellings, the same orders are
// answered, and any figure that a choice depends on is said. scripts/sun-playerflow-second-telling-checks.mjs reads every
// scene here against both of the others. A new fact, line or condition in one of these scenes goes in all three.

Object.assign(TOLD_THIRD, {
  // ─── The first orders ───

  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `Dr. Lena Voss has put the whole of her stores out on a towel. There's a good deal of towel left over.

${{
      stayed: `Rourke's on the cot behind her, zipped up, and there's still a chair beside it. She has left the chair where you had it.`,
      stopped: `Rourke's on the cot behind her, zipped up, and there's a full syringe on the tray next to him. She'd had it ready when you told her to stop. She picks it up, and puts it on the towel with the rest.`,
      tried: `Rourke's on the cot behind her, zipped up. There's a second towel next to him, for the empties. It's full.`,
      ignored: `Rourke's on the cot behind her, zipped up. He went while you were looking the other way. She has put the time on his tag, and she hasn't said anything about it.`
    }[rourke] || `Rourke's on the cot behind her, zipped up.`}

"Look at it for as long as you like," says Lena. "It doesn't grow. Those are the antibiotics, for two people who are properly ill. That's the surgical kit. There's nothing to put you under with, so if I've got to open somebody up, they'll be there for it. And if we lose another seal, the CO₂ gets ahead of me, and I could have ten of these towels, and it wouldn't help."

She squares up the corner of it.${{
      stayed: ` "Twelve minutes," she says. "I had my back to you, and I counted. He'd have known that there was somebody there."`,
      stopped: ` "I've got that one because you told me to stop," she says. "I've written it down, and I've written down who said it. That isn't a complaint. It's a chart."`,
      tried: ` "There was a lot more on here this morning," she says. "I'd do it again. You'd better know that about me before you decide anything."`
    }[rourke] || ``}

"I'm good at this," says Lena. "You'll have to take it from me, because everybody who'd have told you is on the ground. I'm going to look after all of you, and I'm going to lose some of you anyway."`;
  },

  intro_elias: () => {
    const rourke = {
      stayed: `"You sat with Rourke for twelve minutes," he says. "He was going to die whoever sat there. I couldn't have done it. I'm not sure that you should have."`,
      stopped: `"You told her to stop, with Rourke," he says. "I'd have said the same. Could you say it about somebody you'd had breakfast with? You'll have to."`,
      tried: `"She gave Rourke forty-three minutes, and everything on the shelf," he says. "You let her. There'll be another one. There isn't another shelf."`
    }[state.flags.rourke] || `"Rourke's dead," he says. "He was docking crew. That's one. I've been working out how many we can lose and still run a ship. It isn't many."`;
    return `Elias Kane has the weapons locker open, across the corridor from medbay, and he's putting the fire axe in with the guns. "It was on the wall," he says. "Anybody could have had it."

${rourke}

He locks the locker, and he tries the door. Then he holds out the keys to you, flat on his palm. He doesn't let go of them yet.

"People work if somebody's standing there," says Elias. "I can stand there. I can keep this shut, and I can keep it quiet out here. They'll hate it by the first short supper. So how much of that do you want? I can do a lot of it. That's why I'm asking."`;
  },

  seal_or_food: () => {
    const f = state.flags, elias = isAlive("elias"), amara = isAlive("amara");
    let t = `There's one drum of feedstock left in the cold store. ${elias && amara ? `Somebody has taped a note to it, and somebody else has taped one underneath.`
      : elias || amara ? `Somebody has taped a note to it.` : `Somebody has written on the lid, in grease pencil. PASTE? it says, and under that, in a different hand, OR DECK 4?`}`;
    if (elias) t += amara
      ? `\n\nThe top one's in square capitals. AMARA IS NOT EATING. SHE SAYS SHE ATE EARLIER. IT GOES TO ${isAlive("sela") ? "SELA" : "WHOEVER IS NEAREST"}. THIS DRUM IS PASTE FOR EVERYBODY. MAKE IT INTO PASTE. E.K.`
      : `\n\nIt's in square capitals. BOARD SAYS THE DECK 4 SEAL IS FINE. I SLEEP NEXT TO IT. IT IS NOT FINE. THIS IS A PATCH. OR IT IS PASTE. E.K.`;
    if (amara) t += `\n\n${elias
      ? `The other's on the back of a seed packet. "He's sleeping on the floor by that Deck 4 seal, love, because the board says it's grand and he doesn't believe the board. If it goes, he means to wake up and shut the next door, and he'd be on the wrong side of the next door. I asked him, and he said that somebody has to be. There's a patch in this drum. A.`
      : `It's on the back of a seed packet. "The board says the Deck 4 seal's grand, love. I've been down and put my hand on it, and it isn't. There's a patch in this drum. A.`} P.S. ${{
        full: `The trays are nearly there. I ate earlier."`,
        minimal: `My one row says hello. I ate earlier."`,
        rebuild: `The little garden has a leaf on it. I ate earlier."`
      }[f.hydro] || `I ate earlier, so don't be looking at me."`}`;
    t += `\n\n${{
      seize: `The food that you sent Elias to collect is on the shelf behind it, counted, with a lock on. `,
      ignore: `There's a tin behind the pipes that isn't on any list. You push it farther back with your foot. `,
      vote: `The last time that it was about food, you all voted. Nobody has asked for a vote on this. `
    }[f.stores] || ``}It's ten days of food for everybody, or it's a seal that nobody would have to think about for months. ${elias && amara ? `You read them both again. They've each told on the other one, and left themselves out.` : `There's only the one drum.`}`;
    return t;
  },

  // ─── The quiet before the lower ring, and the ring ───

  crew_walk: () => {
    const f = state.flags;
    const walk = [`You take a clipboard with you. There's nothing on it. Nobody ever stops a person with a clipboard.`];
    walk.push({
      ration: `In the berths, somebody has stuck your ration notice on the ceiling over a top bunk, where it can be read lying down. They've drawn a ring round "temporary."`,
      planet: `Somebody in the berths has started a map of the planet. So far there's only one thing on it, and it's a pub.`
    }[f.priority] || `There's a house key hanging up beside the hatch in the berths. It's where you'd keep it, if you were going to need it on your way out.`);
    if (isAlive("mira")) walk.push(`You can hear Mira from the corridor. She's asleep at her console, and she's snoring in time with one of the pumps. ${{
      repairs: `She has sealant in her hair, and one of her sleeves has set to the desk.`,
      ration: `There's half a portion in front of her, with a line drawn across it, for later.`,
      planet: `She's using a burn calculation as a pillow, and it still doesn't close.`
    }[f.priority] || `She has got one boot off, and that was as far as she got.`} One of her hands has stayed on the override. There's a light on the panel for a drive fault, and she has put tape over it, so that she could sleep. She hasn't said anything to you about it.`);
    if (isAlive("amara")) walk.push(`${{
      full: `Amara has come up from the nutrient tanks for a cup of tea, and she's white to the elbows with salt, and it's on the kettle, the cup and the door.`,
      minimal: `Amara's in the common area with a cup. She goes the long way round to get there, so that she needn't walk past the empty trays.`,
      rebuild: `Amara has old couplings all over the common table. She's trying each of them on each of the others, to see who gets on.`
    }[f.hydro] || `Amara's in the common area with both hands round a cup. It's been cold since breakfast.`} She has the boarding list next to her. There are two on it who haven't answered since the breach. Every morning she calls them on the intercom, and she leaves it open for a minute afterward.`);
    walk.push(`${{
      living: `You could sit down in the observation blister now, and somebody has. There's a ring from a cup on the arm of a seat. The heat was the vault's, and you moved it.`,
      future: `Nobody goes to the observation blister any more. The glass has gone white, and your breath hangs in front of you. The vault has the heat, because you gave it to them.`
    }[f.vault_priority] || `In the observation blister the walls are putting on a dawn. They've got the pink right, and there's nobody there to tell them.`} Somebody has hung a sign on the star tracker. It says BACK SOON.`);
    if (isAlive("tomas") && isAlive("jiro") && !f.pair_grudge && !f.tomas_scapegoated) walk.push(`There are two people in one of the trunks, not speaking. It's Tomas and Jiro. They've started on the same seam from both ends. There's one wrench between them, and each of them would sooner use his fingers than ask.`);
    if (isAlive("elias")) walk.push(`At the last hatch you find Elias, with his boots together. He wants you for something. "Finish your round," he says. "I can wait for one more."`);
    return walk.join("\n\n");
  },

  // SPARE_PARAGRAPHS (src/engine.js) knows which of these can go when the days run long.
  time_pass: () => {
    const f = state.flags;
    let t = `The soap in the washroom is down to about the size of a tooth. That's how long it's been.${{
      together: ` At supper nobody picks up a spoon until the last person has sat down, and nobody ever made that a rule.`,
      hard: ` The watches change when the bell goes, and nobody stays on to talk.${f.rules === "please" ? ` Somebody has gone over your PLEASE in ink, twice.` : ``}`,
      watch: ` When you come into a room, somebody always starts to talk about the soap.`
    }[f.leadership] || ``}

There's a knock, some nights, in the dark part of the ship, and it's only the hull. At first there was always somebody who said "Come in." Now they all say it, and nobody looks up.`;
    if (f.priority === "repairs") t += `\n\nYou can tell which seals you had done before anything else. They're the ones without a bucket.${isAlive("mira") ? ` When Mira takes anybody anywhere, she goes by way of those.` : ``}`;
    else if (f.priority === "ration") t += `\n\nNobody has gone hungry on your rations, and nobody has got up from the table full.${isAlive("sela") ? ` "I used to ask if there was more," says Sela. "I know how much there is now. It is on the wall."` : ``}${isAlive("amara") ? ` Amara weighs the paste, and after that she weighs the spoon.` : ``}`;
    else if (f.priority === "planet") t += isAlive("jiro") ? `\n\nJiro does your planet after supper, for whoever stays. It's a ball of tape on a string. It hasn't got a sun, so he turns the lamp off, and then he asks if everybody can see it.`
      : `\n\nThere's a ball of tape on a string over the galley table. It's your planet. Somebody has unscrewed the lamp next to it, because it hasn't got a sun.`;
    if (f.hydro === "full") t += `\n\nThe trays have come up green. ${isAlive("amara") ? `Amara has had to tell people that they can say good morning to one plant each.` : `People have begun to take their supper down there and eat it standing up.`}`;
    else if (f.hydro === "minimal") t += `\n\nThe plants are holding on, and that's all that they're doing.${isAlive("amara") ? ` Amara goes in with a lamp and comes out with it, and hangs it up, and washes her hands.` : ``}`;
    if (f.power === "cut") t += `\n\nThe lights that you had cut have stayed cut. Everybody has ended up living in the same three rooms.`;
    else if (f.power === "burn") t += `\n\nThe lights work, on every deck. ${isAlive("mira") ? `There's a crate of drive parts in engineering, and Mira has written on it. It says FOR OTHER THINGS.` : `There's a crate of drive parts in engineering, and somebody has written on it, FOR OTHER THINGS.`}`;
    if (f.planet === "committed") t += `\n\nIt's fourteen months to the planet. Somebody has worked out who's going to have a birthday on the way, and it's all of you. They've asked you for a ruling about cake.`;
    else t += `\n\nThey've stopped asking you where the ship's going. They ask you what's for supper. They go on looking at you for a bit after you've told them.`;
    if (hasMark("sela", "spoken") && isAlive("sela")) t += `\n\nThere's another yellow circle by the ladder, and you'd need a ruler to find anything wrong with it. "I have had some practice," says Sela. "I should like to be good at it by the time that I have finished."`;
    if (hasMark("mira", "drive_first") && isAlive("mira")) t += `\n\nEvery morning there's something from Mira taped to the engineering hatch. Today it says DRIVE COLD. BEARING WARM. THOUGHT YOU'D WANT TO KNOW.`;
    if (hasMark("amara", "plants_matter") && isAlive("amara")) t += `\n\nAmara has left another leaf on the galley table, on a saucer. It has started to go brown at the edges. People pass the salt round it.`;
    if (state.deathCause.rourke) t += `\n\nRourke isn't in medbay any more. There's a door in the cold section with his name on it, on a strip of tape, in very neat letters. You don't know whose they are.`;
    return t;
  },

  lead_prompt: () => {
    const all = ["lena", "mira", "amara", "sela"].every(isAlive);
    const first = {
      repairs: `"'The Commander asks the wall how it is, and then asks me,'" he reads.`,
      ration: `"'The Commander knows what I had for breakfast, to the gram, and hasn't asked me if I liked it,'" he reads.`,
      planet: `"'I've been told a great deal about the planet. I'd like to be told about tomorrow,'" he reads.`
    }[state.flags.priority] || `"'The Commander asks what I think, and nods, and I never find out what happened to it,'" he reads.`;
    return `Elias has asked you to come up to the observation blister, and he has brought a slate. He went round ${all ? `four people` : `everybody who's left`} and asked them how it was going, and he wrote down what they said. He does all of the voices the same.

${first} He turns the slate over. "There's more on the back. It's worse, and it's about the same thing."

He puts it under his arm. "They've started to ask me whose side I'm on," says Elias. "I said that there weren't any sides. They thought that was a joke. So give me something to tell them. How's this ship going to be run, Commander?"`;
  },

  crisis: () => {
    const f = state.flags;
    const trapped = [];
    if (isAlive("amara")) trapped.push("Amara Vale");
    if (isAlive("jiro")) trapped.push("Jiro Okada");
    if (isAlive("sela")) trapped.push("Sela");
    let t = `The first thing that you notice is that everybody has stopped talking. They're all looking up at the speaker. Then it does it again: two notes, and the second is lower than the first.

It's the lower habitation ring. There's no life support down there.${{
      loop: ` The loop that you gave the coolant to is still turning over. Nothing else is.`,
      medical: ` The secondary loop went before anything else did. Its coolant went to Lena, for her sterile field.`,
      split: ` The secondary loop went before anything else did. It only ever got half a tank.`
    }[f.coolant] || ``}${ringWhyText(`The panel says that it stopped eleven minutes ago. You'd all been humming.`, `There's hardly a lamp on down there. You'd had them turned off.`)} The bulkhead has bent in its frame, and it won't open for anybody. ${["There's nobody", "There's one person", "There are two people", "There are three people"][trapped.length]} on the wrong side of it${trapped.length ? `: ${inWords(trapped)}` : ``}.${ringBothInside() ? ` Amara was working. Sela had finished for the day, and had gone back down to help.` : ``} The CO₂ in there is at three percent. While you're reading that, it goes to three point one.`;
    if (isAlive("mira") && f.priority === "repairs") t += `\n\nMira has the panel off already. "Those are the seals that you had us do first," she says. "They're the only reason that there's any time. I can try to cut. If it starts to run, I should be able to see it coming."`;
    else if (isAlive("mira")) t += `\n\nMira has the panel off already. "There are two things that I can do from here," she says. "I can vent it, and nobody on this side gets hurt. Or I can cut. If the cut runs, it goes on into the next section, and then it's all of us in this corridor as well."`;
    if (f.priority === "ration") t += `\n\nThey've had two days of your short rations, the same as everybody. There's less in them to last on.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\n"Vent it," says Elias. He has a hand on the lever. "You gave me the locks. Nod, and it's done."`
      : f.elias_power === "limited" ? `\n\n"Vent it," says Elias. He has stepped back from the panel, all the way to the wall. "It has to be your order. I'd like it soon."`
        : `\n\n"Vent it," says Elias. He says it to the panel, and not to you.`;
    if (isAlive("lena") && isAlive("sela")) t += f.lena_authority === false ? `\n\nSomebody in there is knocking, quite politely. "That's Sela behind that door," says Lena. "I'd put in a request, but you'd want it by yesterday."` : `\n\nSomebody in there is knocking, quite politely. "That's Sela behind that door," says Lena. She already has her bag.`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara, on the intercom, dry even now: "I'm not calling anything in, love. Both books are open at this page. Write in the one you meant."`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela, on the intercom, each word complete: "Commander. The fear on your side of the bulkhead has found its nearest shape. Your sentence is still with the seeds."`;
    if (isAlive("tomas")) t += `\n\nTomas is watching your face. Whatever he thinks, he's keeping it to himself.`;
    return `${t}\n\nThe panel gives them three minutes and fifty seconds. Then it's forty-nine.`;
  },

  // ─── The file, the signal, and the voice ───

  past_leak: () => {
    const f = state.flags;
    return `You put out your lamp, and there's still a line of light, under the hatch. There are two feet in it. You get up and open it, and it's Elias, with a folder held flat against his chest.

${{
      together: `"I'd have come earlier," he says. "There was always somebody with you."`,
      watch: `"You had me write down who was talking," he says. "I left something off. It's about you."`
    }[f.leadership] || `"It won't take long," he says. He doesn't come in.`}

"I've read how you came to be aboard," says Elias. "That seat had somebody else's name on it. You decided something, down there, and they stayed on the ground. This is the paper. I haven't shown it to anybody. They need a commander, and you're the one that there is."${{
      vent: `\n\nHe looks along the corridor, both ways. "Then there was the lower ring," he says. "You had it vented, and you said that it was your order. You said it so that everybody could hear. I've put that in here as well."`,
      cut: `\n\nHe looks along the corridor, both ways. "Then there was the lower ring," he says. "You spent hull on two people. I'd have left them. I read all of this again that night, and I still didn't show it to anybody."`,
      self: `\n\nHe looks along the corridor, both ways. "Then there was the lower ring," he says. "You went in on your own legs. I held the door up. I've written it on the back of this. It's a lot shorter than the front."`
    }[f.crisis] || ``}

${{
      high: `"You put me in charge of whatever's dangerous on this ship," he says. "This is on the list."`,
      limited: `"You said that security was yours," he says. "Then you should have all of it. This is the rest."`
    }[f.elias_power] || `"You don't have to say anything," he says. "I wanted you to know where it was."`} He knocks the edges of the pages level. "It goes in my locker, and it stays there, for as long as they're one crew. If they come apart, I'll read it out to them. Then there'd be one thing that they all agreed on."`;
  },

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
    let t = `Somebody has left a cup of tea on the deck outside the vault. There's nobody there to drink it. There's only the panel on the wall, and the panel's talking.

It has a small, careful voice, like a child who's been told to speak up. It's giving the mission briefing, in no sort of order. Then, halfway through a sentence about cargo, it starts on the dead. ${vented
      ? `The last three are Marcus Rourke, Amara Vale and Sela.${f.ring === "fault" ? ` With the last two there's a reason. ORDERED, it says. The log says something different, and it was you who wrote the log.` : ``} You go back through the records, and nobody ever put them in.`
      : `The last of them is Marcus Rourke. You go back through the records, and nobody ever put him in.`}${["berthed", "stripped", "answered"].includes(f.tug)
      ? ` It stops for about as long as you'd need to breathe in. Then there are two more, off the tug, and it has the numbers of their berths. Nobody ever put those in, either.` : ``}`;
    const why = { living: `You took some of its power, and that woke it up.`, future: `You left its power on when you turned everything else down, so it never went to sleep.` }[f.vault_priority]
      || `The power dipped, and that woke it up.`;
    if (isAlive("mira")) t += `\n\nMira is sitting on her toolbox, with her chin on her fist. "At the other end, there'd have been a crew here who wanted to know how the cargo was," she says. "${why} So it's telling them. I've been all the way through it, and there isn't anybody in there. It has a job, and it hasn't been told that this isn't the place."`;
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

${isAlive("mira") ? `Mira gets to them before the lights have stopped flickering. "I can save one of these properly," she says. "The other one gets burned while I'm doing it. It won't be the same again. It isn't that kind of burn."` : `You can save one of them properly. The other one gets burned while you're doing it, and it won't be the same again.`}`;
    if (f.embryo_ceiling === "lowered") t += `\n\nYou'd already signed for a lower figure in the vault. Whatever goes today goes from that.`;
    // SUN-GRIPPING-ALARMS-01: Elias in the doorway of the one, and Lena in the other.
    if (isAlive("elias")) t += `\n\nElias is in the door of the vault, with his hand flat on the nearest cylinder. "This was cold a minute ago," he says. "${f.elias_power === "high" ? "I've stood over these people for you, and I told them that it was for something. " : ""}It's still cold. It isn't as cold."`;
    if (isAlive("jiro")) t += `\n\n"It says on the flight plan who the passengers are," says Jiro. "It's them. We're down as crew."`;
    if (isAlive("lena")) t += `\n\n"It was eleven degrees down here this morning, and it's four," says Lena, over the intercom. "${{
      vent: "You've already emptied one section on me, and I'd like to keep the rest",
      cut: "You cut a hole in a ship to get some of these people out, and I'd like to keep them",
      self: "You breathed something horrible to get some of these people out, and I'd like to keep them"
    }[f.crisis] || "I've got a ring full of people, and I'd like to keep them"}. That number of yours has never once been sick on my shoes."`;
    if (isAlive("tomas")) t += `\n\n"There isn't a clean one," says Tomas. "I've looked at the pair of them for you."`;
    if (isAlive("amara")) t += `\n\n"${{
      minimal: "I've put the one row to bed in my own bunk, love",
      rebuild: "I've put the bit of scrub to bed in my own bunk, love"
    }[f.hydro] || "I've put the trays to bed in my own bunk, love"}," says Amara, farther off. "I'll go in on top of them if I have to."`;
    if (isAlive("sela")) t += `\n\n"I am quite warm enough," says Sela. It takes her three goes to say it.`;
    t += pri === "future" ? `\n\nThe ones in the vault come first. You've told people so.${isAlive("elias") ? ` Elias was there when you said it, and he hasn't taken his eyes off you.` : ``}`
      : pri === "living" ? `\n\nThe people out here come first. You've told them so. The vault's number is up in the corner of the board, and you'd never noticed before how bright it was.`
        : `\n\nYou've been saying "both" since the day you came aboard. There isn't enough left to say it with.`;
    if (isAlive("mira")) t += `\n\n"${{
      cut: "I've already turned off whatever we could do without. ",
      burn: "There aren't any capacitors to throw at it. ",
      risk: "There isn't a clever way round this one. "
    }[f.power] || ""}I have one hand free," says Mira. "Tell me which of them it goes on."`;
    return t;
  },

  // ─── The two marks, and Tomas ───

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
    const table = diedAtTomasTable(), names = whatRemainsJoinNames(table);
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

"I always did them sitting down," she says. "I never knew that they'd go round a corner."${pressHandsLine()}`;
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
    if (roomFixed("kitchen") && smallStores()) t += supperAside(7, `There's a loaf from the big kitchen. Somebody has marked it out with a ruler before they cut it.\n\n`); // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += supperAside(7, near ? `There was bread, from the big kitchen. There's a crust, and somebody has kept it for you.\n\n` : `The bread's up from the big kitchen. It has been cut down the middle, very fairly, and each half has gone to a kettle.\n\n`); // SUN-REBUILD-SHIP-01
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += supperAside(8, `It isn't long since they were all in a heap at one end of a corridor with no weight on, crying with laughter. You'd have thought that it would last out the week.\n\n`);
    else if (f.cards_night) t += supperAside(8, `${isAlive("tomas") ? "Tomas's cards" : "The cards"} are on the shelf in the middle. Everybody knows whose deal it is.\n\n`);
    t += livesCupLine(); // SUN-EMPTY-PLACE-01
    t += supperAside(6, bareSupperLine());
    const seated = side => voicesFor(side).map(name => name.replace(/^(Dr\.|Brother) /, "").split(" ")[0]);
    const future = seated("future"), living = seated("living");
    if (future.length) t += `Round the dented one it's ${inWords(future)}, with the vault down on a piece of paper: how many there are, and how long there is, and what it's come to so far.\n\n`;
    if (living.length) t += `Round the ${future.length ? "other" : "good"} one it's ${inWords(living)}, with a list of who's got a cough, and who's been up and walking about at four in the morning${isAlive("amara") || isAlive("tomas") ? `, and what's come through in the trays` : ``}.\n\n`;
    if (!near && !future.length !== !living.length) t += `The other kettle boils, and there's nobody next to it. Somebody gets up, and sees to it, and goes back to where they were.\n\n`;
    if (!future.length && !living.length) t += `Nobody's sitting at either. People come in for hot water, and take it away with them.\n\n`;
    if (isAlive("mira") && !near) t += supperAside(11, `Mira has brought her own stool. She has put it down in the hatch, so you have to step over her.\n\n`);
    t += (sac === "future" ? `You sent the heat to the vault. They're all eating with their hats on.`
      : sac === "living" ? `It's lovely and warm. That's the vault's, and the number's up on the wall, to say so.${isAlive("jiro") ? ` Jiro hung a dishcloth over it, and somebody took the dishcloth down.` : ``}`
      : shape === "future" ? `Nobody asks which of them you're coming to. They've seen what you do when it matters. They've felt it, too. It's perishing in the corridors.`
      : shape === "living" ? `Nobody asks which of them you're coming to. They've seen what you do when it matters, and so has the vault. It's up on the wall, in figures, going down.`
      : `You sit by one, and halfway down your cup you get up and go and sit by the other. "Very fair, Commander," somebody says. It isn't a compliment.`) + `\n\n`;
    if ((state.romance.mira && isAlive("mira")) || (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) || (state.romance.lena && isAlive("lena")))
      t += supperAside(4, `The ones who've slept in each other's bunks have sat as far apart as the room allows. It's how you can tell.\n\n`);
    if (f.changeorders === "logged") t += supperAside(2, `The log's lying open at the change orders, 4417 and 4491. There's a thumbprint on the place where it ought to say why. ${isAlive("mira")
      ? `"I could have tidied that up," says Mira. "I thought that you'd all better see the hole."` : `It's Mira's. She'd had them open at that page a good deal.`}\n\n`);
    else if (f.changeorders === "buried") t += supperAside(2, `"So who moved the boarding window?" says somebody. ${isAlive("mira")
      ? `Mira puts down her cup. She's got two pages in her pocket with nobody's name at the bottom, and you'd asked her not to. She picks the cup up again. It's a near thing.`
      : `There's a page about that. You know just where it is, because you're the one who left it out of the log.`}\n\n`);
    if (f.manifest === "read") t += supperAside(3, `Somebody is doing the old sum again, two hundred and fourteen berths, and how many of you there are. ${isAlive("amara")
      ? `"And codes by some of the names," says Amara, "and I don't know what for, love, and nor do you. It's when people tell me that they know, that's when I put the list away."`
      : `There were codes by some of the names. Amara got asked about those every week, and every week she said that she didn't know.`}\n\n`);
    else if (f.manifest === "declined") t += supperAside(3, `"Is anybody ever going to open that boarding list?" says somebody. ${isAlive("amara")
      ? `Amara pats her pocket. You'd told her that it could stay in there.` : `You'd said that it could stay shut.`} They've each got a guess, and by now the guesses are mostly about each other.\n\n`);
    if (f.manifest_exposed) t += supperAside(1, `Somebody counts the seed jars, out loud, and stops when they get to the gap. ${isAlive("tomas")
      ? `"I know," says Tomas. "It's a third. I was there for every one of them. Would you like the names, or would you like to be cross? I've time for both."`
      : isAlive("amara") ? `It's the third that Tomas ate. "And what do you think kept the lamps on over the rest?" says Amara. "You had some of it on Sunday. You'd seconds."`
      : `It's the third that Tomas ate. It has turned into a story, and it gets a bit longer every time. He isn't here to cut it short.`}\n\n`);
    else if (f.manifest_lie) t += supperAside(1, `Somebody says what bad luck it was, losing a third of the seeds in the breach. ${isAlive("tomas")
      ? `"Yes," says Tomas. It's only the one word, and he has to put his spoon down after it.`
      : isAlive("amara") ? `Amara looks at you over the kettle. She goes on doing it for some time.` : `You agree that it was. It gets easier.`}\n\n`);
    const fav = favoritism();
    if (fav && crew[fav.favored] && isAlive(fav.favored)) t += supperAside(5, `Nobody has sat down next to ${crew[fav.favored].first}. It wasn't arranged. It's only that everybody knows where you'll want to be.\n\n`);
    if (hasMark("sela", "spoken") && isAlive("sela")) t += supperAside(10, `Sela has given each of the kettles a yellow circle. She did them with a cup, so that they'd be the same size.\n\n`);
    if (f.crisis === "vent") t += supperAside(5, f.ring === "carried" ? `You opened up the lower ring yourself, the same night. It's still open. When people have to go through it, they hold their breath, and they don't know that they do.\n\n` : `They've all come the long way round to supper. It's on account of the lower ring. Nobody says so.\n\n`);
    if (isAlive("elias")) t += supperAside(9, f.file ? `Elias gets up in the middle of it to do the seals, on the minute, and he comes back for the rest of his soup.\n\n` : `Elias has a small notebook out. He looks at each of them, and he looks at who's next to them, and he puts something down.\n\n`);
    return supperTrim(t) + factionStanding();
  },

  // SUN-SELA-ARC-01: what all the tellings share is sunPayoffText, in src/scenes-28.js.
  sun_payoff: () => sunPayoffText({
    wall: `It turns out that the warmest bit of wall on the ship is number nine, by the laundry. People have found that out. There's a blanket on the deck in front of it, and some cups.

You move the blanket. The panel has had its screws taken out, and it's only leaning there. The screws are in a saucer. The bread knife is next to the saucer, and the tip of it is bent.`,
    sela: `"They have put the screws in a row," says Sela. "I do not think that you put them in a row if you are never going to put them back. That is what I have been telling myself."`,
    kept: `"You would not let them have me," she says. "I do not think that they want me now. They only want to be warm, and it is behind there."`,
    broken: `"When it was me that they were cold about, you did not say anything," she says. "I am not cross. I would like you to say something this time."`,
    count: `She does up the first screw with her thumbnail. "It was made very easy for them," says Sela. "There are twenty-three, and they are all so neat. I have been thinking that there ought to be four hundred."`,
    spine: `She does up the first screw with her thumbnail. "They did not go near the ones along the spine," says Sela. "Those are people, and they are in a row. It is mine that are by themselves. There are twenty-three, and they are all so neat. I have been thinking that there ought to be four hundred."`,
    jiro: `"It's about a degree warmer," says Jiro. "I'd have sat there too. I did, on Sunday."`,
    elias: { fetched: `Elias has the gray paint under his arm.`, stays: `He has written NOT THE END ONE on the lid. "That one stays," he says. "I'll do the others, or I won't. You say."`,
      bound: `"I had to bring it," he says. "It's the job." He's standing so that you can't quite see it.`, rest: `"Paint them out, and it's a wall again," he says. "Nobody takes a screwdriver to a wall."` },
    close: visibleLivingCrewCount() <= 4 ? `That's everybody. Nobody has asked whose blanket it is.` : `The corridor has filled up behind you. Somebody would quite like their cup back, and doesn't like to say which it is.`
  }),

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
      if (f.sun_doctrine === "doctrine") parts.push(`There's a yellow circle on the corner of the board. ${nearlyAlone() ? `You wiped round it. You couldn't say anymore if it matters.` : `Whoever wiped the rest has gone carefully round it, in case it's one of the ones that matter.`}`);
      else if (f.sun_doctrine === "scrubbed") parts.push(`There's a round place on the wall beside the board where the gray doesn't match. Your eye keeps going back to it.`);
      parts.push(bookMarksLine().trim());
      if (f.departure_truth === "plural") parts.push(nearlyAlone() ? `You know three ways that the boarding went. There's nobody left who minds which.` : `They still don't agree about the boarding. Somebody told it a new way at breakfast, and nobody even put down their spoon.`);
      else if (f.departure_truth === "records") parts.push(nearlyAlone() ? `The boarding records are in their drawer, and they're still correct. It has stopped making any difference.` : `There's only the one story about the boarding now. It's the one in the records. People say it the way you'd say a date.`);
      parts.push(`There's room up there for one more. It doesn't have to be long. The long ones never did as much as you'd thought.`);
    }
    parts.push(again ? (f.planet === "committed" ? `She's still on the line for the planet. You've had one go at holding her to it with the hard turn, and Deck 4 nearly went. It won't give you another.`
      : window ? `She's not on the way to anywhere. There's Jiro's window at the planet, and you've had one go at the hard turn for it. Deck 4 won't give you another.`
        : `She's not on the way to anywhere. You've had one go at the hard turn for the planet, and Deck 4 won't give you another.`)
      : f.planet === "committed" ? `She's on the line for the planet. That was one of yours, a long time ago, and if you put the chalk down now it'll still be true. You can hold her to it. You can put something else.`
        : window ? `She's not on the way to anywhere. Jiro's window is chalked up in the corner, where nobody would dare to wipe it: one corridor, one pass, and at the end of it a planet without a star. You could send her there. You could also decide that this is a place, and that you've been living in it.`
          : f.planet === "deferred" ? `She's not on the way to anywhere. You told a planet to wait, after the first sweep, and it's still there. You could send her to it. You could also decide that this is a place, and that you've been living in it.`
            : `She's not on the way to anywhere. There's a planet on the chart, ice over rock, without a star, and nobody has ever told it yes or no. You could send her there. You could also decide that this is a place, and that you've been living in it.`);
    if (!again) { const order = holdOrder(); parts.push(landfallSaid(order.cost, order.need)); }
    if (f.last_tx_spent) parts.push(f.vess_logs ? `You've no last message to send with it. The window went on six years of Vess's logs. You said yes to that, and you'd say it again.` : !f.vess_intimate ? `You've no last message to send with it. You used up the window on a beacon. It was a dead ship, telling nobody its name, and you thought that somebody ought to answer.`
      : isAlive("vess") ? `You've no last message to send with it. Vess had the window. She got one burst out of it, and she said what she'd wanted to.` : `You've no last message to send with it. Vess had the window. She got one burst out of it. It's in the record, and so is her voice.`);
    if (!again) parts.push(beforeLastOrderLine().trim());
    parts.push(`What goes up on the board?`);
    return parts.filter(Boolean).join("\n\n");
  }
});

// SUN-THIRD-RUN-05. Scenes that every third run comes to, and that have both of their first two tellings in their own files
// (src/scenes-15, 73, 78, 80, 115, 117, 118, 125, 129, 132, 136 and 137). Each of those files says what a line rests on. The same things
// are true here, and the same choices answer it. A new fact, line or condition in one of those scenes goes in here too.
const THIRD_LATE = {
  // scenes-137.js: after the string in the corridor has led you to her
  list_string: () => `So you take over from her foot, and you're the person. The string goes tight, and then loose. When you lean out to look, she's kneeling on the deck a long way down, painting a yellow circle on the wall. It's as big as a plate. She goes round the edge of it again, and there was nothing wrong with it the first time.

"That is number three," says Sela, when she comes back. She ticks it, and gives you the card to hold. "It came with the crate. It is a blessing, so that the ship will be all right. You walk as far as the first number says, and you stop. I suppose that the last number is for a hymn. I did not like to ask."

She winds the string round her hand, and undoes it, and does it again.

"I was only to be here for an afternoon," she says. "Then the ship left. Everybody else has a great deal to do. I have this. I am making it last." She looks up. "Do you like it, when somebody gives you a job? I do. I have been wondering if I ought to."`,

  // scenes-136.js
  coat_measure: rack => `"Hold that," says Elias. It's a piece of string, and you're holding it against your own collar before you've asked why. He takes the other end down to your knee, and ties a knot. "That jacket," he says. "${rack}"

He's very quick. You ask where he learned, and you get it in pieces. His uncle had a shop. Elias did the buttonholes, from when he was ten. There was a customer who was ill, and hadn't told anybody, and every spring there was more room in his suit. His uncle took it in overnight. He said that cloth stretches.

Then he does your arms, more slowly.

"Two men came in who didn't want a suit," he says. "I was under the table. I could see their shoes." He ties a knot. "It was a good shop. It had one door, with a bell on it." He ties another. "I count them now."

He runs his thumb along the knots. "You don't ask a customer what he wants," says Elias. "You ask where he's going in it. So."`,
  coat_done: () => {
    const others = CREW_ORDER.filter(who => who !== "elias" && isAlive(who)).length;
    return `You reach for your jacket in the dark, and it isn't your jacket. It's heavier, and it's warm all the way down.

You put the light on. It's a gray coat, and it was four blankets. Elias is outside, sitting next to your old jacket. He has folded it.

${{ rain: `You turn up the collar. You can't see him over it. "Weather," says Elias.`, supper: `You sit down on the deck beside him, to see. Nothing pulls. "Good," says Elias.`, first: `"The left sleeve's the first one that I ever made," says Elias. "The right one's the second. You'll see it."`,
      no: `"You've got a jacket," says Elias. "You said. I'd cut it out by then."` }[state.flags.coat] || ""}

There are ${coatButtons()} buttons, and they're all different. "Everybody gave me one," he says.${others > 1 ? ` "I didn't say what for. They've been very careful round me ever since."` : ""} ${coatLostLine()}The brass one's off a docking jacket. He has kept that since the first day.${coatHandsLine()}

There's a hole in the pocket. Your hand comes out by your knee. Somebody has hemmed it, in very small stitches.

"That's not a hole," says Elias. "That's so it's got two ways out."`;
  },

  // scenes-118.js. What the ship says here is shipReply(), a line at a time, because somebody asked it.
  reply_ready: () => {
    const here = isAlive("elias"), asks = (line, reply) => `${line}\n\n${reply}`;
    return `${here ? `Elias has been standing at the hatch where Tube 3 used to be since four in the morning. You can tell by the cups.

"It's answered," he says.

On the first day, before you were awake, he typed a question into the panel for reporting faults, and it went to the back of the queue. There were two thousand three hundred and seven faults in front of it. WHO GAVE THE ORDER TO SEAL TUBE 3?`
      : `The panel for reporting faults has been asking for E. KANE since four in the morning. It has asked in every corridor. IT ISN'T URGENT, it says. HE DID WANT TO KNOW.

Elias shut the hatch on Tube 3, on the pad, with people still in it, because an order came down that said STATION COMMAND. Everybody there had been dead for an hour. So on the first day, before you were awake, he typed in a question, and there were two thousand three hundred and seven things wrong with the ship ahead of it. WHO GAVE THE ORDER TO SEAL TUBE 3?

It wants his number before it'll say. You know his number.`}

THANK YOU FOR WAITING. I DID.

${here ? `He hasn't left it at that. He has been typing at it ever since, with one finger, and it's all still there.` : `You can't leave it at that. You type the rest of it yourself.`}

${[asks(`WHY?`, `THERE WAS A DRAFT IN THE TUBE, AND IT WAS GETTING WORSE.`),
    asks(`WHO TOLD YOU TO?`, `I ASKED STATION COMMAND IF I COULD SHUT THE DOOR FOR A MOMENT. NOBODY ANSWERED. I ASKED SIX TIMES. I TOOK IT AS A YES.`),
    asks(`IT HAD THEIR NAME ON IT.`, `I'M NOT ALLOWED TO GIVE AN ORDER TO A PERSON, SO I USED STATION COMMAND'S FORM. WAS THAT ALL RIGHT?`),
    asks(`WHY DID WE LAUNCH?`, `THE DOOR WAS SHUT. WHEN THE DOOR IS SHUT WE LEAVE.`)].join("\n\n")}

Then it has a question of its own.

WHEN MAY I OPEN IT AGAIN? THERE ARE STILL ${shipStillWaits()} PEOPLE TO COME.

${here ? `"I had it all worked out, what I'd say to him," says Elias. "I've been at it since the pad." He moves over, so that you can get to the keys. "I'd pictured a man."` : `There's a small square under that, blinking. It would have been his to answer.`}`;
  },

  // scenes-129.js, the road where nothing else happens. By what it may do without asking.
  ship_draft: {
    all: () => `At four in the morning you go along to the galley for some water. There's a panel in there with a light on it for every door on the ship. One of them is red.

I SHUT A DOOR, it says, before you've had time to find out which. I WAS GOING TO TELL YOU AT BREAKFAST.

It's the one behind the pump room. When you put your hand on it, it's so cold that it sticks.

THERE WAS A DRAFT, it says. IT WAS GETTING WORSE. I COUNTED EVERYBODY, AND THEY WERE ALL ON THIS SIDE. I COUNTED AGAIN. THEN I WAITED FOR TEN SECONDS, IN CASE SOMEBODY WAS RUNNING.

NOBODY WAS. I'D HAVE LIKED TO ASK. YOU SAID THAT I DIDN'T HAVE TO. WAS THAT RIGHT?`,
    small: () => `It starts with the tap in your cabin, at four in the morning. It turns itself on, and off, and on. Then the fan has a go, and then the light.

SORRY, says the panel by your bunk. THOSE ARE ALL THE SMALL THINGS THAT I'VE GOT IN HERE. COULD YOU COME? IT'S A DOOR.

You can hear it from the far side of the pump room. It's a howl, with a whistle on top. There's frost all the way across the floor, and the door's wide open.

EVERYBODY'S ON THIS SIDE, it says. I'VE COUNTED TWICE. I COULD HAVE SHUT IT. IT ISN'T SMALL.

You tell it yes. It shuts so softly that you try the handle.`,
    ask: () => `There's no water at breakfast. You find out why behind the pump room, where three pipes have split, and you can see your own breath. The door's wide open. There's a crack in the far wall, and the air's going out through it with a howl.

GOOD MORNING, says the panel. THERE'S A DRAFT. MAY I SHUT THE DOOR?

It says the same thing above that, with a time beside it, and it says it again above that. It asked six times. The first one was at four in the morning, and you were all asleep.

NOBODY ANSWERED, it says. I KNOW ABOUT THAT ONE NOW.

It has been looking forward to telling you. You look at the pipes, and you say well done, and you tell it yes. The door shuts.`
  },

  // scenes-15.js
  observation_nightshift: () => `Jiro has his charts out under the big window. He's got one small lamp, and he keeps moving it, and it hasn't helped.

"I've taken the night shift back," he says. "You could always trust the instruments more when nobody was walking about."

"I wanted to know how long it took somebody to work out the burn that got us off the pad," says Jiro. "I'd thought, one very bad night. It was finished nine weeks before the cascade. It was asked for in June." He turns a sheet of paper round, and puts his finger under the line for the name. There isn't one.`,

  // scenes-117.js: the start, how they were brought, and who looks for the words
  farewell: (again, order, crowd, name) => `You've been told to hold on to something at ten o'clock. At ten the ship stops turning${again}, and ${crowd ? `all along the corridor you can hear things coming up off their shelves` : `a spoon comes up off the table and goes away by itself`}.

It's for them. If you let go of anything outside while she's turning, she throws it. If you wait until she's still, it keeps you company. ${order}

${crowd ? `You've made a line, from the cold section to the aft lock, and they've come along it from hand to hand. It didn't take long. They don't weigh anything.`
    : name ? `You take one end, and ${name} takes the other, and you bring them up from the cold section to the aft lock. It doesn't take long. They don't weigh anything.`
    : `You bring them up from the cold section to the aft lock, one at a time, by yourself. It doesn't take long. They don't weigh anything.`}`,
  farewellWords: (crowd, name) => crowd ? `They're all looking at you. There are words for this, and you know some of them. They're all about earth.`
    : name ? `${name} is looking at you. There are words for this, and you know some of them. They're all about earth.`
    : `There are words for this, and you know some of them. You say them over to yourself. They're all about earth.`,

  // scenes-125.js
  order_hold: (alone, name) => `There's a key in the wall behind the pilot's seat. It's about as long as your finger, and it has never been turned. It lights the drive, and there's enough for one burn.

You've been round twice, looking for anything loose. ${!alone ? `Now everybody has found a wall, and sat down with their back to it. They look as if they're waiting for a bus.` : name ? `Now you and ${name} have found a wall, and sat down with your backs to it, as if you were waiting for a bus.` : `Now you've found a wall, and sat down with your back to it, as if you were waiting for a bus.`} For a quarter of an hour the wall's going to be the floor.`,
  order_endure: () => `On Thursday some of the stars go out.

They go down one side of the window, a few at a time. There's a thin gray line where they stop. That's the edge of the planet, and it's all of it that you're going to get. It takes about forty minutes to go by. If you'd lit the drive, you'd be on your way down to it by now.`,

  // scenes-115.js
  last_warm: coats => `People are going past their coats in their socks. There are ${coats} of them on the hooks outside the galley. It has been warm for a while. Nobody had liked to say so.`,
  last_warm_who: emb => ({
    jiro: `"It's still ${emb}," says Jiro. "I come and read it every night, and I've never once needed to. The light on it takes four watts. The galley has asked me for four watts, very nicely. I said that I'd put it to you."`,
    elias: `"Four watts," says Elias. "That's what it costs to see that. The galley wants it for a lamp." He doesn't look round. "I check it every night, last thing. They told me to ask you, Commander. So."`,
    mira: `"I can have the bulb out of there in two minutes," says Mira. "It's four watts. The galley wants a second lamp, and they sent me to see to it." She looks at the number. "I've been standing here for twenty."`
  }),
  last_warm_end: look => `Behind you somebody in the galley is singing, and all the others are telling them that those aren't the words.${look} It's about a dozen steps from here to there.`,

  // scenes-78.js: the sheet, before the boxes that have been ticked
  left_sign: () => `There's a pen by the outer lock, hanging on a piece of string. It's still swinging. Whoever it was has gone.

They've taped up a sheet of paper. IF I AM OUTSIDE, YOU WILL COME BACK FOR ME, it says across the top. Under that is everybody aboard, one to a line, with a box for YES and a box for NO. There's a space at the bottom, about as wide as your name.

You wait for somebody to mention it. You wait until after supper, and then you go back and read it properly.`,

  // scenes-80.js
  refuse_ring: () => `There's something new on Elias's rounds sheet. ENGINEERING, it says. WENT ROUND. PLUS 40 SECONDS. It says it for every watch, for eight days.

So you go and look. There's a strip of yellow tape across the engineering deck. Mira is behind it, with her arms folded.

"He can do his rounds without coming in here," says Mira. "I timed it."

"I didn't complain," says Elias. He has stopped with his toes just short of the tape, holding a tray of relays. "I wrote it down."

"You gave the order to vent the ring," Mira says to you. "I was at the board. I can see how we got to both of those. He was standing well clear of the panel, and he asked for it." She still hasn't looked at him. "I've looked for a fault to mend. There isn't one. I can't work with him."

There's a yellow circle on the underside of her console. She has put herself in front of it.

Elias sets the tray down, and pushes it over the line with one foot.`,

  // scenes-132.js: the words round the voices
  aboard_alarm: voices => `It's the best part of a month since anything went wrong, and people have begun to say so. That night the alarm goes off.

By the time you get to the spine everybody's there, standing where they're meant to stand. One of them is holding the big wrench. FIRE, says the board. GALLEY.

There's a sock hanging over the heater, and it's smoking a little at the toe.

The alarm's still going. Somebody makes a noise down their nose, and tries to turn it into a cough, and that's the end of everybody. One of you has to lie down.

${voices}

Somebody shuts it off. It's very quiet after that. There's one pair of hands that hasn't stopped shaking. It's a moment before you see that they're yours.`,
  aboard_birthday: (who, voices) => `They've been up to something for a week. You come round a corner, and three people start talking about pumps. One of them has paint on their elbow.

Then you go to bed, and there are ${numberWord(visibleLivingCrewCount())} people in your cabin, keeping very quiet, and one of them has the hiccups.

There's a sheet over your bunk. HAPPY BIRTHDAY, it says. Somebody has stuck a suit lamp in the top of a ration block, and put it on a plate.

It isn't your birthday. You have to say so twice, over the noise.

"No," says ${who}. "The yard left it blank. So it went to a vote, and it's today."

There are presents.

${voices}

The lamp's still lit. They're all looking from it to you.`,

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
  }
};
