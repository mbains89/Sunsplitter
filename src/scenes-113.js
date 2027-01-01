// Sunsplitter — scenes-113.js
// SUN-COMMANDER-PAST-01: BEFORE.boat, a captain who lost a ship. Words only; the scenes and their declaration are in src/scenes-110.js.
// CANON ADDED, true only in runs that pick it: the ore carrier Patience, thirty-one aboard. The Commander shut a door with six
//   people behind it, and twenty-five came home. The door had a microphone. The inquiry never asked about the eleven minutes.
//   The two growers that Elias struck off had written in to ask if they'd be safe.

BEFORE.boat = {
  name: "A captain",
  about: "You've had a ship before. You lost it. You got most of them home.",
  card: "late of the Patience",
  fact: "You had a ship before this one. You shut a door with six people behind it, and you brought twenty-five home.",
  trust: { elias: 6, jiro: 5, lena: 4, amara: -5 },
  slides: [
    { art: "images/debris_field_2.jpg", alt: "Wreckage drifting in the dark.",
      text: "This isn't your first ship. The first one was the Patience. She carried ore, and there were thirty-one of you." },
    { art: "images/abandoned_sealed.jpg", alt: "A sealed hatch in an empty corridor.",
      text: "You shut a door, and there were six people on the other side of it. You brought twenty-five home. It took the inquiry four months to say that you'd done everything right." },
    { art: "images/onboarding_background.jpg", alt: "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side.",
      text: "Alarm lights run the length of the corridor. You know that color. In the medical bay, a man is dying on the next table, and you've counted the doors before you open your eyes." }
  ],

  wake: {
    image: "images/abandoned_sealed.jpg", rourke: "ignored", cause: "died while command was taken",
    memory: "Rourke died while you were trying the hatch.",
    choice: { text: "Get up. Find out if that hatch opens from the inside.", effects: { cohesion: -2, integrity: 3 } },
    text: () => `Elias Kane is leaning on it. "Move," you say, and he moves, before he has worked out who said it.

You put both hands on the wheel. You shut the hatch, and you open it. Then you shut it again and put your shoulder to it, the way you would if you couldn't see. It opens. It sticks a little at the end.

You're doing it for the third time when the noise behind you stops.

Dr. Lena Voss says what time it is, out loud, to nobody. There's the sound of a sheet.

Elias hasn't been watching the table. He has been watching your hands.

"Which ship was it?" he says.`,
    choices: [
      { text: "\"The Patience.\"", trust: { elias: 5 },
        reply: [{ who: "elias", text: `Everybody has heard of that one. Elias doesn't say so. He puts his own hands on the wheel, where yours were, and he shuts it and opens it. He does it twice.` }] },
      { text: "Go back and stand with the dead man.", effects: { cohesion: 2 }, trust: { lena: 3 },
        reply: [{ who: "lena", text: `Lena has already closed his eyes. She doesn't say anything about the hatch. She moves along a little, so that there's somewhere for you to stand.` }, `His name was Rourke. He was docking crew. You add him to the ones you count.`] }
    ]
  },

  says: {
    wake: { at: "last", line: () => `You lie still and listen to her, the way you would to somebody's chest. There's something open that ought to be shut, forward, on the left. She isn't the Patience. You listen again, to make sure.` },
    intro_lena: { at: "end",
      fix: raw => !state.memories.includes(before().wake.memory) ? raw : raw.replace("Rourke died while you were asking for a report.", "Rourke died while you were trying the hatch.").replace("He died in the middle of your question", "He died while you had your back to him").replace("She has written down which one.", "She has written down what you were doing."),
      line: () => `${opensOtherwise() || (toldAgain() && !toldThird()) ? "" : "She has turned to go, and she turns back. "}"They teach the Patience," she says. "I had a whole afternoon on it. I'd have shut it, too. I wouldn't have slept, either.${opensOtherwise() ? "" : " I'd give you something, but I haven't got anything."}"` },
    intro_elias: { at: "last", line: () => `"They asked me about you," he says. "When they wanted somebody for this. I told them to pick the one who'd already shut a door."` },
    status: { at: "last", line: () => `You've counted them twice before you notice that you're doing it. On the last ship it used to come out at twenty-five. You'd do it again, every time, in case.` },
    lead_prompt: { at: "end", line: () => `"There's a joke, as well," he says. "It goes, have you heard, the Commander's lost Patience." He doesn't smile. "I thought that you'd sooner get it from me."` },
    crisis: { at: "last", line: () => `There are two people, and there's a door. You've had this one before. It was six, the last time.` },
    history_elias: { at: "last", line: () => `"They'd written in," he says. "When they heard who had the ship. They'd read about you, and they wanted to know if they'd be safe. It was a very polite letter. Somebody had to come off, and I had it on my desk."` },
    vault_sacrifice: { at: "last", line: () => state.flags.vault_sacrifice ? "" : `Two rooms, and one door. You know how this goes. You know how it sounds afterward, too, and how long for.` },
    tug_berths: { at: "last", line: () => `Before you go, you try their hatch. You shut it, and you open it. It works. It would always have opened. There just hadn't been anything outside it.` },
    act2_tether_sighting: { at: "end", line: () => `Nobody on the Patience had a green light. You'd have seen it. You went on looking for quite a long time.` },
    vess_boarding: { at: "end", line: () => `Before she'll come any farther she puts one hand on the edge of your hatch, and swings it, to see if it sticks. Then she looks up. You've got your hand on hers.` },
    faction_split: { at: "last", line: () => `You count them. It comes out the same both times, and you still look at the door.` },
    file_spent: { at: "last", line: () => state.past_known_by?.elias ? `They'd only wanted to know if they would be safe with you. You suppose that they were the first people to ask.` : `The two of them had written in, before the launch, when they heard who had the ship. They'd only wanted to know if they would be safe with you.` },
    final_choice: { at: "last", line: () => `You've brought a crew home once before. There were twenty-five of them, and people shook your hand for it. ${state.flags.crisis === "vent" ? "This time you were going to do it without shutting anything." : "This time you'd like to do it without shutting anything."}` }
  },

  event: {
    head: "Main corridor | You run a drill at three in the morning || What do you tell them?",
    image: "images/corridor_variant_3.jpg",
    text: () => `At three in the morning you sound the alarm, on every deck. You're standing at the end of the corridor with a stopwatch.

There are nine pressure doors between the berths and the bow. You want every one of them shut, with everybody on the right side of it.${beforeCrew({
      lena: `Lena comes out with a bag in each hand and one boot on. She takes one look at you. "Oh, you utter swine," she says, and keeps running.`,
      mira: `Mira does door four and door five on her own. She's asleep. You can tell, because she says thank you to them.`,
      elias: `Elias was already up. He'd been expecting it. He'd been expecting it every night since the launch.`,
      amara: `Amara gets as far as door seven, and goes back for something. It shuts behind her. She looks out at you through the little window, with a tray of seedlings in her arms.`
    })}

It takes them four minutes and ten seconds.

"It was forty-one seconds, on the Patience," you hear yourself say. Nobody asks you how many of them were on the right side.`,
    choices: [
      { did: "drilled", text: "Again. Until it's forty-one.", effects: { integrity: 8, cohesion: -4 }, lean: { future: 1 },
        reply: `It takes eleven goes. It's nearly breakfast by then. The last time, it's thirty-nine, and they're all on the right side. They stand there in their socks, getting their breath back. Then, very slowly, one of them begins to grin.` },
      { did: "told", text: "Tell them why.", effects: { cohesion: 5, integrity: 2 }, lean: { living: 1 },
        reply: `You tell them the six names. You've never said them to anybody who wasn't taking notes. It's quiet for a bit. Then somebody says, "Again, then," and it isn't you.` },
      { did: "alone", text: "Send them back to bed. Walk the doors yourself.", effects: { integrity: 5 },
        reply: `You do all nine, and then you do them every night. After a week there's a cup of something hot waiting at door five, with a saucer on it. You never see who leaves it.` }
    ]
  },

  leak: {
    text: () => `Elias is waiting for you in the corridor, beside one of the pressure doors. He has left it exactly half open.

"I've read the inquiry," he says. "All four hundred pages. They cleared you. There ought to be four hundred and one."

He takes a sheet out of the folder. You can see that it's a transcript. There's hardly anything on it, only times.

"That door had a microphone on it," says Elias. "You could hear them. It goes on for eleven minutes. Nobody at the inquiry ever asked you about it, and you noticed that they hadn't, and you never said. Then they gave you the biggest ship there was."${beforeLeakEnd()}`,
    choices: [
      { text: "\"I heard them. All eleven minutes.\"", effects: { cohesion: -4 }, flag: { past: "owned" },
        reply: [{ who: "elias", text: `Elias puts the page away. "I listened to it once," he says. "I got to four." He opens the door for you, all the way, and holds it until you've gone through.` }] },
      { text: "\"I got twenty-five of them home.\"", effects: { cohesion: -6 }, flag: { past: "denied" },
        reply: [{ who: "elias", text: `"I know," says Elias. "I went to see some of them. They gave me a cup of tea, and they said that you were a very good captain." He waits. "I've never seen people drink tea so quietly."` }] },
      { text: "Ask him what he wants for the page.", effects: { cohesion: -2 }, flag: { past: "deal" },
        reply: [{ who: "elias", text: `"Nothing yet," says Elias. "When there's a door, and I tell you that it's time, I might want you to listen to me. I'd like to think that you would."` }] },
      { text: "Shut the door between you.",
        reply: `It takes you three seconds, and he doesn't try to stop it. You stand there with your hand flat on the steel. He knocks, just once, to see what you'll do.` }
    ]
  },

  breath: {
    answer: "doors", image: "images/corridor_variant_3.jpg",
    line: () => `You look at the chalk. They've all been looking at a loop. You can only see nine doors, and the air on each side of them.`,
    choice: { text: "Do it door by door. Empty a room, shut it, kill what's in it, and count everybody through.", effects: { integrity: -3, supplies: -4 } },
    text: () => {
      const late = {
        amara: `It's Amara. She has gone back for the tomatoes. She comes round the corner sideways, with a tray on each arm, saying, "I know, I know, I know."`,
        jiro: `It's Jiro. He comes round the corner at a walk, writing something down. "I had thirty-one seconds," he says. Then he sees your face, and he runs the last part.`,
        mira: `It's Mira. She had stopped to tighten something. She comes round the corner on one foot, with a wrench in her teeth.`,
        lena: `It's Lena. She'd gone to look under the bunks, to be certain. She comes round the corner very fast and very angry, because there wasn't anybody under the bunks.`,
        sela: `It's Sela. She had stopped to write the date on the wall. She comes round the corner with paint on her hands, and she isn't hurrying, because nobody ever told her what happens.`,
        tomas: `It's Tomas. He comes round the corner as fast as he can, which isn't very. "Go on without me," he's saying. "Go on. Shut the thing." He can see that you aren't going to.`,
        elias: `It's Elias. He had gone back to check behind you. He comes round the corner backward, still checking.`,
        vess: `It's Vess. She had stopped to listen for anybody else. She comes round the corner with her head on one side.`
      }, who = Object.keys(late).find(isAlive);
      return `You have one rule. Nobody shuts a door until you've said all the names, and all the names have answered.

It works like this. Everybody goes forward one room, and the door shuts, and the room behind them is opened to space. When it's been cold for long enough you let the air back in, and nothing's growing in it. Then you all go on to the next one. It takes three days. They carry their mattresses.

At door seven the count comes out one short.

There's a clock on the wall, and it has forty seconds on it. Your hand's on the wheel. You've gone very cold, and everything has got extremely clear. You say the names again. There's one that doesn't answer.

You don't shut the door.

The clock gets to nine.

${who ? late[who] : `Then somebody answers. They'd been answering all along. You hadn't been able to hear it.`}

You shut it at four. Nobody says anything. You find that you're sitting on the deck.`;
    },
    choices: [
      { text: "Say the names again, from the beginning.", trust: { jiro: 4, vess: 4 },
        reply: `You go through all of them, from down there on the floor, and every one of them answers. It's a bit louder than it needs to be. By the end of it somebody has got hold of the back of your collar, and doesn't seem to be going to let go.` },
      { text: "Tell them that you would have shut it.", trust: { elias: 5, lena: 3 },
        reply: [`"At one," you say. "I'd have shut it at one." Nobody moves away from you. You'd been ready for that.`, { who: "lena", text: `"I know," says Lena. "That's why I was counting out loud. I wanted you to have some company."` }] }
    ],
    after: `There are nine doors on this deck. People have got into the way of touching each one as they go through it, and saying their own name.`
  },

  custody: {
    answer: "rolled", image: "images/ship_exterior_2.jpg",
    line: () => `You had this on the Patience, the year before. One side of her was cooking, and nobody had any bright ideas. So you turned her over.`,
    choice: { text: "Roll the ship. Keep her turning, and let the dark take the heat off her a side at a time.", effects: { supplies: -6, integrity: -1 }, lean: { future: 1 } },
    text: () => `She's half a kilometer long, and she was never meant to do it. She tells you so, in every rib she has.

It's one turn every four minutes, for four days. Down is somewhere different from one end of the galley to the other. If you put a cup on the table, it thinks about it, and leaves. Every four minutes the stars go past the window, all together, like somebody shaking out a sheet.${beforeCrew({
      jiro: `Jiro has the helm. He's doing it by hand, because he doesn't trust the machine to be sorry when it's wrong. He hasn't had his shoulders down since Tuesday.`,
      lena: `Lena has handed out bags. "They've got your names on," she says. "I don't want them back."`,
      amara: `Amara has tied down every tray, and every tomato has started to grow in a spiral. "They'll be the talk of the show," she says. She's gray in the face.`,
      vess: `Vess is having a lovely time.`
    })}

It was the mate's idea, the first time. You'd thought that it was a joke. The mate had a very serious face, and you never could tell.

On the fourth day you put your hand on the vault hatch, and it's cold all the way round.`,
    choices: [
      { text: "Log it. Under \"authorized by\", put the mate.", trust: { jiro: 5, tomas: 3 },
        reply: `The mate was one of the six. The log would like to know the current posting. You type PATIENCE. It accepts that. It thanks you both.` },
      { text: "Take the helm for the last night, so that everybody else can lie down.", trust: { lena: 4, elias: 3 },
        reply: `You bring her out of it at about five in the morning, so gently that nobody wakes up. The stars slow down, and stop. Then you hear somebody be sick, quite quietly, a long way off. It has waited until it was over.` }
    ],
    after: `The ship's flying straight again. People still lean a little, coming round the corners, every four minutes. It's wearing off.`
  },

  late: {
    image: "images/observation_reckon_2.jpg",
    who: {
      vess: {
        text: () => `Vess has been looking at you for some time. She does it when she's working up to a long sentence.

"They put the Patience on the relay," she says. "I got it on Dawnbreak. I had been on my own for a month, and it was the last news that ever came through. It was four minutes. There was a picture of you, going into a building."

She winds the end of her headset round her finger.

"I used to think about you. I didn't have a lot of people to choose from. I used to think, there's somebody else out there who's counting." The wire goes round again. "It said that there was a microphone on the door. They only said it once. I thought, somebody ought to ask about that."`,
        choices: [
          { end: "heard", text: "Tell her that you heard them knocking.", trust: { vess: 5 },
            reply: [{ who: "vess", text: `"How long for?" says Vess. You tell her. "That's how long they knocked," she says. "How long have you been listening?" You haven't told anybody that. "You can stop," says Vess. "It isn't hanging up on them."` }] },
          { end: "watch", text: "Ask her to walk the doors with you tonight.", affinity: { vess: 5 },
            reply: [{ who: "vess", text: `"All right," says Vess. She goes and gets her boots. She does the counting, out loud, and at every door she says a number and then waits, and you find out that you're supposed to say "present."` }] }
        ]
      },
      lena: {
        text: () => `"Sit," says Lena. She has got hold of your knee, and she bends it, and listens to it. "That's stairs. That's a lot of stairs. You're doing all the doors on this ship every night, aren't you? Forty-four of them."

You ask who told her.

"Your knee did." She lets go of it. "I looked you up, you know. At the time. I wanted to see how you slept, for a paper. There was a form, and it had a box for that, and you'd written 'on my back.'"

She doesn't smile. She sits down on the next cot.

"What is it you're listening for?" says Lena.`,
        choices: [
          { end: "heard", text: "\"Eleven minutes. There was a microphone on the door.\"", trust: { lena: 5 },
            reply: [{ who: "lena", text: `Lena doesn't write it down. "Right," she says, after a while. "Well, that's not your knee." She puts out the lamp, and stays where she is, and you both listen to the ship. It's only the ship.` }] },
          { end: "watch", text: "\"I'm only counting.\"", affinity: { lena: 5 },
            reply: [{ who: "lena", text: `"Then you can count half of them," says Lena, "and somebody else can count the other half." There's a rota up by the morning. Next to your name she has written, "ground floor only."` }] }
        ]
      },
      jiro: {
        text: () => `Jiro has put a sheet of numbers down on the table. He squares it up with the edge.

"I hope that you won't mind," he says. "I obtained the figures for the Patience. They're public. The pressure, and the rate, and where everybody was." He clears his throat. "They didn't publish what would have happened if you had waited, so I worked it out."

He's looking at the paper, and not at you.

"I've checked it nine times," says Jiro. "If the door is open for another ninety seconds, it isn't twenty-five. It's none. I thought that somebody should have told you. I can't think why nobody did."`,
        choices: [
          { end: "heard", text: "\"You haven't got the sound on there. I could hear them.\"", trust: { jiro: 5 },
            reply: [{ who: "jiro", text: `Jiro looks at his numbers for a long time. "No," he says. "I didn't have that." He gets out his pencil. He doesn't write anything. In a while he puts it back in his pocket. "It wouldn't go in," he says.` }] },
          { end: "watch", text: "\"Work out this ship. Tell me where everybody is, every night.\"", affinity: { jiro: 5 },
            reply: [{ who: "jiro", text: `There's a card under your door at 2300. It has everybody's name on it, and where they are, and at the bottom he has written, "All on the right side." There's one every night after that.` }] }
        ]
      }
    }
  },

  quiet: `There isn't a door left to shut, and you're all on the same side of it. You count, once more. Then you find that you can stop.`,
  ends: {
    heard: alive => `${alive || isAlive("elias") ? `Somebody else knows` : `You told somebody, once,`} how long the knocking went on for. It hasn't made it any shorter. It has made it quieter.`,
    watch: (alive, split) => `Somebody walks the doors with you at night. It's a different one each time, ${split ? `and they don't talk. They count out loud, so that nobody can argue about it in the morning` : `and they all say that they just happened to be up`}.`,
    none: () => `You still walk the doors at night, and count. It comes out right. You go round again, in case.`
  }
};
