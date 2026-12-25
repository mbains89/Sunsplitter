// Sunsplitter — scenes-70.js
// SUN-TUG-BRANCH-01 (L-066): the signal the Commander turns the ship for leads somewhere.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: tug_lamps, tug_cabin, tug_berths, tug_tree
// SPINE: only the "chase" order in transmission comes here, and every exit goes on to vault_voice. The other
//   two orders reach vault_voice exactly as before.
// WHY: chasing the signal was the most expensive of the three orders and nothing ever came of it.
// PRECONDITIONS: flags.signal === "chase"; the companion is living and aboard, and is checked again on entry.
// STATE WRITES: flags tug ("berthed" | "stripped" | "answered" | "shut"), tug_with (a crew key),
//   tug_tree ("bay" | "table" | "bunk"); declared supplies and cohesion; small trust and affinity. No memory line.
// DEATH EXPOSURE: none in the run. The two on the tug died before the ship turned; they are never named on
//   screen, never speak, and are not crew.
// DEAD SPEECH/APPEARANCE: companion lines are gated by tugCompanion(), all others by isAlive.
// CANON: the two are the specialists of Elias's ground-side file (history_elias), who "never made the ring".
//   Nothing here says why the cascade came or how the Commander got the berth, beyond what he already says.
// IMAGE: REUSE of people-free plates only. Wanted: the tug's cabin, and the tree in the boot.
// CHRONOLOGY: VC-04, between the transmission and the vault voice, before day nineteen (§1A).
// ═════════════════════════════════════════════════════════════════

const TUG_COMPANY = {
  elias: {
    cabin: `Elias looks at the corners first. Then he looks at the two of them. "One suit," he says. "Two people. Nobody fought over it." He is quiet for long enough that you turn to check on him. "I don't see that often."`
  },
  mira: {
    cabin: `Mira follows the lines from the tanks with one glove. "These are rated for four hours," she says. "They got a week out of them. That's somebody bleeding every line by hand, every hour, in shifts." She straightens a strap that did not need it. "It's very good work. I'd have liked to say so."`,
    berths: `"The door worked," Mira says. "I want that in the log. Nothing was wrong with the door. Nobody asked it."`
  },
  lena: {
    cabin: `Lena puts two fingers to each neck, one after the other. She knows. She does it anyway. "Four days," she says. "Cold, not air. Cold is the kinder one, and they'd have known that." She touches a collar. "One of them did up the other's top button afterward. That's how I know who went second."`,
    berths: `"Cause of death," Lena says, with her stylus over the field. She does not write anything. "I'm going to need a longer line."`
  },
  amara: {
    cabin: `Amara goes down on her knees in front of the boot, and for a while she doesn't touch it. "That's from a pip," she says. "That's not a cutting. Somebody ate a lemon on the pad and hadn't the heart to bin the seeds." Then she looks up, at the coveralls, and at the faces. "Ah, no," says Amara. "Ah, no. They were mine. I'd the two of them down for Tuesdays."`,
    berths: `"They'd asked for the row beside the laundry," Amara says. "Everybody else wanted quiet. They said they'd sleep better with something running."`
  },
  sela: {
    cabin: `Sela stands where she can see what they were looking at. It is the forward glass, and there is nothing in it. "They could have turned the seats," she says. "To face each other. I would have. I believe they wished to be found looking."`,
    berths: `"They asked correctly," Sela says. "Every time. For a week." She does not add anything to that.`
  }
};

// The person who crossed with you, or "" when they can no longer be there.
function tugCompanion() {
  const who = state.flags.tug_with;
  return TUG_COMPANY[who] && isAlive(who) ? who : "";
}

// SUN-TUG-BRANCH-01: what the ending says about the tree and the two berths. Text only.
function tugEndingLine(title) {
  const f = state.flags, lines = [];
  if (tugLaterLine(title)) lines.push(tugLaterLine(title)); // SUN-BRANCHES-LATER-01: what became of it later stands for what was done there
  else if (f.tug === "berthed") lines.push(`Nobody has ever been moved into berths thirty-one and thirty-two.`);
  else if (turnMet("tug")) { /* longFallLines in src/scenes-79.js has it */ }
  else if (f.tug === "answered" && title === "The Way Back") lines.push(`On the way back you passed the tug again, with the two of them still in their seats. It was telling itself that its berths were confirmed, exactly as you had left it.`);
  else if (f.tug === "answered") lines.push(`A long way behind you, a dead tug is still telling itself that its berths are confirmed.`);
  if (f.tug_end === "planted") return lines.join(" "); // the line above has the tree in it
  if (f.tug_tree && title === "Landfall") lines.push(`The lemon tree stands inside the open hatch, in its boot, with fourteen leaves. It has come further than it was ever meant to.`);
  else if (f.tug_tree === "bay" && f.breath_answer === "garden") lines.push(`When the racks were spent for air, nobody could find the lemon tree. It turned up in the bay a week later, in its boot. Nobody has asked where it was.`);
  else if (f.tug_tree === "bay") lines.push(`At the end of the first rack there is a lemon tree in a boot. It has fourteen leaves. It will not fruit for years, and somebody has already hung a basket under it.`);
  else if (f.tug_tree === "table") lines.push(`The lemon tree is still on the common table, in its boot. It has fourteen leaves. People count them out loud when they sit down, the way other people say grace.`);
  else if (f.tug_tree === "bunk") lines.push(`There is a lemon tree in a boot beside your ${f.turn_cost === "room" ? "mattress" : "bunk"}. It has fourteen leaves. You still get up for it in the night, and by now it can probably manage without you.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: the chase order in transmission | WRITES: tug_with, or tug = "shut", by choice | DEATH: none
  // IMAGE: REUSE images/debris_field_2.jpg (people-free)
  tug_lamps: {
    image: "images/debris_field_2.jpg",
    text: () => {
      let t = `It takes eleven hours to reach, and then it is small.

It is a pad tug, the short-haul kind that used to push cargo up to the ring and go home for lunch. Somebody has lashed two extra tanks to the outside of it with yellow webbing. One strap has come loose and stands straight out into the dark. There is a single lamp on the nose. Every time the signal repeats, the lamp blinks.`;
      if (isAlive("mira")) t += `\n\n"No drive heat," Mira says. "Cabin at minus forty. Nobody is flying that." She listens to it go round again. "It's just still asking."`;
      else t += `\n\nThere is no drive heat. The cabin reads minus forty. Nobody is flying it. It is only still asking.`;
      if (isAlive("elias")) t += `\n\n"One hatch," says Elias. "One way in, and the same way out. You don't go alone, Commander."`;
      return t;
    },
    get choices() {
      const opts = ["elias", "mira", "lena", "amara", "sela"].filter(isAlive).map(who => ({
        text: `Go across with ${crewFirstName(who)}.`, next: "tug_cabin", alive: who, flag: { tug_with: who }, affinity: { [who]: 3 }, trust: { [who]: 2 }
      }));
      opts.push({ text: "Leave the hatch shut. Take the fuel off it with the loading arm.", next: "vault_voice", effects: { supplies: 5, cohesion: -2 }, flag: { tug: "shut" },
        reply: [`The arm takes the tanks off and leaves the straps. It is quick work. When you turn back onto your heading the lamp is still blinking, and after an hour or so you can no longer see it.`, { who: "lena", text: `"I'd have liked to know how many," says Lena.` }] });
      return opts;
    }
  },

  // PRE: tug_lamps with a living companion | WRITES: none on entry | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  tug_cabin: {
    image: "images/observation_bridge_alt_2.jpg",
    onEnter: () => { if (!tugCompanion()) return "vault_voice"; },
    text: () => {
      const who = tugCompanion();
      let t = `The cabin is about the size of a lift. There is frost on every surface, and it glitters when your lamps move.

There are two seats and there are two people in them, belted in, facing forward. They have green shoulder patches: ring hydroponics. A thermal blanket has been tucked around them both.

There was one suit aboard. They didn't use it for themselves. Its heater pack is strapped to a work boot on the deck between the seats, and its helmet is sitting upside down on top of the boot like a glass dome, with the last air line taped in at the collar. The boot is full of soil. In the soil, under the helmet, there is a lemon tree. It is as tall as your hand is long, and it has nine leaves.

It is alive.

They did the sums on the wall, in pencil. One suit, two people: nineteen hours each. One suit, one person: two days. One suit, one tree: four months. The last one is underlined.`;
      if (who) t += `\n\n${TUG_COMPANY[who].cabin}`;
      return t;
    },
    choices: [
      { text: "Read what they were sending.", next: "tug_berths" },
      { text: "Move the tree onto your own suit's air first. Then read it.", next: "tug_berths",
        reply: `You swap the line over with your breath held, as if that would help. The leaves shake, and stop shaking. Now it is breathing what you are breathing.` }
    ]
  },

  // PRE: tug_cabin | WRITES: tug by choice; declared supplies and cohesion | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  tug_berths: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => { if (!tugCompanion()) return "vault_voice"; },
    text: () => {
      const who = tugCompanion();
      let t = `The sender is taped up beside the left-hand seat. It says two things, turn about.

The first is a crew ID. You know the format. There are three hundred and forty-one of them in your own inventory system, and it asks for them politely every morning.

The second is the coordinates. They don't match any star, because they were never meant for a star. Deck two. Row C. Berths thirty-one and thirty-two.

They were docking the way they had been taught to. You give the ship your berth number, and the ship opens the door.`;
      if (isAlive("elias")) {
        t += who === "elias" ? `\n\nElias has read the tags on their coveralls. He reads them again.` : `\n\n"Read me the berths," Elias says over the radio. You read them. The channel stays open for some time with nothing on it.`;
        t += state.past_known_by && state.past_known_by.elias
          ? `\n\n"I told you two specialists never made the ring," he says. "I had that wrong. They made it. We'd gone."`
          : `\n\n"I struck those two," he says. "Two names came off the list so that yours could clear. I had it that they never made the ring. I had that wrong. They made it. We'd gone."`;
      }
      if (who && TUG_COMPANY[who].berths) t += `\n\n${TUG_COMPANY[who].berths}`;
      t += `\n\nThe lamp blinks. The sender goes round again, and asks.`;
      return t;
    },
    get choices() {
      return [
        { text: "Bring them across. Put them in thirty-one and thirty-two.", next: "tug_tree", effects: { cohesion: 5 }, flag: { tug: "berthed" }, lean: { living: 1 },
          reply: [`It takes most of a shift. When you get them to row C, both bunks have been made up with clean sheets. Nobody says who did it.`, `In the morning the inventory system asks for three hundred and thirty-nine.`] },
        { text: "Strip the tug. Tanks, lines, tools, all of it. Leave them their seats.", next: "tug_tree", effects: { supplies: 9, cohesion: -3 }, flag: { tug: "stripped" }, lean: { future: 1 },
          reply: [`You take the tanks and the lines, the tools and the yellow webbing. You take the sender, because it has a good battery. Nobody touches the blanket.`] },
        { text: "Answer them. Set the sender to say \"Confirmed. Come aboard.\" Then let it go.", next: "tug_tree", effects: { supplies: 2, cohesion: 3 }, flag: { tug: "answered" },
          reply: [`You key it in yourself, with gloves on, and get it wrong twice. You take the spare tank and leave them the rest. From the bridge you can see the lamp blinking the new message, slower than the old one. The battery is good for about a year.`] }
      ];
    }
  },

  // PRE: tug_berths | WRITES: tug_tree by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg (people-free)
  tug_tree: {
    image: "images/hydroponics.jpg",
    text: () => {
      let t = `The lemon tree came home on your lap, in its boot, under its helmet.

By now everyone aboard has found a reason to walk past it. If you lift the helmet an inch and put your face down, it smells of somewhere.`;
      if (isAlive("amara")) t += `\n\n"It'll be five years before there's a lemon," Amara says. "That's if it likes us. I'm only telling you so you won't stand over it." She is standing over it.`;
      else t += `\n\nThere is nobody left aboard who knows how to grow a tree. There is a manual, and somebody has already signed it out.`;
      t += `\n\nIt has to live somewhere.`;
      return t;
    },
    get choices() {
      const amara = isAlive("amara");
      return [
        { text: "In hydroponics, with everything else that's green.", next: "vault_voice", flag: { tug_tree: "bay" }, affinity: { amara: 5 },
          reply: amara ? [{ who: "amara", text: `Amara gives it the end of the first rack, where the light is best, and moves two trays of actual food to do it. "Not a word," she says.` }]
            : [`It goes at the end of the first rack, where the light is best. By the next shift there is a watering rota beside it, with every name on it.`] },
        { text: "On the common table, where people will see it.", next: "vault_voice", effects: { cohesion: 2 }, flag: { tug_tree: "table" },
          reply: `It goes in the middle of the table, between the salt and the ration sheet. At the next meal nobody says anything about it, and everybody sits a little further in.` },
        { text: "Beside your own bunk. Somebody has to get up for it.", next: "vault_voice", flag: { tug_tree: "bunk" },
          reply: `The heater pack wants resetting every four hours. You set an alarm. It is the first one in a long time that is not about something going wrong.` }
      ];
    }
  }
});
