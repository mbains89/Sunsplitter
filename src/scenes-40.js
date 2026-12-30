// Sunsplitter — scenes-40.js
// 0.28.1c size hygiene. Pure mechanical. early: priority through crew_walk
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  priority_repairs: {
    get text() {
      let t = isAlive("mira") && isAlive("amara") ? `You put Mira and Amara on the hull and the life support. Neither of them had ever mended a hull. By the second night they've stopped telling each other so.\n\n` : ``;
      if (isAlive("elias")) t += `Elias comes to look at it. "That'll hold a month," he says. "Then what?"\n\n`;
      if (isAlive("amara")) t += `"Then we've had a month, love," says Amara. "Hold the torch."\n\n${isAlive("elias") ? `He holds it for four hours.\n\n` : ``}`;
      return t + `The nav station stays dark. Jiro cleared the hatch with the rest of you, and nobody has heard from him since the breach.`;
    },
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics", effects: { integrity: 2 } },
      { text: "Walk the ship first. See how the crew is holding.", next: "crew_walk", effects: { cohesion: 2 } }
    ]
  },
  priority_ration: {
    get text() {
      let t = `You read out the rations yourself, standing up. It's half portions, and the water is measured, and nobody keeps anything back.`;
      if (isAlive("lena")) t += `\n\n"Good," says Lena. "And if anybody goes without to be noble, I want the name. That isn't kindness. That's a second patient."`;
      if (isAlive("sela")) t += `\n\n"This does not taste of anything," says Sela. She tries it again, to be fair to it.${isAlive("amara") ? ` "It's not meant to, love," says Amara. "It's when it does that you want to tell me."` : ` Nobody argues.`}`;
      return t + `\n\nAt supper you're served last. ${isAlive("elias") ? `Elias looks into your bowl, and he doesn't hide it. ` : `Everybody looks into your bowl. `}It's half full, like the others. After that, people start to eat.`;
    },
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics", effects: { supplies: 2 } },
      { text: "Walk the ship first. See how the crew is holding.", next: "crew_walk", effects: { cohesion: 1 } }
    ]
  },
  priority_planet: {
    get text() { return `You ask for anywhere at all. Everything on the ship that can still look gets pointed outward, and for nine hours people find reasons to walk past the navigation board.

${isAlive("mira") ? `"I have one," says Mira. She has printed it, so that it'll be harder to argue with. "It's a planet, and it hasn't got a star. It came loose from wherever it was made, and it's been going along in the dark by itself ever since. It says 'possible subsurface ocean.' It doesn't say how possible. It's fourteen months at current thrust, if I ever get you any."` : ""}

${isAlive("elias") ? `Elias thinks about it. "I've had worse postings," he says.${isAlive("mira") ? ` "Name one," says Mira. He thinks about it for the rest of the meeting.` : ` "Not many."`}` : ""}

${isAlive("lena") ? `"Fourteen months," says Lena. "That's a prognosis. I can work with a prognosis."` : ""}

${isAlive("sela") ? `"It has no sun," says Sela. She looks at the yellow paint on her thumb. "Then it is as well that somebody is bringing one."

` : ""}There's nobody in the chair at the navigation board. It's still turned the way that its owner left it.`; },
    choices: [
      { text: "Set course. We go there or we die trying.", next: "commit_planet", effects: { cohesion: 7 }, flag: { planet: "committed" } },
      { text: "Not yet. Stabilize the ship first.", next: "hydroponics", effects: { cohesion: -3 }, flag: { planet: "deferred" } }
    ]
  },
  commit_planet: {
    get text() { return `You say it out loud, and it gets written down${isAlive("mira") ? `, in the place on Mira's clipboard where there wasn't anything` : ""}. It's only a catalog number. It has fourteen figures in it.

The Sunsplitter comes round so slowly that nobody feels it. You can see it in the cups. The tea leans over to one side, and stays there for a minute, and then it's level again.

Nobody cheers. But somebody sets the table, all of it, with a fork at every place, and for a few hours nobody has an argument.`; },
    choices: [
      { text: "Check the hydroponics bay. Food is the next crisis.", next: "hydroponics" },
      { text: "Walk the ship. Nobody is arguing, and it won't last.", next: "crew_walk", effects: { cohesion: 2 } }
    ]
  },
  hydroponics: {
    // SUN-EARLY-ALARMS-01: the plants ask you to choose which ones, in front of the person who planted them.
    get text() {
      if (!isAlive("amara")) return `The hydroponics bay is half dead. The lamps went when the power did.`;
      return `The hydroponics bay is half dead. The lamps went when the power did.

Amara Vale is going along the rows with a torch. She has the key to a house in Lagos on a cord round her neck, and it swings when she leans over to look.

"I can light the whole bay again, but it comes off life support," she says. "Or I can light the one row, and it's paste for longer. This place was built to feed hundreds. There's six of us, and I've already caught two of you in here just standing."

She holds the torch out to you.

"If it's the one row, you're to pick it. I planted these. I'll turn off the rest for you, love, but I won't choose."`;
    },
    choices: [
      { text: "Light the whole bay. Real food, and something living.", next: "crew_walk", effects: { supplies: 9, integrity: -7, cohesion: 5 }, flag: { hydro: "full" }, lean: { living: 2 }, affinity: { amara: 8 }, trust: { amara: 6 }, reply: [{ who: "amara", text: `The array comes up blue-white and humming. Amara stands in it a moment with her eyes closed, then catches you watching. "You saw nothing. And it wasn't free. The lights in the ring will tell you the price by morning."` }] },
      { text: "Take the torch, and pick one row.", next: "crew_walk", effects: { supplies: -4, integrity: 4, cohesion: -3 }, flag: { hydro: "minimal" }, lean: { future: 1 }, affinity: { amara: -4 }, trust: { amara: -3 }, reply: [{ who: "amara", text: `You put the light on the nearest row. It's beans. Amara goes round and turns off all the others, and she stops for a moment at each one. "I'll keep that row alive out of spite," she says. "A month into paste you'll come and look at it. Everyone will."` }] },
      { text: "Strip the dead racks, and build her something smaller.", next: "crew_walk", effects: { supplies: 3, integrity: -2, cohesion: 2 }, flag: { hydro: "rebuild" }, affinity: { amara: 4 }, reply: [{ who: "amara", text: `By next shift the dead racks are in pieces on the deck and Amara has grease to the elbow. "Smaller and smarter," she says. "Like the rest of us. Pass me that coupling, love. You may as well be useful."` }] }
    ]
  },
  crew_walk: {
    // SUN-SECOND-RUN-01: the walk shows what the first orders did (priority, hydro, vault_priority). Text only.
    // SUN-FLAT-SCREENS-01: the same five places and facts, walked through instead of listed.
    get text() {
      const told = toldOtherwise("crew_walk"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-04
      if (told) return told;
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
        { text: "Stop by Sela. She's at the bulkhead again.", next: "quiet_sela", effects: { cohesion: 2 }, affinity: { sela: 12 }, alive: "sela" },
        { text: "Wake Mira gently. The drive fault is still open.", next: "quiet_mira", effects: { cohesion: 1 }, affinity: { mira: 10 }, alive: "mira" },
        { text: "Sit with Tomas without asking for anything.", next: "quiet_tomas", effects: { cohesion: 3 }, affinity: { tomas: 10 }, alive: "tomas" },
        { text: "Find Amara among the trays.", next: "quiet_amara", effects: { cohesion: 2 }, affinity: { amara: 10 }, alive: "amara" }
      ];
      if (isAlive("tomas") && isAlive("jiro") && !state.flags.tomas_scapegoated && !state.flags.pair_grudge) {
        opts.push({ text: "Step into the trunk. Tomas and Jiro are already in each other's way.", next: "pair_grudge_settle", aliveAll: ["tomas", "jiro"] });
      }
      opts.push(
        { text: "Share a quiet hour with Elias. No orders.", next: "bond_elias", effects: { cohesion: 1 }, alive: "elias", tag: "bond" },
        { text: "Play cards with Tomas for very small stakes, if he'll have you.", next: "bond_tomas", effects: { cohesion: 1 }, alive: "tomas", tag: "bond" },
        { text: "Sit up with Jiro at the star tracker, and check each other's figures.", next: "bond_jiro", effects: { cohesion: 1 }, alive: "jiro", tag: "bond" },
        { text: "Walk the empty berths before you take any more orders.", next: "empty_berths", effects: { cohesion: 1 } },
        { text: "Skip the quiet. Elias is already waiting.", alive: "elias", next: "lead_prompt", effects: { cohesion: -1 } }
      );
      return opts;
    }
  },

});
