// Sunsplitter — tellings-4-corridor.js
// The corridor: its doors, and the orders that can lose Elias, Mira or Tomas, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  bond_tomas: () => `There's a table in the grow bay with one short leg, and Tomas has fixed it with a folded seed packet. He's laying out cards on it. He puts seven down in front of you without asking if you know the rules.

You don't, and it turns out that it doesn't matter, because he tells you each one as you break it. He loses the first hand on purpose, and you both see him do it.

"I used to do nights on a hospital ward where people came to die," he says, sorting what he's been dealt. "It was a nice ward. It had a garden. I'd bring a pack of cards along, and I learned to ask before I sat down whether they wanted a priest or a witness. Nearly everybody wanted the witness, and nearly everybody was embarrassed to ask for one."

He looks up to see if it's your turn. It is.`,

  quiet_tomas: () => `Tomas is on the bench outside the grow bay with his boots off, letting his socks dry. He moves along so that there's room, and he doesn't say what for.

"I've been trying to work out what I'm for," he says. "I grow things, but the plants do most of it, and everybody else can fix something. But I seem to be the one who remembers that there was a man called Rourke, and that he took the crusts off his bread. So I'll tell you things like that. You'll have the figures already, from everybody else, and I'd like you to have both."

It isn't a question. He wriggles his toes, and he waits, as if there might be all evening.`,

  prom_make_tomas: () => {
    let t = `Tomas is taking out every other sprout, so that the ones in between have room. He doesn't throw them away. He says sorry to them, and puts them in a tin, for his supper.

"I did this one with a pencil," he says. "Out there, in the annex, every morning. So much for the vault. So much for me. You'll have noticed that I'm here." He nips off another one. "A third of the seed isn't. I didn't fall over and find it had happened. I decided it. I was hungry, and I decided it."`;
    if (state.flags.manifest_lie) t += `\n\n"And you wrote down that the breach got it," he says. "So there's two of us in that sum now. I'm not asking the Commander, then. I'm asking whoever it was that picked up the pen."`;
    return t + `\n\nHe puts the lid on the tin, and puts the tin where he can look at it instead of at you. "It'll come round again," says Tomas. "It'll have faces on. I'd like to know which way you'd go, while it's only sprouts."`;
  },

  competence_watch: () => {
    let t = `For nine hours, nothing breaks. After the first two of them, people start to look worried.\n\n`;
    if (isAlive("mira")) t += `Mira has the auxiliary grid balanced. She has pulled up a stool, and she's watching it the way you'd watch a dog that has gone too quiet.\n\n`;
    if (isAlive("jiro")) t += `Jiro has taken a fix. The star catalog is nine years old, but nobody has told the stars. "That's us," he says, and he shows you a dot. He has shown it to everybody.\n\n`;
    if (isAlive("amara")) t += `There's a tray that was written off as dead, and this morning it has eleven seedlings in it. "Who wrote that?" says Amara. She turns the card over, and it's her own writing. "Eejit," she says to it.\n\n`;
    if (isAlive("lena")) t += `Lena's cabinet was built to hold four hundred vials. She has nine. She has given every one of them a label, and put them in order, with a good deal of room in between.\n\n`;
    if (isAlive("sela")) t += `Sela is wiping the frost off every canister in the cold rack, so that the labels can be read. "This one was behind the others," she says. "Nobody would have looked for it until we needed it." She puts it at the front.\n\n`;
    return t + `The kettle works. It has a whistle, it turns out, and it goes right round the ring, and people come out of doors to look.`;
  },

  pair_fix_track: () => `You can hear them before you get there. It isn't shouting. It's two people reading numbers aloud, and neither of them will stop first.

Jiro is at the tracker board with a grease pencil, and he has drawn one line on it, with a mark at the end. Vess has brought her night log. She has it open against her chest, facing out, like somebody holding up a baby.

"Hull ID, bearing, signal strength," she says. "Every night for eleven months, and I didn't skip my birthday. That's you, going by. That's a track."

"It's three hundred and thirty bearings," says Jiro. "Taken from a wreck that was turning. This is one position." He puts the pencil on it. "Forty kilometers either way. I've got more than one source, and you're one of them."

"I'm the one that was awake," says Vess. "Dawnbreak kept two logs, eyes and ears. When they split, we flew the one with somebody left to argue for it."

Nobody says anything to that. Jiro writes the time down, because it's what he does when nobody says anything.

"There's only one helm," says Vess to you. "So whose is it?"`,

  patch_fails: () => `She has to be turned before the drive is lit. The nose leans on the ship, and the ship leans on Deck 4, and Deck 4 has nothing left to lean on.

${state.flags.ship_memory === "open_wound" ? `The seam was never sealed. It opens along its whole length, politely, one rivet after another.` : `The patch was cut thin. It goes in the middle, all at once, with a bang that puts out a lamp on the bridge.`} You hear the valves shut, a long way down, in a row. On the big board, ${nearlyAlone() ? `with most of its lamps off` : `where everybody can see it`}, the figure for the hull starts to change.

The heading is still good. You can have it, if you want it, and the ring will pay the rest. ${!nearlyAlone() ? `They've all seen the drawing with this in it. Several of them have seen it twice.` : `${lastOneName() ? `You've both` : `You've`} seen the drawing with this in it.`}`,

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

  outside_lock: () => {
    let t = `Somebody has drawn a small face on the work order. It's been up on the board for so long that somebody else has drawn it a hat. Frames twenty to twenty-eight, outer skin, nine plates. There has always been something worse to do, and that piece of the hull has had to take all of it.\n\n`;
    if (state.integrity < 45) t += `You put your hand on the wall there. It's ticking, like a car that's just been switched off.\n\n`;
    return t + `The plates are in a crate by the lock. There's a torch that has to be hit once before it lights. There are two suits, because nobody goes out alone. Whoever is in the other one has the far end of your line.\n\nYou're one of them. That leaves the line.`;
  },

  radio_desk: () => `The relay bay is the only room on the ship that's darker when somebody's in it. Vess turns the lamps off so that she can hear.

She has pulled the second chair out already. There's half a headset lying on it. "Twenty-three ten," she says, when you've sat down. "Nothing on any band. Commander present. I log you, you know. You come up as weather."

The nothing sounds like rain a long way off. The two of you listen to it for some time. Then her foot finds a rack under the desk and pushes it across to you. It's full of spools, in rows, with dates on them. "Six years of Dawnbreak listening. Most of it sounds like this." The foot taps the rack. "Some of it doesn't. We've time for two."`,

  radio_record: () => `There's a gap at the end of the rack, just wide enough for one more.

"That one's this year's," says Vess. She has the blank in her hand already, and she's been warming it. "We did one every year. It was so there'd be something to find. Most of them are just me. On one of them I'm asking if it's on." She looks at the blank. "I've loaded it twice since I came aboard, and I've taken it out twice. Choosing's the captain's job, and the last one was me. So it's you." She puts it into the machine, and she doesn't press anything. "What do we sound like, Commander?"${[state.flags.radio_one, state.flags.radio_two].includes("hail") ? "" : `\n\nIt's a little while before either of you notices the "we."`}`,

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
  }
});

Object.assign(TOLD_THIRD, {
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
  }
});

Object.assign(THIRD_LATE, {
  // scenes-80.js
  refuse_ring: () => `There's something new on Elias's rounds sheet. ENGINEERING, it says. WENT ROUND. PLUS 40 SECONDS. It says it for every watch, for eight days.

So you go and look. There's a strip of yellow tape across the engineering deck. Mira is behind it, with her arms folded.

"He can do his rounds without coming in here," says Mira. "I timed it."

"I didn't complain," says Elias. He has stopped with his toes just short of the tape, holding a tray of relays. "I wrote it down."

"You gave the order to vent the ring," Mira says to you. "I was at the board. He was standing well clear of the panel, and he asked for it." She still hasn't looked at him. "I've looked for a fault to mend. There isn't one. I can't work with him."

There's a yellow circle on the underside of her console. She has put herself in front of it.

Elias sets the tray down, and pushes it over the line with one foot.`,

  coat_done: () => {
    const others = CREW_ORDER.filter(who => who !== "elias" && isAlive(who)).length;
    return `You reach for your jacket in the dark, and it isn't your jacket. It's heavier, and it's warm all the way down.

You put the light on. It's a gray coat, and it was four blankets. Elias is outside, sitting next to your old jacket. He has folded it.

${{ rain: `You turn up the collar. You can't see him over it. "Weather," says Elias.`, supper: `You sit down on the deck beside him, to see. Nothing pulls. "Good," says Elias.`, first: `"The left sleeve's the first one that I ever made," says Elias. "The right one's the second. You'll see it."`,
      no: `"You've got a jacket," says Elias. "You said. I'd cut it out by then."` }[state.flags.coat] || ""}

There are ${coatButtons()} buttons, and they're all different. "Everybody gave me one," he says.${others > 1 ? ` "I didn't say what for. They've been very careful round me ever since."` : ""} ${coatLostLine()}The brass one's off a docking jacket. He has kept that since the first day.${coatHandsLine()}

There's a hole in the pocket. Your hand comes out by your knee. Somebody has hemmed it, in very small stitches.

"That's not a hole," says Elias. "That's so it's got two ways out."`;
  }
});
