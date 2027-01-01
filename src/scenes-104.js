// Sunsplitter — scenes-104.js
// SUN-BARE-SHIP-01 (L-067): what happens when there's nothing left. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: stores_bare, hull_spent
// SPINE: owed scenes of laterHandoff (src/scenes-77.js), in front of a corridor. Every answer goes to later_back, which
//   sends the run on to that corridor. Each plays once a run at most, and never to a crew of one or nobody.
// WHY: a careless run could stand at 0 supplies for fifty screens, and nothing ever came of it.
// PRECONDITIONS: stores_bare needs supplies at 0 (3 when only the big orders move them, SUN-BIG-ORDERS-01). hull_spent needs integrity at 10 or less. eventOrderDrawn("act1") by
//   laterHandoff, so an older save never meets them.
// STATE WRITES: flags stores_end ("gel" | "lockers" | "box" | "cabinet"), hull_end ("jacket" | "cabin" | "seams"); declared supplies,
//   integrity, cohesion and embryos; trust. No memory line.
// READS: secret and secret_end (Amara's cabinet, Elias's suit), stores and stores_who (Sela's tin), the big kitchen.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and nobody else is named.
// IMAGE: REUSE of people-free plates. Wanted: a galley table with empty bowls.
// ═════════════════════════════════════════════════════════════════

const BARE_CORRIDORS = ["act2_spine_next", "act3_spine_next", "spine_late"];
LATER_SCENES.stores_bare = { due: id => BARE_CORRIDORS.includes(id) && state.supplies <= (bigRun() ? 3 : 0) && !state.flags.stores_end && !nearlyAlone() };
LATER_SCENES.hull_spent = { due: id => BARE_CORRIDORS.includes(id) && state.integrity <= 10 && !state.flags.hull_end && !nearlyAlone() };

// Amara's drying cabinet (src/scenes-64.js), if it was hers that you found and nobody has emptied it. It's for a very good reason.
function bareCabinet() { return state.flags.secret === "amara" && ["kept", "told"].includes(state.flags.secret_end); }
// Elias knows of nine days of food for one person, when the secret was his.
function bareSuit() { return state.flags.secret === "elias" ? { kept: `"I've been through them twice. There's salt." He looks at you while he says it.`, told: `"I've been through them twice. There's salt, and there's nine days for one person."` }[state.flags.secret_end] : ""; }

// What Remains, under "Also aboard". True of a full ship and of an empty one.
function bareShipEndingLine() {
  return [{
    gel: `There's a mug in the galley that nobody uses, with a pink ring round the inside of it.`,
    lockers: `The locks have never gone back on the lockers.`,
    cabinet: `Amara's cabinet is empty now, and every twist of paper has been folded flat and kept.`,
    asked: `There's a shelf in the galley now for what people used to hide. It's mostly mustard.`,
    half: `Somebody has written NINE DAYS on the underside of the long table. You'd have to lie down to see it.`,
    hungry: `Nobody on this ship leaves anything in a bowl.`,
    box: `The box is still outside your door.${nearlyAlone() ? `` : ` Things still turn up in it.`}`
  }[state.flags.stores_end], {
    jacket: state.flags.turn_stop === "vault" ? `The vault went on without you, with one jacket. The other one is on the outside of the ship, and you can tell it from the rest because it shines.`
      : `The vault has one jacket now. The other one is on the outside of the ship, and you can tell it from the rest because it shines.`,
    cabin: `There's no lining on the walls of your cabin. One of the pipes hums.`,
    held: `There are hand marks in the paint on frame nine. Nobody has painted over them.`,
    severed: `The ship ends at frame nine now. It's a very straight cut, and you made it.`,
    torn: `The ship ends at frame nine now. The edge isn't straight, and people don't like to go and look.`,
    seams: `There's a time written on the last seam, very small. You could find it without a light.`
  }[state.flags.hull_end]].filter(Boolean).join(" ");
}

// SUN-SECOND-READING-01. faction_split: the supper after there wasn't one, or a ship that lets the sound in.
function bareSupperLine() {
  const { stores_end: stores, hull_end: hull } = state.flags;
  if (stores) return inTelling(`Everybody scrapes the bowl. They've done it ever since the night that there wasn't anything in it.\n\n`,
    `They all wipe out the bowl with a finger, and they don't look to see who's watching. It's been like that since the night there was nothing in it.\n\n`,
    `There's a bit left in the pan, and they all know how much. Nobody will be the one to take it. They used to, before the night when it was empty.\n\n`);
  if (hull && hull !== "jacket") return inTelling(`Now and then there's some dust against the plates outside. Every spoon in the room stops halfway, and then they all go on.\n\n`,
    `Something ticks along the outside of the wall. The talk stops until it has gone by, and then it picks up in the middle of the same word.\n\n`,
    `There's a patter on the plates outside. Somebody puts a hand flat on the wall until it's done, the way you'd quiet a dog.\n\n`);
  return "";
}
// A crew that is close: they still want two things, but they don't sit at two tables. Only on a run that draws its events.
function closeSupper() { return eventOrderDrawn("act1") && state.cohesion >= 85 && visibleLivingCrewCount() > 4; }

registerScenes({

  // PRE: supplies 0, in front of a corridor, two people or more | WRITES: stores_end by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  stores_bare: {
    image: "images/galley.jpg",
    text: () => {
      let t = `There's no supper.

Nobody has announced it. The bowls are out, and there's somebody behind each of them.${isAlive("tomas") && isRecovered("tomas") ? ` Tomas has put a spoon next to each one.` : ``}${roomFixed("kitchen") ? ` The two baskets have come up from the big kitchen with a cloth in each of them, and there's nothing under the cloth.` : ` The galley's very clean.`}`;
      t += isAlive("elias") ? `\n\n"That's the stores," says Elias. ${bareSuit() || `"I've been through them twice. There's salt."`}` : `\n\nSomebody has filled in the slate by the hatch. STORES, it says. SALT.`;
      if (isAlive("lena")) t += `\n\n"Four days before anybody falls over," says Lena. "Less, if you make them climb things."`;
      if (bareCabinet()) t += isAlive("amara") ? `\n\nAmara isn't looking into hers. She has the ledger on her knee, with one hand flat on top of it.` : `\n\nAmara's cabinet is still shut. Nobody wants to be the one who says it.`;
      return `${t}\n\nFor a while they all look into the bowls. Then, one at a time, they look at you.`;
    },
    get choices() { const cabin = state.flags.hull_end === "cabin", two = visibleLivingCrewCount() === 2; return [
      { text: "Open the vault's feed tanks. It's meant for the children, and it's food.", next: "later_back", effects: { embryos: -4, supplies: 8 }, flag: { stores_end: "gel" }, lean: { living: 2 }, trust: { sela: -4, lena: 3 },
        reply: [`It's pink, and it tastes of vitamins, and it was going to be somebody's first week. Everybody gets a mugful. Nobody says what it is, so you say it again.`,
          { who: "sela", text: `Sela drinks hers standing up. "I have written down how many first weeks that was," she says. "I would like somebody other than me to know the number."` }] },
      { text: cabin ? "Search the lockers. Everybody's." : "Search the lockers. Everybody's. Start with mine.", next: "later_back", effects: { supplies: 7, cohesion: -6 }, flag: { stores_end: "lockers" }, lean: { future: 1 }, trust: { elias: 3 },
        reply: [`It takes an hour, and nobody talks. There are twenty-six sugar cubes, and half a cheese, and forty-one packets of mustard, all from the same locker. Nobody says whose.${state.flags.stores === "ignore" && !isAlive("sela") && String(state.flags.stores_who || "").includes("sela") ? ` There's a tin in Sela's, with fourteen sweets in it. Everybody knew the number. You shut that one again.` : ``}`,
          cabin ? `You haven't got one anymore. It's on the outside of the ship. People seem to find that worse.` : `There's nothing to eat in yours. People seem to find that worse.`] },
      { text: "Leave an empty box outside your door tonight. No questions.", next: "later_back", effects: { supplies: 3, cohesion: 1 }, flag: { stores_end: "box" }, lean: { living: 1 },
        reply: [two ? `You put it out at midnight, and go in, and shut the door. There are only two people that it could be. You hear them both, an hour apart, and each of them stops first, and listens for the other.`
          : `You put it out at midnight, and go in, and shut the door, so that nobody has to be seen. All night there are footsteps. They stop, and something gets put down, and they go away again quite fast.`,
          `In the morning the box is full. Right at the bottom there's one piece of hard candy, with a note. SORRY, it says. I'VE HAD THE OTHERS.`] },
      ...(bareCabinet() ? [{ text: "Open Amara's cabinet. This is the very good reason.", next: "later_back", effects: { supplies: 9, cohesion: 3 }, flag: { stores_end: "cabinet" }, trust: { amara: 5 },
        reply: [isAlive("amara") ? `Amara unfolds the page and reads out the shares, and there's one for everybody, and it's the same size. "Six days," she says. "I did think that it'd be a grander reason. But you're all here for it, and that'll do."`
          : `The shares are written down on the page that she left. There's one for everybody, and one for her. You're a long time over that one. In the end somebody puts it in the middle of the table, and it goes round.`] }] : [])
    ]; }
  },

  // PRE: integrity 10 or less, in front of a corridor, two people or more | WRITES: hull_end by choice | DEATH: none
  // IMAGE: REUSE images/ship_exterior_2.jpg (people-free)
  hull_spent: {
    image: "images/ship_exterior_2.jpg",
    text: () => {
      let t = `You can hear the stars.

It isn't the stars. It's dust, ticking on the plates outside. You never used to be able to hear it from the spine. There used to be more ship in the way.`;
      t += isAlive("mira") ? `\n\nMira has her hand flat on the wall. "I've got nothing left to mend it with," she says. "If you want a good plate out there, I have to take a good plate from in here. I need eleven square meters. Tell me where from."`
        : `\n\nThere's a list on the board of what's left to mend it with. NOTHING, it says. Under that, in different writing, it says: UNLESS WE TAKE IT FROM INSIDE.`;
      if (isAlive("elias")) t += `\n\n${isAlive("mira") ? `"Soon," says Elias.` : `"Whoever wrote that is right," says Elias. "Do it soon.`} ${isAlive("mira") ? `"` : ``}There's a door I don't like."`;
      return t;
    },
    get choices() { const two = visibleLivingCrewCount() === 2; return [
      { text: "Take a jacket off the vault. It has two.", next: "later_back", effects: { embryos: -4, integrity: 9 }, flag: { hull_end: "jacket" }, lean: { living: 1 }, trust: { mira: 3, sela: -4 },
        reply: [`It comes away in long curved pieces, as clean as the day that they were put on. By the end of the watch they're on the outside, and the ticking has stopped.`,
          { who: "sela", text: `"It had two because somebody thought about it," says Sela. She has brought the blankets from her own bunk, and she is tucking them in along the bottom row.` }] },
      { text: two ? "All of us on the seams. Nobody sleeps until it holds." : "Everybody on the seams, in pairs. Nobody sleeps until it holds.", next: "later_back", effects: { integrity: 7, cohesion: -7 }, flag: { hull_end: "seams" }, lean: { future: 1 }, trust: { elias: 3 },
        reply: [`It's three days, with a lamp and a hammer. By the second night people are falling asleep on their feet, with one hand still on the wall. Nobody thanks you.`,
          `Next to the last seam somebody has written down the time that they finished it. The writing is very small, and it goes downhill.`] },
      { text: "Take it out of my cabin. The lining, the lockers, all of it.", next: "later_back", effects: { integrity: 4, cohesion: 1 }, flag: { hull_end: "cabin" }, lean: { living: 1 }, trust: { mira: 3 },
        reply: [`It's good plate. They always give the good plate to whoever signs for it. You sleep next to the pipes now. They're quite warm, and one of them hums.`,
          { who: "mira", text: `"That's a B flat," says Mira, with her ear against it. "Tell me if it goes any lower."` }] }
    ]; }
  }
});
