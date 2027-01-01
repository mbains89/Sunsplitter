// Sunsplitter — scenes-50.js
// 0.28.1c size hygiene. Pure mechanical. crewpairs: amara + jiro
// Strict scene shape only: text | choices | onEnter | image
// SUN-CREW-ARCS-01: her late hour uses her own 2026-08-25 off-shift plate, among living trays. Once the
// garden has gone into the air loop there are no leaves to show, so it is her portrait. Paths are
// written out in each scene because the gallery reads them there.
// SUN-WHOLE-STORIES-01: with nobody's death between you, and no romance. She keeps a count of who owes whom, and if she's alive you got her out
// of the lower ring. What she wants is for somebody to ask about her (src/crew-word.js). The written ledger stays behind her stay choice.
function amaraOwesText() {
  const wary = isWary("amara"), ring = ["cut", "self"].includes(state.flags.crisis);
  return ring ? `Amara: You came down into the lower ring for me, and I never said thank you. I don't like owing${wary ? ", Commander" : ", love"}. What do you want for it?`
    : `Amara: You've been here a whole minute${wary ? ", Commander" : ", love"}, and you haven't asked me for anything. What is it that you want?`;
}
function amaraOwesChoices() {
  const wary = isWary("amara"), ring = ["cut", "self"].includes(state.flags.crisis);
  return [
    !ring ? { text: "\"Nothing. I came to sit.\"", next: afterHour("amara"), trust: { amara: 4 }, reply: [{ who: "amara", text: `She thinks about that. "Well, then. Sit," says Amara. ${wary ? `"Love," she says, a good while after.` : `She has to go and see to the kettle for a bit.`}` }] } :
    { text: "\"You don't owe me a thing.\"", next: afterHour("amara"), trust: { amara: 4 }, reply: [{ who: "amara", text: `She thinks about that. Then she licks her thumb, and rubs out something on the table that was never there. "Gone," says Amara. ${wary ? `"Love," she says, a good while after.` : `She has to go and see to the kettle for a bit.`}` }] },
    { text: "\"Tell me something about you.\"", next: afterHour("amara"), affinity: { amara: 5 }, reply: [{ who: "amara", text: `"About me?" says Amara. It takes her two goes. There were twenty-two stairs up to her house, in Lagos, with a light that never worked. She's still telling you when the tea's cold.` }] },
    { text: "Say nothing. Drink your tea.", next: afterHour("amara"), flag: { said_pot: "tea" }, reply: [`You finish the pot between you. It takes a good while, and neither of you is in a hurry to get to the end of it.`] }
  ];
}
// SUN-WEAKEST-TEN-01: a partner, and nobody's death between you. Mira has asked for the key to the house in Lagos. Amara keeps it, whichever you say.
function amaraKeyAsked() { return !!state.romance.amara && isAlive("mira") && !closeCold("amara"); }
const AMARA_KEY_TEXT = `Amara: Sit down, love. I'll make the tea.

There's a key on the table, on its cord. It's big and old, and she always has it round her neck. There's a mark where it was.

Amara: It's for my door, in Lagos. There isn't a door. Mira wants it for the water pump, because there's no steel like it aboard, and she asked me very nicely. I can't say yes, and I can't think of one good reason to say no.

Amara: So you say it. Does Mira get my key?`;
function amaraKeyChoices() {
  return [
    { text: "\"No. Put it back on.\"", next: afterHour("amara"), affinity: { amara: 5 }, flag: { said_key: "keep" }, reply: [{ who: "amara", text: `Amara has it over her head before you've got to the end of it.\n\nAmara: That's not a reason, love.\n\nShe pours. She has given you the cup that isn't chipped.` }] },
    { text: "\"Yes. Let it do some good.\"", next: afterHour("amara"), affinity: { amara: 5 }, flag: { said_key: "give" }, reply: [`Amara takes it along to engineering herself. She's gone for eleven minutes, and when she comes back it's round her neck.`, { who: "amara", text: `Amara: It's the wrong steel, she says. She says that she tested it twice. She never took it out of my hand, love.` }] }
  ];
}
registerScenes({

  // PRE: Last Off-Shift selects living Amara | WRITES: junction choice and one deduplicated absolution memory on entry
  // DEATH: none | DEAD SPEECH/APPEARANCE: Amara is eligibility-gated by offshift_open | IMAGE: her own off-shift plate; her portrait once the garden is gone
  // SUN-ROMANCE-ENDINGS-REACH-01: also a partner's late hour after the Commander spent the junction
  // hour with someone else, with or without an attributable death. With none, and a partner, the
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
      let t = lateHour("amara") ? `${lateHourOpener("amara")}, there's still a light on in the growing bay. ${closeCold("amara") ? "Amara didn't leave it on for you. She doesn't put it out when she sees you, either." : "Amara has left it on for you."}\n\n` : ``;
      t += `The growing bay's dark at night, except for the one lamp. Water drips off the ${state.flags.breath_answer === "garden" ? "empty racks" : "leaves"}. Amara has the kettle on, and two cups out. Either she was expecting you, or she always puts out two.\n\n`;
      // SUN-ONE-STORY-01: what the spare lamp was given to, or what is left of it once the bay is spent.
      const rows = state.flags.amara_rows, spent = state.flags.breath_answer === "garden";
      if (rows === "table") t += spent ? `One dried pepper hangs on a thread above the kettle. It is what is left of the plant.\n\n` : `Three small red peppers sit in a saucer between the cups, like something in a shrine. "Look with your eyes," says Amara.\n\n`;
      else if (rows === "arrival") t += spent ? `There is a twist of paper beside the cups. "Forty grains of barley," says Amara. "I never sow the whole packet."\n\n` : `Behind her the barley has come up knee-high under your lamp, and very even.\n\n`;
      else if (rows === "both") t += spent ? `One dried pepper hangs on a thread above the kettle, and beside the cups is a twist of paper with the barley she never sowed.\n\n` : `The barley and the pepper have both grown thin, and they are leaning in toward the one lamp from opposite sides.\n\n`;
      // SUN-SECOND-READING-01: she and Mira were lovers (spoon_late), and she says so in the only way that she would.
      const hers = !isAlive("mira") && ["quiet", "cough", "sign"].includes(state.flags.spoon_end);
      if (hers) t += `There's a pair of socks on the warming cabinet, folded one on top of the other. They're too small for Amara. She sees you see them. "I keep them warm," she says. "I know. But I do."\n\n`;
      // No death to absolve. A partner: the kettle and the stay, nothing else. Anybody else: what she owes you (SUN-WHOLE-STORIES-01).
      if (!first) return t + (!state.romance.amara ? amaraOwesText() : amaraKeyAsked() ? AMARA_KEY_TEXT : `Amara: Sit down, love. I'll make the tea.`);
      if (hers && first.who === "mira") t += `"You'll have come about Mira," says Amara. She has to put the kettle down to say it. "Sit. I'll not make it easy for you, and I'll not put you out."\n\n`;
      else t += `Amara: You'll have come about ${first.who === "rourke" ? "Rourke" : crewFirstName(first.who)}. Sit down. I'll make the tea.\n\n`;
      t += `She lets you get to the bottom of the first cup.\n\nAmara: I'll not tell you it wasn't your doing. I'll tell you that I'm still here. Mind the difference.\n\n`;
      // Granted vs withheld from favoritism / debt read
      const granted = stillFavoring("amara") || (state.affinity.amara || 0) >= 20;
      if (granted) {
        t += `Amara: When the names are read out, I'll say that one with you, every time, for as long as I'm here. It doesn't wash anything, love. You'd just not be on your own with it. Will you have that?`;
      } else {
        t += `Amara: You've to earn back the rest. There's been no hour for anybody since, and no face on you at meals. It'll take a good while, love. I'm not saying never.`;
      }
      const close = lateHour("amara") ? "" : closingPartnerLine();
      if (close) t = beforeQuestion(t, close);
      return t;
    },
    get choices() {
      // No death to absolve: the cup, or her stay choice. The ledger is behind the stay, as always.
      if (!firstDeathOnYou()) {
        if (!state.romance.amara) return [...amaraOwesChoices(), ...crisisVisit("amara")]; // SUN-CRISIS-AFTER-01, src/scenes-101.js
        const c = amaraKeyAsked() ? amaraKeyChoices() : [ { text: "Say nothing. Drink your tea.", next: afterHour("amara"), flag: { said_pot: "tea" }, reply: [`You finish the pot between you. It takes a good while, and neither of you is in a hurry to get to the end of it.`] } ];
        c.push(...crisisVisit("amara"));
        if (state.romance.amara) c.push({ text: "Stay, after she's put the lamp out.", next: "amara_page", tag: "private" });
        return c;
      }
      const c = [
        { text: "\"Tell me that it wasn't my fault.\"", next: afterHour("amara"), flag: { said_pot: "fault" }, reply: [{ who: "amara", text: `"I will not," says Amara. "I've the one rule about this kettle, and it's that nobody lies next to it." She fills up your cup, all the same.` }] },
        { text: "\"What do I owe?\"", next: afterHour("amara"), flag: { said_pot: "owe" }, reply: [{ who: "amara", text: `"Breakfast," says Amara. "With the rest of them, sitting down, every day. You can work up from there."` }] },
        { text: "Say nothing. Drink your tea.", next: afterHour("amara"), flag: { said_pot: "tea" }, reply: [`You finish the pot between you. It takes a good while, and neither of you is in a hurry to get to the end of it.`] }
      ];
      // SUN-ROMANCE-ARC-04 (L-050): a partner may stay past the light; her ledger is behind it.
      if (state.romance.amara) c.push({ text: "Stay, after she's put the lamp out.", next: "amara_page", tag: "private" });
      else c.push(...crisisVisit("amara"));
      return c;
    }
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: amara_page                 TICKET: SUN-ROMANCE-ARC-04 (L-050, Wave 1)
  // PRE: Amara living and romance.amara (solo shape only; the shared bay is untouched under
  //   L-041); reached only from offshift_amara "Stay, after she's put the lamp out.", in the junction pick's hour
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
      // SUN-EVERY-SCENE-04: what each line of the book is for, in plain words. The entries are the same.
      let t = `The kettle has gone cold, and Amara doesn't fill it again. So this isn't about tea now.\n\nShe gets a book down from behind the seed trays. It has a cloth cover, and the damp has got into it. She opens it at a page with your rank on top, and no name.\n\n`;
      t += `Amara: I keep a book of who's owed what aboard. It's in ink, so that nobody can argue with it. This is your page.\n\nShe reads it out to you as if it was the yield.\n\n`;
      if (state.flags.pursuit_amara_cost === "vent_delay") {
        t += `Amara: One cycle of a contaminated vent, held back for the roots. You put your name to that on the board while you were inside me. I said I'd never edit the line, and I haven't.\n\nAmara: It cost the ship food, and hull, and a good few tempers. The roots lived. I've put down both sides of it.\n\n`;
      } else if (state.flags.pursuit_amara_cost === "half") {
        t += `Amara: Half a cycle of a contaminated vent, held back for the roots. You beat me down to that. It cost the ship a little, and it got you a little. It's an honest half, love.\n\n`;
      } else {
        t += `Amara: There's nothing down against you here, love. There's only the date.\n\n`;
      }
      if (state.flags.hydro === "full") t += `Amara: Margin given to the green, when the ship wanted it for something else. That's to your credit.\n\n`;
      if (state.flags.breath_answer === "garden") t += `Amara: The garden, spent on breathing. That's to your credit as well, and it took me two goes to write it.\n\n`;
      if (state.promises.amara === "kept") t += `Amara: You gave me your word about the vent, and then there was somebody behind it. Kept. That isn't credit, love. That's only what a word's for.\n\n`;
      else if (state.promises.amara === "broken") t += `Amara: You vented a pocket, and there was somebody breathing in it. Broken. I don't put that on your page. I put it on mine, with the things that I'll not forget.\n\n`;
      else if (state.promises.amara === "made") t += `Amara: And there's a promise. Not called yet, so not read.\n\n`;
      t += `She puts her hand down flat on the page.\n\n`;
      // Same read as the absolution hour: a withheld Amara says the harder thing.
      if (!(stillFavoring("amara") || (state.affinity.amara || 0) >= 20)) t += `Amara: You're drawing more than you return on this, love. I'm saying it kindly. I'm still saying it.\n\n`;
      t += `Amara: I'll not add it up for you. I only wanted you to know that somebody's keeping it. Do I leave it open?`;
      return t;
    },
    get choices() {
      if (!isAlive("amara")) return [{ text: "Leave the bay.", next: "faction_split" }];
      return [
        { text: "\"Leave it open.\"", next: "amara_page_reply", flag: { amara_page: "open" }, affinity: { amara: 5 }, trust: { amara: 2 } },
        { text: "\"Close it.\"", next: "amara_page_reply", flag: { amara_page: "closed" }, affinity: { amara: 5 }, trust: { amara: 2 } },
        { text: "\"Show me your own page.\"", next: "amara_page_reply", flag: { amara_page: "hers" }, affinity: { amara: 5 }, trust: { amara: 2 } }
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
        t = `Amara: Open, then. Interest runs on an open page, and I'll not pretend that it doesn't. I'll not charge it tonight.\n\nShe marks the place with a seed packet, and she puts the book back behind the trays.`;
      } else if (state.flags.amara_page === "closed") {
        t = `She rules a line under the last entry. She has a ruler that's only for that.\n\nAmara: Closed isn't forgiven, love. It only means that I've stopped counting. You'll learn the difference the first time that you want me to start again.`;
      } else {
        t = `She turns the book round. Her own page goes on and on, and nobody on it is aboard.\n\nAmara: That's one street in Lagos, mostly. They all owed me something. None of them paid, because they're dead. I'm not complaining. It's what the book's for.${state.promises.amara === "broken" ? ` And there's one off this ship, and the ink's not dry.` : ""}\n\nShe takes it back before you can read the names.\n\nAmara: Yours is short. Keep it short.`;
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
      if (state.flags.clock_known && isAlive("lena")) t += `"We'd be there while Lena's still alive," says Jiro. "Only just. It took me four days to be able to say that sitting down."\n\n`;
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
