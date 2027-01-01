// Sunsplitter — tellings-1-first-orders.js
// The first orders, up to the lower ring and what was carried out of it, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  wake: () => {
    const lena = isAlive("lena") && isAlive("rourke"), elias = isAlive("elias");
    let t = `You wake up on a cot in the medical bay of the Sunsplitter. She was built to carry thousands of people away from Earth. She left in the night, in a hurry, with nine.`;
    if (lena) t += `\n\nA man is dying on the next cot. The docking ring tore open, with him in it. Dr. Lena Voss is counting his breaths for him, out loud.

Lena: This is Rourke. He's got an hour, if I'm lucky. You're awake, so that's one thing.`;
    if (elias) t += `\n\nElias Kane, from security, is at the hatch with his arms folded.

Elias: Nine of us got aboard. Two are missing, and he's dying. The rest are waiting to be told what to do.`;
    return `${t}

They call you Commander. Whatever you do first will be an order. What do you do?`;
  },

  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `Lena shows you the medicine. It all fits on one shelf. Rourke is behind her, zipped up, with a tag on.

Lena: Antibiotics for two people. One surgical kit. If another seal goes, the CO₂ beats me. I can do headaches. I can't do air.

${{
      stayed: `Lena: Twelve minutes, you sat with him. Most people find they're needed somewhere.`,
      stopped: `Lena: I stopped when you told me to stop. It's written down that you told me.`,
      tried: `Lena: I spent the rest on him. I'd like that not to be a mistake.`,
      ignored: `Lena: He died in the middle of your question, by the way.`
    }[rourke] || `Lena: He had an hour. I had two hands.`}

Lena: One day there'll be one dose, and two people who need it. Do I decide, or do I ask you?`;
  },

  intro_elias: () => {
    const rourke = {
      stayed: `Elias: You sat with Rourke. Twelve minutes. If you'd asked me, I'd have told you to leave him.`,
      stopped: `Elias: You stopped her working on Rourke. That was right. You won't sleep. Both of those.`,
      tried: `Elias: Forty-three minutes on Rourke, and now the cupboard's empty. Next time, somebody has to say no.`
    }[state.flags.rourke] || `Elias: Rourke's dead. He had the key to door six. Now nobody does.`;
    return `Elias is trying every door handle in the corridor, one after another. He slows down so that you can keep up.

${rourke}

Elias: This week they're frightened, so they'll do as they're told. Then the food gets short. I can make them work. I can't do it by asking nicely.

He holds up a ring of keys. It's every other door on the ship, and the guns.

Elias: Do I have these, Commander, or do you?`;
  },

  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = mira
      ? `${["stayed", "stopped", "tried"].includes(f.rourke) ? "Mira" : "Mira Solis, the drive engineer,"} opens a hatch that isn't on your plan of the ship. It's freezing in there. There are glass cylinders down both sides, as far as you can see.

${{
        stayed: `Mira: You stayed with Rourke. So I think you'd want to be told this today.`,
        stopped: `Mira: You'll stop a thing when you've seen the figures. These are the figures.`,
        tried: `Mira: You spent all of it on Rourke. See this before you spend anything else.`
      }[f.rourke] || `Mira: I'd like a second person to have seen this.`}

Mira: Embryos. A hundred and forty thousand and six. The ship was built round this room. We're in what was left over.`
      : `There's a hatch here that isn't on your plan of the ship, and it's open. It's freezing in there. There are glass cylinders down both sides, as far as you can see. Every one of them has an embryo in it.`;
    if (isAlive("elias")) t += `\n\nElias: They're the next people there'll be. ${f.elias_power === "high" ? `You gave me the keys. I'd use them on this door.` : f.elias_power === "limited" ? `I'd keep this room running. Your call.` : `I'd keep this room running, whatever it costs.`}`;
    if (isAlive("lena")) t += `\n\nLena: ${f.lena_authority === true ? `You gave me the ones who are breathing.` : f.lena_authority === false ? `I suppose that you'll have to approve this as well.` : `There are people out here, too.`} It's eleven degrees in their bunks.`;
    return `${t}\n\n${mira ? `Mira: There isn't the power for both. I could make it up out of the stores. What gets it: the vault, the bunks, or both?` : `There isn't the power for the vault and the bunks. Which one goes short?`}`;
  },

  status: () => {
    const f = state.flags, terms = runTerms();
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const n = visibleLivingCrewCount(), lena = isAlive("lena"), elias = isAlive("elias");
    let t = `Everybody who can stand has come to hear your first order. There ${n === 1 ? "is" : "are"} ${["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][n]}, besides you.${isAlive("rourke") ? "" : ` There's one more behind the door, with a tag on.`}`;
    const people = [];
    if (isAlive("amara")) people.push(`Amara Vale, who grows the food, has soil up to her elbows.`);
    if (isAlive("sela")) people.push(`Sela is twenty, and nobody has given her a job. She's painting a yellow sun on the wall.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    if (isAlive("sela")) t += `\n\nSela: It is not a sun. It is a circle.`;
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    if (isAlive("mira")) {
      t += `\n\nMira: Drive, none. Life support, ${life} percent. ${f.vault_priority === "living" ? `That's with what you took from the vault. ` : f.vault_priority === "future" ? `The vault has the rest. ` : ``}Food and water, ${weeks} weeks, if nobody enjoys it.

Mira: The breach on Deck 3 is sealed${weak ? `, and it's coming open again at the edges` : `, for now`}. Under Destination there's nothing written.`;
    } else t += `\n\nThe rest of it is on the board: no drive, life support at ${life} percent, and ${weeks} weeks of food if nobody enjoys it. Next to DESTINATION there's nothing written at all.`;
    if (elias) t += `\n\nElias: And nobody's coming to help.${f.elias_power === "high" ? ` My work rota starts in forty minutes.` : f.elias_power === "limited" ? ` I haven't drawn up a rota. I'd like that noticed.` : ``}`;
    const list = lena && f.lena_authority === true ? `My list's on the medical door. Nobody else had to sign it. ` : lena && f.lena_authority === false ? `My list's on the medical door. I've ruled a line for you to sign on. ` : ``;
    if (terms && terms.promise) {
      t += `\n\n${lena ? `Lena: ${list}Well? What are your orders?` : `Somebody asks you what your orders are.`}\n\nYou: Nobody else dies.`;
      if (elias) t += `\n\nElias: That isn't an order, Commander. It's a wish.\n\nYou: Then get it done.`;
      return `${t}\n\nIt gets half a laugh out of somebody at the back, and people stand up a little straighter.\n\n${lena ? `Lena: Good. And what comes first?` : `So what comes first?`}`;
    }
    return `${t}\n\n${lena ? `Lena: ${list}Well, Commander? What comes first?` : `They're waiting. What comes first?`}`;
  },

  seal_or_food: () => {
    const f = state.flags;
    const elias = isAlive("elias"), amara = isAlive("amara");
    let t = `You're down to the last drum of feedstock. It would make ten days of food. Or it would make a patch for the Deck 4 seal, and that would hold for months.\n\n${{
      seize: `The food that you had Elias take has been counted in already.\n\n`,
      ignore: `Nobody mentions what's in other people's drawers.\n\n`,
      vote: `This one isn't going to a vote.\n\n`
    }[f.stores] || ``}`;
    if (elias && amara) t += `Elias: It's about Amara. She gives her food to ${isAlive("sela") ? "Sela" : "whoever's nearest"}, and says that she ate earlier. I eat standing up. I see all the plates. Make it into food.\n\nAn hour later there's somebody else at your hatch.\n\nAmara: It's about Elias, love. He sleeps up against the Deck 4 door. If that seal goes, he means to shut himself in with it. Make the patch.`;
    else if (elias) t += `Elias: The board says that the Deck 4 seal's fine. I sleep next to it. It isn't.`;
    else if (amara) t += `Amara: The board says the Deck 4 seal's fine, love, and it isn't. I've had my hand on it.\n\nYou ask her when she last ate.\n\nAmara: Earlier.`;
    if (amara) return `${t}\n\nAmara: ${{
      full: `And don't be counting on my trays. They're lovely, but they're a month off. `,
      minimal: `And don't be counting on my one row. I've fourteen beans. `,
      rebuild: `And don't be counting on the little garden. I've had words with it. `
    }[f.hydro] || ``}There's the one drum. Which is it to be?`;
    return `${t}\n\n${elias ? `Elias: One drum. Which is it?` : `There's only the one drum. Which is it to be?`}`;
  },

  crew_walk: () => {
    const f = state.flags, walk = [];
    if (isAlive("mira")) walk.push(`Mira has gone to sleep at her console, sitting up${{
      repairs: `, with sealant setting on her hands`,
      ration: `, with half a ration bar saved in front of her`,
      planet: `, with her cheek on a burn calculation`
    }[f.priority] || ``}. There's a drive fault blinking on the panel that she hasn't told you about.`);
    if (isAlive("amara")) walk.push(`${{
      full: `Amara has salt up to the elbows from the nutrient tanks.`,
      minimal: `Amara is sitting with her back to the growing bay, and her tea has gone cold.`,
      rebuild: `Amara has a crate of old couplings on the table, for the little garden.`
    }[f.hydro] || `Amara is blowing on a cup that went cold an hour ago.`} There are two people on her boarding list who haven't answered since the breach.`);
    if (isAlive("tomas") && isAlive("jiro") && !f.pair_grudge && !f.tomas_scapegoated) walk.push(`Tomas and Jiro are mending the same seam, with one wrench between them and a great deal of politeness.`);
    walk.push(`${{
      living: `It's warm in the corridors now, on what was the vault's power.`,
      future: `There's frost on the inside of the observation window. The power is in the vault, where you sent it.`
    }[f.vault_priority] || `All round you there are rows of bunks, made up for people who never came.`}`);
    walk.push(isAlive("elias") ? `You've an hour before Elias wants a word with you. Who do you go and see?` : `You've an hour that nobody else wants. Who do you go and see?`);
    return walk.join("\n\n");
  },

  lead_prompt: () => {
    const first = {
      repairs: `They say you ask the ship how it's feeling, and nobody else.`,
      ration: `They say you've counted the tins and you've counted the people, and you wrote them on the same page.`,
      planet: `They say you've got a plan for the planet. They'd like one for supper.`
    }[state.flags.priority] || `They say you ask people things, and then they never find out what it was for.`;
    return `Elias has brought two cups up to the observation window. He gives you one.

Elias: I've asked everybody how you're doing. It took an hour and ten. ${first}

Elias: They're not sleeping. They sit up in twos, talking. Next it'll be sides.

Elias: Give me something to tell them. How do you mean to run this ship, Commander?`;
  },

  lead_together: () => `You tell them in the galley, while the kettle's going, and you have to wait for it to finish.

"So it's all of us," you say, "or it's nobody." It sounded better before the kettle.

Elias thinks about it for as long as he thinks about most things. "I can work with that," he says. Then he gets up and washes four cups. Only one of them is his.

"Is that us now?" says Amara. "Are we holding together?" She looks along the counter at everybody, one after another, and nobody looks away. "Well, I've been in worse, love. I've sung in worse."`,

  // The first half of time_pass. What was done with the food, and everything after it, is the same in both tellings.
  time_pass: () => {
    const f = state.flags;
    let t = `Somebody has been crossing off the days on the galley wall. One of them got missed, and now there's an argument about what day it is. Both sides have evidence.${{
      together: ` You settle it over supper. Everybody comes.`,
      hard: ` It isn't covered by your rules. People have looked.${f.rules === "please" ? ` They've also gone over the PLEASE in ink.` : ``}`,
      watch: ` It stops when you come in, and it starts again when you've gone.`
    }[f.leadership] || ``}

Something in the dark part of the ship knocks, every so often. The first few times somebody went to see. It's only the hull. By now people say good night to it.`;
    if (f.priority === "repairs") t += `\n\nThe seals that you had done first are the only ones on the ship that nobody has had to do twice.${isAlive("mira") ? ` Mira has mentioned it once. For Mira that's boasting.` : ``}`;
    else if (f.priority === "ration") t += `\n\nThe rationing works.${isAlive("sela") ? ` Sela licks the lid, and she doesn't hide it.` : ``}${isAlive("amara") ? ` Amara has begun to weigh the scales.` : ``}`;
    else if (f.priority === "planet") t += isAlive("jiro") ? `\n\nJiro has put your planet up on the galley screen. It's a gray dot with no sun. He has explained it to everybody at least once, and people have begun to eat facing it.`
      : `\n\nSomebody has put your planet up on the galley screen. It's a gray dot with no sun. People have begun to eat facing it.`;
    if (f.hydro === "full") t += `\n\nThere's green in the trays, and people keep finding reasons to walk through.${isAlive("amara") ? ` Amara has put up a sign that says NO TOUCHING. Somebody has written on it, WHO?` : ``}`;
    else if (f.hydro === "minimal") t += `\n\nThe plants aren't dead. ${isAlive("amara") ? `Amara won't put it any more strongly than that, and she'd rather that you didn't ask.` : `Nobody will put it any more strongly than that.`}`;
    if (f.power === "cut") t += `\n\nHalf the lights are off, because you had them cut. People say things to each other in the dark that they'd never have said with the lights on.`;
    else if (f.power === "burn") t += `\n\nAll the lights are on. ${isAlive("mira") ? `Mira has taken the drive off her list. She didn't cross it out. She rubbed it out, so that you'd think it had never been there.` : `Nobody talks about the drive.`}`;
    if (f.planet === "committed") t += `\n\nFourteen months is four hundred and twenty-six days. Somebody has written it up by the galley door, and every morning they take one off. Nobody has seen who does it.`;
    else t += `\n\nYou still haven't said where the ship is going. Somebody has started a list of suggestions by the galley door. One of them is BACK.`;
    if (hasMark("sela", "spoken") && isAlive("sela")) t += `\n\nThere's a new yellow circle farther down the corridor, and it's rounder than the last. "I count the paces," says Sela. "Then I count them again, in case I was thinking of something else."`;
    if (hasMark("mira", "drive_first") && isAlive("mira")) t += `\n\nMira leaves you notes on the engineering hatch, held on with tape. They say things like 4.1 AND RISING. They don't say what you ought to do about it.`;
    if (hasMark("amara", "plants_matter") && isAlive("amara")) t += `\n\nThere's a leaf in a cup on the galley table. Amara put it there. It has gone brown, and nobody wants to be the one who throws it out.`;
    if (state.deathCause.rourke) t += `\n\nRourke has been moved to somewhere colder. Nobody has told you who did it. It was done carefully.`;
    return t;
  },

  crisis: () => {
    const f = state.flags, mira = isAlive("mira");
    const trapped = [];
    if (isAlive("amara")) trapped.push("Amara");
    if (isAlive("jiro")) trapped.push("Jiro");
    if (isAlive("sela")) trapped.push("Sela");
    let t = `The air has stopped on the lower ring, and the door has jammed. ${trapped.length ? `${trapped.length > 1 ? `${trapped.slice(0, -1).join(", ")} and ${trapped.at(-1)} are` : `${trapped[0]} is`} shut in behind it.` : `Nobody's behind it.`}${ringBothInside() ? ` It was Amara's shift. Sela had only gone down to keep her company.` : ``}`;
    const why = `${{
      loop: ` The loop that you gave the coolant to is all that's still running in there.`,
      medical: ` The coolant that would have saved it is in Lena's sterile field.`,
      split: ` It had half a tank, and it needed a whole one.`
    }[f.coolant] || ``}${ringWhyText(`Nobody heard it go. The long duct was singing.`, `Half the lamps down there were off already, because of your order.`)}${f.priority === "ration" ? ` They've been on half rations, and they're weak already.` : ``}`.trim();
    if (why) t += `\n\n${why}`;
    if (mira) t += `\n\nMira: I can let the air out of that section. They die, and the rest of us are safe. Or I can cut the door. ${f.priority === "repairs" ? `We did those seals first, so if the cut runs, it'll run slowly.` : `If the cut runs, it takes this section too.`}`;
    if (isAlive("elias")) t += `\n\nElias: Vent it. ${f.elias_power === "high" ? `I can have it done before you've finished nodding.` : f.elias_power === "limited" ? `When you say, Commander.` : `Now.`}`;
    if (isAlive("lena") && isAlive("sela")) t += `\n\nSomebody is knocking on the other side of the door, very evenly.\n\nLena: That's Sela.${f.lena_authority === false ? ` Shall I fetch you a form?` : ``}`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara: You told me you'd never open that valve on the living, love. Well, I'm living.`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela: Commander. I can hear that you are all afraid out there. You said that you would not let them have me.`;
    if (isAlive("tomas")) t += `\n\nTomas doesn't say anything. He's looking at you.`;
    return `${t}\n\n${mira ? `Mira: ` : ``}${trapped.length ? `${inWords(trapped)} ${trapped.length > 1 ? `have` : `has`} got less than four minutes of air. ` : ``}What do ${mira ? `I` : `you`} do?`;
  },

  // SUN-AFTER-THE-RING-01: the first quiet hour. What was done in the ring is told by the helpers that both tellings have.,

  // SUN-AFTER-THE-RING-01: the first quiet hour. What was done in the ring is told by the helpers that both tellings have.
  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    // After a day in medbay, the lights come after it.
    let t = /^mask_/.test(f.ring || "") ? ringReturnText() : ``;
    t += `The alarm is over. You count people as the lights come back on. ${n ? `It comes to ${numberWord(n)}, and you.` : `It comes to you.`}${f.crisis === "vent" ? `\n\n${vented === 1 ? `One of the bunks is made. Nobody had the heart to strip it.` : `${numberWord(vented).replace(/^./, c => c.toUpperCase())} of the bunks are made. Nobody had the heart to strip them.`}` : ``}\n\n`;
    if (f.crisis === "vent") t += ringVentedText();
    else if (ringReturnText()) t += /^mask_/.test(f.ring) ? `` : ringReturnText();
    else {
      if (isAlive("amara")) t += `Amara's on the deck with her boots off. She hasn't said a word for an hour. Nobody aboard has ever known that to happen.\n\n`;
      if (isAlive("jiro") && isAlive("sela")) t += `Sela has gone to sleep against Jiro's arm. He's been holding it at the same angle for some time.\n\n`;
      else if (isAlive("sela")) t += `Sela has her pigment stick in her hand. She hasn't taken the cap off.\n\n`;
      if (f.crisis !== "cut") t += `There's a taste at the back of your throat, and water doesn't shift it.\n\n`;
    }
    if (n) {
      if (f.leadership === "together") t += `They come and find you, one after another, with reasons that aren't any good.`;
      else if (f.leadership === "hard") t += `Nobody comes up to you. They wait to be told.`;
      else t += `Whenever you look round, somebody has just stopped looking at you.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has been shown Elias's list, with her own name on it.`
        : isAlive("elias") ? ` You'd asked for some names, once, and everybody knows it.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `When the last light came on, you'd looked for ${crewFirstName(fav.favored)} first. Elias had been watching to see who it would be.\n\n`;
    if (!isAlive("lena")) return `${t}Nobody comes to tell you how long anybody has got. There's a stool in medical for whoever would, and it has been pushed in under the bench.`;
    return `${t}Lena finds you at the observation window. She has a chart with her, and the name on it is hers.

Lena: ${f.lena_authority === true ? `You said that I needn't ask you, so I didn't. ` : f.lena_authority === false ? `You wanted to sign for anything major. This is major. ` : ``}I ran my own blood. I'm dying. I've got months, and not years.

Lena: It was the first night. There was something in the air where Rourke was. A suit takes four minutes to put on, so I went in without one.

Lena: Any more days like this one, and it's fewer. You're allowed to say something. Well?`;
  },

  past_leak: () => {
    const f = state.flags;
    return `Elias is sitting outside your cabin, with a folder on his knee. ${{
      together: `He has waited until everybody has gone to bed.`,
      watch: `You asked him for a list, once. This wasn't on it.`
    }[f.leadership] || `He stands up when he sees you. He always does.`}

Elias: I checked the names on the pad, Commander. Two people were taken off the list to get you aboard. They're still on the ground.${{
      vent: f.ring === "fault" ? `\n\nElias: You gave the order for the lower ring yourself. Then we put down something else. I noticed that as well.` : `\n\nElias: You gave the order for the lower ring yourself. You didn't hide behind anybody. I noticed.`,
      cut: `\n\nElias: I nearly said it at the lower ring. You were spending hull on people I'd written off.`,
      self: `\n\nElias: You went into the lower ring on your stomach. That goes on the other side of the page. It doesn't come out even.`
    }[f.crisis] || ``}

Elias: ${{
      high: `You made me security, so I'm telling you what I've got. `,
      limited: `You kept security for yourself. You ought to know there's a piece of it you haven't got. `
    }[f.elias_power] || ``}While this crew holds together, the folder stays shut. If they come apart, I'll read it to them.

Elias: They'd pull together against you. That's still together. Have you got anything to say about it?`;
  }
});

Object.assign(TOLD_THIRD, {
  // SUN-THIRD-RUN-02: the board over the door, before anybody's face.
  wake: () => {
    const lena = isAlive("lena") && isAlive("rourke"), elias = isAlive("elias");
    let t = `CONTACT YOUR SUPERVISOR, it says. You've read it four or five times before it occurs to you that you're awake. It's on a board over a door. The line above it says LAUNCH ERROR.

You're on a cot in the medical bay, with your boots on, and the air tastes of blood and burned wire.`;
    if (lena) t += `\n\nThere's a man in a docking jacket on the next cot. The tag says ROURKE. He isn't any good at breathing, so somebody is doing it for him.

Lena: You're awake. Good. I'm Lena Voss, and I'm the doctor. He has an hour, if I keep on. Don't touch anything.`;
    if (elias) t += `\n\nElias Kane is standing at the hatch. He looks at you, and his lips move, and you see that you've just been added to something.

Elias: Seven, that makes. And you're the Commander.`;
    return `${t}

Whatever you do next, somebody will write it down as an order. What is it going to be?`;
  },

  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `Lena has put the whole of her stores out on a towel. There's a good deal of towel left over. ${{
      stayed: `Rourke's on the cot behind her, zipped up. She has left the chair where you had it.`,
      stopped: `Rourke's on the cot behind her, zipped up. There's a full syringe that she had ready when you told her to stop.`,
      tried: `Rourke's on the cot behind her, zipped up. There's a second towel next to him, for the empties.`,
      ignored: `Rourke's on the cot behind her, zipped up. He went while you were looking the other way.`
    }[rourke] || `Rourke's on the cot behind her, zipped up.`}

Lena: Look at it for as long as you like. It doesn't grow. Those would do for two people who are properly ill. That's the surgical kit. There's nothing to put you under with.

${{
      stayed: `Lena: I had my back to you, and I counted. Twelve minutes. He'd have known that there was somebody there.\n\n`,
      stopped: `Lena: I've written down that you told me to stop. That isn't a complaint. It's a chart.\n\n`,
      tried: `Lena: There was a lot more on here this morning. I'd do it again. You'd better know that about me.\n\n`
    }[rourke] || ``}Lena: And if we lose another seal, the CO₂ gets ahead of me, towel or no towel.

Lena: I'm going to look after all of you, and I'm going to lose some of you anyway. Who picks which? Me, or you?`;
  },

  intro_elias: () => {
    const rourke = {
      stayed: `Elias: Twelve minutes with Rourke. I couldn't have done it. I'm not sure that you should have.`,
      stopped: `Elias: You told her to stop, with Rourke. Could you say it about somebody you'd had breakfast with? You'll have to.`,
      tried: `Elias: She gave Rourke forty-three minutes, and everything on the shelf. There'll be another one. There isn't another shelf.`
    }[state.flags.rourke] || `Elias: Rourke's dead. That's one. I've been working out how many we can lose and still run a ship. It isn't many.`;
    return `Elias Kane has the weapons locker open, across the corridor from medbay. He's putting the fire axe in with the guns.

Elias: It was on the wall. Anybody could have had it.

${rourke}

He locks the locker, and he tries the door. Then he holds out the keys to you, flat on his palm. He doesn't let go of them yet.

Elias: People work if somebody's standing there. I can stand there. They'll hate it by the first short supper.

Elias: I can do a lot of it. That's why I'm asking. How much of it do you want?`;
  },

  // SUN-THIRD-RUN-02: the coat first.,

  // SUN-THIRD-RUN-02: the coat first.
  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira"), met = ["stayed", "stopped", "tried"].includes(f.rourke);
    let t = mira
      ? `${met ? "Mira" : "Mira Solis, the drive engineer,"} has brought you a coat. She waits by a hatch until you've done it up.

${{
        stayed: `Mira: You sat with Rourke. I went and checked the thing that he'd have asked me about. Now you.`,
        stopped: `Mira: You let Rourke go. I'm not saying anything about it. I'm showing you the next one.`,
        tried: `Mira: You gave Rourke everything in the cupboard. This is the other cupboard.`
      }[f.rourke] || `Mira: I've been in twice, to make sure. You go in. I'll hold the door.`}`
      : `There's a hatch in the cargo corridor with frost all round the edge of it. You can see your breath before you can see anything else.`;
    t += `\n\nThe lights come on, one after another, a long way back, and between them it's all glass: cylinders, from the deck to the ceiling. EMBRYOS VIABLE — 100%, says a panel, in green.`;
    if (mira) t += `\n\nMira: On the loading plan, this room is the first page. The bunks are on the last one, under sundries.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nElias: This is the job, then. You gave me the keys. It gets fed first.`
      : f.elias_power === "limited" ? `\n\nElias: You haven't put me on this corridor, so this is only an opinion. It gets fed first.`
        : `\n\nElias: It gets fed first. Or what did we come for?`;
    if (isAlive("lena")) t += `\n\nLena: ${f.lena_authority === true ? `You said that I could decide who gets treated. I can't treat eleven degrees, and that's what it is in the bunks.` : f.lena_authority === false ? `It's eleven degrees in the bunks. I haven't got a form for that. I expect that you'll want one.` : `It's eleven degrees in the bunks. I don't see a percentage on any of us. I only mention it.`}`;
    return `${t}

${mira ? `Mira: I can make one of them all right, the vault or the bunks. Say which.` : `There's enough power for the vault or the bunks to be all right.`} Or do you want to try for both?`;
  },

  status: () => {
    const f = state.flags, terms = runTerms(), n = visibleLivingCrewCount(), lena = isAlive("lena"), elias = isAlive("elias");
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    let t = `One lamp is working in the corridor outside medical. ${n === 1 ? `One of your people is standing under it` : `${numberWord(n).replace(/^./, c => c.toUpperCase())} of your people are standing under it`}.${isAlive("rourke") ? `` : ` Rourke is on the other side of the door.`}`;
    const people = [];
    if (isAlive("amara")) people.push(`Amara Vale has a tray of seedlings, because there was nowhere warm to put it down.`);
    if (isAlive("sela")) people.push(`Sela is on the deck. She's twenty, and nobody has ever given her a post. There's a small yellow sun beside her, and the paint's still wet.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    if (isAlive("sela")) t += `\n\nSela: That is a circle, Commander. Please mind the edge.`;
    if (isAlive("mira")) t += `\n\nMira: Worst first. We've got no destination, and no main drive. The breach on Deck 3 has a patch on it${weak ? `, and the edges are lifting` : `, and it's only a patch`}.

Mira: Life support's at ${life} percent${f.vault_priority === "living" ? `, and some of that is the vault's` : f.vault_priority === "future" ? `, because you told me to leave the vault its share` : ``}. There's food and water for ${weeks} weeks, if we're strict.`;
    else t += `\n\nSomebody has copied the rest of it off the board onto the wall, with the worst first. There's no destination. There's no drive. Life support is at ${life} percent. There's food for ${weeks} weeks, if you're strict.`;
    if (elias) {
      t += `\n\nElias: And there's no ship behind us. I've looked.`;
      if (f.elias_power === "high") t += ` I've got the roster. You're at the top.`;
      else if (f.elias_power === "limited") t += ` I'm waiting to be told if there's a roster.`;
    }
    const list = lena && f.lena_authority === true ? `The treatment list's up. I've signed it, and I've cut off the line where anybody else would. ` : lena && f.lena_authority === false ? `I've brought the treatment list, and a pen for you to sign it with. ` : ``;
    if (terms && terms.promise) {
      t += `\n\nThey all look the same way. You've known what the first one was since you woke up.\n\nYou: Nobody else dies.`;
      if (elias) t += `\n\nElias: You can't order that.\n\nYou: I just did.`;
      return `${t}\n\nSomebody laughs, once, through their nose. After that they're all standing a little closer to the lamp.\n\n${lena ? `Lena: ${list}So what do we do about it first?` : `What do you do about it first?`}`;
    }
    return `${t}\n\n${lena ? `Lena: ${list}That's us, Commander. What do we do first?` : `They all look the same way. What do you do first?`}`;
  },

  seal_or_food: () => {
    const f = state.flags, elias = isAlive("elias"), amara = isAlive("amara");
    let t = `There's one drum of feedstock left in the cold store. ${elias && amara ? `Somebody has taped a note to it, and somebody else has taped one underneath.`
      : elias || amara ? `Somebody has taped a note to it.` : `Somebody has written on the lid, in grease pencil. PASTE? it says, and under that, in a different hand, OR DECK 4?`}`;
    if (elias) t += amara
      ? `\n\nThe top one's in square capitals. AMARA IS NOT EATING. IT GOES TO ${isAlive("sela") ? "SELA" : "WHOEVER IS NEAREST"}. MAKE THIS INTO PASTE. E.K.`
      : `\n\nIt's in square capitals. BOARD SAYS THE DECK 4 SEAL IS FINE. I SLEEP NEXT TO IT. IT IS NOT FINE. THIS IS A PATCH. OR IT IS PASTE. E.K.`;
    if (amara) t += `\n\n${elias
      ? `The other's on the back of a seed packet. "He's sleeping on the floor by that Deck 4 seal, love. If it goes, he means to shut the next door, and he'd be on the wrong side of it. There's a patch in this drum. A.`
      : `It's on the back of a seed packet. "The board says the Deck 4 seal's grand, love. I've been down and put my hand on it, and it isn't. There's a patch in this drum. A.`} P.S. ${{
        full: `The trays are nearly there. I ate earlier."`,
        minimal: `My one row says hello. I ate earlier."`,
        rebuild: `The little garden has a leaf on it. I ate earlier."`
      }[f.hydro] || `I ate earlier, so don't be looking at me."`}`;
    t += {
      seize: `\n\nThe food that you sent Elias to collect is on the shelf behind it, counted, with a lock on.`,
      ignore: `\n\nThere's a tin behind the pipes that isn't on any list. You push it farther back with your foot.`,
      vote: `\n\nThe last time that it was about food, you all voted. Nobody has asked for a vote on this.`
    }[f.stores] || ``;
    return `${t}\n\nIt's ten days of food for everybody, or it's a seal that nobody would have to think about for months.\n\n${elias && amara ? `They've each told on the other one, and left themselves out. Who do you listen to?` : `There's only the one drum. What does it turn into?`}`;
  },

  crew_walk: () => {
    const f = state.flags;
    const walk = [`You take a clipboard with you. There's nothing on it. Nobody ever stops a person with a clipboard.`];
    walk.push({
      ration: `Somebody has stuck your ration notice on the ceiling over a top bunk, and drawn a ring round "temporary."`,
      planet: `Somebody in the berths has started a map of the planet. So far the only thing on it is a pub.`
    }[f.priority] || `There's a house key hanging up beside the hatch in the berths, where you'd keep it if you were going to need it.`);
    if (isAlive("mira")) walk.push(`Mira's asleep at her console, and snoring. ${{
      repairs: `She has sealant in her hair, and one of her sleeves has set to the desk.`,
      ration: `There's half a portion in front of her, with a line drawn across it, for later.`,
      planet: `She's using a burn calculation as a pillow, and it still doesn't close.`
    }[f.priority] || `She has got one boot off, and that was as far as she got.`} There's a light on for a drive fault, and she has put tape over it.`);
    if (isAlive("amara")) walk.push(`${{
      full: `Amara has come up from the nutrient tanks for tea, white to the elbows with salt, and now so's the kettle.`,
      minimal: `Amara's in the common area with a cup. She goes the long way round, so as not to pass the empty trays.`,
      rebuild: `Amara has old couplings all over the common table. She's trying each of them on each of the others, to see who gets on.`
    }[f.hydro] || `Amara's in the common area with both hands round a cup. It's been cold since breakfast.`} There are two on her boarding list who haven't answered since the breach. Every morning she calls them on the intercom, and leaves it open for a minute afterward.`);
    walk.push(`${{
      living: `Somebody has left a cup in the observation blister. It's warm enough to sit there now. The power was the vault's, and you moved it.`,
      future: `Nobody goes to the observation blister any more. The glass has gone white. The vault has the power, because you gave it to them.`
    }[f.vault_priority] || `In the observation blister the walls are putting on a dawn. They've got the pink right, and there's nobody there to tell them.`} The sign on the star tracker says BACK SOON.`);
    if (isAlive("tomas") && isAlive("jiro") && !f.pair_grudge && !f.tomas_scapegoated) walk.push(`There are two people in one of the trunks, not speaking. It's Tomas and Jiro. They've started on the same seam from both ends. There's one wrench between them, and each of them would sooner use his fingers than ask.`);
    if (isAlive("elias")) walk.push(`Elias is at the last hatch, and he wants you. "Finish your round," he says. "I can wait for one more."`);
    return walk.join("\n\n");
  },

  lead_prompt: () => {
    const all = ["lena", "mira", "amara", "sela"].every(isAlive);
    const first = {
      repairs: `The Commander asks the wall how it is, and then asks me.`,
      ration: `The Commander knows what I had for breakfast, to the gram, and hasn't asked me if I liked it.`,
      planet: `I've been told a great deal about the planet. I'd like to be told about tomorrow.`
    }[state.flags.priority] || `The Commander asks what I think, and nods, and I never find out what happened to it.`;
    return `Elias has a slate with him. He went round ${all ? `four people` : `everybody who's left`} and asked them how you were doing, and he wrote down what they said. He does all of the voices the same.

Elias: This one says, '${first}' There's more on the back. It's worse, and it's about the same thing.

Elias: They've started to ask me whose side I'm on. I said that there weren't any sides. They thought that was a joke.

Elias: So how's this ship going to be run, Commander?`;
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

  crisis: () => {
    const f = state.flags, mira = isAlive("mira");
    const trapped = [];
    if (isAlive("amara")) trapped.push("Amara Vale");
    if (isAlive("jiro")) trapped.push("Jiro Okada");
    if (isAlive("sela")) trapped.push("Sela");
    let t = `The speaker plays two notes, and the second is lower than the first. There's no life support on the lower habitation ring.

The bulkhead has bent in its frame, and it won't open for anybody. ${["There's nobody", "There's one person", "There are two people", "There are three people"][trapped.length]} on the wrong side of it${trapped.length ? `: ${inWords(trapped)}` : ``}.${ringBothInside() ? ` Amara was working. Sela had gone back down to help.` : ``}`;
    const why = `${{
      loop: ` The loop that you gave the coolant to is still turning over. Nothing else is.`,
      medical: ` The secondary loop went before anything else did. Its coolant went to Lena, for her sterile field.`,
      split: ` The secondary loop went before anything else did. It only ever got half a tank.`
    }[f.coolant] || ``}${ringWhyText(`The panel says that it stopped eleven minutes ago. You'd all been humming.`, `There's hardly a lamp on down there. You'd had them turned off.`)}${f.priority === "ration" ? ` They've had two days of your short rations, the same as everybody. There's less in them to last on.` : ``}`.trim();
    if (why) t += `\n\n${why}`;
    if (mira) t += f.priority === "repairs" ? `\n\nMira: You had us do those seals first, and it's the only reason that there's any time. I can vent it, or I can try to cut. If it starts to run, I should see it coming.`
      : `\n\nMira: I can vent it, and nobody on this side gets hurt. Or I try to get them out. If the cut runs, it goes on into this corridor, and it's all of us.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nElias: Vent it. You gave me the locks. Nod, and it's done.`
      : f.elias_power === "limited" ? `\n\nElias: Vent it. It has to be your order.`
        : `\n\nElias: Vent it.\n\nHe says it to the panel, and not to you.`;
    if (isAlive("lena") && isAlive("sela")) t += `\n\nSomebody in there is knocking, quite politely.\n\nLena: ${f.lena_authority === false ? `That's Sela behind that door. Do I need your signature for her, too?` : `That's Sela behind that door.${isAlive("elias") ? ` If you say it again, Elias, you can use her name.` : ``}`}`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara: You told me you'd never open that valve on the living, love. Well, I'm living.`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela: Commander. I can hear that you are all afraid out there. You said that you would not let them have me.`;
    if (isAlive("tomas")) t += `\n\nTomas is watching your face. Whatever he thinks, he's keeping it to himself.`;
    return `${t}\n\n${mira ? `Mira: The panel gives them three minutes and fifty seconds. Forty-nine. Which is it?` : `The panel gives them three minutes and fifty seconds. Which is it?`}`;
  },

  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    const mask = /^mask_/.test(f.ring || ""); // after a day in medbay, the cups come after it
    let t = mask ? ringReturnText() : ``;
    if (f.crisis === "vent") {
      t += `Somebody puts the cups out in the galley, without thinking. Then they put ${vented === 1 ? `one` : numberWord(vented)} of them back. ${n ? `That leaves ${numberWord(n)}, and yours.` : `That leaves yours.`}\n\n`;
      t += ringVentedText();
      if (isAlive("tomas")) t += `Tomas is sitting on the deck in the common area, with his cross shut in his hands. Somebody has put a blanket round him. He hasn't noticed it.\n\n`;
      if (isAlive("mira")) t += `Mira has cut the wire to the intercom in the lower ring. It was still playing the last eleven seconds.\n\n`;
    } else {
      t += `Somebody has put the cups out in the galley, and gone back to count them. ${n ? `There ${n === 1 ? `is` : `are`} ${numberWord(n)}, and yours.` : `There's yours.`}\n\n`;
      if (ringReturnText()) t += mask ? `` : ringReturnText();
      else {
        if (isAlive("amara")) t += `Amara is in a chair with a blanket over her knees. Somebody asks her if she wants anything. She thinks about it for so long that they go away again.\n\n`;
        if (isAlive("jiro") && isAlive("sela")) t += `Sela's asleep at last, with her head on Jiro's shoulder. He's turning the pages of a manual with the other hand, so as not to move.\n\n`;
        else if (isAlive("sela")) t += `Sela has her fist closed round her pigment stick. The cap's still on it.\n\n`;
        else if (isAlive("jiro")) t += `Jiro has one hand flat on the sealed bulkhead. People start to say something to him, and then they don't.\n\n`;
        if (f.crisis === "cut" && isAlive("amara")) t += `It's a long time before Amara looks up. "Commander?" she says, as though it might not be you.\n\n`;
        if (f.crisis !== "cut") t += `Your mouth tastes of pennies, and it won't go.\n\n`;
      }
    }
    if (n) {
      if (f.leadership === "together") t += `People keep turning up at your door. They want to know what happens now, and they ask it as if they expected to be in it.`;
      else if (f.leadership === "hard") t += `They stop what they're doing when you come in, and they don't start again until you've told them to.`;
      else t += `People go on with their work while you're in the room, and they do it a little too well.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has found her own name on Elias's list. She has told him that it should go by the alphabet.`
        : isAlive("elias") ? ` You'd asked Elias for names, and he'd given you some. It has got round.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `You'd asked after ${crewFirstName(fav.favored)} before you asked after anybody else. Elias had noticed. He won't have been the only one.\n\n`;
    if (!isAlive("lena")) return `${t}The charts are in a pile in medical, and the one on top isn't finished. There's nobody aboard who can tell you what the rest of it would have said.`;
    return `${t}Lena comes into the observation blister with the charts, and goes through them out loud. Fine. Fine. Not fine, but better. Then there's one left.

Lena: This one's me. ${f.lena_authority === true ? `You'd said that medical was mine, so I took my own blood, and I didn't mention it.` : f.lena_authority === false ? `You wanted to sign for the big things. You can sign this, if you like. It won't change it.` : `I left myself until the end.`}

Lena: I went into the docking collar for Rourke, in that first hour, before anybody woke you. I'd have had to go back for a suit. I didn't go back.

Lena: So I'm dying. It's months. It isn't years. Every time we take a chance like that one, you can take some off.

She lines up the edge of the chart with the edge of the window. What do you say to her?`;
  },

  past_leak: () => {
    const f = state.flags;
    return `You put out your lamp, and there's still a line of light under the hatch, with two feet in it. It's Elias, with a folder held flat against his chest.

Elias: ${{
      together: `I'd have come earlier. There was always somebody with you.`,
      watch: `You had me write down who was talking. I left something off. It's about you.`
    }[f.leadership] || `It won't take long.`}

Elias: That seat of yours had somebody else's name on it. You decided something, and they stayed on the ground. I haven't shown this to anybody.${{
      vent: f.ring === "fault" ? `\n\nElias: Then there was the lower ring. The log says pressure failure. In here I've put what happened.` : `\n\nElias: Then there was the lower ring. You said that it was your order, so that everybody could hear. I've put that in here as well.`,
      cut: `\n\nElias: Then there was the lower ring. You spent hull on two people. I'd have left them. I read all of this again that night.`,
      self: `\n\nElias: Then there was the lower ring. You went in on your own legs. I've written it on the back of this. It's a lot shorter than the front.`
    }[f.crisis] || ``}

Elias: ${{
      high: `You put me in charge of whatever's dangerous on this ship. This is on the list. `,
      limited: `You said that security was yours. Then you should have all of it. `
    }[f.elias_power] || ``}It stays in my locker for as long as they're one crew. If they come apart, I'll read it out to them.

Elias: Then there'd be one thing that they all agreed on. Do you want to say anything, Commander?`;
  }
});

Object.assign(THIRD_LATE, {
  // scenes-137.js: after the string in the corridor has led you to her
  list_string: () => `So you take over from her foot, and you're the person. The string goes tight, and then loose. She's kneeling on the deck a long way down, painting a yellow circle on the wall. She goes round the edge of it twice.

Sela: That is number three. You walk as far as the first number says, and you stop. The card came with the crate. It is so that the ship will be all right.

Sela: I was only to be here for an afternoon. I have this, and I am making it last.

Sela: I like being given a job. I have been wondering if I ought to. Do you?`
});
