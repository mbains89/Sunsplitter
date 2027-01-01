// Sunsplitter — scenes-130.js
// SUN-OVERRULED-01 (L-085): once a run, late on, the crew vote against an order of the Commander's.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: hands_up, hands_after
// SPINE: no fixed place. livesHandoff (src/scenes-80.js) plays both, once each, and lives_back sends the run on.
//   hands_up     in front of one of the late alarms (CALL_SCENES), between the vault order and the late crisis.
//   hands_after  in front of the late crisis, four nights on.
// WHICH ORDER: handsMotion(). The power at the vault (vault_sacrifice), the keys (elias_power, while Elias is alive), or the rule
//   that an order starts when it's given. Each run in a row begins its list with another, and the first that fits is the one.
// WHAT THEY BRING UP (SUN-VOTE-REASONS-01): HANDS_PAST. Two with a hand up, and the first without, each name something the
//   Commander did weeks ago, and no two of them the same thing. Somebody with nothing to bring up talks about the order.
// WHO VOTES: everybody alive but the Commander, by what they think of the order and of the Commander (handsScore). It is always
//   carried, and never by everybody unless nobody trusts you: up to half of them, less one, may keep their hands down.
// PRECONDITIONS: a run with a drawn event order, vault_sacrifice set, four people or more.
// STATE WRITES: flags vote ("cold" | "warm" | "keys" | "aloud"), vote_how ("live" | "fight" | "half") and vote_end (HANDS_END);
//   declared cohesion, integrity and supplies; trust. No flag that another scene reads is changed, so no order is undone behind its back.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every voter and speaker comes from handsVoters, which asks isAlive.
// CANON: scenes-71 is another count: who has the chair, and Elias calls it. This one is about one order, and nobody wants the chair.
// IMAGE: tomas_reads_motion when he reads and the other four are there; or REUSE after_supper_cold, corridor_half_dark, corridor_variant_3, observation_bridge_alt_2 (all people-free).
//   Wanted: a mess table from the end, with hands up all down both sides of it, and no faces.
// CHRONOLOGY: VC-11, in the last stretch before the late crisis. Four nights pass between the two scenes.
// ═════════════════════════════════════════════════════════════════

const HANDS_CREW = ["lena", "tomas", "amara", "mira", "jiro", "sela", "vess", "elias"];
const HANDS_END = { live: ["joined", "right", "still"], fight: ["gave", "left", "rubbed"], half: ["hand", "down", "toss"] };
// What each of them makes of the order itself, before anybody asks what they make of you. Above nothing is for the order.
const HANDS_LEAN = {
  cold: { elias: 25, jiro: 20, mira: 5, sela: 0, vess: -5, amara: -20, lena: -25, tomas: -25 },
  warm: { lena: 20, tomas: 15, amara: 10, vess: 5, mira: 0, sela: -10, jiro: -25, elias: -25 },
  keys: { elias: 40, jiro: 5, mira: 5, vess: 0, sela: -10, lena: -15, amara: -15, tomas: -20 },
  aloud: { elias: 25, vess: 10, lena: 5, sela: 0, mira: -5, amara: -10, tomas: -15, jiro: -20 }
};

function handsMotion() {
  const power = { future: "cold", living: "warm" }[state.flags.vault_sacrifice] || "", keys = isAlive("elias") && state.flags.elias_power && !gaveOther("hook") ? "keys" : "";
  return inTelling([keys, "aloud"], [power, "aloud"], ["aloud"]).find(Boolean);
}
// SUN-LATER-UPDATE-02: they voted for the keys on a hook in the galley, and that's where the keys are. Read wherever somebody speaks of Elias's keys.
function keysOnHook() {
  const f = state.flags;
  return f.vote === "keys" && (f.vote_end ? ["joined", "right", "still", "gave", "hand"].includes(f.vote_end) : ["live", "half"].includes(f.vote_how));
}
const handsScore = (who, motion) => (state.trust[who] || 0) + (state.affinity[who] || 0) / 2 + HANDS_LEAN[motion][who];
// Who puts a hand up, and who doesn't. Read again on a reload, and the same: nothing between the two moves a number.
function handsVoters(motion = handsMotion()) {
  const all = HANDS_CREW.filter(isAlive), sorted = [...all].sort((a, b) => handsScore(b, motion) - handsScore(a, motion));
  const down = sorted.slice(0, Math.floor((all.length - 1) / 2)).filter(who => handsScore(who, motion) >= 45);
  return { all, down, up: sorted.filter(who => !down.includes(who)).reverse() };
}
// Every way that up to three hands can stay down, in HANDS_CREW's order. Read by the save check.
function handsDownKeys() {
  const more = lists => lists.flatMap(list => HANDS_CREW.slice(HANDS_CREW.indexOf(list[list.length - 1]) + 1).map(who => [...list, who]));
  const one = HANDS_CREW.map(who => [who]), two = more(one);
  return ["none", ...[...one, ...two, ...more(two)].map(list => list.join("-"))];
}
// The second count starts from who kept a hand down at the first, whoever has died or changed since.
function handsAgain() {
  const { all, down, up } = handsVoters(state.flags.vote), kept = state.flags.vote_down;
  if (!kept) return { all, down, up };
  const then = kept.split("-");
  return { all, down: all.filter(who => then.includes(who)), up: [...up, ...down].filter(who => !then.includes(who)) };
}

const HANDS_READ = {
  cold: () => `When the power went, the Commander gave it to the vault, and took it out of the berths. We kept that order. We would like four hours of heat a night. It can come off the hull.`,
  warm: () => `When the power went, the Commander kept it for the berths, and the vault paid. We would like to pay some of it back. One night in four, the heat in the berths goes off, and the vault has it.`,
  keys: () => state.flags.elias_power === "high" ? `The Commander gave the keys to Elias, and we ask Elias for them. We would like them on a hook in the galley. All of them, with a pencil on a string.`
    : `The Commander kept the keys, and we ask the Commander for them. We would like them on a hook in the galley. All of them, with a pencil on a string.`,
  aloud: () => `An order starts when the Commander gives it. We would like it to start at supper, when it has been read out loud, and anybody who wants to has asked why.`
};
// SUN-VOTES-FINALE-01: the one who read it out asks for the answer.
const HANDS_ASK = {
  lena: `That's the count. So do we have it, or do I put this piece of paper away?`,
  tomas: `So that's how we feel about it, Commander. Will you change your order?`,
  amara: `There you are, love. Do we have it, or don't we?`,
  mira: `That's more up than down. Does that count, on this ship?`,
  jiro: `That's a majority, Commander. What happens to a majority here?`,
  sela: `You have counted us. Will you do as we ask?`,
  vess: `Vote's logged, Commander. Does your order stand?`,
  elias: `That's the count, Commander. Is it carried?`
};
// SUN-GPT-DIALOGUE-01: and has something to say when the answer is no.
const HANDS_OVERRULED = {
  lena: `Right. I'll put it in with the X-rays.`,
  tomas: `Then we've said it, Commander, and you've heard it. Eat your supper.`,
  amara: `Very good, Commander.`,
  mira: `Then it doesn't count. I did ask.`,
  jiro: `The order stands. So does the count. I'll keep them both.`,
  sela: `No. I see. We did ask nicely.`,
  vess: `Logged. Both parts.`,
  elias: `Yes, Commander.`
};
const HANDS_UP = {
  cold: {
    lena: `Lena: I've got two people with the same cough, and one stethoscope. It's so cold that they ask me not to use it.`,
    tomas: `Tomas: I say good night to people, and I can see it. It comes out of my mouth and it hangs there. I'd like that to stop.`,
    amara: `Amara: I've been sleeping in two coats, love. Only the one of them's mine.`,
    mira: `Mira: The hull heaters can lose nine percent. I've checked. I wouldn't have put my hand up for ten.`,
    jiro: `Jiro: It was the right order. It's two degrees in my berth. Both of those are true, and I've only got one hand.`,
    sela: `Sela: I have painted a sun over my bunk. It does not help as much as I had hoped.`,
    vess: `Vess: I did six winters like this. I'd told myself that was the last of them.`,
    elias: `Elias: I'd have given the same order. I'd have wanted somebody to tell me when to stop.`
  },
  warm: {
    jiro: `Jiro: The number went down, and I've been warm ever since I came aboard. I keep writing those next to each other.`,
    elias: `Elias: They can't put a hand up. So I've put up mine.`,
    sela: `Sela: I read them one name a day. Nobody told me to do that. I would like to do it without a blanket on.`,
    mira: `Mira: It's worth half a degree to the racks. It won't bring any back. It buys some margin for the rest. I like margin.`,
    vess: `Vess: I know what four nights in four is like. One's nothing. One's a treat.`,
    amara: `Amara: I'm fond of being warm. I'd be fonder of it if I hadn't gone down there and looked, love.`,
    lena: `Lena: Nobody's ever died of one cold night. I'll be checking, mind.`,
    tomas: `Tomas: You did it for us, and I was glad of it, and I still am. It's only that I can't seem to enjoy it.`
  },
  keys: {
    tomas: `Tomas: I had to ask for a jar of mustard. I'm a grown man, and I stood there and I said what I wanted it for.`,
    lena: `Lena: The burn dressings are behind a lock. The person with the key was asleep. It took four minutes. I counted them, because my patient did.`,
    amara: `Amara: I've nothing against a lock. I've something against being looked at while it's opened, love.`,
    sela: `Sela: When I ask for the key, I am asked what it is for. I do not always know until I am in there.`,
    vess: `Vess: I had every key on Dawnbreak. There was nobody to keep anything from. I'd sooner have the hook.`,
    mira: `Mira: It takes me six minutes to get into my own pump room. The pump needs four.`,
    jiro: `Jiro: The keys have been asked for forty-one times this week. Thirty of those were me. It's mostly pencils.`,
    elias: `Elias: I get up five times a night to open doors. Put them on a hook.`
  },
  aloud: {
    jiro: `Jiro: I've carried out forty of them. I could give you the reason for thirty-one.`,
    tomas: `Tomas: I don't mind being told. I'd only like to be there when it happens. I find out what I'm doing from a wall.`,
    amara: `Amara: You're not a bad hand at orders, love. You're a shocking hand at telling us why.`,
    mira: `Mira: I did what you said to the number two pump. Then I found out what it was for. I'd have done it another way, and it'd have taken half as long.`,
    sela: `Sela: I would like to be able to ask why. I might still do it. I would do it more nicely.`,
    lena: `Lena: I explain it to people before I cut them. It takes a minute. They hold still for it.`,
    vess: `Vess: I gave myself orders for six years. I always asked why. It was somebody to talk to.`,
    elias: `Elias: I followed an order once that nobody had read out. I'd have liked to hear it.`
  }
};
const HANDS_DOWN = {
  elias: `Elias has his flat on the table.\n\nElias: It was an order.`,
  jiro: `Jiro's are in his lap.\n\nJiro: I've no objection to it. I'm objecting to it being this easy.`,
  mira: `Mira hasn't put down her fork.\n\nMira: It's working. I don't like to change a thing while it's working.`,
  lena: `Lena has her arms folded.\n\nLena: I've seen what a ward's like when everybody's in charge.`,
  tomas: `Tomas is looking at his plate.\n\nTomas: I know, I know. I only thought that somebody ought to sit here with them.`,
  amara: `Amara has hers round her cup.\n\nAmara: Somebody has to be on your side, love, or it's just bullying.`,
  sela: `Sela has both hands under the table.\n\nSela: I agree with them. I did not like the way that you looked when they stood up.`,
  vess: `Vess keeps hers in her pockets.\n\nVess: I've been on a ship with no orders. I'm for them.`
};

// Each row: what it's about, whether it was so, and the words. The first that was so, and that nobody else at the table has used.
const handsRing = f => f.crisis === "vent" ? "" : f.ring || "";
const HANDS_PAST = {
  up: {
    lena: [
      ["rourke", f => f.rourke === "stopped", `Lena: You told me to stop, that first day. I did. I've wondered since what else you'd stop.`],
      ["ring", f => f.ring === "fault", `Lena: You had the lower ring put down as a pressure failure, and I signed it. It wasn't one. I'd like the next thing that I sign to be true.`],
      ["ring", f => f.crisis === "vent", `Lena: You gave an order at the lower ring, and nobody said a word until it was over. I was there. I didn't either. I'm saying one now.`],
      ["rourke", f => f.rourke === "ignored", `Lena: There was a man dying on the next table, and you asked me for a report. I've been over it a few times. It was a good question.`],
      ["stores", f => f.stores === "seize", `Lena: You had the food out of their bunks and on to this table. I'd have done the same. They haven't come to me with a headache since.`]
    ],
    elias: [
      ["ring", f => f.ring === "fault", `Elias: I wrote up the lower ring as a pressure failure. That was my idea. This time I'm logging the order.`],
      ["leadership", f => f.leadership === "watch", `Elias: You asked me who was talking against you. I gave you three names. I'd sooner they put their hands up.`],
      ["leadership", f => f.leadership === "together", `Elias: You said that we'd hold together. This is us doing it.`],
      ["rourke", f => f.rourke === "stayed" || f.rourke === "tried", `Elias: You stopped for one man, the first morning. The rest of us were waiting for an order. I'd have liked to know why.`]
    ],
    mira: [
      ["burn", f => f.burn_unverified, `Mira: I did the sums for that burn after we'd done the burn. You saw me close the page, and you didn't ask. I'd like somebody to have to ask.`],
      ["ring", f => f.crisis === "vent", `Mira: I had half an idea about the lower ring. It took me eleven seconds to get to the other half, and by then it was over.`],
      ["power", f => f.power === "burn", `Mira: You told me to burn the capacitors, and I told you what they were for. I'd have liked there to be a supper in between.`],
      ["rourke", f => f.rourke === "stopped", `Mira: I got to the hatch when you'd just said to stop. I wouldn't look at you. I'm looking at you now, and my hand's up.`]
    ],
    tomas: [
      ["seed", f => f.manifest_lie, `Tomas: You wrote down something kind about me, and it wasn't true, and I let you. I've been wanting to put my hand up ever since. I'm glad that there's something to put it up for.`],
      ["ring", f => f.ring === "fault", `Tomas: I read on your board that there had been a pressure failure. I said it out loud to myself, to see how it sounded. I'd like us to say the next one to each other.`],
      ["seed", f => f.manifest_exposed, `Tomas: You told them all what I'd eaten, with me standing there, and I was glad of it afterward. I've thought ever since that it ought to work in both directions.`]
    ],
    amara: [
      ["ring", f => handsRing(f) === "amara", `Amara: I said to take the girl, and you took me. I'd fifty-one seconds to stand there and hold it against you, love, and this is where it goes.`],
      ["ring", f => handsRing(f) === "mask_kept", `Amara: You'd the one mask, and you kept it on, and you never looked at us. You were right, love. I'd still like to have been asked.`],
      ["seed", f => f.manifest_lie, `Amara: There's a sum of yours that doesn't meet, love, and I told you that I'd seen it. I said I'd sooner not be the only one. So there's my arm.`],
      ["priority", f => f.priority === "ration", `Amara: The very first order you gave took the dinner off us. I said that I'd have liked a please. I'm saying it again, love, with my arm up.`],
      ["stores", f => f.stores === "seize", `Amara: You'd people's bits of food out on this table, and them looking at their plates. I've it in the book, love. I'd nowhere to put it until now.`]
    ],
    jiro: [
      ["burn", f => f.burn_unverified, `Jiro: You burned on my numbers. They were eleven days old, and I'd been breathing my own breath. I'd have told you not to. I was on the other side of a wall.`],
      ["burn", f => f.margin_spent_extra, `Jiro: You gave them a whole cycle to argue in before you came for me. I was in there for it. I'm in favor of arguing. I'd like it to be sooner.`]
    ],
    sela: [
      ["ring", f => handsRing(f) === "sela", `Sela: I said that I could wait, and you took me out first. I was grateful, and I was angry. I have only told you the first one.`],
      ["ring", f => handsRing(f) === "mask_kept", `Sela: You kept the mask on. It was right, and I have a cough. I would like somebody to ask me, the next time that it is right.`],
      ["power", f => f.power === "burn", `Sela: You burned something that we needed, so that I could have my sunrise. Nobody asked me if I wanted it as much as that.`],
      ["rourke", f => f.rourke === "stopped", `Sela: You told them to stop, on the first day. I heard it through the wall. I thought that somebody would say something. I have been thinking that I am somebody.`]
    ],
    vess: [
      ["found", f => f.said_mass === "fine", `Vess: I asked what I'd cost, and you said nothing that you'd miss. I've read the tables since. I'd like the next one out loud.`],
      ["ring", f => f.ring === "fault", `Vess: There's a pressure failure in your log. I've logged a few of those, and they don't look like that. I don't think it was one.`]
    ]
  },
  down: {
    lena: [
      ["rourke", f => f.rourke === "tried", `Lena has her arms folded.\n\nLena: Forty-three minutes, and you held the lamp. Nobody had asked you to. I'm not putting a hand up against that.`],
      ["rourke", f => f.rourke === "stayed", `Lena has her arms folded.\n\nLena: You sat with a dying man, on the first day, when you had a ship to run. I've been voting for you ever since.`],
      ["ring", f => f.crisis === "self", `Lena has her arms folded.\n\nLena: You went into the lower ring on your stomach, with one mask. I've got the scans. You can have this one.`],
      ["ring", f => f.crisis === "cut", `Lena has her arms folded.\n\nLena: You cut a hole in the ship to get two people out of it. I had two patients that night. I'd been getting ready for none.`],
      ["ring", f => f.ring === "named", `Lena has her arms folded.\n\nLena: You put your own name in the log, under the lower ring. You didn't hide it from anybody. That's enough for me.`]
    ],
    elias: [
      ["ring", f => f.crisis === "self", `Elias has his flat on the table.\n\nElias: You went into the ring yourself. I won't vote against you after that.`],
      ["rourke", f => f.rourke === "stopped", `Elias has his flat on the table.\n\nElias: You gave the hard one in the first hour. I haven't had to wonder since.`],
      ["leadership", f => f.leadership === "hard", `Elias has his flat on the table.\n\nElias: You put up six rules, and you put your name under them. I know where I stand. I've stood in worse places.`],
      ["ring", f => f.crisis === "vent", `Elias has his flat on the table.\n\nElias: It had to be the whole ring. You said it, so nobody else had to. I don't vote on that.`]
    ],
    mira: [
      ["rourke", f => f.rourke === "stayed", `Mira: You held on to him until the end. I was in the hatch.\n\nHer hand is flat on the table.`],
      ["ring", f => f.crisis === "self", `Mira's is flat on the table.\n\nMira: I talked you through that service hatch. You did every step, in order. Hardly anybody does.`],
      ["ring", f => f.crisis === "cut", `Mira's is flat on the table.\n\nMira: You said to cut, and I'd already lit the torch. I don't often get to be early with somebody.`],
      ["ring", f => f.crisis === "lent", `Mira's is flat on the table.\n\nMira: My torch was on the wrong side of a wall, and that was my fault. You didn't ask me whose fault it was. You asked what we could do.`],
      ["power", f => f.power === "cut", `Mira's is flat on the table.\n\nMira: I asked for an order about the power, and I got one the same morning. I've worked for people who took a year.`]
    ],
    tomas: [
      ["ring", f => f.ring === "carried", `Tomas is looking at his plate.\n\nTomas: It says on your board that you went back in for them, and carried them out. I'd be ashamed to put my hand up.`],
      ["seed", f => f.manifest_exposed, `Tomas is looking at his plate.\n\nTomas: You told them in front of me, and not behind me. I find that I can't put a hand up to that.`],
      ["found", () => true, `Tomas is looking at his plate.\n\nTomas: There was only one of me, and it was a long way, and you came. I can't seem to get my hand up past that.`]
    ],
    amara: [
      ["ring", f => handsRing(f) === "sela", `Amara has hers round her cup.\n\nAmara: I told you to take the girl first, and you took her. You'll get no hand from me after that, love.`],
      ["ring", f => handsRing(f) === "both", `Amara has hers round her cup.\n\nAmara: You'd them cut that hole wide enough for the two of us. I'm not a small woman. I took it very personally, love.`],
      ["ring", f => handsRing(f) === "mask_amara", `Amara has hers round her cup.\n\nAmara: You put your own mask on me, you eejit. I'm holding this with both hands, so neither of them gets ideas.`],
      ["ring", f => handsRing(f) === "mask_sela", `Amara has hers round her cup.\n\nAmara: You'd one mask in there, and you gave it away. I was on the floor, and I saw you do it. I'm voting for that, love. Is there a hand for that?`]
    ],
    jiro: [
      ["burn", () => gaveOther("askhim"), `Jiro's are in his lap.\n\nJiro: You asked me for my numbers before you used them. Nobody had ever asked. I've got no complaints.`], // other-orders.js
      ["burn", f => f.margin_committed && !f.burn_unverified && !f.margin_spent_extra, `Jiro's are in his lap.\n\nJiro: You had my numbers checked before you used them. Nobody had ever checked them. I've got no complaints.`],
      ["found", () => true, `Jiro's are in his lap.\n\nJiro: You had fuel for something else. You spent it on somebody who might have been dead. I've tried to put my hand up. It won't go.`]
    ],
    sela: [
      ["ring", f => handsRing(f) === "amara", `Sela has both hands under the table.\n\nSela: I said that I could wait, and you believed me. Not many people do.`],
      ["ring", f => handsRing(f) === "both", `Sela has both hands under the table.\n\nSela: They asked you which of us, and you said both. I would like to be a person who says that.`],
      ["ring", f => handsRing(f) === "mask_sela", `Sela has both hands under the table.\n\nSela: You gave me your mask, and I have breathed your air. I could not vote against you.`],
      ["ring", f => handsRing(f) === "mask_amara", `Sela has both hands under the table.\n\nSela: I told you to pull, in there, and you did what I said. I think that I have had my turn.`],
      ["power", f => f.power === "cut", `Sela has both hands under the table.\n\nSela: You came yourself, before six, to tell me about the sun. You could have let me find out.`]
    ],
    vess: [
      ["found", f => f.said_mass === "much", `Vess keeps hers in her pockets.\n\nVess: I asked what I'd cost, and you told me, and then you said to come in anyway. I've got nothing to add to that.`],
      ["found", () => true, `Vess keeps hers in her pockets.\n\nVess: I called for six years, and you picked up. Ask me again in six years.`]
    ]
  }
};
// What the three of them say, in the order they say it.
function handsSpoken(motion, up, down) {
  const used = new Set();
  const say = (who, side, otherwise) => {
    const row = HANDS_PAST[side][who].find(([about, when]) => !used.has(about) && when(state.flags));
    if (row) used.add(row[0]);
    return row ? row[2] : otherwise;
  };
  return { up: up.slice(1, 3).map(who => say(who, "up", HANDS_UP[motion][who])), down: down.length ? say(down[0], "down", HANDS_DOWN[down[0]]) : "" };
}

Object.assign(LIVES_BEATS, {
  hands_up: { cast: [], due: id => CALL_SCENES.includes(id) && !state.flags.vote && !!state.flags.vault_sacrifice && state.crisisPath == null && visibleLivingCrewCount() >= 4 },
  hands_after: { cast: [], due: id => id === "act3_crisis_declare" && !!state.flags.vote_how && !state.flags.vote_end && visibleLivingCrewCount() >= 3 }
});

// Four nights on, by what was voted for and what you did about it.
const HANDS_AFTER = {
  live: {
    cold: () => `You gave them the four hours of heat that they'd voted for. So now you wake up in the night, and it takes you a while to work out what's wrong. Your feet are warm.

All down the corridor you can hear people turning over, on purpose, to enjoy it. In the morning there's ice on the inside of the hull, as thick as your thumb. That's where it came from.

There's a list on the galley door. It says CHIPPING, and it has everybody's name on it, and a time.`,
    warm: () => `They'd voted to give the vault one night of their heat in four, and you said yes. Last night was the first cold one, and nobody went to bed.

They all ended up in the galley, in their coats, and then in each other's coats. Somebody burned some toast for the smell. At four in the morning they went down in a line to look at the number on the vault. It hadn't moved. They stood there and watched it not move, and they were delighted.

There's a list on the galley door, for the next one. It says WHO BRINGS WHAT, and it has everybody's name on it.`,
    keys: () => `They voted to have the keys where everybody can get at them, and you said yes. So they're on a hook in the galley, with a pencil next to them, on a string.

You had thought that things would go missing, and they have. It's been one jar of plums in four days. It's been signed for. PLUMS, it says. SORRY. THEY WERE VERY GOOD. Under that somebody has put a time, and somebody else has put, WITH WHO?

There's a list beside the hook, for who counts what's left on which night. It has everybody's name on it.`,
    aloud: () => `They voted to have your orders read out at supper, before they start. You said yes. So you've read them out over the soup for four nights, and then you wait, in case anybody wants to ask why.

Mostly nobody does. On the second night somebody asked why it was boots off in the pump room, and you opened your mouth, and you didn't know. It was in the book when you got here. Everybody thought about that for some time, and then they went and tried it with their boots on. It's very slippery.

There's a list on the galley door, for who reads them out. It has everybody's name on it.`
  },
  fight: () => `They voted to change one of your orders, and you told them no. That was four days ago, and nobody has said a word about it since.

They do what you tell them. They do it at once, and they do it well. "Yes, Commander," they say, and it's done before you've got to the end of asking. A great many things have been mended. It's very quiet at supper.

There's something on the galley door, though, in pencil, low down on the left. It's a row of short lines, and you know how many there are without counting. It isn't signed. Nobody looks at it when you're there.`,
  half: {
    cold: () => `You said that they could try it for four nights, and then you'd all count again. So there have been four hours of heat in each of them. People have slept. There's ice on the inside of the hull.`,
    warm: () => `You said that they could try it for four nights, and then you'd all count again. One of the four was the cold one. Nobody slept, and they all looked very pleased with themselves in the morning.`,
    keys: () => `You said that they could try it for four nights, and then you'd all count again. So the keys have been on a hook in the galley. There's one jar of plums missing. It was signed for.`,
    aloud: () => `You said that they could try it for four nights, and then you'd all count again. So you've read your orders out at supper. It takes about as long as the soup does. Three times you were asked why, and twice you knew.`
  }
};
// The one who has thought better of it, at the second count.
const handsTurned = () => { const { down, up } = handsAgain(); return (down.length ? up : up.slice(1)).slice(-1)[0] || up[0]; };

registerScenes({

  // PRE: before a late alarm, after the vault order, with four people or more | WRITES: vote, vote_how by choice | DEATH: none
  // IMAGE: REUSE images/after_supper_cold.jpg (people-free)
  hands_up: {
    // SUN-UNUSED-ART-SCENES-01: Tomas on his feet, and Mira, Amara, Sela and Elias round the table.
    get image() { return handsVoters().up[0] === "tomas" && ["mira", "amara", "sela", "elias"].every(isAlive) ? "images/tomas_reads_motion.jpg" : "images/after_supper_cold.jpg"; },
    onEnter: () => state.flags.vault_sacrifice && visibleLivingCrewCount() >= 4 ? undefined : "lives_back",
    text: () => {
      const motion = handsMotion(), { all, up, down } = handsVoters(motion), reads = up[0], spoken = handsSpoken(motion, up, down), she = !["tomas", "jiro", "elias"].includes(reads);
      return `You sit down to supper, and nobody has started theirs. ${crewFirstName(reads)} gets up with a piece of paper, and ${she ? "she reads" : "he reads"} it out, a bit too fast.

${crewFirstName(reads)}: ${HANDS_READ[motion]()}

${state.flags.stores === "vote" ? `"You had us vote about the stores," somebody says. "So we thought that we knew how."` : `"We didn't know how you do this," somebody says. "So we thought hands."`}

${down.length ? `${numberWord(up.length).replace(/^./, c => c.toUpperCase())} hands go up, out of ${numberWord(all.length)}.` : `They all go up. You count them anyway.`}

${spoken.up.join("\n\n")}

${down.length ? `${whatRemainsJoinNames(down)} ${down.length > 1 ? "haven't" : "hasn't"}. ${spoken.down}\n\n` : ``}Then they look at you. Nobody's angry. You had an answer ready for angry.

${crewFirstName(reads)}: ${HANDS_ASK[reads]}`;
    },
    asks: () => { const who = handsVoters().up[0]; return who ? [{ who, say: "Do you want me out?", answer: `${crewFirstName(who)}: No. ${who === "sela" ? "It is" : "It's"} one order.` }] : []; },
    get choices() {
      const motion = handsMotion(), { up, down } = handsVoters(motion), trust = (list, n) => Object.fromEntries(list.map(who => [who, n]));
      const price = motion === "cold" ? spareable("integrity", 4) : motion === "aloud" ? spareable("integrity", 2) : spareable("supplies", 3);
      return [
        { text: "\"No. I gave an order, and it stands.\"", next: "lives_back", effects: { cohesion: -7, integrity: 3 }, flag: { vote: motion, vote_how: "fight" }, trust: { ...trust(up, -4), ...trust(down, 3) }, lean: { future: 1 },
          reply: [`The hands come down one at a time. The last one takes a while.`, `${crewFirstName(up[0])}: ${HANDS_OVERRULED[up[0]] || `Yes, Commander.`}\n\nThe piece of paper gets folded in half, and then in half again, until it won't go any smaller.`] },
        { text: "\"Carried. Write it down.\"", next: "lives_back", effects: { cohesion: 4, ...price }, flag: { vote: motion, vote_how: "live" }, trust: { ...trust(up, 3), ...trust(down, -1) }, lean: { living: 1 },
          reply: [`Nobody moves. They'd got ready for a much longer evening.`, `"Is that it?" somebody says. "Do we just have it now?" You tell them that they just have it now. Then you ask if you can have the salt.`] },
        { text: "\"Try it for four nights. Then we count again.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { vote: motion, vote_how: "half", vote_down: HANDS_CREW.filter(who => down.includes(who)).join("-") || "none" },
          reply: [`They look at each other. It isn't a yes.`, `${crewFirstName(up[0])}: ${{ mira: `Four nights. Where do I initial it?`, vess: `Amendment. That's allowed. There's a form for it.`, tomas: `Four nights. I've seen marriages start on less.`, amara: `Four nights, love. I'll be counting them.` }[up[0]] || `Four nights.`}\n\nIt gets written on the piece of paper. Then the supper's allowed to be supper.`] }
      ];
    }
  },

  // PRE: before the late crisis, once hands_up has been answered | WRITES: vote_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_half_dark.jpg, galley.jpg, observation_bridge_alt_2.jpg or after_supper_cold.jpg (people-free)
  hands_after: {
    get image() { const f = state.flags; return f.vote_how === "live" ? { cold: "images/corridor_half_dark.jpg", warm: "images/corridor_half_dark.jpg", aloud: "images/observation_bridge_alt_2.jpg" }[f.vote] || "images/galley.jpg"
      : f.vote_how === "half" ? "images/after_supper_cold.jpg" : "images/galley.jpg"; },
    onEnter: () => state.flags.vote_how && visibleLivingCrewCount() >= 3 ? undefined : "lives_back",
    text: () => {
      const f = state.flags;
      if (f.vote_how === "fight") return HANDS_AFTER.fight();
      if (f.vote_how === "live") return `${HANDS_AFTER.live[f.vote || handsMotion()]()}\n\nYours isn't on it. Nobody had liked to ask.`;
      const { all, down } = handsAgain(), turned = Math.floor(all.length / 2) - down.length, same = turned < 1 - all.length % 2, who = handsTurned(), said = who === "sela" ? `"I have changed my mind," says Sela. "I had forgotten that you are allowed to."` : `"I've changed my mind," says ${crewFirstName(who)}. "I'd forgotten that you're allowed to."`;
      return `${HANDS_AFTER.half[f.vote || handsMotion()]()}

Now they count. It goes more quickly this time. They know where to put their elbows.

${same ? `Nobody has changed their mind. There are fewer of you to count, that's all.` : `${turned > 1 ? `Then there are hands that were up before, and they aren't now.` : `Then there's one hand that was up before, and it isn't now.`} ${said}`} ${visibleLivingCrewCount() % 2 ? `Whoever's on watch has sent a note. It says WHATEVER THE REST OF YOU WANT. ` : ``}Somebody counts, and somebody else counts, and they get the same thing. It's level.

"You've got a hand too, Commander," somebody says. "We should've said that the first time. Is it up, or down?"`;
    },
    get choices() {
      const f = state.flags, motion = f.vote, price = motion === "cold" ? spareable("integrity", 3) : motion === "aloud" ? spareable("integrity", 2) : spareable("supplies", 3);
      return {
        live: [
          { text: "Write your own name at the bottom of it.", next: "lives_back", effects: { cohesion: 2 }, flag: { vote_end: "joined" },
            reply: [`By the evening somebody has crossed it out, and put it in again higher up, between two of the others.`] },
          { text: "\"You were right about this one.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { vote_end: "right" }, lean: { living: 1 },
            reply: [`You say it at breakfast, to all of them. Nobody knows where to look. "Would you put that in writing?" somebody says, and then they all start laughing, and one of them has to leave the room.`] },
          { text: "\"I'd still have kept my hand down.\"", next: "lives_back", flag: { vote_end: "still" }, trust: { elias: 2, lena: 2 }, lean: { future: 1 },
            reply: [`"We know," somebody says. They pass you the bread. "You can be wrong and have breakfast."`] }
        ],
        fight: [
          { text: "Give in. Write CARRIED under it.", next: "lives_back", effects: { cohesion: 5, ...price }, flag: { vote_end: "gave" }, lean: { living: 1 },
            reply: [`You don't say anything about it. You don't have to. It goes round the ship in about a minute and a half, and you can hear it go.`, `At supper there's a noise like a lot of people talking. You'd forgotten what it was like. You ask for the salt, and you get it, and a remark.`] },
          { text: "Say nothing. Leave it on the door.", next: "lives_back", flag: { vote_end: "left" },
            reply: [`It's still there the next day. Somebody has cleaned the whole of the door, and they've gone round it.`] },
          { text: "Rub it out. An order is an order.", next: "lives_back", effects: { cohesion: -3, integrity: 2 }, flag: { vote_end: "rubbed" }, lean: { future: 1 },
            reply: [`It comes off with your thumb. In the morning there's a clean patch on the door, about as big as a hand. It's a good deal easier to see than the pencil was.`] }
        ],
        half: [
          { text: "Put your hand up.", next: "lives_back", effects: { cohesion: 4, ...price }, flag: { vote_end: "hand" }, lean: { living: 1 },
            reply: [`It feels ridiculous. You're voting against yourself, in front of people, with gravy on your sleeve.`, `"Carried," somebody says. There's a cheer, and it goes on for longer than the thing deserves.`] },
          { text: "Keep your hand down.", next: "lives_back", effects: { integrity: 3, cohesion: -1 }, flag: { vote_end: "down" }, lean: { future: 1 },
            reply: [`"That's that, then," somebody says. Nobody minds as much as you'd thought. They'd had four nights of it, and they'd lost by one, and they knew whose.`] },
          { text: "\"Toss for it.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { vote_end: "toss" },
            reply: [`There isn't a coin aboard. It takes them ten minutes to find a washer, and ten more to agree which side of it is heads.`, `It lands on its edge, against the salt. Nobody breathes. "${{ cold: "Two hours a night, then,", warm: "One night in eight, then,", keys: "Half of them on the hook, then," }[motion] || "Only the big ones, then,"}" somebody says, very quietly, and that's what it is.`] }
        ]
      }[f.vote_how || "live"];
    }
  }
});

// Before the last order: what they've learned about voting, and what you have. Text only.
function handsFinalLine() {
  const end = state.flags.vote_end;
  if (!end || nearlyAlone()) return "";
  return `${["left", "rubbed"].includes(end) ? `Nobody has asked for a vote on this one. You notice that you'd been listening for it.`
    : ["still", "down"].includes(end) ? `"Do we get a vote on this one?" somebody asks. You look at them. "Only asking," they say. "We'd like it noted that we asked."`
    : `They've talked about a vote on this one. They had one, about whether to have it, and they decided that it's yours. They've sent you the count. Nobody had a hand down.`}\n\n`;
}
// The endings. Text only.
function handsEndingLine() {
  const f = state.flags, alone = nearlyAlone(), what = { cold: "the heat", warm: "the cold nights", keys: "the keys", aloud: "the orders" }[f.vote];
  if (!what || !f.vote_end) return "";
  if (alone) return `There was a vote once, about ${what}. There's still a list on the galley door with everybody's name on it.`;
  return {
    joined: `They overruled you once, about ${what}. Your name's still on the list, between two of the others.`,
    right: `They overruled you once, about ${what}, and you told them that they were right. Somebody has it in writing.`,
    still: `They overruled you once, about ${what}. You still say that you'd have kept your hand down. It has become a thing that people say when they pass the bread.`,
    gave: `They voted against you once, about ${what}, and you said no, and four days later you wrote CARRIED on a door. It's the only order of yours that anybody has framed.`,
    left: `They voted against you once, about ${what}, and you said no. The count's still on the galley door, in pencil. People clean round it.`,
    rubbed: `They voted against you once, about ${what}, and you said no. There's a clean patch on the galley door, the size of a hand. Nobody has ever put anything there.`,
    hand: `It was level once, about ${what}, and you put up your hand against yourself. ${state.cohesion < 30 ? `Nobody has worked out yet what you were up to.` : `They still cheer when you ask for the salt.`}`,
    down: `It was level once, about ${what}, and you kept your hand down. They still bring it up. They lost by one, and they know whose.`,
    toss: `It was level once, about ${what}, and you tossed a washer for it. It's on a hook by the galley door, and it has settled a good many things since.`
  }[f.vote_end];
}
