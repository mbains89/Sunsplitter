// Sunsplitter — scenes-64.js
// SUN-CREW-SECRET-01 (L-067): one of five people aboard is hiding something, and it is a different one each run.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: dark_circuit, dark_wrong, dark_named
// SPINE: the power log is short in time_pass (the holder is drawn there, from the living). arc_fork offers the
//   breaker closet once: ask one person, wait for whoever comes, or leave it. A run that never finds out is
//   told at act2_spine_next. A holder who has died is found out by what they left. So every run settles it once.
// THE TWO CLUES: which trunk the power leaves by (time_pass and the closet) and what the closet was left like
//   (the closet). Together they fit one person. SECRETS below holds both, and a check proves the pair is unique.
// STATE WRITES: flags secret (the holder), secret_was (last run's holder, so the draw skips them), secret_how
//   ("left" | "asked" | "wrong" | "caught" | "came" | "found"), secret_asked (the person asked), secret_end
//   ("kept" | "told" | "ended"); trust and affinity for the two people; small resources; one memory.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: a dead holder is never heard or pictured. Their version is the
//   thing itself, found. Only the living can be asked, and every named bystander is gated on isAlive.
// IMAGE: REUSE each holder's portrait plate while they live; otherwise the people-free art_r2_empty_berths.
// CHRONOLOGY: VC-03 (days pass) to VC-05. Mira's estimate runs past the arrival window of VC-07.
// CANON ADDED: Lena's list, Elias's spare suit, Mira's second test, Amara's dried food and Sela's lost tray are
//   each true only in the run whose draw names them. No other run asserts or denies them.
// ═════════════════════════════════════════════════════════════════

const SECRET_TRUNKS = {
  ring: "the ring trunk, which feeds the bunks, medical and the grow bay",
  spine: "the spine trunk, which feeds the workshops, the vault and the suit lockers"
};
const SECRET_TRACES = {
  spirit: `The closet has been cleaned. The handle, the breaker and the shelf have all been wiped down with spirit, and you can still smell it. There is one drum of it left aboard. Medical and engineering share it.`,
  kept: `There is a blanket folded on the shelf, and the ring of a cup beside it. Nobody works in a blanket. Somebody takes it to wherever the power goes, and sits there, and keeps something company that is alive, or ought to be.`,
  watch: `The hinges have been oiled, so the door makes no sound at all. There is a crate to sit on. Somebody has moved it twice, by the marks, until it was in the one place where you can see both ends of the corridor.`
};

const SECRETS = {
  lena: {
    trunk: "ring", trace: "spirit", image: "images/lena.jpg",
    asked: `"You're the first to ask," says Lena. "I had that at even odds." She pulls the medbay hatch shut behind you both.`,
    caught: `At the top of the hour Lena comes round the corner with a rack of blood samples under her arm, and sees you on the floor of the closet. "Well," she says. "That's presenting as an ambush."`,
    came: `Lena pulls the medbay hatch shut behind you. "The forty minutes in the power log are mine," she says. "You should have had that from me weeks ago. Sit down."`,
    show: () => `At night she runs everybody's blood through the one analyzer that still tells the truth. What comes out of it is a list, in pen. It has the whole crew on it, in an order.

"If the air goes short again, I won't have four minutes to think," she says. "So I've done the thinking. That's who I reach for first. That's who I don't get to."

Your name is there. It isn't at the top. Hers is at the bottom, with the odds written beside it.

"I eat with these people. Then every third night I come in here and put them in order." She doesn't look at the page. "If they knew, they'd never let me touch them again. If I don't do it, somebody dies while I'm deciding."`,
    kept: { text: "\"Keep it, and keep it up to date. Nobody else needs to know.\"", trust: { lena: 10 }, affinity: { lena: 6 }, lean: { future: 1 },
      reply: `"Then that's two of us with it," says Lena. She folds the page into the box of gloves that nobody else can wear. "I'd say it halves the weight. It doesn't. I checked."` },
    told: { text: "\"Put it on the wall. If that's the order, they should hear it from us.\"", effects: { cohesion: -3 }, trust: { lena: 4 }, lean: { living: 1 },
      reply: `People read it one at a time. By evening somebody has crossed out their own name and written it in two places lower down, to let another one up. Lena looks at the handwriting for a long time. She doesn't correct it.` },
    ended: { text: "\"Burn it. When it happens, treat whoever is in front of you.\"", effects: { cohesion: 3 }, trust: { lena: -4 }, affinity: { lena: 4 }, lean: { living: 1 },
      reply: `"That's worse medicine," says Lena. She burns it in a steel dish, and she watches until it's ash. "It's a better doctor, though. I'd forgotten that those were two things."` },
    found: `Nobody has touched the breaker since Lena died. You follow the ring trunk into medbay, to a drawer behind the analyzer, and a page in her writing.

It has the whole crew on it, in an order. It is who she would have reached for first if the air went short, and who she would not have got to. She had redone it every third night, from everybody's blood. Her own name is at the bottom, with the odds beside it.`,
    after: { kept: "Lena still redoes her list. You are the only one who knows whose name is where.", told: "Lena's list is still on the medbay wall. There are more names in other people's handwriting on it now than in hers.", ended: "Lena never wrote the list again. She has it by heart, and she has told you that she's trying to forget it." },
    gone: { kept: "Lena's list is still the only one aboard. Nobody has written another.", told: "Lena's list is still the only one aboard. Nobody has written another." },
    remains: { kept: "The missing forty minutes were hers. She kept a list of who she would save first, and you kept it with her.", told: "The missing forty minutes were hers. Her list of who she would save first went up on the wall, and the crew rewrote it.", ended: "The missing forty minutes were hers. She burned her list of who she would save first, because you asked her to." }
  },
  elias: {
    trunk: "spine", trace: "watch", image: "images/elias.jpg",
    asked: `"Yes, Commander," Elias says. He is already walking. "Bring a lamp."`,
    caught: `You don't hear anyone come. There is only a hand on the door, and then Elias, looking at you on his crate. "Good spot," he says. "I picked it."`,
    came: `Elias is outside your hatch when you open it. "Forty minutes in the power log, Commander," he says. "Mine. Walk with me."`,
    show: () => `He unlocks the last suit locker in the row. There is one suit in it, and a breathing pack on charge. Nine days of air. Nine days of food. The suit has been taken in at the shoulders and the legs, in small tight stitches.

${isAlive("mira") ? `The tape on the chest says SOLIS.

"Ship goes bad," Elias says. "One person walks out of it. Nine days for something to change."

"Does she know?"

"No. She'd log it."` : `There was a name on the chest. The tape has been unpicked, one stitch at a time.

"Ship goes bad," Elias says. "One person walks out of it. Nine days for something to change."

"Who is it for now?"

"Haven't decided. I keep it charged."`}

He shuts the locker. "It's air the rest of you aren't breathing, Commander. I don't dispute it."`,
    kept: { text: "\"Lock it. I was never here.\"", trust: { elias: 10 }, affinity: { elias: 6 },
      reply: `"You were never here," Elias agrees. He locks it and tries the handle once. Then he puts the second key in your hand, and closes your fingers on it, and says nothing about it at all.` },
    told: { text: "\"Tell them it exists. One suit, one pack, and no name on it.\"", effects: { cohesion: -3, integrity: 2 }, trust: { elias: -2 }, lean: { living: 1 },
      reply: () => `Elias does it at the evening meal, in eleven words. "There's one suit. Nine days' air. It has no name."${isAlive("mira") ? ` Mira looks at him. She looks at the stitching. She goes back to her food, and it is a while before she remembers to chew.` : ` Nobody asks whose it was.`}` },
    ended: { text: "\"Break it up. The air goes back to everybody.\"", effects: { supplies: 4, integrity: 2 }, trust: { elias: -8 }, lean: { living: 1 },
      reply: `He strips the pack himself and signs it into stores. In the morning your jacket is back on its hook, the one with the torn cuff that you had left out for mending. The cuff is still torn.` },
    found: () => `Nobody has touched the breaker since Elias died. You follow the spine trunk to the last suit locker in the row, and the second key on his ring opens it.

There is one suit in it, and a breathing pack, almost full. Nine days of air. Nine days of food. It would never have fitted him. It has been taken in at the shoulders and the legs, in small tight stitches${isAlive("mira") ? `, and the tape on the chest says SOLIS` : `, and there is a pale place on the chest where the name has been taken off`}.`,
    after: { kept: "There is a key in your pocket to the last suit locker in the row. Elias has never asked if you still have it.", told: "The last suit locker in the row isn't locked anymore. The suit has no name on it. Everybody knows how long the pack lasts.", ended: "Elias still walks past the last suit locker in the row. There is nothing in it. He tries the handle anyway." },
    gone: { kept: "The suit in the last locker of the row is still there. Nobody has worn it.", told: "The suit in the last locker of the row is still there. Nobody has worn it." },
    remains: { kept: "The missing forty minutes were his. He kept one suit and nine days of air for one person, and gave you the second key.", told: "The missing forty minutes were his. He had kept one suit and nine days of air for one person, and you had him tell the crew about it.", ended: "The missing forty minutes were his. He had kept one suit and nine days of air for one person, and you had it broken up for stores." }
  },
  mira: {
    trunk: "spine", trace: "spirit", image: "images/mira.jpg",
    asked: `"Correct," says Mira. "I was going to report it when I had a result. I've had the result for some time. Come with me."`,
    caught: `Mira opens the closet, sees you, and looks at her watch. "You've been in here for at least fifty minutes," she says. "You could have asked. It would have taken one."`,
    came: `"I have a fault to report," says Mira. "It's mine. It's the forty minutes in the power log. I should have reported it on the first night, and I'm reporting it now."`,
    show: () => `The cable ends at the aft frame, at a weld as long as your arm. There is a rig clamped over it, the kind that listens to metal.

"I signed this on the pad," she says. "There were nine minutes left before the hatch. It needed two tests. I did one. I wrote two."

She turns up the rig so that you can hear it. There is a tick, very small. There is a long wait. There is another tick.

"The crack has grown two millimeters since we launched. At that rate it holds for ten months, plus or minus four." She turns the sound down again. "If I report it, I report what I did. That isn't an engineering reason. I've come here every third night to look for the engineering reason."`,
    kept: { text: "\"Mend it at night, a little at a time. Nobody has to know why.\"", effects: { integrity: 2 }, trust: { mira: 6 }, affinity: { mira: 8 },
      reply: `"One bead every third night," says Mira. "It'll take fifteen weeks. I can do that without being asked a question." She unclamps the rig. "I want it noted that I'm glad you know. I don't have a unit for it."` },
    told: { text: "\"Log it under your own name. Then ask for hands.\"", effects: { cohesion: -2, integrity: 5 }, trust: { mira: 4 },
      reply: `She reads it out at the change of watch. "Mira. Error. Aft frame, one test performed, two recorded. Root cause: nine minutes. Corrective action: help." It's quiet for a moment. Then people start asking her which tools to bring.` },
    ended: { text: "\"Fix it now. Take whatever it needs out of stores.\"", effects: { supplies: -6, integrity: 9 }, requires: { supplies: { min: 12 } }, trust: { mira: 2 }, lean: { future: 1 },
      reply: `It takes her two shifts and most of the welding stock. She does the first test, and then she does the second one. Then she does the second one again. "Two," she says to the log, and she holds the key down for longer than the word needs.` },
    found: `Nobody has touched the breaker since Mira died. You follow the spine trunk to the aft frame, and a weld as long as your arm. There is a rig clamped over it, still listening, on its own cell. It ticks. After a long wait it ticks again.

There is a card tied to the clamp, in her printing. MIRA. ERROR. ONE TEST PERFORMED, TWO RECORDED. ROOT CAUSE: NINE MINUTES. The line for corrective action has a lot of dates beside it, every third night, and nothing else. Under them she has written how to fix it.`,
    after: { kept: "Mira finished the aft frame one bead at a time. The log has never said why.", told: "The weld on the aft frame has a lot of initials scratched beside it. Mira's are first, and smallest.", ended: "The weld on the aft frame has been tested twice. Mira still puts her hand on it on the way past." },
    gone: { kept: "Mira's card is still tied to the weld on the aft frame. You have started on the first line of it.", told: "The weld on the aft frame was finished from the card that Mira left on it. It was tested twice." },
    remains: { kept: "The missing forty minutes were hers. She had signed for a test that she never did, and she was putting it right at night, with only you knowing.", told: "The missing forty minutes were hers. She had signed for a test that she never did. She read that out to the crew, and they came to help.", ended: "The missing forty minutes were hers. She had signed for a test that she never did. In the end she did it twice." }
  },
  amara: {
    trunk: "ring", trace: "kept", image: "images/amara.jpg",
    asked: `"You took your time, love," says Amara. "I've had a speech ready for a week. It's a good one. You'll not need it if you come and look."`,
    caught: `Amara backs in through the door with a cup in each hand, and finds you beside her blanket. She looks at you. She looks at the second cup. "I bring one for the beans," she says. "They won't mind. Budge up."`,
    came: `"The forty minutes in the power log," says Amara. "They're mine, love. I kept thinking you'd ask, and then I kept being glad that you hadn't. I don't like what that says about me. Come and look."`,
    show: () => `Behind the last grow rack there is a drying cabinet that isn't on any plan. It is full. Beans, seed heads and leaf, all in twists of paper, and every twist has a weight on it.

"There's two numbers for everything I pick," she says. "One's for you, and one's for this. It would feed everybody aboard for six days.${state.flags.hydro === "minimal" ? " Most of it's from before you had me down to the one row." : ""}"

${{
      seize: `"You had two people's tins put out on a table, for less than this. I was standing there."`,
      vote: `"We voted on it, all of us. One store for everybody. There was one hand that stayed down." She holds it up, and has a look at it. "That was this one."`,
      ignore: `"You let the others keep their few tins. I did notice that. I nearly told you then."`
    }[state.flags.stores] || `"I've not touched a bean of it myself."`}

She has the ledger with her, and one page of it is folded over. Everybody has a share written down, you as well.

"You'd have spent it. I'm not being cruel. Something would have gone wrong, and you'd have had a very good reason."`,
    kept: { text: "Fold the page back over. \"I never saw the number.\"", trust: { amara: 10 }, affinity: { amara: 8 }, lean: { living: 1 },
      reply: `"That's a debt," says Amara, and she writes it down on your page: one silence. She shows it to you before she closes the book. "I'll not say when I'm calling it in. You'll know by the smell of beans."` },
    told: { text: "\"Open it to everyone. You stay on the door.\"", effects: { cohesion: 4, supplies: 3 }, trust: { amara: 3 }, lean: { living: 1 },
      reply: `She reads the page out, names and shares. There's a silence when she's finished, and it isn't a kind one. Then somebody asks if there's any of the leaf that you can make tea from. "There is," says Amara, "and you'll wash the cup."` },
    ended: { text: "\"All of it goes into ship's stores tonight.\"", effects: { supplies: 9, cohesion: -2 }, trust: { amara: -8 },
      reply: `She carries it down herself. It takes four trips, and she won't be helped. "There'll be a very good reason," she says at the end of it, a bit out of breath. "I hope it's a grand one."` },
    found: `Nobody has touched the breaker since Amara died. You follow the ring trunk to the back of the last grow rack, and a drying cabinet that isn't on any plan. It has gone cold. It is full of beans and seed heads and leaf, in twists of paper, and every twist has a weight on it in her writing.

There is a ledger page folded up on the top shelf. Everybody aboard has a share written down, enough for six days. At the bottom she has written: for when there's a very good reason.`,
    after: { kept: "There is a cabinet behind the last grow rack that isn't on any plan. Now and then Amara taps the ledger as she goes past you, and says nothing.", told: "Amara keeps the door of the drying cabinet, and a list of who still owes her a clean cup.", ended: "There is one number for the trays now. Amara tells you it before you ask, and she watches you write it down." },
    gone: { kept: "Amara's cabinet is still behind the last grow rack. Nobody else knows to look for it.", told: "Amara's cabinet is still behind the last grow rack. Nobody has come up with a good enough reason yet." },
    remains: { kept: "The missing forty minutes were hers. She had six days of food put by for everyone, and you never saw the number.", told: "The missing forty minutes were hers. She had six days of food put by for everyone, and she read the page out.", ended: "The missing forty minutes were hers. She had six days of food put by for everyone, and you put it into stores." }
  },
  sela: {
    trunk: "spine", trace: "kept", image: "images/sela.jpg",
    asked: `Sela puts the lid on her pigment before she answers. "I hoped that it would be you who asked," she says. "I also hoped that nobody would. I will show you."`,
    caught: `Sela stops in the doorway. She has a cup in one hand. "You have found my blanket," she says. There is no blame in it. She holds the door for you. "Then you had better see the rest."`,
    came: `"I have given you a false number," says Sela. "I have given it every time that you asked. The forty minutes in the power log are part of it. I would like to stop now."`,
    show: () => `She takes you down behind the second row of cylinders, to one tray with its own small lamp. The label on it is green. The glass under the label is white all the way through.

"These were lost on the night of the breach," she says. "There are one hundred and eighty-eight. The panel would have reported it. I gave the tray its own power, and now the panel reports that they are well."

There is a card beside the lamp. She has written out their names. Where there was no name she has ruled a line, and left it empty.

"I come and sit with them. I know what they are. I know what the power costs." She is standing very straight. "If I report them, someone will clear the tray. And then there will not be."

She does not finish it.`,
    kept: { text: "\"Leave the lamp on. I have not been down here.\"", trust: { sela: 10 }, affinity: { sela: 8 },
      reply: `"That was a lie," says Sela, "and I am grateful for it. I find that I can hold both." She moves over, and there is room on the step for two.` },
    told: { text: "\"Give me the true number. Then we'll all come down here.\"", effects: { embryos: -1, cohesion: 5 }, trust: { sela: 5 }, lean: { living: 1 },
      reply: `She reads the card aloud to the whole crew, the names and the empty lines both, and she gives every empty line the same length of time. Nobody leaves. When it is done she takes the green label off, and writes a new one herself.` },
    ended: { text: "\"Turn it off. The ones still living need the power.\"", effects: { integrity: 4, embryos: -1 }, trust: { sela: -8 }, lean: { future: 1 },
      reply: `She lays one hand on the glass, and turns the switch with the other. "It is done," she says. "You were correct. I would like you to go up without me, please."` },
    found: `Nobody has touched the breaker since Sela died. You follow the spine trunk down behind the second row of cylinders, to one tray with a small lamp of its own, which has gone out. The label on it is green. The glass under the label is white all the way through.

There is a card beside the lamp, in her careful hand. It has one hundred and eighty-eight lines, and most of them have been left empty. At the top it says: lost on the night of the breach. At the bottom it says: I told the Commander that they were well.`,
    after: { kept: "There is a lamp on behind the second row of cylinders. Some nights Sela is there, and some nights you are.", told: "One tray in the vault has a label that says what it is. Somebody has always just dusted it.", ended: "One tray in the vault is dark. Sela still goes down there. She takes a lamp of her own." },
    gone: { kept: "Sela's card is still beside the tray, behind the second row of cylinders. Most nights now you light the lamp.", told: "Sela's card is still beside the tray, behind the second row of cylinders. Most nights now somebody lights the lamp." },
    remains: { kept: "The missing forty minutes were hers. She sat with a tray that was lost on the first night, and you left the lamp on.", told: "The missing forty minutes were hers. She had sat alone with a tray that was lost on the first night, until she read its card to the whole crew.", ended: "The missing forty minutes were hers. She had sat with a tray that was lost on the first night, and you had her turn it off." }
  }
};
const SECRET_HOLDERS = Object.keys(SECRETS);

// What each of them says when it was never them.
const SECRET_WRONG = {
  lena: `"No," says Lena. "If I want forty minutes that nobody knows about, I say that I'm sterilizing something." She looks at you a bit longer than the answer needs. "You're not sleeping. That isn't a question."`,
  elias: `"No," Elias says. Then, because you are still standing there: "If it was me, there'd be no hole in the log."`,
  mira: `"It wasn't me," says Mira. "I'd have written down that it was me. You know that about me. So now I'm wondering what else you've stopped knowing."`,
  amara: `"It wasn't, love," says Amara. "But that's a very particular face you came in with, and I'd like to know how long you've been wearing it at me."`,
  sela: `"It was not I," says Sela. "I would rather you had asked me what I knew. I would have told you that I knew nothing, and we would both have kept something."`
};

function secretHolder() {
  return Object.prototype.hasOwnProperty.call(SECRETS, state.flags.secret) ? state.flags.secret : null;
}

// Drawn once, in time_pass, from whoever is alive then. The person who had it last run is passed over.
function drawSecret() {
  if (secretHolder()) return;
  if (isRunDay(state.flags.day)) { // SUN-DAYS-RUN-01: the day decides who, or the next of them who is alive
    const who = drawForDay(state.flags.day, "secret", () => drawnOrder([...SECRET_HOLDERS])).split("-").find(isAlive);
    if (who) state.flags.secret = who;
    return;
  }
  if (SECRET_HOLDERS.includes(state.flags.again) && isAlive(state.flags.again)) { // SUN-SAME-SHIP-01
    state.flags.secret = state.flags.again;
    return;
  }
  const living = SECRET_HOLDERS.filter(isAlive);
  const fresh = living.filter(who => who !== state.flags.secret_was);
  const pool = fresh.length ? fresh : living;
  if (pool.length) state.flags.secret = pool[Math.floor(chance() * pool.length)];
}

function secretLogText() {
  const who = secretHolder();
  return who ? `\n\nThere is a hole in the power log. It is forty minutes long, it comes every third night, and it is on ${SECRET_TRUNKS[SECRETS[who].trunk]}. Nobody has reported it.` : "";
}

// arc_fork: one visit to the breaker closet, while nobody has owned up.
function secretOpen() {
  return !!secretHolder() && !state.flags.secret_how;
}
function secretForkText(where = "The breaker for it is in a closet on your way to either.", again = false) {
  if (!secretOpen()) return "";
  return isAlive(secretHolder())
    ? again ? `\n\nSomebody has had another forty minutes out of the power log. You still haven't been to look in the closet.` // SUN-THIRD-READING-01
      : `\n\nThe power log is forty minutes short again. ${where}`
    : again ? `\n\nNothing more has gone missing from the power log.` // SUN-WHOLE-RUN-02
    : `\n\nThe forty minutes in the power log have stopped. You have been trying not to think about who else has.`;
}
function secretForkChoices() {
  if (!secretOpen()) return [];
  return [{ text: isAlive(secretHolder()) ? "Look in the breaker closet first." : "Find out what the forty minutes were for.", next: "dark_circuit" }];
}

// act2_spine_next: a run that has not settled it by now is told, or finds what was left.
function secretComesDue() {
  if (!secretHolder() || state.flags.secret_end) return false;
  state.flags.secret_how = isAlive(secretHolder()) ? "came" : "found";
  return true;
}
function secretExit() {
  return state.flags.mid_arc || roomsStop() >= 2 ? "act2_spine_next" : "arc_fork"; // SUN-REBUILD-SHIP-01: the fork is the plan
}

// Endings and What Remains.
function secretEndingLine() {
  const who = secretHolder(), end = state.flags.secret_end;
  if (!who || !SECRETS[who].after[end]) return "";
  if (who === "sela" && state.flags.turn_stop === "vault") return ""; // SUN-REVIEW-GPT-STORY-01: the vault went on without them
  if (state.flags.secret_how === "found") return SECRETS[who].gone[end] || "";
  return isAlive(who) ? SECRETS[who].after[end] : ""; // someone who died later is not said to be doing it still
}
function secretRemainsLine(who) {
  if (secretHolder() !== who || !state.flags.secret_end) return "";
  if (state.flags.secret_how === "found") return ` The missing forty minutes turned out to be ${who === "elias" ? "his" : "hers"}.`;
  return ` ${SECRETS[who].remains[state.flags.secret_end] || ""}`.trimEnd();
}
function secretRecapLine() {
  const who = secretHolder();
  return who && state.flags.secret_end === "kept" && isAlive(who) ? `Nobody else knows what ${crew[who].first} did with the forty minutes.` : "";
}

registerScenes({

  // PRE: arc_fork, secret drawn, no secret_how | WRITES: secret_how, secret_asked by choice; trust | DEATH: none
  dark_circuit: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => {
      if (!secretOpen()) return secretExit();
      if (!isAlive(secretHolder())) { state.flags.secret_how = "found"; return "dark_named"; }
    },
    get text() {
      const who = secretHolder();
      if (!who) return `The breaker closet is empty.`;
      return `The closet is the size of a coffin stood on end. One breaker in it has been thrown by hand so many times that the paint has gone from the switch. It feeds ${SECRET_TRUNKS[SECRETS[who].trunk]}.

${SECRET_TRACES[SECRETS[who].trace]}

You could wait here and see who comes. Or you could go and ask somebody, and you had better be right. By breakfast the whole ship will know who you asked.`;
    },
    get choices() {
      const who = secretHolder();
      const out = SECRET_HOLDERS.filter(isAlive).map(key => key === who
        ? { text: `Ask ${crew[key].first}.`, next: "dark_named", alive: key, flag: { secret_how: "asked", secret_asked: key }, trust: { [key]: 6 } }
        : { text: `Ask ${crew[key].first}.`, next: "dark_wrong", alive: key, flag: { secret_how: "wrong", secret_asked: key }, trust: { [key]: -6 } });
      if (who) out.push({ text: "Shut the door and wait in the dark.", next: "dark_named", flag: { secret_how: "caught" }, trust: { [who]: -5 } });
      out.push({ text: "Leave it. Somebody needed forty minutes.", next: "arc_fork", flag: { secret_how: "left" }, effects: { cohesion: 1 },
        reply: [`You put everything back the way it was, and shut the door. Three nights later the log is short again. Whoever it is, they're still managing.`] });
      return out;
    }
  },

  // PRE: the wrong person asked | WRITES: trust, cohesion | DEATH: none
  dark_wrong: {
    get image() { return SECRET_WRONG[state.flags.secret_asked] && isAlive(state.flags.secret_asked) ? `images/${state.flags.secret_asked}.jpg` : "images/art_r2_empty_berths.jpg"; },
    get text() {
      const asked = state.flags.secret_asked;
      if (!SECRET_WRONG[asked] || !isAlive(asked)) return `Nobody answers. The breaker is off, and the closet is only a closet.`;
      return `${SECRET_WRONG[asked]}

It has gone round the ship by breakfast. That night the log is whole, all of it, every minute. Whoever it was has heard that you're asking.`;
    },
    get choices() {
      const asked = state.flags.secret_asked;
      return [
        { text: "\"I'm sorry. I should have been surer.\"", next: "arc_fork", trust: SECRET_WRONG[asked] && isAlive(asked) ? { [asked]: 4 } : {}, reply: [`It's taken well enough. It isn't quite put back where it was.`] },
        { text: "\"I had to ask somebody.\"", next: "arc_fork", effects: { integrity: 1 }, reply: [`You get a nod for that. The breaker stays shut for a while, and the forty minutes go to the hull heaters.`] }
      ];
    }
  },

  // PRE: secret_how asked | caught | came | found | EXIT: arc_fork, or act2_spine_next once the mid-voyage work is chosen
  // WRITES: secret_end by choice; trust, affinity, lean, small resources, one memory | DEATH: none
  dark_named: {
    get image() { const who = secretHolder(); return who && isAlive(who) ? SECRETS[who].image : "images/art_r2_empty_berths.jpg"; },
    onEnter: () => { if (!secretHolder() || state.flags.secret_end) return secretExit(); },
    get text() {
      const who = secretHolder(), how = state.flags.secret_how;
      if (!who) return `The breaker closet is empty.`;
      const s = SECRETS[who];
      if (!isAlive(who)) return typeof s.found === "function" ? s.found() : s.found;
      const asked = state.flags.secret_asked;
      const wrong = how === "came" && asked && asked !== who
        ? `You asked ${crew[asked].first} about the forty minutes, and you were wrong. It turns out that somebody has been losing sleep over that.\n\n` : ``;
      return `${wrong}${s[how] || s.came}\n\n${s.show()}`;
    },
    get choices() {
      const who = secretHolder(), next = secretExit();
      if (!who) return [{ text: "Shut the door.", next }];
      const name = crew[who].first;
      if (!isAlive(who)) {
        return [
          { text: "Show the crew. It was part of who we lost.", next, flag: { secret_end: "told" }, effects: { cohesion: 3 }, remember: `You found out what ${name} did with the forty minutes, and showed the crew.`, reply: [`They come and look, a few at a time. Nobody touches anything. The last one out turns back at the hatch and says good night to it.`] },
          { text: "Put it all back, and keep it to yourself.", next, flag: { secret_end: "kept" }, remember: `You found out what ${name} did with the forty minutes. Nobody else knows.`, reply: [`You put everything back the way it was. The log is whole that night. You are the only one who knows what is missing from it.`] }
        ];
      }
      return ["kept", "told", "ended"].map(end => {
        const { reply, ...c } = SECRETS[who][end];
        return { ...c, next, flag: { secret_end: end }, reply: [{ who, text: typeof reply === "function" ? reply() : reply }],
          remember: { kept: `${name} showed you what the forty minutes were for. Nobody else knows.`, told: `${name} showed you what the forty minutes were for, and then the crew was told.`, ended: `${name} showed you what the forty minutes were for, and you put a stop to it.` }[end] };
      });
    }
  }
});
