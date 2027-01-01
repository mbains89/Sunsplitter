// Sunsplitter — scenes-29.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: ship_interrupt + resolve + boarding + intimacy_window
// Strict scene shape only: text | choices | onEnter | image
// SUN-ONE-EVENING-01: what each says when it is the second time. Also pursuit_window's (scenes-32).
const PURSUIT_LABELS = {
  mira: "Stay with Mira in the drive bay. She has found you again.",
  amara: "Go down to Amara in the bay. She'll lock the hatch again.",
  sela: "Go to Sela at the bulkhead. She's waiting, and the pigment is still wet.",
  lena: "Stop for Lena outside medical. It isn't about a report."
};

// The corridor at night, when there is one hour to give away. Whose doors, and that the rest will have to wait.
function eveningText() {
  const doors = [...EVENING_WHO.filter(who => eveningHers(who) && (eveningFirst(who) || eveningAgain(who))).map(who => crew[who].first), ...(vessEvening() ? ["Vess"] : []), ...(eveningHers("amara_tomas") && eveningWalkIn() ? ["the hydroponics bay"] : [])];
  if (!doors.length) return `There isn't a door on the corridor that would open to you tonight. Each of them has been answered already, or closed. You walk the length of it anyway, and people hear you go by.`;
  const names = inWords(doors);
  // SUN-ONE-EVENING-02: back from a door that was closed tonight, the hour is still there. The evening is not begun again.
  const turned = state.flags.evening_with, no = [...EVENING_WHO.filter(who => hasMark(who, "declined")), ...(hasMark("amara", "interrupted") ? ["amara_tomas"] : [])];
  if (no.includes(turned)) {
    return `${no.length > 1
      ? `Not that one, either. You still have some of the hour left, and it's getting hard to look like somebody who's only out for a walk.`
      : `That took four minutes. You still have the rest of the hour, and you're back at the turn of the corridor with it.`}\n\n${doors.length > 1 ? `There are still doors that would open to you: ${names}. You've time for one of them.` : `There's still one door that would open to you: ${names}.`}`;
  }
  const n = state.flags.evening || (state.flags.night_back === "open" ? 1 : 0);
  let t = n
    ? [`It's another quiet night, or it's what the board calls one. Somebody has left a lamp on for you at the turn of the corridor.`,
      `The lamp at the turn of the corridor is on again. Nobody says who does it. Two people have asked you, separately, whether you're sleeping.`,
      `Nothing is wrong tonight. People have started going to bed a little early on nights like this, and saying loudly that they're going.`][(n - 1) % 3]
    : `For a few hours nothing aboard is about to break, as far as anybody knows.${{
        living: ` The heat is back in the berths, and people have started closing their doors again.`,
        future: ` The corridors are cold now, and people sit closer together than they used to.`
      }[state.flags.vault_sacrifice] || ``}`;
  t += doors.length > 1
    ? `\n\nThere are doors that would open to you: ${names}. You've time for one of them. The rest will have to wait for another quiet night, and you'll have to hope that there is one.`
    : `\n\nThere's one door that would open to you: ${names}.`;
  if (!n) t += `\n\nAll the doors are on one corridor, and everybody aboard knows your step. Whoever it is, they'll all know in the morning, and some of them will mind.`;
  return t;
}

// Every door that would open tonight. The corridor reads it too, for an evening with only one (SUN-WARM-MIDDLE-01).
function eveningDoors() {
  const opts = [];
  const first = {
    mira: { text: "Find Mira in engineering.", next: "bond_mira" },
    amara: { text: "Find Amara alone among the trays.", next: "bond_amara" },
    sela: { text: "Sit down with Sela. You don't want anything.", next: "bond_sela" },
    lena: { text: "Go back to Lena, while there's still time.", next: "bond_lena" }
  };
  const tonight = who => eveningCounted() ? { flag: { evening_with: who } } : {};
  for (const who of EVENING_WHO.filter(eveningHers)) {
    if (eveningFirst(who)) opts.push(dateFirstDoor(who, first[who], tonight(who)));
    else if (eveningAgain(who)) opts.push({ text: PURSUIT_LABELS[who], next: `pursuit_${who}`, alive: who, tag: "private", ...tonight(who) });
  }
  if (vessEvening()) opts.push(dateFirstDoor("vess", VESS_NIGHT_DOOR, tonight("vess"))); // SUN-DATE-FIRST-01
  if (eveningHers("amara_tomas") && eveningWalkIn()) {
    // SUN-READY-PLAYTEST-01: with her own door open as well, she isn't alone and in company on one screen.
    opts.push({ text: opts.some(c => c.alive === "amara") ? "Go to the growing bay late, when Amara won't be alone." : "Go in to the growing bay. The light's on, and that's Amara laughing.", next: "romance_amara_tomas", aliveAll: ["amara", "tomas"], tag: "private", ...tonight("amara_tomas") });
  }
  return opts;
}

// SUN-WARM-MIDDLE-01: on the corridor's evenings a door that closes ends the evening. The rest of them are not tried one
// after another; whoever else had a lamp on has it on another night.
function eveningAnswered() {
  const who = state.flags.evening_with;
  return !!who && !!state.flags.evening && eventOrderDrawn("act1") && (who === "amara_tomas" ? hasMark("amara", "interrupted") : hasMark(who, "declined"));
}

registerScenes({

  // SUN-PRIVATE-HOURS-01: from a bond_* entry the alarm comes before the moment has begun
  // (interrupt_return names who was waiting); from pursuit_window it follows an hour that happened.
  ship_interrupt: {
    get text() {
      if (toldAgain()) return TOLD_AGAIN.ship_interrupt(); // SUN-SECOND-TELLING-05
      const waiting = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", bond_lena: "lena" }[state.flags.interrupt_return];
      let t = waiting
        ? `You're nearly at the door when the hull alarm goes.\n\n`
        : `The hull alarm goes. Nobody says the word that everybody is thinking.\n\n`;
      t += `All the lights in the corridor turn red. It's Deck 4, the section that you argued about the feedstock for. `;
      if (state.flags.ship_memory === "jury_rig") t += `The jury-rig has started to make a noise like somebody tearing a sheet, very slowly.\n\n`;
      else if (state.flags.ship_memory === "open_wound") t += `It's the seal that you didn't pay for.\n\n`;
      else if (state.flags.ship_memory === "proper_seal") t += `It was mended properly, too. But the ship flexes, and when it does, somebody has to go and stand there with a wrench.\n\n`;
      else t += `The pressure is dropping, not very fast. It's fast enough that somebody has to decide something.\n\n`;
      t += waiting
        ? `${crew[waiting].first} will have heard it too. You haven't even knocked.`
        : `Whoever you were with is still there, looking at you, to see which way you'll go.`;
      return t;
    },
    get choices() {
      const waiting = !!{ bond_mira: 1, bond_amara: 1, bond_sela: 1, bond_lena: 1 }[state.flags.interrupt_return];
      return [
        { text: waiting ? "Turn around. Get your tools." : "Get up. Get your tools.", next: "ship_interrupt_resolve", effects: { integrity: 4, cohesion: -2 }, flag: { ship_interrupt: "answered" } },
        { text: waiting ? "Send whoever's nearest, and keep going." : "Send whoever's nearest, and stay.", next: "ship_interrupt_resolve", effects: { integrity: -5, cohesion: 3 }, flag: { ship_interrupt: "deferred" }, lean: { living: 1 } },
        { text: "Shut it off from here. It's quick, and it won't be a good job.", next: "ship_interrupt_resolve", effects: { integrity: 1, supplies: -2 }, flag: { ship_interrupt: "remote" }, lean: { future: 1 } }
      ];
    },
    onEnter: () => {
      state.flags.ship_interrupt_fired = true;
      remember("The ship interrupted a private hour. Deck 4 does not wait for consent.");
    },
    image: "images/power_crisis.jpg"
  },

  ship_interrupt_resolve: {
    get text() {
      const how = state.flags.ship_interrupt;
      const waiting = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", bond_lena: "lena" }[state.flags.interrupt_return];
      let t = `The red goes back to amber.\n\n`;
      if (how === "answered") t += waiting
        ? `You got there with the tools, and it's holding. ${crew[waiting].first} is still waiting. You're late, and there's sealant up to your elbows.\n\n`
        : `You got there with the tools, and it's holding. You were told that it was all right to go. It was meant, too. It wasn't quite true.\n\n`;
      else if (how === "deferred") t += waiting
        ? `Somebody else spent the time on the patch, and it isn't a tidy one. The private hour is still ahead of you.\n\n`
        : `Somebody else spent the time on the patch, and it isn't a tidy one. You kept the hour. A good part of it went on listening.\n\n`;
      else t += `The lockout is holding, for now. It's the kind of mend that somebody has to go back to.\n\n`;
      t += `Nobody aboard is ever off duty.`;
      return t;
    },
    get choices() {
      // Return to the interrupted bond when possible (default-offer routes must remain reachable)
      const ret = state.flags.interrupt_return;
      const canReturn = ret && scenes[ret];
      return [
        { text: state.flags.ship_interrupt !== "deferred" ? "Go back. The door might still be open." : /^bond_/.test(ret || "") ? "Go on to the door." : "Stay a little longer.", next: canReturn ? ret : eveningSpent() ? "pursuit_window" : (hasOpenRomanceGates() ? "intimacy_window" : "pursuit_window") },
        { text: "Leave it for tonight.", next: "debt_notice" }
      ];
    }
  },

  boarding_stories: {
    get text() {
      // SUN-WEAKEST-TEN-02: the log has one line for it, and two of the people who were there.
      let t = `There's a box in the ship's log that nobody has filled in. REASON FOR LEAVING WITHOUT PASSENGERS, it says. There's room for one line.\n\nThe official account is still on the pads. It says that the cascade was sudden, and gave you two days at the most. It says that nine people got through the hatch, by good planning.\n\n`;
      if (state.flags.cascade_truth) {
        t += `The maintenance records have the forecasts in them, and they're dated before any warning went out. Whoever wrote the passenger lists had longer than the people on the pads were told.\n\n`;
      } else if (!isAlive("elias") && state.past_known) {
        t += `Elias told you that they were choosing people before anything went wrong with the sky. Some names came off the list so that others could go on it.\n\n`;
      }
      const both = isAlive("amara") && isAlive("elias");
      if (isAlive("amara")) t += `Amara: I was out on the second ring, with the manifest in my hands. There was still a line, and security shut the tube on it. That wasn't the sky falling. That was somebody with a badge.\n\n`;
      if (isAlive("elias")) t += both
        ? `Elias: That was me.\n\nHe's reading the box, and not looking at her.\n\nElias: I had an order. Put my name in it.\n\nAmara: I don't want your name in it, Elias. I want theirs.\n\n`
        : `Elias: There was still a line when I shut that tube. I had an order, and I'd do it again. But there was a line. I'd like it put in.\n\n`;
      if (!both && isAlive("tomas")) t += `Tomas: I've sat with families. There'd be three stories of the one night, and nobody lying.\n\n`;
      t += `What goes in the box?`;
      return t;
    },
    choices: [
      { text: "Write both. Let them disagree.", next: "arc_fork", effects: { cohesion: 2 }, flag: { departure_truth: "plural" }, lean: { living: 1 }, get reply() { return [`CASCADE, SUDDEN, you write. Under it you write THERE WAS STILL A LINE. It goes over the edge of the box.`, ...(isAlive("elias") ? [{ who: "elias", text: `Elias reads it, and takes the pen, and puts his initials next to the second one.` }] : [])]; } },
      { text: "Write the official account.", next: "arc_fork", effects: { cohesion: -2, integrity: 1 }, flag: { departure_truth: "records" }, lean: { future: 2 }, reply: [`CASCADE, SUDDEN, you write. It fits.`, { who: "elias", text: `"That's what the record says, then," says Elias. He sounds like somebody who has been let off, and hadn't asked to be.` }, { who: "amara", text: `"There's not a soul in it, though," says Amara, and she goes back to work.` }] },
      { text: "Leave it blank. There's work to do.", next: "arc_fork", effects: { cohesion: 1 }, flag: { departure_truth: "living_only" }, lean: { living: 2 }, reply: [`You leave it blank. At midnight the log asks again. It asks every midnight, and somebody presses LATER.`, { who: "lena", text: `"That's one way out of it," says Lena. She doesn't say that it's the wrong one.` }] }
    ],
    image: "images/corridor.jpg"
  },

  // PRE: post-vault private window; each individual offer must satisfy romanceOpen()
  // WRITES: none on entry; outgoing choices route only and preserve existing effects
  // DEATH: romanceOpen() excludes dead partners | DEAD SPEECH/APPEARANCE: same gate controls text and choices
  // IMAGE: images/evening_four_doors.jpg (people-free), by the sceneImages map
  // SUN-ONE-EVENING-01: one hour an evening. Whoever isn't chosen tonight is still there on the corridor's later evenings.
  intimacy_window: {
    onEnter: () => {
      if (eveningSpent()) return "debt_notice";
      if (eveningAnswered()) return "act3_spine_next"; // SUN-WARM-MIDDLE-01
    },
    get text() {
      const avail = [];
      if (romanceOpen("mira")) avail.push("Mira");
      if (romanceOpen("amara")) avail.push("Amara");
      if (romanceOpen("sela")) avail.push("Sela");
      if (romanceOpen("lena")) avail.push("Lena");
      if (eveningCounted()) return eveningText();
      // SUN-REPEAT-LINES-01: the window explains itself once. A return says who is left.
      const spent = ["mira", "amara", "sela", "lena"].filter(who => state.romance[who] || hasMark(who, "held_only") || hasMark(who, "declined")).length +
        (state.romance.amara_tomas || hasMark("amara", "interrupted") ? 1 : 0);
      if (spent && avail.length) {
        const names = inWords(avail);
        return spent === 1
          ? `There is still some of the night left. Two people pass you in the corridor, and neither of them asks where you have been.\n\nThere ${avail.length > 1 ? "are doors" : "is one door"} that would still open: ${names}.`
          : spent === 2 ? `By now the corridor goes quiet a little before you come round the bend.\n\nThere ${avail.length > 1 ? "are doors" : "is one door"} that would still open: ${names}.`
          : `It is late enough now that nobody is pretending not to know. Somebody has left a lamp on for you at the turn of the corridor.\n\nThere ${avail.length > 1 ? "are doors" : "is one door"} that would still open: ${names}.`;
      }
      if (spent) return `The corridor is quiet from one end to the other. Every door along it has either opened to you or closed, and people are asleep behind both kinds.`;
      // SUN-FLAT-SCREENS-01: who would open a door, and that it will be noticed. Same facts, half the words.
      let t = `For a few hours nothing aboard is about to break, as far as anybody knows.${{
        living: ` The heat is back in the berths, and people have started closing their doors again.`,
        future: ` The corridors are cold now, and people sit closer together than they used to.`
      }[state.flags.vault_sacrifice] || ``}\n\n`;
      if (avail.length) {
        const names = inWords(avail);
        t += avail.length > 1
          ? `${names} would each still open a door to you, and there's time for more than one of them.\n\n`
          : `${names} would still open a door to you.\n\n`;
        t += `All the doors are on one corridor, and everybody aboard knows your step. Whoever it is, they'll all know in the morning, and some of them will mind.`;
      } else {
        t += `There isn't a door on the corridor that would open to you tonight. Each of them has been answered already, or closed. You walk the length of it anyway, and people hear you go by.`;
      }
      return t;
    },
    get choices() {
      const opts = eveningDoors();
      // On one of the corridor's evenings the way out is the corridor. It pays nothing, and it is said once.
      if (state.flags.evening) return [...opts, { text: "Walk on. Ask whoever it is to leave the lamp off from now on.", next: "act3_spine_next", flag: { evening_off: true } }];
      opts.push({ text: "Go back to work instead.", next: state.flags.night_back === "open" ? "course_open" : "debt_notice", effects: { integrity: 1 } });
      return opts;
    }
  },


});
