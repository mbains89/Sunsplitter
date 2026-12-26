// Sunsplitter — scenes-35.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: favor_mira + coolant_trade + seal_or_food
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  favor_mira: {
    text: `Mira goes on reading the board while you ask her.\n\n"There's a cage of spare parts on Deck 2," she says. "It belongs to a department that nobody ever got round to filling. It's locked, and I have the code. That isn't a work order. That's a favor."\n\nShe looks at you, to see whether you know the difference.\n\n"I'll do it once," says Mira. "The next time that you need a miracle, I'll show you the list of parts."`,
    choices: [
      { text: "Take the parts. You'll owe her one.", next: "prom_make_mira", effects: { supplies: 8, integrity: 3 }, flag: { mira_favor: true }, trust: { mira: 4 }, affinity: { mira: 6 } },
      { text: "Tell her to forget it. It isn't worth a favor.", flag: { said_favor: "withdrawn" }, next: "prom_make_mira", trust: { mira: 8 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"That's the first time that anybody has put one back," says Mira.` }] }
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
  // IMAGE: authored corridor_variant.jpg (shows Amara + Jiro); engine always renders the empty
  //   corridor_variant_3.jpg for coolant_trade / seal_or_food (Jiro not yet aboard); no art work
  coolant_trade: {
    onEnter: () => { if (state.flags.coolant) return "seal_or_food"; },
    get text() {
      const f = state.flags, mira = isAlive("mira"), lena = isAlive("lena");
      const below = ["amara", "sela"].filter(isAlive).map(who => ({ amara: "Amara", sela: "Sela" })[who]);
      let t = mira && lena ? `Mira and Lena are arguing over the last tank of coolant${{
        cut: `, by hand lamp, because you had the lights in this corridor cut`,
        burn: `. The rack behind them, where the drive capacitors used to be, is empty, and neither of them has mentioned it`,
        risk: `. Behind them the cross-tie is running hot, and it could use the tank as well`
      }[f.power] || ``}.` : `There's one tank of coolant left, and two places it could go.`;
      if (mira) t += `\n\n"The pump for the lower ring is overheating," says Mira. "With this I can promise you three weeks. Without it I can't promise you tonight.${below.length ? ` ${below.join(" and ")} ${below.length > 1 ? "work" : "works"} down there.` : ``}"`;
      else t += `\n\nThe pump for the lower ring is overheating.`;
      if (lena) t += `\n\n"${{ true: "You gave me medical without question. This is the question. ", false: "You approve the big things, so approve this. " }[f.lena_authority] || ``}I need one cold table, ${mira ? `for one patient," says Lena. "Cold, I can take an hour over it. Warm, I get four minutes, and she feels all of them. Ask her to show you her arm."` : `and then I can still operate," says Lena.`}`;
      if (mira && lena) t += `\n\nMira pushes up her sleeve. There's a piece of wire under the skin above her wrist. It has been there since the breach. Two of her fingers have stopped working.\n\n"It isn't relevant to the pump," she says.`;
      return t;
    },
    get choices() {
      const patient = isAlive("mira") && isAlive("lena");
      return [
        {
          text: patient ? "Give it to the pump. You'll hold Mira's arm still." : "Give it to the pump.",
          next: "seal_or_food",
          effects: { integrity: 8, supplies: -2, cohesion: -3 },
          flag: { coolant: "loop" },
          reply: patient ? [`You hold Mira's arm flat on the bench. She reads the temperature of the pump out loud the whole time, and it goes down. She only stops reading once.`, `"She'll get the use of them back," says Lena, and ties off the thread. "It won't be this month." She has to undo your hand from Mira's arm, one finger at a time.`]
            : [`The pump has the tank inside the hour. The shaking in the deck goes down to something that you can sleep through.`],
          lean: { future: 1 },
          requires: { trust: { mira: 30 } },
          alive: "mira"
        },
        {
          text: patient ? "Give it to Lena. Mira gets the hour." : "Give it to Lena. Keep the table cold.",
          next: "seal_or_food",
          effects: { cohesion: 4, integrity: -4, supplies: -2 },
          flag: { coolant: "medical" },
          reply: patient ? [`It takes an hour, and Lena doesn't hurry any of it. She drops the wire in a dish. "Ten fingers," she says. "Move them."`, `Mira moves them. Then she goes back to the pump with her arm strapped up, and she writes down the temperature. It's higher than it was when she left.`]
            : [`Lena seals the sterile field, and she labels it in her own hand. "I can still operate," she says. "Try not to make me prove it."`],
          lean: { living: 1 },
          requires: { trust: { lena: 30 } },
          alive: "lena"
        },
        {
          text: patient ? "Half each. Lena will have to be quick." : "Half each.",
          next: "seal_or_food",
          effects: { integrity: 2, cohesion: 1, supplies: -3 },
          flag: { coolant: "split" },
          reply: patient ? [`Lena does it in twenty minutes, and the table is warm by the end of it. "She keeps them," she says. "I'd have liked the hour."`, `"Half a tank is a week," says Mira, with her good hand on the pump. "In a week I'll come and ask you again, and there won't be a tank."`]
            : [`The pump gets a week out of its half. The table stays cold for about as long.`]
        }
      ];
    },
    image: "images/corridor_variant.jpg"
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
      let t = `There's one drum of feedstock left. It could be a patch, and the patch would hold the Deck 4 seal for months. Or it could be paste, and that would feed everybody for another ten days.`;
      if (isAlive("elias")) t += `\n\nYou go down to look at the seal, and there's a blanket on the deck, up against the door. It's Elias's. "The board says it's fine," he says. "I sleep here. If it goes, I'll hear it, and I'll shut the next one." The next door is the one that you came in by. He'd be on the wrong side of it.`;
      if (isAlive("amara")) t += `\n\nYou go up to look at the food. Amara's bowl is clean, and ${isAlive("sela") ? "Sela has two" : "it has been clean all week"}. "I ate earlier, love," says Amara. ${{
        full: `"The trays won't be long now."`,
        minimal: `"And I've my one row to look at."`,
        rebuild: `"And the little garden's coming on."`
      }[f.hydro] || `"I'm never hungry in the evenings."`} She has to hold on to the table to get up.`;
      t += `\n\n${{
        seize: `The food you had Elias take has been counted in already. `,
        ignore: `Nobody mentions the private tins, and everybody is thinking about them. `,
        vote: `Somebody asks whether this one goes to a vote as well. It doesn't. `
      }[f.stores] || ``}${isAlive("elias") && isAlive("amara") ? `There's enough in the drum for one of them to stop.` : `It'll only do one of the two.`}`;
      return t;
    },
    get choices() {
      return [
        {
          text: isAlive("elias") ? "Make the patch. Elias sleeps in a bed." : "Make the patch. The seal gets mended properly.",
          next: "time_pass",
          effects: { integrity: 7, supplies: -6, cohesion: -2 },
          flag: { feedstock: "seal", ship_memory: "proper_seal" },
          lean: { future: 1 },
          requires: { integrity: { min: 20 } },
          remember: "You spent the feedstock on a proper Deck 4 seal. The ship will hold that line — or fail louder if something else gives.",
          reply: [{ who: "elias", text: `Elias puts his hand on the new patch, and he keeps it there for a while. Then he folds up his blanket.` }, { who: "amara", text: `Amara goes on having eaten earlier.` }]
        },
        {
          text: "Make the paste. Amara eats with everybody else.",
          next: "time_pass",
          effects: { supplies: 9, integrity: -5, cohesion: 3 },
          flag: { feedstock: "food", ship_memory: "open_wound" },
          lean: { living: 1 },
          alive: "amara",
          remember: "You left Deck 4's seal to chance for food. The open wound stays on the schematic.",
          reply: [{ who: "amara", text: `Amara eats a whole bowl, sitting down, with everybody pretending not to watch her.${isAlive("elias") ? ` Elias finishes his, and takes his blanket back to Deck 4.` : ``}` }]
        },
        {
          text: "Make half of each. A thin patch, and thin paste.",
          next: "time_pass",
          effects: { integrity: 2, supplies: 2, cohesion: -1 },
          flag: { feedstock: "thin", ship_memory: "jury_rig" },
          remember: "Deck 4 is a jury-rig. It will ask to be paid later.",
          reply: [{ who: "elias", text: `The patch is thin enough to see a lamp through. Elias still sleeps on Deck 4, every other night.` }, { who: "amara", text: `Amara has half a bowl. She gives half of that away.` }]
        }
      ];
    },
    image: "images/corridor_variant.jpg"
  },

});
