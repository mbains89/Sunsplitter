// Sunsplitter — scenes-127.js
// SUN-AN-HOUR-AS-01: once a run the Commander sleeps for an hour, and the player is whoever has the chair.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: hour_chair, hour_alone, hour_back
// SPINE: once Vess has come aboard or been left, in front of the second visit to act3_spine_next, or of a call if there isn't one.
//   So there has been time to get to know her. A moment in LIVES_BEATS, played by livesHandoff. hour_chair and hour_alone are told as one of the crew; hour_back is the Commander again, and lives_back
//   sends the run on.
// LENGTH: three screens, in the place of one late crew story (hourTakes), which has two.
// PRECONDITIONS: a run with a drawn event order, before the late crisis, and somebody living to have the watch (hourPool).
// STATE WRITES: flags hour (who it is), hour_was (who it was last run, so that the draw skips them), hour_for (the crew story whose
//   place it takes), hour_first (what they did first), hour_did (what they did about it) and hour_end ("asked" | "signed");
//   small declared cohesion, integrity and supplies; trust and affinity of that one person.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: only the living and recovered have the chair, and nobody else is named. Sela's hour needs one more person aboard.
// WHAT THE COMMANDER KNOWS: only the entry in the log, and what they are told in hour_back. The player knows the rest.
// CANON: the Commander stays faceless, and "they". Nothing is found in the chair or the room that says who they were.
//   Mira's name for the ship is not given. Sela's hour is told without a shortened word.
// IMAGE: REUSE images/observation_bridge_alt_3.jpg, observation_bridge_alt_2.jpg and observation_reckon_2.jpg (all people-free).
//   Wanted: the command chair from behind, empty, with a jacket over the back of it; the same chair with a cup on the arm.
// ═════════════════════════════════════════════════════════════════

const HOUR_KEYS = LIVING_CREW_KEYS;

// The late crew story that gives up its place: one that hasn't begun. A run with only one from the start, because the
// Commander's past has the place of the other, keeps it; a romance doesn't, so that a warm run gets no longer. Which of two it is
// goes by the draw, so that no story is always the one to go.
function hourTakes() {
  if (state.flags.hour_for) return state.flags.hour_for;
  if (state.flags.hour || !eventOrderDrawn("act1")) return null;
  const late = livesLate(), taken = closeTakes(), mine = late.filter(key => key !== taken && !livesShut(key));
  if (late.length < 2 || !mine.length) return null;
  const turn = [...String(state.flags.lives_draw)].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return [mine[turn % mine.length], ...mine].find(key => !state.flags[key]) || null;
}
function hourPool() {
  const here = HOUR_KEYS.filter(who => isAlive(who) && (!["tomas", "jiro", "vess"].includes(who) || isRecovered(who)));
  return here.filter(who => here.length > ({ sela: 1, vess: 2 }[who] || 0));
}
function drawHour() {
  const pool = hourPool(), day = state.flags.day;
  if (isRunDay(day)) return drawForDay(day, "hour", () => drawnOrder([...HOUR_KEYS])).split("-").find(who => pool.includes(who)) || null;
  const fresh = pool.filter(who => who !== state.flags.hour_was), from = fresh.length ? fresh : pool;
  return from[Math.floor(chance() * from.length)] || null;
}
function hourWho() { return HOUR_KEYS.includes(state.flags.hour) ? state.flags.hour : null; }

LIVES_BEATS.hour_chair = { cast: [], due: id => (id === "act3_spine_next" ? act3SpineSpent() > 0 : [...CALL_SCENES, "act3_crisis_declare"].includes(id)) && !state.flags.hour && state.crisisPath == null && !state.flags.lull &&
  (isRecovered("vess") || state.dead.includes("vess")) && hourPool().length > 0 };

// Each of the eight. chair: what they see from it. vault and view: what they think of you, by what you ordered and how you stand with
// them. first and trouble: [key, button, what happens, what it moves]. log, ask, sign: when you wake up. after: What Remains.
// What Lena heard in the berths when you gave the vault order. She was on the intercom, and couldn't see you.
const LENA_HEARD = {
  future: ` "The vault, Mira. Save the vault."

You know that one. You were in the berths when they gave it, with your thumb on the intercom. You'd been about to tell them how cold it was. Then the lamps went out, one at a time. You let go of the button, so that they wouldn't hear.

They've gone on to another order now.`,
  living: ` "The crew. Save the ring."

You know that one. You were in the berths when they gave it, with your thumb on the intercom. You'd already worked out who would get the last blanket. Then the vent blew warm. You let go of the button, so that they wouldn't hear you cry.

They've gone on to another order now.`
};
const HOURS = {
  lena: {
    chair: `You look at the chair before you sit in it, the way you'd look at a bed that somebody has just got out of. There are four cold cups. Whoever sits here isn't sleeping, and grinds their teeth.`,
    vault: {
      future: `They let the corridors go dark, for the sake of the cylinders. You've turned that over on a good many nights. You'd like to hate it. You keep finding that you'd only like somebody else to have had to do it.`,
      living: `They let a good part of the vault go, so that nobody you know had to be a body. You've never thanked them. You don't know how you'd put it on a chart.`,
      split: `They tried to save both, and they got half of each. You've done that, on a table. You know exactly what it looked like from where they were standing.`
    },
    view: {
      love: `You know what they look like asleep. It's the only thing about a patient that you've never written down.`,
      close: `You'd let them hold a patient. You can count the people you'd say that about on one hand, and most of them are dead.`,
      wary: `You've got a bag packed, under the sink in medbay. There's nowhere to go. You only sleep better with it packed.`,
      mid: `You still don't know what they're like when nobody's bleeding. It hasn't come up.`
    },
    first: [
      ["drawer", "See what they've left on the board.", `There's a list, in the Commander's writing. It's everybody aboard, with a tick next to each of you for every day. There's a tick for today next to every name. The Commander isn't on it. You find the pencil, and you put them on it, and you give them a tick.`],
      ["pulse", "Go and look at the patient first.", `You give it a minute, and then you go and stand at their hatch. Twelve breaths. You'd like fourteen. One of their hands is still closed, as if it had hold of a rail.`],
      ["sit", "Sit down, and put your feet up.", `It's a terrible chair. It gets you just under the ribs. After ten minutes you can feel tomorrow's back coming. You'd always thought that they stood up so much for effect.`]
    ],
    // SUN-SOMEBODY-ELSE-01: the vault order, from the other end of the intercom (Lena was in the berths).
    trouble: () => `Twenty minutes in, there's a voice. It's the Commander, through two hatches, giving orders in their sleep.${LENA_HEARD[state.flags.vault_sacrifice] || ``} Somebody's losing air. You can hear them counting.

Nobody answers, so they give the order again, louder.

They've forty minutes left, and an hour was never going to be enough. You've got something in your pocket that would stop it. You always have. You don't like to use it on people who haven't been asked.`,
    does: [
      ["woke", "Wake them up. Nobody should be left in there.", `They come up swinging, and then they see that it's you. "Which deck?" says the Commander. "None of them," you say. "It's Tuesday." You sit on the end of the bunk until they believe you.`, { trust: 3 }],
      ["clock", "Put the ship's clock back an hour.", `It only takes one finger. The whole ship's an hour younger. Then you go round with your hand over your own mouth, turning down everything that beeps.`, { effects: { cohesion: 2, integrity: -1 }, affinity: 2 }],
      ["order", "Answer them. \"Order received.\"", `"Order received," you say, round the edge of the hatch. "They're out, Commander. You got everybody out." It isn't true. The voice stops. You hear them breathe, right down to the bottom.`, { trust: 2, affinity: 2 }]
    ],
    log: { woke: `0320. Commander woken early. Medical grounds. L.V.`, clock: `Nothing to report. L.V.`, order: `0320. Commander gave an order. Order carried out. L.V.` },
    ask: {
      woke: `"You were giving orders," says Lena, "and there wasn't anybody to give them to. I thought I'd spare us both." You ask her what they were. "Something that had already happened," she says.`,
      clock: `"Nothing?" you say. "Nothing," says Lena. You look at the clock. You feel a good deal better than an hour ought to make you. She's looking at the clock too, with great interest.`,
      order: `"What order?" you say. "You'll have had a reason for it," says Lena. She gets out of your chair, with one hand on each arm. "It's done, anyway. You can stop giving it."`
    },
    sign: `You sign it. Lena has two fingers on your wrist while you do. "Better," she says. "It isn't good. It's better."`,
    after: {
      woke: ` She sat in your chair for an hour once, and woke you out of a dream, and she'd only tell you that it had already happened.`,
      clock: ` She put the ship's clock back once, so that you'd sleep for two hours. The log is still an hour out. Nobody has owned up to it.`,
      order: ` You gave an order in your sleep once, and she told you that it had been carried out. She never said what it was.`
    }
  },
  elias: {
    chair: `You don't sit. You've never liked a chair with its back to a door, and this one has two doors. You stand behind it. The board's a row of lamps, and every one of them is somebody.`,
    vault: {
      future: `They kept the vault, and let the corridors go. It's the order that you'd have given. You'd thought that it would make you like them better.`,
      living: `They let the vault pay for the lights. You told them not to. You walk those corridors every night, and they're lit, and you've stopped being sure what you'd have said to the people in them.`,
      split: `They wouldn't choose, so both of them got hurt. You said so at the time. But you've closed a door on people, and you don't hold it against anybody that they couldn't.`
    },
    view: {
      close: `You always know who's behind you. When it's the Commander, you've stopped checking. You noticed that on Thursday, and you've been uneasy ever since.`,
      wary: `If they ever had to be stopped, you know how you'd do it, and at which hatch. You worked it out in the first week. You go over it sometimes, to be sure that you still wouldn't like it.`,
      mid: `You'd follow them. You'd walk the route first.`
    },
    first: [
      ["turn", "Turn the chair, so that it faces the door.", `Now its back's to the other one. You turn it again. It takes you six minutes to find out that there isn't a right way. You wonder how long it took them.`],
      ["rounds", "Walk your rounds from here, on the board.", `Lamp one. Lamp two. You say them under your breath, all the way along. When you get to the last one, you do it twice.`],
      ["perch", "Sit down.", `You sit on the front four inches. Nobody comes in. After a while you sit on six.`]
    ],
    trouble: `At a quarter past, you go and look down the corridor. You can't help it. The Commander's hatch isn't locked. It isn't even shut. There's a boot in the way of it.

They're asleep in there with their face to the wall and their back to the whole ship. Anybody could walk in.

You've read a lot of files. Nobody who'd read them would sleep like that.`,
    does: [
      ["lock", "Move the boot. Shut it, and lock it from outside.", `It makes a good sound. You put the key in your pocket. Then you think about the last door that you shut with people behind it, and you stand there until the hour's up with your hand round the key.`, { effects: { integrity: 2 }, affinity: 1 }],
      ["stood", "Leave it open, and stand in it.", `It's a wide hatch. You're very nearly the right size. Nobody comes. It's the best forty minutes' work that you've done since the launch.`, { trust: 3 }],
      ["boot", "Leave the boot where it is. Go back to the chair.", `They've left it open on purpose. You get that far, on the way back. It's so that anybody could. You don't agree with it. You listen to it being open for the whole of the rest of the hour.`, { effects: { cohesion: 2 }, trust: 1 }]
    ],
    log: { lock: `0315. One hatch found open. Secured. Kane.`, stood: `0315. One hatch found open. Attended. Kane.`, boot: `0315. One hatch found open. Left. Kane.` },
    ask: {
      lock: `"Which hatch?" you say. "Yours," says Elias. He gives you a key. You didn't know that there was one. "It locks from the outside," he says. "I'd get that changed."`,
      stood: `"Which hatch?" you say. "Yours," says Elias. You ask him how he attended to it. "Stood in it," he says. You ask how long for. He looks at the wall. "It was a wide hatch," says Elias.`,
      boot: `"Which hatch?" you say. "Yours," says Elias. "I'd have shut it. It isn't my hatch." He gets as far as the door. "Nobody came in," he says. "I thought that you'd want that in writing. Then I didn't write it."`
    },
    sign: `You sign it under his name. Elias looks at your signature, and then he turns back a page and looks at another one.`,
    after: {
      lock: ` He had your chair for an hour once, and he locked you in your cabin, to be on the safe side. You've got the key.`,
      stood: ` He had your chair for an hour once, and he spent it standing in your hatch.`,
      boot: ` He had your chair for an hour once, and he found your hatch open, and left it. He wrote that down, in case anybody asked him.`
    }
  },
  mira: {
    chair: `The seat's four centimeters too high. The Commander hasn't noticed. You can tell by the marks on the deck, where only their heels go. You get out a wrench. Then you put it back. It isn't your chair.`,
    vault: {
      future: `You had your hand on the switch. They said the vault, and the ring went dark. You timed how long it was before anybody spoke. You've never told them the figure.`,
      living: `You had your hand on the switch. They said the living, and a number went down that you can't put back up. You'd asked for an order. You hadn't known until then which one you were asking for.`,
      split: `You had your hand on the switch, and it wouldn't go all the way over. That was the hardware. They've never once told anybody that it was the hardware.`
    },
    view: {
      love: `You know how many breaths a minute they take when they're asleep. You didn't set out to. You were awake, and it was there.`,
      close: `When they say that a thing's been done, you don't go and look. You've tried that on everybody aboard, and you've always had to go and look.`,
      wary: `You check everything that they tell you. You do it afterward, so that they won't see.`,
      mid: `You keep a record of their orders. It's sixty-one percent good. That's higher than the drive.`
    },
    first: [
      ["seat", "Get the wrench out again. Lower the seat.", `It takes ten seconds. You sit in it, and it's right. Somebody has been uncomfortable for months, and you could have mended it in ten seconds. You have to look at something else for a bit.`],
      ["voice", "Practice. \"This is your Commander.\"", `"This is your Commander," you say, to the board. It comes out too high. You try it lower. The board has nothing to report. You notice that you're sitting up straighter, all the same.`],
      ["name", "Say good evening to the ship.", `She has a tick in the aft pump, and a hum in the spine. You tell her that you've heard both. Then you say her name to her, quite quietly. You've never said it from up here.`]
    ],
    trouble: `At twenty-six minutes the aft pump begins to hunt. It's two percent up, and then it's two percent down.

There's a card over the board. It says WAKE THE COMMANDER AT 1.5. It's in your own printing.

It's ninety seconds to the aft pump, if you run. Then there'd be nobody in the chair. There's a rule about that as well, and it hasn't got a number in it.`,
    does: [
      ["card", "Do what it says on the card.", `You stand at their hatch and read them the figure. "Is it bad?" says the Commander. "No," you say. "It's two." They lie there and look at you. "It's on the card," you say.`, { trust: 2 }],
      ["ran", "Go and mend it. Run.", `There's nobody in the chair for four minutes and ten seconds. You've never been so frightened, and nothing happens. You come back with a washer in your hand, and you can't think which pump it's off.`, { effects: { integrity: 3 } }],
      ["held", "Hold it steady from here, by hand.", `You put one finger on the dial, and you lean against whatever it wants to do. After ten minutes your hand's shaking. After thirty you think you know what it is that they do all day.`, { effects: { integrity: 1 }, trust: 2 }]
    ],
    log: { card: `03:26. Aft pump, 2.0%. Commander woken, as per card. Solis.`, ran: `03:26. Aft pump, 2.0%. 03:30. Aft pump, 0.0%. Chair empty, 4 min 10 s. Error, mine. Solis.`, held: `03:26 to 04:00. Aft pump held by hand. Recommend two people. Solis.` },
    ask: {
      card: `"The card's wrong," says Mira. "It ought to say two and a half. I wrote it when I didn't know how tired you'd be." She has brought a pencil.`,
      ran: `"Four minutes and ten seconds," says Mira. "I haven't got an excuse. I've looked for one." You ask her if the pump's all right. "The pump's perfect," she says, as if you'd changed the subject.`,
      held: `"It isn't hard," says Mira. She opens her hand, and shuts it. "It's only that you can't put it down. I'd always thought that you were slow to answer."`
    },
    sign: `You sign it. Mira waits for the ink to dry, and then she initials your signature.`,
    after: {
      card: ` The card over the board says 2.5 now. She changed it after the hour that she had your chair.`,
      ran: ` There's one error in the log with her name on it: four minutes and ten seconds, with nobody in your chair.`,
      held: ` She had your chair for an hour once, and she held a pump steady with one finger. She never called you slow again.`
    }
  },
  tomas: {
    chair: `It's a very good chair. You made yourself one out of seed sacks once, and you used to talk to it. There are sixty lamps in front of you, and you know what two of them are for.`,
    vault: {
      future: `They kept the vault. You ate a third of yours, so you aren't the man to say anything. But it was dark in the ring when they brought you in, and people were feeling their way along the wall, and they moved over for you.`,
      living: `They spent some of the vault, to keep people warm. Somebody told you that on your first night here. You lay there and cried, and you said that it was the drip.`,
      split: `They halved it, and they lost some of both. You'd have prayed about it for a week, and lost the lot.`
    },
    view: {
      close: `They came and got you. People say that a thing like that wears off, and you keep waiting for it to.`,
      wary: `They came and got you. There are nights when you think that it was for the seeds.`,
      mid: `They came and got you. You've never asked them what it cost. You've seen people work out how to tell you.`
    },
    first: [
      ["lamps", "Get to know the lamps.", `The big green one's the air. The yellow one might be the doors. There's a little red one, low down, and it has been on the whole time. You decide that it's the one that says the board's working. You do hope so.`],
      ["prayer", "Say a prayer for whoever has to sit here.", `You get as far as the amen, and it comes to you that tonight it's you. You leave it as it is.`],
      ["book", "See what they've been reading.", `It's the manual for a pump. There's soup on the page. You'd wondered how they always knew. They read it up the night before. You used to do that with sermons.`]
    ],
    trouble: `You open the drawer for a pencil, and there's a plate in it, with another plate on top.

It's the Commander's supper. It's tonight's. The fork hasn't been used. They sat across from you, and they told you that it was very good.

You know a certain amount about hiding food. You only know about it from the other end.`,
    does: [
      ["warm", "Warm it up, and have it waiting for them.", `You do it over the lamp that might be the doors. It takes the rest of the hour, and it catches a bit on one side. You turn that side to the wall.`, { effects: { cohesion: 2 }, affinity: 2 }],
      ["ate", "It's a sin to waste it. One mouthful.", `You were on your own for a long time, and you don't always hear yourself stop. When you look down, you can see the pattern on the plate. You wash it. Then you wash it again.`, { affinity: 3 }],
      ["back", "Put it back. You'll find a way to bring it up.", `You put it back with the fork the same way round. You try over what you'll say. "I knew a man who didn't eat." It's a good story. The trouble with it is that it's about you.`, { trust: 3 }]
    ],
    log: { warm: `Nothing happened. There's a plate on the pipe. Mind, it's hot. Tomas.`, ate: `I ate your supper. I'm very sorry. It was very good. Tomas.`, back: `All quiet. I think that the yellow lamp is the doors. Tomas.` },
    ask: {
      warm: `"It was in the drawer," says Tomas. "I'm not saying anything about it. I've only warmed it up." He sits with you while you eat it. He looks at the wall, so that it isn't like being watched.`,
      ate: `"All of it," says Tomas. He can't look at you. "I'd got as far as the gravy before I knew." Then he brings his hand out from behind his back. It's tomorrow's bread, and it's his. "Fair's fair," he says. "I'd like to see you eat that."`,
      back: `"Quite quiet," says Tomas. He doesn't get up. "I knew a man who kept his supper in a drawer," he says. "He was a very thin man." You've never heard anybody be so careful, or so loud about it. You get the plate out.`
    },
    sign: `You sign it. "Is that all there is to it?" says Tomas. He gives the chair a good deal of room as he goes past.`,
    after: {
      warm: ` He had your chair for an hour once, and he used it to warm up your supper.`,
      ate: ` He had your chair for an hour once, and he ate your supper, and confessed to it in the log.`,
      back: ` He had your chair for an hour once. The stories about thin men began after that.`
    }
  },
  amara: {
    chair: `God, the state of it. There's a crumb down the side that has been there since the launch. You give the seat a wipe with your sleeve, the way you would on a bus. You're only minding it.`,
    vault: {
      future: `They let the ring go dark, for the sake of the cylinders, and you lost a row of beans to the cold. You've it down on their page: one row. You haven't decided what it comes to.`,
      living: `They kept the lights on, so your beans lived. That's down on their page as well. You've never been able to work out what you'd charge a person for that, or what they'd charge you.`,
      split: `They spread it thin. You know about thin. You've fed a lot of people off it. It's down on their page, with a question mark.`
    },
    view: {
      love: `You've slept next to them. They say sorry in their sleep. You haven't told them that yet. You're saving it.`,
      close: `You've them down in the ledger under family. They'd be mortified.`,
      wary: `You've known landlords like that. You pay what's owing, and you don't let them see the kitchen.`,
      mid: `You'd lend them a cup of sugar. You'd want the cup back.`
    },
    first: [
      ["feet", "Put your feet up on the board.", `Something beeps. You take them down again. "I never touched you," you tell it.`],
      ["seat", "Go down the side of the seat, and see what's there.", `There are two crumbs, a button, and a pencil with teeth marks in it. It's the button off their jacket. You've been wondering for weeks where that went. It goes in your pocket, with the thread.`],
      ["window", "Have a proper look out of the window.", `There's nothing there, and there's a great deal of it. You give it a minute, to be polite. It's no wonder that they come down to look at the beans.`]
    ],
    trouble: `You've brought the book, to do your sums while it's quiet.

The Commander's page is the longest. It's got everything that they ever had off you, and every kindness that you ever had off them, and it doesn't come out. It's the only page that never has. It has been annoying you since the first week.

You lick the pencil. You could settle it tonight, with nobody looking.`,
    does: [
      ["paid", "Rule a line under it. PAID.", `You do it properly, with the edge of a tin. It looks very bare. You've closed a few pages in that book, and every one of them was for somebody who'd died. So you write ONE CUP OF SUGAR underneath, to keep it open.`, { affinity: 3 }],
      ["owes", "Put down what you owe them.", `It fills the rest of the page, and it goes over. You'd no idea. You sit there, quite put out. "Well," you say to the chair, "you might have said."`, { trust: 3 }],
      ["uneven", "Let it not come out.", `You've known a few people who came out even. You sit and try to think what any of them were called.`, { trust: 2, affinity: 1 }]
    ],
    log: { paid: `Not a thing stirring. You owe me a cup of sugar. A.V.`, owes: `Not a thing stirring. Come and see me about your page. It isn't what you think. A.V.`, uneven: `Not a thing stirring. Did my sums. A.V.` },
    ask: {
      paid: `"There hasn't been any sugar since the launch," you tell her. "I know that, love," says Amara. "Take your time."`,
      owes: `She has the book behind her back. "You're up," says Amara. "I've been over it twice. It's me that's behind." You've never seen her look so shifty. "Don't go spending it," she says.`,
      uneven: `"Do they come out?" you say. "They do not," says Amara. She sounds delighted about it. She pats the arm of the chair on her way past, and then, since you're next to it, she pats you.`
    },
    sign: `You sign it. She turns the page round, to see what your writing looks like when you've slept. "There," says Amara. "That's a different person altogether."`,
    after: {
      paid: ` There's a cup of sugar owing on your page in her ledger. There hasn't been any sugar since the launch.`,
      owes: ` The longest page in her ledger is yours. It turned out that she was the one who owed.`,
      uneven: ` Your page in her ledger is the only one that never came out. She left it like that.`
    }
  },
  jiro: {
    chair: `The window's 1.4 meters across. The one in the blister was forty centimeters, and you sat in front of it for nineteen days, on your own. So you count. One window. Two hatches. One chair. One person.`,
    vault: {
      future: `They kept the vault. You'd have given the same order, and you weren't there to be asked. You've done the sum four times since. It comes out the same. You go on doing it.`,
      living: `They spent part of the vault on people who were breathing. One of those is you, now. You've put that into the sum, and it doesn't come out the way that it used to.`,
      split: `They got two bad numbers in place of one. You'd have advised against it. You've noticed that you lie awake over it less than you would have over either of the others.`
    },
    view: {
      close: `You gave them a number, and they flew it. You'd been alone with that number for nineteen days. It's a strange thing, to see somebody put their weight on it.`,
      wary: `You've got 140 observations of the Commander. If it were a ship, you'd have changed course by now.`,
      mid: `You've got 140 observations of the Commander. You haven't drawn a line through them. You've got the ruler out.`
    },
    first: [
      ["fix", "Take a fix, by hand.", `It takes six minutes. You're where you ought to be. You take another one, because it's a better window, and you're still there.`],
      ["glass", "Look at the glass, and not through it.", `There's somebody in it, in a chair, with a cup. For nineteen days there was only ever the one person in the glass, and you got to dislike him. Tonight he looks all right.`],
      ["copy", "Copy out the board.", `Sixty-one readings. You write small. On the last page of the log there's a column that isn't a reading. It's in the margin, and it's the Commander's. It's how long they've slept. You add it up. You wish that you hadn't.`]
    ],
    trouble: `At thirty-one minutes you see it. The ship's off by a hundredth of a degree.

It's nothing, for a day. By the end it's the width of a planet.

You could put it right from where you're sitting, with one push. Everything that's loose aboard would roll across the floor. You'd have to be certain. You've been certain of a number before.`,
    does: [
      ["push", "Put it right.", `You use two fingers. Somewhere down the spine a cup goes over, and rolls, and goes on rolling. Nobody wakes up. The needle comes back to where you'd said that it would be. You look round, to see if there's anybody to tell.`, { effects: { supplies: -1, integrity: 2 }, affinity: 2 }],
      ["wrote", "Write it down, and leave it for the Commander.", `You put it in the log, with the time. Then you sit and watch it be a hundredth, for twenty-nine minutes. It's the longest that you've ever left a thing alone.`, { trust: 3 }],
      ["check", "Check it again first.", `It's a hundredth. It's a hundredth. It's a hundredth. It's a hundredth. By then there's a minute left. You know one thing for certain, and nobody has done anything about it.`, { trust: 1, affinity: 2 }]
    ],
    log: { push: `03:31. Off by 0.01. Corrected. One cup lost. Okada.`, wrote: `03:31. Off by 0.01. Not corrected. It's yours. Okada.`, check: `03:31, 03:38, 03:45, 03:52, 03:59. Off by 0.01. Okada.` },
    ask: {
      push: `"You moved the ship?" you say. "By a hundredth," says Jiro. He has got the pieces of the cup in his hand. "I was right," he says. He says it with great care, like somebody putting one foot on some ice.`,
      wrote: `He shows you where to push. You push. A cup goes over, somewhere. "I could have done it," says Jiro. "I wanted somebody else to have touched it."`,
      check: `"Five fixes," you say, "and they're all the same." "Yes," says Jiro. He looks at them. "In the blister I took one every four hours, and I was never sure of those either. I'd thought that it was the blister." You put it right together, with a finger each.`
    },
    sign: `You sign it, and you put the time. Jiro looks at what you've put, and then at the clock. He doesn't say anything. It's two minutes out.`,
    after: {
      push: ` He had your chair for an hour once, and he moved the ship by a hundredth of a degree, and he was right.`,
      wrote: ` He had your chair for an hour once, and he saved you a hundredth of a degree, so that somebody else would have touched it.`,
      check: ` He had your chair for an hour once, and he took the same fix five times. It was the same every time.`
    }
  },
  sela: {
    chair: `The chair is too big for you. Your feet do not reach. You sit in the middle of it with your hands in your lap. There is a great deal of window, and all of it is looking at you.`,
    vault: {
      future: `They let the ring go dark, to keep the ones who are not born. You read those names aloud, one each day. You have tried to be angry about it. It is difficult when you know some of them.`,
      living: `They spent some of the ones who are not born. You read those names aloud, one each day, and now there are not so many to read. You have not told the Commander. They did not ask, and you think that they know.`,
      split: `They could not choose, and so there are fewer names to read, and it is also dark. You think that it was honest. You do not think that it was much use.`
    },
    view: {
      love: `They know what your whistling is like. You have not let anybody else hear it on purpose.`,
      close: `The Commander asks you a thing, and then waits for you to say it. You did not know that it could be done like that.`,
      wary: `When the Commander talks to you, they look at the place next to you. You have tried standing in that place.`,
      mid: `The Commander is kind to you, in the way that people are kind to somebody who is twenty.`
    },
    first: [
      ["evening", "Say good evening to the window.", `"Good evening," you say. It is only polite. Nothing out there says it back. But it has been told now, and that is not the same as before.`],
      ["paint", "Paint something very small, where they will find it.", `You do it under the arm of the chair, where a hand would go. It is as big as a thumb, and it is yellow, and it is still wet. You had not thought about that part.`],
      ["read", "Read today's name from here.", `You read one name aloud every day, and nobody has ever let you do it from the chair. It sounds different. It sounds as if somebody had been called, and might come.`]
    ],
    trouble: `Somebody comes in. They have a blanket round them, and their eyes are nearly shut.

"Commander," they say, "it's the lamp outside my berth. Can it stay on tonight? I know that it's power."

They have said it to the chair. You are what is in it.

Nobody has ever asked you whether a thing may be done.`,
    does: [
      ["yes", "\"Yes.\"", `"Thank you," they say, and they go. They never looked up. You sit very still. It was so easy. You think about how easy it was for the rest of the hour, and you do not like it.`, { effects: { supplies: -1, cohesion: 2 }, trust: 1 }],
      ["no", "\"No. I am sorry. There is not enough.\"", `"Right," they say. "No. Of course. Thank you." They go back to bed. It was only one lamp. You look at the number for the power until it goes blurred. The Commander does this all day, and then comes to supper.`, { effects: { supplies: 1 }, trust: 3 }],
      ["why", "\"I am not the Commander. Why do you want it?\"", `They look up. "Oh," they say. "Sela." They sit down on the step. It takes them some time to get to it, and it is not about the lamp. When they have finished they go back to bed. They have forgotten to ask you again.`, { effects: { cohesion: 3 }, affinity: 1 }]
    ],
    log: { yes: `One lamp is on. I said that it could be. Sela.`, no: `One lamp is off. I said that it could not be on. Please be kind to whoever tells you about it. Sela.`, why: `Somebody came to see you. It is all right now. Sela.` },
    ask: {
      yes: `"Was that all right?" says Sela. You tell her that it was. "I was afraid that you would say that," she says. She climbs down out of the chair. "You should have somebody who can say no to you."`,
      no: `"I said no to somebody," says Sela, "and they thanked me." She looks at you for quite a long time. "Do they always thank you?" she says. Mostly, you tell her.`,
      why: `"Who was it?" you say. "They came to tell you, and they found me," says Sela. "So it has been told to me. I do not think that I can give it to you." She's sorry about it. She's also quite right.`
    },
    sign: `You sign it. Sela has left you exactly as much room as your name takes up.`,
    after: {
      yes: ` She had your chair for an hour once, and she said yes to somebody about a lamp. It worried her for days.`,
      no: ` She had your chair for an hour once, and she said no to somebody about a lamp. They thanked her for it.`,
      why: ` She had your chair for an hour once, and somebody told her a thing that was meant for you. She never said who, or what.`
    }
  },
  vess: {
    chair: `0300. Commander relieved. Board, green. Operator, Vess. You did this for six years. The difference is that there's breathing on the channel. You've got them all open, and it's coming out of every one.`,
    vault: {
      future: `You've read the vault order. They kept the ones who haven't been born. The ring's dark because of it, and somebody has put tape along the floor so that you won't walk into things. The tape's not in the order. You looked.`,
      living: `You've read the vault order. They kept the lights on for whoever was breathing. You weren't on the list. You were breathing somewhere else at the time. You still read it, when you can't sleep.`,
      split: `You've read the vault order. It says both. You didn't know that you were allowed to put both.`
    },
    view: {
      love: `They said yes. It's in both of your logs. In the second one you've put it under weather, so that nobody will look.`,
      close: `They answered. You've tried to think of something that they could do that would matter more than that. You've got as far as Thursday's soup.`,
      wary: `They answered. They took their time about it. You know how long, to the second. You haven't brought it up.`,
      mid: `They answered. You don't know much else about them. You don't know much about anybody. It's a good thing to have at the top of the page.`
    },
    first: [
      ["radio", "Do a radio check, quietly.", `"All stations," you say, with the gain right down. "Radio check." Nobody answers. They're all asleep. It's the best nothing that you've ever had on a channel.`],
      ["gain", "Turn everybody up.", `Somebody whistles through their nose. Somebody says "No, the other one," quite clearly. And there's the Commander, two hatches away, going like a pump. You log them all as present.`],
      ["stand", "Stand up straight.", `There's nobody to see you do it. You keep the watch like that for about four minutes. Then you try the chair, and it goes round. Nobody had told you that it goes round.`]
    ],
    trouble: `0324. There's something on the long band. It's very faint. It's a ship, and it's asking if there's anybody there.

You've got your hand on the key before you know it.

Then you listen again. It's this ship. It's her own call, from weeks ago, come back off something a long way out. There isn't anybody.

It did ask, though.`,
    does: [
      ["answered", "Answer it.", `"We're here," you say. "We're all right." It'll go out, and in some weeks it'll come back, and whoever's in the chair will hear it. You've never sent anything that you were so sure would be received.`, { effects: { cohesion: 2 }, affinity: 2 }],
      ["echo", "Turn it down. Log it as an echo.", `You turn it down until it isn't there. It takes longer than you'd think. ECHO, you write. NO ACTION. It's the correct entry. You go over it in your head for some time, and it goes on being correct.`, { trust: 3 }],
      ["let", "Leave it on, and don't answer.", `It asks four times. You let it. For six years you've wondered if there was somebody out there with their hand on the key, not pressing it. Now you know what that's like, too. It isn't as simple as you'd thought.`, { trust: 2, affinity: 1 }]
    ],
    log: { answered: `0324. Contact, long band. It was us. Answered. Vess.`, echo: `0324. Echo, long band. No action. Vess.`, let: `0324. Contact, long band. It was us. Not answered. Operator's decision. Vess.` },
    ask: {
      answered: `"It was us?" you say. "It was a bounce," says Vess. "It asked if there was anybody there." There's half a beat. "I said that there was. I didn't see why it should have to wait."`,
      echo: `"Only an echo?" you say. "Confirmed," says Vess. There's half a beat. "It sounded very like somebody." When she thinks that you aren't looking, she turns the gain up again, a bit.`,
      let: `"I had my hand on the key," says Vess. "I wanted to know what it was like. Not to." She shows you her hand, as if there might be a mark on it. "I'm less cross with everybody," she says.`
    },
    sign: `You sign it. "Watch ends," says Vess. She waits. It takes you a moment to work out what for. "Thank you, Vess," you say. "Received," she says.`,
    after: {
      answered: ` There's a message out there in her voice, on its way back to this ship. It says that you're all right.`,
      echo: ` There's an echo in the log, with no action taken. She went back to it later, and underlined the word "no".`,
      let: ` She heard this ship calling once, from your chair, and she let it ask. She was less cross with everybody after that.`
    }
  }
};

// How they stand with you: the same measure as the crew sheet (wordNow in src/crew-word.js).
function hourView(who) {
  const now = wordNow(who), view = HOURS[who].view;
  return state.romance[who] && view.love && !now.broken ? view.love : now.close && !now.broken ? view.close : now.wary || now.broken ? view.wary : view.mid;
}
// What they say when they take the watch off you: [the second telling, the third].
const HOUR_TAKES_OVER = {
  lena: [`You're gray. Lie down. One hour. I'm not asking.`, `Doctor's orders. I've waited months to say that to you.`],
  elias: [`One hour, Commander. I've got the doors.`, `My watch. Go.`],
  mira: [`You've made three errors since midnight. Sleep for an hour. I'll watch the board.`, `I've read the card on what to do. I wrote the card.`],
  tomas: [`Give me that. You've an hour, and I've slept. I don't know what half of it does, but I can shout.`, `I'll keep an eye on it. You keep both of yours shut.`],
  amara: [`Go and lie down, love. I'll mind it for an hour. What's the worst I could do?`, `Off with you. If it sinks, I'll give you a shout.`],
  jiro: [`I've got the watch. Sixty minutes. I'll count them.`, `You've got an hour. I've set a clock. I've set a second one.`],
  sela: [`You should lie down. I will sit in the chair for an hour. I will not touch anything that is red.`, `I have asked, and it is my turn. Good night.`],
  vess: [`Commander relieved, 0300. That's you. Go to bed.`, `I've got the channel. You're off the air.`]
};
function hourOpens(who) {
  const first = crew[who].first, whole = who === "sela" || who === "vess" ? `${first}` : crew[who].name, [second, third] = HOUR_TAKES_OVER[who].map(line => `${first}: ${line}`);
  return inTelling(`You only sit down on the edge of the bunk to do up a boot. That's the last that the Commander knows about it.

It's three in the morning. For the next hour you're somebody else. You're ${whole}, and you've got the watch.`,
  `You've been up for thirty-one hours. ${first} takes the cup out of your hand.

${second}

You're asleep before you've finished saying no. So for an hour you aren't the Commander. You're ${whole}. It's three in the morning, and the ship's yours.`,
  `The Commander has to sleep some time, and somebody has to have the chair.

${third}

The Commander's asleep, two hatches away. You're ${whole}, until four.`);
}
const hourMoves = (who, { effects, trust, affinity } = {}) => ({ ...(effects ? { effects } : {}), ...(trust ? { trust: { [who]: trust } } : {}), ...(affinity ? { affinity: { [who]: affinity } } : {}) });

// What Remains: what they did with your hour.
function hourRemainsLine(who) { return hourWho() === who && HOURS[who].after[state.flags.hour_did] || ""; }

registerScenes({

  // PRE: LIVES_BEATS.hour_chair | WRITES: hour and hour_for on entry; hour_first by choice | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  hour_chair: {
    image: "images/observation_bridge_alt_3.jpg",
    onEnter: () => {
      if (!state.flags.hour) {
        const story = hourTakes(), who = drawHour();
        if (!who) return "lives_back";
        state.flags.hour = who;
        if (story) state.flags.hour_for = story;
      }
      if (!hourWho() || !isAlive(hourWho())) return "lives_back";
    },
    text: () => {
      const who = hourWho();
      if (!who) return ABSENT_CAST_TEXT;
      const { chair, vault } = HOURS[who];
      return `${hourOpens(who)}\n\n${chair}\n\n${vault[state.flags.vault_sacrifice] ? `${vault[state.flags.vault_sacrifice]}\n\n` : ``}${hourView(who)}\n\n${who === "sela" ? `You have an hour.` : `You've got an hour.`} What do you do first?`;
    },
    get choices() {
      const who = hourWho();
      return who ? HOURS[who].first.map(([key, text, reply]) => ({ text, next: "hour_alone", flag: { hour_first: key }, reply: [reply] })) : [{ text: "Go on.", next: "lives_back" }];
    }
  },

  // PRE: hour_chair | WRITES: hour_did by choice | DEATH: none | IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  hour_alone: {
    image: "images/observation_bridge_alt_3.jpg",
    onEnter: () => { if (!hourWho() || !isAlive(hourWho())) return "lives_back"; },
    text: () => { const t = hourWho() ? HOURS[hourWho()].trouble : ABSENT_CAST_TEXT; return typeof t === "function" ? t() : t; },
    get choices() {
      const who = hourWho();
      return who ? HOURS[who].does.map(([key, text, reply, moves]) => ({ text, next: "hour_back", flag: { hour_did: key }, ...hourMoves(who, moves), reply: [reply] })) : [{ text: "Go on.", next: "lives_back" }];
    }
  },

  // PRE: hour_alone | WRITES: hour_end by choice | DEATH: none | IMAGE: REUSE images/observation_reckon_2.jpg (people-free)
  hour_back: {
    image: "images/observation_reckon_2.jpg",
    onEnter: () => { if (!hourWho() || !isAlive(hourWho())) return "lives_back"; },
    text: () => {
      const who = hourWho();
      if (!who) return ABSENT_CAST_TEXT;
      return `${inTelling(`You're the Commander again. You've got the print of a blanket on your face, and one boot on.`, `You wake up, and you're the Commander again. It takes a second or two. You lie there and let it.`,
        `Then it's you again. You know, because the first thing that you do is listen for the pumps.`)}

The ship's still there. So is ${crew[who].first}, by the chair, with nothing at all to tell you. There's one new entry in the log.

${HOURS[who].log[state.flags.hour_did] || ""}`;
    },
    get choices() {
      const who = hourWho();
      if (!who || !HOURS[who].ask[state.flags.hour_did]) return [{ text: "Go on.", next: "lives_back" }];
      return [
        { text: "Ask about it.", next: "lives_back", flag: { hour_end: "asked" }, trust: { [who]: 2 }, reply: [{ who, text: HOURS[who].ask[state.flags.hour_did] }] },
        { text: "Sign it, and don't ask.", next: "lives_back", flag: { hour_end: "signed" }, affinity: { [who]: 2 }, reply: [{ who, text: HOURS[who].sign }] }
      ];
    }
  }
});
