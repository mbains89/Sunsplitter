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
    held: [{ who: "lena", text: `Lena writes the deduction in herself, in her best handwriting. "There," she says. "One patient treated, and one Commander obeyed. Only one of those was urgent."` }]
  };
  if (isAlive("mira") && isAlive("elias")) return {
    back: "Back down a step. The lock comes off, and Mira signs once the pump is running.",
    backed: [{ who: "elias", text: `Elias drops the lock into his pocket. "Then it's not a cage," he says. "It's a shelf."` }, { who: "mira", text: `Mira signs that night, in full, with a drawing.` }],
    hold: "Hold the line. She signs first, like anybody.",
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
        t += `Elias, if he is present, waits to see whether you treat this as mutiny or information.`;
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
          t += `They aren't shouting. That is why everybody has stopped work to listen.${isAlive("amara") ? ` Amara has pulled up a crate.` : ``}\n\n`;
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
        t += `Elias: "You gave way last time. They'll ask again. They're asking now."\n\n`;
      }
      if (state.flags.cascade_truth === "open") {
        t += `Someone has written a yellow circle on the status board. It is not Sela's hand.\n\n`;
      }
      t += `There isn't enough for all three. All you get to say is which one goes short first.`;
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
      const told = toldOtherwise("vault_sacrifice"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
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
        vent: "You've already given me one section with nobody left in it to treat.",
        cut: "You took people out from behind a wall. They're standing in this room.",
        self: "You burned your lungs for people who are standing in this room."
      }[state.flags.crisis] || "I can treat the people in this room."} I can't take a percentage's pulse."\n\n`;
      if (isAlive("tomas")) t += `Tomas: "Pick the one you could talk about at supper, Commander, and then come to supper."\n\n`;
      if (isAlive("amara")) t += `Amara: "${{
        minimal: "One row, love. That's what you left me, and it's still green.",
        rebuild: "There's not much of it, love, and it's ugly, and it's green."
      }[state.flags.hydro] || "The trays are still green."} I never met a percentage that made air."\n\n`;
      if (isAlive("sela")) t += `Sela says nothing. Her latest yellow circle is taped above the vault hatch.\n\n`;
      if (isAlive("mira")) t += `Mira waits on the switch. "${{
        cut: "I've already dimmed what we could spare. ",
        burn: "There are no capacitors to spend this time. ",
        risk: "There's no third option this time. I looked. "
      }[state.flags.power] || ""}I need an order."`;
      return t;
    },
    get choices() {
      const hat = state.flags.vault_sacrifice;
      if (hat === "living" || hat === "future" || hat === "split") {
        return [{ text: "Continue.", next: "intimacy_window", flag: { evening_from: privateHours() } }]; // SUN-ONE-EVENING-01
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
