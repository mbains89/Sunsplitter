// Sunsplitter — scenes-60.js
// SUN-THE-BOOK-01 (L-064): the crew has been betting on the Commander's orders.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: book_slate, book_pinned, book_bet
// SPINE: off-spine, once per run, offered at act3_spine_next from the third visit on, while Jiro lives.
//   Every exit returns to act3_spine_next.
// WHAT IT DOES: the slate reads back orders this run really gave, and carries two open lines that the
//   run settles later: the yellow marks (sun_payoff) and the last order (final_choice). bookMarksLine
//   and bookEndingLine below print those settlements. The odds are the crew's opinion of the run so
//   far. They change nothing, and there is no line on anybody's death.
// STATE WRITES: flags book ("run" | "closed" | "hold" | "leave"), book_pin (true once the pinned page
//   has been opened); small declared cohesion and trust. No currency and no tally is kept.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: Jiro is required and checked on entry; every other
//   name printed is gated on isAlive.
// IMAGE: REUSE images/bond_jiro.jpg for the slate (Jiro is required); images/corridor_variant_3.jpg
//   (people-free) for the pinned page. No new art.
// CHRONOLOGY: VC-09, a few minutes in the post-vault corridor.
// ═════════════════════════════════════════════════════════════════

function bookHoldOdds() {
  let odds = bookCommitted() ? 6 : 4;
  if (ideologyShape() === "future") odds += 1;
  if (ideologyShape() === "living") odds -= 1;
  return ["none", "one", "two", "three", "four", "five", "six", "seven"][odds];
}

// Until a course is committed nobody can "hold" it (final_choice says "Set course" then, too).
function bookCommitted() {
  return state.flags.planet === "committed";
}

function bookSettledLines() {
  const f = state.flags, lines = [];
  if (f.stores === "vote") lines.push(`"Puts the private stores to a vote." Called correctly by nobody at all.`);
  else if (f.stores === "seize") lines.push(`"Takes the private stores." Called correctly by everyone who had any.`);
  else if (f.stores === "ignore") lines.push(`"Says nothing about the private stores." Paid out, you suspect, in private stores.`);
  if (f.crisis === "self") lines.push(`"Goes in after them personally." Nine to one against. Somebody got very rich in socks.`);
  else if (f.crisis === "lent") lines.push(`"Gives them everybody's air." Nobody had put anything on that. The whole pot went to Sela.`);
  else if (f.crisis === "cut") lines.push(`"Cuts them out." Even money, paid in dessert.`);
  else if (f.crisis === "vent") lines.push(`One old line has no odds beside it and no names. It says "the valve." Nobody ever took that one up.`);
  return lines;
}

function bookStakes() {
  const lines = [];
  if (isAlive("elias")) lines.push(`Elias says you will. He has put up one jacket, mended.`);
  if (isAlive("mira")) lines.push(`Mira says you will. Her stake is first turn in the hot shower, for a week.`);
  if (isAlive("vess")) lines.push(`Vess says you will. One spoon.`);
  if (isAlive("tomas")) lines.push(`Tomas says you won't, and has staked his good socks on it.`);
  if (isAlive("amara")) lines.push(`Amara says you won't. One tomato, when there is one.`);
  if (isAlive("lena")) lines.push(`Lena says you won't. A full night's sleep, payable by whoever is on call.`);
  if (isAlive("sela")) lines.push(`Sela has bet the same blanket both ways. In the margin, in very neat letters: "I would like to be there for it in either case."`);
  return lines;
}

// SUN-EVERY-SCENE-01: four of them are enough to read. The first, and the last three.
function bookSome(stakes) { return stakes.length > 4 ? [stakes[0], ...stakes.slice(-3)] : stakes; }

// final_choice, first arrival: how the line on the yellow marks came out.
function bookMarksLine() {
  const f = state.flags;
  if (!f.book || f.book === "closed" || !isAlive("jiro") || !f.sun_doctrine) return "";
  let t = f.sun_doctrine === "scrubbed" ? `Behind the galley heater, the line on the yellow marks has been settled. "Paints them out." Nobody has come to collect.`
    : `Behind the galley heater, the line on the yellow marks has been settled. "Leaves them." It paid so little that Jiro rounded it up.${f.sun_doctrine === "doctrine" ? ` Jiro has written underneath, AND THE OTHER THREE HUNDRED AND SEVENTY-SEVEN?` : ``}`;
  if (f.book === "hold" || f.book === "leave") t += ` The other line is still open. You have a week of washing-up riding on yourself${nearlyAlone() ? `.` : `, and everybody aboard knows which way.`}`;
  return t + `\n\n`;
}

// The ending: the last order settles the last line. Fracture has nobody left who would come and watch.
function bookEndingLine(title) {
  const f = state.flags;
  if (!f.book || f.book === "closed" || !isAlive("jiro") || !f.final) return "";
  const held = f.final === "hold";
  if (f.book === "run") {
    const settled = title === "Fracture" ? `The debts were left outside people's doors, without a note.` : nearlyAlone() ? `Nobody else is left to collect.` : `The debts took a week to settle. Most of them were socks.`;
    return `The slate behind the galley heater has one line left on it, and beside the line it says "${held ? (bookCommitted() ? "held" : "went") : "let it go"}." ${settled}`;
  }
  return (f.book === "hold") === held
    ? `You bet on yourself, and then you did what you had said you would. You have not washed a bowl since. Jiro has it down in the book as the only sure thing he ever took.`
    : title === "Fracture" ? `You bet on yourself, and then you gave the other order. You did a week of washing-up for it. Nobody said a word, and nobody else touched a bowl.`
    : `You bet on yourself, and then you gave the other order. You did a week of washing-up for it. ${nearlyAlone() ? "Jiro came in specially" : "People came in specially"} to watch.`;
}

// The folded page: what has been bet on the Commander's private hours. SUN-SIX-SCENES-OUT-01: with nobody to bet on it was one empty
// joke and one button, so then the page isn't there.
function bookPinnedLines() {
  const lines = [], took = who => state.romance[who] && isAlive(who);
  if (took("lena")) lines.push(`"Observation blister, off shift." Paid. Paid. Paid. Somebody has added a note about how far sound carries off that much glass.`);
  if (took("mira")) lines.push(`Mira, it seems, was approached for an exact figure, and supplied one. Three different people have underlined it.`);
  if (took("amara")) lines.push(`For hydroponics the bet was on volume. It was settled from two decks away.`);
  if (took("sela")) lines.push(`Beside Sela's name somebody has written "none of our business." Under it, in another hand: "Agreed." Under that, the odds have been shortened anyway.`);
  if (took("vess") && state.flags.vess_intimate) lines.push(`Vess bet on herself. It is in her own writing, with a timestamp from her first watch aboard. Nobody has worked out who told her that there was a book.`);
  if (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) lines.push(`"All three at once." Twenty to one. Somebody put a month of desserts on it, and somebody has been eating very well.`);
  return lines;
}
function bookPinnedLost() { return ROMANCEABLE.filter(who => state.romance[who] && !isAlive(who) && (who !== "vess" || state.flags.vess_intimate)).length; }
function bookPinnedThere() { return bookPinnedLines().length > 0 || bookPinnedLost() > 0; }

registerScenes({

  // PRE: Jiro living | WRITES: book by choice | DEATH: none
  // IMAGE: REUSE images/bond_jiro_close.jpg
  book_slate: {
    image: "images/book_slate.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_spine_next"; },
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.book_slate(); // SUN-SECOND-TELLING-04
      if (state.flags.book_pin) return `Jiro is still in the hatchway. The page is pinned again. Neither of you is going to discuss it.\n\nThe slate is still in your hand, with your rank across the top and two lines open at the bottom.`;
      let t = `The galley heater has been rattling for a week. You reach behind it to find out why, and what comes out is a slate.\n\nAcross the top, in capitals, it says THE COMMANDER. Under that is a list of orders, with odds. The crew have been betting on what you'll do next.\n\n`;
      t += `Jiro is in the hatch. He doesn't come in and he doesn't leave.\n\nJiro: I should explain that I inherited it. The early pages aren't mine. The arithmetic was a disgrace.\n\n`;
      const settled = bookSettledLines();
      if (settled.length) t += settled.join("\n\n") + `\n\n`;
      t += `Two lines at the bottom are still open. Will you leave the yellow marks on the walls, or paint them out? And when it comes to your last order, will you ${bookCommitted() ? "hold" : "set course"} for the planet? ${bookHoldOdds().replace(/^./, c => c.toUpperCase())} in ten say that you will.\n\n`;
      const stakes = bookStakes();
      if (stakes.length) t += bookSome(stakes).join(" ") + `\n\n`;
      t += `Jiro: There's no line on anybody not coming back. I was offered one. I closed the book for a day.\n\n`;
      if (bookPinnedThere()) t += `One page has been folded over and pinned shut.`;
      return t.trim();
    },
    get choices() {
      const opts = [
        { text: "Put it back behind the heater. You never saw it.", next: "act3_spine_next", effects: { cohesion: 2 }, trust: { jiro: 3 }, flag: { book: "run" },
          reply: [`You put the slate back at the angle you found it. The heater starts to rattle again.`, { who: "jiro", text: `"Four in ten," Jiro says, after a moment. "That you'd do that. For the record."` }] },
        { text: "Ask if you can bet on yourself.", next: "book_bet" },
        { text: "Close the book. No betting on orders.", next: "act3_spine_next", effects: { cohesion: -2 }, trust: { elias: 2 }, flag: { book: "closed" },
          reply: [{ who: "jiro", text: `"Understood," Jiro says. He wipes the slate in front of you, one column at a time, and hands it back clean. "I had you closing it at three in ten."` }] }
      ];
      if (!state.flags.book_pin && bookPinnedThere()) opts.push({ text: "Open the page that's pinned shut.", next: "book_pinned", flag: { book_pin: true } });
      return opts;
    }
  },

  // PRE: book_slate, bookPinnedThere | WRITES: none on entry | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  book_pinned: {
    image: "images/galley.jpg",
    onEnter: () => !isAlive("jiro") ? "act3_spine_next" : bookPinnedThere() ? undefined : "book_slate",
    text: () => {
      const lines = bookPinnedLines();
      const lost = bookPinnedLost();
      let t = `"That page concerns private hours," Jiro says, a little too late. "It's the most heavily traded market on the ship. I'd advise against the pin."\n\n`;
      if (lines.length) t += lines.join("\n\n") + `\n\n`;
      if (lost) t += lost > 1 ? `${lost === 2 ? "Two" : "Some"} of the lines have been ruled through, very straight. Nobody paid on them and nobody collected.\n\n`
        : `One line has been ruled through, very straight. Nobody paid on it and nobody collected.\n\n`;
      t += `Jiro is studying the ceiling. He appears to be taking a fix on it.`;
      return t;
    },
    get choices() {
      const opts = [{ text: "Pin it shut again. Say nothing, ever.", next: "book_slate" }];
      if (bookPinnedLines().length) opts.push({ text: "Borrow his stylus and correct one of the figures. Upward.", next: "book_slate",
        reply: [{ who: "jiro", text: `Jiro looks at the correction for some time. "That'll move the market," he says.` }] });
      return opts;
    }
  },

  // PRE: book_slate | WRITES: book by choice | DEATH: none
  // IMAGE: REUSE images/bond_jiro.jpg
  book_bet: {
    image: "images/bond_jiro.jpg",
    onEnter: () => { if (!isAlive("jiro")) return "act3_spine_next"; },
    text: () => `Jiro comes in after all. He sits down across from you, and he takes the slate and finds a clean corner of it.\n\n"The house will take a week of washing-up," he says. "One line. You ${bookCommitted() ? "hold for" : "take us to"} the planet, or you don't. I'm obliged to point out that you're the only person aboard who can fix the result."\n\nHe waits, stylus up.${nearlyAlone() ? "" : " Out in the corridor, somebody has stopped talking."}`,
    get choices() { const held = bookCommitted(); return [
      { text: held ? "\"A week of washing-up says I hold.\"" : "\"A week of washing-up says I set the course.\"", next: "act3_spine_next", effects: { cohesion: 2 }, affinity: { jiro: 4 }, flag: { book: "hold" },
        reply: [{ who: "jiro", text: `"${held ? "Holds" : "Sets course"}. Accepted." Jiro writes it down and turns the slate so that you can read it. "${nearlyAlone() ? "One bettor. One house. I've had busier evenings." : "It'll be round the ship in six minutes. I give that very narrow error bars."}"` }] },
      { text: "\"A week of washing-up says I don't.\"", next: "act3_spine_next", effects: { cohesion: 2 }, affinity: { jiro: 4 }, flag: { book: "leave" },
        reply: [{ who: "jiro", text: `"Doesn't. Accepted." Jiro writes it down. He keeps his eyes on it a moment longer than he needs to. The window on the board is his. "The house has no opinion," he says.` }] },
      { text: "Think better of it. Put the slate back.", next: "act3_spine_next", effects: { cohesion: 1 }, flag: { book: "run" },
        reply: [{ who: "jiro", text: `"Prudent," says Jiro. He sounds disappointed, to one decimal place.` }] }
    ]; }
  }
});
