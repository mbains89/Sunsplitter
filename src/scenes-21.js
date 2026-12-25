// Sunsplitter — scenes-21.js
// 0.28.1c size hygiene. Pure mechanical. late: tomas cost (stores and structure results are its replies, SUN-DIET-REPLY-FOLD-01)
// Strict scene shape only: text | choices | onEnter | image
// The sum Tomas is asked to pay comes in two kinds: somebody on the far side of a seal that protects the vault, or the
// food stock on the annex. There is none when he isn't aboard, or when there is nobody or nothing left to pay for.
function tomasPaysForVault() {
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

      return `There's a narrow place behind the vault, where the pipes go through, and ${name} is on the wrong side of it. The air has started to go. In a minute the ship will shut the door there, by itself. That's to keep the vault safe. It isn't to keep ${name} safe.

You could hold it open from the stores, with spare oxygen and most of the patch compound. Or there's enough nitrogen in one of the outer racks to do it, if you use up what's in the rack.

Tomas has one hand on a suit. "Who pays?" he says. Then he reads the tag for himself. "${name}," he says. "Unless it's the stores, or the vault."${stake ? `

"You told me once which way you'd go," he says. He's still looking at the tag. "I said that I'd hold the vault to it. Well, I'm holding."` : ``}

There's a handle that opens the door again. It's on the far side.

The clock over the door says ten.

"If you shut it, I'm going through," says Tomas. "I'll open it from over there. I'd like you to know that now, so that nobody can say it was a surprise."`;
    }

    if (tomasSaysNo()) return tomasSaysNoText(); // SUN-TWO-REFUSALS-01, src/late-alarms.js
    // SUN-CALLBACKS-01: the stores decision, cited by the man who keeps the ledger of mouths. Text only.
    const stores = state.flags.stores === "seize"
      ? `\n\n"You took the private stores off two people, before I came aboard," he says. "They told me about it. So there's two who've paid once already. I'm only saying it so that it's been said."`
      : state.flags.stores === "vote"
        ? `\n\n"You let everybody vote about the stores, once," he says. "Whoever pays for this one didn't get a vote."`
        : "";
    return `The annex is coming off. It's doing it slowly, with a noise like somebody pulling up a carpet.

Everything that's still any good is in there: the roots, and the algae, and the trays that Tomas carried home. If you cut it loose, the ship keeps her air, and you lose all of that. If you twist the hull round to meet it, the collar may go home again, and the ship will never be quite straight afterward.

Or somebody could go outside and push. That's twelve minutes' work, and there are nine minutes in the suit. Tomas has got his hand on it already.

"If we cut it, it's the mouths that pay," says Tomas. "If we keep it, and you won't twist her, then it's me. I'm only laying it out for you."${stores}${stake ? `

"It's the annex again," he says. "There's the seeds on one side, and there's me on the other. You told me once which way you'd go. I'm listening."` : ``}

He puts the helmet down on the bench, so that you can have a minute to think.${roomsWayLine("tomas")}`;
  },
  get choices() {
    if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
      return [{ text: "Continue without him.", next: "act3_lethal_elias_order" }];
    }

    const pureFuture = tomasPaysForVault();
    if (pureFuture) {
      const stranded = tomasStranded();
      if (!stranded || !crew[stranded]) {
        return [{ text: "The throat has no living tag. Continue.", next: "act3_lethal_elias_order" }];
      }
      const name = crew[stranded].first;
      // SUN-DIET-REPLY-FOLD-01 (L-057): the non-lethal results are the replies; act3_lethal_tomas_stores
      // and act3_lethal_tomas_structure retired. ${name} lines are gated on the stranded crew member.
      return [
        {
          text: `Spend reserve oxygen and patch compound. Bring ${name} through.`,
          next: "act3_lethal_elias_order",
          effects: { supplies: -8 },
          requires: { supplies: { min: 8 } },
          alive: "tomas",
          reply: [
            `The oxygen goes in so hard that the wall rings. The patch compound goes in after it, in a white sheet.`,
            { who: stranded, text: `${name} comes through before it gives. Tomas doesn't let go of the door until there are two feet on this side of it.` },
            { who: "tomas", text: `"Eight out of the stores," he says. "Write the name next to it. Then people will know what they got for it."` }
          ]
        },
        {
          text: "Quench the outer embryo rack. Use its nitrogen to hold the throat.",
          next: "act3_lethal_elias_order",
          effects: { embryos: -8 },
          requires: { embryos: { min: 8 } },
          alive: "tomas",
          reply: [
            `The rack goes white, and then it's empty.`,
            { who: stranded, text: `It holds for as long as it takes ${name} to crawl back through. The number over the vault goes down by eight. It doesn't make any noise about it.` },
            { who: "tomas", text: `"Eight from the vault," says Tomas, when the door is shut. He has got hold of ${name}'s suit tag, and he doesn't seem to want to give it back.` }
          ]
        },
        {
          text: "Confirm the seal. Tomas has told you he will open the throat from the vented side.",
          next: "act3_lethal_tomas_end",
          alive: "tomas"
        }
      ];
    }

    if (state.flags.trays_dead) {
      return [{ text: "The recovered stock is already dead. Continue.", next: "act3_lethal_elias_order" }];
    }
    if (tomasSaysNo()) return tomasSaysNoChoices(); // SUN-TWO-REFUSALS-01

    return [
      {
        text: "Cut the annex loose. Lose the viable stock and keep Tomas inside.", flag: { said_tomas: "annex" },
        next: "act3_lethal_elias_order",
        effects: { supplies: -8 },
        requires: { supplies: { min: 8 } },
        alive: "tomas",
        reply: [
          `The bolts go, all of them at once, and the annex drops away.`,
          `Everything green goes with it. You can see the strip of light for a long time, and after that you're only looking at where it was.`,
          { who: "tomas", text: `Tomas hangs the suit up again. "Then it's the mouths," he says. "Write that down. It wasn't me. Not this time."` }
        ]
      },
      {
        text: "Torque the hull. Let the spine pay and reseat the collar remotely.", flag: { said_tomas: "hull" },
        next: "act3_lethal_elias_order",
        effects: { integrity: -7 },
        requires: { integrity: { min: 17 } },
        alive: "tomas",
        reply: [
          `The Sunsplitter rolls over by three degrees, the way that she doesn't want to go.`,
          `You can feel it in your knees. A long way aft something cracks. Then the collar goes home, with a thump that comes up through every deck. The board says that the hull is seven worse than it was.`,
          { who: "tomas", text: `Tomas looks at the green through the strip, and then he goes and looks at the crack. "Seven from the spine," he says. "I'll bear it in mind when I'm watering."` }
        ]
      },
      ...livesAnnexChoice(), ...roomsWayChoice("tomas", "act3_lethal_elias_order"), // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
      {
        text: "Preserve the stock and the hull. Let Tomas enter with nine minutes of feed for a twelve-minute reseat.",
        next: "act3_lethal_tomas_end",
        alive: "tomas"
      }
    ];
  },
  image: "images/tomas_break.jpg"
},
});
