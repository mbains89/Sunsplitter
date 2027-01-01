// Sunsplitter — scenes-114.js
// SUN-COMMANDER-PAST-01: BEFORE.coat, nobody. Words only; the scenes and their declaration are in src/scenes-110.js.
// CANON ADDED, true only in runs that pick it: you drove the pad bus for nineteen years. The real Commander got off it on the last
//   run and left a jacket on the seat. Elias had the gate, and said "Commander?", and you said yes. Sela, Mira and Jiro were on
//   that bus; Lena, Amara, Tomas and Vess never were. The two growers were at the last stop, and weren't on your list.

// Whoever brings up the ice when Amara and Mira, who do it between them, are both gone.
function iceFirst(who) { return ["amara", "mira", "sela", "jiro", "tomas", "vess", "elias"].find(isAlive) === who; }

const COAT_SUPPER = `You do it standing up. When you've finished, nobody says anything for a long time. "Can you actually fly one of these?" somebody asks. "No," you say. They think about that. Somebody passes you the salt. "Well, it didn't show," they say.`;

BEFORE.coat = {
  name: "Nobody",
  about: "You drove the bus out to the pad. The Commander got off, and left a jacket.",
  card: "who drove the bus",
  fact: "You drove the bus out to the pad. At the gate somebody said \"Commander?\" to the jacket that you had on, and you said yes.",
  trust: { sela: 6, tomas: 5, amara: 4, elias: -8 },
  slides: [
    { art: "images/art_r2_empty_berths.jpg", alt: "Two rows of made-up bunks with no one in them, bags left on the floor.",
      text: "You drove the pad bus for nineteen years. You took people out to the ships, and you told them to mind the step, and then you went back for the next lot." },
    { art: "images/ship_exterior_2.jpg", alt: "The Sunsplitter from outside, a wide, short hull with its front torn open.",
      text: "On the last run the Commander got off to make a call, and didn't get back on. The jacket was still on the seat. It was a cold night, so you'd put it on. At the gate somebody said, \"Commander?\" You looked behind you. Then you said yes." },
    { art: "images/onboarding_background.jpg", alt: "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side.",
      text: "Alarm lights run the length of the corridor. In the medical bay, a man is dying on the next table. Somebody has hung the jacket up for you, where you'll see it when you open your eyes." }
  ],

  wake: {
    image: "images/medbay_dim_empty.jpg", rourke: "stayed", cause: "died with company",
    memory: "You told Rourke who you are. He put your collar straight.",
    choice: { text: "Tell the dying man the truth. He's the only one who can't repeat it.", effects: { cohesion: 4 } },
    text: () => `You get down close to his ear, where the others won't hear you.

"I'm not the Commander," you say. "I drive the bus."

You can see him think about it. It's a good deal to take in, on top of everything else. His name's on his pocket. It's Rourke. He looks at your face, and then at the jacket, and then his hand starts to come up off the table.

You think that he's going to point.

He takes hold of your collar. It's been folded under at the back, probably since the bus. He turns it the right way out, and he pats it flat. That's nearly all that he had left.

You stay with him. It takes twelve minutes.

"What did you say to him?" asks Dr. Lena Voss, afterward. "He's stopped fighting it. I couldn't get him to do that." Over by the hatch, Elias Kane would like to know that as well.`,
    choices: [
      { text: "\"I told him that we'd get there.\"", trust: { lena: 4 },
        reply: [{ who: "lena", text: `"People say that," says Lena. She pulls the sheet up. "They don't usually sound as if they'd done the route."` }] },
      { text: "\"I told him to mind the step.\"", effects: { cohesion: 2 }, trust: { elias: -2 },
        reply: `It was out before you could stop it. Nineteen years. They both look down at the floor. There isn't a step. Neither of them says so. You suppose that this is what it's like, being a commander.` }
    ]
  },

  says: {
    wake: { at: "last", line: () => `Somebody has said "Commander" twice now. You've been lying here with your eyes shut, waiting for the Commander to answer.` },
    intro_lena: { at: "end", line: () => `She looks at the jacket. "That's a size too big for you," she says. "You've lost weight. People do."` },
    intro_elias: { at: "last", line: () => `He looks at a photograph in his hand, and then at you, and then at the photograph. "You look different," he says. He puts it away. "Everybody does," he says.` },
    status: { at: "end", line: () => `You look behind you. You're going to have to stop doing that.` },
    lead_prompt: { at: "end", line: () => `"I'll tell you what bothers them," he says. "You say please."` },
    crisis: { at: "last", line: () => `They're all looking at you as if you'd know.` },
    history_elias: { at: "last", line: () => `He says all of this to the jacket.` },
    vault_sacrifice: { at: "last", line: () => state.flags.vault_sacrifice ? "" : `They're waiting for the Commander. You'd quite like to wait for the Commander, too.` },
    tug_berths: { at: "last", line: () => `You know them. You'd know them anywhere. They were at the last stop, with one case between them, and they weren't on your list. You'd told them that there would be another bus.` },
    act2_tether_sighting: { at: "end", line: () => `There's always one. You've pulled out, and you look in the mirror, and there's somebody running. You always used to stop.` },
    vess_boarding: { at: "end", line: () => `"Mind the step," you tell her. It's out before you can help it. She looks down, very carefully, and minds it.` },
    faction_split: { at: "last", line: () => `Nobody ever took sides on the bus. They all sat facing the same way.` },
    file_spent: { at: "last",
      fix: raw => raw.replace("Then he reads yours.", "Then he reads the one that's inside the collar of your jacket.")
        .replace(`"The Commander owned it when I asked," says Elias. "To me, with the door shut. That's not the same as this."`, state.flags.before_end === "told" ? `"You told them the rest yourself," Elias says to you. "This is the part that you left out."` : state.flags.before_told
          ? `"There's something else that you could tell them," Elias says to you. "You told me. I'm not going to do that part for you."` : `"The Commander owned it when I asked," says Elias. "To me, with the door shut. That's not the same as this."`),
      line: () => state.flags.before_end === "told" ? `They know that it isn't your name. You told them so at supper. You've got the Commander's place, all the same, and those two haven't got theirs.` : `It's a terrible thing that the Commander did. You've thought so ever since you first heard about it.` },
    final_choice: { at: "last", line: () => `You've never had to choose where it goes. It used to say on the front.` }
  },

  event: {
    head: "On every screen | The ship asks your security question || What do you answer?",
    image: "images/observation_bridge_alt_2.jpg",
    text: () => `It comes up on every screen at once.

HELLO, COMMANDER. WE'VE NOTICED SOMETHING UNUSUAL ABOUT YOUR ACCOUNT. TO KEEP YOU SAFE, PLEASE ANSWER YOUR SECURITY QUESTION. WHAT WAS THE NAME OF YOUR FIRST PET?

Under that it says that the pressure doors will be taking a short break until it hears from you.

Everybody looks at you quite kindly. It's an easy one.

You put your hands in the pockets of the jacket, to think. In the left one there's a ticket for some dry cleaning. In the right one there's a brass disc, on a ring, worn nearly smooth. It says BISCUIT. On the back it says, IF FOUND.${beforeCrew({
      amara: `"Ah, go on," says Amara. "Mine was a goat."`,
      elias: `Elias is reading the screen over your shoulder. "Unusual how?" he asks it.`,
      sela: `Sela is looking at your pocket.`
    })}`,
    choices: [
      { did: "biscuit", text: "Type BISCUIT.", effects: { integrity: 6, cohesion: 1 }, lean: { future: 1 },
        reply: `WELCOME BACK, COMMANDER. The doors go green, all the way down the ship. "Dog or cat?" somebody asks you. You say that it was a dog. You keep your hand round the disc for the rest of the day. You'd have liked to know.` },
      { did: "goldfish", text: "Type the name of yours.", effects: { cohesion: 7, integrity: -2 }, lean: { living: 1 },
        reply: `Yours was a goldfish, and its name was Bus. THAT DOESN'T MATCH OUR RECORDS, says the ship. "They never do," says somebody, and now they're all at it, a goat, and two cats, and a stick. It takes an hour and a crowbar to do the doors. It's the best night that you've had aboard.` },
      { did: "private", text: "\"That's private.\" Have the question taken out.", effects: { integrity: 4, cohesion: -2 },
        reply: `It comes out with two screws. Nobody asks. They do look at you. "I would have thought that was one of the easier ones," somebody says to somebody else, going away down the corridor.` }
    ]
  },

  leak: {
    text: () => `Elias is waiting for you in the corridor. He has the photograph out again. He holds it up beside your head, at arm's length, and shuts one eye.

"I've got the Commander's file here," he says. "I've had it since the pad. The Commander wanted a berth, and there wasn't one. So two people came off the list to make room. That's a signature." He shows you. It's a good one, with a line under it. "They should be here, and they aren't, and that's who did it."

He puts the photograph back.

"It's a very bad photograph," says Elias. He says it as though he's giving you something, and he'd like to see what you do with it.${beforeLeakEnd()}`,
    choices: [
      { text: "\"That isn't me. I drove the bus.\"", effects: { cohesion: -4 }, flag: { past: "owned", before_told: "elias" }, trust: { elias: 10 },
        reply: [{ who: "elias", text: `"I know," says Elias. "I've been on your bus." He looks up and down the corridor. "I was the one on the gate. There were six minutes left, and a ship with nobody to give the orders. I said 'Commander?' and you looked behind you." He shuts the folder. "Then you said yes. I've never been so grateful to anybody in my life. Don't tell them I said that."` }] },
      { text: "\"It was a long time ago.\"", effects: { cohesion: -6 }, flag: { past: "denied" },
        reply: [{ who: "elias", text: `"It was March," says Elias.` }, `He goes on standing there for a while, in case there's any more of it.`] },
      { text: "Ask what he wants for it. You think that's what a commander would say.", effects: { cohesion: -2 }, flag: { past: "deal" },
        reply: [{ who: "elias", text: `"That's very good," says Elias. "That's just how the other ones used to say it." He leaves that lying there between you. "Nothing yet," he says.` }] },
      { text: "Say good night to him.",
        reply: [{ who: "elias", text: `"Good night, Commander," says Elias. He leaves a space before the second word. It isn't a big one.` }] }
    ]
  },

  breath: {
    answer: "window", image: "images/corridor_variant_2.jpg",
    line: () => `You had this every winter, on the bus. Fifty people breathing, and the windows running with it, and something growing in the heater. Nobody ever sent for an engineer.`,
    choice: { text: "Open a window at the front, and a window at the back.", effects: { supplies: -8, cohesion: 1 }, lean: { living: 1 } },
    text: () => `Nobody says anything.

${isAlive("mira") ? `"That would work," says Mira. She says it slowly, as though it hurts. "It needs the damp. If there's a dry wind through the whole ship, from one end to the other, it will die in a day. Why would that work? I've got a degree."` : `Then somebody gets the drawings out, and looks at them for a long time, and says that there isn't actually any reason why it shouldn't work.`}

So you open one vent at the bow, by about the width of your hand, and one at the stern, and you let the reserve tanks blow through from end to end. It's nineteen below. It howls.

You've put them all in the common area, in every coat there is. It was the only way that you could think of to get the chairs in, two and two, with a gap down the middle. They're all facing the same way. Nobody has asked you why.${beforeRoll({
      amara: `Amara is handing round something to suck.`,
      tomas: `Tomas has begun to hum.`,
      sela: `Sela has the seat by the window. She got there early.`,
      jiro: `"Are we nearly there?" says Jiro. He isn't joking. He has the figures, and he'd like to compare them with yours.`,
      lena: `Lena has gone to sleep on somebody's shoulder, with her mouth open.`,
      vess: `Vess has never been on a bus. She thinks that it's wonderful.`
    })}

It takes twenty-six hours. You stand at the front the whole way, and hold on to the rail.`,
    choices: [
      { text: "Walk down the middle, and see that everybody's all right.", trust: { sela: 3, amara: 4 },
        reply: `You tuck in one coat, and move a bag out of the way of somebody's feet. You're about halfway along before you notice what your hand is doing. It's asking to see their tickets. One of them gives you a bandage wrapper, quite solemnly, and you check it.` },
      { text: "Tell them all to hold tight.", trust: { tomas: 4, lena: 3 },
        reply: `They do. It's silly. There isn't anything to hold on to. But every hand goes out and gets hold of the chair in front, all at once, and for a second you could swear that you felt her pull out.` }
    ],
    after: `The air's dry, and it doesn't smell of anything. The chairs are still in twos. Nobody has liked to move them, and there's some feeling about who gets the front.`
  },

  custody: {
    answer: "asked", image: "images/vault_interior_alt.jpg",
    line: () => `They've finished telling you why none of it works. They've left a gap at the end, for what the Commander thinks.`,
    choice: { text: "\"I don't know. Does anybody?\"", effects: { cohesion: -2, integrity: -3 } },
    text: () => `You've never heard a silence like it. It goes on until somebody coughs.

You don't think that a commander has ever said that to them before. It takes them a moment to see that it's a real question.${beforeCrew({
      amara: `"Well," says Amara. "There's the ice."`,
      mira: isAlive("amara") ? `"What ice?" says Mira.` : `"There's some ice," says Mira.`,
      sela: iceFirst("sela") ? `"There is ice on Deck 3," says Sela, "behind the seal. It was water, when the breach came. I have been going there to look at it."` : `"On Deck 3," says Sela, "behind the seal. It was water, when the breach came. I have been going there to look at it."`,
      jiro: iceFirst("jiro") ? `"There's ice on Deck 3," says Jiro. "I don't know how thick." He has already got his pencil out.` : `"How thick?" says Jiro. He has already got his pencil out.`,
      tomas: iceFirst("tomas") ? `"There's ice on Deck 3," says Tomas. "I've been meaning to say."` : `"I've been meaning to say about that ice," says Tomas.`,
      vess: `"You want to put something hot next to ${iceFirst("vess") ? "the ice on Deck 3" : "it"}," says Vess. "I could have told you that. I thought you had a reason."`,
      elias: `Elias takes the keys to Deck 3 off his belt, and puts them down in the middle of the floor. "${iceFirst("elias") ? "There's ice behind the seal. " : ""}It wasn't on anybody's list," he says. "I thought you all knew."`,
      lena: `"Eleven tons," says Lena. "I fell over it in the first week. I put it in the accident book. Does nobody read the accident book?"`
    })}

It takes them four minutes. There are eleven tons of ice in a part of the ship that nobody counts any more, and every one of them had known one thing about it, and they'd all been waiting to be asked.

You run the heat through it. It ticks, and it cracks, and it begins to drip. By the evening the hatch is cold, and somebody has thought to put a bucket under it, and then a tank.

You haven't done anything at all. You held the lamp.`,
    choices: [
      { text: "Write down whose idea each bit of it was.", effects: { supplies: 3 }, trust: { mira: 4, jiro: 4 },
        reply: `It takes up most of a page. They crowd round to see that you've spelled them right. At the bottom there's a line for the officer in charge, and you write, "Asked."` },
      { text: "\"Why didn't anybody say?\"", effects: { supplies: 3 }, trust: { elias: 4, amara: 4 },
        reply: `They look at each other. "You're the Commander," one of them says, in the end. "We thought that you knew." You tell them that if they ever think that again, they're to come and check.` }
    ],
    after: `Since then, when you come into a room, people tell you things. It turns out that they'd been saving them up.`
  },

  late: {
    image: "images/corridor_variant_3.jpg",
    who: {
      sela: {
        text: () => `"There is no step," says Sela.

You've just said it again. You'd come through the hatch in front of her.

"There was one on the bus," she says. "I sat behind you. You had a picture by the wheel, of a goldfish. When we came to the gate you got down and helped everybody with their bags, and the man called you Commander, and you went back and turned your lights off, so that the battery would not go flat." She has thought about how to say this. You can tell. "I have known since the second day. I did not mention it. I thought that perhaps nobody had told you."`,
        choices: [
          { end: "told", text: "Tell all of them, tonight, at supper.", trust: { sela: 5 },
            reply: COAT_SUPPER },
          { end: "kept", text: "Ask her to go on not mentioning it.", affinity: { sela: 5 },
            reply: [{ who: "sela", text: `"Yes," says Sela. "It is not a secret. It is only a thing that I know." She steps over the sill. She lifts her foot up quite high, about as high as the step on a bus.` }] }
        ]
      },
      mira: {
        text: () => `"I have to balance the ship," says Mira. "I've got everybody's weight. I had them from the pad, and I had them again last week." She has a clipboard, and she's holding it against her chest. "People get lighter. That's normal. You've got two centimeters shorter."

You tell her that it's the gravity.

"And you brake for corners," says Mira. "When we walk. You slow down, and you look over your left shoulder. I've watched you do it for weeks, and I couldn't think what it was like. Then last night I was nearly asleep." She has gone pink. "It was the number three. From the terminal. I always had the seat over the wheel."`,
        choices: [
          { end: "told", text: "Tell all of them, tonight, at supper.", trust: { mira: 5 },
            reply: COAT_SUPPER },
          { end: "kept", text: "Ask her what she's going to put down.", affinity: { mira: 5 },
            reply: [{ who: "mira", text: `Mira thinks. She writes something on the clipboard, and turns it round. MEASUREMENT ERROR, it says. "I've never put that before," she says. "I'd always been afraid that I would enjoy it."` }] }
        ]
      },
      jiro: {
        text: () => `Jiro has asked if he can see you. He stays standing.

"I've kept a record of your orders," he says. "It's for the log. 'Coming up on the left.' 'Hold tight, please.' On the fourth you told me that there was a diversion." He turns over a page. "I thought that it was naval."

He has a very small piece of paper folded up in his notebook. It's a ticket. It says ADULT, SINGLE, PAD.

"You gave me the wrong change," says Jiro. "I went back to tell you, and you were wearing a jacket. So I didn't."`,
        choices: [
          { end: "told", text: "Tell all of them, tonight, at supper.", trust: { jiro: 5 },
            reply: COAT_SUPPER },
          { end: "kept", text: "Give him his change.", affinity: { jiro: 5 },
            reply: [{ who: "jiro", text: `It's forty cents. You've still got it, in the pocket of your own trousers. Jiro counts it. "Thank you," he says. "That has been bothering me." He tears the page out of the log, and folds it, and gives it to you.` }] }
        ]
      }
    }
  },

  quiet: `At the terminal you used to go down the bus, and wake up the ones who'd dropped off. You look along the blankets. You let them sleep.`,
  ends: {
    told: () => `Everybody aboard knows that you drove the bus. They still call you Commander. You've asked them not to, and they say, "Yes, Commander," and they all mind the step.`,
    kept: known => known && state.flags.before_told && state.flags.before_with !== "elias" && isAlive("elias") ? `Two people aboard know who you are, and neither of them has ever mentioned it to the other. They lift their feet up a bit high, that's all, when they come in.`
      : known ? `One person aboard knows who you are. They've never said a word about it to anybody else. They lift their feet up a bit high, that's all, when they come in.`
      : state.flags.before_told && isAlive("elias") ? `Two people aboard knew who you were, and never said. Only Elias is left now who does. He still looks relieved when you turn round.`
      : `Somebody aboard knew who you were, and never said. There's nobody now who does. You've found that you miss it.`,
    none: () => state.flags.before_told && isAlive("elias") ? `Elias has never told anybody who you are. He still says "Commander" as though he's asking, and he still looks relieved when you turn round.`
      : `Nobody has ever asked. The jacket has got your elbows in it now. Every so often you find that you've turned round, to see who they were talking to, and there's only you.`
  }
};
