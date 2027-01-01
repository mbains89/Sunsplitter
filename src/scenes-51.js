// Sunsplitter — scenes-51.js
// 0.29 Cascade Allusive: Sela stencil insertion + existing Sela/Vess scenes
// Strict scene shape only: text | choices | onEnter | image
// Have you and Vess had a night, wherever it was? She may have sent her logs and said good night, and then met you in the baths.
function vessNight() { const f = state.flags; return !!f.vess_intimate || ["slow", "showers"].includes(f.bath_vess) || [f.baths_night, f.suite_with, pickedLastNight()].includes("vess"); }
registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
  // SCENE_IDS: filters_stencil (filters_stencil_luck/_silent folded into its replies, SUN-DIET-REPLY-FOLD-01)
  // VERSION: 0.29        TICKET: Cascade Allusive 5/6
  // PACKAGE: The Stencil
  // SPINE: adjacent before offshift_sela; never inside its locked ritual prose
  // PRECONDITIONS: isAlive("sela"); one-shot inherited from Last Off-Shift routing
  // STATE WRITES: none; pure texture
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: every node redirects when !isAlive("sela")
  // IMAGE: REUSE images/sela_ritual.jpg; NO ART_REQUEST
  // PHRASE: spends "I am the hand-off." once, here
  // ═════════════════════════════════════════════════════════════════

  filters_stencil: {
    image: "images/sela_ritual.jpg",
    onEnter: () => { if (!isAlive("sela")) return "faction_split"; },
    // SUN-SELA-ARC-01: after she has found out what the rest of the package was for. An older save hasn't, and hears only the hand-off.
    text: () => `Sela is unpacking the air filters that came aboard with her. There's a stencil on the crate, with the name of her church, and a number. It's enough for thousands.

${listKnown() ? `"They are good filters," says Sela. "I have looked at every one of them. They sent the ship good air, and they sent me to mark where it should be cut. I do not think that it was the same people who did the packing."

She holds one up to the lamp, and looks through it.

` : ``}"I was to hand it to somebody, and do my painting, and be back for supper," says Sela. "Then the tube closed. So the hand-off did not occur. I am the hand-off."`,
    // SUN-DIET-REPLY-FOLD-01 (L-057): her answer is the reply over the ritual; filters_stencil_luck/_silent retired.
    choices: [
      { text: "\"Was that only luck?\"", next: "offshift_sela", alive: "sela",
        reply: [{ who: "sela", text: `"I do not think so," says Sela. "I think that somebody there was ashamed, and could not say it. So they packed very well."` }] },
      { text: "Say nothing.", next: "offshift_sela", alive: "sela",
        reply: [{ who: "sela", text: `Sela puts the filter in, and she says how many that makes, out loud. Then she says how many are left. She has done it every time, and you'd always thought that it was a prayer.` }] }
    ]
  },

  // SUN-ROMANCE-ENDINGS-REACH-01: also a partner's late hour after the Commander spent the junction
  // hour with someone else (entered directly, without filters_stencil); then junctionChoice keeps
  // that pick, the held lamp opens the scene and no closing line prints. Exits: afterHour("sela").
  offshift_sela: {
    image: "images/sela_ritual.jpg",
    onEnter: () => {
      if (!lateHour("sela")) state.flags.junctionChoice = "sela";
      remember("You attended the ritual performed for one person.");
    },
    get text() {
      let t = lateHour("sela") ? `${lateHourOpener("sela")}, there's still a light on at Sela's. She has not let it reach yellow. Now that you've come, she does` : `Sela's lamp is already on when you get there. It's at amber, and it's on its way up to yellow`;
      t += `, and the light gets to her hands first. She does this for the whole ship, once a day, and people stand about for it with their cups. Tonight she has put out one cushion.\n\n`;
      // Names of the dead
      const deadList = (state.dead || []).map(k => (crew[k] && crew[k].name) || k);
      if (deadList.length) {
        t += `At yellow she says the names of the dead, and she says all of each one: ${deadList.join(", ")}. Then she's quiet for as long as it took to say them. She doesn't look at a clock.\n\n`;
      } else {
        t += `At yellow there aren't any names to say. She waits all the same, for about as long as one would have taken.\n\n`;
      }
      t += `"I have performed this for the ship since I boarded," she says. "Tonight I perform it for one person. That has never happened before. You are the person. I wanted the sentence said in the light, so that neither of us can misfile it later."`;
      if (state.romance.sela && closeCold("sela")) t += `\n\nSela: You let them ask whether I should pay for their fear. I have not stopped minding that. I wanted you to have this as well, and I do not find that the one cancels the other.`;
      if (romanceOpen("sela")) {
        t += `\n\nThe lamp holds at full yellow.\n\nSela: The next part is not liturgy. The next part is a question, and I am only asking it once, because I only have the one.\n\nShe waits. She does not fill the silence. She never has.`;
      }
      const close = lateHour("sela") ? "" : closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() {
      if (romanceOpen("sela")) {
        return [
          // SUN-PRIVATE-HOURS-01: her one question and her answer close the scene in the reply,
          // before afterHour() opens any late hour.
          { text: "Stay past the yellow. Hear her question.", next: afterHour("sela"), flag: { said_place: "kept" }, reply: [
            { who: "sela", text: `Sela: This is the question. When I perform the ritual for the ship again, may I keep one place in it that is only yours?` },
            `You stay. The lamp holds at yellow longer than the ritual needs, and she watches it the whole time instead of you.`,
            { who: "sela", text: `Sela: That is an answer. I will not ask again.` }
          ] },
          ...crisisVisit("sela"), // SUN-CRISIS-AFTER-01, src/scenes-101.js
          { text: "Step back. Let the lamp go amber.", next: afterHour("sela"), mark: { sela: "declined" }, reply: [{ who: "sela", text: `Sela: Then I have not asked it. Good night, Commander.` }] }
        ];
      }
      const c = [ { text: "Stand with her until amber.", next: afterHour("sela"), reply: [{ who: "sela", text: `Sela: You did not speak, and you did not look at a clock. That is how it is done.` }] }, ...crisisVisit("sela") ];
      // SUN-ROMANCE-ARC-05 (L-050): a partner may stay past amber; what follows is not the ritual.
      if (state.romance.sela) c.push({ text: "Stay past amber.", next: "sela_past_amber", tag: "private" });
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: sela_past_amber            TICKET: SUN-ROMANCE-ARC-05 (L-050, Wave 1)
  // PRE: Sela living and romance.sela; reached only from offshift_sela "Stay past amber.";
  //   junctionChoice is "sela", or another pick when offshift_sela was her late hour
  //   (SUN-ROMANCE-ENDINGS-REACH-01); the reply's exit goes to afterHour("sela").
  //   Text reads pursuit_sela_cost, sela_vault_vow, custody_answer and promises.sela (kept/broken
  //   only; an untested promise is not read aloud, L-024). Adjacent to, never inside, the locked
  //   lamp-ritual prose: the lamp is amber before she speaks.
  // WRITES: none on entry. The three answers write flags.sela_amber ("meaning" | "sentence" |
  //   "silence") plus affinity/trust; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to faction_split when she is dead or not
  //   a partner (onEnter + living-cast contract in scenes-55).
  // IMAGE: images/offshift_sela_lamp.jpg, the off-shift picture that the resolver serves (SUN-SELA-PICTURES-01).
  // ═════════════════════════════════════════════════════════════════
  sela_past_amber: {
    image: "images/offshift_sela_lamp.jpg",
    onEnter: () => {
      if (!isAlive("sela") || !state.romance.sela) return "faction_split";
    },
    get text() {
      if (!isAlive("sela")) return `The lamp is cold. Nobody lit it.`;
      let t = `It's the end of Sela's evening with the lamp. It goes down to amber, the way it always does, and tonight she doesn't light it again. She asks you to stay.\n\n`;
      t += `Sela: The ritual is finished. This is not part of it, so I will use ordinary sentences.\n\n`;
      if (state.flags.pursuit_sela_cost === "vow") {
        t += `Sela: You said our vow where the ship could write it down. Neither of us will get the other a place in the vault. I have not read it since. I like to know where it is.\n\n`;
      } else if (state.flags.pursuit_sela_cost === "private_vow") {
        t += `Sela: You said our vow to me, and not to the ship. If anybody ever asks, there is nothing written down that I can show them. There is only what I say. I keep what I say.\n\n`;
      } else if (state.flags.sela_vault_vow === "refused") {
        t += `Sela: I asked you for a vow, and you refused it, and you told me so. I counted that as honest. I still do.\n\n`;
      } else if (arcSteps("sela") || state.flags.bath_sela) { // there has been a good deal since
        t += `Sela: Neither of us has asked the other for a vow. I have not changed my mind about the first night.\n\n`;
      } else {
        t += `Sela: There was one night, and afterward neither of us asked the other for anything. I have not changed my mind about the night.\n\n`;
      }
      if (state.flags.custody_answer === "shared") {
        t += `Sela: You have the first key to the vault, and I have the second. I told you in the corridor what that does not mean. I did not tell you what it does mean. I think that you know.\n\n`;
      }
      if (state.promises.sela === "kept") {
        t += `Sela: You stood between me and everybody else, when they wanted somebody to blame. You had promised it, so I did not thank you. I wrote it down.\n\n`;
      } else if (state.promises.sela === "broken") {
        t += `Sela: You let them blame me, when you had promised that you would not. I have not forgiven it. I am here all the same. That is not something that you have earned. It is only true.\n\n`;
      }
      t += `She starts on another sentence, and she stops in the middle of it.\n\nSela: I have one that I do not say. Is there anything that you would like to ask me?`;
      return t;
    },
    get choices() {
      if (!isAlive("sela")) return [{ text: "Leave the lamp.", next: "faction_split" }];
      return [
        { text: "\"What does the lamp mean, when it's only for me?\"", next: "sela_past_amber_reply", flag: { sela_amber: "meaning" }, affinity: { sela: 5 }, trust: { sela: 2 } },
        { text: "\"What is the sentence that you don't say?\"", next: "sela_past_amber_reply", flag: { sela_amber: "sentence" }, affinity: { sela: 5 }, trust: { sela: 2 } },
        { text: "Say nothing. Stay until the lamp's out.", next: "sela_past_amber_reply", flag: { sela_amber: "silence" }, affinity: { sela: 5 }, trust: { sela: 2 } }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: sela_past_amber_reply      TICKET: SUN-ROMANCE-ARC-05 (L-050, Wave 1)
  // PRE: Sela living; flags.sela_amber set by sela_past_amber. Her answer to the answer.
  // WRITES: none. DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects.
  // IMAGE: images/offshift_sela_lamp.jpg.
  // ═════════════════════════════════════════════════════════════════
  sela_past_amber_reply: {
    image: "images/offshift_sela_lamp.jpg",
    onEnter: () => {
      if (!isAlive("sela")) return "faction_split";
      if (!state.flags.sela_amber) return "faction_split";
    },
    get text() {
      if (!isAlive("sela")) return `The lamp is cold. Nobody lit it.`;
      let t;
      if (state.flags.sela_amber === "meaning") {
        t = `Sela: For the ship, it means that the dead are named and the living are counted. For one person, it means that somebody has counted you on purpose.\n\nShe thinks about it, to see if there's any more.\n\nSela: That is the whole of it. I had thought that it was longer.`;
      } else if (state.flags.sela_amber === "sentence") {
        t = `Sela: No.\n\nShe isn't cross. She looks quite pleased to have been asked.\n\nSela: If I finish it, you will have to answer it. I would like to keep it a while longer. You may stand near it.`;
      } else {
        t = `The lamp runs down to nothing. It's some time before she says anything, in the dark.\n\nSela: That was the correct amount of talking.`;
      }
      t += `\n\nShe leaves the lamp where it is. Tomorrow she'll light it for everybody again.`;
      return t;
    },
    get choices() { return [ { text: "Let it stay down.", next: afterHour("sela") } ]; }
  },

  // SUN-V035-PLAYTEST-OFFSHIFT-VESS-01 — image-only repair.
  // PRECONDITION: eligVess() / isAlive("vess") via offshift_open, or a partner's late hour after
  // the Commander spent the junction hour with someone else (SUN-ROMANCE-ENDINGS-REACH-01): then
  // junctionChoice keeps that pick, a bridge line opens the scene and no closing line prints.
  // WRITES (unchanged): onEnter junctionChoice + beacon memory; choices may
  // write cohesion -1, last_tx_spent, and the selected beacon memory.
  // DEATH EXPOSURE: none. Vess speaks; live admission unchanged. Invalid-save
  // appearance is guarded by resolveSceneImage; no prose/gate rewrite here.
  // IMAGE: REUSE official images/vess.jpg (L-029), declared in ART_REQUESTS.
  offshift_vess: {
    image: "images/vess.jpg",
    onEnter: () => {
      if (!lateHour("vess")) state.flags.junctionChoice = "vess";
      remember("You heard the beacon Vess was holding.");
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.offshift_vess(); // SUN-SECOND-TELLING-04
      // SUN-EVERY-SCENE-04: what the signal is, and what she's asking, in plain words.
      let t = lateHour("vess") ? `${lateHourOpener("vess")}, the relay bay light is still on when you pass. ONE ITEM, says the screen by the hatch. KEPT FOR YOU. NO HURRY.\n\n` : ``;
      t += `Vess is in the chair in the relay bay, with all her weight on one elbow. She sat like that for six years, on Dawnbreak. The only light comes off the racks. She gives you the other seat.${state.flags.vess_bunk ? ` She doesn't sleep in hers anymore. The blanket has gone to berth fourteen.` : ``}\n\n`;
      t += `Vess: Item one. It came in forty-one cycles ago, from another ship like this one. It's automatic. I've verified that six times.\n\n`;
      t += `She plays it. There's a tone, and the number of a ship, and then a gap where somebody would answer. Nobody does, and it starts again.\n\n`;
      t += `Vess: With a crew, you'd turn it off. You leave it on when there's one of you, or none. I did that for six years. I know the accent.\n\nThere's half a beat, while she checks that the joke's allowed.\n\nVess: It's good work. Whoever's not alive over there is doing good work.\n\n`;
      // SUN-ROMANCE-ARC-03: the Captain reflex, seeded once here; vess_item_two_logged lets it stand.
      t += `Vess: So what happens to it is up to you, Captain. Commander. It gets a page to itself, whatever you say.`;
      if (state.romance.vess) {
        t += `\n\nVess: Item two, if you're staying. This chair's rated for one, and I'm not moving. Solve it.`;
      }
      const close = lateHour("vess") ? "" : closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() {
      const c = [
        { text: "Tell the crew. They ought to hear it.", next: afterHour("vess"), effects: { cohesion: -1 }, remember: "Vess brought you the beacon alone, and you gave it to the crew.", reply: [{ who: "vess", text: `"Logged for general release," Vess says. Half a beat late: "Copy's on the mess-deck board. It's earned the airtime."` }] },
        { text: "Keep it between the two of you.", next: afterHour("vess"), remember: "You kept the orphan beacon between the two of you.", reply: [{ who: "vess", text: `"Restricted. Two readers." Vess keys the file shut. "Smallest distribution list I've ever kept. First one I didn't keep alone."` }] }
      ];
      if (!state.flags.last_tx_spent) {
        c.push({
          text: "Answer it. It'll use up the last long message.",
          next: afterHour("vess"),
          flag: { last_tx_spent: true },
          remember: "spent the last long-range window answering a dead ship's beacon",
          reply: [`Vess spends the last long-range window on it in one directed burst: your ship's designator, sent back at the beacon's own patient interval.`, { who: "vess", text: `Vess: Transmitted. No reply expected. That isn't why you answer.` }]
        });
      }
      // SUN-ROMANCE-ARC-03 (L-050): item two has a scene behind it. Partner only; she initiated above.
      if (state.romance.vess) {
        c.push({ text: "Stay, and solve item two.", next: "vess_item_two", tag: "private" });
      }
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: vess_item_two              TICKET: SUN-ROMANCE-ARC-03 (L-050, Wave 1)
  // PRE: Vess recovered and living, romance.vess; reached only from offshift_vess "Stay, and solve item two.";
  //   junctionChoice is "vess", or another pick when offshift_vess was her late hour
  //   (SUN-ROMANCE-ENDINGS-REACH-01). Text branches on flags.vess_intimate.
  // WRITES: none on entry. The two answers write flags.vess_item_two ("floor" | "chair") plus
  //   affinity/trust; no resource change.
  // DEATH: none. DEAD/UNRECOVERED: entry redirects to faction_split (onEnter + living-cast
  //   contract in scenes-55); no dead text is rendered.
  // IMAGE: REUSE images/vess.jpg, the official portrait offshift_vess already uses. No new art.
  // LOCK: ROADMAP §2 — shorter, different currency, asymmetric, power stays hers. She sets the
  //   problem and rules on the answer; nothing here spends a ship resource.
  // ═════════════════════════════════════════════════════════════════
  vess_item_two: {
    image: "images/vess.jpg",
    onEnter: () => {
      if (!isAlive("vess") || !state.romance.vess) return "faction_split";
    },
    get text() {
      if (!isAlive("vess")) return `The relay bay runs on console light and nobody.`;
      let t = `Vess doesn't get up. That's the problem, the way she has put it.\n\nIt's a chair for one person. The arm has worn pale where her elbow goes. The other seat's on the far side of the rack, and neither of you looks at it.\n\n`;
      t += `Vess: Item one stays on my page until you've dealt with it, Captain.\n\nShe hears it a beat after you do.\n\nVess: Commander. It'll keep. It has kept for forty-one cycles.\n\n`;
      if (state.flags.vess_intimate) {
        t += `Vess: I said that I would not ask again, and I'm not asking. I'm telling you that this chair takes one, and I'm in it. There's a procedure. It's called a rota, and it needs two people. Solve it.`;
      } else if (vessNight()) {
        t += `Vess: I'm not asking. I'm telling you that this chair takes one, and I'm in it. There's a procedure. It's called a rota, and it needs two people. Solve it.`;
      } else {
        t += `Vess: You said yes to me. ${state.flags.vess_logs ? `I sent the logs.` : `The ship kept the window.`} Status: pending. I don't ask about pending items. I just mention them. This chair takes one, and I'm in it. Solve it.`;
      }
      return t;
    },
    get choices() {
      if (!isAlive("vess")) return [{ text: "Leave the bay.", next: "faction_split" }];
      return [
        { text: "Sit on the deck beside her. She keeps the chair.", next: "vess_item_two_logged", flag: { vess_item_two: "floor" }, affinity: { vess: 5 }, trust: { vess: 2 } },
        { text: "Share the chair. It's only rated for one.", next: "vess_item_two_logged", flag: { vess_item_two: "chair" }, affinity: { vess: 5 }, trust: { vess: 2 } }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: vess_item_two_logged       TICKET: SUN-ROMANCE-ARC-03 (L-050, Wave 1)
  // PRE: Vess living; flags.vess_item_two set by vess_item_two. Her ruling on the answer.
  // WRITES: none. DEATH: none. DEAD/UNRECOVERED: entry redirects.
  // IMAGE: REUSE images/vess.jpg. No new art.
  // NOTE: spends two CHARACTER_BIBLE beats here, once each: the "Dawnbreak log, personal" register
  //   and the day she stops correcting "Captain".
  // ═════════════════════════════════════════════════════════════════
  vess_item_two_logged: {
    image: "images/vess.jpg",
    onEnter: () => {
      if (!isAlive("vess")) return "faction_split";
      if (!state.flags.vess_item_two) return "faction_split";
    },
    get text() {
      if (!isAlive("vess")) return `The relay bay runs on console light and nobody.`;
      let t;
      if (state.flags.vess_item_two === "chair") {
        t = `The chair holds. It creaks in one arm, and she lets it. Her elbow goes to the pale place, out of six years' habit, and finds yours there, and stays.\n\nVess: Rated for one. Two in it. Confirmed.\n\nThen she does the log. It isn't quite the voice that she does the log in.\n\nVess: Dawnbreak log, personal: rating exceeded. Holding.\n\n`;
      } else {
        t = `You sit down on the deck with your back against the rack, just under her elbow. She looks at that for some time.\n\nVess: One in the chair. Company present. Confirmed.\n\nThen she does the log. It isn't quite the voice that she does the log in.\n\nVess: Dawnbreak log, personal: chair held. Nobody fought me for it.\n\n`;
      }
      t += `She's a whole second late with the next thing that she says. It isn't manners, this time. She's only comfortable.\n\nVess: Captain.\n\nShe does not correct it.`;
      return t;
    },
    get choices() { return [ { text: "Let the entry stand.", next: afterHour("vess") } ]; }
  },

  // ═══════════════════════════════════════════════════════════════
  // CREW PAIRS — full scenes
  // ═══════════════════════════════════════════════════════════════

  // Pair 2 settle
});
