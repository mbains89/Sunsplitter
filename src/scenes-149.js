// Sunsplitter — scenes-149.js
// SUN-LATE-BOAT-PAYS-01 (L-070): door six. The run after the player has found enough to know what tore the docking ring open has nothing left to
// notice. It has this in the place of it, once: the twelve have been on hold since the first night, and somebody can answer them.
// Strict scene shape only: text | choices | asks | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: door_six, door_told
// SPINE: door_six is a moment in LIVES_BEATS, and both are left by lives_back. It stands in a run whose clues draw nothing (drawNight, src/first-night.js), so the
//   screens that were only kept for a clue fall away, and the run is no longer for it.
// PRECONDITIONS: flag night_door is "open": written when the run begins, from the clues that the last runs carried over (night_known). Never the ship memory, and never on today's
//   ship. The vault order and both rescues are behind you.
// STATE WRITES: night_door by choice ("arrived" | "crew" | "lit"); door_mark by choice ("name" | "circles"); one memory. No number moves, and no outcome (L-054).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: each speaker is gated by isAlive, and Tomas by being aboard. Rourke and the twelve never speak.
// CANON: nothing new about what happened (docs/STORY_BIBLE.md §6). New: that the Commander can know it, in this run only, and can tell the crew. The twelve aren't named, nobody
//   says what Rourke was trying to say, and whether they ever had a berth is left open.
// IMAGE: REUSE farewell_lamps.jpg (a lamp outside on the torn hull, seen from a window; nobody in it), galley.jpg (nobody in it).
// CHRONOLOGY: a night late in the run, and the next morning.
// ═════════════════════════════════════════════════════════════════

livesAhead({ // scenes-139.js
  door_six: { cast: [], due: id => state.flags.night_door === "open" && (id === "act3_crisis_declare" || id === "act3_spine_next" && act3SpineSpent() >= 1 || id === "faction_split") }
});

// Who has something to say about it, the one who knows most first.
function doorVoices() {
  return [
    isAlive("elias") && `Elias: That key's been turned to OPEN since the first night. I put it down to the bang. I've turned a lot of keys. I knew it wasn't the bang.`,
    isAlive("lena") && `Lena: There was a burn across both his hands, about as wide as a rope. I wrote down FIRE. There wasn't any fire.`,
    isAlive("tomas") && isRecovered("tomas") && `Tomas: I saw their light. I thought that somebody was being friendly. I waved.`,
    isAlive("mira") && `Mira: Four meters a second. They'd nothing left to brake with. He'd have known that, when he saw them come in. He didn't let go.`,
    isAlive("amara") && `Amara: So he'd company coming, and he got the door for them. God love him.`
  ].filter(Boolean).slice(0, 3);
}
function doorAsks() {
  return isAlive("sela") ? `Sela: Nothing is written on that door. What should be there?` : isAlive("amara") ? `Amara: That door's bare. What'll we put on it?` : `"There's nothing on that door," somebody says. "What should there be?"`;
}

registerScenes({

  // PRE: LIVES_BEATS.door_six | WRITES: night_door by choice | DEATH: none | IMAGE: REUSE images/farewell_lamps.jpg
  door_six: {
    image: "images/farewell_lamps.jpg",
    text: () => `You wake up in the middle of the night, and you know what tore the ring. You couldn't say when you worked it out.

It was a boat. Twelve people had been left behind, and they came after you. Marcus Rourke opened the door for them. They couldn't stop.

You go down to door six. His key is in the lock, and his lamp is still lit, outside. By the door there's a small light that you'd never noticed, blinking.

Ship: DOOR SIX. PLEASE HOLD. YOU ARE FIRST IN THE QUEUE.

You tell it that you aren't calling. You've come to answer.

Ship: OH, GOOD. THERE ARE TWELVE OF THEM. THEY HAVEN'T HUNG UP. WHAT SHALL I SAY?`,
    asks: () => [
      { say: "How long have they been holding?", answer: `Ship: SINCE FOUR MINUTES BEFORE THE RING TORE. I'VE BEEN PLAYING THEM MUSIC.` },
      { say: "What did they want?", answer: `Ship: THEY ASKED IF THERE WAS STILL ROOM. I SAID THAT SOMEBODY WOULD BE WITH THEM SHORTLY. THEN M. ROURKE WAS.` }
    ],
    get choices() {
      const told = !nearlyAlone(), next = told ? "door_told" : "lives_back";
      return [
        { text: `"Say that they got here. All twelve."`, next, flag: { night_door: "arrived" }, remember: "Told the ship that the twelve at door six had arrived.",
          reply: [`Ship: ALL TWELVE? THANK YOU. I HAD THEM DOWN AS LATE.`, `The light by the door stops blinking. Behind you, along the berths, twelve heaters click off, one after another.`] },
        ...(told ? [{ text: `"Ask them to wait. I'll tell the crew."`, next, flag: { night_door: "crew" }, remember: "Told the crew who had been at door six.",
          reply: [`Ship: OF COURSE. I'LL PUT THE MUSIC BACK ON.`] }] : []),
        { text: "Say nothing. Leave his lamp lit.", next: "lives_back", flag: { night_door: "lit" }, remember: "Found out who had been at door six, and told nobody.",
          reply: [`Ship: I'LL TELL THEM THAT YOU CALLED.`, `You stay until you're cold. After that you go to bed by way of door six, most nights. Nobody asks you why.`] }
      ];
    }
  },

  // PRE: door_six, at least two of the crew alive | WRITES: door_mark by choice | DEATH: none | IMAGE: REUSE images/galley.jpg
  door_told: {
    image: "images/galley.jpg",
    text: () => [state.flags.night_door === "arrived" ? `In the morning there's a new line on the screen in the galley. ARRIVED, DOOR 6: TWELVE. LET IN BY M. ROURKE. They're all standing in front of it, so you tell them the rest.`
      : `You tell them at breakfast: the boat, the lamp, the rope, and one man with a key. It doesn't take long. Nobody eats.`, ...doorVoices(), doorAsks()].join("\n\n"),
    get choices() {
      const sela = isAlive("sela"), ship = state.flags.night_door === "crew" ? [`Ship: I'VE TOLD THEM. THEY'VE RUNG OFF. THEY SAID THANK YOU.`] : [];
      return [
        { text: "His name. He opened it.", next: "lives_back", flag: { door_mark: "name" },
          reply: [isAlive("elias") ? `Elias cuts it into the steel himself, above the lock. M. ROURKE, and under it, DOCKING. He leaves the key where it is.` : `You cut it into the steel, above the lock. M. ROURKE, and under it, DOCKING. You leave the key where it is.`, ...ship] },
        { text: "Twelve circles. They got here.", next: "lives_back", flag: { door_mark: "circles" },
          reply: [sela ? `Sela does them in yellow, in a ring round the door. Then she does one more, by the lock, where his hand would have been.` : `You do them in Sela's yellow, in a ring round the door. Then you do one more, by the lock, where his hand would have been.`, ...ship] }
      ];
    }
  }
});
