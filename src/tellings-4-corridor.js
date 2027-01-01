// Sunsplitter — tellings-4-corridor.js
// The corridor: its doors, and the orders that can lose Elias, Mira or Tomas, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
  bond_tomas: () => `There's a table in the galley with one short leg, and Tomas has fixed it with a folded seed packet. He's laying out cards on it. He puts seven down in front of you without asking if you know the rules.

You don't, and it turns out that it doesn't matter, because he tells you each one as you break it. He loses the first hand on purpose, and you both see him do it.

"I used to do nights on a hospital ward where people came to die," he says, sorting what he's been dealt. "It was a nice ward. It had a garden. I'd bring a pack of cards along, and I learned to ask before I sat down whether they wanted a priest or a witness. Nearly everybody wanted the witness, and nearly everybody was embarrassed to ask for one."

He looks up to see if it's your turn. It is.`,

  quiet_tomas: () => `Tomas is on the bench outside the grow bay with his boots off, letting his socks dry. He moves along, so that there's room for you.

${tomasConfider() ? `Tomas: I've been told something, at four in the morning, by one of us. They'd waited until everybody else was asleep. I gave my word about it.

Tomas: You get the figures from everybody, and you won't get this from anybody. I've broken my word on this ship before. I'd do it for you, if you asked me to.

He wriggles his toes. He'd plainly sooner that you didn't. Do you ask him who it was?` : `Tomas: I've been trying to work out what I'm for. ${bayBare() ? "Nothing's growing. But" : "The plants do most of the growing. But"} I'm the one who remembers that there was a man called Rourke, and that he took the crusts off his bread.

Tomas: So I'll tell you things like that. You'll have the figures already, from everybody else. I'd like you to have both.

He wriggles his toes, and he waits, as if there might be all evening.`}`,

  prom_make_tomas: () => {
    let t = `${bayBare() ? "Tomas is picking the dead sprouts out of a tray, one at a time. He says sorry to them, and puts them in a tin." : "Tomas is taking out every other sprout, so that the ones in between have room. He says sorry to them, and puts them in a tin."}

Tomas: It was the seed or me, out there in the annex. I did it with a pencil, every morning. You'll have noticed that I'm here, and a third of the seed isn't. I was hungry, and I decided it.`;
    if (state.flags.manifest_lie) t += `\n\nTomas: And you wrote down that the breach got it. So you lied for me, and now there's two of us in it. I'm not asking the Commander, then. I'm only asking you.`;
    return t + `\n\nHe puts the lid on the tin, and he looks at that instead of at you.\n\nTomas: One day you'll have to choose like that, and it'll be all of us. Which would you save, the people or the vault?`;
  },

  competence_watch: () => {
    let t = `For nine hours, nothing breaks. After the first two of them, people start to look worried.\n\n`;
    const say = {};
    if (isAlive("mira")) say.mira = `Mira has the auxiliary grid balanced. She has pulled up a stool, and she's watching it the way you'd watch a dog that has gone too quiet.\n\n`;
    if (isAlive("jiro")) say.jiro = `Jiro has taken a fix. The star catalog is nine years old, but nobody has told the stars. "That's us," he says, and he shows you a dot. He has shown it to everybody.\n\n`;
    if (isAlive("amara")) say.amara = `There's a tray that was written off as dead, and this morning it has eleven seedlings in it. "Who wrote that?" says Amara. She turns the card over, and it's her own writing. "Eejit," she says to it.\n\n`;
    if (isAlive("lena")) say.lena = `Lena's cabinet was built to hold four hundred vials. She has nine. She has given every one of them a label, and put them in order, with a good deal of room in between.\n\n`;
    if (isAlive("sela")) say.sela = `Sela is wiping the frost off every canister in the cold rack, so that the labels can be read. "This one was behind the others," she says. "Nobody would have looked for it until we needed it." She puts it at the front.\n\n`;
    return t + voicesInTurn(say, 3) + `The kettle works. It has a whistle, it turns out, and it goes right round the ring, and people come out of doors to look.`;
  },

  pair_fix_track: () => `You can hear them before you get there. It isn't shouting. It's two people reading numbers aloud, and neither of them will stop first.

It's about where the ship is. Jiro has a grease pencil, and one line on the board. Vess has her night log open against her chest, facing out, like somebody holding up a baby.

Vess: Bearing and signal strength, for eleven months, and I didn't skip my birthday. That's you, going by.

Jiro: It's three hundred and thirty bearings, taken from a wreck that was turning. This is one position. Forty kilometers either way.

Vess: It was a wreck with somebody awake in it.

Nobody says anything to that. Jiro writes the time down, because it's what he does when nobody says anything.

Vess: There's only one helm. So whose log is it, Commander, his or mine?`,

  patch_fails: () => `To get down to the planet, you've got to point the ship at it before you light the drive. So she's turning. The nose leans on the ship, and the ship leans on Deck 4, and Deck 4 has nothing left to lean on.

${state.flags.ship_memory === "open_wound" ? `The seam was never sealed. It opens along its whole length, politely, one rivet after another.` : `The patch was cut thin. It goes in the middle, all at once, with a bang that puts out a lamp on the bridge.`} You hear the valves shut, a long way down, in a row. On the big board, ${nearlyAlone() ? `with most of its lamps off` : `where everybody can see it`}, the figure for the hull starts to change.

You can have ${endingAhead() === "Landfall" ? `the planet` : `the heading`}, if you want it, and the hull will pay for it. ${!nearlyAlone() ? `They've all seen the drawing with this in it.` : `${lastOneName() ? `You've both` : `You've`} seen the drawing with this in it.`}`,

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
    const say = {};
    if (isAlive("lena")) say.lena = `Lena takes her pills with it, at eighteen minutes past, by her watch. "It isn't a race," she says, with her mouth full, to everyone. "Chew."\n\n`;
    if (isAlive("elias")) say.elias = `Elias is on his feet at the end of the bench, by the hatch, in case. He holds his bowl out again without a word. Tomas looks as if he has been given a medal.\n\n${livesMealLine()}`;
    if (isAlive("mira")) say.mira = `${f.trays_dead ? `` : `"It's forty percent better than the paste," says Mira. "I measured. It also tastes of something, and I can't measure that." `}${f.trays_dead ? "Mira" : "She"} looks at the pot until somebody passes it to her. It takes three goes for her to be done.\n\n`;
    if (isAlive("jiro")) say.jiro = f.trays_dead ? `"I'd like it noted that this isn't in season," says Jiro. "Strictly, it has never been in one."\n\n` : `"This was a seed," says Jiro. He holds a leaf up to the lamp. "It has taken exactly as long as it takes. I'd forgotten that anything did."\n\n`;
    if (isAlive("amara")) say.amara = `Amara sees who hasn't got anything to drink, and it's always whoever did the pouring. She does theirs.${["table", "both"].includes(f.amara_rows) && !f.trays_dead ? ` "The pepper's four flowers," she says. "So that's dinner for four bees, if we'd bees."` : ``}\n\n`;
    if (isAlive("sela")) say.sela = `Sela asks if she may say something first, although everybody has started. It's a number. It's how many of you there are. She looks at each person as she gets to them, so that they know they've been counted.\n\n`;
    if (isAlive("vess")) say.vess = `Vess has left the headset in the relay bay. She keeps putting a hand up to where it goes. "Nothing's on," she says. "I checked. It's just this." She seems to think that it's a good program.\n\n`;
    return (t + mealVoices(say)).trim() + mealAsks();
  },

  warmth_music: () => {
    let t = `There's music in the empty berths. It's coming out of a speaker no bigger than a fist, tied to a post with wire and turned down low. Somebody on Earth put these songs in this order, for a party, or a long drive. Now it has two hundred and fourteen beds to play to.\n\n`;
    t += isAlive("vess")
      ? `Vess is on the deck at the end of the row, with her back against the last bunk. "I used to read them their names," she says. "Now I put this on. It's the same watch."\n\n`
      : `${nearlyAlone() ? "You never found out who put it there" : "Nobody will tell you who put it there"}. It's on a timer, and it comes on by itself.\n\n`;
    if (isAlive("sela")) t += `Sela is at the other end with her eyes shut. One finger is moving. "They are one bed short of a full row," she says. "I am in it."\n\n`;
    if (musicAsked()) return t + `Elias has his hand on the switch. He hasn't pressed it.\n\nElias: I do this row at four every morning, and I go by ear. I can't, with that. Does it stay on, Commander?`; // SUN-WEAKEST-TEN-01
    return t + (nearlyAlone() ? `You came through on your way to somewhere else. You walk a little slower, and you leave it on.` : `People come through on their way to somewhere else. They walk a little slower, and they leave it on.`);
  },

  warmth_laughter: () => {
    let t = `Somebody is about to tell a joke, round the corner from you. You stay where you are, because they'll stop if they see you.\n\n"It's one of Rourke's," they say first, the way you'd say grace. `;
    t += isAlive("vess") ? `It's Vess. She leaves all the gaps in the wrong places, very carefully, and she gets to the end.` : `They leave all the gaps in the wrong places, and they get to the end.`;
    t += ` It isn't a good joke. The other one laughs, and it's a terrible noise, like something falling down a ladder, and it goes on for longer than the joke did.`;
    if (LIVING_CREW_KEYS.filter(isAlive).length <= 3) t += `\n\nThere used to be a whole table of them at this hour. You stand there, and you listen as hard as you can.`;
    t += `\n\nThey get to their feet when you come into a room. They always have, and it finishes whatever they were doing. Do you go in?`; // SUN-WEAKEST-TEN-01
    return t;
  },

  outside_lock: () => {
    let t = `Somebody has drawn a small face on a work order. It has been up on the board for so long that somebody else has given it a hat. It's for nine plates on the outside of the hull, and they're wearing through.\n\n`;
    if (state.integrity < 45) t += `You put your hand on the wall there. It's ticking, like a car that's just been switched off.\n\n`;
    return t + `The new plates are in a crate by the lock, next to two suits. You're putting one of them on, and it's a job for two people on one line. Whose name goes next to yours?`;
  },

  radio_desk: () => `The relay bay is the only room on the ship that's darker when somebody's in it. Vess turns the lamps off so that she can hear.

She has pulled the second chair out already. There's half a headset lying on it. "Twenty-three ten," she says, when you've sat down. "Nothing on any band. Commander present. I log you, you know. You come up as weather."

The nothing sounds like rain a long way off. The two of you listen to it for some time. Then her foot finds a rack under the desk and pushes it across to you. It's full of spools, in rows, with dates on them.\n\nVess: Six years of Dawnbreak listening. Most of it sounds like this. Some of it doesn't. We've time for two.`,

  radio_record: () => `There's a gap at the end of the rack, just wide enough for one more.

"That one's this year's," says Vess. She has the blank in her hand already. "We did one every year. It was so there'd be something to find. Most of them are just me. On one of them I'm asking if it's on." She looks at the blank. "I've loaded it twice since I came aboard, and I've taken it out twice. Choosing's the captain's job, and the last one was me. So it's you." She puts it into the machine, and she doesn't press anything. "What do we sound like, Commander?"`,

  jiro_gap: () => {
    if (!isAlive("jiro")) return `There's nobody at the chart table. Somebody has put the lid on the pencils.`;
    let t = `The tracker takes the fixes now, and it doesn't need any help with them. Jiro is at the chart table anyway. He gets up every four hours, and he comes and looks over its shoulder.\n\nHe has all ${blisterDays()} of his days in a stack in front of him, and he has stopped at the fourteenth.\n\n`;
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
    let t = `Something has been rattling behind the galley heater for a week. You put your arm in as far as the shoulder, and you pull out a slate.\n\nIt says THE COMMANDER, and it's underlined twice. There's a column of things that you might do, and a column of odds. Your crew have been betting on your orders.\n\n`;
    t += `Jiro has stopped in the hatch with an empty cup.\n\nJiro: It was already going when I came aboard. I only keep it. When I got it, the odds didn't add up to anything.\n\n`;
    const settled = [
      { vote: `"Asks everybody about the private stores." Nobody had a thing on that.`, seize: `"Takes the private stores." They'd nearly all gone for that one. They'd nearly all had something to hide.`, ignore: `"Keeps quiet about the private stores." It paid out in fish, and nobody would say whose.` }[f.stores],
      { self: `"Goes in there in person." It was nine to one against. Whoever won it hasn't had to wash a sock since.`, cut: `"Cuts them out." It was even money, and it was settled in desserts.`, vent: `There's one with nothing beside it. It only says "the valve." Nobody has rubbed it out, and nobody has put a mark on it.` }[f.crisis]
    ].filter(Boolean);
    if (settled.length) t += settled.join("\n\n") + `\n\n`;
    t += `Two bets are still open. One is whether you'll let the yellow circles be, or paint over them. The other is your very last order, and whether it'll be to ${bookCommitted() ? "keep the" : "set a"} course for the planet. They have that one at ${bookHoldOdds()} in ten.\n\n`;
    const stakes = Object.entries({
      elias: `Elias is on yes, with a jacket. It's been mended.`, mira: `Mira is on yes, for a week of going first in the hot shower.`, vess: `Vess is on yes, with a spoon.`,
      tomas: `Tomas is on no, with his good socks.`, amara: `Amara is on no, with a tomato that hasn't grown yet.`, lena: `Lena is on no. She has put up a whole night's sleep.`,
      sela: `Sela has the same blanket on yes and on no, and a note, in small tidy letters: "Either way, may I be there?"`
    }).filter(([who]) => isAlive(who)).map(([, line]) => line);
    if (stakes.length) t += bookSome(stakes).join(" ") + `\n\n`;
    return t + `Jiro: Nobody is on there for dying. Somebody asked me to put it in. I told them that the book was shut, and I went for a walk.${bookPinnedThere() ? `\n\nThere's one page folded back on itself, with a pin through it.` : ``}`;
  },

  act3_lethal_elias_order: () => {
    const f = state.flags;
    let t = {
      proper_seal: `You're on Deck 4, with Elias. The seal that you paid for is holding. It's the wall next to it that has folded. The door at Station B-four has jammed, and you can hear the air going.`,
      open_wound: `You're on Deck 4, with Elias. The seam that nobody mended has split. The door at Station B-four ought to shut it off, but it has jammed, and you can hear the air going.`
    }[f.ship_memory] || (!f.ship_memory ? `You're on Deck 4, with Elias. The wall has split. The door at Station B-four ought to shut it off, but it has jammed, and you can hear the air going.` : "") || `You're on Deck 4, with Elias. The patch has come off, one bolt at a time. The door at Station B-four ought to shut the hole off, but it has jammed, and you can hear the air going.`;
    t += `

Elias: Six minutes. Then it's in the bunks. The last of the good sealant would shut it. Or we blow the brace off, outside, and the door drops. The hull's never as strong again.

${eliasByHand(`Elias: Or I go in, and hold the handle down. That takes longer than there's air in the suit. If it's that, nobody opens up until the gauge is flat.`)}`;
    return t + eliasHidOneLine() + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias") + `\n\nElias: What's the order, Commander?`;
  },

  act3_lethal_mira_board: () => {
    const f = state.flags;
    let t = `The deck is shaking, and you can feel it in your teeth. You're outside the drive bay, with Mira. Two pumps in there are pushing against each other, and the switch between them has stuck.

Mira: It has welded. ${{
      burn: "The capacitors would have kicked it open, and we burned the capacitors. ",
      risk: "It's been carrying my cross-tie, and it didn't complain. "
    }[f.power] || ""}We've got twelve minutes until the heat gets to the wall, and there's nothing behind the wall.

Mira: ${{
      loop: `Your tank bought this loop three weeks. `,
      medical: `The tank for it went on my arm. `,
      split: `Half a tank was never going to last. `
    }[f.coolant] || ``}The sealed reserve would break the weld, if we flood the bay with all of it. Or we throw the loop overboard, and a piece of the drive goes with it.

${miraByHand(`Mira: Or somebody goes in, and brings the pumps together by hand. That's the repair. The wall lasts that long. The suit doesn't.`)}`;
    if (!isWary("mira") && state.romance.mira && state.pursuit.mira) t += `

She takes the command key off over her head. She puts it in your hand, and shuts your fingers on it.

Mira: I'd go in. You've got two other ways to stop it. Don't decide it because of the two of us.`;
    else if (!isWary("mira")) t += hasMark("mira", "drive_first") ? `\n\nMira: You told me that the ship comes first. It's still up on the board. I'd like to hear you read it out.`
      : hasMark("mira", "people_first") ? `\n\nMira: You told me that the people come first. I'm one of them. I'm also the only one who can mend this.`
      : `

Mira: It has to be me. Only I can tell which pump is lying. I meant to teach somebody.`; // SUN-FEWER-TAPS-01: one of the three
    return t + livesBoardLine() + roomsWayLine("mira") + miraTakesYouLine() + `\n\nMira: So do we spend something${isWary("mira") ? `, or throw something away` : `, or do you send me in`}?`;
  },

  tomas_break: () => {
    const f = state.flags;
    let t = `Tomas has washed the same bowl three times. When he turns round, his face isn't the one that he brings to supper.\n\n`;
    t += {
      future: `Tomas: You'd settled it for the vault before I ever got here. So I went round the ring, to see who it was settled on. ${nearlyAlone() ? `There's nobody at the far end now, and no lights. I said good night to it in the dark.` : `They've no lights at the far end. I said good night to them in the dark.`}`,
      living: `Tomas: You picked us. I looked at the vault board, after, and it used to be a bigger number. I went to say thank you for it, and I couldn't. I don't know what that makes me.`
    }[f.vault_sacrifice] || `Tomas: ${nearlyAlone() ? `They told me things, the ones who were dying, and the ones who'd just have liked to be let off. I said the right thing.` : `They tell me things, the ones who are dying, and the ones who'd just like to be let off. I say the right thing.`} I've a cupboard of it. I went to the cupboard this morning, and I could see the back.`;
    t += `\n\n`;
    const table = diedAtTomasTable(), names = whatRemainsJoinNames(table);
    if (f.crisis === "vent") t += `There are more bowls out than there are people.\n\nTomas: That's Amara's, and that's Sela's. I never sat down with either of them.${table.length ? ` I did with ${names}. I put ${table.length > 1 ? "those" : "that one"} out last.` : ``}\n\n`;
    else if (table.length) t += `There are more bowls out than there are people.\n\nTomas: ${table.length > 1 ? `Those are for ${names}` : `That's for ${names}`}. I can't get out of the habit of setting a place.\n\n`;
    return t + `Tomas: I can't go on ${nearlyAlone() ? `saying` : `telling them`} that it's free, being kind. One of these nights I'm going to cry into ${nearlyAlone() ? `your` : `somebody's`} supper. I'd sooner that you knew first.

${tomasAsks(name => `Tomas: ${name} came to me last night, to ask if you'd open a hatch for one of us, with the vault on the other side of it. I said yes before I'd heard the end of the question.`,
  `Tomas: I asked myself last night if you'd open a hatch for me, with the vault on the other side of it. I said yes. I'd have said it to anybody.`)}

${leftSignTomasLine()}Tomas: I don't know what you'd do, though. Nobody does but you. Was I telling the truth?`;
  }
});

Object.assign(TOLD_THIRD, {
  act3_lethal_elias_order: () => {
    const f = state.flags;
    let t = `There's a sheet of paper on the deck outside Station B-four, and it's moving. ${{
      proper_seal: `Your seal is as good as the day that you paid for it. It's the frame beside it that has bent, and pushed the door out of its track.`,
      open_wound: `The seam that people have been walking past a little faster every week has cracked from end to end, and pushed the door out of its track.`
    }[f.ship_memory] || (!f.ship_memory ? `The wall has cracked from end to end, and pushed the door out of its track.` : "") || `The patch has gone the way that a shirt goes, one button and then all of them. It has pushed the door out of its track.`} Elias puts his boot on the paper.

Elias: Six minutes, and it's where people sleep. All of the good sealant would drive that door home. Or there are charges on the outside brace. Blow them, and it falls shut. That side of the ship's weaker for good.

${eliasByHand(`Elias: Or it's me, in there, on the handle. The suit hasn't got the air for it. If I knock, you don't open.`)}`;
    return t + eliasHidOneLine() + leftSignOrderLine() + livesOrderLine() + livesRoundsOrderLine() + roomsWayLine("elias") + `\n\nElias: Right. Is it the sealant, ${isWary("elias") ? `or the brace` : `the brace, or me`}?`;
  },

  act3_lethal_mira_board: () => {
    const f = state.flags;
    let t = `Mira is talking to the drive, in the voice that you'd use to a horse. The paint on the bay door has started to blister.

Mira: The two pumps have fallen out, and they're shoving at each other. The cutout has welded shut. ${{
      burn: "The capacitors would have shocked it loose. ",
      risk: "My cross-tie did that. "
    }[f.power] || {
      loop: `It's had its tank. `,
      medical: `Its tank went on my arm. `,
      split: `It's had its half a tank. `
    }[f.coolant] || ""}In twelve minutes the heat's in the wall. Then we don't have a wall.

Mira: The sealed reserve goes in, all of it, and the cold cracks the weld. Or we cut the collar, and the whole loop goes over the side. We don't get that piece of the drive back.

${miraByHand(`Mira: Or I go in to the board, and you shut the door behind me. That one mends it. It takes longer than the suit's good for, so I wouldn't come back out.`)}`;
    if (!isWary("mira") && state.romance.mira && state.pursuit.mira) t += `

Her command key is on a cord round her neck. She takes it off, and puts it round yours, and gets it to hang straight.

Mira: You can't just ask me not to. I'd stay. So use one of the others, or don't ask.`;
    else if (!isWary("mira")) t += hasMark("mira", "drive_first") ? `\n\nMira: You said that the ship comes first. I wrote it on the board, because I agreed with you. I still do. It's harder to read from here.`
      : hasMark("mira", "people_first") ? `\n\nMira: You said that the people come first. You didn't say what to do when one of them's the only way to mend it.`
      : `

Mira: You'd need to know what they sound like when they're about to stop. I'm the only one who's ever sat and listened.`; // SUN-FEWER-TAPS-01: one of the three
    return t + livesBoardLine() + roomsWayLine("mira") + miraTakesYouLine() + `\n\nMira: It's your order. How do I stop this?`;
  },

  tomas_break: () => {
    const f = state.flags;
    let t = `Tomas asks you to help him carry something. When you get to the grow bay, there isn't anything to carry. He shuts the door behind you both, and his hands aren't steady.\n\n`;
    t += {
      future: `Tomas: It was settled for the vault before I came aboard. I go round the cold end at night with a lamp${nearlyAlone() ? `. There's nobody left there to thank me for it` : `, and they thank me for it`}. Last night I went out into the passage and swore.`,
      living: `Tomas: You kept us warm. I had a hot dinner on Tuesday, and I enjoyed it. Then I thought about what had paid for it, and I went on enjoying it. I've not been right since.`
    }[f.vault_sacrifice] || `Tomas: ${nearlyAlone() ? `I said the thing that I say last night, to an empty bunk.` : `Somebody came and cried at me last night, and I said the thing that I say.`} I was listening to me, and I thought, he's very good at this. I don't believe that he means a word of it.`;
    t += `\n\n`;
    const table = diedAtTomasTable(), names = whatRemainsJoinNames(table);
    if (f.crisis === "vent") t += `There's a crate by the door with cups on it. The tea in them has gone cold.\n\nTomas: One's for Amara, and one's for Sela. We were never at a table together, not on this ship.${table.length ? ` I was with ${names}. I pour ${table.length > 1 ? "theirs" : "that one"} last.` : ``}\n\n`;
    else if (table.length) t += `There's a crate by the door with ${table.length > 1 ? "cups" : "a cup"} on it. The tea has gone cold.\n\nTomas: I still pour for ${names}. It would feel rude to stop.\n\n`;
    return t + `Tomas: ${nearlyAlone() ? `I was who they came to.` : `I'm who they come to.`} There isn't one of those for me. I don't think that I can do it for much longer.

${tomasAsks(name => `Tomas: This time it was ${name}, wanting to know if the Commander would come. They all ask it, sooner or later, and I always say that you would.`,
  `Tomas: They all wanted to know if the Commander would come for them, sooner or later, and I always said that you would. Now there's only me to ask.`)}

${leftSignTomasLine()}Tomas: I've never once asked you${state.flags.left_sign ? ", not out loud" : ""}. So I'm asking. Is it true?`;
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
