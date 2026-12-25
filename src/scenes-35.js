// Sunsplitter — scenes-35.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: favor_mira + coolant_trade + seal_or_food
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  favor_mira: {
    text: `Mira listens to the request without looking up from the board.\n\n"You want me to free sealed maintenance stock that's inventory-locked to a department that doesn't exist on this voyage. That's a favor, not a work order."\n\nShe finally meets your eyes.\n\n"I'll do it once. After that, the next time you need a miracle, the answer is the board."`,
    choices: [
      { text: "Take the favor. Accept that she will remember the debt the other way.", next: "prom_make_mira", effects: { supplies: 8, integrity: 3 }, flag: { mira_favor: true }, trust: { mira: 4 }, affinity: { mira: 6 } },
      { text: "Withdraw the ask. You will not spend her goodwill on parts.", flag: { said_favor: "withdrawn" }, next: "prom_make_mira", trust: { mira: 8 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"That's the first time that anybody has put one back," says Mira.` }] }
    ],
    onEnter: () => {
      if (!isAlive("mira")) return "pursuit_window";
      state.favors.mira = true;
    }
  },

  // PRE: after power_crisis; may precede or follow private_stores, before Deck 4
  // WRITES: existing coolant flag, costs and lean only; return checks stores/coolant
  // DEATH: none | DEAD SPEECH/APPEARANCE: unchanged early roster, before lethal beats
  // IMAGE: authored corridor_variant.jpg (shows Amara + Jiro); engine always renders the empty
  //   corridor_variant_3.jpg for coolant_trade / seal_or_food (Jiro not yet aboard); no art work
  coolant_trade: {
    onEnter: () => { if (state.flags.coolant) return "seal_or_food"; },
    get text() {
      let t = isAlive("mira") && isAlive("lena")
        ? `Mira and Lena are arguing over the same tank of coolant-grade fluid${{
          cut: `, by hand lamp, because you had the lights in this corridor cut`,
          burn: `. The rack behind them, where the drive capacitors used to be, is empty, and neither of them has mentioned it`,
          risk: `. Behind them the cross-tie you asked for runs hotter than the spec allows, and it could use the tank as well`
        }[state.flags.power] || ``}.` : "";

      if (isAlive("mira")) {
        t += `\n\n"I can stabilize the secondary loop for three weeks if I take it," Mira says. She keeps one hand on the secondary-loop trace.\n\n"What's broken is remote authority. The tank buys time; it doesn't restore the contactor. If the cross-feed welds, control goes local. Whoever takes the phase board stays until both traces are flat."`;
      }
      if (isAlive("lena")) {
        t += `\n\nLena does not raise her voice. "${state.flags.lena_authority === true ? "You gave me medical without question. This is the question. She can have her loop, or" : state.flags.lena_authority === false ? "You approve the major things, so approve one. She can have her loop, or" : "Or"} I can keep the last sterile field cold enough that surgery remains possible. Choose which future injury you prefer."`;
      }

      t += `\n\nThe tank is not big enough for both uses.`;
      return t;
    },
    choices: [
      // Edit A: keep only original/shipped requires (trust) so split remains ungated
      {
        text: "Give it to the loop. Keep the ship from shaking apart.",
        next: "seal_or_food",
        effects: { integrity: 8, supplies: -2, cohesion: -3 },
        flag: { coolant: "loop" },
        reply: [{ who: "mira", text: `Mira has the tank on the secondary loop inside the hour. The shaking in the deck plates drops to something you can sleep through.` }, { who: "lena", text: `Lena watches the last cold field go warm and writes the time on her wrist in pen. "For the record," she says. "So I know when we stopped being able to cut."` }],
        lean: { future: 1 },
        requires: { trust: { mira: 30 } },
        alive: "mira"
      },
      {
        text: "Give it to medical. Keep the option to cut and sew.",
        next: "seal_or_food",
        effects: { cohesion: 4, integrity: -4, supplies: -2 },
        flag: { coolant: "medical" },
        reply: [{ who: "lena", text: `Lena seals the sterile field and labels it in her own hand. "Surgery stays possible," she says. "Try not to make me prove it."` }, { who: "mira", text: `Mira tapes a strain gauge to the secondary-loop housing and goes back to work. Every few hours she checks it. Every few hours it reads a little higher.` }],
        lean: { living: 1 },
        requires: { trust: { lena: 30 } },
        alive: "lena"
      },
      {
        text: "Split it. Both systems degrade slower — neither is saved.",
        next: "seal_or_food",
        effects: { integrity: 2, cohesion: 1, supplies: -3 },
        flag: { coolant: "split" },
        reply: [{ who: "mira", text: `"Half each," Mira says. "Loop and field both fail later now. Which goes first is fifty-fifty. I'd rather have a date than a coin toss, Commander. You gave me a coin toss."` }, { who: "lena", text: `Lena rules a nearer expiry date onto the sterile-field label and says nothing at all.` }]
      }
    ],
    image: "images/corridor_variant.jpg"
  },

  // PRE: both existing stores/coolant decisions completed; if coolant came
  // first, return for stores before presenting this unchanged Deck 4 decision
  // WRITES: existing feedstock/ship_memory choices only | DEATH: none
  // DEAD SPEECH/APPEARANCE: unchanged early living roster | IMAGE: unchanged
  seal_or_food: {
    onEnter: () => { if (!state.flags.stores && !eventOrderDrawn("act1")) return "private_stores"; },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.seal_or_food(); // SUN-SECOND-TELLING-01
      let t = `A pressure seal on Deck 4 is failing in slow motion. The same fabrication feedstock can patch it for months — or be rendered into calorie paste that extends ration estimates by ten days.`;

      if (isAlive("elias")) {
        t += `\n\nElias wants the seal. He tests the manual dog.\n\n"What's the threat? The status light that says a bad seal held. Remote is lying. Close upstream once. No retrieval team until pressure is flat."`;
      }
      if (isAlive("amara")) {
        t += `\n\nAmara wants the paste.${{
          full: ` "The trays are coming, love, but not this week. Ten days is the gap. I'm only asking you for the gap."`,
          minimal: ` "You left me one row to feed everyone. If you'll not give me the feedstock either, come down and tell the row."`,
          rebuild: ` "The small system works. It works in about ten days. See if you can spot my difficulty."`
        }[state.flags.hydro] || ``}`;
      }

      t += `\n\nEvery claim on the table is correct. ${{
        seize: `The food you had Elias take is already counted in all of them. `,
        ignore: `Nobody mentions the private tins, and everybody is thinking about them. `,
        vote: `Someone asks whether this one goes to a vote as well. It does not. `
      }[state.flags.stores] || ``}Whatever you choose will stay in the bulkhead. The ship does not forget structural decisions the way people forget arguments.`;
      return t;
    },
    choices: [
      // Edit A: retain original/shipped requires only (first has integrity gate; third ungated)
      {
        text: "Patch the seal properly. A dead crew does not need calories.",
        next: "time_pass",
        effects: { integrity: 7, supplies: -6, cohesion: -2 },
        flag: { feedstock: "seal", ship_memory: "proper_seal" },
        lean: { future: 1 },
        requires: { integrity: { min: 20 } },
        remember: "You spent the feedstock on a proper Deck 4 seal. The ship will hold that line — or fail louder if something else gives."
      },
      {
        text: "Render the paste. People eat every day; the seal might hold.",
        next: "time_pass",
        effects: { supplies: 9, integrity: -5, cohesion: 3 },
        flag: { feedstock: "food", ship_memory: "open_wound" },
        lean: { living: 1 },
        alive: "amara",
        remember: "You left Deck 4's seal to chance for food. The open wound stays on the schematic."
      },
      {
        text: "Jury-rig a thin patch and stretch half-rations. Both problems deferred.",
        next: "time_pass",
        effects: { integrity: 2, supplies: 2, cohesion: -1 },
        flag: { feedstock: "thin", ship_memory: "jury_rig" },
        remember: "Deck 4 is a jury-rig. It will ask to be paid later."
      }
    ],
    image: "images/corridor_variant.jpg"
  },

});
