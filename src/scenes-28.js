// Sunsplitter — scenes-28.js
// 0.28.1c size hygiene. Pure mechanical. late: sun_payoff + ship_memory + patch + final + ending_check
// Strict scene shape only: text | choices | onEnter | image
// SUN-NEW-PLAYER-01: who would fly a hold order, the stores it asks for, and what giving it costs before the planet is
// ahead (Deck 4 takes its share when it was patched or left open). One source for final_choice's text and its orders.
function holdOrder() {
  const debt = relationshipDebtors();
  const by = isAlive("jiro") && (state.trust.jiro || 0) >= 35 && !debt.includes("jiro") ? "jiro"
    : isAlive("mira") && (state.trust.mira || 0) >= 40 && !debt.includes("mira") ? "mira" : "rough";
  const deck4 = state.flags.ship_memory === "jury_rig" || state.flags.ship_memory === "open_wound";
  return { by, deck4, need: by === "rough" ? 12 : 10,
    cost: { integrity: (by === "rough" ? 4 : 0) + (deck4 ? 12 : 0), cohesion: (by === "rough" ? 3 : 0) + (deck4 ? 4 : 0) } };
}
// SUN-STORY-BIBLE-01: who is looking at the paint when there is no crowd to look at it.
function paintAloneLine() { return lastOneName() ? `You put the knife back in its drawer. You've both watched you do it.` : `You put the knife back in its drawer. Then you shut the drawer.`; }
// SUN-SELA-ARC-01: sun_payoff, in whichever words this run has. A save from before list_lines hears first what the circles are. With one
// person left, or nobody, there's no wondering who it was: the hand on the wall is yours.
// SUN-WHOLE-RUN-01: Sela and Vess have painted one along the spine for everybody on Dawnbreak (names_up), and nobody was told to scrub them.
function spineCircles() { return ["helped", "ours"].includes(state.flags.names_up); }
function sunPayoffText(w) {
  const sela = isAlive("sela"), paint = { held: "stays", again: "stays", his: "bound", both: "bound" }[state.flags.stripe_end] || "rest"; // SUN-CREW-LIVES-04: he may look after one of them by now
  return [
    listKnown() ? `` : `${nearlyAlone() ? `You know` : `Everybody knows`} by now what the circles are. The people who gave Sela the card had told her that it was a blessing. It's a map. Under every one of the twenty-three is the power to the vault.`,
    nearlyAlone() ? `You're at number nine, by the laundry, with your hand flat on it. It's warm. You don't know how long you've been standing there. You'd only been going to cut some bread, and you've still got the knife.` : w.wall,
    state.flags.list_read && !nearlyAlone() && `It would take all twenty-three. One cut, and the ship only goes round it. Everybody aboard knows that by now, and somebody got a knife out all the same.`, // SUN-SELA-CARD-01
    sela && (nearlyAlone() ? `"I stood there last night," says Sela, behind you. "I had not brought a knife. I only thought about it."` : w.sela),
    sela && { kept: w.kept, broken: w.broken }[state.promises.sela], // SUN-CALLBACKS-01: the petition test
    sela ? (spineCircles() ? w.spine : w.count) : spineCircles() ? `Nobody has been near the ones along the spine. Those are for people, and they're in a row. It's Sela's that are by themselves, and there are twenty-three of them. You try to think how many there'd have to be before nobody could count them.` : `There are twenty-three of them. Anybody can count to twenty-three. You try to think how many there'd have to be before nobody could.`,
    isAlive("jiro") && w.jiro,
    isAlive("elias") && `${w.elias.fetched} ${w.elias[paint]}`,
    nearlyAlone() ? paintAloneLine() : w.close
  ].filter(Boolean).join("\n\n");
}
// Going hungry for the landing: what it takes out of a crew, and the orders that offer it.
const HUNGRY_COHESION = 12;

registerScenes({

  sun_payoff: {
    get text() {
      // SUN-SELA-ARC-01: somebody has begun to cut. The same three flags as before; what the paint means has changed.
      return toldOtherwise("sun_payoff") || sunPayoffText({ // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
        wall: `Somebody has been at number nine.

It's the one by the laundry. There are scratches in the paint, round the edge of it, and some of them go down into the metal. The bread knife is back in its drawer. There's yellow on it.`,
        sela: `"I could have told them that a knife would not do it," says Sela. "I do not think that they wanted to stop the vault. I think that they were cold."`,
        kept: `"You stood between me and the room," she says. "I would do the same for the wall. But there are twenty-three walls, and there is one of me."`,
        broken: `"You left that page up for two suppers, and I ate underneath it," she says. "I would like to know, before tonight, if you are going to leave this up as well."`,
        count: `"There are twenty-three," says Sela. "A person can count to twenty-three. I do not think that a person could count to four hundred, and still be cross."`,
        spine: `"Nobody has touched the ones along the spine," says Sela. "Those are in a row, and they are people. Mine are by themselves, and there are twenty-three. A person can count to twenty-three. I do not think that a person could count to four hundred, and still be cross."`,
        jiro: `"If you paint them out, you'd have twenty-three gray patches," says Jiro. "They'd be just as easy to count."`,
        elias: { fetched: `Elias has brought a tin of gray paint.`, stays: `"There's one at the end of the corridor that stays," he says. "The rest is up to you."`, bound: `"I'm bound to offer," he says. He hasn't taken the lid off.`,
          rest: `"You can't cut what you can't find," he says.` },
        close: `Everybody has stopped to look at the wall. It's easier than looking at each other.`
      });
    },
    get choices() {
      const opts = [];
      if (isAlive("sela") || hasMark("sela", "spoken")) {
        opts.push({ text: "Paint four hundred. Then nobody can say which ones matter.", next: "final_choice", effects: { cohesion: 5 }, flag: { sun_doctrine: "doctrine" }, lean: { living: 3 }, affinity: { sela: 10, jiro: 4, elias: -6 }, trust: { sela: 8 }, reply: [isAlive("sela") ? { who: "sela", text: `"Four hundred," says Sela. She looks into the tin. "I will need a bigger pot."` } : `You start that night, at the blind corner by the galley. The first one isn't very round.`,
          !visibleLivingCrewCount() ? `It takes you most of a watch to do eleven. You've got nothing else to do, and it's surprising how much better you feel.`
          : nearlyAlone() ? `The two of you do eleven, before supper. Nobody could say that they were good.`
          : `By the next watch there are eleven new ones, and one of them has a face. ${isAlive("sela") ? `Hers are the round ones. Somebody will have to go back and spoil those.` : `Nobody will say who did it.`}`] });
      }
      opts.push({ text: "Paint them out. Nobody can cut what they can't find.", next: "final_choice", effects: { cohesion: -4, integrity: 1 }, flag: { sun_doctrine: "scrubbed" }, lean: { future: 2 }, affinity: { elias: 6, sela: -12, jiro: -4 }, trust: { sela: -10 }, reply: [`It takes ${nearlyAlone() ? "you" : "two people"} a whole shift, and all of the gray. When it dries, you can still see where each one was. There are twenty-three of them.${spineCircles() ? ` Nobody goes near the ones along the spine.` : ``}`, { who: "sela", text: `Afterward Sela asks whether she can have the roller. "There is still some yellow on it," she says.${state.romance.sela ? ` She turns it over. "You did the one over my bunk as well. I had thought that you might leave me that one."` : ``}` }] });
      opts.push({ text: "\"Leave them. I won't hide a thing from my own crew.\"", next: "final_choice", effects: { cohesion: 1 }, flag: { sun_doctrine: "silent" }, lean: { living: 1 }, reply: [nearlyAlone() ? `You sit down on the deck with your back to number nine. It's quite warm.${lastOneName() ? ` After a bit ${lastOneName()} sits down as well.` : ``} In the end you go and get the knife out again, and you cut the bread.`
        : `You sit down on the deck with your back to number nine. It's quite warm. After a bit somebody else sits down, and then somebody else. It goes on until about four in the morning. Then somebody gets up, and fetches the bread knife out of its drawer, and cuts everybody some bread with it.`] });
      return opts;
    },
    get image() {
      return isAlive("sela") ? "images/sela_ritual.jpg" : "images/art_r2_observation_wreck.jpg";
    }
  },

  // SUN-DIET-MEMORY-FOLD-01 (D11 Deep step 1, C04): ship_memory_payoff, the one-exit screen that sat
  // here between sun_payoff and final_choice, is retired. Its text opens final_choice on first arrival
  // (RETIRED_SCENE_EXITS in engine.js resumes a parked save there).

  patch_fails: {
    // SUN-LAST-RECAP-01: only a thin patch or a seam that was never sealed comes here, and the screen says which.
    text: () => toldAgain() ? TOLD_AGAIN.patch_fails() : `The ship has to be turned before the drive is lit, and she turns on Deck 4.

${state.flags.ship_memory === "open_wound" ? "The seam that never got its seal" : "The thin patch"} makes a noise like a tin animal losing an argument. The valves slam. On the board, with ${nearlyAlone() ? "its lamps still on" : "everybody looking"}, the figure for the hull comes down a step, and then another step.

You can still hold the turn. You'd get your heading, and the ring would be open to it. ${!nearlyAlone() ? `They've all seen the drawing that says so.` : lastOneName() ? `You've both seen the drawing that says so.` : `You've seen the drawing that says so.`}`,
    choices: [
      { text: "Hold the turn. The hull pays for it.", next: "landfall_window", effects: { integrity: -12, cohesion: -4 }, flag: { final: "hold", patch: "failed" } },
      { text: "Stop the turn. Find some other way to finish.", next: "final_choice", effects: { integrity: -3, cohesion: 2 }, flag: { patch: "aborted" } }
    ],
    image: "images/vent.jpg"
  },

  // ═══ SCENE DECLARATION ═══════════════════════════════════════════
  // SCENE_ID: final_choice
  // VERSION:  0.30.1        TICKET: SUN-LOCK-V4-V5-SIM-01
  // SPINE:    on-spine after sun_payoff (also reachable from patch_fails abort)
  //
  // PRECONDITIONS:
  //   reached from the three sun_payoff doctrine choices or patch_fails abort; no extra live-crew gate
  //   hold choice requires flags.patch !== "aborted" (SUN-FINAL-HOLD-ONCE-01; text names the failed burn)
  // SUN-DIET-MEMORY-FOLD-01 (D11 Deep step 1, C04): the retired ship_memory_payoff text opens this
  //   screen as its preamble on first arrival (flags.patch !== "aborted"): the Deck 4 patch state,
  //   the yellow-marks doctrine and the departure truth, closed by the hinge line "The last choice is
  //   still yours. The ship has already made some of them permanent." The patch_fails abort return
  //   skips the preamble (the debts were collected on the first arrival). Text only; no new writes.
  // STATE WRITES:
  //   choice hold: flag.final = "hold"; optional integrity/cohesion effects on the no-buy-in hold
  //   choice comfort: flag.final = "comfort"; supplies paid equal to advertised min (15 or 18);
  //                   optional cohesion -4 on the debted comfort path
  //   choice transmission: flag.final = "transmission" when last_tx_spent is not set
  //   choice endure: flag.final = "endure"
  //   choice turn: flag.final = "turn" (SUN-TURN-BACK-01, src/scenes-74.js)
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: none (crew names in debt list are living debtors)
  // IMAGE: images/final_choice.jpg via sceneImages map [EXISTS]
  // SUN-V035-PLAYTEST-DESTINATION-01: labels read the same planet commitment
  // as the setup; unset/deferred runs set a course rather than hold one.
  // No entry/render writes, new death exposure, art or mechanical changes.
  // Existing crew/debt guards stay unchanged.
  // SUN-V035-PLAYTEST-JIRO-VOICE-01: Mira's capability does not assert that
  // Jiro lost his voice. Only that clause changes; Set/Hold labels stay exact.
  // ═════════════════════════════════════════════════════════════════
  final_choice: {
    get text() {
      let t = ``;
      // SUN-DIET-MEMORY-FOLD-01: the retired ship_memory_payoff screen, word for word, as the preamble
      // of the first arrival. The patch_fails abort returns here with flags.patch === "aborted"; the
      // debts were already collected then, so the preamble does not print twice.
      // SUN-ENDINGS-EARNED-01: back from the form. What the ship owes, the course and the spent window were read a minute ago.
      const formRead = !!state.flags.form && state.flags.patch !== "aborted";
      const told = toldOtherwise("final_choice"); // SUN-LAST-ORDERS-01, SUN-THIRD-RUN-03
      if (told) return told;
      if (formRead) {
        t += `The form is on the desk, with one line of it blank. ${!nearlyAlone() ? `Everybody has found something to do that's near enough to hear you.` : lastOneName() ? `${lastOneName()} has found something to do that's near enough to hear you.` : `There's nobody near enough to hear you.`}\n\n`;
      } else if (state.flags.patch !== "aborted") {
        const mem = state.flags.ship_memory;
        t += `You walk the ship once, before the last order.\n\n`;
        // SUN-RECAP-HONESTY-01: from 0.25 every run has met the B-four breach (act3_lethal_elias_order),
        // where the patch or the seam let go and was closed by cartridges, the brace or Elias; say so.
        const breached = !isGameVersionBefore(loadedGameVersion, "0.25");
        if (mem === "jury_rig") {
          t += breached
            ? `Deck 4's thin patch has already let go once, at B-four. A hard turn or a long burn would ask it to hold again.\n\n`
            : `Deck 4's thin patch has been humming for days. A hard turn or a long burn would ask it for more than it has.\n\n`;
        } else if (mem === "open_wound") {
          t += breached
            ? `Deck 4 has already opened once, along the seam that was never finished. ${state.flags.alarm_elias === "out" ? "The corridor at B-four is" : "B-four is"} closed now, not sealed. A long burn will find the soft place.\n\n`
            : `Deck 4 was never sealed. It's holding on remote valves and luck. A long burn will find the soft place.\n\n`;
        } else if (mem === "proper_seal") {
          t += `Deck 4's proper seal still holds. It was made out of what should have been food, and it doesn't make a sound when the drive runs.\n\n`;
        } else {
          t += `Nothing on Deck 4 is complaining, for once.\n\n`;
        }
        // SUN-CANON-FIXES-01 (item 17): offshift_mira's sixty-percent weld pays off as holding. Text only;
        // the dead fallback leaves her name out.
        if (state.flags.mira_fault_known) t += isAlive("mira")
          ? `Behind the panel at junction seventeen, Mira's weld is still holding: sixty percent, she said, ten either side. You still know which panel comes off in one move.\n\n`
          : `Behind the panel at junction seventeen, the weld rebuilt in the dark is still holding. You still know which panel comes off in one move.\n\n`;
        // SUN-OUTSIDE-SHIFT-01 (L-064): the plates from the shift outside. Text only.
        if (state.flags.outside_weld === "nine") t += `Between frame twenty and frame twenty-eight there are nine good plates, and nothing behind them ticks.\n\n`;
        else if (state.flags.outside_weld === "four") t += `Between frame twenty and frame twenty-eight, four plates of scrap are holding on out of stubbornness.\n\n`;
        else if (state.flags.outside_weld === "lockers") t += `Between frame twenty and frame twenty-eight, two plates are new. The other seven were traded for forty tins of fish.\n\n`;
        if (state.flags.sun_doctrine === "doctrine") t += `There are yellow circles going up all over the ship, and some of them are terrible. ${nearlyAlone() ? `You've begun to lose track of which are which.` : `People have begun to lose track of which are which.`}\n\n`;
        else if (state.flags.sun_doctrine === "scrubbed") t += `Where the yellow was there's gray paint, and in some lights you can still see a circle through it.\n\n`;
        t += bookMarksLine(); // SUN-THE-BOOK-01 (L-064)
        t += roomsFinalLine(); // SUN-REBUILD-SHIP-01
        if (state.flags.departure_truth === "plural") t += `Nobody ever did settle how everyone got aboard. ${nearlyAlone() ? `Nobody argues about it anymore.` : `People have learned to eat next to somebody who tells it differently.`}\n\n`;
        else if (state.flags.departure_truth === "records") t += `${nearlyAlone() ? `The records still say who got aboard, and how. Nobody asks them.` : `When people argue about who got aboard, somebody still quotes the records, and the argument stops.`}\n\n`;
      } else {
        // The hinge above already frames the final orders on first arrival; the abort return keeps
        // this opener so its screen does not start cold (Myth read, SUN-DIET-MEMORY-FOLD-01).
        t += `You're back on the bridge, and there's still an order to give.\n\n`;
      }
      // SUN-FINAL-DESTINATION-READ-01: an uncommitted run still has no destination, but it may have
      // Jiro's posted window (position_certain) or a deferred survey; say which, and name the planet
      // before the order that offers it.
      const postedWindow = !!state.flags.position_certain;
      if (formRead) { /* said on the first arrival */ }
      else if (state.flags.patch === "aborted") {
        // SUN-FINAL-HOLD-ONCE-01: destination truth stays; the failed burn closes the hold.
        t += state.flags.planet === "committed"
          ? `The course is still locked on the rogue planet. The hard turn toward it has already failed once, and Deck 4 will not carry it again.\n\n`
          : postedWindow ? `You still have no destination. Jiro's window at the rogue planet is still on the board, and the hard turn toward it has already failed once. Deck 4 will not carry it again.\n\n`
          : `You still have no destination. The hard turn toward one has already failed once, and Deck 4 will not carry it again.\n\n`;
      } else if (state.flags.planet === "committed") {
        t += `The course is still locked on the rogue planet. You can hold it, change it, or give it up.\n\n`;
      } else if (postedWindow) {
        t += `You still have no destination. Jiro's arrival window is on the board: one corridor, one pass, at the rogue planet. You can order the ship through it, or decide that you don't need a destination.\n\n`;
      } else if (state.flags.planet === "deferred") {
        t += `You still have no destination. The rogue planet from the first sweep is still on the charts, where you told it to wait. You can set course for it, or decide that you don't need a destination.\n\n`;
      } else {
        t += `You still have no destination. There's one place on the charts, and nobody has ordered the ship toward it: a rogue planet, starless, ice over rock. You can set course for it, or decide that you don't need a destination.\n\n`;
      }
      // SUN-NEW-PLAYER-01: what setting the course can end in, and why, before the order is given. Text only.
      if (state.flags.patch !== "aborted" && !formRead) {
        const order = holdOrder();
        t += `${landfallSaid(order.cost, order.need)}\n\n`;
      }
      // SUN-ROMANCE-ARC-03 (L-050): the spent window is named at the decision it closes. Text only.
      if (state.flags.last_tx_spent && !formRead) {
        t += state.flags.vess_intimate && isAlive("vess") ? `There is no final transmission left to send. Vess had the last window: one burst, and then it closed. She has the window. You have the record.\n\n`
          : state.flags.vess_intimate ? `There is no final transmission left to send. Vess had the last window: one burst, and then it closed. She had the window. The record is yours now.\n\n`
          : state.flags.vess_logs ? `There is no final transmission left to send. Vess's logs went out through the last window: six years of them, and every name.\n\n`
          : `There is no final transmission left to send. The last window went to a dead ship's beacon, which had been saying its own name to nobody, on schedule.\n\n`;
      }
      // SUN-ENDINGS-01: the person the run ended closest to speaks once, before the last order. Text only.
      if (state.flags.patch !== "aborted" && !formRead) t += beforeLastOrderLine();
      // SUN-RECAP-HONESTY-01: the debtor list prints once, in the ending; it still shapes the orders below.
      if (state.flags.patch !== "aborted" && !formRead) t += handsFinalLine() + shipNote("final_choice"); // SUN-OVERRULED-01, SUN-SHIP-WRITES-01
      t += `What do you order?`;
      return t;
    },
    get choices() {
      const debt = typeof relationshipDebtors === "function" ? relationshipDebtors() : [];
      const opts = [];
      const committed = state.flags.planet === "committed";
      // Hold course needs Jiro or Mira trusting enough — structural dependence
      const order = holdOrder();
      const holdNext = order.deck4 ? "patch_fails" : "landfall_window"; // SUN-LANDFALL-ROUTE-01: redirects unless Landfall is ahead
      // SUN-FINAL-HOLD-ONCE-01 (Manraj 2026-11-05, option A): once the hard turn is given up at
      // patch_fails, Hold is not offered again. Re-offering it made hold -> abort a repeatable lap
      // (+2 cohesion and hold lean per lap for 3 integrity).
      const holdOffered = state.flags.patch !== "aborted";
      // SUN-LAST-SUPPER-01: somebody who asked for another course answers the order (orderAnswer, src/scenes-116.js). Turning
      // back has turn_count for that, and going hungry for the landing is answered at the table.
      if (!holdOffered) {
        // no hold option after an aborted burn
      } else if (order.by === "jiro") {
        opts.push({ text: committed ? "Hold course for the rogue planet. We finish what we started." : "Set course for the rogue planet.", next: holdNext, flag: { final: "hold" }, requires: { integrity: { min: 30 }, supplies: { min: 10 } }, lean: { future: 3 }, alive: "jiro", reply: orderAnswer("hold") });
      } else if (order.by === "mira") {
        opts.push({ text: committed ? "Hold course. Mira can keep the drive honest." : "Set course for the rogue planet. Mira can keep the drive honest.", next: holdNext, flag: { final: "hold" }, requires: { integrity: { min: 28 }, supplies: { min: 10 } }, lean: { future: 2 }, alive: "mira", reply: orderAnswer("hold") });
      } else {
        opts.push({ text: committed ? "Hold course anyway. You're short of the hands you need, and it will be a rougher ride." : "Set course for the rogue planet anyway. You're short of the hands you need, and it will be a rougher ride.", next: holdNext, flag: { final: "hold" }, effects: { integrity: -4, cohesion: -3 }, requires: { integrity: { min: 35 }, supplies: { min: 12 } }, lean: { future: 2 }, reply: orderAnswer("hold") });
      }
      // SUN-NEW-PLAYER-01: a crew that holds together can land on empty stores. Offered only when the stores are all that
      // is in the way, and it pays with what is left of them.
      if (holdOffered && state.supplies < order.need && !landfallObstacle({ integrity: order.cost.integrity, cohesion: order.cost.cohesion + HUNGRY_COHESION })) {
        const effects = { cohesion: -HUNGRY_COHESION - (order.by === "rough" ? 3 : 0) };
        if (order.by === "rough") effects.integrity = -4;
        if (state.supplies) effects.supplies = -state.supplies;
        opts.push({ text: "Set course, and put the rest of the food in the drive. Ask them to go hungry for it.", next: holdNext, flag: { final: "hold" }, effects, lean: { future: 2 },
          reply: isAlive("tomas") && isRecovered("tomas") ? [`You ask it in the mess, at supper. Nobody says anything. Then Tomas gets up and starts taking the plates away. They're still full.`, { who: "tomas", text: `"We'll have this on the ground," he says. "I'd like to know what it tastes like on the ground."` }]
            : [`You ask it in the mess, at supper. Nobody says anything. Then somebody gets up and starts taking the plates away. They're still full.`] });
      }
      // SUN-YELLOW-CIRCLE-ROUTE-01: comfort and endure go through circle_count, which redirects to the last scene of another ending
      // unless The Yellow Circle is ahead.
      // Comfort path needs living-side trust. Advertised supplies min is an immediate paid fuel cost.
      if (!debt.includes("amara") && !debt.includes("tomas")) {
        opts.push({ text: (committed ? "Abandon the destination." : "Leave the destination unset.") + " Spend the remaining fuel on speed and comfort.", next: "circle_count", flag: { final: "comfort" }, effects: { supplies: -15 }, requires: { supplies: { min: 15 } }, lean: { living: 3 }, reply: orderAnswer("comfort") });
      } else {
        opts.push({ text: "Spend the remaining fuel on comfort anyway. Some of them won't thank you for it.", next: "circle_count", flag: { final: "comfort" }, effects: { cohesion: -4, supplies: -18 }, requires: { supplies: { min: 18 } }, lean: { living: 2 }, reply: orderAnswer("comfort") });
      }
      // SUN-TURN-BACK-01 (L-066): redirects to the last scene of another ending unless The Way Back is ahead.
      opts.push({ text: "Turn the ship around. Take them back to Earth.", next: "turn_count", flag: { final: "turn" }, requires: { integrity: { min: 24 } } });
      if (!state.flags.last_tx_spent) {
        opts.push({ text: "Turn the ship. Send a final transmission into the dark and then go quiet.", next: "last_warm", flag: { final: "transmission" }, requires: { integrity: { min: 20 } }, reply: orderAnswer("transmission") });
      }
      opts.push({ text: "Keep them alive one day at a time. No speeches. No grand purpose.", next: "circle_count", flag: { final: "endure" }, lean: { living: 2 }, reply: orderAnswer("endure") });
      // SUN-ENDINGS-EARNED-01: the form with the figures on it used to stand in front of every last order. Read it or don't.
      if (!state.flags.form && holdOffered) opts.push({ text: "Before that, look over the form. Who's left, and what you ordered.", next: "reckon_summary" });
      return opts;
    }
  },
  ending_check: {
    text: ``,
    choices: []
  }
});
