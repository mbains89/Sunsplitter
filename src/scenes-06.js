// Sunsplitter — scenes-06.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: arc_fork + future_1 + future_2
// Strict scene shape only: text | choices | onEnter | image
function doctrinePackRedirect(pack) {
  const hat = state.flags.mid_arc;
  if (!hat) return;
  if (pack === "future" && hat === "living") return "arc_living_1";
  if (pack === "living" && hat === "future") return "arc_future_1";
}

registerScenes({

  // PRE: vault_voice exit | WRITES: mid_arc, immediate resource cost, lean, affinity; degraded floor preserves L-021
  // DEATH: none | DEAD SPEECH/APPEARANCE: none
  // IMAGE: REUSE observation_reckon.jpg; ART-R2 remains separate
  arc_fork: {
    onEnter: () => {
      if (state.flags.mid_arc === "living") return "arc_living_1";
      if (state.flags.mid_arc === "future") return "arc_future_1";
    },
    get text() {
      // Back from the breaker closet: the two jobs were described on the way there.
      if (state.flags.secret_how) return `You come back to where the spine divides. The two jobs are still there. Neither of them has started without you.`;
      if (toldAgain()) return TOLD_AGAIN.arc_fork(); // SUN-SECOND-TELLING-01
      const shape = ideologyShape();
      let t = `Two kinds of work are waiting. One lives in the numbers — drive, trajectory, the restart package that still draws power in the cold. The other lives in the warm sections — air, food, the people who still argue in the corridors.\n\n`;
      if (shape === "future") t += `You have already leaned toward the future. The ship has noticed.\n\n`;
      else if (shape === "living") t += `You have already leaned toward the living. The ship has noticed.\n\n`;
      else t += `You have not yet forced the ship to choose a single language.\n\n`;
      t += {
        together: `You said this crew would hold together. It cannot all be in both places.`,
        hard: `Your rules will enforce whichever one you pick. They will not pick it.`,
        watch: `Somewhere on this ship two people are already guessing which, and one of them will tell Elias.`
      }[state.flags.leadership] || `You can hold hard rules and still protect the living. You can speak softly and still feed the vault.`;
      t += secretForkText(); // SUN-CREW-SECRET-01
      return t;
    },
    get choices() {
      const routes = [
        { text: "The future work. Strip hull reserve for drive and vault, and spend crew trust to do it.", next: "arc_future_1", effects: { integrity: -3, cohesion: -3 }, flag: { mid_arc: "future" }, lean: { future: 4 }, affinity: { elias: 4, jiro: 4, mira: 3 } },
        { text: "The living work. Divert vault power to habitation, even though embryo viability falls.", next: "arc_living_1", effects: { embryos: -5 }, flag: { mid_arc: "living" }, lean: { living: 4 }, affinity: { lena: 4, tomas: 4, amara: 3, sela: 3 } }
      ];
      if (!routes.some(choice => canAffordEffects(choice.effects))) {
        routes.push({ text: "There is no margin left to spend. Send engineering a work order without pulling resources.", next: "arc_future_1", flag: { mid_arc: "future" }, lean: { future: 1 } });
      }
      routes.push(...secretForkChoices()); // SUN-CREW-SECRET-01: once, and it comes back here
      return routes;
    }
  },

  // PRE: arc_fork future-work route | WRITES: paid choices affect resources/affinity/trust/lean; governed floor writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira/Elias text is living-gated
  // IMAGE: REUSE existing resolver images/power_stress_2.jpg; ART-R2 overlay remains separate
  arc_future_1: {
    onEnter: () => doctrinePackRedirect("future"),
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_future_1(); // SUN-SECOND-TELLING-04
      let t = `Engineering smells of ozone and overheated insulation.\n\n`;
      if (isAlive("mira")) {
        t += `Mira Solis has the drive schematic spread across three cracked screens. She does not look up when you enter.\n\n`;
        t += `"The primary is dead. Auxiliary will not carry a colony burn. I can cannibalize habitation relays for a partial restart — or I can keep those relays where they keep people breathing."\n\n`;
        if (hasMark("mira", "drive_first")) t += `She already knows which answer you gave her once.\n\n`;
        if (state.flags.leadership === "hard") t += `Under hard rules she works faster and talks less.\n\n`;
      } else {
        t += `The drive schematic runs without its engineer. The board does not care who reads it.\n\n`;
      }
      if (isAlive("elias")) t += `Elias stands at the hatch. "Every hour we spend on comfort is an hour the package spends closer to a dead battery."`;
      return t;
    },
    get choices() {
      const routes = [
        { text: "Cannibalize habitation relays. Get the drive to answer, even partially.", next: "arc_future_2", effects: { integrity: 6, cohesion: -6, supplies: -3 }, lean: { future: 3 }, affinity: { mira: 6, elias: 6, lena: -4 }, trust: { mira: 4, elias: 5, lena: -4 }, reply: [{ who: "mira", text: `Mira pulls the habitation relays herself and labels each one with the corridor it used to keep warm. The drive controller answers on the fourth attempt: a handshake, a pressure rise in the feed lines, then quiet. "Partial," she reports. "Feed pressure at eleven percent of nominal. Yesterday it was zero."` }, { who: "lena", text: `In medical, Lena adds two blankets to the ward inventory and one line to her chart: ambient temperature, falling.` }] },
        { text: "Leave habitation alone. Find another path that does not steal breath.", next: "arc_future_2", effects: { cohesion: 4, integrity: -2, supplies: -5 }, lean: { living: 2 }, affinity: { lena: 5, mira: 2 }, requires: { supplies: { min: 10 } }, reply: [{ who: "mira", text: `"Then I route around it," Mira says, and does: eleven hours, two burned fingers, a relay path through the empty Deck 2 berths. The drive still will not carry a colony burn. The corridors stay warm.` }] }
      ];
      const enabled = routes.some(choice =>
        (!choice.requires || meetsRequirements(choice.requires)) &&
        (!choice.effects || canAffordEffects(choice.effects))
      );
      if (!enabled) {
        routes.push({ text: "Stop the work. Carry the failed restart forward.", next: "arc_future_2", reply: [{ who: "mira", text: `Mira powers the schematic down screen by screen. "Restart failed," she logs. "Cause: no parts. Not: no will." She leaves the last screen on.` }] });
      }
      return routes;
    }
  },

  arc_future_2: {
    onEnter: () => doctrinePackRedirect("future"),
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_future_2(); // SUN-SECOND-TELLING-04
      let t = ``;
      const emb = state.embryos || 100;
      if (isAlive("jiro")) {
        t += `Jiro meets you at the vault hatch with a tablet and a face that has not slept.\n\n`;
        t += `"Embryo viability is ${emb}%. Power draw is not. If we keep the current grid split, we will lose percentage points every cycle we refuse to name."\n\n`;
        t += `He scrolls. Names of genetic lines. A mission profile that still assumes a destination with a sky.\n\n`;
        t += `"I can lock the vault into conservation mode. Habitation takes the brownouts — cold corridors, tighter rations, people noticing who the package ranks above. Or we keep the brownouts off the living and accept a permanent bleed in the cylinders. The ceiling does not recover."\n\n`;
      } else {
        // SUN-MYTH-WORDING-01: Jiro is unrecovered whenever this scene plays (mid-A; he is recovered at
        // act3_reckoning_cut), so this branch is the one that renders; "without him" pointed at a man the
        // player has not met. Reassigning the briefing above is STATUS decision 5, Manraj's call.
        // SUN-WHOLE-RUN-01: Mira has the grid, so she puts the question.
        t += `Nobody is on watch at the vault hatch. There is a chair, for whoever it ought to be. The board reports to the chair. Embryo viability, ${emb}%. Power draw, more than there is.\n\n`;
        t += isAlive("mira")
          ? `"There are two ways," says Mira. "I put the vault into conservation, and the ring goes dark and cold in turns to pay for it. Or the ring stays lit, and the cylinders lose a little every day, and what they lose does not come back." She looks at the chair. "I do not like either of them. I want that logged first."\n\n`
          : `There are two ways to pay for it. The vault goes into conservation, and the ring goes dark and cold in turns. Or the ring stays lit, and the cylinders lose a little every day, and what they lose does not come back.\n\n`;
      }
      if (emb < 70) {
        t += `The count is already wounded. Full conservation will only hold what is left; it will not restore what was spent.\n\n`;
      }
      if (isAlive("elias") && state.flags.leadership === "together") {
        t += `"Soft leadership does not change thermodynamics," Elias says. "It changes who gets blamed for the brownouts."`;
      } else if (isAlive("elias")) {
        t += `Elias does not bother to argue. He is already counting which brownouts he can enforce and which people will notice.`;
      } else if (isAlive("lena")) {
        t += `Lena does not look up from the chart. "Every brownout is a medical problem I will solve with fewer supplies. Log that as a prognosis, not a complaint."`;
      }
      return t;
    },
    get choices() {
      const routes = [
        { text: "Lock conservation mode. Habitation takes the brownouts.", next: "arc_future_3", effects: { embryos: 5, cohesion: -9, integrity: -4, supplies: -3 }, lean: { future: 4 }, affinity: { jiro: 8, elias: 6, tomas: -8, lena: -4 }, trust: { jiro: 6, tomas: -6 }, requires: { embryos: { min: 55 } }, reply: [{ who: "elias", text: `By the next watch the corridors are cold enough to see breath. Elias walks them with the enforcement list and finds he does not need it.` }, { who: "lena", text: `Lena logs the first chilblains as "conservation mode, side effect" and underlines it twice.` }] },
        { text: "Refuse the brownouts. Accept the permanent vault bleed.", next: "arc_future_3", effects: { embryos: -10, cohesion: 6, supplies: -2 }, lean: { living: 3 }, affinity: { tomas: 7, lena: 5, jiro: -6 }, flag: { embryo_ceiling: "lowered" }, reply: [`The corridors stay warm. In the vault, the viability figure gives up a point, and then another, where nobody has to watch it.`, { who: "sela", text: `Sela watches it anyway. At yellow she says the number out loud, once, and does not explain.` }] }
      ];
      const enabled = routes.some(choice =>
        (!choice.requires || meetsRequirements(choice.requires)) &&
        (!choice.effects || canAffordEffects(choice.effects))
      );
      if (!enabled) {
        routes.push({ text: "There are no parts left. Let the vault bleed and record the lower ceiling.", next: "arc_future_3", flag: { embryo_ceiling: "lowered" }, lean: { living: 2 }, reply: [`The lower ceiling goes on the board. Nobody signs under it.`] });
      }
      return routes;
    }
  },

});
