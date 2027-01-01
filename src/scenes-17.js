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
      const told = toldOtherwise("vess_boarding"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-02
      if (told) return told;
      // SUN-VESS-ARRIVAL-01: after a scene at the hatch the fragment is already on the collar.
      let t = `${state.flags.collar_end ? `The pressure evens out, and the whole cylinder complains about it.` : `The fragment comes on to the aft collar with no thrusters of its own that work. The pressure evens out, and the whole cylinder complains about it.`} The hatch opens.

It's Vess, Dawnbreak's comms officer. She's twenty-two, tall and wiry, in a suit that the same hands have been patching for six years. Long white-silver hair, tied back, though there's been nobody to see it.

${{
        living: `Warm air goes past you into the lock, and she stops in it for a second with her eyes shut. Then she looks at you too long, then not at all.`,
        future: `The corridor behind you is dark, because the vault has the power. She checks it before she checks you. Then she looks at you too long, then not at all.`
      }[state.flags.vault_sacrifice] || `She looks at you too long, then not at all.`}

Vess: Commander. Your ship's number has been in my night log for eleven months. I said the names of our dead every night, so that somebody did. Then I said your number.

Her voice is flat until the last word, and then it cracks. She has it back at once.`;
      if (isAlive("lena")) t += `\n\nLena: Six years of one ship's air. Her blood will be bad and her bones will be worse, and I can treat both. I see her before anybody else does.`;
      if (isAlive("amara")) t += `\n\n${isAlive("lena") ? "Amara gets there first" : "Amara is waiting inside the collar"}, with a cup of something hot. She holds it out and doesn't say what it is. Vess takes it in both hands and looks down into the steam.`;
      t += `\n\nVess: I'm aboard. I've never got further than that part. What comes after it?`;
      return t;
    },
    // SUN-FIRST-WORDS-01: the player's first words to her. Affinity only; no flag.
    choices: [
      { text: "Tell her that somebody is answering now.", flag: { said_vess: "answer" }, next: "vess_offer", alive: "vess", affinity: { vess: 3 },
        reply: [{ who: "vess", text: `"Received," says Vess. She waits the full interval for the rest of the message, out of habit, and then works out that there isn't any more. "Received," she says again, differently.` }] },
      { text: "Ask what she needs first.", flag: { said_vess: "door" }, next: "vess_offer", alive: "vess", affinity: { vess: 3 },
        reply: [{ who: "vess", text: `"A door," says Vess, almost before you have finished. "With somebody on the other side of it." She looks past you, through the open hatch. "This one will do."` }] },
      // SUN-DAWNBREAK-01 (L-066)
      { text: "Ask to see her ship, before it has to be cut loose.", flag: { said_vess: "ship" }, next: "dawn_hatch", alive: "vess", affinity: { vess: 4 }, trust: { vess: 2 },
        reply: [{ who: "vess", text: `"It's not tidy," says Vess, instantly. Then, a half beat later: "It's tidy. It's very tidy. I wasn't ready to be asked."` }] },
      { text: "Get Vess through the collar. Then talk.", flag: { said_vess: "collar" }, next: "vess_offer" }
    ]
  },

  vess_offer: {
    image: "images/vess_offer.jpg",
    onEnter: () => {
      if (!isAlive("vess")) return "act3_spine_next";
      if (vessEvening() && dateFirst("vess")) return "act3_spine_next"; // SUN-DATE-FIRST-01: she asks on a later evening, and after her date
    },
    text: () => {
      const told = toldOtherwise("vess_offer"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-02
      if (told) return told;
      // SUN-LAST-STRETCH-01: the words of this telling, in the way she talks.
      let t = `You're up in the observation blister when Vess climbs the ladder. She has left the suit at the bottom of it. What she has on under it is clean, and she has brushed her hair, and then by the look of it gone back and brushed it again. She comes and stands much too close to you. She looks at the gap, and she takes a step back, and now it's much too far.${{
        relieved: ` "I've been off watch for three hours," she says. "It's not in the manual, what you do."`,
        stripped: ` There's still a coil of good wire over her shoulder. She has forgotten that it's there.`,
        hand: ``
      }[state.flags.dawn_end] ?? ` Her ship was cut loose ${courted("vess") ? "on the day that she came" : "at noon"}. She worked the lever, and she hasn't mentioned it since.`}${state.flags.dawn_door === "waited" ? ` The gray jumper is folded over the rail, where she can see it.` : ``}

"It's early," says Vess. "Confirmed, it's early. I waited six years for a good time, and I don't recommend it."

She takes a breath, and the rest of it comes out in one go. "There's a chapter in the manual. Two people, a long way from anybody. Most of them don't last, and it's a small ship to not last in. I've read it twice. I'd still like to try it, with you. That's the offer. If it's a no, it goes in the log as a no, with nothing after it, and I'll say good morning to you just the same."`;
      // Informed / run-reading first offer — cites actual run state
      if (state.flags.vault_sacrifice === "future") {
        t += `\n\n"Your vault order's in the traffic," she says. "You kept the vault whole. I can't fault the sums. I was what got left over from somebody's sums, once. It's very quiet."`;
      } else if (state.flags.vault_sacrifice === "living") {
        t += `\n\n"Your vault order's in the traffic," she says. "You kept the living. I checked the date on it. I thought that it must be an old one."`;
      }
      const deadNamed = (state.dead || []).filter(k => k !== "rourke" && crew[k]);
      if (deadNamed.length) {
        t += `\n\n"I heard the casualty list," she says. "${whatRemainsJoinNames(deadNamed)}. I said ${deadNamed.length === 1 ? "the name" : "the names"} once, when the beacon logged it. I said ${deadNamed.length === 1 ? "it" : "them"} properly. I'd want somebody to."`;
      }
      // Minimal cross-route seed: awareness as witnessed fact only
      const activeRoms = ["lena", "mira", "amara", "sela"].filter(k => state.romance[k] && isAlive(k));
      if (activeRoms.length) {
        t += `\n\n"And your private channels leak," she says. "Somebody should've told you. There's ${whatRemainsJoinNames(activeRoms)}. I'm not asking you to close ${activeRoms.length === 1 ? "it" : "them"}. I'm asking whether there's room for a second log."`;
      } else {
        t += `\n\n"I called this hull for most of a year before anybody picked up," she says. "So I can wait. But I only need the one yes. I've never had one. I don't know what you do next."`;
      }
      t += `\n\nThen she's finished, and she stands there. She can keep her voice flat. She's had practice. She can't do anything about her hands.`;
      return t;
    },
    get choices() {
      if (!isAlive("vess") || state.romance.vess || hasMark("vess", "declined")) {
        return [{ text: "Go back to your watch.", next: "act3_spine_next" }];
      }
      return [
        { text: "Accept the offer. She decides what, and when.", next: "vess_transmission", tag: "private", mark: { vess: "accepted" }, affinity: { vess: 6 }, trust: { vess: 4 } },
        { text: "Decline. Log it clean.", next: "act3_spine_next", mark: { vess: "declined" }, affinity: { vess: 1 },
          reply: [{ who: "vess", text: `"Copied. Declined," says Vess. She writes it down, and looks at it. "That was a lot quicker than I thought it would be," she says. "I'd allowed forty minutes."` }] }
      ];
    }
  },

});
