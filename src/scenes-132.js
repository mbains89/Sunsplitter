// Sunsplitter — scenes-132.js
// SUN-LIFE-ABOARD-01 (L-087), SUN-LIFE-ABOARD-02 (L-088): the last chapter of a run that flies on. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: aboard_pass, aboard_alarm, aboard_day, aboard_birthday, aboard_told
// SPINE: the last order → ship_did → these five → the last scene of the ending that is ahead (lastScene, src/scenes-115.js).
//   lastIsNot sends the run here first. Only when The Living Ship, Still Burning or The Long Dark is ahead. Landfall, The Yellow
//   Circle and The Way Back have a route of their own, and in The Quiet Ship and Fracture there's nobody to do this with.
//   Not when the last order was to hold course either: the planet is a few days off then, and this takes a month.
//   To take the chapter out: make aboardNext return "".
// FIRST RUN: no aboard_alarm, no aboard_day, and aboard_told only with a partner, or for one who has died (aboardShort).
// PRECONDITIONS: aboardNext(): a run with an event order (never an older save), three people or more. aboard_pass: everybody has
//   been told about the planet as well, and the ship wasn't turned for home. It goes by once: after the order to keep them alive one
//   day at a time it is order_out that shows it, and in the second run of three this one stands in its place (passInstead, src/scenes-125.js).
// STATE WRITES: flags.aboard_alarm (laugh | keep | chair | sock | hands), flags.aboard_day (table | swap | class | nothing | jobs), flags.aboard_birthday
//   (take | tell | share), flags.aboard_pass (wave | name | dark), flags.aboard_told (again | wrong | new). Read by aboardEndingLine only. No choice here has an effect, so none can move a run to another ending.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from aboardVoices, which asks isAlive, or is a living
//   partner (landfallPartners). A partner who has died is a story that other people tell (doorLost), and never speaks.
// CANON: the Commander's own birthday is never told to the player, and nobody says the Commander's age.
// IMAGE: REUSE observation_bridge_alt_2, alarm_panel_green, four_notes_door, berth_door_ajar and corridor_bunks_music (people-free). Wanted: a sock on a heater under a red lamp;
//   a table with three legs in the long passage; a bunk with a paper sign over it;
//   a dark planet that is only a round gap in the stars.
// CHRONOLOGY: the planet goes by in the first week after the last order. Then most of a month, the week after that, some days, and some weeks more.
// ═════════════════════════════════════════════════════════════════

const ABOARD_ENDINGS = ["The Living Ship", "Still Burning", "The Long Dark"];
// SUN-AFTER-LAST-ORDER-01 (Manraj, 2027-01-01): the alarm, the empty list, and the evening when the sock is told again are kept for later runs, because by
// then the big question has been answered. The first run of three has the birthday, and the night with a partner, or the story of one who died.
const aboardShort = () => state.flags.round === "1";
// The scene that's still owed, or "".
function aboardNext() {
  const f = state.flags;
  if (!eventOrderDrawn("act1") || f.final === "hold" || !ABOARD_ENDINGS.includes(endingAhead()) || visibleLivingCrewCount() < 3) return "";
  if (!f.aboard_pass && !f.aboard_alarm && !f.aboard_birthday && supperBriefed() && f.final !== "turn" && !(f.final === "endure" && f.last_order)) return "aboard_pass"; // not in a run that was past it already, nor one that has just watched it go by (order_out, SUN-WHOLE-RUN-01)
  const order = aboardShort() ? ["aboard_birthday", ...(toldWho() || toldLost() ? ["aboard_told"] : [])] : ["aboard_alarm", "aboard_day", "aboard_birthday", "aboard_told"];
  return order.find(id => !f[id]) || (childDue() ? "child_coming" : ""); // childDue: SUN-ONE-MORE-01, src/scenes-133.js
}
const aboardIsNot = id => { const next = aboardNext(); return next === id ? undefined : next || lastScene(); };

// Two of the living, starting further down the list in each scene, so that it isn't the same two each time.
function aboardVoices(lines, from) {
  const here = Object.keys(lines).filter(isAlive), at = (from + 2 * runRound()) % (here.length || 1);
  return [...here.slice(at), ...here.slice(0, at)].slice(0, 2).map(who => lines[who]).join("\n\n");
}
// The others go home, and whoever the Commander is with doesn't.
function aboardAfter() {
  const who = landfallPartners().flatMap(key => key === "amara_tomas" ? ["amara", "tomas"] : [key]);
  if (!who.length) return [];
  const names = whatRemainsJoinNames(who);
  const rest = LIVING_CREW_KEYS.filter(key => isAlive(key) && !who.includes(key));
  if (!rest.length) return [`Later on, nobody goes home.`];
  const go = rest.length > 1 ? "the others go" : `${crewFirstName(rest[0])} goes`;
  if (who.length > 1) return [`Later on, ${go} home. ${names} don't.`];
  return [`Later on, ${go} home, and ${names} is still sitting on the end of your bunk. ${who[0] === "sela" ? `"That one was from them," she says. "I have another one."` : `"That was from them," she says. "I've got you another one."`}`];
}

// aboard_told: whose story it is. A living partner's, or several partners', or one that the crew are trying to remember.
function toldWho() { const who = landfallPartners(); return who.length > 1 ? "all" : who[0] || ""; }
function toldLost() { return toldWho() ? "" : doorLost(); }
const TOLD = {
  lena: {
    about: `the one about the man with the hen`,
    story: `Lena's telling you about a man who came in one night with a hen under his coat, and wouldn't say which of the two of them was ill. She was twenty-three. It was her first week.`,
    stop: `"Your lips are moving," says Lena.`,
    again: `She tells it to the end. It was the hen. You laugh in the place where you always laugh, and she puts two fingers on your neck, to see if you mean it. "Genuine," says Lena. She sounds very smug.`,
    wrong: `You say that it was the man. "It was the hen," says Lena. You say that it was the man, and that the hen was a doctor. She lies there and thinks about it. "I'm furious," she says. "That's better. That's how it goes now."`,
    heard: `Lena doesn't tell you that it'll be fine. She doesn't tell you anything. At the end she takes your pulse, and then she keeps hold of the wrist.`
  },
  mira: {
    about: `the one about the pump that went the wrong way`,
    story: `Mira's telling you about the first pump that she ever looked after. It went the wrong way round for a year, and it worked, and there was a man who got a prize for it.`,
    stop: `"You said that with me," says Mira. "The last nine words."`,
    again: `She tells it the same as last time. It's the same to the word, and she breathes in the same places. "I could change it," she says, when she's done. You ask her not to. She thinks about that. "All right," says Mira, and she's pleased.`,
    wrong: `You say that it was a fan, and that it went on for two years. "It was a pump," says Mira. She sits up. She's been putting you right for some time before she sees your face. "Oh," she says. "You're doing it on purpose." She lies down again. "Do another one."`,
    heard: `Mira doesn't ask you to check any of it. When you've finished, she asks if she can keep it. You tell her yes. "Good," she says. "I've already put it somewhere."`
  },
  amara: {
    about: `the one about the goat on the bus`,
    story: `Amara's telling you about a goat that used to get on the bus to town by itself, every Friday, and get off again at the market. Everybody knew it. The driver used to say good morning to it.`,
    stop: `"Are you saying it along with me?" says Amara. "You are. You brat."`,
    again: `This time the goat pays its fare. You tell her that it didn't pay last time. "That was a different driver," says Amara, and she goes straight on.`,
    wrong: `You tell her that one Friday it didn't get off at the market. "It did not," says Amara. "It stayed on. It went all the way out to the sea." Then she stops. She has never said that before. "It did, you know," she says, after a while. "I'd forgotten that."`,
    heard: `Amara hasn't a word to say, and that has never happened before. At the end she gets hold of the blanket and pulls it up over both of your heads.`
  },
  sela: {
    about: `the one about the old man and the long prayer`,
    story: `Sela is telling you about the old man who used to lead the longest prayer of the year. One year he fell asleep in the middle of it, standing up, and nobody liked to be the one to wake him.`,
    stop: `"You know this one," says Sela. "I have been telling you a thing that you know."`,
    again: `"He slept until noon," says Sela. "We all stood." She waits there, as she always does, to see if you will laugh. You do. She looks as proud as if she had stood there herself for you, and not for him.`,
    wrong: `You tell her that somebody drew on his face. Sela doesn't say anything for quite a long time. "They did," she says. "It was a mustache. I have left that out every time. How did you know?"`,
    heard: `Sela listens to it with her hands folded. "Thank you," she says, when you have finished. "I will not repeat it. I will only know it."`
  },
  vess: {
    about: `the one about the machine that sold chips`,
    story: `Vess is telling you about a machine on Dawnbreak that sold chips. It took her coin when she was nine. She went back every day for a month, to reason with it.`,
    stop: `"There's an echo on this channel," says Vess.`,
    again: `The machine wins. "It always wins," says Vess. "Every time, I think that it won't." She's quiet for a bit. "I used to tell that one to a wall. It never once moved its lips."`,
    wrong: `You tell her that she won. There's the usual half a beat, and then a good many more. "What did I get?" says Vess. Chips, you tell her. She lies there in the dark and thinks about it. "What flavor?" she says.`,
    heard: `Vess doesn't make a joke. She leaves half a beat for one, and nothing comes. "Received," she says, very quietly, and she moves over until there isn't any gap.`
  },
  amara_tomas: {
    story: `It's Tomas's turn. He's telling the one about his cousin, who got married at the top of a hill, and the cake, which was round. Amara already has her hand over your mouth.`,
    stop: `"You're both doing it," says Tomas. "I can feel it through the mattress."`,
    again: `The cake goes all the way down the hill. Tonight it goes through a gate as well, and across a road. It gets a little further every time that he tells it. "It's a long hill," says Tomas.`,
    wrong: `You tell him that somebody caught it. Tomas is shocked. "But if they'd caught it there wouldn't be a story," he says. "There'd only be a cake." Amara laughs so much that she falls off the end of the bunk.`,
    heard: `They let you get all the way to the end. Then Amara blows her nose. Tomas finds that he has been holding on to your foot, and he doesn't let go of it.`
  },
  all: {
    story: `There's a rule now. Everybody gets one story a night, and the others have to lie still and listen. Tonight it's an old one. By the second sentence the whole bed is saying it, under its breath, in time.`,
    stop: `Whoever's telling it stops. "That's mutiny," says somebody, in the dark.`,
    again: `So it gets told right through to the end, by everybody at once, and nobody's more than a word out. You all laugh a good deal, mostly at how good you are at it.`,
    wrong: `Somebody else says that yours is wrong as well. By the time that it's settled there's a boat in it, and a bishop, and nobody can remember whose it was. It belongs to all of you now.`,
    heard: `Nobody says anything. When you've finished, it stays quiet for a while. Then somebody passes you the good pillow, from the far side, over everybody's heads.`
  }
};

registerScenes({

  // PRE: aboardNext(), and everybody knows about the planet | WRITES: aboard_pass by choice | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  aboard_pass: {
    image: "images/observation_bridge_alt_2.jpg",
    onEnter: () => aboardIsNot("aboard_pass"),
    text: () => `The planet goes by five days later, as it was always going to.

Nobody has called a meeting about it. You go up to have a look, and you find that everybody else has gone up to have a look as well. There aren't enough chairs.

There's no light on it, so you can't see it. What you see is the stars going out, one by one, along a round edge. It gets to be as big as a plate, and then as big as a table. You could have been down there.

${aboardVoices({
    jiro: `"Nearest approach," says Jiro. He has his eye on his watch, and he keeps it there. "And now that's us going away," he says.`,
    tomas: `Tomas puts his hand flat on the glass, about where the ground would be. "There," he says. "I've had a go at it."`,
    amara: `"It looks lonely," says Amara. "I know it's a rock, love. But if you'd seen it at a dance, you'd have gone over."`,
    lena: `"I'd have been taking off toes until the spring," says Lena. "There isn't a spring." She hasn't stopped looking at it.`,
    mira: `"It's pulling at us," says Mira. She has one hand on the wall. "It's about as strong as somebody taking hold of your sleeve. I've allowed for it."`,
    elias: `Elias has looked all the way round the edge of it. "No lights," he says. "I'd have liked there to be somebody to tell that we weren't stopping."`,
    sela: `"It does not know that we were thinking of it," says Sela. "I find that I would like to tell it."`,
    vess: `Vess has had the headset on since breakfast. "Nobody in," she says. Half a beat. "I left a message."`
  }, 0)}

It takes forty minutes. Nobody goes to get on with anything.`,
    choices: [
      { text: "Wave.", next: "aboard_alarm", flag: { aboard_pass: "wave" },
        reply: [`You feel stupid. Then somebody else does it, and then you're all standing at a window, waving at a rock. Nobody wants to be the first to stop. You're still at it when it's the size of a button.`] },
      { text: "\"We never gave it a name.\"", next: "aboard_alarm", flag: { aboard_pass: "name" },
        reply: [`They argue about it for so long that it has gone by the time they've finished. It's in the log as THE ONE WE MISSED. By the evening somebody has crossed out MISSED and put DIDN'T NEED. In the morning somebody has crossed that out, and put MISSED back.`] },
      { text: "\"Put the lights out. Let's see it properly.\"", next: "aboard_alarm", flag: { aboard_pass: "dark" },
        reply: [`The lamps go off, all the way down the ship. You wait for your eyes. It isn't quite black after all. It's ice, from one side to the other, and there are stars in the ice, very small, and upside down.`, `You'd never have seen that if you had landed on it.`] }
    ]
  },

  // PRE: aboardNext() | WRITES: aboard_alarm by choice | DEATH: none | IMAGE: REUSE images/ship_interrupt.jpg (people-free)
  aboard_alarm: {
    image: "images/ship_interrupt.jpg",
    onEnter: () => aboardIsNot("aboard_alarm"),
    text: () => {
      const voices = aboardVoices({
    tomas: `"It's my sock," says Tomas. "I'd like to say so now, before anybody works it out."`,
    elias: `"Fifty-one seconds," says Elias. "It's the best that we've done." He looks at the sock. "I'm logging it."`,
    lena: `"Everybody in this passage has a pulse of a hundred and forty," says Lena. "I've checked mine. For a sock."`,
    vess: `"We had the same one on Dawnbreak," says Vess. "I left it on for most of a year. It was company. Now it's interrupting."`,
    mira: `"It's set to ninety-four decibels," says Mira. "That's so that you'd hear it if you were dying. I could set it for other things."`,
    amara: `"When my mother wanted us in, she'd bang on a pot," says Amara. "It was every bit as loud. You never once thought that you were going to die."`,
    jiro: `"Three notes," says Jiro. "Then there's a gap. I've been lying awake in that gap since the yard."`,
    sela: `"I do not like what it says," says Sela. "It says run. It has never once said where."`
  }, 0);
      return toldThird() ? THIRD_LATE.aboard_alarm(voices) : `For most of a month nothing goes wrong. Then one night the alarm goes off.

Everybody does it right. You're all in the spine in under a minute, with your boots on the wrong feet. Somebody has brought the big wrench. The board says FIRE, GALLEY.

It's a sock. It was hung up over the heater to dry.

The alarm's still going. Then somebody starts to laugh, and has to sit down on the deck, and after that none of you can help it.

${voices}

Somebody turns it off. In the quiet you can see that there's one pair of hands still shaking. You look to see whose they are, and they're yours.`;
    },
    choices: [
      { text: "\"Find it another sound. One that we wouldn't mind waking up to.\"", next: "aboard_day", flag: { aboard_alarm: "laugh" },
        reply: [`It takes four days to agree about it. In the end they use the recording from the spine. If the ship ever catches fire now, what you'll hear is all of you, laughing at a sock.`] },
      { text: "\"Leave it. We were all here in fifty-one seconds.\"", next: "aboard_day", flag: { aboard_alarm: "keep" },
        reply: [`Somebody chalks 51 SECONDS on the wall of the spine. A few days later there's 48 SECONDS under it. It was only a drill. People had stretched first.`] },
      { text: "\"Switch it off at night. Somebody can sit up instead.\"", next: "aboard_day", flag: { aboard_alarm: "chair" },
        reply: [`So there's a chair by the panel, and whoever has the chair has a saucepan and a spoon. Nobody has had to hit it yet. They've all sat there holding the spoon, though, just to see.`] }
    ]
  },

  // PRE: aboard_alarm | WRITES: aboard_day by choice | DEATH: none | IMAGE: images/empty_list.jpg (people-free)
  aboard_day: {
    image: "images/empty_list.jpg",
    onEnter: () => aboardIsNot("aboard_day"),
    text: () => `There's a list on the galley door of everything that has to be done before anybody can stop. It has been there since the first day. At its worst it went to four pages.

The week after the sock, you come down in the morning, and there's nothing on it.

People keep coming to look. One of them turns it over, in case it goes on on the back.

${aboardVoices({
    mira: `"There aren't any errors," says Mira. She writes FINISHED, FOR NOW at the bottom. Then she rubs out the last two words.`,
    tomas: `"At home you'd have carried the table outside, a day like this," says Tomas. "It took the whole morning. Then you'd eat, and it would rain."`,
    lena: `"Nobody's ill," says Lena. "I've been round twice. I made somebody cough."`,
    amara: `"There'd be a market," says Amara. "You'd bring something that you'd no use for, and you'd go home with something that somebody else had no use for. I lived for it."`,
    elias: `"I could inspect something," says Elias. He looks around for it.`,
    vess: `"I stopped school at sixteen," says Vess. "There was a test on the Monday." She thinks. "I'd revised."`,
    sela: `"There used to be a day for this," says Sela. "One did nothing on it, on purpose. I was not good at it. I would like to try again."`,
    jiro: `"I can tie eight knots," says Jiro. Everybody looks at him. "It hasn't come up," he says.`
  }, 2)}

They've all found somewhere to lean, and they're looking at you. They'd just like to know what you want to do.`,
    choices: [
      { text: "\"Carry the table out into the spine. We'll have dinner there.\"", next: "aboard_birthday", flag: { aboard_day: "table" },
        reply: [`It doesn't go through the hatch. It takes everybody, and most of the morning, and one of its legs. You eat in the long passage, at three legs and a crate, with the dark going away in both directions. The next week people turn up early, to help with the table.`] },
      { text: "\"A market. Everybody brings one thing that they don't want.\"", next: "aboard_birthday", flag: { aboard_day: "swap" },
        reply: [`There isn't any money, so you pay for things with other things, or by telling how you came to have them. You go in with a belt buckle, and you come out with half of a mouth organ. The other half's on the next blanket along. They won't sell.`] },
      { text: "\"A school. Everybody teaches one thing.\"", next: "aboard_birthday", flag: { aboard_day: "class" },
        reply: [`There's a timetable up by supper. MONDAY, KNOTS. TUESDAY, HOW TO TELL IF AN EGG IS OFF, FROM MEMORY. They've put you down for Thursday. Next to your name it says WHAT DO YOU ACTUALLY DO.`] }
    ]
  },

  // PRE: aboard_day | WRITES: aboard_birthday by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  aboard_birthday: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => aboardIsNot("aboard_birthday"),
    text: () => {
      const who = ["amara", "lena", "tomas", "mira", "jiro", "elias", "vess"].find(isAlive);
      const voices = aboardVoices({
        elias: `Elias gives you a key. "It isn't to anything," he says. "I thought that you should have one that isn't to anything."`,
        vess: `Vess has made you a tape. It's forty minutes of everybody else, asleep. "It's so that you'll know they're all there," she says.`,
        mira: `Mira gives you a bolt, in a box. "It's the one in your hatch that used to rattle," she says. "You never reported it. I could tell from your face."`,
        sela: `"I have given you an hour," says Sela. "It is one of mine. You may spend it on whatever you like. You may not spend it on work."`,
        lena: `Lena gives you your own chart. She has written WELL at the bottom of it, and signed it. "I don't hand those out," she says.`,
        jiro: `Jiro has drawn you a line, on a very long piece of paper. It's everywhere that you've been since the yard, and it has a good many corners in it. He has put a dot at the end. "That's now," he says.`,
        amara: `Amara gives you a bean, in a mug, with your name on it. "It's had your name on it for weeks," she says. "I've been telling it that you were coming."`,
        tomas: `Tomas has made you a spoon, out of a crate. It still says THIS WAY UP on the handle. "That's in case you're tired," he says.`
      }, 1);
      if (toldThird()) return THIRD_LATE.aboard_birthday(who ? crewFirstName(who) : "somebody", voices); // SUN-THIRD-RUN-05
      return `For a week now, people have been going quiet when you come in. There's wet paint somewhere. Nobody will tell you what it's for.

Then one night you open your own door, and they're all in there.

HAPPY BIRTHDAY, it says, on a sheet, over your bunk. There's a ration block on a plate, with a suit lamp stuck in the top of it.

You tell them that it isn't your birthday.

"We know," says ${who ? crewFirstName(who) : "somebody"}. "We looked you up. The yard left it blank. So we had a vote. We know. We could've asked."

There are presents.

${voices}

They're waiting for you to do something about the lamp.`;
    },
    get choices() { return [
      { text: "Blow it out.", next: "aboard_told", flag: { aboard_birthday: "take" },
        reply: [`You blow at the lamp. It stays on. Somebody has to reach round the back of the ration block and feel about for the switch. Then it goes dark, and they clap for much longer than you'd think.`, ...aboardAfter()] },
      { text: "Tell them when it really is.", next: "aboard_told", flag: { aboard_birthday: "tell" },
        reply: [`You tell them. There's a silence, while they all count on their fingers. They've missed it by six days. "Well, there's always next year," says somebody. It's a little while before anybody hears what they've just said.`, ...aboardAfter()] },
      { text: "\"Let's make it everybody's. We'll all get older on the same day.\"", next: "aboard_told", flag: { aboard_birthday: "share" },
        reply: [`Somebody finds the paint, and the sheet gets an S on the end. It takes a long time to sing, because everybody's name has to go in. When they've done the living they keep going, and they do the others. It doesn't scan. Nobody minds.`, ...aboardAfter()] }
    ]; }
  },

  // PRE: aboard_birthday | WRITES: aboard_told by choice | DEATH: none | IMAGE: images/amara_tomas_explicit_2.jpg when it is those two, or REUSE images/corridor_bunks_music.jpg (people-free)
  aboard_told: {
    get image() { return toldWho() === "amara_tomas" ? "images/amara_tomas_explicit_2.jpg" : "images/corridor_bunks_music.jpg"; }, // SUN-NIGHT-PICTURES-01
    onEnter: () => aboardIsNot("aboard_told"),
    text: () => {
      const who = toldWho(), lost = toldLost();
      if (who) return `It's a few weeks later, and it's late, and nothing needs you. The lamp's off.

${TOLD[who].story}

You've had this one before. You've had all of them before. There has been time.

${TOLD[who].stop}`;
      if (lost) return `Supper's over, a few weeks later, and nobody has got up yet. Somebody says that it's a funny thing. They've been trying all day to think of that story of ${crew[lost].first}'s, ${TOLD[lost].about}, and they can't get to the end of it.

Somebody else has the beginning. Nobody has the end.

Then it goes quiet, and they're all being careful not to look at you. You know how it ends. You had it told to you in the dark, more than once, by somebody who was always pleased to be asked for it.`;
      return `Supper's over, a few weeks later, and somebody's telling the one about the sock.

You were there. It isn't very long ago. But it has been told a good many times since then, and it has come on a bit. The sock has got bigger. There are flames in it now.

"And then the Commander comes round the corner," they say, "with the big wrench."

You didn't have the wrench. They've all turned round to look at you, and they're so pleased about the wrench.`;
    },
    get choices() {
      const next = childDue() ? "child_coming" : lastScene(), who = toldWho(), lost = toldLost();
      const go = (key, text, reply) => ({ text, next, flag: { aboard_told: key }, reply });
      if (who) return [
        go("again", "\"Go on. I like how it ends.\"", [TOLD[who].again]),
        go("wrong", "Finish it. Get it wrong.", [TOLD[who].wrong]),
        go("new", "Tell one that you've never told anybody.", [`You hadn't known that you were going to. It takes a long time, because you've never had to put it in order before.`, TOLD[who].heard])
      ];
      if (lost) return [
        go("again", "Tell it to them, the way that she did.", [`You put the gaps where she put them. You'd thought that you might not get to the end, but it's a good story, and it carries you. They laugh in the right place.`, `Then it's quiet, and somebody says, "Again."`]),
        go("wrong", "Tell it, and get the end wrong.", [`You get it wrong, and then you wait. You hadn't known that you were going to wait.`, `Nobody puts you right. After a bit somebody says, "That can't be how it goes," and has a try at it, and then they all do. There are six endings by the time the lamps go down. She'd have been furious. She'd have wanted to hear every one of them.`]),
        go("new", "\"I'll keep that one. I'll tell you another.\"", [`They don't mind. You tell them one with a ladder in it, and they laugh, and people start to look for their boots.`, `Later on, in your bunk, you go through hers from the beginning. You do it without any noise. Your lips are moving.`])
      ];
      return [
        go("again", "Let them tell it.", [`By the end of it you've put out a burning sock with your bare hands, and said something very dry. They're delighted with you. You have some more soup.`]),
        go("wrong", "\"My boots were on the wrong feet. I was frightened to death.\"", [`There's a silence. "So was I," says somebody. "So was I," says somebody else, and it goes all the way round the table.`, `They put it in. It gets told like that from then on, and it's a better story.`]),
        go("new", "\"I've got one. It's from before.\"", [`They've never had one of yours. Somebody who had got up sits down again. It isn't much of a story. There's a ladder in it, and it rains.`, `Nobody puts in a word. When you've finished, there's a long pause, and then they all want to know what happened to the ladder.`])
      ];
    }
  }
});

// The endings of a run that flies on. One short paragraph, or "".
function aboardEndingLine() {
  const f = state.flags;
  if (!f.aboard_birthday) return "";
  return [
    { wave: `There's a planet somewhere behind you. You all waved.`, name: `There's a planet in the log called THE ONE WE MISSED.`, dark: `You went past a planet once, with the lamps out, and there were stars in the ice.` }[f.aboard_pass],
    f.aboard_told ? "" : { laugh: `The fire alarm is the sound of all of you laughing at a sock.`, keep: `The last time chalked up in the spine is 44 seconds. You've all got very good at being frightened.`,
      chair: `There's a chair by the alarm panel, with a saucepan on it. Nobody has had to hit it.`, sock: `There are nine socks nailed up by the kettle now. Nobody can remember what the first one did.`,
      hands: `When anybody's hands shake they hold them up, and so does everybody else. It looks like a robbery.` }[f.aboard_alarm],
    { table: `Once a week you carry the table out into the spine, and have dinner there.`, swap: `There's a market once a week. You came home from the first one with half of a mouth organ.`,
      class: `There's a school once a week. You've done your Thursday, and they've asked for it again.`, nothing: `Once a week nobody does anything until supper. You're all getting better at it.`,
      jobs: `Once a month you all swap jobs, out of a hat. Nobody has asked for yours twice.` }[f.aboard_day],
    { take: `You've had a birthday. It was the wrong day, and you wouldn't change it.`, tell: `Somebody has put your birthday on the rota for next year. They've got the day right.`,
      share: `Everybody has the same birthday now. It saves on lamps.` }[f.aboard_birthday],
    aboardToldLine()
  ].filter(Boolean).join(" ");
}
function aboardToldLine() {
  const how = state.flags.aboard_told, who = toldWho(), lost = toldLost();
  if (!how) return "";
  if (who) return { again: `You know all of each other's stories by now. You ask for them by name.`, wrong: `You tell each other's stories at night, and you get them wrong, and it's how you get to sleep.`,
    new: `There was one story that you'd never told anybody. ${whatRemainsJoinNames(doorPeople())} ${doorPeople().length > 1 ? "know" : "knows"} it now.` }[how];
  if (lost) return { again: `They ask you for ${crew[lost].first}'s story, now and then. You put the gaps where she put them.`, wrong: `${crew[lost].first}'s story has six endings now, and somebody is working on a seventh.`,
    new: `There's a story of ${crew[lost].first}'s that nobody else knows the end of. You go through it at night.` }[how];
  return { again: `There's a story about a sock that caught fire, and in it you put the fire out by yourself. You've given up denying it.`, wrong: `There's a story about a sock that caught fire, and in it everybody's frightened. It's the part that people ask for.`,
    new: `They know one story about you from before. It has a ladder in it.` }[how];
}
