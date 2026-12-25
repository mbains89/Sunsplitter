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
      let t = `Vess does not celebrate the yes. She opens a second request the same way she opened the first — as procedure.

"There's one long-range window left on this bus before the high-gain goes for good. I want it. One burst, at the Dawnbreak debris field, or at Earth, if the geometry's still there. After that the lane's closed. I've got six years of logs, and I'm the only one who's read them. I'd like there to be two."

That burst would be the last that anybody so far away ever hears from this ship.`;
      if (isAlive("mira")) {
        t += `\n\nMira, if she is listening on the secondary, does not interrupt. The board already shows the window count.`;
      }
      return t;
    },
    choices: [
      { text: "Give her the window. Last outward voice.", next: "vess_intimate", effects: { cohesion: 1 }, flag: { last_tx_spent: true }, affinity: { vess: 4 } },
      { text: "Keep the window for the ship. Her logs can wait.", next: "act3_spine_next", affinity: { vess: 2 }, trust: { vess: -2 },
        reply: [{ who: "vess", text: `"Understood," says Vess. She closes the request. "They won't mind waiting," she says. "They've got very good at it." She stays, though. She'd only asked for the window because she didn't know what else to ask for.` }] }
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
