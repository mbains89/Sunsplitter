// Sunsplitter — scenes-21.js
// 0.28.1c size hygiene. Pure mechanical. late: tomas cost (stores and structure results are its replies, SUN-DIET-REPLY-FOLD-01)
// Strict scene shape only: text | choices | onEnter | image
// The sum Tomas is asked to pay comes in two kinds: somebody on the far side of a seal that protects the vault, or the
// food stock on the annex. There is none when he isn't aboard, or when there is nobody or nothing left to pay for.
function tomasPaysForVault() {
  if (callsMixed() && state.flags.trays_dead) return true; // SUN-OTHER-FOUR-01: with no garden left to save, his emergency is always the door
  return state.flags.vault_sacrifice === "future" && (state.flags.tomas === "future" || hasMark("tomas", "broke"));
}
function tomasStranded() { return ["sela", "jiro", "vess", "amara", "mira", "elias", "lena"].find(isAlive); }
function tomasCostPassed() {
  if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) return true;
  return tomasPaysForVault() ? !tomasStranded() : !!state.flags.trays_dead;
}

registerScenes({

act3_lethal_tomas_cost: {
  onEnter: () => {
    if (tomasCostPassed()) return "act3_lethal_elias_order";
  },
  get text() {
    if (!isAlive("tomas")) return `The warning has no living speaker. The watch continues.`;

    // SUN-PROMISE-AT-STAKE-01 (decision 27a): the lethal choice here kills Tomas, so his promise is never
    // resolved here; while it is still made he alludes to it (never quotes it). This scene renders once
    // per run, so no one-shot flag. WRITES: none.
    const stake = state.promises.tomas === "made";
    const pureFuture = tomasPaysForVault();
    if (pureFuture) {
      const stranded = tomasStranded();
      if (!stranded) return `The service throat is empty. The seal closes without an order.`;
      const name = crew[stranded].first;

      return `You're behind the vault, with Tomas. ${name} is on the wrong side of the door there, and the air has started to go. In a minute the ship will shut that door by itself. That's to keep the vault safe. It isn't to keep ${name} safe.

Tomas has one hand on a suit. He's reading the name on the tag.

You could hold the door open from the stores, with spare oxygen and most of the patch compound. Or there's enough nitrogen in one of the outer racks, if you use up what's in the rack.${stake ? `

Tomas: You promised me once that the living would come first. I'm asking you for it now.` : ``}

Tomas: If you shut it, I'm going through, and I'll open it from over there. I'd like you to know that now, so that nobody can say it was a surprise.

Tomas: The clock over the door says ten. Who pays?`;
    }

    if (tomasSaysNo()) return tomasSaysNoText(); // SUN-TWO-REFUSALS-01, src/late-alarms.js
    // SUN-CALLBACKS-01: the stores decision, cited by the man who keeps the ledger of mouths. Text only.
    const stores = state.flags.stores === "seize"
      ? `\n\nTomas: You took the private stores off two people, before I came aboard. So there's two who've paid once already. I'm only saying it so that it's been said.`
      : state.flags.stores === "vote"
        ? `\n\nTomas: You let everybody vote about the stores, once. Whoever pays for this one didn't get a vote.`
        : "";
    return `You're at the aft lock, with Tomas. The annex is coming off the ship, with a noise like somebody pulling up a carpet. Everything green is in there, and a good part of what there is to eat.

Tomas: You can cut it loose, and then we all go hungrier. Or you can twist the ship round to meet it. She'll never be quite straight afterward.

${tomasPushesLine()}${stores}${stake ? `

Tomas: It's the annex again. There's the seeds on one side, and there's me on the other. You promised me once that the living would come first.` : ``}${roomsWayLine("tomas")}${tomasCarryLine()}

Tomas: So who pays for it? ${isWary("tomas") ? `The food, or the ship?` : `The food, the ship, or me?`}`; // SUN-OPINIONS-02
  },
  get choices() {
    if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
      return [{ text: "Continue without him.", next: "act3_lethal_elias_order" }];
    }

    const pureFuture = tomasPaysForVault();
    if (pureFuture) {
      const stranded = tomasStranded();
      if (!stranded || !crew[stranded]) {
        return [{ text: "There's nobody in there. Let it shut.", next: "act3_lethal_elias_order" }];
      }
      const name = crew[stranded].first;
      // SUN-DIET-REPLY-FOLD-01 (L-057): the non-lethal results are the replies; act3_lethal_tomas_stores
      // and act3_lethal_tomas_structure retired. ${name} lines are gated on the stranded crew member.
      return [
        {
          text: `Hold it open from the stores. Bring ${name} through.`,
          next: "act3_lethal_elias_order",
          effects: { supplies: -8 },
          requires: { supplies: { min: 8 } },
          alive: "tomas",
          reply: [
            { who: stranded, text: `The oxygen goes in so hard that the wall rings. ${name} comes through before it gives.` },
            { who: "tomas", text: `Tomas: That came out of the stores. Write the name next to it. Then people will know what they got for it.` }
          ]
        },
        {
          text: "Use the nitrogen from the outer rack. What's in the rack is lost.",
          next: "act3_lethal_elias_order",
          effects: { embryos: -8 },
          requires: { embryos: { min: 8 } },
          alive: "tomas",
          reply: [
            { who: stranded, text: `The rack goes white, and then it's empty. The door holds for as long as it takes ${name} to crawl back through.` },
            { who: "tomas", text: `Tomas: The vault paid for that one.` },
            { who: "tomas", text: `He has got hold of ${name}'s suit tag, and he doesn't seem to want to give it back.` }
          ]
        },
        {
          text: "Shut it. Tomas goes through, and he won't come back.",
          next: "act3_lethal_tomas_end",
          alive: "tomas"
        }
      ];
    }

    if (state.flags.trays_dead) {
      return [{ text: "The trays are dead already. Let it go.", next: "act3_lethal_elias_order" }];
    }
    if (tomasSaysNo()) return tomasSaysNoChoices(); // SUN-TWO-REFUSALS-01

    const list = [
      {
        text: "Cut the annex loose. The green goes, and Tomas stays.", flag: { said_tomas: "annex" },
        next: "act3_lethal_elias_order",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "tomas",
        reply: [
          `The bolts go, and the annex drops away, with everything green in it. You can see the strip of light for a long time.`,
          { who: "tomas", text: `Tomas: Then we'll all go hungrier, and I'm still here. I didn't expect that. Thank you.` }
        ]
      },
      {
        text: "Twist the whole hull round. The spine cracks, and Tomas lives.", flag: { said_tomas: "hull" },
        next: "act3_lethal_elias_order",
        effects: { integrity: -7 },
        requires: { integrity: { min: 17 } },
        alive: "tomas",
        reply: [
          `The Sunsplitter rolls over, the way that she doesn't want to go. A long way aft something cracks. Then the collar goes home, with a thump.`,
          { who: "tomas", text: `Tomas: She'll never fly straight again, and I'm still here. I didn't expect that. Thank you.` }
        ]
      },
      ...livesAnnexChoice(), ...roomsWayChoice("tomas", "act3_lethal_elias_order"), // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
      {
        text: "Let Tomas go out there. He won't come back.",
        next: "act3_lethal_tomas_end",
        requires: willDo("tomas"),
        alive: "tomas"
      }
    ];
    return [...list.slice(0, -1), ...tomasOpinionChoices(list), ...list.slice(-1)]; // SUN-OPINIONS-02
  },
  image: "images/act3_lethal_tomas_cost.jpg"
},
});
