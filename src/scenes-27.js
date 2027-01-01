// Sunsplitter — scenes-27.js
// 0.28.1c size hygiene. Pure mechanical. late: reckon_summary, the form. SUN-ENDINGS-EARNED-01: opened from final_choice.
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  reckon_summary: {
    get text() {
      const deadList = namedDead();
      const pri = state.flags.vault_priority || "both";
      const sac = state.flags.vault_sacrifice;
      // SUN-LAST-TABLE-01: the recap is a form, because it was one already.
      let t = `There's a form for this. The Commander fills it in before the last order of a voyage.\n\n`;
      t += `Survivors: ${visibleLivingCrewCount()}. Hull ${state.integrity}%. Cohesion ${state.cohesion}%. Supplies ${state.supplies}%.\n`;
      t += `Embryos ${state.embryos}%.

`;
      if (deadList.length) t += `Dead: ${deadList.join("; ")}.\n\n`;
      // SUN-LAST-RECAP-01: the orders read as sentences, in the order a run gives them. Rourke's stopped
      // treatment is already on the line of the dead, so it is not said twice.
      const f = state.flags;
      const orders = [
        { stayed: `You stayed with Rourke until the end.`, tried: `You spent supplies on Rourke, and he died anyway.` }[f.rourke],
        { living: `You put the living ahead of the vault.`, future: `You put the vault ahead of the living.` }[pri] || `You kept the vault and the living both on power.`,
        { chase: { shut: `You went after the signal, and left its hatch shut.`, berthed: `You went after the signal, and brought two people to their berths.`, stripped: `You went after the signal, and stripped the tug that was sending it.`, answered: `You went after the signal, and answered it.` }[f.tug] || `You went after the signal.`, ignore: `You let the signal go by.`, study: `You had the signal studied, and held your course.`, answer: `You answered the signal, and held your course.`, light: `You held your course, and left a light behind for the signal.` }[f.signal],
        { off: `You silenced the voice in the vault.`, on: `You let the voice in the vault go on talking.`, restricted: `You kept the voice in the vault behind two keys.` }[f.vault_voice],
        { present: `You sat with Sela at her circles.`, ignored: `You told Sela the ship runs on numbers, not pigment.` }[f.sela_attention],
        { opened: `You opened the sealed section.`, sealed: `You left the sealed section shut.`, scanned: `You scanned the sealed section, and left it shut.` }[f.abandoned],
        (sac === "living" || sac === "future") && `When there was power for only one, you ${sac === pri ? "kept to that, and " : ""}gave it to the ${sac === "living" ? "living" : "vault"}.`,
        sac === "behind" && `When there was power for only one, you gave it to the vault, and everybody slept behind it.`
      ].filter(Boolean);
      t += `ORDERS GIVEN, it says. LIST BRIEFLY. ${orders.join(" ")}`;
      t += `\n`;
      // SUN-RECAP-HONESTY-01: the change orders (SUN-CASCADE-ALLUSIVE-PAYOFF-01) are paid on faction_split,
      // the screen before this one, and are not restated here.
      // SUN-ENDINGS-01: said as one paragraph, not a list. Whom the crew sees you favor is on
      // faction_split, the screen before this one, and is not restated here.
      const rest = [];
      rest.push(...closeFormLines()); // SUN-ROMANCES-01
      if (state.flags.pregnancy_risk === true) rest.push(`A living pregnancy is possible.`);
      if (fileReckonLine()) rest.push(fileReckonLine()); // SUN-ELIAS-FILE-01
      else if (f.berth_told) rest.push(`The Commander's berth was two other people's. Everybody has been told.`); // SUN-LAST-SUPPER-01
      else if (state.past_known && isAlive("elias")) rest.push(`Elias knows how you got your seat.`);
      // SUN-BLEAK-ENDING-HONESTY-01: past_known is written only when Elias tells you he holds the file
      // (past_leak, history_elias). Only file_spent has him spend it, and it sets flags.file.
      else if (state.past_known) rest.push(`Elias knew how you got your seat. He never spent it.`);
      if (isAlive("lena") && state.dying && state.dying.lena) rest.push(`Lena is on a clock.`);
      // Tomas memory only if the private conversation actually happened
      if (state.flags.tomas === "living" && isAlive("tomas")) rest.push(`Tomas was told the living come first.`);
      else if (state.flags.tomas === "future" && isAlive("tomas")) rest.push(`Tomas was told the future justifies the cost.`);
      else if (state.flags.tomas === "future") rest.push(`Tomas was told the future justifies the cost. That conversation is finished.`);
      else if (state.flags.tomas === "hold" && isAlive("tomas")) rest.push(`Tomas was asked to hold.`);
      else if (hasMark("tomas", "broke") && isAlive("tomas")) rest.push(`Tomas broke when you chose the future over him.`);
      else if (hasMark("tomas", "broke")) rest.push(`Tomas broke when you chose the future over him. That conversation is finished.`);
      else if (hasMark("tomas", "held") && isAlive("tomas")) rest.push(`Tomas is still holding after you asked him to.`);
      else if (hasMark("tomas", "warned") && isAlive("tomas")) rest.push(`Tomas warned you he was running out of something quieter than faith.`);
      if (secretRecapLine()) rest.push(secretRecapLine()); // SUN-CREW-SECRET-01
      if (rest.length) t += `\nANY OTHER BUSINESS. ${rest.join(" ")}\n`;
      // SUN-RECAP-HONESTY-01: the newest private memory, never a logged order or public act.
      const privateMemory = lastPrivateMemory();
      if (privateMemory) t += `\nThere isn't a box for this one. ${privateMemory}\n`;
      if (state.flags.sun_doctrine && lastOrderLooksBack()) t += `\n${lastOrderLooksBack()}\n`; // SUN-SHORT-HUBS-01
      t += `\nAt the bottom there's a line for your name. Under that there's one more line, LAST ORDER, and it's blank.`;
      return t;
    },
    get choices() {
      // SUN-ENDINGS-EARNED-01: read from final_choice, by choice, and it goes back there. A save parked here from before
      // that has not met the reckon_* beat yet, so it goes on by the old way.
      if (state.flags.sun_doctrine) return [
        { text: "Put it back on the desk, and give the last order.", next: "final_choice", flag: { form: "read" } },
        { text: "Read it once more from the top, out loud.", next: "final_choice", flag: { form: "aloud" },
          reply: [`You read it out from the top, slowly, the dead included. ${!visibleLivingCrewCount() ? `When you get to the end you wait for a moment, in case.` : `${nearlyAlone() ? `${lastOneName()} is going past the hatch, and stops,` : `Somebody who was going past the hatch stops,`} and hears you to the end of it, and goes on.`}`] }
      ];
      const r = state.flags.reckon;
      const next =
        r === "public" ? "reckon_public" :
        r === "suppress" ? "reckon_suppress" :
        r === "truth" ? "reckon_truth" :
        "sun_payoff";
      return [
        { text: "Go and face the crew.", next, reply: [`You clear the board. The numbers stay true whether or not you keep looking at them.`] },
        { text: "Read it once more. Then face the crew.", next, effects: { cohesion: 1 }, reply: [`You read it again from the top, slowly, the dead included. Someone passing the hatch sees you doing it, and does not interrupt.`] }
      ];
    }
  },

});
