// Sunsplitter — scenes-55.js
// 0.28.1c size hygiene. Pure mechanical. exclusive: custody
// Strict scene shape only: text | choices | onEnter | image
// SUN-WEAKEST-TEN-02: who wants something of you over the thawed racks, when Sela isn't there to mop up.
function thawAsks() { return isAlive("sela") ? "" : isAlive("tomas") ? "tomas" : isAlive("amara") && !bayBare() ? "amara" : isAlive("lena") ? "lena" : ""; }
registerScenes({

  // PRE: custody question route; supports only the two governed custody repairs
  // WRITES: thaw/sever choices pay their declared effects immediately; sever also writes Future lean
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira/Sela options are living-gated
  // IMAGE: REUSE images/vault.jpg; no new art request
  custody_hub: {
    image: "images/vault.jpg",
    text: () => {
      const alone = nearlyAlone(), name = lastOneName();
      let t = alone ? (name ? `${name} has come down to the hatch with you. It is the warmest place on the ship, and neither of you will stand close to it.\n\n` : `You come down to the hatch by yourself. It is the warmest place on the ship, and you don't stand close to it.\n\n`)
        : `${state.dead.length > 1 ? "Everyone who is left has" : "They have all"} come down to the vault's hatch. It is the warmest place on the ship, and nobody will stand close to it.\n\n`;
      // SUN-SIX-SCENES-OUT-01: what custody_onset used to say on a screen of its own.
      t += `The pipe that takes the heat away is full. The vault is seven degrees over, and it's climbing one a shift. The embryos will just stop being any good, one row after another, starting from the outside.\n\n`;
      if (isAlive("elias") && state.flags.vault_sacrifice === "living") t += `"You took it off the vault to keep the ring warm, Commander," says Elias. "I pulled the breaker for you. Now they're both warm."\n\n`;
      if (isAlive("elias") && state.flags.vault_sacrifice === "future") t += `"You put the berths in the dark to keep this cold, Commander," says Elias. "I put the lights out for you. It's warm anyway."\n\n`;
      if (isAlive("amara")) t += `Amara: The easy way is through the ring${state.flags.vault_sacrifice === "behind" ? `. I know that it's frozen, but there are people asleep at the near end of it` : `, and the ring's where we sleep`}. If that's the order, Commander, you'll say it to our faces.\n\n`;
      if (isAlive("mira")) t += `Mira: Cut the junction outside the hull, and the heat goes out. It's forty minutes' work, in that cold. The limit for a hand is thirty. I wrote it.\n\n`;
      if (isAlive("sela") && state.promises.sela !== "broken") t += `Sela: The inner racks could give up their cold by hand. It would take two people at the doors, and the doors have one key. That is a fact, Commander. I am not making an offer.\n\n`;
      t += `Or the outer racks could thaw, and soak it up. What's in them would never be any good again.\n\n`;
      t += crisisWayLines("custody"); // SUN-CRISIS-BRANCHES-01
      t += `${isAlive("mira") ? `Mira: ` : ``}The heat has to go somewhere. Where do ${isAlive("mira") ? `we` : `you`} send it?`;
      return t;
    },
    get choices() {
      const opts = [
        {
          text: visibleLivingCrewCount() ? "Send the heat through the ring. People will get burned." : "Send the heat through the ring. You'll get burned.",
          next: "custody_possession"
        },
        {
          text: "Let the outer racks thaw. What's in them is lost.",
          next: "custody_thaw",
          requires: { embryos: { min: 14 }, cohesion: { min: 1 } },
          effects: { embryos: -14, cohesion: -1 }
        },
        {
          text: "Send Mira outside. She can cut the junction, in that cold.",
          next: "custody_severed",
          alive: "mira",
          requires: { integrity: { min: 3 } },
          effects: { integrity: -2, cohesion: 1 },
          lean: { future: 1 }
        }
      ];
      if (state.promises.sela !== "broken") {
        opts.push({
          text: "Give Sela the second key. The two of you do it by hand.",
          next: "custody_shared",
          alive: "sela"
        });
      }
      return opts.concat(crisisWays("custody").map(way => way.choice)); // SUN-CRISIS-BRANCHES-01: src/scenes-101.js
    }
  },

  // PRE: custody_hub ungated possession route | WRITES: onEnter custody_answer/custody_roll; paid choices affect resources; governed floor writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena appears only while alive
  // IMAGE: REUSE images/bulkhead.jpg; no new art request
  custody_possession: {
    image: "images/bulkhead.jpg",
    onEnter: () => {
      state.flags.custody_answer = "possession";
      state.flags.custody_roll = true;
    },
    text: () => {
      let t = `The dump valves open and the ring takes it. Paint lifts off the pipes. The deck is too hot for bare feet, and then for boots. ${nearlyAlone() ? `You carry out what you can hold` : `People carry out what they can hold`}: a blanket, a pan, somebody else's shoes.\n\n`; // SUN-REVIEW-GPT-STORY-01: with one of them left, or none
      t += ["living", "split"].includes(state.flags.vault_sacrifice) || state.embryos < 100 ? `The vault stays sealed. It keeps what you'd left it.\n\n` : `The vault stays sealed and whole.\n\n`; // SUN-OPEN-PATHS-01
      if (nearlyAlone()) return `${t}${lastOne() === "lena" ? `Lena does your hands, and then you do hers. She tells you how, and she doesn't look at you while she does it.\n\n` : ""}You can spend stores and hull margin to make the ring fit to live in. Or you can seal it until it has cooled by itself, and sleep in the corridor, and know why.`;
      if (isAlive("lena")) t += `Lena has them sitting along the spine with their palms up, and she goes down the row. She does not look at you when she gets to the end of it.\n\n`;
      t += `You can spend stores and hull margin to treat the burns and make the ring fit to live in. Or you can seal it until it has cooled by itself, and they can sleep in the corridor and know why.`;
      return t;
    },
    get choices() {
      const routes = [
        {
          text: "Treat the burns, and make the ring fit to live in.",
          next: "custody_after",
          effects: { supplies: -3, integrity: -3 },
          reply: [`It takes what's left of the burn dressings, and most of a day with scrapers. By the evening the deck is cool enough for boots. ${nearlyAlone() ? `You sleep in your own bunk, with your hands on top of the blanket.` : `They go back in with their blankets, and nobody takes a bunk against the wall.`}`]
        },
        {
          text: nearlyAlone() ? "Seal the ring, and sleep in the corridor." : "Seal the ring. They can sleep in the corridor.",
          next: "custody_after",
          effects: { cohesion: -6 },
          reply: [nearlyAlone() ? `You shut the hatch and tie the wheel. Then you lay a blanket out along the corridor wall, on the side that's still warm. It'll be days before you can lie down in there.` : `The hatch is shut by supper, with the wheel tied. It'll be days before anybody can lie down in there. They lay their blankets out along the corridor wall, end to end. You have to step over them to get to your own door.`]
        }
      ];
      if (!routes.some(choice => canAffordEffects(choice.effects))) {
        routes.push({
          text: "There's nothing left to treat them with. Seal the ring.",
          next: "custody_after",
          reply: [nearlyAlone() ? `You shut the hatch, and you hold your hands under the cold tap until the tank runs low. You'll sleep in the corridor until the deck has cooled.` : `You shut the hatch. People hold their hands under the cold tap, in turns, until the tank runs low. They'll sleep in the corridor until the deck has cooled.`]
        });
      }
      return routes;
    }
  },

  // PRE: newly committed thaw choice, or a pre-FH-01B save already parked here
  // WRITES: entry records custody_answer/custody_roll; acknowledgement writes nothing and never charges a parked legacy save
  // DEATH: none | DEAD SPEECH/APPEARANCE: Sela appears only while alive
  // IMAGE: REUSE images/vault_interior_alt.jpg; no new art request
  custody_thaw: {
    image: "images/vault_interior_alt.jpg",
    onEnter: () => {
      state.flags.custody_answer = "thawed";
      state.flags.custody_roll = true;
    },
    text: () => {
      let t = `The outer racks are rolled out into the passage and opened. The frost comes off in sheets, and runs away down the deck, and the hatch goes cool under your hand. ${visibleLivingCrewCount() > 1 ? "Up in the berths they don't notice anything." : "Nobody has to be told."}\n\n`;
      if (isAlive("sela")) t += `Sela mops up the water herself. She won't let it go down the drain. When the bucket's full she stands there and holds it, because she hasn't decided where it ought to go.\n\n`;
      t += `The number on the board goes down while you watch. It doesn't come back up.`;
      return t + ({ // SUN-WEAKEST-TEN-02
        tomas: `\n\nTomas: I've brought a towel. I'd like to do the floor by hand, and I'd like to say something while I do it. I've never had to say it for anybody who hadn't been born. Would you stay?`,
        amara: `\n\nAmara: That's forty liters of clean water, love, and I've beds that would drink it by the morning. I can't make up my mind if it's decent. Is it?`,
        lena: `\n\nLena: Somebody signs for a number like that. I've signed for every other one on this ship by myself. I'd sooner not do this one by myself.`
      }[thawAsks()] || "");
    },
    get choices() {
      const asks = {
        tomas: { text: "Stay, and hold the bucket.", flag: { said_work: "stayed" }, next: "custody_after", reply: [{ who: "tomas", text: `It takes Tomas an hour. He doesn't say who it is that he's talking to. When the deck's dry he wrings the towel out, and he looks at what's in the bucket. "Thank you," he says. "I wasn't sure that I'd get to the end."` }] },
        amara: { text: "\"It's decent. Use it.\"", flag: { said_work: "beds" }, next: "custody_after", reply: [{ who: "amara", text: `"Right," says Amara. She goes and gets every bucket that she has. She carries them one at a time, in both arms, and she doesn't spill any.` }] },
        lena: { text: "Sign it with her.", flag: { said_work: "signed" }, next: "custody_after", reply: [{ who: "lena", text: `Lena writes the number down, and the time, and her name. She gives you the pen. "Under mine," she says. "Not next to it. I was here first." She waits until it's dry before she shuts the book.` }] }
      }[thawAsks()];
      if (asks) return [asks, { text: thawAsks() === "lena" ? "Leave her to sign it. There's work to do." : "Let it drain. There's work to do.", flag: { said_work: "drained" }, next: "custody_after" }];
      const own = isAlive("sela") && isAlive("amara") && !bayBare()
        ? { text: "Ask where the water should go.", flag: { said_work: "water" }, next: "custody_after", reply: [`"To something that will drink it," says Sela, in the end. Amara holds the door of the bay for her, and moves two trays to make room.`] }
        : { text: "Stay until the passage is dry.", next: "custody_after", reply: [`You stay until the passage is dry. It takes longer than you'd thought. Nobody comes to ask what you're doing there.`] };
      return [own, { text: "Let it drain. There's work to do.", flag: isAlive("sela") ? { said_work: "bucket" } : { said_work: "drained" }, next: "custody_after" }];
    }
  },

  // PRE: newly committed sever choice with living Mira, or a pre-FH-01B save already parked here
  // WRITES: entry records custody_answer/custody_roll; acknowledgement writes nothing and never charges a parked legacy save
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira's line is historical to this committed scene
  // IMAGE: REUSE images/mira_thermal_cut.jpg; no new art request
  custody_severed: {
    image: "images/mira_thermal_cut.jpg",
    onEnter: () => {
      state.flags.custody_answer = "severed";
      state.flags.custody_roll = true;
    },
    text: () => {
      let t = `${pressHands("mira") ? `They've only just bandaged Mira's hands. She takes the bandages off again, because the gloves won't go on over them. ` : ``}Mira goes out by herself, with a cutter and a light. She talks the whole way. It's weld numbers and temperatures, and under that, very quietly, she's counting.\n\n`;
      t += `It's a perfect cut. There were two ways for the heat to go, and now there will only ever be the one. The hatch has gone cool under your hand before she's back inside.\n\n`;
      t += `She comes in with one hand held away from her, as if it belonged to somebody else. "The junction's clear," she says. "This hand has stopped reading temperature. I don't think that it will start again. I'm not complaining. I'm telling you what I found."`;
      return t;
    },
    choices: [
      { text: "Take her hand and warm it.", flag: { said_work: "hand" }, next: "custody_after", reply: [`You put her hand between yours. "That won't change the reading," Mira says. She leaves it there for as long as it takes to be sure.`] },
      { text: "Get her to medical. Log the cut.", flag: { said_work: "medical" }, next: "custody_after" }
    ]
  },

  custody_shared: {
    image: "images/observation_bridge_alt.jpg",
    onEnter: () => {
      state.flags.custody_answer = "shared";
      state.flags.custody_roll = true;
    },
    text: () => {
      let t = `${nearlyAlone() ? `There's nobody else left to watch you do it.` : `You do it in front of everybody.`} There's a second key to the vault, in a box that nobody has ever opened, and you give it to Sela. She closes ${pressHands("sela") ? `her bandages` : `her hand`} round it, and waits until it's as warm as she is.\n\n`;
      t += `Then the two of you go down the inner racks and turn your keys together at every door, sixty-two of them, and let a little of the cold out of each, until the spine gives up its heat.\n\n`;
      t += `"You will not decide this alone again," she says. "If any of them are to be spent, there will be both names on the order."\n\n`;
      // SUN-ROMANCE-ARC-05 (L-050): a partner hears what the second key is where she was raised. Text only.
      if (state.romance.sela) t += `${nearlyAlone() ? "On the way back up she" : "Later, with no one else in the corridor, she"} adds three sentences. "Where I was raised, a second key to the vault is not a political instrument. I am telling you what you have signed. I am not asking you to answer it."\n\n`;
      t += `She holds out her hand to have it shaken. It's the hand with the key in it.`;
      return t;
    },
    choices: [
      {
        text: "\"Both names.\" Shake on it.",
        next: "custody_after",
        effects: { cohesion: 2 },
        lean: { living: 1 }
      }
    ]
  },

  // PRE: a custody answer is committed; legacy recovery may resume with a dead Tomas and an untested made promise
  // WRITES: resolves Tomas's made promise only while he is alive to witness the authored custody test
  // DEATH: none | DEAD SPEECH/APPEARANCE: dead Tomas neither speaks nor receives a kept/broken result;
  //   Sela closes her private custody offer (partner, promise kept, non-shared answer) only while alive
  // IMAGE: REUSE images/corridor_pressure_1.jpg; no new art request
  custody_after: {
    image: "images/corridor_pressure_1.jpg",
    onEnter: () => {
      if (state.promises.tomas === "made" && isAlive("tomas")) {
        if (state.flags.custody_answer === "possession") {
          state.promises.tomas = "broken";
          remember("You broke the promise to Tomas. The living paid for the vault.");
        } else {
          state.promises.tomas = "kept";
          remember("You kept the promise to Tomas. The living got the mercy.");
        }
      }
    },
    text: () => {
      let t = `The heat goes out of the walls a little at a time. The pipes tick all night.\n\n`;
      if (state.flags.custody_answer === "possession") t += `The vault has come through it without a mark on it. ${!nearlyAlone() ? "The people have burned hands." : lastOneName() ? "You've both burned your hands." : "You have burned hands."}\n\n`;
      else if (state.flags.custody_answer === "thawed") t += `The outer racks are empty.\n\n`;
      else if (state.flags.custody_answer === "severed" && isAlive("mira")) t += `Mira's cut holds. She goes about with both hands inside her jacket.\n\n`;
      else if (state.flags.custody_answer === "shared" && isAlive("sela")) t += `Sela has the second key. You can't open the vault by yourself any more, and neither can she.\n\n`;
      else t += crisisWayAfter("custody"); // SUN-CRISIS-BRANCHES-01
      // SUN-SELA-OFFER-PAYOFF-01: a partner heard the private custody offer in prom_price_keep, the
      // only writer of promises.sela "kept" (act3_crisis_declare > prom_price > prom_price_keep > custody_hub,
      // no romance write between). A non-shared answer closes it; custody_shared pays it. Text only.
      // SUN-PROMISE-BREATH-01: prom_price_keep also keeps the promise on Breath, where the offer is
      // gated off and this scene is never reached.
      if (state.romance.sela && state.promises.sela === "kept" && isAlive("sela") &&
          state.flags.custody_answer && state.flags.custody_answer !== "shared")
        t += `Before the log closes, Sela speaks to you alone. "The heat question is answered, and the vault still has one key. I will not make the offer, and I am telling you so that you do not wait for it."\n\n`;
      if (state.promises.tomas === "broken" && isAlive("tomas"))
        t += `Tomas has read down the list of burns. "You said: if the vault and the living need the same mercy, the living get it. It was the ring that paid," he says. He hangs the list up again ${nearlyAlone() ? "where you can both see it" : "where everybody can see it"}.\n\n`;
      else if (state.promises.tomas === "kept" && isAlive("tomas"))
        t += `Tomas reads down what it cost, to the bottom of the page. "Whatever the next order is, you'll not have to give it twice," he says.\n\n`;
      t += pressAfterLine(); // SUN-UNDER-PRESSURE-01
      t += postsAfterLine(); // SUN-POSTS-01
      t += state.flags.custody_answer === "possession" ? `By the end of the watch there is frost on the vault hatch again. ${nearlyAlone() ? "" : "People go past it all day. "}Nobody puts a hand on it.`
        : `When you pass the vault hatch, you put your palm on it. ${visibleLivingCrewCount() ? "So does the next person. " : ""}By the end of the watch there is a clean patch in the frost, at about the height of a hand.`;
      return t;
    },
    choices: [
      { get text() { return visibleLivingCrewCount() ? "Return to the crew." : "Go back to work."; }, next: "prom_vent" }
    ]
  }
});

// SUN-V035-LIVING-CAST-01 — saved-scene admission, after the full graph loads.
// PRE: the listed conversation requires its named living participants. Recovery
// entry may admit an unrecovered person, but never someone recorded dead.
// WRITES: no new state. Invalid entry bypasses the original encounter writes;
// marked Continue/import only masks presentation, preserving the exact snapshot.
// DEATH: existing lethal results keep their dead victim; only the witness is
// required. DEAD SPEECH/CHOICES: the same predicate protects both surfaces.
// IMAGE: existing resolver guards, then an existing empty corridor; no new art.
// Every fallback uses an existing successor and this exact authored sentence
// from act2_spine_next. No new scene IDs, plot, flags, or scene-schema fields.
const ABSENT_CAST_TEXT = "The boards keep working. So do you.";
const livingCastContracts = {};
// Preserve authored descriptors for static validation as well as live-branch
// equivalence tests; masking an absent view must not hide authored graph edges.
const livingCastOriginals = new WeakMap();
// Already-correct text/choice fallbacks need only the matching image guard.
const livingCastImageOnly = {
  romance_amara_tomas: ["amara", "tomas"],
  lena_shower: ["lena"], mira_shower: ["mira"],
  lena_rear: ["lena"], mira_rear: ["mira"], amara_rear: ["amara"], sela_rear: ["sela"],
  tomas_break: ["tomas"], act3_lethal_tomas_cost: ["tomas"],
  act3_lethal_mira_board: ["mira"]
};
function requireLivingCast(ids, cast, next, options = {}) {
  for (const id of ids.split(" ")) {
    livingCastContracts[id] = { cast, next, ...options };
  }
}

requireLivingCast("romance_lena_sex", ["lena"], () => state.past_known ? "pursuit_window" : "past_leak");
requireLivingCast("past_leak", ["elias"], "transmission");
const trappedCastPresent = () => ["amara", "sela", "jiro"].some(isAlive);
requireLivingCast("crisis cut_out self_risk", [], "aftermath", { render: trappedCastPresent });
requireLivingCast("records_changeorders records_changeorders_after", ["mira"], "arc_future_4");
requireLivingCast("act2_tether_manifest act2_tether_truth", ["tomas"], "act2_spine_next");
requireLivingCast("act3_reckoning_briefing observation_nightshift observation_nightshift_ask observation_nightshift_leave", ["jiro"], "act3_lethal_lena_clock");
requireLivingCast("hold_bolts", ["tomas"], "act3_spine_next");
requireLivingCast("vess_offer vess_transmission vess_intimate", ["vess"], "act3_spine_next");
requireLivingCast("aftermath_seal aftermath_seal_order aftermath_seal_holds", ["elias"], "offshift_open");
requireLivingCast("romance_mira_1", ["mira"], "intimacy_window");
requireLivingCast("romance_amara_1", ["amara"], "intimacy_window");
requireLivingCast("romance_sela_1", ["sela"], "intimacy_window");
requireLivingCast("romance_amara_tomas_sex", ["amara", "tomas"], "intimacy_window");
for (const who of ["mira", "amara", "sela", "lena"]) {
  // These bond getters already have correct authored dead text and Leave exits.
  requireLivingCast(`bond_${who}`, [who], "intimacy_window", { entryOnly: true });
  requireLivingCast(`pursuit_${who}`, [who], "pursuit_window");
  requireLivingCast(`pursuit_${who}_sex`, [who], "debt_notice");
}
requireLivingCast("favor_mira", ["mira"], "pursuit_window");
// SUN-SIGNAL-RETURN-01: the Elias detour returns to the signal decision while it is unmade.
const signalDetourExit = () => state.flags.signal ? "vault_voice" : "transmission";
requireLivingCast("history_elias", ["elias"], signalDetourExit);
requireLivingCast("intro_elias", ["elias"], "vault_reveal");
requireLivingCast("intro_lena", ["lena"], "intro_elias", { preserveEntry: true });
requireLivingCast("dying", ["rourke"], "intro_lena");
requireLivingCast("quiet_amara berths_manifest", ["amara"], "lead_prompt");
requireLivingCast("quiet_mira", ["mira"], "lead_prompt");
requireLivingCast("quiet_sela", ["sela"], "lead_prompt");
requireLivingCast("quiet_tomas", ["tomas"], "act3_spine_next");
for (const who of ["elias", "tomas", "jiro"]) {
  requireLivingCast(`bond_${who}`, [who], () => state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt");
}
for (const [who, next] of Object.entries({ amara: "lead_prompt", lena: "past_leak", elias: signalDetourExit, sela: "lead_prompt", mira: "pursuit_window", tomas: () => state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt" })) {
  requireLivingCast(`prom_make_${who} prom_r_${who}`, [who], next);
}
for (const who of ["amara", "lena"]) {
  requireLivingCast(`prom_make_${who}_ag prom_r_${who}_ag`, [who], "debt_notice");
}
// SUN-PROMISE-FORWARD-01: Elias's, Lena's and Mira's tests run before their lethals while crisisPath is
// null, so an absent holder exits back to that lethal pre-crisis and to the post-crisis ladder after it.
const promiseExit = (pre, post) => () => state.crisisPath == null ? pre : post;
for (const [test, holder, next] of [["deck4", "elias", promiseExit("act3_lethal_elias_order", "prom_line")], ["direct", "mira", promiseExit("act3_lethal_mira_board", "faction_split")], ["price", "sela", "custody_hub"]]) {
  requireLivingCast(`prom_${test} prom_${test}_keep prom_${test}_break`, [holder], next);
}
for (const [test, holder, next, patients] of [["vent", "amara", "prom_deck4", ["jiro", "vess"]], ["line", "lena", promiseExit("act3_lethal_lena_clock", "prom_direct"), ["mira", "jiro", "vess"]]]) {
  const patientPresent = () => patients.includes(state.flags.prom_line_other) && isAlive(state.flags.prom_line_other);
  // The original entry selects the patient. A marked resume must NOT select again.
  requireLivingCast(`prom_${test}`, [holder], next, { render: patientPresent });
  requireLivingCast(`prom_${test}_keep`, [holder], next, { enter: patientPresent, render: patientPresent });
  // The victim is dead AFTER a committed break. Validate only before a new kill.
  requireLivingCast(`prom_${test}_break`, [holder], next, {
    enter: () => state.promises[holder] === "broken" || patientPresent()
  });
}
// SUN-PROMISE-BREATH-01 (decision 27): Sela's petition test also runs on Breath, from breath_onset, so
// an absent holder exits to the hub of the path the run is on. This replaces the Custody-only exit
// registered in the shared test loop above; cast and options are unchanged.
requireLivingCast("prom_price prom_price_keep prom_price_break", ["sela"],
  () => { if (state.crisisPath == null) state.crisisPath = "custody"; return state.crisisPath === "breath" ? "breath_hub" : "custody_hub"; }); // SUN-SIX-SCENES-OUT-01: the order leads here
for (const who of LIVING_CREW_KEYS) {
  requireLivingCast(`offshift_${who}`, [who], "faction_split");
}
requireLivingCast("offshift_tomas_r", ["tomas"], "faction_split");
// SUN-ROMANCE-ARC-01 (L-050): the hour Lena asked for; same cast and exit as offshift_lena.
requireLivingCast("lena_last_hour", ["lena"], "faction_split");
// SUN-ROMANCE-ARC-02 (L-050): the root-cause pair after the board; same cast and exit as the lethal.
requireLivingCast("mira_root_cause mira_root_cause_logged", ["mira"], "faction_split");
// SUN-ROMANCE-ARC-03 (L-050): item two in the relay bay; same cast and exit as offshift_vess.
requireLivingCast("vess_item_two vess_item_two_logged", ["vess"], "faction_split");
// SUN-ROMANCE-ARC-04 (L-050): her ledger page after the absolution hour; same cast and exit as offshift_amara.
requireLivingCast("amara_page amara_page_reply", ["amara"], "faction_split");
// SUN-ROMANCE-ARC-05 (L-050): past amber, after the ritual for one person; same cast and exit as offshift_sela.
requireLivingCast("sela_past_amber sela_past_amber_reply", ["sela"], "faction_split");
// SUN-CREW-FRICTION-01 (§14A Wave 1, workstream 3): the four pair scenes and their replies.
requireLivingCast("pair_triage_chart", ["lena", "tomas"], "act3_reckoning_pattern");
requireLivingCast("pair_seal_ledger", ["elias", "tomas"], "act3_spine_next");
requireLivingCast("pair_burn_archive", ["mira", "jiro"], "act3_spine_next");
requireLivingCast("pair_fix_track", ["jiro", "vess"], "act3_spine_next");
// L-026 fresh zero/one/many entry behavior remains untouched. A marked saved
// zero-invitation selector needs an exit without replaying junctionChoice.
requireLivingCast("offshift_open", [], "faction_split", {
  preserveEntry: true,
  render: () => hourAsks().length > 0
});
requireLivingCast("filters_stencil", ["sela"], "faction_split");
requireLivingCast("pair_grudge_settle", ["tomas", "jiro"], "act3_spine_next");
requireLivingCast("pair_favor_confront", ["amara", "sela"], "act3_spine_next");
requireLivingCast("warmth_meal", ["tomas"], "act3_spine_next");
const twoLivingVoices = () => LIVING_CREW_KEYS.filter(isAlive).length >= 2;
requireLivingCast("warmth_laughter", [], "act3_spine_next", { enter: twoLivingVoices, render: twoLivingVoices });
requireLivingCast("breath_garden", ["amara"], "breath_after", { preserveEntry: true });
requireLivingCast("breath_blacksleep", ["lena"], "breath_after", { preserveEntry: true });
requireLivingCast("custody_severed", ["mira"], "custody_after", { preserveEntry: true });
requireLivingCast("custody_shared", ["sela"], "custody_after", { preserveEntry: true });

const interruptedCastPresent = () => {
  const who = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", bond_lena: "lena" }[state.flags.interrupt_return];
  return !who || isAlive(who);
};
requireLivingCast("ship_interrupt ship_interrupt_resolve", [], "debt_notice", { enter: interruptedCastPresent, render: interruptedCastPresent });

// Remote rescue is not ordinary onboard presence. Keep all three arrivals open.
for (const [who, ids, recovery, next] of [
  ["tomas", "act2_tether_sighting act2_tether_vent act2_tether_rush", "act2_tether_dock", "act3_reckoning_pattern"],
  ["jiro", "act3_reckoning_pattern act3_reckoning_heading act3_reckoning_burn_stale", "act3_reckoning_cut", "act3_lethal_lena_clock"],
  ["vess", "vess_signal", "vess_boarding", "act3_spine_next"] // SUN-DIET-VESS-MERGE-01: vess_cost merged into vess_signal
]) {
  const notDead = () => !state.dead.includes(who);
  requireLivingCast(ids, [], next, { enter: notDead, render: notDead });
  requireLivingCast(recovery, [], next, { enter: notDead, render: () => isAlive(who) });
}
for (const who of ["elias", "mira", "sela"]) {
  const targetNotDead = () => !state.dead.includes("tomas");
  requireLivingCast(`act2_tether_hand_${who}`, [who], "act2_tether_dock", { enter: targetNotDead, render: targetNotDead });
}
for (const [id, who] of [["act3_reckoning_burn_verified", "mira"], ["act3_reckoning_delay", "tomas"]]) {
  const targetNotDead = () => !state.dead.includes("jiro");
  requireLivingCast(id, [who], "act3_reckoning_cut", { enter: targetNotDead, render: targetNotDead });
}

function livingCastPresent(id, phase = "render") {
  const contract = livingCastContracts[id];
  return !contract || (contract.cast.every(isAlive) && (!contract[phase] || contract[phase]()));
}
function livingCastExit(id) {
  const next = livingCastContracts[id].next;
  return typeof next === "function" ? next() : next;
}
for (const [id, contract] of Object.entries(livingCastContracts)) {
  const scene = scenes[id];
  if (!scene) throw new Error(`Unknown living-cast scene: ${id}`);
  livingCastOriginals.set(scene, Object.getOwnPropertyDescriptors(scene));
  const entry = scene.onEnter;
  scene.onEnter = function(opts) {
    if (!contract.preserveEntry && !livingCastPresent(id, "enter")) return livingCastExit(id);
    return entry ? entry.call(this, opts) : undefined;
  };
  if (contract.entryOnly) continue;
  for (const field of ["text", "choices"]) {
    const original = Object.getOwnPropertyDescriptor(scene, field);
    const fallback = () => field === "text" ? ABSENT_CAST_TEXT : [{ text: "Continue.", next: livingCastExit(id) }];
    if (typeof original.value === "function") {
      Object.defineProperty(scene, field, {
        enumerable: true, configurable: true, writable: true,
        value: function() {
          return livingCastPresent(id) ? original.value.call(this) : fallback();
        }
      });
      continue;
    }
    Object.defineProperty(scene, field, {
      enumerable: true, configurable: true,
      get() {
        if (!livingCastPresent(id)) return fallback();
        return original.get ? original.get.call(this) : original.value;
      }
    });
  }
}
