// Sunsplitter — scenes-103.js
// SUN-LOST-PROPERTY-01 (L-067): a crate of things that nobody has claimed, and the Commander works out whose they are.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lost_crate, lost_second, lost_third, lost_bottom
// SPINE: asideHandoff(id), called by showScene in front of eventHandoff, puts this after the first of the run's early
//   events. Every way out goes to asideExit(), and eventHandoff sends the run on to its next event.
// PRECONDITIONS: at least three of the five who are aboard at launch are alive (lostOpen). Everybody named is gated by isAlive.
// THE GAME: three things (LOST_THINGS, drawn at a new run, no two with the same owner). Each says something about whoever lost
//   it, and the player takes it to somebody. The owner says so, and anybody else says what they think of being asked.
// STATE WRITES: flags lost_bag (the three things, joined with "-", drawn at a new run), lost_gave (who was asked, joined with
//   "-"), lost_end ("in", then LOST_ENDS); affinity of an owner; declared integrity, supplies and cohesion.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: a thing whose owner is dead is left out of the crate, and nobody dead is asked.
// IMAGE: REUSE of a people-free plate only. Wanted: a gray crate in a corridor, LOST PROPERTY on the lid, one glove on top.
// CHRONOLOGY: VC-02, between the first two events after the first orders.
// ═════════════════════════════════════════════════════════════════

const LOST_OWNERS = ["lena", "elias", "mira", "amara", "sela"];
const LOST_ENDS = ["pinned", "pocket", "swap", "left"];
// who lost it, what it is, and what they say.
const LOST_THINGS = {
  stars: { who: "lena", text: `It's a roll of gold star stickers. On the back, somebody has written ONE EACH, AFTER. NOT BEFORE. There are a good many gone.`,
    yes: `"Mine," says Lena, before you've got it all the way out of your pocket. "For people who've had stitches." She sticks one on her own collar. "After what?" you ask her. "Today," says Lena.` },
  list: { who: "lena", text: `It's a glasses case. There aren't any glasses in it. There's a list, in very small writing. ASK ABOUT THE KNEE. DON'T ASK ABOUT THE WIFE. HE'LL SAY HE STOPPED. HE HASN'T.`,
    yes: `"That's my last clinic," says Lena. She runs her thumb down the list, and stops, and folds it up again. "I left it in my coat, and did them from memory. I asked a man about his wife."` },
  laces: { who: "elias", text: `It's a pair of bootlaces, and they've been ironed. There's a tag on them that says SPARE. There's a second pair rolled up inside the first, and that has a tag, too. It says SPARE.`,
    yes: `Elias takes them, and counts them, and puts them in his top pocket. He buttons it. "I was down to one pair," he says. "I didn't sleep." It's the most that he has ever told you about how he's been feeling.` },
  whistle: { who: "elias", text: `It's a tin whistle on a piece of string. The tag says USED ONCE. On the back it says WORKED.`,
    yes: `"Fire drill," says Elias. "Two hundred people. They were all out in four minutes." You ask him what was on fire. "Nothing," he says. "It was a drill." He hangs it round his neck, inside his collar.` },
  ruler: { who: "mira", text: `It's a wooden ruler. It says thirty centimeters on it, and somebody has crossed that out in pencil, and written 29.7. DO NOT TRUST.`,
    yes: `"You found it," says Mira. "It's three millimeters short. I filed a shim off the end of it in my second year." She holds it up to the light, and looks along it. "It's the only thing aboard that I know exactly what's wrong with."` },
  spoon: { who: "mira", text: `It's a soup spoon. Scratched along the handle, there's a number: 41.23 g. Under that there's a second one, with a date after it: 41.22 g.`,
    yes: `"I need that," says Mira. "I check the scales with it." You ask her about the hundredth of a gram. "Nine years of soup," she says. "It's on a curve. I've got the curve, if you want to see it." You see the curve.` },
  seeds: { who: "amara", text: `It's an envelope with nine seeds in it. On the front it says THEY SAID THESE WOULDN'T TAKE IN A CAN. Under that, it says FOR SPITE.`,
    yes: `"There you are, my darlings," says Amara. She isn't talking to you. "A man in a tie told me I'd never raise those off the ground. I've had two lots out of them, love. This lot are only for showing him."` },
  debts: { who: "amara", text: `It's a notebook, about as big as a matchbox. Every page has a set of initials on it, and what they owe. A LEMON. A HAIRCUT. ONE APOLOGY, WITH THE HAT OFF.`,
    yes: `"Did you read it?" says Amara. You say that you had to, to see whose it was. She licks her pencil, and turns to a clean page, and writes for a while. "You owe me for the reading, then," she says. "I'll think what."` },
  pencils: { who: "sela", text: `It's a tin of colored pencils. The yellow one is about as long as a tooth. The others have never been sharpened.`,
    yes: `Sela opens the tin, and she touches the yellow one with a fingertip, to see that it's still there. "Thank you," she says. "I had been managing with mustard."` },
  letter: { who: "sela", text: `It's a letter, and it isn't addressed to anybody. "I have read the safety card," it says. "I have several questions. I do not think that they are the ones you are expecting." There's another page and a half.`,
    yes: `"I did not send it," says Sela. "I could not find out who should have it." She turns it over, and she offers you a pencil. "You could answer the third one. It is about the doors."` }
};
const LOST_KEYS = Object.keys(LOST_THINGS);

// Anybody else who's asked. The second line is for asking the same person again.
const LOST_WRONG = {
  lena: [`"It isn't mine," says Lena. She has a good look at it, with her head on one side. "It isn't catching, either. That's as far as I can take it."`, `Lena sees what you're carrying. "Still no," she says. "You can come in and sit down, if that's what this is about."`],
  elias: [`"No," says Elias. He looks at the back of it, in case. "They'll know it's gone. They won't ask. People don't."`, `"No," says Elias. He's keeping count. He'd tell you if he minded.`],
  mira: [`"That isn't mine," says Mira. She doesn't let go of it while she's telling you that. You have to ask for it back.`, `"That isn't mine either," says Mira. "There's a fault in your method. I'd look for that first."`],
  amara: [`"It's never mine, love," says Amara. "But if nobody's come for it by Sunday, it might be."`, `"Are you clearing out the whole ship onto me?" says Amara. "Not mine, love. Go on. Try somebody with a bigger bunk."`],
  sela: [`"It is not mine," says Sela. "I would say yes if I could. You look as if you have carried it a long way."`, `"Nor is that," says Sela. "I have very little, and I know where it is." She thinks. "I knew where most of it was."`]
};

function lostDrawn() { return String(state.flags.lost_bag || "").split("-").filter(key => LOST_KEYS.includes(key)); }
function lostAsked() { return String(state.flags.lost_gave || "").split("-").filter(who => LOST_OWNERS.includes(who)); }
function lostRight() { const bag = lostDrawn(); return lostAsked().filter((who, n) => bag[n] && LOST_THINGS[bag[n]].who === who).length; }
// The crate turns up only when the owners of all three things are there to have lost them.
function lostOpen() { const bag = lostDrawn(); return bag.length === 3 && bag.every(key => isAlive(LOST_THINGS[key].who)); }

// Drawn at a new run that has the crate (drawAside).
function drawLost() {
  const owners = [...LOST_OWNERS], bag = [];
  while (bag.length < 3) {
    const who = owners.splice(Math.floor(chance() * owners.length), 1)[0], things = LOST_KEYS.filter(key => LOST_THINGS[key].who === who);
    bag.push(things[Math.floor(chance() * things.length)]);
  }
  state.flags.lost_bag = bag.join("-");
}

// Take the n-th thing to somebody. The next screen opens on what they said.
const LOST_PAYS = { lena: { cohesion: 2 }, elias: { integrity: 2 }, mira: { integrity: 2 }, amara: { supplies: 2 }, sela: { cohesion: 2 } };
function lostAsk(n, next) {
  const asked = lostAsked().slice(0, n), thing = LOST_THINGS[lostDrawn()[n]];
  return LOST_OWNERS.filter(isAlive).map(who => {
    const right = !!thing && thing.who === who;
    const said = right ? thing.yes : LOST_WRONG[who][asked.some((name, i) => name === who && LOST_THINGS[lostDrawn()[i]].who !== who) ? 1 : 0];
    return { text: `Take it to ${crew[who].first}.`, next, alive: who, flag: { lost_gave: [...asked, who].join("-") }, reply: [{ who, text: said }],
      ...(right ? { effects: LOST_PAYS[who], affinity: { [who]: 2 } } : { effects: { cohesion: 1 } }) };
  });
}
function lostThing(n) { const thing = LOST_THINGS[lostDrawn()[n]]; return thing ? thing.text : `There isn't much in it.`; }

// One line in the ending. Text only.
function lostEndingLine() {
  return {
    pinned: `There's a postcard pinned up in the galley. It has a picture of the ship on it, and it says WISH YOU WERE HERE.`,
    pocket: `You've still got the postcard in your pocket. It was addressed to whoever's in charge.`,
    swap: `The crate by the galley says PROPERTY on the lid now. Something goes into it most days, and something else comes out.`,
    left: `There's a crate marked LOST PROPERTY behind the laundry. Nobody has been through it, so nobody knows whose it is.`
  }[state.flags.lost_end] || "";
}

registerScenes({

  // PRE: asideHandoff, lostOpen | WRITES: lost_gave, or lost_end = "left", by choice; affinity, integrity, supplies, cohesion | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  lost_crate: {
    image: "images/corridor_variant_2.jpg",
    text: () => `There's a crate behind the laundry with LOST PROPERTY on the lid. Under that, somebody has added a form. It says that any item not collected in THREE DAYS will be DISTRIBUTED AT THE DISCRETION OF THE COMMANDER. The three days were up this morning.

Most of it is single gloves. There are three things that somebody must be missing.

The first one's on top. ${lostThing(0)}`,
    get choices() {
      return [...lostAsk(0, "lost_second"), { text: "Put the lid back on. If they want it, they'll come for it.", next: asideExit(), effects: { cohesion: 1 }, flag: { lost_end: "left" },
        reply: [`You're halfway up the corridor when you go back, and wipe the dust off the lid, so that people can read it.`] }];
    }
  },

  // PRE: one thing taken round | WRITES: lost_gave, by choice; as above | DEATH: none | IMAGE: as above
  lost_second: {
    image: "images/corridor_variant_2.jpg",
    text: () => `${lostRight() === 1 ? `That's one. You go back to the crate a little faster than you came.` : `You put it back, on the left, where you'll remember that you've tried it.`}

You have to move a whole layer of gloves to get to the next one. ${lostThing(1)}`,
    get choices() { const asks = lostAsk(1, "lost_third"); return asks.length ? asks : [{ text: "Put it back.", next: "lost_third" }]; }
  },

  // PRE: two things taken round | WRITES: lost_gave, by choice; as above | DEATH: none | IMAGE: as above
  lost_third: {
    image: "images/corridor_variant_2.jpg",
    text: () => `By now, people have noticed you going up and down with things in your hands. A door opens as you go by, and shuts again.

The last one has got itself inside a hat. ${lostThing(2)}`,
    get choices() { const asks = lostAsk(2, "lost_bottom"); return asks.length ? asks : [{ text: "Put it back.", next: "lost_bottom" }]; }
  },

  // PRE: three things taken round | WRITES: lost_end, by choice; declared supplies and cohesion | DEATH: none | IMAGE: as above
  lost_bottom: {
    image: "images/corridor_variant_2.jpg",
    text: () => `${[
      `None of them has gone home. You line them up on the edge of the crate. By supper there's a queue, and in the morning all three of them are gone. Nobody will say who took what.`,
      `One of them has gone home. You leave the other two out on the lid, and look the other way, and in the morning they're gone as well.`,
      `Two of them have gone home. The third one you leave out on the lid. In the morning it's gone, and there's a note. It says THANKS, and it isn't signed.`,
      `All three of them have gone home. You didn't know that you knew these people. You stand there for a while with your hands empty.`
    ][lostRight()]}

There's one more thing, at the very bottom, under the gloves. It's a postcard. The picture on the front is of this ship, from the outside, with the sun on it. It's addressed to WHOEVER'S IN CHARGE, and all it says is WISH YOU WERE HERE.`,
    get choices() {
      return [
        { text: "Pin it up in the galley.", next: asideExit(), effects: { cohesion: 2 }, flag: { lost_end: "pinned" },
          reply: [`It's crooked. Everybody who goes past it puts it straight, and everybody has a different idea of straight.`] },
        { text: "Put it in your pocket. It's addressed to you.", next: asideExit(), effects: { integrity: 2 }, flag: { lost_end: "pocket" },
          reply: [`You look at it again that night. It's a good picture. There isn't a mark on her. You go down and tighten something, because of it.`] },
        { text: "Put it back, and move the crate to the galley, with the lid off.", next: asideExit(), effects: { supplies: 2 }, flag: { lost_end: "swap" },
          reply: [`You cross out LOST. By the next day there's a jar of buttons in it, and a good pair of pliers, and half of the gloves have found the other half.`] }
      ];
    }
  }
});
