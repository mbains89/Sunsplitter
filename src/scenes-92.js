// Sunsplitter — scenes-92.js
// SUN-SMALL-GAMES-01 (L-067): the ship's shop opens by itself one night, and gives things away for as long as you can keep it happy.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: shop_open, shop_crate, shop_bill
// SPINE: shopHandoff(id), called by showScene in front of the other hand-offs, puts this in front of the first walk into
//   transmission. Every way out goes on to transmission.
// PRECONDITIONS: none on who is aboard; every crew line is gated by isAlive.
// THE GAME: each crate is kept or pushed for one more. How many the shop gives before it adds up the bill is drawn per run
//   (shop_limit, 2 to 4). It gives itself away: the last crate it will give comes with no exclamation marks.
// STATE WRITES: flags shop_limit (drawn at a new run), shop ("open", then how it ended), shop_round; declared
//   supplies, integrity and cohesion.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated.
// CANON ADDED, true only in runs that draw it: the ship has a shop, with a till that wants to be liked.
// IMAGE: REUSE of people-free plates only. Wanted: a lit shop hatch in a dark corridor, with a crate on the counter.
// CHRONOLOGY: VC-03, the night after the lower ring, before the signal.
// ═════════════════════════════════════════════════════════════════

const SHOP_LIMITS = ["2", "3", "4"];
const SHOP_ENDS = ["one", "early", "last", "paid", "worked", "owed", "shut"];

// What each crate has in it, and what it is worth.
const SHOP_CRATES = [
  { effects: { supplies: 3 }, what: `There's a crate on the counter. It's got beans in it, and a very small flag.` },
  { effects: { cohesion: 4 }, what: `The next crate is all socks. They're new. They're in pairs. Somebody behind you makes a noise.` },
  { effects: { integrity: 4 }, what: `The third one's heavy. It's got six filters in it, still sealed, of a kind that you've been washing out and using again.` },
  { effects: { supplies: 4, cohesion: 4 }, what: `The fourth crate has a ribbon on it. There's real coffee inside, and a whole cheese.` }
];
// What the till says with each of them: while there is more to come, and when there isn't.
const SHOP_SAYS = [
  [`THANK YOU FOR SHOPPING WITH US! YOUR FIRST CRATE IS FREE!`, `Thank you for shopping with us. Your first crate is free.`],
  [`TWO CRATES! YOU ARE A SILVER CUSTOMER! WE'RE SO GLAD YOU CAME!`, `Two crates. You are a silver customer. We are glad you came.`],
  [`THREE CRATES! GOLD! YOU'VE GOT A LOVELY SMILE!`, `Three crates. Gold. You have a smile.`],
  [`FOUR CRATES! WE'VE NEVER HAD A PLATINUM CUSTOMER!`, `Four crates. We have not had a platinum customer.`]
];

function shopRound() { return Math.min(SHOP_CRATES.length, Math.max(1, Number(state.flags.shop_round) || 1)); }
function shopLimit() { return Number(state.flags.shop_limit) || 2; }

// Called by showScene with the scene that the player is walking into.
function shopHandoff(id) {
  if (sideWaits() || id !== "transmission" || !state.flags.shop_limit || state.flags.shop) return id;
  state.flags.shop = "open";
  return "shop_open";
}

// One line in the ending. Text only.
function shopEndingLine() {
  return {
    one: `The shop still has you down as a new customer. There's an offer on.`,
    early: `The shop opens every night at ten, and asks after you by name.`,
    last: `The shop opens every night at ten. It has never seen another customer do as well, it says, and it has looked.`,
    paid: `The shop opens every night at ten. Your credit is good there. It isn't good anywhere else.`,
    worked: `There's a badge on a hook by the shop. It says HELLO! I'M NEW HERE!, and people take turns.`,
    owed: `Your account at the shop is overdue. It mentions it every morning, very politely, and it has begun to add a kiss.`,
    shut: `The shop has a sign on it that says BACK IN FIVE MINUTES. It's been up ever since.`
  }[state.flags.shop] || "";
}

// A run has one small game, so there's one line for it.
function asideEndingLine() { return lockerEndingLine() || shopEndingLine() || ductEndingLine() || chessEndingLine() || wakeupEndingLine() || lostEndingLine(); }

registerScenes({

  // PRE: shopHandoff | WRITES: shop_round, or shop = "shut", by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  shop_open: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      let t = `At ten o'clock that night a shutter goes up on the habitation deck, all by itself. There's a light on behind it, and a counter, and a small brass bell.

You'd all thought that it was a wall.

HELLO! says the till. WELCOME TO THE SHOP! WE ARE OPEN! IS ANYBODY THERE?

It was meant to open on the first night out, for a whole ship full of people. It has been waiting for somebody to walk past.`;
      if (isAlive("elias")) t += `\n\n"What does it take?" says Elias. "We've got no money. Nobody's got any money." He has turned out his pockets, to make sure.`;
      if (isAlive("mira")) t += `\n\n"It wants to be liked," says Mira. She has read the first page of its manual, on the inside of the shutter. "It'll give things away while it's happy. Then it adds up. I'd listen to how it says things, and not to what it says."`;
      else t += `\n\nThe manual is on the inside of the shutter. IT WANTS TO BE LIKED, it says. IT WILL GIVE THINGS AWAY WHILE IT IS HAPPY. THEN IT ADDS UP. LISTEN TO HOW IT SAYS THINGS.`;
      return t;
    },
    choices: [
      { text: "Ring the bell.", next: "shop_crate", flag: { shop_round: "1" } },
      { text: "Pull the shutter down. Nothing's free.", next: "transmission", effects: { cohesion: -1, integrity: 1 }, flag: { shop: "shut" },
        reply: [`OH! says the till. ALL RIGHT! It says it quite bravely. You can see the light under the shutter for a long time.`] }
    ]
  },

  // PRE: shop_open, or itself | WRITES: shop_round; shop = "one", "early" or "last"; the crate's own effects | DEATH: none | IMAGE: as above
  shop_crate: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      const n = shopRound(), happy = n < shopLimit();
      let t = `${SHOP_CRATES[n - 1].what}\n\n${SHOP_SAYS[n - 1][happy ? 0 : 1]}`;
      if (n === 1 && isAlive("amara")) t += `\n\n"Tell it that it's got a nice shop," Amara whispers. You tell it. The light behind the counter gets a little pinker.`;
      if (n === 2 && isAlive("sela")) t += `\n\nSela has put on a pair of the socks already. She stands there looking down at them.`;
      if (n === 3 && isAlive("lena")) t += `\n\n"Ask it if it's got any stabilizers," says Lena. "No. Don't. Don't ask it."`;
      return t;
    },
    get choices() {
      const n = shopRound(), effects = SHOP_CRATES[n - 1].effects, more = n < shopLimit();
      const opts = [];
      if (n < SHOP_CRATES.length) opts.push({ text: "Take it, and ring the bell again.", effects, next: more ? "shop_crate" : "shop_bill", ...(more ? { flag: { shop_round: String(n + 1) } } : {}) });
      opts.push({ text: "Take it, and say good night.", effects, next: "transmission", flag: { shop: n === 1 ? "one" : more ? "early" : "last" },
        reply: [more ? `GOOD NIGHT! says the till. COME BACK SOON! WE'LL BE HERE! The shutter comes down a little at a time, as if it's hoping that you'll turn round.`
          : `Good night, says the till. There's a pause. You've been very fair, it says. The shutter comes down, and it doesn't make a sound.`] });
      return opts;
    }
  },

  // PRE: shop_crate, rung once too often | WRITES: shop = "paid", "worked" or "owed"; declared supplies, integrity and cohesion | DEATH: none | IMAGE: as above
  shop_bill: {
    image: "images/corridor_variant_2.jpg",
    text: () => {
      let t = `The bell doesn't ring. The till opens instead, and a long piece of paper comes out of it, and goes on coming.

That will be four hundred and eleven dollars and sixty cents, says the shop.

The light behind the counter has gone white. Somewhere down the corridor, a door shuts itself, and then the next one does.`;
      if (isAlive("elias")) t += `\n\n"I said," says Elias. "Didn't I say?"`;
      if (isAlive("lena")) t += `\n\n"It's charged us for the flag," says Lena, who's got to the end of the paper.`;
      return t;
    },
    choices: [
      { text: "Pay it in tins, at the marked price.", next: "transmission", effects: { supplies: -7 }, flag: { shop: "paid" },
        reply: [`It takes them one at a time, and holds each of them up to the light. Then it gives you your change, in socks.`] },
      { text: "Offer to work it off.", next: "transmission", effects: { integrity: -3, cohesion: 1 }, flag: { shop: "worked" }, lean: { living: 1 },
        reply: [`It gives you a badge that says HELLO! I'M NEW HERE! You stack shelves until four in the morning, while something on the engine deck goes without. You're made employee of the month. It's the second of the month.`] },
      { text: "\"Put it on my account.\"", next: "transmission", effects: { cohesion: -3 }, flag: { shop: "owed" },
        reply: [`CERTAINLY, says the till, after a moment. It asks for your name, and it reads it back to you over every speaker on the ship, with the amount.`] }
    ]
  }
});
