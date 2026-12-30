// Sunsplitter — tellings-5-last-order.js
// The late crisis, the supper, the last order, and the days after it, told a second and a third way.
// How the tellings take turns, and what has to be true in all of them: src/tellings.js.

Object.assign(TOLD_AGAIN, {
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

  aftermath_seal: () => `You find Elias at a hatch that passed its inspection this morning. He signed for it. He has the wheel in both hands, and he's leaning.

"Ninety seconds," he says, as if you'd asked him the time. "That's what they gave me, on the pad. I shut it with ten still on the clock."

He gets another quarter turn out of it. There was never a quarter turn in it.

"It had a window," says Elias. "They'd come right up to the glass. Four of them, I knew. The rest I'd only have known to nod to." He lets go of the wheel, and looks at his hands, and takes hold of it again. "That's all there is. I don't have a second page."`,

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

  faction_split: () => {
    const f = state.flags, sac = f.vault_sacrifice, shape = ideologyShape();
    const near = closeSupper(); // SUN-SECOND-READING-01
    let t = near ? `You hear them from the corridor. There are two kettles going, because one was never enough, and everybody's talking at once.\n\nYou stand outside for a minute with your hand on the hatch. It sounds like one supper.${voicesFor("future").length && voicesFor("living").length ? ` If you listen for longer, it's two.` : ``}\n\n` : `You hear it from the corridor: two kettles, coming to the boil a little out of time with each other. There used to be one.${visibleLivingCrewCount() <= 4 ? ` There are hardly enough of you left to empty one.` : ``}\n\n`;
    t += fileFactionLine() + ownSupperLine(); // SUN-OWN-STORY-01
    if (roomFixed("kitchen") && smallStores()) t += supperAside(7, `One loaf has come up from the big kitchen. Everybody has worked out for themselves what a slice of it comes to, and nobody has said.\n\n`); // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += supperAside(7, near ? `The bread has come up from the big kitchen, and it has nearly gone.\n\n` : `The long table is laid for everybody. It has been laid since Tuesday. Somebody goes down twice a day to turn the bread over.\n\n`); // SUN-REBUILD-SHIP-01
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += supperAside(8, `Not so long ago the whole lot of them hung off one handrail and laughed until it hurt. You'd never know it tonight.\n\n`);
    else if (f.cards_night) t += supperAside(8, `Someone has left ${isAlive("tomas") ? "Tomas's cards" : "the cards"} on the shelf, exactly halfway between the two. No one has touched them.\n\n`);
    t += livesCupLine(); // SUN-EMPTY-PLACE-01
    t += supperAside(6, bareSupperLine());
    const seated = side => voicesFor(side).map(endingFirstName);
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

  // SUN-LAST-ORDERS-01: the log, open at a clean page. What is owed, the course and the price are the ones of the first telling.
  final_choice: () => {
    const f = state.flags, again = f.patch === "aborted";
    // Back from the form (reckon_summary): what the ship owes, the course and the price were read a minute ago.
    if (f.form && !again) return `You put the form down next to the log. There's one blank line in each of them.${nearlyAlone() ? `` : ` Everybody's still on the bridge, and they've all found something to look at.`}\n\nSo what do you write?`;
    const window = !!f.position_certain;
    const parts = [];
    if (again) parts.push(`You're back where you were. There's one line on the page in the log, and you've put another line through it.`);
    else {
      parts.push(nearlyAlone() ? `The log is open at a clean page. There's one more order to write down, and it's the last: where this ship is going.`
        : `Everybody has found a reason to be on the bridge. The log is open at a clean page. There's one more order to write down, and it's the last: where this ship is going.`);
      if (f.ship_memory === "jury_rig") parts.push(`You can hear the thin patch on Deck 4 from here. If you turn her hard, you'll be asking it to hold again.`);
      else if (f.ship_memory === "open_wound") parts.push(`Deck 4 never got its seal. If you turn her hard, that's where she'll open.`);
    }
    parts.push(again ? (f.planet === "committed" ? `She's still pointed at the planet. You've tried the hard turn once, and Deck 4 won't carry another.`
      : window ? `She isn't pointed at anything. Jiro's window at the planet is still on the board. You've tried the hard turn for it once, and Deck 4 won't carry another.`
        : `She isn't pointed at anything. You've tried the hard turn for the planet once, and Deck 4 won't carry another.`)
      : f.planet === "committed" ? `She's pointed at the planet, where you put her. You can leave her that way, or turn her, or let it go by.`
        : `She isn't pointed at anything. You could set a course for the planet, the one with no star${window ? `. There's one way in, and it's on the board` : f.planet === "deferred" ? `, that you told to wait` : ``}. You could also say that a ship doesn't have to be going anywhere.`);
    if (!again) { const order = holdOrder(); parts.push(landfallSaid(order.cost, order.need)); }
    if (f.last_tx_spent) parts.push(f.vess_logs ? `There won't be a last message. The window for it went to Vess's logs, all six years of them. Somebody out there might be reading them.` : !f.vess_intimate ? `There won't be a last message. The window for it went to the beacon of a dead ship, that had been saying its own name to nobody, and had never once been late.`
      : isAlive("vess") ? `There won't be a last message. The window for it was Vess's. She had one burst, and then it shut.` : `There won't be a last message. The window for it was Vess's. She had one burst, and then it shut. You've still got the record of it.`);
    if (!again) parts.push(lastOrderPerson());
    parts.push(`So what do you write?`);
    return parts.filter(Boolean).join("\n\n");
  }
});

Object.assign(TOLD_THIRD, {
  act3_crisis_declare: () => {
    const sac = state.flags.vault_sacrifice;
    let t = `Everybody has woken up with the same headache, and everybody has been too polite to mention it.

It's the scrubbers. Something has got into the trunks, and it's growing, and it has gone through a month of filters since midnight. You're still looking at it when the other alarm goes, up at the bow. That one's the vault. The spine that takes the heat away from it is full, and the frost on the hatch has begun to run.\n\n`;
    if (sac === "living") t += `At the fault you moved the vault's power to the corridors. It's had nothing in hand from that day to this.\n\n`;
    else if (sac === "future") t += `At the fault you moved the corridors' power to the vault. The scrubbers have had nothing in hand from that day to this.\n\n`;
    else t += `They both came out of the fault with less than they'd gone in with. Neither of them has had anything in hand from that day to this.\n\n`;
    t += isAlive("mira") ? `Mira is standing halfway between the two, with a pump in her arms. It's heavy, and she won't put it down. "I've got one of these," she says. "It'll cure whichever I put it on. The rest of us will have to go and be the pump for the other one. I can't tell you how long for."\n\n`
      : `There's one good pump left in the stores. It would cure whichever you put it on. The rest of you would have to go and be the pump for the other one, for as long as it took.\n\n`;
    if (isAlive("lena") && isAlive("jiro")) t += `"One of those is people breathing," says Lena. "I'm not going to be fair about it. Somebody else can be fair."\n\n"The other one's a hundred and forty thousand who can't say it," says Jiro. "So I'll be fair." He looks sorry, and he doesn't take it back.\n\n`;
    else if (isAlive("lena")) t += `"One of those is people breathing," says Lena. "I'm not going to be fair about it. Somebody else can be fair."\n\n`;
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

  // SPARE_PARAGRAPHS (src/engine.js) knows which of these can go when the supper runs long.
  faction_split: () => {
    const f = state.flags, sac = f.vault_sacrifice, shape = ideologyShape();
    const near = closeSupper(); // SUN-SECOND-READING-01
    let t = near ? `You're late for supper, and they've saved you a place. They've saved you two of them, as it turns out, one by each of the kettles. Everybody's shouting at you to come and sit down.\n\n${voicesFor("future").length && voicesFor("living").length ? `It takes you a moment to see that it's a question.` : `You take the nearest. They cheer, a bit.`}\n\n`
      : `You stop in the hatch of the galley with a cup in your hand. There are two kettles in there now, and you find that you have to think about it.${visibleLivingCrewCount() <= 4 ? ` It's a great many kettles for so few people.` : ``}\n\n`;
    t += fileFactionLine() + ownSupperLine(); // SUN-OWN-STORY-01
    if (roomFixed("kitchen") && smallStores()) t += supperAside(7, `There's a loaf from the big kitchen. Somebody has marked it out with a ruler before they cut it.\n\n`); // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += supperAside(7, near ? `There was bread, from the big kitchen. There's a crust, and somebody has kept it for you.\n\n` : `The bread's up from the big kitchen. It has been cut down the middle, very fairly, and each half has gone to a kettle.\n\n`); // SUN-REBUILD-SHIP-01
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += supperAside(8, `It isn't long since they were all in a heap at one end of a corridor with no weight on, crying with laughter. You'd have thought that it would last out the week.\n\n`);
    else if (f.cards_night) t += supperAside(8, `${isAlive("tomas") ? "Tomas's cards" : "The cards"} are on the shelf in the middle. Everybody knows whose deal it is.\n\n`);
    t += livesCupLine(); // SUN-EMPTY-PLACE-01
    t += supperAside(6, bareSupperLine());
    const seated = side => voicesFor(side).map(endingFirstName);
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
    const window = !!f.position_certain;
    const parts = [];
    if (again) parts.push(`You've rubbed it out with your sleeve. You can still read what it said.`);
    else {
      parts.push(nearlyAlone() ? `You wipe the big board on the bridge, and find the chalk. There's one order to go up on it: where the ship goes, for good.`
        : `Somebody has wiped the big board on the bridge, and put a new stick of chalk on the ledge. There's one order to go up on it: where the ship goes, for good. Everybody has come to see.`);
      if (f.ship_memory === "jury_rig") parts.push(`Deck 4 is still on its thin patch. It won't like being turned.`);
      else if (f.ship_memory === "open_wound") parts.push(`Deck 4 never did get mended. A long burn would go looking for that.`);
    }
    parts.push(again ? (f.planet === "committed" ? `She's still on the line for the planet. You've had one go at holding her to it with the hard turn, and Deck 4 nearly went. It won't give you another.`
      : window ? `She's not on the way to anywhere. There's Jiro's window at the planet, and you've had one go at the hard turn for it. Deck 4 won't give you another.`
        : `She's not on the way to anywhere. You've had one go at the hard turn for the planet, and Deck 4 won't give you another.`)
      : f.planet === "committed" ? `She's on the line for the planet. That was one of yours. You can hold her to it, or put something else.`
        : `There's a planet that she could reach, ice over rock, without a star.${window ? ` The way in is chalked up in the corner.` : f.planet === "deferred" ? ` You told it to wait.` : ``} You could also decide that this is a place, and that you've been living in it.`);
    if (!again) { const order = holdOrder(); parts.push(landfallSaid(order.cost, order.need)); }
    if (f.last_tx_spent) parts.push(f.vess_logs ? `You've no last message to send with it. The window went on six years of Vess's logs. You said yes to that, and you'd say it again.` : !f.vess_intimate ? `You've no last message to send with it. You used up the window on a beacon. It was a dead ship, telling nobody its name, and you thought that somebody ought to answer.`
      : isAlive("vess") ? `You've no last message to send with it. Vess had the window. She got one burst out of it, and she said what she'd wanted to.` : `You've no last message to send with it. Vess had the window. She got one burst out of it. It's in the record, and so is her voice.`);
    if (!again) parts.push(lastOrderPerson());
    parts.push(`What goes up on the board?`);
    return parts.filter(Boolean).join("\n\n");
  }
});

Object.assign(THIRD_LATE, {
  // scenes-117.js: the start, how they were brought, and who looks for the words
  farewell: (again, order, crowd, name) => `You've been told to hold on to something at ten o'clock. At ten the ship stops turning${again}, and ${crowd ? `all along the corridor you can hear things coming up off their shelves` : `a spoon comes up off the table and goes away by itself`}.

It's for them. If you let go of anything outside while she's turning, she throws it. If you wait until she's still, it keeps you company. ${order}

${crowd ? `You've made a line, from the cold section to the aft lock, and they've come along it from hand to hand. It didn't take long. They don't weigh anything.`
    : name ? `You take one end, and ${name} takes the other, and you bring them up from the cold section to the aft lock. It doesn't take long. They don't weigh anything.`
    : `You bring them up from the cold section to the aft lock, one at a time, by yourself. It doesn't take long. They don't weigh anything.`}`,

  farewellWords: (crowd, name) => crowd ? `They're all looking at you. There are words for this, and you know some of them. They're all about earth.`
    : name ? `${name} is looking at you. There are words for this, and you know some of them. They're all about earth.`
    : `There are words for this, and you know some of them. You say them over to yourself. They're all about earth.`,

  // scenes-78.js: the sheet, before the boxes that have been ticked
  left_sign: () => `There's a pen by the outer lock, hanging on a piece of string. It's still swinging. Whoever it was has gone.

They've taped up a sheet of paper. IF I AM OUTSIDE, YOU WILL COME BACK FOR ME, it says across the top. Under that is everybody aboard, one to a line, with a box for YES and a box for NO. There's a space at the bottom, about as wide as your name.

You wait for somebody to mention it. You wait until after supper, and then you go back and read it properly.`,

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

  // scenes-125.js
  order_hold: (alone, name) => `There's a key in the wall behind the pilot's seat. It's about as long as your finger, and it has never been turned. It lights the drive, and there's enough for one burn.

You've been round twice, looking for anything loose. ${!alone ? `Now everybody has found a wall, and sat down with their back to it. They look as if they're waiting for a bus.` : name ? `Now you and ${name} have found a wall, and sat down with your backs to it, as if you were waiting for a bus.` : `Now you've found a wall, and sat down with your back to it, as if you were waiting for a bus.`} For a quarter of an hour the wall's going to be the floor.`,

  order_endure: () => `On Thursday some of the stars go out.

They go down one side of the window, a few at a time. There's a thin gray line where they stop. That's the edge of the planet, and it's all of it that you're going to get. It takes about forty minutes to go by. If you'd lit the drive, you'd be on your way down to it by now.`,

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

  // scenes-115.js
  last_warm: coats => `People are going past their coats in their socks. There are ${coats} of them on the hooks outside the galley. It has been warm for a while. Nobody had liked to say so.`,

  last_warm_who: emb => ({
    jiro: `"It's still ${emb}," says Jiro. "I come and read it every night, and I've never once needed to. The light on it takes four watts. The galley has asked me for four watts, very nicely. I said that I'd put it to you."`,
    elias: `"Four watts," says Elias. "That's what it costs to see that. The galley wants it for a lamp." He doesn't look round. "I check it every night, last thing. They told me to ask you, Commander. So."`,
    mira: `"I can have the bulb out of there in two minutes," says Mira. "It's four watts. The galley wants a second lamp, and they sent me to see to it." She looks at the number. "I've been standing here for twenty."`
  }),

  last_warm_end: look => `Behind you somebody in the galley is singing, and all the others are telling them that those aren't the words.${look} It's about a dozen steps from here to there.`,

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

The lamp's still lit. They're all looking from it to you.`
});

// SUN-SHORT-HUBS-01: what you've left on the ship, all the way along. It stood in front of the last order, some two hundred words of it;
// now it is on the form that final_choice offers (reckon_summary), for whoever wants to look back. One a run, told three ways.
function lastOrderLooksBack() {
  const f = state.flags, breached = !isGameVersionBefore(loadedGameVersion, "0.25"), parts = [];
  if (toldThird()) {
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
    parts.push(roomsFinalLine().trim());
  } else if (toldAgain()) {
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
    parts.push(roomsFinalLine().trim());
  } else {
    const mem = f.ship_memory;
    let t = ``;
    // SUN-RECAP-HONESTY-01: from 0.25 every run has met the B-four breach (act3_lethal_elias_order),
    // where the patch or the seam let go and was closed by cartridges, the brace or Elias; say so.
    if (mem === "jury_rig") {
      t += breached
        ? `Deck 4's thin patch has already let go once, at B-four. A hard turn or a long burn would ask it to hold again.\n\n`
        : `Deck 4's thin patch has been humming for days. A hard turn or a long burn would ask it for more than it has.\n\n`;
    } else if (mem === "open_wound") {
      t += breached
        ? `Deck 4 has already opened once, along the seam that was never finished. ${state.flags.alarm_elias === "out" ? "The corridor at B-four is" : "B-four is"} closed now, not sealed. A long burn will find the soft place.\n\n`
        : `Deck 4 was never sealed. It's holding on remote valves and luck. A long burn will find the soft place.\n\n`;
    } else if (mem === "proper_seal") {
      t += `Deck 4's proper seal still holds. It was made out of what should have been food, and it doesn't make a sound when the drive runs.\n\n`;
    } else {
      t += `Nothing on Deck 4 is complaining, for once.\n\n`;
    }
    // SUN-CANON-FIXES-01 (item 17): offshift_mira's sixty-percent weld pays off as holding. Text only;
    // the dead fallback leaves her name out.
    if (state.flags.mira_fault_known) t += isAlive("mira")
      ? `Behind the panel at junction seventeen, Mira's weld is still holding: sixty percent, she said, ten either side. You still know which panel comes off in one move.\n\n`
      : `Behind the panel at junction seventeen, the weld rebuilt in the dark is still holding. You still know which panel comes off in one move.\n\n`;
    // SUN-OUTSIDE-SHIFT-01 (L-064): the plates from the shift outside. Text only.
    if (state.flags.outside_weld === "nine") t += `Between frame twenty and frame twenty-eight there are nine good plates, and nothing behind them ticks.\n\n`;
    else if (state.flags.outside_weld === "four") t += `Between frame twenty and frame twenty-eight, four plates of scrap are holding on out of stubbornness.\n\n`;
    else if (state.flags.outside_weld === "lockers") t += `Between frame twenty and frame twenty-eight, two plates are new. The other seven were traded for forty tins of fish.\n\n`;
    if (state.flags.sun_doctrine === "doctrine") t += `There are yellow circles going up all over the ship, and some of them are terrible. ${nearlyAlone() ? `You've begun to lose track of which are which.` : `People have begun to lose track of which are which.`}\n\n`;
    else if (state.flags.sun_doctrine === "scrubbed") t += `Where the yellow was there's gray paint, and in some lights you can still see a circle through it.\n\n`;
    t += bookMarksLine(); // SUN-THE-BOOK-01 (L-064)
    t += roomsFinalLine(); // SUN-REBUILD-SHIP-01
    if (state.flags.departure_truth === "plural") t += `Nobody ever did settle how everyone got aboard. ${nearlyAlone() ? `Nobody argues about it anymore.` : `People have learned to eat next to somebody who tells it differently.`}\n\n`;
    else if (state.flags.departure_truth === "records") t += `${nearlyAlone() ? `The records still say who got aboard, and how. Nobody asks them.` : `When people argue about who got aboard, somebody still quotes the records, and the argument stops.`}\n\n`;
    parts.push(t.trim());
  }
  return parts.filter(Boolean).join("\n\n");
}
