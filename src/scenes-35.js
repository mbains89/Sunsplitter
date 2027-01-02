// Sunsplitter — scenes-35.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: favor_mira + coolant_trade + seal_or_food
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  favor_mira: {
    // SUN-WEAKEST-TEN-01: what the parts were for, and that she had kept them from you.
    text: `You ask Mira if there are any parts that she hasn't told you about. She goes on reading the board for a bit too long.\n\nMira: There's a locked cage on Deck 2. It's all spares. The label on it says FIRST YEAR ON THE GROUND.\n\nMira: I found it in the first week, and I didn't put it on the list. I was waiting to see if you'd ask what it was for, or only how much there was.\n\nMira: If I open it, we get mended, and whoever lands has nothing to mend with. I won't put it down as work. It'd be a favor, and I'll do it once. Do you want it open?`,
    choices: [
      { text: "Open it. You'll owe her one.", next: "prom_make_mira", effects: { supplies: 8, integrity: 3 }, flag: { mira_favor: true }, trust: { mira: 4 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `She's back in ten minutes with her arms full. "That was the first year on the ground," says Mira. She puts it down on the deck, and she starts at the top of the board.` }] },
      { text: "Leave it shut. Somebody will need it.", flag: { said_favor: "withdrawn" }, next: "prom_make_mira", trust: { mira: 8 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"That's the first time that anybody has put one back," says Mira. She writes the cage on the list after all, with a line through it.` }] }
    ],
    onEnter: () => {
      if (!isAlive("mira")) return "pursuit_window";
      state.favors.mira = true;
    }
  },

  // SUN-EARLY-ALARMS-01: the tank asks whose arm. Mira wants it for the pump under Amara and Sela; Lena wants it to operate
  //   on somebody, and it's Mira. Costs, gates and flags.coolant as they were.
  // PRE: after power_crisis; may precede or follow private_stores, before Deck 4
  // WRITES: existing coolant flag, costs and lean only; return checks stores/coolant
  // DEATH: none | DEAD SPEECH/APPEARANCE: living guards on Mira, Lena, Amara and Sela
  // IMAGE: images/coolant_trade.jpg, the tank; people-free, so nobody's death moves it.
  coolant_trade: {
    onEnter: () => { if (state.flags.coolant) return "seal_or_food"; },
    get text() {
      const f = state.flags, mira = isAlive("mira"), lena = isAlive("lena");
      const below = ["amara", "sela"].filter(isAlive).map(who => ({ amara: "Amara", sela: "Sela" })[who]);
      let t = mira && lena ? `Mira and Lena are arguing over the last tank of coolant${{
        cut: `, by hand lamp, because you had the lights cut`,
        burn: `. Behind them is the empty rack where the drive capacitors used to be`,
        risk: `. Behind them the cross-tie is running hot, and it could use the tank as well`
      }[f.power] || ``}.` : `There's one tank of coolant left, and two places it could go.`;
      if (mira) t += `\n\nMira: The pump that cools the drive and the lower ring is overheating. This buys it three weeks. Without it I can't promise you tonight.${below.length ? ` ${below.join(" and ")} ${below.length > 1 ? "work" : "works"} down there.` : ``}`;
      else t += `\n\nThe pump that cools the drive and the lower ring is overheating.`;
      if (lena) t += `\n\nLena: ${{ true: "You gave me medical without question. This is the question. ", false: "You approve the big things, so approve this. " }[f.lena_authority] || ``}I need a cold table${mira ? `, for an hour, for one patient. Warm, I get four minutes, and she feels all of them.` : `, and then I can still operate.`}`;
      if (mira && lena) t += `\n\nMira pushes up her sleeve. There's wire under the skin, and two of her fingers have stopped working.\n\nMira: It isn't relevant to the pump. Who gets the tank?`;
      return t;
    },
    get choices() {
      const patient = isAlive("mira") && isAlive("lena");
      return [
        {
          text: patient ? "Give it to the pump. Lena has to hurry with Mira's arm." : "Give it to the pump.",
          next: "seal_or_food",
          effects: { integrity: 8, supplies: -2, cohesion: -3 },
          flag: { coolant: "loop" },
          reply: patient ? [`You hold Mira's arm down. She reads the temperature of the pump out loud the whole time. She only stops once.`, `"She'll get the use of them back," says Lena. "It won't be this month."`]
            : [`The pump has the tank inside the hour. The shaking in the deck goes down to something that you can sleep through.`],
          lean: { future: 1 },
          requires: { trust: { mira: 30 } },
          alive: "mira"
        },
        {
          text: patient ? "Give it to Lena, for Mira's arm. The pump goes without." : "Give it to Lena. Keep the table cold.",
          next: "seal_or_food",
          effects: { cohesion: 4, integrity: -4, supplies: -2 },
          flag: { coolant: "medical" },
          reply: patient ? [`It takes an hour, and Lena doesn't hurry any of it. "Ten fingers," she says. "Move them."`, `Mira moves them. Then she goes back to the pump. It's hotter than it was when she left.`]
            : [`Lena seals the sterile field, and she labels it in her own hand. "I can still operate," she says. "Nobody's to cut themselves just to check."`],
          lean: { living: 1 },
          requires: { trust: { lena: 30 } },
          alive: "lena"
        },
        {
          text: patient ? "Give them half each." : "Half each.",
          next: "seal_or_food",
          effects: { integrity: 2, cohesion: 1, supplies: -3 },
          flag: { coolant: "split" },
          reply: patient ? [`Lena does it in twenty minutes. "She keeps them," she says. "I'd have liked the hour."`, `"Half a tank is a week," says Mira. "Then I'll ask you again, and there won't be a tank."`]
            : [`The pump gets a week out of its half. The table stays cold for about as long.`]
        },
        ...talkOffer("coolant")
      ];
    },
    image: "images/coolant_trade.jpg"
  },

  // SUN-EARLY-ALARMS-01: the drum asks which of two people may stop. Elias sleeps against the bad seal, and Amara gives her
  //   food away. In the first telling you find both of them out; in the second each of them tells you about the other.
  // PRE: both existing stores/coolant decisions completed; if coolant came first, return for stores before this
  // WRITES: existing feedstock/ship_memory choices only | DEATH: none
  // DEAD SPEECH/APPEARANCE: living guards on Elias, Amara and Sela
  // IMAGE: images/elias_amara_seal.jpg, or images/corridor_variant_3.jpg when either is gone
  seal_or_food: {
    onEnter: () => { if (!state.flags.stores && !eventOrderDrawn("act1")) return "private_stores"; },
    get text() {
      const told = toldOtherwise("seal_or_food"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
      const f = state.flags;
      let t = `There's one drum of feedstock left. It could be a patch for the Deck 4 seal, and hold for months, or ten days of paste.`;
      t += {
        seize: ` The food you had Elias take has been counted in already.`,
        ignore: ` Everybody is thinking about the private tins.`,
        vote: ` Somebody asks whether this one goes to a vote as well. It doesn't.`
      }[f.stores] || ``;
      if (isAlive("elias")) t += `\n\nElias: The board says that seal's fine. There's a blanket on the deck by it. That's mine. If it goes, I'll shut the next door.\n\nHe'd be on the wrong side of it.`;
      if (isAlive("amara")) t += `\n\nIn the galley Amara's bowl is clean, and ${isAlive("sela") ? "Sela has two" : "it has been clean all week"}. Amara has to hold on to the table to get up.\n\nAmara: I ate earlier, love. ${{
        full: `The trays won't be long.`,
        minimal: `And I've my one row.`,
        rebuild: `The little garden's coming on.`
      }[f.hydro] || `I'm never hungry.`}`;
      t += isAlive("elias") && isAlive("amara") ? `\n\nThere's enough in the drum to help one of them. Which?` : `\n\nIt'll only do one of the two. Which one?`;
      return t;
    },
    get choices() {
      return [
        {
          text: isAlive("elias") ? "Make the patch." : "Make the patch. The seal gets mended properly.",
          next: "time_pass",
          effects: { integrity: 7, supplies: -6, cohesion: -2 },
          flag: { feedstock: "seal", ship_memory: "proper_seal" },
          lean: { future: 1 },
          requires: { integrity: { min: 20 } },
          remember: "You spent the feedstock on a proper Deck 4 seal. The ship will hold that line — or fail louder if something else gives.",
          reply: [{ who: "elias", text: `Elias puts his hand on the new patch, and he keeps it there for a while. Then he folds up his blanket.` }, { who: "amara", text: `Amara goes on telling everybody that she ate earlier.` }]
        },
        {
          text: "Make the food.",
          next: "time_pass",
          effects: { supplies: 9, integrity: -5, cohesion: 3 },
          flag: { feedstock: "food", ship_memory: "open_wound" },
          lean: { living: 1 },
          alive: "amara",
          remember: "You left Deck 4's seal to chance for food. The open wound stays on the schematic.",
          reply: [{ who: "amara", text: `Amara eats a whole bowl, sitting down, with everybody pretending not to watch her.${isAlive("elias") ? ` Elias finishes his, and takes his blanket back to Deck 4.` : ``}` }]
        },
        {
          text: "Make half of each. It'll be a thin patch.",
          next: "time_pass",
          effects: { integrity: 2, supplies: 2, cohesion: -1 },
          flag: { feedstock: "thin", ship_memory: "jury_rig" },
          remember: "Deck 4 is a jury-rig. It will ask to be paid later.",
          reply: [{ who: "elias", text: `The patch is thin enough to see a lamp through. Elias still sleeps on Deck 4, every other night.` }, { who: "amara", text: `Amara has half a bowl. She gives half of that away.` }]
        }
      ];
    },
    image: "images/elias_amara_seal.jpg"
  },

});
