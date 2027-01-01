// Sunsplitter — scenes-164.js
// SUN-SECOND-CHAPTERS-01: Amara's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_amara, two_amara_end
// PRECONDITIONS: Amara and Elias alive for two_amara; Amara alive for two_amara_end, Elias alive or dead
// STATE WRITES: flags two_amara (gloves | uniform | said) and two_amara_end (shop | evenings | sickroom) by choice; cohesion, affinity, trust, one memory each
// DEATH EXPOSURE: none
// DEAD SPEECH: Elias speaks in two_amara_end only when he's alive; without him it's his sewing tin, and the engine drops his reply lines
// CANON (new): Elias lined the crew's work gloves with Amara's yellow dress in the first week; he had a best uniform put by for the landing; there was a tailor's across the street from her in Lagos
// IMAGE: REUSE images/amara.jpg (Amara alone)
// CHRONOLOGY: two_amara_end is some weeks after two_amara

registerScenes({
  two_amara: {
    image: "images/amara.jpg",
    onEnter: () => twoStart("amara"),
    get text() {
      return `Amara stops you by the bunks, with Elias behind her. She says that he owes her a dress.

She turns your work glove inside out. The lining is yellow. "That was my good dress," says Amara. "He cut it up in the first week, and he never told me."

"People were getting frostbite," says Elias. "One dress lined everybody's gloves."

"He never asked, love," says Amara. "I'm in overalls every day, and all anybody looks at is the plate in my hand. I want to walk into a room in a dress."

"There's no spare cloth," says Elias.

"There's your best uniform," says Amara.

"Do I get my dress, love?" says Amara. "And what does he make it out of?"`;
    },
    choices: [
      { text: "Unpick the gloves. It's her dress, and sore hands won't kill anybody.", next: "lives_back", flag: { two_amara: "gloves" }, effects: { cohesion: -1 }, affinity: { amara: 7, elias: -2 }, trust: { amara: 4, elias: -2 },
        remember: "Elias had lined everybody's gloves with Amara's yellow dress, and you had him unpick them.",
        reply: [{ who: "elias", text: `"Hands will crack," says Elias. Then he gets out his small scissors, and he starts with his own left glove.` }, `Amara sits down beside him, and counts the yellow pieces into her lap.`] },
      { text: "Cut up Elias's best uniform. He's saving it for the landing, but he did the same to her.", next: "lives_back", flag: { two_amara: "uniform" }, affinity: { amara: 5, elias: -5 }, trust: { amara: 3, elias: -2 },
        remember: "Elias had cut up Amara's dress for glove linings, and you had him make her another out of his best uniform.",
        reply: [{ who: "elias", text: `He brings it in its bag. "I was going to wear it for the landing," says Elias. He makes the first cut himself, up the back.` }, { who: "amara", text: `"Ah, Elias," says Amara. But she doesn't tell him to stop.` }] },
      { text: "No dress. Elias tells everybody at supper, and the gloves stay warm.", next: "lives_back", flag: { two_amara: "said" }, effects: { cohesion: 1 }, affinity: { amara: -3, elias: 1 }, trust: { amara: 2, elias: 3 },
        remember: "Elias had cut up Amara's dress for glove linings. You had him own up to it at supper, and she got no dress.",
        reply: [{ who: "elias", text: `Elias stands up at supper. "I cut up Amara's dress for your gloves," he says. "I didn't ask her, and I didn't tell her." He sits down.` }, { who: "amara", text: `Everybody looks at Amara, in her overalls. "I'm grand," she says.` }] }
    ]
  },

  two_amara_end: {
    image: "images/amara.jpg",
    onEnter: () => { if (!livesCast("two_amara_end")) return "lives_back"; },
    get text() {
      const open = {
        gloves: `She's in a yellow dress that's nearly all seams. She has worn it to supper for weeks, and everybody else has had cracked hands.`,
        uniform: `She's in a navy blue dress with brass buttons. She's had it for weeks. The hanger in Elias's locker is still bare.`,
        said: `She's in her overalls. For weeks people have been thanking her for their gloves. She still has no dress.`
      }[state.flags.two_amara] || `She's looking at the walls.`;
      const sews = isAlive("elias") ? `Elias is measuring the bunk for a table. "I can't sew on watch, and I have the evening one," he says. He goes on measuring.`
        : `She has Elias's sewing tin under her arm. "I'd do the sewing myself, until I'm tired," she says. "I'd need my evenings off."`;
      return `Amara has called you to the empty berth next to hers. She wants a tailor's shop in it. ${open}

"There was one across the street from me in Lagos," says Amara. "The tailor worked late, and I went to sleep to the noise of his machine. I can't sleep with it this quiet, love."

${sews}

"Can we have the shop?" says Amara.`;
    },
    choices: [
      { text: "Open it. You'll take an extra watch every evening, and be tired.", next: "lives_back", flag: { two_amara_end: "shop" }, effects: { cohesion: 1 }, affinity: { amara: 7 }, trust: { amara: 3 },
        remember: "Amara wanted a tailor's shop in the empty berth, so you took on an extra watch.",
        reply: [{ who: "elias", text: `Elias hangs up a sign, OPEN, and straightens it twice. You fall asleep at the board on the third evening, and he sews a loose button back on your sleeve while you sleep.` },
          { who: "amara", text: `"I slept, love," says Amara. "Right through. You look terrible."` }] },
      { text: "Yes, but nobody gets off work. Amara does the sewing herself, when her day is done.", next: "lives_back", flag: { two_amara_end: "evenings" }, affinity: { amara: 2 }, trust: { amara: 5 },
        remember: "Amara wanted a tailor's shop. You let her have it in the evenings, if she did the sewing herself.",
        reply: [{ who: "amara", text: `"After a day at the trays?" says Amara. She threads a needle on the ninth try.` },
          { who: "elias", text: `Elias looks in on his rounds, and pulls out her whole first seam. "Again," he says. Then he goes back to his watch.` }] },
      { text: "No shop. Somebody sick may need that bed in a hurry.", next: "lives_back", flag: { two_amara_end: "sickroom" }, affinity: { amara: -4 }, trust: { amara: 1 },
        remember: "Amara wanted a tailor's shop in the empty berth. You kept the bed for the sick.",
        reply: [{ who: "amara", text: `"You're right, Commander," says Amara. She makes up the bed with clean sheets, and pulls the corners very tight.` },
          { who: "elias", text: `Elias rolls up his tape measure. "It was good light in there," he says. He goes back on watch.` }] }
    ]
  }
});

secondChapter("amara", {
  other: "elias",
  open: ["Ask Amara about your glove.", "She's turning it inside out.", "See what Amara wants next door."],
  short: ["What about my glove?", "Look in next door"],
  heads: { two_amara: "Berths | A dress that Amara is owed || Does she get one, and from what?", two_amara_end: "The empty berth | Amara wants a shop || Can she have it?" },
  titles: { two_amara: "The yellow lining", two_amara_end: "A shop in the empty berth" },
  places: { two_amara: "berths", two_amara_end: "berths" },
  mood: {
    shop: `Sleeping well. She leaves her hatch open to hear the shop.`,
    evenings: `Has pricked every finger. She's making a sleeve.`,
    sickroom: `Not sleeping much. She says it's too quiet.`
  },
  supper: {
    shop: `Amara has hung the sign from her shop on the back of her chair. It says CLOSED.`,
    evenings: `Amara has one sleeve longer than the other. She made it herself, and she tells everybody so.`,
    sickroom: `Amara taps on the table with her thimble all through supper. Nobody asks her to stop.`
  },
  ending: {
    shop: `Amara kept the sign from the shop. She hung it wherever she slept, and she always had it turned to OPEN.`,
    evenings: `Amara went on sewing in the evenings. She made herself a dress in the end, and both of the sleeves matched.`,
    sickroom: `The bed next to Amara's stayed made up for the sick. She changed the sheets on it every week, and she never did sleep well.`
  }
});
