// Sunsplitter — scenes-175.js
// SUN-PLANET-YEAR-04: a toe, a day out and a race. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: chair_toe, chair_out, chair_race
// SPINE: chair_winter (src/scenes-174.js) → chair_toe → chair_out → chair_race → born_glass (src/scenes-176.js).
// PRECONDITIONS: as in src/scenes-174.js.
// STATE WRITES: flags.chair_cut (now | wait | hand), flags.chair_out (stones | rock | up), flags.chair_race (push | cheat | lose).
// DEATH EXPOSURE: none, and nobody says that there is: it's a toe, or two.
// DEAD SPEECH/APPEARANCE: every speaker is one of the living. Where Lena has died there's a card of hers, in capitals.
// IMAGE: REUSE images/medbay_dim_empty.jpg and images/ending_landfall_ice.jpg (people-free). Wanted: two sleds, and a line in the ice.
// CHRONOLOGY: days two hundred and twenty-one, thirty-three and forty-seven.
// CANON: nothing is said about why the rock is warm, or what's under the ice.
// ═════════════════════════════════════════════════════════════════

const TOE = {
  jiro: [`It's the one on the end. I've been calling it gray. I think that I've been polite about it for some days.`, `Nineteen. I keep counting them, fingers and all. It's a perfectly good number. It's prime.`, `Eighteen. I'd hoped. I did know that it was only hope. I'm not cross with anybody. I'd like my boots stuffed with something.`],
  tomas: [`I didn't like to bother anybody. It doesn't hurt. I do see that it ought to, and that that's the trouble with it.`, `Well, that's that. I thought I'd mind more. It's only that I keep wanting to apologize to it.`, `I'm sure that we did the right thing to wait. I'd have always wondered. I'll only need the one of everybody's old socks.`],
  elias: [`A plate fell on it. Four days ago. I didn't report it. I should've reported it.`, `Done? Good. I've got nine more. Hand me that boot.`, `Two, then. I said wait, as well. That's on both of us. Hand me that boot.`],
  vess: [`Status: it's gone a funny color. I thought that it might just be the light. I've tried it in all of the lights.`, `Can I see it? I want to see it. Oh. It's so small! It did all that work, and it was that small!`, `Two. All right. I've still got eight, and I can count in eights. I don't need to sit down. I do need to sit down.`],
  amara: [`I dropped a stone on it, love, and I said a word, and I went on with what I was doing. That was Tuesday. It's stopped being pink.`, `Ah, goodbye, old friend. We'd some great dances. Is there a drop of anything for the widow?`, `Two of them! I'll be walking like a duck. No, don't you start with sorry. I wanted to keep it as well.`],
  mira: [`It's been below fifteen degrees since Thursday. I've got a chart of it. I drew the chart, and then I didn't show it to anybody. That was stupid.`, `The balance is off by about four percent. I'll correct for it. I've made a wedge. I made it yesterday, in case.`, `I had it at sixty percent that it'd come back. I'd have made the same call. It was the other forty.`],
  sela: [`It is black at the end. I had hoped that it was dirt. I have washed it four times.`, `I said thank you to it. I do not know if that is done. It walked here with me.`, `I am sad about it. I am also glad that we tried. I would like somebody to hold on to me for a little.`]
};
const TOE_DOC = {
  sela: `I think that it is dead. It might not be. If I take it today, it is one. If we wait and I am wrong, then it is two.`, elias: `It comes off, or we wait a week. If we wait, it might live. Or it takes the next one with it.`, mira: `One toe, now, for certain. Or a week, and it's none, or it's two. I can't get it any closer than that.`,
  amara: `I can take it off now, love, and be done. Or we can give it a week, and it'll be pink, or there'll be two of them to do. That's all that the card says.`, vess: `The card says now, or wait. If it's now, it's one. If it's wait, it's maybe none, and it's maybe two. It doesn't say which I'd want. I looked on the back.`,
  tomas: `I could do it this afternoon, and that'd be one. Or we might leave it for a week. It might come right. But if it doesn't, I'm afraid that it's two.`, jiro: `One, if I do it today. If we wait a week, then it's none or it's two. I've nothing to base it on but the color, and I don't trust my eye for color.`
};

const OUT_LENA = `Lena: I've been on this planet for two hundred and thirty-three days, and every time that I've been outside there was a reason. I want to go out without one. I'm told that people do it.`;
const OUT = {
  stones: [`Lena has you stop the sled at every stone. She tells each of them what it did wrong, and what it ought to have taken, and when. She tells Rourke that he still owes her for a sedative.`, `Lena: There's room at the end there. I'm only looking. I like to know where I'm going to be put. Not this month. Take me home, I'm freezing.`],
  rock: [`There's a place by the warm house where the rock's bare. You get her down on it, flat on her back, in the suit, with her arms out. She doesn't say anything for so long that somebody checks her air.`, `Lena: It's like lying on a big animal. Nobody's to tell me why it's warm. I don't want to know. I've spent my whole life knowing why things are warm.`],
  up: [`You stop at the last lamp, and you turn it out. You lie down in the snow, all in a row, with her in the middle. There's more up there than there is down here. It goes all the way to the ground on every side.`, `Lena: I had nine people on my shift, that last night. I always look for them. I know that it's only stars. Shut up. Let me look.`]
};
// Her last card, and everybody goes.
const OUT_CARD = {
  stones: [`You walk out to the stones, all of you, with a flask. Hers is the one with a thumbprint in it, where somebody leaned on the ice before it had set. You tell her that nobody's ill. You all feel rather proud of it.`, `On the way back somebody sneezes. Everybody turns round, and they're sent straight to bed.`],
  rock: [`You lie down on the warm rock in a row, flat on your backs, in your suits. Nobody has anything to do. It's surprising how hard that is. It's an hour before the last one of you has stopped making a list.`, `"She'd have hated this," somebody says. "She'd have lasted four minutes." So at four minutes past you all get up, and you go in.`],
  up: [`You turn out the last lamp, and you lie down in the snow and look up. Somebody starts to name the stars, and they don't know any, so they make them up. THE KETTLE. LENA'S ELBOW. THE OTHER KETTLE.`, `There's nothing on the back of the card. Everybody has looked. Somebody puts it back in the box, at the very front, so that it'll come round again.`]
};
const RACE_LOUD = {
  elias: `The rules are on the board. There are two. Nobody gets hurt, and nobody tells me afterward what they did.`, mira: `Mine has a new runner. I'm not going to say what it's coated with. It's butter.`, jiro: `I'm the finishing line. I've got a flag. I've been practicing with it.`, tomas: `There's a cake. I've said that it's for whoever wins, and I've made two, because I know what I'm like.`,
  amara: `I've four weeks of washing-up on this, love, so you'd better pull. I've been telling the other lot that you've a bad knee.`, sela: `I do not approve of gambling. I have bet my good socks.`, vess: `I'm doing the commentary! On the radio! I've got a whole voice for it! They're lining up! They're, they're standing there! It's very exciting!`, lena: `I'm not racing. I'm cargo. I've told them both that they've got me, and I'm getting on whichever one's in front.`
};
// Who's on your sled: your own house, unless there's only the one.
const raceMates = () => (state.flags.long_go === "all" ? yearHere() : lampsMine()).filter(who => who !== childWho());
const raceSays = who => who === "amara" && !raceMates().includes(who) ? `I've four weeks of washing-up on this, love. I've been telling my lot that you've a bad knee, so you'd better limp.` : RACE_LOUD[who];

registerScenes({

  // PRE: chair_winter | WRITES: chair_cut, by choice | DEATH: none | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  chair_toe: {
    image: "images/medbay_dim_empty.jpg",
    text: () => {
      const sick = chairSick(1), doc = chairDoc(), name = sick ? crewFirstName(sick) : "Somebody", how = state.flags.chair_say;
      return [
        `Day two hundred and twenty-one. ${name} has one boot off. It's the smallest toe, on the left, and it has gone a color that toes don't go.`,
        sick ? `${name}: ${(TOE[sick] || TOE.tomas)[0]}` : ``,
        doc === "you" ? `You've read the card twice. Take it off now, and it's one toe. Wait for a week, and it may come back. If it doesn't, it'll be two.` : `${crewFirstName(doc)}: ${TOE_DOC[doc]}`,
        { doc: doc === "you" ? `It's yours to decide. You said so yourself.` : `It's ${crewFirstName(doc)}'s to decide. You all agreed on that. But you're the one that everybody's looking at.`, two: `It takes two to say yes. ${doc === "you" ? `You've got the one half of the card` : `${crewFirstName(doc)} has the one half of the card`}, and this week the other half's ${doc === "you" ? `with ${name}, who has gone white` : `yours`}.`, sick: `It's ${name}'s to decide. That's the rule. ${name} has just asked what you'd do.` }[how] || ``,
        `It's a toe. Nobody dies of a toe. What do you say?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const sick = chairSick(1), doc = chairDoc(), name = sick ? crewFirstName(sick) : "Somebody", him = sick ? longHim(sick) : "them", says = TOE[sick] || TOE.tomas, go = (key, text, reply) => ({ text, next: "chair_out", flag: { chair_cut: key }, ...(sick ? { affinity: { [sick]: 2 } } : {}), reply });
      return [
        go("now", "Take it off today. One's enough to lose.", [`It takes four minutes, and everybody in the house hears about it. Then there's a small thing in a dish, with a cloth over it, and nobody knows what one does next.`, ...lampsSay(sick, says[1])]),
        go("wait", "Give it a week. It may come back.", [`You look at it every morning, all of you, in turn, as if it was a loaf. On the third day it's pinker. On the fifth it isn't. On the seventh it's two.`, ...lampsSay(sick, says[2]), `Nobody says that you ought to have known. ${doc === "you" ? "You" : crewFirstName(doc)} ${doc === "you" ? "write" : "writes"} it on the card, for the next one.`]),
        go("hand", `Say you don't know. Hold ${name}'s hand.`, [`Nobody has ever heard you say that before. ${name} looks at you for a while, and then laughs. "Take it off, then," says ${name}. "And don't let go."`.replace("And don't let go", sick === "sela" ? "And do not let go" : "And don't let go"), ...lampsSay(sick, says[1]), `You don't let go. You've got the marks of four nails in your hand, until Sunday.`])
      ];
    }
  },

  // PRE: chair_toe | WRITES: chair_out, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  chair_out: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const lena = isAlive("lena"), love = doorPeople().includes("lena"), doc = chairDoc();
      if (lena) return [`Day two hundred and thirty-three. Lena's sitting in the hatch. She's got herself into half of a suit, and she has been stuck there for some time, and she hasn't called anybody.`,
        OUT_LENA, `She can't walk it. Everybody knows that, and nobody says it. So you get the sled, and the chair gets tied on to the sled, and Lena gets tied on to the chair.${love ? ` She does up your collar for you, while you're doing up hers.` : ``}`,
        `It takes four of you. She tells every one of you that you're doing it wrong. Somebody has given her a flag to hold.`.replace("four of you", yearHere().length < 5 ? "all of you" : "four of you"), `There's no hurry, and there's nowhere that you have to be. Where do you take her?`].join("\n\n");
      return [`Day two hundred and thirty-three. Nobody's ill. It's the first time. ${doc === "you" ? `You go through Lena's box` : `${crewFirstName(doc)} goes through Lena's box`}, to see if there's anything that wants doing, and there's one more card, right at the back.`,
        `FOR THE FIRST DAY THAT NOBODY'S ILL, it says. It's in capitals, and it was written in a hurry. THERE'LL BE ONE. IF THERE'S AN OUTSIDE BY THEN, GO AND STAND IN IT. ALL OF YOU. DON'T TAKE ANYTHING USEFUL.`,
        `It gets read out at breakfast. People look at it, and then at each other, and then there's a fight for the good boots.`, `There's no hurry, and there's nowhere that you have to be. Where do you go?`].join("\n\n");
    },
    get choices() {
      const lena = isAlive("lena"), go = (key, text) => ({ text, next: "chair_race", flag: { chair_out: key }, ...(lena ? { affinity: { lena: 3 } } : {}), reply: (lena ? OUT : OUT_CARD)[key].map(lampsLine) });
      return [go("stones", lena ? "Out to the stones. She's got things to say." : "Out to the stones. Somebody ought to tell her."), go("rock", "To the bare rock. It's warm to lie on."), go("up", "As far as the last lamp. Then turn it out.")];
    }
  },

  // PRE: chair_out | WRITES: chair_race, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  chair_race: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const all = raceMates(), loud = ["vess", "amara", "mira", "jiro", "tomas", "sela", "elias", "lena"].filter(who => isAlive(who)).slice(0, 2), mates = all.filter(who => who !== "lena" && !loud.includes(who));
      return [
        `Day two hundred and forty-seven. Two sleds, and a line in the ice. ${state.flags.long_go === "all" ? `There's only the one house now, so it's the window side of the table against the stove side.` : `It's the one house against the other, from halfway to ${lampsThere()} and back.`} Nobody can say who thought of it. Nobody has done any work for three days.`,
        ...loud.map(who => `${crewFirstName(who)}: ${raceSays(who)}`),
        `You're in front, in the harness${mates[0] ? `, next to ${crewFirstName(mates[0])}, who isn't smiling at all` : ``}. Somebody on the other sled makes a remark about your age. A flag goes up.`,
        `How do you want to win this?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const go = (key, text, reply) => ({ text, next: "born_glass", flag: { chair_race: key }, reply }), again = state.flags.long_half;
      return [
        go("push", "Honestly. Head down, and pull.", [`You pull until you can taste metal. They're level, and they're level, and then you're flat on your face, and the sled's on top of you, and somebody's shouting that it was your nose that was over the line.`, `So you win it by a nose. It's put in the log like that. You can't walk for two days, and you have never been so pleased with anything.`]),
        go("cheat", "Cut the corner. Nobody can see you.", [`Everybody can see you. There isn't a thing to hide behind for nine kilometers. They all stand there and watch you do it, and nobody says a word, and there's a flag at the end of it with nobody holding it.`, `You have to make a speech. Then you have to wash up for a month. ${{ rope: `Somebody has written CHEAT on the post where you turned, and every time you go by there are more people who've signed it.`, hut: `There's a new notice in the hut. IF YOU CAN READ THIS, YOU'RE ON THE COURSE.`, bell: `Whenever you come in late they ring the bell three times. So that's what three means.` }[again] || ``}`]),
        go("lose", "Go slow, near the end. They've earned it.", [`You do it very well. You stumble, and you hold your knee. They go past you, screaming like a kettle, and they're still screaming an hour later, and the cake's gone.`, `That night there's a slice of it on your pillow, wrapped up in a page of the rules. Somebody has underlined NOBODY GETS HURT, and has written WE SAW YOUR KNEE.`])
      ];
    }
  }
});
