// Sunsplitter — scenes-39.js
// 0.28.1c size hygiene. Pure mechanical. early: intro_lena through status
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // SUN-SECOND-RUN-01: what you did for Rourke is the first thing Lena and Elias know about you, so each
  // meets you differently for it. Text only; the facts and the choices are the same on every route.
  intro_lena: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.intro_lena(); // SUN-SECOND-TELLING-03
      const seen = {
        stayed: `She finishes sealing the body bag. On the tag, after the time of death, she has written one extra word: attended. She washes her hands twice, then faces you.`,
        stopped: `She seals the body bag herself and lets no one help. There are two lines on the tag, under cause. The second one is your order. She washes her hands twice, then faces you.`,
        tried: `The empty stabilizer cases are lined up beside the body bag, in the order she opened them. She washes her hands twice, then faces you.`,
        ignored: `Rourke died while you were asking for a report. She finishes sealing the body bag, washes her hands twice, then faces you.`
      }[state.flags.rourke] || `She finishes sealing the body bag, washes her hands twice, then faces you.`;
      const word = {
        stayed: `You sat with him. I noticed. `,
        stopped: `I followed that order, and I charted it. `,
        tried: `The next one like him gets my hands and nothing else. `
      }[state.flags.rourke] || ``;
      return `Dr. Lena Voss doesn't shake hands.

${seen}

"I have antibiotics for two serious infections. Please don't have three. One surgical kit, no anesthetics. If another seal goes, the CO₂ climbs faster than I can treat it. You'll get stupid, and then quite cheerful."

There is a chart on the counter with everyone's name on it. She has you down as "upright."

"${word}I'll keep the rest alive as long as the ship lets me. I won't tell you it'll be fine."`;
    },
    choices: [
      { text: "Give her authority over all medical decisions without question.", next: "intro_elias", effects: { cohesion: 4, supplies: -3 }, flag: { lena_authority: true }, affinity: { lena: 15 }, trust: { lena: 12 }, reply: [{ who: "lena", text: `"Noted," Lena says. "Authority received, prognosis unchanged." She turns back to the racks. "I'll waste nothing. Starting with your time."` }] },
      { text: "Tell her every major intervention needs your approval. Resources are that tight.", next: "intro_elias", effects: { cohesion: -3, supplies: 2 }, flag: { lena_authority: false }, affinity: { lena: -8 }, trust: { lena: -10 }, reply: [{ who: "lena", text: `Lena dries her hands before she answers. "Then every dose goes through you, and so does every death I could have stopped while I waited for a signature. Put that on the chart, Commander. I will."` }] }
    ],
    onEnter: () => { if (!state.dead.includes("rourke")) kill("rourke", "died while command was taken"); }
  },
  intro_elias: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.intro_elias(); // SUN-SECOND-TELLING-01
      const verdict = {
        stayed: `You gave Rourke twelve minutes. He was always going to die. I'm not saying it was wrong. There'll be another one, on a shift that needs those twelve minutes.`,
        stopped: `You stopped her. Most people would have let it run and called that kindness. He was always going to die. The question is whether you can give the same order when it is somebody you know.`,
        tried: `Forty-three minutes, and the last of what she had. He was always going to die. The question is what you do for the next one, now that the shelf is empty.`
      }[state.flags.rourke] || `Rourke. Docking crew. He was always going to die. The question is how many more we write off before the math forces your hand.`;
      return `Elias Kane is waiting in the corridor outside medical. He does not wait long for people.

"${verdict} I can keep people working. I can keep the weapons locked and the corridors quiet. I can't make them like you. Nobody can, after the first short ration."

There's blood on his cuff. He has tried to get it out with cold water.

"So tell me how hard I'm allowed to lean. Tell me before I need to."`;
    },
    choices: [
      { text: "Give him security authority and the right to enforce work quotas.", next: "vault_reveal", effects: { integrity: 3, cohesion: -6 }, flag: { elias_power: "high", leadership_style: "hard" }, affinity: { elias: 12 }, trust: { elias: 15, lena: -5, tomas: -5 }, reply: [{ who: "elias", text: `Elias does not thank you. He takes the locker keys himself. "Quotas start next shift. Anyone who argues, you hear the name from me first. That's the courtesy, Commander. There's only one."` }] },
      { text: "Keep security under your direct control. No freelancing.", next: "vault_reveal", effects: { cohesion: 3 }, flag: { elias_power: "limited", leadership_style: "balanced" }, affinity: { elias: 4 }, trust: { elias: 0 }, reply: [{ who: "elias", text: `"Understood, Commander." He holds your eye one beat longer than the word needs. "Your corridors. When one goes wrong at oh-three-hundred, I'll be standing in it, waiting on your order."` }] }
    ]
  },





  // PRE: intro_elias exit | WRITES: vault_priority, immediate resource allocation, ideology lean, affinity, trust; degraded floor preserves L-021
  // DEATH: none | DEAD SPEECH/APPEARANCE: all named speakers are present at this early fixed-roster beat
  // IMAGE: REUSE images/vault_reveal.jpg; ART-R2 remains separate
  vault_reveal: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.vault_reveal(); // SUN-SECOND-TELLING-01
      return `${isAlive("mira") ? `${["stayed", "stopped", "tried"].includes(state.flags.rourke) ? "Mira" : "Mira Solis, the drive engineer,"} stops you in the corridor outside the sealed cargo section.\n\n${{
      stayed: `"I saw you with Rourke. You need to see this before you give any more orders."`,
      stopped: `She says it to the hatch, not to you. "You need to see this before you stop anything else."`,
      tried: `"You spent the last of it on him. I would have too. Now you need to see what else is on the books."`
    }[state.flags.rourke] || `"You need to see this before you give any more orders."`}` : ""}\n\n${isAlive("mira") ? `She opens a secondary hatch.` : ""} Cold air rolls out. Rows of cryogenic cylinders line the walls, each one marked with a genetic code and a viability percentage. Below them, sealed containers of soil starters, fertilizer compounds, and genetic archives.\n\n${isAlive("mira") ? `"This is what the Sunsplitter was built for. Embryos, archives, soil starters. I looked for us on the loading plan. We're under 'sundries.'"` : ""}\n\nThe monitoring panel still cycles: EMBRYOS VIABLE — 100%. POWER DRAW — STABLE. Empty crew manifests scroll in a side pane and nobody has had the nerve to clear them.\n\n${isAlive("elias") ? `${state.flags.elias_power === "high" ? `Elias stands in the doorway with the locker keys on his belt. "Now you know what I'm guarding.` : state.flags.elias_power === "limited" ? `Elias stops at the threshold and does not come in. "Your corridors, Commander. Your cargo. Now you know what it is.` : `Elias stands in the doorway, arms folded. "Now you know what the real cargo is.`} It eats first. That's how she was built."` : ""}\n\n${isAlive("lena") ? `Lena, from behind you: "${state.flags.lena_authority === true ? "You gave me the living. I intend to keep them." : state.flags.lena_authority === false ? "We are also still alive. I assume that needs your approval too." : "We are also still alive."} Don't forget which side of the glass you're on."` : ""}\n\nThe order is not a virtue test. It is a declaration of which reserve takes the first loss.`;
    },
    get choices() {
      const mandates = [
        { text: "Living priority — divert vault power to habitation now. Cohesion rises; embryo viability takes the first loss.", next: "status", effects: { cohesion: 4, embryos: -5 }, flag: { vault_priority: "living" }, lean: { living: 6 }, affinity: { lena: 8, tomas: 10, elias: -6 }, trust: { lena: 10, tomas: 12, elias: -8, jiro: -4 }, reply: [{ who: "mira", text: `Mira logs the reallocation without looking up. "Vault draw down twelve percent. Viability takes the loss first. I'll post the number daily, so nobody has to ask."` }, { who: "lena", text: `Behind you, Lena lets out a breath she has been holding since the hatch opened.` }] },
        { text: "Future priority — ring-fence vault power and the restart package. Preserve the full embryo ceiling; cohesion takes the first loss.", next: "status", effects: { cohesion: -3 }, flag: { vault_priority: "future" }, lean: { future: 6 }, affinity: { elias: 10, jiro: 8, lena: -6, tomas: -8 }, trust: { elias: 12, jiro: 10, lena: -6, tomas: -10 }, reply: [{ who: "elias", text: `"Correct call," Elias says, to nobody in particular, and goes to tell the habitation ring why it will be colder.` }, { who: "lena", text: `Lena stays at the glass. "Write down that we chose," she says. "Not that it happened to us. That we chose."` }] },
        { text: "Dual mandate — keep both grids funded for now. Spend active stores to carry the overlap.", next: "status", effects: { cohesion: 1, supplies: -3 }, flag: { vault_priority: "both" }, lean: { future: 2, living: 2 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"Both grids." Mira is already rerouting. "That holds until it doesn't. I'll tell you which week. I won't be early."` }] }
      ];
      if (!mandates.some(choice => canAffordEffects(choice.effects))) {
        mandates.push({ text: "No reserve can move. Record a dual mandate without reallocating power.", next: "status", flag: { vault_priority: "both" }, lean: { future: 1, living: 1 }, reply: [{ who: "mira", text: `The mandate goes on the board in your words. Nothing moves. Mira reads it twice and says nothing, which from Mira is a sentence.` }] });
      }
      return mandates;
    }
  },
  status: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.status(); // SUN-SECOND-TELLING-01
      const n = visibleLivingCrewCount();
      // SUN-RUN-TERMS-01: the report is the run's own, and the promise is made here.
      const terms = runTerms();
      const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
      let t = `You gather what remains of your people in the corridor outside medical.\n\n`;
      t += `${n} living besides you.`;
      if (!isAlive("rourke")) t += ` One body already cooling.`;
      t += `\n\n`;
      const roll = [];
      if (isAlive("lena")) roll.push(`Lena Voss, medical.`);
      if (isAlive("elias")) roll.push(`Elias Kane, security.`);
      if (isAlive("mira")) roll.push(`Mira Solis, drive systems.`);
      if (isAlive("amara")) roll.push(`Amara Vale, hydroponics.`);
      if (isAlive("sela")) roll.push(`Sela, twenty, no posting, who paints yellow suns on the bulkheads.`);
      if (roll.length) t += `The roll is short. ${roll.join(" ")}\n\n`;
      if (isAlive("mira")) {
        t += `Mira gives the report in a thin voice:\n\n"Primary drive offline. Auxiliary power only. Life support holding at ${weak ? "forty-six" : "sixty-two"} percent${state.flags.vault_priority === "living" ? ", and that is with the vault's share" : state.flags.vault_priority === "future" ? ". It would be higher if the vault were not ring-fenced" : ""}. Food and water: ${thin ? "three" : "five"} weeks at hard ration. Hull breach on Deck 3 ${weak ? "sealed, and opening again at the edges" : "sealed but temporary"}. Navigation half-blind. No destination."\n\n`;
      } else {
        t += `The systems board gives the report without a voice: drive offline, life support at ${weak ? "forty-six" : "sixty-two"} percent.\n\n`;
      }
      // SUN-OPENING-01: the two people you have just given orders to are already working to them. Text only.
      if (isAlive("elias")) {
        t += `"And no one is coming for us," Elias says.`;
        if (state.flags.elias_power === "high") t += ` He has a duty roster under one arm, the quotas already filled in.`;
        else if (state.flags.elias_power === "limited") t += ` He has brought no roster. He is waiting for you to order one.`;
        t += `\n\n`;
      }
      if (isAlive("lena") && state.flags.lena_authority === true) t += `The treatment list is already on the medical door, over Lena's signature alone.\n\n`;
      if (isAlive("lena") && state.flags.lena_authority === false) t += `The treatment list is in Lena's hand. The line for your signature is blank.\n\n`;
      if (isAlive("lena")) t += `Lena asks the question no one else will:\n\n"What are your orders, Commander?"`;
      else t += `Someone asks, without rank: "What are your orders?"`;
      if (terms && terms.promise) {
        t += `\n\nYou have the first one ready. "Nobody else dies."`;
        if (isAlive("elias")) t += `\n\n"That isn't an order, Commander," Elias says. "It's a wish."\n\n"Then get it done," you say. It gets half a laugh out of somebody at the back, and people stand up a little straighter.`;
      }
      return t;
    },
    choices: [
      { text: "Prioritize life support and hull. Everything else secondary.", next: "priority_repairs", effects: { integrity: 12, supplies: -7 }, flag: { priority: "repairs" }, lean: { living: 3 }, affinity: { mira: 6, amara: 4 } },
      { text: "Ration immediately. Strict. No exceptions.", next: "priority_ration", effects: { supplies: 10, cohesion: -8 }, flag: { priority: "ration" }, lean: { future: 2 }, affinity: { elias: 6, amara: -4 } },
      { text: "We need a destination. Find anything that can still be a world.", next: "priority_planet", effects: { cohesion: 5, supplies: -3 }, flag: { priority: "planet" }, lean: { future: 3, living: 2 }, affinity: { jiro: 8, sela: 6 } }
    ]
  },
});
