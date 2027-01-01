// Sunsplitter — scenes-39.js
// 0.28.1c size hygiene. Pure mechanical. early: intro_lena through status
// Strict scene shape only: text | choices | onEnter | image
// SUN-OTHER-OPENING-01 (L-067): the first orders, asked over something that you can hold. In a run told the first way Lena gives you the
// second key to the drug cabinet, Elias has left a line on his roster for you, and Mira gives you the only good fuse. The orders, their
// prices, flags and exits are the ones below; only their words are other. Never in an older save, which has no telling.
function opensOtherwise() { return state.flags.telling === "a"; }
function saidOtherwise(choices, others) { return opensOtherwise() ? choices.map((c, i) => others[i] ? { ...c, ...others[i] } : c) : choices; }

function cabinetText() {
  const rourke = {
    stayed: `Rourke is in a bag on the table behind her. She has written one extra word on the tag: attended.`,
    stopped: `Rourke is in a bag on the table behind her. There are two lines on the tag, under cause. The second one is your order.`,
    tried: `Rourke is in a bag on the table behind her, and the empty stabilizer cases are next to him, in the order she opened them.`,
    ignored: `There's a bag on the table behind her, with a tag on it. Rourke died while you were asking for a report.`
  }[state.flags.rourke] || `Rourke is in a bag on the table behind her.`;
  return `Lena has the drug cabinet open, and she's standing to one side, so that you can see in. ${rourke}

Lena: Two boxes on the top shelf. That's two bad infections. Please don't have three. One surgical kit under that. No anesthetics.

Lena: If another seal goes, the CO₂ climbs faster than I can treat it. You'd get stupid, and then quite cheerful.

She shuts the cabinet. It takes two keys to lock it. She pulls the bottom one out and holds it out to you, flat on her hand.

Lena: That was for the other doctor. It's so that nobody has to decide by themselves who gets the last box.

Lena: I'm quicker by myself. I'd like you to know that first. Do you want it?`;
}
function cabinetChoices(choices) {
  return saidOtherwise(choices, [
    { text: "Close her hand on it. She won't have to ask.",
      reply: [{ who: "lena", text: `Lena puts both of the keys on one string, and hangs it round her neck. She keeps hold of them for a moment, through her shirt. "Right," she says. "Then I'll try not to need it."` }] },
    { text: "Take the key. Nothing big gets done without you.",
      reply: [{ who: "lena", text: `"Then the last box waits for you," says Lena. "If you're asleep, I'll wake you. If you're at the far end of the ship, somebody will be lying here while you walk back. I'll write down how long it took."` }] }
  ]);
}

function rosterText() {
  const verdict = {
    stayed: `Elias: You gave him twelve minutes. I'm not saying it was wrong. There'll be another one, on a shift that needs those twelve minutes.`,
    stopped: `Elias: You stopped her. Most people would have let it run and called that kindness. The next one might be somebody you know.`,
    tried: `Elias: Forty-three minutes, and the last of what she had. There'll be a next one, and the shelf's empty.`
  }[state.flags.rourke] || `Elias: He was always going to die. That's fourteen hours that somebody else has to do.`;
  return `Elias Kane has taped a sheet of paper to the wall outside medical. It's a roster. There are five names across the top, and nobody has less than fourteen hours.

There was a sixth name, and he has rubbed it out. You can still read it. It says ROURKE.

${verdict}

Elias: This week they'll turn up, because they're frightened. Next week they'll be hungry, and somebody will stay in bed.

He puts the point of his pencil on the last line. ANYONE WHO DOESN'T TURN UP, it says, and then there's a space.

Elias: I've left that one for you. I know what I'd put. What happens to somebody who doesn't turn up?`;
}
function rosterChoices(choices) {
  return saidOtherwise(choices, [
    { text: "\"You decide.\" He runs security, and he sets the hours.",
      reply: [{ who: "elias", text: `NO SUPPER, he writes. He doesn't have to think about it. Then he puts the keys to the gun locker on his belt. "If there's a name, you hear it from me first," he says.` }] },
    { text: "\"Send them to me.\" Security stays with you.",
      reply: [{ who: "elias", text: `COMES TO SEE THE COMMANDER, he writes. He reads it over. Then he takes the whole roster down off the wall, and gives it to you, with the pencil, and the keys. "They'll come at three in the morning," says Elias. "They do."` }] }
  ]);
}

function fuseText() {
  const f = state.flags, met = ["stayed", "stopped", "tried"].includes(f.rourke);
  let t = `${met ? "Mira" : "Mira Solis, the drive engineer,"} is on the deck outside the sealed cargo section, with a fuse box open in front of her. She gives you a fuse. It's still warm.

Mira: Don't put that down anywhere. It's the only good one.

${{ stayed: `Mira: You stayed to the end, with Rourke. So you can see this.`, stopped: `Mira: You stopped it, with Rourke. See this before you stop anything else.`, tried: `Mira: You spent the last of it on Rourke. I would have too. Now see what else there's only one of.` }[f.rourke] || `Mira: You need to see this before you give any more orders.`}

She pushes the hatch open with her foot. There are glass cylinders along both walls, a long way back.

Mira: Embryos. I looked for us on the loading plan. We're under sundries.`;
  if (isAlive("elias")) t += `\n\nElias: ${f.elias_power === "high" ? `So that's what I'm guarding.` : f.elias_power === "limited" ? `Your corridors, Commander. Your cargo.` : `That's the real cargo.`} It eats first. That's how she was built.`;
  if (isAlive("lena")) t += `\n\nLena: We're also still alive. ${f.lena_authority === true ? `You gave me the living, and it's eleven degrees in the berths.` : f.lena_authority === false ? `I assume that needs your approval too. It's eleven degrees in the berths.` : `It's eleven degrees in the berths.`}`;
  return `${t}

There are two empty sockets in Mira's fuse box. One says VAULT. The other says BERTHS.

Mira: It won't carry both of them again. The other goes on the old line, at part power. Which one gets the good fuse?`;
}
function fuseChoices(choices) {
  if (!isAlive("mira")) return choices;
  return saidOtherwise(choices, [
    { text: "BERTHS. People will be warmer, and a few of the embryos won't last." },
    { text: "VAULT. Nothing in it is lost, and the berths stay cold, and everybody will know why." },
    { text: "Both. Have her make a second fuse, out of the stores.",
      reply: [{ who: "mira", text: `Mira makes it out of a door hinge and the copper from six good radios. It goes in next to the other one, and it hums. "That holds until it doesn't," she says. "I'll tell you which week. I won't be early."` }] }
  ]);
}

registerScenes({

  // SUN-SECOND-RUN-01: what you did for Rourke is the first thing Lena and Elias know about you, so each
  // meets you differently for it. Text only; the facts and the choices are the same on every route.
  intro_lena: {
    asks: () => [
      { who: "lena", say: "How long can you keep us going?", answer: "Lena: As long as nobody gets badly hurt. After two bad infections I've nothing left to give anybody." },
      { who: "lena", say: "Did Rourke have a chance?", answer: "Lena: No. He was in the docking ring when it tore. I counted for him anyway. Somebody should." }
    ],
    get text() {
      if (toldAgain()) return toldOtherwise("intro_lena"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-04
      if (opensOtherwise()) return cabinetText(); // SUN-OTHER-OPENING-01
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
    get choices() { return cabinetChoices([
      { text: "\"You decide. Don't wait for me.\"", next: "intro_elias", effects: { cohesion: 4, supplies: -3 }, flag: { lena_authority: true }, affinity: { lena: 15 }, trust: { lena: 12 }, reply: [{ who: "lena", text: `Lena: All right. Then I won't waste anything. I'll start with your time. Go on.` }, `She looks as if she'd had an argument ready, and now she has got to put it somewhere.`] },
      { text: "\"Ask me first. Every time.\"", next: "intro_elias", effects: { cohesion: -3, supplies: 2 }, flag: { lena_authority: false }, affinity: { lena: -8 }, trust: { lena: -10 }, reply: [{ who: "lena", text: `Lena: Then I'll be waking you up a lot. If somebody dies while I'm looking for you, that goes on the chart as well.` }, `She locks the shelf, and puts the key where you can both see it.`] }
    ]); },
    onEnter: () => { if (!state.dead.includes("rourke")) kill("rourke", "died while command was taken"); }
  },
  intro_elias: {
    asks: () => [
      { who: "elias", say: "What would you do first?", answer: "Elias: Lock up the guns. Count the food. Then stand where people can see me." },
      { who: "elias", say: "Do they trust you?", answer: "Elias: No. They do what I say, because I'm the one who turns up. Trust would be better." }
    ],
    get text() {
      if (toldAgain()) return toldOtherwise("intro_elias"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (opensOtherwise()) return rosterText(); // SUN-OTHER-OPENING-01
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
    get choices() { return rosterChoices([
      { text: "\"You keep them. Make people work.\"", next: "vault_reveal", effects: { integrity: 3, cohesion: -6 }, flag: { elias_power: "high", leadership_style: "hard" }, affinity: { elias: 12 }, trust: { elias: 15, lena: -5, tomas: -5 }, reply: [{ who: "elias", text: `Elias: It starts next shift. If anybody argues, you'll hear the name from me first.` }, `He doesn't thank you. He puts the keys on his belt.`] },
      { text: "\"I keep them. You ask me first.\"", next: "vault_reveal", effects: { cohesion: 3 }, flag: { elias_power: "limited", leadership_style: "balanced" }, affinity: { elias: 4 }, trust: { elias: 0 }, reply: [{ who: "elias", text: `Elias: Understood. When a corridor goes wrong at three in the morning, I'll be standing in it, waiting for you to get your boots on.` }, `He tries the handle again, although he knows it's shut.`] }
    ]); }
  },





  // PRE: intro_elias exit | WRITES: vault_priority, immediate resource allocation, ideology lean, affinity, trust; degraded floor preserves L-021
  // DEATH: none | DEAD SPEECH/APPEARANCE: all named speakers are present at this early fixed-roster beat
  // IMAGE: REUSE images/vault_reveal.jpg; ART-R2 remains separate
  vault_reveal: {
    get text() {
      if (toldAgain()) return toldOtherwise("vault_reveal"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-02
      if (opensOtherwise() && isAlive("mira")) return fuseText(); // SUN-OTHER-OPENING-01
      return `${isAlive("mira") ? `${["stayed", "stopped", "tried"].includes(state.flags.rourke) ? "Mira" : "Mira Solis, the drive engineer,"} stops you in the corridor outside the sealed cargo section.\n\n${{
      stayed: `"I saw you with Rourke. You need to see this before you give any more orders."`,
      stopped: `She says it to the hatch, not to you. "You need to see this before you stop anything else."`,
      tried: `"You spent the last of it on him. I would have too. Now you need to see what else is on the books."`
    }[state.flags.rourke] || `"You need to see this before you give any more orders."`}` : ""}\n\n${isAlive("mira") ? `She opens a hatch.` : ""} Cold air rolls out. Rows of cylinders line the walls, each one marked with a genetic code and a percentage. Below them are sealed drums of soil starters.\n\n${isAlive("mira") ? `"This is what the Sunsplitter was built for. I looked for us on the loading plan. We're under 'sundries.'"` : ""}\n\nThe panel says EMBRYOS VIABLE — 100%. The crew manifest next to it is empty.\n\n${isAlive("elias") ? `${state.flags.elias_power === "high" ? `Elias stands in the doorway with the locker keys on his belt. "Now you know what I'm guarding.` : state.flags.elias_power === "limited" ? `Elias stops at the threshold and does not come in. "Your corridors, Commander. Your cargo. Now you know what it is.` : `Elias stands in the doorway, arms folded. "Now you know what the real cargo is.`} It eats first. That's how she was built."` : ""}\n\n${isAlive("lena") ? `Lena, from behind you: "${state.flags.lena_authority === true ? "You gave me the living. I intend to keep them." : state.flags.lena_authority === false ? "We are also still alive. I assume that needs your approval too." : "We are also still alive."} Don't forget which side of the glass you're on."` : ""}\n\nThere isn't enough to go round. Something has to go short first, and it's you who says which.`;
    },
    get choices() {
      const mandates = [
        { text: "Warm the crew. The vault gives up some power, and a few embryos won't last.", next: "status", effects: { cohesion: 4, embryos: -5 }, flag: { vault_priority: "living" }, lean: { living: 6 }, affinity: { lena: 8, tomas: 10, elias: -6 }, trust: { lena: 10, tomas: 12, elias: -8, jiro: -4 }, reply: [{ who: "mira", text: `Mira turns a dial, and something behind the wall drops by half a note. "That's twelve percent of the vault's power," she says. "It'll cost some of the embryos. I'll put the number up every day."` }, { who: "lena", text: `Behind you, Lena breathes out. She'd been holding that since the hatch opened.` }] },
        { text: "Protect the vault. No embryos are lost, and the crew stay cold.", next: "status", effects: { cohesion: -3 }, flag: { vault_priority: "future" }, lean: { future: 6 }, affinity: { elias: 10, jiro: 8, lena: -6, tomas: -8 }, trust: { elias: 12, jiro: 10, lena: -6, tomas: -10 }, reply: [{ who: "elias", text: `"That's right," says Elias. He goes off to tell people why their bunks are going to be cold. He'd sooner that they shouted at him.` }, { who: "lena", text: `Lena stays at the glass. "Write down that we chose," she says. "Not that it happened to us. That we chose."` }] },
        { text: "Do both for now, and pay for it out of the stores.", next: "status", effects: { cohesion: 1, supplies: -3 }, flag: { vault_priority: "both" }, lean: { future: 2, living: 2 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"Both," says Mira. She has the panel open already. "That holds until it doesn't. I'll tell you which week. I won't be early."` }] }
      ];
      if (!mandates.some(choice => canAffordEffects(choice.effects))) {
        mandates.push({ text: "There's nothing to move. Say that it's both, and leave the power where it is.", next: "status", flag: { vault_priority: "both" }, lean: { future: 1, living: 1 }, reply: [{ who: "mira", text: `It goes up on the board, in your words. Nothing moves. Mira reads it twice. "That's nicely put," she says.` }] });
      }
      return fuseChoices(mandates);
    }
  },
  status: {
    get text() {
      const told = toldOtherwise("status"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-01
      if (told) return told;
      const n = visibleLivingCrewCount();
      // SUN-RUN-TERMS-01: the report is the run's own, and the promise is made here.
      const terms = runTerms();
      const weak = !!(terms && terms.slip.integrity), thin = !!(terms && terms.slip.supplies);
      const lena = isAlive("lena"), elias = isAlive("elias");
      let t = `You get them all together in the corridor outside medical. There ${n === 1 ? "is one" : `are ${numberWord(n)}`}, and you.${isAlive("rourke") ? `` : ` Rourke is behind the door. You counted him before you could stop yourself.`}`;
      const roll = [];
      if (lena) roll.push(`Lena Voss, medical.`);
      if (elias) roll.push(`Elias Kane, security.`);
      if (isAlive("mira")) roll.push(`Mira Solis, the drive.`);
      if (isAlive("amara")) roll.push(`Amara Vale, hydroponics.`);
      if (isAlive("sela")) roll.push(`Sela, who's twenty, and hasn't got a post, and paints yellow suns on the bulkheads.`);
      if (roll.length) t += `\n\n${roll.join(" ")}`;
      if (isAlive("sela")) t += `\n\nSela: They are circles.`; // SUN-GEMINI-FULL-05: her first words
      if (isAlive("mira")) t += `\n\nMira: The main drive's off. Life support is at ${weak ? "forty-six" : "sixty-two"} percent${state.flags.vault_priority === "living" ? ", and that's counting what you gave it out of the vault" : state.flags.vault_priority === "future" ? ". It would be more if I were allowed to touch the vault" : ""}. There's food and water for ${thin ? "three" : "five"} weeks, on hard rations.

Mira: The hole on Deck 3 is sealed${weak ? ", and it has started to open again at the edges" : ", for now"}. And we aren't going anywhere. There isn't anywhere that we've said.`;
      else t += `\n\nNobody reads out the report. It's on the systems board. The drive's off, and life support is at ${weak ? "forty-six" : "sixty-two"} percent.`;
      // SUN-OPENING-01: the two people you have just given orders to are already working to them. Text only.
      if (elias) t += `\n\nElias: And nobody's coming for us.${state.flags.elias_power === "high" ? opensOtherwise() ? ` The last line of my roster's filled in.` : ` I've done a duty roster. Everybody's hours are on it.`
        : state.flags.elias_power === "limited" ? opensOtherwise() ? ` You've got the roster, Commander. I only say so.` : ` I haven't done a roster. I'm waiting to be asked for one.` : ``}`;
      const list = lena && state.flags.lena_authority === true ? opensOtherwise() ? `The treatment list's on the door, and I've got both the keys. ` : `The treatment list's up on the door. I've signed it by myself. `
        : lena && state.flags.lena_authority === false ? opensOtherwise() ? `The treatment list's on the door. I saw you check your pocket for that key. ` : `I've got the treatment list here. There's a line on it for you, and it's empty. ` : ``; // SUN-THIRD-READING-01
      if (terms && terms.promise) {
        t += `\n\n${lena ? `Lena: ${list}Nobody else is going to ask, so I will. What are your orders?` : `Somebody asks you for your orders.`}\n\nYou have the first one ready.\n\nYou: Nobody else dies.`;
        if (elias) t += `\n\nElias: That isn't an order, Commander. It's a wish.\n\nYou: Then get it done.`;
        t += `\n\nIt gets half a laugh out of somebody at the back, and people stand up a little straighter.\n\n${lena ? `Lena: And the second one?` : `And the second one?`}`;
      } else t += `\n\n${lena ? `Lena: ${list}Nobody else is going to ask, so I will. What are your orders, Commander?` : `They're all looking at you. What are your orders?`}`;
      return t;
    },
    choices: [
      { text: "Mend the ship first: air and hull.", next: "priority_repairs", effects: { integrity: 12, supplies: -7 }, flag: { priority: "repairs" }, lean: { living: 3 }, affinity: { mira: 6, amara: 4 } },
      { text: "Ration the food first. Half portions, for everybody.", next: "priority_ration", effects: { supplies: 10, cohesion: -8 }, flag: { priority: "ration" }, lean: { future: 2 }, affinity: { elias: 6, amara: -4 } },
      { text: "Find us somewhere to go first.", next: "priority_planet", effects: { cohesion: 5, supplies: -3 }, flag: { priority: "planet" }, lean: { future: 3, living: 2 }, affinity: { jiro: 8, sela: 6 } }
    ]
  },
});
