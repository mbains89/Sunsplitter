// Sunsplitter — scenes-41.js
// 0.29 Cascade Allusive: empty_berths manifest insertion
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
  // SCENE_IDS: empty_berths [HOST REPLACEMENT], berths_manifest
  // VERSION: 0.29        TICKET: Cascade Allusive 1/6
  // PACKAGE: Two Hundred Columns
  // SPINE: off-spine; existing empty_berths visit; returns to lead_prompt
  // PRECONDITIONS: insertion requires !state.flags.manifest && isAlive("amara");
  //   result requires state.flags.manifest === "read" | "declined"
  // STATE WRITES: host choice sets state.flags.manifest = "read" | "declined";
  //   read preserves cohesion +2 and locker-name memory; decline preserves integrity +1
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: all Amara speech/action gated by isAlive("amara"); dead variant cut
  // IMAGE: REUSE images/empty_berths.jpg; NO ART_REQUEST
  // ═════════════════════════════════════════════════════════════════

  empty_berths: {
    get text() {
      let t = `Every berth has a card in a slot at the end, with a name on it. There's a family of four, all in a row. There's half a corridor for hydroponics. None of them got any further than the pad.

Somebody has taped a list inside a locker door. It's only first names. A few have been crossed out in a different pen, and then whoever it was stopped, about halfway down.

There are uniforms in the laundry, on hangers, in all the sizes that nobody aboard takes. The screen by the door would like three hundred and forty-one people to come and give it their thumbprints. It says please.

There's no mystery about it. The ship was built for one launch day, and left on another. Nobody has told the lights. They still come on for you, one berth at a time, all the way down.`;
      if (!state.flags.manifest && isAlive("amara")) {
        t += `\n\nAmara is at the far end, with a tablet held flat against her leg, so that you can't see the screen. She doesn't ask what you're doing down here.\n\n"I'd the boarding list in my hand when the alarm went," she says. "I was out on the second ring, ticking people off. I ran down the tube, and when I stopped running I was still holding it. That's all there is to tell about how I got aboard."\n\nShe turns it the right way up. She doesn't hold it out to you, and she doesn't put it away.`;
      }
      return t;
    },
    get choices() {
      if (!state.flags.manifest && isAlive("amara")) {
        return [
          {
            text: "Read the names.",
            next: "berths_manifest",
            effects: { cohesion: 2 },
            flag: { manifest: "read" },
            remember: "You kept one name from a locker list of people who never boarded."
          },
          {
            text: "Leave it closed.",
            next: "berths_manifest",
            effects: { integrity: 1 },
            flag: { manifest: "declined" }
          }
        ];
      }
      return [
        { text: "Learn one name off the list. Then go back.", next: "lead_prompt", effects: { cohesion: 2 }, remember: "You kept one name from a locker list of people who never boarded." },
        { text: "Shut the locker. There are people waiting for orders.", next: "lead_prompt", effects: { integrity: 1 } }
      ];
    }
  },

  berths_manifest: {
    image: "images/empty_berths.jpg",
    onEnter: () => {
      if (!isAlive("amara") || !state.flags.manifest) return "lead_prompt";
    },
    text: () => {
      if (state.flags.manifest === "read") {
        return `The names take a long time to go by. There are two hundred and fourteen of them. Next to some there's a code, and no two of the codes are alike.\n\n"It could be who paid for them," says Amara. "It could be who was ill. I've decided not to decide."`;
      }
      return `She puts it back against her leg. "It'll keep," says Amara. She might mean the list.`;
    },
    choices: [
      { text: "Go back.", next: "lead_prompt" }
    ]
  },

  competence_watch: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.competence_watch(); // SUN-SECOND-TELLING-04
      let t = `Nothing goes wrong for nine hours. People don't know what to do with their hands.\n\n`;
      if (isAlive("mira")) t += `Mira has got the auxiliary grid to balance. Nobody asked her to. She's sitting in front of it with her arms folded, waiting for it to stop.\n\n`;
      if (isAlive("jiro")) t += `Jiro has got a fix out of the star tracker, against a catalog that's nine years old. "We know where we are," he says, to anybody who comes past. "That isn't nothing."\n\n`;
      if (isAlive("amara")) t += `Amara has found eleven seedlings alive in a tray that was marked dead. She has some hard things to say about whoever marked it. It was her.\n\n`;
      if (isAlive("lena")) t += `Lena is putting labels on vials. There are nine vials, in a cabinet that was built for four hundred. She has put them in alphabetical order.\n\n`;
      if (isAlive("sela")) t += `Sela is on her third go at the same circle. "The first two were not wrong," she says. "They were early."\n\n`;
      t += `Somebody has got the kettle to work. You can hear it from one end of the ring to the other.`;
      return t;
    },
    choices: [
      // Forward only — must not re-enter lead_prompt declaration (0.20.2)
      { text: "Let them work. Don't make a speech about it.", flag: { said_log: "quiet" }, next: "power_crisis", effects: { cohesion: 3 }, lean: { living: 1 }, reply: [`You say nothing and let them work. Nobody is thanked. Nobody is interrupted either, and for one cycle the ship sounds like a crew instead of a crisis.`] },
      { text: "Write it up on the board. Good days ought to be counted as well.", flag: { said_log: "log" }, next: "power_crisis", effects: { integrity: 2, cohesion: 1 }, lean: { future: 1 }, reply: [`You log it line by line on the public board: what was fixed, by whom, at what hour. No adjectives. A few of them stop to read their own names.`] }
    ]
  },

  // SUN-SELA-ARC-01: the first one that nobody told her to paint. The list she was given is list_string (src/scenes-137.js).
  quiet_sela: {
    text: () => `Sela is sitting by the bulkhead that doesn't open any more. The others go past it quickly, and look at the other wall.

She has a loose piece of plating on her knees, and she's painting a yellow circle on it. ${state.flags.list_held ? `It isn't one of the twenty-three. She has looked at the card twice, to be sure.` : `There are twenty-three to do on the walls. She has them on a card, with the paces, and the people who gave it to her said that it was a blessing. This one isn't on the card.`}

"I hope that it is allowed," says Sela. "I do not know who I would ask."

You sit down. After a while she goes on, and she doesn't look up to do it.

"The daylight panels are still keeping Earth time," she says. "They think that it is a morning in spring. Nobody has told them. I have not liked to do it myself." She turns the plate round, so that you can see. "So I did the sun. It was warm. It got in my eyes, and I complained. Nobody asked me to put that down anywhere. I only thought that somebody should."`,
    choices: [
      { text: "\"Nobody gave you that one. So it's yours.\"", flag: { said_yellow: "fact", sela_attention: "present" }, next: "prom_make_sela", affinity: { sela: 10 }, effects: { cohesion: 3, supplies: -1 }, lean: { living: 2 }, mark: { sela: "spoken" }, reply: [{ who: "sela", text: `"Mine," says Sela, to see how it sounds. "Then I had better sign it." She holds the brush over the plate for a long time. In the end she puts a very small S, and she looks round, in case anybody minds.` }] },
      { text: "Ask what else she would never let go of.", flag: { said_yellow: "names" }, next: "prom_make_sela", affinity: { sela: 8 }, effects: { cohesion: 2 }, lean: { living: 1 }, mark: { sela: "spoken" }, reply: [{ who: "sela", text: `"The names," says Sela. She doesn't have to think. "When the lamp gets to yellow I say the name of everybody who has died, and I say all of it. It is slow. It will become slower. I will not shorten it to save time."` }] },
      { text: "Say nothing. Hold the tin for her.", flag: { said_yellow: "plate" }, next: "prom_make_sela", affinity: { sela: 4 }, effects: { cohesion: 1 }, reply: [{ who: "sela", text: `She dips the brush without looking, and the tin's there. It takes her a minute to notice that it's you. When you get up to go, Sela turns the plate a little toward the light, so that it'll be the first thing that the next person sees.` }] }
    ],
    onEnter: () => {
      remember("Sela called the Earth sunrise panels a system that has not been told the truth.");
      mark("sela", "spoken");
      if (state.flags.sela_attention !== "ignored") {
        state.flags.sela_attention = state.flags.sela_attention || "present";
      }
    }
  },


  quiet_mira: {
    text: `You put a hand on her shoulder. Mira wakes up in the middle of a word, and you never find out which.

DRIVE SYSTEMS, says the patch on her sleeve. It's the only clean thing about her.

"How long?" she says. Then she sees the light that's still blinking, and works it out for herself. "Eleven minutes," she says. "That's too long."

"I can chase the drive, or I can patch the things that keep people breathing. I've tried both. I fell asleep holding a cable. I'd like somebody to tell me which one I'm allowed to put down."

She has picked the cable up again while she waits. Her thumb is on the break in it.`,
    choices: [
      { text: "Tell her it's people first, if it's them or the ship.", next: "lead_prompt", affinity: { mira: 8 }, trust: { mira: 6 }, mark: { mira: "people_first" }, lean: { living: 1 }, reply: [{ who: "mira", text: `"People, and then the drive gets whatever's left of me," says Mira. She puts the cable down. "I can do that. It was 'both' that I couldn't do."` }] },
      { text: "Tell her the ship has to hold or none of this matters.", next: "lead_prompt", affinity: { mira: 6 }, trust: { mira: 5 }, mark: { mira: "drive_first" }, lean: { future: 1 }, reply: [{ who: "mira", text: `"The ship, and the air as low as it'll go," says Mira. "There's a number for as low as it'll go. I'd much rather have a number than be told to do my best."` }] },
      { text: "Say nothing. Let the quiet stand.", next: "lead_prompt", affinity: { mira: 4 }, reply: [`Mira waits for four seconds. For her that's a long time. Then she picks one of them herself, and goes back to work, and doesn't tell you which.`] }
    ]
  },
  // PRE: entry choices in crew_walk / act3_spine_next require isAlive("tomas")
  // WRITES: onEnter flags.quiet_tomas_done=true; choices write only their declared affinity/trust/cohesion/lean effects
  // DEATH: none | DEAD SPEECH: entry gates require living, recovered Tomas | IMAGE: REUSE quiet_tomas.jpg
  quiet_tomas: {
    onEnter: () => { state.flags.quiet_tomas_done = true; },
    text: () => toldAgain() ? TOLD_AGAIN.quiet_tomas() : `Tomas has found the one end of the common area where the lamp doesn't reach, and he's sitting in it with his hands in his lap.

He still hasn't got a rank, or a screen to look at. He grows the food. In between, he goes round and finds out how everybody is, and then he remembers it.

"They'll come to you with numbers," he says. "I'll come to you with names. I'd only ask you to listen to the one while you're looking at the other."

That was all he wanted. He doesn't get up. He's waiting to see whether you can sit there without giving somebody an order.`,
    choices: [
      { text: "Tell him you heard him.", flag: { said_names: "heard" }, next: "act3_spine_next", affinity: { tomas: 10 }, trust: { tomas: 8 }, effects: { cohesion: 2 }, lean: { living: 1 }, reply: [{ who: "tomas", text: `"Then I'll go on bringing them," says Tomas. "Not every day. On the days when the numbers get loud." After that it's an easier sort of quiet.` }] },
      { text: "Leave the silence unbroken.", flag: { said_names: "silence" }, next: "act3_spine_next", affinity: { tomas: 5 }, trust: { tomas: 3 }, reply: [{ who: "tomas", text: `Neither of you says anything for quite some time. "You can sit," says Tomas, when he gets up. "There aren't many who can." He goes back to the beans.` }] }
    ]
  },


  quiet_amara: {
    text: `Amara is on her knees between the trays, feeling along the roots with her fingers. She sees you, and she doesn't get up.

"The paste will keep us alive," she says. "I've seen people a year on it, love. First they forget what a tomato's like. Then they forget to ask how you are."

She puts a small leaf in your hand. It's pale, and there isn't much of it, but it's alive.

"If you're going to call the plants a luxury, say it out loud," says Amara. "I'd rather know."`,
    choices: [
      { text: "Promise her that the plants still matter.", next: "prom_make_amara", affinity: { amara: 8 }, mark: { amara: "plants_matter" }, reply: [{ who: "amara", text: `"There, that's out loud," says Amara. She shuts your fingers over the leaf. "Put him somewhere that he'll get the light."` }] },
      { text: "Tell her the math will decide, not sentiment.", next: "prom_make_amara", affinity: { amara: -4 }, mark: { amara: "math_first" }, reply: [{ who: "amara", text: `"Right so," says Amara. She doesn't take the leaf back. "The math and I will get on grand, love. It's whoever's doing it that I'd worry about."` }] }
    ],
    onEnter: () => remember("Amara put a living leaf in your hand.")
  },

});
