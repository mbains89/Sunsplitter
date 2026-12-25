// Sunsplitter — scenes-29.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: ship_interrupt + resolve + boarding + intimacy_window
// Strict scene shape only: text | choices | onEnter | image
// SUN-ONE-EVENING-01: what each says when it is the second time. Also pursuit_window's (scenes-32).
const PURSUIT_LABELS = {
  mira: "Mira finds you again in the drive bay.",
  amara: "Amara locks the bay hatch a second time.",
  sela: "Sela is waiting at the bulkhead with the pigment still wet.",
  lena: "Lena stops you outside medical — not for a report."
};

// The corridor at night, when there is one hour to give away. Whose doors, and that the rest will have to wait.
function eveningText() {
  const doors = [...EVENING_WHO.filter(who => eveningFirst(who) || eveningAgain(who)).map(who => crew[who].first), ...(eveningWalkIn() ? ["the hydroponics bay"] : [])];
  if (!doors.length) return `There isn't a door on the corridor that would open to you tonight. Each of them has been answered already, or closed. You walk the length of it anyway, and people hear you go by.`;
  const names = doors.length > 1 ? `${doors.slice(0, -1).join(", ")} and ${doors.at(-1)}` : doors[0];
  // SUN-ONE-EVENING-02: back from a door that was closed tonight, the hour is still there. The evening is not begun again.
  const turned = state.flags.evening_with, no = [...EVENING_WHO.filter(who => hasMark(who, "declined")), ...(hasMark("amara", "interrupted") ? ["amara_tomas"] : [])];
  if (no.includes(turned)) {
    return `${no.length > 1
      ? `Not that one, either. You still have some of the hour left, and it's getting hard to look like somebody who's only out for a walk.`
      : `That took four minutes. You still have the rest of the hour, and you're back at the turn of the corridor with it.`}\n\n${doors.length > 1 ? `There are still doors that would open to you: ${names}. You've time for one of them.` : `There's still one door that would open to you: ${names}.`}`;
  }
  const n = state.flags.evening || 0;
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
  if (!n) t += `\n\nThere isn't any way to do it that nobody will notice. All the doors are on one corridor, and everybody aboard knows your step. They'll look at you differently in the morning, and it'll depend on whose door it was.`;
  return t;
}

// Every door that would open tonight. The corridor reads it too, for an evening with only one (SUN-WARM-MIDDLE-01).
function eveningDoors() {
  const opts = [];
  const first = {
    mira: { text: "Find Mira in engineering.", next: "bond_mira" },
    amara: { text: "Find Amara alone among the trays.", next: "bond_amara" },
    sela: { text: "Sit with Sela at the bulkhead without an agenda.", next: "bond_sela" },
    lena: { text: "Return to Lena while there is still time.", next: "bond_lena" }
  };
  const tonight = who => eveningCounted() ? { flag: { evening_with: who } } : {};
  for (const who of EVENING_WHO) {
    if (eveningFirst(who)) opts.push({ ...first[who], alive: who, tag: "private", ...tonight(who) });
    else if (eveningAgain(who)) opts.push({ text: PURSUIT_LABELS[who], next: `pursuit_${who}`, alive: who, tag: "private", ...tonight(who) });
  }
  if (eveningWalkIn()) {
    opts.push({ text: "Walk in on Amara and Tomas — and decide whether to stay.", next: "romance_amara_tomas", aliveAll: ["amara", "tomas"], tag: "private", ...tonight("amara_tomas") });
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
      else if (state.flags.ship_memory === "open_wound") t += `It's the seal that you didn't pay for. It would like to talk about that.\n\n`;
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
        { text: waiting ? "Turn around. Get to the section with tools." : "Break the moment. Get to the section with tools.", next: "ship_interrupt_resolve", effects: { integrity: 4, cohesion: -2 }, flag: { ship_interrupt: "answered" } },
        { text: waiting ? "Send the nearest crew and keep going. The private line matters too." : "Send the nearest crew and stay. The private line matters too.", next: "ship_interrupt_resolve", effects: { integrity: -5, cohesion: 3 }, flag: { ship_interrupt: "deferred" }, lean: { living: 1 } },
        { text: "Order a remote lockout from here. Cold, fast, imperfect.", next: "ship_interrupt_resolve", effects: { integrity: 1, supplies: -2 }, flag: { ship_interrupt: "remote" }, lean: { future: 1 } }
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
      t += `Nobody aboard is ever off duty. The ship keeps finding new ways to say so.`;
      return t;
    },
    get choices() {
      // Return to the interrupted bond when possible (default-offer routes must remain reachable)
      const ret = state.flags.interrupt_return;
      const canReturn = ret && scenes[ret] && (!scenes[ret].onEnter || true);
      return [
        { text: "Return to what was interrupted — if it can still be returned to.", next: canReturn ? ret : eveningSpent() ? "pursuit_window" : (typeof hasOpenRomanceGates === "function" && hasOpenRomanceGates() ? "intimacy_window" : "pursuit_window") },
        { text: "Let the private hour stay broken. Move on.", next: "debt_notice" }
      ];
    }
  },

  boarding_stories: {
    get text() {
      let t = `Three accounts of the same hours refuse to match.\n\n`;
      t += `Official briefing language still in the pads: sudden cascade, hours to two days, colonization ark, nine cleared the hatch by logistics and luck.\n\n`;
      if (isAlive("elias") || state.past_known) {
        t += `Elias's version: selection was already political before the sky failed. Names struck so other names could clear. "Luck" is what you call a list you did not see.\n\n`;
      }
      if (state.flags.cascade_truth) {
        t += `The maintenance-layer records: atmospheric projections dated before public alerts. The people who wrote the manifests had longer than the people on the pads were told.\n\n`;
      }
      if (isAlive("amara")) {
        t += `Amara: "I was on the station's secondary ring with the manifest in my hands. There was still a line, love, and security shut the tube on it. That wasn't the sky falling. That was somebody with a badge."\n\n`;
      }
      if (isAlive("tomas")) {
        t += `Tomas will not call anyone evil. "I've sat with families," he says. "There'd be three stories of the one night, and nobody lying."\n\n`;
      }
      t += `No one can give you a single clean official truth. The ship launched incomplete. Why, exactly, depends on who is allowed to finish the sentence.`;
      return t;
    },
    choices: [
      { text: "Hold all accounts without forcing a winner.", next: "arc_fork", effects: { cohesion: 2 }, flag: { departure_truth: "plural" }, lean: { living: 1 }, reply: [`You say that they can keep them, all of them. It doesn't please anybody. Nobody gets up and leaves, either.`] },
      { text: "Treat the records as the only adult version.", next: "arc_fork", effects: { cohesion: -2, integrity: 1 }, flag: { departure_truth: "records" }, lean: { future: 2 }, reply: [`You say that the records are the version this ship is going to use.`, { who: "elias", text: `"Good," says Elias. "It has dates in it."` }, { who: "amara", text: `"There's not a soul in it, though," says Amara, and she goes back to work.` }] },
      { text: "Refuse to litigate the dead. The living are the only ledger left.", next: "arc_fork", effects: { cohesion: 1 }, flag: { departure_truth: "living_only" }, lean: { living: 2 }, reply: [`You say that you won't argue for people who can't answer you.`, { who: "lena", text: `"That's one way out of it," says Lena. She doesn't say that it's the wrong one.` }] }
    ],
    image: "images/corridor.jpg"
  },

  // PRE: post-vault private window; each individual offer must satisfy romanceOpen()
  // WRITES: none on entry; outgoing choices route only and preserve existing effects
  // DEATH: romanceOpen() excludes dead partners | DEAD SPEECH/APPEARANCE: same gate controls text and choices
  // IMAGE: REUSE images/observation_bridge_alt.jpg; no new art request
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
        const names = avail.length > 1 ? `${avail.slice(0, -1).join(", ")} and ${avail.at(-1)}` : avail[0];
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
        const names = avail.length > 1 ? `${avail.slice(0, -1).join(", ")} and ${avail.at(-1)}` : avail[0];
        t += avail.length > 1
          ? `${names} would each still open a door to you, and there's time for more than one of them.\n\n`
          : `${names} would still open a door to you.\n\n`;
        t += `There isn't any way to do it that nobody will notice. All the doors are on one corridor, and everybody aboard knows your step. They'll look at you differently in the morning, and it'll depend on whose door it was.`;
      } else {
        t += `There isn't a door on the corridor that would open to you tonight. Each of them has been answered already, or closed. You walk the length of it anyway, and people hear you go by.`;
      }
      return t;
    },
    get choices() {
      const opts = eveningDoors();
      // On one of the corridor's evenings the way out is the corridor. It pays nothing, and it is said once.
      if (state.flags.evening) return [...opts, { text: "Walk on. Ask whoever it is to leave the lamp off from now on.", next: "act3_spine_next", flag: { evening_off: true } }];
      opts.push({ text: "Keep the private hours for work. Move on.", next: "debt_notice", effects: { integrity: 1 } });
      return opts;
    }
  },


});
