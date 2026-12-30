// Sunsplitter — scenes-48.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: open + lena + elias
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // L-026: zero-eligible bypass and one-eligible auto-route are defensive
  // save-recovery guards, not ordinary playable content. Preserve junctionChoice:
  // zero writes "none"; one defers the write to its destination scene; two-or-more
  // leaves the existing value untouched while rendering the ordinary selector.
  // SUN-WATCH-EXIT-01: that selector may end on "Go back to the watch.", which writes "none".
  offshift_open: {
    image: "images/corridor_variant.jpg",
    onEnter: () => {
      const eligible = [];
      if (eligLena())  eligible.push("lena");
      if (eligElias()) eligible.push("elias");
      if (eligMira())  eligible.push("mira");
      if (eligTomas()) eligible.push("tomas");
      if (eligAmara()) eligible.push("amara");
      if (eligJiro())  eligible.push("jiro");
      if (eligSela())  eligible.push("sela");
      if (eligVess())  eligible.push("vess");
      if (eligible.length === 0) {
        state.flags.junctionChoice = "none";
        return "faction_split";
      }
      if (eligible.length === 1) {
        return eligible[0] === "sela" ? "filters_stencil" : "offshift_" + eligible[0];
      }
      // ≥2: render asks
    },
    get text() {
      const told = toldOtherwise("offshift_open"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
      if (told) return told;
      let t = `The ship's quiet. It isn't that anything has stopped. Somebody has gone round and turned things down, so that you'd have an hour. It doesn't belong to any alarm.\n\nIt isn't yours for long. People have seen that you've got one.\n\n`;
      if (eligLena())  t += `The medbay channel clicks once. "Medbay. One hour. Bring nothing," says Lena. "That's the whole prescription."\n\n`;
      if (eligElias()) t += `There are two knocks at your hatch, exactly a second apart. Most people knock to be let in. This one's only letting you know that he's there.\n\n`;
      if (eligMira())  t += `Mira has sent you a message. "Deck two, junction seventeen," it says. "I need nine minutes of your time. I've timed it."\n\n`;
      if (eligTomas() && !state.flags.trays_dead) t += `Tomas calls down from the grow deck. "The trays smell like rain tonight," he says. "Come up and eat something that grew."\n\n`;
      if (eligTomas() && state.flags.trays_dead) t += `Tomas calls down from the grow deck. "It's the paste again," he says. "It's winning. You might as well come and lose to it in company."\n\n`;
      if (eligAmara()) t += `There's nothing from hydroponics. There's only the light, and it's long past when Amara puts it out. She'd say that she forgot. She has never forgotten it yet on a night when you were busy.\n\n`;
      if (eligJiro())  t += `"I have some numbers," says Jiro, from observation. "They ought to be heard sitting down." You can hear him move a chair.\n\n`;
      if (eligSela())  t += `Sela has put a note where you'd be sure to step on it. "I will perform the ritual at yellow," it says. "I am asking you to attend. I have never asked anyone before." It's folded so that there's only one way to open it.\n\n`;
      if (eligVess())  t += `The relay bay pings. "Query, non-urgent," says Vess. "One item, held for your review. It'll keep." Half a beat. "Until it doesn't."\n\n`;
      t += lateHourToCome() ? `You've got one hour, and one door to open first. There'll be a light on under another one for a good while after that.` : `You've got one hour, and that's enough for one door.`;
      return t;
    },
    get choices() {
      const c = [];
      if (eligLena())  c.push({ text: "Answer the medbay channel.", next: "offshift_lena" });
      if (eligElias()) c.push({ text: "Answer the two knocks.", next: "offshift_elias" });
      if (eligMira())  c.push({ text: "Go to junction seventeen.", next: "offshift_mira" });
      if (eligTomas()) c.push({ text: "Go up and eat with Tomas.", next: "offshift_tomas" });
      if (eligAmara()) c.push({ text: "Go and see about the light in hydroponics.", next: "offshift_amara" });
      if (eligJiro())  c.push({ text: "Go and sit down, and hear Jiro's numbers.", next: "offshift_jiro" });
      if (eligSela())  c.push({ text: "Attend at yellow.", next: "filters_stencil" });
      if (eligVess())  c.push({ text: "Go and see what Vess is holding for you.", next: "offshift_vess" });
      // SUN-WATCH-EXIT-01 (pending item 22, ruled 2026-11-25): the hour can be declined, by the
      // zero-door route above (junctionChoice "none", an existing value, then faction_split). "none"
      // opens no late hour, so the exit shows only when no living partner has one still to come
      // (LATE_HOURS gates, as afterHour reads them): decision 12 as widened on 2026-11-08 holds.
      if (!lateHourToCome()) c.push({ text: "Go back to the watch.", next: "faction_split", flag: { junctionChoice: "none" } });
      return c;
    }
  },

  // SUN-ROMANCE-ENDINGS-REACH-01: also the late hour of a partner (or held-only) when the Commander
  // spent the junction hour with someone else; then junctionChoice keeps that pick, a bridge line
  // opens the scene and no closing line prints. Every exit is afterHour("lena").
  offshift_lena: {
    image: "images/medical_bay.jpg",
    onEnter: () => {
      if (!lateHour("lena")) state.flags.junctionChoice = "lena";
      state.flags.lena_notes = true;
      remember("You took Lena's succession notes and heard how she wants the clock to end.");
    },
    get text() {
      let t = lateHour("lena") ? `Down-corridor, the medbay channel light is still burning past cycle-turn. The prescription stands.\n\n` : ``;
      t += `The sterilizer hood is dark for once, and the medbay smells like tea instead of antiseptic — real leaves, hoarded from somewhere, steaming in two specimen cups. That's the hour, right there: steam you can watch rise, going nowhere, answering no alarm.\n\n`;
      t += `Two paper folders on the exam table, her handwriting on both. "Succession notes," she says. "Every living body on this ship, what keeps it running, in the order the next person will need to know it. Handwriting, because handwriting survives power loss and I won't."\n\n`;
      t += `Then the other folder, thinner. "How I want the clock to end. Short version: when it runs out, no last dose. I want the last hour, not the last treatment. Awake. Working if I can stand, watching someone competent work if I can't. Cause of death gets logged as the exposure. It did the work; it gets the credit."\n\n`;
      if (state.flags.lena_regen) {
        t += `"The treatment bought me steadiness, not distance. Worth it. I'd sign for it again."\n\n`;
      } else {
        t += `"The last heavy stabilizers went into Rourke, and my math got shorter. I signed for that. I would again."\n\n`;
      }
      if (state.romance.lena) {
        t += `She waits until you've taken the folders, then uses your name — the one from before the rank, the one she spends only in private, only before something true. "That's everything I know about keeping them alive. This hour is the one thing I know about keeping me."`;
      } else if (hasMark("lena", "held_only")) {
        // SUN-ROMANCE-ARC-01 (L-050): the held-only partner is asked for the hour too. She initiates.
        t += `She waits until you've taken the folders. "That's everything I know about keeping them alive. You sat with me once and took nothing; I charted it under the right word: competent. This hour is the one thing I know about keeping me."`;
      }
      const close = lateHour("lena") ? "" : closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: no trailing "\n\n" when no folder line or close follows
    },
    get choices() {
      const c = [
        { text: "Take both folders.", next: afterHour("lena") },
        { text: "Ask what she wants said at yellow.", next: afterHour("lena"), reply: [{ who: "lena", text: `"Name, cause, time," Lena says. "Cause is the exposure. Then one line: she was working. Nobody rounds that up to brave."` }] }
      ];
      // A broken medical line closes her offers (the existing romanceOpen rule); the hour follows it.
      if ((state.romance.lena || hasMark("lena", "held_only")) && state.promises.lena !== "broken") {
        c.push({ text: "Stay the hour.", next: "lena_last_hour", tag: "private" });
      }
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: lena_last_hour            TICKET: SUN-ROMANCE-ARC-01 (L-050, Wave 1)
  // PRE: Lena living; reached only from offshift_lena "Stay the hour." (romance.lena or the
  //   held_only mark). junctionChoice is "lena", or another crew member's when offshift_lena was
  //   her late hour (SUN-ROMANCE-ENDINGS-REACH-01); exits go to afterHour("lena").
  // WRITES: flags.lena_last_hour = true on first entry, plus one memory. No resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to faction_split when Lena is dead
  //   (onEnter + living-cast contract in scenes-55); no dead text is rendered.
  // IMAGE: REUSE images/medbay_dim.jpg, the owner's pick for offshift_lena (quiet late medbay).
  //   The face gate shows it only while Lena and Jiro are both present and otherwise serves the
  //   corridor fallback. No new art.
  // ═════════════════════════════════════════════════════════════════
  lena_last_hour: {
    get image() { return state.romance.lena ? "images/offshift_lena.jpg" : "images/lena.jpg"; },
    onEnter: () => {
      if (!isAlive("lena")) return "faction_split";
      if (!state.flags.lena_last_hour) {
        state.flags.lena_last_hour = true;
        remember("You counted Lena's cabinet with her, line by line, variance zero.");
      }
    },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.lena_last_hour(); // SUN-SECOND-TELLING-05
      // SUN-LAST-STRETCH-01: the words of this telling, in the way she talks.
      let t = `Lena won't let it be a quiet hour.\n\n`;
      t += `"If I can stand up, I'm working," she says, and she stands up. She puts the light on in the sterilizer hood, and she opens the cabinet. You've watched her start this count before, from the corridor side of the glass. This time she stops, and she gives you the slate.\n\n`;
      t += `"You count, and I'll check," says Lena. "If I go in the middle of a watch, there's nobody left who can find anything in here by feel. It's all in the folders. I'd like it to be in somebody's hands as well."\n\n`;
      t += `So you count. You do the ampoules by lot, and what's left of the packs by date. She corrects you twice, without looking up. "That one's expired," she says. "It stays. Expired isn't empty." Once she doesn't say anything at all, and it's a while before you see that it's the one you got right.\n\n`;
      t += `Halfway along the second shelf she takes a thin ampoule out of her coat pocket, no bigger than the bone in a finger, and gives herself what's in it, in the middle of a sentence about filter cartridges. The sentence keeps going. The hand that's holding the slate for you is quite steady. Then, for a count of three, it isn't.\n\n`;
      t += `"It's charted," she says, when she sees that you saw. "Under my name. Keep counting."\n\n`;
      if (state.romance.lena) {
        t += `Then she says the name again, the private one. That's twice tonight, and she's meaner with it than she is with the ampoules. "Somebody will have counted that you spent this hour in here," says Lena. "Let them. I'm not going to spend it being sorry."\n\n`;
      } else {
        t += `"You stayed with me once, and you didn't take the rest," she says. "Correct dose. Don't go changing it now because you're sorry for me. I'd notice, and I'd chart it."\n\n`;
      }
      t += `You get to the bottom. She goes down your column and then down hers, with one finger, and she doesn't round anything. "Variance zero," she says. She shuts the cabinet with her hip, the way she does when both her hands are full. They aren't.\n\n`;
      t += `"One day somebody's going to stand where you're standing, and they'll want something out of here in a hurry," says Lena. "Now there's a person who can show them. That's what I wanted the hour for. There's a last one, and I'm keeping that. I'd like to watch them get it right."\n\n`;
      t += `She puts out the light in the hood. It's as dark as it was when you came in.\n\n`;
      t += `"Go on. Take the ship back," she says.`;
      return t;
    },
    get choices() {
      return [
        { text: "Take the ship back.", next: afterHour("lena") },
        { text: "Tell her that you'll keep the count.", next: afterHour("lena"), affinity: { lena: 4 }, reply: [{ who: "lena", text: `"Every week," says Lena. "By lot, and by date, and you don't round. After me, somebody checks yours. That's the whole handover."` }] }
      ];
    }
  },

  // LOCK 4: only Mira-dead branch ships
  offshift_elias: {
    image: "images/elias.jpg",
    onEnter: () => {
      state.flags.junctionChoice = "elias";
      remember("Elias surrendered his off-log contingency");
    },
    get text() {
      // SUN-MYTH-WORDING-01: the mending opener belonged to the cut alive-Mira branch (LOCK 4). Every
      // player who reaches this scene has a dead Mira, and the unmended jacket is the cold-Elias
      // symptom (CHARACTER_BIBLE §2); the mending sentence contradicted the paragraph under it.
      let t = `His quarters smell of gun oil and thread. The jacket on the table is torn at the shoulder and unmended. His kit sits closed beside it. He sees you see it and doesn't explain.\n\n`;
      if (!state.flags.pair_shield) {
        t += `"You never asked what she was. She was what the job was for." He says it once, at the floor, and picks up the wafer instead of the needle. "That's the once."\n\n`;
      } else {
        t += `"You heard what she was. Once was the count."\n\n`;
      }
      t += `The key-wafer crosses the table the same way, with less ceremony. "Deck one, aft. A door that answered my thumb. Now it answers no one's. Post it however you want, Commander."`;
      const close = closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() {
      // SUN-ROMANCE-ENDINGS-REACH-01: a partner's late hour follows this one.
      return [
        { text: "Take the wafer.", next: afterHour("elias") },
        { text: "Ask who mends the jacket now.", next: afterHour("elias") }
      ];
    }
  },

});
