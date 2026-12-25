// Sunsplitter — scenes-66.js
// SUN-COURSE-MAP-01 (L-068): two of the places on the course map, a fuel tender and a mail buoy.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stop_tender, tender_sign, tender_done; stop_relay, relay_read, relay_given, relay_sela
// SPINE: reached only from course_open, and every way out is course_back.
// PRECONDITIONS: none on who is living or aboard. Each line is gated on isAlive, which covers a man not yet found.
// STATE WRITES: flags tender, relay, relay_sela, course_spare; declared effects; small trust and affinity.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Rourke is dead in every run by now. A recorded machine reads his
//   name off a form. The letters are from people on the ground and are quoted as paper; nobody in them is crew.
// CANON ADDED, true only in runs that stop there: Rourke made everything wait until he had read the form; the
//   five letters. Every letter was sent before the cascade and none of them knows about it.
// IMAGE: REUSE of people-free plates only. Wanted: the tender's painted NINE, and the buoy with its lamp.
// CHRONOLOGY: VC-05.
// ═════════════════════════════════════════════════════════════════

// What each person's letter says, and what they do with it. Sela has none.
const RELAY_LETTERS = {
  lena: {
    paper: `To Dr. L. Voss, from a staff nurse on her ward, 5:40 in the morning: "Can you cover me Thursday? My sister's getting married. I'll owe you forever. You can have the good coffee."`,
    does: `Lena reads hers in the doorway. Then she goes to the duty roster on the wall, and finds Thursday, and writes her own name in it.`
  },
  elias: {
    paper: `To E. Kane, from his employer: "Your engagement ended at midnight. Please return your badge, your sidearm and one (1) jacket. If the jacket is not received, a deduction will be made."`,
    does: `Elias reads his twice. "They want the jacket back," he says. He is wearing it. He wears it every day for the rest of the week.`
  },
  mira: {
    paper: `To M. Solis, signed only with an initial: "I was wrong about the bearing. You were right, and I knew it in the meeting. I should have said it in the meeting. Call me when you're down."`,
    does: `Mira takes hers back to her bench. An hour later you hear her say to nobody, very quietly, "I know I was."`
  },
  amara: {
    paper: `To A. Vale, from the house next door: "I've watered the front. That key you gave me doesn't turn, so I've been going over the wall, at my age. Come home and mend your own door."`,
    does: `Amara laughs so hard that she has to sit down. Then she isn't laughing. "Lift it and lean," she tells the page. "I told you. You've to lift it, and lean."`
  },
  tomas: {
    paper: `To Brother Tomas, from Ward Six: "Nobody has said who's doing Sunday. We've put you down for it. Shout if that's wrong."`,
    does: `Tomas asks what day it is. Somebody tells him it's Sunday, near enough. He goes to look for a clean shirt.`
  },
  jiro: {
    paper: `To J. Okada, from a public library: "You have ONE item overdue: Celestial Navigation, third edition. It is 1,204 days late. A fine has been added to your account."`,
    does: `"They have the rate wrong," says Jiro. He works out the correct fine on the back of the sheet, and enters it in his log, under debts.`
  }
};
const relayReaders = () => Object.keys(RELAY_LETTERS).filter(isAlive);

// SUN-COURSE-MAP-01: what the ending says about the two stops. Text only.
function courseEndingLine() {
  const f = state.flags, lines = [];
  if (!turnMet("tender") && (f.tender === "signed" || f.tender === "rourke")) lines.push(`Somewhere ${f.turn_stop ? "in front of" : "behind"} you, a tender with nothing left to deliver is on its way back to a depot, on time.`);
  if (isAlive("lena") && (f.relay === "given" || f.relay === "opened")) lines.push(`There has never been a day on this ship when it mattered that it was Thursday. Lena covers it anyway.`);
  else if (f.relay === "held") lines.push(isAlive("lena") ? `There is a letter for Lena in your desk. You have moved it twice, to other drawers.` : `There is a letter for Lena in your desk. You never found the day for it.`);
  else if (f.relay === "left" && !turnMet("relay")) lines.push(`The buoy will have stopped blinking a long time ago. It still has everybody's mail in it.`);
  if (f.relay_sela && isAlive("sela")) lines.push(`Sela has a letter. It is from you, and it is one page long. She has never said what she thinks of it, and she has read it until the folds are soft.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: the stop is in reach | WRITES: tender, by choice | DEATH: none | IMAGE: REUSE debris_field_3 (people-free)
  stop_tender: {
    image: "images/debris_field_3.jpg",
    text: () => {
      let t = `It is a fuel tender, the kind that never had a crew. It is as big as a house, and most of it is tank. The word NINE is painted down the side in letters taller than you are.

It left the pads on time. On that day everything else went late, or didn't go. This went at six minutes past the hour, because nobody had told it not to, and it has been trying to make its delivery ever since.

The ship's radio clicks on by itself. "Good morning," says the tender. It has a cheerful voice, and somebody recorded it a long time ago. "I have a delivery for the docking ring. For the attention of: M. Rourke. Please sign."`;
      if (isAlive("elias")) t += `\n\n"He'd have made it wait," Elias says. "He made everything wait until he'd read the form."`;
      if (isAlive("mira")) t += `\n\n"It won't open the valve without a signature," says Mira. "I could ask it with a saw. We would lose what is in the tank, and keep whatever is in the walls."`;
      else t += `\n\nIt won't open the valve without a signature. The other way in is a saw. That would lose what is in the tank, and keep whatever is in the walls.`;
      return t;
    },
    choices: [
      { text: "Sign it in your own name.", next: "tender_sign", flag: { tender: "signed", course_spare: "yes" } },
      { text: "Sign for M. Rourke.", next: "tender_done", flag: { tender: "rourke", course_spare: "yes" }, effects: { cohesion: 3 } },
      { text: "Cut it open.", next: "tender_done", flag: { tender: "cut" }, effects: { integrity: -2, supplies: 7 } }
    ]
  },

  // PRE: signed in the Commander's name | WRITES: cohesion, by choice | DEATH: none | IMAGE: as above
  tender_sign: {
    image: "images/debris_field_3.jpg",
    text: `There is a steel plate by the valve, the size of a hand. You write your name on it with one finger of your glove.

The tender thinks about that.

"That is not M. Rourke," it says. It doesn't sound cross. "Is M. Rourke available?"`,
    choices: [
      { text: "\"He died on the first day.\"", next: "tender_done",
        reply: [`There is a long gap, while it looks for the right recording. "I am sorry for the delay," says the tender. The valve opens.`] },
      { text: "\"He's on his break.\"", next: "tender_done", effects: { cohesion: 1 },
        reply: [`"I can wait," says the tender, and you can hear that it would. Then the valve opens anyway. Somebody at the depot had set it to give up politely after a minute.`] }
    ]
  },

  // PRE: the tender is settled | WRITES: none | DEATH: none | IMAGE: as above
  tender_done: {
    image: "images/debris_field_3.jpg",
    text: () => {
      if (state.flags.tender === "cut") {
        let t = `It takes forty minutes with the saw. The tender says good morning four times.

The fuel goes out into the dark in a long white feather. What you keep is what was in the walls: a water jacket, two crates of ration blocks for a dock crew that never opened them, and all the copper anybody could want.

"Thank you for your patience," the tender says, when the saw reaches the wire. Then it doesn't say anything.`;
        if (isAlive("mira")) t += `\n\nMira wipes the blade down for longer than it needs. "It was only a recording," she says. Nobody had said that it wasn't.`;
        return t;
      }
      let t = state.flags.tender === "rourke"
        ? `You write M. ROURKE on the steel plate with one finger of your glove. The tender compares it with something.

"Thank you, M. Rourke," it says. "You are my last delivery today. Have a good weekend."

The valve opens.`
        : `It takes an hour to empty. The tender hums while it works. It isn't a tune. It is a pump.`;
      t += `

There is enough in it for one more stop. ${isAlive("mira") ? `Mira puts her ear against the pipe to hear it come across, and for once she doesn't give anybody the number.` : `You can hear it come across, through the pipe, like rain in a gutter.`}

When it has kept back just enough for itself, the tender lets go of the line. "Returning to depot," it says. Then it turns itself around, very neatly, until its nose is pointing at Earth, and off it goes.`;
      if (state.flags.tender === "rourke" && isAlive("lena")) t += `\n\nLena has been listening from the hatch. "I have him down as dead on day one," she says. "Now I have him signing for fuel. I'll leave both entries."`;
      return t;
    },
    get choices() {
      return [{ text: state.flags.tender === "cut" ? "Leave it there." : "Watch it out of sight.", next: "course_back" }];
    }
  },

  // PRE: the stop is in reach | WRITES: relay, by choice | DEATH: none | IMAGE: REUSE observation_bridge_alt_3 (people-free)
  stop_relay: {
    image: "images/observation_bridge_alt_3.jpg",
    text: () => {
      let t = `It is a mail buoy. When a ship was out of range, its letters used to be left with one of these, and the next ship past would pick them up. It blinks once a minute to say that it is holding something.

It is holding four hundred and eleven. The battery has perhaps ten minutes left in it, and it has been spending them on the lamp.

Most of the letters are for ships that don't answer any more. ${["None", "One", "Two", "Three", "Four", "Five", "Six"][relayReaders().length]} of them ${relayReaders().length === 1 ? "is" : "are"} for people aboard this one.`;
      if (isAlive("elias")) t += `\n\n"They'll all be from before," says Elias. "Nobody in there knows anything. That's the good part, and that's the bad part."`;
      if (isAlive("sela")) t += `\n\nSela has come to look at the lamp. "Is there one with my name?" she asks. She asks it as if it were a question about the lamp.`;
      return t;
    },
    get choices() {
      if (!relayReaders().length) return [{ text: "Leave them on the buoy.", next: "course_back", flag: { relay: "left" } }];
      return [
        { text: "Print them, and hand each one over folded.", next: "relay_given", flag: { relay: "given" }, effects: { cohesion: 4 } },
        { text: "Read them yourself first.", next: "relay_read" },
        { text: "Leave them there. Say that it was empty.", next: "course_back", flag: { relay: "left" },
          reply: [`You say that it was empty. ${isAlive("elias") ? `Elias, who heard the count, looks at you for a moment, and writes down what you said.` : `Nobody asks to see the counter.`} Behind you the lamp goes on blinking, until it is too small to see.`] }
      ];
    }
  },

  // PRE: somebody living has a letter | WRITES: relay, by choice | DEATH: none | IMAGE: as above
  relay_read: {
    image: "images/observation_bridge_alt_3.jpg",
    onEnter: () => { if (!relayReaders().length) return "course_back"; },
    text: () => `They come out of the printer warm. You read them standing up, with your back to the hatch.

${relayReaders().map(who => RELAY_LETTERS[who].paper).join("\n\n")}

They were all sent before. There isn't a word in any of them about the end of the world.${isAlive("sela") ? `

There isn't one for Sela. You go through the whole four hundred and eleven to be sure.` : ""}`,
    get choices() {
      const opts = [{ text: "Hand them over, and say that you've read them.", next: "relay_given", flag: { relay: "opened" }, effects: { cohesion: 2 } }];
      if (isAlive("lena")) opts.push({ text: "Keep Lena's back. Hand over the rest.", next: "relay_given", flag: { relay: "held" }, effects: { cohesion: 2 } });
      opts.push({ text: "Put them all back. Say that it was empty.", next: "course_back", flag: { relay: "left" },
        reply: [`You say that it was empty. The lamp goes on blinking behind you, until it is too small to see. You know all of them by heart, as it turns out.`] });
      return opts;
    }
  },

  // PRE: the letters are out | WRITES: none | DEATH: none
  // IMAGE: REUSE corridor_variant_2 (people-free)
  relay_given: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!relayReaders().length) return "course_back"; },
    text: () => {
      const how = state.flags.relay, readers = relayReaders().filter(who => how !== "held" || who !== "lena");
      let t = how === "given" ? `You take them around the ship yourself, like a mailman.`
        : how === "held" ? (readers.length ? `You take the rest around the ship yourself, folded. You don't say that you have read them.` : `There is nobody else to take one to. You put hers in your desk.`)
        : `You take them around the ship yourself. You tell each person that you have read it. Nobody thanks you for that. Nobody shouts, either.`;
      if (readers.length) t += `\n\n${readers.map(who => RELAY_LETTERS[who].does).join("\n\n")}`;
      if (how === "held") t += `\n\n"Nothing for me?" says Lena. You say no. "Good," she says. "That's one less thing to file."`;
      return t;
    },
    get choices() {
      return isAlive("sela") ? [{ text: "Find Sela.", next: "relay_sela" }, { text: "Back to the heading.", next: "course_back" }]
        : [{ text: "Back to the heading.", next: "course_back" }];
    }
  },

  // PRE: Sela living, the letters out | WRITES: relay_sela, by choice | DEATH: none | IMAGE: REUSE her portrait
  relay_sela: {
    image: "images/sela.jpg",
    onEnter: () => { if (!isAlive("sela")) return "course_back"; },
    text: `She is in the corridor, sitting under one of her own suns, where she can hear everybody reading.

"There was not one," Sela says. She has worked it out from how long you took to get here. "That is all right. I did not know many people who could spell."`,
    choices: [
      { text: "\"No. There wasn't.\"", next: "course_back", trust: { sela: 5 },
        reply: [{ who: "sela", text: `"Thank you," says Sela. "People usually say that it must have been lost."` }] },
      { text: "\"Not yet. I'm a slow writer.\"", next: "course_back", flag: { relay_sela: "owed" }, trust: { sela: 3 }, affinity: { sela: 6 },
        reply: [{ who: "sela", text: `She considers it. "It should have a beginning and an end," says Sela. "I do not mind about the middle."`}] }
    ]
  }

});
