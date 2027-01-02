// Sunsplitter — scenes-163.js
// SUN-PLANET-YEAR-01: the first house on the ground, and who lives in it. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_house
// SPINE: year_doc (src/scenes-162.js) → here → year_roll (src/scenes-164.js).
// PRECONDITIONS: a run that has landed and gone on past day forty-one. At least five of the crew are alive.
// STATE WRITES: flags.year_house (one: one room, whoever lives in it | two: two rooms and a door between | give: somebody else
//   has it | none: nobody lives in it, and it's there for anybody).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker is gated by isAlive. A partner who has died is a thing on a shelf and a name.
// IMAGE: REUSE images/corridor_growing_light.jpg (people-free). Wanted: a small steel house against a hull, with one lit window.
// CHRONOLOGY: day fifty-eight. The gas went on the first building (winter_first), so this one is bolted.
// CANON: one partner, several or none (landfallPartners). Amara with Tomas is the two of them.
// ═════════════════════════════════════════════════════════════════

// One living partner (or Amara and Tomas). says: what they want. one, two, give: the buttons. Replies carry the same names.
const HOUSE = {
  lena: {
    says: () => [`Lena is lying on the floor in the chalk bed, with her boots on, to see if it's long enough.`,
      `Lena: It's a good house. It's four minutes from the medbay if I run, and I don't intend to run. ${state.dying && state.dying.lena ? `I've got months, and I'm not spending them in a corridor.` : `I want a chair that nobody has been sick in.`}`],
    ask: "Lena pats the floor beside her. What do you tell her?",
    one: ["One room. Move over.", "She gets the warm side, and you get her feet."],
    two: ["Two rooms, and a door between.", "One of you gets called out at night."],
    oneSays: [`It's up in two days. On the first night she puts both her feet on the backs of your legs. They're like two fish.`,
      `Lena: That's a medical procedure. Hold still. No, closer than that. I'll tell you when you're cured.`,
      `She doesn't tell you. In the morning she's still got hold of your shirt.`],
    twoSays: [`Lena: Separate rooms. Very grand. I knew a couple who had that. They had five children.`,
      `It's up in two days. Your bed is under a shelf of bandages by the second night. By the third, Lena's in it as well. She says that hers is full of books.`]
  },
  mira: {
    says: () => [`Mira: The bed's 1.4 meters. I measured us asleep. You take up ninety centimeters, and I take up what's left. I've added ten, so that's fair.`,
      `You ask her how she measured herself asleep. Mira goes red, and looks at the tape.\n\nMira: I estimated. I was awake. I was looking at you.`],
    ask: "She's holding out the chalk. What do you draw?",
    one: ["One room, and one bed.", "Leave off the ten centimeters."],
    two: ["Two rooms. One's for the tools.", "Something in there ticks, and I sleep."],
    oneSays: [`Mira rubs out the line and draws it again, closer in. It's the first time you've seen her make a thing smaller than it ought to be.`,
      `It's up in two days. On the first night she gets up twice to check the bolts. The third time, you hold on to her.`,
      `Mira: There are four hundred and twelve. I've only done two hundred. All right. They'll be there in the morning.`],
    twoSays: [`Mira: It isn't ticking. It's settling. I'll put it on the far wall.`,
      `It's up in two days, and the tools have the better room. They've got a heater. On the second night it's so cold on your side that the two of you go and sleep in there, under the bench, with the thing that ticks.`]
  },
  amara: {
    says: () => [`Amara: There's no window on this. I want a window. I know there's nothing to see, love. I want to be the one who says so.`,
      `She has chalked one in herself, over the bed, and it's bigger than the door. Then she has chalked you in, in the bed. She hasn't left out anything.`],
    ask: "Somebody's coming along the passage. What do you tell her?",
    one: ["One room, and your window.", "Rub me out before anybody sees."],
    two: ["Two rooms. You sing in your sleep.", "The window can go in yours."],
    oneSays: [`She rubs you out with her sleeve, slowly, and she takes care over it.`,
      `It's up in two days. The window's the size of a tea tray. On the first night you lie there under every blanket you own, with her cold nose in your neck, and you both look at it. It's completely black.`,
      `Amara: Would you look at that. Nothing. And it's all ours.`],
    twoSays: [`Amara: I do not sing. What do I sing?`,
      `You tell her. She's delighted. It's up in two days, and she shuts the door between you the first night, and sings it through the wall, all nine verses. Then it goes quiet, and the door opens.`,
      `Amara: It's perishing in there. Shove up.`]
  },
  sela: {
    says: () => [`Sela is standing in the chalk doorway. She hasn't gone in. She's waiting to be asked.`,
      `Sela: I have never lived in a house. I have read about them. There is a table, and there are two chairs, and people say, mind the step. I would like there to be a step.`],
    ask: "There's nowhere for a step to go. What do you tell her?",
    one: ["Come in. Mind the step.", "One room, two chairs, and a step."],
    two: ["Two rooms, and a step between.", "You've never had a room to yourself."],
    oneSays: [`She picks up her foot, very carefully, over nothing at all, and she comes in.`,
      `It's up in two days. The step's a piece of deck plate, and everybody falls over it. On the first night she lies with her head on your arm, and she's so quiet that you think she's asleep.`,
      `Sela: We are at home. I am only saying it. You do not need to do anything. You could move your other arm.`],
    twoSays: [`Sela: A room to myself. I would like to see what that is like. I do not think that I will like it.`,
      `It's up in two days. The first night you hear her, through the door, trying the chair, and then the bed, and then the chair. Then there's a knock.`,
      `Sela: It is a very good room. I have finished with it for tonight. May I come over the step?`]
  },
  vess: {
    says: () => [`Vess has been in and out of the chalk door eleven times. She shuts it behind her every time, and there's nothing there.`,
      `Vess: Status: it doesn't go anywhere! That's what I can't get over. You go to sleep in it, and you wake up, and it's in the same place. Is that what houses do? All of them?`],
    ask: "She shuts the door again, with you inside. What do you tell her?",
    one: ["All of them. One room, then.", "And you can answer the door."],
    two: ["Two rooms. You've got two doors.", "You can visit me. I might be in."],
    oneSays: [`It's up in two days. Vess wants to know which side of the bed is hers. You tell her that she can pick. She tries them both, and then she tries the middle, which has you in it.`,
      `Vess: Log entry. Position: here. Heading: none. Speed: none. Crew, two, and one of them has very cold hands.`,
      `A bit later, in the dark, she laughs. The joke was hers. She'd only just got it.`],
    twoSays: [`It's up in two days. At twenty-two hundred there's a knock on your side. You take your time getting there. She likes it that there's a door to wait at.`,
      `Vess: It's me! It's only me. I've come a long way. It was nearly a meter. Can I stop the night?`]
  },
  amara_tomas: {
    says: () => [`Amara: It's the one bed for the three of us, and himself wants the kitchen in it.`,
      `Tomas: Beside it. I said beside it. If I can reach the pot from where I'm lying, then nobody has to get up, and nobody gets cold feet, and nobody puts them on me.`],
    ask: "They're both in the chalk bed, one on each side. What do you tell them?",
    one: ["One bed. I'm in the middle.", "It's warm there, and I can referee."],
    two: ["Two rooms. One's for the turning over.", "Whoever turns over goes and does it there."],
    oneSays: [`It's up in two days. The pot's where he wanted it. Tomas turns over nine times in the first night, and you go with him, and so does the blanket.`,
      `Amara: That's the two of you got the blanket, and I've got the soup. I know which of us I'd sooner be.`,
      `She doesn't mean it. There's an arm round you before the spoon's in the sink, and it's reaching for him as well.`],
    twoSays: [`It's up in two days. Tomas goes next door to turn over, very politely, and he shuts the door behind him. You and Amara have the whole bed. You lie there. It's enormous.`,
      `Amara: Ah, this is desperate. Tomas! Come back in here and ruin it.`,
      `He's already on his way. He has brought his own pillow, and a slice of something.`]
  }
};

// Several partners. They've talked it over, and not about who gets the Commander.
const HOUSE_SEVERAL = {
  lena: { says: `Lena: We had a meeting. You weren't asked. Nobody in this is a prize, and nobody's a patient. Whoever steals the blankets sleeps by the door.`,
    one: `Lena: Somebody's elbow is in my liver. I know whose it is, and I know where the liver is. Move it.`,
    two: `Lena: Good. Some nights I want company, and some nights I want to read about kidneys. Nobody's taking turns. I'm not running a clinic.` },
  mira: { says: `Mira: I asked everybody how much room they need. Then I measured them, and they'd all lied. The bed's as wide as the house. There wasn't another way to do it.`,
    one: `Mira: I allowed for everybody lying straight. Nobody lies straight. I'll have to do it again with curves.`,
    two: `Mira: Then it's two beds, and one door. I won't put names on them. I tried a chart, and it was rude.` },
  amara: { says: `Amara: We've had it all out, love, over a pot of tea, and you can stop looking like a dog at a wedding. There was shouting. It was only about the window. I want a window.`,
    one: `Amara: Whose foot is that? No, don't tell me. Leave it where it is.`,
    two: `Amara: I like a door. You're not a cake, love, we're not cutting you up. Some nights I'll want the lot of you, and some nights I'll want my sleep.` },
  sela: { says: `Sela: I asked each person what they were afraid of, and I wrote it down. Then I read it out. It was the same thing every time, so we have crossed it off.`,
    one: `Sela: I had thought that it would be difficult to sleep. I can hear everybody. It is like the vault, except that somebody is eating.`,
    two: `Sela: That is sensible. Nobody will be counted, and nobody will be sent for. If a person wishes to be in the other room, that person will get up and go there.` },
  vess: { says: `Vess: Status: everybody's fine! We talked for three hours. I've never been in an argument with more than one other person before. It wasn't even an argument. I was quite ready for one.`,
    one: `Vess: I snore? Since when? Nobody ever told me. There wasn't anybody! Do it again, somebody, do how it goes.`,
    two: `Vess: So I can be in this one, and hear that there's somebody in that one. That's better than being in either of them. Is that odd? I think it's better.` },
  amara_tomas: { says: `Tomas: We talked about it over supper, like people. I did ask who'd be cooking, and there was a silence, so I think that's settled as well.`,
    one: `Tomas: I've counted the feet, and there's one too many. I don't want to know. I'm only saying that there's soup, if it's hungry.`,
    two: `Tomas: Two rooms will do nicely. I'll put the pot in the middle, and then everybody has to come past.` }
};

// Nobody: what people say when they've built it for the Commander. Two of whoever is left.
const HOUSE_ALONE = {
  tomas: `Tomas: You've slept ten steps from an alarm for half a year. We thought that you might like to sleep ten steps from nothing. I've put a shelf in. There's a cake on it. It's nearly a cake.`,
  elias: `Elias: One bed. One door. It's thirty steps from the bridge. I can do that in nine seconds if you shout. You won't need to shout.`,
  amara: `Amara: You can walk about in there with nothing on, love, and not one of us will know. We'll guess. We've a sweepstake.`,
  mira: `Mira: The bed's ninety centimeters. That's for one. It'd take another thirty on the left, if you ever needed it. I haven't said anything. It's only where I put the bolts.`,
  lena: `Lena: It's a prescription. One room, one chair, nobody in it. Take it once a day, lying down. If you bring the rota in with you, I'll have it out of your hand.`,
  jiro: `Jiro: The wall's four centimeters out on the north side. I've told everybody. Nobody minds. It's the first house here, so I've marked it on the map. I've put your name on it, in pen.`,
  sela: `Sela: We have all been inside it, to see if it was lonely. We went in one at a time. It is not. It is only quiet. You may not have met that before.`,
  vess: `Vess: I had forty rooms to myself, and I can tell you how it's done. You talk to the kettle. You don't let the kettle win. And you come out for supper. That's the main one.`
};

// A partner who has died: what there is of them. Nobody's words but the living's.
const HOUSE_KEPT = { lena: "Lena's mug, with the chip in it", mira: "Mira's steel rule, which is worn bright at one end", amara: "a jar of Amara's seed beans, with her big writing on it",
  sela: "Sela's gray coat, folded in four", vess: "one of Vess's wedges, for the door", tomas: "Tomas's second-best ladle" };
const HOUSE_LOST = {
  lena: `There's a chair. Nobody will say who put it in the drawing. It's on the side where the light's good, and it's the right height for somebody who never sat down.`,
  mira: `They've done it the way that she would have. Every line has been measured twice, and it's still crooked. Somebody has chalked next to it, SORRY, MIRA.`,
  amara: `There's a window in it. There's nothing out there to see. She'd have wanted one, and she'd have told everybody who came in that there was nothing to see.`,
  sela: `There are two hooks by the door. Nobody asked what the second one was for. It's been drawn a bit lower than the first.`,
  vess: `The door opens outward. It can't be wedged. They had a long discussion about that, and then they turned it round, so that it can.`,
  tomas: `There's a kitchen in it, and it's bigger than the bed. Nobody could draw it any smaller. They did try.`
};
const HOUSE_LOST_SAYS = {
  tomas: `Tomas: I've laid one place. Then I laid two. Then I stood there like a fool with a fork. You tell me how many, and that's how many it'll be.`,
  amara: `Amara: There's no right way to do it, love. I've looked. You can live in it, or you can hate the sight of it. I'll bring you your tea wherever you are.`,
  elias: `Elias: You don't have to live in it. You don't have to say why. I'll stand wherever you want me.`,
  lena: `Lena: You'll sleep badly in there. You're sleeping badly now. In there you can do it with the door shut, and nobody will ask how you are.`,
  sela: `Sela: I have said the name in there, once, aloud, so that the house would know it. I hope that was allowed.`,
  mira: `Mira: I made the bed 1.4 meters. I know that it's for one. I'd cut the plate before I thought. I can take it down. I'd rather not.`,
  jiro: `Jiro: I've put it on the map. I wrote two names beside it, and then I saw what I'd done. I haven't rubbed it out. I wanted to ask you.`,
  vess: `Vess: I talked to people who weren't there for six years. It's all right. You're allowed to. You only have to leave a gap, for the answer.`
};

// Who gets it, if the Commander gives it away: two people who are together, or whoever isn't a partner and is likeliest to be cold.
function housePair() { const key = doorPair(); return key ? DOOR_PAIRS[key].of : []; }
function houseGuest() {
  const mine = [...doorPeople(), doorThird()];
  return ["lena", "jiro", "tomas", "sela", "vess", "elias", "amara", "mira"].find(who => isAlive(who) && !mine.includes(who)) || "";
}
const HOUSE_THANKS = {
  lena: `Lena: I'm cold, I'm not homeless. Which wall's the heater on? That one's wrong. Move it, and I'll think about it. I've thought about it. Yes.`,
  jiro: `Jiro: I'd want it turned eleven degrees, to face the hill. It makes no difference. There's no sun. I'd know, that's all. Thank you. I should have said that first.`,
  tomas: `Tomas: For me? I'd only fill it with people. You know that I would. You'd never get another evening's peace out of it. Oh. That's why. Then yes, please.`,
  sela: `Sela: A house, for one person. I will not be in it very much. I will leave the door open and the lamp on, and people can come and be warm.`,
  vess: `Vess: Mine? With nobody in it? I've had that. Can I have it with people? Can I just say come in, and they come in?`,
  elias: `Elias: I've slept next to a door for half a year. This one's got an inside. Fine. I'll take it. You'd better come and show me what you do in one.`,
  amara: `Amara: Go on out of that. A house! I'll have it full of beans by Friday, love, and you'll be round every night to sit in them.`,
  mira: `Mira: I built it for somebody else. I know where all the mistakes are. I'd be lying there looking at them. Yes. Please. I'd like that a lot.`
};

// A partner who has died, when nobody living is with the Commander. Amara with Tomas, when only one of them is left, counts as well.
function houseLost() {
  if (doorPartners().length) return "";
  return doorLost() || (state.romance.amara_tomas ? ["amara", "tomas"].find(who => !isAlive(who)) || "" : "");
}
// A partner who has died, when somebody living is.
function houseAlso() {
  return doorPartners().length ? ["lena", "mira", "amara", "sela", "vess"].find(who => state.romance[who] && !isAlive(who)) || "" : "";
}
function houseKind() {
  const mine = doorPartners();
  return mine.length > 1 ? "several" : mine.length ? "single" : houseLost() ? "lost" : "nobody";
}
// The one door (winter_door, day fourteen), and where it is now.
function houseDoorLine() {
  const how = state.flags.winter_door, lost = houseLost(), pair = housePair();
  if (how === "ours") return `The door's coming with you. It's the one that you hung on day fourteen, and it's still the only one here that the ship can't shut.`;
  if (how === "hers") return `It hasn't got a door. There's only the one, and that's on ${lost ? `${crewFirstName(lost)}'s cabin` : `a cabin that nobody sleeps in`}. Nobody has even suggested it. They've found you a good thick blanket.`;
  if (how === "theirs") return `It hasn't got a door. You gave that to ${pair.length ? whatRemainsJoinNames(pair) : `somebody else`}, on day fourteen. This one has the front of a locker. It comes up to your chin.`;
  if (how === "turns") return `The one good door is still on the empty cabin, with the list beside it. There's been a vote. The house can have it, and the list stays up, in case.`;
  if (how === "open") return `It has got a door. It's the piece of plate that was leaning in the passage, with everybody's height on it. They've hung it with the marks on the outside.`;
  return `It hasn't got a door yet. It's got a place where one would go, and everybody who comes past pretends to knock.`;
}
// A cot, if there's going to be somebody to put in it.
function houseCot() {
  const f = state.flags, mine = doorPeople();
  if (f.child_coming && childWho()) return ` There's a small square in the corner. It's marked COT, and then, in another hand, TWO BLANKETS.`;
  if (!["noor", "asked"].includes(f.winter_cradle)) return ``;
  if (f.year_raise === "all") return ` There's a small square in the corner for ${FIRST_CHILD}'s cot. Every house is going to have one.`;
  return mine.includes(f.year_raise) ? ` There's a small square in the corner for ${FIRST_CHILD}'s cot. ${crewFirstName(f.year_raise)} drew it first, before the walls.` : ``;
}
function houseStart() {
  const f = state.flags, where = { porch: "beside the porch", garden: "against the garden wall", hall: "on the end of the hall" }[f.winter_built] || "against the hull";
  const who = { table: `It was settled at supper that you'd be asked what goes in it.`, you: `They've waited for you to say what goes in it.`, own: `Nobody was told to. People turned up with spanners.` }[f.year_lead] || ``;
  return `Day fifty-eight. There's plate for one small house, ${where}. It'll be the first one here. The gas is gone, so it's all bolts. ${isAlive("mira") ? "Mira" : "Somebody"} has chalked it on the deck, full size. ${who}${houseCot()}`;
}
// Two of whoever is left, closest first.
function houseVoices(lines, n) {
  const here = Object.keys(lines).filter(isAlive);
  return here.sort((a, b) => (state.trust[b] || 0) - (state.trust[a] || 0)).slice(0, n);
}
function houseExtra() {
  const third = doorThird(), also = houseAlso(), out = [];
  if (third && isAlive(third)) out.push(`${crewFirstName(third)} is leaning on the wall outside the chalk, and hasn't been forgotten. The bed has been drawn for three.`);
  if (also) out.push(`There's one shelf, over the bed. Somebody has already drawn what goes on it: ${HOUSE_KEPT[also]}. You didn't ask for that.`);
  return out.join(" ");
}
// Spoken lines are written "Name: words". The reply wants to know whose they are.
function houseReply(lines) {
  return lines.map(line => {
    const who = Object.keys(crew).find(key => line.startsWith(`${crew[key].first}: `));
    return who ? { who, text: line } : line;
  });
}
function houseGiveReply() {
  const pair = housePair(), who = houseGuest(), mine = doorPeople();
  const you = mine.length ? `You go back to ${state.flags.winter_door === "ours" ? `the room with the door on it` : `the bunk and the blanket on a wire`}. ${mine.length > 1 ? `Nobody minds. There's some complaining about elbows.` : `${crewFirstName(mine[0])} says that it was the right thing to do, and that your elbows are a disgrace.`}` : `You go back to your own bunk. Somebody has made it for you, and put an extra blanket on.`;
  if (pair.length) return [`You give them the chalk. ${whatRemainsJoinNames(pair)} look at the plan, and then at each other, and then they both start to rub out the same wall.`,
    `It's up in two days. Nobody sees them until the day after that. When they come out they've got each other's socks on.`, you];
  if (!who) return [`There's nobody here who isn't asked in already. So it goes up, and whoever's coldest has it for the night. There's a good deal of shivering at supper, and some of it's real.`];
  if (!yearWill(who)) return [`You ask ${crewFirstName(who)}. It goes quiet.`, `${crew[who].first}: No, thank you. ${[yearNo(), warmFinder()].includes(who) ? "You know why." : yearWhy(who) || "I'm all right where I am."}`.trim(),
    `So it goes up, and it stands empty. You leave the heater on, and you don't say anything. On the third night there's a light in it.`];
  return [HOUSE_THANKS[who], `It's up in two days. By the end of the first evening everybody has been round to see it, and most of them have stopped for supper.`, you];
}

registerScenes({

  // PRE: year_doc | WRITES: year_house, by choice | DEATH: none | IMAGE: REUSE images/corridor_growing_light.jpg (people-free)
  year_house: {
    image: "images/corridor_growing_light.jpg",
    text: () => {
      const kind = houseKind(), mine = doorPartners(), out = [houseStart(), houseDoorLine()], extra = houseExtra();
      if (kind === "single") {
        const hers = HOUSE[mine[0]], says = hers.says();
        // The shelf and the third one go with the door, so there are never more than six paragraphs.
        if (extra) out[1] += ` ${extra}`;
        out.push(...says, hers.ask);
      } else if (kind === "several") {
        out[1] += ` ${mine.length > 2 ? "They've all" : "They've both"} talked about who lives in it, without you, and nobody has come out of it cross.${extra ? ` ${extra}` : ``}`;
        out.push(...mine.slice(0, 3).map(who => HOUSE_SEVERAL[who].says), `They're ${doorPeople().length > 2 ? "all" : "both"} standing in the chalk bed, and there's a gap. What do you tell them?`);
      } else if (kind === "lost") {
        const lost = houseLost();
        out.push(HOUSE_LOST[lost], ...houseVoices(HOUSE_LOST_SAYS, 1).map(who => HOUSE_LOST_SAYS[who]),
          `It was meant for two. Who lives in it?`);
      } else {
        out.push(`You ask who it's for. Nobody answers. They're all looking at you, and somebody has tied a bit of red wire round the heater, in a bow.`,
          ...houseVoices(HOUSE_ALONE, 2).map(who => HOUSE_ALONE[who]), `It's yours, if you want it. Who lives in it?`);
      }
      return out.join("\n\n");
    },
    get choices() {
      const kind = houseKind(), mine = doorPartners(), pair = housePair(), guest = houseGuest(), lost = houseLost();
      const go = (key, text, reply) => ({ text, next: "year_roll", flag: { year_house: key }, reply: houseReply(reply) });
      const name = pair.length ? whatRemainsJoinNames(pair) : guest ? crewFirstName(guest) : "";
      const give = go("give", name ? `Give it to ${name}. ${mine.length ? "We've got a bunk." : "I've got a bunk."}` : "Give it to whoever's coldest. We'll take turns.", houseGiveReply());
      if (kind === "single") {
        const hers = HOUSE[mine[0]], third = doorThird() && isAlive(doorThird()) ? crewFirstName(doorThird()) : "";
        return [
          go("one", third ? `One room, for the three of us. It'll be a squeeze, and that's rather the idea.` : hers.one.join(" "), third
            ? [`It's up in two days. The first night nobody knows where to put their arms. Then ${third} says something, very low, about the heater, and it isn't funny at all, and all three of you laugh until the bed moves.`,
              `After that there's no trouble about the arms. In the morning there are three cups on the step, and one of them has been drunk out of by everybody.`] : hers.oneSays),
          go("two", third ? `Two rooms, and a door between. Nobody has to say where they'll be.` : hers.two.join(" "), third
            ? [`It's up in two days. The door between is shut for the whole of the first evening. Everybody is being considerate. It's awful.`, `At about midnight ${third} opens it to ask if anybody's awake. Everybody is. It doesn't get shut again.`] : hers.twoSays),
          give
        ];
      }
      if (kind === "several") {
        const a = HOUSE_SEVERAL[mine[0]], b = HOUSE_SEVERAL[mine[1]];
        return [
          go("one", "One room, and one enormous bed. Nobody's to keep score.", [`It's up in two days. There isn't any floor. You open the door, and you're in bed. On the first night it takes an hour to get everybody warm, and nobody's in any hurry about it.`, b.one, a.one]),
          go("two", "Two rooms, and a door between. Everybody gets somewhere to be cross.", [a.two, `It's up in two days. On the first night the door's shut for eleven minutes. Then somebody opens it, to see if it sticks, and nobody gets up to close it.`]),
          give
        ];
      }
      if (kind === "lost") {
        const on = crewFirstName(lost);
        return [
          go("one", `I do. Put ${on}'s name up. It was going to be for both of us.`, [`It's up in two days. There's one shelf, and there's one thing on it: ${HOUSE_KEPT[lost]}. You sleep on your own side. You'd thought that you might not.`,
            `In the morning there are two cups of tea on the step. Somebody made the second one out of habit, and then hadn't the heart to take it away. You drink them both.`]),
          give,
          go("none", `Nobody lives in it. Anybody can go in and sit with a name.`, [`It's up in two days. There's a bench in it, and a lamp, and ${HOUSE_KEPT[lost]}. For two days nobody goes in.`,
            `Then you go past one evening, and you can hear two people in there telling each other a story about ${on}. They've got it all wrong. You stand outside until the end. Then you go in, and you tell it properly.`])
        ];
      }
      return [
        go("one", "I do. One room, one chair. Anybody who knocks had better have brought food.", [`It's up in two days. You shut yourself in, and you sit down in the chair. It's so quiet that you can hear your own ears. You last for twenty minutes. Then you put your feet up, and you last until morning.`,
          `When you come out there's a line of plates along the step, with lids on. Everybody had brought food. Nobody had liked to knock.`]),
        give,
        go("none", "Nobody lives in it. It's for whoever can't sleep.", [`It's up in two days. You put in a lamp, and a kettle, and two chairs, so that nobody has to be in there by themselves unless they'd like to be.`,
          `On the third night you can't sleep, and you go. There's somebody in the other chair already. They push the kettle over with one foot. Neither of you says a word, and it's one of the better evenings you've had here.`])
      ];
    }
  }
});
