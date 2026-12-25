// Sunsplitter — scenes-17.js
// 0.28.1c size hygiene. Pure mechanical. crises: vess boarding + offer
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  vess_boarding: {
    image: "images/vess_boarding.jpg",
    onEnter: () => {
      if (!isRecovered("vess")) {
        state.recovered.vess = true;
        state.survivors = Math.min((state.survivors || 0) + 1, 20);
        if (state.affinity.vess === undefined) state.affinity.vess = 0;
        if (state.trust.vess === undefined) state.trust.vess = 35;
        remember("Spent reaction mass on the docking burn to recover Vess from Dawnbreak.");
        remember("Environmental bus runs degraded for her relay core.");
        remember("Recovered Vess, sole survivor of the Dawnbreak fragment.");
      }
    },
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.vess_boarding(); // SUN-SECOND-TELLING-01
      // SUN-VESS-ARRIVAL-01: after a scene at the hatch the fragment is already on the collar.
      let t = `${state.flags.collar_end ? `The pressure evens out, and the whole cylinder complains about it.` : `The fragment comes onto the aft collar with no working attitude thrusters of its own, and the pressure equalize makes the whole cylinder complain.`} The hatch opens on Vess, twenty-two, Dawnbreak's comms officer: a tall, wiry figure in a suit patched by the same hands for six years. Long white-silver hair, still held back out of solo habit. ${{
        living: `Warm air goes past you into the lock, and she stops in it for a second with her eyes shut. Then she looks at you too long, then not at all.`,
        future: `The corridor behind you is dark, because the vault has the power. She checks it before she checks you. Then she looks at you too long, then not at all.`
      }[state.flags.vault_sacrifice] || `She looks at you too long, then not at all.`}

"Commander. Your hull ID has been in my night log for eleven months. I said the names of the Dawnbreak dead every night so somebody did. Yours I already knew."

The flat voice cracks on the last word. She recovers it immediately, the way a log entry recovers from a dropped packet.`;
      t += `\n\nHer name is on the board before the first watch turns.`;
      if (isAlive("lena")) {
        t += `\n\nLena is already moving toward the hatch with a med kit. "Six years closed-loop. Hypercapnia baseline, possible calcium loss, treatable. Let me see her before anyone else does."`;
      }
      if (isAlive("amara")) t += `\n\n${isAlive("lena") ? "Amara gets there first" : "Amara is waiting inside the collar"}, with a cup of something hot. She holds it out and doesn't say what it is. Vess takes it in both hands and looks down into the steam.`;
      return t;
    },
    // SUN-FIRST-WORDS-01: the player's first words to her. Affinity only; no flag.
    choices: [
      { text: "Tell her that somebody is answering now.", flag: { said_vess: "answer" }, next: "vess_offer", alive: "vess", affinity: { vess: 3 },
        reply: [{ who: "vess", text: `"Received," says Vess. She waits the full interval for the rest of the message, out of habit, and then works out that there isn't any more. "Received," she says again, differently.` }] },
      { text: "Ask what she needs first.", flag: { said_vess: "door" }, next: "vess_offer", alive: "vess", affinity: { vess: 3 },
        reply: [{ who: "vess", text: `"A door," says Vess, almost before you have finished. "With somebody on the other side of it." She looks past you, through the open hatch. "This one will do."` }] },
      // SUN-DAWNBREAK-01 (L-066)
      { text: "Ask to see her ship, before it has to be cut loose.", next: "dawn_hatch", alive: "vess", affinity: { vess: 4 }, trust: { vess: 2 },
        reply: [{ who: "vess", text: `"It's not tidy," says Vess, instantly. Then, a half beat later: "It's tidy. It's very tidy. I don't know why I said that."` }] },
      { text: "Get her through the collar. Then talk.", flag: { said_vess: "collar" }, next: "vess_offer" }
    ]
  },

  vess_offer: {
    image: "images/vess_offer.jpg",
    onEnter: () => {
      if (!isAlive("vess")) return "act3_spine_next";
    },
    text: () => {
      if (toldAgain()) return TOLD_AGAIN.vess_offer(); // SUN-SECOND-TELLING-02
      let t = `Vess finds you in the observation blister before the first full watch is over. The suit is off; the underlayer is clean enough to show she cared about the first impression. She stands too close or too far — the distance is wrong in both directions.${{
        relieved: ` "I've been off watch for three hours," she says. "It's not in the manual, what you do."`,
        stripped: ` There is still a coil of good wire over her shoulder. She has forgotten it's there.`
      }[state.flags.dawn_end] || ``}${state.flags.dawn_door === "waited" ? ` The gray jumper is folded over the rail, where she can see it.` : ``}

"It's early," she says. "Confirmed, it's early. I waited six years for a suitable time, and I don't recommend it."

"I have read the manuals on pair-bonding under isolation. The success rate is low. The failure mode is worse. I am offering the attempt. You may refuse. The refusal will be logged as a clean decision."`;
      // Informed / run-reading first offer — cites actual run state
      if (state.flags.vault_sacrifice === "future") {
        t += `\n\n"Your vault order's in the traffic. You kept the package. Confirmed, that's the arithmetic. I was the remainder in some arithmetic once. It's quiet."`;
      } else if (state.flags.vault_sacrifice === "living") {
        t += `\n\n"Your vault order's in the traffic. You kept the living. I checked the sender. I thought it might be an old message."`;
      }
      const deadNamed = (state.dead || []).filter(k => k !== "rourke" && crew[k]).map(k => crew[k].first || k);
      if (deadNamed.length) {
        let list;
        if (deadNamed.length === 1) list = deadNamed[0];
        else if (deadNamed.length === 2) list = deadNamed[0] + " and " + deadNamed[1];
        else list = deadNamed.slice(0, -1).join(", ") + ", and " + deadNamed[deadNamed.length - 1];
        t += `\n\n"I heard the casualty list. ${list}. I said ${deadNamed.length === 1 ? "the name" : "their names"} once when the beacon logged the update. That's all I can offer the dead."`;
      }
      // Minimal cross-route seed: awareness as witnessed fact only
      const activeRoms = ["lena", "mira", "amara", "sela"].filter(k => state.romance[k] && isAlive(k));
      if (activeRoms.length) {
        const firstNames = activeRoms.map(k => crew[k] ? crew[k].first : k);
        if (firstNames.length === 1) {
          t += `\n\n"Your private channels are not as sealed as the manuals assume. One of them is still warm. ${firstNames[0]}. I'm not asking you to close it. I'm asking whether there's room for a second log."`;
        } else {
          const names = firstNames.length === 2
            ? firstNames[0] + " and " + firstNames[1]
            : firstNames.slice(0, -1).join(", ") + ", and " + firstNames[firstNames.length - 1];
          t += `\n\n"Your private channels are not as sealed as the manuals assume. Some of them are still warm. ${names}. I'm not asking you to close them. I'm asking whether there's room for a second log."`;
        }
      } else {
        t += `\n\n"I've been talking to this hull longer than you've been answering. I only need the one yes. I've never had one. I don't know what comes after it."`;
      }
      t += `\n\nShe waits. The flatness is a skill; the waiting is not.`;
      return t;
    },
    get choices() {
      if (!isAlive("vess") || state.romance.vess || hasMark("vess", "declined")) {
        return [{ text: "Return to the watch.", next: "act3_spine_next" }];
      }
      return [
        { text: "Accept the offer. Power stays with her.", next: "vess_transmission", tag: "private", mark: { vess: "accepted" }, affinity: { vess: 6 }, trust: { vess: 4 } },
        { text: "Decline. Log it clean.", next: "act3_spine_next", mark: { vess: "declined" }, affinity: { vess: 1 },
          reply: [{ who: "vess", text: `"Copied. Declined," says Vess. She writes it down, and looks at it. "That was a lot quicker than I thought it would be," she says. "I'd allowed forty minutes."` }] }
      ];
    }
  },

});
