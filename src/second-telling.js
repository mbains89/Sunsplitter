// Sunsplitter — second-telling.js
// SUN-SECOND-TELLING-01. The scenes that every run goes through, told a second way. The two tellings take turns, so two
// runs in a row never open on the same words (flags.telling, drawn in beginFreshCampaign). An older save has no flag and
// reads the telling in the scene files. SUN-NEW-PLAYER-01: a player's first run is told this one, the plainer of the two.
//
// Only the text is here. Each scene keeps its own choices, gates, writes and image, and asks toldAgain() at the top of
// its text. The same things are true in both tellings: whoever is dead is in neither, every order that the first
// answers the second answers too, and any figure that a choice depends on is said.

function toldAgain() { return state.flags.telling === "b"; }

// The next run's telling. was: the last run's, or null when there was no last run, or one from before there were two.
function nextTelling(was) {
  return was === "b" ? "a" : "b";
}

// SUN-THIRD-RUN-01: two tellings take turns, so a third run is told what the first was. Scenes that every run meets more
// than once go by the round instead: 1, 2, 3, and then 1 again. A save from before rounds goes by its telling.
const RUN_ROUNDS = ["1", "2", "3"];
function runRound() { return Number(state.flags.round) || (toldAgain() ? 1 : 2); }
function byRound(ways) { return ways[runRound() - 1]; }
// was: the last run's round, or null; told: the last run's telling, or null.
function nextRound(was, told) {
  const last = Number(was) || (told ? (told === "b" ? 1 : 2) : 0);
  return String(last % RUN_ROUNDS.length + 1);
}

const TOLD_AGAIN = {
  wake: () => {
    const lena = isAlive("lena") && isAlive("rourke");
    let t = lena
      ? `Somebody is counting. It's a woman's voice, low and quite steady. It counts to six or seven, and there's a gap, and it starts again.

You open your eyes. You're on a cot in the medical bay, and Dr. Lena Voss is at the next one. She's counting breaths. They aren't hers. The tag on the man's jacket says ROURKE, DOCKING. He won't last the hour, and from her face she has known it for some time.`
      : `You open your eyes. You're on a cot in the medical bay, and the lamp over it is swinging a little.`;
    if (isAlive("elias")) t += `\n\nElias Kane is at the hatch with his arms folded. He's counting too. He's doing it on his fingers, and he doesn't need the other hand.`;
    t += `\n\nThere's a status board over the door. It says LAUNCH ERROR. Under that it says CONTACT YOUR SUPERVISOR.

They'll tell you that it was the cascade, and that it gave you hours, or two days at the most. Some of that is true. The rest of it is in the parts of the ship where the lights are off.

You haven't said anything yet. As soon as you do, it's an order.`;
    return t;
  },

  intro_elias: () => {
    const rourke = {
      stayed: `"You sat with Rourke," he says. "Twelve minutes. I stood outside, so nobody would come in. If you'd asked me, I'd have told you to leave him."`,
      stopped: `"You stopped her working on Rourke," he says. "That was right. You won't sleep. Both of those."`,
      tried: `"Forty-three minutes on Rourke," he says, "and now the cupboard's empty. Next time, somebody has to say no. I'd like to know who."`
    }[state.flags.rourke] || `"Rourke's dead," he says. "Docking crew. He had the key to door six. Now nobody does."`;
    return `Elias Kane is trying door handles. He does one side of the corridor and then the other. He doesn't stop when he sees you. He slows down, so that you can keep up.

${rourke}

He tries the next handle. It opens. He looks at it for a while.

"I can get people to their shifts," he says. "I can keep the guns in the locker. I can't do it by asking nicely. Not once the food gets short." He pulls the door shut, and leans on it until it clicks. "So how hard do you want this ship held, Commander? I'd rather be told than find out."`;
  },

  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira");
    let t = mira
      ? `${["stayed", "stopped", "tried"].includes(f.rourke) ? "Mira" : "Mira Solis, the drive engineer,"} is standing beside a hatch that isn't on your plan of the ship.

${{
        stayed: `"You stayed with Rourke until it was over," she says. "So I think you'd want to be told this today, and not on a better day."`,
        stopped: `"You'll stop a thing when you've seen the figures," she says. "These are the figures."`,
        tried: `"You spent all of it on Rourke," she says. "Before you spend anything else, you should see what there is."`
      }[f.rourke] || `"I'd like a second person to have seen this," she says.`}

She opens it.`
      : `There's a hatch here that isn't on your plan of the ship. It's open.`;
    t += ` It's very cold inside, and it goes back a long way. There are cylinders down both sides, from the floor to over your head, with a blue light in them. Every one has a row of codes on it, and a percentage. You walk for a minute, and you don't come to the end. Under the cylinders it's drums: soil, and seed, and fertilizer.`;
    if (mira) t += `\n\n"Embryos," says Mira. "And everything that you'd need, to have somewhere to put them. The ship was built round this room. We're in what was left over."`;
    t += `\n\nThere's a panel by the hatch. EMBRYOS VIABLE — 100%, it says. Under that there's a list with the heading CREW, and there's nothing in it.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nElias has come as far as the door, with the locker keys on his belt. "So this is what they're for," he says. "If this room goes, it was all for nothing. I'd feed it."`
      : f.elias_power === "limited" ? `\n\nElias has stopped with his toes on the sill. It's your corridor, and he's waiting to be asked. "If this room goes, it was all for nothing," he says. "I'd feed it. Your call."`
        : `\n\nElias has come as far as the door. "If this room goes, it was all for nothing," he says. "I'd feed it."`;
    if (isAlive("lena")) t += `\n\nLena hasn't looked at the cylinders. She's looking at you. ${f.lena_authority === true ? `"You gave me the ones who are breathing," she says.` : f.lena_authority === false ? `"I suppose that you'll have to approve this as well," she says.` : `"There are people out here, too," she says.`} "It's eleven degrees in the bunks."`;
    return `${t}\n\nThere isn't enough power to do both of them properly. Until today a machine has been deciding which. From now on it's you.`;
  },

  status: () => {
    const f = state.flags, terms = runTerms();
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const n = visibleLivingCrewCount();
    let t = `They've come to the corridor outside medical without being told, because that's where the light is.

You count them. It doesn't take long. There ${n === 1 ? "is" : "are"} ${["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][n]}, besides you.${isAlive("rourke") ? "" : ` There's one more behind the door, in a bag with a tag on it.`}`;
    const people = [];
    if (isAlive("lena")) people.push(`Lena Voss has her sleeves rolled up and her arms folded.`);
    if (isAlive("elias")) people.push(`Elias Kane has found the one bit of wall that you can see both ways from.`);
    if (isAlive("amara")) people.push(`Amara Vale has come straight up from hydroponics, and there's soil on her as far as the elbow.`);
    if (isAlive("sela")) people.push(`Sela is twenty, and she isn't down for any post at all. She has yellow paint on her thumb, and on the bulkhead behind her there's a yellow sun that wasn't there an hour ago.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    if (isAlive("mira")) {
      t += `\n\nMira Solis has got it all on a clipboard. She reads it out, and she doesn't look up.

"Drive, none. Auxiliary power, some. Life support, ${life} percent. ${f.vault_priority === "living" ? "That is with what you took from the vault. " : f.vault_priority === "future" ? "The vault has the rest, and I am not to touch it. " : ""}Food and water, ${weeks} weeks, if nobody enjoys it. The breach on Deck 3 is sealed${weak ? ", and it is coming open again at the edges" : ", and I would not lean on it"}. Navigation can see out of one eye. Destination." She turns the page over, in case. "There's nothing written there."`;
    } else t += `\n\nThe rest of it is on the board: no drive, life support at ${life} percent, and ${weeks} weeks of food if nobody enjoys it. Next to DESTINATION there's nothing written at all.`;
    if (isAlive("elias")) {
      t += `\n\n"Nobody's coming," says Elias. "In case anybody was going to ask."`;
      if (f.elias_power === "high") t += ` He has a work rota with him already. It starts in forty minutes.`;
      else if (f.elias_power === "limited") t += ` He hasn't drawn up a rota. He'd like it to be noticed that he hasn't.`;
    }
    if (isAlive("lena") && f.lena_authority === true) t += `\n\nThere's a list on the medical door with Lena's name at the bottom of it, and nobody else's.`;
    if (isAlive("lena") && f.lena_authority === false) t += `\n\nThere's a list on the medical door. At the bottom there's a line for you to sign on. She has used a ruler.`;
    t += `\n\nThey've run out of things to tell you, and nobody goes. ${isAlive("lena") ? `"Well?" says Lena. "What do you want done first, Commander?"` : `"What are your orders?" says somebody.`}`;
    if (terms && terms.promise) {
      t += `\n\nYou have the first one ready. "Nobody else dies."`;
      if (isAlive("elias")) t += `\n\n"That isn't an order, Commander," Elias says. "It's a wish."\n\n"Then get it done," you say. It gets half a laugh out of somebody at the back, and people stand up a little straighter.`;
    }
    return t;
  },

  seal_or_food: () => {
    const f = state.flags;
    const elias = isAlive("elias"), amara = isAlive("amara");
    let t = ``;
    if (elias && !amara) t += `Elias comes to see you about the last drum of feedstock. "It's ten days of paste, or it's a patch," he says. "A patch would hold for months. The board says that the Deck 4 seal's fine. I sleep next to it. It isn't."\n\n`;
    if (elias && amara) t += `Elias comes to see you. It's about Amara. "She isn't eating," he says. "She says she ate earlier. I've checked. She gives it to ${isAlive("sela") ? "Sela" : "whoever's nearest"}." He puts a hand on the last drum of feedstock. "That's ten days of paste. Make it into paste."\n\n`;
    if (amara) t += `${elias ? `An hour later it's Amara, and it's about Elias.` : `Amara comes to see you about the last drum of feedstock.`} "${elias ? `He's sleeping up against the Deck 4 door, love. The board says that seal's fine, and he says it isn't. If it goes, he'll hear it, and he'll shut the next door. I went and looked. The next door's on our side of him.` : `The board says the Deck 4 seal's fine, love, and it isn't.`} That drum would make a patch, and a patch would hold for months." ${{
      full: `You ask her about the food. "The trays are coming up lovely," she says.`,
      minimal: `You ask her about the food. "I've fourteen beans, love," she says. "We'll be grand."`,
      rebuild: `You ask her about the food. "It's growing," she says. "I've had words with it."`
    }[f.hydro] || `You ask her when she last ate. "Earlier," she says.`}\n\n`;
    if (!elias && !amara) t += `There's one drum of feedstock left. It would make a patch, and that would hold the Deck 4 seal for months. Or it would make paste, and that's another ten days of food.\n\n`;
    t += `${{
      seize: `The food that you had Elias take has been counted in already. `,
      ignore: `Nobody mentions what's in other people's drawers. `,
      vote: `This one isn't going to a vote. `
    }[f.stores] || ``}There's only the one drum. ${elias && amara ? `Neither of them has said a word about themselves.` : `Whatever you do with it, it stays done.`}`;
    return t;
  },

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
    let t = `The alarm is a small, polite sound, like a kettle in somebody else's kitchen. There must have been a meeting about it, once.

Life support has stopped on the lower habitation ring.${{
      loop: ` The loop that you gave the coolant to is still running. It's the only thing down there that is.`,
      medical: ` The secondary loop was the first thing to go. The coolant for it is in Lena's sterile field.`,
      split: ` The secondary loop was the first thing to go. It had half a tank.`
    }[f.coolant] || ``} The bulkhead has warped and the door won't move. ${count} ${trapped.length === 1 ? "is" : "are"} behind it${trapped.length ? `: ${trapped.length > 1 ? `${trapped.slice(0, -1).join(", ")} and ${trapped.at(-1)}` : trapped[0]}` : ``}. You can see the CO₂ going up on the panel, a tenth at a time.`;
    if (isAlive("mira") && f.priority === "repairs") t += `\n\nMira has her boots on the wrong feet. "We did those seals first," she says. "So there are minutes that there wouldn't have been. I can try to cut. If it gets away from me, it'll get away more slowly."`;
    else if (isAlive("mira")) t += `\n\nMira has her boots on the wrong feet. "I can let the air out of that section, and the rest of the ship is safe," she says. "Or I can cut. If the cut runs, it takes the next section with it, and then it isn't only ${trapped.length === 1 ? "one person" : "them"}."`;
    if (f.priority === "ration") t += `\n\nYou've had that ring on half rations for two days. They have less in them than they ought to.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\n"Vent it," says Elias. "I can have it sealed before you've finished nodding."`
      : f.elias_power === "limited" ? `\n\n"Vent it," says Elias. He has put both hands in his pockets, so that you can see where they are. "When you say, Commander."`
        : `\n\n"Vent it," says Elias. "Now."`;
    if (isAlive("lena") && isAlive("sela")) t += f.lena_authority === false ? `\n\n"Sela's down there," says Lena. "Shall I fetch you a form?"` : `\n\n"Sela's down there," says Lena. She doesn't say it loudly.`;
    if (isAlive("amara") && state.promises.amara === "made") t += `\n\nAmara, on the intercom, dry even now: "I'm not calling anything in, love. Both books are open at this page. Write in the one you meant."`;
    if (isAlive("sela") && state.promises.sela === "made") t += `\n\nSela, on the intercom, each word complete: "Commander. The fear on your side of the bulkhead has found its nearest shape. Your sentence is still with the seeds."`;
    if (isAlive("tomas")) t += `\n\nTomas doesn't say anything. He's looking at you.`;
    return `${t}\n\nThe panel has worked out how long they've got, and it has put up a clock. It says 3:50.`;
  },

  past_leak: () => {
    const f = state.flags;
    return `There's a chair outside your cabin that wasn't there this morning. Elias is on it, with a folder on his knee.

${{
      together: `He has waited until everybody has gone to bed. It takes longer than it used to, now that they like each other.`,
      watch: `"You asked me for a list once," he says. "This wasn't on it. It should have been."`
    }[f.leadership] || `He stands up when he sees you. He always does.`}

"I know how you got your place," he says. "There were people who should have had it. They're on the ground, because of something you decided. It's all in here." He doesn't open it. "I've kept it quiet. A ship with a bad commander is better off than a ship with none."${{
      vent: `\n\nHe thinks about that. "You gave the order for the lower ring yourself," he says. "You didn't look for somebody to hide behind. I noticed."`,
      cut: `\n\nHe thinks about that. "I nearly said it at the lower ring," he says. "You were spending hull on people I'd written off. I kept it quiet then, too."`,
      self: `\n\nHe thinks about that. "You went into the lower ring on your stomach," he says. "I was on the other bar. So that goes on the other side of the page. It doesn't come out even."`
    }[f.crisis] || ``}

${{
      high: `"You made me security," he says. "So I'm telling you what I've got. That's the job."`,
      limited: `"You kept security for yourself," he says. "You ought to know there's a piece of it you haven't got."`
    }[f.elias_power] || `"I don't want a confession," he says. "I didn't want you to hear about it from somebody else."`} He puts the folder under his arm. "While this crew holds together, it stays shut. If it stops, I'll open it, and I'll use it. They'd pull together against you. That's still together."`;
  },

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

"It's a person," says Mira. "It isn't the vault, and it isn't an echo of us. I checked for us first. The numbers are a position, and there's nothing there on any chart that I have."

She takes the headset back.

"${f.planet === "committed" ? "You gave us a course. Going to look means coming off it, and it" : "Going to look"} costs fuel, and days, and we wouldn't get them back. If we don't go, then we heard it, and we didn't go. It could be somebody who needs help. It could be somebody who's looking for us. I have no percentage for that."`;
    return `The receiver has found something, and there's nobody on watch to tell. It's a voice, or it was one once. It says a few letters and a position, and then it says them again. There's nothing at that position on any chart you've got.

The board has worked out what it would cost to go and look: fuel, and days, and you wouldn't get them back. It has no figure for what it costs not to.`;
  },

  vault_voice: () => {
    const f = state.flags, vented = f.crisis === "vent" && !isAlive("amara") && !isAlive("sela");
    let t = `You hear it from the end of the corridor, and you take it for a child.

It's coming from the panel by the vault hatch. It's reading the mission briefing, a bit here and a bit there, in a small clear voice. In between, without any change at all, it reads out names. It has everybody who has died. ${vented
      ? `It finishes with Marcus Rourke, Amara Vale and Sela.${f.ring === "fault" ? ` After the last two it gives a cause. ORDERED, it says. That isn't what you've got in the log.` : ``} Nobody has told it about them.`
      : `It finishes with Marcus Rourke. Nobody has told it about him.`}${["berthed", "stripped", "answered"].includes(f.tug)
      ? ` Then it takes a breath, or it leaves a gap that's the right length for one, and it reads the two off the tug, with their berths. Nobody has told it about those, either.` : ``}`;
    const why = { living: `You took its power away. It thinks that must mean we have arrived.`, future: `You kept its power on when you turned down everything else. So it stayed up.` }[f.vault_priority]
      || `The power dipped, and it woke up, and it thinks that we have arrived.`;
    if (isAlive("mira")) t += `\n\nMira is in front of it with her arms folded. "It's a speaker and a list," she says. "Somebody was going to stand here, when we got there, and it was going to tell them how everything was. ${why} It isn't alive. It's doing as it was told, for people who aren't coming. I find that I mind that more."`;
    else t += `\n\nIt's a speaker and a list. Somebody was going to stand here, when the ship got there, and it was going to tell them how everything was. It isn't alive. It's only doing as it was told.`;
    if (isAlive("tomas")) t += `\n\nTomas is on the floor with his back against the hatch. He has been coming down here every night. He asks you not to tell anybody.`;
    if (isAlive("mira") || isAlive("tomas")) {
      const say = isAlive("mira") ? "Mira" : "Tomas";
      t += `\n\n"People have started to come down here," says ${say}.`;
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

  vault_sacrifice: () => {
    const f = state.flags, hat = f.vault_sacrifice;
    if (hat === "living") return `The heating comes back on in the ring. In the vault the number goes down, and it stops, and it won't be going up again. For the first time in weeks it's warm enough to take your coat off. Nobody does.`;
    if (hat === "future") return `The vault comes back up, and the number holds. In the ring the pipes tick for a while as they cool, and then they stop ticking. People go and get their other blankets.`;
    if (hat === "split") return `You give half to each. Both of the numbers go down, and both of them stop, a little lower than you could have stood if there'd been only one.`;
    const pri = f.vault_priority || "both";
    let t = `The power goes in the vault and in the habitation ring at the same moment. Half of it comes back, and it doesn't know where to go.

${isAlive("mira") ? `Mira has a hand on each breaker. "One," she says. "I can bring one of them back all the way. The other one will be hurt, and it won't get better."` : `The board can bring one of them back all the way. The other one will be hurt, and it won't get better.`}`;
    if (f.embryo_ceiling === "lowered") t += `\n\nThe vault was already losing. You signed for that, a while ago. Whatever goes now comes off the smaller number.`;
    t += pri === "future" ? `\n\nYou've said from the start that this was for the ones in the vault.${isAlive("elias") ? ` Elias is watching, to see whether it was only something you said.` : ``}`
      : pri === "living" ? `\n\nYou've said from the start that the living come first. There's a screen next to your head, and it's still counting the others.`
        : `\n\nYou've kept them both going until now. It was a good trick, and it's over.`;
    if (isAlive("elias")) t += `\n\n"The vault," says Elias. "${f.elias_power === "high" ? "You had me keep this ship quiet. That's what it was quiet for. " : ""}If that goes, nobody died for anything."`;
    if (isAlive("jiro")) t += `\n\n"The ship was for them," says Jiro. "We were put in to look after it. I've seen the paperwork."`;
    if (isAlive("lena")) t += `\n\n"${{
      vent: "I've had one section with nobody left in it to treat. I don't want another",
      cut: "You cut a wall open for some of these people. They're standing behind you",
      self: "You've still got the cough from going in after some of these people. They're standing behind you"
    }[f.crisis] || "I've got patients, and you've got a percentage"}," says Lena. "I can't put a dressing on a number."`;
    if (isAlive("tomas")) t += `\n\n"It'll have to be carried, whichever it is," says Tomas, "and I'll take an end of it, but you've got to be the one who picks it up."`;
    if (isAlive("amara")) t += `\n\n"${{
      minimal: "There's the one row, love, and it's alive",
      rebuild: "It's an ugly little garden, love, and it's alive"
    }[f.hydro] || "I've trays down there, love, and they're alive"}," says Amara. "They breathe out so that you can breathe in. Put that up on your screen."`;
    if (isAlive("sela")) t += `\n\nSela has taped a yellow circle over the vault hatch. She doesn't say which side of it she means.`;
    if (isAlive("mira")) t += `\n\n"${{
      cut: "I've already turned down everything that turns down. ",
      burn: "There are no capacitors to burn this time. ",
      risk: "I looked for a third way. I looked for longer than I should have. "
    }[f.power] || ""}Say which," says Mira.`;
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

  // SUN-SECOND-TELLING-02: found by the paint, where the first telling has the speaker wake you.
  names_up: () => {
    const f = state.flags;
    let t = `There's a drip of yellow paint on the deck outside your door. It's still wet. There's another one farther along. You follow them in your socks.

You go past a yellow circle on the wall, and another one, and another. You stop counting at sixty. The speakers over your head are all talking, very low. "Grew tomatoes in a boot," says Vess's voice. "Cheated at cards. Cried at every launch and said it was dust."\n\n`;
    if (f.dawn_end) t += `You know this list. When you heard it before, you had your hand on a cold lever, and there were only two of you.\n\n`;
    t += `You catch up with them beyond the bend in the spine. Vess has the handset, on a very long wire. Sela is on her knees with the brush. Neither of them stops.

"I had thought that it would be a small thing," says Sela. "I did not ask how many people there had been."

"I told her how many," says Vess.

"She told me. I had not understood that it would be one at a time."

There's a requisition taped to the wall, for one handset, some power from the relay, and all the yellow. There's room on it for one signature, and there are two. Under PURPOSE it says CREW.

"I've only ever done it alone," says Vess. "I thought it'd go quicker with help. It's going a lot slower." She puts her hand over the handset. "I don't mind."${pressHandsLine()}`;
    t += livesOwnCircle(); // SUN-EMPTY-PLACE-01
    if (state.romance.sela && state.romance.vess) t += `\n\n"We have also discussed you," says Sela. "It took most of a deck."\n\n"There was a diagram," says Vess.`;
    return t + (["measured", "carried", "waited"].includes(f.dawn_door)
      ? `\n\nThen there's only one to go. Vess takes her hand away. "My mother," says every speaker on the ship. "Stand up straight." Sela gets up off her knees to paint that one, and puts it at eye level.`
      : `\n\nThen there's only one to go. Vess takes her hand away. "My mother," says every speaker on the ship, and after that they only hum. Sela doesn't turn round. She wets the brush again, and holds it, and gives her as long as it takes.`);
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
      : `\n\n"Or we stay in," says Mira. "One of the aft frames has started to tick. It's a very regular tick. I'd like it to stop."`;
    else if (isAlive("mira")) t += `\n\n"Or we stay in," says Mira, "and I use it to take the weight off the aft frames. I've been listening to them all week."`;
    return t;
  },

  act3_reckoning_pattern: () => {
    const f = state.flags, entry = act3ReckoningAllusionsOnEntry;
    let t;
    if (isAlive("mira")) {
      t = `${{
        chase: `${f.tug === "shut" ? `The last thing that kept repeating itself was a tug, and there was nobody alive in it.`
          : f.tug ? `The last thing that kept repeating itself was two people asking for their berths, and you were four days late for them.`
            : `The last thing that kept repeating itself turned out to be nobody.`} So Mira has checked this one nine times.`,
        ignore: `You logged the last thing that kept repeating itself, and you flew on. So Mira has brought you this one on paper, and she stands there until you've read it.`,
        study: `You once gave Mira three hours of power to listen to the dark with, and she got into the habit.`
      }[f.signal] || `Mira hasn't sat down. That's how you know.`}

She taps it out for you on the edge of the console. Four taps, and a rest, and four taps.

"That's the ring," she says. "It's been nudging itself, a very little, every six hours, for nineteen days. I put it down as a bad sensor. A bad sensor isn't punctual. That's somebody's hand, and it's coming from the blister."`;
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

  act3_reckoning_heading: () => {
    const f = state.flags;
    let t = `You can reach the blister once. It's on the end of a piece of the spine that has folded, and you couldn't get back to it if you missed.

It takes a burn to get there, and the fuel for the burn is the fuel that you've been saving for the other end. That's what you were going to stop with. If you have it, you can arrive the way that anybody arrives. If you don't, there's one line in, and it's about as wide as a door.

You have to say so now, out loud, and have it written down. That's before anybody has seen a single one of Jiro's numbers. ${f.planet === "committed" ? `You told these people that they'd walk on that planet. This is what you were going to do it with.` : `He may well have a number that says you shouldn't have come.`}`;
    if (isAlive("mira")) t += `\n\n"I want forty minutes," says Mira. "What I have from the blister is eleven days old, and I've never checked it. In forty minutes I can tell you how wrong it is. If we go now, it'll be wrong by some amount, and I won't know the amount." She looks quite ill at the idea.`;
    if (isAlive("elias")) t += f.tether_rushed ? `\n\n"We went in fast for the last one, and we bent something," says Elias. "I'd still go fast. He's on his own air, and we can't see the gauge."`
      : f.water_vented ? `\n\n"Last time, we had the clock," says Elias. "Nine hours. This time he's got it, and he can't tell us what it says. I'd go now."`
        : leftBehind("tomas") ? `\n\n"We let the last one go," says Elias. "I'm not bringing it up. This one's on his own air, and we can't see the gauge. That's all I'm saying."`
          : `\n\n"He's on his own air," says Elias. "We can't see the gauge. I'd go now."`;
    if (isAlive("tomas") && state.recovered.tomas) t += f.trays_dead
      ? `\n\nTomas stands up to say it. "Commander, you've lost one garden already getting a man home, and I can't very well complain, because I was the man. But that fuel is how we get down. If we get there and we can't stop, there'll be good ground going past the window, and all of us looking at it, and I'd like it written down that somebody said so."`
      : `\n\nTomas stands up to say it. "I'd like this written down, Commander. That fuel is how we get down. You mean to spend it on one man who can read the stars, and I'd want to go and get him too, but if we get there and we can't stop, there'll be good ground going past the window, and all of us looking at it, and him as well."`;
    return t;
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

  act3_lethal_elias_order: () => {
    const f = state.flags;
    let t = (state.promises.elias === "kept" || state.promises.elias === "broken") ? `The ship is not finished with Deck 4.\n\n` : ``;
    t += {
      proper_seal: `The Deck 4 seal is fine. You paid for it, and it's holding. It's the wall next to it.

The frame has folded in round Station B-four, and the door there has jammed with a gap at the top that you could put your hand through. The board says that it's CLOSED. You can hear the air going.`,
      open_wound: `Deck 4 goes where everybody knew that it would. There's a line of frost along the seam, as straight as if somebody had ruled it, and then the plate starts to lean. The board says that Station B-four is CLOSED. You can hear the air going.`
    }[f.ship_memory] || `The patch on Deck 4 lets go one bolt at a time. You can hear them from the ladder, like somebody dropping spoons. The board says that Station B-four is CLOSED. You can hear the air going, too.`;
    t += `\n\nElias has got there first. He has his hand flat on the door.

"It isn't," he says. "I can feel it. Six minutes, and it's in the bunks."

There are three ways to shut it. The last of the good sealant would do it, from this side. You could blow the brace off the outside of the hull, and it would drop shut, and the ship would never be as strong again. Or somebody could go in and lean on the lever until it was over. That takes longer than there's air in the station suit.

"Nobody goes in after," says Elias. "Not until the gauge is flat. Whoever it is. I want that understood first."`;
    return t + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias");
  },

  act3_lethal_mira_board: () => {
    const f = state.flags;
    let t = state.promises.mira === "kept" ? `It's all yours now, and so is the next thing that breaks.\n\n` : state.promises.mira === "broken" ? `The hull fails eleven percent less often now. That isn't the same as never.\n\n` : ``;
    t += `First it's a shudder in the deck. Then it's a beat. Then it's in your teeth.

Two pumps in the drive loop have started to push against each other, and the heat has nowhere to go. There's a switch between them. The board says that it's OPEN, and it isn't.${{
      loop: ` You gave Mira the tank for this loop, once. It bought her three weeks, and she used every day of them.`,
      medical: ` The tank that would have cooled it went on Mira's arm. She has ten fingers.`,
      split: ` Half a tank would have lasted until about now. It lasted until yesterday.`
    }[f.coolant] || (f.coolant ? `` : ` There was never a tank to spare for it. There's only the reserve.`)}

"It has welded," says Mira. She's following the trace with one finger, like a line in a book. "${{
      burn: "The capacitors would have kicked it open, and we burned the capacitors. ",
      risk: "It's been carrying my cross-tie, and it didn't complain. "
    }[f.power] || ""}We have twelve minutes. Then the heat gets to the wall, and there is nothing on the other side of the wall."

She gives you the ways out in order. You can flood the bay with the sealed reserve, and that would break the weld. You can cut the transfer collar and let the loop go overboard, with a piece of the drive that you'll never see again. Or somebody can go in, and shut the door behind them, and stand at the phase board, and bring the two pumps together by hand.

"That's the repair," she says. "The other two are only stopping it. It can be done before the wall goes. It can't be done before the suit does."`;
    t += state.romance.mira && state.pursuit.mira
      ? `\n\nShe takes the command key off over her head. She puts it in your hand, and she shuts your fingers on it.

"I'm going in," she says. "You can stop me with the reserve, or you can stop me with the collar. Those are the ways to stop me. The other thing isn't one of them."`
      : `\n\n"It has to be me," she says. "I'm not being brave. Nobody else knows which of the two pumps is lying. But it has to be your order."`;
    if (hasMark("mira", "drive_first")) t += `\n\n"You told me that the ship comes first," she says. "It's still written up on the board. I'd like to hear you read it out."`;
    else if (hasMark("mira", "people_first")) t += `\n\n"You told me that the people come first," she says. "I'm one. I'm also the spare part. I've been trying to work out which line to put it on."`;
    return t + livesBoardLine() + roomsWayLine("mira");
  },

  // SUN-SECOND-TELLING-03: ten more, the longest that nearly every run still met in the same words.
  intro_lena: () => {
    const rourke = state.flags.rourke;
    return `There is a queue of one outside medbay, and it's you.

Dr. Lena Voss is at the sink. ${{
      stayed: `Rourke is behind her, zipped up, with a tag on. She has filled in all the boxes on it, and then she has written "not alone" in the margin, where there isn't a box.`,
      stopped: `Rourke is behind her, zipped up, with a tag on. There's only one box for the cause, and she has divided it in two with a ruler, and your name is in the bottom half.`,
      tried: `Rourke is behind her, zipped up, with a tag on. She has stacked the empties on a tray next to him. She hasn't thrown them out. She has counted them.`,
      ignored: `Rourke is behind her, zipped up, with a tag on. He died in the middle of your question. She has written down which one.`
    }[rourke] || `Rourke is behind her, zipped up, with a tag on.`} The water is rationed, so she turns it off while she does the soap.

"Stock," she says. "Antibiotics for two people, if they're bad and they don't both start on a Monday. One surgical kit. Nothing to put anybody under with, so I'd have to be quick, and you'd have to hold them. If another seal goes, the CO₂ beats me. I can do headaches. I can't do air."

She looks at the racks where people are meant to lie down and get better. There's nobody in them.${{
      stayed: ` "Twelve minutes, you gave him," she says. "Most people find they're needed somewhere."`,
      stopped: ` "I did what you told me," she says. "It's written down that you told me."`,
      tried: ` "I spent it all on him," she says. "I'd like that not to be a mistake."`
    }[rourke] || ``}

"I'll keep everybody going for as long as there's a ship to do it in," says Lena. "Don't ask me for a better one than that. I haven't got it."`;
  },

  crew_walk: () => {
    const f = state.flags;
    const walk = [`You've no reason to be anywhere for an hour, so you go everywhere. It makes people nervous. Two of them tidy something as you come in.`];
    walk.push({
      ration: `Your ration notice is still up in the berths. Somebody has corrected the spelling. The rest of the page has been left alone, which is worse.`,
      planet: `There's a sweepstake about the planet on the back of a berth door. You can bet on the color. So far everyone has said brown.`
    }[f.priority] || `Somebody in the berths has hung a house key where they can see it from the pillow. It has a tag on it that says SPARE.`);
    if (isAlive("mira")) walk.push(`Mira has gone to sleep sitting up. ${{
      repairs: `There's sealant on her hands, and it has set, so she's going to have trouble with the cup.`,
      ration: `There's half a ration bar in front of her with a time written on it, and the time hasn't come yet.`,
      planet: `Her cheek is on a burn calculation. It doesn't close, and now it has a wet patch.`
    }[f.priority] || `The cup in front of her is full, and it has a skin on it.`} Her other hand is on the override, in case. There's a drive fault blinking on the panel, and it's turning her ear orange, and she hasn't mentioned it to anybody.`);
    if (isAlive("amara")) walk.push(`${{
      full: `Amara has salt up to the elbows from the nutrient tanks. She has sat down in the common area for one minute, and that was a while ago.`,
      minimal: `Amara has her back to the wall that hydroponics is behind. She has let her tea go cold so that she has a reason to stay sitting there.`,
      rebuild: `Amara has a crate of old couplings on the common table. She holds each one up to her eye, and says "no, love," and puts it down.`
    }[f.hydro] || `Amara is in the common area, blowing on a cup that went cold an hour ago.`} She has the boarding list under it. There are two people on it who haven't answered since the breach, and she has not written anything next to them.`);
    walk.push(`${{
      living: `Somebody has left a cardigan in the observation blister, because it's warm enough now to take one off. That was the vault's power, until you moved it.`,
      future: `There's frost on the inside of the observation blister. All that heat is in the vault, where you sent it.`
    }[f.vault_priority] || `The lights in the observation blister think it's seven in the morning. They're doing pink, for rows of seats with nobody in them.`} Someone has put a cloth over the star tracker, the way you would with a parrot.`);
    if (isAlive("tomas") && isAlive("jiro") && !f.pair_grudge && !f.tomas_scapegoated) walk.push(`There are two pairs of boots sticking out of a trunk hatch. They're Tomas's and Jiro's. There's one seam in there, and one wrench, and a great deal of politeness.`);
    if (isAlive("elias")) walk.push(`Elias has been one corridor behind you since you started. He's waiting for you to finish. You could look in on somebody first.`);
    return walk.join("\n\n");
  },

  offshift_open: () => {
    const trays = state.flags.trays_dead;
    let t = `Nothing is on fire. You check, and then you check the thing that tells you. The board gives you an hour, and it doesn't say what for.\n\nIt turns out that people have been waiting for you to have one.\n\n`;
    if (eligLena()) t += `The medbay channel opens. "You're overdue," says Lena. "Medbay. An hour. You don't need to bring anything, and you don't need to be ill." It closes again before you can say that you're not.\n\n`;
    if (eligElias()) t += `Somebody knocks on your hatch, and waits exactly as long as a person should, and knocks once more. There's only one person aboard who would time it.\n\n`;
    if (eligMira()) t += `Mira has sent you an appointment. It's for junction seventeen, on deck two. It's for nine minutes. Under PURPOSE she has put a dash.\n\n`;
    if (eligTomas()) t += trays ? `Tomas has the grow deck channel. "It's paste again," he says. "I've put it in the good bowl. It isn't fooled. Come and be rude about it with me."\n\n`
      : `Tomas has the grow deck channel. "Something came up," he says, and then, "No, no. Out of the soil. Come and eat it before I give it a name."\n\n`;
    if (eligAmara()) t += `Amara hasn't said anything. But there's a lamp on in hydroponics, and it's long past when she turns it off, and you can see it from the ladder. She knows that you can see it from the ladder.\n\n`;
    if (eligJiro()) t += `Jiro calls from observation. "I have some figures," he says. "I've put out a chair. I'd draw no conclusion from the chair."\n\n`;
    if (eligSela()) t += `There's a note under your hatch, folded twice. "At yellow I will do what I do at yellow. I would like you to be there. I have not asked anybody this before, and I do not know how long one waits for the answer." It's signed, in full.\n\n`;
    if (eligVess()) t += `There's a ping from the relay bay. It's in log format. "One item, held for Commander. Not urgent. Repeat, not urgent," it says. That's the third time she has sent it.\n\n`;
    return t + (lateHourToCome() ? `You can only be in one place first. Somebody is going to wait up.` : `You can be in one place.`);
  },

  // SUN-SELA-ARC-01: what all the tellings share is sunPayoffText, in src/scenes-28.js.
  sun_payoff: () => {
    const others = livesOthers("sela").length;
    return sunPayoffText({
      wall: `There's writing on the wall by the laundry, next to number nine. It's in pencil${others > 2 ? `, and it's in three different hands` : others > 1 ? `, and it's in two different hands` : ``}.

HOW LONG WOULD IT TAKE, it says.${others > 1 ? `

TEN MINUTES.` : ``}${others > 2 ? `

I MEASURED IT. IT'S EIGHT.` : ``}

Under that there's a bright line in the paint, about as long as your finger, and it goes down into the metal. Somebody has washed the bread knife, and not very well. The end of it's still yellow.`,
      sela: `"None of that is my writing," says Sela. "I would have said. I think that they only wanted to know that it was there." She rubs at the line with her thumb. "It is a cold ship. I have thought about it myself."`,
      kept: `"You stood up at the petition," she says. "I was very glad of it. But I had my back to a wall that time, and now it is the wall."`,
      broken: `"There was a page about me, and you left it up," she says. "This is only a wall. I do not know if that makes it easier for you."`,
      count: `She has been round them all this morning, with the card. "It is because there are only twenty-three," says Sela. "They were made to be found. If there were four hundred I could not find them myself."`,
      spine: `She has been round them all this morning, with the card. "The ones along the spine are Dawnbreak's, and they are in a row," says Sela. "So anybody can see which twenty-three are not. If there were four hundred of those I could not find them myself."`,
      jiro: `"If you painted them out you'd get twenty-three gray patches," says Jiro. "I'd find those in the dark. I'm only saying what I'd do."`,
      elias: { fetched: `Elias is there too, with a roller and a tin of gray.`, stays: `"Not the one at the end of the corridor," he says. "That one's looked after. I'll do the others, if you say so."`,
        bound: `"It's the regulation color," he says. He has put the tin down a good way behind him.`, rest: `"Can't cut what you can't find," he says.` },
      close: visibleLivingCrewCount() <= 4 ? `Nobody else has come. It's up to the ones who are here, and one of them has a pencil.` : `There are a few other people standing about who say that they were just passing. Nobody has looked at the writing. They've all been careful to say so.`
    });
  },

  tomas_break: () => {
    const f = state.flags;
    let t = `Tomas has washed the same bowl three times. You've been in the galley long enough to count. When he turns round, his face isn't the one that he brings to supper.\n\n`;
    t += {
      future: `"You'd settled it for the vault before I ever got here," he says. His voice cracks on it, and he lets it. "So I went round the ring, to see who it was settled on. They've no lights at the far end. I know their names. I said good night to them, one by one, in the dark. It took a while."`,
      living: `"You picked us," he says. His voice cracks on it, and he lets it. "I looked at the vault board, after. It used to be a bigger number. There's people here who'll never say thank you for it, and I went to say it myself, and I couldn't. I don't know what that makes me."`
    }[f.vault_sacrifice] || `"They tell me things," he says. His voice cracks on it, and he lets it. "The ones who are dying, and the ones who did it, and the ones who'd just like to be let off. I say the right thing. I've a cupboard of it. I went to the cupboard this morning, and I could see the back."`;
    t += `\n\n`;
    const table = diedAtTomasTable(), names = whatRemainsJoinNames(table);
    if (f.crisis === "vent") t += `There are more bowls out than there are people. "That's Amara's, and that's Sela's," he says. "I never sat down with either of them.${table.length ? ` I did with ${names}. I put ${table.length > 1 ? "those" : "that one"} out last.` : ``} It's only a bowl. You'd be amazed what you can hold up with a bowl."\n\n`;
    else if (table.length) t += `There are more bowls out than there are people. "${table.length > 1 ? `Those are for ${names}` : `That's for ${names}`}," he says. "Same ${table.length > 1 ? "places" : "place"} as always. It's only a bowl. You'd be amazed what you can hold up with a bowl."\n\n`;
    return t + `He dries his hands, one finger at a time.

"I can't go on telling them that it's free," says Tomas. "Being kind. You'll want me to, and I'll do it, and then one day I'll come apart in the middle of a sentence. I'd rather that you'd heard it from me. And the next time you shut a door on somebody, don't tell me it's settled. Tell me who paid."`;
  },

  warmth_meal: () => {
    const f = state.flags;
    let t = ``;
    if (!f.trays_dead) {
      const dead = (state.dead || []).filter(who => who !== "rourke").map(who => (crew[who] && crew[who].name) || who);
      const cut = f.said_tomas === "annex"; // SUN-WHOLE-RUN-02: everything green in the annex went with it, so this was picked that morning
      t += `It's a salad. It's about two mouthfuls each, and Tomas has been guarding it since noon.${cut ? ` He'd picked it that morning, and it was in a bowl in the galley when the annex went.` : ``} There's hot food as well, and nobody looks at it.\n\nHe serves himself last. Then he takes a spoonful of his own over to ${cut ? `the one pot that he's got left` : `the trays`}, and digs it in. "That's rent," he says.${dead.length ? ` Then, quite quietly, to the soil: "${dead.join(". ")}."` : ``}\n\n`;
    } else {
      const gone = deadSinceTether();
      t += `It's paste. Tomas has laid the table for it, among the dead trays, with a cloth. "If we stop eating in here, it's a cupboard," he says.${gone.length ? ` There's a gap on the bench where ${whatRemainsJoinNames(gone)} would be. People have sat closer together on both sides of it so as to leave it alone.` : ``}\n\n`;
    }
    if (isAlive("lena")) t += `Lena takes her pills with it, at eighteen minutes past, by her watch. "It isn't a race," she says, with her mouth full, to everyone. "Chew."\n\n`;
    if (isAlive("elias")) t += `Elias has the end of the bench, by the hatch, with one leg over it, in case. He holds his bowl out again without a word. Tomas looks as if he has been given a medal.\n\n${livesMealLine()}`;
    if (isAlive("mira")) t += `"It's forty percent better than the paste," says Mira. "I measured. It also tastes of something, and I can't measure that." She looks at the pot until somebody passes it to her. It takes three goes for her to be done.\n\n`;
    if (isAlive("jiro")) t += f.trays_dead ? `"I'd like it noted that this isn't in season," says Jiro. "Strictly, it has never been in one."\n\n` : `"This was a seed," says Jiro. He holds a leaf up to the lamp. "It has taken exactly as long as it takes. I'd forgotten that anything did."\n\n`;
    if (isAlive("amara")) t += `Amara sees who hasn't got anything to drink, and it's always whoever did the pouring. She does theirs.${["table", "both"].includes(f.amara_rows) && !f.trays_dead ? ` "The pepper's four flowers," she says. "So that's dinner for four bees, if we'd bees."` : ``}\n\n`;
    if (isAlive("sela")) t += `Sela asks if she may say something first, although everybody has started. It's a number. It's how many of you there are. She looks at each person as she gets to them, so that they know they've been counted.\n\n`;
    if (isAlive("vess")) t += `Vess has left the headset in the relay bay. She keeps putting a hand up to where it goes. "Nothing's on," she says. "I checked. It's just this." She seems to think that it's a good program.`;
    return t.trim();
  },

  bond_elias: () => `Elias has put two cups out in the common area. One of them is where he sits. The other one is where you'd have to sit, if you sat.

There's a bulb of something next to them with a wax seal on it, and a customs stamp, and no label. "I confiscated it," he says. "In dock. I was going to do the paperwork."

He breaks the seal and pours. He's very exact about it. He bends down to see that they're level.

"That was Rourke's seat," he says. "After a docking run he'd sit there and tell me that the ship was going to outlive the lot of us. He'd bang the table when he said it." He looks at the table. "He got as far as himself."

He doesn't say anything after that. He isn't waiting for you to, either. The fans go round. It's the first time today that nobody has wanted a decision.`,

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

  aftermath_seal: () => `You find Elias at a hatch that passed its inspection this morning. He signed for it. He has the wheel in both hands, and he's leaning.

"Ninety seconds," he says, as if you'd asked him the time. "That's what they gave me, on the pad. I shut it with ten still on the clock."

He gets another quarter turn out of it. There was never a quarter turn in it.

"It had a window," says Elias. "They'd come right up to the glass. Four of them, I knew. The rest I'd only have known to nod to." He lets go of the wheel, and looks at his hands, and takes hold of it again. "That's all there is. I don't have a second page."`,

  prom_make_tomas: () => {
    let t = `Tomas is taking out every other sprout, so that the ones in between have room. He doesn't throw them away. He says sorry to them, and puts them in a tin, for his supper.

"I did this one with a pencil," he says. "Out there, in the annex, every morning. So much for the vault. So much for me. You'll have noticed that I'm here." He nips off another one. "A third of the seed isn't. I didn't fall over and find it had happened. I decided it. I was hungry, and I decided it."`;
    if (state.flags.manifest_lie) t += `\n\n"And you wrote down that the breach got it," he says. "So there's two of us in that sum now. I'm not asking the Commander, then. I'm asking whoever it was that picked up the pen."`;
    return t + `\n\nHe puts the lid on the tin, and puts the tin where he can look at it instead of at you. "It'll come round again," says Tomas. "It'll have faces on. I'd like to know which way you'd go, while it's only sprouts."`;
  },

  // SUN-OPEN-PATHS-01
  act3_crisis_declare: () => {
    const sac = state.flags.vault_sacrifice;
    let t = `You're halfway through your supper when both of the lights come on. They're next to each other on the board, and you've never seen them lit together. Somebody had put a mug in front of the second one.\n\n`;
    t += `AIR LOOP, says the first. There's a film growing in the scrubber trunks, and every filter that you give it, it eats. VAULT HEAT, says the second. The spine that cools it can't take any more, and the hatch is warmer than it was at breakfast.\n\n`;
    if (sac === "living") t += `You gave the vault's power to the corridors, at the fault, and it's been making do since then. This is what making do looks like.\n\n`;
    else if (sac === "future") t += `You gave the corridors' power to the vault, at the fault, and the scrubbers have been making do since then. This is what making do looks like.\n\n`;
    else t += `Each of them got half of what it needed, at the fault, and has been making do since then. This is what making do looks like.\n\n`;
    t += isAlive("mira") ? `"I have a pump," says Mira. "One. It fits both. I wish that it didn't." She has written AIR on one side of it and VAULT on the other, in chalk. "Tell me which one to cross out. The other gets mended, and the one that I cross out gets us, with our sleeves rolled up."\n\n`
      : `There's a spare pump in engineering, in its box. There's one. It fits both. One of them will get mended, and the other one will get all of you, with your sleeves rolled up.\n\n`;
    if (isAlive("lena") && isAlive("jiro")) t += `"I'd like it noted that I'm breathing," says Lena.\n\n"I'd like it noted that they aren't yet," says Jiro. "They were going to."\n\n`;
    else if (isAlive("lena")) t += `"I'd like it noted that I'm breathing," says Lena.\n\n`;
    else if (isAlive("jiro")) t += `"One of those has a hundred and forty thousand people behind it," says Jiro, "and the other one has us. I've checked it twice. It doesn't help."\n\n`;
    if (isAlive("tomas") && state.promises.tomas === "made") t += `Tomas looks at you, and not at the pump. He's got a promise of yours, about a day like this one. He doesn't bring it up.`;
    else t += Object.keys(crewLean).some(who => who !== "rourke" && isAlive(who)) ? closeDeclareLine() || `Everybody looks at the pump, and then at you.` : `There's nobody else to ask, so you ask the pump.`;
    return t;
  },

  // SUN-SECOND-TELLING-04
  faction_split: () => {
    const f = state.flags, sac = f.vault_sacrifice, shape = ideologyShape();
    const near = closeSupper(); // SUN-SECOND-READING-01
    let t = near ? `You hear them from the corridor. There are two kettles going, because one was never enough, and everybody's talking at once.\n\nYou stand outside for a minute with your hand on the hatch. It sounds like one supper.${voicesFor("future").length && voicesFor("living").length ? ` If you listen for longer, it's two.` : ``}\n\n` : `You hear it from the corridor: two kettles, coming to the boil a little out of time with each other. There used to be one.${visibleLivingCrewCount() <= 4 ? ` There are hardly enough of you left to empty one.` : ``}\n\n`;
    t += fileFactionLine();
    if (roomFixed("kitchen") && smallStores()) t += supperAside(7, `One loaf has come up from the big kitchen. Everybody has worked out for themselves what a slice of it comes to, and nobody has said.\n\n`); // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += supperAside(7, near ? `The bread has come up from the big kitchen, and it has nearly gone.\n\n` : `The long table is laid for everybody. It has been laid since Tuesday. Somebody goes down twice a day to turn the bread over.\n\n`); // SUN-REBUILD-SHIP-01
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += supperAside(8, `Not so long ago the whole lot of them hung off one handrail and laughed until it hurt. You'd never know it tonight.\n\n`);
    else if (f.cards_night) t += supperAside(8, `Someone has left ${isAlive("tomas") ? "Tomas's cards" : "the cards"} on the shelf, exactly halfway between the two. No one has touched them.\n\n`);
    t += livesCupLine(); // SUN-EMPTY-PLACE-01
    t += supperAside(6, bareSupperLine());
    const seated = side => voicesFor(side).map(name => name.replace(/^(Dr\.|Brother) /, "").split(" ")[0]);
    const future = seated("future"), living = seated("living");
    if (future.length) t += `At the one by the hatch you've got ${inWords(future)}, doing sums out loud. How many in the vault. How many years they'd keep. What's been paid for them already.\n\n`;
    if (living.length) t += `At the one by the sink you've got ${inWords(living)}, going through who looks tired${isAlive("amara") || isAlive("tomas") ? `, and which of the trays has taken` : ``}.\n\n`;
    if (!near && !future.length !== !living.length) t += `The other one gets filled all the same, and goes cold.\n\n`;
    if (!future.length && !living.length) t += `No one stops at either for longer than it takes to fill a cup. There's hardly any talk at all.\n\n`;
    if (isAlive("mira") && !near) t += supperAside(11, `Mira doesn't sit. She tries both of them with the back of her hand, takes a cup from the hotter, and drinks it standing up, by the door.\n\n`);
    t += (sac === "future" ? `You can see everybody's breath. The heat has gone to the vault, and you're the one who sent it.`
      : sac === "living" ? `You could take your coat off in here. The vault paid for that. The figure is chalked on the wall${isAlive("jiro") ? `, and Jiro has picked the one seat that can't see it` : ``}.`
      : shape === "future" ? `They've kept a place for you on the vault's side, and they haven't asked. The corridors are colder than they were, and people can add.`
      : shape === "living" ? `They've kept a place for you on the living side, and they haven't asked. The vault's figure is chalked on the wall. It has been rubbed out and lowered more than once.`
      : `You take a cup from each, in turn, and you drink both. Everybody watches you do it.`) + `\n\n`;
    if ((state.romance.mira && isAlive("mira")) || (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) || (state.romance.lena && isAlive("lena")))
      t += supperAside(4, `Some of the people here have been in the same bed, and tonight they're saying please and thank you. Nobody is taken in.\n\n`);
    if (f.changeorders === "logged") t += supperAside(2, `Two change orders get read off the log, 4417 and 4491. On both of them, the line for why is blank. ${isAlive("mira")
      ? `"I left the line in," says Mira, with her back to everybody. "If I'd cut it out, you wouldn't know that there was one."` : `Mira would never have let that go by.`}\n\n`);
    else if (f.changeorders === "buried") t += supperAside(2, `The boarding window comes up, and who moved it. ${isAlive("mira")
      ? `Mira could tell them something. She has the pages, with no signature on them, and she has your word that they stay out of the log. She waits to see whether you'll take it back.`
      : `There's a page that has something to say about that. It isn't in the log, because you kept it out.`}\n\n`);
    if (f.manifest === "read") t += supperAside(3, `"Two hundred and fourteen berths," says somebody, as though it were an answer. ${isAlive("amara")
      ? `"It's a number, love," says Amara. "I've been down that list. There are codes by some of the names, and not one word to say what they're for. So don't you go telling me that you know."`
      : `There were codes by some of the names. You saw them yourself. Amara knew that list better than anybody, and she wouldn't guess.`}\n\n`);
    else if (f.manifest === "declined") t += supperAside(3, `The boarding list comes up. ${isAlive("amara")
      ? `"It's here," says Amara, "and it's shut, because that's how the Commander left it."` : `It's shut, because that's how you left it.`} So they all say what they think is in it, and you wish that they'd stop.\n\n`);
    if (f.manifest_exposed) t += supperAside(1, `The seeds come up, and the third that ${isAlive("tomas")
      ? `isn't there. Nobody will look at Tomas, so he puts his hand up. "That'd be me," he says. "You can ask me for any of them by name. I know them all."`
      : isAlive("amara") ? `Tomas ate. "He ate one, and he saved two," says Amara. "If you've more to say about him, you can wash up while you say it."`
      : `Tomas ate. It's an easy thing to say. He can't hear it.`}\n\n`);
    else if (f.manifest_lie) t += supperAside(1, `The seeds come up. A third of them went in the breach, says somebody, because your report says so. ${isAlive("tomas")
      ? `Tomas turns his cup all the way round by the handle, and doesn't say anything.`
      : isAlive("amara") ? `"Is that what it says," says Amara. She isn't asking.` : `Nobody here is going to say different.`}\n\n`);
    const fav = favoritism();
    if (fav && crew[fav.favored] && isAlive(fav.favored)) t += supperAside(5, `There's one of them that you look at first when you come in. You always do. ${crew[fav.favored].name} looks down before you can.\n\n`);
    if (hasMark("sela", "spoken") && isAlive("sela")) t += supperAside(10, `Both of the kettles have a yellow circle on the lid. Sela thought that it was only fair.\n\n`);
    if (f.crisis === "vent") t += supperAside(5, f.ring === "carried" ? `The lower ring is open. You opened it yourself, that night. It's the short way to bed, and nobody takes it.\n\n` : `The lower ring stays shut. It was the short way to bed. Nobody mentions that.\n\n`);
    if (isAlive("elias")) t += supperAside(9, f.file ? `Elias still does his round of the seals, at the same hours as before. You could set a clock by it.\n\n` : `Elias is writing something down. He turns it over when you come past.\n\n`);
    return supperTrim(t) + factionStanding();
  },

  offshift_vess: () => {
    const late = lateHour("vess");
    let t = late ? `${lateHourOpener("vess")}, there's a blue light under one hatch along the row, and it's the relay bay's. Something pings as you come level with it. The little screen by the hatch says: STILL OPEN. NOT URGENT. I WAITED.\n\n` : ``;
    t += `Vess has turned the lamps off and left the racks on, so everything in the relay bay is blue, and so are her hands. She's in the chair, tipped over onto one elbow. It's how you'd sit if you'd had six years of a chair with one good arm. There's a crate for you, and she has wiped it.${state.flags.vess_bunk ? ` There's no blanket on the chair now. It lives in berth fourteen, and so does she.` : ``} It smells of solder and old plastic.\n\n`;
    t += `"One item," she says. "It came in forty-one cycles back, at oh-two-hundred. It's on the ark band. I've checked it six times, so you don't have to. It's a machine."\n\n`;
    t += `She turns it up. There's a tone, and a ship's name in numbers, and then a space that's just as long as an answer would be. Then it starts again. It has very good manners.\n\n`;
    t += `"If they had a crew, somebody would have turned that off," says Vess. She has slowed down to say it. She doesn't do that for everybody. "You only keep a beacon going if you're what's left. I kept ours for six years. I'd know that sound anywhere." Half a beat. "Whoever set that one is dead, I think, and hasn't missed a night. I'd have hired them."\n\n`;
    t += `"So it goes where you say, Captain." She stops. "Commander. I've given it a page to itself. That part isn't up to you."`;
    if (state.romance.vess) t += `\n\n"There's a second item," she says. "It's this chair. It takes one, and I'm in it. I'd like to see what you do about that."`;
    const close = late ? "" : closingPartnerLine();
    return close ? `${t}\n\n${close}` : t;
  },

  cards_table: () => {
    const played = cardsPlayed(), won = cardsWon();
    if (!played.length) {
      let t = `Somebody has wiped down the galley table, and there are too many people round it, on crates, with their knees touching. Tomas is in the middle with his sleeves rolled up. The deck has been through the wash, and it's as soft as cloth.\n\n`;
      if (isAlive("amara") && state.promises.amara !== "broken") t += `Amara has got hold of a cushion. She won't say where from, and she won't share it.\n\n`;
      if (isAlive("elias")) t += `Elias has the wall behind him and a clear view of the hatch. He says that it's habit.\n\n`;
      if (isAlive("vess")) t += `Vess has asked twice whether there's a form.\n\n`;
      t += `"It isn't hard," says Tomas. "You pick somebody, and you sit down across from them. They look at their hand, and they tell you something about it, and they may well be making it up. You call them on it, or you fold. If you win, you get to ask them one thing, and they have to answer it true. If they win, they ask you. We'll do three, and then it's bed."\n\n`;
      return t + `He deals one card, face up, to nobody. "I've sat with people at three in the morning for most of my life," he says. "When they lie to you, they stop sounding like themselves. That's all there is to know. The rest of it is manners."`;
    }
    if (!cardsOver()) {
      const outcomes = played.map(result => result.split("_")[1]), last = outcomes.at(-1), twice = outcomes.length > 1 && outcomes[0] === last;
      const said = {
        won: [`"Well, now," says Tomas. "We'll all have to start trying.`, `"Two," says Tomas. "There are people here going back over what they've told you this week.`],
        lost: [`"That was the truth you were hearing," says Tomas. "It does happen, even here.`, `"The truth again," says Tomas. "You'll give them all a good name.`]
      }[last] || [`"You'll never know, now," says Tomas. "Some people like that.`, `"That's two you'll never know," says Tomas. "You'll be awake over it.`];
      return (played.length === 1 ? `The cards go round the table and come back to Tomas. They don't rustle. They're past that.\n\n` : `The big lamp is off, and somebody has fetched a blanket for the ones at the end. Nobody wants to be the one to say that it's the last hand.\n\n`)
        + `${said[twice ? 1 : 0]} Who'll you have?"`;
    }
    let t = `That was the last hand. No one moves to go.\n\n`;
    t += won >= 3 ? `Tomas turns the deck over, card by card, until the queen with the missing corner comes up. He holds her out to you. "She's never left this table," he says. "But three out of three. Put her in your pocket, and keep her dry. You can bring her back the night that you lose."`
      : won === 0 ? `"Not one," says Tomas. He sounds moved. "A whole night of it, and not one. Will you come next week? Please come next week."`
      : `Tomas folds the cloth over the deck, one side and then the other. "You did all right," he says. "There was a minute there when you were really listening. I saw it."`;
    return t + `\n\nThe heater ticks. They've all got beds to go to, and they know it, and they sit there.`;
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

  warmth_music: () => {
    let t = `There's music in the empty berths. It's coming out of a speaker no bigger than a fist, tied to a post with wire and turned down low. Somebody on Earth put these songs in this order, for a party, or a long drive. Now it has two hundred and fourteen beds to play to.\n\n`;
    t += isAlive("vess")
      ? `Vess is on the deck at the end of the row, with her back against the last bunk. "I used to read them their names," she says. "It wasn't doing anybody any good. So I've put this on. It's the same watch."\n\n`
      : `Nobody will tell you who put it there. It's on a timer, and it comes on by itself.\n\n`;
    if (isAlive("sela")) t += `Sela is at the other end with her eyes shut. She isn't asleep. One finger is moving.\n\n`;
    return t + `People come through on their way to somewhere else. They walk a little slower, and they leave it on.`;
  },

  warmth_laughter: () => {
    let t = `Somebody is about to tell a joke, round the corner from you. You stay where you are, because they'll stop if they see you.\n\n"It's one of Rourke's," they say first, the way you'd say grace. `;
    t += isAlive("vess") ? `It's Vess. She leaves all the gaps in the wrong places, very carefully, and she gets to the end.` : `They leave all the gaps in the wrong places, and they get to the end.`;
    t += ` It isn't a good joke. The other one laughs, and it's a terrible noise, like something falling down a ladder, and it goes on for longer than the joke did.`;
    if (["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"].filter(isAlive).length <= 3) t += `\n\nThere used to be a whole table of them at this hour. You stand there, and you listen as hard as you can.`;
    return t;
  },

  jiro_gap: () => {
    if (!isAlive("jiro")) return `There's nobody at the chart table. Somebody has put the lid on the pencils.`;
    let t = `The tracker takes the fixes now, and it doesn't need any help with them. Jiro is at the chart table anyway. He gets up every four hours, and he comes and looks over its shoulder.\n\nHe has all nineteen of his days in a stack in front of him, and he has stopped at the fourteenth.\n\n`;
    t += `He puts a finger under one line. "There are six to a day," he says. "Look at this one, at four in the morning." You look at it. It's in the same pencil as the others, and the error bar is just as narrow. "It's good work. It isn't mine. I was asleep. I woke up at twenty minutes to eight. I took the eight o'clock, and I looked at the midnight, and I wrote down what was halfway between."\n\n`;
    t += `The finger stays where it is.\n\n"When people ask me how I lived, I say that I did the numbers," says Jiro. "I missed a number, and I lived. So they were for something else. I've been trying to say what it is, and I can't get it to come out with a unit."\n\n`;
    return t + (state.flags.burn_unverified
      ? `He taps the edges of the stack until it's straight. "The day that you cut me out, I read that you had burned on a number with no check on it," he says. "I said one word to you about that. I had this under my arm."`
      : `He taps the edges of the stack until it's straight. "You have steered by these since the day that you cut me out," he says. "There have been a good many mornings when I could have mentioned it."`);
  },

  vess_bunk: () => {
    if (!isAlive("vess")) return `There's no one in the berth row.`;
    let t = `There's somebody standing halfway down the berth row with a folded blanket. It's Vess. She has the look of a person who is waiting to be called in.\n\n`;
    t += `"It's about berth fourteen," she says. "The lamp's bad, and there's no name on it, so nobody would be losing by it. I sleep in the relay chair. My neck would like me to stop."\n\nYou say that she could just have taken it.\n\n`;
    t += `"I know. I checked the rules." Half a beat. "I was the one who said yes, on Dawnbreak. I was the one who asked, as well. Six years. You can't surprise yourself. I'd like to stand here, and not know."`;
    if (state.romance.vess) t += `\n\n"It isn't to get out of yours," says Vess, to the blanket. "I like yours. I'd like there to be one that's mine, too, and some noise from the next bunk."`;
    else if (hasMark("vess", "declined")) t += `\n\n"You told me no before," says Vess, to the blanket. "It was a good no. There wasn't anything stuck to it. So if you say yes, I'll know that it's a real one."`;
    return t;
  },

  competence_watch: () => {
    let t = `For nine hours, nothing breaks. After the first two of them, people start to look worried.\n\n`;
    if (isAlive("mira")) t += `Mira has the auxiliary grid balanced. She has pulled up a stool, and she's watching it the way you'd watch a dog that has gone too quiet.\n\n`;
    if (isAlive("jiro")) t += `Jiro has taken a fix. The star catalog is nine years old, but nobody has told the stars. "That's us," he says, and he shows you a dot. He has shown it to everybody.\n\n`;
    if (isAlive("amara")) t += `There's a tray that was written off as dead, and this morning it has eleven seedlings in it. "Who wrote that?" says Amara. She turns the card over, and it's her own writing. "Eejit," she says to it.\n\n`;
    if (isAlive("lena")) t += `Lena's cabinet was built to hold four hundred vials. She has nine. She has given every one of them a label, and put them in order, with a good deal of room in between.\n\n`;
    if (isAlive("sela")) t += `Sela has rubbed out the same circle twice, and she's starting it again. "This one will be right," she says. "The others had to go first."\n\n`;
    return t + `The kettle works. It has a whistle, it turns out, and it goes right round the ring, and people come out of doors to look.`;
  },

  book_slate: () => {
    const f = state.flags;
    if (f.book_pin) return `The page is pinned up again. Jiro is still in the hatch, and he's looking at the frame of it with great interest. That's all that either of you is going to say.\n\nYou've still got the slate, with your rank on it, and two lines at the bottom that nobody has settled.`;
    let t = `Something has been rattling behind the galley heater for a week. You put your arm in as far as the shoulder, and you pull out a slate.\n\nIt says THE COMMANDER, and it's underlined twice. There's a column of things that you might do, and a column of numbers, and a good deal of rubbing out.\n\n`;
    t += `Jiro has stopped in the hatch with an empty cup. "That," he says, and he thinks about it. "It was already going when I came aboard. I only keep it. When I got it, the odds didn't add up to anything."\n\n`;
    const settled = [
      { vote: `"Asks everybody about the private stores." Nobody had a thing on that.`, seize: `"Takes the private stores." They'd nearly all gone for that one. They'd nearly all had something to hide.`, ignore: `"Keeps quiet about the private stores." It paid out in fish, and nobody would say whose.` }[f.stores],
      { self: `"Goes in there in person." It was nine to one against. Whoever won it hasn't had to wash a sock since.`, cut: `"Cuts them out." It was even money, and it was settled in desserts.`, vent: `There's one with nothing beside it. It only says "the valve." Nobody has rubbed it out, and nobody has put a mark on it.` }[f.crisis]
    ].filter(Boolean);
    if (settled.length) t += settled.join("\n\n") + `\n\n`;
    t += `Two of them are still to come. One says "Yellow circles: lets them be, or paints over them." The other says "Last order: ${bookCommitted() ? "keeps the" : "gives a"} course for the rogue planet." They have you at ${bookHoldOdds()} in ten.\n\n`;
    const stakes = Object.entries({
      elias: `Elias is on yes, with a jacket. It's been mended.`, mira: `Mira is on yes, for a week of going first in the hot shower.`, vess: `Vess is on yes, with a spoon.`,
      tomas: `Tomas is on no, with his good socks.`, amara: `Amara is on no, with a tomato that hasn't grown yet.`, lena: `Lena is on no. She has put up a whole night's sleep.`,
      sela: `Sela has the same blanket on yes and on no, and a note, in small tidy letters: "Either way, may I be there?"`
    }).filter(([who]) => isAlive(who)).map(([, line]) => line);
    if (stakes.length) t += stakes.join(" ") + `\n\n`;
    return t + `"Nobody is on there for dying," says Jiro. "Somebody asked me to put it in. I told them that the book was shut, and I went for a walk."\n\nThere's one page folded back on itself, with a pin through it.`;
  },

  // SUN-SECOND-TELLING-05
  lead_together: () => `You tell them in the galley, while the kettle's going, and you have to wait for it to finish.

"So it's all of us," you say, "or it's nobody." It sounded better before the kettle.

Elias thinks about it for as long as he thinks about most things. "I can work with that," he says. Then he gets up and washes four cups. Only one of them is his.

"Is that us now?" says Amara. "Are we holding together?" She looks along the counter at everybody, one after another, and nobody looks away. "Well, I've been in worse, love. I've sung in worse."`,

  // SUN-AFTER-THE-RING-01: the first quiet hour. What was done in the ring is told by the helpers that both tellings have.
  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    // After a day in medbay, the lights come after it.
    let t = /^mask_/.test(f.ring || "") ? ringReturnText() : ``;
    t += `The lights in the corridor come back one at a time. You use them to count people by. ${n ? `It comes to ${numberWord(n)}, and you.` : `It comes to you.`}\n\n`;
    if (f.crisis === "vent") {
      t += `${vented === 1 ? `One of the bunks is made. Nobody had the heart to strip it.` : `${numberWord(vented).replace(/^./, c => c.toUpperCase())} of the bunks are made. Nobody had the heart to strip them.`} The air tastes of coins.${isAlive("lena") ? ` "I've tested it twice," says Lena. "There's nothing in it."` : ``}\n\n`;
      t += ringVentedText();
      if (isAlive("tomas")) t += `Tomas is on the floor of the common area, with his cross in his hands. People step round him, and they say sorry.\n\n`;
      if (isAlive("mira")) t += `Mira has taken the lower ring off the intercom. She took the whole panel. There's a square hole in the wall, with tape across it.${isAlive("elias") ? `\n\n"It had to be the whole ring," says Elias. Nobody had asked him.` : ``}\n\n`;
      else if (isAlive("elias")) t += `"It had to be the whole ring," says Elias. Nobody had asked him.\n\n`;
    } else if (ringReturnText()) t += /^mask_/.test(f.ring) ? `` : ringReturnText();
    else {
      if (isAlive("amara")) t += `Amara's on the deck, with her back to a wall and her boots off. She hasn't said a word for an hour. Nobody aboard has ever known that to happen.\n\n`;
      if (isAlive("jiro") && isAlive("sela")) t += `Sela has gone to sleep against Jiro's arm. He's been holding it at the same angle for some time.\n\n`;
      else if (isAlive("sela")) t += `Sela has her pigment stick in her hand. She hasn't taken the cap off.\n\n`;
      else if (isAlive("jiro")) t += `Jiro's standing in front of the sealed bulkhead. You ask him something, and he looks at you as if you were a long way off.\n\n`;
      if (isAlive("mira")) t += `Mira's still in engineering. You can hear the knock in the hull from here, and you can hear her walk over to it.\n\n`;
      if (f.crisis === "cut" && isAlive("amara")) t += `"Commander," says Amara, in the end. She says it as if she were trying a light switch.\n\n`;
      if (f.crisis !== "cut") t += `There's a taste at the back of your throat, and water doesn't shift it.${isAlive("lena") ? ` Lena has put the clip on your finger twice. She hasn't told you what it said.` : ``}\n\n`;
    }
    if (n) {
      if (f.leadership === "together") t += `They come and find you, one after another. They've each got a reason, and none of the reasons is any good. They want to know what's next.`;
      else if (f.leadership === "hard") t += `Out here nobody comes up to you. They stand where you can see them, and they wait to be told.${isAlive("elias") ? ` "They're doing as they're asked," says Elias. "Two of them have stopped finishing their supper. I didn't ask for that."` : ``}`;
      else t += `Whenever you look round, somebody has just stopped looking at you.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has been shown Elias's list, with her own name on it. "That isn't alphabetical," she told him, and gave it back.`
        : isAlive("elias") ? ` There were some names, once, and you'd asked for them. Everybody knows about the names, and everybody knows who asked.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `When the last light came on, you'd looked for ${crewFirstName(fav.favored)} first. Elias had been watching to see who it would be.\n\n`;
    if (!isAlive("lena")) return `${t}Nobody comes to tell you how long anybody has got. There's a stool in medical for whoever would, and it has been pushed in under the bench.`;
    return `${t}Lena catches up with you in the observation blister. She has all the charts under one arm.

"That's everybody up to date," she says. She doesn't go. There's one more chart, at the bottom, and it has her own name on it. "${f.lena_authority === true ? `You said that I needn't ask you, so I didn't. I ran mine.` : f.lena_authority === false ? `You said that you'd want to sign for anything major. I don't think there's a line for this one.` : `I ran mine.`}"

She squares the pile up against the rail. "That first hour, before anybody woke you, Rourke was in the docking collar. There was a suit on the hook. It takes four minutes to put on. I thought that he hadn't got four minutes, so I went in without it." She looks at the stars, because they're there. "So it's months. It isn't years. It doesn't go back, and if we have many more days like this one, it's fewer months."`;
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

  // SUN-LAST-ORDERS-01: the log, open at a clean page. What is owed, the course and the price are the ones of the first telling.
  final_choice: () => {
    const f = state.flags, again = f.patch === "aborted";
    // Back from the form (reckon_summary): what the ship owes, the course and the price were read a minute ago.
    if (f.form && !again) return `You put the form down next to the log. There's one blank line in each of them.${nearlyAlone() ? `` : ` Everybody's still on the bridge, and they've all found something to look at.`}\n\nSo what do you write?`;
    const breached = !isGameVersionBefore(loadedGameVersion, "0.25"), window = !!f.position_certain;
    const parts = [];
    if (again) parts.push(`You're back where you were. There's one line on the page in the log, and you've put another line through it.`);
    else {
      parts.push(roomsFinalLine().trim()); // on the way there
      parts.push(nearlyAlone() ? `The log is open at a clean page. You've found the pen that works.`
        : `Everybody has found a reason to be on the bridge. Somebody has brought the log, and it's open at a clean page, with the pen that works lying across it. They haven't said who it's for.`);
      const hull = [{
        jury_rig: breached ? `You can hear Deck 4 from here. The thin patch has let go once already, at B-four. If you turn her hard, you'll be asking it again.`
          : `You can hear Deck 4 from here. The thin patch has been humming for days. If you turn her hard, you'll be asking it for more than it was made of.`,
        open_wound: breached ? `Deck 4 has opened once already, along the seam that never got its metal. ${f.alarm_elias === "out" ? "The corridor at B-four" : "B-four"} is shut now. That isn't the same as sealed. A long burn would find it.`
          : `Deck 4 never got its seal. It's holding on luck and a valve. A long burn would find it.`,
        proper_seal: `Deck 4 is quiet. You paid for that seal in food, and it has held.${breached ? ` It was the wall next to it that let go.` : ``}`
      }[f.ship_memory] || `For once nothing in the hull is making a noise.`];
      if (f.mira_fault_known) hull.push(isAlive("mira") ? `Junction seventeen is holding as well. Sixty percent, Mira told you, ten either side. You still know which panel comes off in one move.`
        : `Junction seventeen is holding as well, on a weld that was done in the dark. You still know which panel comes off in one move.`);
      hull.push({ nine: `The nine good plates outside don't tick.`, four: `The four plates of scrap outside are still on. Nobody can tell you why.`,
        lockers: `Two of the plates outside are new. The other seven were traded for forty tins of fish.` }[f.outside_weld]);
      parts.push(hull.filter(Boolean).join(" "));
      if (f.sun_doctrine === "doctrine") parts.push(`There's a yellow circle next to the hatch. ${nearlyAlone() ? `It's one of yours. You can tell by the corner.` : `It wasn't there this morning, and it's still wet, and somebody has already leaned on it.`}`);
      else if (f.sun_doctrine === "scrubbed") parts.push(`There's a patch of newer gray next to the hatch. It's round.`);
      parts.push(bookMarksLine().trim());
      if (f.departure_truth === "plural") parts.push(`There's still more than one story about who got aboard, and how. ${nearlyAlone() ? `There's nobody left to tell the others.` : `People pass the salt across it.`}`);
      else if (f.departure_truth === "records") parts.push(nearlyAlone() ? `The records still say who got aboard, and how. There's nobody left to read them out to.` : `When somebody wants to end an argument about who got aboard, they still say what the records say.`);
      parts.push(`There's one more order to write down. You turn back a page, to look at the others. It's the same handwriting all the way down.`);
    }
    parts.push(again ? (f.planet === "committed" ? `She's still pointed at the planet. You've tried the hard turn once, and Deck 4 won't carry another.`
      : window ? `She isn't pointed at anything. Jiro's window at the planet is still on the board. You've tried the hard turn for it once, and Deck 4 won't carry another.`
        : `She isn't pointed at anything. You've tried the hard turn for the planet once, and Deck 4 won't carry another.`)
      : f.planet === "committed" ? `She's pointed at the planet, where you put her. You can leave her that way, or turn her, or let it go by.`
        : window ? `She isn't pointed at anything. Jiro's window is on the board: one corridor, one pass, at a planet that hasn't got a star. You could set a course for it. You could also say that a ship doesn't have to be going anywhere.`
          : f.planet === "deferred" ? `She isn't pointed at anything. The planet from the first sweep is still on the chart. You told it to wait, and it's good at that. You could set a course for it. You could also say that a ship doesn't have to be going anywhere.`
            : `She isn't pointed at anything. There's one thing on the chart that she could be pointed at, and nobody has ever given the order: a planet that hasn't got a star, ice over rock. You could set a course for it. You could also say that a ship doesn't have to be going anywhere.`);
    if (!again) { const order = holdOrder(); parts.push(landfallSaid(order.cost, order.need)); }
    if (f.last_tx_spent) parts.push(f.vess_logs ? `There won't be a last message. The window for it went to Vess's logs, all six years of them. Somebody out there might be reading them.` : !f.vess_intimate ? `There won't be a last message. The window for it went to the beacon of a dead ship, that had been saying its own name to nobody, and had never once been late.`
      : isAlive("vess") ? `There won't be a last message. The window for it was Vess's. She had one burst, and then it shut.` : `There won't be a last message. The window for it was Vess's. She had one burst, and then it shut. You've still got the record of it.`);
    if (!again) parts.push(beforeLastOrderLine().trim());
    parts.push(`So what do you write?`);
    return parts.filter(Boolean).join("\n\n");
  },

  lead_prompt: () => {
    const all = ["lena", "mira", "amara", "sela"].every(isAlive);
    const first = {
      repairs: `What I got most is that the ship gets asked how it's feeling, and nobody else does.`,
      ration: `What I got most is that you've counted the tins and you've counted the people, and you wrote them on the same page.`,
      planet: `What I got most is that you can see the planet from where you stand, and you can't see the galley.`
    }[state.flags.priority] || `What I got most is that you ask people things. Two of them are still waiting to find out what it's for.`;
    return `The observation blister is a long way from everything else on the ship, and nobody comes here by accident. Elias has brought two cups. He gives you one.

"I did the rounds," he says. "${all ? `I asked four people about you, and it took me an hour and ten.` : `I asked everybody who's left. It took me an hour and ten.`} ${first}" He drinks some of his. "They're not sleeping. They sit up in twos. By the weekend it'll be sides. Say how you mean to run this, Commander, and I'll go round again and tell them."`;
  },

  radio_desk: () => `The relay bay is the only room on the ship that's darker when somebody's in it. Vess turns the lamps off so that she can hear.

She has pulled the second chair out already. There's half a headset lying on it. "Twenty-three ten," she says, when you've sat down. "Nothing on any band. Commander present. I log you, you know. You come up as weather."

The nothing sounds like rain a long way off. The two of you listen to it for some time. Then her foot finds a rack under the desk and pushes it across to you. It's full of spools, in rows, with dates on them. "Six years of Dawnbreak listening. Most of it sounds like this." The foot taps the rack. "Some of it doesn't. We've time for two."`,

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

  records_changeorders: () => `"I have two pieces of paper that nobody signed," says Mira.

They're at the back of the commissioning log. She has marked the place with a feeler gauge. Change order 4417 brings the launch forward. Change order 4491 brings it forward again, inside the same month. Under REASON there's a box on each of them, about the size of a stamp, and both of the boxes are empty.

"I've measured everything on this ship that has a size," she says. "This is a hole, and I can give you its edges. I can't give you what was in it." She squares the two pages up against the desk. The record terminal is on, a hand's width away. She looks at that, and then at you.`,

  lena_last_hour: () => `"I'm not going to lie down," says Lena. "I'd only listen to myself."

So the two of you do the stocktake. It isn't due until the end of the week. She opens the cabinet, and she pulls a stool up to it for you, and gives you the slate and the pencil. She doesn't take a stool. "You're the hands tonight," she says. "I'm the auditor. There's one person aboard who can find things in here with the lights off, and that's bad practice."

You call it out by lot and she says yes, or she says nothing until you've looked again. Sutures. Saline. A box marked DO NOT USE that she tells you to count as well. "It's not a warning," she says. "It's a lot number with an opinion."

On the second shelf she stops you with one finger, takes a small glass ampoule out of her own pocket, and gives herself what's in it. She does it the way other people look at a watch. Then she takes the slate out of your hand and writes it down, with the time, and gives it back. Her writing goes downhill a little at the end. "Next shelf," she says.

${state.romance.lena ? `When you've done the bottom row she calls you by the name that only she uses. It's twice tonight. You both know what she charges for it. "Somebody's going to say that I should've spent this hour on the ward," she says. "Somebody can put it in writing. I'm where I want to be."` : `When you've done the bottom row she looks at you for a while. "You sat with me once, and you didn't try to make anything of it," she says. "It was the right call. I'm only saying so because it's late."`}

You add it up. She adds it up. The two numbers are the same, to the ampoule, and she writes a zero in the last column and draws a box round it.

"Good," says Lena. "Now there are two of us who can do this in the dark. If it goes the wrong way, you show the next one. If it doesn't, I'll stand behind them and tut." She locks up, puts the lamp out over the sterilizer, and holds out her hand for the pencil.

"Go on," she says. "They'll want their Commander."`,

  bond_tomas: () => `There's a table in the grow bay with one short leg, and Tomas has fixed it with a folded seed packet. He's laying out cards on it. He puts seven down in front of you without asking if you know the rules.

You don't, and it turns out that it doesn't matter, because he tells you each one as you break it. He loses the first hand on purpose, and you both see him do it.

"I used to do nights on a hospital ward where people came to die," he says, sorting what he's been dealt. "It was a nice ward. It had a garden. I'd bring a pack of cards along, and I learned to ask before I sat down whether they wanted a priest or a witness. Nearly everybody wanted the witness, and nearly everybody was embarrassed to ask for one."

He looks up to see if it's your turn. It is.`,

  quiet_tomas: () => `Tomas is on the bench outside the grow bay with his boots off, letting his socks dry. He moves along so that there's room, and he doesn't say what for.

"I've been trying to work out what I'm for," he says. "I grow things, but the plants do most of it, and everybody else can fix something. But I seem to be the one who remembers that there was a man called Rourke, and that he took the crusts off his bread. So I'll tell you things like that. You'll have the figures already, from everybody else, and I'd like you to have both."

It isn't a question. He wriggles his toes, and he waits, as if there might be all evening.`,

  pair_fix_track: () => `You can hear them before you get there. It isn't shouting. It's two people reading numbers aloud, and neither of them will stop first.

Jiro is at the tracker board with a grease pencil, and he has drawn one line on it, with a mark at the end. Vess has brought her night log. She has it open against her chest, facing out, like somebody holding up a baby.

"Hull ID, bearing, signal strength," she says. "Every night for eleven months, and I didn't skip my birthday. That's you, going by. That's a track."

"It's three hundred and thirty bearings," says Jiro. "Taken from a wreck that was turning. This is one position." He puts the pencil on it. "Forty kilometers either way. I've got more than one source, and you're one of them."

"I'm the one that was awake," says Vess. "Dawnbreak kept two logs, eyes and ears. When they split, we flew the one with somebody left to argue for it."

Nobody says anything to that. Jiro writes the time down, because it's what he does when nobody says anything.

"There's only one helm," says Vess to you. "So whose is it?"`,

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

  act2_tether_lie: () => {
    let t = `The form wants a cause for every kilo of seed that isn't there. You put BREACH LOSS. It's a good answer. There was a breach, and things were lost.`;
    if (isAlive("tomas")) t += `\n\nTomas has to countersign. He reads it down to the bottom, and then he reads the bottom again. "You'd have been let off for the truth," he says. He calls you by your name, which he hasn't done since the dock, and he signs.`;
    if (isAlive("amara")) t += `\n\nIt takes Amara two days. She comes and stands beside you while you're washing your hands, with a tablet under her arm, and she takes the towel down, and holds on to it.

"I'd an aunt who kept two sets of books," she says. "Lovely woman. It was how neat they were that gave her away." She hands you the towel. "I do the vault's sums as well as my own, love, and yours don't meet. That's all. I've not said it to a soul, and I'd rather not be the only one you've got to keep quiet for you."`;
    return t;
  },

  patch_fails: () => `She has to be turned before the drive is lit. The nose leans on the ship, and the ship leans on Deck 4, and Deck 4 has nothing left to lean on.

${state.flags.ship_memory === "open_wound" ? `The seam was never sealed. It opens along its whole length, politely, one rivet after another.` : `The patch was cut thin. It goes in the middle, all at once, with a bang that puts out a lamp on the bridge.`} You hear the valves shut, a long way down, in a row. On the big board, ${nearlyAlone() ? `with most of its lamps off` : `where everybody can see it`}, the figure for the hull starts to change.

The heading is still good. You can have it, if you want it, and the ring will pay the rest. ${!nearlyAlone() ? `They've all seen the drawing with this in it. Several of them have seen it twice.` : `${lastOneName() ? `You've both` : `You've`} seen the drawing with this in it.`}`,

  outside_lock: () => {
    let t = `Somebody has drawn a small face on the work order. It's been up on the board for so long that somebody else has drawn it a hat. Frames twenty to twenty-eight, outer skin, nine plates. There has always been something worse to do, and that piece of the hull has had to take all of it.\n\n`;
    if (state.integrity < 45) t += `You put your hand on the wall there. It's ticking, like a car that's just been switched off.\n\n`;
    return t + `The plates are in a crate by the lock. There's a torch that has to be hit once before it lights. There are two suits, because nobody goes out alone. Whoever is in the other one has the far end of your line.\n\nYou're one of them. That leaves the line.`;
  },

  radio_record: () => `There's a gap at the end of the rack, just wide enough for one more.

"That one's this year's," says Vess. She has the blank in her hand already, and she's been warming it. "We did one every year. It was so there'd be something to find. Most of them are just me. On one of them I'm asking if it's on." She looks at the blank. "I've loaded it twice since I came aboard, and I've taken it out twice. Choosing's the captain's job, and the last one was me. So it's you." She puts it into the machine, and she doesn't press anything. "What do we sound like, Commander?"${[state.flags.radio_one, state.flags.radio_two].includes("hail") ? "" : `\n\nIt's a little while before either of you notices the "we."`}`
};

// SUN-THIRD-RUN-01: three scenes that every run goes through and that repeat the most have a third way, for every third run.
const TOLD_THIRD = {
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

  // SUN-THIRD-RUN-02: the coat first.
  vault_reveal: () => {
    const f = state.flags, mira = isAlive("mira"), met = ["stayed", "stopped", "tried"].includes(f.rourke);
    let t = mira
      ? `${met ? "Mira" : "Mira Solis, the drive engineer,"} has brought you a coat. She waits by a hatch in the cargo corridor until you've done it up.

${{
        stayed: `"You sat with Rourke," she says. "I didn't. I went and checked the thing that he'd have asked me about." She nods at the hatch. "I've checked it. Now you."`,
        stopped: `"You let Rourke go when there wasn't enough left to do any good," she says. "I'm not saying anything about it. I'm showing you the next one."`,
        tried: `"You gave Rourke everything in the cupboard," she says. "This is the other cupboard."`
      }[f.rourke] || `"I've been in twice, to make sure that I hadn't made a mistake," she says. "You go in. I'll hold the door."`}

You can see your breath before you can see anything else.`
      : `There's a hatch in the cargo corridor with frost all round the edge of it. You can see your breath before you can see anything else.`;
    t += ` Then the lights come on, one after another, a long way back, and between them it's all glass. There are cylinders from the deck to the ceiling. Each one has a code on it, and a percentage, and they all say the same percentage. There are drums stacked under them, and the labels say SOIL, and SEED, and THIS WAY UP.`;
    if (mira) t += `\n\n"They're embryos," says Mira. "That's what she carries. I've got the loading plan. This room is the first page. The bunks are on the last one, under 'sundries.'"`;
    t += `\n\nInside the door there's a panel. EMBRYOS VIABLE — 100%, it says, in green. There's a second page to it, for the crew. Somebody was going to fill that in later.`;
    if (isAlive("elias")) t += f.elias_power === "high" ? `\n\nThere's a clink behind you. It's Elias, with the locker keys. "This is the job," he says. "Everything else that I guard is so that I can guard this. It gets fed first."`
      : f.elias_power === "limited" ? `\n\nElias has walked down here behind you, and he has stopped one step short of the door. "You haven't put me on this corridor," he says. "So this is only an opinion. It gets fed first."`
        : `\n\nElias has walked down here behind you. He counts the first row, and you can see him decide not to count the rest. "It gets fed first," he says. "Or what did we come for?"`;
    if (isAlive("lena")) t += `\n\n"It's eleven degrees in the bunks," says Lena. She has her hands up her sleeves. ${f.lena_authority === true ? `"You said that I could decide who gets treated. I can't treat eleven degrees."` : f.lena_authority === false ? `"I haven't got a form for that. I expect that you'll want one."` : `"I don't see a percentage on any of us. I only mention it."`}`;
    return `${t}

There isn't the power for the vault and the bunks. There's enough for one of them to be all right. ${mira ? `Mira lets go of the door, and it stays open by itself.` : `The door stays open by itself.`} They're waiting for you to say which.`;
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
  status: () => {
    const f = state.flags, terms = runTerms(), n = visibleLivingCrewCount();
    const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
    const life = weak ? "forty-six" : "sixty-two", weeks = thin ? "three" : "five";
    let t = `One lamp is working in the corridor outside medical. ${n === 1 ? `One of your people is standing under it` : `${numberWord(n).replace(/^./, c => c.toUpperCase())} of your people are standing under it`}, and there's room for you.${isAlive("rourke") ? `` : ` Rourke is on the other side of the door.`}`;
    const people = [];
    if (isAlive("lena")) people.push(`Lena Voss is drying her hands. She's been drying them for some time.`);
    if (isAlive("elias")) people.push(`Elias Kane has brought a flashlight, and he's keeping it switched off, to save it.`);
    if (isAlive("amara")) people.push(`Amara Vale has carried up a tray of seedlings from hydroponics, because there was nowhere warm to put it down.`);
    if (isAlive("sela")) people.push(`Sela is sitting on the deck. She's twenty, and nobody has ever given her a post. There's a small yellow sun on the bulkhead beside her, and the paint's still wet.`);
    if (people.length) t += `\n\n${people.join(" ")}`;
    if (isAlive("mira")) t += `\n\n"I've put it in order, with the worst first," says Mira Solis. "It's easier to listen to that way round. We've got no destination. We've got no main drive. Navigation can see about half of what it should. The breach on Deck 3 has a patch on it${weak ? `, and the edges are lifting` : `, and it's only a patch`}. Life support's at ${life} percent${f.vault_priority === "living" ? `, and some of that is the vault's` : f.vault_priority === "future" ? `, because you told me to leave the vault its share` : ``}. There's food and water for ${weeks} weeks, if we're strict." She has got to the end of the list. "The auxiliary power's fine," she says. "I didn't know where to put that."`;
    else t += `\n\nSomebody has copied the rest of it off the board onto the wall, with the worst first. There's no destination. There's no drive. Life support is at ${life} percent. There's food for ${weeks} weeks, if you're strict.`;
    if (isAlive("elias")) {
      t += `\n\n"And there's no ship behind us," says Elias. "I've looked."`;
      if (f.elias_power === "high") t += opensOtherwise() ? ` He has the roster under his arm. You can see the last line of it, and it isn't empty now.` : ` He has a roster in his other hand, and everybody's already on it. You're at the top.`;
      else if (f.elias_power === "limited") t += opensOtherwise() ? ` The roster's folded up in your pocket. He looks at the pocket.` : ` There's no roster with him. He's been told to wait for one, and he's waiting.`;
    }
    if (isAlive("lena") && f.lena_authority === true) t += opensOtherwise() ? `\n\nLena has both keys on a string round her neck. She has tucked them into her collar, so that they won't knock together.` : `\n\nThe treatment list is up on the medical door. Lena has signed it, and she's cut off the line where anybody else would.`;
    if (isAlive("lena") && f.lena_authority === false) t += opensOtherwise() ? `\n\nThe bottom key is in your pocket. When you put your hand in there, Lena loses her place in what she was saying.` : `\n\nLena has brought the treatment list with her, and a pen for you to sign it with.`;
    t += `\n\nThen it goes quiet, and they all look the same way. ${isAlive("lena") ? `"That's us," says Lena. "What comes first, Commander?"` : `"What comes first, Commander?" somebody says.`}`;
    if (terms && terms.promise) {
      t += `\n\nYou've known what the first one was since you woke up. "Nobody else dies."`;
      if (isAlive("elias")) t += `\n\n"You can't order that," says Elias.\n\n"I just did," you say. Somebody laughs, once, through their nose. After that they're all standing a little closer to the lamp.`;
    }
    return t;
  },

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
    if (second && f.course === "blister" && isAlive("jiro")) t += `\n\n"Two positions," says Jiro. "They're good ones. That's all that I've got, again."`;
    else if (isAlive("jiro")) t += `\n\n"They're both exactly where I say they are," says Jiro. "I'd like to tell you more than that. I've never liked guessing out loud."`;
    else if (second && isAlive("elias")) t += `\n\n"Pick one," says Elias. "I still think about the last lot."`;
    else if (isAlive("elias")) t += `\n\n"There's fuel for one," says Elias. "So we'll never know if it was the right one. I don't mind that. Some people do."`;
    if (second && isAlive("mira")) t += !courseSeen().length
      ? `\n\n"Or I could have it for the frames again," says Mira. "They've been quiet since the last time. I keep stopping to listen to it."`
      : `\n\n"Or I could have it for the frames," says Mira. "There's one aft that moves when you put your hand on it. It's a millimeter. It should be none."`;
    else if (isAlive("mira")) t += `\n\n"Or I could have it for the aft frames," says Mira. "If you push on them gently for four minutes, they stop talking for a month."`;
    return t;
  },

  aftermath: () => {
    const f = state.flags, n = visibleLivingCrewCount(), vented = Object.values(state.deathCause || {}).filter(cause => /vented/i.test(cause)).length;
    const mask = /^mask_/.test(f.ring || ""); // after a day in medbay, the cups come after it
    let t = mask ? ringReturnText() : ``;
    if (f.crisis === "vent") {
      t += `Somebody puts the cups out in the galley, without thinking. Then they put ${vented === 1 ? `one` : numberWord(vented)} of them back. ${n ? `That leaves ${numberWord(n)}, and yours.` : `That leaves yours.`}\n\nThe air still tastes of metal.${isAlive("lena") ? ` Lena has changed the filters, and then she has changed them again. "It isn't the filters," she says.` : ``}\n\n`;
      t += ringVentedText();
      if (isAlive("tomas")) t += `Tomas is sitting on the deck in the common area, with his cross shut in his hands. Somebody has put a blanket round him. He hasn't noticed it.\n\n`;
      if (isAlive("mira")) t += `Mira has cut the wire to the intercom in the lower ring. It was still playing the last eleven seconds. She has the end of the wire in her pocket.\n\n`;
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
      if (f.leadership === "together") t += `People keep turning up at your door with something in their hands, a cup, or a tool, or a list. They want to know what happens now. They ask it as if they expected to be in it.`;
      else if (f.leadership === "hard") t += `They stop what they're doing when you come in, and they don't start again until you've told them to.${isAlive("elias") ? ` "It's working," says Elias. "There are also two of them who leave food on their plates. I'm telling you both things."` : ``}`;
      else t += `People go on with their work while you're in the room, and they do it a little too well.${f.elias_list === "four" && isAlive("elias") && isAlive("mira") ? ` Mira has found her own name on Elias's list. "It's in the wrong order," she told him. "It should go by the alphabet." She hasn't told him anything else.`
        : isAlive("elias") ? ` You'd asked Elias for names, and he'd given you some. It has got round.` : ``}`;
      t += `\n\n`;
    }
    const fav = favoritism();
    if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") t += `You'd asked after ${crewFirstName(fav.favored)} before you asked after anybody else. Elias had noticed. He won't have been the only one.\n\n`;
    if (!isAlive("lena")) return `${t}The charts are in a pile in medical, and the one on top isn't finished. There's nobody aboard who can tell you what the rest of it would have said.`;
    return `${t}You're in the observation blister when Lena comes in with the charts. She goes through them, one at a time. "Fine," she says. "Fine. Not fine, but better." Then there's one left, and she keeps hold of it.

"This one's me," she says. "${f.lena_authority === true ? `You'd said that medical was mine, so I took my own blood, and I didn't mention it.` : f.lena_authority === false ? `You wanted to sign for the big things. You can sign this, if you like. It won't change it.` : `I left myself until the end.`} I went into the docking collar for Rourke, in that first hour, before anybody woke you. I'd have had to go back for a suit. I didn't go back."

She lines up the edge of the chart with the edge of the window. "It can't be undone. I've got months. I haven't got years. Every time we take a chance like that one, you can take some off."`;
  }
};
// The words for a scene that has more than one telling, or null when this run has the ones in the scene itself.
// True in every third run, whichever of the two the run before was told.
function toldThird() { return state.flags.round === "3"; }
// One line that has a wording for each telling.
function inTelling(first, second, third) { return toldThird() ? third : toldAgain() ? second : first; }
function toldOtherwise(id) {
  if (toldThird() && TOLD_THIRD[id]) return TOLD_THIRD[id]();
  return toldAgain() ? TOLD_AGAIN[id]() : null;
}
