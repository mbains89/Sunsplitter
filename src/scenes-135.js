// Sunsplitter — scenes-135.js
// SUN-TIME-PASSES-01 (L-094): the months between Jiro's briefing and Lena's alarm, and the evening after somebody dies.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: long_middle, night_after
// SPINE: moments in LIVES_BEATS (src/scenes-80.js), played by livesHandoff and left by lives_back. Both are listed there first, so
//   that nothing else can come before them.
//   long_middle  once a run, in front of act3_lethal_lena_clock, when the blister is behind you. lives_back looks at the alarm
//                again afterward, because packs_gone may still take its place.
//   night_after  leaving act3_lethal_lena_end, _tomas_end, _elias_end or _mira_end. After Mira's, not when pair_shield_cold is next,
//                because that one is Elias's own evening, unless she was with the Commander. A date can't come straight after a
//                death anymore, and lull (src/scenes-105.js) doesn't come when the last alarm before the crisis had one of these.
// PRECONDITIONS: a run with a drawn event order. long_middle: three people or more. night_after: two or more.
// STATE WRITES: flags months (who you spent them with, or "watch"), night_lena ("given" | "surgery" | "shut" | "sat"), night_tomas ("crate" |
//   "racks" | "read" | "asked"), night_elias ("handles" | "turns" | "bed" | "mine" | "shared" | "left"), night_mira ("fork" | "aloud" |
//   "supper" | "side"), each of the four also "home", and waited (SUN-UNDER-PRESSURE-01, src/scenes-141.js: you have somebody to go home to); cohesion, integrity; trust, affinity and one lean.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every name is read from isAlive. The dead are only in what they wrote down, or used to do.
// CANON: 91 days, from about day 22 to about day 113. Lena's 90 to 120 cycles are up as they end, and the 44 on the galley door
//   (src/scenes-116.js) is still to come. Whoever Jiro has at the blue gate is his mother; nobody says whether she's living.
// IMAGE: REUSE images/days_go_by.jpg, chair_four_am.jpg, corridor_growing_light.jpg, spine_late_night.jpg and after_supper_cold.jpg
//   (all people-free). Wanted: a box of cards in a medbay drawer; a row of open cabin doors at night; a notebook on a nail.
// ═════════════════════════════════════════════════════════════════

const MONTHS_MEN = ["elias", "tomas", "jiro"];

// ─── The long middle ───

function monthsDue(id) {
  return id === "act3_lethal_lena_clock" && !state.flags.months && state.crisisPath == null && visibleLivingCrewCount() >= 3;
}
// The three men, whoever you're with, and then the people who trust you most: six at the outside, the most trusted first.
function monthsWho() {
  const here = livesOthers(""), trust = who => state.trust[who] || 0;
  const first = here.filter(who => MONTHS_MEN.includes(who) || state.romance[who]);
  const rest = here.filter(who => !first.includes(who)).sort((a, b) => trust(b) - trust(a));
  return [...first, ...rest].slice(0, 6).sort((a, b) => trust(b) - trust(a));
}

const MONTHS_WITH = {
  lena: ["Lena. She was teaching you to stitch.",
    `She starts you on a boot. "That's dreadful," says Lena. "He'll live, but he won't thank you." You do forty, and she unpicks thirty-nine.\n\nBy the end of the second month you can do it in the dark. She makes you do it in the dark.`,
    `"Good," says Lena. She has had her eyes shut for some time, and she's been sitting down for all of this, and she'd like you not to mention it. "That's two of us who can."`],
  elias: ["Elias. He was teaching you to fall over.",
    `He puts a mattress down by the aft lock. "Everybody wants to learn how to hit," says Elias. "Nobody learns how to fall." So you fall over every evening, for an hour. You do it forward, and backward, and off a box. He counts the bruises and writes the number down, so that you can see it getting smaller.\n\nIn the last week he pushes you in the queue for supper, when you aren't expecting it. You go down, and you come up again, and you've still got the bowl.`,
    `"That's it," says Elias. "That's all I know." He looks so pleased that two people ask him what's wrong.`],
  mira: ["Mira. You held the torch.",
    `She's going through the ship from one end to the other, with the deck plates up. She wants somebody who'll hold the light still and not talk, and it turns out that you're good at it. You see a great deal of the soles of her boots.\n\nIn about the seventh week she starts to say what she's doing. She says it to the pipe. "That's the return. That one's only tired. That one's my fault."`,
    `On the last night she puts back the last plate, and then she doesn't get up. "You never asked how long it would take," says Mira. "Everybody asks me that. I'd have had to tell you that I was making it last."`],
  tomas: ["Tomas. You read to him.",
    `His eyes aren't right for print yet. There are other books aboard, but he wants the manual for the air pumps, because nobody can have told him how it ends. So you do ten pages every night, after supper. He listens with his eyes shut. He'd like to know if the valve's going to be all right.\n\nBy the third month there are people sitting on the floor.`,
    `"You've left out a diagram," says Tomas. "Go back. I want to know what it looks like when it's working." You go back, and you tell him.`],
  amara: ["Amara. You did her washing-up.",
    `She cooks, and you wash, and she tells you about people you'll never meet, and who owes them what. She thinks that you're a terrible washer. "But you stay till the end," says Amara, "and there's many a good one doesn't."`,
    `On the last night she gets out her ledger, and draws a line under your name. "That's you straight, love," she says. You ask her what it was that you owed her. "Not a thing," says Amara. "I couldn't think how else to get you in out of the corridor."`],
  sela: ["Sela. She wanted to learn to cheat at cards.",
    () => `${isAlive("amara") ? `"Amara does it, and everybody is fond of her," says Sela.` : `"People are always fond of the one who does it," says Sela.`} "I would like to know how it feels." You teach her for an hour every night, and she's terrible. She puts the card up her sleeve, and then she looks at the sleeve. "I am going to cheat now," she says. "You may want to look somewhere else."\n\nIn the twelfth week she takes fourteen biscuits off you, and you never see how.`,
    `Sela pushes all fourteen of them back across the table. "I only wanted to know that I could," she says. She's pink. "It is extremely enjoyable. I do not think that I should do it again."`],
  jiro: ["Jiro. He went for a walk, and you went with him.",
    `He was nineteen days in a chair, so now he walks. He does the spine, up and back, for two hours every evening, and after the first week he lets you come. He hardly says anything. "Mind the rails," he says once, and there aren't any rails. A few nights later he stops to let somebody go by, and there isn't anybody.\n\nHe has got the whole road in his head, from the place where he learned to fly to his mother's. He's been doing a bit of it every night.`,
    `On the ninetieth night he stops halfway along, outside the laundry. "It's this one," says Jiro. "With the blue gate." The two of you stand and look at the laundry. You ask him how far it was. "I never counted it," says Jiro. "She used to leave the light on."`],
  vess: ["Vess. She was practicing small talk.",
    `She has only had a wall to talk to for six years, and she'd like to get it right. She has written the subjects on cards. "Twenty minutes," says Vess. "Subject, weather. Go."\n\nThere isn't any weather, you tell her. "No," says Vess. "It's been like that all week." You say that it was very good. She writes down that it was very good.`,
    `By the end she can do queues, and other people's cooking, and knees. One night you've had your twenty minutes, and she has put the cards away, and it's an hour before either of you notices that you're still there. "That wasn't on a card," says Vess.`]
};

function monthsText() {
  const f = state.flags, here = livesOthers(""), jiro = isAlive("jiro"), lena = isAlive("lena"), elias = isAlive("elias");
  let t = inTelling(
    `It's the quiet that wakes you up.

There has been something every night since the pad, and tonight there isn't. There isn't the next night, either. You carry a torch about with you for most of a week. Then you begin to feel silly, and you put it back.

You don't see the time go. You see that your cuffs have worn through. There's a dip in the deck outside the galley, where people stand and wait for the kettle. Somebody says "this time last month," and everybody has to stop and think about that.

${jiro ? `"Ninety-one days," says Jiro, when you ask him. He doesn't have to look it up.` : `You look it up in the log, in the end. It has been ninety-one days.`}`,
    `Nothing happens.

You lie there that night and wait for it. You do the same the next night. After about a week you notice that you've been taking your boots off.

${jiro ? `Jiro` : `Somebody`} puts a pencil line on the wall by the chart table every morning. You stop seeing it. Then one day you stand there and count, and there are ninety-one.

Everybody's hair has grown. ${lena ? `Lena cuts it on Thursdays, with the scissors from the trauma kit, and they all come out the same. ` : ``}What comes up in the trays gets eaten, and there's about enough. They've all told each other everything by now. So they've started on each other's stories, and they tell them better.`,
    `For ninety-one days you don't give an order that matters.

You give plenty of the other sort. Whose turn is it. Is that a smell. The trays come up, and get eaten, and come up. There's a joke about a valve that nobody could ever explain to a stranger, and by now it only takes the one word. Everybody has got a chair. They'd be very nice about it if you sat in the wrong one, and they'd stand there until you'd noticed.${elias ? `

Elias has sat down in a room that had a door behind him. He did it for a whole supper. Nobody said a word, in case he heard himself.` : ``}`);
  if (lena && f.clock_known && state.dying && state.dying.lena) t += `

There's a strip of paper on the inside of the medicine cabinet, with a hundred and twenty boxes on it. She crosses one off every morning, before anybody's up. The first ninety are drawn in ink, and the rest are in pencil. Yesterday she got to the pencil.`;
  return `${t}\n\nWhen you think about it afterward, it's mostly one person.`;
}

// The alarm that each of them has, and what the two of you did all that time. In front of the last paragraph. Text only.
const MONTHS_ALARMS = {
  act3_lethal_lena_clock: ["lena", `"You can do a stitch now," says Lena. "I saw to that first."`],
  act3_lethal_tomas_cost: ["tomas", `"There are eleven pages left," says Tomas. He means the manual. "You're not to read on without me."`],
  act3_lethal_elias_order: ["elias", `"If that door goes, you fall the way I showed you," says Elias. "Don't put your hand out."`],
  act3_lethal_mira_board: ["mira", `You've got the torch in your hand. You brought it without thinking. Mira moves it up a bit, and keeps her hand there.`]
};
function monthsAlarmText(id, text) {
  const [who, line] = MONTHS_ALARMS[id], at = text.lastIndexOf("\n\n");
  return state.flags.months === who && isAlive(who) && at > 0 ? `${text.slice(0, at)}\n\n${line}${text.slice(at)}` : text;
}
for (const id of Object.keys(MONTHS_ALARMS)) {
  const scene = scenes[id], told = Object.getOwnPropertyDescriptor(scene, "text");
  Object.defineProperty(scene, "text", { ...told, get() { return monthsAlarmText(id, told.get.call(scene)); } });
}

// ─── The evening after ───

const NIGHT_ENDS = { act3_lethal_lena_end: "lena", act3_lethal_tomas_end: "tomas", act3_lethal_elias_end: "elias", act3_lethal_mira_end: "mira" };
// Whose evening it is: the last one to die, and that's read again on Continue.
function nightWho() {
  const who = (state.dead || [])[(state.dead || []).length - 1];
  return Object.values(NIGHT_ENDS).includes(who) ? who : null;
}
function nightDue(id) {
  const who = NIGHT_ENDS[state.scene];
  return !!who && nightWho() === who && !state.flags[`night_${who}`] && visibleLivingCrewCount() >= 2 &&
    (id !== "pair_shield_cold" || !!state.romance.mira);
}
const nightName = who => crewFirstName(who);
// Who's there, for a part that any of them could have. Sela never shortens a word, so she has her own.
function nightSays(who, plain, sela) { return who === "sela" ? sela : plain; }

const NIGHT_CARDS = {
  elias: () => `ELIAS. BACK. WILL SAY IT'S FINE. IT ISN'T FINE.${livesLove() ? ` DON'T LET HIM DO THE NIGHTS.` : ``}`,
  mira: () => `MIRA. LEFT HAND. DON'T ASK HOW IT IS. ASK TO SEE IT.`,
  tomas: () => `TOMAS. DROPS, BOTH EYES, TWICE A DAY. HE GIVES THEM TO THE BEANS.`,
  vess: () => `VESS. HAS NEVER HAD A COLD. TELL HER IT'S ORDINARY.`,
  jiro: () => `JIRO. SLEEPS SITTING UP. LET HIM.`,
  amara: () => `AMARA. SAYS THAT SHE'S EATEN. COUNT THE BOWLS.`,
  sela: () => `SELA. WILL TELL YOU IF YOU ASK. NOBODY ASKS.`
};

const NIGHTS = {
  lena: {
    image: "images/chair_four_am.jpg",
    text: () => {
      const here = livesOthers(""), first = ["amara", "sela", "tomas", "jiro", "vess", "mira", "elias"].find(isAlive), name = nightName(first);
      const cards = Object.keys(NIGHT_CARDS).filter(isAlive).slice(0, 4).map(who => NIGHT_CARDS[who]());
      return `They come down to medbay that evening all the same.

${here.length > 2 ? `There are three of them on the floor outside, in a row, and nobody told them to. ` : `The two of them are on the floor outside, and nobody told them to. `}It's eight o'clock, and that's when it's open. ${name} has burned a thumb. ${nightSays(first, `"I knew," says ${name}. "I'd got as far as the ladder, and I thought, well, I'll go down."`, `"I did know," says Sela. "I had come as far as the ladder before I remembered. Then I did not like to turn round."`)}

So you go in, to find something for the thumb. There's a box in the bottom drawer that used to have gloves in it. It's full of cards. There's one for each of you, in square capitals, and she must have started them on the first day.

${cards.join("\n\n")}

Yours is at the back. ${state.romance.lena
    ? `It says COMMANDER. She has crossed that out, and put MINE.\n\nCOLD FEET. WON'T EAT UNLESS SOMEBODY SITS THERE. SOMEBODY SIT THERE.`
    : `COMMANDER, it says. WON'T COME. GO AND GET THEM.`}`;
    },
    choices: () => {
      const here = livesOthers(""), [a, b] = here, sits = ["amara", "tomas", "mira", "jiro", "sela", "vess", "elias"].find(isAlive);
      return [
        { text: "Give them each their own card.", flag: { night_lena: "given" }, effects: { cohesion: 4 }, lean: { living: 1 },
          reply: `They read them standing up. Nobody says anything. Then ${nightName(a)} and ${nightName(b)} swap, and read each other's, and that turns out to be better.\n\nIn the morning somebody bangs on your hatch until you come out.` },
        { text: "Prop the box up under the lamp, and do the surgery yourself.", flag: { night_lena: "surgery" }, effects: { cohesion: 2, integrity: 1 },
          reply: `You do the thumb. You do what it says on the cards. ${state.flags.months === "lena" ? `Somebody has been hiding a cut since Tuesday, and you put three stitches in it. They're good stitches. She'd have unpicked them.` : `It takes you an hour, and it would have taken her ten minutes, and nobody says so.`}\n\nThe next night at eight there they are again, and so are you.` },
        state.romance.lena
          ? { text: "Let somebody sit there.", flag: { night_lena: "sat" }, effects: { cohesion: 2 }, affinity: { [sits]: 4 },
            reply: `${nightName(sits)} puts a bowl down in front of you, and sits. It's a long time before either of you says anything.\n\n${nightSays(sits, `"I can't go until it's empty," says ${nightName(sits)}. "It's on the card."`, `"I cannot go until it is empty," says Sela. "It is on the card."`)}` }
          : { text: "\"It's shut. Go to bed.\"", flag: { night_lena: "shut" }, effects: { cohesion: -2, integrity: 1 }, lean: { future: 1 },
            reply: `They go. In the morning there are some cups on the floor outside medbay, in a row, where they'd been sitting.` }
      ];
    }
  },

  tomas: {
    image: "images/corridor_growing_light.jpg",
    text: () => {
      const here = livesOthers(""), a = ["elias", "mira", "jiro", "lena", "vess", "amara", "sela"].find(isAlive), b = here.find(who => who !== a);
      const c = here.find(who => ![a, b].includes(who)), asks = c || b;
      return `You only go into the growing bay to see if anybody has done the lamps.

There's a crate at the end of the bean rack, on its side, with a sack folded on it. ${nightName(a)} is sitting there, and gets up at once. ${nightSays(a, `"I was looking at the beans," says ${nightName(a)}.`, `"I was looking at the beans," says Sela. "That is not true. I was sitting on the crate."`)} Then ${nightName(b)} comes round the door, and sees the two of you, and looks at the beans as well.

It comes out a bit at a time. ${nightName(a)} had Tuesdays. ${nightName(b)} used to come whenever there'd been an alarm. Tomas would be thinning something out, and he went on doing it, and you could say whatever it was to the back of his neck. None of them knew about the others. He'd never said.

${nightSays(asks, `"Who did he tell?" says ${nightName(asks)}.`, `"Whom did he tell?" says Sela.`)} ${hasMark("tomas", "warned") ? `You don't say anything. He came and found you, once, when there wasn't anybody about. You'd thought that he wanted an order.` : `Nobody knows. They all look at the crate.`}${state.flags.months === "tomas" ? `\n\nYou've got the manual under your arm. You always do, at this time.` : ``}`;
    },
    choices: () => {
      const says = ["amara", "lena", "elias", "jiro", "mira", "vess", "sela"].find(isAlive);
      return [
        ...(state.flags.months === "tomas" ? [{ text: "Read them the last eleven pages.", flag: { night_tomas: "read" }, effects: { cohesion: 5 },
          reply: `They sit down on the floor. It's all about what to do when the pump has stopped. On the last page it says that if none of this has worked, you should go back to page one.\n\nYou shut the book. Nobody gets up. "Well, go on, then," says ${nightName(says)}.` }] : []),
        { text: "Sit down on the crate. \"Who's next?\"", flag: { night_tomas: "crate" }, effects: { cohesion: 4 }, lean: { living: 1 },
          reply: `You haven't anything to thin out, so you take hold of a bean. For about ten minutes nobody says a word. Then somebody does. It isn't very much. You go on looking at the bean.` },
        { text: "Put the racks to bed, one at a time, the way he did.", flag: { night_tomas: "racks" }, effects: { cohesion: 3 },
          reply: `You start at the far end. You feel a fool, saying good night to the first one. You've stopped feeling it by the fourth. When you've done the last lamp and turned round, they're all still there, in the dark. They've been moving their lips.` },
        ...(state.flags.months === "tomas" ? [] : [{ text: "\"I'd like to know what you told him.\"", flag: { night_tomas: "asked" }, effects: { cohesion: -3, integrity: 2 }, lean: { future: 1 },
          reply: `They look at you, and then they go back to looking at the beans. In the morning the crate has gone. Somebody has got it, and nobody will say who.` }])
      ];
    }
  },

  // Two ways: every door handle at four in the morning; or, in a run where Vess walks the rounds with him or that's told the second way, his roster.
  elias: {
    image: "images/spine_late_night.jpg",
    roster: () => !!state.flags.rounds || state.flags.telling === "a",
    text: () => {
      const here = livesOthers(""), a = here.find(who => !(who === "lena" && livesLove())) || here[0], b = here.find(who => ![a, "lena"].includes(who));
      const lamp = livesLove() && isAlive("lena") ? `\n\nLena's lamp is on. There are two pairs of boots under the second cot, side by side, and one pair of feet.` : ``;
      if (NIGHTS.elias.roster()) return `The roster's on the wall outside medical. He did it on Sunday, in pencil, and he used the edge of his badge to rule the lines. It goes on for six weeks.

It says who has got the galley, and who has got the filters. He's put everybody down for a morning off. At the bottom of every day there's the same line. DOORS, MIDNIGHT TO SIX. KANE.

There are forty-two of them. ${nightName(a)} has fetched an eraser, and put it down on the ledge, and gone away again. That was this morning. Everybody has been past it since.

It's ten to midnight.${lamp}`;
      return `At four in the morning you're awake, and you don't know why.

Then you do. Every night since the pad, at four in the morning, somebody has come along the row and tried the handle of your door. He never opened it. It went down, and it came up. You'd thought for months that it annoyed you.

You put your head out. ${nightName(a)} is standing in the next doorway, in a blanket. ${b ? `${nightName(b)} is in the one after that. ` : ``}All the way along the row there are doors open, and people looking down to the end of the corridor.

${nightSays(a, `"I can't get to sleep until he's been," says ${nightName(a)}.`, `"I do not sleep until he has been," says Sela.`)}${lamp}`;
    },
    choices: () => {
      const here = livesOthers(""), short = here.find(who => who !== "lena") || here[0];
      const fell = state.flags.months === "elias" ? ` Halfway along you go over a bucket in the dark. You go down, and you come up, and you haven't put your hand out.` : ``;
      if (NIGHTS.elias.roster()) return [
        { text: "Rub out forty-two names, and put yours.", flag: { night_elias: "mine" }, effects: { integrity: 3 },
          reply: `It takes you until midnight. Then you go and do the doors.${fell} There are a lot more of them than you'd thought.${state.flags.rounds && isAlive("vess") ? ` At a quarter to four you sit down on your bunk, only for a minute, in your boots.` : ``}` },
        { text: "\"A night each. Bring a pencil.\"", flag: { night_elias: "shared" }, effects: { cohesion: 3, integrity: 1 }, lean: { living: 1 },
          reply: `They come out in their socks and write themselves in. Nobody can get the capitals as straight as his. When you count them up there's one night that two people have both signed for, and they'd rather leave it like that.` },
        { text: "Leave it up, the way it is.", flag: { night_elias: "left" }, effects: { cohesion: 2, integrity: -1 },
          reply: `Nobody touches it. According to the roster, somebody has the doors tonight. People go to bed. It's surprising how well they sleep.` }
      ];
      return [
        { text: "Go along the row, and try every handle.", flag: { night_elias: "handles" }, effects: { cohesion: 4 }, lean: { living: 1 },
          reply: `You wait until they've all gone in. Then you do it, one after another. Down, and up.${fell} On the other side of every door there's somebody holding on to the handle. You can feel it.` },
        ...(here.length > 2 ? [{ text: "\"We'll take it in turns. Draw for it.\"", flag: { night_elias: "turns" }, effects: { cohesion: 2, integrity: 2 },
          reply: `You do it with spoons. ${nightName(short)} gets the short one, and goes off down the row in socks. It's too quick, and it's far too loud, and one door gets missed, and has to be gone back for. You're all asleep before it's finished.` }] : []),
        { text: "\"He isn't coming. Go back to bed.\"", flag: { night_elias: "bed" }, effects: { cohesion: -2, integrity: 1 }, lean: { future: 1 },
          reply: `They go in. You hear the doors shut. A bit later you hear the handles, one after another, all the way along. They're trying them from the inside.` }
      ];
    }
  },

  mira: {
    image: "images/after_supper_cold.jpg",
    text: () => {
      const here = livesOthers(""), up = ["jiro", "vess", "elias", "tomas", "lena", "amara", "sela"].find(isAlive);
      const book = [`TICK, GALLEY WALL, AFTER SIX. COOLING. NORMAL.`, `GROAN, AFT, MIDNIGHT. FRAME TWENTY-TWO. NORMAL. IT'S ONLY OLD.`,
        ...(isAlive("elias") ? [`DOOR HANDLES, BERTH ROW, 0400. ELIAS. NORMAL.`] : []), ...(isAlive("amara") ? [`SINGING, GROWING BAY. AMARA. NORMAL. FLAT.`] : []),
        `KNOCK, THREE, FORWARD PIPES. NOT NORMAL. GET ME.`];
      return `There's a knock in the pipes, at supper.

${here.length > 2 ? `Everybody stops` : `You both stop`} with a fork halfway up. It knocks again. This is where somebody says, "That's the return," without looking up, and then you all go on eating. You wait for it.

${nightName(up)} gets up, in the end, and comes back with a notebook. It was on a nail beside her console. It says NOISES on the front. She has got every sound that the ship makes in there, and when, and what it is.

${book.join("\n\n")}

There are six in the book that aren't normal. They all say the same thing at the end.${state.romance.mira ? `\n\nThere's one on the last page that isn't a machine. BREATHING, MY BUNK, SIDE BY THE WALL. SLOW. NORMAL. CHECKED EVERY NIGHT.` : ``}`;
    },
    choices: () => {
      const here = livesOthers(""), holds = ["elias", "tomas", "jiro", "lena", "amara", "vess", "sela"].find(isAlive);
      return [
        { text: "Go and find it. All of you.", flag: { night_mira: "fork" }, effects: { cohesion: 2, integrity: 3 },
          reply: `It takes ${here.length > 2 ? `all of you, and ` : `the two of you, and `}most of the night. ${state.flags.months === "mira" ? `You hold the torch. You find that you know where to point it. ` : ``}It's only a bracket. It wants one turn of a ten-millimeter socket, and nobody can find the ten-millimeter socket.\n\n${nightName(holds)} wedges it with a fork. Next to KNOCK, THREE, under GET ME, somebody writes FORK.` },
        { text: "Read the book out over the speaker, until they're asleep.", flag: { night_mira: "aloud" }, effects: { cohesion: 4 }, lean: { living: 1 },
          reply: `You do it very quietly, a page at a time. Tick, normal. Groan, normal. By about page eight there's nobody moving about anymore. You leave out the ones that aren't.` },
        state.romance.mira
          ? { text: "Go to bed. Lie down on her side.", flag: { night_mira: "side" }, effects: { cohesion: 1 },
            reply: `You've never slept on this side. It's the side by the hatch, so that she could get out without waking you up. There's a cup on the shelf, with a big washer on top to keep the heat in. It's from this morning.\n\nYou don't take the washer off.` }
          : { text: "\"Let it knock. Finish your supper.\"", flag: { night_mira: "supper" }, effects: { cohesion: -2, integrity: -1 }, lean: { future: 1 },
            reply: `They finish their supper. It knocks a dozen more times. ${here.length > 2 ? `Everybody` : `Each of you`} has counted, and nobody says so.` }
      ];
    }
  }
};

// ─── What stays of it. Text only. ───

// What Remains, "Also aboard": one line, the last evening that left something.
function nightsEndingLine() {
  if (nearlyAlone()) return "";
  const f = state.flags, line = {
    lena: { given: `Everybody still has a card in Lena's capitals. Most of them can say each other's by heart.`, surgery: `Medbay's open at eight. You do it off the cards.` },
    tomas: { crate: `There's a crate at the end of the bean rack. You're on it most evenings, looking at a bean.`, racks: `Somebody says good night to the racks, one at a time.`,
      read: `You're on your third time through the manual for the air pumps. People ask for the diagrams.`, asked: `Somebody still has the crate from the growing bay. Nobody will say who.` },
    elias: { handles: `At four in the morning you go along the berths and try every handle, and somebody tries it back.`, turns: `At four in the morning somebody goes along the berths and tries every handle.`,
      mine: `The doors are yours, midnight to six. It's on the roster.`, shared: `The doors get done by somebody different every night. One night in six weeks there are two of them.`,
      left: `According to the roster, Elias still has the doors.` },
    mira: { fork: `There's a fork holding up a pipe, forward of the galley. It's in the book.`, aloud: `Some nights you read out the noises, until people are asleep.` }
  };
  const who = [...new Set(state.dead)].reverse().find(key => line[key] && line[key][f[`night_${key}`]]);
  return who ? line[who][f[`night_${who}`]] : f.months === "watch" ? `There's a cup on the rail outside the bridge at two every morning. You've started to get there while it's hot.` : "";
}
// What Remains, on the person it belongs to.
function monthsRemainsLine(who) {
  if (state.flags.months !== who) return "";
  return {
    lena: ` She taught you to stitch, on a boot. You've kept the boot.`, elias: ` He taught you how to fall over.`,
    mira: ` You held the torch for her for ninety-one nights, and she made it last.`, tomas: ` You read him the manual for the air pumps, and he worried about the valve.`,
    amara: ` You did her washing-up for ninety-one nights, and she had you down as straight.`, sela: ` She learned to cheat at cards, and gave back all the biscuits.`,
    jiro: ` He walked home once, along the spine, and you went with him.`, vess: ` She got very good at the weather.`
  }[who] || "";
}

registerScenes({

  // PRE: LIVES_BEATS.long_middle | WRITES: months by choice | DEATH: none | IMAGE: REUSE images/days_go_by.jpg (people-free)
  long_middle: {
    image: "images/days_go_by.jpg",
    onEnter: () => { if (visibleLivingCrewCount() < 3) return "lives_back"; state.flags.lives_more = true; }, // so that lives_back looks again: SUN-IN-ON-IT-01 comes out of these months
    get text() { return monthsText(); },
    get choices() {
      const read = text => typeof text === "function" ? text() : text;
      return [
        ...monthsWho().map(who => ({ text: MONTHS_WITH[who][0], next: "lives_back", flag: { months: who }, effects: { cohesion: 1 }, trust: { [who]: 5 }, affinity: { [who]: 4 },
          reply: [read(MONTHS_WITH[who][1]), { who, text: MONTHS_WITH[who][2] }] })),
        { text: "Nobody. You took the night watch.", next: "lives_back", flag: { months: "watch" }, effects: { integrity: 2 },
          reply: `It's a good watch. You get to know the ship the way that you'd know a house, by where it creaks.\n\nAfter a few weeks somebody starts to leave a cup of something hot on the rail outside, at two in the morning. You never see who. You always find it too late, and drink it cold.` }
      ];
    }
  },

  // PRE: LIVES_BEATS.night_after; whoever died is the last in state.dead | WRITES: night_<who> by choice | DEATH: none | IMAGE: NIGHTS above (people-free)
  night_after: {
    get image() { return (NIGHTS[nightWho()] || NIGHTS.elias).image; },
    onEnter: () => { if (!nightWho() || visibleLivingCrewCount() < 2) return "lives_back"; },
    get text() { const who = nightWho(); return who ? NIGHTS[who].text() + nightHomeLine(who) : `The watch goes on.`; },
    get choices() {
      const who = nightWho();
      return who ? [...NIGHTS[who].choices().map(choice => ({ ...choice, flag: { ...choice.flag, ...nightWaited(who) } })), ...nightHomeChoice(who)].map(choice => ({ ...choice, next: "lives_back" })) : [{ text: "Go on.", next: "lives_back" }];
    }
  }
});
