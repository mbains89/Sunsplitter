// Sunsplitter — scenes-111.js
// SUN-COMMANDER-PAST-01: BEFORE.bench, a judge. Words only; the scenes and their declaration are in src/scenes-110.js.
// CANON ADDED, true only in runs that pick it: berths were appealed in a school gym, four minutes each, 611 of them, and three
//   were granted. The two growers that Elias struck off were numbers 406 and 407. One of the three was Sela.

BEFORE.bench = {
  name: "A judge",
  about: "You heard everybody who wanted a berth. They had four minutes each.",
  card: "once a judge",
  fact: "Before the ship you heard six hundred and eleven appeals for a berth, and granted three. Then you were given one.",
  trust: { elias: 6, lena: -4, sela: 6 },
  slides: [
    { art: "images/art_r2_empty_berths.jpg", alt: "Two rows of made-up bunks with no one in them, bags left on the floor.",
      text: "Bunks made up for thousands. Six hundred and eleven people came to ask you for one. You had a folding table, in a school gym, and a bell. They had four minutes each." },
    { art: "images/abandoned_sealed.jpg", alt: "A sealed hatch in an empty corridor.",
      text: "You said yes to three of them. On the last day somebody told you that you had a berth of your own. You didn't ask whose it had been." },
    { art: "images/onboarding_background.jpg", alt: "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side.",
      text: "Alarm lights run the length of the corridor. In the medical bay, a man is dying on the next table. You think that you can hear a bell, and you open your eyes." }
  ],

  wake: {
    image: "images/medbay_dim_empty.jpg", rourke: "stopped", cause: "ordered to stop treatment",
    memory: "You asked Rourke what he wanted. He squeezed once, and you let him stop.",
    choice: { text: "Ask the dying man what he wants. You always asked them that.", effects: { cohesion: 3 } },
    text: () => `You lean over him, and it comes out the way it always came out. "You have four minutes," you say. "What are you asking for?"

In the gym nobody ever answered that. They told you about their children. They told you what they were good at.

He can't talk. He has got hold of two of your fingers. You tell him to squeeze once if he wants them to stop, and twice if he wants them to go on. Then you wait, and for the first time in your life you don't look at the clock.

He squeezes once. It hurts.

Lena has seen it. She takes her hands away. "I'd have gone on," she says. "I want that written down."

Over by the hatch, Elias Kane is looking at you. "I know that voice," he says. "I had the office next to that gym. I got it through the wall for nine days."`,
    choices: [
      { text: "Write on his chart that it was granted.", trust: { lena: 4 },
        reply: `You find a pen. You write APPEAL GRANTED, and the time. It's the fourth that you've ever given. It took him under a minute.` },
      { text: "Ask what he was called.", effects: { cohesion: 2 },
        reply: [{ who: "lena", text: `"Marcus Rourke," says Lena. "Docking crew."` }, `You never asked them that, in the gym. They had numbers. It was supposed to be fairer.`] }
    ]
  },

  says: {
    wake: { at: "last", line: () => `Your hand is lying flat on the blanket, feeling for a bell.` },
    intro_lena: { at: "end", line: () => `She picks up her pen, and puts it down again. "One of my nurses was number ninety-eight," she says. "She told me that you were very polite."` },
    intro_elias: { at: "last", line: () => `"Six hundred and eleven of them, and I never once heard you raise your voice," he adds. "I used to wait for it."` },
    status: { at: "last", line: () => `They've stopped a little way off, and they've left a space in front of you. It's about as wide as a folding table.` },
    lead_prompt: { at: "end", line: () => `"And two of them have asked me if you've still got the bell," he says.` },
    crisis: { at: "end", line: () => `You don't need to look at a clock. You know exactly how long four minutes is.` },
    history_elias: { at: "last", line: () => `"You've met them," he says. "Four hundred and six, and four hundred and seven. They'd come to ask why they weren't on the list any more. You told them that the list was in order. It was. I'd just finished putting it in order."` },
    vault_sacrifice: { at: "last", line: () => state.flags.vault_sacrifice ? "" : `Nobody's saying anything now, here or on the intercom. You know that quiet. It's how people sound when they've worked out that it's going to be you.` },
    tug_berths: { at: "last", line: () => `There's a slip of paper taped up under the lamp. You know it by the color. It's from the gym. There are two numbers on it, four hundred and six and four hundred and seven. They'd asked if they could come in together. You had said yes to that.` },
    act2_tether_sighting: { at: "end", line: () => `He hasn't asked you for anything. He doesn't know that there's anybody to ask. You find that you've started to count, all the same, and you're already at three minutes.` },
    vess_boarding: { at: "end", line: () => `"Who decides if I can stay?" she asks. They all look at you. It takes you about a second. You'd had no idea that it could be so quick.` },
    faction_split: { at: "last", line: () => `${closeSupper() || visibleLivingCrewCount() <= 4 ? `They've` : `Each table has`} kept you a chair, at the end, where you can see everybody's face. You know that chair.` },
    file_spent: { at: "last", line: () => `You had heard both voices before, on a Tuesday. You'd rung the bell in the middle of the second one.` },
    final_choice: { at: "last", line: () => `Nobody is going to ring a bell. You had always thought that it would be easier that way.` }
  },

  event: {
    head: "Main corridor | They want you to settle a quarrel || How do you settle it?",
    image: "images/corridor_variant_2.jpg",
    text: () => `It starts with a blanket. ${isAlive("amara") && isAlive("elias") ? "Amara does you Elias's voice. \"That's ship's property.\" It's very good. Elias doesn't say anything. He has folded the blanket seam to seam." : "One of them says that it's theirs, and another says that it's the ship's."} They've both come to your cabin about it, and there's a queue behind them.

By the evening there's a table in the corridor. You didn't put it there. It has one chair on your side and one on the other. In the middle, on a folded cloth, there's a bell. It has come off the galley timer.

You look at that for a while.${beforeCrew({
      sela: `"I like to know how many mornings I have," says Sela.`,
      mira: `Mira has a cup with two names on it. "I can prove which one is older," she says. "I've brought photographs."`,
      lena: `Lena has made herself a number, out of the back of a dressing. It's number one. "I'm not queueing twice," she says.`
    })}`,
    choices: [
      { did: "heard", text: "Hear all of them, for as long as they want. Leave the bell alone.", effects: { cohesion: 7, supplies: -3 }, lean: { living: 1 }, affinity: { sela: 3 },
        reply: `It takes until four in the morning. The blanket goes to whoever is coldest, and that changes, so there's a list. Somebody cries about a mug. At the end you ask if there's anybody else, and it turns out that you were hoping there was.` },
      { did: "bell", text: "Four minutes each. Ring it.", effects: { integrity: 6, cohesion: -3 }, lean: { future: 1 },
        reply: `You're good at this. You'd forgotten. It's eleven disputes in forty-four minutes, and every one of them is settled, and they all go back to work. Nobody says thank you. They didn't in the gym, either.` },
      { did: "none", text: "Put the bell down the recycler. They can settle it themselves.", effects: { cohesion: 2, integrity: 2 },
        reply: `It rings all the way down. Then there's a silence. Then somebody says, "Well, who had it last?" and they do it out there in the corridor. It takes them three hours, and they're quite rude to each other, and nobody comes to get you.` }
    ]
  },

  leak: {
    text: () => `Elias is waiting for you in the corridor. He has found a folding chair from somewhere, and he has put it where you'd have to walk round it.

"I had the list, and you had the gym," he says. "I'd strike them off, and they'd go next door and ask you why. I could hear the bell go. Six hundred and eleven. You let three of them on."

He has a folder on his knee, and he squares up the edges.

"Then they offered you a berth. You'd told six hundred and eight people that there weren't any." He waits. It's about as long as you used to wait. "Two people came off my list, so that there'd be one. You didn't ask me who. You could have. I was only next door."${beforeLeakEnd()}`,
    choices: [
      { text: "\"I should have asked.\"", effects: { cohesion: -4 }, flag: { past: "owned" },
        reply: [{ who: "elias", text: `"Yes," says Elias. He writes that down, and the time. "That's all most of them wanted to hear, you know. I could have told you that, too."` }] },
      { text: "\"They had four minutes each. It was the same for everybody.\"", effects: { cohesion: -6 }, flag: { past: "denied" },
        reply: [{ who: "elias", text: `"It was," says Elias. "It was my rule. I got it off a parking meter." He folds up the chair. He seems to have hoped for something else.` }] },
      { text: "Ask him what he wants for it.", effects: { cohesion: -2 }, flag: { past: "deal" },
        reply: [{ who: "elias", text: `"Nothing yet," says Elias. "When I do, I'll come and sit down in front of you, and I'll have a number. You'll know what to do."` }] },
      { text: "Walk round the chair.",
        reply: [{ who: "elias", text: `"Next," says Elias, behind you, very quietly.` }] }
    ]
  },

  breath: {
    answer: "hearing", image: "images/corridor_pressure_3.jpg",
    line: () => `They've formed a queue. Each of them has come to give you a name for the trunks, and each time it's their own.`,
    choice: { text: "Hear them all. Then send everybody in, ten minutes each, and you first.", effects: { supplies: -5, cohesion: 1 }, lean: { living: 1 } },
    text: () => `You don't use a bell. It takes two hours.${beforeRoll({
      lena: `Lena says that she knows what it does, so it wouldn't be a surprise.`,
      elias: `Elias says that he's the one they'd miss least. He waits for somebody to argue, and somebody does.`,
      mira: `Mira says that she's the right width.`,
      tomas: `Tomas says that he'd quite like a turn at something.`,
      amara: `Amara says that she's had a good go of it, and she isn't being brave, she's only being fair.`,
      jiro: `Jiro has worked it out, and it's him, and he shows you the working.`,
      sela: `Sela says that she isn't down for any post, and that this would be one.`,
      vess: `Vess says that it can't be worse than what she's used to breathing.`
    })}

You sat in that gym for nine days, and listened to people tell you why it ought to be them. This is the first time that anybody has been asking for the short straw.

So you give your ruling. They're all right. Nobody gets the trunks. Everybody gets ten minutes of the trunks, and then somebody else does, round and round the clock, until it's done. Ten minutes isn't long enough to hurt you. Forty would be.

You put yourself down first, so that it's in writing.

It takes six days. There's always somebody going in, and somebody coming out, and somebody holding the light.`,
    choices: [
      { text: "Time it yourself, all six days. Nobody goes over.", trust: { lena: 5, tomas: 3 },
        reply: `You've got the watch off the medbay wall. When it says ten minutes you bang on the pipe, and a pair of boots comes out backward. It's the only time that you've ever cut anybody off and been thanked for it.` },
      { text: "Take the last ten minutes as well.", trust: { elias: 5, mira: 3 },
        reply: `There's nothing left in there by then. It's clean from end to end, and it's quiet, and you lie on your front in the dark and listen to them all talking at the other end. Somebody bangs on the pipe at nine.` }
    ],
    after: `Nobody had more than ten minutes of it at a time. Everybody has the same cough. It goes round the table at breakfast, from one to the next, like the salt.`,
    kept: `Every name on it went into the trunks, and none of them went in twice running.`
  },

  custody: {
    answer: "ruling", image: "images/vault_interior_alt.jpg",
    line: () => `Everybody has said what the ring can't stand. You notice that there are two sides to this, and one of them hasn't spoken.`,
    choice: { text: "Hold a hearing. Somebody has to speak for the vault.", effects: { embryos: -6, supplies: -3, cohesion: 1 } },
    text: () => {
      const said = {
        sela: `"They cannot come," says Sela, "so I will say it for them. They would like..." She stops. "No. I was going to give you their answer. Nobody has asked them. I have not asked them, either."`,
        jiro: `"There are more of them than of us," says Jiro. "They're also younger." He looks at his notes. "That's all I've got. I thought that there would be more."`,
        elias: `"They haven't got anybody," says Elias. "That's it. That's the case." He sits down, and then he gets up again. "They're not any trouble," he adds.`,
        tomas: `"I've sat with people who couldn't speak up," says Tomas. "You look at what they've got left, and you say that. This lot have got everything left. That's their case."`,
        amara: `"They're seed," says Amara. "You don't eat your seed, love. But you don't let the farmer starve and leave the seed to get on with it, either. I'm no good at this. I've done both sides."`
      }, who = Object.keys(said).find(isAlive);
      return `You have the hatch at your back, with the heat coming off it, and everybody else on the deck in front. It's the wrong way round for a court. It'll do.

${who ? said[who] : `Nobody wants to do it. In the end you read out the manifest, all of it, one line at a time, and that seems to be enough.`}

There isn't a sound after that, except for the metal ticking.

You take an hour. Then you give it to them in writing. The outer racks will give up some of their cold. The ring will take some of the heat. Neither of them will take all of it, and neither of them will like it, and both of them can stand it. Under that you put your reasons. There are four pages of them.

You were never asked for reasons, in the gym. You'd never offered.`;
    },
    choices: [
      { text: "Read the reasons out loud, to everybody who has to live with them.", trust: { amara: 4, tomas: 4 },
        reply: `It takes a quarter of an hour. Somebody argues with page three, and they're right, and you cross it out and write in the new one while they watch. Nobody ever saw you do that before.` },
      { text: "Read them out to the vault.", trust: { sela: 5, jiro: 3 },
        reply: `You go in and do it on your own, with your breath coming out white. You feel ridiculous until about the second page. When you come out, they've all been standing on the other side of the hatch, and they get out of your way very quickly.` }
    ],
    after: `It's written down, on four pages, by the hatch. People stop and read it with a cup in their hand. Somebody has corrected the spelling.`
  },

  late: {
    image: "images/observation_reckon_2.jpg",
    who: {
      sela: {
        text: () => `Sela has brought you a slip of paper. It's gone soft, and it has a number on it. Two hundred and twelve.

"You will not remember," she says. "I had written out what I wanted to say, and it was too long. So I told you that the sun would go on without us, and that I would like to see where it went. Then you rang the bell. And then you said yes."

You do remember. You'd had your hand on the bell already.

"I have thought about whether I owe you for it," says Sela. "I do not believe that I do. I think that it was only correct. But there were six hundred and eight others, and I would like to know if you ever think about it."`,
        choices: [
          { end: "names", text: "\"Every night. I only know their numbers.\"", trust: { sela: 5 },
            reply: [{ who: "sela", text: `"Then we will start with those," says Sela. She sits down, and gets out her yellow pencil. "One," she says, and writes it on the wall, quite small, to leave room.` }] },
          { end: "yes", text: "\"I think about the three.\"", affinity: { sela: 5 },
            reply: [{ who: "sela", text: `Sela thinks about that. "It is a better number to go to sleep on," she says. She holds out the slip, and when you take it she shakes your hand, as you're supposed to when it's over.` }] }
        ]
      },
      lena: {
        text: () => `Lena puts something down in front of you. It's a list, in her writing.

"My nurses," she says. "Eleven of them went to that gym. I told them to go. I said that you'd be sensible." She has put the numbers next to the names. "I've never asked you about it. I'd like to do it once, and then I'd like to not talk about it for the rest of my life."

She pulls up the other chair, and sits, and folds her arms.

"So. I've got four minutes," says Lena. "Off you go."`,
        choices: [
          { end: "names", text: "Read all eleven names out loud.", trust: { lena: 5 },
            reply: [`It doesn't take four minutes. It takes less than one. You both sit there for the rest of it.`, { who: "lena", text: `"Right," says Lena, and picks up the list, and washes her hands.` }] },
          { end: "yes", text: "\"I was wrong about most of them. I'm trying to say yes more.\"", affinity: { lena: 5 },
            reply: [{ who: "lena", text: `Lena looks at you over the list for a long time. "You are, actually," she says. "I'd put it down to the air."` }] }
        ]
      },
      tomas: {
        text: () => `"I sent you some," says Tomas. He has sat down next to you without asking. "From the hospital. The ones who could walk. I told them there was somebody with a table, who'd hear them out."

He looks at his hands.

"They all came back. They said that you'd been very fair." He turns one hand over. "I've thought about that word a lot. I'd have liked it better if one of them had said that you were in a temper."`,
        choices: [
          { end: "names", text: "Ask him who they were.", trust: { tomas: 5 },
            reply: [{ who: "tomas", text: `He tells you. He remembers every one, and what they did for a living, and what was wrong with them. It takes most of the night. "There," says Tomas. "Now if I forget one of them, I can come and ask you."` }] },
          { end: "yes", text: "\"I'm in a temper now, if it helps.\"", affinity: { tomas: 5 },
            reply: [{ who: "tomas", text: `Tomas laughs so hard that he has to hold on to the table. "It does," he says. "It does help, God forgive me. Stay like that."` }] }
        ]
      }
    }
  },

  quiet: `Nobody asks you for anything. After a while you notice that it has been a good deal longer than four minutes.`,
  ends: {
    names: () => `There's a list of numbers on the wall outside your cabin, from one to six hundred and eleven. When anybody remembers a name, they write it in.`,
    yes: () => endingAhead() === "Fracture" ? `People stop at your door, and say what they want in four words. You say yes more often than you should. They've gone before you've said it.` : `People still come to your door and ask you for things. You say yes more often than you should. You've found that the ship can stand it.`,
    none: () => `Now and then somebody comes to your door, and stops, and says what they want very fast. You've told them that there isn't a bell. They look for it anyway.`
  }
};
