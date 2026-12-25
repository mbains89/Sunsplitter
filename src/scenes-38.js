// Sunsplitter — scenes-38.js
// 0.28.1c size hygiene. Pure mechanical. early: wake through silence
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  wake: {
    get text() {
      const told = toldOtherwise("wake"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-02
      if (told) return told;
      return `The medical bay smells of ozone and blood.\n\nA status board still scrolls launch errors that no one has authority to clear.\n\n${isAlive("lena") && isAlive("rourke") ? `Dr. Lena Voss works on a man who will not last the hour.` : ""} ${isAlive("elias") ? `Elias Kane stands by the hatch, arms folded, already counting who is left.` : ""}\n\nSomewhere deeper in the ship, other voices move — too few of them.\n\nThe official story is that the cascade gave you hours, maybe two days. The rest is still being written in the dark sections you have not opened yet.\n\nWhat you order in the next minutes will not stay in this room.`;
    },
    choices: [
      { text: "Sit up. Take command. Demand what Lena and Elias already know.", aliveAll: ["lena", "elias"], next: "intro_lena", effects: { cohesion: 3 }, flag: { rourke: "ignored" } },
      { text: "Go to the dying man first.", alive: "rourke", next: "dying", effects: { cohesion: 5 } },
      { text: "Stay silent a moment longer. Let the empty ship settle.", next: "silence", effects: { cohesion: -4 } }
    ]
  },
  dying: {
    get text() { return `The man on the table is Marcus Rourke. Docking crew. You barely knew him.\n\n${isAlive("lena") ? `Lena does not look up.\n\n"Chest full of shrapnel from the ring. Even if I open him, he dies. I already used the last stabilizers."` : ""}\n\nRourke's eyes find yours. He tries to speak. Only blood comes.\n\n${isAlive("elias") ? `Elias from the doorway: "We don't have time for the dying, Commander."` : ""}`; },
    choices: [
      { text: "Stay with him until the end. No one dies alone if you can help it.", next: "rourke_end", effects: { cohesion: 6, supplies: -2 }, flag: { rourke: "stayed" } },
      { text: "Order Lena to stop. Conserve everything for the living.", alive: "lena", next: "rourke_stop", effects: { cohesion: -8, supplies: 2 }, flag: { rourke: "stopped" } },
      { text: "Ask Lena what she needs to try anyway.", alive: "lena", next: "rourke_try", effects: { supplies: -9, cohesion: 2 }, flag: { rourke: "tried" } }
    ]
  },
  rourke_end: {
    get text() { return `You held Rourke's hand. It was already cold.\n\nHe died twelve minutes later. No one speaks.\n\n${isAlive("lena") ? `Lena covers his face. When she looks at you there is something like respect, or maybe just exhaustion.` : ""}\n\n${isAlive("elias") ? `Elias mutters, "One less mouth."` : ""}\n\n${isAlive("mira") ? `Mira Solis, the drive engineer, flinches.` : ""} ${isAlive("sela") ? `Sela, twenty years old, watches from the edge of the room and does not look away.` : ""}`; },
    choices: [
      { text: "Stay a moment longer. Then find Lena.", flag: { said_bay: "stay" }, alive: "lena", next: "intro_lena", affinity: { lena: 8 }, effects: { cohesion: 2 } },
      { text: "Leave him covered. The living need you.", flag: { said_bay: "covered" }, next: "intro_lena", affinity: { elias: 5 }, effects: { cohesion: -2 } }
    ],
    onEnter: () => {
      kill("rourke", "died with company");
      remember("You held Rourke's hand until it went cold.");
    }
  },
  rourke_stop: {
    get text() { return `You give the order. ${isAlive("lena") ? `Lena stops working.` : ""}\n\nRourke made one small sound before the room went still.\n\nThe room feels colder. ${isAlive("mira") ? `Mira Solis, the drive engineer, will not look at you.` : ""} ${isAlive("amara") ? `Amara Vale, from hydroponics, turns her face to the wall.` : ""}\n\n${isAlive("elias") ? `Elias nods once, satisfied.` : ""}\n\nThe order is on Rourke's chart. It stays there.`; },
    choices: [
      { text: "Face Lena. Own the order.", flag: { said_bay: "owned" }, alive: "lena", next: "intro_lena", affinity: { lena: -4 }, effects: { cohesion: -2 }, reply: [{ who: "lena", text: `She's taking her gloves off, a finger at a time, and laying them flat on the tray. "I heard you the first time, Commander," says Lena.` }] },
      { text: "Do not linger. Move to the living.", flag: { said_bay: "walked" }, next: "intro_lena", affinity: { elias: 6 }, effects: { cohesion: -3 }, reply: [`You're out in the corridor before anybody has closed his eyes for him.`, { who: "elias", text: `"I'll see to it," says Elias.` }] }
    ],
    onEnter: () => {
      kill("rourke", "ordered to stop treatment");
      mark("mira", "watched_stop");
      remember("You ordered Lena to stop. Mira looked away.");
    }
  },
  rourke_try: {
    get text() { return `${isAlive("lena") ? `Lena works for forty-three minutes.` : ""}\n\nRourke still dies.\n\nThe supplies are gone. The result is the same.\n\n${isAlive("lena") ? `Lena strips off her gloves. "I told you."` : ""}\n\n${isAlive("mira") ? `But Mira Solis, the drive engineer, looks at you differently.` : ""} The silence after is heavier than the work.\n\n${isAlive("lena") ? `Later you will learn Lena kept him alive longer than protocol allowed. She does not explain why.` : ""}`; },
    choices: [
      { text: "Thank Lena for trying. Then keep moving.", flag: { said_bay: "thanked" }, alive: "lena", next: "intro_lena", affinity: { lena: 8 }, effects: { cohesion: 2 }, reply: [{ who: "lena", text: `"Thanks noted," Lena says, and bins the gloves. "Forty-three minutes. Outcome unchanged. It goes on his chart as tried, not as wasted."` }] },
      { text: "Say nothing. The cost is already clear.", flag: { said_bay: "quiet" }, next: "intro_lena", affinity: { mira: 4 }, effects: { cohesion: -1 } }
    ],
    onEnter: () => {
      const alreadyDead = state.dead.includes("rourke");
      kill("rourke", "attempted rescue, still died");
      if (!alreadyDead) {
        addAffinity("mira", 8);
        // tomas affinity deferred until recovered (0.23)
        remember("You spent the last stabilizers on a man who died anyway.");
      }
    }
  },
  silence: {
    get text() { return `You do not speak.\n\nThe silence stretches. Someone starts to cry. ${isAlive("elias") ? `Elias loses patience.\n\n"Commander. We need orders. Now."` : ""}\n\nRourke dies before you speak. ${isAlive("lena") ? `Lena covers his face without looking at you.` : ""}\n\nThe weight of their eyes is heavier than the silence was.`; },
    choices: [
      { text: "Break the silence. Find Lena.", flag: { said_bay: "called" }, alive: "lena", next: "intro_lena", effects: { cohesion: 2 }, reply: [{ who: "lena", text: `Your voice comes back rough. You say Lena's name once and cross the bay to her, and the room starts moving again behind you.` }] },
      { text: "Break the silence. Demand a status report from whoever will give one.", flag: { said_bay: "status" }, next: "intro_lena", effects: { cohesion: -1 }, affinity: { elias: 4 }, reply: [`"Status," you say, to the whole room. "Anyone."`, { who: "elias", text: `Elias answers first. "One dead. Hull holding, for now. The doctor has the rest, Commander."` }] }
    ],
    onEnter: () => {
      kill("rourke", "died in silence while orders waited");
      remember("Rourke died while you said nothing.");
    }
  },
});
