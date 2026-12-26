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
  return `Dr. Lena Voss has the drug cabinet open, and she's standing to one side, so that you can see in.

${rourke}

There are two boxes on the top shelf. "Antibiotics," she says. "That's two bad infections. Please don't have three." There's one surgical kit under that. The bottom shelf has a label on it that says ANESTHETICS, and it's empty. "If another seal goes, the CO₂ climbs faster than I can treat it. You'd get stupid, and then quite cheerful."

She shuts the cabinet. It takes two keys to lock it, one above the other. She pulls the bottom one out and holds it out to you, flat on her hand.

"That was for the other doctor," says Lena. "We were supposed to have one. It's so that nobody has to decide by themselves who gets the last box."

You don't take it yet.

"I'm quicker by myself," she says. "I'd like you to know that first."`;
}
function cabinetChoices(choices) {
  return saidOtherwise(choices, [
    { text: "Close her hand on it. She doesn't have to ask you.",
      reply: [{ who: "lena", text: `Lena puts both of the keys on one string, and hangs it round her neck. She keeps hold of them for a moment, through her shirt. "Right," she says. "Then I'll try not to need it."` }] },
    { text: "Take the key. Nothing big gets done without you.",
      reply: [{ who: "lena", text: `"Then the last box waits for you," says Lena. "If you're asleep, I'll wake you. If you're at the far end of the ship, somebody will be lying here while you walk back. I'll write down how long it took."` }] }
  ]);
}

function rosterText() {
  const verdict = {
    stayed: `"You gave him twelve minutes," says Elias. "I'm not saying it was wrong. There'll be another one, on a shift that needs those twelve minutes."`,
    stopped: `"You stopped her," says Elias. "Most people would have let it run and called that kindness. The next one might be somebody you know."`,
    tried: `"Forty-three minutes," says Elias, "and the last of what she had. There'll be a next one, and the shelf's empty."`
  }[state.flags.rourke] || `"He was always going to die," says Elias. "That's fourteen hours that somebody else has to do."`;
  return `Elias Kane has taped a sheet of paper to the wall outside medical. He has ruled it into columns with the edge of his badge.

It's a roster. There are five names across the top, and his own comes first. Nobody has less than fourteen hours. There was a sixth name, and he has rubbed it out. You can still read it. It says ROURKE.

${verdict}

There's blood on his cuff. He has tried to get it out with cold water.

"This week they'll turn up, because they're frightened," he says. "Next week they'll be hungry, and somebody will stay in bed." He puts the point of his pencil on the last line. ANYONE WHO DOESN'T TURN UP, it says, and then there's a space. "I've left that one for you. I know what I'd put."`;
}
function rosterChoices(choices) {
  return saidOtherwise(choices, [
    { text: "\"Put what you'd put.\" He runs security, and he sets the hours.",
      reply: [{ who: "elias", text: `NO SUPPER, he writes. He doesn't have to think about it. Then he takes the keys to the gun locker off their hook, and puts them on his belt. "If there's a name, you hear it from me first," he says. "You won't like it. You'll hear it."` }] },
    { text: "\"Comes to see the Commander.\" Security stays with you. No freelancing.",
      reply: [{ who: "elias", text: `COMES TO SEE THE COMMANDER, he writes. He reads it over. Then he takes the whole roster down off the wall, and gives it to you, with the pencil. "They'll come at three in the morning," says Elias. "They do."` }] }
  ]);
}

function fuseText() {
  const f = state.flags, met = ["stayed", "stopped", "tried"].includes(f.rourke);
  let t = `${met ? "Mira" : "Mira Solis, the drive engineer,"} is sitting on the deck outside the sealed cargo section, with a fuse box open in front of her. She gives you a fuse. It's as long as your hand, and it's still warm.

"Don't put that down anywhere," she says. "It's the only good one."

${{ stayed: `She was there, with Rourke. "You stay to the end of things," she says. "So you can see this."`, stopped: `She was there, with Rourke. "You need to see this before you stop anything else," she says.`, tried: `She was there, with Rourke. "You spent the last of it on him. I would have too," she says. "Now you need to see what else there's only one of."` }[f.rourke] || `"You need to see this before you give any more orders," she says.`}

She pushes the hatch open with her foot. Cold air rolls out. There are glass cylinders along both of the walls, row after row, a long way back. Each one has a code on it, and a percentage. Under them are drums of soil and seed.

"Embryos," says Mira. "This is what the Sunsplitter was built for. I looked for us on the loading plan. We're under 'sundries.'"

The panel inside says EMBRYOS VIABLE — 100%. There's a place on it for a list of the crew. It's blank.`;
  if (isAlive("elias")) t += `\n\n${f.elias_power === "high" ? `Elias is in the doorway, with the locker keys on his belt. "Now you know what I'm guarding," he says.` : f.elias_power === "limited" ? `Elias stops outside, and he doesn't come in. "Your corridors, Commander. Your cargo," he says.` : `Elias is in the doorway. "That's the real cargo," he says.`} "It eats first. That's how she was built."`;
  if (isAlive("lena")) t += `\n\n"We're also still alive," says Lena, from behind you. ${f.lena_authority === true ? `She has got the keys in her hand. "You gave me the living, and it's eleven degrees in the berths."` : f.lena_authority === false ? `"I assume that needs your approval too. It's eleven degrees in the berths."` : `"It's eleven degrees in the berths."`}`;
  return `${t}

There are two empty sockets in Mira's fuse box, one next to the other. One says VAULT. The other says BERTHS. "They were both on that fuse," she says. "It won't carry the two of them again. Whichever one doesn't get it goes on the old line, at part power. I took it out twenty minutes ago. I've kept it, because putting it back is choosing."

They're all looking at your hand.`;
}
function fuseChoices(choices) {
  if (!isAlive("mira")) return choices;
  return saidOtherwise(choices, [
    { text: "BERTHS. People will be warmer, and a few of the embryos won't last." },
    { text: "VAULT. Nothing in it is lost, and the berths stay cold, and everybody will know why." },
    { text: "Both. Have her make a second one, out of the stores.",
      reply: [{ who: "mira", text: `Mira makes it out of a door hinge and the copper from six good radios. It goes in next to the other one, and it hums. "That holds until it doesn't," she says. "I'll tell you which week. I won't be early."` }] }
  ]);
}

registerScenes({

  // SUN-SECOND-RUN-01: what you did for Rourke is the first thing Lena and Elias know about you, so each
  // meets you differently for it. Text only; the facts and the choices are the same on every route.
  intro_lena: {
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
      { text: "Medicine is hers. She doesn't have to ask you.", next: "intro_elias", effects: { cohesion: 4, supplies: -3 }, flag: { lena_authority: true }, affinity: { lena: 15 }, trust: { lena: 12 }, reply: [{ who: "lena", text: `"All right," says Lena. She looks as if she'd had an argument ready, and now she has got to put it somewhere. "Then I won't waste anything. I'll start with your time. Go on."` }] },
      { text: "Anything major, she asks you first. There's too little left.", next: "intro_elias", effects: { cohesion: -3, supplies: 2 }, flag: { lena_authority: false }, affinity: { lena: -8 }, trust: { lena: -10 }, reply: [{ who: "lena", text: `Lena dries her hands before she answers, one and then the other. "Then I'll be waking you up a lot," she says. "And if somebody dies while I'm looking for you, that goes on the chart as well. I'll put the time you signed."` }] }
    ]); },
    onEnter: () => { if (!state.dead.includes("rourke")) kill("rourke", "died while command was taken"); }
  },
  intro_elias: {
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
      { text: "Give him the keys, and the right to make people work.", next: "vault_reveal", effects: { integrity: 3, cohesion: -6 }, flag: { elias_power: "high", leadership_style: "hard" }, affinity: { elias: 12 }, trust: { elias: 15, lena: -5, tomas: -5 }, reply: [{ who: "elias", text: `Elias doesn't thank you. He takes the keys to the gun locker off their hook, and puts them on his belt. "It starts next shift," he says. "If anybody argues, you'll hear the name from me before you hear it from them. That's the only favor I do."` }] },
      { text: "You'll keep the keys yourself. He asks you first.", next: "vault_reveal", effects: { cohesion: 3 }, flag: { elias_power: "limited", leadership_style: "balanced" }, affinity: { elias: 4 }, trust: { elias: 0 }, reply: [{ who: "elias", text: `"Understood," says Elias. He tries the handle again, although he knows it's shut. "They're your corridors. When one of them goes wrong at three in the morning, I'll be standing in it, waiting for you to get your boots on."` }] }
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
    }[state.flags.rourke] || `"You need to see this before you give any more orders."`}` : ""}\n\n${isAlive("mira") ? `She opens a secondary hatch.` : ""} Cold air rolls out. Rows of cryogenic cylinders line the walls, each one marked with a genetic code and a viability percentage. Below them, sealed containers of soil starters, fertilizer compounds, and genetic archives.\n\n${isAlive("mira") ? `"This is what the Sunsplitter was built for. Embryos, archives, soil starters. I looked for us on the loading plan. We're under 'sundries.'"` : ""}\n\nThe monitoring panel still cycles: EMBRYOS VIABLE — 100%. POWER DRAW — STABLE. Empty crew manifests scroll in a side pane and nobody has had the nerve to clear them.\n\n${isAlive("elias") ? `${state.flags.elias_power === "high" ? `Elias stands in the doorway with the locker keys on his belt. "Now you know what I'm guarding.` : state.flags.elias_power === "limited" ? `Elias stops at the threshold and does not come in. "Your corridors, Commander. Your cargo. Now you know what it is.` : `Elias stands in the doorway, arms folded. "Now you know what the real cargo is.`} It eats first. That's how she was built."` : ""}\n\n${isAlive("lena") ? `Lena, from behind you: "${state.flags.lena_authority === true ? "You gave me the living. I intend to keep them." : state.flags.lena_authority === false ? "We are also still alive. I assume that needs your approval too." : "We are also still alive."} Don't forget which side of the glass you're on."` : ""}\n\nThere isn't enough to go round. Something has to go short first, and it's you who says which.`;
    },
    get choices() {
      const mandates = [
        { text: "Living priority: give the berths some of the vault's power. People will be warmer, and a few of the embryos won't last.", next: "status", effects: { cohesion: 4, embryos: -5 }, flag: { vault_priority: "living" }, lean: { living: 6 }, affinity: { lena: 8, tomas: 10, elias: -6 }, trust: { lena: 10, tomas: 12, elias: -8, jiro: -4 }, reply: [{ who: "mira", text: `Mira turns a dial, and something behind the wall drops by half a note. "Twelve percent off the vault," she says. "It'll cost some of them. I'll put the number up every day, so that nobody has to come and ask me."` }, { who: "lena", text: `Behind you, Lena breathes out. She'd been holding that since the hatch opened.` }] },
        { text: "Future priority: leave the vault every watt it has. Nothing in it is lost, and the berths stay cold, and everybody will know why.", next: "status", effects: { cohesion: -3 }, flag: { vault_priority: "future" }, lean: { future: 6 }, affinity: { elias: 10, jiro: 8, lena: -6, tomas: -8 }, trust: { elias: 12, jiro: 10, lena: -6, tomas: -10 }, reply: [{ who: "elias", text: `"That's right," says Elias. He goes off to tell people why their bunks are going to be cold. He'd sooner that they shouted at him.` }, { who: "lena", text: `Lena stays at the glass. "Write down that we chose," she says. "Not that it happened to us. That we chose."` }] },
        { text: "Dual mandate: keep them both going for now, and pay for it out of the stores.", next: "status", effects: { cohesion: 1, supplies: -3 }, flag: { vault_priority: "both" }, lean: { future: 2, living: 2 }, affinity: { mira: 6 }, reply: [{ who: "mira", text: `"Both," says Mira. She has the panel open already. "That holds until it doesn't. I'll tell you which week. I won't be early."` }] }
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
      let t = `You get them all together in the corridor outside medical. It doesn't need to be a big corridor.\n\n`;
      t += `There ${n === 1 ? "is one" : `are ${numberWord(n)}`}, and you.`;
      if (!isAlive("rourke")) t += ` Rourke is behind the door. You counted him before you could stop yourself.`;
      t += `\n\n`;
      const roll = [];
      if (isAlive("lena")) roll.push(`Lena Voss, medical.`);
      if (isAlive("elias")) roll.push(`Elias Kane, security.`);
      if (isAlive("mira")) roll.push(`Mira Solis, the drive.`);
      if (isAlive("amara")) roll.push(`Amara Vale, hydroponics.`);
      if (isAlive("sela")) roll.push(`Sela, who's twenty, and hasn't got a post, and paints yellow suns on the bulkheads.`);
      if (roll.length) t += `You go through them in your head, the way you'd go round a house last thing at night. ${roll.join(" ")}\n\n`;
      if (isAlive("mira")) {
        t += `Mira does the report. She does it quite fast, as if that would help.\n\n"The main drive's off," she says. "We're on auxiliary. Life support is at ${weak ? "forty-six" : "sixty-two"} percent${state.flags.vault_priority === "living" ? ", and that's counting what you gave it out of the vault" : state.flags.vault_priority === "future" ? ". It would be more if I were allowed to touch the vault" : ""}. There's food and water for ${thin ? "three" : "five"} weeks, on hard rations. The hole on Deck 3 is sealed${weak ? ", and it has started to open again at the edges" : ", for now"}. Navigation sees about half of what it should. And we aren't going anywhere. I mean that there isn't anywhere that we've said."\n\n`;
      } else {
        t += `Nobody reads out the report. It's on the systems board. The drive's off, and life support is at ${weak ? "forty-six" : "sixty-two"} percent.\n\n`;
      }
      // SUN-OPENING-01: the two people you have just given orders to are already working to them. Text only.
      if (isAlive("elias")) {
        t += `"And nobody's coming for us," says Elias.`;
        if (state.flags.elias_power === "high") t += ` ${opensOtherwise() ? `The roster's back up on the wall behind him, and the last line has been filled in.` : `He has a duty roster under one arm, with everybody's hours on it.`}`;
        else if (state.flags.elias_power === "limited") t += opensOtherwise() ? ` He's looking at the roster in your hand, and waiting for you to say what's on it.` : ` He hasn't brought a roster. He's waiting for you to ask for one.`;
        t += `\n\n`;
      }
      if (isAlive("lena") && state.flags.lena_authority === true) t += opensOtherwise() ? `The treatment list is already on the medical door. There are two keys on a string round Lena's neck, and only one person has signed.\n\n` : `The treatment list is already up on the medical door. Lena has signed it by herself.\n\n`; // SUN-THIRD-READING-01
      if (isAlive("lena") && state.flags.lena_authority === false) t += opensOtherwise() ? `The treatment list is on the medical door. The key to the bottom lock is in your pocket, and she has seen you check that it still is.\n\n` : `Lena's holding the treatment list. There's a line on it for you, and it's empty.\n\n`;
      if (isAlive("lena")) t += `Nobody else is going to ask, so Lena does.\n\n"What are your orders, Commander?"`;
      else t += `"What are your orders?" somebody says.`;
      if (terms && terms.promise) {
        t += `\n\nYou have the first one ready. "Nobody else dies."`;
        if (isAlive("elias")) t += `\n\n"That isn't an order, Commander," Elias says. "It's a wish."\n\n"Then get it done," you say. It gets half a laugh out of somebody at the back, and people stand up a little straighter.`;
      }
      return t;
    },
    choices: [
      { text: "The air and the hull. Everything else can wait.", next: "priority_repairs", effects: { integrity: 12, supplies: -7 }, flag: { priority: "repairs" }, lean: { living: 3 }, affinity: { mira: 6, amara: 4 } },
      { text: "Ration everything, from now. No exceptions.", next: "priority_ration", effects: { supplies: 10, cohesion: -8 }, flag: { priority: "ration" }, lean: { future: 2 }, affinity: { elias: 6, amara: -4 } },
      { text: "We need a destination. Find anything that can still be a world.", next: "priority_planet", effects: { cohesion: 5, supplies: -3 }, flag: { priority: "planet" }, lean: { future: 3, living: 2 }, affinity: { jiro: 8, sela: 6 } }
    ]
  },
});
