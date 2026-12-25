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
      let t = `The habitation spine was never meant to feel this hollow.

You pass berth tags still waiting for check-in: families, specialists, a whole hydroponics cohort that never left the pad. Someone's handwritten list is taped inside a locker door — first names only, a few crossed out in a different ink, the rest left open as if the cascade might reverse.

In the laundry nook, uniforms hang in sizes that will not be filled. The ship's inventory system still politely requests biometric updates for three hundred and forty-one missing crew IDs.

There's no mystery about it. The ship was built for one launch day, and left on another. Nobody has told the lights. They still come on for you, one berth at a time, all the way down.`;
      if (!state.flags.manifest && isAlive("amara")) {
        t += `\n\nAmara is at the far end of the berth rows, tablet face-down against her thigh. She does not ask why you are here. Nobody asks that, here.\n\n"The manifest was in my hands when the alarm sounded," she says. "I was on the station's secondary ring, working the boarding list, and I came through the tube still holding it. That's the whole story of how I boarded."\n\nShe turns the tablet face-up. She does not offer it. She does not withdraw it.`;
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
        { text: "Take one name from the list into memory. Then go back to the living.", next: "lead_prompt", effects: { cohesion: 2 }, remember: "You kept one name from a locker list of people who never boarded." },
        { text: "Close the locker. The living are waiting for orders.", next: "lead_prompt", effects: { integrity: 1 } }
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
        return `The names scroll. Two hundred fourteen confirmed berths. Beside some of them, codes — untaught, unglossed, appearing exactly once.\n\n"Sponsor codes. Triage codes. Somebody's shorthand. I've decided not to decide."`;
      }
      return `She turns the tablet face-down again.\n\n"It keeps," she says.\n\nIt is not clear whether the word is about the tablet.`;
    },
    choices: [
      { text: "Return to the living.", next: "lead_prompt" }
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
      { text: "Let them work. Do not turn competence into another speech.", flag: { said_log: "quiet" }, next: "power_crisis", effects: { cohesion: 3 }, lean: { living: 1 }, reply: [`You say nothing and let them work. Nobody is thanked. Nobody is interrupted either, and for one cycle the ship sounds like a crew instead of a crisis.`] },
      { text: "Log the gains. Quiet success still has to be counted.", flag: { said_log: "log" }, next: "power_crisis", effects: { integrity: 2, cohesion: 1 }, lean: { future: 1 }, reply: [`You log it line by line on the public board: what was fixed, by whom, at what hour. No adjectives. A few of them stop to read their own names.`] }
    ]
  },

  quiet_sela: {
    text: `Sela works at the bulkhead that no longer opens — the one the crew walks past without looking.

Yellow pigment on salvaged plating. The same circle, tightened, revised. A sun that has no right to exist out here.

She does not startle when you sit. After a stretch of silence she speaks without looking up, voice low and exact:

"The daylight panels are still running an Earth schedule. Nobody has told them the truth. I have not liked to do it myself."

She turns the plate so you can see the latest version.

"It was warm. It got in my eyes, and I complained. Those are facts. If we only keep what the dark allows, we will forget that there was ever anything to complain of."`,
    choices: [
      { text: "Tell her the yellow is a fact worth protecting.", flag: { said_yellow: "fact" }, next: "prom_make_sela", affinity: { sela: 10 }, effects: { cohesion: 3, supplies: -1 }, lean: { living: 2 }, mark: { sela: "spoken" }, flag: { sela_attention: "present" }, reply: [{ who: "sela", text: `Sela lowers the brush. "Thank you, Commander. A fact worth protecting needs more than one person who remembers it." She does not look up again. The next line she paints is slower.` }] },
      { text: "Ask what she would refuse to optimize away.", flag: { said_yellow: "names" }, next: "prom_make_sela", affinity: { sela: 8 }, effects: { cohesion: 2 }, lean: { living: 1 }, mark: { sela: "spoken" }, reply: [{ who: "sela", text: `"The names," Sela says, without hesitating. "At yellow I say the name of each of our dead, in full. It is slow. It will become slower. I will not shorten it to save time."` }] },
      { text: "Say nothing. Leave the plate where it is.", flag: { said_yellow: "plate" }, next: "prom_make_sela", affinity: { sela: 4 }, effects: { cohesion: 1 }, reply: [{ who: "sela", text: `Sela does not fill the silence either. When you stand to go, she turns the plate an inch toward the light, so it will be the first thing the next person sees.` }] }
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
    text: `You touch her shoulder. Mira jerks awake with a sound that is almost a word.

Drive systems specialist. The patch on her suit is the only clean thing on the woman who has been keeping the boards from going dark.

"How long?" she asks. Then she sees the fault light still open and answers herself.

"I can chase the drive, or I can patch the things that keep people breathing. I've tried both. I fell asleep holding a cable. I'd like somebody to tell me which one I'm allowed to put down."

She has picked the cable up again while she waits. Her thumb is on the break in it.`,
    choices: [
      { text: "Tell her people come first when it is that or the ship.", next: "lead_prompt", affinity: { mira: 8 }, trust: { mira: 6 }, mark: { mira: "people_first" }, lean: { living: 1 }, reply: [{ who: "mira", text: `"Life support first. The drive gets the remainder," Mira says, already re-sorting the fault queue. "That's a priority order. I can work a priority order."` }] },
      { text: "Tell her the ship has to hold or none of this matters.", next: "lead_prompt", affinity: { mira: 6 }, trust: { mira: 5 }, mark: { mira: "drive_first" }, lean: { future: 1 }, reply: [{ who: "mira", text: `"Drive and structure first. Life support at minimum spec," Mira says. "Minimum spec is a number, not a mood. I'll hold it to the decimal."` }] },
      { text: "Say nothing. Let the quiet stand.", next: "lead_prompt", affinity: { mira: 4 }, reply: [`Mira waits four seconds, which for her is a long time. Then she picks a failure herself and goes back to work without saying which.`] }
    ]
  },
  // PRE: entry choices in crew_walk / act3_spine_next require isAlive("tomas")
  // WRITES: onEnter flags.quiet_tomas_done=true; choices write only their declared affinity/trust/cohesion/lean effects
  // DEATH: none | DEAD SPEECH: entry gates require living, recovered Tomas | IMAGE: REUSE quiet_tomas.jpg
  quiet_tomas: {
    onEnter: () => { state.flags.quiet_tomas_done = true; },
    text: () => toldAgain() ? TOLD_AGAIN.quiet_tomas() : `Tomas sits where the common area still has a shadow that feels intentional.

Still no rank, still no console. On this ship he grows food, and he keeps the human cost on the ledger when everyone else is trying to close it.

"They'll come to you with numbers," he says. "I'll come to you with names. I'd only ask you to listen to the one while you're looking at the other."

He does not ask for a promise. He waits to see whether you can sit without filling the silence with orders.`,
    choices: [
      { text: "Tell him you heard him.", flag: { said_names: "heard" }, next: "act3_spine_next", affinity: { tomas: 10 }, trust: { tomas: 8 }, effects: { cohesion: 2 }, lean: { living: 1 }, reply: [{ who: "tomas", text: `"Then I'll keep bringing them," Tomas says. "Not every day. On the days the numbers get loud." After that the silence is easier to sit in, for both of you.` }] },
      { text: "Leave the silence unbroken.", flag: { said_names: "silence" }, next: "act3_spine_next", affinity: { tomas: 5 }, trust: { tomas: 3 }, reply: [{ who: "tomas", text: `Neither of you fills it. When Tomas finally stands, he says, "You can sit. That's rarer on this ship than you'd think." Then he goes back to work.` }] }
    ]
  },


  quiet_amara: {
    text: `Amara is on her knees between the trays, checking root systems by hand. When she sees you she does not stand.

"The paste will keep us alive," she says. "I've seen people a year on it, love. First they forget what a tomato's like. Then they forget to ask how you are."

She presses a small leaf into your palm. It is pale and not much, but it is alive.

"If you decide the plants are a luxury, say so clearly. I'd rather know."`,
    choices: [
      { text: "Promise the living things still matter.", next: "prom_make_amara", affinity: { amara: 8 }, mark: { amara: "plants_matter" }, reply: [{ who: "amara", text: `"Said clearly. Good," Amara says, and closes your fingers over the leaf. "Keep that somewhere it'll get light."` }] },
      { text: "Tell her the math will decide, not sentiment.", next: "prom_make_amara", affinity: { amara: -4 }, mark: { amara: "math_first" }, reply: [{ who: "amara", text: `"Clear enough," Amara says. She does not take the leaf back. "The math and I'll get on fine, love. It's the people doing it I worry about."` }] }
    ],
    onEnter: () => remember("Amara put a living leaf in your hand.")
  },

});
