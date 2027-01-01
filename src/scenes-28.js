// Sunsplitter — scenes-28.js
// 0.28.1c size hygiene. Pure mechanical. late: sun_payoff + ship_memory + patch + final + ending_check
// Strict scene shape only: text | choices | onEnter | image
// SUN-NEW-PLAYER-01: who would fly a hold order, the stores it asks for, and what giving it costs before the planet is
// ahead (Deck 4 takes its share when it was patched or left open). One source for final_choice's text and its orders.
function holdOrder() {
  const debt = relationshipDebtors();
  const by = isAlive("jiro") && !isWary("jiro") && !debt.includes("jiro") ? "jiro"
    : isAlive("mira") && !isWary("mira") && !debt.includes("mira") ? "mira" : "rough";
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
// SUN-VOTES-FINALE-01: told as a conversation. Sela says one thing about the knife (or about what you did at the petition), and one about
// how many there are. What one cut would do is something to ask. The last line is a question, from whoever is there to ask it.
function sunPayoffText(w) {
  const sela = isAlive("sela"), paint = { held: "stays", again: "stays", his: "bound", both: "bound" }[state.flags.stripe_end] || "rest"; // SUN-CREW-LIVES-04: he may look after one of them by now
  const asks = ["sela", "elias", "jiro"].find(isAlive);
  return [
    listKnown() ? `` : `${nearlyAlone() ? `You know` : `Everybody knows`} by now what the circles are. The people who gave Sela the card had told her that it was a blessing. It's a map. Under every one of the twenty-three is the power to the vault.`,
    nearlyAlone() ? `You're at number nine, by the laundry, with your hand flat on it. It's warm. You don't know how long you've been standing there. You'd only been going to cut some bread, and you've still got the knife.` : w.wall,
    sela && (nearlyAlone() ? `Sela: I stood there last night. I had not brought a knife. I only thought about it.` : `Sela: ${{ kept: w.kept, broken: w.broken }[state.promises.sela] || w.sela}`), // SUN-CALLBACKS-01: the petition test
    sela ? `Sela: ${spineCircles() ? w.spine : w.count}` : spineCircles() ? `Nobody has been near the ones along the spine. Those are for people, and they're in a row. It's Sela's that are by themselves, and there are twenty-three of them. You try to think how many there'd have to be before nobody could count them.` : `There are twenty-three of them. Anybody can count to twenty-three. You try to think how many there'd have to be before nobody could.`,
    isAlive("jiro") && `Jiro: ${w.jiro}`,
    isAlive("elias") && `${w.elias.fetched}\n\nElias: ${w.elias[paint]}`,
    nearlyAlone() ? paintAloneLine() : w.close,
    asks ? `${crew[asks].first}: ${w.asks[asks]}` : w.asks.nobody
  ].filter(Boolean).join("\n\n");
}
// Going hungry for the landing: what it takes out of a crew, and the orders that offer it.
const HUNGRY_COHESION = 12;

registerScenes({

  sun_payoff: {
    get text() {
      // SUN-SELA-ARC-01: somebody has begun to cut. The same three flags as before; what the paint means has changed.
      return toldOtherwise("sun_payoff") || sunPayoffText({ // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
        wall: `Somebody has been at number nine, by the laundry. The power to the vault runs behind it. There are scratches in the paint, round the edge of the circle, and some of them go down into the metal. The bread knife is back in its drawer. There's yellow on it.`,
        sela: `I could have told them that a knife would not do it. I do not think that they wanted to stop the vault. I think that they were cold.`,
        kept: `You stood between me and the room. I would do the same for the wall. But there are twenty-three walls, and there is one of me.`,
        broken: `You left that page up for two suppers, and I ate underneath it. I would like to know, before tonight, if you are going to leave this up as well.`,
        count: `A person can count to twenty-three. I do not think that a person could count to four hundred, and still be cross.`,
        spine: `Nobody has touched the ones along the spine. Those are people. Mine are by themselves, and a person can count to twenty-three. I do not think that a person could count to four hundred, and still be cross.`,
        jiro: `If you paint them out, you'd have twenty-three gray patches. They'd be just as easy to count.`,
        elias: { fetched: `Elias has brought a tin of gray paint.`, stays: `There's one at the end of the corridor that stays. The rest is up to you.`, bound: `I'm bound to offer. I haven't taken the lid off.`,
          rest: `You can't cut what you can't find.` },
        close: `Everybody has stopped to look at the wall. It's easier than looking at each other.`,
        asks: { sela: `They are on your walls, Commander. What do you want me to do with them?`, elias: `Do I paint over them, Commander, or not?`, jiro: `So what do we do with them?`, nobody: `What do you do about the circles?` }
      });
    },
    asks: () => [
      !nearlyAlone() && state.flags.list_read && { who: isAlive("jiro") ? "jiro" : "elias", say: "What happens if they cut one?", answer: isAlive("jiro") ? "Jiro: The ship goes round it. They'd have to cut all twenty-three. It's taken them this long to find a knife." : "Elias: Nothing. The ship goes round it. They'd have to do all twenty-three." },
      !nearlyAlone() && { who: "sela", say: "Who do you think it was?", answer: "Sela: Somebody who was cold. I would sooner not know which of us it was." }
    ].filter(ask => ask && isAlive(ask.who)),
    get choices() {
      const opts = [];
      if (isAlive("sela") || hasMark("sela", "spoken")) {
        opts.push({ text: "Paint four hundred more, so that nobody can tell which are real.", next: "final_choice", effects: { cohesion: 5 }, flag: { sun_doctrine: "doctrine" }, lean: { living: 3 }, affinity: { sela: 10, jiro: 4, elias: -6 }, trust: { sela: 8 }, reply: [isAlive("sela") ? { who: "sela", text: `Sela: Four hundred. This time I choose where they go.\n\nShe looks into the tin.\n\nSela: I will need a bigger pot.` } : `You start that night, at the blind corner by the galley. The first one isn't very round.`,
          !visibleLivingCrewCount() ? `It takes you most of a watch to do eleven. You've got nothing else to do, and it's surprising how much better you feel.`
          : nearlyAlone() ? `The two of you do eleven, before supper. Nobody could say that they were good.`
          : `By the next watch there are eleven new ones, and one of them has a face. ${isAlive("sela") ? `Hers are the round ones. Somebody will have to go back and spoil those.` : `Nobody will say who did it.`}`] });
      }
      opts.push({ text: "Paint over them.", next: "final_choice", effects: { cohesion: -4, integrity: 1 }, flag: { sun_doctrine: "scrubbed" }, lean: { future: 2 }, affinity: { elias: 6, sela: -12, jiro: -4 }, trust: { sela: -10 }, reply: [`It takes ${nearlyAlone() ? "you" : "two people"} a whole shift, and all of the gray. When it dries, you can still see where each one was. There are twenty-three of them.${spineCircles() ? ` Nobody goes near the ones along the spine.` : ``}`, { who: "sela", text: `Sela: May I have the roller? There is still some yellow on it.${state.romance.sela ? `\n\nSela: You did the one over my bunk as well. I had thought that you might leave me that one.` : ``}` }] });
      opts.push({ text: "\"Leave them. I won't hide a thing from my own crew.\"", next: "final_choice", effects: { cohesion: 1 }, flag: { sun_doctrine: "silent" }, lean: { living: 1 }, reply: [nearlyAlone() ? `You sit down on the deck with your back to number nine. It's quite warm.${lastOneName() ? ` After a bit ${lastOneName()} sits down as well.` : ``} In the end you go and get the knife out again, and you cut the bread.`
        : `You sit down on the deck with your back to number nine. It's quite warm. After a bit somebody else sits down, and then somebody else. It goes on for most of the night. Then somebody gets up, and fetches the bread knife out of its drawer, and cuts everybody some bread with it.`] });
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
    text: () => toldAgain() ? TOLD_AGAIN.patch_fails() : `You've said to go down to the planet. The ship has to be turned to face it before the drive is lit, and all the strain of that comes on Deck 4.

${state.flags.ship_memory === "open_wound" ? "The seam there never got its seal, and it" : "The patch there was cut thin, and it"} gives a long, high scrape, all the way round the hull. The valves slam. On the board, with ${nearlyAlone() ? "its lamps still on" : "everybody looking"}, the figure for the hull comes down a step, and then another step.

You can still finish the turn. You'd get to the planet, and the hull would be torn open on that side. ${!nearlyAlone() ? `They've all seen the drawing that says so.` : lastOneName() ? `You've both seen the drawing that says so.` : `You've seen the drawing that says so.`}`,
    choices: [
      { text: "Finish the turn. The hull will tear.", next: "landfall_window", effects: { integrity: -12, cohesion: -4 }, flag: { final: "hold", patch: "failed" } },
      { text: "Stop the turn. Give up on the planet.", next: "final_choice", effects: { integrity: -3, cohesion: 2 }, flag: { patch: "aborted" } }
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
        t += `${nearlyAlone() ? `The bridge is quiet.` : `Everybody who's left is on the bridge.`} There is one order left to give, and it settles where the ship goes.\n\n`;
        // SUN-SHORT-HUBS-01: only what bears on this order. The rest of what you've left on the ship is on the form (lastOrderLooksBack).
        const mem = state.flags.ship_memory;
        if (mem === "jury_rig") t += isGameVersionBefore(loadedGameVersion, "0.25") ? `Deck 4 is held by a thin patch. A hard turn would ask it for more than it has.\n\n` : `Deck 4's thin patch has already let go once. A hard turn would ask it to hold again.\n\n`;
        else if (mem === "open_wound") t += `Deck 4 was never sealed. A long burn will find the soft place.\n\n`;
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
        t += `The course is still locked on the rogue planet. That's only where she's pointed. It isn't the last order.\n\n`;
      } else {
        t += `You still have no destination. There's one planet that you could reach: no star, ice over rock.${postedWindow ? ` There is one pass at it, on the board.` : state.flags.planet === "deferred" ? ` You told it to wait.` : ``} You can set course for it, or decide that you don't need a destination.\n\n`;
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
      // SUN-OVERRULED-01, SUN-SHIP-WRITES-01, SUN-SHORT-HUBS-01: one voice, and then the question.
      if (state.flags.patch !== "aborted" && !formRead && lastOrderPerson()) t += `${lastOrderPerson()}\n\n`;
      if (state.flags.patch !== "aborted" && !formRead && whoIsWithYou()) t += `${whoIsWithYou()}\n\n`; // SUN-OPINIONS-01
      t += `What do you order?`;
      return t;
    },
    asks: () => [
      whyNotAsk(), // SUN-OPINIONS-01
      !refusers().includes("elias") && { who: "elias", say: "What would you do?", answer: "Elias: Say it once, and don't explain it. I'll see that it happens." },
      { who: "jiro", say: "What if we don't go anywhere?", answer: "Jiro: Then this is where we live. I'd have to stop calling it a position, and start calling it an address." },
      !nearlyAlone() && { who: "lena", say: "How much more can they take?", answer: "Lena: One more hard thing. Anybody can do one. Don't ask me about two." }
    ].filter(ask => ask && isAlive(ask.who)).slice(0, 2),
    get choices() {
      const debt = relationshipDebtors();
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
      // SUN-NEW-PLAYERS-01: the button says what landfallSaid() has just said.
      const noLanding = landfallObstacle(order.cost) ? " You can't land there." : "";
      if (!holdOffered) {
        // no hold option after an aborted burn
      } else if (order.by === "jiro") {
        opts.push({ text: (committed ? "Keep going to the planet." : "Set a course for the planet.") + noLanding, next: holdNext, flag: { final: "hold" }, requires: { integrity: { min: 30 }, supplies: { min: 10 } }, lean: { future: 3 }, alive: "jiro", reply: orderAnswer("hold") });
      } else if (order.by === "mira") {
        opts.push({ text: (committed ? "Keep going to the planet. Mira can nurse the drive." : "Set a course for the planet. Mira can nurse the drive.") + noLanding, next: holdNext, flag: { final: "hold" }, requires: { integrity: { min: 28 }, supplies: { min: 10 } }, lean: { future: 2 }, alive: "mira", reply: orderAnswer("hold") });
      } else {
        opts.push({ text: (committed ? "Keep going to the planet anyway. You're short of hands, and it'll be rough." : "Set a course for the planet anyway. You're short of hands, and it'll be rough.") + noLanding, next: holdNext, flag: { final: "hold" }, effects: { integrity: -4, cohesion: -3 }, requires: { integrity: { min: 35 }, supplies: { min: 12 } }, lean: { future: 2 }, reply: orderAnswer("hold") });
      }
      // SUN-NEW-PLAYER-01: a crew that holds together can land on empty stores. Offered only when the stores are all that
      // is in the way, and it pays with what is left of them.
      if (holdOffered && state.supplies < order.need && !landfallObstacle({ integrity: order.cost.integrity, cohesion: order.cost.cohesion + HUNGRY_COHESION })) {
        const effects = { cohesion: -HUNGRY_COHESION - (order.by === "rough" ? 3 : 0) };
        if (order.by === "rough") effects.integrity = -4;
        if (state.supplies) effects.supplies = -state.supplies;
        opts.push({ text: `${committed ? "Keep going" : "Set a course"}. ${nearlyAlone() ? "You'll" : "They'll"} go hungry to get there.`, next: holdNext, flag: { final: "hold" }, effects, lean: { future: 2 },
          reply: isAlive("tomas") && isRecovered("tomas") ? [`You ask it in the mess, at supper. Nobody says anything. Then Tomas gets up and starts taking the plates away. They're still full.`, { who: "tomas", text: `Tomas: We'll have this on the ground. I'd like to know what it tastes like on the ground.` }]
            : nearlyAlone() ? [`You say it in the mess, at supper. ${lastOneName() ? `${lastOneName()} says nothing, and takes the plates away` : `Then you take the plate away`}. ${lastOneName() ? "They're" : "It's"} still full.`]
            : [`You ask it in the mess, at supper. Nobody says anything. Then somebody gets up and starts taking the plates away. They're still full.`] });
      }
      // SUN-YELLOW-CIRCLE-ROUTE-01: comfort and endure go through circle_count, which redirects to the last scene of another ending
      // unless The Yellow Circle is ahead.
      // Comfort path needs living-side trust. Advertised supplies min is an immediate paid fuel cost.
      // SUN-LAST-ORDERS-OPEN-01: with too little for that, they can still be warm on what there is. Without it a worn ship on empty stores had one
      // order left that anybody could press. It is paid with everything, and the crew can see the bottom of it.
      const wary = debt.includes("amara") || debt.includes("tomas");
      if (state.supplies < (wary ? 18 : 15)) {
        opts.push({ text: `${committed ? "Give up on the planet. " : ""}Burn the last of the fuel, and be warm while it lasts.${wary ? " Some won't thank you." : ""}`, next: "circle_count", flag: { final: "comfort" }, effects: whatThereIs({ cohesion: wary ? 8 : 5, supplies: state.supplies }), lean: { living: 2 }, reply: orderAnswer("comfort") });
      } else if (!wary) {
        opts.push({ text: (committed ? "Give up on the planet." : "Don't go anywhere.") + " Use the fuel to live well.", next: "circle_count", flag: { final: "comfort" }, effects: { supplies: -15 }, requires: { supplies: { min: 15 } }, lean: { living: 3 }, reply: orderAnswer("comfort") });
      } else {
        opts.push({ text: "Use the fuel to live well anyway. Some won't thank you.", next: "circle_count", flag: { final: "comfort" }, effects: { ...whatThereIs({ cohesion: 4 }), supplies: -18 }, requires: { supplies: { min: 18 } }, lean: { living: 2 }, reply: orderAnswer("comfort") });
      }
      // SUN-TURN-BACK-01 (L-066): redirects to the last scene of another ending unless The Way Back is ahead.
      opts.push({ text: "Turn round. Go back to Earth.", next: "turn_count", flag: { final: "turn" }, requires: { integrity: { min: 24 } } });
      if (!state.flags.last_tx_spent) {
        opts.push({ text: "Send one last message, and go quiet. You stay aboard, and drift.", next: "last_warm", flag: { final: "transmission" }, requires: { integrity: { min: 20 } }, reply: orderAnswer("transmission") });
      }
      opts.push({ text: `${nearlyAlone() ? "Keep going" : "Keep them alive"}, a day at a time. Save the fuel, and go nowhere.`, next: "circle_count", flag: { final: "endure" }, lean: { living: 2 }, reply: orderAnswer("endure") });
      // SUN-ENDINGS-EARNED-01: the form with the figures on it used to stand in front of every last order. Read it or don't.
      if (!state.flags.form && holdOffered) opts.push({ text: "First, look back at what you ordered, and who's left.", next: "reckon_summary" });
      return opts;
    }
  },
  ending_check: {
    text: ``,
    choices: []
  }
});
