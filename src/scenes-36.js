// Sunsplitter — scenes-36.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: history_elias + pregnancy_check + tomas_break
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  history_elias: {
    text: `Elias finds you by yourself near the docking ring. This is where Rourke was hit.

"You know I've got the ground-side file," he says. "You don't know whose names came off the boarding list so that yours could go on."

He hasn't brought it with him. He doesn't need it.

"Two specialists. Hydroponics. They never got to the ring, because somebody was holding a berth for a commander. That's the file. I'm still not spending it."`,
    choices: [
      { text: "Thank him. Say that you know it isn't free.", next: "prom_make_elias", flag: { past: "owned" }, affinity: { elias: 4 }, trust: { elias: 6 }, reply: [{ who: "elias", text: `"Not free," Elias agrees. "Deferred." He looks at the docking ring a moment longer. "That's the most you get from me, Commander. It's more than the two specialists got."` }] },
      { text: "Tell him that if he tells anybody, he'll answer for it.", next: "prom_make_elias", effects: { cohesion: -3 }, affinity: { elias: -2 }, flag: { past: "threatened" }, reply: [{ who: "elias", text: `"Noted, Commander." Elias does not move. "I don't spend things because I'm threatened. I spend them when they buy something." He goes back to watching the ring.` }] },
      { text: "Ask him to tell Lena, and nobody else. She may need it more than security does.", next: "prom_make_elias", flag: { past: "lena_only" }, affinity: { lena: 4 }, trust: { lena: 4 }, alive: "lena", reply: [{ who: "elias", text: `It takes him a moment to agree. "Lena, then," says Elias. "Once, in private, the whole file. After that it's hers to carry too."` }] }
    ],
    onEnter: () => {
      state.past_known = true;
      state.past_known_by.elias = true;
      remember("Elias named the cost of your seat. The file is still his.");
    }
  },

  // PRE: medical route with an existing dead-Lena exit | WRITES: paid choices affect resources/pregnancy_risk/lean; governed floor writes pregnancy_risk="unknown"
  // PREGNANCY-LENA-01: living participant opening reads romance.lena only; entry/render write nothing
  // SUN-CONSENT-WORDING-01 (item 19, ruled 2026-11-25): Lena names termination and pregnancy plainly;
  //   no euphemism in her lines or replies. Choice objects (minus reply) are unchanged.
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena text and recovered-Tomas routing are guarded
  // IMAGE: unchanged living images/lena.jpg / absent images/corridor_pressure_3.jpg resolver; no art work
  pregnancy_check: {
    get text() {
      if (!isAlive("lena")) {
        return `There's nobody left in medical to ask you about it. If anything has come of what people do in private on this ship, you'll find out some other way, or you won't.`;
      }
      const opening = state.romance.lena
        ? "Lena: We crossed that line together. We need to talk about the medical reality.\n\nLena:"
        : "Lena: If you've been with anyone, we need to talk about the medical reality.\n\nLena:";
      return `Lena stops you in the corridor. She has her work face on, and there's something else under it.

${opening} This ship isn't stocked for an unplanned pregnancy. The only nursery aboard is the vault, and it's frozen. A live one breathes the same air as the rest of us, and eats.

She waits.

Lena: I can offer prevention after the fact if we're early. If we're late, it's a termination or a pregnancy carried to term. Tell me what's true.`;
    },
    get choices() {
      // 0.25: after pregnancy resolve → tomas_break if recovered, else Elias lethal entry
      const after = (isAlive("tomas") && state.recovered && state.recovered.tomas) ? "tomas_break" : "act3_lethal_elias_order";
      if (!isAlive("lena")) {
        return [{ text: "Move on.", next: after }];
      }
      return [
        { text: "\"Yes, it's possible. Let's be ready for either.\"", next: after, effects: { cohesion: -2, supplies: -6, embryos: -3 }, flag: { pregnancy_risk: true }, requires: { supplies: { min: 12 }, trust: { lena: 40 } }, lean: { living: 3 }, reply: [{ who: "lena", text: `"Then I stock for a pregnancy carried to term and for a termination if one is asked for," Lena says, already writing. "Some of it comes out of the vault margin. The draw goes on the board as medical. No names."` }] },
        { text: "\"Make sure that it doesn't happen.\"", next: after, effects: { supplies: -3, cohesion: 1 }, flag: { pregnancy_risk: false }, reply: [{ who: "lena", text: `Lena handles it that shift with the medical hatch shut and logs one line: prophylaxis, elective, complete. "Chart closed," she says. "Not because it was small. Because it belongs to the people in it."` }] },
        { text: "\"That's private.\"", next: after, effects: { cohesion: -5, integrity: -1 }, flag: { pregnancy_risk: "unknown" }, reply: [{ who: "lena", text: `"Understood, Commander." Lena writes one word on her chart and turns it face down. "When you do ask, ask early. Early is a pill. Late is a termination or a birth. That isn't a threat. That's obstetrics."` }] },
        { text: "Refuse to talk about it.", next: after, flag: { pregnancy_risk: "unknown" }, reply: [{ who: "lena", text: `Lena does not argue. "Then a possible pregnancy stays unexamined," she says. "In my department that gets more expensive by the day. If anyone aboard is pregnant, I want to be the first to know."` }] }
      ];
    }
  },
  // 0.22: reachable only after recovered.tomas (wired in 0.23)
  tomas_break: {
    onEnter: () => {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return "act3_lethal_elias_order";
      }
      if (!hasMark("tomas", "warned")) {
        addAffinity("tomas", state.flags.vault_sacrifice === "living" ? 8 : -5);
        addTrust("tomas", state.flags.vault_sacrifice === "living" ? 10 : -8);
        mark("tomas", "warned");
        remember("Tomas told you he was running out of something quieter than faith.");
      }
    },
    get text() {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return `The space where Tomas would have found you stays empty. Someone else has already taken his quiet shifts. The ship does not offer his warning.`;
      }

      const told = toldOtherwise("tomas_break"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
      if (told) return told;
      // SUN-LAST-STRETCH-01: the words of this telling, in the way he talks.
      let t = `Tomas is standing in the galley hatch, with his hand on the lever. He hasn't made up his mind to come in, and he hasn't made up his mind to go.\n\nHe has a calm that he puts on in the morning, the way other people put on a shirt. He hasn't got it on.\n\n`;
      t += {
        future: `Tomas: You'd chosen the vault before I was here to argue about it. So I've been round the ring, where there aren't any lights now. ${visibleLivingCrewCount() < 3 ? `It didn't take long. There are a great many beds.` : `I can tell you who sleeps there, and which of them say that they don't mind.`}`,
        living: `Tomas: You chose the living, and I was glad of it. Then I went down and read the gauges, and I was still glad. I'd have liked to find out that I was a man who'd be sorrier than that.`
      }[state.flags.vault_sacrifice] || `Tomas: I tell people what I've always told them. Last night I could hear myself doing it. There's something that I'm running out of, and I don't think it's faith.`;
      t += `\n\n`;
      // SUN-CALLBACKS-01: the ring's dead, through a present habit. Text only.
      // SUN-DEATH-REACTIONS-01: and the dead he ate beside after the tether, in order of death.
      const table = diedAtTomasTable();
      const tableNames = whatRemainsJoinNames(table);
      if (state.flags.crisis === "vent") t += `Tomas: I put a plate out for Amara at supper, and one for Sela. I never got to eat with either of them here.${table.length ? ` I did eat with ${tableNames}.` : ``} My hands do it by themselves.\n\n`;
      else if (table.length) t += `Tomas: I still put ${table.length > 1 ? "plates" : "a plate"} out for ${tableNames} at supper. My hands do it by themselves. If I made them stop, I'd have to think about why.\n\n`;
      t += `Tomas: If I'm told one more time that it couldn't be helped, I'm going to go to pieces. I'd sooner that you heard that from me than came in and found it.

Tomas: When a hatch gets shut on somebody, somebody's paying. So who do we shut it for: us, or the vault?`;
      return t;
    },
    get choices() {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return [{ text: "Continue without him.", next: "act3_lethal_elias_order" }];
      }
      // Edit A: original/shipped requires only — third choice keeps trust gate; no full resource gates
      return [
        {
          text: "\"The living come first. Always.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: 5, embryos: -2 },
          flag: { tomas: "living" },
          lean: { living: 4 },
          mark: { tomas: "held" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: Always is a long word. I'm going to hold you to every letter of it.\n\nThe calm takes a while to come back, but it does, and this time it stays.` }]
        },
        {
          text: "\"The future comes first. Or it's all for nothing.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: -4, integrity: 2 },
          flag: { tomas: "future" },
          lean: { future: 4 },
          mark: { tomas: "broke" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: Then I know where I am, Commander.\n\nThe calm comes back into his face all at once. You'd liked it better without.` }]
        },
        {
          text: "\"Hold on a little longer. I need you intact.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: 2, supplies: -1 },
          flag: { tomas: "hold" },
          requires: { trust: { tomas: 45 } },
          mark: { tomas: "held" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: I can do a little longer. I've done it on less. Intact was your word, not mine. I'll remember that you picked it.` }]
        }
      ];
    },
    image: "images/tomas_break.jpg"
  },

  // --- 0.22.1 Explicit Art Utilization (one-shot pure-data aftermath variants) ---
  // Gates: romance + isAlive + !done flag. Declining original choices leaves spine identical.
  // Dead characters never speak or appear.

});
