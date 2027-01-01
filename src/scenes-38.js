// Sunsplitter — scenes-38.js
// 0.28.1c size hygiene. Pure mechanical. early: wake through silence
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  wake: {
    get text() {
      const told = toldOtherwise("wake"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-02
      if (told) return told;
      return `The medical bay smells of ozone and blood. Somebody has put a blanket over you, and it isn't yours. There's a status board above the door. It has been listing launch errors for some time, and it has got as far as page nine.

The official story is that the cascade gave you hours, maybe two days. Nobody in here has said that it's wrong. They've only stopped saying it.
${isAlive("lena") && isAlive("rourke") ? `
Dr. Lena Voss is bent over the man on the next table.

Lena: Marcus Rourke. Docking crew. He won't last the hour. How many fingers? Never mind. You'll do.
` : ""}${isAlive("elias") ? `
Elias Kane is at the hatch with his arms folded, counting who's left. It isn't taking him long.

Elias: Five of us can stand. We're all waiting for you, Commander.
` : ""}
Whatever you say next, it'll have been all round the ship by supper. What do you say?`;
    },
    choices: [
      { text: "Take command. Ask Lena and Elias how bad it is.", aliveAll: ["lena", "elias"], next: "intro_lena", effects: { cohesion: 3 }, flag: { rourke: "ignored" } },
      { text: "Go to the dying man first.", alive: "rourke", next: "dying", effects: { cohesion: 5 } },
      { text: "Say nothing yet.", next: "silence", effects: { cohesion: -4 } }
    ]
  },
  dying: {
    asks: () => [{ who: "lena", say: "Can he hear us?", answer: "Lena: Yes. So mind what you say." }],
    get text() { return `The man on the next cot is Marcus Rourke, docking crew. You barely knew him. He couldn't keep a number in his head, so there are numbers all the way up one arm, in pen, under the blood.
${isAlive("lena") ? `
Lena: Chest full of shrapnel, from the ring. If I open him, he dies. If I don't, he dies slower.
` : ""}
Rourke's eyes find yours. There's something that he wants to tell you. He tries three times, and it's only blood.
${isAlive("elias") ? `
Elias: We haven't got time for the dying, Commander.

He says it quietly, because the man can hear.
` : ""}
${isAlive("lena") ? `Lena: Do I use everything on the shelf, or do I stop, or do you want to sit with him?` : `What do you do for him?`}`; },
    choices: [
      { text: "Stay with him until he dies.", next: "rourke_end", effects: { cohesion: 6, supplies: -2 }, flag: { rourke: "stayed" } },
      { text: "Tell Lena to stop. Save the medicine for somebody who'll live.", alive: "lena", next: "rourke_stop", effects: { cohesion: -8, supplies: 2 }, flag: { rourke: "stopped" } },
      { text: "Tell Lena to try and save him, whatever it takes.", alive: "lena", next: "rourke_try", effects: { supplies: -9, cohesion: 2 }, flag: { rourke: "tried" } }
    ]
  },
  rourke_end: {
    get text() { return `You take his hand. It's cold already, and it holds on.

It lasts for twelve minutes. He goes on trying to tell you, and you go on nodding, as if you'd got it. You tell him that the hatch shut in time. It's the only thing you know about his job.

Then you're the only one who's holding on.

${isAlive("lena") ? `Lena covers his face. She looks at you as if she'd written you down as one thing, and now she'll have to cross it out.` : ""}

${isAlive("elias") ? `Elias has been standing on the other side of the hatch, so that nobody would come in. "One less to feed," he says. He tells it to the floor.` : ""}

${isAlive("mira") ? `Mira Solis, the drive engineer, is behind him, and she flinches.` : ""} ${isAlive("sela") ? `Sela has come as well. She's twenty. She looks at Rourke, and she doesn't look away.` : ""}`; },
    choices: [
      { text: "Stay a moment longer.", flag: { said_bay: "stay" }, alive: "lena", next: "intro_lena", affinity: { lena: 8 }, effects: { cohesion: 2 } },
      { text: "Leave him. There are people who need you.", flag: { said_bay: "covered" }, next: "intro_lena", affinity: { elias: 5 }, effects: { cohesion: -2 } }
    ],
    onEnter: () => {
      kill("rourke", "died with company");
      remember("You held Rourke's hand until you were the only one holding on.");
    }
  },
  rourke_stop: {
    get text() { return `You say it. ${isAlive("lena") ? `Lena's hands stop. She leaves them where they are for a moment, in case somebody says something else.` : ""}

Rourke makes one small sound. It isn't a word. After that it's so quiet that you can hear the lamp.

${isAlive("mira") ? `Mira Solis, the drive engineer, has got as far as the hatch. She won't look at you.` : ""} ${isAlive("amara") ? `Amara Vale, from hydroponics, has turned her face to the wall.` : ""}

${isAlive("elias") ? `Elias nods, once, as if you'd got a sum right.` : ""}

There's a chart on the end of the table. TREATMENT STOPPED, it says now, BY ORDER, and the time.`; },
    choices: [
      { text: "Tell Lena that it was your order, not hers.", flag: { said_bay: "owned" }, alive: "lena", next: "intro_lena", affinity: { lena: -4 }, effects: { cohesion: -2 }, reply: [{ who: "lena", text: `She's taking her gloves off, a finger at a time, and laying them flat on the tray. "I heard you the first time, Commander," says Lena.` }] },
      { text: "Go and see to the others.", flag: { said_bay: "walked" }, next: "intro_lena", affinity: { elias: 6 }, effects: { cohesion: -3 }, reply: [`You're out in the corridor before anybody has closed his eyes for him.`, { who: "elias", text: `"I'll see to it," says Elias.` }] }
    ],
    onEnter: () => {
      kill("rourke", "ordered to stop treatment");
      mark("mira", "watched_stop");
      remember("You ordered Lena to stop. Mira looked away.");
    }
  },
  rourke_try: {
    get text() { return `${isAlive("lena") ? `"What do I need?" says Lena. "All of it." She has started before she's finished saying so.

It takes forty-three minutes. You hold the lamp, and after that you hold something that you'd rather not have looked at. She talks to him the whole time, in the voice that you'd use to somebody who was going to be fine. There's a card on the wall that says when to give up. It says twenty minutes. She has her back to it.

Then she stops talking.` : `It takes forty-three minutes.`}

Rourke dies anyway, and half of what was on the shelf has gone with him.

${isAlive("lena") ? `Lena strips off her gloves. "I told you," she says. She doesn't say it as if she'd wanted to be right.` : ""}

${isAlive("mira") ? `Mira Solis, the drive engineer, has been watching from the hatch. She isn't looking at him. She's looking at you, as if you were a reading that she hadn't expected.` : ""}`; },
    choices: [
      { text: "Thank Lena for trying.", flag: { said_bay: "thanked" }, alive: "lena", next: "intro_lena", affinity: { lena: 8 }, effects: { cohesion: 2 }, reply: [{ who: "lena", text: `"Don't thank me," says Lena, and she bins the gloves. "Forty-three minutes, and he's just as dead. I'm putting him down as tried, though. I'm not putting him down as wasted."` }] },
      { text: "Say nothing.", flag: { said_bay: "quiet" }, next: "intro_lena", affinity: { mira: 4 }, effects: { cohesion: -1 } }
    ],
    onEnter: () => {
      const alreadyDead = state.dead.includes("rourke");
      kill("rourke", "attempted rescue, still died");
      if (!alreadyDead) {
        addAffinity("mira", 8);
        // tomas affinity deferred until recovered (0.23)
        remember("You opened the stores for a man who died anyway.");
      }
    }
  },
  silence: {
    get text() { return `You don't say anything.

It goes on for a while. Everybody's waiting, and they each think that one of the others is going to start. Out in the corridor somebody has begun to cry, and is trying to do it without being heard.

${isAlive("elias") ? `Elias: Commander. We need orders. Now.` : ""}

Somewhere in the middle of that, Rourke dies. He doesn't make any noise about it, and it's a moment before anybody notices. ${isAlive("lena") ? `Lena covers his face. She doesn't look at you while she does it.` : ""}

After that they all look at you.`; },
    choices: [
      { text: "Speak to Lena.", flag: { said_bay: "called" }, alive: "lena", next: "intro_lena", effects: { cohesion: 2 }, reply: [{ who: "lena", text: `"Lena," you say. It comes out like somebody else's voice. She looks up, and then the whole room starts to move again.` }] },
      { text: "Ask everybody for a report.", flag: { said_bay: "status" }, next: "intro_lena", effects: { cohesion: -1 }, affinity: { elias: 4 }, reply: [`"Status," you say, to the whole room. "Anyone."`, { who: "elias", text: `Elias gets there first. "One dead," he says. "The hull's holding, for now. For anything worse than that, you want the doctor."` }] }
    ],
    onEnter: () => {
      kill("rourke", "died in silence while orders waited");
      remember("Rourke died while you said nothing.");
    }
  },
});
