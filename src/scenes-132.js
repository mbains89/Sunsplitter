// Sunsplitter — scenes-132.js
// SUN-LIFE-ABOARD-01 (L-087): a short last chapter for a run that flies on. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: aboard_alarm, aboard_day, aboard_birthday
// SPINE: the last order → ship_did → these three → the last scene of the ending that is ahead (lastScene, src/scenes-115.js).
//   lastIsNot sends the run here first. Only when The Living Ship, Still Burning or The Long Dark is ahead. Landfall, The Yellow
//   Circle and The Way Back have a route of their own, and in The Quiet Ship and Fracture there's nobody to do this with.
//   Not when the last order was to hold course either: the planet is a few days off then, and this takes a month.
//   To take the chapter out: make aboardNext return "".
// PRECONDITIONS: aboardNext(): a run with an event order (never an older save), three people or more.
// STATE WRITES: flags.aboard_alarm (laugh | keep | chair), flags.aboard_day (table | swap | class), flags.aboard_birthday
//   (take | tell | share). Read by aboardEndingLine only. No choice here has an effect, so none can move a run to another ending.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from aboardVoices, which asks isAlive.
// CANON: the Commander's own birthday is never told to the player, and nobody says the Commander's age.
// IMAGE: REUSE alarm_panel_green, four_notes_door and berth_door_ajar (people-free). Wanted: a sock on a heater under a red lamp;
//   a table with three legs in the long passage; a bunk with a paper sign over it.
// CHRONOLOGY: nine days after the last order, the week after that, and about a month after it.
// ═════════════════════════════════════════════════════════════════

const ABOARD_ENDINGS = ["The Living Ship", "Still Burning", "The Long Dark"];
// The scene that's still owed, or "".
function aboardNext() {
  const f = state.flags;
  if (!eventOrderDrawn("act1") || f.final === "hold" || !ABOARD_ENDINGS.includes(endingAhead()) || visibleLivingCrewCount() < 3) return "";
  return !f.aboard_alarm ? "aboard_alarm" : !f.aboard_day ? "aboard_day" : !f.aboard_birthday ? "aboard_birthday" : "";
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
  if (who.length > 1) return [`Later on, the others go home. ${names} don't.`];
  return [`Later on, the others go home, and ${names} is still sitting on the end of your bunk. ${who[0] === "sela" ? `"That one was from them," she says. "I have another one."` : `"That was from them," she says. "I've got you another one."`}`];
}

registerScenes({

  // PRE: aboardNext() | WRITES: aboard_alarm by choice | DEATH: none | IMAGE: REUSE images/alarm_panel_green.jpg (people-free)
  aboard_alarm: {
    image: "images/alarm_panel_green.jpg",
    onEnter: () => aboardIsNot("aboard_alarm"),
    text: () => `For nine days nothing goes wrong. On the tenth day the alarm goes off.

Everybody does it right. You're all in the spine in under a minute, with your boots on the wrong feet. Somebody has brought the big wrench. The board says FIRE, GALLEY.

It's a sock. It was hung up over the heater to dry.

Nobody says anything. The alarm's still going. Then somebody starts to laugh, and has to sit down on the deck, and after that none of you can help it.

${aboardVoices({
    tomas: `"It's my sock," says Tomas. "I'd like to say so now, before anybody works it out."`,
    elias: `"Fifty-one seconds," says Elias. "It's the best that we've done." He looks at the sock. "I'm logging it."`,
    lena: `"Everybody in this passage has a pulse of a hundred and forty," says Lena. "I've checked mine. For a sock."`,
    vess: `"We had the same one on Dawnbreak," says Vess. "I left it on for most of a year. It was somebody."`,
    mira: `"It's set to ninety-four decibels," says Mira. "That's so that you'd hear it if you were dying. I could set it for other things."`,
    amara: `"When my mother wanted us in, she'd bang on a pot," says Amara. "It was every bit as loud. You never once thought that you were going to die."`,
    jiro: `"Three notes," says Jiro. "Then there's a gap. I've been lying awake in that gap since the yard."`,
    sela: `"I do not like what it says," says Sela. "It says run. It has never once said where."`
  }, 0)}

Somebody turns it off. In the quiet you can see that there's one pair of hands still shaking. You look to see whose they are, and they're yours.`,
    choices: [
      { text: "\"Find it another sound. One that we wouldn't mind waking up to.\"", next: "aboard_day", flag: { aboard_alarm: "laugh" },
        reply: [`It takes four days to agree about it. In the end they use the recording from the spine. If the ship ever catches fire now, what you'll hear is all of you, laughing at a sock.`] },
      { text: "\"Leave it. We were all here in fifty-one seconds.\"", next: "aboard_day", flag: { aboard_alarm: "keep" },
        reply: [`Somebody chalks 51 SECONDS on the wall of the spine. A few days later there's 48 SECONDS under it. It was only a drill. People had stretched first.`] },
      { text: "\"Switch it off at night. Somebody can sit up instead.\"", next: "aboard_day", flag: { aboard_alarm: "chair" },
        reply: [`So there's a chair by the panel, and whoever has the chair has a saucepan and a spoon. Nobody has had to hit it yet. They've all sat there holding the spoon, though, just to see.`] }
    ]
  },

  // PRE: aboard_alarm | WRITES: aboard_day by choice | DEATH: none | IMAGE: REUSE images/four_notes_door.jpg (people-free)
  aboard_day: {
    image: "images/four_notes_door.jpg",
    onEnter: () => aboardIsNot("aboard_day"),
    text: () => `There's a list on the galley door of everything that has to be done before anybody can stop. It has been there since the first day. At its worst it went to four pages.

The week after the sock, you come down in the morning, and there's nothing on it.

People keep coming to look. One of them turns it over, in case it goes on on the back.

${aboardVoices({
    mira: `"I've checked it for errors," says Mira. "There aren't any. We've finished. I don't have a procedure for that."`,
    tomas: `"At home you'd have carried the table outside, a day like this," says Tomas. "It took the whole morning. Then you'd eat, and it would rain."`,
    lena: `"Nobody's ill," says Lena. "I've been round twice. I made somebody cough."`,
    amara: `"There'd be a market," says Amara. "You'd bring something that you'd no use for, and you'd go home with something that somebody else had no use for. I lived for it."`,
    elias: `"I could inspect something," says Elias. He looks around for it.`,
    vess: `"I stopped school at sixteen," says Vess. "There was a test on the Monday." She thinks. "I'd revised."`,
    sela: `"There used to be a day for this," says Sela. "One did nothing on it, on purpose. I was not good at it. I would like to try again."`,
    jiro: `"I can tie nine knots," says Jiro. Everybody looks at him. "It hasn't come up," he says.`
  }, 2)}

They've all found somewhere to lean, and they're looking at you. It isn't the way that they usually look at you. They'd just like to know what you want to do.`,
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
      return `For a week now, people have been going quiet when you come in. There's wet paint somewhere. Nobody will tell you what it's for.

Then one night you open your own door, and they're all in there.

HAPPY BIRTHDAY, it says, on a sheet, over your bunk. There's a ration block on a plate, with a suit lamp stuck in the top of it.

You tell them that it isn't your birthday.

"We know," says ${who ? crewFirstName(who) : "somebody"}. "We looked you up. The yard left it blank. So we had a vote."

There are presents.

${aboardVoices({
        elias: `Elias gives you a key. "It isn't to anything," he says. "I thought that you should have one that isn't to anything."`,
        vess: `Vess has made you a tape. It's forty minutes of everybody else, asleep. "It's so that you'll know they're all there," she says.`,
        mira: `Mira gives you a bolt, in a box. "It's the one in your hatch that used to rattle," she says. "You never reported it. I could tell from your face."`,
        sela: `"I have given you an hour," says Sela. "It is one of mine. You may spend it on whatever you like. You may not spend it on work."`,
        lena: `Lena gives you your own chart. She has written WELL at the bottom of it, and signed it. "I don't hand those out," she says.`,
        jiro: `Jiro has drawn you a line, on a very long piece of paper. It's everywhere that you've been since the yard, and it has a good many corners in it. He has put a dot at the end. "That's now," he says.`,
        amara: `Amara gives you a bean, in a mug, with your name on it. "It's had your name on it for weeks," she says. "I've been telling it that you were coming."`,
        tomas: `Tomas has made you a spoon, out of a crate. It still says THIS WAY UP on the handle. "That's in case you're tired," he says.`
      }, 1)}

They're waiting for you to do something about the lamp.`;
    },
    get choices() { const next = lastScene(); return [
      { text: "Blow it out.", next, flag: { aboard_birthday: "take" },
        reply: [`You blow at the lamp. It stays on. Somebody has to reach round the back of the ration block and feel about for the switch. Then it goes dark, and they clap for much longer than you'd think.`, ...aboardAfter()] },
      { text: "Tell them when it really is.", next, flag: { aboard_birthday: "tell" },
        reply: [`You tell them. There's a silence, while they all count on their fingers. They've missed it by eleven days. "Well, there's always next year," says somebody. It's a little while before anybody hears what they've just said.`, ...aboardAfter()] },
      { text: "\"Let's make it everybody's. We'll all get older on the same day.\"", next, flag: { aboard_birthday: "share" },
        reply: [`Somebody finds the paint, and the sheet gets an S on the end. It takes a long time to sing, because everybody's name has to go in. When they've done the living they keep going, and they do the others. It doesn't scan. Nobody minds.`, ...aboardAfter()] }
    ]; }
  }
});

// The endings of a run that flies on. One short paragraph, or "".
function aboardEndingLine() {
  const f = state.flags;
  if (!f.aboard_birthday) return "";
  return [
    { laugh: `The fire alarm is the sound of all of you laughing at a sock.`, keep: `The last time chalked up in the spine is 44 seconds. You've all got very good at being frightened.`,
      chair: `There's a chair by the alarm panel, with a saucepan on it. Nobody has had to hit it.` }[f.aboard_alarm],
    { table: `Once a week you carry the table out into the spine, and have dinner there.`, swap: `There's a market once a week. You still have half of a mouth organ.`,
      class: `There's a school once a week. You've done your Thursday, and they've asked for it again.` }[f.aboard_day],
    { take: `You've had a birthday. It was the wrong day, and you wouldn't change it.`, tell: `Somebody has put your birthday on the rota for next year. They've got the day right.`,
      share: `You all have the same birthday now. It saves on lamps.` }[f.aboard_birthday]
  ].filter(Boolean).join(" ");
}
