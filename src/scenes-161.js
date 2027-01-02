// Sunsplitter — scenes-161.js
// SUN-PLANET-YEAR-01: warm ground, and the walk to it. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_warm, year_ice
// SPINE: year_no (src/scenes-160.js) → year_warm → year_ice → year_book (src/scenes-162.js). year_ice is only for a run where the
//   Commander went, and somebody with them.
// PRECONDITIONS: a run that has landed and stayed for the year, so at least five of the crew are alive.
// STATE WRITES: flags.year_walk (a crew key | pair | wait), flags.year_ice (say | stand | ask).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: the dead are talked about, and never speak. Every speaker is gated by isAlive.
// IMAGE: REUSE images/bridge_in_cloud.jpg and images/ending_landfall_ice.jpg (people-free). Wanted: a sled and one lamp in falling snow.
// CHRONOLOGY: day 47, and days 48 and 49.
// CANON: whether there is water under the ice, or anything alive, isn't answered. The rock is warm, and nobody says why.
// ═════════════════════════════════════════════════════════════════

const yearHe = who => ["elias", "tomas", "jiro", "rourke"].includes(who) ? "he" : "she";
// Whoever could walk nine kilometers: anybody but the one with a child coming (src/scenes-133.js).
function warmFit() { return yearHere().filter(who => isAlive(who) && who !== childWho()); }
function warmFinder() { const fit = warmFit(); return ["jiro", "mira"].find(who => fit.includes(who)) || fit[0] || ""; }
// The finder if the answer is yes; then the closest who says yes; and if everybody says no, the angriest, who has something to say to you.
function warmWalker() {
  const fit = warmFit(), finder = warmFinder(), angry = yearAngriest();
  return [finder, ...fit].find(who => who && yearWill(who)) || (fit.includes(angry) ? angry : finder);
}
function warmPair() {
  const finder = warmFinder(), rest = warmFit().filter(who => who !== finder);
  return [finder, rest.find(yearWill) || rest[0]].filter(Boolean);
}

const WARM_FOUND = {
  jiro: `Jiro: Nine kilometers. There's a ring of frost, two hundred meters across, and the middle's bare. I've measured it on six nights. Eleven degrees, in the rock. That's above freezing.`,
  mira: `Mira: I was checking the outside gauges, and one of them was wrong. It wasn't wrong. There's bare rock nine kilometers off, and it's at 11 degrees.`,
  lena: `Lena: It's warm. Nine kilometers off, eleven degrees, in the rock. I can't sleep, so I read the gauges. They're like patients. One of them had a temperature.`,
  elias: `Elias: Bare rock. Nine kilometers, bearing zero four zero. Eleven degrees. I saw it on the night watch. I checked it on five more.`,
  tomas: `Tomas: There's a patch nine kilometers off where the frost won't settle, and the gauge says that the rock's at eleven degrees. I've kept soup at less.`,
  amara: `Amara: There's warm ground, love. Nine kilometers off, eleven degrees in the rock. I've started seeds in worse. I've slept in worse.`,
  sela: `Sela: There is a place nine kilometers away where the rock is warm. It is at eleven degrees. I have looked at it every night for a week, in case I was only hoping.`,
  vess: `Vess: Status: warm! Nine kilometers off, in the rock, eleven degrees. I was listening for ships. There aren't any. So I listened to the ground.`
};
const WARM_YES = {
  jiro: `Jiro: It's 9,040 meters. I've written out the bearings, there and back. The bottles want changing at the halfway mark. I've got a bag packed. Yes.`,
  mira: `Mira: Yes. I want to see what the runners do after four kilometers. I'd also like to go with you. Those are two separate reasons.`,
  lena: `Lena: Yes. Don't look at me like that. I've got some months, and I'm not spending all of them in a room. You'll carry the bag.`,
  elias: `Elias: It's a bad idea. Two days outside, two days of air, nothing spare. Yes. I'll check your suit myself.`,
  tomas: `Tomas: I'd like that. I've never walked nine kilometers to anywhere without somebody giving me supper at the end, so I'll bring the supper.`,
  amara: `Amara: Ah, go on, so. Two days with nobody asking me when the beans are ready. I'd have gone with you for less, love.`,
  sela: `Sela: Yes. I have not been asked to go anywhere before. I have only been sent. I would like to go with you.`,
  vess: `Vess: Yes! Sorry. I said yes before you'd finished. Status: boots on. I've had them on since breakfast.`
};
// Nobody has said yes. This one comes all the same.
const WARM_ANYWAY = {
  jiro: `Jiro: You'd miss it by three hundred meters, on your own. I've worked it out. I'll come for the bearings.`,
  mira: `Mira: I'm coming for the sled. You'd overload the left side.`,
  lena: `Lena: I'm still coming. Somebody has to bring you back with all your fingers, and I haven't finished being angry with you.`,
  elias: `Elias: Nobody goes out alone. That's the rule, whoever it is. I'll come.`,
  tomas: `Tomas: I'll go with you, thank you. I don't think that anybody should have to eat out there by themselves. I'd say that of anyone.`,
  amara: `Amara: I'll go, Commander. Two days on a rope, and you'll have nowhere to walk off to while I'm talking.`,
  sela: `Sela: I will come. I do not forgive you. I also do not want you to die, and I have decided that those are different things.`,
  vess: `Vess: I'll go. I know what it's like when nobody comes with you. That's the only reason. Status: still cross.`
};
const WARM_BACK = {
  jiro: `Jiro: It's eleven degrees. I was out by four meters, on the distance. I've apologized to the map.`,
  mira: `Mira: It's 11.2 degrees, by hand. I'd told everybody 11. I've corrected it.`,
  lena: `Lena: It's a pulse. It isn't, I know that, don't write it down. But I put my hand on it, and I thought so.`,
  elias: `Elias: It's there. It's warm. You could stand a building on it.`,
  tomas: `Tomas: I sat down on it, in my suit, and it was like a step outside a kitchen, when the oven's been on all day. I didn't want to get up.`,
  amara: `Amara: It's real, love. I lay down on it. I'd have stayed there, if I'd had anything to breathe.`,
  sela: `Sela: It is warm. I knelt down, because I did not know what else to do. Then I felt foolish, and then I did not.`,
  vess: `Vess: Status: it's warm! You can feel it through the glove. I didn't know that ground did anything. I thought you just stood there.`
};
const WARM_WAITED = {
  jiro: `Jiro: That's the thirty-first lap. At that point you'd have been 6.2 kilometers out. I'm only saying where you'd have been.`,
  mira: `Mira: That would have been 6.2 kilometers out. It's my weld, and I'd told everybody that it was good. I'm doing both of them again.`
};

// ─── What the two of you talk about, in the snow ───

// Who each of them would bring up first, when more than one was lost.
const ICE_NEAR = { lena: ["elias", "tomas"], elias: ["lena", "tomas"], mira: ["jiro", "lena"], tomas: ["lena", "elias"], amara: ["tomas", "mira"], jiro: ["mira", "lena"], sela: ["vess", "lena"], vess: ["elias", "lena"] };
// Somebody who died of an order, or who was left behind. Rourke, only if it was you who had his treatment stopped. "" if nobody was lost.
function iceLost() {
  const dead = [...new Set(state.dead || [])].filter(who => who !== "rourke"), near = ICE_NEAR[state.flags.year_walk] || [];
  return near.find(who => dead.includes(who)) || dead.find(who => !leftBehind(who)) || dead[0]
    || ((state.deathCause || {}).rourke === "ordered to stop treatment" ? "rourke" : "");
}
// Nobody was lost, so it's what they paid. The last of these is true of everybody who landed.
function iceGave() {
  const f = state.flags;
  if (["loose", "annex"].includes(f.alarm_tomas || f.said_tomas)) return { it: "the garden", was: `You cut the annex loose to save Tomas, and everything green went with it. Nobody said that you were wrong. Nobody has said anything.` };
  if (f.vault_sacrifice === "future") return { it: "the heat", was: `On the way here you kept the power on the vault, and you let the crew go cold. Nobody died of it. People still sleep in their socks.` };
  return { it: "the sun", was: `Nobody died of an order of yours. But you landed here. None of the people who came down with you will ever see another morning.` };
}
const ICE_OPENS = {
  jiro: n => `Jiro: Forty minutes, so far. There's air for thirty-one hours. Our position's the same. I think about ${n} at about this time of day.`,
  mira: n => `Mira: It's falling at 9 centimeters an hour. I've nothing to mend. When I've nothing to mend, I think about ${n}.`,
  lena: n => `Lena: Keep your fingers moving. And talk, so that I know you're awake. We'll talk about ${n}. We never have.`,
  elias: n => `Elias: We wait. There's air for thirty-one hours. We've never talked about ${n}. We've got time now.`,
  tomas: n => `Tomas: I'd give you some supper, but it'd mean taking your head off. So I'll be nosy instead. You never talk about ${n}.`,
  amara: n => `Amara: Well, this is cozy. There's nobody to hear us but the sled, so I'm going to ask. Do you ever think about ${n}, love?`,
  sela: n => `Sela: I am not frightened. I would like to talk, all the same. I would like to talk about ${n}, because nobody does.`,
  vess: n => `Vess: Status: snow. Further status: more snow. Can I ask you something? It's about ${n}. You can say no. You can't leave, though.`
};
const ICE_LOST = {
  say: {
    jiro: n => `Jiro: Yes. I've known that for some time. I didn't tell you, because you hadn't asked. I ought to have told you.`,
    mira: n => `Mira: Yes, you were. I've got things like that. I write down the date, and what I did, and I don't round it. You could do that. I'd lend you the book.`,
    lena: n => `Lena: Yes. Good. That's the first clean thing you've said about it. It'll hurt more now, for a while. That's how you know that it's been cleaned.`,
    elias: n => `Elias: Yes. You were. And I never said so to your face. So I've been angry with two people.`,
    tomas: n => `Tomas: Thank you. I've laid a place for ${n} in my head every night, and every night I've looked across it at you, and wondered if you could see it.`,
    amara: n => `Amara: There. That's all I wanted from you, and it only took a lot of sky falling on your head. Give me your hand. The other one, that's the sled.`,
    sela: n => `Sela: Thank you. I had thought that you did not know. I find that I am less angry with a person who knows.`,
    vess: n => `Vess: Oh. I had a whole speech. It was for if you said that you weren't. I don't need it now. It was quite good.`
  },
  stand: {
    jiro: n => `Jiro: I've worked it through nineteen times. Eleven of them come out the same as yours. I don't know what to do about the other eight.`,
    mira: n => `Mira: The sum's right. I checked it. I don't like you any better for getting it right. I thought that you should have both of those.`,
    lena: n => `Lena: I've said that, about patients. Sometimes it was even true. Say it again in a year, and I'll tell you if I believe you.`,
    elias: n => `Elias: I think you're wrong. I've said it now. I won't say it again.`,
    tomas: n => `Tomas: I see. Thank you for telling me. It's very clear, and I'm sure that it was carefully thought about.`,
    amara: n => `Amara: Then say it at supper, Commander, with everybody there. Don't be saying it to me in the dark, where nobody can look at you.`,
    sela: n => `Sela: Then I want you to say the name when you say that. You said that you would do it again. It was not an "it." It was ${n}.`,
    vess: n => `Vess: All right. I asked, so I can't complain. Status: complaining. But only on the inside.`
  },
  ask: {
    jiro: n => `Jiro: I'd have asked for another hour, to be sure. There wasn't one. So I'd have done nothing, very accurately. I've never told anybody that.`,
    mira: n => `Mira: I'd have tried to mend it. Whatever it was. I'd have been holding a wrench when it was too late. I know that about myself.`,
    lena: n => `Lena: I don't know. I've made that choice with a clock on the wall, and it was never the same twice. Nobody ever asked me afterward. Ask me some more.`,
    elias: n => `Elias: I'd have gone myself. That isn't an answer. It's just a way of not giving the order. I've had time to think about it.`,
    tomas: n => `Tomas: I'd have asked everybody, and made them something hot, and by the time that we'd all agreed it would have been over. I'm not proud of it.`,
    amara: n => `Amara: I'd have roared at somebody. Then I'd have done just what you did, or the other thing, and I'd have cried after. I don't know, love. I'm glad it wasn't me.`,
    sela: n => `Sela: I would have refused to choose. I was proud of that, for a long time. I think now that it is also a choice, and that somebody else pays for it.`,
    vess: n => `Vess: I was by myself for six years. I never had to choose for anybody else. I don't know what I'd have done. I think I'd have asked you.`
  }
};
const ICE_GAVE = {
  say: {
    jiro: n => `Jiro: I had it down as the right decision, and I'd sooner not change it. I count everybody at night. It comes to the same number every time.`,
    mira: n => `Mira: You weren't wrong. It cost a lot. Those are different columns. You keep adding them together.`,
    lena: n => `Lena: No. You weren't. I've counted heads every night since, and it always comes out right. Do you know how often I've had that? Never. Once.`,
    elias: n => `Elias: No. Nobody died of it. I've checked. I miss ${n}. I'd miss a person more.`,
    tomas: n => `Tomas: I do miss ${n}, and I won't pretend to you that I don't. But I've never once had to put a plate back in the cupboard.`,
    amara: n => `Amara: Would you stop. I miss ${n} something terrible, and I'd hand it over again tomorrow. Come here. You're an awful eejit, love.`,
    sela: n => `Sela: I do not agree. I was sad about ${n}, and I was not sorry. You may be sad with me. You may not be sorry.`,
    vess: n => `Vess: But there's everybody! At supper! I count you all when I think nobody's looking. I'd swap ${n} for that. I'd swap most things.`
  },
  stand: {
    jiro: n => `Jiro: So would I. I've worked it through nineteen times. I don't miss ${n} any less, in any of them.`,
    mira: n => `Mira: Good. I'd be cross if you had doubts now. I've built a lot of things on top of that one.`,
    lena: n => `Lena: So you should. But don't say it to them like that. Ask them what they miss first. Then say it.`,
    elias: n => `Elias: Agreed. You could say it to the others. They think that you don't notice what it cost.`,
    tomas: n => `Tomas: I thought so. I'd only like you to say, some evening, that you miss it too. People would eat better.`,
    amara: n => `Amara: I know you would. So would I. You could look a bit less pleased with yourself about it, that's all, when I'm grieving for ${n}.`,
    sela: n => `Sela: I believe you. I would still like there to be one day in the year when we are allowed to miss ${n}. I will choose the day.`,
    vess: n => `Vess: Status: agreed. I still dream about ${n}, though. Is that allowed? I'll put it in the log under weather.`
  },
  ask: {
    jiro: n => `Jiro: I'd have kept ${n} for one more day, to measure what it was worth. That would've been a day too long. I'm glad that it was you.`,
    mira: n => `Mira: The same, and slower. I'd have looked for a third way until there was only one left. I do that.`,
    lena: n => `Lena: The same. I'd have been ruder. You said please, near enough. I noticed that.`,
    elias: n => `Elias: The same. I wouldn't have asked anybody how they felt about it. You haven't either, until now. This is good.`,
    tomas: n => `Tomas: I'd have kept everybody, and then gone and had a cry about ${n} in the store. I did, in fact. Somebody had left a chair in there.`,
    amara: n => `Amara: Me? I'd have tried to keep both, love, and I'd have lost the lot. Nobody ever let me near the big buttons, and they were right.`,
    sela: n => `Sela: I would have prayed, and waited to be told. Nobody would have told me. Then I hope that I would have done what you did.`,
    vess: n => `Vess: I'd have held a vote. There was only ever me, so I always won. I think I'd have voted for everybody staying alive. It's a good party.`
  }
};
// How it is between you afterward. Three ways, for the two kinds of talk.
const ICE_AFTER = {
  say: who => `You move over on the sled, and after a minute ${yearHe(who)} does too, until your shoulders touch. Neither of you takes the wire out.`,
  stand: who => `${iceLost() ? `Then there's only the air, read out every ten minutes, and nothing else.` : `After that you talk about what you'd each have for breakfast, if there were breakfasts.`} When the snow stops, ${yearHe(who)} is up first, and holds out a hand, and pulls you to your feet.`,
  ask: who => `You ask another question, and then another. ${yearHe(who) === "he" ? "He's" : "She's"} still answering when the snow stops, and it's some time before either of you notices.`
};
const ICE_THERE = {
  say: `The frost ends in a line, as if somebody had swept it. Past it there's bare black rock. You both kneel down and put a hand flat on it. It's warm, through the glove.`,
  stand: `The frost ends in a line, and past it there's bare black rock. You put your hand flat on it, and it's warm through the glove. You look round, to say so. There's a glove next to yours already.`,
  ask: `You nearly walk straight over the edge of the frost. There's bare black rock under your boots, and then it's under your hands. It's warm. You'd both forgotten to look for it.`
};
function iceReply(how) {
  const who = state.flags.year_walk, lost = iceLost();
  if (!ICE_OPENS[who]) return [ICE_THERE[how]];
  const his = who === "tomas" && !lost && how === "ask" && iceGave().it === "the garden"; // it was for him
  return [{ who, text: his ? `Tomas: You gave up the garden for me. I've never known how to thank anybody for a thing that size. I don't think that you were wrong, but I'm not the one to ask.`
    : (lost ? ICE_LOST : ICE_GAVE)[how][who](lost ? crewFirstName(lost) : iceGave().it) }, ICE_AFTER[how](who), ICE_THERE[how]];
}

registerScenes({

  // PRE: year_no | WRITES: year_walk, by choice | DEATH: none | IMAGE: REUSE images/bridge_in_cloud.jpg (people-free)
  year_warm: {
    image: "images/bridge_in_cloud.jpg",
    text: () => {
      const finder = warmFinder(), lead = state.flags.year_lead, out = [];
      out.push(`On the forty-seventh day ${finder ? crewFirstName(finder) : "somebody"} asks everybody up to the bridge. There's a map on the table. It's mostly white paper, with the ship at one edge and a small circle at the other.`);
      if (finder) out.push(WARM_FOUND[finder]);
      out.push(isAlive("mira") && finder !== "mira"
        ? `Mira: The sled carries air for two people, for two days. I've tested it once, for 400 meters. It pulls to the left. I built it, and I'd like it back.`
        : `There's a sled now, for the long walk. It carries air in bottles, for two people, for two days. Nobody has taken it farther than four hundred meters, and it pulls to the left.`);
      if (isAlive("elias") && finder !== "elias") out.push(`Elias: If the sled breaks, you've got the air in your suit. That's ${roomFixed("suits") ? "an hour" : "nine minutes"}. Somebody should say so.`);
      else if (isAlive("lena") && finder !== "lena") out.push(`Lena: If that sled breaks, you've got ${roomFixed("suits") ? "an hour" : "nine minutes"} in a suit. I can't treat that. I'm only mentioning it.`);
      out.push({ table: `You could have a vote on it, but nobody can be voted across nine kilometers of ice. They'd have to want to.`,
        you: `They've let you go on deciding. This is their own air, though, and everybody in the room knows it. Nobody moves.`,
        own: `It isn't on anybody's list of work. Everybody looks at the map, and then at you.` }[lead] || `You can't send anybody. They'd have to want to.`);
      out.push(`You can only ask. Who do you ask?`);
      return out.join("\n\n");
    },
    get choices() {
      const finder = warmFinder(), walker = warmWalker(), pair = warmPair(), name = finder ? crewFirstName(finder) : "somebody";
      const no = who => `${crewFirstName(who)}: No. ${yearWhyAgain(who)}`, asked = [];
      if (walker && walker === finder && yearWill(finder)) asked.push({ who: finder, text: WARM_YES[finder] });
      else if (walker && walker === finder) asked.push({ who: finder, text: no(finder) }, `Nobody else says anything at all. It goes on for some time.`, { who: finder, text: WARM_ANYWAY[finder] });
      else if (walker) asked.push({ who: finder, text: no(finder) }, yearWill(walker) ? `That's a no. You look down at the map. Then somebody pulls out a chair.` : `That's a no. You ask the others, one at a time, and it's no all the way round the table. Then somebody stands up.`,
        { who: walker, text: (yearWill(walker) ? WARM_YES : WARM_ANYWAY)[walker] });
      const grudge = pair.find(who => !yearWill(who));
      return [
        { text: `Ask ${name} to come with you. It's two days on the ice, and ${finder ? yearHe(finder) : "anybody"} can say no.`, next: "year_ice", flag: { year_walk: walker || "wait" },
          ...(walker ? { affinity: { [walker]: 2 } } : {}), reply: asked.length ? asked : [`Nobody wants to go. The map stays on the table.`] },
        { text: `Ask ${pair.length > 1 ? whatRemainsJoinNames(pair.map(crewFirstName)) : "two others"} to go. You'd stay here, and wait up.`, next: "year_ice", flag: { year_walk: "pair" },
          reply: [grudge ? { who: grudge, text: `${no(grudge)}\n\nThen ${yearHe(grudge)} looks at the map again. ${yearHe(grudge) === "he" ? "He goes" : "She goes"}, and tells you that it's for the rock, and not for you.` } : `They both say yes, and then they both look surprised. Nobody had asked them for anything so nicely before.`,
            `You don't sleep much. In the forty-sixth hour there's a lamp on the ice, and then there are two. They've brought a stone. It has gone cold on the way, and everybody has a hold of it anyway.`,
            ...(pair[0] ? [{ who: pair[0], text: WARM_BACK[pair[0]] }] : [])] },
        { text: "Nobody goes yet. Test the sled first. The rock will keep.", next: "year_ice", flag: { year_walk: "wait" },
          reply: [`For four days people pull the sled round and round the ship. Whoever's sitting on it, for the weight, waves each time they pass the hatch. On the thirty-first lap a runner comes off.`,
            ...(isAlive("mira") ? [{ who: "mira", text: WARM_WAITED.mira }] : isAlive("jiro") ? [{ who: "jiro", text: WARM_WAITED.jiro }] : [`Somebody works out how far that would have been. It's 6.2 kilometers. Nobody says anything for a bit.`]),
            finder ? `It's mended by the end of the week. The map stays up on the bridge. ${crewFirstName(finder)} has drawn the circle a little darker.` : `It's mended by the end of the week.`] }
      ];
    }
  },

  // PRE: year_warm | WRITES: year_ice, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  year_ice: {
    image: "images/ending_landfall_ice.jpg",
    onEnter: () => { const who = state.flags.year_walk; if (!ICE_OPENS[who] || !isAlive(who)) return "year_book"; },
    text: () => {
      const who = state.flags.year_walk, lost = iceLost(), gave = iceGave(), about = lost ? crewFirstName(lost) : gave.it;
      const name = ICE_OPENS[who] ? crewFirstName(who) : "Somebody";
      const out = [`It's the forty-ninth day. You and ${name === "Somebody" ? "somebody else" : name} are halfway there, with the sled between you. There's a wire from one helmet to the other, for talking.${doorPeople().includes(who) ? ` So far it's mostly been used for humming.` : ` So far it's mostly been used for distances.`}`,
        `Then the sky comes down. It's the air itself, frozen, falling as snow, and the lamp only reaches two meters. You can't see to walk. You sit down with your backs against the sled.`];
      if (ICE_OPENS[who]) out.push(ICE_OPENS[who](about));
      out.push(lost ? lostLine(lost) || `${about} didn't get here. You were the one giving the orders.` : gave.was);
      if (lost && [...new Set(state.dead)].filter(k => k !== "rourke").length > 1) out.push(`There are other names. You both know them. This is the one that got said.`);
      out.push(`It's still snowing. What do you say about ${about}?`);
      return out.join("\n\n");
    },
    get choices() {
      const lost = iceLost(), about = lost ? crewFirstName(lost) : iceGave().it, who = state.flags.year_walk, near = ICE_OPENS[who] ? { affinity: { [who]: 2 } } : {};
      const go = (how, text, more = {}) => ({ text, next: "year_book", flag: { year_ice: how }, ...more, reply: iceReply(how) });
      return [
        go("say", lost ? `Say that you were wrong. The choice was yours, and ${about} isn't here.` : `Say that you were wrong. They all paid for it, and you never asked.`, near),
        go("stand", lost ? `Say you'd do it again. You had the others to think of.` : `Say you'd do it again. Nobody died of it, and that's what it bought.`),
        go("ask", `Ask ${ICE_OPENS[who] ? `what ${yearHe(who)}'d` : "what they'd"} have done. You've never asked anybody that.`, near)
      ];
    }
  }
});
