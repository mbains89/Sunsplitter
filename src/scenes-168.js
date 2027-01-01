// Sunsplitter — scenes-168.js
// SUN-PLANET-YEAR-02: the sled that somebody took, and the first thing to grow. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamps_sled, lamps_pod
// SPINE: lamps_rule (src/scenes-167.js) → lamps_sled → lamps_pod → lamps_stones (src/scenes-169.js).
// PRECONDITIONS: as in src/scenes-166.js.
// STATE WRITES: flags.lamps_sled (back | why | stay), flags.lamps_moved (who changed houses, with stay; yearSplit in src/scenes-165.js reads it), flags.lamps_pod (eat | plant | send).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker is one of the living. Whoever takes the sled gets there.
// IMAGE: REUSE images/corridor_half_dark.jpg and images/hydroponics.jpg (people-free). Wanted: an empty hook and a note; five beans on a plate.
// CHRONOLOGY: day one hundred and four, and day one hundred and eleven.
// CANON: the beans are the ship's own. Nothing is said about whether anything else lives here.
// ═════════════════════════════════════════════════════════════════

// Whoever took it: somebody who lives with you and isn't with you, if there is anybody. Never whoever has a child coming.
function sledWho() {
  const flag = state.flags.lamps_moved;
  if (flag && isAlive(flag)) return flag;
  const fit = lampsFit(lampsMine()), love = doorPeople(), by = list => ["vess", "sela", "amara", "jiro", "tomas", "mira", "elias", "lena"].find(who => list.includes(who));
  return by(fit.filter(who => !love.includes(who))) || by(fit) || "";
}
const SLED_NOTE = {
  vess: `GONE OUT. BACK. (PROBABLY.) STATUS: FINE.`, sela: `I have taken the sled. I did not ask, because you would have been kind about it, and I would have stayed.`, amara: `Don't be cross. Be a bit cross. A.`,
  jiro: `Left at 05:40. Usual bearing. I have taken two bottles and my own pencil.`, tomas: `There is porridge. I have only gone to see how they are. Please don't worry. Please eat the porridge.`,
  mira: `Sled: 1. Me: 1. Air: 2 bottles. I've signed for it.`, elias: `Gone over. Air for two days. I know the rule. I wrote it.`, lena: `Don't wait up. Don't come after me. Doctor's orders.`
};
const SLED_WHY = {
  vess: `I wanted to see if I could go somewhere all by myself, and have somebody be there at the end of it. I never did the second part before. They were there! They were all out on the step!`,
  sela: `I have always gone where somebody sent me. I wanted to know if I could go without. I was frightened the whole way, and I sang, and nobody heard it, and I was very proud.`,
  amara: `I wanted to see the color of that ground, love, and I wanted to do one thing in my life that nobody had signed for. I'd have asked you, only you'd have said be careful.`,
  jiro: `I've drawn that line on the map every night for two months. I wanted to walk it once by myself. I can't defend it. I was eleven minutes early, if that helps.`,
  tomas: `They'd had the same soup for nine days. I could tell from how they said good night. I thought about it until about four in the morning, and then I thought, well, go, then.`,
  mira: `Their relay's been clicking. I could hear it over the radio. It was every night, and nobody else could hear it, and I couldn't stand it. It took me two minutes to fix.`,
  elias: `I told myself that I was checking their door. The door's fine. I wanted to see them. I didn't know how to put that on a list.`,
  lena: `I've got things to say to people, and a limited number of weeks, and I'm not saying them by lamp. Next time I'll take a friend. Happy?`
};
const SLED_BACK = {
  vess: `Received. I'll come back. I wasn't lost, you know. I'd just like that in the log.`, sela: `I will come back. I am not sorry. I will say that I am sorry about the sled, because that was not mine.`, amara: `Yes, Commander. Coming, Commander. I'll bring your sled back, and I'll bring you a piece of my mind in it.`,
  jiro: `Yes. That's fair. I'd have said the same. I'll need somebody for the other end of the rope, and I think I've been forgiven by nearly everybody here.`, tomas: `Of course. I gave you all a fright, and I'm sorry for that. I'm not sorry that I saw their faces.`, mira: `Yes. I broke a rule. I'd have been furious if it was you. I'll write it up myself.`,
  elias: `Understood. I'd have said worse. I'm off the sled for two weeks. That's the rule for it. I'll keep to it.`, lena: `I'm being sent home. At my age. Fine. Somebody had better come and get me, because I can't feel my knees.`
};
const SLED_STAY = {
  vess: `Oh. Can I? I thought that you'd, oh. Yes! Could somebody send my blanket? And tell everybody that it isn't because of them?`, sela: `I had not asked, because I thought it would hurt you. I see that it does. Thank you. I will put a lamp out every night.`, amara: `You're letting me go? Just like that? Now I'm the one crying, and I had it all planned the other way round.`,
  jiro: `I'd like to. I've been sitting here for an hour, trying to work out how to put it. That was much shorter.`, tomas: `I think that I would like to, if you're sure. I'll leave you the big pot. You will use it? It wants using.`, mira: `I would, yes. I like it here. I didn't expect that, so I hadn't packed. I'll need the small drill.`,
  elias: `They need somebody on the door. You don't. You've learned how. Yes. Thank you.`, lena: `They've got a chair with arms here. I'm not proud. Send my drawers over, and don't let anybody tidy them.`
};

// The first pod. Amara's beans, wherever she lives; or else whoever has been looking after them.
function podWho() { return ["amara", "tomas", "sela", "vess", "elias", "jiro", "mira", "lena"].find(isAlive) || ""; }
const podHere = () => lampsMine().includes(podWho());
const podHeads = () => YEAR_KEYS.filter(isAlive).length + 1;
const LAMPS_NUMBER = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const POD_SAYS = {
  amara: `Five. Five of the little beauties, out of our own dirt. I've told them that they're wonderful, and now I have to ask you lot what's to be done with them.`,
  tomas: `I've been talking to it every morning, the way that Amara used to. I didn't think that it was listening. There are five in there. I've counted them over and over.`,
  sela: `There are five. I watered it because nobody else had remembered to. I did not expect anything. I would like everybody to come and look.`,
  vess: `Status: beans! Five! I did that! I only gave it water, and turned it round, and it did the rest. Is that all you have to do?`,
  elias: `It's grown. Five beans. I did what it said on Amara's card. Water, lamp, and leave it alone. I found the last part hard.`,
  jiro: `There are five. I've been measuring it since it was four millimeters. I ought to tell you that I've become quite attached.`,
  mira: `Five beans. I didn't do anything. I fixed the lamp over it, and it went and did this. I keep going back to look at how it's made.`,
  lena: `Five. I've delivered babies with less fuss. Nobody is to breathe on them until we've decided.`
};
const POD_TASTE = {
  elias: `It tasted of bean. I'd forgotten that they did.`, jiro: `I had mine at four minutes past six. I've still got the taste, if I keep my mouth shut.`, lena: `That's a vitamin. I'd like a thousand more, and I'll take it out of the pod with my teeth.`,
  mira: `Mine was two millimeters thick. I made it last for eleven chews.`, sela: `I said grace, and it took longer than the meal did. I thought that was right.`, tomas: `No salt. I wouldn't let them. You don't put salt on the first one.`,
  vess: `I've never eaten anything that used to be somewhere! I mean, that was from a place! I'm not explaining it very well. It was green.`, amara: `I cried into mine, and it was the better for the salt.`
};

registerScenes({

  // PRE: lamps_rule | WRITES: lamps_sled, and lamps_moved with stay | DEATH: none | IMAGE: REUSE images/corridor_half_dark.jpg (people-free)
  lamps_sled: {
    image: "images/corridor_half_dark.jpg",
    onEnter: () => { if (!sledWho()) return "lamps_pod"; },
    text: () => {
      const who = sledWho(), name = who ? crewFirstName(who) : "somebody", near = lampsMine().find(key => key !== who), head = lampsHead(1), he = yearHe(who);
      return [
        `Day one hundred and four. It's six in the morning, and the sled is gone. So is ${name}. There's a note on the hook where the harness goes.`,
        SLED_NOTE[who] || ``,
        near ? `${crewFirstName(near)}: ${{ elias: `Nobody goes out alone. That's the first rule. I'm putting my boots on, and I know there's nothing to do in them.`, mira: `There's only the one sled. Nobody can go after ${he === "he" ? "him" : "her"}. I should have built two.`, lena: `If ${he} falls over, ${he} lies there. I'm saying it so that we've all stopped thinking it.`,
          tomas: `I'll keep something hot. I don't know what else one does. I'd keep something hot for a week.`, amara: `I'll murder ${he === "he" ? "him" : "her"}. I'll hug ${he === "he" ? "him" : "her"}, and then I'll murder ${he === "he" ? "him" : "her"}.`, jiro: `There's air for two days, and it's a day's walk. The numbers are all right. I've done them three times, and I'm still standing here.`,
          sela: `I heard the hatch. I thought that I had dreamed it. I ought to have got up.`, vess: `I've tried every channel. There's only the hum. I'd like to say that it's a good hum.` }[near]}` : `There's nobody else in the house to say it to. You say it anyway.`,
        `There's nothing you can do but wait. It's eleven hours. Then the radio comes on.`,
        head ? `${crewFirstName(head)}: ${{ elias: `${name} is here. Walking, talking. Ten fingers.`, jiro: `${name} has arrived. It's ten past five. I thought you'd want the time.`, amara: `We have ${name}, love. In one piece, and eating. You can breathe out.`, mira: `${name} is here. The sled's fine. So is ${name}. I should have said those the other way round.`,
          tomas: `${name} is with us, and sitting down, and has had some soup.`, lena: `Got ${name}. I've checked. Cold, stupid, and perfectly healthy.`, sela: `${name} is here. I wanted to tell you before I did anything else.`, vess: `${name} is here! Status: here! I saw the lamp first!` }[head]}` : ``,
        `They've passed over the microphone. ${name} is waiting for you to speak. What do you say?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = sledWho(), name = who ? crewFirstName(who) : "somebody", love = doorPeople().includes(who), rest = lampsMine().filter(key => key !== who);
      const go = (key, text, reply, more = {}) => ({ text, next: "lamps_pod", flag: { lamps_sled: key }, ...more, reply });
      return [
        go("back", "Come home tomorrow, with somebody on the rope.", [...lampsSay(who, SLED_BACK[who]), `${name} is back the next night. There's a new rule on the hook by the morning, in ${yearHe(who) === "he" ? "his" : "her"} writing. ASK, it says. NOT FOR LEAVE. JUST SO WE KNOW.`]),
        go("why", "Ask why. Just that.", [...lampsSay(who, SLED_WHY[who]), `You say that you'd have come, if you'd been asked. "I know," says ${name}. ${who === "sela" ? `"That is why I did not ask."` : `"That's why I didn't."`} You can hear somebody over there putting down a cup.`], who ? { affinity: { [who]: 3 } } : {}),
        ...(rest.length && !love ? [go("stay", `${name} can stay there. You'd manage.`, [...lampsSay(who, SLED_STAY[who]), `There's an empty bunk, and everybody walks round it for a week. Then somebody puts the onions on it.`], { flag: { lamps_sled: "stay", lamps_moved: who }, affinity: { [who]: 2 } })]
          : [go("stay", `Stay as long as you want to. Then come home.`, [love ? `There's a long quiet. "Three days," says ${name}. "Then I'm coming home to you. I only wanted to have gone."` : `There's a long quiet. "Three days," says ${name}. "I only wanted to have gone."`, `It's three days. You meet the sled at the last lamp, and you walk in together.`], who ? { affinity: { [who]: 2 } } : {})])
      ];
    }
  },

  // PRE: lamps_sled | WRITES: lamps_pod, by choice | DEATH: none | IMAGE: REUSE images/hydroponics.jpg (people-free)
  lamps_pod: {
    image: "images/hydroponics.jpg",
    text: () => {
      const who = podWho(), heads = podHeads();
      return [
        `Day one hundred and eleven. ${podHere() ? `You're called to come and look, in the middle of breakfast.` : `The radio comes on in the middle of breakfast. It's ${lampsThere()}, and they're all talking at once.`} In ${podHere() === lampsOnShip() ? `the box by the stove` : `the crate by the warm rock`} the first pod has opened.`,
        who ? `${crewFirstName(who)}: ${POD_SAYS[who]}` : ``,
        `There have been beans before, on the way here. Those grew on the ship's light and the ship's water, in the ship's own trays. This one came up in ground. Somebody broke black rock with a hammer, and mixed it with what was in the bucket, and waited.`,
        `There are five beans, and there are ${LAMPS_NUMBER[heads] || heads} of you. What do you say?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = podWho(), heads = podHeads(), taste = lampsMine().filter(key => key !== who)[0], far = lampsTheirs().filter(key => key !== who)[0];
      const go = (key, text, reply) => ({ text, next: "lamps_stones", flag: { lamps_pod: key }, ...(who ? { affinity: { [who]: 1 } } : {}), reply });
      return [
        go("eat", "Eat them. Everybody gets the same.", [`They're cut up with a scalpel, on a clean plate, into ${LAMPS_NUMBER[heads] || heads} heaps. Some of the heaps go nine kilometers, in a tin, inside somebody's shirt. Both houses wait for the lamp, and eat at the same time.`, ...lampsSay(taste, POD_TASTE[taste]), ...lampsSay(far, POD_TASTE[far])]),
        go("plant", "Plant them. All five.", [`Nobody says no. Everybody looks at them for a good while first. They go back in the ground, a hand apart, and each of them gets a stick with a number on it.`, `Four come up. People go and stand by the fifth stick, and tell it that there's no hurry.`]),
        go("send", podHere() ? `Send them to ${lampsThere()}. They'd never expect it.` : `Keep them. You grew them over there.`, podHere() ? [`They go in an egg cup, in a sock, in a box. The radio is quiet for a long time that night. Then somebody over there asks who did it, and nobody at your end will say.`, `On the next sled there's a box for you. It's got four pieces of toast in it, cut into the shape of beans.`]
          : [`"All right," says somebody, and there's a good deal of chewing. Your end listens to it. Nobody at your end has ever been so polite.`, `Two days later there's an egg cup on the sled, with a label. WE FELT TERRIBLE, it says. Inside there are two beans, and a half.`])
      ];
    }
  }
});
