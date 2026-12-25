// Sunsplitter — scenes-40.js
// 0.28.1c size hygiene. Pure mechanical. early: priority through crew_walk
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  priority_repairs: {
    get text() { return `${isAlive("mira") && isAlive("amara") ? `You put Mira and Amara on the hull and life support.` : ""} The nav station stays dark. Jiro cleared the hatch with the rest of you; no one has heard from him since the breach.

They work through the next cycle without sleep. Temporary seals hold. Hull climbs.

${isAlive("elias") ? `Elias watches with narrowed eyes. "That'll hold a month," he says. "Then what?"` : ""}

${isAlive("amara") ? `Amara answers without looking up: "Then we've had a month, love. Hold the torch."` : ""}

${isAlive("mira") ? `Mira gains something like confidence.` : ""} The ship feels marginally less like it is actively trying to kill you.`; },
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics", effects: { integrity: 2 } },
      { text: "Walk the ship first. See how the crew is holding.", next: "crew_walk", effects: { cohesion: 2 } }
    ]
  },
  priority_ration: {
    get text() { return `You announce the rationing schedule yourself.

Half portions. Water measured. No private stores.

${isAlive("mira") ? `Mira accepts it without complaint.` : ""} ${isAlive("elias") ? `Elias looks almost pleased.` : ""} ${isAlive("lena") ? `Lena simply nods — she already knew the math.` : ""}

${isAlive("amara") ? `Amara exchanges a look with no one in particular.` : ""} ${isAlive("sela") ? `Sela asks if the paste is supposed to taste like nothing. No one answers her.` : ""}

Hunger will make them honest soon enough.`; },
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics", effects: { supplies: 2 } },
      { text: "Walk the ship first. See how the crew is holding.", next: "crew_walk", effects: { cohesion: 1 } }
    ]
  },
  priority_planet: {
    get text() { return `You order a full sweep of every remaining sensor and archive.

${isAlive("mira") ? `Hours later Mira returns with a single file.

"There's a candidate. A rogue planet. No star. It says 'possible subsurface ocean.' It doesn't say how possible. Fourteen months at current thrust, if I ever get you any."` : ""}

${isAlive("elias") ? `Elias laughs once, without humor. "I've had worse postings," he says. "Not many."` : ""}

${isAlive("lena") ? `Lena: "Fourteen months is a prognosis. I can work with a prognosis."` : ""}

${isAlive("sela") ? `Sela watches the schematic as if it might become a sun.` : ""} The navigation board is still empty of the man who was supposed to own it.`; },
    choices: [
      { text: "Set course. We go there or we die trying.", next: "commit_planet", effects: { cohesion: 7 }, flag: { planet: "committed" } },
      { text: "Not yet. Stabilize the ship first.", next: "hydroponics", effects: { cohesion: -3 }, flag: { planet: "deferred" } }
    ]
  },
  commit_planet: {
    text: `You give the order.

The Sunsplitter turns, slowly, toward a world that has never known sunlight.

For the first time since the escape, something like purpose settles over the group.

It will not last. But for a few hours, no one argues.`,
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics" },
      { text: "Walk the ship. Let the purpose settle before the next crisis.", next: "crew_walk", effects: { cohesion: 2 } }
    ]
  },
  hydroponics: {
    get text() { return `The hydroponics bay is half-dead.

${isAlive("amara") ? `Amara Vale — the woman with the house key from Lagos on a cord at her throat — stands among the trays with a tablet and quiet fury. This is the first time you have heard her report in full.

"The lamps went when the power did, and half of this went with them. I can light the whole bay again, but it comes off life support. Or I keep one small crop on low, and it's paste for longer."

She turns the key once between her fingers.

"I fed three habitats, before. This bay was built to feed hundreds, and there's six of us, and I've already caught two of you in here just standing. So don't tell me they're only plants, love."` : ""}`; },
    choices: [
      { text: "Full power to hydroponics. Real food and something living.", next: "crew_walk", effects: { supplies: 9, integrity: -7, cohesion: 5 }, flag: { hydro: "full" }, lean: { living: 2 }, affinity: { amara: 8 }, trust: { amara: 6 }, reply: [{ who: "amara", text: `The array comes up blue-white and humming. Amara stands in it a moment with her eyes closed, then catches you watching. "You saw nothing. And it wasn't free. The lights in the ring will tell you the price by morning."` }] },
      { text: "Minimal power only. Protect life support first.", next: "crew_walk", effects: { supplies: -4, integrity: 4, cohesion: -3 }, flag: { hydro: "minimal" }, lean: { future: 1 }, affinity: { amara: -4 }, trust: { amara: -3 }, reply: [{ who: "amara", text: `Amara powers the trays down to a single row. "I'll keep that row alive out of spite," she says. "A month into paste you'll come and look at it. Everyone will."` }] },
      { text: "Strip failed racks for parts. Seed a smaller, efficient system.", next: "crew_walk", effects: { supplies: 3, integrity: -2, cohesion: 2 }, flag: { hydro: "rebuild" }, affinity: { amara: 4 }, reply: [{ who: "amara", text: `By next shift the dead racks are in pieces on the deck and Amara has grease to the elbow. "Smaller and smarter," she says. "Like the rest of us. Pass me that coupling, Commander. You may as well be useful."` }] }
    ]
  },
  crew_walk: {
    // SUN-SECOND-RUN-01: the walk shows what the first orders did (priority, hydro, vault_priority). Text only.
    // SUN-FLAT-SCREENS-01: the same five places and facts, walked through instead of listed.
    get text() {
      if (toldAgain()) return TOLD_AGAIN.crew_walk(); // SUN-SECOND-TELLING-03
      const walk = [`You go round the ship with nothing in your hands. Everybody looks up to see what you've come about.`];
      walk.push({
        ration: `In the berths, somebody has taken down one of your ration notices, folded it very small, and used it to stop a locker from rattling.`,
        planet: `In the berths, somebody has drawn the planet on a locker door. It's a circle with nothing in it. Nobody knows yet what to put.`
      }[state.flags.priority] || `There's a house key on the edge of a locker in the berths. It's a very long way from the house.`);
      if (isAlive("mira")) walk.push(`Mira is asleep at her console${{
        repairs: `, with sealant up to her elbows and one hand on the override`,
        ration: `, between half a portion that she was saving and the manual override`,
        planet: `, on top of a burn calculation that doesn't close, with one hand on the override`
      }[state.flags.priority] || `, with one hand on the override`}. One of the lights on her face is a drive fault that she hasn't told you about.`);
      if (isAlive("amara")) walk.push(`${{
        full: `Amara is in the common area with nutrient salt dried white on both sleeves.`,
        minimal: `Amara is in the common area with a cold cup. She has picked the seat that faces away from hydroponics.`,
        rebuild: `Amara is in the common area with a cold cup, sorting old couplings into sizes.`
      }[state.flags.hydro] || `Amara is in the common area with a cold cup.`} Two of the names on her boarding list haven't answered since the breach, and she looks up whenever the hatch goes.`);
      walk.push(`${{
        living: `The observation blister is warm again, on power that was the vault's until you moved it.`,
        future: `In the observation blister you can see your breath. The vault has the heat.`
      }[state.flags.vault_priority] || `In the observation blister, the daylight panels are putting on a sunrise for rows of empty seats.`} The star tracker is dark.`);
      if (isAlive("tomas") && isAlive("jiro") && !state.flags.pair_grudge && !state.flags.tomas_scapegoated) walk.push(`One of the trunk hatches is open. Tomas and Jiro are inside, mending the same seam. They've got one tool between them, and neither of them is going to ask for it.`);
      if (isAlive("elias")) walk.push(`Elias wants you for something. You've time to stop once before he finds you.`);
      return walk.join("\n\n");
    },
    get choices() {
      const opts = [
        { text: "Stop by Sela. She is at the bulkhead again.", next: "quiet_sela", effects: { cohesion: 2 }, affinity: { sela: 12 }, alive: "sela" },
        { text: "Wake Mira gently. The drive fault is still open.", next: "quiet_mira", effects: { cohesion: 1 }, affinity: { mira: 10 }, alive: "mira" },
        { text: "Sit with Tomas without asking for anything.", next: "quiet_tomas", effects: { cohesion: 3 }, affinity: { tomas: 10 }, alive: "tomas" },
        { text: "Find Amara among the trays.", next: "quiet_amara", effects: { cohesion: 2 }, affinity: { amara: 10 }, alive: "amara" }
      ];
      if (isAlive("tomas") && isAlive("jiro") && !state.flags.tomas_scapegoated && !state.flags.pair_grudge) {
        opts.push({ text: "Step into the trunk. Tomas and Jiro are already in each other's way.", next: "pair_grudge_settle", aliveAll: ["tomas", "jiro"] });
      }
      opts.push(
        { text: "Share a quiet hour with Elias — no orders.", next: "bond_elias", effects: { cohesion: 1 }, alive: "elias", tag: "bond" },
        { text: "Play cards with Tomas for very small stakes, if he'll have you.", next: "bond_tomas", effects: { cohesion: 1 }, alive: "tomas", tag: "bond" },
        { text: "Sit up with Jiro at the star tracker, and check each other's figures.", next: "bond_jiro", effects: { cohesion: 1 }, alive: "jiro", tag: "bond" },
        { text: "Walk the empty berths before you take any more orders.", next: "empty_berths", effects: { cohesion: 1 } },
        { text: "Skip the quiet. Elias is already waiting.", alive: "elias", next: "lead_prompt", effects: { cohesion: -1 } }
      );
      return opts;
    }
  },

});
