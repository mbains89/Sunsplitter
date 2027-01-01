// Sunsplitter — scenes-141.js
// SUN-UNDER-PRESSURE-01 (L-100): the late crisis wants one person for an hour, and it's the person that you go home to.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: press_lena, press_mira, press_amara, press_sela, press_vess, and home_<name> for each
// SPINE: moments in LIVES_BEATS (listed in src/scenes-126.js, so that they keep the quarrel's place in the order), played by
//   livesHandoff and left by lives_back.
//   press_<name>  in front of breath_hub or custody_hub, once the crisis has a name and before anything has been tried
//   home_<name>   on a late watch, once the air or the heat has been answered, and before close_<name>_late
// LENGTH: the two of them have the place of the quarrel and the making up (pressRun), so a run has one pair or the other, and
//   is as long as it was. Every third run has the quarrel, and so has any run where it has already begun.
// ALSO: the evening after somebody dies at an alarm (night_after, src/scenes-135.js) has one more answer, which is to go home. The
//   crew do without you that night. If you stay with them instead, she doesn't ask you before she goes in (pressCold).
// PRECONDITIONS: flags.close and close_did, its partner living, no promise broken to her, and three people or more.
//   press_in      in the trunk or the gap yourself, after "go yourself": hold on to the end, or let her have the rest (src/hold-it.js)
// STATE WRITES: flags press_held ("all" | "shared"), press_who, press ("sent" | "spared" | "self"), press_how ("asked" | "gone"), press_for (who went in her place) and
//   home_end ("rule" | "held" | "apart"); waited ("<partner>_<who died>" | "no"); night_<who> "home"; declared integrity and cohesion; trust and affinity.
// DEATH EXPOSURE: none. Whoever goes in is hurt, and gets over it: a cough after the air, sore hands after the heat.
// DEAD SPEECH/APPEARANCE: the partner is the cast; whoever goes in her place is read from isAlive, and is checked again at home.
// CANON: no private hour is shown, changed or added here. Several partners at once is a ruling: if you have two, the second is
//   whoever goes in the first one's place.
// IMAGE: REUSE corridor_pressure_3.jpg and bulkhead.jpg (people-free), lena.jpg, mira_bunk_lamp.jpg, amara.jpg, quiet_sela.jpg, vess.jpg.
//   Wanted: a slate on a hook by a hatch, with one name on it in chalk; a coat on a hook, and a pair of shoes under it.
// ═════════════════════════════════════════════════════════════════

// Which of the two pairs this run has. The first run has this one.
function pressRun() { return (toldAgain() || toldThird()) && !state.flags.quarrel; }
const pressOn = who => state.flags.close === who && !!state.flags.close_did && !closeCold(who);
function pressDue(who, id) {
  return ["breath_hub", "custody_hub"].includes(id) && pressRun() && pressOn(who) && !state.flags.press && visibleLivingCrewCount() >= 3 &&
    (!!state.flags.quarrel_for || !before());
}
function homeDue(who, id) {
  return ["spine_late", ...LATE_WATCH].includes(id) && !["prom_line_break", "prom_vent_break"].includes(state.scene) && pressOn(who) && state.flags.press_who === who && !!state.flags.press && !state.flags.home_end && arcCrisisOver();
}
// Her last moment waits for it, the way that it waits for the making up.
function homeWaits(who) { return state.flags.press_who === who && !!state.flags.press && !state.flags.home_end; }

const pressAir = () => state.crisisPath === "breath";
const pressHe = who => ["elias", "tomas", "jiro"].includes(who);
// SUN-WHOLE-RUN-02: whose hands are in bandages, after the hour at the wheel. For the scenes that come before it's talked about at home.
function pressHands(who) {
  const f = state.flags;
  return state.crisisPath === "custody" && (f.press === "sent" ? f.press_who === who : f.press === "spared" && f.press_for === who);
}
function pressHandsYou() { return state.crisisPath === "custody" && state.flags.press === "self"; }
// names_up: one of the two of them did that hour.
function pressHandsLine() {
  if (pressHands("sela")) return `\n\nSela can't close her hand yet. Somebody has tied the brush to her bandages with string, and she's painting from the elbow.`;
  return pressHands("vess") ? `\n\nVess's hands are in bandages. There's one thumb left out, and she works the key with that.` : "";
}
const pressWords = who => pressHe(who) ? { he: "he", him: "him", his: "his" } : { he: "she", him: "her", his: "her" };

// Who goes in, if she doesn't: your other partner, if you have one, or somebody that she minds about. Lena last: she hasn't got long.
const PRESS_NEXT = {
  lena: ["elias", "tomas", "jiro", "mira", "amara", "sela", "vess"], mira: ["elias", "jiro", "tomas", "vess", "amara", "sela", "lena"],
  amara: ["tomas", "sela", "elias", "jiro", "vess", "mira", "lena"], sela: ["tomas", "jiro", "vess", "elias", "amara", "mira", "lena"],
  vess: ["jiro", "elias", "tomas", "sela", "mira", "amara", "lena"]
};
function pressSecond(who) { return arcPartners().find(key => key !== who && !closeCold(key)) || null; }
function pressOther(who) { return pressSecond(who) || PRESS_NEXT[who].find(isAlive); }

// ─── The evening after: go home, or stay with the rest of them ───

// The last one that you didn't come home for: flags.waited is "<partner>_<who died>", or "no" once you've gone home after all.
function pressCold(who) {
  const [waited, dead] = String(state.flags.waited || "").split("_");
  return waited === who && dead || null;
}
function nightHomeWho(dead) {
  const who = eventOrderDrawn("act1") ? closeWho() : null;
  return who && who !== dead && isAlive(who) && !closeCold(who) && visibleLivingCrewCount() >= 2 ? who : null;
}
const NIGHT_HOME = {
  lena: {
    tomas: `Lena has his eye drops in her hand. "I've nine days of them left," she says. "I can't stop working it out."`,
    elias: `Lena has his chart under her arm. "There's a box for who signed," she says. "I've left it. I thought that you'd want to do that one yourself."`,
    mira: `"I'd got her left hand nearly right," says Lena. "She could do up a button with it. She came down specially, to show me."`
  },
  mira: {
    lena: `Mira has something written on the back of her hand. "It's what the other ways would have cost," she says. "I wasn't going to show you. I've only got the one hand to write on."`,
    tomas: `"I went to ask him something," says Mira. "I'd got as far as the door before I remembered. I'd still like to know."`,
    elias: `"He went past engineering every night at ten past four," says Mira. "I've been setting a clock by it. I don't know what I'm going to set it by."`
  },
  amara: {
    lena: `Amara has Lena's cup. She has washed it, and she can't think where to put it. "I'd her down in the book for a good long sit," says Amara.`,
    tomas: `Amara hasn't said a word since it happened. She has got his watering can by the wrong end.`,
    elias: `"I was going to get that man to sit down to his dinner," says Amara. "I'd given myself a year."`,
    mira: `"I'd a button of hers to sew on," says Amara. She opens her hand, and there it is.`
  },
  sela: {
    lena: `There's yellow paint on Sela's sleeve. "I have done hers," says Sela. "It is beside the door of medical. You did not ask what I was doing, so I am telling you."`,
    tomas: `"He said good night to me and to the beans," says Sela. "It was the same voice for both. I was glad of that. I would like you to know what it was that we had."`,
    elias: `"He counted me," says Sela. "Every time that I came through a door, he counted me. I did not like it. Tonight I have come through four doors."`,
    mira: `"There is a circle under her console," says Sela. "I went to see if it was dry. It has been dry for months. I do not know what I expected."`
  },
  vess: {
    lena: `"I read her out tonight," says Vess. "With the others. It's one longer than it was."`,
    tomas: `"I'd stopped doing the list out loud," says Vess. "I did it tonight. I had to look up how he spelled it."`,
    elias: `"Twelve exits, and then mine," says Vess. "He always did mine last." She's looking at the door.`,
    mira: `"She used to read my pressure back to me," says Vess. "Nobody has read it back tonight. I've sent it twice."`
  }
};
// The other answers of night_after: she waited.
function nightWaited(dead) { const who = nightHomeWho(dead); return who ? { waited: `${who}_${dead}` } : {}; }
// SUN-WHOLE-RUN-02: has there been a night like this with her before? "home" if you went after her, "crew" if you didn't.
function nightBefore(who, dead) {
  const waited = state.flags.waited;
  if (!waited || state.dead.some(key => key !== dead && state.romance[key])) return "";
  return waited === "no" ? "home" : waited.startsWith(`${who}_`) ? "crew" : "";
}
// The last paragraph of night_after.
function nightHomeLine(dead) {
  const who = nightHomeWho(dead);
  return who ? `\n\n${NIGHT_HOME[who][dead]}\n\n${{
    home: `She doesn't go on ahead, this time. She gets as far as the hatch, and she stands there, to see which way you'll turn.`,
    crew: `She doesn't look at you. She goes toward your bunk, all the same. She goes as if she isn't expecting anybody.`
  }[nightBefore(who, dead)] || `She looks at you. Then she goes, without waiting, and she goes toward your bunk, and not toward her own.`}` : "";
}
// What she says when you come after her a second time.
const NIGHT_AGAIN = {
  lena: `"You came again," says Lena. She has left you the side by the wall. "I'm not even angry. I haven't got the strength. I'll have it back by Thursday." She puts her cold feet under your leg, and she keeps hold of your sleeve until the lamps come up.`,
  mira: `Mira has the tin out on the blanket already. "It goes faster with two," she says. So the pair of you sort washers until there aren't any left. Then she tips them all back in together, and you start again.`,
  amara: `Amara has the hatch open, and a plate out. "I'm not asking, this time," she says. "You'll tell me in the morning." You eat it sitting next to her. She keeps a hand on your back the whole time, as if you were the one who might get up and go.`,
  sela: `Sela is on the floor, and she has already left you some wall. "You came again," she says. "I had told myself that it might only happen once." You sit there until the lamps come up. Neither of you says that you had to.`,
  vess: `Vess is standing in the middle of the floor. "I know the procedure now," she says, and she leans first. It's a good while before she says anything else. When she does it's only the time.`
};
function nightHomeChoice(dead) {
  const who = nightHomeWho(dead), him = pressWords(dead).he;
  return who ? [{ text: `Go after ${crewFirstName(who)}. The rest of them will have to manage.`, flag: { [`night_${dead}`]: "home", waited: "no" }, effects: { cohesion: -1 }, trust: { [who]: 4 }, affinity: { [who]: 4 },
    reply: [{ who, text: nightBefore(who, dead) === "home" ? NIGHT_AGAIN[who] : {
      lena: `She's sitting on the end of the bunk in her coat. "I'm angry with you," says Lena. "I'll still be angry on Thursday. I'd like you to be here for it." You sit down. After a while she puts her cold feet under your leg, and goes on being angry.`,
      mira: `"I don't want to discuss it," says Mira. "I want you to be in the room." So you're in the room. She sorts washers until two in the morning. Then she puts the lid on the tin, and lies down, and gets hold of the back of your shirt.`,
      amara: `She lets you get as far as the hatch. "Was ${him} frightened?" says Amara. You tell her what you know. She has you tell her all of it, twice, and she cries, and she's furious with you, and in the middle of it she finds out that you haven't had your supper.`,
      sela: `Sela is on the floor, with her back against the bunk. "I do not want you to say that you had to," she says. You don't say it. "Thank you," says Sela. She moves along, so that there's some wall for you as well.`,
      vess: `Vess is standing in the middle of the floor, in her boots. "I wasn't sure of the procedure," she says. "I thought that I'd go where you were going to be." You stand there as well. In the end one of you leans, and it turns out to be both.`
    }[who] }] }] : [];
}

// ─── The hour ───

const pressJob = () => pressAir()
  ? `The motor that holds the main air flap is full of gray stuff. Somebody has to crawl into the trunk, and hold a flap as big as a door open for an hour. A mask is good for forty minutes.`
  : `The motor between the vault's two skins has cooked. Somebody has to stand in there and turn the wheel by hand for an hour, or the pipe bursts. It's sixty degrees. After forty minutes people start to make mistakes.`;

// What she has to go on, from this run.
function pressFact(who) {
  const f = state.flags;
  if (who === "lena") return ["ordered", "taught"].includes(f.alarm_lena) || f.said_lena === "sterile" ? `"You opened most of the sterile packs to keep me on my feet. Well, I'm on them."`
    : f.alarm_lena === "vault" || f.said_lena === "power" ? `"You took ten off the vault to keep me on my feet. Well, I'm on them."`
    : f.alarm_lena === "half" ? `"You did the thumbs, so that I could lie down. Well, I've been lying down."`
    : f.alarm_lena === "herself" ? `"I put myself back on my feet, with what was left in the drawer. So I'll say where they go."`
    : `"A good deal has been spent on keeping me on my feet. Well, I'm on them."`;
  if (who === "mira") return f.said_mira === "reserve" ? `"You kept me out of a bay once, and it cost the whole reserve," says Mira. "It's still on the board. I walk past it."`
    : f.said_mira === "collar" ? `"You kept me out of a bay once, and it cost a piece of the drive," says Mira. "I watched it go past the window."`
    : f.alarm_mira === "both" ? `"You came in with me the last time," says Mira. "It's a good method. There isn't room for it in here."`
    : f.alarm_mira === "cold" ? `"I said no to you once, at the drive," says Mira. "I'm not saying no this time."`
    : `"I know what you're going to say," says Mira. "I've allowed four minutes for it."`;
  if (who === "amara") return ["cut", "self"].includes(f.crisis) && !["sela", "mask_sela"].includes(f.ring) ? `"You came through a wall for me once," says Amara. "I've never been let forget it. I'd like to be even."`
    : `"I've carried wet soil up a ladder every day since the launch," says Amara. "I've arms like a docker. Feel that."`;
  if (who === "sela") return `"When there was a switch at the vault, I stood next to it, and I said nothing," says Sela. "I have thought about that. So this time I have put it where you can see it."`;
  return `"Letting me in cost you mass that you couldn't get back," says Vess. "It's in the log. I've never worked out what I'd pay that back in."`;
}

const PRESS_ASK = {
  lena: () => `LENA VOSS, it says, in square capitals.

"It's arithmetic," says Lena. She has already rolled up her sleeves. "I've less to lose off the end than anybody here. I've done that sum on people all my life, and I know what it looks like when it comes out."

${pressFact("lena")}

She holds the cloth out to you, the one for the slate. Then she doesn't let go of it.

"You're going to want to be clever about this," she says. "Don't be. If it was anybody else's name up there, you'd have said yes by now."`,
  mira: () => `M. SOLIS, it says. After it she has put her weight, and her grip in kilos, and FORTY MINUTES, which is crossed out, and FORTY-SIX.

"I'm the best of us for it," says Mira. "That isn't an opinion. There's a table." She has brought the table.

${pressFact("mira")} She looks at your sleeve, and not at you. "I'm telling you before I go in, so that you can say no. I'd only like you to read the table first. If you say no without reading it, I'll know what the reason was."`,
  amara: () => `AMARA, it says, and she has drawn a leaf after it.

${pressFact("amara")}

There are people all along the corridor. They've found things to do there. ${pressAir() ? `Nobody's breathing very deeply.` : `Nobody's standing near the hatch.`}

"They've all had a look at that slate, love," says Amara, a good bit lower. "And then they had a look at me, and then they had a look at you. They aren't being cruel. They only want to know what I cost."`,
  sela: () => `There isn't a name, exactly. There's a yellow circle, and there's only one person whose name that is.

${pressFact("sela")}

She has her hands folded in front of her. She has taken off her good jacket, and it's on the deck, in a square.

"I am small, and I am strong, and I am not needed for anything until nineteen hundred," says Sela. "You may say no. I would like to hear the reason out loud, with everybody here. I do not think that you have one that you could say."`,
  vess: () => `VESS, it says. ${pressAir() ? "GOOD IN BAD AIR" : "GOOD IN SMALL ROOMS"}.

"I've got six years of this," says Vess. "It isn't brave. It's the only thing that I'm qualified in." She has put her hair up under a cap, and most of it has got out again. ${pressFact("vess")}

She waits half a beat.

"If you say no, say it on the open channel," says Vess. "I'd like it on the record that it wasn't me."`
};
const PRESS_GONE = {
  lena: dead => `Lena's coat is on the hook beside it. Her shoes are underneath, side by side.

"Nine minutes so far," says Lena, on the channel. You can hear ${pressAir() ? `that she's lying on her side` : `the wheel, and then her breath, and then the wheel`}. "I thought that I'd save you the trouble."

You ask her what trouble.

"I left the lamp on for you, the night that ${dead} died," says Lena. "I left it on until four. I know where you were. You were being very good with everybody. So I thought, well, if it's my turn, I'd sooner not stand in front of you and watch you be good about it."`,
  mira: dead => `Mira's tool belt is on the deck underneath, with a tag on it. GONE IN, it says, and the time.

"I'd normally have told you first," says Mira, on the channel. Something creaks. "I looked at what happened the last time. ${dead} died, and there were the others to see to, and you didn't come home. That's one result. I know that you can't draw anything from one result." It creaks again. "I didn't want to get a second one.

"Eleven minutes," she says. "I'm all right. I'm only telling you because you'd want to know if I was."`,
  amara: dead => `Amara's boots are underneath it, with the socks inside.

"Is that yourself?" says Amara, on the channel. She's out of breath, and she's trying to keep it out of her voice. "Now, don't be cross. I'd a feeling that you were going to make a speech."

You say her name.

"I waited up for you, the night that we lost ${dead}," says Amara. "I'd a cup of something under a plate. You had people to mind, love, and I know that you had. But I said to myself, that's how it'll be, then. When it's me, I'll be hearing about it along with everybody else." She has to stop. "So I came in the back way," she says.`,
  sela: dead => `There's a yellow circle on the hatch itself, and it's wet.

"The slate is for people who are waiting to be told," says Sela, on the channel. ${pressAir() ? `It sounds as if she were speaking into a sleeve.` : `You can hear the wheel, after every few words.`} "I did not wish to wait.

"When ${dead} died I went to your room," she says. "I sat there until the lamps came up. I was not angry. I was finding out what it is like. I found out that you go to everybody else first, and then to me. You are the Commander, and that is allowed. But then I do not have to go to you first, either."`,
  vess: dead => `The channel's open already, and somebody's breathing on it.

"Vess, inside, ten minutes," says Vess. It's her log voice. "I didn't put it on the slate. I put it in the log. You'd have found it by tonight."

You ask her why she didn't come to you.

"I did, once," says Vess. "After ${dead}. I waited in your quarters. I'm good at waiting. I got to about four in the morning, and I thought, I know this one. This is the one where I sit in a room and keep the lights on." Half a beat. "So I've gone in," she says. "And I'm reporting it. That's more than I used to get."`
};
function pressGone(who) { const dead = pressCold(who); return dead ? crewFirstName(dead) : ""; }
function pressText(who) {
  const dead = pressGone(who), second = pressSecond(who);
  if (dead) return `${pressJob()}\n\nThere's a slate by the hatch, for names. Nobody has written on it. ${PRESS_GONE[who](dead)}`;
  return `${pressJob()}\n\nThere's a slate by the hatch, for names, and there's one on it already. ${PRESS_ASK[who]()}${second ? `\n\n${crewFirstName(second)} is standing next to her. She has the chalk in her hand, and her jacket's off as well.` : ``}`;
}

// How it went. The first words of the next screen.
const PRESS_SENT = {
  lena: () => `She does the whole hour. Every five minutes she reads you her own pulse, as if it belonged to somebody who was being difficult. ${pressAir() ? `They pull her out by the ankles, and she's gray, and she won't lie down.` : `She comes out with both of her hands held up in front of her, like a surgeon, and she won't let anybody look.`} "A hundred and thirty," says Lena. "Nobody's to tell the doctor."`,
  mira: () => `Mira talks for the first forty minutes, and it's all numbers. Then she stops, and there's only the ${pressAir() ? `flap, creaking` : `wheel, creaking`}. You look at the clock so hard that it seems to go slower. At sixty-one minutes she comes out${pressAir() ? `, backward, on her elbows` : `, with her hands held away from her sides`}. "I did an extra one," says Mira. "In case your clock was wrong."`,
  amara: () => `She sings. It's a song with twelve verses, and by the tenth there are only some of the words left in it. Nobody in the corridor looks at you. Then the hour's up, and she comes out ${pressAir() ? `coughing, and as gray as a dishcloth` : `as red as a beet, with her hands tucked up under her arms`}. "There's a thirteenth," says Amara, "but it isn't decent."`,
  sela: () => `She says nothing for an hour. Twice you ask her if she's all right, and she says, "Yes," and you can hear what it costs her, so you don't ask again. When she comes out ${pressAir() ? `she's the same color as the trunk` : `she's holding her hands as if they were full of water`}. She goes straight past you, and she looks at the circle, to see if it's still there. "That is done," says Sela. Then her knees go.`,
  vess: () => `She calls it every ten minutes. At forty there's nothing, and the whole corridor looks at the speaker. "Sorry," says Vess. "I was calling it to the wrong ship." She does the hour. When you get her out she ${pressAir() ? `can't put her arm down. It has been up for so long that it thinks it lives there` : `can't let go of the wheel. She has brought the handle out with her, and it takes two of you to open her fingers`}.`
};
const PRESS_TOUCH = {
  lena: `Lena takes your pulse on her way in, and doesn't tell you what it is.`,
  mira: `Mira straps her watch on to your wrist on her way in, so that you'll have the right time.`,
  amara: `Amara squeezes your hand on her way in, and there's earth on it when she lets go.`,
  sela: `Sela stops on her way in, and does up the top button of your collar.`,
  vess: `Vess puts her headset round your neck on her way in, still warm.`
};
function pressOutcome(other, rest) {
  const name = crewFirstName(other), partner = arcPartners().includes(other) && !closeCold(other);
  return `${partner ? `${PRESS_TOUCH[other]} ` : ``}${name} does ${rest ? `the rest of ` : ``}the hour, and comes out ${pressAir()
    ? `coughing so hard that people go round the corner, so as not to have to hear it` : `with both hands held up in the air, and nobody has to ask why`}.`;
}
const PRESS_SPARED = {
  lena: () => `"I'll see to that, then," says Lena, and she picks up her bag. She doesn't look at you again that day.`,
  mira: other => `Mira has timed it. "${crewFirstName(other)} stopped being careful at thirty-one minutes," she says. "I wouldn't have." She says it quite loudly.`,
  amara: () => `Amara gets there with a blanket before anybody else can. She goes straight through you to do it.`,
  sela: () => `Everybody looks at you, and then at Sela, and then at the deck. "They are working out what I am worth," says Sela. "I should like to know it too."`,
  vess: () => `"Copied," says Vess. It's only one word. It's on the open channel, and everybody hears how she says it.`
};
const PRESS_SELF = {
  lena: `When it's over there are two fingers on your wrist before you've got your eyes open. "You absolute idiot," says Lena, and she doesn't lose count.`,
  mira: `It's Mira who opens the hatch. "That was sixty-seven minutes," she says. She's holding a torch by the wrong end, and it's shining on her own face.`,
  amara: `Amara hits you, when you come out, quite hard, on the arm. Then she won't let go of the arm.`,
  sela: `When you come out Sela's sitting on the deck, right up against the hatch. There's a warm place on the metal, where her back has been.`,
  vess: `"I called every minute," says Vess, when you come out. "You answered the first forty." It's the log voice, and it goes wrong in the middle.`
};

function pressEnter(who) { if (!isAlive(who) || !pressOther(who)) return "lives_back"; }
function pressChoices(who) {
  const other = pressOther(who), name = other ? crewFirstName(other) : "", gone = !!pressGone(who), how = gone ? "gone" : "asked";
  const wrote = who === "sela" ? "it" : "her name", flag = press => ({ press, press_who: who, press_how: how });
  if (!other) return [{ text: "Go on.", next: "lives_back" }];
  return [
    { text: gone ? "Let her finish it. Stay on the channel." : `Leave ${wrote} where it is.`, next: "lives_back", flag: flag("sent"), effects: { cohesion: 3 }, trust: { [who]: 5 },
      reply: [{ who, text: PRESS_SENT[who]() }] },
    { text: gone ? `"Come out. That's an order." Send ${name} in.` : `Rub ${wrote} out, and send ${name}.`, next: "lives_back", flag: { ...flag("spared"), press_for: other }, effects: { cohesion: -4 }, trust: { [who]: -4, [other]: -4 }, affinity: { [who]: 2 },
      reply: [{ who: other, text: `${gone ? `It takes her a while to come out. ` : ``}${pressOutcome(other, gone)}` }, { who, text: PRESS_SPARED[who](other) }] },
    { text: gone ? "Go in, and change places with her." : `Rub ${wrote} out, and go yourself.`, next: "press_in", flag: flag("self"), effects: { integrity: -4 }, trust: { [who]: -2 }, affinity: { [who]: 4 } }
  ];
}

// SUN-HOLD-IT-01: you're in there. The mask is good for forty minutes, and at forty minutes she's behind you.
const PRESS_FORTY = {
  lena: () => `"That's forty," says Lena. She isn't on the channel. She's behind you, with ${pressAir() ? `a mask on` : `wet rags round her hands`}, and her sleeves rolled up. "You've stopped making sense. I've two good arms, and I'm not doing anything with them. Let go, you great fool, or don't."`,
  mira: () => `"Forty minutes," says Mira. She isn't on the channel. She's behind you, with a light on her head. "You're eleven percent weaker than when you went in. I can see it on the needle. I'm not asking you to let go. I'm telling you what the needle says."`,
  amara: () => `"Are you there, love?" says Amara. She isn't on the channel. She's behind you, in her socks. "That's your forty minutes. There's room for two, if nobody breathes in. And I'm not going back out there to be looked at, so you may as well let me have a hold of it."`,
  sela: () => `"It has been forty minutes," says Sela. She isn't on the channel. She is behind you, ${pressAir() ? `with her mask on, and very straight for somebody who's lying down` : `with a wet cloth round each hand, and very straight for somebody who's standing sideways`}. "You do not have to say anything," she says. "You would only have to let go."`,
  vess: () => `"Forty minutes," says Vess. "You've stopped answering in words." Half a beat. She isn't on the channel. She's behind you. "I didn't log it," she says. "Let go when you like. I've got it."`
};
const PRESS_SHARED = {
  lena: () => `She does the last ${state.flags.press_how === "gone" ? `nine` : `twenty`}, and you lie there with your face against her boots. "In shifts," says Lena. "Like people. You'd be amazed how few of you ever think of it."`,
  mira: () => `"${state.flags.press_how === "gone" ? `Eight` : `Nineteen`} minutes and forty seconds," says Mira, when you're both outside. "And your forty.${state.flags.press_how === "gone" ? ` And the eleven that I'd done already.` : ``} It doesn't add up to sixty, because there was a bit where we'd both got hold of it." She thinks about that bit. "I'd do it that way again," she says.`,
  amara: () => `You come out backward, the pair of you, and there isn't a way of doing it that looks well. "Not one word," says Amara, to the whole corridor. Then she sits down on the deck, all at once, and laughs until she coughs.`,
  sela: () => `She says nothing for ${state.flags.press_how === "gone" ? `nine` : `twenty`} minutes, and neither do you. On the way out she stops at the slate. ${state.flags.press_how === "gone" ? `She puts a circle on it` : `She puts the circle back`}, and she writes your name next to it.`,
  vess: () => `"Relieved at forty-one," says Vess, for the log. "By me." She does the rest with her shoulder against yours. "It's much shorter with two," she says. "Nobody ever told me that."`
};
const pressInWho = () => state.flags.press_who || "lena";
function pressInText() {
  return `${pressAir() ? `The trunk's as wide as your shoulders, and you have to go along it on your elbows. The flap's at the far end. You get your arm under it, and you push, and all the air on the ship goes past your face.

After a while you couldn't say which of you is holding up the other.`
    : `The gap's as wide as your shoulders, and you have to go in sideways. The wheel's at the far end. You get both hands on it, and you lean, and it moves.

After a while it's turning you.`} Outside, two things go wrong that somebody ought to have given an order about, and nobody does.

${PRESS_FORTY[pressInWho()]()}`;
}
function pressInChoices() {
  const who = pressInWho();
  return [
    { text: "Don't let go.", next: "lives_back", flag: { press_held: "all" }, reply: [{ who, text: pressMinutes(PRESS_SELF[who]) }] },
    { text: "Let go. Let her have the rest.", next: "lives_back", flag: { press_held: "shared" }, trust: { [who]: 4 },
      reply: [pressAir() ? `The flap comes down. For about four seconds there isn't any air going anywhere. Then there's an arm next to yours, and it goes up again.`
        : `The wheel stops. For about four seconds nothing's going round. Then there's a pair of hands next to yours, and it moves again.`, { who, text: PRESS_SHARED[who]() }] }
  ];
}

// breath_after and custody_after: everybody saw it. Text only.
function pressAfterLine() {
  const f = state.flags, who = f.press_who;
  if (!f.press || !isAlive(who) || nearlyAlone()) return "";
  const name = crewFirstName(who), other = f.press_for && isAlive(f.press_for) ? crewFirstName(f.press_for) : "";
  if (f.press === "sent") return `People have started keeping a seat for ${name}, near the ${pressAir() ? "door, where the air's best" : "tap, where it's cool"}. Nobody says what it's for. They look at you a bit longer than they used to, and they do what you ask them.\n\n`;
  if (f.press_held === "shared") return `There are two names on the slate, yours and ${name === "Sela" ? "a yellow circle" : `${name}'s`}, and somebody has drawn a line under the pair of them.\n\n`;
  if (f.press === "self") return `Somebody has written your name on the slate, afterward, in very neat chalk, and underlined it.\n\n`;
  return `${f.press_how === "gone" ? `You ordered ${name} out on the open channel, and everybody heard you.` : `The slate's still up. There's a clean patch on it, about as long as a name, and everybody knows whose.`}${other ? ` ${pressAir() ? `When ${other} coughs` : `When ${other} drops something`}, people look at ${name}, and then at you.` : ``}\n\n`;
}

// ─── At home ───

const HOME = {
  lena: {
    sent: gone => `${pressAir() ? `Lena sleeps sitting up now, because of the cough. She says that it's a perfectly ordinary one. When she thinks that you're asleep, she listens to it with her own stethoscope.`
      : `Lena's hands are in bandages up to the wrist. She did the left one herself, and she had to let you do the right. She gave you marks for it, and she won't say how many.`}

Tonight she isn't asleep, and she knows that you aren't either.

"${gone ? "You let me stay in there" : "You left my name up"}," says Lena.

You tell her that ${gone ? "she'd gone in by herself" : "she'd asked you to"}.

"I know what I did. I was very good. I'd got the whole speech ready." It's some time before she goes on. "I've sent people in, all my life. I'd never had it done to me. There was about a second when you ${gone ? "could have had me out, and I could hear you thinking it" : "looked at the slate, and you didn't take the cloth"}, and I thought, oh. They'd do it. They'd really do it."

She has found your hand in the dark, and she's got it by the wrist.

"I was so proud of you," says Lena. "And I wanted to push you down the stairs. I've still got both of them. They won't add up."`,
    spared: (gone, other, w) => `Every evening Lena goes and ${pressAir() ? `listens to ${other}'s chest` : `changes the dressings on ${other}'s hands`}. It takes her ten minutes. Then she comes home, and she stands at your basin and washes for a good deal longer than that.

"That's mine, you know," she says. "That ${pressAir() ? "cough" : "pair of hands"}. I'd put in for it."

You tell her that you couldn't.

"No. You ${gone ? "called me out" : "rubbed me out"}, in front of everybody." She's still got her back to you. "I tell people who can be spared. It's most of the job. They've always believed me, because I never had a favorite. Now I am one."

She turns the tap up.

"${other} said thank you to me tonight," says Lena. "I didn't know where to look."`,
    self: (gone) => `Lena does ${pressAir() ? "your chest" : "your hands"} every night at eight. You've never known her to be so gentle, or so rude.

"Four seconds," she says. "That's how long you thought about it. ${gone ? `I heard the hatch go, and there were your boots.` : `You had the cloth in your hand, and you looked round at everybody, and I thought, whoever it is, I'll forgive them. And then you took your own jacket off.`}" She ${pressAir() ? "moves the cold end of the stethoscope an inch to the left" : "winds the bandage round, and round"}. "Breathe out. I had a whole staff, once, and they went on ahead of me, because I was busy. I've spent this entire trip making sure that I'd be the first to go. I had it all arranged."

She's finished. She doesn't get up.

"You don't get to go before me," says Lena. "It's the one good thing about being me."`
  },
  mira: {
    sent: gone => `${pressAir() ? `Mira isn't sleeping. She coughs, and then she logs it, and by the time that she has logged it she's awake.` : `Mira's hands are in two big mitts of bandage, and she can't hold a pencil. So at night you do her log for her. She tells you where the commas go.`}

Tonight the last line is about you.

"'Commander let ${gone ? "me finish" : "the name stand"}. Sixty-one minutes,'" says Mira. "'Correct decision.'"

${pressAir() ? "She holds the pencil over the page" : "You write that down"}. You wait for the next bit.

"There's a second line," she says. "I don't know what goes in it. It was the correct decision. I'd have thought less of you for any other one. And I keep going back to it, as if there was a noise in it." She's looking at the place on the page where it would be. "I think that I wanted you to get it wrong," says Mira. "I've never wanted that from anybody."`,
    spared: (gone, other, w) => `There's a new graph on the inside of the locker door. It's ${other}'s ${pressAir() ? "cough" : "grip"}, by the hour.

"It would have cost me nineteen percent," says Mira. "It cost ${other} forty. ${pressAir() ? "I know how to lie so that the weight goes through the bone." : "I know how to turn a thing so that the weight goes through the shoulder."} So that's twenty-one percent of a person that we didn't need to spend." She isn't shouting. She never does. "${gone ? "I was already in there. It was going quite well." : "I gave you the table. You didn't look at it."}"

You tell her that it wasn't about the numbers.

"No," says Mira. "I worked that out. It was about me. You've got me in your sums, and I'm making them come out wrong." She straightens the graph. "I'd fix it, if it was a machine. I'd take the part out. I don't want to take the part out."`,
    self: () => `Mira has mended the motor. It has taken her four nights. She has brought it home to show you, and it's on the blanket, on a clean cloth, between the two of you.

"It was one bearing," she says. "If I'd changed it a month ago, nobody would have had to go in." She touches two wires together, and it turns, and it hardly makes a sound. ${pressAir() ? `You start to say something, and it turns into the cough. She waits until that's finished.` : `You put your hand out for it, and your fingers won't close. She sees that, and she holds it for you.`}

"I had a hatch, and a clock, and nothing to do," says Mira. "For sixty-seven minutes. I'm not going to have that again. I've made a list. It's everything on this ship that could ever want a person to go in and hold it." She gives you the list. "There are fifty-three."`
  },
  amara: {
    sent: gone => `${pressAir() ? `Amara has lost the top of her voice. She still sings to the ${bayBare() ? "empty racks" : "beans"}. There are some notes that she has to leave out, and she leaves a gap where they go.` : `Amara isn't let put her hands in the soil until they've healed. She sits on an upturned tray with her two white paws in her lap, and she tells you where to dig.`}

"They've been lovely to me," says Amara. "I can't get to the top of a ladder without somebody taking my bucket off me. And do you know what it is?"

You tell her that they're fond of her.

"They are, of course. That isn't it." She looks at ${bayBare() ? "an empty tray" : "a leaf"}. "It's you, love. They know now that you'd do it. If you'd ${gone ? "leave me in there" : "send me"}, you'd do it with anybody. So it's fair. So they can sleep." She turns the ${bayBare() ? "tray" : "leaf"} over, and looks at the back of it. "I'm delighted for them. I only happened to be what it was paid for with. I'd have liked a receipt."`,
    spared: (gone, other, w) => `There's a bowl on the shelf with a plate over it, and it isn't yours. It's for ${other}. Amara takes one along every night, and sits there until it's empty.

"I owe ${w.him} an hour," says Amara. "I've a page for it. What would you say goes against an hour of somebody's ${pressAir() ? "lungs" : "hands"}? I've put soup."

You tell her that it's you who owes it.

"It is not. You ${gone ? "had me out of there" : "rubbed out my name"}, and ${other} got up without a word, and smiled at me, going past. ${w.he === "he" ? "He" : "She"} wasn't even cross." She puts the plate back on, harder than it needs. "I never in my life let somebody else pay for me. I was vain about it. It was about the only thing I'd left to be vain about, and you never asked me if you could have it."`,
    self: () => `Amara has put you in the growing bay, in the warm, with a blanket round you, next to the ${bayBare() ? "empty racks" : "tomatoes"}. ${pressAir() ? bayBare() ? `She says that it's the quietest place on the ship. You cough, and all the empty trays rattle.` : `She says that it's the best air on the ship. You cough, and all the leaves shake.` : `Your hands are in a basin of something green, and you're not to ask what's in it.`}

"My brother did that," says Amara. "He went in after a calf. It was up to its neck in the bog, and he was eleven. He got it out, too. My mother hit him with a wet towel the whole way up the field, and she was crying so hard that she kept missing."

She tucks the blanket in. It was tucked in already.

"I always thought that she was being very unreasonable," says Amara. "I'd like to tell her that I've come round to it."`
  },
  sela: {
    sent: gone => `${pressAir() ? `Sela has to stop in the middle of her sentences now, to breathe. She won't make them any shorter.` : `Sela can't hold a brush by herself yet. There's half a circle on the wall over the bunk, from before, and she sits and looks at it with her bandages in her lap.`}

Sela: I ${gone ? "went in there, and you let me stay" : "put my circle on the slate, and you left it"}. All my life I had wanted to be asked for something. I had thought that it would feel larger.

Sela: I said the names, to pass the time. Then I thought, the Commander is outside this door, and is not coming in. I thought that this was right. I was glad that you could do it.

She thinks about the next part for so long that you wonder if there is one.

"And I wished very much that you would come in," says Sela. "I do not know which of those was me."`,
    spared: (gone, other, w) => `There are two circles on the wall now, by the hatch where it happened. One of them is for ${other}, and it has a line under it. The other one was Sela's. She has painted it out.

"It is gray now," says Sela. "I did that myself. A circle is for somebody who was there."

She sits down on the end of the bunk. She's as straight as a ruler.

"Where I was raised, they told me that I was too important to be told what I was for," she says. "They were kind about it. They kept me out of the rain. You were kind as well. You ${gone ? "called me out of there" : "rubbed me off a slate"}, and then you looked at me as though you had given me a present." She looks at you, and she isn't cross. It would be easier if she were. "I would rather that you had not reminded me of them," says Sela.`,
    self: () => `Sela has made herself your guard. She sits on the floor outside your hatch with a book, and nobody gets in who only wants an order. ${visibleLivingCrewCount() > 4 ? "She has turned four people away" : "Nobody has got past her yet"}. ${pressAir() ? `When you cough, she knocks on the wall, once, to say that she has heard it.` : `When you want to read, she comes in and turns the pages.`}

"I had decided to go in," says Sela. She says it through the open hatch, looking straight in front of her. "I had decided it by myself, and I had not asked anybody whether it was a good idea. I had never done that before. Then you took it, and you went in there with it, and you were hurt."

She shuts the book on her finger.

"${pressAir() ? "That is my hour that you are coughing with" : "That is my hour that you have under those bandages"}," says Sela. "I would have liked to be asked before it was borrowed."`
  },
  vess: {
    sent: () => `${pressAir() ? `Vess says that the cough's nothing. She had one for most of a year, once, and nobody minded. She hears that, after she has said it.` : `Vess has her hands in bandages, and she can't work the switches on her set. So she has to say everything out loud, to whoever's there. It's mostly you.`}

"You stayed on the channel," says Vess. "I'd like that noted. I could hear you breathing for the whole hour. You didn't say anything clever."

You tell her that you couldn't think of anything.

"When I was by myself, nobody could send me in anywhere," she says. "If something had to be held, I went and held it. It wasn't an order. It was only Tuesday. This was the first time that there was anybody who could have said no." Half a beat. "And didn't."

She's gone pink along the tops of her ears.

"I don't know what I'm asking," says Vess. "I think that I'm asking if it was hard."`,
    spared: (gone, other, w) => `${other} is asleep in the relay chair. Vess put ${w.him} there, because it leans back, and it's easier on ${pressAir() ? "the chest" : `${w.his} hands`}. She's on the deck, with her back against the bottom of it, doing her log by the light of a torch.

"I've been trying to put it down that you saved me," says Vess, very quietly. "I've got as far as the date."

You sit down across from her. ${other} ${pressAir() ? "coughs, and doesn't wake up" : `says something, and doesn't wake up, and the bandages move`}. Vess stops until it's over.

"I've been the one who was all right," says Vess. "I've done that. I did it for six years, and I was very good at it. Then you ${gone ? "ordered me out" : "rubbed out my name"}, and I thought, oh. It's this again. It's the one where I'm all right." She turns the pencil round. "I don't want to be good at that anymore," she says.`,
    self: () => `Vess has moved a chair into your quarters. She sits in it with her headset on, though you're two feet away, and she logs you. You've seen the page.

COMMANDER, 2140, ASLEEP.

COMMANDER, 2150, ASLEEP.

COMMANDER, 2200, SAYS NOT ASLEEP. ${pressAir() ? "COUGHING" : "DROPPED CUP"}.

${state.flags.press_held === "shared" ? `"You'd stopped answering in words," says Vess. "By the time that I went in after you, I'd started using the voice. I've got one for when there isn't anybody.` : `"You stopped answering at forty minutes," says Vess. "I went on calling. I've got a voice for that, for when there isn't anybody.`} I hadn't used it since I came aboard. I'd thought that it might have gone." She writes something, and rubs it out. "It was right there," she says. "It was completely fine. It just started up."`
  }
};
// And if the one that you sent in her place is somebody that you love as well.
const HOME_BOTH = {
  lena: name => `"And it was ${name}," says Lena. "It isn't as if you'd picked somebody that you don't mind about. What did you do, toss for it?"`,
  mira: name => `"You're with both of us," says Mira. "I tried to find out how you'd ranked it. I don't think that you did. I think that you only saw my name first."`,
  amara: name => `"And you love ${name} as well," says Amara. "God help you. I wouldn't be you for a pension."`,
  sela: name => `"You love ${name} also," says Sela. "I have asked her about it. She says that it did not feel like being the one who was not chosen. I said that it did not feel like being chosen."`,
  vess: name => `"And I like ${name}," says Vess. "I told her that I'd have picked her to be the one who was all right. She said the same about me. So that was no help."`
};

// How you leave it: [the button, the reply]. "rule": she hears it first, from now on. "held": nothing's settled, and nobody goes. "apart": it stays open.
const HOME_ENDS = {
  lena: {
    sent: {
      rule: ["\"Next time I'll tell you first. Before I tell the room.\"", `"Whatever it is," says Lena. "If it's me, or if it's only the soup." You say all right. She has you say it again, the way that she does with a knock on the head, and then she asks you what day it is. "Good," she says. "You're fit to be left."`],
      held: ["\"I've got both, too.\"", `"Have you?" says Lena. She thinks about that. "I'd thought that I was going to have to carry the pair of them by myself." She leans on you. She does it a bit at a time, like somebody trying the ice.`],
      apart: ["\"It was the right order, Lena.\"", `"It was," says Lena. "I'd have given it full marks." She lets go of your wrist, and turns over. A good bit later she says, to the wall, "I'd only have liked you to find it harder." You did find it hard. By the time that you've worked out how to say so, she's asleep, or she wants you to think it.`]
    },
    spared: {
      rule: ["\"Next time you'll hear it before they do, and then you can shout.\"", `"I would shout," says Lena. "I'd shout for about an hour. Then I'd tell you who to send, and it might be the same person." She turns off the tap. "I'd just like to be asked. I'm quite good at it."`],
      held: ["\"I couldn't send you. That's all there is to it.\"", `She turns round. Her hands are bright red. "That's the worst reason I've ever heard," says Lena. "I've sacked people for it." Then she puts both of her wet hands on your face, and leaves them there. "Don't tell anybody that it worked," she says.`],
      apart: ["\"I'd do it again.\"", `"I know that you would," says Lena. "That's what I'm telling you." She dries her fingers, one at a time. That night she sleeps in medbay, on the second cot, in case anybody needs her. Nobody does.`]
    },
    self: {
      rule: ["\"Next time I'll tell you before I take my jacket off.\"", `"You'll tell me," says Lena, "and I'll sit on the jacket." She has her head down over her bag, and she's taking a long time to shut it. "That's a medical arrangement. It's going in your file." It does go in your file. She has you sign it.`],
      held: ["Pull her down next to you. Don't say anything.", `For about a minute she's as stiff as a board. "I've got two more to see tonight," says Lena, into your shoulder. She sees them at half past nine. She tells them that there was a complication.`],
      apart: ["\"Somebody had to. It was only an hour.\"", `"It was only an hour," says Lena. "That's what it says on most of them." She packs her bag. She does it in the right order, and she takes her time, and she doesn't leave you anywhere to put a word in.`]
    }
  },
  mira: {
    sent: {
      rule: ["\"Next time I'll tell you to your face, and you'll see me not want to.\"", `"I'd be able to see that?" says Mira. You tell her that she would. "Then that's the second line. 'To be told in person. Face to be visible.'" It goes in the log, and she has you read it back. "That would have fixed it," she says. "It's such a cheap part."`],
      held: ["\"I nearly did get it wrong.\"", `"How nearly?" says Mira. You show her, with your finger and thumb. She looks at the gap for a long time. Then she pushes your finger and thumb a little closer together, to see if you'll let her. You do. "I'll put that," says Mira.`],
      apart: ["\"Leave it at 'correct decision', and go to sleep.\"", `She leaves it at that. She lies down. At four in the morning she's still looking at the ceiling. "It's still making the noise," says Mira. You've got a watch in two hours, and you say so. She doesn't mention it again. You see her listening for it.`]
    },
    spared: {
      rule: ["\"Next time you'll hear it first, and you can check my working.\"", `"All of it?" says Mira. All of it, you tell her. "Before it's an order?" Before it's an order. She takes down the graph. She doesn't throw it away. On the back she writes CHECKED BY, and leaves a space.`],
      held: ["\"I can't make it come out any other way.\"", `"I know," says Mira. "I tried it with your name. I put you in there, and I put me outside, and I ran it." She sits down on the edge of the bunk. "I couldn't make it come out either," she says. "I only got as far as minute three."`],
      apart: ["\"I don't put you in a sum, Mira.\"", `"Everybody's in the sum," says Mira. "That's what makes it fair." She leaves the graph up. She adds a point to it every evening, and you see it whenever you reach past for your jacket. You get to know the shape of it very well.`]
    },
    self: {
      rule: ["\"We'll do them in order. And I'll tell you before I go into any of them.\"", `"Before," says Mira. "Not over the channel, with your boots already in." Before, you tell her. She takes back the list, and writes it across the top. Then you go and do number one. It's a drain, and it takes ten minutes, and she crosses it out so hard that the pencil breaks.`],
      held: ["\"Come here. Bring the motor.\"", `She brings the motor. She can't work out where to put it, so it goes at the bottom of the bed, on its cloth, and it goes on turning. It's a very small noise. "That's what it should sound like," says Mira. She falls asleep before you do. It's the first time that she ever has.`],
      apart: ["\"It was an hour. I'm all right.\"", `"It was sixty-seven minutes," says Mira. She wraps the motor up in its cloth. "Fifty-two, with this one done," she says, and she goes back to work. You don't see her until Thursday.`]
    }
  },
  amara: {
    sent: {
      rule: ["\"Next time you'll hear it from me before they do.\"", `"I'll hear it in bed," says Amara. "Or I'll hear it over the washing-up. I'll not be hearing it in a corridor, off a slate." She holds out her little finger. "That's how we did it at home." You hook yours round it, and she shakes it up and down, once, very hard. "That's binding, that is," she says. "You can go to hell for that."`],
      held: ["\"I counted the verses.\"", `"You did not," says Amara. You tell her which ones had words missing. It was the last three. She looks away, at the racks, and her chin has begun to go. "Well," she says, when she can. "There's my receipt."`],
      apart: ["\"It was your own idea, Amara.\"", `"It was," says Amara. "And you let me. We were both very good." She gets up, and brushes off her knees. "I'll be in the bay," she says. You're in the bay already. She goes and stands at the other end of it.`]
    },
    spared: {
      rule: ["\"Next time I'll ask you.\"", `"You'll ask," says Amara, "and I'll say no, and then there'll be a row, and then you'll do what's right, and I'll know that it was." She counts them off on her fingers. "It isn't a lot to want." She puts the bowl in your hands. "You take it along tonight. And stay until it's empty."`],
      held: ["\"I wanted you alive. It wasn't any cleverer than that.\"", `She stands there with the bowl. "Isn't that a terrible thing to say to a person who's cross," says Amara. She puts her forehead against your neck, and the soup goes cold. In the end the two of you take it round together, and you have to say sorry for the soup.`],
      apart: ["\"It was my order. It goes on my page.\"", `"You haven't got a page for this," says Amara. "I looked." She goes off down the corridor with the bowl in both hands, walking carefully. She's gone until late. When she gets in she says good night to you, and it's perfectly civil.`]
    },
    self: {
      rule: ["\"Next time I'll tell you first. You can bring the towel.\"", `"I'll bring it wet," says Amara. She laughs, and it goes on for slightly too long, and she has to use the corner of your blanket. "You'll tell me first," she says. "And I'll say, 'Off you go, so,' and I'll be smiling. You're not to believe a word of it."`],
      held: ["\"What did he say? About the towel?\"", `"He said that it was the best day of his life," says Amara. She sits down on the edge of your blanket. "He'd have liked you. He'd have thought that you were very stupid." She stays there until the lamps go down, with her hand on your ankle, in case of calves.`],
      apart: ["\"Somebody had to get the calf.\"", `She laughs. Then she stops. "They did," says Amara. "It's always somebody, isn't it? It's never anybody that I could do without." She goes to see to the trays. She's a long time about it, and she keeps her back to you.`]
    }
  },
  sela: {
    sent: {
      rule: ["\"Both. Next time I'll come and tell you first, and you can say which one I'm talking to.\"", `"On the day," says Sela. "Not afterward." On the day, you tell her. She has you write it down, and date it, and she reads it through for mistakes. There's one. You had put TELL HER. "The word is ASK," says Sela.`],
      held: ["\"I had my hand on the hatch the whole time.\"", `"Which hand?" says Sela. You show her. She looks at it, and then she puts it against the side of her own face. "I did not know that," she says. "It would have been useful, near the end. I shall put it in now, and remember it as if I had."`],
      apart: ["\"We both did what we said we'd do.\"", `"Yes," says Sela. "We were very correct." She says it the way that other people say that something's broken. She goes on looking at the wall. You'd thought that she'd be pleased.`]
    },
    spared: {
      rule: ["\"Next time I'll tell you the reason first. You can say if it's good enough.\"", `"It may not be," says Sela. You tell her that you know. "Then you would have to let me go." You know that, too. She looks at you for a long time. Then she goes and finds her brush, and beside the gray place she does another circle, very small. "That is for next time," she says. "I have only marked where it goes."`],
      held: ["\"I was frightened. That was the reason.\"", `Sela turns her whole self round to look at you. "You did not say so," she says. "I thought that it was a calculation." She moves along the bunk until her knee's against yours. "They were never frightened," says Sela. "It is quite different. You ought to have said it out loud."`],
      apart: ["\"I'm not going to say sorry for that.\"", `"I did not ask you to," says Sela. "I asked not to be kept out of the rain." She washes her brush, and hangs it up, and goes to her own bunk. She says good night first. She always does.`]
    },
    self: {
      rule: ["\"Next time I'll ask you before I take it.\"", `"And I will say no," says Sela. "And then we will both be standing there." It takes her a moment to be sure that this is funny. Then she has to put the book over her face. "We had better bring a coin," she says.`],
      held: ["\"Come in. You can guard me from here.\"", `She considers it. She comes in, and shuts the hatch, and puts the book in front of it, on the deck, so that anybody who opened it would knock it over. Then she gets in beside you, on the outside. "It is a better position," says Sela. "I can hear both sides."`],
      apart: ["\"I'd rather it was me. Every time.\"", `"Yes," says Sela. "So would I. That is what I am telling you." She goes back to her place on the floor, and opens the book. You can hear when a page turns. For the rest of the night, none of them does.`]
    }
  },
  vess: {
    sent: {
      rule: ["\"Yes. Next time I'll come and tell you so, before I say it.\"", `"In person," says Vess. "Not over the set." In person, you tell her. She tries it out. "'Vess, this is the Commander, and this is hard,'" she says. She counts on her fingers. "That's only nine words. I've had longer weather."`],
      held: ["Show her your palm, where your nails went in.", `There are four marks in a row, and they've nearly gone. Vess puts a finger on each of them. "One, two, three, four," she says. She does it again, to be sure. "Confirmed," says Vess, and after that she hasn't any voice at all for a while, log or otherwise.`],
      apart: ["\"It was an order, Vess. They're all hard.\"", `"Copied," says Vess. She nods several times. "That's what I'd have put." She goes back to her set. A good bit later she says, "All of them," and not to you. It's as if she were reading it off something.`]
    },
    spared: {
      rule: ["\"Next time I'll tell you before I decide. You'll be in on it.\"", `"In the room," says Vess. "While it's still a question." While it's still a question. She writes that down, and it's the first thing on the page after the date. "I've never been in on one," she says. "On Dawnbreak it was only me, and I always knew what I was going to say."`],
      held: ["\"I didn't want to have to read out your name.\"", `Vess puts the torch down. "No," she says. "No. That's fair. It's horrible." She moves up, so that there's room for two backs. "I'd have read out yours," says Vess. "I'd have done it properly. I've never told you how much I'd hate it."`],
      apart: ["\"You're alive. I can live with the rest.\"", `"Can you?" says Vess. "I did. It's all right. You get a lot of reading done." She turns off the torch. She stays where she is, next to the chair, and after a while you go to bed.`]
    },
    self: {
      rule: ["\"Next time I'll tell you before I go in. And I'll answer.\"", `"Every minute," says Vess. "Even if it's rubbish. 'Ow' would do." You tell her that you'll say 'ow'. She turns to a clean line. COMMANDER, 2215, WILL ANSWER, she writes, and she looks at it for quite some time before she takes the headset off.`],
      held: ["\"Call me now.\"", `She looks at you. You're two feet away. She puts her hand up to the headset. "Commander, this is Vess," she says, and it's that voice, the one that you never heard. "I'm here," you tell her. "Go ahead, Vess." She does it again. She does it until it sounds like a different voice.`],
      apart: ["\"I had my hands full.\"", `"Yes," says Vess. "That'd be it." She puts the pencil behind her ear, and takes it out again. COMMANDER, 2220, AWAKE, she writes. She doesn't ask you for anything else that night. You notice that she has stopped listening for it.`]
    }
  }
};
// The same three, when whoever went in her place has died since, and she has only the bunk to sit on.
const HOME_UNSAID = {
  lena: {
    rule: ["\"Next time you'll hear it before they do, and then you can shout.\"", `"I would shout," says Lena. "I'd shout for about an hour. Then I'd tell you who to send." She doesn't say who it would have been.`],
    held: ["\"I couldn't send you. That's all there is to it.\"", `"That's the worst reason I've ever heard," says Lena. Then she puts both of her hands on your face, and leaves them there.`],
    apart: ["\"I'd do it again.\"", `"I know that you would," says Lena. That night she sleeps in medbay, on the second cot, in case anybody needs her. Nobody does.`]
  },
  mira: {
    rule: ["\"Next time you'll hear it first, and you can check my working.\"", `"All of it?" says Mira. All of it, you tell her. "Before it's an order?" Before it's an order. She nods, once, as if something had been put back where it goes.`],
    held: ["\"I can't make it come out any other way.\"", `"I know," says Mira. "I tried it with your name. I put you in there, and I put me outside, and I ran it. I only got as far as minute three."`],
    apart: ["\"I don't put you in a sum, Mira.\"", `"Everybody's in the sum," says Mira. "That's what makes it fair." She gets up, and goes to look at a pump. There's nothing wrong with it.`]
  },
  amara: {
    rule: ["\"Next time I'll ask you.\"", `"You'll ask," says Amara, "and I'll say no, and then there'll be a row, and then you'll do what's right, and I'll know that it was." She counts them off on her fingers. "It isn't a lot to want."`],
    held: ["\"I wanted you alive. It wasn't any cleverer than that.\"", `"Isn't that a terrible thing to say to a person who's cross," says Amara. She puts her forehead against your neck, and neither of you says anything else.`],
    apart: ["\"It was my order. It goes on my page.\"", `"You haven't got a page for this," says Amara. "I looked." She says good night to you, and it's perfectly civil.`]
  },
  sela: {
    rule: ["\"Next time I'll tell you the reason first. You can say if it's good enough.\"", `"It may not be," says Sela. You tell her that you know. "Then you would have to let me go." You know that, too. She looks at you for a long time. "Yes," she says. "That is better."`],
    held: ["\"I was frightened. That was the reason.\"", `Sela turns her whole self round to look at you. "You did not say so," she says. "I thought that it was a calculation." She moves along the bunk until her knee's against yours.`],
    apart: ["\"I'm not going to say sorry for that.\"", `"I did not ask you to," says Sela. She goes to her own bunk. She says good night first. She always does.`]
  },
  vess: {
    rule: ["\"Next time I'll tell you before I decide. You'll be in on it.\"", `"In the room," says Vess. "While it's still a question." While it's still a question. "I've never been in on one," she says. "On Dawnbreak it was only me, and I always knew what I was going to say."`],
    held: ["\"I didn't want to have to read out your name.\"", `"No," says Vess. "No. That's fair. It's horrible." She moves up, so that there's room for you. "I'd have read out yours," she says. "I'd have done it properly. I've never told you how much I'd hate it."`],
    apart: ["\"You're alive. I can live with the rest.\"", `"Can you?" says Vess. "I did. It's all right. You get a lot of reading done." She stays where she is, and after a while you go to bed.`]
  }
};
// The kind answer isn't always in the same place.
const HOME_ORDER = { lena: ["apart", "rule", "held"], mira: ["held", "apart", "rule"], amara: ["rule", "apart", "held"], sela: ["apart", "held", "rule"], vess: ["held", "rule", "apart"] };

function homeEnter(who) {
  if (!isAlive(who) || !HOME[who][state.flags.press]) return "lives_back";
  arcOpen(who);
}
// Whoever went in her place, if they're still here to be talked about like this.
function homeOther() { const key = state.flags.press_for; return key && isAlive(key) ? key : null; }
// Forty of those minutes were yours, if she had the rest of them. If she'd gone in before you, she had done the first eleven.
function pressMinutes(text) {
  if (state.flags.press_held === "shared") return text.replace("It was an hour.", "It was forty minutes.").replace("It was sixty-seven minutes,", "It was forty minutes and forty seconds,").replace("sixty-seven", "forty");
  return state.flags.press_how === "gone" ? text.replace("sixty-seven", "fifty-six") : text;
}
function homeText(who) {
  const f = state.flags, gone = f.press_how === "gone", other = homeOther();
  if (!HOME[who][f.press] || f.press === "spared" && !other) return `Neither of you has said anything about that hour. ${crewFirstName(who)} sits down on the end of the bunk, and looks at the wall.\n\n${who === "sela" ? `"It was to have been me," says Sela. "I am not able to stop knowing it."` : `"It was meant to be me," says ${crewFirstName(who)}. "I can't seem to stop knowing it."`}`;
  let t = pressMinutes(HOME[who][f.press](gone, other && crewFirstName(other), pressWords(other)));
  if (other && arcPartners().includes(other) && !closeCold(other)) t += `\n\n${HOME_BOTH[who](crewFirstName(other))}`;
  return t;
}
function homeChoices(who) {
  const ends = state.flags.press === "spared" && !homeOther() ? HOME_UNSAID[who] : HOME_ENDS[who][state.flags.press];
  if (!ends) return [{ text: "Go on.", next: "lives_back" }];
  return HOME_ORDER[who].map(home_end => ({ text: pressMinutes(ends[home_end][0]), next: "lives_back", flag: { home_end },
    ...{ rule: { trust: { [who]: 6 } }, held: { affinity: { [who]: 6 } }, apart: { affinity: { [who]: -4 } } }[home_end], reply: [{ who, text: pressMinutes(ends[home_end][1]) }] }));
}

// ─── What stays of it. Text only. ───

// close_<name>_late opens with this, when it was left open.
function homeLateLine(who) {
  const f = state.flags;
  if (f.press_who !== who || f.home_end !== "apart" || closeCold(who)) return "";
  return {
    lena: `Neither of you has talked about that hour again. About one time in five, at home, Lena calls you "Commander".`,
    mira: f.press === "sent" ? `There's a line in Mira's log about that hour, and it's still open. She looks at it most nights. She doesn't say what she's looking for.` : `There's something about that hour that Mira hasn't said. Most nights she looks at you as if she were about to. Then she goes and checks a gauge.`,
    amara: `You and Amara have been very polite to each other lately. It doesn't suit either of you.`,
    sela: `You've asked Sela if she's angry. She looked for it, and she said that she could not find any. She has been a little further away since then, by about the width of a hand.`,
    vess: `Vess still reports to you at night. It's all correct. At the end of it she waits for you to say something, and you haven't worked out what.`
  }[who] + `\n\n`;
}
// final_choice, in place of what she'd have said: she hears it first, or she doesn't come over.
function homeLastOrderLine(near) {
  const f = state.flags, who = f.press_who;
  if (!who || !isAlive(who) || closeCold(who) || nearlyAlone() || who === "sela" && f.sun_doctrine === "scrubbed") return "";
  if (f.home_end === "rule") return {
    lena: `You go and tell Lena first. That's the rule. She's counting out tomorrow's pills, and she doesn't stop while you say it. "Right," she says, at the end. "Now go in there and say it again, as if you'd only just thought of it."`,
    mira: f.press === "sent" ? `You go and tell Mira first, to her face. She doesn't look at anything else while you're doing it. "Yes," says Mira. "It's visible." She nods. "Go and tell the others. I've got what I needed."` : `You go and tell Mira first, before it's an order. She asks you two questions, and she writes down both of the answers. "Yes," says Mira. She nods. "Go and tell the others. I've got what I needed."`,
    amara: `You tell Amara first, over the washing-up. She hands you a cup, and you dry it, and you tell her the rest. "Well," says Amara. ${f.press === "sent" ? `She holds out her little finger, all wet. ` : ``}"Go on in to them, so."`,
    sela: `You go to Sela first, and you give her the reason. It takes some time, because she has questions. "I have heard it," says Sela. "You may go and tell them. I will stand where you can see me."`,
    vess: `You go and tell Vess first, in person, with the set switched off. "Vess, this is the Commander," you say, "and this is hard." She leaves the full interval anyway. "Copied," says Vess. "Go ahead."`
  }[who];
  if (f.home_end !== "apart" || !near || near.away || near.who !== who) return "";
  return {
    lena: `Lena's at the back, by the hatch, with her bag on her shoulder. You look for her, and she's looking at somebody's bandage. "Whenever you're ready, Commander," says Lena.`,
    mira: `Mira gives you the sheet with the load figures on it, for every order that you could give. She used to read it to you.`,
    amara: `Amara has kept you a seat. It's a perfectly good one. She has gone and sat in another.`,
    sela: `Sela has gone to stand with the others. She has done that before, so that you'd decide for all of them and not for her. This time you can't tell if that's why.`,
    vess: `Vess isn't in the room. She's on the channel. "Ready to log it, Commander," she says, and she doesn't leave any interval at all.`
  }[who];
}
// What she did about it, when it wasn't her who had that hour.
const HOME_KEPT = {
  lena: { spared: { held: ` She told you not to tell anybody that the reason had worked.`, apart: ` She slept in medbay that night, in case anybody needed her.` },
    self: { held: ` She was late for two bandages that evening, and told them that there had been a complication.`, apart: ` She said that it was only an hour, and packed her bag.` } },
  mira: { spared: { rule: ` After that she checked your working, before it was an order.`, held: ` She worked it out with your name in it, and only got as far as minute three.`, apart: ` She told you that everybody was in the sum.` },
    self: { rule: ` After that you told her before you went in anywhere, and not over the channel.`, held: ` She mended the motor, and it went on turning at the bottom of the bed.`, apart: ` She mended the motor, and went back to work.` } },
  amara: { spared: { rule: ` After that you asked her, and there was a row every time.`, held: ` She was cross until you told her why.` },
    self: { rule: ` After that you told her first, and she promised to bring the towel.`, held: ` She sat with you until the lamps went down, with her hand on your ankle.` } },
  sela: { sent: { held: ` She put your hand on the hatch into it, afterward, and remembered it that way.` }, spared: { rule: ` After that you gave her the reason first.` },
    self: { rule: ` After that you asked her before you took anything of hers, and she said no.`, held: ` She guarded you from the inside, that night.` } },
  vess: { spared: { rule: ` After that she was in the room while it was still a question.`, held: ` She said that she'd have hated to read out your name.`, apart: ` She said that you get a lot of reading done.` },
    self: { rule: ` After that you answered her, every minute.`, held: ` She called you, that night, until it sounded like a different voice.`, apart: ` She logged it, and she stopped listening for anything else.` } }
};
// What Remains: one more sentence. In the past, so that it's true whether or not she lived.
function homeRemainsLine(who) {
  const f = state.flags;
  if (f.press_who !== who || arcOf(who).close_end === "cold") return "";
  const what = { sent: ` You sent her in for an hour, once, and stood outside and listened to it.`, spared: ` You kept her out of the worst hour, once, and sent somebody else.`, self: f.press_held === "shared" ? ` You took the worst hour for yourself, once, and let her have the end of it.` : ` You took the worst hour for yourself, once, and it had been hers.` }[f.press];
  return what + ((HOME_KEPT[who][f.press] || {})[f.home_end] || {
    lena: { rule: ` She heard every order first, after that, and shouted at most of them.`, held: ` She never did get it to add up.`, apart: ` She called it the right order, and turned to the wall.` },
    mira: { rule: ` After that she was told things in person, face visible. It was a cheap part.`, held: ` She kept a gap for it in her log, about as wide as a finger and thumb.`, apart: ` She left the line in her log open.` },
    amara: { rule: ` After that you told her things over the washing-up. It was binding.`, held: ` She didn't put it in her book.`, apart: ` She was perfectly civil about it.` },
    sela: { rule: ` After that you asked her first, and she corrected the wording.`, held: ` She said that it ought to have been said out loud, and then it was.`, apart: ` She said that she was not angry, and she moved a hand's width away.` },
    vess: { rule: ` After that you told her in person, with the set switched off.`, held: ` She logged it as confirmed.`, apart: ` She logged it. There was nothing after it on the page.` }
  }[who][f.home_end] || ` The two of you never got to talk about it.`);
}

const pressImage = () => state.crisisPath === "custody" ? "images/bulkhead.jpg" : "images/corridor_pressure_3.jpg";

// PRE: LIVES_BEATS.press_<who> and home_<who>, who living | WRITES: press, press_who, press_how, press_for, then home_end, by choice | DEATH: none | IMAGE: REUSE, as above
registerScenes({
  press_lena: {
    get image() { return pressImage(); },
    onEnter: () => pressEnter("lena"),
    text: () => pressText("lena"),
    get choices() { return pressChoices("lena"); }
  },
  press_mira: {
    get image() { return pressImage(); },
    onEnter: () => pressEnter("mira"),
    text: () => pressText("mira"),
    get choices() { return pressChoices("mira"); }
  },
  press_amara: {
    get image() { return pressImage(); },
    onEnter: () => pressEnter("amara"),
    text: () => pressText("amara"),
    get choices() { return pressChoices("amara"); }
  },
  press_sela: {
    get image() { return pressImage(); },
    onEnter: () => pressEnter("sela"),
    text: () => pressText("sela"),
    get choices() { return pressChoices("sela"); }
  },
  press_vess: {
    get image() { return pressImage(); },
    onEnter: () => pressEnter("vess"),
    text: () => pressText("vess"),
    get choices() { return pressChoices("vess"); }
  },
  press_in: {
    get image() { return state.crisisPath === "custody" ? "images/press_wheel.jpg" : pressImage(); },
    onEnter: () => { if (state.flags.press !== "self" || !isAlive(state.flags.press_who)) return "lives_back"; },
    text: () => pressInText(),
    get choices() { return pressInChoices(); }
  },
  home_lena: {
    image: "images/lena.jpg",
    onEnter: () => homeEnter("lena"),
    text: () => homeText("lena"),
    get choices() { return homeChoices("lena"); }
  },
  home_mira: {
    image: "images/mira_bunk_lamp.jpg",
    onEnter: () => homeEnter("mira"),
    text: () => homeText("mira"),
    get choices() { return homeChoices("mira"); }
  },
  home_amara: {
    image: "images/amara.jpg",
    onEnter: () => homeEnter("amara"),
    text: () => homeText("amara"),
    get choices() { return homeChoices("amara"); }
  },
  home_sela: {
    image: "images/quiet_sela.jpg",
    onEnter: () => homeEnter("sela"),
    text: () => homeText("sela"),
    get choices() { return homeChoices("sela"); }
  },
  home_vess: {
    image: "images/vess.jpg",
    onEnter: () => homeEnter("vess"),
    text: () => homeText("vess"),
    get choices() { return homeChoices("vess"); }
  }
});
