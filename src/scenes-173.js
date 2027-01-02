// Sunsplitter — scenes-173.js
// SUN-PLANET-YEAR-03: hot water, a door with a noise behind it, and the end of the long cold. NOT FOR LANDING. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: long_night, long_door, long_page
// SPINE: long_half (src/scenes-172.js) → long_night → long_door (when a child is due) → long_page → chair_hands (src/scenes-174.js).
// PRECONDITIONS: as in src/scenes-171.js.
// STATE WRITES: flags.long_night (wash | her | stay, and for nobody's partner: short | talk | even, and for whoever lost one: towel | wear | water), flags.long_child (in | wait | tell).
// READS: doorPartners (one partner, several, or none). No partner is counted as the only one. childWho (src/scenes-133.js).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: partners, friends and whoever comes out of the door are the living. A partner who died is a towel on a hook.
// IMAGE: REUSE images/berth_door_ajar.jpg, images/medbay_dim_empty.jpg and images/ending_landfall_ice.jpg (people-free).
// CANON: the child is born, and is well (Manraj, board q217, 2027-01-02). What it is, what it's called, and whose it is when Amara is with two people, aren't said.
// CHRONOLOGY: days one hundred and sixty-three, sixty-eight, and two hundred. She could feel it kick on day thirty-five, so it's due about now.
// ═════════════════════════════════════════════════════════════════

const BATH = {
  lena: {
    open: [`Lena's in it already. She says that she's testing it. There's a good deal of steam, and there are two knees, and there's a hand that comes out and takes hold of your belt.`, `Lena: I've been cold since the twenty-eighth of last something. Get in. You smell like a boot, and I've decided that I don't mind.`],
    get wash() { return [`You do her back first, and her neck, and then you do the rest, and there isn't any hurry. ${childWho() === "lena" ? "She's thin everywhere but in the one place. You count her ribs" : "She's thin. You can count her, and you do"}, out loud, with your mouth. At seven she stops you being able to count.`, `Lena: That isn't where the soap goes. No. Leave it there. I'm the doctor, and I'm telling you to leave it there.`]; },
    her: [`She washes you as if you'd come in on a stretcher, quick and thorough and everywhere. Then she gets to a place where she slows down. She looks you straight in the face while she does it, and she doesn't smile until you can't help yourself.`, `Lena: There. Pulse of a hundred and sixty. You'll live. I'm very good at my job.`],
    stay: `Lena: My hands have stopped shaking. Feel. That's three whole minutes. Don't say anything nice about it, or they'll start again.`
  },
  mira: {
    open: [`Mira built it. It's forty-one degrees, and she has put a mark on the side for how full it gets with one person in it. There's a second mark, higher up. She goes red when you find it.`, `Mira: I worked it out for two. It was only a calculation. Are you getting in?`],
    wash: [`There's grease in every line of her hands, and you do them a finger at a time. By the fourth finger she has stopped telling you which solvent to use. By the time that you've got to her shoulders she has hold of the edge of the tub, and the water's going over the second mark.`, `Mira: I left nine millimeters for movement. It wasn't enough. I don't care. I'll mop.`],
    her: [`She starts at your ankles and works up, and doesn't miss anything. She's frowning. When she finds something that makes you catch your breath, she does it again, to see if it's repeatable. It's repeatable.`, `Mira: That's four times out of four. I think we can call that a result.`],
    stay: `Mira: It loses a degree every nine minutes. I could put another pan in. I'd have to get up. I'd rather be cold.`
  },
  amara: {
    open: [`Amara has hung a blanket over the door, and put your clothes out on the other side of it. You hadn't taken them off yet. That's seen to. She's pink to the shoulders, and her hair's down, and she's singing.`, `Amara: Three weeks I've been in the one shirt, love. I burned it. I'd burn yours, only I've seen you in the other one. Get in here.`],
    wash: [`You do her hair, and it takes three pans. She leans back on you, and she talks the whole time, and then you put the pan down and use both hands, and the talk gets slower, and has holes in it. It stops in the middle of a word.`, `Amara: What was I saying? I was saying something. Oh, it'll keep. It'll keep, go on.`],
    her: [`She scrubs you like a potato. You complain, and she says that there's a person under there somewhere. Then she finds them. She gets up on her knees in the water, and puts her wet hair round the both of you, and after that nobody's washing anything.`, `Amara: There you are. I knew I'd left you somewhere.`],
    stay: `Amara: Don't get out. If you get out then it's over, and there's washing-up. Stay where you are, and put your foot there. Ah. That's the spot.`
  },
  sela: {
    open: [`Sela is standing in it, with the water up to her knees and a lamp behind her, and nothing else. She has been waiting until you could see.`, `Sela: I would like you to look at me for a while. I have been under four blankets for three weeks. I had begun to forget what I was like.`],
    wash: [`You look. Then you wash her, from the top, and she watches your hands as if they were telling her something. She lifts each foot when you ask for it. When you get back up to her mouth, she's shaking, and the water isn't cold.`, `Sela: You may stop being careful now. I have been careful since the landing. I am tired of it.`],
    her: [`She kneels, and she's very serious, and she does it as if it were something out of her book. Then she says that she has found a mark that won't come off. She tries her mouth on it. It's a long time before she gives up, and you've both forgotten which mark it was.`, `Sela: I have read about the washing of feet. I do not think that it went on like this.`],
    stay: `Sela: I can hear your heart through your back. It is going slower now. I did that. I made it go faster, too. I am very pleased with myself.`
  },
  vess: {
    open: [`Vess has never had a bath. Dawnbreak had a spray, and a timer. She's got one foot in it. She has had one foot in it for some time.`, `Vess: It's all the way up! How do you get into it, do you just, oh. Oh! It goes everywhere. Come in, come in, there's room. There isn't room. Come in anyway.`],
    wash: [`You show her how to lie back. You keep a hand under her neck until she lets go of the sides. Her ears go under, and she can't hear herself, so she's loud. You find out how loud. Somebody knocks on the wall, and she waves at it.`, `Vess: I floated! And then the other thing! Status: I don't know which one I liked best. Could we check?`],
    her: [`She's got the soap, and she loses it. She looks for it. It isn't in any of the places where she looks, and she looks in all of them, and she's very thorough, and she tells you each time that it isn't there. She never does find it.`, `Vess: Search complete. No, I'll search it again. There's a procedure.`],
    stay: `Vess: My fingers have gone all wrinkled. Is that bad? Is it for ever? I don't mind. I'll just be a wrinkled person, in here, with you.`
  },
  amara_tomas: {
    open: [`It was built for one. Tomas is at one end, with his knees up round his ears, and Amara's at the other, and there's a space in the middle about as wide as a loaf.`, `Tomas: I did say that it was a squeeze. I've kept the water hot. I've brought a sandwich, for whoever's in the middle.`],
    wash: [`Everybody washes whoever's nearest. It isn't always clear who that is. The sandwich goes in. Tomas is very sorry about it, and then somebody does something about Tomas, and he isn't sorry about anything for quite a while.`, `Amara: That's half the water on the floor, and the man's still saying excuse me.`],
    her: [`They do you between them. He does your back, and he's gentle, and he hums. She does the front, and she isn't. You lean on the one, and you hold on to the other, and nobody lets you go under.`, `Tomas: You were very cold. I think we've got most of it out. I think that we should go on for a bit, to be sure.`],
    stay: `Amara: He's asleep. Look at him. In the one position that a man can't sleep in. Budge over, love, and we'll all drown together.`
  }
};
// The other one, when there's more than one of them about. It's a small tub.
const BATH_MORE = {
  lena: `Lena: I'm next. I've got seniority, and a cold bottom.`, mira: `Mira: It'll take three. I've done the sum again. It'll take three if nobody breathes out.`, amara: `Amara: Move your leg, love. No, the other one. Whose is that? Well, it can stay.`,
  sela: `Sela: I will sit on the edge. I have a very good view from the edge.`, vess: `Vess: I've brought a cup. You pour it on people! Look!`, amara_tomas: `Tomas: We've brought more hot water. Amara says that she's only here to carry the pan.`
};
// Nobody's partner: it's your turn, and somebody has been told to cut your hair.
const BATH_CUT = {
  lena: [`Sit. I've got scissors, and I haven't got a license for hair. I've taken off a good deal worse than that, and nobody complained. They were asleep.`, `You didn't come and ask me for anything, all that time we were shut in. I noticed. I was lying there, thinking up ways to say no.`],
  elias: [`I do everybody's. Same cut. It's quick. Keep your ears in.`, `I used to do this for the night shift. They'd fall asleep. I'd stand there with the scissors, and let them.`],
  mira: [`I've marked where it should come to. I've used the level. Don't move your head, and don't talk, and don't breathe on the scissors.`, `There's fourteen gray ones. There were four at the landing. I'm not saying anything. I only thought that you'd want the figure.`],
  tomas: [`I'm not very good at it, I'm afraid. I did Elias once, and he wore a hat for a month. Is the water all right? Are you eating?`, `When I was a boy, my aunt cut my hair, and she'd tell me all the gossip. I always thought that was what a haircut was. So. Have you heard about the beans?`],
  amara: [`Head back. God, you've half the planet in here. I found a bean. I did, I found a bean. I'm not giving it back to you.`, `You're not as easy to hate as I'd planned on, do you know that? I'd it all worked out, and then you went and had ears.`],
  jiro: [`I ought to say that I've only cut paper. I've drawn a line, if that's any comfort. It's a good line.`, `I find that I can talk to the back of a head. It doesn't look at one. I was very frightened, in the snow. There. I've told it.`],
  sela: [`I cut my brothers' hair, when I was nine. They cried. I do not think that you will cry. You may, if you would like to.`, `I am looking at the back of your neck. I have obeyed you for a long time, and I have never seen it before. It is only a neck.`],
  vess: [`I've never cut anybody's! I cut mine, on Dawnbreak, in a spoon. You can't see the back, in a spoon. I can see yours. It's fine. It's mostly fine.`, `Can I tell you something? I like it when people sit still, and you can look at them. On a radio they're always going.`]
};
const bathFriend = () => lampsMine().find(who => !doorPeople().includes(who)) || yearHere()[0] || "";
// Somebody you were with, and nobody living: the two towels.
const bathLost = () => doorLost();

// ─── The door ───
const DOOR_OUT = {
  lena: [`Alive, both of them, and both of them shouting. I've counted everything that there's meant to be two of.`, `I've done that four hundred times. I've never once cried before. It's the steam. Stop looking at me. Go and wash your hands.`],
  sela: [`There are two people in there, and there was one. I was looking straight at it, and I did not see how it was done.`, `They are both well. I had blood up to here. I have never been so happy. I would like to sit down now.`],
  elias: [`Both fine. I did what the card said. There's a card for it. The last line says, now you can breathe.`, `Ten fingers. Ten toes. I counted them out loud. I think I shouted it.`],
  mira: [`They're both all right. It took nine hours and six minutes, and I didn't touch anything that I didn't have to. It's very well made. All of it. Both of them.`, `I kept waiting for the part where I'd have to fix something. There wasn't one.`],
  amara: [`It's here, love! It's out, and it's roaring, and it's the color of a beetroot, and she's grand, and I'm grand, and I've to go back in. I only came out to tell you.`, `Did you hear the lungs on it? That's no child of a quiet house.`],
  vess: [`Status! Status: two! There's two! There was one, and I said hello to it, and it looked at me!`, `They're fine, they're both fine. I read the card out loud the whole way, and I did Lena's voice. She told me to stop doing the voice.`],
  tomas: [`They're both very well. She'd like some soup, and I'd like to sit on the floor. I've been wanting to say that for nine hours.`, `It sneezed. It hadn't been here for a minute, and it sneezed, and I said bless you, and then I had to come out.`],
  jiro: [`Seven minutes past four. Both well. I wrote it down, and then I found that I'd written it on my sleeve.`, `I had everything in order on the tray. It didn't come in that order at all. It was all right. It was quite all right.`]
};
// Who's in there with her. If the work is yours, they don't let you do it: you're family.
function doorDoc() { const her = childWho(), can = ["lena", state.flags.year_doc, "sela", "elias", "mira", "amara", "vess", "tomas", "jiro"]; return can.find(who => crew[who] && isAlive(who) && who !== her && !(childWithTomas(her) && who === "tomas")) || ""; }

registerScenes({

  // PRE: long_half | WRITES: long_night, by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  long_night: {
    image: "images/berth_door_ajar.jpg",
    text: () => {
      const loves = doorPartners(), lost = bathLost(), friend = bathFriend();
      const tub = `Day one hundred and sixty-three. Somebody has cut a fuel tank in half the long way, and stood it over the stove, and filled it with clean snow. It takes two hours to get hot. It's the first bath since the landing, and there's a list for it, and`;
      if (loves.length) {
        const her = BATH[loves[0]], more = loves[1], away = loves.filter(who => crew[who] && yearAway(who)), rode = away.filter(who => who === "lena" || who === childWho()), walked = away.filter(who => !rode.includes(who));
        return [`${tub} you've got the last place on it. Nobody's waiting after you.${walked.length ? ` ${whatRemainsJoinNames(walked)} walked over for it. It's nine kilometers. ${walked.length > 1 ? "They say" : "She says"} that it was for the bath.` : ``}${rode.length ? ` ${whatRemainsJoinNames(rode)} came over on the sled, under every blanket they had.` : ``}`, her.open[0] + (loves[0] === childWho() ? ` There's a good deal more of her than there was at the landing.` : ``), ...her.open.slice(1), more ? BATH_MORE[more] : ``, `The water's hot, and it won't stay hot for ever. What do you do?`].filter(Boolean).join("\n\n");
      }
      if (lost) return [`${tub} it's your turn. Somebody has put out a towel for you. Next to it there's another hook, with ${crewFirstName(lost)}'s towel on it. It has been there since ${longLost() === lost ? `before the snow` : `you moved in`}. People hang their own things round it.`,
        `They put your name last on the list, so that nobody would be waiting for you to come out. They've all found something to do at the other end of the house. It's very quiet, and it's very hot.`, `You've got as long as you like. What do you do?`].join("\n\n");
      return [`${tub} it's your turn. ${friend ? `${crewFirstName(friend)} comes in after you, with a stool and a pair of scissors. It's been voted on, and you can't be seen like that any more.` : ``}`, friend ? `${crewFirstName(friend)}: ${BATH_CUT[friend][0]}` : ``, `There's a hand on the top of your head, and it's turning you toward the lamp. What do you say?`].filter(Boolean).join("\n\n");
    },
    get choices() {
      const loves = doorPartners(), lost = bathLost(), friend = bathFriend();
      const go = (key, text, reply, near = []) => ({ text, next: "long_door", flag: { long_night: key }, ...(near.length ? { affinity: Object.fromEntries(near.map(who => [who, 2])) } : {}), reply: reply.filter(Boolean).map(lampsLine) });
      if (loves.length) {
        const key = loves[0], her = BATH[key], them = key === "amara_tomas" ? "them" : "her", near = doorPeople();
        return [
          go("wash", key === "amara_tomas" ? "Pick up the soap. Start with whoever's nearest." : "Pick up the soap. Start with her shoulders.", her.wash, near),
          go("her", `Lie back. Let ${them} wash you.`, her.her, near),
          go("stay", `Hold on to ${them}, till the water's cold.`, [her.stay, `It goes cold a degree at a time. Nobody moves. When somebody does, in the end, it's to reach for a towel, and to put it round the two of you.`.replace("the two of you", key === "amara_tomas" || loves.length > 1 ? "everybody" : "the two of you")], near)
        ];
      }
      if (lost) return [
        go("towel", "Leave the towel where it is.", [`You dry yourself on your shirt. In the morning your own towel's on the hook next to it, and somebody has hung it so that the corners touch.`]),
        go("wear", "Use it. It's what it's for.", [`It doesn't smell of anybody any more. You'd thought that it might. You sit on the edge of the tub with it round your shoulders until it's nearly dry, and then you hang it up again.`]),
        go("water", `Talk to ${crewFirstName(lost)}. Nobody's listening.`, [`You tell ${longHim(lost)} about the snow, and about who isn't speaking to whom. You do it in your ordinary voice. It takes until the water's cold. Nobody says anything when you come out. There's a cup of tea, and it has been kept hot.`])
      ];
      return [
        go("short", "As short as it'll go.", [`It all goes into the stove. It smells terrible. You put your hand up, and there's a head there, and it's cold. Everybody has to touch it. Somebody does it for luck, and by the morning it's a custom.`], friend ? [friend] : []),
        go("talk", "Ask how they've been. You've got time.", [friend ? `${crewFirstName(friend)}: ${BATH_CUT[friend][1]}` : ``, `The scissors have stopped. You don't turn round. After a bit they start up again.`], friend ? [friend] : []),
        go("even", "Just make it even. Please.", [`It isn't even. There's a discussion about which side to change. By the end of the discussion there's a good deal less of it, and it's nearly even, and two more people have come in to help.`], friend ? [friend] : [])
      ];
    }
  },

  // PRE: long_night, and childWho() | WRITES: long_child, by choice | DEATH: none, and the button never says otherwise | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  long_door: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => { if (!childWho()) return "long_page"; },
    text: () => {
      const her = childWho(), name = her ? crewFirstName(her) : "she", doc = doorDoc(), both = childWithTomas(her), others = childOthers(her).filter(who => who !== doc), yours = state.flags.year_doc === "you" && !isAlive("lena");
      return [
        `Day one hundred and sixty-eight. There's a door, and ${name} is on the other side of it, and you've been put out on this one. ${yours ? `You're the doctor. "Not today," they said. "Today you're the one who's waiting." ${doc ? `${crewFirstName(doc)} has got the cards, and both sleeves rolled up.` : ``}` : doc ? `${crewFirstName(doc)} put you out, and it was done by the elbow.` : ``}`,
        both ? `Tomas is out here with you. He has brought two stools, and neither of you has sat down. Nobody has asked whose it is. Nobody's going to. He holds out half of a biscuit, and you hold on to it for an hour, and you don't eat it.`
          : others.length ? `${whatRemainsJoinNames(others)} ${others.length > 1 ? "are" : "is"} out here as well. ${others.length > 1 ? "They've" : yearHe(others[0]) === "he" ? "He has" : "She has"} got hold of your hand, and you can't feel your fingers, and you haven't said so.` : `Everybody else has found a reason to be in the next room. You can't hear one of them breathe.`,
        `It's nine hours. ${name === "Lena" ? `For most of it you can hear Lena, telling somebody what they're doing wrong.` : name === "Sela" ? `For a long time you can hear Sela singing. Then you can't.` : name === "Amara" ? `You've never heard anybody swear like that. Some of it's in rhyme.` : name === "Mira" ? `Every few minutes Mira says a number, quite calmly, and they get closer together.` : `Every so often Vess calls out "Status!", and somebody in there laughs, and then nobody does.`} Then it goes quiet.`,
        `Then there's a noise. It's small, and it's furious, and it's nobody that you've ever met.`,
        doc ? `The door opens about as far as a face.\n\n${crewFirstName(doc)}: ${DOOR_OUT[doc][0]}` : ``,
        `The door's still open. What do you do?`
      ].filter(Boolean).join("\n\n");
    },
    get choices() {
      const her = childWho(), name = her ? crewFirstName(her) : "she", doc = doorDoc(), both = childWithTomas(her), go = (key, text, reply) => ({ text, next: "long_page", flag: { long_child: key }, ...(her ? { affinity: { [her]: 3 } } : {}), reply: reply.filter(Boolean).map(lampsLine) });
      return [
        go("in", "Go in.", [her ? `${name}: ${DOOR_HER[her]}` : ``, `You get handed somebody. ${both ? `Tomas gets handed the other end of them.` : `It weighs about as much as a helmet.`} It opens one eye, and it looks at you as if you'd been the one making the noise. They're still arguing about what it's called. It's been crossed out three times already.`]),
        go("wait", `Ask if ${name} wants you there. Then wait.`, [`The door shuts. You hear it being asked. You hear the answer, too, and so does everybody in the next room.`, her ? `${name}: ${DOOR_ASKED[her]}` : ``, `So you go in, and the door's shut after you, and nobody else hears the rest of it.`]),
        go("tell", state.flags.long_go === "all" ? "Turn round, and tell the others." : "Ring the other house first. They're waiting too.", [`${state.flags.long_go === "all" ? `They're all in the doorway already. You open your mouth, and nothing comes out, so you hold up two fingers.` : `Somebody picks up before it has rung. You open your mouth, and nothing comes out. So you hold the radio up to the door.`} There's a silence, and then there's such a shout that it wakes the baby.`, doc ? `${crewFirstName(doc)}: ${DOOR_OUT[doc][1]}` : ``])
      ];
    }
  },

  // PRE: long_night or long_door | WRITES: none | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  long_page: {
    image: "images/ending_landfall_ice.jpg",
    text: () => {
      const f = state.flags, lost = longLost(), all = f.long_go === "all", her = f.long_child ? childWho() : "";
      return [
        `Day two hundred. That was the long cold. ${all ? `There's one lamp on this world now. You can see it from the stones, and you all live under it.` : `There are still two lamps on this world.`}`,
        lost ? (f.long_go === "send" ? `You sent ${crewFirstName(lost)} out into it, and the other house is alive, and ${crewFirstName(lost)} isn't. People have begun to say the name at supper without looking at you first.` : `You saw a light, and you kept everybody in. ${crewFirstName(lost)} was holding it. People have begun to say the name at supper without looking at you first.`)
          : f.long_go === "all" ? `You shut the door on a whole house, and nobody died. Somebody still says "at home" sometimes, and means the other one.` : f.long_go === "send" ? `There was a cell under the floor, and because of that there's nobody missing. The plate's still loose. People step on it for luck.` : `You gave them eight cells, and then you didn't come. They've thanked you for the one, and they've nearly forgiven the other.`,
        { rope: `There's a rope from door to door. ${all ? (lampsOnShip() ? "It goes to a house with nobody in it, and people still walk it, for the plate." : "It goes to the vault now, and nobody has to hold up a light to find it.") : "People go across in their sleep, more or less."} Each post has got a name on it, and there's a good deal of rudeness about some of them.`, hut: `There's a hut at halfway, with one bed in it. It's nearly always warm. Nobody will say who keeps going there.`, bell: `At twenty-two hundred whoever's at halfway rings the bell, twice. You can't hear it from the house, and you can't feel it. Everybody stops with their spoon up all the same, until they've counted two.` }[f.long_half] || ``,
        her ? `There's one more of you. ${her === "lena" ? `Lena says that it has got her temper, and that she's sorry for everybody.` : `It sleeps in a crate with the corners sanded off, and nobody else sleeps at all.`} It has met everybody twice.` : ``,
        `There isn't a spring here. But somebody went out to the last lamp today without being asked, and stayed, and came back in with nothing to say except that it was nice.`
      ].filter(Boolean).join("\n\n");
    },
    choices: [{ text: "Turn the page. There are months to go.", next: "chair_hands" }]
  }
});

const DOOR_HER = {
  lena: `I've checked it. It's perfect. I did it twice, because I'm biased. Come here and be biased with me.`, mira: `Look at its fingernails. They're all the same. I didn't do anything. I didn't even know that it was going to have fingernails.`,
  amara: `Well, don't stand there. Come and see what we did. Mind the floor. Look at the head on it, love! I want a medal. I want two.`, sela: `This is the person who was knocking. I have been telling it about you. It has not said what it thinks.`,
  vess: `It answered! I said hello, and it answered! It hasn't stopped! Isn't it the best noise you ever heard?`
};
const DOOR_ASKED = {
  lena: `Of course I do, the idiot. Tell them to take their boots off.`, mira: `Yes. I've been wanting to for nine hours. I didn't think that it was allowed.`, amara: `Do I want them? I've been roaring their name since noon! Are they deaf?`,
  sela: `Yes. Thank you for asking. I would like it very much.`, vess: `Yes! Is that them? Did they ask? Tell them yes! Tell them I said received!`
};
