// Sunsplitter — scenes-134.js
// SUN-UNUSED-ART-SCENES-01 (L-093): two ordinary moments, for two good pictures that had never been in the game.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: water_joint, vault_count
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-80.js. One of the two in a run at most.
//   water_joint  while the shut rooms are being opened (rooms_plan, between its two stops), or before the vault asks for its power.
//                Every other run (toldAgain).
//   vault_count  in the spine, before one of the first three doors there. The runs between, and any other that didn't meet the leak.
//   To take one out: take its line out of LIVES_BEATS below.
// PRECONDITIONS: Amara living; Jiro back and living, no late crisis yet, and something left in the vault.
// STATE WRITES: flags water_joint ("held" | "shut" | "trays") and vault_count ("asked" | "opened" | "column"); cohesion, supplies; trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. Mira mends the joint only when she's alive.
// CANON: Amara's brother and his shoe are only in her own words. No number of Jiro's is used anywhere else.
// IMAGE: images/amara_leak.jpg, images/jiro_vault_count.jpg (Manraj's own, approved for these scenes 2026-12-28).
// CHRONOLOGY: a plain day before the first half ends; a night in the last stretch, before the late alarms.
// ═════════════════════════════════════════════════════════════════

Object.assign(LIVES_BEATS, {
  water_joint: { cast: ["amara"], due: id => (id === "vault_sacrifice" || (id === "rooms_plan" && roomsStop() === 1)) && !toldAgain() && !state.flags.vault_sacrifice && !state.flags.water_joint },
  vault_count: { cast: ["jiro"], due: id => id === "act3_spine_next" && act3SpineSpent() < 3 && state.crisisPath == null && (isRecovered("vess") || state.dead.includes("vess")) && state.embryos > 0 &&
    !state.flags.lull && !state.flags.water_joint && !state.flags.vault_count &&
    !LATER_SCENES[state.scene] && !Object.values(LATER_SCENES).some(later => later.due(id)) } // never next to what a branch still owes
});

// What Remains: one sentence, after every longer story has had its turn (livesRemainsLine, src/scenes-80.js).
function ordinaryRemains(who) {
  const f = state.flags;
  if (who === "amara" && f.water_joint === "held") return ` She mended a joint by hitting it with her shoe.`;
  if (who === "amara" && f.water_joint === "trays") return ` She mended a joint sitting in a puddle, singing.`;
  if (who === "jiro" && f.vault_count === "opened") return ` He knew how many times the vault had been opened, and one of them was his.`;
  if (who === "jiro" && f.vault_count) return ` He knew how many times the vault had been opened, and none of them was his.`;
  return "";
}

registerScenes({

  // PRE: LIVES_BEATS.water_joint | WRITES: water_joint by choice | DEATH: none | IMAGE: images/amara_leak.jpg
  water_joint: {
    image: "images/amara_leak.jpg",
    onEnter: () => { if (!livesCast("water_joint")) return "lives_back"; },
    text: `The water in the growing bay has stopped. You find Amara on her knees behind the bean rack, wet to the elbows, with a wrench.

"I've had the landlord in," says Amara. "He says it's the tenants."

She turns the wrench, and the joint lets go. It runs over her hands and down through the deck. It's the good water, the kind that gets counted, and you can see her counting it.

"That's the washing gone," she says. "And there goes the soup." She doesn't look up. "You've two hands, love. I'm not proud."`,
    get choices() {
      const mira = isAlive("mira");
      return [
        { text: "Put your hands round it, and hold on.", next: "lives_back", effects: { cohesion: 2 }, flag: { water_joint: "held" }, trust: { amara: 4 },
          reply: [`You hold it for forty minutes. It's very cold. She tells you about a tap in Lagos that was just the same, and how her brother used to hit it with a shoe.`,
            { who: "amara", text: `"Now," says Amara. She takes off her shoe, and hits it.` }] },
        { text: mira ? "Shut the main. Mira can do it in the morning." : "Shut the main. It can wait until the morning.", next: "lives_back", effects: { cohesion: -1 }, flag: { water_joint: "shut" }, trust: { amara: -3 },
          reply: [{ who: "amara", text: `"Right so," says Amara.` },
            `In the morning it takes ${mira ? "Mira" : "the two of you"} four minutes. It takes Amara the rest of the day to pull out what dried up in the night. She doesn't bring you any of it.`] },
        { text: "Move the trays under it.", next: "lives_back", effects: { cohesion: 1 }, flag: { water_joint: "trays" }, trust: { amara: 2 },
          reply: [{ who: "amara", text: `She looks at the water, and she looks at the trays. "Well," says Amara, "it's wet."` },
            `You slide them in, one after another, until every row has had its supper early. She mends the joint sitting in a puddle, singing.`] }
      ];
    }
  },

  // PRE: LIVES_BEATS.vault_count | WRITES: vault_count by choice | DEATH: none | IMAGE: images/jiro_vault_count.jpg
  vault_count: {
    image: "images/jiro_vault_count.jpg",
    onEnter: () => { if (!livesCast("vault_count")) return "lives_back"; },
    text: `Jiro is at the vault door, with a tablet. It's twenty to four in the morning. He isn't down for the vault, and the door's shut.

"It has opened sixty-one times since the launch," says Jiro. "I've been through the log twice."

You ask him if that's a lot.

"I've nothing to compare it with." He scrolls. "It opens more on the days after somebody has died. People go in for about six minutes. They don't move anything. I checked the weights."

He goes back to the top, to see if it's still true. "There isn't a column for it," he says.`,
    choices: [
      { text: "\"How many of them were you?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { vault_count: "asked" }, trust: { jiro: 3 },
        reply: [{ who: "jiro", text: `"None," says Jiro. "I've been here seven times. I haven't opened it." He looks at the wheel. "I'd make it sixty-two. I'd be changing the figure."` }] },
      { text: "Open it for him.", next: "lives_back", effects: { cohesion: 2 }, flag: { vault_count: "opened" }, trust: { jiro: 4 },
        reply: [{ who: "jiro", text: `"Sixty-two," says Jiro, and he writes it down.` },
          `You both stand there, in the cold, and look at all of it. After six minutes he says, "Yes," and you shut the door.`] },
      { text: "\"Leave the column out, Jiro.\"", next: "lives_back", effects: { cohesion: -1 }, flag: { vault_count: "column" }, trust: { jiro: -2 },
        reply: [{ who: "jiro", text: `"Then it'll only say that a door opened," says Jiro. He thinks about that.` },
          `In the morning the log has a new column. It hasn't got a heading. There are nineteen ticks in it.`] }
    ]
  }
});
