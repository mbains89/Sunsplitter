// Sunsplitter — scenes-167.js
// SUN-PLANET-YEAR-02: a night of your own, and who has the last word between two houses. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamps_night, lamps_rule
// SPINE: lamps_visit (src/scenes-166.js) → lamps_night → lamps_rule → lamps_sled (src/scenes-168.js).
// PRECONDITIONS: as in src/scenes-166.js.
// STATE WRITES: flags.lamps_night (slow | laugh | sleep, and for nobody's partner: talk | listen | quiet), flags.lamps_rule (lamp | each | you).
// READS: doorPeople (one partner, several, or none), and which house each of them is in. No partner is counted as the only one.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: partners and friends come out of lampsSides, the living.
// IMAGE: REUSE images/berth_door_ajar.jpg and images/faction_split.jpg (people-free). Wanted: one picture for each of the five, in the warm house.
// CHRONOLOGY: day ninety, and day ninety-seven.
// ═════════════════════════════════════════════════════════════════

// near: she lives where you live. far: she's at the other lamp, and you've got the sled until morning.
const NIGHT = {
  lena: {
    near: [`Lena has pulled the blanket over both of your heads, for the warm. She's got a flashlight in there, and nothing on but her socks.`, `Lena: I'm going to listen to your chest. It isn't medical. Hold still, I've only just got comfortable.`],
    far: [`Lena has your helmet off before the hatch has shut. Her nose is cold. The rest of her isn't.`, `Lena: You're late. I've kept one side of that bed warm for an hour, and I'm not a patient woman. I'm barely a patient doctor.`],
    slow: [`You go down the whole length of her, and you leave nothing out. Her hands shake these days. She puts them in your hair, and then they don't. She tells you exactly what to do, and after a while she can't remember the words for it.`, `Lena: That's enough. No, it isn't. I was lying. Come back here.`],
    laugh: [`You ask her where it hurts. She points. You kiss it. She points somewhere else, and keeps a perfectly straight face, until she has run out of places that she can name in front of a colleague.`, `Lena: In twenty years nobody has ever done an examination as badly as that. I want a second opinion. I want it now.`],
    sleep: `Lena: Good. I'm tired, and you've got a warm back. If you tell anybody that I like this part best, I'll deny it in writing.`
  },
  mira: {
    near: [`Mira has taken off her watch. She never does that. She has put it in the tool drawer, and shut the drawer, and now she's undoing your collar as carefully as if it were live.`, `Mira: I've allowed until six. I didn't want to hear it ticking.`],
    far: [`Mira has the sled plugged in and your gloves drying before she looks at you. Then she looks at you, and she goes red from the neck up.`, `Mira: It took you nine hours and ten minutes. I'd worked out what I was going to say, and now I've only got the number.`],
    slow: [`She likes to know where your hands are going, so you tell her, in her ear, a little before they get there. She stops breathing at every one. By the end you've stopped saying it out loud, and she's still one ahead of you.`, `Mira: I lost count. I've never lost count. Do it again, and I'll try to pay attention.`],
    laugh: [`You ask her what the tolerance is on the third button. She tells you. She's telling you about the fourth one when she sees your face, and then she hits you with the pillow, and then she's on top of you, and there aren't any more buttons.`, `Mira: That was not a real question. You let me get as far as the thread size.`],
    sleep: `Mira: Yes. Put your hand here. No, two centimeters up. There. I'll be asleep in four minutes. I've measured it before, with you.`
  },
  amara: {
    near: [`Amara has hung a blanket over the doorway and a wet shirt over the blanket, so that everybody will know. She's sitting on the bed in your other shirt, and it isn't done up.`, `Amara: They've all been told that I've a headache. There's not one of them believes it, and Lord, I don't care.`],
    far: [`Amara walks you backward from the hatch to the bed, in your suit, by the straps. You aren't asked about the journey.`, `Amara: Seven nights, love. I've been counting, and I can't count. Get that thing off, or I'll cut it off.`],
    slow: [`She isn't used to it slow, and she swears at you for it, very softly, in a language that you've only ever heard her use to beans. Her hair's in your mouth. Her heels are in your back. After a time the swearing turns into your name.`, `Amara: Well. They'll have heard that at the other lamp.`],
    laugh: [`You do the voice that she does for the others, the one for a man who has walked on her seedlings. She laughs so hard that she gets hiccups. You find out that there's a thing which cures them, and that it has to be done more than once.`, `Amara: Oh, stop. No, don't stop. Stop the voice. Go on with the other.`],
    sleep: `Amara: Ah, thank God. I'd have gone through with it, love, but I've been up since four. Put your cold feet on me, go on. I'll only roar a small bit.`
  },
  sela: {
    near: [`Sela has lit the small lamp. She says her prayers, and you wait. Then she takes her shirt off over her head, and folds it, and turns round and looks at you as if she had won something.`, `Sela: I have thought about this since breakfast. I did not think about anything else. It was a very bad day for the list.`],
    far: [`Sela has been standing at the hatch since she saw your lamp, and that was two hours ago. She puts both of her hands flat on your face, and keeps them there.`, `Sela: You are real. I have been good for seven days. I would like to stop being good now.`],
    slow: [`She keeps her eyes open. She wants to see your face, and she wants you to see hers, and she won't be hurried, or turned over, or let you put out the lamp. When it comes she holds on to both of your ears, and she looks astonished.`, `Sela: I did not know that I could make that noise. I would like it if nobody spoke to me about it tomorrow.`],
    laugh: [`You find the place under her ribs. She doesn't shout. She goes completely rigid, with great dignity, and then it all breaks at once, and she's fighting you for the blanket, and she's winning, and she has got no clothes on whatever.`, `Sela: That was not fair. I am going to do it to you. I am stronger than I look, and I have been waiting to tell you that.`],
    sleep: `Sela: Yes. I would like to be held, and I would like not to have to ask for anything else. Your hand is very cold. I am not complaining. I am reporting it.`
  },
  vess: {
    near: [`Vess knocks on the inside of the door, because you're in already. Then she gets under the blanket with her clothes on, and things start to come out over the side, one at a time. The last is a sock.`, `Vess: Status: ready. Sorry. I said I wouldn't say that any more. Ready, though.`],
    far: [`Vess has you by the hand before you've got your boots off, and shows you the door, and the step, and the bed. She isn't showing you anything after the bed.`, `Vess: I had a whole tour planned. There's a shelf. You can see it after. You can see it from here, if you lie down.`],
    slow: [`She talks the whole way through. She tells you that it's good, and where, and then that it's still good. Then there's a bit without any words in it at all, and you look up to see if she's all right, and she pulls you down again by the hair.`, `Vess: I lost the channel for a minute. There wasn't anything on it. It was lovely. Is there more?`],
    laugh: [`You ask for a report, from the top. She gives you one. She gets as far as her left knee, in her very best voice, with you checking each item as it comes up, and she never does reach the end of the page.`, `Vess: Log it as incomplete. Log it as, no, don't stop, I'm still reporting!`],
    sleep: `Vess: Can we? Is that allowed, when we've got a whole night? It's my favorite. You breathe, and I breathe, and it doesn't match, and then it does.`
  },
  amara_tomas: {
    near: [`Tomas has warmed the plates, out of habit, and then he has warmed the bed with them. Amara's in it already, with a hand out for each of you.`, `Amara: Would the pair of you ever come on. I've two sides, and there's a draft up both of them.`],
    far: [`They've both come to the hatch. Tomas takes your helmet, and Amara takes the rest, and neither of them asks you about the journey.`, `Tomas: I made supper, and it'll keep. I've thought it over, and I'm nearly sure that it'll keep until morning.`],
    slow: [`There's no hurry, and there are a great many hands. It's a while before you can tell whose is whose, and a while after that before you care. Tomas keeps asking if everybody's comfortable. In the end Amara has to stop his mouth, and she uses yours.`, `Amara: That's the quietest that man has ever been in his life. Write down how we did it.`],
    laugh: [`Somebody's knee goes through the slats. Then you're all three on the floor with the blanket, and Tomas is apologizing to the bed. Nobody gets back into it. It turns out that the floor does very well.`, `Tomas: I only want to say that the supper's still warm. I'm not suggesting anything. I thought you'd both like to know, for afterward.`],
    sleep: `Tomas: I'd like that. We could all just lie here, and somebody could tell me what sort of day they had. I don't mind who. I'd like to drop off in the middle of it.`
  }
};
// The joke, in a bed with more of them in it.
const NIGHT_HEAP = {
  lena: `Lena: That's my ear. That's somebody's knee in my kidney. I've got a medical objection to all of it. Don't stop.`, mira: `Mira: I was working out whose foot it was. I'd narrowed it down. I don't need to know now.`,
  amara: `Amara: It was my foot, love. I'd say sorry, only look where it's got me.`, sela: `Sela: It was my foot. I had decided not to say so. I am saying it now, because I would like everybody to go on.`,
  vess: `Vess: Status: it was my foot. I was going to report it. I got interrupted. Please go on interrupting.`, amara_tomas: `Tomas: I think that it may have been mine. I do apologize. Is everybody comfortable? Oh. I see that you are.`
};
// Who you're with tonight: whoever of them lives where you do, or else the closest of those who don't.
function lampsNightWith() {
  const { mine, theirs } = lampsSides(), loves = doorPartners(), at = key => key === "amara_tomas" ? "amara" : key;
  const near = loves.filter(key => mine.includes(at(key)));
  return near.length ? { who: near, far: false } : { who: loves.filter(key => theirs.includes(at(key))).slice(0, 1), far: true };
}
const lampsLine = line => { const who = Object.keys(crew).find(key => line.startsWith(`${crew[key].first}: `)); return who ? { who, text: line } : line; };

// Nobody: the friend who can't sleep either.
const NIGHT_FRIEND = {
  lena: [`Are you awake? Good. I hate being the only one. I've been lying here doing sums, and I've decided not to finish them.`, `Here's mine. I'm not frightened of dying. I'm frightened of being a nuisance first. There. I've never said that. You may not repeat it.`, `I used to do this with patients. You don't say anything. You just leave the light on. Go to sleep. I'll be here.`],
  elias: [`You're awake. I heard the switch. I do a round at this hour. There isn't a round to do. I do it anyway.`, `I don't know what I'm for, if nothing goes wrong. I've thought about it. I think I might be for sewing.`, `Quiet's good. I'll leave the channel open. If you hear breathing, it's me.`],
  mira: [`I can hear that your set's on. I've been listening to our heater. It's fine. I've been listening to it being fine for two hours.`, `I don't like people being sorry for me, and I think they are. I'd sooner they asked me to mend something. You could tell them that.`, `All right. I'll put the set down next to the heater. It's 58 cycles. It's a good noise. You can have half of it.`],
  tomas: [`I thought that was you. I've got up to see to the dough, and there isn't any dough. I think I just wanted to be up.`, `I still count the plates before I put them out. I count them, and I get it right, and I stand there for a minute, being glad. It's silly, isn't it?`, `I'll just sit here, then. I've got my tea. I'll put the cup down quietly.`],
  amara: [`Is that you, love? Can you not sleep? Nor me. I'm lying here having a row with somebody who isn't even in the room, and I'm losing.`, `I'll tell you something for nothing. I thought that I'd hate it here. I keep waiting for it to start. I've stopped waiting, and that scares me worse.`, `Right so. I'll hum, and you're not to say one word about the tune.`],
  jiro: [`It's ten past three. I saw your light go on. I wasn't watching for it. I was looking in that direction.`, `I've never been any good at this. I have things that I'd like to tell people, and by the time I've got them in order, everybody has gone to bed.`, `I'll read you the stars, then. There's one that's due over the ridge in four minutes. You needn't say anything. Just wait for it.`],
  sela: [`I am awake too. I was talking to God, and then I thought that it might be nice to talk to somebody who would answer.`, `I am not as sure of things as I sound. I thought that you ought to know, because you have sometimes done what I said.`, `Then we will both be quiet. I like that. I will say good night when I hear that you are asleep.`],
  vess: [`Hello? I saw that your channel was open. I check them all. I don't mean to. Six years. It's a habit.`, `I leave my door open at night, and then I get up and I check that everybody's still there. I go round. I count. Don't tell them.`, `All right. Open channel, nobody talking. I used to dream about this, you know. Somebody on the other end. Just there.`]
};
const lampsFriend = () => lampsTheirs().find(yearWill) || lampsTheirs()[0] || ""; // on the radio, so it's somebody in the other house

// Who has the last word, when two houses want two things. What it's about: the calendar. Nobody's life hangs on it, and everybody's furious.
const RULE_HEAD = {
  elias: `We started again at one. Day one is the day after the split. It was voted on. Your date's wrong here.`,
  jiro: `It's day twenty-seven here. I didn't propose it. I did draw the calendar. It's a very good calendar.`,
  amara: `It's day twenty-seven over here, love. We got sick of counting from a crash. It's our floor, and we'll count from it.`,
  mira: `It's day twenty-seven here. I know that makes two dates for one day. I've said that it'll cause an error. They voted.`,
  tomas: `We've begun counting again, from the day that we split up. It seemed a nice thing to do. I do see that it makes birthdays difficult.`,
  lena: `It's day twenty-seven here. I get to be younger. Don't spoil it.`,
  sela: `We have begun the days again. It was my idea. I wanted one thing in this world that did not start with the ship.`,
  vess: `Status: it's day twenty-seven! We've got our own. We voted, and there's a flag. I did the flag.`
};
const RULE_NEAR = {
  elias: `The sled went on the wrong day. Nobody was there to meet it. That's how somebody freezes. Pick one.`,
  jiro: `I can convert it. You take away seventy. It's only that somebody won't, one night, and they'll stand at halfway with nobody there.`,
  amara: `So they've their own day now, and next they'll have their own king. I want it said that I'm raging, and that it's a lovely flag.`,
  mira: `I keep two columns. They don't add up. I've wasted eleven minutes today on what day it is.`,
  tomas: `I do feel that we ought to have the same Sunday. I don't mind whose it is. I only want to know when to put the good cloth on.`,
  lena: `I've got pills that are every third day. Somebody over there is going to take two lots, and ring me up. Sort it out.`,
  sela: `They did not ask us. I think that I would have said yes. I am angry because I did not get to say it.`,
  vess: `I've got an entry in the log that says it's tomorrow, over there. I don't like it. It makes me feel like I'm late.`
};
const RULE_LAMP = {
  elias: `One each. Long for yes, short for no. I can count that.`, jiro: `I can see that it'll take all night, sometimes. I don't mind. I'm up.`, amara: `Long for yes, and short for no. And what'll I do for over my dead body?`,
  mira: `It's slow, and nobody can shout. I like it. I'd have put in a check digit.`, tomas: `I think that's fair. I'd like it if we could wave as well, afterward.`, lena: `Fine. If it's bleeding, I'm not waiting for the lamp.`,
  sela: `Then each of us has one light, and they are all the same size. I would like to vote for that, please.`, vess: `I know all the lamp codes! I've known them since I was six. I never had anybody to send one to.`
};
const RULE_YES = {
  elias: `All right. You had it on the way here. I'd sooner it was somebody, and quick. Until the winter's over.`, jiro: `I'll note it. I'd have minded if you hadn't asked first. You did ask. I've noted that as well.`, amara: `You've some neck, love. Go on, then, till the winter's out. But you'll ask us first, and you'll ask nicely.`,
  mira: `I'd accept that. You've been right more than you've been wrong. I keep a tally. I'd tell you the figure, but you'd get pleased with yourself.`, tomas: `I think that we could live with that. You will come and eat here, though, and not just ring us up and tell us.`, lena: `Until somebody's ill. Then it's me. Write that down, and we've got a deal.`,
  sela: `I will agree, until the winter is over. I want it known that I could have said no. That is why it is worth something.`, vess: `Received. I don't mind. It's nice to know who to ask. We're keeping the flag, though.`
};
const RULE_NO = {
  elias: `No. Not here. You can have a say. You can't have the last one.`, jiro: `No, I'm afraid. We did vote on it, in case you asked. I'd hoped that you wouldn't.`, amara: `No, Commander. That's all done with. You can have a chair and a cup of tea, the same as anybody.`,
  mira: `No. I know that it'd be quicker. Things that are quicker are how we got a hole in the lower ring.`, tomas: `I'm very sorry, Commander. I don't believe we could. I do hope that you'll still come on Sunday.`, lena: `No. And you look terrible. Those are two separate things.`,
  sela: `No. We have only just learned how to do this. I do not want to forget it again.`, vess: `No, thank you. I'm shaking a bit, but no. We don't do that one here.`
};
// Whether they'd let you: only from a crew that has let you go on deciding, and if whoever speaks for them isn't wary of you.
const ruleGranted = () => state.flags.year_lead === "you" && yearWill(lampsHead(2));
// What the houses live by after that (src/scenes-170.js): lamp | each | you. Asked for and refused is kept as each.
function lampsRule() { return state.flags.lamps_rule || "each"; }

registerScenes({

  // PRE: lamps_visit | WRITES: lamps_night, by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  lamps_night: {
    image: "images/berth_door_ajar.jpg",
    text: () => {
      const { who, far } = lampsNightWith(), heater = { them: `There's one heater in the house, and it's in the other room.`, us: `Somebody has turned the heater toward your door, and gone away on tiptoe.`, share: `It isn't your week for the heater.` }[state.flags.lamps_heater] || ``;
      if (!who.length) {
        const friend = lampsFriend();
        return [`Day ninety. You can't sleep. ${heater} You lie and look at the place where the ceiling is. After a while you reach out and switch on the radio, only to hear it hum.`,
          friend ? `${crewFirstName(friend)}: ${NIGHT_FRIEND[friend][0]}` : ``,
          `It's the middle of the night. There isn't an alarm, and nobody wants anything. What do you do?`].filter(Boolean).join("\n\n");
      }
      if (who.length > 1) {
        const rest = doorPeople().filter(key => lampsTheirs().includes(key));
        return [`Day ninety. ${heater} There's one bed, and you're in it with ${whatRemainsJoinNames(doorPeople().filter(key => lampsMine().includes(key)))}, and it's the warmest place for nine kilometers.${rest.length ? ` ${whatRemainsJoinNames(rest)} said good night on the radio, and then said something else. You haven't repeated it.` : ``}`,
          ...who.slice(0, 2).map(key => key === "mira" ? `Mira: I've put my watch in a drawer. I've allowed until six.` : key === "amara_tomas" ? `Amara: Would the lot of you ever come on. I've two sides, and there's a draft up both of them.` : NIGHT[key].near[1]), `Somebody has put out the lamp. What do you do?`].join("\n\n");
      }
      const her = NIGHT[who[0]];
      return [far ? `Day ninety. It's your turn with the sled, and you haven't got anything to carry. You've told everybody that you want to see how the runners are doing. Somebody came on the other end of the rope, because of the rule, and has gone off to look for a biscuit.` : `Day ninety. ${heater} The others have gone to bed early, all of them, and made a good deal of noise about it.`,
        ...(far ? her.far : her.near), `You've got until morning. What do you do?`].join("\n\n");
    },
    get choices() {
      const { who } = lampsNightWith(), go = (key, text, reply, near) => ({ text, next: "lamps_rule", flag: { lamps_night: key }, ...(near ? { affinity: Object.fromEntries([near].flat().map(k => [k, 2])) } : {}), reply: reply.map(lampsLine) });
      if (!who.length) {
        const friend = lampsFriend(), name = friend ? crewFirstName(friend) : "somebody", says = friend ? NIGHT_FRIEND[friend] : ["", "", ""];
        return [
          go("talk", "Say what you're afraid of. You never have.", [`You say it to the ceiling. It takes a while, and it comes out in the wrong order. Nobody tells you that it's all right.`, `${name}: ${says[1]}`, `It's getting on for morning when one of you says good night.`], friend),
          go("listen", `Ask ${name} to tell you something. Anything.`, [`${name}: ${says[1]}`, `You don't try to mend it. You say that you heard. There's a long breath at the other end, and then a laugh.`], friend),
          go("quiet", "Say nothing. Leave the radio on.", [`${name}: ${says[2]}`, `You sleep for nine hours. In the morning it's still on, and so is the other one.`], friend)
        ];
      }
      const people = who.flatMap(key => key === "amara_tomas" ? ["amara", "tomas"] : [key]), one = who.length === 1 && who[0] !== "amara_tomas";
      if (who.length > 1) {
        const [a, b] = who;
        return [
          go("slow", "Take your time. Nobody's going to call.", [`It's dark, and everybody's hands are cold, and then nobody's are. You learn who's where by the breathing. Somebody has your mouth, and somebody has the rest of you, and they seem to have discussed it.`, NIGHT[a].slow[1], NIGHT[b].slow[1]], people),
          go("laugh", "Ask who's got their foot in your ear.", [`There are two confessions, and neither of them is true. Then somebody starts on the ticklish one, and the whole bed is in it. The blanket goes, and then the rest goes. Nobody's laughing after that. Somebody has hold of both your wrists.`, NIGHT_HEAP[a]], people),
          go("sleep", "Only sleep. In a heap.", [NIGHT[a].sleep, NIGHT[b].sleep, `Nobody can move. Nobody would like to. You're the last one awake, and you lie there and count them.`], people)
        ];
      }
      const her = NIGHT[who[0]], them = one ? "her" : "them";
      return [
        go("slow", "Take your time. Nobody's going to call.", her.slow, people),
        go("laugh", `Make ${them} laugh first. You know how.`, her.laugh, people),
        go("sleep", `Only sleep. Hold on to ${them}.`, [her.sleep, `It's the best night's sleep that you've had since the landing. You wake up once, and there's an arm over you, and it's heavy, and you go back.`], people)
      ];
    }
  },

  // PRE: lamps_night | WRITES: lamps_rule, by choice | DEATH: none | IMAGE: REUSE images/faction_split.jpg (people-free)
  lamps_rule: {
    image: "images/faction_split.jpg",
    text: () => {
      const head = lampsHead(2), near = lampsNear(1);
      return [
        `Day ninety-seven. Yesterday the bread went over to ${lampsThere()} on the sled, and the two who took it stood outside for two hours. Nobody had been expecting them. When the hatch opened, neither of them could feel their hands.`,
        `It was the wrong day. They've started the calendar again over there, from when the two houses split.`,
        head ? `${crewFirstName(head)}: ${RULE_HEAD[head]}` : ``,
        near ? `${crewFirstName(near)}: ${RULE_NEAR[near]}` : ``,
        `The two houses have been at it over the radio for an hour. There'll be a worse question than this one, sooner or later, and there'll be two answers to it.`,
        `So who has the last word, when the houses don't agree?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const head = lampsHead(2), near = lampsNear(1), ok = ruleGranted(), go = (key, text, reply, more = {}) => ({ text, next: "lamps_sled", flag: { lamps_rule: key }, ...more, reply });
      return [
        go("lamp", "Everybody votes, by lamp, one light each.", [...lampsSay(head, RULE_LAMP[head]), `So you vote on it. Lamps go up on both sides of the ice, one at a time, and somebody at each end counts. It's day ninety-seven. Over there somebody takes the new calendar down, and keeps it.`], head ? { affinity: { [head]: 1 } } : {}),
        go("each", "Nobody. Each house decides for itself.", [`So there are two calendars. Somebody draws up a card, with both of them on it, and hangs it on the sled. You only have to agree about things that go on the sled.`, ...lampsSay(near, { elias: `That works until it doesn't. Then it'll be at night.`, jiro: `I've made the card in two colors. Ours is the blue.`, amara: `So we're neighbors now. Grand. I've always wanted somebody to talk about over a fence.`, mira: `Fine. I'll want it in writing who owns the sled.`,
          tomas: `I suppose that it's only like having family in the next village. I'll still send the bread.`, lena: `Good. I never did like meetings.`, sela: `It is peaceful. I do not think that it is the same thing as agreeing.`, vess: `So they're a different place. I've never been from a place before. Hello from here!` }[near])]),
        go(ok ? "you" : "each", "You. Somebody has to be able to end it.", ok ? [`You can hear them talking it over, with a hand on the microphone. It takes a long time.`, ...lampsSay(head, RULE_YES[head]), `You say that it's day ninety-seven. Both of the houses change the slate. It's very quiet on the radio.`]
          : [`You can hear them talking it over, with a hand on the microphone. It doesn't take long.`, ...lampsSay(head, RULE_NO[head]), `So each house keeps its own. You find that you've picked up the chalk. You put it down.`])
      ];
    }
  }
});
