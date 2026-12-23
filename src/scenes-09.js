// Sunsplitter — scenes-09.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: arc_living_3 + living_4 + vault_sacrifice
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  arc_living_3: {
    get text() {
      // Reactive crew conflict — branches on prior behavior
      let t = `The conflict does not wait for a meeting.\n\n`;
      const hard = state.flags.leadership === "hard";
      const seized = state.flags.stores === "seize";
      const vented = state.flags.crisis === "vent";
      const futurePri = state.flags.vault_priority === "future";

      if (isAlive("tomas") && (hard || seized || futurePri)) {
        t += `Tomas blocks the corridor outside the common area. Not with a weapon. With a refusal.\n\n`;
        if (hard) t += `"Your hard rules are turning the living into inventory. I will not help enforce the next cut."\n\n`;
        else if (seized) t += `"You seized food to teach a lesson. The lesson landed. So did the line between us."\n\n`;
        else t += `"You said the future justifies the cost. I am done pretending that sentence is neutral."\n\n`;
        if (vented) t += `He does not mention the bulkhead. He does not have to. Everyone still feels the missing air.\n\n`;
        t += `Elias, if he is present, waits to see whether you treat this as mutiny or information.`;
      } else if (isAlive("amara") && hasMark("amara", "plants_matter") && state.flags.hydro === "minimal") {
        t += `Amara has shut down a recycler branch without authorization to keep one tray alive.\n\n`;
        t += `"You told me living things matter. Then you starved them. I chose the tray. Write me up or live with it."\n\n`;
        t += `The ship remembers what you promised when it was still cheap.`;
      } else if (isAlive("lena") && state.flags.lena_authority === false) {
        t += `Lena has treated a wound with stock you did not approve. She does not apologize.\n\n`;
        t += `"I will not wait for signatures while someone bleeds. You wanted control. This is what control costs in trust."\n\n`;
      } else {
        const miraPresent = isAlive("mira");
        const eliasPresent = isAlive("elias");
        if (miraPresent && eliasPresent) {
          t += `Mira and Elias argue in the open about a parts allocation. The crew stops working to listen.\n\n`;
        } else if (miraPresent) {
          t += `Mira argues in the open about a parts allocation. The crew stops working to listen.\n\n`;
        } else if (eliasPresent) {
          t += `Elias argues in the open about a parts allocation. The crew stops working to listen.\n\n`;
        } else {
          t += `A parts allocation dispute breaks into the open. The crew stops working to listen.\n\n`;
        }
        t += `This is what soft fractures look like before they become factions.`;
      }
      if (state.flags.past === "owned" && isAlive("elias")) {
        t += `\n\nElias's eyes flick to you once. The past you owned in front of him is still on the table between the words.`;
      }
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: Lena's branch ends on "\n\n"
    },
    get choices() {
      const routes = [
        { text: "Back down a step. Give ground on what started this.", next: "arc_living_4", effects: { cohesion: 6, integrity: -2, supplies: -2 }, lean: { living: 2 }, affinity: { tomas: 8, lena: 4 }, trust: { tomas: 10 }, mark: { conflict: "backed" } },
        { text: "Hold the line. The orders stand as given.", next: "arc_living_4", effects: { cohesion: -8, integrity: 3 }, lean: { future: 2 }, affinity: { elias: 8, tomas: -8 }, trust: { elias: 8, tomas: -12 }, mark: { conflict: "held" } }
      ];
      const enabled = routes.some(choice =>
        (!choice.requires || meetsRequirements(choice.requires)) &&
        (!choice.effects || canAffordEffects(choice.effects))
      );
      if (!enabled) {
        routes.push({ text: "Walk past. Do not answer the corridor.", next: "arc_living_4" });
      }
      return routes;
    }
  },

  arc_living_4: {
    get text() {
      let t = `Power, food, and hull come due on the same board.\n\n`;
      t += `You can stabilize the ring for another stretch by burning supply margin. You can protect the margin and accept colder corridors.\n\n`;
      if (hasMark("conflict", "held") && isAlive("tomas")) {
        t += `Tomas is present and silent. Holding the line earlier has a cost in how he looks at the options.\n\n`;
      }
      if (hasMark("conflict", "backed") && isAlive("elias")) {
        t += `Elias: "Every time you bend, the next refusal gets cheaper."\n\n`;
      }
      if (state.flags.cascade_truth === "open") {
        t += `Someone has written a yellow circle on the status board. It is not Sela's hand.\n\n`;
      }
      t += `There is no clean package. Only which shortage you schedule first.`;
      return t;
    },
    get choices() {
      const routes = [
        { text: "Burn supplies to keep the ring warm and lit.", next: "vault_sacrifice", effects: { supplies: -8, cohesion: 5, integrity: 3 }, lean: { living: 3 }, affinity: { amara: 4, lena: 4 }, requires: { supplies: { min: 10 } }, reply: [`The ring stays warm and lit.`, { who: "amara", text: `Amara marks the cost on the yield sheet in red, and under it, in pencil: worth it.` }, { who: "lena", text: `Lena stops logging cold injuries for the week.` }] },
        { text: "Protect the margin. Accept colder habitation.", next: "vault_sacrifice", effects: { supplies: 3, cohesion: -6, integrity: 2 }, lean: { future: 2 }, affinity: { elias: 5, jiro: 3 }, reply: [`The ring goes colder by a degree a day until it stops. People start sleeping in their jackets, and then stop mentioning it.`, { who: "elias", text: `"Correct," Elias says, and checks the margin figure twice, as if the number might be warmer than the corridor.` }] }
      ];
      const enabled = routes.some(choice =>
        (!choice.requires || meetsRequirements(choice.requires)) &&
        (!choice.effects || canAffordEffects(choice.effects))
      );
      if (!enabled) {
        routes.push({ text: "Leave the board as it stands.", next: "vault_sacrifice", reply: [`The board stays as it stands. The shortages schedule themselves.`] });
      }
      return routes;
    }
  },
  vault_sacrifice: {
    get image() {
      const hat = state.flags.vault_sacrifice;
      if (hat === "living") return "images/vault_reveal.jpg";
      if (hat === "future" || hat === "split") return "images/vault_sacrifice.jpg";
    },
    get text() {
      const hat = state.flags.vault_sacrifice;
      if (hat === "living") {
        return `The habitation ring holds. Vault viability will not recover the points this divert spent. The board still shows the package. The air does not.`;
      }
      if (hat === "future") {
        return `The restart package holds. Habitation takes the dark. The cylinders keep their count. The corridors will not forget which grid won.`;
      }
      if (hat === "split") {
        return `Neither grid took a full divert. Both degrade from here. The vault face shows two wounded numbers and no third option.`;
      }
      const pri = state.flags.vault_priority || "both";
      let t = `A power fault hits the vault and habitation ring at the same time.\n\n${isAlive("mira") ? `Mira can stabilize only one grid fully.` : ""} The other will take irreversible damage. The embryo count will not recover from a living choice; the living will not recover from a full vault divert.\n\n`;
      // SUN-FLAG-PAYOFFS-01: the lower ceiling accepted at arc_future_2 (embryo_ceiling) is still on the board.
      if (state.flags.embryo_ceiling === "lowered") t += `The vault comes into this fault already bleeding: the lower ceiling you accepted is still on the board, and anything the vault loses now comes off it.\n\n`;
      if (pri === "future") {
        t += `You already said the future is what matters. ${isAlive("elias") ? `Elias watches to see if you meant it.` : ""}\n\n`;
      } else if (pri === "living") {
        t += `You already said the living come first. The vault panel is still cycling viability percentages in the corner of your vision.\n\n`;
      } else {
        t += `You tried to protect both. The ship is no longer offering that luxury.\n\n`;
      }
      if (isAlive("elias")) t += `Elias: "${state.flags.elias_power === "high" ? "I have kept this ship quiet so that there would be something left to deliver. " : ""}If the vault dies, every death so far bought nothing. Feed the future."\n\n`;
      if (isAlive("jiro")) t += `Jiro: "The trajectory was always for the package. We were the escort."\n\n`;
      if (isAlive("lena")) t += `Lena: "${{
        vent: "You have already given me one section with nobody left in it to treat.",
        cut: "You took people out from behind a wall. They are standing in this room.",
        self: "You burned your lungs for people who are standing in this room."
      }[state.flags.crisis] || "I can treat the people in this room."} I cannot treat a percentage on a screen."\n\n`;
      if (isAlive("tomas")) t += `Tomas: "Whatever you choose, someone will carry it. Choose knowing that."\n\n`;
      if (isAlive("amara")) t += `Amara: "${{
        minimal: "One row, love. That's what you left me, and it's still green.",
        rebuild: "There's not much of it, love, and it's ugly, and it's green."
      }[state.flags.hydro] || "The trays are still green."} That's not a percentage. That's breath."\n\n`;
      if (isAlive("sela")) t += `Sela says nothing. Her latest yellow circle is taped above the vault hatch.\n\n`;
      if (isAlive("mira")) t += `Mira waits on the switch. "${{
        cut: "I have already dimmed what we could spare. ",
        burn: "There are no capacitors to spend this time. ",
        risk: "There is no third option this time. I looked. "
      }[state.flags.power] || ""}I need an order."`;
      return t;
    },
    get choices() {
      const hat = state.flags.vault_sacrifice;
      if (hat === "living" || hat === "future" || hat === "split") {
        return [{ text: "Continue.", next: "intimacy_window" }];
      }
      const routes = [
        { text: "Divert everything to the vault. Protect the embryos and the restart package.", next: "vault_sacrifice", effects: { integrity: -10, cohesion: -12, supplies: -6 }, flag: { vault_sacrifice: "future" }, lean: { future: 10 }, affinity: { elias: 12, jiro: 10, lena: -10, tomas: -12, amara: -8 }, trust: { elias: 15, jiro: 12, lena: -12, tomas: -15 }, requires: { integrity: { min: 15 }, supplies: { min: 8 } } },
        { text: "Divert everything to life support and habitation. Protect the living.", next: "vault_sacrifice", effects: { embryos: -28, integrity: 5, cohesion: 8, supplies: 4 }, flag: { vault_sacrifice: "living" }, lean: { living: 10 }, affinity: { lena: 12, tomas: 12, amara: 10, elias: -12, jiro: -10 }, trust: { lena: 14, tomas: 15, elias: -14, jiro: -12 } }
      ];
      const enabled = routes.some(choice =>
        (!choice.requires || meetsRequirements(choice.requires)) &&
        (!choice.effects || canAffordEffects(choice.effects))
      );
      if (!enabled) {
        routes.push({ text: "No grid can take a full divert. Let both degrade.", next: "vault_sacrifice", effects: { embryos: -12, integrity: -5, cohesion: -4 }, flag: { vault_sacrifice: "split" }, lean: { future: 3, living: 3 }, affinity: { mira: 6 } });
      }
      return routes;
    }
  }
});
