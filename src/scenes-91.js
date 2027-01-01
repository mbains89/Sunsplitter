// Sunsplitter — scenes-91.js
// SUN-SMALL-GAMES-01 (L-067): what Marcus Rourke left behind a locked door, and four numbers in his handwriting. One of them opens it.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: locker_tag, locker_ask, locker_try, locker_open, locker_shut
// SPINE: asideHandoff(id), called by showScene in front of eventHandoff, puts this after the first of the run's early
//   events. Every way out goes to asideExit(), and eventHandoff sends the run on to its next event.
// PRECONDITIONS: Rourke is dead (he always is by then). Lena, Elias, Mira, Amara and Sela are each gated by isAlive.
// THE PUZZLE: each list has four numbers, and each of the five people knows one true thing about the right one. Any one
//   answer leaves two numbers; most pairs of answers leave one. There is time to ask two people, and one try.
// STATE WRITES: flags locker_code and locker_holds (drawn at a new run), locker_was, locker, locker_asked, locker_end;
//   declared integrity, supplies and cohesion; small affinity.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Rourke speaks only on paper that he wrote while he was alive.
// CANON ADDED, true only in runs that have it: a bent pin in docking clamp four; his bottle; eleven presents for Junie.
//   Who Junie is to him, and where she is, nobody says.
// IMAGE: REUSE of people-free plates only. Wanted: an open steel locker with eleven small wrapped parcels in it.
// CHRONOLOGY: VC-02, between the first two events after the first orders.
// ═════════════════════════════════════════════════════════════════

// Each row is one list. For every one of the five clues, two of its four numbers fit and two don't.
const LOCKER_LISTS = [
  ["1072", "6050", "3367", "8427"], ["2028", "1245", "4501", "6332"], ["6221", "7064", "3234", "1023"],
  ["2320", "8675", "4226", "3085"], ["6598", "3551", "2057", "7006"], ["1604", "3221", "4456", "7025"]
];
const LOCKER_CODES = LOCKER_LISTS.flat();
const LOCKER_HOLDS = ["pin", "bottle", "parcels"];

const LOCKER_ENDS = [["straight", "red", "supper"], ["poured", "medical", "kept"], ["shared", "berth", "rations"]];

const LOCKER_CLUES = {
  mira: { ask: "Ask Mira. She worked in the next bay, and she has a very good ear.", fits: code => new Set(code).size < 4,
    yes: `"He opened it every morning at six," says Mira. "Every key has its own note. There were four notes, and he played one of them twice. I didn't mean to listen."`,
    no: `"He opened it every morning at six," says Mira. "Every key has its own note. There were four notes, and they were all different. I didn't mean to listen."`,
    note: fits => fits ? "Mira: he pressed one key twice." : "Mira: four different keys." },
  lena: { ask: "Ask Lena. She did his medical.", fits: code => Number(code) % 2 === 1,
    yes: `"He couldn't keep a number in his head," says Lena. "I asked for his date of birth, and he had to look at his arm. He told me that he only trusted odd ones."`,
    no: `"He couldn't keep a number in his head," says Lena. "I asked for his date of birth, and he had to look at his arm. He told me that he only trusted even ones."`,
    note: fits => fits ? "Lena: it's an odd number." : "Lena: it's an even number." },
  amara: { ask: "Ask Amara. He used to bring her tea.", fits: code => code[3] > code[0],
    yes: `"He had a thing about luck," says Amara. "You finish higher than you start. He said it about everything. Card games, ladders. He'd have done it with a number, bless him."`,
    no: `"He had a thing about luck," says Amara. "Start high and come down easy. He said it about everything. Card games, ladders. He'd have done it with a number, bless him."`,
    note: fits => fits ? "Amara: the last figure is higher than the first." : "Amara: the last figure is lower than the first." },
  elias: { ask: "Ask Elias. Elias watches people's hands.", fits: code => "123".includes(code[0]),
    yes: `"He covered it with his other hand," says Elias. "They all do. But his elbow went up. He started in the top row. One, two or three." He sees you looking at him. "It's a habit," he says.`,
    no: `"He covered it with his other hand," says Elias. "They all do. But his elbow stayed down. He never started in the top row, so it isn't one, two or three." He sees you looking at him. "It's a habit," he says.`,
    note: fits => fits ? "Elias: it starts with 1, 2 or 3." : "Elias: it doesn't start with 1, 2 or 3." },
  sela: { ask: "Ask Sela. He talked to her while she painted.", fits: code => code.includes("0"),
    yes: `"He liked my circles," says Sela. "He told me that there was one in his number, too. He was pleased about it. I thought that he meant a house."`,
    no: `"He liked my circles," says Sela. "He told me that he was sorry there was not one in his number. I thought that he meant a house."`,
    note: fits => fits ? "Sela: there is a zero in it." : "Sela: there is no zero in it." }
};

// A save without a number never gets here; the first one stands in for a scene that is opened by itself.
function lockerCode() { return state.flags.locker_code || LOCKER_CODES[0]; }
function lockerNumbers() { return LOCKER_LISTS.find(list => list.includes(lockerCode())); }
function lockerAsked() { return String(state.flags.locker_asked || "").split("-").filter(who => LOCKER_CLUES[who]); }
function lockerNotes() {
  return lockerAsked().map(who => LOCKER_CLUES[who].note(LOCKER_CLUES[who].fits(lockerCode()))).join("\n");
}

// Drawn at a new run that has the locker (drawAside). locker_was is what the last one held, and is passed over.
function drawLocker() {
  const pick = list => list[Math.floor(chance() * list.length)];
  state.flags.locker_code = pick(LOCKER_CODES);
  state.flags.locker_holds = pick(LOCKER_HOLDS.filter(held => held !== state.flags.locker_was));
}

// One line in the ending. Text only.
function lockerEndingLine() {
  const f = state.flags;
  if (f.locker === "jammed" || f.locker === "left") return `Locker sixteen has never been opened. People still touch the door as they go by.`;
  const cut = f.locker === "cut" && { // SUN-LOCKER-CUT-01: the torch got to it first, so the end of the letter, the number and the wrapping are gone
    red: `Clamp four is painted red. Everybody aboard could tell you who bent it, and they all say it kindly.`,
    supper: `Clamp four runs true. Half of his letter is on the galley wall. Somebody has written SORRY at the bottom, where it's burned, in case that was it.`,
    kept: `The bottle is still in locker sixteen. The door leans in front of it, and it's never once been moved.`,
    berth: `Once a year, on a date they've had to guess, somebody reads one of Junie's labels out loud.`,
    rations: `The stores list has one item under CONFECTIONERY. It weighs two kilos. Nobody has ever drawn it.`
  }[f.locker_end];
  return cut || {
    straight: `Clamp four on the docking ring runs true. There's a name scratched beside it, and it's his.`,
    red: `Clamp four is painted red. Everybody aboard could tell you why, and what day of the week he was going to mend it.`,
    supper: `Clamp four runs true. His letter is on the galley wall, with a thumbprint in one corner that isn't anybody's.`,
    poured: `There's an empty bottle in the galley, washed, with a list of debts rolled up in it. All of them have been crossed out.`,
    medical: `One bottle in the medical bay has M. ROURKE on the label, under contents.`,
    kept: `The bottle is still in locker sixteen. The number is written on the door now, where anyone can see it.`,
    shared: `Somebody kept the wrapping paper. It's the only paper aboard with stars on it, and nobody will write on it.`,
    berth: `Once a year, on a date they've had to guess, somebody opens one of Junie's parcels and reads the number on it out loud.`,
    rations: `The stores list has eleven parcels on it, at two hundred grams each. Nobody has ever drawn one.`
  }[f.locker_end] || "";
}

registerScenes({

  // PRE: asideHandoff | WRITES: locker = "left" or "cut", by choice | DEATH: none | IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  locker_tag: {
    image: "images/corridor_pressure_3.jpg",
    text: () => {
      let t = isAlive("lena") ? `Lena gives you what was in Marcus Rourke's pocket. It's a steel tag with a 16 on it, and a piece of paper.`
        : `Somebody has left you what was in Marcus Rourke's pocket. It's a steel tag with a 16 on it, and a piece of paper.`;
      t += `\n\nThere are four numbers on the paper, written very neatly.\n\n${lockerNumbers().join("   ·   ")}\n\n`;
      t += isAlive("lena") ? `"Three of them are wrong," says Lena. "It says so on the back. IN CASE SOMEBODY PINCHES THIS. He thought that was clever." She looks at it for a while. "It is, a bit."`
        : `On the back it says THREE OF THESE ARE WRONG, IN CASE SOMEBODY PINCHES THIS.`;
      t += `\n\nLocker sixteen is in the docking crew's corridor. The lock has a keypad, and a red light. It has been running on its own battery since the pad. It's got enough left for one try, and it won't have even that in half an hour.`;
      t += { stayed: `\n\nYou held his hand for twelve minutes, and all that time he was trying to say something.`,
        stopped: `\n\nHe was trying to say something, before you gave the order.`,
        tried: `\n\nFor most of those forty-three minutes he was trying to say something.` }[state.flags.rourke] || `\n\nHe'd been looking at you, that first hour, and trying to say something.`;
      return t;
    },
    get choices() {
      const next = asideExit();
      return [
        { text: "Find out which number it is. There's time to ask two people.", next: "locker_ask" },
        { text: "Cut it open.", next: "locker_open", effects: { supplies: -1 }, flag: { locker: "cut" } },
        { text: "Leave it shut. It's Rourke's.", next, effects: { cohesion: 1 }, flag: { locker: "left" },
          reply: [`You hang the tag on the handle. By evening the light has gone out, and somebody has polished the door.`] }
      ];
    }
  },

  // PRE: locker_tag | WRITES: locker_asked, by choice | DEATH: none | IMAGE: as above
  locker_ask: {
    image: "images/corridor_pressure_3.jpg",
    text: () => {
      const notes = lockerNotes();
      return `${lockerNumbers().join("   ·   ")}\n\n${notes ? `${notes}\n\nThere's time for one more.` : `Everybody aboard knew Rourke a little. Nobody knew him well. You can catch two of them before the light goes out.`}`;
    },
    get choices() {
      const asked = lockerAsked();
      const opts = Object.keys(LOCKER_CLUES).filter(who => isAlive(who) && !asked.includes(who)).map(who => {
        const clue = LOCKER_CLUES[who], now = [...asked, who];
        return { text: clue.ask, alive: who, next: now.length < 2 ? "locker_ask" : "locker_try", affinity: { [who]: 2 }, flag: { locker_asked: now.join("-") },
          reply: [clue.fits(lockerCode()) ? clue.yes : clue.no] };
      });
      opts.push({ text: "Go and try it now.", next: "locker_try" });
      return opts;
    }
  },

  // PRE: locker_ask | WRITES: locker = "opened" or "jammed", by choice | DEATH: none | IMAGE: as above
  locker_try: {
    image: "images/corridor_pressure_3.jpg",
    text: () => {
      const notes = lockerNotes();
      return `The corridor is very narrow, and it smells of machine oil and somebody's socks. Sixteen is at the end. The red light is on, just about.${notes ? `\n\n${notes}` : ""}\n\nYou've got one try.`;
    },
    get choices() {
      return lockerNumbers().map(code => code === lockerCode()
        ? { text: code, next: "locker_open", effects: { cohesion: 2 }, flag: { locker: "opened" } }
        : { text: code, next: "locker_shut", flag: { locker: "jammed" } });
    }
  },

  // PRE: locker opened or cut | WRITES: locker_end, by choice; declared integrity, supplies, cohesion | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  locker_open: {
    image: "images/art_r2_empty_berths.jpg",
    text: () => {
      const f = state.flags, cut = f.locker === "cut";
      let t = cut ? `It takes the torch four minutes. The door comes off with its edges glowing, and there's smoke, and you have to beat something out with your sleeve.\n\n`
        : `The light goes green. It makes a small, pleased noise. The door swings open by itself, and it doesn't squeak. Rourke had oiled it.\n\n`;
      if (f.locker_holds === "pin") t += cut ? `There's a letter. There's half a letter. It's addressed to you.

COMMANDER. CLAMP FOUR ON THE DOCKING RING HAS GOT A BENT PIN. IT WAS ME THAT

After that it's brown, and then it isn't there.`
        : `There's a letter on the shelf. It's addressed to you.

COMMANDER. CLAMP FOUR ON THE DOCKING RING HAS GOT A BENT PIN. IT WAS ME THAT BENT IT. I WAS GOING TO SORT IT OUT ON TUESDAY AND NOT TELL ANYBODY. IF YOU'RE READING THIS I DIDN'T GET TO TUESDAY. DON'T LET ANYONE COME IN HARD ON FOUR. SORRY. M. ROURKE.

You read the last part twice. It may be what he was trying to tell you.`;
      else if (f.locker_holds === "bottle") t += cut ? `There was a bottle in here. It had something clear in it, and now it's all over your boots, and a good part of it is on fire. There's about a cupful left in the bottom.

There's a list pinned up inside the door, headed OWED. Everybody aboard is on it, with a number of drinks next to the name. At the bottom it says NEW COMMANDER (ASK NAME), 1.`
        : `There's a bottle, and it's nearly full. It's something clear. He's drawn a skull on the label, and given it a smile.

There's a list pinned up inside the door, headed OWED. Everybody aboard is on it, with a number of drinks next to the name. He'd kept it up to date. At the bottom it says NEW COMMANDER (ASK NAME), 1.`;
      else t += cut ? `There are eleven small parcels, in paper with stars on it. The heat has got to them. It's chocolate, and all eleven have run together into one.

There's a label on each of them. JUNIE, 8. JUNIE, 9. They go up to 18.`
        : `There are eleven small parcels, in paper with stars on it. It's chocolate. You can smell it.

There's a label on each of them. JUNIE, 8. JUNIE, 9. They go up to 18. He got better at the wrapping as he went along.`;
      if (f.locker_holds === "pin" && !cut && isAlive("elias")) t += `\n\n"Tuesday," says Elias, over your shoulder. He has to go and look at something at the other end of the corridor.`;
      if (f.locker_holds === "bottle" && isAlive("lena")) t += `\n\n"I'm down for nine," says Lena. She counts on her fingers. "That's fair."`;
      if (f.locker_holds === "parcels" && isAlive("amara")) t += `\n\nAmara has stopped in the hatch. "Oh, Marcus," she says.`;
      return t;
    },
    get choices() {
      const next = asideExit(), cut = state.flags.locker === "cut";
      if (state.flags.locker_holds === "pin") return [
        { text: "Go and straighten the pin, now.", next, effects: { integrity: cut ? 3 : 6 }, flag: { locker_end: "straight" }, lean: { future: 1 },
          reply: [cut ? `It takes a hammer and an hour. When you've finished, you find that you've scratched something into the metal beside it. It says ROURKE.`
            : `It takes a hammer and an hour. When you've finished, you find that you've scratched something into the metal beside it. It says ROURKE, and the day. It's a Tuesday.`] },
        { text: "Paint clamp four red. Nobody uses it.", next, effects: { integrity: cut ? 2 : 3, cohesion: 1 }, flag: { locker_end: "red" },
          reply: [`It's bright red, and it has a sign on it. The sign says NOT THIS ONE. ASK ABOUT MARCUS.`] },
        { text: "Read it out at supper. Then mend it.", next, effects: { cohesion: 5, integrity: cut ? 1 : 3, supplies: -2 }, flag: { locker_end: "supper" }, lean: { living: 1 },
          reply: [cut ? `You get as far as "it was me that," and you have to stop, because the paper does. "Go on," somebody says. Then they all tell you how it ended, and none of them agree. Then everybody goes and mends a pin.`
            : `When you get to "and not tell anybody," somebody laughs, and then so does everyone. It goes on for a good while. Then everybody goes and mends a pin.`] }
      ];
      if (state.flags.locker_holds === "bottle") return [
        { text: "Pour it. Pay everybody what he owed.", next, effects: { cohesion: cut ? 4 : 7, integrity: -1 }, flag: { locker_end: "poured" }, lean: { living: 1 },
          reply: [cut ? `It comes to about a thimble each. It tastes of smoke and paint. Yours is the last on the list. Somebody says your name out loud, because he'd meant to ask it.`
            : `It tastes like paint. You go down the list, name by name, and cross them off. Yours is the last. Somebody says your name out loud, because he'd meant to ask it.`] },
        { text: "Put it in the medical stores. It'll clean a wound.", next, effects: { supplies: cut ? 1 : 5, cohesion: -1 }, flag: { locker_end: "medical" }, lean: { future: 1 },
          reply: [`It'll clean almost anything. It takes the ink off the label while you're carrying it. You write his name back on.`] },
        { text: cut ? "Put it back, and lean the door against it." : "Put it back, and write the number on the door.", next, effects: { cohesion: 3 }, flag: { locker_end: "kept" },
          reply: [cut ? `By the morning somebody has chalked ONE EACH on the door, and under that, in different writing, THERE ISN'T ONE EACH.`
            : `You write it large. Under it somebody adds ONE EACH, and under that, in different writing, WE KNOW HOW MANY THERE ARE.`] }
      ];
      return [
        { text: cut ? "Share it out. No one's going to come for it." : "Share them out. No one's going to come for them.", next, effects: { cohesion: cut ? 4 : 5, supplies: 2 }, flag: { locker_end: "shared" }, lean: { living: 1 },
          reply: [cut ? `You break it with a hammer. It's the best thing that anybody has eaten in weeks. Nobody can look at the labels.`
            : `You open ten of them, and pass them round until they're gone. It's the best thing that anybody has eaten in weeks. That leaves eighteen, and nobody will open eighteen.`] },
        { text: cut ? "Give her a berth, and put it on the shelf there." : "Give her a berth, and put them on it.", next, effects: { cohesion: 4, supplies: -1 }, flag: { locker_end: "berth" },
          reply: [cut ? `You find an empty one, with a window. Somebody writes JUNIE on the card. It goes on the shelf in one piece, and the eleven labels go along in front of it, in order.`
            : `You find an empty one, with a window. Somebody writes JUNIE on the card. The parcels go along the shelf in order, with room at the end.`] },
        { text: cut ? "Enter it in the stores. Sugar is sugar." : "Enter them in the stores. Sugar is sugar.", next, effects: { supplies: cut ? 4 : 6, cohesion: -3 }, flag: { locker_end: "rations" }, lean: { future: 1 },
          reply: [cut ? `You put it down as CONFECTIONERY, 1. The system asks if the item is a gift. You look at that for a time, and then you press YES.`
            : `You put them down as CONFECTIONERY, 11. The system asks if the item is a gift. You look at that for a time, and then you press YES.`] }
      ];
    }
  },

  // PRE: locker jammed | WRITES: none | DEATH: none | IMAGE: REUSE images/corridor_pressure_3.jpg
  locker_shut: {
    image: "images/corridor_pressure_3.jpg",
    text: () => `The light goes amber. It thinks about it. Then it goes out, and four bolts slide home, one after another, inside the door.

That's that. The battery is dead, and now the bolts are holding it from the other side. ${isAlive("mira") ? `"Nothing short of the big cutter would open it now," says Mira, "and the big cutter would open the corridor as well."` : `Nothing short of the big cutter would open it now, and the big cutter would open the corridor as well.`}

It was ${lockerCode()}. You work that out on the way back, when it's no use to anyone.`,
    get choices() {
      const next = asideExit();
      return [
        { text: "Hang Rourke's tag on the handle, and go back to work.", next },
        { text: "Knock on it, once, before you go.", next, effects: { cohesion: 1 },
          reply: [`Something inside it shifts, and settles. It isn't anything. It's just a shelf.`] }
      ];
    }
  }
});
