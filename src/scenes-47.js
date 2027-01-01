// Sunsplitter — scenes-47.js
// 0.28.1c size hygiene. Pure mechanical. promises: price
// Strict scene shape only: text | choices | onEnter | image

// SUN-PROMISE-BREATH-01: both petition outcomes return to the hub of the crisis path they ran on.
function priceTestExit() {
  return state.crisisPath === "breath"
    ? { text: "Back to the air loop.", next: "breath_hub" }
    : { text: "Back to the vault. It's getting hotter.", next: "custody_hub" };
}

// SUN-NEW-PLAYER-01: there are eight people aboard at most, so a petition is a few marks, and everybody can work out
// whose. Tomas, Jiro and Vess speak against it, so it is never one of theirs. Nobody is named.
function petitionMarks() {
  const n = ["lena", "elias", "mira", "amara"].filter(isAlive).length;
  return n > 2 ? "three marks" : n === 2 ? "two marks" : n ? "one mark" : "";
}

registerScenes({

  // SUN-PROMISE-BREATH-01 (decision 27, Hex design A step 5): the petition test runs on both crisis
  // paths. Custody reaches it from act3_crisis_declare and returns to custody_hub; Breath reaches it from
  // breath_onset (Sela's promise made, Sela alive) and returns to breath_hub. Only the opening of the
  // petition, Sela's keep speech and the exit differ by path.
  // PRE: promises.sela made && isAlive(sela) | WRITES: none on entry | DEATH: none | IMG: reuse
  prom_price: {
    image: "images/vault_reveal.jpg",
    onEnter: () => {
      if (state.crisisPath == null) state.crisisPath = "custody"; // SUN-SIX-SCENES-OUT-01: breath_onset has set its own by now
      if (state.promises.sela !== "made" || !isAlive("sela") || nearlyAlone()) return state.crisisPath === "breath" ? "breath_hub" : "custody_hub";
    },
    get text() {
      const marks = petitionMarks();
      const signed = marks ? `At the bottom, where the names ought to be, there ${marks === "one mark" ? "is" : "are"} ${marks}. On a ship this size you could work out whose. Nobody has offered to tell you, and everybody is waiting to see whether you ask.`
        : `There is nothing at the bottom, where the names ought to be. On a ship this size, that's as good as a signature.`;
      let t = state.crisisPath === "breath" ? `Somebody has pinned a page to the mess board, between the ration sheet and the shower list.

It says that there's enough cold in the vault to save some of the air, and that the one who keeps the vault would let everybody choke first. It asks for somebody else to have the job. ${noLateArrivals() ? `It doesn't say Sela. It says "the keeper".` : `Last week it was the late arrivals, breathing too much. This week it's "the keeper". It doesn't say Sela.`}

${signed}` : `Somebody has pinned a page to the mess board, between the ration sheet and the shower list.

It says that the vault is taking heat out of the berths, and that one person has the keeping of it, and that she has never once said she was sorry. It asks for somebody else to have the job. It doesn't say Sela. It says "the keeper".

${signed}`;
      // SUN-SELA-ARC-01: what they know about the circles by now, or what they don't know that you know
      t += { all: `\n\nSomebody has added a line in another pencil. TWENTY-THREE OF THEM, it says. WHO WAS SHE MARKING THEM FOR?`, hers: `\n\nSomebody has added a line in another pencil. SHE TOLD US HERSELF, it says. And under that, in a third hand: SHE WOULD.`,
        kept: `\n\nIn the margin somebody has drawn a small circle, with an arrow going into it, and a question mark. You haven't told anybody. You look at that for longer than you look at the rest.` }[state.flags.list_told] || ``;
      if (isAlive("vess")) t += `\n\n"We had one of these on Dawnbreak," says Vess. "It's in the log. It's the page before the bad pages."`;
      if (isAlive("tomas")) t += `\n\n"They've got hold of one true thing, that somebody has to pay," says Tomas. "It's only that they've got hold of the wrong somebody."`;
      if (isAlive("jiro")) t += `\n\n"There isn't a court," says Jiro. "I can tell you how far away the last one was. I don't think that it would help."`;
      t += `\n\nSela reads it once, all the way down, with her hands behind her back. "They are frightened, and the vault does not mind," she says. "It is no use to be angry with a thing that does not mind. So they have found somebody who does."`;
      // SUN-ROMANCE-ARC-05 (L-050): the vow lands inside the hard decision. Text only, partner-gated.
      if (state.romance.sela && state.flags.pursuit_sela_cost === "vow") {
        t += `\n\nShe does not look at the board when she adds, "The vow is in the log. Neither of us uses command authority to place the other in the vault. This is the room placing me out of it. It is not the same sentence. Do not let them tell you it is."`;
      } else if (state.romance.sela && state.flags.pursuit_sela_cost === "private_vow") {
        t += `\n\nShe does not look at the board when she adds, "The vow between us was not logged. I said I would not be the private exception. If you stand between me and the room, stand there as the Commander, and not as mine."`;
      }
      return t;
    },
    choices: [
      { text: "Stand between Sela and the room.",
        next: "prom_price_keep",
        effects: { cohesion: -2 },
        remember: "You stood between Sela and the crew's fear." },
      { text: "Leave the page up. They can have her job.",
        next: "prom_price_break",
        effects: { cohesion: 1 },
        remember: "You let the crew put its fear on Sela." }
    ]
  },

  // PRE: from prom_price choice 1 | WRITES: onEnter promises.sela="kept" (idempotent) | DEATH: none | IMG: reuse
  prom_price_keep: {
    image: "images/vault_reveal.jpg",
    onEnter: () => {
      if (state.promises.sela === "made") state.promises.sela = "kept";
    },
    get text() {
      if (!isAlive("sela")) return `The page stays on the board, with nobody left for it to be about.`;
      // SUN-PROMISE-BREATH-01: Breath has no heat question and no custody hub, so no private custody offer.
      return `You take the page down at supper, with everybody there, and you read it out. ${{ "": "", "one mark": "You read out the mark as well. " }[petitionMarks()] ?? "You read out the marks as well. "}Then you say that the keeper stays the keeper, and that the next person who is frightened can come and be frightened at your door, with a name on.

Sela steps up beside you. Not behind.

"I keep your future cold," she says to the room. "I will keep your fear there also. It will last longer than you want it to."${state.romance.sela && state.crisisPath !== "breath" ? `\n\nWhen the room has gone back to its meal, she speaks lower, to you alone. "When the heat question is answered, I will offer you shared custody of what I keep. I did not say that to them. My people do not make that offer in front of a room."` : ""}`;
    },
    get choices() { return [ priceTestExit() ]; }
  },

  // PRE: from prom_price choice 2 | WRITES: onEnter promises.sela="broken" (idempotent) | DEATH: none | IMG: reuse
  prom_price_break: {
    image: "images/vault_reveal.jpg",
    onEnter: () => {
      if (state.promises.sela === "made") state.promises.sela = "broken";
    },
    get text() {
      if (!isAlive("sela")) return `The petition stands unanswered. The room takes that as its answer.`;
      return `You leave it on the board. Nobody goes to take the job off Sela. It turns out that nobody wants to be the one to tell her. But it stays up through two suppers, and she eats both of them underneath it, and you were there.

"Spent, then," says Sela.

It isn't a whole sentence. You've never heard her leave one unfinished. She hears it too, and she stops, and begins again properly.

"You said: I won't let them have you. I kept that one, and now I will not," says Sela. "I will be very exact with you from now on, Commander. It is what I have left, and you may have all of it."`;
    },
    get choices() { return [ priceTestExit() ]; }
  }
});
