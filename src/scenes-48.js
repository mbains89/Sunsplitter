// Sunsplitter — scenes-48.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: open + lena + elias
// Strict scene shape only: text | choices | onEnter | image
const HOUR_DOORS = {
  lena: ["Answer the medbay channel.", "offshift_lena"],
  elias: ["Answer the two knocks.", "offshift_elias"],
  mira: ["Go to junction seventeen.", "offshift_mira"],
  tomas: ["Go up and eat with Tomas.", "offshift_tomas"],
  amara: ["Go and see about the light in hydroponics.", "offshift_amara"],
  jiro: ["Go and sit down, and hear Jiro's numbers.", "offshift_jiro"],
  sela: ["Attend at yellow.", "filters_stencil"],
  vess: ["Go and see what Vess is holding for you.", "offshift_vess"]
};

registerScenes({

  // L-026: zero-eligible bypass and one-eligible auto-route are defensive
  // save-recovery guards, not ordinary playable content. Preserve junctionChoice:
  // zero writes "none"; one defers the write to its destination scene; two-or-more
  // leaves the existing value untouched while rendering the ordinary selector.
  // SUN-WHOLE-STORIES-01: who asks is hourAsks (src/last-hour.js), for the text, the doors and both retellings.
  // SUN-WATCH-EXIT-01: that selector may end on "Go back to the watch.", which writes "none".
  offshift_open: {
    image: "images/corridor_variant.jpg",
    onEnter: () => {
      const eligible = hourBegins(); // SUN-WHOLE-STORIES-01, src/last-hour.js
      if (eligible.length === 0) {
        state.flags.junctionChoice = "none";
        return "faction_split";
      }
      if (eligible.length === 1) {
        return HOUR_DOORS[eligible[0]][1];
      }
      // ≥2: render asks
    },
    get text() {
      const told = toldOtherwise("offshift_open"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
      if (told) return told;
      let t = `The ship's quiet. It isn't that anything has stopped. Somebody has gone round and turned things down, so that you'd have an hour.\n\n`;
      t += hourLines({
        lena: `The medbay channel clicks once.\n\nLena: One hour. Bring nothing. That's the whole prescription.`,
        elias: `There are two knocks at your hatch, exactly a second apart. It's Elias. Most people knock to be let in. He's only letting you know that he's there.`,
        mira: `Mira: Deck two, junction seventeen. I need nine minutes of your time. I've timed it.`,
        tomas: bayBare() ? `Tomas: It's the paste again, up on the grow deck. It's winning. You might as well come and lose to it in company.`
          : `Tomas: It smells like rain on the grow deck tonight. Come up and eat something that grew.`,
        amara: `There's nothing from hydroponics. There's only the light, and it's long past when Amara puts it out. She'd say that she forgot.`,
        jiro: `Jiro: Observation here. I have some numbers. They ought to be heard sitting down.\n\nYou can hear him move a chair.`,
        sela: `Sela has put a note where you'd be sure to step on it.\n\nSela: I will perform the ritual at yellow. I am asking you to attend. I have never asked anyone before.`,
        vess: `Vess: Query from the relay bay, non-urgent. One item, held for your review. It'll keep. Until it doesn't.`
      });
      t += lateHourToCome() ? `There'll be a light on under another door for a good while after this one.\n\nYou've got one hour. Whose door do you open first?` : `You've got one hour, and that's enough for one door. Whose?`;
      return t;
    },
    get choices() {
      const c = hourAsks().map(who => ({ text: HOUR_DOORS[who][0], next: HOUR_DOORS[who][1] }));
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
      // SUN-EVERY-SCENE-04: the same two folders and the same facts, as a conversation.
      let t = lateHour("lena") ? `There's still a light on in medbay, and it's very late. Lena has kept the hour for you.\n\n` : ``;
      t += `Lena has put the instruments away and made tea. It's real tea, and she won't say where she's been hiding it. She has poured it into two specimen cups. Nothing's ringing.\n\nThere are two folders on the exam table, in her handwriting.\n\n`;
      t += `Lena: This one's the crew. It says what keeps each of you running, in the order that somebody will need to know it. It's on paper, because paper doesn't mind a power cut.\n\nThe other folder is thinner.\n\n`;
      t += `Lena: This one's me. When the clock runs out, I don't want a last dose. I want a last hour, awake. Working, if I can stand up. If I can't, I'd like to watch somebody who knows what they're doing.\n\n`;
      const wants = `Lena: When it gets bad I'm going to ask you for that dose, and I'll be very convincing. I want you to say no. Can you do that?`; // SUN-WEAKEST-TEN-01
      t += state.flags.lena_regen ? `Lena: The treatment bought me steady hands. It didn't buy me much time. I'd sign for it again.\n\n`
        : `Lena: I got this by going into that docking collar for Rourke. I'd go in again.\n\n`;
      if (!state.romance.lena && !hasMark("lena", "held_only")) t += wants;
      if (state.romance.lena && closeCold("lena")) { // SUN-ROMANCE-ARCS-01: she asked you for one thing
        t += `She waits until you've got both of them under your arm. She calls you Commander, in private, and she means that as well.\n\nLena: That's everything I know about keeping them alive. I asked you not to kill anybody to keep me, and you did. So I'm not asking you for the hour. I'd only have spent it looking at that bed.\n\n${wants}`;
      } else if (state.romance.lena) {
        t += `She waits until you've got both of them under your arm. Then she uses your name, the one from before the rank. She only uses it in private, and only when she means what comes next.\n\nLena: That's everything I know about keeping them alive. This hour's the only thing I know about keeping me.\n\n${wants}`;
      } else if (hasMark("lena", "held_only")) {
        // SUN-ROMANCE-ARC-01 (L-050): the held-only partner is asked for the hour too. She initiates.
        t += `She waits until you've got both of them under your arm.\n\nLena: That's everything I know about keeping them alive. You sat up with me once, and you didn't take anything for it. I wrote that up as competent. This hour's the only thing I know about keeping me.\n\n${wants}`;
      }
      const close = lateHour("lena") ? "" : closingPartnerLine();
      if (close) t = beforeQuestion(t, close);
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: no trailing "\n\n" when no folder line or close follows
    },
    get choices() {
      const c = [
        { text: "\"I'll say no.\"", next: afterHour("lena"), flag: { said_dose: "no" }, reply: [{ who: "lena", text: `Lena: Good. I'll hate you for it at the time, so I'm thanking you now. That's the only one you'll get.` }] },
        { text: "\"If you ask me, I'll give it to you.\"", next: afterHour("lena"), flag: { said_dose: "yes" }, reply: [{ who: "lena", text: `Lena: Damn.\n\nShe drinks some of her tea, and looks at you over the top of it.\n\nLena: Everybody else would've said no, and then done it. All right. Then I'll have to not ask.` }] },
        ...crisisVisit("lena") // SUN-CRISIS-AFTER-01, src/scenes-101.js
      ];
      // A broken medical line closes her offers (the existing romanceOpen rule); the hour follows it.
      if ((state.romance.lena || hasMark("lena", "held_only")) && state.promises.lena !== "broken") {
        c.push({ text: "Stay the hour with her.", next: "lena_last_hour", tag: "private" });
      }
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: lena_last_hour            TICKET: SUN-ROMANCE-ARC-01 (L-050, Wave 1)
  // PRE: Lena living; reached only from offshift_lena "Stay the hour with her." (romance.lena or the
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
        t += lenaKissed() ? `"You stayed with me once, and you didn't take the rest," she says. "And you kissed me over a menu with the same soup on it three times. I've charted both. Don't go changing the dose now because you're sorry for me. I'd notice."\n\n` // SUN-LATER-UPDATE-02
          : `"You stayed with me once, and you didn't take the rest," she says. "Correct dose. Don't go changing it now because you're sorry for me. I'd notice, and I'd chart it."\n\n`;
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
      let t = `Elias takes you back to his cabin. It smells of gun oil. There's a jacket on the table with a torn shoulder, and his sewing kit is next to it, shut. He sees you look at it, and he doesn't explain.\n\n`;
      if (!state.flags.pair_shield) {
        t += `Elias: You never asked what the job was for. It was Mira.\n\nHe says it to the floor, and he says it once.\n\n`;
      } else {
        t += `Elias: I've told you about Mira. I said that I'd say it once.\n\n`;
      }
      t += `He pushes something across the table. It's a key, as thin as a wafer.\n\nElias: Deck one, aft. There's a door there that only ever opened to my thumb. Now it opens to that as well. Tell the others, or don't. Do you want it?`;
      const close = closingPartnerLine();
      if (close) t = beforeQuestion(t, close);
      return t;
    },
    get choices() {
      // SUN-ROMANCE-ENDINGS-REACH-01: a partner's late hour follows this one.
      return [
        { text: "Take the key.", next: afterHour("elias"), reply: [{ who: "elias", text: `"Good," says Elias. "I was tired of being the only one." He puts out the lamp over the table, so that neither of you has to look at the jacket.` }] },
        { text: "\"Who mends the jackets now?\"", next: afterHour("elias"), reply: [{ who: "elias", text: `"Nobody," says Elias. After a while he moves the kit an inch nearer to him. He gives you the key first, so that he'll have both hands.` }] },
        ...crisisVisit("elias") // SUN-CRISIS-AFTER-01
      ];
    }
  },

});
