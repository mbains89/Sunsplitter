// Sunsplitter — scenes-18.js
// 0.28.1c size hygiene. Pure mechanical. crises: vess transmission + intimate
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  vess_transmission: {
    image: "images/vess_signal.jpg",
    onEnter: () => {
      if (!isAlive("vess")) return "act3_spine_next";
      if (hasMark("vess", "accepted")) state.romance.vess = true;
      if (state.flags.last_tx_spent) return "act3_spine_next";
      state.romance.vess = true;
    },
    text: () => {
      let t = `Vess writes down that you said yes. She puts the time. Then she gets out another form.

"There's a second request," she says. "I didn't want you to think that it was why I'd made the first one." She clears her throat. "I can send one more message a long way, before the big dish goes for good. It could go to what's left of Dawnbreak, or it could go to Earth, if Earth's still on that side of us. After that we're out of reach. I've got six years of logs, and I'm the only one who's read them. I'd like there to be two."

Nobody that far away would ever hear from this ship again.`;
      if (isAlive("mira")) {
        t += `\n\nMira has the other half of the headset on. She has heard all of it. She doesn't say anything. She writes how many minutes are left on the board, and turns it so that you can see.`;
      }
      return t;
    },
    choices: [
      { text: "Let her send them. All six years.", next: "vess_intimate", effects: { cohesion: 1 }, flag: { last_tx_spent: true }, affinity: { vess: 4 } },
      // SUN-VESS-LOGS-ONLY-01: the window without the private hour. The other two orders are as they were.
      { text: "Let her send them, and then say good night.", next: "act3_spine_next", effects: { cohesion: 1 }, flag: { last_tx_spent: true, vess_logs: "sent" }, affinity: { vess: 3 }, trust: { vess: 2 },
        remember: "Vess sent all six years of her logs through the last long-range window.",
        reply: [`Vess sends them while you stand there. Every name goes first, in the order that she lost them, and then all six years. It takes four minutes. The dish holds until the last page, and after that it's only a dish.`,
          { who: "vess", text: `"Sent," says Vess. She watches the light until it goes out. "There's a copy for you. It's long. It isn't due back." She walks you as far as the hatch. "Good night, Commander," she says, and then, half a beat late, "I haven't had anybody to say that to."` }] },
      { text: "Keep it for the ship. Her logs can wait.", next: "act3_spine_next", affinity: { vess: 2 }, trust: { vess: -2 },
        reply: [{ who: "vess", text: `"Understood," says Vess. She closes the request. "They won't mind waiting," she says. "They've got very good at it." She stays, though. She'd only asked for that because she didn't know what else to ask for.` }] }
    ]
  },

  vess_intimate: {
    image: "images/vess_intimate.jpg",
    onEnter: () => {
      if (!isAlive("vess") || !state.romance.vess) return "act3_spine_next";
      state.flags.vess_intimate = true;
      remember("Shared the last long-range window and a private hour with Vess.");
    },
    text: () => {
      let t = `Vess spends the window first. The burst goes out toward the Dawnbreak debris field: her registry, every name in order of loss, the way she has said them each night. The high-gain holds for the last name and degrades for good. Nothing answers. She did not expect anything to. Then she copies her night logs into your queue, every entry.

She does not wait for a second invitation. The door override is hers — she has been reading the ship's access tree since the beacon first resolved your hull. The underlayer comes off on her schedule. She is inexperienced with people and exact with survival; the difference is visible in the way she does not ask whether the light stays on.

Power stays with her. The pace is hers. When the flat voice finally cracks again it is not procedure. It is the first sound she has made in six years that was not logged for a dead crew.

Afterward she sits with her back against the bulkhead and looks at the observation blister the way someone looks at a map they already memorized.

"I will not ask again. The attempt either holds or it does not. I have the window. You have the record. That is the exchange."`;
      return t;
    },
    choices: [
      { text: "Let the hour end on her terms.", next: "act3_spine_next", affinity: { vess: 5 }, trust: { vess: 3 } }
    ]
  }
});
