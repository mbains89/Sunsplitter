// Sunsplitter — scenes-08.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: arc_living_1 + living_2
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  arc_living_1: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_living_1(); // SUN-SECOND-TELLING-04
      let t = `The habitation ring is warmer than the rest of the ship — and failing in smaller, meaner ways. There is a tap that runs hot for nine seconds. There is a light that works if you hit it, and a dent in the wall where people do.\n\n`;
      if (isAlive("amara")) {
        t += `Amara Vale has rerouted a water line with her own hands. The house key from Lagos hangs at her throat while she works.\n\n`;
        if (state.flags.ring === "mask_amara") t += `There's a mask hanging on the tap, with your name on it. "That's yours," she says. "I'll not be owing you one."\n\n`;
        t += `"Give me a bit off the stores, love, and you'll have beans and clean sheets both. Or I put the green to bed, and the recyclers get a rest."\n\n`;
        if (hasMark("amara", "plants_matter")) t += `She already heard you say living things matter. She is waiting to see if that was a sentence or a policy.\n\n`;
        if (hasMark("amara", "math_first")) t += `She does not look at you when she speaks. The math-first answer still sits between you.\n\n`;
      } else {
        t += `The trays run without their keeper. The recyclers do not care about grief.\n\n`;
      }
      if (isAlive("lena") && state.flags.leadership === "hard") {
        t += `Lena, from the hatch: "I treated scurvy once. Hard rules didn't touch it."`;
      }
      return t.trimEnd(); // SUN-EMPTY-PARAGRAPHS-01: no trailing "\n\n" when the last line is skipped
    },
    get choices() {
      const routes = [
        { text: "Give Amara the margin. Keep something green alive.", next: "arc_living_2", effects: { supplies: -6, cohesion: 6, integrity: -2 }, lean: { living: 3 }, affinity: { amara: 10, lena: 3 }, trust: { amara: 8 }, flag: { hydro: "full" }, requires: { supplies: { min: 8 } }, alive: "amara", reply: [{ who: "amara", text: `Amara takes the margin without ceremony and has the wash cycle running by next shift. "That was a policy, then," she says. "Good. I'll hold you to it, and so will the tomatoes."` }] },
        { text: "Shut the green down. Recyclers and paste first.", next: "arc_living_2", effects: { supplies: 4, cohesion: -5, integrity: 3 }, lean: { future: 2 }, affinity: { amara: -6, elias: 4 }, trust: { amara: -6 }, reply: [`The trays go dark, one after another.`, { who: "amara", text: `Amara shuts them down herself and asks no one to help. She leaves a little lit at the back, and she does not mention it. When she is done she touches the key at her throat, once. "Paste it is," she says. "I'll remember who ordered the paste."` }] }
      ];
      const legal = choice => (!choice.alive || isAlive(choice.alive)) &&
        (!choice.requires || meetsRequirements(choice.requires)) &&
        canAffordEffects(choice.effects);
      if (!routes.some(legal)) {
        routes.push({ text: "Leave the ring as it is.", next: "arc_living_2", reply: [`The ring stays as it is: warm, failing, and patient.`] });
      }
      return routes;
    }
  },

  // SUN-V035-PLAYTEST-SELA-ANSWER-01: only the Ask destination changes.
  // PRE: existing Living arc; Sela/Jiro text and addressed choices are live-gated.
  // WRITES: original cohesion/supplies/integrity, lean, affinity/trust, spoken
  // marks and sela_attention choices; entry retains its original memory/mark.
  // DEATH: none. IMAGE: existing sela_ritual / absent-Sela resolver unchanged.
  arc_living_2: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.arc_living_2(); // SUN-SECOND-TELLING-04
      if (!isAlive("sela")) return `There's half a yellow circle on the bulkhead here, and the brush is still standing in the tin. It would have been number twenty-three. She'd measured it twice.`;
      // SUN-SELA-ARC-01: the last one on her card, and what she'd like to do after it.
      let t = `Sela is on her knees at the bulkhead, painting a yellow circle. You've never seen anybody do it so slowly. She paints about an inch, and puts down the brush, and looks at it.

"This is number twenty-three," she says. "It is the last one on the card. When it is done I will not have anything to do. They said that a man would come and tell me what was next, and he missed the ship."

${state.flags.power === "cut" ? `She looks up at the panels, which are dark. "They used to make a sunrise at this hour," says Sela. "You asked me, and I turned it off. I still get up for it."` : `Over her head the panels are doing their sunrise. "I get up for it, and I come here, and I do an inch," says Sela. "Then it is breakfast."`}\n\n`;
      if (state.flags.sela_attention === "ignored") t += `You came past her here once, and you kept going. She has moved her things in to the wall, so that there's more room to do it.\n\n`;
      if (state.flags.sela_attention === "present" || hasMark("sela", "spoken")) t += `She gives you the end of the string to hold. She doesn't ask. She has got used to you.\n\n`;
      t += `"I have thought of something," says Sela. "It is not on the card. There are a great many people in the vault, and nobody talks to them. I could read to them. I could read one name every day, or the number, if there is not a name. Nobody has told me to." She looks at the wall. "I do not know if a person can simply decide that."`;
      if (isAlive("jiro")) t += `\n\nJiro has been in the hatch for some of that. "One a day is three hundred and eighty-three years," he says. "I'm not saying don't."`;
      return t;
    },
    get choices() {
      const routes = [
        { text: "\"You can. You just did.\" See that nobody stops her.", next: "arc_living_3", effects: { cohesion: 4, supplies: -1 }, lean: { living: 3 }, affinity: { sela: 12, jiro: 6 }, trust: { sela: 10 }, mark: { sela: "spoken" }, flag: { sela_attention: "present" }, alive: "sela",
          reply: [{ who: "sela", text: `"I just did," says Sela, to see what it's like to say. Then she picks up the brush, and she finishes number twenty-three. It takes her two minutes.` }] },
        // SUN-DIET-REPLY-FOLD-01 (L-057): her answer is the reply above the conflict; arc_living_sela_answer retired.
        { text: "Ask what she'd like, if nobody was ever going to tell her.", next: "arc_living_3", effects: { cohesion: 2 }, lean: { living: 2 }, affinity: { sela: 8 }, trust: { sela: 8 }, mark: { sela: "spoken" }, alive: "sela",
          reply: [{ who: "sela", text: `Nobody has asked her that before. You can see her going to look. "I would like to be late for something," says Sela. "I have never been late. And I would like to be asked, before the next thing. It does not have to be a large thing."` }] },
        { text: "Tell her the ship runs on numbers, not pigment.", next: "arc_living_3", effects: { cohesion: -3, integrity: 1 }, lean: { future: 2 }, affinity: { sela: -4, jiro: -2 }, flag: { sela_attention: "ignored" }, alive: "sela",
          reply: [{ who: "sela", text: `"It does," says Sela. "This one is twenty-two centimeters across." She goes back to work.` }] }
      ];
      if (!isAlive("sela")) {
        return [{ text: "Leave the marks where they are.", next: "arc_living_3" }];
      }
      return routes;
    },
    onEnter: () => {
      if (isAlive("sela")) {
        remember("Sela decided to read to the vault, one name a day, and nobody had told her to.");
        mark("sela", "spoken");
      }
    }
  }
});
