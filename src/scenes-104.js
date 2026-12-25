// Sunsplitter — scenes-104.js
// SUN-BARE-SHIP-01 (L-067): what happens when there's nothing left. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stores_bare, hull_spent
// SPINE: owed scenes of laterHandoff (src/scenes-77.js), in front of a corridor. Every answer goes to later_back, which
//   sends the run on to that corridor. Each plays once a run at most, and never to a crew of one or nobody.
// WHY: a careless run could stand at 0 supplies for fifty screens, and nothing ever came of it.
// PRECONDITIONS: stores_bare needs supplies at 0. hull_spent needs integrity at 3 or less. eventOrderDrawn("act1") by
//   laterHandoff, so an older save never meets them.
// STATE WRITES: flags stores_end ("gel" | "lockers" | "box"), hull_end ("jacket" | "cabin" | "seams"); declared supplies,
//   integrity, cohesion and embryos; trust. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and nobody else is named.
// IMAGE: REUSE of people-free plates. Wanted: a galley table with empty bowls.
// ═════════════════════════════════════════════════════════════════

const BARE_CORRIDORS = ["act2_spine_next", "act3_spine_next", "spine_late"];
LATER_SCENES.stores_bare = { due: id => BARE_CORRIDORS.includes(id) && state.supplies <= 0 && !state.flags.stores_end && !nearlyAlone() };
LATER_SCENES.hull_spent = { due: id => BARE_CORRIDORS.includes(id) && state.integrity <= 3 && !state.flags.hull_end && !nearlyAlone() };

// What Remains, under "About the ship". True of a full ship and of an empty one.
function bareShipEndingLine() {
  return [{
    gel: `There's a mug in the galley that nobody uses, with a pink ring round the inside of it.`,
    lockers: `The locks have never gone back on the lockers.`,
    box: `The box is still outside your door.${nearlyAlone() ? `` : ` Things still turn up in it.`}`
  }[state.flags.stores_end], {
    jacket: `The vault has one jacket now. The other one is on the outside of the ship, and you can tell it from the rest because it shines.`,
    cabin: `There's no lining on the walls of your cabin. One of the pipes hums.`,
    seams: `There's a time written on the last seam, very small. You could find it without a light.`
  }[state.flags.hull_end]].filter(Boolean).join(" ");
}

registerScenes({

  // PRE: supplies 0, in front of a corridor, two people or more | WRITES: stores_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  stores_bare: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      let t = `There's no supper.

Nobody has announced it. The bowls are out, and people have come and sat down behind them, because it's the time for it.${isAlive("tomas") && isRecovered("tomas") ? ` Tomas has put a spoon next to each one.` : ``} The galley's clean. The shelves are clean as well. You can see right through them to the wall.`;
      t += isAlive("elias") ? `\n\n"That's the stores," says Elias. "I've been through them twice. There's salt."` : `\n\nSomebody has filled in the slate by the hatch. STORES, it says. SALT.`;
      if (isAlive("lena")) t += `\n\n"Four days before anybody falls over," says Lena. "Less, if you make them climb things."`;
      return `${t}\n\nFor a while they all look into the bowls. Then, one at a time, they look at you.`;
    },
    choices: [
      { text: "Open the vault's feed tanks. It's meant for the children, and it's food.", next: "later_back", effects: { embryos: -4, supplies: 8 }, flag: { stores_end: "gel" }, lean: { living: 2 }, trust: { sela: -4, lena: 3 },
        reply: [`It's pink, and it tastes of vitamins, and it was going to be somebody's first week. Everybody gets a mugful. Nobody asks what it is, so you tell them.`,
          { who: "sela", text: `Sela drinks hers standing up. "I have written down which rows it came from," she says. "I would like somebody other than me to know that."` }] },
      { text: "Search the lockers. Everybody's. Start with mine.", next: "later_back", effects: { supplies: 7, cohesion: -6 }, flag: { stores_end: "lockers" }, lean: { future: 1 }, trust: { elias: 3 },
        reply: [`It takes an hour, and nobody talks. There are nineteen sugar cubes, and half a cheese, and forty-one packets of mustard, all from the same locker. Nobody says whose.`,
          `There's nothing at all in yours. People seem to find that worse.`] },
      { text: "Leave an empty box outside your door tonight. No questions.", next: "later_back", effects: { supplies: 3, cohesion: 1 }, flag: { stores_end: "box" }, lean: { living: 1 },
        reply: [`You put it out at midnight, and go in, and shut the door, so that nobody has to be seen. All night there are footsteps. They stop, and something gets put down, and they go away again quite fast.`,
          `In the morning the box is full. Right at the bottom there's one piece of hard candy, with a note. SORRY, it says. I'VE HAD THE OTHERS.`] }
    ]
  },

  // PRE: integrity 3 or less, in front of a corridor, two people or more | WRITES: hull_end by choice | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  hull_spent: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      let t = `You can hear the stars.

It isn't the stars. It's dust, ticking on the plates outside. You never used to be able to hear it from the spine. There used to be more ship in the way.`;
      t += isAlive("mira") ? `\n\nMira has her hand flat on the wall. "I've got nothing left to mend it with," she says. "If you want a good plate out there, I have to take a good plate from in here. I need eleven square meters. Tell me where from."`
        : `\n\nThere's a list on the board of what's left to mend it with. NOTHING, it says. Under that, in different writing, it says: UNLESS WE TAKE IT FROM INSIDE.`;
      if (isAlive("elias")) t += `\n\n"Soon," says Elias. "There's a door I don't like."`;
      return t;
    },
    choices: [
      { text: "Take a jacket off the vault. It has two.", next: "later_back", effects: { embryos: -4, integrity: 9 }, flag: { hull_end: "jacket" }, lean: { living: 1 }, trust: { mira: 3, sela: -4 },
        reply: [`It comes away in long curved pieces, as clean as the day that they were put on. By the end of the watch they're on the outside, and the ticking has stopped.`,
          { who: "sela", text: `"It had two because somebody thought about it," says Sela. She has brought the blankets from her own bunk, and she is tucking them in along the bottom row.` }] },
      { text: "Everybody on the seams, in pairs. Nobody sleeps until it holds.", next: "later_back", effects: { integrity: 7, cohesion: -7 }, flag: { hull_end: "seams" }, lean: { future: 1 }, trust: { elias: 3 },
        reply: [`It's three days, with a lamp and a hammer. By the second night people are falling asleep on their feet, with one hand still on the wall. Nobody thanks you.`,
          `Next to the last seam somebody has written down the time that they finished it. The writing is very small, and it goes downhill.`] },
      { text: "Take it out of my cabin. The lining, the lockers, all of it.", next: "later_back", effects: { integrity: 4, cohesion: 1 }, flag: { hull_end: "cabin" }, lean: { living: 1 }, trust: { mira: 3 },
        reply: [`It's good plate. They always give the captain good plate. You sleep next to the pipes now. They're quite warm, and one of them hums.`,
          { who: "mira", text: `"That's a B flat," says Mira, with her ear against it. "Tell me if it goes any lower."` }] }
    ]
  }
});
