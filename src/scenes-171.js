// Sunsplitter — scenes-171.js
// SUN-PLANET-YEAR-03: part three of the year on the ground, the long cold. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: long_cells, long_row, long_lamp
// SPINE: lamps_page (src/scenes-170.js) → long_cells → long_row → long_lamp → long_wait → long_stops → long_half (172) → long_night → long_door → long_page (173) → chair_hands (174).
// PRECONDITIONS: flags.lamps_share. Who lives where stands still from here: flags.year_warm (yearSplit, src/scenes-165.js).
// STATE WRITES: flags.long_keep (save | warm | dark), flags.long_row (joke | row | dig), flags.long_go (send | stay | all), flags.long_who (who was sent).
// DEATH EXPOSURE: long_lamp's order or refusal can cost one person's life, and the button says so (Manraj, board q215, 2027-01-02). It's written in long_stops (172).
//   Nobody dies if a cell was put by for whoever goes, if the other house was given eight, or if everybody goes. Never whoever has a child coming, and never Lena when she's the one who's asked to go.
// DEAD SPEECH/APPEARANCE: every speaker comes out of lampsMine, the living.
// IMAGE: REUSE images/galley.jpg, images/corridor_half_dark.jpg and images/ending_landfall_ice.jpg (people-free).
// CHRONOLOGY: days one hundred and thirty-three, thirty-nine and forty-five.
// ═════════════════════════════════════════════════════════════════

const longOurs = () => lampsCells()[lampsOnShip() ? "ship" : "warm"];
const longTheirs = () => 12 - longOurs();
const longHome = () => lampsOnShip() ? "the ship" : "the warm house";
const longHim = who => yearHe(who) === "he" ? "him" : "her";
const longHis = who => yearHe(who) === "he" ? "his" : "her";

const LONG_SAVE = {
  elias: `Put one by. Something goes wrong in week three. It always does. I'd like to have one when it does.`, mira: `I want to take one out of the count, and not touch it. I've never had a spare that I didn't use.`,
  jiro: `I've drawn up two columns. In the second one there's a cell left over at the end. It's a colder column. I like it better.`, tomas: `My mother kept a jar behind the flour. We were never to ask about it. I think that we should have a jar.`,
  amara: `Hide one, love. Hide it from me, too. I've no character at all when my feet are cold.`, sela: `I think that we should save one. I do not know what for. That is the reason.`,
  vess: `On Dawnbreak I kept one cell back. I never used it. I think that's why I'm here, and I can't explain it any better than that.`, lena: `Keep one back. I've never regretted a drug that I still had in the drawer.`
};
const LONG_SPEND = {
  elias: `Cold people make mistakes. If nobody sleeps, something gets left open. I'd say use them.`, mira: `The pipes are at three degrees. At zero they split. I can't mend a pipe with a cell that's under the floor.`,
  jiro: `I dropped my pencil twice this morning. I didn't feel it go. I only mention it.`, tomas: `I don't like to see people eating in their gloves. It makes them quick, and then they go off on their own.`,
  amara: `There's a bean out there with ice on it, and she's trying her best, and so am I. I'd have the heat now.`, sela: `I am cold all of the time. I do not want to be brave about it. I want to sleep.`,
  vess: `Status: can't feel my ears. They're still there. I keep checking. I'd vote for warm.`, lena: `Nobody's slept for three nights. That's a symptom. I'd treat what we've got, before I saved up for what we haven't.`
};
// The same, in a house with eight cells. It's warm, and they know why.
const LONG_EASY = {
  elias: `Everybody's asleep by nine. That's what heat does. I don't like being the warm house. I'd still use them.`, mira: `It's holding at sixteen. I could make it hold at twelve. Nobody here would thank me for it, and nobody there would know.`,
  jiro: `I've taken off a pullover. I felt that I ought to say so to somebody.`, tomas: `I made a pudding. I didn't enjoy it. I kept wondering what they were having.`,
  amara: `I've beans coming up in here, love, and I'm ashamed of them. Use the cells. Somebody ought to be getting the good of it.`, sela: `I am warm. I do not like it as much as I thought that I would. I think about them.`,
  vess: `I've never been this warm! I keep waking up to check if it's all right. Is it all right?`, lena: `You've all got color in your faces. I'm not giving that back out of good manners. Burn them.`
};
// Shut up in one room. What each of them can't stand.
const LONG_CROSS = {
  elias: `Somebody hums. It's four notes. It's always the same four. I won't say who. They know.`, mira: `Somebody puts the spoons back wet. They freeze together. I've separated them nine times, and I've said so nine times.`,
  jiro: `My pencil was parallel to the edge of the shelf. Now it isn't. I'm not upset. I'd only like to hear about it.`, tomas: `I've been told that I ask too many questions. I only wanted to know what was meant by it.`,
  amara: `I've been asked would I chew more quietly. Me! I've had bailiffs in the house with better manners.`, sela: `Somebody has said that I pray too loudly. I was whispering. I have decided to stop whispering.`,
  vess: `Nobody answers any more when I say good morning. I've only said it six times today. There isn't a morning, so I have to guess.`, lena: `I know how everybody's bowels are, and I'm off duty. There's such a thing as too much information, and I'm sleeping next to it.`
};
const LONG_JOKE = {
  elias: `There's a guard, and a door. That's as far as I know it. I've been telling it for years.`, mira: `A man asks for a left-handed wrench. They all work in both hands. I've been waiting for somebody to explain that one to me since I was nineteen.`,
  jiro: `There were two navigators, and a duck. I ought to say now that it takes about forty minutes.`, tomas: `There was a priest who kept a goat in the vestry. No, wait. It was the goat who kept the priest. I've started in the wrong place.`,
  amara: `So the widow says to the coalman. Oh, I can't, not with that one listening. Well, I can. Move in closer.`, sela: `I know one joke. It is about a fish. I will tell it slowly, so that you can all get ready.`,
  vess: `Knock knock. No, you have to say who's there. No, all of you. It works better if it's a real door, and there's a long wait.`, lena: `A man walks into my ward with a spoon in his ear. That isn't the joke. That was a Thursday. The joke's what he said to the nurse.`
};
// It's gone up, and it has stayed up. What they think it is.
const LONG_GUESS = {
  elias: `That's the signal. We agreed on it. It's for one thing only. They wouldn't play with that.`, mira: `It's their pipe, or it's the heater. If it was a person, they'd have sent the sled. I can't prove that.`,
  jiro: `I counted to three hundred. It's still up. I thought that somebody might be resting their arm. Nobody rests an arm like that.`, tomas: `They'd never do it for nothing. They'd sit there and be polite about it until the roof came in. I know them.`,
  amara: `That's them in trouble. Oh, God. Don't all stand there looking at it, somebody say something.`, sela: `It means come. We said so, at halfway. I was there. I remember who was holding my hand when we said it.`,
  vess: `I know that one. I held a light up like that for eleven days. It means somebody please. It doesn't mean anything else.`, lena: `Somebody's hurt, or they've got no air. Those are the only two that are worth standing in the snow for.`
};
const LONG_BOOTS = {
  elias: `I'll go. I've got my boots on. I had them on before you came in.`, mira: `I can go. I've walked it fourteen times. I know it to the meter. In this I'd know it to about fifty.`,
  jiro: `I could find it with my eyes shut. I think that's rather what it would be. I'd like to go, please.`, tomas: `I think it ought to be me. I've got the legs for it, and I'd only sit here and imagine things.`,
  amara: `I'm going. Don't look at me like that. You'd all only stop to read the map.`, sela: `I will go. I have thought about it for as long as it took to do up my boots.`,
  vess: `It's me. It has to be me. Somebody's holding up a light, and I know how long your arm lasts.`
};
const LONG_BYE = {
  elias: `One day out. Dig, or carry, or whatever it is. Then I'll sit by their door till it stops. Keep ours shut.`, mira: `I've left the heater at six. Don't touch the second dial. If I'm not here, and it clicks, hit it on the left.`,
  jiro: `I've put the log where you'll see it. I've filled in tonight. I've left tomorrow for you. It's quite easy, you just write down where we are.`, tomas: `There's soup for four days, if nobody's greedy. You'll tell them that I went off quite cheerfully, won't you? I am, more or less.`,
  amara: `Don't be making a face. Water the third tray. And if anybody sits in my chair, I'll know.`, sela: `I am not being brave. I am frightened, and I am going. I wanted you to know that it can be both.`,
  vess: `Status: going out to answer somebody. I've waited my whole life to be on this end of it. Hold the lamp up. I'll look back.`
};
const LONG_KEPT = {
  elias: `You're leaving them out there. I'll say it once. I think it's wrong. I'll take my boots off now.`, mira: `I'd got as far as the left glove. I don't agree with you. I don't have a number for it. I just don't.`,
  jiro: `I see. I'll put it in the log as your decision. I'm sorry. I don't know how else one would put it.`, tomas: `Very well, Commander. I'll take these off, then. I'd be glad if nobody spoke to me for a little while.`,
  amara: `You can say that, Commander, and stand there, with that light up in the sky? I'll remember the look of you.`, sela: `I will stay, because one person alone would be lost. I know that it is a reason. I hate it. I am going to sit by the door.`,
  vess: `But it's still up. You can see it! It's still up. Somebody's arm is, no. All right. All right. I'll stay. I'm not going to stop looking at it.`
};
// Who'd go: whoever is fit for it, and doesn't have a child coming. Lena would never get there, and knows it.
function longGoer() { const sent = state.flags.long_who, fit = lampsFit(lampsMine()).filter(who => LONG_BOOTS[who]); return sent && crew[sent] ? sent : fit.length ? fit[sharedPick(fit.length)] : ""; }
// Who stands out there and holds it up.
function longHolder() { const can = lampsFit(lampsTheirs()); return ["vess", "elias", "sela", "tomas", "jiro", "amara", "mira", "lena"].find(who => can.includes(who)) || ""; }
// Who it costs, once the order has been given. "" for nobody.
function longFate(go = state.flags.long_go, who = state.flags.long_who) {
  if (go === "send") return state.flags.long_keep === "save" ? "" : who || "";
  if (go === "stay") return longTheirs() >= 8 ? "" : longHolder();
  return "";
}
// The button says so, before it's pressed (src/who-dies.js).
function longRisks(choice) { return !!choice.flag?.long_go && !!longFate(choice.flag.long_go, choice.flag.long_who); }

registerScenes({

  // PRE: lamps_page | WRITES: long_keep, by choice | DEATH: none | IMAGE: REUSE images/galley.jpg (people-free)
  long_cells: {
    image: "images/galley.jpg",
    onEnter: () => { if (!state.flags.lamps_share) return "ending_check"; },
    text: () => {
      const a = lampsNear(0), b = lampsMine().find(who => who !== a), ours = longOurs();
      return [
        `Day one hundred and thirty-three. It has snowed for three days. The cells are in a row under the bench. Tonight the first one runs out, and somebody unplugs it, and everybody comes to look. You've got ${LAMPS_NUMBER[ours - 1]} left.`,
        { 8: `It's sixteen degrees in here. Nobody's proud of it. Every evening somebody says a number out loud, and it's what they think it is at the other house.`, 6: `It's eight degrees in the corner by the heater, and there isn't another corner that's worth talking about. People wear everything that they own.`,
          4: `It's two degrees. You can all see what everybody else is breathing. There's one bed, and there's a list of whose turn it is in the middle.` }[ours],
        a ? `${crewFirstName(a)}: ${LONG_SAVE[a]}` : ``,
        b ? `${crewFirstName(b)}: ${(ours === 8 ? LONG_EASY : LONG_SPEND)[b]}` : ``,
        `There are more than two weeks of this to come. What do you do with the cells?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const a = lampsNear(0), b = lampsMine().find(who => who !== a), go = (key, text, reply, who) => ({ text, next: "long_row", flag: { long_keep: key }, ...(who ? { affinity: { [who]: 2 } } : {}), reply });
      return [
        go("save", "Hide one under the floor. Something will go wrong.", [`You lift a plate, and you put it in, and you put the plate back. Somebody stands a boot on it. It costs you all three degrees, every night, and everybody knows exactly where it is.`, `Nobody takes it. In the second week you find that somebody has written on the plate. NOT YET, it says.`], a),
        go("warm", "Use them as they come. People have to sleep.", [`You turn it up. An hour later there's a sort of sigh from the bed, all along it, like a row of dogs. ${longRow()}`, `They sleep for ten hours. In the morning two people say sorry to each other, and neither of them can remember what it was about.`], b),
        go("dark", "Put out every lamp but one. Heat, and no light.", [`It gives you two more degrees. You find out what it's like to eat soup that you can't see. People say things in the dark that they wouldn't say to a face.`, `"I don't even like beans," says a voice, on the fourth night. Nobody has ever owned up to it. There's been a good deal of guessing.`])
      ];
    }
  },

  // PRE: long_cells | WRITES: long_row, by choice | DEATH: none | IMAGE: REUSE images/corridor_half_dark.jpg (people-free)
  long_row: {
    image: "images/corridor_half_dark.jpg",
    text: () => {
      const mine = lampsMine(), a = mine[0], b = mine[mine.length - 1], two = b && b !== a;
      return [
        `Day one hundred and thirty-nine. It's the ninth day in one room. It's quiet out there, and you've all begun to hear each other swallow.`,
        a ? `${crewFirstName(a)}: ${LONG_CROSS[a]}` : ``,
        two ? `${crewFirstName(b)}: ${LONG_CROSS[b]}` : ``,
        two ? `They aren't speaking to each other. There's only one blanket for the two of them, so they're not speaking back to back.` : `There's nobody else in the house, so you know who's meant. You say that it wasn't you. You both look at the spoon.`,
        `It's six hours until anybody can decently go to bed. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const mine = lampsMine(), a = mine[0], b = mine[mine.length - 1], teller = mine[1] || a, two = b && b !== a;
      const go = (key, text, reply) => ({ text, next: "long_lamp", flag: { long_row: key }, reply });
      return [
        go("joke", `Ask ${teller ? crewFirstName(teller) : "somebody"} for a joke. A long one.`, [...lampsSay(teller, LONG_JOKE[teller]), `It goes on for most of an hour. It hasn't got an end. By then everybody has got hold of it, and they're all shouting out different ends, and ${two ? "the two of them are on the same side" : "you've both got a stitch"}.`]),
        go("row", two ? "Let them have the row. Out loud, all of it." : "Have the row. Out loud, all of it.", [`It's very loud, in a room that size. It goes back as far as the ship. Somebody throws a sock. It's a frozen sock, and it breaks a cup.`, `Everybody looks at the cup. Then somebody starts to laugh, and it's a horrible noise, and nobody can stop. They mend the cup together. It leaks.`]),
        go("dig", "Everybody out, on a rope. We'll dig. Anything.", [`You dig for two hours, for no reason, in the dark, all of you. Then somebody's shovel goes into the pipe that lets the used air out. There's a hole left in the top of it about as big as a fist.`, `You dig that out as well. Nobody says anything about it until you're back inside. "We didn't hear it closing," somebody says. They're all very nice to each other after that.`])
      ];
    }
  },

  // PRE: long_row | WRITES: long_go and long_who, by choice | DEATH: the order, or the refusal, may cost a life, and the button says so. It's told and written in long_stops | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  long_lamp: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const who = longGoer(), near = lampsMine().find(key => key !== who), f = state.flags, love = doorPeople().filter(key => lampsTheirs().includes(key));
      return [
        `Day one hundred and forty-five. At twenty-two hundred you go out with the lamp. It's fifteen nights since you've seen theirs. Tonight it's there, very small. It goes up, and it stays up.`,
        `Up and down is good night. You all agreed on that, and you agreed on one more, for when there's no radio. Up, and left up, is COME.${love.length ? ` ${whatRemainsJoinNames(love)} ${lampsIs(love, "is", "are")} over there.` : ``}`,
        near ? `${crewFirstName(near)}: ${LONG_GUESS[near]}${f.long_row === "dig" ? (near === "sela" ? ` I think that it is their pipe. Ours was nearly shut.` : near === "mira" ? ` Ours was nearly shut. I'd say the pipe.` : ` And I think it's their pipe. Ours was nearly shut.`) : ``}` : ``,
        who ? `${crewFirstName(who)}: ${LONG_BOOTS[who]}` : ``,
        `It's a day and a half on foot, in this. The sled's too heavy for one to pull. A suit keeps you warm for ten hours, and then it needs a cell. ${f.long_keep === "save" ? `There's the one under the floor.` : `Every cell that's left is keeping this house alive.`}${longTheirs() >= 8 ? ` They've got eight over there. Whatever's wrong, they aren't cold yet.` : ``}`,
        who ? `You've got one boot on when they stop you. Somebody has to stay here who can hold the whole house together, and they all look at you.` : ``,
        `The light's still up. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = longGoer(), name = who ? crewFirstName(who) : "", f = state.flags, love = doorPeople().includes(who), he = who ? yearHe(who) : "";
      const go = (key, text, reply, more = {}) => ({ text, next: "long_wait", flag: { long_go: key, ...(key === "send" ? { long_who: who } : {}) }, ...more, reply });
      return [
        ...(who ? [go("send", f.long_keep === "save" ? `Send ${name}, with the cell you saved. It'll keep ${longHim(who)} warm.` : `Send ${name}, alone. ${he === "he" ? "He" : "She"}'ll get there, and it may kill ${longHim(who)}.`, [
          ...lampsSay(who, LONG_BYE[who]),
          love ? `You do up the last buckle yourself. You kiss ${longHim(who)}, and ${longHis(who)} nose is cold already. Then the helmet goes on, and you can't any more.` : `You do up the last buckle yourself. It's a thing to do. You check it, and then you check it again, and you're told that it's done up.`,
          `You hold the lamp for as long as you can see the other one. That's about forty steps.`])] : []),
        go("stay", longTheirs() >= 8 ? "Nobody goes. They've got eight cells. They'll have to manage." : "Nobody goes. Somebody over there may die of it.", [
          ...(who ? lampsSay(who, LONG_KEPT[who]) : []),
          `You hold your own lamp up, and you leave it up. It's all that you can think of. You don't know what it says to them. It might say that you've seen. It might say that you're coming.`]),
        go("all", "Everybody goes, on one rope. This house freezes for good.", [
          `It takes an hour. Nobody knows what to bring. Somebody has a saucepan. ${lampsMine().some(key => key === "lena" || key === childWho()) ? `${whatRemainsJoinNames(lampsMine().filter(key => key === "lena" || key === childWho()))} ${lampsMine().filter(key => key === "lena" || key === childWho()).length > 1 ? "ride" : "rides"} on the sled, under everything that you've got.` : `The cells go on the sled, and everything else stays.`}`,
          `The last one out shuts the door. Then it gets opened again, and somebody goes back in and turns off the lamp. You don't look round. Behind you the ${lampsOnShip() ? "ship" : "house"} starts to tick as it cools.`])
      ];
    }
  }
});
// Warm, and for how long.
function longRow() { return longOurs() === 4 ? `It won't last. You all know how many there are.` : `You don't look at the row under the bench.`; }
