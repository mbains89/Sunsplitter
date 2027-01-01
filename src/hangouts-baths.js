// Sunsplitter — hangouts-baths.js
// SUN-BATHS-ROMANCE-01: an evening in the baths with each partner, once they've been opened (src/scenes-121.js).
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: bath_lena, bath_mira, bath_amara, bath_sela, bath_vess, baths_slow
// SPINE: none. It's on her own page in free time (HANGOUTS, src/free-time.js), at either stop of the corridor. Each partner has one evening a run.
//   bath_<name> is a short talk with three answers: baths_hour (src/scenes-123.js, word for word as it was), baths_slow, or an hour that is only
//   company. All of them leave by lives_back.
// LENGTH: each evening is one of the corridor's hours (hangoutsDone). Once those are spent, what's left is the light in the baths (baths_evening).
// PRECONDITIONS: the baths open; a romance recorded this run, its partner living and not dying, and no promise broken to her (bunksPartners).
// STATE WRITES: bath_<name> ("showers" | "slow" | "talk"), bath_with (whose private hour it is); affinity and trust; one private memory.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: the partner is the only cast. Another partner is named only if she is living (closeOthers).
// CONSENT: everyone aboard is an adult. She has asked you here, and every button says what it leads to. Three taps is stop.
// SHAPE: a spoken paragraph is `Name: words`, with no quotation marks (SUN-CONVERSATION-SCENES-01). The private hour is prose, like the others.
// IMAGE: REUSE images/room_baths.jpg (people-free). Wanted: a picture for each talk (project memory, art-analysis).
// ═════════════════════════════════════════════════════════════════

const bathsWaiting = who => roomsOn() && roomFixed("baths") && bunksPartners().includes(who) && !homeWaits(who) && !state.flags[`bath_${who}`] && state.flags.baths_night !== who;
const bathsVisits = () => CLOSE_PARTNERS.filter(who => state.flags[`bath_${who}`]).length;
// Whether somebody has it on her page now (hangoutDoors, src/free-time.js). Without that, the light in the baths is there for everybody.
const bathsOnAPage = () => spinePaced() && !spineQuiet(state.crisisPath == null ? SPINE_HOURS : SPINE_HOURS_ALL) && CLOSE_PARTNERS.some(bathsWaiting);
for (const who of CLOSE_PARTNERS) HANGOUTS[`bath_${who}`] = { who, title: "Meet in the baths", text: `Meet ${crew[who].first} in the baths. You'll have them to yourselves.`, open: () => bathsWaiting(who) };

// How the two of you stand: a quarrel that hasn't been made up, somebody else who's with you too, or neither.
function bathsMood(who, { plain, sore, shared }) {
  const arc = arcOf(who), other = closeOthers(who).find(key => !closeCold(key));
  if (arc.quarrel && !arc.mend) return sore;
  return other ? shared(crew[other].first) : plain;
}
function bathsLock() { return state.flags.room_baths === "reserve" && !state.flags.baths_night && !bathsVisits() ? `You had this door locked. The key's off its hook.\n\n` : ""; }
// Two answers go on to a private hour, and one is company.
function bathsAnswers(who, { slow, showers, talk }) {
  const go = (how, next, [text, reply, memory], more) => ({ text, next, flag: { [`bath_${who}`]: how, ...(how === "talk" ? {} : { bath_with: who }) }, effects: { cohesion: 1 }, ...more, ...(memory ? { remember: memory } : {}), ...(reply ? { reply: [{ who, text: reply }] } : {}) });
  return [
    go("slow", "baths_slow", slow, { tag: "private", affinity: { [who]: 4 } }),
    go("showers", "baths_hour", showers, { tag: "private", affinity: { [who]: 4 } }),
    go("talk", "lives_back", talk, { trust: { [who]: 6 } })
  ];
}
const bathsEnter = who => { if (!isAlive(who)) return "lives_back"; };

// What Remains: one sentence. The private hours leave a memory of their own, and so does an evening that's only company.
function bathRemainsLine(who) {
  return {
    lena: { slow: ` You washed her hair once, in the baths, and for a whole hour she did nothing about anybody.`, talk: ` She once went to sleep on your shoulder in the baths. She always denied it.` },
    mira: { slow: ` In the baths she weighed four kilos, and between you you got most of the water out onto the floor.`, talk: ` You held the torch for her in the baths for an hour, and never asked her when it would be finished.` },
    amara: { slow: ` She got the worst of the knots out of your back once, with oil that was meant for the beans.`, talk: ` You let her have the first of the water. Nobody ever had.` },
    sela: { slow: ` She beat you over one length of the baths. She had started on two.`, talk: ` She taught you how to breathe. She said that you held it too long, and not only in the water.` },
    vess: { slow: ` She once said nothing for most of an hour, in the dark, and she knew that you were there.`, talk: ` She told you the whole of one day once, from six in the morning, and you didn't interrupt.` }
  }[who][state.flags[`bath_${who}`]] || "";
}

const BATHS_SLOW = {
  lena: () => `You sit on the second step, where the hot pipe comes in, with the water up to your ribs. Lena sits down in front of you and leans back against your chest.

"What do I do?" she says.

Nothing, you tell her. That's the treatment.

She's dreadful at it. You wet her hair, and she tells you that you've missed a bit. You wash it with both hands, slowly, right down to the neck, and halfway through a sentence about shampoo she stops. Her head gets heavy. Her ears go under. "I can't hear the bell," says Lena, much too loudly. Then, a while later, in quite a different voice, "I can't hear the bell."

You let the soap go where it likes, and your hands go after it, over her breasts, and down her stomach, and between her knees, which she has opened without seeming to notice. She has got hold of both your legs, and she's only breathing. You keep it slow. She starts to tell you how, and she forgets what it was. You can feel it come up through her a little at a time, until she lifts right up out of the water against your hand, and stays there, shaking, with her mouth open and no opinion about anything.

Then she turns round. She gets a knee down on either side of you, and she takes you into her, with her wet hair all over both your faces. "You can't expect me to do nothing twice," says Lena. She has her hands on your shoulders and her forehead against yours, and she isn't in any hurry either. The water goes up and down the steps. When you can't hold out any longer she says, "Good," into your mouth, and she holds on to you through all of it.

She stays where she is for a long time.

"I'd like that written up," says Lena. "One hour. The patient did as she was told." She thinks about it. "Nearly."`,
  mira: () => {
    const back = state.flags.custody_answer === "steam" ? "Fourteen" : "Eight"; // a wave is slower in shallow water
    return `"Kneel down," says Mira. "It comes out better." You're in up to your chest. She puts her arms round your neck and takes her feet off the bottom, and there's nothing to her at all.

"Four kilos," says Mira. "I told you."

She has nothing on, and neither have you, and she has got her legs round your waist. You kiss her. Each time that either of you moves, a small wave goes off down the bath. You wouldn't have noticed. She's watching it over your shoulder, with her chin on your neck, all the way to the painted beach and all the way back.

"${back} seconds," she says. "If we went with it, and not against it, it would build."

So that's what you do. You go into her slowly, with your hands on her hips, and then you wait, both of you, holding your breath, until it comes back and lifts her, and then you move. It's maddening. It's ${back.toLowerCase()} seconds of nothing, and then it's everything. She counts the first few. She gets as far as the last number, against your mouth, and then there's the wave, and a noise that isn't a number. By the tenth it's coming over the side.

After that nobody could wait for it. She holds your face in both hands, and looks at you as though you were the one gauge on the ship that she trusted, and she drives against you, hard, with the water breaking over her shoulders. "Oh," says Mira. "There it is." You go with her. A good part of the bath gets up over the edge and runs away down the drains.

It takes a long time to go flat again. She watches it do it, with her head on your shoulder.

"I was right about the ${back.toLowerCase()} seconds," says Mira. "I'd meant to write down the rest."`;
  },
  amara: () => `She makes you lie on your front on the hot towels, over the place where the pipes go under the floor, and she kneels across the backs of your legs. The oil's cold. She laughs when you jump.

"God, the state of you," says Amara. "You've the whole ship in there." She has strong thumbs. She goes up one side of your spine and down the other, and she tells you what each knot is. That one's the vault. That one's the four o'clock alarm. There's one under your shoulder blade that has been there since the launch, and she leans on it with her elbow until it gives, and you say a word that she hasn't heard from you before.

At some point she has taken her clothes off. You only find out because she lies down along your back, all of her, warm and slippery, with her mouth behind your ear. "That isn't for the back," says Amara. "I just wanted to."

Then it's her turn, and you do it the way that she did, with your thumbs, and plenty of oil. She groans like a gate. You do her shoulders, and the small of her back, and the backs of her thighs. You come up a little higher each time, and each time she's a little later with the joke. When your hand gets to where it has been going, she hasn't got one ready. "There," says Amara, into the towel. "Stay there. Stay there, love." You stay there. She gets a fistful of towel in each hand, and pushes back against you, and tells the floor all about it.

By then you're both so slippery that neither of you can get a grip. She turns over and pulls you down, and into her, with her heels sliding off the backs of your legs, and she's laughing so hard that you can feel it from the inside. Then, quite suddenly, it isn't funny. She puts your face into her neck, and holds it there with both arms, and you finish it like that, close, and nearly without moving, except that the two of you have slid about a meter across the tiles.

You lie there and get your breath. It smells of supper.

"That oil was for the beans," says Amara. "I'll tell them that it went to a good home."`,
  sela: () => `"I shall count to three," says Sela. She goes on two.

You don't catch her. She swims as she does everything, very straight, and as if somebody had asked her a question. When you come up she has one hand flat on the painted sand, and her shift's stuck to her, and she's breathing hard. You've never seen anybody so pleased.

"I won," says Sela. You tell her that she went on two. She thinks about saying something else. She's no good at it, and she knows. "I did," she says. "I have still won."

What she'd like first is for you to stand against the wall. She takes the wet shift off over her head, and she puts your arms out along the edge, and she tells you to leave them there. Then she kisses you as if there were a prize for that as well. She has thought about what comes next. She tells you, in order, and quite gravely. She'd like your mouth.

So you lift her up onto the side. She sits there with her hands behind her on the tiles, and her knees apart, and the water running off her, and she looks down at you, and tells you when it's right. "There," says Sela. "That is correct. Please do not be clever." You aren't clever. You go on doing the same thing, for as long as she wants it, and she doesn't look away once, until her whole body pulls tight, and she puts both hands in your hair and keeps you there until she's had all of it.

Then she comes down off the edge into your arms, and takes you into her, and she moves on you as she swam, long and steady, with her breath in your ear. "Now you may do as you like," says Sela. You do. She holds on to the pipe over your head with one hand, and to you with the other, and she says your name, and she doesn't mind who hears it.

Later you sit on the steps, with one towel round the both of you.

"You may ask for another race," says Sela. "You will lose that as well. I shall go on one."`,
  vess: () => `You turn off the last lamp. After that there's the water, and the dark, and her.

You've agreed on it. There won't be any words. One tap is more of that. Two is something else. Three is stop. They were her idea, and she knows them backward.

You can hear how hard she finds it. She breathes in to say something, and she lets it out again. Then her hands come up out of the water and go over your face, all of it, like somebody reading a label in a power cut. You do the same to her. Her eyes are shut, although it wouldn't make any difference. When she kisses you it goes on for a long while, because there's nobody to say what it's like.

You sit on the steps, and she sits astride you, with the water round her waist. You learn her by taps. There's one when you kiss her neck. There's one for her shoulder. When you get your mouth to her breast there are a whole row of them, one after another, in case you hadn't heard. Then there are two, and she takes hold of your hand, and puts it where she would rather have it. She moves against it. You can feel her shaking, and some of it is that she's dying to tell somebody.

When she takes you into her she stops dead, and so do you. You can hear the drips coming off her elbows. Then there's one tap, right in the middle of your back.

You lose count after that. She has both hands spread out on you, and it isn't a code any more. She's holding on, and moving, hard, and there's water going everywhere, and she gets through very nearly the whole of it. Right at the end she says "Oh!" It goes all round the room, off the tiles, and the pipes, and the painted sea, and it comes back to her.

"I broke it," says Vess, in the dark. You tell her that it still counts. Half a beat. "There was somebody there, though," she says. "The whole time. I didn't have to check."`
};

registerScenes({

  // ─── Lena: off duty ───
  // PRE: bathsWaiting("lena") | WRITES: bath_lena by choice | DEATH: none | IMAGE: REUSE images/room_baths.jpg (people-free)
  bath_lena: {
    image: "images/room_baths.jpg",
    onEnter: () => bathsEnter("lena"),
    text: () => `${bathsLock()}Lena is sitting on the edge in her white coat, with her feet in the water. She has bolted the door.

Lena: ${bathsMood("lena", {
      plain: nearlyAlone() ? `There's nobody left to walk in on us. I bolted it anyway. It felt more like the real thing.` : `I've told everybody that the drains are infectious. We've got two hours.`,
      sore: `I'm still cross with you. I thought that I'd be cross somewhere warm.`,
      shared: other => `${other} knows that you're here. I told her myself, so that I couldn't feel clever about it.`
    })}

She looks at her hands, and then at you.

Lena: I'd like to be looked after. I'm no good at it. Be quick, before I change my mind.`,
    get choices() { return bathsAnswers("lena", {
      slow: ["Wash her hair. She isn't allowed to help."],
      showers: ["Send her to the hot shower. Then go in after her.", `Lena: That's the first sensible order you've given.\n\nHer coat is on the tiles before she gets there. You give her five minutes.`],
      talk: ["Sit down and hold her.", `She puts her head on your shoulder.\n\nLena: If I go to sleep, I'll deny it.\n\nShe's gone before she gets to the end of it. Your arm goes dead. You don't move it for two hours.`, "Lena went to sleep on your shoulder in the baths. She denies it."]
    }); }
  },

  // ─── Mira: four kilos ───
  // PRE: bathsWaiting("mira") | WRITES: bath_mira by choice | DEATH: none | IMAGE: REUSE images/room_baths.jpg (people-free)
  bath_mira: {
    image: "images/room_baths.jpg",
    onEnter: () => bathsEnter("mira"),
    text: () => `${bathsLock()}Mira is lying on the tiles in her vest, with her ear against a shower pipe.

Mira: ${bathsMood("mira", {
      plain: `It ought to be four times this. Somebody put in the wrong washer. It's been annoying me all week.`,
      sore: `I'm still angry. I brought a wrench, to have something to do with it.`,
      shared: other => `${other} said that you'd like it here. I've thanked her. That was right, I think.`
    })}

She sits up. There's rust on her cheek.

Mira: I can mend this one in ten minutes. Or there's the water. I'd weigh four kilos in there. I'd like to see what that does.`,
    get choices() { return bathsAnswers("mira", {
      slow: ["Get in the water with her. See what it does."],
      showers: ["\"Mend it. I'll come back.\" Join her under it.", `You walk once round the deck. When you get back the wrench is on the floor, and her clothes are next to it, folded.`],
      talk: ["Hold the torch for her.", `There are eleven showers. It takes an hour.\n\nMira: You didn't ask me when it would be finished.\n\nShe leans on you, the way she'd lean on a wall that she had checked, and she stays there.`, "You held the torch while Mira mended eleven showers."]
    }); }
  },

  // ─── Amara: bath night ───
  // PRE: bathsWaiting("amara") | WRITES: bath_amara by choice | DEATH: none | IMAGE: REUSE images/room_baths.jpg (people-free)
  bath_amara: {
    image: "images/room_baths.jpg",
    onEnter: () => bathsEnter("amara"),
    text: () => `${bathsLock()}Amara has hung towels on all the hot pipes. She's barefoot, with her sleeves rolled up and a bottle of bean oil in her hand.

Amara: ${bathsMood("amara", {
      plain: `Bath night, love. At home we all had the one water. I was always last in.`,
      sore: `You're not forgiven, Commander. But your back's in a state, and that's a separate matter.`,
      shared: other => `${other} asked could she come. Not tonight, I said. Tonight's mine.`
    })}

She shakes the bottle at you.

Amara: So. I can see to that back of yours. Or you can get in there and see to me.`,
    get choices() { return bathsAnswers("amara", {
      slow: ["Lie down. Let her see to your back."],
      showers: ["Get in the water with her.", `She goes down the steps one at a time, with both hands on the rail. Halfway down, she turns out the lamp, so that you won't see her face.`],
      talk: ["\"You go first. All the water's yours.\"", `Amara: First? Me?\n\nShe lies on the steps with her eyes shut for an hour, up to her chin in clean water, and you mind the door.\n\nAmara: I could get used to you, love.`, "You let Amara have the first of the water."]
    }); }
  },

  // ─── Sela: one length ───
  // PRE: bathsWaiting("sela") | WRITES: bath_sela by choice | DEATH: none | IMAGE: REUSE images/room_baths.jpg (people-free)
  bath_sela: {
    image: "images/room_baths.jpg",
    onEnter: () => bathsEnter("sela"),
    text: () => `${bathsLock()}Sela is standing at the end of the bath in her shift, with her toes over the edge.

Sela: ${bathsMood("sela", {
      plain: `I have been practicing in the mornings, while you were asleep. Nobody ever taught me to race.`,
      sore: `I have not finished being angry with you. I would like to beat you at something first.`,
      shared: other => `I told ${other} that I would be here with you. She said good. I believe that she meant it.`
    })}

She doesn't take her eyes off the far wall.

Sela: One length. Whoever wins may ask for anything. The other may say no, but I do not think that you will.`,
    get choices() { return bathsAnswers("sela", {
      slow: ["Race her. The winner may ask for anything."],
      showers: ["\"Show me the beach first.\" Follow her there.", `Sela: Then we need my lamp. I will carry it. You may carry the towels.\n\nShe walks on ahead of you, round the edge, leaving a row of wet feet.`],
      talk: ["\"Teach me how you breathe.\"", `She puts one hand on your back and one on your stomach, and she tells you when. You swallow a good deal of water.\n\nSela: You hold it for too long. I think that you do that everywhere.`, "Sela taught you how to breathe, in the baths."]
    }); }
  },

  // ─── Vess: saying nothing ───
  // PRE: bathsWaiting("vess") | WRITES: bath_vess by choice | DEATH: none | IMAGE: REUSE images/room_baths.jpg (people-free)
  bath_vess: {
    image: "images/room_baths.jpg",
    onEnter: () => bathsEnter("vess"),
    text: () => `${bathsLock()}Vess is on the top step in a blanket. All the lamps are off but one.

Vess: ${bathsMood("vess", {
      plain: nearlyAlone() ? `Status. Door locked. There's nobody to lock it against. I've checked it twice.` : `Status. Door locked. Nobody else on the list until six. I've checked it twice.`,
      sore: `Status. Still upset with you. Came anyway. I'd like both of those in the log.`,
      shared: other => `Status. Door locked. ${other} says hello. I don't think that I was meant to pass that on.`
    })}

Vess: I talk all the time. It's how I know that I'm there. I'd like to try being with you and not saying anything. Or we could turn on all the showers.`,
    get choices() { return bathsAnswers("vess", {
      slow: ["Turn off the lamp. Don't say a word."],
      showers: ["Turn on all the showers. Get in with her.", `Vess: All eleven?\n\nShe has gone before you've finished nodding. You can hear them come on, one after another, down both sides.`],
      talk: ["\"Tell me about your day. All of it.\"", `She starts at six in the morning. There's a pump in it, and half a biscuit. You don't get out until your fingers have gone white.\n\nVess: End of report.\n\nHalf a beat.\n\nVess: Nobody's ever had the whole thing before.`, "Vess told you the whole of her day, from six in the morning."]
    }); }
  },

  // The other private hour, in the water or beside it.
  // PRE: bath_<name>, its partner living | WRITES: one private memory | DEATH: none | IMAGE: Mira in the pool or the empty room
  baths_slow: {
    get image() { return bathsWith() === "mira" && isAlive("mira") ? "images/mira_baths_slow.jpg" : "images/room_baths.jpg"; },
    onEnter: () => {
      const who = bathsWith();
      if (!BATHS_SLOW[who] || !isAlive(who)) return "lives_back";
      remember(`Spent a night with ${crew[who].first} in the baths, and never got as far as the showers.`);
    },
    text: () => BATHS_SLOW[bathsWith()] && isAlive(bathsWith()) ? BATHS_SLOW[bathsWith()]() : `The lamps are out. The water has gone flat again.`,
    get choices() { return [
      { text: "Find her a dry towel. Walk her home.", next: "lives_back",
        reply: [`You leave two sets of wet footprints, all the way along the corridor. In the morning they've dried, and nobody mentions them.`] },
      { text: "Stay until the lamps come up.", next: "lives_back",
        reply: [`The pipes tick. Neither of you says much. The ship's morning comes on at six, one lamp at a time, and she's still there.`] },
      ...leadOffer("baths_slow")
    ]; }
  }
});
