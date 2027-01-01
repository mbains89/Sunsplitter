// Sunsplitter — scenes-02.js
// The lower ring: cut_out, vent, self_risk. SUN-WEAK-SCENES-01 gave each of them an order to give in the middle of it,
// where there had been one button, and the run remembers the answer in flags.ring.
// Strict scene shape only: text | choices | onEnter | image

// flags.ring, by route: cut "sela" | "amara" | "both"; vent "named" | "fault" | "carried"; self "mask_sela" |
// "mask_amara" | "mask_kept"; lent "slept_you" | "slept_elias" | "slept_none". Nothing here changes who lives. Read by aftermath, vault_voice, arc_living_1,
// act2_tether_manifest, faction_split, breath_hub, faction_split and the endings.
function ringBothInside() { return isAlive("amara") && isAlive("sela"); }

// SUN-OTHER-SIDE-01: in every second run Mira's cutting torch is in there with them, so nobody can cut from this side. Giving them the rest of the ship's
// air, so that Sela has time to do it from hers, stands in the place of cutting. A first run and a third have the order that they always had.
function torchInside() { return bigRun() && state.flags.round === "2" && everybodyEarly(); }

// SUN-CUT-CLEAR-01: who is behind the wall, why there's a hurry, and what you have just ordered, before anybody talks.
function cutWhy() {
  const mira = isAlive("mira");
  return `${ringBothInside() ? "Amara and Sela are" : "There are people"} shut in the lower ring, behind a wall that has bent. The air in there is going bad, and they have less than four minutes. You've ${mira ? "told Mira to" : "given the order to"} cut a hole in the wall and get them out.`;
}

// One line in an ending. Each is about somebody, so it goes with them.
function ringEndingLine() {
  const pair = isAlive("amara") && isAlive("sela");
  const line = {
    sela: pair && `Sela still takes Amara by the wrist on ladders. Amara has stopped asking for it back.`,
    amara: isAlive("sela") && `You got Amara out of the lower ring first, and Sela waited fifty-one seconds by herself. She can still tell you how long that is. It isn't a complaint.`,
    both: pair && `Amara and Sela have the same scar, on opposite shoulders. When they stand side by side it joins up.`,
    mask_sela: isAlive("sela") && `The mask still hangs by the lower hatch, washed. There's a minute left in it. Sela checks.`,
    mask_amara: isAlive("amara") && `Amara tells the one about the goats whenever somebody's in medbay. It has got longer. You come out of it well.`,
    mask_kept: isAlive("sela") && `Sela has a cough when it's cold. She still looks sorry that you've heard.`,
    slept_you: isAlive("sela") && `Some mornings you look at the back of your hand before you're properly awake. There's nothing on it. There was a circle there once.`,
    slept_elias: isAlive("amara") && isAlive("elias") && `Amara still brings Elias soup when he hasn't asked for it. He still tells her that he said to vent it. She tells him to eat.`,
    slept_none: isAlive("sela") && `The square that Sela cut out of the wall hangs in the galley. Somebody has put hooks in it, and it's where the cups go.`,
    named: `There are four lines in the log for the lower ring, with your name under them. Nobody has ever added anything.`,
    fault: state.flags.reckon === "memory" ? `Somebody has crossed out PRESSURE FAILURE in the log. What they've written over it is true.`
      : `In the log, the lower ring is still a pressure failure. It is very neatly written.`,
    carried: `People still walk the long way round the lower ring. You go through it once a week, and you don't take anybody.`
  }[state.flags.ring];
  return line || "";
}

registerScenes({

  // PRE: lower-ring crisis cut route | WRITES: flags.ring, trust and affinity by choice; one choice costs integrity
  // DEATH: none here | DEAD SPEECH/APPEARANCE: Jiro text is isAlive-gated; Amara/Sela are survivors on this route
  // IMAGE: REUSE images/cut_out.jpg; no new art request
  cut_out: {
    get text() {
      const mira = isAlive("mira");
      let t = `${cutWhy()}\n\n${mira ? `Mira starts cutting before you've finished saying it.` : `The cutting starts before you've finished saying it.`} The wall comes out a strip at a time, and every strip screams.`;
      if (!ringBothInside()) return `${t}\n\nThey come out alive.`;
      t += `\n\nAfter two minutes there's a hole as big as a tea tray. Amara pushes Sela up to it.\n\nAmara: Take Sela first. She's half my size. She'll fit through it now.\n\nSela: Take Amara first. She has breathed more of the bad air than I have, and she is not telling you. I can wait. I am good at it.\n\nAmara's lips are gray.`;
      if (isAlive("jiro")) t += `\n\nJiro is in there too, holding the lamp for them. He has already said that he'll go last.`;
      t += `\n\n${mira ? `Mira: Only one of them fits through now. In another minute it'll be big enough for both, if they can last another minute. Who comes out first?` : `Only one of them fits through now. In another minute it'll be big enough for both, if they can last another minute. Who comes out first?`}`;
      return t;
    },
    get choices() {
      if (!ringBothInside()) return [{ text: "Send them to triage. The cut is already paid.", next: "aftermath" }];
      return [
        { text: "\"Get Sela out first.\"", next: "aftermath", flag: { ring: "sela" }, trust: { amara: 6 }, affinity: { sela: 2 },
          reply: [`Sela comes through with her arms over her head, the way you'd dive, and leaves a sleeve behind. Then she turns round and puts both hands back into the hole. She gets hold of Amara's wrist, and she keeps hold of it until the rest of the metal goes.`] },
        { text: "\"Get Amara out first.\"", next: "aftermath", flag: { ring: "amara" }, trust: { sela: 6 }, affinity: { amara: 2 },
          reply: [`Amara calls you something you haven't been called since school, and she comes. It takes two people to pull. Then there is only Sela in there, for as long as it takes to cut one more strip. When it falls, she's standing in the middle of the floor with her eyes shut. She's counting.`] },
        { text: "\"Cut a bigger hole, and bring them both.\"", next: "aftermath", effects: { integrity: -2 }, flag: { ring: "both" }, trust: { amara: 3, sela: 3 },
          reply: [`${isAlive("mira") ? "Mira goes" : "The torch goes"} straight through a frame that was holding up the deck above. It takes a minute and ten. When they come they come together, with their arms round each other, and it's a while before anybody can see which of them is hurt.`] }
      ];
    }
  },
  // PRE: lower-ring crisis vent route | WRITES: onEnter kills Amara/Sela and present-or-recovered Jiro, writes marks/memory; flags.ring, trust, cohesion and supplies by choice
  // DEATH: Amara/Sela and present-or-recovered Jiro die on entry | DEAD SPEECH/APPEARANCE: names are the authored memorial list for those killed here
  // IMAGE: REUSE images/vent.jpg; no new art request
  vent: {
    get text() {
      // 0.22.0: only name those present / killed here
      const names = ["Amara"];
      if (isAlive("jiro") || isRecovered("jiro")) names.push("Jiro");
      names.push("Sela");
      // SUN-RING-VOICES-01: she had asked to be told.
      let t = (state.flags.said_wall === "asked"
        ? `You say it to them first. It takes five words. Then you give the order.\n\nThe section seals. The vents open. You've left the channel open, so that there's somebody on the other end of it. The noise lasts eleven seconds.`
        : `You give the order.\n\nThe section seals. The vents open. The screaming on the intercom lasts eleven seconds.`) + `\n\nThen only the sound of the ship.\n\n${inWords(names)} are dead.${state.promises.amara === "made" ? ` You'd promised Amara that you wouldn't vent anybody who was still breathing. It's in her book, with the date. The book is in there with her.` : ""}\n\nSela was twenty years old. There's a yellow circle on the bulkhead, above the hatch. She must have done it on her way in this morning.`;
      if (isAlive("lena")) t += `\n\nLena goes back to work. She's counting out bandages. There isn't anybody to put them on.`;
      if (isAlive("elias")) t += `\n\nElias puts a hand on your shoulder and leaves it there.\n\nElias: I can put it down as a pressure failure. It was one, by the end. ${isAlive("lena") && isAlive("mira") ? `The only people who know different were in this room.` : `Nobody who wasn't in this room ever has to ask.`}\n\nElias: It wants writing up, Commander. What do I write?`;
      else t += `\n\nThe log is waiting for a cause. It has offered you one already, because it always does. PRESSURE FAILURE, it says. CONFIRM?`;
      return t;
    },
    choices: [
      { text: "Write the truth in the log. You gave the order.", next: "aftermath", flag: { ring: "named" }, trust: { lena: 6, mira: 4 },
        reply: [`You write it yourself. It takes four lines.`, { who: "elias", text: `Elias reads it over your shoulder. He doesn't tell you that it's a mistake. "Two L's in Vale?" he says. There aren't, and you fix it.` }] },
      { text: "Write that it was an accident.", next: "aftermath", effects: { cohesion: 3 }, flag: { ring: "fault" }, trust: { elias: 5, lena: -6, mira: -4 },
        reply: [{ who: "elias", text: `Elias has the neatest handwriting on the ship. By the time that he has finished, it isn't anybody's fault.` }, { who: "lena", text: `Lena signs where he shows her. She presses so hard that the pen goes through.` }] },
      { text: "Write nothing yet. Go in and bring out their bodies.", next: "aftermath", effects: { supplies: -2 }, flag: { ring: "carried" }, trust: { lena: 3, mira: 3 }, lean: { living: 1 },
        reply: [`It's four hours before the door will open. They're just inside it. Amara has got her arms round Sela, and she has put her own back to the vent.`, `It takes you two trips. You don't let anybody help.`] }
    ],
    onEnter: () => {
      kill("amara", "vented with the lower ring");
      if (isAlive("jiro") || isRecovered("jiro")) kill("jiro", "vented with the lower ring");
      kill("sela", "vented at twenty");
      if (isAlive("tomas")) mark("tomas", "grief");
      mark("lena", "watched_vent");
      mark("elias", "approved_vent");
      remember("Amara's key still on the deck. Sela's yellow circle still on the bulkhead.");
    }
  },
  // PRE: lower-ring crisis, the Commander goes in | WRITES: flags.ring, trust and affinity by choice | DEATH: none
  // IMAGE: unchanged binding
  self_risk: {
    get text() {
      let t = `${ringBothInside() ? `You go into the lower ring yourself, to get Amara and Sela out.` : `You go into the lower ring yourself, to get them out.`}\n\n${isAlive("mira") && isAlive("elias") ? `Mira talks you through it, and Elias takes the other bar.` : `You find a bar, and something to lean on.`} There's a service hatch at the back of the section. It opens about a foot, and stops. You go in on your stomach.\n\n`;
      if (!ringBothInside()) return `${t}You get them out. The ones who were behind the bulkhead are breathing.`;
      t += `Inside, you can't see your own hands. You find Sela by crawling into her feet. Amara is on the floor, and she's still giving instructions.\n\nYou've got one mask, and it's on your face. There are about three minutes in it. The hatch is eleven meters behind you.\n\nWho wears the mask?`;
      return t;
    },
    get choices() {
      if (!ringBothInside()) return [{ text: "Get up. The crew needs to see you upright.", next: "aftermath" }];
      return [
        { text: "Give Sela your mask.", next: "aftermath", flag: { ring: "mask_sela" }, trust: { sela: 8 }, affinity: { sela: 4 },
          reply: [`She shakes her head, and you put it on her anyway. It's a long eleven meters. You do the first eight with your eyes shut. You don't remember the last three.`, { who: "elias", text: `Elias does. He had you by the belt.` }] },
        { text: "Give Amara your mask.", next: "aftermath", flag: { ring: "mask_amara" }, trust: { amara: 8 }, affinity: { amara: 4 },
          reply: [`Amara stops giving instructions. You and Sela take an arm each. After a while you can't feel your hands, and you only know that you're still pulling because Sela says so.`, { who: "sela", text: `Sela: Pull. Pull. Pull.` }] },
        { text: "Keep it on. You need it to carry them out.", next: "aftermath", flag: { ring: "mask_kept" }, trust: { mira: 4, elias: 4 },
          reply: [`You get Amara over one shoulder, and you take Sela by the hand. You don't look at their faces. They're both looking at the mask. It takes ninety seconds, and all three of you come out of the hatch, and you're the only one who can stand up.`] }
      ];
    }
  },
  // PRE: lower-ring crisis, every second run (torchInside): the air of the whole ship goes to the ring, and Sela cuts | WRITES: flags.ring, trust and affinity by choice
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena, Elias, Mira, Amara and Sela are living (torchInside); otherwise a line with no names
  // IMAGE: REUSE images/press_wheel.jpg (your hands on a wheel)
  other_side: {
    image: "images/press_wheel.jpg",
    get text() {
      if (!everybodyEarly()) return `You turn the wheel, and the air goes to the lower ring. It's long enough.`;
      return `You turn the wheel yourself. The rest of the ship's air starts to go to the lower ring. Behind the bent wall, Sela starts to cut their way out with Mira's torch. You can see the sparks, and then you can't.

Sela: The torch has gone out. Please tell me which way it turns.

Mira: Left. Then don't stop. It'll take you forty minutes.

Lena: They've got air for that now. We haven't. Out here it's thirty minutes, for the four of us. I can put one of us to sleep. Asleep, you only use a third.

She has the needle ready.

Lena: Who sleeps?`;
    },
    get choices() {
      if (!everybodyEarly()) return [{ text: "Go and count everybody.", next: "aftermath" }];
      return [
        { text: "Me. Mira has the ship.", next: "aftermath", flag: { ring: "slept_you" }, trust: { mira: 6, sela: 4 }, affinity: { sela: 2 },
          reply: [`Lena tells you to count back from ten. Through the hatch you can hear Sela counting too, out loud, and she's only on four hundred. You get to seven.`] },
        { text: "Elias. He said to vent it.", next: "aftermath", flag: { ring: "slept_elias" }, trust: { elias: 5, amara: 4 }, affinity: { amara: 2 },
          reply: [{ who: "elias", text: `Elias already has his sleeve rolled up. "I said to vent it," he says. "So it's me." He lies down on the deck, with his boots together.` }, { who: "amara", text: `"I can hear you through this door, you know," says Amara. "All of you."` }] },
        { text: "Nobody. We all lie down.", next: "aftermath", flag: { ring: "slept_none" }, trust: { elias: 3, mira: 3, lena: -2, amara: 2, sela: 2 },
          reply: [`You lie in the corridor in a row, and nobody talks. At thirty minutes your fingers go blue. At thirty-eight a square of wall falls out, and Amara comes through it backward, and treads on Elias.`] }
      ];
    }
  }
});
