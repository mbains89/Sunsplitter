// Sunsplitter — scenes-162.js
// SUN-PLANET-YEAR-01: who brings up the first child, and who learns to be the doctor. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_book, year_doc
// SPINE: year_warm or year_ice (src/scenes-161.js) → year_book → year_doc → year_house (src/scenes-163.js).
// PRECONDITIONS: a run that has landed and stayed for the year: at least five crew alive.
// STATE WRITES: flags year_raise (crew key | all | later), year_doc (crew key | you). No choice here has an effect.
// READS: winter_cradle (begun if noor or asked), child_coming with childWho, landfall partners, yearAngriest, yearWhy, yearWill.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from yearBookHere, which is the living. Lena dead is her books and cards.
// IMAGE: REUSE images/vault.jpg and images/medbay_dim_empty.jpg (people-free).
// CHRONOLOGY: day 53 and day 55. Nobody is born here, and what Cahya will be isn't said.
// ═════════════════════════════════════════════════════════════════

const yearBookHere = keys => keys.filter(isAlive);
const yearBookSays = (who, words) => `${crewFirstName(who)}: ${words}`;
const yearBookBegun = () => ["noor", "asked"].includes(state.flags.winter_cradle);

// Who offers: the first two of these who are alive. Five alive out of eight always leaves two.
const YEAR_RAISE = {
  elias: { says: `I'd do it. I've thought about it for nine nights. I don't know any songs. I can learn four by the time she's here.`,
    reply: `Right. Good. I'll need a cot, a lamp and a door that shuts quietly. I'll start with the door.` },
  amara: { says: `I'd have her. I've kept beans alive in worse places than my lap. I'm joking, love. I'm not joking about the having her.`,
    reply: `Oh. I'd a whole speech ready for when you said no. Give me a minute, love. I've something in both my eyes.` },
  tomas: { says: `I would like to, if nobody minds. I'm up at five for the bread anyway, and I've always thought a kitchen was a good place to be small in.`,
    reply: `Then she'll want a high chair, and I'll want the table moved, and somebody will have to tell me honestly if I sing too much.` },
  sela: { says: `I want to. I have read her name aloud for months. I am twenty, and I have never held a baby. I thought you should have both facts.`,
    reply: `Thank you. I will be frightened for some of it. I do not think that she needs to be told which parts.` },
  mira: { says: `I could. I wake at every noise over thirty decibels, so I'd hear her. I don't know how to talk to children. I talk to pumps.`,
    reply: `You've written it in ink. Good. I'd have asked for ink. I'm going to go and sand every corner in my cabin.` },
  vess: { says: `Status: volunteering. I was a child on a ship, so I know what you miss. It's mostly other people. And puddles. I've read about puddles.`,
    reply: `Received. Oh, that's, yes. Received! I'll need to learn everything. How long have I got? Don't tell me.` }
};
// Amara has heard Elias; and he says it if he's angry with you.
function yearRaiseSays(who) {
  if (who === "elias" && isWary("elias")) return `I'd do it. I'm still angry with you. That's nothing to do with her. I don't know any songs. I can learn four by the time she's here.`;
  if (who === "amara" && yearRaisers().includes("elias")) return `Four? I know forty, love, and thirty of them aren't fit for a child. I'd have her. I'm joking about the songs. I'm not joking about the having her.`;
  return YEAR_RAISE[who].says;
}
// Whoever has a child coming already isn't asked to take on another.
const yearRaisers = () => yearBookHere(Object.keys(YEAR_RAISE)).filter(who => who !== childWho()).slice(0, 2);

// Somebody who isn't offering, and isn't Lena, says what's wrong with the question.
const YEAR_DOUBT = {
  sela: `Nobody has asked ${FIRST_CHILD}. I know that she cannot answer. I would like it written down that we noticed.`,
  jiro: `I've worked out how old each of us will be when she's eighteen. I won't read it out. One name isn't enough. Put a second one under it.`,
  vess: `Question. What does she call the rest of us? I've been a voice on a radio. I'd like to be an aunt in the room.`,
  mira: `That vault's rack is the only one I can't mend from spares. Whoever it is, they'd better like sleeping near it.`,
  tomas: `Whoever it is, they'll still have to eat with the rest of us. I won't have a child brought up on a tray.`
};
const yearDoubter = () => yearBookHere(Object.keys(YEAR_DOUBT)).find(who => !yearRaisers().includes(who)) || "";

// The reply when one name goes in the book: whoever it is, whoever else offered, and the Commander if they're together.
function yearRaiseReply(who) {
  const other = yearRaisers().find(key => key !== who), out = [yearBookSays(who, YEAR_RAISE[who].reply)];
  if (other) out.push({
    amara: yearBookSays("amara", `I'm not sulking. I'm the wicked aunt now, and I'll be very, very good at it.`),
    tomas: yearBookSays("tomas", `No, no, that's quite all right. It's a very good choice. I'll just see to the soup.`),
    sela: yearBookSays("sela", `I am disappointed. I am also going to help. You may have both of those at once.`),
    mira: yearBookSays("mira", `That's the right answer. I'm cross about it. I'll be done being cross by Thursday.`),
    vess: yearBookSays("vess", `Copy. Standing by as backup. Backup's a real job. I checked.`)
  }[other] || `${crewFirstName(other)} nods, and goes out to look at a door that was working perfectly well.`);
  out.push(doorPeople().includes(who) ? `That night there's a second pencil line in the book, under ${crewFirstName(who)}'s name. It says AND YOU, and it has an arrow pointing at your bunk.`
    : yearBookBegun() ? `${crewFirstName(who)} moves a chair up to the one light that's a different color, and reads it the whole book, including the index.`
    : `The light in the rack stays as it was. She'll be begun when ${crewFirstName(who)} says so, and not before. ${crewFirstName(who)} asks you twice if that's really the rule.`);
  return out;
}

// Who learns. The steadiest hands first. The one with the best reason to refuse you isn't asked twice.
const YEAR_DOC = {
  sela: { says: `I would learn it. My hands do not shake. I have never hurt anybody, and I understand that I would have to begin today.`,
    reply: `That is four. I said sorry at each one, and I was told to stop saying it at the third.` },
  elias: { says: `I can sew. I did my own knee once, with fishing line. It healed crooked. I'd want to be taught properly.`,
    reply: `Four stitches. Eleven minutes. It should be six. I'll do it again on a glove tonight, till it's six.` },
  mira: { says: `I could do it. It's joining two edges under tension. I know that people aren't plate. You needn't all look at me like that.`,
    reply: `Spacing's five millimeters, all four. I forgot to say that it would hurt. That was my mistake. I'll say it first next time.` },
  amara: { says: `I've pulled a calf out of a cow in the rain, loves. I'd be grand with the blood. It's the reading I'd moan about.`,
    reply: `There, now. Four, and you can hardly see the last one. Don't look at the first one. We don't talk about the first one.` },
  vess: { says: `I'll do it! On Dawnbreak I was the medic. I was also the patient. Results were mixed.`,
    reply: `Status: four stitches in. Patient alive. Medic sitting on the floor for a moment. It's a nice floor.` },
  tomas: { says: `I've boned a great many fish, and I do like to know how people are. I don't know if that's medicine, but it's a good half of it.`,
    reply: `I talked about soup the whole way through, and that was four stitches gone. I think I may have needed the talking more.` },
  jiro: { says: `There are two hundred and six bones. I learned them last week. I'd hoped that somebody might ask.`,
    reply: `Four. I counted the lights in the ceiling first, twice. It's nine. I was quite frightened, as it happens.` }
};
// Lena is the one who teaches, so a grudge of hers is no reason for her to stand aside.
function yearDocNo() { const who = yearAngriest(); return who && who !== "lena" && isAlive(who) && !yearWill(who) ? who : ""; }
// They've said what they hold against you, over the filters. It isn't said again here.
const YEAR_DOC_NO = {
  elias: `Not me. I'd learn it. I won't learn it because you asked.`, mira: `Not me. Ask me in a month. I'm still angry, and I'd sew like it.`, tomas: `Not me, thank you, Commander. I'm sure that you'll find somebody.`,
  amara: `Not me, Commander. I'd do it for any of them. I'll not do it for you.`, jiro: `Not me. It isn't the blood. I'd sooner not say what it is, in front of a patient.`,
  sela: `Not me. I am not afraid of the needle. I am still angry with you, and I do not think that the two should be mixed.`, vess: `Not me. Status: still cross with you. It's nothing to do with the needle.`
};
function yearLearners() {
  const all = yearBookHere(Object.keys(YEAR_DOC)).filter(who => who !== yearDocNo());
  return [...all.filter(yearWill), ...all.filter(who => !yearWill(who))].slice(0, 2);
}
// Whose hand it is: somebody who isn't learning, and isn't refusing, if there's anybody.
function yearHand() {
  const free = yearBookHere(["tomas", "mira", "jiro", "vess", "amara", "elias", "sela"]).filter(who => !yearLearners().includes(who));
  return free.find(who => who !== yearDocNo()) || free[0] || "";
}
const YEAR_HAND = {
  tomas: `I don't want to be any trouble. I would only mention that it's going on the floor.`,
  mira: `It's thirty-one millimeters long. It's my own fault. I wasn't wearing the gloves that I tell everybody to wear.`,
  jiro: `I've lost about forty milliliters. I can spare it. I'd like to keep the thumb, if that's all right.`,
  vess: `Status: leaking. Could whoever it is be quick? I'm being brave, and I've only got a small tank of it.`,
  amara: `Take your time, why don't you? I've another hand. I was only fond of this one.`,
  elias: `It's fine. It wants closing. Somebody pick up the needle.`,
  sela: `It does hurt. I am saying so because people keep asking, and then not waiting for the answer.`
};
function yearDocReply(who) {
  const lena = isAlive("lena"), out = [yearBookSays(who, YEAR_DOC[who].reply)];
  if (lena) out.push(yearBookSays("lena", `Ugly, and it'll hold. I've signed off worse of my own. Six o'clock tomorrow, and bring a pencil. We're doing lungs.`));
  else out.push(`Behind the card for stitches there's another one, in Lena's capitals. IF IT HELD, YOU'RE THE DOCTOR. I DON'T MAKE THE RULES. I DO, BUT I'M NOT THERE TO ARGUE WITH.`);
  out.push(yearWill(who) ? `By supper somebody has asked ${crewFirstName(who)} to look at a toe. By bedtime there's a queue.`
    : `${crewFirstName(who)} washes the needle, and tells you that it was for the hand, and for everybody who has one. It wasn't for you.`);
  return out;
}

registerScenes({

  // PRE: year_warm or year_ice | WRITES: year_raise, by choice | DEATH: none | IMAGE: REUSE images/vault.jpg (people-free)
  year_book: {
    image: "images/vault.jpg",
    text: () => {
      const begun = yearBookBegun(), coming = state.flags.child_coming ? childWho() : "", doubt = yearDoubter();
      return [
        begun ? `Day fifty-three. In the vault, ${FIRST_CHILD}'s light is still a different color from the rest. The book that came with the vault has a new page for you. NO CHILD SHOULD BE RAISED BY A COMMITTEE, it says. WRITE A NAME.`
          : `Day fifty-three. Nobody in the vault has been begun. Somebody has turned the book's page over anyway, to see what comes next. NO CHILD SHOULD BE RAISED BY A COMMITTEE, it says. WRITE A NAME.`,
        isAlive("lena") ? yearBookSays("lena", begun ? `She's the size of a full stop, and she's doing it perfectly. Now pick somebody. I want to teach them which end is which while I'm still here to be rude about it.`
          : `You don't begin a child and then look round for somebody. You find the somebody first. I'd like it done while I'm here to be rude to them.`)
          : coming ? `${crewFirstName(coming)}'s baby has people already, and has had since before it kicked. ${FIRST_CHILD} has a number, a rack and a page with a line on it.`
          : `There's a pencil on a string. Someone has sharpened it. Under the line there are marks where a name has been put in, and rubbed out, and put in again.`,
        ...yearRaisers().map(who => yearBookSays(who, yearRaiseSays(who))),
        ...(doubt ? [yearBookSays(doubt, YEAR_DOUBT[doubt])] : []),
        begun ? `They've both said it out loud now. Whose name goes in the book?` : `Somebody does want to. Do you write a name for ${FIRST_CHILD}, or leave her asleep?`
      ].join("\n\n");
    },
    get choices() {
      const begun = yearBookBegun();
      const out = yearRaisers().map(who => ({ text: `Write ${crewFirstName(who)}'s name. ${begun ? `The rest of us can help, but she'll know who to shout for.` : `${FIRST_CHILD} is begun when ${crewFirstName(who)} is ready.`}`,
        next: "year_doc", alive: who, flag: { year_raise: who }, affinity: { [who]: 2 }, reply: yearRaiseReply(who) }));
      const helper = yearRaisers()[0];
      if (begun) out.push({ text: "Write everybody's name. She'll have all of us, whatever the book says.", next: "year_doc", flag: { year_raise: "all" },
        reply: [`It takes up the whole line and goes down the margin. The book gives a small beep. THAT IS A COMMITTEE, it says. Somebody writes YES next to it.`,
          ...(helper ? [yearBookSays(helper, { elias: `Then there's a rota. If it's everybody, it has to be somebody at four in the morning. I've put myself down for four.`, amara: `Grand. So when she's sick down somebody, it's whoever's nearest. I'll be standing well back.`,
            tomas: `Then she'll have a great many people to say good night to. We'd better start at about three in the afternoon.`, sela: `Then I would like us to agree now that nobody will say, I thought that you had her.`,
            mira: `Shared load. Fine. Then I want it written down who's holding her, every hour. Things get dropped at handover.`, vess: `So she gets all of us? Every channel? I'd have liked that.` }[helper])] : [])] });
      else out.push({ text: "Leave the line empty. Nothing's warm enough yet.", next: "year_doc", flag: { year_raise: "later" },
        reply: [`You put the pencil back on its string. The book says that it can wait, and that so can she.`,
          ...(helper ? [yearBookSays(helper, { elias: `That's wrong, I think. She could wait for ever, and it'd always be cold. I've said it once. I'll leave it.`, amara: `You're the one who has to walk past her every day, Commander. I hope you've an answer for her.`,
            tomas: `Of course. I quite understand. I'll put the small spoon back in the drawer, then.`, sela: `I will tell her that it is not today. I do not want her to hear it from the book.`,
            mira: `How warm is enough? Give me a figure. If there's a figure, I can build to it.`, vess: `Copy. Waiting. I'm good at waiting. I don't like it, but I'm good at it.` }[helper])] : [])] });
      return out;
    }
  },

  // PRE: year_book | WRITES: year_doc, by choice | DEATH: none | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  year_doc: {
    image: "images/medbay_dim_empty.jpg",
    text: () => {
      const hand = yearHand(), no = yearDocNo(), name = hand ? crewFirstName(hand) : "Somebody";
      return [
        `Day fifty-five, in the medbay. ${name} has been cutting plate, and has a hand wrapped in a towel. Under the towel it's deep, and clean, and it wants four stitches.`,
        isAlive("lena") ? yearBookSays("lena", `Nobody's dying. I am, but slowly, and not of this. I've got months, and a doctor takes years. So from today I talk, and somebody else holds the needle.`)
          : `There isn't a doctor here. There are Lena's books, and a drawer of her cards, all in capitals. STITCHES, says the top one. WASH. WASH AGAIN. IF YOU FEEL CLEVER, STOP.`,
        ...yearLearners().map(who => yearBookSays(who, YEAR_DOC[who].says)),
        ...(no && no !== hand ? [yearBookSays(no, YEAR_DOC_NO[no])] : hand ? [yearBookSays(hand, YEAR_HAND[hand])] : []),
        `The needle's on the tray. Who's going to be the doctor?`
      ].join("\n\n");
    },
    get choices() {
      const lena = isAlive("lena"), hand = yearHand();
      return [
        ...yearLearners().map(who => ({ text: `Give ${crewFirstName(who)} the needle. ${lena ? `Lena can start teaching today.` : `Somebody else can hold up the card.`}`,
          next: "year_house", alive: who, flag: { year_doc: who }, affinity: { [who]: 1 }, reply: yearDocReply(who) })),
        { text: `Pick it up yourself. ${lena ? `Lena can shout at you. She's had practice.` : `You'll read Lena's books at night.`}`, next: "year_house", flag: { year_doc: "you" },
          reply: [`You wash, and you wash again. The first stitch takes you longer than landing the ship did. Nobody in the room says a word until the fourth.`,
            lena ? yearBookSays("lena", `Your hands shake, and you didn't let that stop you. That's most of it. The rest is in those nine books. Start with the fat one.`)
              : `There's a card at the back of the drawer with COMMANDER on it. SO IT'S YOU, it says. EAT SOMETHING FIRST. THEN READ THE FAT BOOK.`,
            ...(hand ? [`${crewFirstName(hand)} holds the hand up to the lamp, and turns it over, and then shakes yours with it, very carefully.`] : [])] }
      ];
    }
  }
});
