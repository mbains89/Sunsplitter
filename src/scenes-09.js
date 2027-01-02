// Sunsplitter — scenes-09.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: arc_living_3 + living_4 + vault_sacrifice
// Strict scene shape only: text | choices | onEnter | image
// What the open quarrel in arc_living_3 is about, in the order its text decides it: how you end it, and what comes back.
// Tomas's own refusal (he is never aboard this early now) and a quarrel with one voice missing keep the plain answers.
function livingQuarrel() {
  const f = state.flags;
  if (isAlive("tomas") && (f.leadership === "hard" || f.stores === "seize" || f.vault_priority === "future")) return null;
  if (isAlive("amara") && hasMark("amara", "plants_matter") && f.hydro === "minimal") return {
    back: "Back down a step. She keeps the tray, and the branch goes back round it.",
    backed: [{ who: "amara", text: `"Round it," says Amara. "Well, now. That's nearly an apology." She hands you the wrench.` }],
    hold: "Hold the line. The branch goes back the way it was, tonight.",
    held: [`The branch goes back.`, { who: "amara", text: `The tray goes to Amara's bunk, under her reading lamp. She doesn't hide it, and she doesn't mention it either.` }]
  };
  if (isAlive("lena") && f.lena_authority === false) return {
    back: "Back down a step. Sign it, and don't ask what else she's used.",
    backed: [{ who: "lena", text: `"Two packs and a mint," says Lena, though you didn't ask. "The mint was for me."` }],
    hold: "Hold the line. It comes out of her own allocation.",
    held: [{ who: "lena", text: `Lena writes the deduction in herself, in her best handwriting. "There," she says. "It's come off my shelf, and it's signed. Don't come to me with a headache."` }]
  };
  if (isAlive("mira") && isAlive("elias")) return {
    cage: true, // images/parts_cage.jpg, SUN-PICKED-PICTURES-03: the picture is of this quarrel, and of no other
    back: "Give way. Mira mends first, and signs afterward.",
    backed: [{ who: "elias", text: `Elias drops the lock into his pocket. "It's a shelf now," he says. "I'll take it off my round."` }, { who: "mira", text: `Mira signs that night, in full, with a drawing.` }],
    hold: "Don't give way. Mira signs first, like anybody.",
    held: [{ who: "mira", text: `Mira signs. It takes her four seconds. Finding the pen takes a quarter of an hour. "I've logged the pen," she says.` }, { who: "elias", text: `Elias hangs the door again himself, and oils it.` }]
  };
  return null;
}

registerScenes({

  arc_living_3: {
    // SUN-WHOLE-RUN-01: each quarrel is about one thing you can see, and is answered. Same two ways out, same prices.
    get text() {
      // Reactive crew conflict — branches on prior behavior
      let t = ``;
      const hard = state.flags.leadership === "hard";
      const seized = state.flags.stores === "seize";
      const vented = state.flags.crisis === "vent";
      const futurePri = state.flags.vault_priority === "future";

      if (isAlive("tomas") && (hard || seized || futurePri)) {
        t += `Tomas blocks the corridor outside the common area. Not with a weapon. With a refusal.\n\n`;
        if (hard) t += `"They're very good rules for a cupboard. I'll not hold the list for the next cut, Commander."\n\n`;
        else if (seized) t += `"You took food off two people to teach them something. What they've learned is to hide it better."\n\n`;
        else t += `"You said the future was worth it. Come and say it at supper, to the ones it's being charged to."\n\n`;
        if (vented) t += `He does not mention the bulkhead. He does not have to. Everyone still feels the missing air.\n\n`;
        t += `${isAlive("elias") ? `Elias waits` : `Everybody waits`} to see whether you treat this as mutiny or information.`;
      } else if (isAlive("amara") && hasMark("amara", "plants_matter") && state.flags.hydro === "minimal") {
        t += `Amara has taken a recycler branch apart, without asking, to keep one tray alive. She is sitting beside it with the wrench in her lap, in case anybody would like to discuss it.\n\n`;
        t += `"You told me living things matter. Then you starved them. I chose the tray. Write me up or live with it."\n\n`;
        t += `There are nine shoots in the tray. She has given all of them names. Two of the names are rude.`;
      } else if (isAlive("lena") && state.flags.lena_authority === false) {
        t += `Lena has treated a wound with stock you did not approve. She does not apologize.${isAlive("mira") ? ` Mira is on the couch with eleven new stitches in her palm, trying to look like part of the furniture.` : ``}\n\n`;
        t += `"I won't wait for signatures while someone bleeds," says Lena. She holds out a form. She has filled in all of it but the last line. "You wanted to sign for things. Sign for that."\n\n`;
      } else {
        const miraPresent = isAlive("mira");
        const eliasPresent = isAlive("elias");
        if (miraPresent && eliasPresent) {
          t += `Mira and Elias argue in the open about a parts allocation. Elias has put a lock on the parts cage. Mira has taken the hinges off. The door is leaning on the wall between them with the lock still shut.\n\n`;
          t += `"Everything that leaves here gets signed for," says Elias. "That's how you know what you've got left."\n\n`;
          t += `"I know what we have left," says Mira. "It's in my hand." It's a bearing, about as big as a coin. "If I fill in the form, the pump stops before I get to page two."\n\n`;
          t += `They aren't shouting. That is why ${visibleLivingCrewCount() > 3 ? "everybody has" : isAlive("lena") ? "Lena has" : "you've"} stopped work to listen.${isAlive("amara") ? ` Amara has pulled up a crate.` : ``}\n\n`;
          t += `He hasn't once looked at the bearing. He is looking at the burn across her knuckles.`;
        } else if (miraPresent) {
          t += `Mira argues in the open about a parts allocation. The crew stops working to listen.\n\n`;
        } else if (eliasPresent) {
          t += `Elias argues in the open about a parts allocation. The crew stops working to listen.\n\n`;
        } else {
          t += `A parts allocation dispute breaks into the open. The crew stops working to listen.\n\n`;
        }
        if (!miraPresent || !eliasPresent) t += `Nobody takes a side out loud. You can see them doing it.`;
      }
      if (state.flags.past === "owned" && isAlive("elias")) {
        t += `\n\nElias's eyes flick to you once. The past you owned in front of him is still on the table between the words.`;
      }
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: Lena's branch ends on "\n\n"
    },
    get choices() {
      const quarrel = livingQuarrel();
      const routes = [
        { text: quarrel ? quarrel.back : "Back down a step. Give ground on what started this.", next: "arc_living_4", effects: { cohesion: 6, integrity: -2, supplies: -2 }, lean: { living: 2 }, affinity: { tomas: 8, lena: 4 }, trust: { tomas: 10 }, mark: { conflict: "backed" }, ...(quarrel ? { reply: quarrel.backed } : {}) },
        { text: quarrel ? quarrel.hold : "Hold the line. The orders stand as given.", next: "arc_living_4", effects: { cohesion: -8, integrity: 3 }, lean: { future: 2 }, affinity: { elias: 8, tomas: -8 }, trust: { elias: 8, tomas: -12 }, mark: { conflict: "held" }, ...(quarrel ? { reply: quarrel.held } : {}) }
      ];
      if (!routes.some(choiceIsOpen)) {
        routes.push({ text: "Walk past.", next: "arc_living_4" });
      }
      return routes;
    }
  },

  arc_living_4: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_living_4(); // SUN-SECOND-TELLING-04
      let t = `Power, food, and hull come due on the same board, on the same morning.\n\n`;
      const there = [isAlive("lena") ? `Lena does her charts there, standing up.` : ``, isAlive("amara") ? `Amara has brought the seedlings.` : ``].filter(Boolean).join(" ");
      t += `There is one stretch of corridor in the ring where the wall is still warm, and people have started finding reasons to be in it. ${there ? there + ` ` : ``}Nobody says it's because of the wall.\n\n`;
      t += isAlive("mira")
        ? `"It's warm because I'm burning stores to keep it warm," says Mira. "I can go on doing that, or I can stop. I'd like somebody to say which, so that it isn't me."\n\n`
        : `It is warm because stores are being burned to keep it warm. That can go on, or it can stop.\n\n`;
      if (hasMark("conflict", "held") && isAlive("tomas")) {
        t += `Tomas is present and silent. Holding the line earlier has a cost in how he looks at the options.\n\n`;
      }
      if (hasMark("conflict", "backed") && isAlive("elias")) {
        t += `Elias: You gave way last time. They'll ask again. They're asking now.\n\n`;
      }
      if (state.flags.cascade_truth === "open") {
        t += `Someone has drawn a yellow circle on the status board. It is not Sela's hand.\n\n`;
      }
      t += `There isn't enough for all three. All you get to say is which one goes short first.`;
      return t;
    },
    get choices() {
      const routes = [
        { text: "Use the stores to keep people warm.", next: "vault_sacrifice", effects: { supplies: -8, cohesion: 5, integrity: 3 }, lean: { living: 3 }, affinity: { amara: 4, lena: 4 }, requires: { supplies: { min: 10 } }, reply: [`The ring stays warm and lit.`, { who: "amara", text: `Amara marks the cost on the yield sheet in red, and under it, in pencil: worth it.` }, { who: "lena", text: `Lena stops logging cold injuries for the week.` }] },
        { text: "Save the stores. People will be cold.", next: "vault_sacrifice", effects: { supplies: 3, cohesion: -6, integrity: 2 }, lean: { future: 2 }, affinity: { elias: 5, jiro: 3 }, reply: [`The ring goes colder by a degree a day until it stops. People start sleeping in their jackets, and then stop mentioning it.`, { who: "elias", text: `"Correct," Elias says, and checks the margin figure twice, as if the number might be warmer than the corridor.` }] }
      ];
      if (!routes.some(choiceIsOpen)) {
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
      const told = toldOtherwise("vault_sacrifice"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
      const hat = state.flags.vault_sacrifice;
      if (hat === "living") {
        return `The lights in the ring stay on. The number on the vault board has gone down, and it won't be going up again.`;
      }
      if (hat === "future") {
        return `The number on the vault board holds. In the ring the lights go out, one corridor after another, and they won't all be coming back.`;
      }
      if (hat === "split") {
        return `Neither of them gets enough. There are two numbers on the vault board, and they're both going down.`;
      }
      const pri = state.flags.vault_priority || "both";
      const mira = isAlive("mira"), elias = isAlive("elias");
      let t = `The vault and the ring lose power together${mira ? `, and Mira can hold one` : `, and you can hold one`}. The other will be hurt for good.`;
      if (state.flags.crisis === "vent") t += mira ? `\n\nMira: To save the ring I'd burn the restart package. It was the heat for our first town, and we can't land now anyway.` : `\n\nTo save the ring you'd have to burn the restart package. It was the heat for your first town, and you can't land now anyway.`; // SUN-SAY-NO-LANDING-01
      else t += mira ? `\n\nMira: To save the ring I'd burn the restart package. It's the heat for our first town, and there's no sun down there. Without it, we never land.` : `\n\nTo save the ring you'd have to burn the restart package. It's the heat for your first town, and there's no sun down there. Without it, you never land.`; // SUN-NEW-PLAYERS-01: the price that landfallObstacle() asks
      // SUN-FLAG-PAYOFFS-01: the lower ceiling accepted at arc_future_2 (embryo_ceiling) is still on the board.
      if (state.flags.embryo_ceiling === "lowered") t += `\n\nThe lower number that you accepted for the vault is still on the board, and whatever it loses now comes off that.`;
      // SUN-GRIPPING-ALARMS-01: Elias is at the glass, and Lena is in the berths with whoever is left. Each says what is happening there.
      // SUN-LESS-SLOG-01: two voices, and the others only for whoever is missing.
      const asked = smallWaits("months"); // Lena has something of her own to say about it, and she says that instead
      const voices = [elias && `Elias: They're going amber, along the bottom shelf, one every two seconds.${{ future: " You said that these come first.", living: " They've been short since you took their power for the crew." }[pri] || (state.flags.elias_power === "high" ? " I kept this ship quiet for them." : "")}`,
        isAlive("lena") && !asked && `Lena: There's ice on the inside of the door, in the berths. ${{
          vent: "I'm not losing another section to a thermostat.",
          cut: ringBothInside() ? "The two that you got out aren't strong enough for this." : "I'm counting breaths again.",
          lent: "You've all been coughing since you gave those two your air. I'm counting breaths.",
          self: ringBothInside() && state.flags.ring === "mask_kept" ? "You went in there yourself to fetch two people. I'm counting their breaths again." : ringBothInside() ? "You burned your lungs to fetch two people. I'm counting their breaths." : "I'm counting breaths again."
        }[state.flags.crisis] || "I've put everybody into one corner, and I'm counting breaths."}`,
        isAlive("tomas") && `Tomas: Pick the one you could talk about at supper, Commander, and then come to supper.`,
        isAlive("jiro") && `Jiro: The trajectory was always for the package. We were the escort.`,
        isAlive("amara") && `Amara: ${{
          minimal: "I've my one row up on the top bunk, love, and it's still green.",
          rebuild: "I've what fits of the little garden up on the top bunk, love, and it's still green."
        }[state.flags.hydro] || "I've six trays up on the top bunk, love, and they're still green."}`,
        isAlive("sela") && `Sela doesn't say anything. You can hear her teeth.`].filter(Boolean).slice(0, asked ? 1 : 2);
      t += voices.map(line => `\n\n${line}`).join("");
      const tried = { cut: "I've dimmed what we could spare. ", burn: "There are no capacitors to spend. ", risk: behindOpen() ? "" : "There's no third option this time. I looked. " }[state.flags.power] || "";
      // SUN-BEHIND-VAULT-01: every second run has a third way.
      if (behindOpen()) t += `\n\nMira: There's a third way. What keeps them cold puts its heat out at the back, into a gap a meter wide. It's thirty-one degrees in there.`;
      t += asked || (elias && pri !== "both") ? "" : pri === "future" ? `\n\nYou've already said that the vault comes first.` : pri === "living" ? `\n\nYou've taken power from the vault once already, to warm the crew.` : mira && state.flags.vault_priority === "both" ? `\n\nMira: I said that I'd tell you which week it stops holding. It's this one.` : `\n\nYou've tried to keep both of them going.`;
      t += mira ? `\n\nMira: ${tried}I need an order. I don't need anybody's feelings about it. ${behindOpen() ? "Vault, ring, or all of us in the gap?" : "Vault or ring?"}` : `\n\nVault or ring?`;
      return t;
    },
    get choices() {
      const hat = state.flags.vault_sacrifice;
      if (hat === "living" || hat === "future" || hat === "split") {
        return [{ text: "Continue.", next: "intimacy_window", flag: { evening_from: privateHours() } }]; // SUN-ONE-EVENING-01
      }
      const routes = [
        { text: "Save the vault. The crew go cold and dark.", next: "vault_sacrifice", effects: { integrity: -10, cohesion: -12, supplies: -6 }, flag: { vault_sacrifice: "future" }, lean: { future: 10 }, affinity: { elias: 12, jiro: 10, lena: -10, tomas: -12, amara: -8 }, trust: { elias: 15, jiro: 12, lena: -12, tomas: -15 }, requires: { integrity: { min: 15 }, supplies: { min: 8 } } },
        { text: `Save the crew's ring. Some embryos are lost${state.flags.crisis === "vent" ? "" : ", and you never land"}.`, next: "vault_sacrifice", effects: { embryos: -28, integrity: 5, cohesion: 8, supplies: 4 }, flag: { vault_sacrifice: "living" }, lean: { living: 10 }, affinity: { lena: 12, tomas: 12, amara: 10, elias: -12, jiro: -10 }, trust: { lena: 14, tomas: 15, elias: -14, jiro: -12 } }
      ];
      if (!routes.some(choiceIsOpen)) {
        routes.push({ text: "Neither of them can take all of it. Let them both be hurt.", next: "vault_sacrifice", effects: { embryos: -12, integrity: -5, cohesion: -4 }, flag: { vault_sacrifice: "split" }, lean: { future: 3, living: 3 }, affinity: { mira: 6 } });
      }
      return routes;
    }
  },
  // SUN-BEHIND-VAULT-01
  // PRE: the vault order, every second run (behindOpen): the ring is left to freeze, and everybody sleeps in the warm gap behind the vault | WRITES: flags.behind, trust by choice
  // DEATH: none | DEAD SPEECH/APPEARANCE: each line asks isAlive | IMAGE: images/behind_vault.jpg (nobody in it)
  behind_vault: {
    image: "images/behind_vault.jpg",
    get text() {
      let t = `It's a meter wide and forty long, and one of the walls is as warm as a horse. By night you're all in there, in a row. You can still go out into the ring, in a coat, and one heater has been left on, at the near end of the bunks, for anybody who has had enough of elbows.`; // later scenes still find people in the bunks
      if (isAlive("elias")) t += `\n\nElias: On the other side of this it's a hundred and ninety below. On this side I've taken my boots off.`;
      if (isAlive("lena")) t += `\n\nLena: I can hear every one of you breathing, and I don't have to get up. One of you whistles. I'll find out who.`;
      return `${t}\n\n${isAlive("mira") ? `Mira: There's room for one more thing. What comes in?` : `There's room for all of you, and for one more thing. What comes in?`}`;
    },
    get choices() {
      const then = { next: "intimacy_window" }, evening = { evening_from: privateHours() };
      return [
        { ...then, text: "The garden. It would do better in here.", flag: { behind: "garden", ...evening }, trust: { amara: 6 },
          reply: [`As much of the garden as will fit goes in at the foot end.`, { who: "amara", text: `Amara: So that's your feet in the beans, love. Don't kick.` }] },
        { ...then, text: "A curtain. People need to be alone.", flag: { behind: "curtain", ...evening }, trust: { lena: 2, sela: 4 },
          reply: [`It goes across the far end, with room behind it for two, if they like each other. By the next day there's a list for it.`, { who: "sela", text: `Sela: I only want to read. Nobody believes me.` }] },
        { ...then, text: "Nothing. Leave room to lie flat.", flag: { behind: "flat", ...evening }, trust: { lena: 5, mira: 2 },
          reply: [`Everybody lies down, and nobody has a knee in their back.`, { who: "lena", text: `Lena: Thank you. That's the first order about a spine that anybody has given me.` }] }
      ];
    }
  }
});

// SUN-BEHIND-VAULT-01: the third way at the vault. The order itself is in OTHER_ORDERS (src/other-orders.js).
function behindOpen() { return bigRun() && state.flags.round === "2" && !state.flags.vault_sacrifice && isAlive("mira"); }
// One line in an ending, by what came in there with you.
function behindEndingLine() {
  return state.flags.vault_sacrifice === "behind" && {
    garden: `There are beans growing up the warm side of the vault. They've got round to the front by now, and nobody has had the heart to cut them back.`,
    curtain: `The curtain's still up, behind the vault. So is the list. People still write READING next to their names.`,
    flat: `Everybody has a bunk again, somewhere. Most nights you'd still find them behind the vault, lying in a row, with room to turn over.`
  }[state.flags.behind] || "";
}
