// Sunsplitter — scenes-169.js
// SUN-PLANET-YEAR-02: the stones at halfway, and the cold that's coming. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamps_stones, lamps_cold
// SPINE: lamps_pod (src/scenes-168.js) → lamps_stones → lamps_cold → lamps_share (src/scenes-170.js). Nobody lost: straight on to lamps_cold.
// PRECONDITIONS: as in src/scenes-166.js.
// STATE WRITES: flags.lamps_names (say | ask | quiet), flags.lamps_cold (tell | check | finder).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: the dead are names, and what was ordered (lostLine, src/fate-endings.js). They never speak.
// IMAGE: REUSE images/ending_landfall_ice.jpg and images/bridge_in_cloud.jpg (people-free). Wanted: a row of stones between two lamps.
// CHRONOLOGY: day one hundred and eighteen, and day one hundred and twenty-four.
// CANON: what Rourke was trying to say isn't told. Nobody here knows it.
// ═════════════════════════════════════════════════════════════════

const stonesLost = () => [...new Set(state.dead || [])].filter(who => crew[who]);
// Whoever asks you: somebody who isn't angry, if there is anybody. Whoever listens: the angriest, if anybody's angry.
function stonesAsker() { const can = ["elias", "sela", "tomas", "mira", "amara", "jiro", "vess", "lena"].filter(yearWill); return can[stonesLost().length % can.length] || yearHere()[0] || ""; }
function stonesHearer() { const angry = yearAngriest(); return angry && isWary(angry) ? angry : yearHere().find(who => who !== stonesAsker()) || ""; }
const STONES_ASK = {
  elias: `I put down the first one. I don't know who did the rest. Nobody's ever said the names out here. I tried. I can't do it.`,
  sela: `Somebody should say the names. I have said them to myself, every night. It is not the same as hearing them in the open.`,
  tomas: `I thought that we might say who they're for. I'd do it myself, only I think that I'd get as far as the first one.`,
  mira: `They're not labeled. I know whose each one is. I think somebody ought to say it out loud, in case I'm the only one who knows.`,
  amara: `You can't have stones and no names, love. At home there'd be a priest and a fight. We've neither. We've you.`,
  jiro: `I've marked it on the map. I had to put something next to it, and I didn't like to write STONES.`,
  vess: `Is there something that you say? I don't know what people say. On Dawnbreak I just read out the list, and then I'd read it out again.`,
  lena: `I've signed every one of those certificates. I'm not reading them out as well. It was your ship. You do it.`
};
// And when there's only the one stone.
const STONE_ASK = {
  elias: `I put it up. Nobody's ever said the name out here. I tried. I can't do it.`, sela: `Somebody should say the name. I have said it to myself, every night. It is not the same as hearing it in the open.`,
  tomas: `I thought that we might say who it's for. I'd do it myself, only I don't think that I'd get to the end of it.`, mira: `It isn't labeled. I know whose it is. I think somebody ought to say it out loud, in case I'm the only one who knows.`,
  amara: `You can't have a stone and no name, love. At home there'd be a priest and a fight. We've neither. We've you.`, jiro: `I've marked it on the map. I had to put something next to it, and I didn't like to write STONE.`, lena: `I signed the certificate. I'm not reading it out as well. It was your ship. You do it.`
};
// [if they'd still do as you ask, if they're wary of you], after you've said the names and how.
const STONES_HEARD = {
  elias: ["That's how it was. Thank you. I didn't think that you'd say that part.", "You left nothing out. I was waiting for you to. I'll stop waiting for it now."],
  sela: ["Amen. I would like to say that it was hard to hear, and that I am glad I heard it.", "You said it properly. I had been holding it for you. It was heavy, and I am going to put it down here."],
  tomas: ["Thank you. They'd have liked the lamps. I think that they'd have said we were making a fuss.", "Thank you, Commander. I mean that. I've wanted to hear you say it since the day it happened."],
  mira: ["That's correct. All of it. I was checking, and I'm sorry that I was checking.", "I thought that you'd round it down. You didn't. That changes my figure for you. I'll tell you by how much when I know."],
  amara: ["There. That's done right. Come here to me, you're shaking.", "I came out here to hear you get it wrong. You didn't, damn you. I've nothing to shout at. Give me your arm, the ground's desperate."],
  jiro: ["Thank you. I'll write it on the map, then. I've left room.", "I've known the order of events for some time. I didn't know that you did. I find that I mind you rather less."],
  vess: ["Is that what people say? That was good. I'd like somebody to do it like that for me. Not soon.", "You said how. Nobody ever says how. I was all ready to be cross with you the whole way home, and now I don't know what to do with my face."],
  lena: ["Cause of death, and who signed for it. I couldn't have written it better. Now get up, your knees are freezing to the ground.", "So you do know. I've been wondering since it happened. All right. I'll be rude to you about other things from now on."]
};
const STONES_TOLD = {
  elias: `Rourke owed me four days' watch. I've let it go. I'd rather have stood them.`, sela: `I did not know everybody well. I have decided that I am allowed to miss them anyway.`, tomas: `I still cook for too many. I know that I do it. I think it's how I say good night to them.`,
  mira: `I've still got a wrench that isn't mine. I know whose it was. I'm not putting it back.`, amara: `I'd give a year's beans for one more stupid argument. I'd even lose it. I'd let them think that I'd lost it.`, jiro: `I've kept the watch list from the first week. Everybody's on it. I don't use it for anything.`,
  vess: `I didn't meet them all. I've read everything that they wrote in the log, though. I do their voices. I get them wrong, probably.`, lena: `Every one of them was a terrible patient. I've never said a kinder thing about anybody.`
};

// Who finds out about the cold: somebody in your own house who reads the gauges, or else somebody in the other one.
function coldWho() { const list = ["mira", "jiro", "elias", "lena", "sela", "vess", "tomas", "amara"]; return list.find(who => lampsMine().includes(who)) || list.find(isAlive) || ""; }
const COLD_FOUND = {
  jiro: [`The sky's coming down. It'll snow for three weeks, and it starts in about six days. I've done it four ways. I came to you first. I don't know why. It's habit, I suppose.`, `We've got twelve power cells. A house wants eight, to get through it. I'd like you to check my adding up. I'd like it very much if I were wrong.`],
  mira: [`The outside pressure's dropped for nine days. The air's freezing out. It'll come down as snow, for about three weeks. I've checked the gauge, and it isn't the gauge.`, `There are twelve power cells. One house uses eight in three weeks. I've tried to make it six. I can make it seven, if nobody opens a door.`],
  elias: [`Three weeks of snow. It starts in six days. You won't see a lamp through it. You won't get a sled through it more than once.`, `Twelve cells. Two houses. A house needs eight. That's the whole problem.`],
  lena: [`I've been reading the gauges again, and I don't like the patient. It's going to snow for three weeks. I'd give it six days.`, `There are twelve cells to go round. A house wants eight. I've had to do that sum with blood, and it isn't any nicer with batteries.`],
  sela: [`I read the gauges at night, when I cannot sleep. The sky is going to fall for three weeks. It will begin in about six days. I wanted to be wrong, and I asked the ship, and I am not.`, `There are twelve power cells. Each house needs eight. I have not told anybody. It felt like carrying something hot.`],
  vess: [`Status: bad. Sorry. It's the air. It's all going to come down at once, for three weeks, and there won't be any radio through it. I've heard that sort of quiet before.`, `We've got twelve cells. A house needs eight. I did it on my fingers, and then on somebody else's.`],
  tomas: [`I had a look at the gauges, because somebody ought to, and it's going to snow. Not as it did before. Three weeks of it, and it begins in about six days.`, `There are twelve of those power cells, and a house wants eight. I've fed nine people on supper for six. I don't know how you do it with heat.`],
  amara: [`I've been looking at the gauges, love, and I wish I hadn't. There's three weeks of snow coming, and it'll be here in six days.`, `Twelve power cells, and a house wants eight. You don't need Jiro's sums for that. Somebody's going to be cold.`]
};
const COLD_TOLD = {
  jiro: `I thought that there'd be shouting. There was one question. It was about what to do with the boots.`, mira: `Somebody asked me if I was sure. I said, to one day either way. They said thank you. People don't usually say thank you for that.`, elias: `Good. Everybody knows the same thing. I can work with that.`,
  lena: `They took it well. I've known patients who took a tooth worse.`, sela: `I was afraid that it would make everybody smaller. It made them come and sit closer together.`, vess: `I liked it that it was everybody. When it's only you who knows, it gets very loud.`,
  tomas: `I've started on the bread. If we're going to be shut in for three weeks, then there's going to be bread.`, amara: `Well, that's the night's sleep ruined. Pass me that list. I'd sooner be frightened and busy.`
};

registerScenes({

  // PRE: lamps_pod | WRITES: lamps_names, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  lamps_stones: {
    image: "images/ending_landfall_ice.jpg",
    onEnter: () => { if (!stonesLost().length) return "lamps_cold"; },
    text: () => {
      const lost = stonesLost(), asker = stonesAsker(), one = lost.length === 1;
      return [
        `Day one hundred and eighteen. There are two sleds now. The second one pulls to the right. Both of the houses have come out as far as halfway, all of you, with all of the lamps.`,
        `${one ? `There's a stone here. It's flat, and it's been stood on its end in the ice, where you can see it from the sled.` : `There's a row of stones here, ${LAMPS_NUMBER[lost.length] || "a few"} of them. They've been stood on end in the ice, where you can see them from the sled.`} ${one ? "It hasn't" : "They haven't"} got anything written on ${one ? "it" : "them"}. Everybody knows who ${one ? "it's" : "they're"} for.`,
        asker ? `${crewFirstName(asker)}: ${one && STONE_ASK[asker] || STONES_ASK[asker]}` : ``,
        `They've made a sort of half circle. They've left you the open side. You gave the orders. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const lost = stonesLost(), hearer = stonesHearer(), sore = hearer && isWary(hearer), two = yearHere().filter(who => who !== hearer && !(lost.length === 1 && ["lena", "vess"].includes(who))).slice(0, 2);
      const how = lost.map(who => lostLine(who) || `${crewFirstName(who)} ${who === "rourke" ? "was hurt before you'd given a single order, and didn't get any farther" : "didn't get here"}.`).slice(0, 3).join(" ");
      const go = (key, text, reply, more = {}) => ({ text, next: "lamps_cold", flag: { lamps_names: key }, ...more, reply });
      return [
        go("say", `Say ${lost.length === 1 ? "the name, and how it was." : "the names, and how each was."}`, [`You say ${lost.length === 1 ? "it" : "them one at a time, and after each of them you say how it was"}. ${how}${lost.length > 3 ? ` You go on until there aren't any more stones.` : ``}`, ...lampsSay(hearer, hearer ? STONES_HEARD[hearer][sore ? 1 : 0] : "")], hearer ? { affinity: { [hearer]: sore ? 6 : 2 } } : {}),
        go("ask", "Ask everybody for one thing they remember.", [`It takes an hour. Some of it's rude. Three people tell the same story about Rourke, and no two of them agree about how it ended.`, ...two.flatMap(who => lampsSay(who, STONES_TOLD[who]))]),
        go("quiet", "Put down a stone. Don't say anything.", [`You'd brought one. You hadn't told anybody. You stand it up next to the ${lost.length === 1 ? "other" : "others"}, and it falls over, and you stand it up again.`,
          `"Whose is that?" somebody asks. You say that it's for the ones that you didn't know about. Nobody says anything after that, and everybody stays until the lamps are low.`])
      ];
    }
  },

  // PRE: lamps_stones | WRITES: lamps_cold, by choice | DEATH: none | IMAGE: REUSE images/bridge_in_cloud.jpg (people-free)
  lamps_cold: {
    image: "images/bridge_in_cloud.jpg",
    text: () => {
      const who = coldWho(), here = lampsMine().includes(who), says = COLD_FOUND[who] || ["", ""];
      return [
        here ? `Day one hundred and twenty-four. ${who ? crewFirstName(who) : "Somebody"} wakes you, and has shut the door first. There's a page of numbers, and it has been folded very small.`
          : `Day one hundred and twenty-four. It's the middle of the night, and it's the radio, turned down low. ${who ? crewFirstName(who) : "Somebody"} has walked out of ${lampsThere()} with a handset, so as not to be heard.`,
        who ? `${crewFirstName(who)}: ${says[0]}` : ``,
        `You ask how bad it is.`,
        who ? `${crewFirstName(who)}: ${says[1]}` : ``,
        `There are two people awake on this world who know about it. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = coldWho(), name = who ? crewFirstName(who) : "them", voice = yearHere().find(key => key !== who) || who;
      const go = (key, text, reply, more = {}) => ({ text, next: "lamps_share", flag: { lamps_cold: key }, ...more, reply });
      return [
        go("tell", "Wake everybody. Tell both houses, now.", [`You ring the bell, and somebody rings the other one. There are people at both ends of the radio in blankets, with their hair on end. You read out the numbers, and then you stop talking.`, ...lampsSay(voice, COLD_TOLD[voice])]),
        go("check", "Let them sleep. Measure it again first.", [`You sit up with the gauges for two nights, the pair of you. It doesn't come out any better. On the third morning you tell everybody.`, `There's one question, and it isn't about the snow. "How long have you known?" You say two days. People nod. They go and count the blankets, and they don't talk to you while they do it.`], who ? { affinity: { [who]: 2 } } : {}),
        go("finder", `Ask ${name} to tell them. ${who ? `${yearHe(who) === "he" ? "He" : "She"} found it.` : ""}`.trim(), [`${name} says that it ought to be you. You say that you'd only get a number wrong. So at breakfast ${name} stands up at the table, with the radio on for the other house, and does it.`, `It's done without notes. When it's over, people ask ${name} what to do first, and nobody looks round at you. It's an odd feeling. It isn't a bad one.`], who ? { affinity: { [who]: 4 } } : {})
      ];
    }
  }
});
