// Sunsplitter — tellings-1-first-orders.js
// The first orders, up to the lower ring and what was carried out of it, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  wake: () => {
    let t = `You wake up on a cot in the medical bay of the Sunsplitter. She was built to carry thousands of people away from Earth. She left in the night, in a hurry, with nine.

Somebody has to keep those people alive, and find them somewhere to go. You're the one they call Commander.`;
    if (isAlive("lena") && isAlive("rourke")) t += `\n\nA man is dying on the next cot. His jacket says ROURKE, DOCKING. The docking ring tore open in the night, with him in it. Dr. Lena Voss is counting his breaths for him, out loud, and from her face he won't last the hour.`;
    if (isAlive("elias")) t += `\n\nElias Kane, from security, is at the hatch with his arms folded. "Nine of us got aboard," he says. "Two are missing. He makes three. The rest are waiting to be told what to do."`;
    return `${t}

You haven't said anything yet. As soon as you do, it's an order.`;
  },

  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `Dr. Lena Voss wants you to see what medicine there is. It doesn't take long.

${{
      stayed: `Rourke is behind her, zipped up, with a tag on. In the margin she has written "not alone."`,
      stopped: `Rourke is behind her, zipped up, with a tag on. There's one box for the cause, and she has divided it in two, and your name is in the bottom half.`,
      tried: `Rourke is behind her, zipped up, with a tag on. The empties are next to him. She has counted them.`,
      ignored: `Rourke is behind her, zipped up, with a tag on. He died in the middle of your question.`
    }[rourke] || `Rourke is behind her, zipped up, with a tag on.`}

"Antibiotics for two people," she says. "One surgical kit. Nothing to put anybody under with. If another seal goes, the CO₂ beats me. I can do headaches. I can't do air."

She locks the lot away again.${{
      stayed: ` "Twelve minutes, you gave him," she says. "Most people find they're needed somewhere."`,
      stopped: ` "I did what you told me," she says. "It's written down that you told me."`,
      tried: ` "I spent it all on him," she says. "I'd like that not to be a mistake."`
    }[rourke] || ``}

"Sooner or later there'll be one dose, and two people who need it," says Lena. "I can decide that by myself, and be quick. Or I can come and ask you first. Which is it?"`;
  },

  intro_elias: () => {
    const rourke = {
      stayed: `"You sat with Rourke," he says. "Twelve minutes. If you'd asked me, I'd have told you to leave him."`,
      stopped: `"You stopped her working on Rourke," he says. "That was right. You won't sleep. Both of those."`,
      tried: `"Forty-three minutes on Rourke," he says, "and now the cupboard's empty. Next time, somebody has to say no."`
    }[state.flags.rourke] || `"Rourke's dead," he says. "Docking crew. He had the key to door six. Now nobody does."`;
    return `Elias Kane is trying the door handles outside medbay, one after another. He runs security. He slows down, so that you can keep up.

${rourke}

He tries the next handle. It opens. He looks at it for a while.

"People are frightened, so this week they'll do as they're told," he says. "Then the food gets short. I can make them turn up for work. I can keep the guns locked away. I can't do it by asking nicely."

He holds up a ring of keys. "Do I have these, Commander, or do you? I'd rather be told than find out."`;
  },

  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = mira
      ? `${["stayed", "stopped", "tried"].includes(f.rourke) ? "Mira" : "Mira Solis, the drive engineer,"} is standing beside a hatch that isn't on your plan of the ship.

${{
        stayed: `"You stayed with Rourke," she says. "So I think you'd want to be told this today."`,
        stopped: `"You'll stop a thing when you've seen the figures," she says. "These are the figures."`,
        tried: `"You spent all of it on Rourke," she says. "See what there is before you spend anything else."`
      }[f.rourke] || `"I'd like a second person to have seen this," she says.`}

She opens it.`
      : `There's a hatch here that isn't on your plan of the ship. It's open.`;
    t += ` It's very cold inside. There are glass cylinders down both sides, and you can't see the end of them.`;
    if (mira) t += `\n\n"Embryos," says Mira. "A hundred and forty thousand and six. The ship was built round this room. We're in what was left over."`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nElias is in the door, with the locker keys on his belt. "They're the next people there'll be," he says. "I'd keep this room running, whatever it costs."`
      : f.elias_power === "limited" ? `\n\nElias has stopped with his toes on the sill. "They're the next people there'll be," he says. "I'd keep this room running. Your call."`
        : `\n\n"They're the next people there'll be," says Elias. "I'd keep this room running, whatever it costs."`;
    if (isAlive("lena")) t += `\n\n${f.lena_authority === true ? `"You gave me the ones who are breathing," says Lena.` : f.lena_authority === false ? `"I suppose that you'll have to approve this as well," says Lena.` : `"There are people out here, too," says Lena.`} "It's eleven degrees in their bunks."`;
    return `${t}\n\nThere isn't enough power to keep the vault cold and the crew warm. Until today a machine has been deciding. Now it's you.`;
  },

  status: () => {
    const f = state.flags, terms = runTerms();
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const n = visibleLivingCrewCount();
    let t = `Everybody who can stand has come to hear your first order. There ${n === 1 ? "is" : "are"} ${["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][n]}, besides you.${isAlive("rourke") ? "" : ` There's one more behind the door, with a tag on.`}`;
    const people = [];
    if (isAlive("amara")) people.push(`Amara Vale, who grows the food, has soil on her as far as the elbow.`);
    if (isAlive("sela")) people.push(`Sela is twenty, and nobody has given her a job. She's painting a yellow sun on the wall.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    if (isAlive("mira")) {
      t += `\n\nMira Solis reads it off a clipboard. "Drive, none. Life support, ${life} percent. ${f.vault_priority === "living" ? "That is with what you took from the vault. " : f.vault_priority === "future" ? "The vault has the rest, and I am not to touch it. " : ""}Food and water, ${weeks} weeks, if nobody enjoys it. The breach on Deck 3 is sealed${weak ? ", and it is coming open again at the edges" : ", for now"}. Destination." She turns the page over, in case. "There's nothing written there."`;
    } else t += `\n\nThe rest of it is on the board: no drive, life support at ${life} percent, and ${weeks} weeks of food if nobody enjoys it. Next to DESTINATION there's nothing written at all.`;
    if (isAlive("elias")) {
      t += `\n\n"And nobody's coming to help," says Elias.`;
      if (f.elias_power === "high") t += ` His work rota starts in forty minutes.`;
      else if (f.elias_power === "limited") t += ` He'd like it to be noticed that he hasn't drawn up a rota.`;
    }
    if (isAlive("lena") && f.lena_authority === true) t += `\n\nLena's list is on the medical door, and nobody else has signed it.`;
    if (isAlive("lena") && f.lena_authority === false) t += `\n\nLena's list is on the medical door. She has ruled a line for you to sign on.`;
    t += `\n\n${isAlive("lena") ? `"Well?" says Lena. "What comes first?"` : `"What are your orders?" says somebody.`}`;
    if (terms && terms.promise) {
      t += `\n\nYou have the first one ready. "Nobody else dies."`;
      if (isAlive("elias")) t += `\n\n"That isn't an order, Commander," Elias says. "It's a wish."\n\n"Then get it done," you say. It gets half a laugh out of somebody at the back, and people stand up a little straighter.`;
    }
    return t;
  },

  seal_or_food: () => {
    const f = state.flags;
    const elias = isAlive("elias"), amara = isAlive("amara");
    let t = `The stores are down to the last drum of feedstock. It would make another ten days of food. Or it would make a patch for the Deck 4 seal, and the patch would hold for months.\n\n`;
    if (elias && amara) t += `Elias comes to see you, and it's about Amara. "She isn't eating," he says. "She gives it to ${isAlive("sela") ? "Sela" : "whoever's nearest"}, and says that she ate earlier. Make it into food."\n\nAn hour later it's Amara, and it's about Elias. "He's sleeping up against the Deck 4 door, love. If that seal goes, he means to shut himself in with it, to save the rest of us. Make it a patch."`;
    else if (elias) t += `"The board says that the Deck 4 seal's fine," says Elias. "I sleep next to it. It isn't."`;
    else if (amara) t += `"The board says the Deck 4 seal's fine, love, and it isn't," says Amara. "I've had my hand on it." You ask her when she last ate. "Earlier," she says.`;
    if (amara) t += ` ${{
      full: `You ask her how the plants are. "The trays are coming up lovely," she says.`,
      minimal: `You ask her how the plants are. "I've fourteen beans, love," she says.`,
      rebuild: `You ask her how the little garden is. "I've had words with it," she says.`
    }[f.hydro] || ``}`;
    t += `\n\n${{
      seize: `The food that you had Elias take has been counted in already. `,
      ignore: `Nobody mentions what's in other people's drawers. `,
      vote: `This one isn't going to a vote. `
    }[f.stores] || ``}${elias && amara ? `Neither of them has said a word about themselves.` : `Whatever you do with it, it stays done.`}`;
    return t.trim();
  },

  crew_walk: () => {
    const f = state.flags;
    const walk = [isAlive("elias") ? `Elias wants to talk to you about how you run this ship, but he can wait. You've an hour. You could go and see one of the others first.` : `You've an hour that nobody else wants. You could go and see one of them.`];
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
      future: `There's frost on the inside of the observation window. The heat is in the vault, where you sent it.`
    }[f.vault_priority] || `All round you there are rows of bunks, made up for people who never came.`}`);
    return walk.join("\n\n");
  },

  lead_prompt: () => {
    const first = {
      repairs: `They say you ask the ship how it's feeling, and nobody else.`,
      ration: `They say you've counted the tins and you've counted the people, and you wrote them on the same page.`,
      planet: `They say you can see the planet from where you stand, and you can't see the galley.`
    }[state.flags.priority] || `They say you ask people things, and then they never find out what it was for.`;
    return `Elias has brought two cups up to the observation window. He gives you one.

"I've asked everybody how you're doing," he says. "It took an hour and ten. ${first}" He drinks some of his. "They're not sleeping. They sit up in twos, talking. Next it'll be sides."

He'd like to be able to tell them something. "How do you mean to run this ship, Commander? Say it, and I'll go round again."`;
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
    const f = state.flags;
    const trapped = [];
    if (isAlive("amara")) trapped.push("Amara Vale");
    if (isAlive("jiro")) trapped.push("Jiro Okada");
    if (isAlive("sela")) trapped.push("Sela");
    const count = ["Nobody", "One person", "Two people", "Three people"][trapped.length];
    let t = `Life support has stopped on the lower habitation ring, and the door has warped and won't move. ${count} ${trapped.length === 1 ? "is" : "are"} shut in behind it${trapped.length ? `: ${trapped.length > 1 ? `${trapped.slice(0, -1).join(", ")} and ${trapped.at(-1)}` : trapped[0]}` : ``}.${ringBothInside() ? ` It was Amara's shift. Sela had only gone down to keep her company.` : ``} They've got air for less than four minutes.${{
      loop: ` The loop that you gave the coolant to is the only thing down there still running.`,
      medical: ` The secondary loop went first. The coolant for it is in Lena's sterile field.`,
      split: ` The secondary loop went first. It had half a tank.`
    }[f.coolant] || ``}${ringWhyText(`Nobody heard it go. The long duct was singing.`, `Half the lamps down there were off already, because of your order.`)}`;
    if (isAlive("mira") && f.priority === "repairs") t += `\n\n"I can let the air out of that section, and the rest of the ship is safe," says Mira. "Or I can try to cut the door. We did those seals first, so if the cut runs, it'll run slowly."`;
    else if (isAlive("mira")) t += `\n\n"I can let the air out of that section, and the rest of the ship is safe," says Mira. "Or I can try to cut the door. If the cut runs, it takes the next section with it. We're standing in the next section."`;
    if (f.priority === "ration") t += `\n\nYou've had them on half rations for two days. They have less in them than they ought to.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\n"Vent it," says Elias. "I can have it sealed before you've finished nodding."`
      : f.elias_power === "limited" ? `\n\n"Vent it," says Elias. He has put both hands in his pockets, so that you can see where they are. "When you say, Commander."`
        : `\n\n"Vent it," says Elias. "Now."`;
    if (isAlive("lena") && isAlive("sela")) t += `\n\nSomebody is knocking on the other side of the door, very evenly.\n\n"That's Sela," says Lena.${f.lena_authority === false ? ` She looks at you. "Shall I fetch you a form?"` : ``}`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara, on the intercom: "You gave me your word about this, love. I'm still breathing. I only mention it."`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela, on the intercom: "Commander. I can hear that you are all afraid out there. You promised me something about that."`;
    if (isAlive("tomas")) t += `\n\nTomas doesn't say anything. He's looking at you.`;
    return t;
  },

  // SUN-AFTER-THE-RING-01: the first quiet hour. What was done in the ring is told by the helpers that both tellings have.
  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    // After a day in medbay, the lights come after it.
    let t = /^mask_/.test(f.ring || "") ? ringReturnText() : ``;
    t += `The alarm is over. You count people as the lights come back on. ${n ? `It comes to ${numberWord(n)}, and you.` : `It comes to you.`}\n\n`;
    if (f.crisis === "vent") {
      t += `${vented === 1 ? `One of the bunks is made. Nobody had the heart to strip it.` : `${numberWord(vented).replace(/^./, c => c.toUpperCase())} of the bunks are made. Nobody had the heart to strip them.`}\n\n`;
      t += ringVentedText();
      if (isAlive("elias")) t += `"It had to be the whole ring," says Elias. Nobody had asked him.\n\n`;
    } else if (ringReturnText()) t += /^mask_/.test(f.ring) ? `` : ringReturnText();
    else {
      if (isAlive("amara")) t += `Amara's on the deck, with her back to a wall and her boots off. She hasn't said a word for an hour. Nobody aboard has ever known that to happen.\n\n`;
      if (isAlive("jiro") && isAlive("sela")) t += `Sela has gone to sleep against Jiro's arm. He's been holding it at the same angle for some time.\n\n`;
      else if (isAlive("sela")) t += `Sela has her pigment stick in her hand. She hasn't taken the cap off.\n\n`;
      if (f.crisis !== "cut") t += `There's a taste at the back of your throat, and water doesn't shift it.\n\n`;
    }
    if (n) {
      if (f.leadership === "together") t += `They come and find you, one after another, with reasons that aren't any good.`;
      else if (f.leadership === "hard") t += `Nobody comes up to you. They wait to be told.`;
      else t += `Whenever you look round, somebody has just stopped looking at you.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has been shown Elias's list, with her own name on it. "That isn't alphabetical," she told him, and gave it back.`
        : isAlive("elias") ? ` You'd asked for some names, once, and everybody knows it.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `When the last light came on, you'd looked for ${crewFirstName(fav.favored)} first. Elias had been watching to see who it would be.\n\n`;
    if (!isAlive("lena")) return `${t}Nobody comes to tell you how long anybody has got. There's a stool in medical for whoever would, and it has been pushed in under the bench.`;
    return `${t}Lena finds you at the observation window, with a chart that has her own name on it.

"${f.lena_authority === true ? `You said that I needn't ask you, so I didn't," she says. "I ran my own blood.` : f.lena_authority === false ? `You said that you'd want to sign for anything major," she says. "This is major.` : `I ran my own blood," she says. "`}${f.lena_authority == null ? `` : ` `}I'm dying. I've got months, and not years."

It was the first night, before anybody woke you. Rourke was in the docking collar, and there was something in the air. A suit takes four minutes to put on. "I thought that he hadn't got four minutes," says Lena. "So I went in without one. Any more days like this one, and it's fewer."`;
  },

  past_leak: () => {
    const f = state.flags;
    return `Elias is sitting outside your cabin, with a folder on his knee. ${{
      together: `He has waited until everybody has gone to bed.`,
      watch: `"You asked me for a list once," he says. "This wasn't on it. It should have been."`
    }[f.leadership] || `He stands up when he sees you. He always does.`}

"I know how you got your place on this ship," he says. "Somebody else had it first. They were taken off the list to make room for you, and they're still on the ground. It's all in here. I haven't told anybody. A ship with a bad commander is better off than a ship with none."${{
      vent: `\n\nHe thinks about that. "You gave the order for the lower ring yourself," he says. "You didn't hide behind anybody. I noticed."`,
      cut: `\n\nHe thinks about that. "I nearly said it at the lower ring," he says. "You were spending hull on people I'd written off."`,
      self: `\n\nHe thinks about that. "You went into the lower ring on your stomach," he says. "That goes on the other side of the page. It doesn't come out even."`
    }[f.crisis] || ``}

${{
      high: `"You made me security," he says. "So I'm telling you what I've got.`,
      limited: `"You kept security for yourself," he says. "You ought to know there's a piece of it you haven't got.`
    }[f.elias_power] || `"I didn't want you to hear about it from somebody else," he says. "`}${f.elias_power === "high" || f.elias_power === "limited" ? ` ` : ``}While this crew holds together, the folder stays shut. If they come apart, I'll read it to them. They'd pull together against you. That's still together."

He waits, in case you've got something to say about it.`;
  }
});

Object.assign(TOLD_THIRD, {
  // SUN-THIRD-RUN-02: the board over the door, before anybody's face.
  wake: () => {
    const lena = isAlive("lena") && isAlive("rourke"), elias = isAlive("elias");
    let t = `CONTACT YOUR SUPERVISOR, it says. You've read it four or five times before it occurs to you that you're awake.

It's on a board over a door. The line above it says LAUNCH ERROR. You're on a cot in the medical bay, with your boots on, and the air tastes of blood and burned wire.`;
    if (lena) t += `\n\nThere are two people breathing on the next cot, and only one of them is any good at it. He's in a docking jacket, and the tag says ROURKE. The other one is Dr. Lena Voss, who's doing it for him. He has an hour, if she keeps on. She doesn't look up. "You're awake," she says. "Good. Don't touch anything."`;
    if (elias) t += `\n\nElias Kane is standing at the hatch with his arms folded. He looks at you, and his lips move, and you see that you've just been added to something.`;
    return `${t}

It was the cascade. That's what they'll tell you, and they'll tell you that you were out for hours, or for two days at the most. There are parts of the ship that would say something else, and the lights are off in those.

You're the Commander. ${lena || elias ? `They're both too polite to say it.` : `Nobody has come to say it.`} Whatever you do next, somebody will write it down as an order.`;
  },

  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `Dr. Lena Voss has put the whole of her stores out on a towel. There's a good deal of towel left over.

${{
      stayed: `Rourke's on the cot behind her, zipped up, and there's still a chair beside it. She has left the chair where you had it.`,
      stopped: `Rourke's on the cot behind her, zipped up, and there's a full syringe on the tray next to him. She'd had it ready when you told her to stop. She picks it up, and puts it on the towel with the rest.`,
      tried: `Rourke's on the cot behind her, zipped up. There's a second towel next to him, for the empties. It's full.`,
      ignored: `Rourke's on the cot behind her, zipped up. He went while you were looking the other way. She has put the time on his tag, and she hasn't said anything about it.`
    }[rourke] || `Rourke's on the cot behind her, zipped up.`}

"Look at it for as long as you like," says Lena. "It doesn't grow. Those are the antibiotics, for two people who are properly ill. That's the surgical kit. There's nothing to put you under with. And if we lose another seal, the CO₂ gets ahead of me, and I could have ten of these towels, and it wouldn't help."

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

  // SUN-THIRD-RUN-02: the coat first.
  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira"), met = ["stayed", "stopped", "tried"].includes(f.rourke);
    let t = mira
      ? `${met ? "Mira" : "Mira Solis, the drive engineer,"} has brought you a coat. She waits by a hatch until you've done it up.

${{
        stayed: `"You sat with Rourke," she says. "I went and checked the thing that he'd have asked me about. Now you."`,
        stopped: `"You let Rourke go," she says. "I'm not saying anything about it. I'm showing you the next one."`,
        tried: `"You gave Rourke everything in the cupboard," she says. "This is the other cupboard."`
      }[f.rourke] || `"I've been in twice, to make sure," she says. "You go in. I'll hold the door."`}

You can see your breath.`
      : `There's a hatch in the cargo corridor with frost all round the edge of it. You can see your breath before you can see anything else.`;
    t += ` Then the lights come on, one after another, a long way back, and between them it's all glass: cylinders, from the deck to the ceiling. There are drums of soil and seed.`;
    if (mira) t += `\n\n"They're embryos," says Mira. "On the loading plan, this room is the first page. The bunks are on the last one, under 'sundries.'"`;
    t += `\n\nEMBRYOS VIABLE — 100%, says a panel, in green. The crew's page is for later.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nThere's a clink behind you. It's Elias, with the locker keys. "This is the job, then," he says. "It gets fed first."`
      : f.elias_power === "limited" ? `\n\nElias has stopped one step short of the door. "You haven't put me on this corridor," he says. "So this is only an opinion. It gets fed first."`
        : `\n\nElias counts the first row, and you can see him decide not to count the rest. "It gets fed first," he says. "Or what did we come for?"`;
    if (isAlive("lena")) t += `\n\n"It's eleven degrees in the bunks," says Lena. ${f.lena_authority === true ? `"You said that I could decide who gets treated. I can't treat eleven degrees."` : f.lena_authority === false ? `"I haven't got a form for that. I expect that you'll want one."` : `"I don't see a percentage on any of us. I only mention it."`}`;
    return `${t}

There's enough power for the vault or the bunks to be all right. They're waiting for you to say which.`;
  },

  status: () => {
    const f = state.flags, terms = runTerms(), n = visibleLivingCrewCount();
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    let t = `One lamp is working in the corridor outside medical. ${n === 1 ? `One of your people is standing under it` : `${numberWord(n).replace(/^./, c => c.toUpperCase())} of your people are standing under it`}.${isAlive("rourke") ? `` : ` Rourke is on the other side of the door.`}`;
    const people = [];
    if (isAlive("amara")) people.push(`Amara Vale has a tray of seedlings, because there was nowhere warm to put it down.`);
    if (isAlive("sela")) people.push(`Sela is on the deck. She's twenty, and nobody has ever given her a post. There's a small yellow sun beside her, and the paint's still wet.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    if (isAlive("mira")) t += `\n\n"Worst first," says Mira Solis. "We've got no destination, and no main drive. The breach on Deck 3 has a patch on it${weak ? `, and the edges are lifting` : `, and it's only a patch`}. Life support's at ${life} percent${f.vault_priority === "living" ? `, and some of that is the vault's` : f.vault_priority === "future" ? `, because you told me to leave the vault its share` : ``}. There's food and water for ${weeks} weeks, if we're strict." She gets to the end. "The auxiliary power's fine," she says. "I didn't know where to put that."`;
    else t += `\n\nSomebody has copied the rest of it off the board onto the wall, with the worst first. There's no destination. There's no drive. Life support is at ${life} percent. There's food for ${weeks} weeks, if you're strict.`;
    if (isAlive("elias")) {
      t += `\n\n"And there's no ship behind us," says Elias. "I've looked."`;
      if (f.elias_power === "high") t += opensOtherwise() ? ` He has the roster under his arm. The last line isn't empty now.` : ` He has a roster in his other hand, and everybody's already on it. You're at the top.`;
      else if (f.elias_power === "limited") t += opensOtherwise() ? ` The roster's folded up in your pocket. He looks at the pocket.` : ` He's been told to wait for a roster, and he's waiting.`;
    }
    if (isAlive("lena") && f.lena_authority === true) t += opensOtherwise() ? `\n\nLena has both keys on a string round her neck.` : `\n\nThe treatment list is up on the medical door. Lena has signed it, and she's cut off the line where anybody else would.`;
    if (isAlive("lena") && f.lena_authority === false) t += opensOtherwise() ? `\n\nThe bottom key is in your pocket. Lena watches your hand go in there.` : `\n\nLena has brought the treatment list, and a pen for you to sign it with.`;
    t += `\n\nThey all look the same way. ${isAlive("lena") ? `"That's us," says Lena. "What comes first, Commander?"` : `"What comes first, Commander?" somebody says.`}`;
    if (terms && terms.promise) {
      t += `\n\nYou've known what the first one was since you woke up. "Nobody else dies."`;
      if (isAlive("elias")) t += `\n\n"You can't order that," says Elias.\n\n"I just did," you say. Somebody laughs, once, through their nose. After that they're all standing a little closer to the lamp.`;
    }
    return t;
  },

  seal_or_food: () => {
    const f = state.flags, elias = isAlive("elias"), amara = isAlive("amara");
    let t = `There's one drum of feedstock left in the cold store. ${elias && amara ? `Somebody has taped a note to it, and somebody else has taped one underneath.`
      : elias || amara ? `Somebody has taped a note to it.` : `Somebody has written on the lid, in grease pencil. PASTE? it says, and under that, in a different hand, OR DECK 4?`}`;
    if (elias) t += amara
      ? `\n\nThe top one's in square capitals. AMARA IS NOT EATING. SHE SAYS SHE ATE EARLIER. IT GOES TO ${isAlive("sela") ? "SELA" : "WHOEVER IS NEAREST"}. THIS DRUM IS PASTE FOR EVERYBODY. MAKE IT INTO PASTE. E.K.`
      : `\n\nIt's in square capitals. BOARD SAYS THE DECK 4 SEAL IS FINE. I SLEEP NEXT TO IT. IT IS NOT FINE. THIS IS A PATCH. OR IT IS PASTE. E.K.`;
    if (amara) t += `\n\n${elias
      ? `The other's on the back of a seed packet. "He's sleeping on the floor by that Deck 4 seal, love, because the board says it's grand and he doesn't believe the board. If it goes, he means to shut the next door, and he'd be on the wrong side of it. There's a patch in this drum. A.`
      : `It's on the back of a seed packet. "The board says the Deck 4 seal's grand, love. I've been down and put my hand on it, and it isn't. There's a patch in this drum. A.`} P.S. ${{
        full: `The trays are nearly there. I ate earlier."`,
        minimal: `My one row says hello. I ate earlier."`,
        rebuild: `The little garden has a leaf on it. I ate earlier."`
      }[f.hydro] || `I ate earlier, so don't be looking at me."`}`;
    t += `\n\n${{
      seize: `The food that you sent Elias to collect is on the shelf behind it, counted, with a lock on. `,
      ignore: `There's a tin behind the pipes that isn't on any list. You push it farther back with your foot. `,
      vote: `The last time that it was about food, you all voted. Nobody has asked for a vote on this. `
    }[f.stores] || ``}It's ten days of food for everybody, or it's a seal that nobody would have to think about for months. ${elias && amara ? `They've each told on the other one, and left themselves out.` : `There's only the one drum.`}`;
    return t;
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
      living: `Somebody has left a cup in the observation blister. It's warm enough to sit there now. The heat was the vault's, and you moved it.`,
      future: `Nobody goes to the observation blister any more. The glass has gone white. The vault has the heat, because you gave it to them.`
    }[f.vault_priority] || `In the observation blister the walls are putting on a dawn. They've got the pink right, and there's nobody there to tell them.`} The sign on the star tracker says BACK SOON.`);
    if (isAlive("tomas") && isAlive("jiro") && !f.pair_grudge && !f.tomas_scapegoated) walk.push(`There are two people in one of the trunks, not speaking. It's Tomas and Jiro. They've started on the same seam from both ends. There's one wrench between them, and each of them would sooner use his fingers than ask.`);
    if (isAlive("elias")) walk.push(`Elias is at the last hatch, and he wants you. "Finish your round," he says. "I can wait for one more."`);
    return walk.join("\n\n");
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
    const f = state.flags;
    const trapped = [];
    if (isAlive("amara")) trapped.push("Amara Vale");
    if (isAlive("jiro")) trapped.push("Jiro Okada");
    if (isAlive("sela")) trapped.push("Sela");
    let t = `Everybody has stopped talking, and they're all looking up at the speaker. Then it does it again: two notes, and the second is lower than the first.

There's no life support on the lower habitation ring.${{
      loop: ` The loop that you gave the coolant to is still turning over. Nothing else is.`,
      medical: ` The secondary loop went before anything else did. Its coolant went to Lena, for her sterile field.`,
      split: ` The secondary loop went before anything else did. It only ever got half a tank.`
    }[f.coolant] || ``}${ringWhyText(`The panel says that it stopped eleven minutes ago. You'd all been humming.`, `There's hardly a lamp on down there. You'd had them turned off.`)} The bulkhead has bent in its frame, and it won't open for anybody. ${["There's nobody", "There's one person", "There are two people", "There are three people"][trapped.length]} on the wrong side of it${trapped.length ? `: ${inWords(trapped)}` : ``}.${ringBothInside() ? ` Amara was working. Sela had gone back down to help.` : ``}`;
    if (isAlive("mira") && f.priority === "repairs") t += `\n\nMira has the panel off already. "You had us do those seals first," she says. "It's the only reason that there's any time. I can try to cut. If it starts to run, I should see it coming."`;
    else if (isAlive("mira")) t += `\n\nMira has the panel off already. "I can vent it, and nobody on this side gets hurt," she says. "Or I try to get them out. If the cut runs, it goes on into this corridor, and it's all of us."`;
    if (f.priority === "ration") t += `\n\nThey've had two days of your short rations, the same as everybody. There's less in them to last on.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\n"Vent it," says Elias. He has a hand on the lever. "You gave me the locks. Nod, and it's done."`
      : f.elias_power === "limited" ? `\n\n"Vent it," says Elias. He has stepped back from the panel, all the way to the wall. "It has to be your order."`
        : `\n\n"Vent it," says Elias. He says it to the panel, and not to you.`;
    if (isAlive("lena") && isAlive("sela")) t += f.lena_authority === false ? `\n\nSomebody in there is knocking, quite politely. "That's Sela behind that door," says Lena. "I'd put in a request, but you'd want it by yesterday."` : `\n\nSomebody in there is knocking, quite politely. "That's Sela behind that door," says Lena. She already has her bag.${isAlive("elias") ? ` "If you say it again, Elias, you can use her name."` : ``}`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara, on the intercom: "You gave me your word about this, love. I'm still breathing. I only mention it."`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela, on the intercom: "Commander. I can hear that you are all afraid out there. You promised me something about that."`;
    if (isAlive("tomas")) t += `\n\nTomas is watching your face. Whatever he thinks, he's keeping it to himself.`;
    return `${t}\n\nThe panel gives them three minutes and fifty seconds. Then it's forty-nine.`;
  },

  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    const mask = /^mask_/.test(f.ring || ""); // after a day in medbay, the cups come after it
    let t = mask ? ringReturnText() : ``;
    if (f.crisis === "vent") {
      t += `Somebody puts the cups out in the galley, without thinking. Then they put ${vented === 1 ? `one` : numberWord(vented)} of them back. ${n ? `That leaves ${numberWord(n)}, and yours.` : `That leaves yours.`}\n\nThe air still tastes of metal.${isAlive("lena") ? ` Lena has changed the filters, and then she has changed them again. "It isn't the filters," she says.` : ``}\n\n`;
      t += ringVentedText();
      if (isAlive("tomas")) t += `Tomas is sitting on the deck in the common area, with his cross shut in his hands. Somebody has put a blanket round him. He hasn't noticed it.\n\n`;
      if (isAlive("mira")) t += `Mira has cut the wire to the intercom in the lower ring. It was still playing the last eleven seconds.\n\n`;
      if (isAlive("elias")) t += `Elias has written up the order, and the time. He doesn't say that he's sorry. He doesn't say that he isn't.\n\n`;
    } else {
      t += `Somebody has put the cups out in the galley, and gone back to count them. ${n ? `There ${n === 1 ? `is` : `are`} ${numberWord(n)}, and yours.` : `There's yours.`}\n\n`;
      if (ringReturnText()) t += mask ? `` : ringReturnText();
      else {
        if (isAlive("amara")) t += `Amara is in a chair with a blanket over her knees, and she's looking at the blanket. Somebody asks her if she wants anything. She thinks about it for so long that they go away again.\n\n`;
        if (isAlive("jiro") && isAlive("sela")) t += `Sela's asleep at last, with her head on Jiro's shoulder. He's turning the pages of a manual with the other hand, so as not to move.\n\n`;
        else if (isAlive("sela")) t += `Sela has her fist closed round her pigment stick. The cap's still on it.\n\n`;
        else if (isAlive("jiro")) t += `Jiro has one hand flat on the sealed bulkhead. People start to say something to him, and then they don't.\n\n`;
        if (isAlive("mira")) t += `Mira won't come up from engineering. That knock's still in the hull, and she says that she wants to be there if it changes.\n\n`;
        if (f.crisis === "cut" && isAlive("amara")) t += `It's a long time before Amara looks up. "Commander?" she says, as though it might not be you.\n\n`;
        if (f.crisis !== "cut") t += `Your mouth tastes of pennies, and it won't go.${isAlive("lena") ? ` Lena has listened to your chest, front and back, and then she has done it again. All she said was, "Breathe in."` : ``}\n\n`;
      }
    }
    if (n) {
      if (f.leadership === "together") t += `People keep turning up at your door. They want to know what happens now, and they ask it as if they expected to be in it.`;
      else if (f.leadership === "hard") t += `They stop what they're doing when you come in, and they don't start again until you've told them to.${isAlive("elias") ? ` "It's working," says Elias. "There are also two of them who leave food on their plates. I'm telling you both things."` : ``}`;
      else t += `People go on with their work while you're in the room, and they do it a little too well.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has found her own name on Elias's list. "It's in the wrong order," she told him. "It should go by the alphabet." She hasn't told him anything else.`
        : isAlive("elias") ? ` You'd asked Elias for names, and he'd given you some. It has got round.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `You'd asked after ${crewFirstName(fav.favored)} before you asked after anybody else. Elias had noticed. He won't have been the only one.\n\n`;
    if (!isAlive("lena")) return `${t}The charts are in a pile in medical, and the one on top isn't finished. There's nobody aboard who can tell you what the rest of it would have said.`;
    return `${t}You're in the observation blister when Lena comes in with the charts. "Fine," she says, going through them. "Fine. Not fine, but better." Then there's one left.

"This one's me," she says. "${f.lena_authority === true ? `You'd said that medical was mine, so I took my own blood, and I didn't mention it.` : f.lena_authority === false ? `You wanted to sign for the big things. You can sign this, if you like. It won't change it.` : `I left myself until the end.`} I went into the docking collar for Rourke, in that first hour, before anybody woke you. I'd have had to go back for a suit. I didn't go back."

She lines up the edge of the chart with the edge of the window. "I've got months. I haven't got years. Every time we take a chance like that one, you can take some off."`;
  },

  past_leak: () => {
    const f = state.flags;
    return `You put out your lamp, and there's still a line of light under the hatch, with two feet in it. It's Elias, with a folder held flat against his chest.

${{
      together: `"I'd have come earlier," he says. "There was always somebody with you."`,
      watch: `"You had me write down who was talking," he says. "I left something off. It's about you."`
    }[f.leadership] || `"It won't take long," he says. He doesn't come in.`}

"That seat of yours had somebody else's name on it," says Elias. "You decided something, and they stayed on the ground. I haven't shown this to anybody. They need a commander, and you're the one that there is."${{
      vent: `\n\n"Then there was the lower ring," he says. "You said that it was your order, so that everybody could hear. I've put that in here as well."`,
      cut: `\n\n"Then there was the lower ring," he says. "You spent hull on two people. I'd have left them. I read all of this again that night."`,
      self: `\n\n"Then there was the lower ring," he says. "You went in on your own legs. I've written it on the back of this. It's a lot shorter than the front."`
    }[f.crisis] || ``}

${{
      high: `"You put me in charge of whatever's dangerous on this ship," he says. "This is on the list."`,
      limited: `"You said that security was yours," he says. "Then you should have all of it."`
    }[f.elias_power] || `"You don't have to say anything," he says. "I wanted you to know where it was."`} He knocks the edges of the pages level. "It stays in my locker for as long as they're one crew. If they come apart, I'll read it out to them. Then there'd be one thing that they all agreed on."`;
  }
});

Object.assign(THIRD_LATE, {
  // scenes-137.js: after the string in the corridor has led you to her
  list_string: () => `So you take over from her foot, and you're the person. The string goes tight, and then loose. When you lean out to look, she's kneeling on the deck a long way down, painting a yellow circle on the wall. It's as big as a plate. She goes round the edge of it again, and there was nothing wrong with it the first time.

"That is number three," says Sela, when she comes back. She ticks it, and gives you the card to hold. "It came with the crate. It is a blessing, so that the ship will be all right. You walk as far as the first number says, and you stop. I suppose that the last number is for a hymn. I did not like to ask."

She winds the string round her hand, and undoes it, and does it again.

"I was only to be here for an afternoon," she says. "Then the ship left. Everybody else has a great deal to do. I have this. I am making it last." She looks up. "Do you like it, when somebody gives you a job? I do. I have been wondering if I ought to."`
});
