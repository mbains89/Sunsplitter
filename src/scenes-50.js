// Sunsplitter — scenes-50.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: amara + jiro
// Strict scene shape only: text | choices | onEnter | image
// SUN-CREW-ARCS-01: her late hour uses her own 2026-08-25 off-shift plate, among living trays. Once the
// garden has gone into the air loop there are no leaves to show, so it is her portrait. Paths are
// written out in each scene because the gallery reads them there.
registerScenes({

  // PRE: Last Off-Shift selects living Amara | WRITES: junction choice and one deduplicated absolution memory on entry
  // DEATH: none | DEAD SPEECH/APPEARANCE: Amara is eligibility-gated by offshift_open | IMAGE: her own off-shift plate; her portrait once the garden is gone
  // SUN-ROMANCE-ENDINGS-REACH-01: also a partner's late hour after the Commander spent the junction
  // hour with someone else, with or without an attributable death. With none (a late hour only) the
  // absolution is not played: the kettle, then the cup or her stay choice, so the ledger stays
  // opt-in. junctionChoice keeps the pick, a bridge line opens the scene and no closing line prints.
  // Exits: afterHour.
  offshift_amara: {
    get image() { return state.flags.breath_answer === "garden" ? "images/amara.jpg" : "images/offshift_amara.jpg"; },
    onEnter: () => {
      if (!lateHour("amara")) state.flags.junctionChoice = "amara";
      const first = firstDeathOnYou();
      const whoName = first ? first.name : "the dead";
      const granted = stillFavoring("amara") || (state.affinity.amara || 0) >= 20;
      if (first) remember(`Amara ${granted ? "offered" : "withheld"} absolution for ${whoName}`);
    },
    get text() {
      const first = firstDeathOnYou();
      const whoName = first ? first.name : "the dead";
      let t = lateHour("amara") ? `${lateHourOpener("amara")}, the light in hydroponics is still on, the way she leaves it.\n\n` : ``;
      t += `Night-cycle hydroponics. Condensation ticks off the ${state.flags.breath_answer === "garden" ? "empty racks" : "leaves"} one drop at a time, the only clock she keeps, and the kettle between you is real heat you can hold your hands over — an hour of warmth spent here and nowhere else on the ship. Two cups. She was expecting you or she always sets two.\n\n`;
      // SUN-ONE-STORY-01: what the spare lamp was given to, or what is left of it once the bay is spent.
      const rows = state.flags.amara_rows, spent = state.flags.breath_answer === "garden";
      if (rows === "table") t += spent ? `One dried pepper hangs on a thread above the kettle. It is what is left of the plant.\n\n` : `Three small red peppers sit in a saucer between the cups, like something in a shrine. "Look with your eyes," says Amara.\n\n`;
      else if (rows === "arrival") t += spent ? `There is a twist of paper beside the cups. "Forty grains of barley," says Amara. "I never sow the whole packet."\n\n` : `Behind her the barley has come up knee-high under your lamp, and very even.\n\n`;
      else if (rows === "both") t += spent ? `One dried pepper hangs on a thread above the kettle, and beside the cups is a twist of paper with the barley she never sowed.\n\n` : `The barley and the pepper have both grown thin, and they are leaning in toward the one lamp from opposite sides.\n\n`;
      // SUN-SECOND-READING-01: she and Mira were lovers (spoon_late), and she says so in the only way that she would.
      const hers = !isAlive("mira") && ["quiet", "cough", "sign"].includes(state.flags.spoon_end);
      if (hers) t += `There's a pair of socks on the warming cabinet, folded one on top of the other. They're too small for Amara. She sees you see them. "I keep them warm," she says. "I know. But I do."\n\n`;
      // No death to absolve (a partner's late hour only): the kettle and the stay, nothing else.
      if (!first) return t + `"Sit. The kettle's honest even when the company isn't."`;
      if (hers && first.who === "mira") t += `"You'll have come about Mira," says Amara. She has to put the kettle down to say it. "Sit. I'll not make it easy for you, and I'll not put you out."\n\n`;
      else t += `"You'll have come about ${whoName}," she says, no cruelty in it, no cushion either. "Sit. The kettle's honest even when the company isn't."\n\n`;
      t += `She lets you get all the way to the bottom of the first cup before she says the rest. "I'll not tell you it wasn't your doing. I'll tell you I'm still here. Mind the difference."\n\n`;
      // Granted vs withheld from favoritism / debt read
      const granted = stillFavoring("amara") || (state.affinity.amara || 0) >= 20;
      if (granted) {
        t += `"And I'll say the name with you at yellow. Every yellow, for as long as I'm here to stand at one. That's absolution as I keep it, love. It doesn't wash anything. It just means you don't carry it in a room by yourself. Take it or leave it, but it's offered the once."`;
      } else {
        t += `"The rest, you haven't earned back. The garden's had no hour from you since, the crew's had no face at meals. Absolution isn't a thing I pour, it's a thing you grow. Mind I said back, not never."`;
      }
      const close = lateHour("amara") ? "" : closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() {
      // No death to absolve: the cup, or her stay choice. The ledger is behind the stay, as always.
      if (!firstDeathOnYou()) {
        const c = [ { text: "Say nothing and drink.", next: afterHour("amara") } ];
        if (state.romance.amara) c.push({ text: "Stay past the light.", next: "amara_page", tag: "private" });
        return c;
      }
      const c = [
        { text: "Ask her to say it wasn't yours.", next: afterHour("amara") },
        { text: "Ask what you owe.", next: afterHour("amara") },
        { text: "Say nothing and drink.", next: afterHour("amara") }
      ];
      // SUN-ROMANCE-ARC-04 (L-050): a partner may stay past the light; her ledger is behind it.
      if (state.romance.amara) c.push({ text: "Stay past the light.", next: "amara_page", tag: "private" });
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: amara_page                 TICKET: SUN-ROMANCE-ARC-04 (L-050, Wave 1)
  // PRE: Amara living and romance.amara (solo shape only; the shared bay is untouched under
  //   L-041); reached only from offshift_amara "Stay past the light.", in the junction pick's hour
  //   or in her late hour (SUN-ROMANCE-ENDINGS-REACH-01). junctionChoice is "amara" or that other pick.
  //   Text reads pursuit_amara_cost, hydro, breath_answer and promises.amara (kept/broken only;
  //   untested promises are not read aloud, L-024).
  // WRITES: none on entry. The three answers write flags.amara_page ("open" | "closed" | "hers")
  //   plus affinity/trust; no resource change.
  // DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects to faction_split when she is dead or
  //   not a partner (onEnter + living-cast contract in scenes-55).
  // IMAGE: REUSE images/quiet_amara.jpg, the off-shift plate. No new art.
  // NOTE: spends CHARACTER_BIBLE's handwritten favor ledger, opened to the Commander's page.
  // ═════════════════════════════════════════════════════════════════
  amara_page: {
    get image() { return state.flags.breath_answer === "garden" ? "images/amara.jpg" : "images/offshift_amara.jpg"; },
    onEnter: () => {
      if (!isAlive("amara") || !state.romance.amara) return "faction_split";
    },
    get text() {
      if (!isAlive("amara")) return `The light in hydroponics is off. Nobody left it on.`;
      let t = `The kettle's gone cold and she doesn't refill it. That's how you know the hour's run over into something else.\n\n`;
      t += `She takes a book down from behind the seed trays — cloth-bound, swollen with damp — and opens it to a page with your rank at the top and no name under it.\n\n`;
      t += `"There's a book I keep on who's owed what aboard," she says. "Handwritten, so it can't be pulled or argued with. This is your page."\n\n`;
      t += `She reads it to you the way she reads a yield sheet.\n\n`;
      if (state.flags.pursuit_amara_cost === "vent_delay") {
        t += `"One cycle of a contaminated vent, held for roots, claimed on the board in your name while you were inside me. I said I'd not edit that line. I haven't. Debit the ship: supplies, hull, the room's temper. Credit you: the roots lived. Both columns, my hand."\n\n`;
      } else if (state.flags.pursuit_amara_cost === "half") {
        t += `"Half a cycle of a contaminated vent, held for roots, haggled down. Debit the ship: a little. Credit you: a little. It's an honest half, love. I've seen it written up as a whole."\n\n`;
      } else {
        t += `"The bay. One entry. Blank's honest."\n\n`;
      }
      if (state.flags.hydro === "full") t += `"Margin given to the green when the ship wanted it elsewhere. Credit."\n\n`;
      if (state.flags.breath_answer === "garden") t += `"The garden, spent on breathing. That one's in your credit and it's in my hand. Mind the ink. It doesn't clear the other."\n\n`;
      if (state.promises.amara === "kept") t += `"A vent held shut with a reader inside it. Kept. That's not credit, love. That's the line you wrote, honored. Different column."\n\n`;
      else if (state.promises.amara === "broken") t += `"A pocket vented with a reader still breathing. Broken. I don't write that in your column. I write it in mine, as the thing I'll not forget."\n\n`;
      else if (state.promises.amara === "made") t += `"And a line of yours, banked. Not called yet, so not read."\n\n`;
      t += `She lays her hand flat on the page, not the book.\n\n`;
      t += `"Who's owed? That's the question I'm for, and I'll not answer it on your page for you. I read it out so you'd know it's kept."\n\n`;
      // Same read as the absolution hour: a withheld Amara says the harder thing.
      if (!(stillFavoring("amara") || (state.affinity.amara || 0) >= 20)) t += `"You're drawing more than you return on this page, love. I said it kindly. I didn't say it wasn't so."\n\n`;
      t += `"Now. Do I leave it open?"`;
      return t;
    },
    get choices() {
      if (!isAlive("amara")) return [{ text: "Leave the bay.", next: "faction_split" }];
      return [
        { text: "Leave it open.", next: "amara_page_reply", flag: { amara_page: "open" }, affinity: { amara: 5 }, trust: { amara: 2 } },
        { text: "Ask her to close it.", next: "amara_page_reply", flag: { amara_page: "closed" }, affinity: { amara: 5 }, trust: { amara: 2 } },
        { text: "Ask to see her own page.", next: "amara_page_reply", flag: { amara_page: "hers" }, affinity: { amara: 5 }, trust: { amara: 2 } }
      ];
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: amara_page_reply           TICKET: SUN-ROMANCE-ARC-04 (L-050, Wave 1)
  // PRE: Amara living; flags.amara_page set by amara_page. Her answer to the answer.
  // WRITES: none. DEATH: none. DEAD SPEECH/APPEARANCE: entry redirects.
  // IMAGE: REUSE images/quiet_amara.jpg. No new art.
  // ═════════════════════════════════════════════════════════════════
  amara_page_reply: {
    get image() { return state.flags.breath_answer === "garden" ? "images/amara.jpg" : "images/offshift_amara.jpg"; },
    onEnter: () => {
      if (!isAlive("amara")) return "faction_split";
      if (!state.flags.amara_page) return "faction_split";
    },
    get text() {
      if (!isAlive("amara")) return `The light in hydroponics is off. Nobody left it on.`;
      let t;
      if (state.flags.amara_page === "open") {
        t = `"Open, then." She writes nothing. "Interest runs on an open page. I'll not pretend it doesn't, and I'll not charge it tonight." She puts the book back behind the trays with the page marked by a seed packet.`;
      } else if (state.flags.amara_page === "closed") {
        t = `"Closed." She draws one line under the last entry, straight, with the rule she keeps for it. "Closed isn't forgiven, love. Closed is I've stopped counting. You'll learn the difference the first time you want me to start again."`;
      } else {
        t = `She turns the book around. Her page is long, every name on it in the same hand, and none of them aboard.\n\n"Three habitats' worth. One street in Lagos. All of them owed me and none of them paid, because they couldn't, because they're dead. That's not a grievance. It's what the book's for."${state.promises.amara === "broken" ? ` A beat. "And one from this ship, this watch. That ink's not dry."` : ""} She takes the book back before you can read the names. "Yours is short. Keep it short."`;
      }
      t += `\n\nThe light stays on when you go.`;
      return t;
    },
    get choices() { return [ { text: "Back to the watch.", next: afterHour("amara") } ]; }
  },

  offshift_jiro: {
    image: "images/jiro_star_window.jpg",
    onEnter: () => {
      state.flags.junctionChoice = "jiro";
      state.flags.course_briefed = true;
      remember("You took the course numbers privately.");
    },
    get text() {
      // SUN-HIS-OWN-STORY-01: it was a page of figures. They're still here, in three sentences, and then there's the book.
      let t = `Jiro has turned the lights up in observation, and he's put out a chair. He waits until you're in it.\n\n`;
      t += `"I've done you the arrival figures," he says. "It's a page. I'll read you the end of it. `;
      if (state.flags.position_certain) t += `We're where I say we are, to within forty kilometers. `;
      t += `There's enough margin to go in once.`;
      if (state.flags.margin_spent_extra || state.flags.margin_committed) t += ` It's thinner than it was, by what you burned to cut me out of the blister. I was on the other end of that burn. I've read that line a good many times.`;
      if (state.flags.burn_unverified) t += ` There's one burn in there that I never got to check, so the bars are wider than I'd like.`;
      t += `"\n\n`;
      if (state.flags.clock_known && isAlive("lena")) t += `"It's inside Lena's clock," says Jiro. "Only just. It took me four days to be able to say that sitting down."\n\n`;
      // SUN-CREW-ARCS-01: what came of day fourteen.
      if (state.flags.jiro_gap === "marked") t += `"One entry in the log behind those numbers says 'estimated.' I'd expected to mind that more. The numbers are the same."\n\n`;
      else if (state.flags.jiro_gap === "kept") t += `"Day fourteen is under all of this. You and I know where. It holds."\n\n`;
      else if (state.flags.jiro_gap === "watch") t += `"I slept until six. I'm told that's ordinary. The figures are better for it, and I can prove that."\n\n`;
      t += `He turns the page face down. There's a book underneath it, Celestial Navigation, with a library's stamp on the edge.\n\n`;
      t += `"I took it out the week that I was picked," says Jiro. "I was going to hand it in on the way to the pad, and ${state.flags.before === "coat" ? "your bus" : "the bus"} went the other way." He finds you a page. Somebody has done the exercises, in pencil, as far as chapter six. "I don't know who that was. They got the last one wrong. I've had it open at that page forty-one times."\n\n`;
      t += `He looks at the pencil, and he doesn't pick it up.`;
      const close = closingPartnerLine();
      if (close) t += `\n\n` + close;
      return t;
    },
    get choices() {
      const c = [
        // SUN-ROMANCE-ENDINGS-REACH-01: a partner's late hour follows this one.
        { text: "Ask for the worst number.", flag: { said_helm: "worst" }, next: afterHour("jiro"), reply: [{ who: "jiro", text: `"One," says Jiro. "That's the number of passes. Everything else that I've told you tonight has an error bar, and that hasn't." He turns the lights back down.` }] }
      ];
      const needs = [{ who: "jiro", text: `"The helm for four days," Jiro says. "One eighty-one to one eighty-four, and nobody leaning over my shoulder. You'd have an honest error bar the whole way in."` }];
      c.push({ text: "Ask what he needs to make it true.", flag: { said_helm: "four" }, next: afterHour("jiro"), reply: needs });
      c.push({ text: "\"You could correct it for them.\"", next: afterHour("jiro"), affinity: { jiro: 4 }, reply: [{ who: "jiro", text: `"They'd worked very hard on it," says Jiro. He shuts the book, and he squares it up with the edge of the table.` }] });
      return c;
    }
  },

});
