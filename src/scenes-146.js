// Sunsplitter — scenes-146.js
// SUN-OWN-STORY-01 (L-107): Tomas, Jiro and Vess each do one thing without asking you.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: confession, penance, two_for_it, full_house, mugs, six_mugs, want_left
// SPINE, PRECONDITIONS, STATE WRITES: src/scenes-145.js, which has the shared parts. want_left is for whoever has died between the
//   halves (Amara and Sela can't be: they die before these begin, or not at all), and nobody speaks for them.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. Anybody else is named from isAlive or whoElse.
// CANON: Tomas ate the seed stock, and the Commander knows. No line here says that anybody else does. Jiro took a fix every four hours for nineteen
//   days, alone. Vess was alone on Dawnbreak for six years; how many died there stays unsaid.
// IMAGE: REUSE prom_make_tomas.jpg, quiet_tomas_2.jpg, bond_jiro.jpg, jiro_star_window.jpg, vess_signal_3.jpg, vess_transmission.jpg, and (people-free)
//   corridor_variant_2.jpg. Wanted: six mugs in a row on a desk; a folded chair outside a hatch.
// CHRONOLOGY: a plain day in the middle of the run; some weeks later, or a night after the late crisis.
// ═════════════════════════════════════════════════════════════════

// Who turns up for the four o'clock fix, and what they think that they're doing.
function fixCrowd() {
  const jobs = { vess: `Vess has the lamp.`, mira: `Mira is checking his third decimal place.`, elias: `Elias is holding the door, which was open already.`, amara: `Amara has brought a pot of something.`, sela: `Sela is counting out loud. Nobody asked her to.`, tomas: `Tomas is pouring.`, lena: `Lena is telling them all to go to bed.` };
  const here = Object.keys(jobs).filter(isAlive);
  return { here, text: here.slice(0, 3).map(who => jobs[who]).join(" ") };
}

registerScenes({

  // ═══ Tomas ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.confession | WRITES: want_tomas by choice | DEATH: none | IMAGE: images/confession.jpg, or REUSE images/prom_make_tomas.jpg without Lena
  confession: {
    get image() { return isAlive("lena") ? "images/confession.jpg" : ["mira", "amara", "sela", "elias"].every(isAlive) ? "images/tomas_reads_motion.jpg" : "images/prom_make_tomas.jpg"; },
    onEnter: () => ownStart("tomas"),
    get text() {
      return `Tomas has stood up at supper to say that he's a thief.

"The two tins of fruit that are missing," he says. "I took them, and I ate them. I'd like to have whatever the punishment is."

It isn't true. You found those tins an hour ago, behind the flour. They're full.

He did eat a third of the seed vault, starving in the annex. ${state.flags.eaten ? `He asked you what to do about that, and you told him. It doesn't seem to have been enough.` : `Nobody has ever punished him for that.`}

He's looking straight at you.`;
    },
    choices: [
      { text: "Punish him. A week of washing-up ought to do it.", next: "lives_back", flag: { want_tomas: "week" }, affinity: { tomas: 5 }, trust: { tomas: 5 }, remember: "Tomas owned up to a theft that never happened, and you punished him for it.",
        reply: [{ who: "tomas", text: `"Thank you," says Tomas. He sits down, and he picks up his fork. You've seen people look like that when the doctor comes out and says that it's gone well.` }] },
      { text: "Show everybody the full tins. There was never a thief.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_tomas: "tins" }, trust: { tomas: -2 }, remember: "Tomas owned up to a theft that never happened. You showed everybody the tins.",
        reply: [{ who: "tomas", text: `Everybody looks at the tins, and then at Tomas. "Oh," he says. "Well. That's good news." He's still standing up. He can't seem to find the way down to the chair.` }] },
      { text: "Take him outside. Ask him what he's really sorry for.", next: "lives_back", flag: { want_tomas: "asked" }, affinity: { tomas: 7 }, trust: { tomas: 3 }, remember: "Tomas owned up to a theft that never happened. You asked him what he was really sorry for.",
        reply: [{ who: "tomas", text: `"You know what I did," says Tomas. "You wrote it down, and then we all went on to the next thing. I keep waiting for somebody to come back to it. I thought that I'd start with something smaller."` }] }
    ]
  },

  // PRE: LIVES_BEATS.penance | WRITES: had_tomas by choice | DEATH: none | IMAGE: REUSE images/quiet_tomas_2.jpg
  penance: {
    image: "images/quiet_tomas_2.jpg",
    onEnter: () => { if (!livesCast("penance")) return "lives_back"; },
    get text() {
      return `${{
        week: `Tomas has finished his week of washing-up, and he has come to ask for another one. "It works, you see," he says. "I slept on Monday, and Tuesday, and Wednesday. It stopped working on about Thursday."`,
        tins: `Tomas has owned up to eleven things since the business with the tins. This morning it was the draft on deck two. "I keep hoping that one of you will say, 'Yes, Tomas. That was you.'"`,
        asked: `Tomas has come back to finish what he was saying. "I was a chaplain," he says. "People told me the worst thing they'd done, and I knew what to say. There's nobody aboard who can say it to me."`
      }[state.flags.want_tomas]}

He sits down.

"I ate them," says Tomas. "Thirty-one kinds of seed. I knew what they were, and I was hungry. On the wards, when somebody had a thing like that, they sent for me. Who do I send for?"`;
    },
    get choices() {
      return [
        { text: "Say you'd have done it too. You were never that hungry.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_tomas: "too" }, affinity: { tomas: 9 }, trust: { tomas: 5 }, remember: "Tomas asked you if he could be forgiven. You told him that you'd have done the same.",
        reply: [{ who: "tomas", text: `Tomas puts his hand over his eyes. "That isn't what you're supposed to say," he says. He stays like that for a while. "Would you say it again?"` }] },
        isAlive("sela") ? { text: "Send him to Sela. She looks after the vault.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_tomas: "sela" }, affinity: { tomas: 5 }, trust: { tomas: 8 }, remember: "Tomas asked Sela if he could be forgiven. She said, not yet.",
        reply: [{ who: "tomas", text: `He's back in an hour. "She made me stand there," says Tomas. "Then she said, 'Not yet. I will tell you when.'" He laughs, and he has to wipe his face. "She said YET."` }] }
          : { text: "Send him to the vault. It was their food.", next: "lives_back", flag: { had_tomas: "vault" }, affinity: { tomas: 5 }, trust: { tomas: 8 }, remember: "Tomas asked the vault if he could be forgiven.",
        reply: [{ who: "tomas", text: `He comes out an hour later, blue with cold. "I told them all of it," says Tomas. "It's a hundred and forty thousand people. Not one of them said no."` }] },
        { text: "Say no. He ate them, and they're gone.", next: "lives_back", flag: { had_tomas: "no" }, affinity: { tomas: 2 }, trust: { tomas: 9 }, remember: "Tomas asked you if he could be forgiven. You told him the truth.",
        reply: [{ who: "tomas", text: `"Yes," says Tomas. "I did, and they are." That night he sleeps. He tells you so in the morning, and he's as surprised as you are.` }] }
      ];
    }
  },

  // ═══ Jiro ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.two_for_it | WRITES: want_jiro by choice | DEATH: none | IMAGE: REUSE images/bond_jiro.jpg
  two_for_it: {
    image: "images/bond_jiro.jpg",
    onEnter: () => ownStart("jiro"),
    get text() {
      return `Jiro works out where the ship is at four every morning. He says that it takes two, so you're in the spare chair, holding a lamp. He talks the whole time, which isn't like him.

He stops to sharpen his pencil, and you read the instructions on the wall. ONE OPERATOR, they say. Next to them there's a hook for the lamp.

Jiro has seen you see it. He goes on sharpening. There isn't very much pencil left.`;
    },
    choices: [
      { text: "Hold up the lamp. Say nothing about it.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_jiro: "held" }, affinity: { jiro: 8 }, trust: { jiro: 3 }, remember: "Jiro told you that a one-person job takes two. You held the lamp anyway.",
        reply: [{ who: "jiro", text: `"Thank you," says Jiro. It takes him a while to find his place on the page. "The error is much smaller with two," he says. He doesn't say which error.` }] },
      { text: "Read him the instructions. It's a job for one.", next: "lives_back", flag: { want_jiro: "read" }, trust: { jiro: 1 }, remember: "Jiro told you that a one-person job takes two. You read him the instructions.",
        reply: [{ who: "jiro", text: `"Yes," says Jiro. He hangs the lamp on its hook. It takes him eight minutes, without the sharpening. "One operator," he says, and he writes down the time.` }] },
      { text: "Send somebody else tomorrow. You need the sleep.", next: "lives_back", flag: { want_jiro: "sent" }, affinity: { jiro: 3 }, trust: { jiro: 2 }, remember: "Jiro told you that a one-person job takes two. You sent him somebody else.",
        reply: [{ who: "jiro", text: `"If you like," says Jiro. "It isn't skilled work." When you get up, he puts your chair back where it was, to the centimeter.` }] }
    ]
  },

  // PRE: LIVES_BEATS.full_house | WRITES: had_jiro by choice | DEATH: none | IMAGE: REUSE images/jiro_star_window.jpg
  full_house: {
    image: "images/jiro_star_window.jpg",
    onEnter: () => { if (!livesCast("full_house")) return "lives_back"; },
    get text() {
      const crowd = fixCrowd(), sent = whoElse("mira", "vess", "sela", "amara", "elias", "tomas", "lena");
      if (state.flags.want_jiro === "held" && crowd.here.length > 1) return `Jiro's one-person job takes ${numberWord(crowd.here.length + 1)} people now. You can hear them from the far end of the corridor.

${crowd.text}

Jiro is in the middle of it with his arm up, and nobody's looking.

Jiro: The error is enormous.\n\nYou've never seen anybody so happy about a number.`;
      if (state.flags.want_jiro === "sent" && sent) return `You sent ${crew[sent].first} to hold Jiro's lamp, one night when you couldn't. That was weeks ago, and ${crew[sent].first} has gone every night since.

You go up at four to see. They're arguing about rulers. There's a cup on the chart, and nobody has ever been allowed to put a cup on the chart.

Somebody's in your chair.

"We're at capacity," says Jiro. Then he gets a look at your face. He goes and finds you a box to sit on.`;
      return `Jiro has left the spare chair outside your hatch, folded up, with a label on it. NOT REQUIRED.

You carry it back up at four. He's working, with the lamp on its hook.

"Eight minutes," says Jiro. "I can do it in seven." He lines up his pencil with the edge of the page. "I did it for nineteen days by myself. I got very good at it. I'd prefer not to be good at it any more."`;
    },
    get choices() {
      if (state.flags.want_jiro === "held" && fixCrowd().here.length > 1) return [
        { text: "Say \"Mark.\" Somebody has to.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_jiro: "lamp" }, affinity: { jiro: 7 }, trust: { jiro: 5 }, remember: "Jiro's one-person job takes the whole ship now.",
        reply: [{ who: "jiro", text: `They all go quiet, and they all look at his hand. He's forgotten what it was up for. "Again, please," says Jiro. It's the third time tonight, somebody tells you. He does it on purpose.` }] },
        { text: "Ask about his best result. How small is the error, alone?", next: "lives_back", effects: { cohesion: 1 }, flag: { had_jiro: "error" }, affinity: { jiro: 8 }, trust: { jiro: 5 }, remember: "Jiro's one-person job takes the whole ship now.",
        reply: [{ who: "jiro", text: `"Nothing," says Jiro. "It's perfect." He looks round at all of them, and at the ring that somebody's cup has left on the Milky Way. "I have a whole book of those," he says.` }] }
      ];
      if (state.flags.want_jiro === "sent" && whoElse("mira", "vess", "sela", "amara", "elias", "tomas", "lena")) return [
        { text: "Sit down on the box.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_jiro: "box" }, affinity: { jiro: 6 }, trust: { jiro: 6 }, remember: "Jiro found somebody else to hold the lamp. He got you a box.",
        reply: [{ who: "jiro", text: `It's a bad box. You can't see the chart from it. Every few minutes, without breaking off, Jiro turns the page a bit further round toward you.` }] },
        { text: "Ask for your chair back. The box is terrible.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_jiro: "mine" }, affinity: { jiro: 9 }, trust: { jiro: 4 }, remember: "Jiro found somebody else to hold the lamp. You wanted your chair back.",
        reply: [{ who: "jiro", text: `"Is it yours?" says Jiro. He's so pleased that he rules a line through the wrong number. He has never done that before, and he leaves it in.` }] }
      ];
      return [
        { text: "Sit down in the chair. Hold out your hand for the lamp.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_jiro: "chair" }, affinity: { jiro: 8 }, trust: { jiro: 5 }, remember: "Jiro sent back your chair. You brought it up again, and sat in it.",
        reply: [{ who: "jiro", text: `He takes the lamp down from its hook, and he gives it to you. "There's no need for it," says Jiro. "No," you tell him. It takes twenty-six minutes. He sharpens his pencil four times.` }] },
        { text: "Tell him to ask you. He never has.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_jiro: "asked" }, affinity: { jiro: 6 }, trust: { jiro: 8 }, remember: "Jiro asked you to come and keep him company. He'd never asked anybody.",
        reply: [{ who: "jiro", text: `"Would you like to come and hold a lamp that has a hook?" says Jiro. You would. He writes it down, with the date. "That was much less trouble," he says.` }] }
      ];
    }
  },

  // ═══ Vess ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.mugs | WRITES: want_vess by choice | DEATH: none | IMAGE: images/mugs.jpg
  mugs: {
    image: "images/mugs.jpg",
    onEnter: () => ownStart("vess"),
    get text() {
      const shouted = whoElse("elias", "mira", "tomas", "jiro", "amara"), kind = whoElse("amara", "tomas", "sela", "mira", "jiro", "elias");
      return `Vess has just broken a mug in front of you. She held it out, looked you in the eye, and let go.

"I did that on purpose," she says. "Nobody will shout at me!"

She's gone pink.

"${isAlive("lena") && shouted ? `Lena shouted at ${crew[shouted].first} for twenty minutes, over a sock. ` : `You all shout at each other all day. `}I broke a mug on Monday, and ${kind ? `${crew[kind].first} gave me a blanket` : `somebody left me a blanket`}. I was by myself for six years, and now I'm COMPANY. I'm not even down for the washing-up."`;
    },
    choices: [
      { text: "Shout at her about the mugs.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_vess: "shouted" }, affinity: { vess: 7 }, trust: { vess: 5 }, remember: "Vess broke a mug so that somebody would shout at her. You did.",
        reply: [{ who: "vess", text: `It's a good one. Halfway through you find that you mean it. Vess stands up very straight for it, and her eyes are wet. "Thank you," she says. "That was horrible."` }] },
      { text: "Put her on the washing-up. She starts tonight.", next: "lives_back", effects: { cohesion: 1 }, flag: { want_vess: "rota" }, affinity: { vess: 5 }, trust: { vess: 7 }, remember: "Vess broke a mug so that somebody would treat her like everybody else. You put her on the washing-up.",
        reply: [{ who: "vess", text: `"Is there a list?" says Vess. "Is my name going to be ON it?" She comes along to watch you write it. She counts the S's.` }] },
      { text: "Be gentle. She's had a hard time.", next: "lives_back", flag: { want_vess: "careful" }, affinity: { vess: 2 }, trust: { vess: -3 }, remember: "Vess broke a mug so that somebody would shout at her. You were kind about it.",
        reply: [{ who: "vess", text: `"There," says Vess. "That. That's the voice." She goes and gets the brush. Later you find it in her log, with the time. NOT SHOUTED AT. THIRD MUG.` }] }
    ]
  },

  // PRE: LIVES_BEATS.six_mugs | WRITES: had_vess by choice | DEATH: none | IMAGE: images/six_mugs.jpg where there are mugs, or REUSE images/vess_transmission.jpg
  six_mugs: {
    get image() { return ["shouted", "rota"].includes(state.flags.want_vess) ? "images/vess_transmission.jpg" : "images/six_mugs.jpg"; },
    onEnter: () => { if (!livesCast("six_mugs")) return "lives_back"; },
    get text() {
      const who = whoElse("elias", "jiro", "mira", "tomas", "sela", "lena", "amara");
      if (state.flags.want_vess === "shouted") return `There's shouting in the relay bay, and it wakes you up. It's Vess, and she's shouting at ${who ? crew[who].first : "the ship"}.

She isn't very good at it yet. She keeps stopping to look for the next word, with one hand up, so that nobody can start before she's done.

She sees you, and her whole face lights up.

"I'm furious!" says Vess. "${who ? `It's MY relay bay, and somebody left a wet boot in it, and it was ${crew[who].first}!` : `It's MY relay bay, and it has been beeping since midnight!`}"`;
      if (state.flags.want_vess === "rota") return `Vess has been complaining about the washing-up ever since you put her on it. Tonight she comes and sits down beside you, and puts her wet hands in her lap.

"Somebody leaves rice in the pan," she says. "Every time. And I'm always on after soup, and nobody ever says that it looks nice." She lets out a long breath. "It's so BORING."

She says it the way that other people talk about the sea.`;
      return `Vess has put six mugs on your desk, in a row. "That's all there are," she says. "I've broken the rest. I did one in the middle of supper, and I got a biscuit."

She isn't pink this time. She looks tired.

"I did it once on Dawnbreak," says Vess. "So that somebody would come and be cross with me. I waited for quite a long time." She pushes the end one into line. "I need somebody to stop me."`;
    },
    get choices() {
      if (state.flags.want_vess === "shouted") return [
        { text: "Take her side. It's her relay bay.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_vess: "furious" }, affinity: { vess: 8 }, trust: { vess: 5 }, get remember() { return nearlyAlone() ? "Vess lost her temper with the ship. You took her side." : "Vess lost her temper with somebody. She'd never had anybody to lose it with."; },
        reply: [{ who: "vess", text: `"I haven't finished!" says Vess, and she hasn't. It goes on until five. In the morning ${nearlyAlone() ? `she and the relay bay` : `they`} aren't speaking, and she tells you so before you've sat down.` }] },
        { text: "Tell her to keep it down. It's the middle of the night.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_vess: "quiet" }, affinity: { vess: 6 }, trust: { vess: 7 }, remember: "Vess lost her temper at three in the morning, and you told her to keep it down.",
        reply: [{ who: "vess", text: `"SORRY!" shouts Vess. She claps both hands over her mouth. She's smiling behind them. In the log it says 0314, TOLD OFF, with a line under it.` }] }
      ];
      if (state.flags.want_vess === "rota") return [
        { get text() { return nearlyAlone() ? "Tell her you hate it too." : "Tell her that everybody hates it. She's one of you."; }, next: "lives_back", effects: { cohesion: 1 }, flag: { had_vess: "boring" }, affinity: { vess: 9 }, trust: { vess: 5 }, get remember() { return nearlyAlone() ? "Vess hates the washing-up, and so do you." : "Vess hates the washing-up, like everybody else."; },
        reply: [{ who: "vess", text: `"${nearlyAlone() ? "You too" : "Everybody"}?" says Vess. She looks at her hands, which have gone like prunes. "I've got to go," she says. "There's a pan soaking." She sounds terribly important.` }] },
        { text: "Offer to take her off it.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_vess: "list" }, affinity: { vess: 7 }, trust: { vess: 6 }, remember: "Vess hates the washing-up. She won't be taken off the list.",
        reply: [{ who: "vess", text: `"Don't you DARE," says Vess. She goes straight to the galley to look, and her name's still there. She goes over it again in ink.` }] }
      ];
      return [
        { text: "Take the mugs away. Tell her that's enough.", next: "lives_back", effects: { cohesion: 1 }, flag: { had_vess: "enough" }, affinity: { vess: 6 }, trust: { vess: 8 }, remember: "Vess wanted somebody to tell her to stop. You told her.",
        reply: [{ who: "vess", text: `You say it in the voice that you use on everybody. All the breath goes out of her. "Right," says Vess. "Yes. Sorry." She gets as far as the hatch. "Can I have one back? To drink out of?"` }] },
        { text: "Break one with her. You may as well.", next: "lives_back", effects: { cohesion: 2 }, flag: { had_vess: "together" }, affinity: { vess: 9 }, trust: { vess: 4 }, get remember() { return nearlyAlone() ? "You broke a mug with Vess, and then you shouted at her." : "You broke a mug with Vess. You were both shouted at."; },
        reply: [`It makes a very good noise. ${visibleLivingCrewCount() > 1 ? `Somebody comes in and shouts at the two of you. Vess holds your sleeve the whole time. She's trying not to laugh.` : `"VESS!" you shout. She has to sit down on the deck, because she's laughing so much.`}`] }
      ];
    }
  },

  // ═══ Whoever died in between ══════════════════════════════════════

  // PRE: LIVES_BEATS.want_left | WRITES: had_<who> by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  want_left: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!ownGone()) return "lives_back"; },
    get text() {
      return {
        lena: `You're looking for a bandage in medbay when you find one of Lena's forms, the kind that takes somebody off duty.

PATIENT, it says. VOSS, L. Under REASON she has written TIRED, crossed it out, and written it again.

It needs two signatures, and there's only one on it. She never asked you. She'd put it under the bandages, where you'd find it if you ever looked after yourself.`,
        elias: `${state.flags.night_elias ? `You're awake at four again, out of habit, and nobody else is. You go for a walk along the berths in your socks.` : `You're awake, and nobody else is. It takes you some time to work out why. Nobody has tried your door.

Elias did it every night, going by. You'd never once heard it. You can hear it now.`}

Elias's list is on the wall by the berths, with a pencil on a string. The last tick is from the night before he died.`,
        mira: state.flags.want_mira === "apart" ? `There's a tag on the water heater, in Mira's writing. MENDED. STILL MENDED. M. SOLIS.

Under it she has written down the days, and ticked them, one by one. She was still coming down here to listen to it. She'd got as far as the day before she died.` : `There's a tag on the water heater, in Mira's writing. DO NOT TRUST THIS. M. SOLIS.

Under it she has written down the days, and crossed them off, one by one. She was still coming down here to check on it. She'd got as far as the day before she died.

${state.flags.want_mira === "off" ? `It's still turned off. You never found out whether she was right.` : `It sounds all right to you. But it always did.`}`,
        tomas: `There are two tins of fruit on the shelf in the galley, with a piece of paper under them. It's in very big letters.

THESE ARE THE ONES I SAID I TOOK, it says. I'M SORRY I SAID IT. I WANTED TO BE SORRY FOR SOMETHING THAT I COULD PUT BACK. TOMAS.

Nobody has touched them. They've been there since before he died.`,
        jiro: `The lamp's still on in observation, at four in the morning. Jiro always turned it off when he'd finished.

${state.flags.want_jiro === "read" ? `The spare chair's folded up against the wall. It's a job for one. You'd told him so yourself.` : `The spare chair has been left out for you, at an angle, so that you could get into it without moving the charts.`}

The last page of his book is open. There's a column of positions down one side. Down the other side, smaller, he had been putting something else. ${state.flags.want_jiro === "read" ? `ONE OPERATOR. ONE OPERATOR. ONE OPERATOR.` : `TWO PRESENT. TWO PRESENT. ONE. TWO PRESENT.`}`,
        vess: `There's a mug in the relay bay with a label tied to the handle. MINE, it says. VESS. DON'T TOUCH.

She'd waited a long time to be able to write that. It's mended, in four places, with the glue that she used for the headset. She must have gone round and picked up all the bits.

The last page of her log is about somebody who had left rice in the pan. She'd underlined it.`
      }[ownGone()];
    },
    get choices() {
      const who = ownGone() || "lena", left_ = visibleLivingCrewCount();
      const [did, didReply, left, leftReply] = {
        lena: ["Sign it. Better late.", `You date it from today. You put down as long as it takes.`, "Put it back under the bandages.", `You take the bandage that you came for. You sit down while you put it on, since nobody's going to tell you to.`],
        elias: ["Do Elias's round for him.", `They're all shut. You write it down, every one. ${left_ ? `In the morning somebody has done the ones for the next night.` : `Tomorrow night you'll do them again.`}`, "Go back to bed, and listen.", `You leave your own door open a hand's width. He'd have hated that. Nobody goes by.`],
        mira: state.flags.want_mira === "apart" ? ["Sit down and listen to it.", `It makes the same small noise for an hour, and nothing else. You find her pencil, and you tick today.`, "Carry on with her list.", `You come back tomorrow, and you do the next one.`] : ["Open it up. Find out if she was right.", `It takes you a week. There's a crack in the back seam, as long as a fingernail. You mend it, badly. Then you take the tag off.`, "Carry on with her list.", `You come back tomorrow, and you do the next one. ${left_ ? `After a few days there's somebody else's writing on it as well.` : `After a few days the writing's nearly all yours.`}`],
        tomas: [left_ ? "Open them, and pass them round." : "Open them.", left_ > 1 ? `It's peaches. Everybody gets one and a half. Nobody can swallow, for a minute, and then they can.` : `It's peaches. ${left_ ? `You have a tin each. Neither of you` : `You eat them at the galley table. You`} can${left_ ? `` : `'t`} swallow, for a minute, and then you can.`, "Put them back in the stores.", `You put them behind the flour, where they'd been. You leave the paper on the shelf.`],
        jiro: ["Take the four o'clock fix.", `It takes you an hour and ten minutes, and it's wrong. You write it in his book anyway. Next to it you put ONE. ${state.flags.want_jiro === "read" ? `You look at the folded chair for some time.` : `Then you look at the other chair, and you cross that out.`}`, "Turn off the lamp.", `${state.flags.want_jiro === "read" ? `You unfold the chair, and you sit in it.` : `You leave the chair where it is.`} You're there in the dark for longer than you meant to be.`],
        vess: ["Hang it with the others.", `Nobody drinks out of it. ${left_ ? `Somebody does wash it, now and then, and hangs` : `You do wash it, now and then, and you hang`} it up again with the label facing out.`, "Leave it there. It says not to touch.", `So you don't.`]
      }[who];
      return [
        { text: did, next: "lives_back", effects: { cohesion: 1 }, flag: { [`had_${who}`]: "done" }, reply: [didReply] },
        { text: left, next: "lives_back", flag: { [`had_${who}`]: "left" }, reply: [leftReply] }
      ];
    }
  }
});
