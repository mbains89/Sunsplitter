// Sunsplitter — scenes-177.js
// SUN-PLANET-YEAR-05: the day she's born, and where the year stops. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: born_day, born_supper
// SPINE: born_eve (src/scenes-176.js) → born_day → born_supper → ending_check. The story stops on that day (Manraj, board q216, 2027-01-02).
// PRECONDITIONS: born_day wants bornBegun(). born_supper is for every run, and it's told for day three hundred and twelve, or for the year's last page where she hasn't been born.
// STATE WRITES: flags.born_first (give | name | hold), flags.born_last (bed | pass | up).
// DEATH EXPOSURE: none. She's healthy, and nobody says otherwise. DEAD SPEECH/APPEARANCE: every speaker is one of the living. The dead are places at a table.
// IMAGE: REUSE images/vault.jpg and images/galley.jpg (people-free). Wanted: a table of two lengths, laid for everybody.
// CHRONOLOGY: day three hundred and twelve, morning and evening.
// CANON: what she'll be one day stays unsaid. So does whether anything lives under the ice.
// ═════════════════════════════════════════════════════════════════

const DAY_SAYS = {
  lena: `Ten, ten, two, two, one, and a great deal of noise. That's the whole list. She's perfect. I've never written that on a chart before. I've just written it on a chart.`, sela: `She is here. I have said her name to a number for more than a year, and now it is a person, and she is angry. I am so glad.`,
  elias: `One more. I've counted. I've counted again. One more.`, mira: `She's three point one kilos. Everything works. I didn't make any of it. I want to take the back off, and see how it's done.`, amara: `Look at the cross little face on her! You're all right, love. You're all right. You've only landed in with us.`,
  tomas: `Hello. I'd written that down, and then I lost the paper. But I remembered it. Hello. Hello.`, vess: `She looked at the lamp! She's never seen a lamp! I know that look, I did that look, I did it on the day that I got here!`, jiro: `Six minutes past nine in the morning. I've written it down. I ought to say that I can't see the page very well.`
};
const DAY_TAKES = {
  sela: `I have her. I have her. Nobody is to speak for a minute. I want to hear her breathe with nobody else in it.`, elias: `She weighs nothing. How's a person weigh nothing? I've got her. I've got the door, too. Somebody else get the door.`, amara: `Ah, there you are. There you are, now. I've been talking to you for weeks, and you never let on that you were this good-looking.`,
  tomas: `She's got hold of my thumb. I can't put her down now. I couldn't, could I? It'd be rude.`, vess: `Status. Status is. I haven't got one. I've got a baby.`, mira: `She's warm. She's thirty-seven degrees. I knew that she would be. I didn't know that it'd be like this.`
};
const SUPPER_SAYS = {
  lena: `I've been dying for more than a year, and I've never been so badly behind. Pass the salt.`, elias: `Everybody's in. I haven't locked it. There's nobody out there to lock out, and if there was, they could come in and eat.`, mira: `The table's out of true. So's the floor. They're out by the same amount, in the same direction. It's level, if you don't check.`,
  tomas: `There's more, if anybody wants it. There's always going to be more. I've waited a long time to say that, and have it be true.`, amara: `Those are the beans, love. Those are ours. That's the whole of my life's work, on a plate, and he's pushing them round with a fork.`.replace("he's", "somebody's"), jiro: `I've closed the log. It was a ship's log, and she isn't going anywhere. I've started another. It doesn't have a name on the front. I left that for somebody.`,
  sela: `I said grace, and I forgot to ask for anything. I got to the end, and I noticed that I had only said thank you.`, vess: `Everybody I know is in this room. That used to be a sad thing to say. I've just said it, and it isn't!`
};
const SUPPER_ORDER = {
  lena: `To bed, the lot of you. That's medical. And somebody help me up. I've been pretending to like this chair.`, elias: `Lights out at twenty-two hundred. I've always wanted to say it. Nobody has to.`, mira: `Everybody put your own spoon away. Dry. I've waited a year to have the authority.`, tomas: `Would everybody please have a little more to eat? That's all. That's my order. Thank you.`,
  amara: `Right! Nobody's to wash a dish, and somebody's to sing, and it won't be me. Oh, go on, it'll be me.`, jiro: `I don't think I've ever given one. Could we all be quiet for one minute, and then go on exactly as we were?`, sela: `I order you to be happy. I know that it does not work like that. I wanted to see what it was like to say it.`, vess: `Everybody say good night! To everybody! One at a time, with names! Over! No, not over. I don't mean over.`
};
const bornFed = () => yearHere()[sharedPick(yearHere().length)] || "";

registerScenes({

  // PRE: born_eve, bornBegun() | WRITES: born_first, by choice | DEATH: none | IMAGE: REUSE images/vault.jpg (people-free)
  born_day: {
    image: "images/vault.jpg",
    onEnter: () => { if (!bornBegun()) return "born_supper"; },
    text: () => {
      const doc = chairDoc(), lena = isAlive("lena"), a = lena ? "lena" : doc !== "you" ? doc : yearHere()[0], b = ["sela", "elias", "vess", "tomas", "amara", "jiro", "mira"].find(who => isAlive(who) && who !== a && who !== bornWho()) || "";
      return [
        `Day three hundred and twelve. Everybody has come, from everywhere, and nobody's wearing matching socks. The last page of the book says STAND BACK. So you all stand back.`,
        `There's nothing for you to do. There isn't an order that would help. The light goes from its own color to white, and there's a noise like somebody letting go of a breath, and the glass slides up, by itself, very slowly.`,
        `Then it's the loudest thing that has ever happened on this world.`,
        a ? `${crewFirstName(a)}: ${DAY_SAYS[a]}` : ``, b ? `${crewFirstName(b)}: ${DAY_SAYS[b]}` : ``,
        `She's in a clean towel, and she's being held out, and for a second nobody's sure who to. They're looking at you. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const who = bornWho(), one = who && who !== "all", name = one ? crewFirstName(who) : "", go = (key, text, reply) => ({ text, next: "born_supper", flag: { born_first: key }, reply });
      return [
        go("give", one ? `Nod at ${name}. She's going home with ${name}.` : "Pass her along. She's everybody's.", one ? [`${name} doesn't move. Somebody has to push. Then there's a towel, and two arms, and everybody can see that nobody's ever going to get her back.`, ...lampsSay(who, DAY_TAKES[who])]
          : [`She goes down the whole row, from arm to arm. Everybody gets her for about a breath, and everybody says the same thing to her, and nobody's heard the one before. "Hello," they say. "Oh. Hello."`, `When she gets to the end of the row she has stopped crying. So they start again from the other end.`]),
        go("name", `Say her name. Somebody ought to say it first.`, [`"${FIRST_CHILD}," you say. It's been on a list for longer than any of you have been alive, and nobody has ever said it to somebody who could turn round. She stops. She looks for where it came from.`, one ? `Then ${name} says it. Then everybody does. She listens to all of them, one after another, and she's very cross, and she doesn't miss one.` : `Then everybody says it. She listens to all of them, one after another, and she's very cross, and she doesn't miss one.`]),
        go("hold", "Take her. Just for a minute.", [`She weighs about the same as a full kettle. She's hot. You've carried a whole vault of them all this way, and you've never held one. You don't give her an order. You can't think of one.`, one ? `It's rather more than a minute. Then you hold her out to ${name}, and you find that you've got to tell your arms to do it.` : `It's rather more than a minute. Somebody coughs. There's a queue.`])
      ];
    }
  },

  // PRE: born_day, or born_glass where nobody has been born | WRITES: born_last, by choice | DEATH: none | IMAGE: REUSE images/galley.jpg (people-free)
  born_supper: {
    image: "images/galley.jpg",
    text: () => {
      const f = state.flags, born = !!f.born_first, who = bornWho(), a = bornFed(), b = yearHere().find(key => key !== a) || "", lost = stonesLost().length, lead = chairLead();
      return [
        born ? `That evening there's one table. It's two tables and a door, with every cloth that there is on top, so that it looks like one. ${who === "all" ? `${FIRST_CHILD} is asleep at the end of it, in a drawer, and everybody has moved their chair to that end.` : `${FIRST_CHILD} is asleep on ${crewFirstName(who)}, and ${crewFirstName(who)} has been eating with one hand for an hour, and hasn't noticed what.`}`
          : `Day three hundred and twelve. There's one table tonight. It's two tables and a door, with every cloth that there is on top, so that it looks like one. ${{ now: `In the vault there's one light that's a different color, and it's fifty days old. Somebody has saved it a place.`, asked: `In the vault there's one light that's a different color, and it's fifty days old. Somebody has saved it a place.`, later: `There's a cot at the end of it, with nobody in it yet, and with four hats in it.` }[f.born_begun] || ``}`,
        `${f.long_child && childWho() ? `There's another one under the table, eating somebody's bootlace. ` : ``}There are ${lost > 1 ? `some places laid that nobody's sitting at. Nobody decided on it. They're laid, and people pass the bread across them` : `as many places laid as there are people, and one more. Nobody decided on that. It's laid, and people pass the bread across it`}.`,
        a ? `${crewFirstName(a)}: ${SUPPER_SAYS[a]}` : ``, b ? `${crewFirstName(b)}: ${SUPPER_SAYS[b]}` : ``,
        `Then it's late, and nobody gets up. ${lead === "you" ? `You still say what gets done. It's a habit by now, and it's mostly a joke. They're all waiting for it.` : `Nobody has needed an order from you for a long time. "Go on," somebody says. "One more. For old times' sake."`}`,
        `It's the last order of the year, and nobody has to follow it. What is it?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const born = !!state.flags.born_first, a = bornFed(), last = lampsQuiet2(a), go = (key, text, reply) => ({ text, next: "ending_check", flag: { born_last: key }, reply });
      return [
        go("bed", "Go to bed, all of you.", [`Nobody moves. Somebody pours you another cup. "No," they say, all of them, more or less together. They've been practicing it since day forty-one. They've got very good at it.`]),
        go("pass", `Your turn, ${last ? crewFirstName(last) : "somebody"}. You say it.`, [...lampsSay(last, SUPPER_ORDER[last]), `And everybody does it.`]),
        go("up", born ? "Nobody goes to bed. She'll only wake us." : "Nobody goes to bed. Look at the time. Look at us.", [`So you all stay where you are. The lamp goes down, and somebody fills it. Somebody tells ${{ row: "the one about the sock", joke: "the long one again", dig: "the one about the shovel" }[state.flags.long_row] || "an old one"}. At some hour or other you look round the table, and you count them, out of habit, and it takes you two goes, and it's the right number.`])
      ];
    }
  }
});
// Whoever's furthest from you, and not the one who has just been talking.
function lampsQuiet2(not) { const all = yearHere().filter(who => who !== not); return all[all.length - 1] || ""; }

// ─── In the ending, for a run that has got to the end of the year (yearEndingText in src/scenes-160.js) ───

function bornEndingText() {
  const f = state.flags, lost = longLost(), born = !!f.born_first, who = bornWho(), all = f.long_go === "all", { mine, theirs, you } = lampsSides(), lena = isAlive("lena"), doc = chairDoc();
  const first = all ? `It has been three hundred and twelve days. There's one house on this world with a lamp in it, and ${whatRemainsJoinNames(mine)} ${lampsIs(mine, "lives", "live")} there with you. The other one's empty. You left it dark to go and help, and nobody has ever said that you shouldn't have.`
    : `It has been three hundred and twelve days. There are two lamps on this world, and ${{ rope: "a rope between them", hut: "a hut between them, with a bed in it", bell: "a bell between them" }[f.long_half] || "nine kilometers between them"}. ${you === "ship" ? "On the ship" : "On the warm rock"} there's you, with ${whatRemainsJoinNames(mine)}. ${you === "ship" ? "On the warm rock" : "On the ship"} there's ${whatRemainsJoinNames(theirs)}.`.replace("with .", "on your own.").replace("there's .", "there's nobody tonight.");
  const cold = lost ? `The long cold took one person. ${f.long_go === "send" ? `You sent ${crewFirstName(lost)} to answer a light, and the light was answered.` : `There was a light, and you didn't go. ${crewFirstName(lost)} had been holding it.`} ${{ own: "You've said that it was you. You've never had to say it twice.", ask: "You know all of it, because you asked.", go: "You were the first one over there." }[f.long_said] || ``}`.trim()
    : all ? `` : `The long cold took nobody. ${f.long_go === "send" ? "There was a cell under the floor." : "There were eight cells in the right house."}`;
  const rule = { table: `Everything gets decided at supper. ${f.chair_lead === "table" && f.year_lead !== "table" ? `You scratched a word off the back of your chair, and it sits better.` : `There's room for you in the middle of the bench.`}`, you: `You still say what gets done first. They've asked you to, twice now, and each time they've made you ask them back.`, own: `Everybody has their own work, and nobody has given anybody an order since the winter. The winter's over. Somebody said so.` }[chairLead()];
  const chair = `${lena ? `Lena has a chair with arms, and she shouts from it.` : `Lena's chair is by the stove, and people have begun to sit in it.`} ${doc === "you" ? `You're the doctor.` : `${crewFirstName(doc)} is the doctor.`} ${{ doc: `When it's bad, the doctor decides.`, two: `When it's bad, it takes two people to say yes.`, sick: `When it's bad, whoever's ill decides.` }[f.chair_say] || ``}`.trim();
  const her = born ? `${FIRST_CHILD} isn't a day old yet. ${who === "all" ? `She has gone home with everybody.` : `${crewFirstName(who)} carried her home.`} ${{ log: `She has heard the whole of the log already, and she's one of the few people who like you anyway.`, song: `She knows one song, with four different second verses.`, names: `She has been told who got her here, every name.` }[f.born_told] || ``} Nobody knows what she'll be.`
    : f.born_begun === "later" ? `There's a cot at the end of the table, and it's full of hats. Nobody's in any hurry.` : `In the vault there's one light that's a different color from the others. She'll be here in the next year, and there's a list already of who gets to hold her.`;
  return [first, [cold, rule].filter(Boolean).join(" "), chair, her].join("\n\n");
}
const BORN_CLOSING = {
  nobody: `At supper there's somebody on each side of you. You can't say when that started. You go to reach for the salt, and it's already in front of you.`,
  lena: `"I had a date in my head for me," says Lena. "I've missed it by nine months. It's very unprofessional." She has got her feet in your lap. "I'm going to miss the next one as well," she says. "I've decided."`,
  elias: `Elias comes in off his round, and he stands there. "Nothing to report," he says. He says it again, as if he'd only just heard it. Then he sits down next to you, with his back to the door.`,
  mira: `Mira's listening. You ask her what it is. "It's nothing," she says. "It's all working." She puts her head on your shoulder, and she goes on listening to it.`,
  tomas: `Tomas has laid the table for tomorrow. He has counted it, and then he has counted it again. "One more," he says. "I keep thinking that I've got it wrong."`,
  get amara() { return `Amara has put a bean in a pot, and she's written the date on it. ${state.flags.born_first ? `"So she'll have something her own age,"` : `"So we'll know how old the place is,"`} says Amara. She wipes her hands on your shirt. It isn't clear that it's an accident.`; },
  jiro: `Jiro writes down the position. It's the same as yesterday's. Under it there's a line for where to, and tonight he has put something in it. He turns the page toward you. HERE, it says.`,
  sela: `"I used to paint a sun on things," says Sela, "so that there would be one." She has got paint on her thumb. "I have not done it for a month. I forgot. I only noticed today." She puts her cold feet on yours.`,
  vess: `"Status," says Vess. She's nearly asleep, and she's got hold of your ear. You wait for the rest of it. It's a good half a beat. "Home," she says.`
};
// Somebody in the other house goes home after supper, and it isn't far any more.
function bornClosing(who) { return BORN_CLOSING[who] || BORN_CLOSING.nobody; }
