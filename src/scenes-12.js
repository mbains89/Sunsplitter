// Sunsplitter — scenes-12.js
// 0.28.1c size hygiene. Pure mechanical. crises: tether manifest + truth + lie + spine_next
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  act2_tether_manifest: {
    image: "images/tomas_medbay_confession.jpg",
    onEnter: () => {},
    text: () => {
      const told = toldOtherwise("act2_tether_manifest"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-04
      if (told) return told;
      let t = `Medbay, afterward. `;
      if (isAlive("lena")) {
        t += `Lena has put him on a drip and told him that he'll live, in the voice she keeps for things that are true and not very interesting.`;
      } else {
        t += `He's on a drip, and he's sitting up, because he won't lie down.`;
      }
      if (state.flags.tether_hand_elias && isAlive("elias")) t += ` Elias is still in decon.`;
      else if (state.flags.tether_hand_mira && isAlive("mira")) t += ` Mira is still in decon.`;
      else if (state.flags.tether_hand_sela && isAlive("sela")) t += ` Sela is still in decon.`;
      t += `\n\nWhen it's just the two of you, Tomas talks to the ceiling.

Tomas: ${isAlive("lena") && state.flags.vault_sacrifice === "future"
        ? `Your doctor says you let the corridors go dark to keep the vault whole. So you'd better hear what I did to mine.`
        : isAlive("lena") && state.flags.vault_sacrifice === "living"
          ? `Your doctor says you let some of your vault go so that people could breathe. So perhaps you'll follow what I did with mine.`
          : isAlive("lena") && state.flags.vault_sacrifice === "behind"
            ? `Your doctor says you all sleep in a crack behind the vault, so that you wouldn't have to pick. I had to pick. So you'd better hear it.`
          : `I need you to hear this before you read it off a manifest.`}

Tomas: I ate the seeds. Not all of them, but a third, near enough. I sprouted them in the trays and ate them one kind at a time, because I was hungry, and I found I wasn't ready to die.

Tomas: I kept a list, with every name on it. The first is Hokkaidō cold-line rice, which was going to be planted in the first soil that anybody broke. I don't want them written down as a number.`;
      // SUN-WEAK-SCENES-01: how the lower ring was written up is the first thing he has read about you
      if (state.flags.ring === "fault") t += `\n\nTomas: I read your casualty board while I was waiting. Lower ring, two names, pressure failure. You've a very quiet crew, for people who've had a pressure failure.`;
      else if (state.flags.ring === "carried") t += `\n\nTomas: I read your casualty board while I was waiting. Lower ring, two names, and that you went in afterward and carried them out yourself. I don't know what I think of you. I know that you went back.`; // SUN-REVIEW-STORY-01
      else if (state.flags.ring === "named") t += `\n\nTomas: I read your casualty board while I was waiting. Lower ring, two names, and then yours, and the word ordered. I don't know what I think of you. I know that you can write a thing down.`;
      t += `\n\nHe turns his head from the ceiling and looks at you.\n\nTomas: What you tell the others is up to you, and what I've told you is true. Those two don't have to match. What will you tell them?`;
      return t;
    },
    choices: [
      { text: "The crew hears it. All of it, from me.", next: "act2_tether_truth", effects: { cohesion: -3 } },
      { text: "It goes down as breach loss. This stays in this room.", next: "act2_tether_lie", effects: { cohesion: 1 } }
    ]
  },

  act2_tether_truth: {
    image: "images/observation_crew.jpg",
    onEnter: () => {
      state.flags.manifest_exposed = true;
      if (state.flags.trays_dead) state.flags.tomas_scapegoated = true;
      remember("Told the crew Tomas consumed a third of the germplasm vault to survive.");
      if (state.flags.trays_dead) {
        remember("The crew held Tomas responsible for the dead vault.");
      }
    },
    text: () => {
      let t = `You tell them in the mess, with Tomas standing where they can all see him. He was starving, and he ate a third of the seed vault, and he wrote down every one. You put his list up on the board, next to the rations.`;
      if (state.flags.trays_dead) {
        t += `\n\nNobody says anything. They've all seen what came out over the sill of that hatch. A third of it he ate, and the rest of it is mud, and you can watch people adding the two together.`;
        if (isAlive("elias") && !state.flags.tether_hand_elias) {
          t += `\n\n"So that's all the seeds accounted for," says Elias. "And he was in there with them."`;
        }
        if (isAlive("mira") && !state.flags.tether_hand_mira) {
          t += `\n\n"He didn't kill the trays," says Mira. "That was fourteen millibars a second, at the collar. I gave you the number before we did it. What he ate goes on a different line." She says it to the whole room. Nobody is looking at her.`;
        }
        if (isAlive("sela") && !state.flags.tether_hand_sela) {
          t += `\n\n"He did one of those things, and not the other," says Sela. Nobody has asked her. "I do not think that people will remember which."`;
        }
        t += `\n\nTomas stands there until they've finished looking. Then he says one word to you. It's "Commander."`;
      } else {
        if (isAlive("amara")) {
          t += `\n\nAmara gets in first. "A third of it's gone, and two-thirds of it's green," she says. "I've had worse than that off people who'd nothing to be sorry for."`;
        }
        if (isAlive("elias") && !state.flags.tether_hand_elias) {
          t += `\n\n"He's alive," says Elias. "That's worth some seeds." He nods at Tomas, once, and that's him finished with it.`;
        }
        if (isAlive("sela") && !state.flags.tether_hand_sela) {
          t += `\n\n"He ate the seeds so that there would be somebody to bring us the rest," says Sela. "I think that the seeds would have agreed to it. They cannot say so. I am saying it for them."`;
        }
        if (!isAlive("amara") && !(isAlive("elias") && !state.flags.tether_hand_elias) && !(isAlive("sela") && !state.flags.tether_hand_sela)) // SUN-GEMINI-FULL-01
          t += `\n\nNobody says anything. Somebody has put a cup of something hot where he can reach it.`;
        t += `\n\nTomas had got himself ready for something else. You can see him not knowing what to do with it. He thanks you afterward, by the sink, and he calls you by your name.`;
      }
      return t;
    },
    choices: [
      { text: "Continue.", next: "act2_spine_next" }
    ]
  },

  act2_tether_lie: {
    image: "images/observation_bridge.jpg",
    onEnter: () => {
      state.flags.manifest_lie = true;
      remember("Logged the germplasm shortfall as breach loss.");
    },
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.act2_tether_lie(); // SUN-SECOND-TELLING-05
      let t = `You write it in the log yourself. SEED MISSING. BREACH LOSS. It isn't true, and it doesn't take long to type.`;
      if (isAlive("tomas")) {
        t += `\n\nTomas watches you file it. He says your name, quietly, for the first time since he came aboard. He doesn't say anything else about it.`;
      }
      if (isAlive("amara")) {
        t += `\n\nAmara finds you two days later, alone, with a tablet under her arm.\n\nAmara: I count everything that's alive on this ship, and everything that feeds it. That breach of yours ate very tidily, love.\n\nShe gives you time to say something.\n\nAmara: I'm not asking. I'm telling you that I noticed, so there's two of us carrying it now. Don't leave it at two.`;
      }
      return t;
    },
    get choices() {
      if (!isAlive("amara")) return [{ text: "Continue.", next: "act2_spine_next" }];
      return [
        { text: "Tell her that she counted right.", flag: { said_count: "told" }, next: "act2_spine_next", reply: [`"I know I did, love," Amara says. "I wanted to see would you say it." She shifts the tablet under her arm. The report stays as you wrote it.`] },
        { text: "Say nothing. She has not asked.", flag: { said_count: "silent" }, next: "act2_spine_next", reply: [`She waits a breath longer than she needs to. "Right so," says Amara, and she goes back to her trays.`] }
      ];
    }
  },

  // Spine placeholder after Tomas recovery → Jiro recovery
  // IMAGE: the annex on its collar, its trays alive (SUN-NEW-PICTURES-01), or the corridor when it was lost
  act2_spine_next: {
    get image() { return isAlive("tomas") && !state.flags.trays_dead ? "images/annex_green_hatch.jpg" : "images/corridor.jpg"; },
    onEnter: () => { if (secretComesDue()) return "dark_named"; }, // SUN-CREW-SECRET-01: nobody asked in time
    text: () => `${isAlive("tomas") ? "Somebody has found Tomas a berth, and a cup, and a pair of boots that nearly match.\n\n" : ""}It's the middle of a shift. There's a list of things to mend, and nobody has crossed anything off it yet.`,
    get choices() {
      const opts = [ { text: "Back to work.", next: "act3_reckoning_pattern" } ];
      // SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3): Lena and Tomas on Rourke, once ("ration it").
      // Listed after the spine exit so the deterministic walkers keep their path.
      if (isAlive("lena") && isAlive("tomas") && !state.flags.pair_triage && !sideWaits("chart")) {
        opts.push({ text: "Stop at the medbay hatch. Tomas is reading Lena's board.", next: "pair_triage_chart" });
      }
      return opts;
    }
  },

  // ═══════════════════════════════════════════════════════════════
  // Package B — Jiro recovery: "Dead Reckoning"
  // ═══════════════════════════════════════════════════════════════

});
