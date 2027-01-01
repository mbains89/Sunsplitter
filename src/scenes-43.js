// Sunsplitter — scenes-43.js
// 0.28.1c size hygiene. Pure mechanical. promises: make/r amara + lena
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  prom_make_amara: {
    image: "images/quiet_amara.jpg",
    onEnter: () => {
      if (!isAlive("amara") || state.promises.amara) return "lead_prompt";
    },
    get text() {
      let t = `Amara has the misters turned right down, and she's counting seedlings under her breath. She holds up a finger until she gets to the end of the row.

Amara: Sixty-one. Do you know what I've never liked about this ship, love? Every vent on it opens outward. Bad air, or greenfly, or you and me. It's all the one lever.`;
      if (state.flags.amara_vent_delayed) {
        t += `\n\nAmara: You gave my roots a bit of time once, and you said so out loud, with your own name on it. I've that written down. It's the only thing on your page that's in credit.`;
      }
      t += `\n\nShe pots a seedling on, and firms it in with two fingers.\n\nAmara: So I'd like to hear it from you. Would you ever pull that lever, with one of us on the wrong side of it?`;
      return t;
    },
    choices: [
      { text: `"I will not vent anyone who is still breathing."`,
        flag: { prom_amara: true },
        remember: "You promised Amara: no one breathing gets vented.",
        next: "prom_r_amara" },
      { text: `"I won't promise what a bad day can take back."`,
        next: "prom_r_amara" }
    ]
  },

  // PRE: entered from prom_make_amara only | WRITES: onEnter promises.amara (idempotent) | DEATH: none | IMG: reuse
  prom_r_amara: {
    image: "images/quiet_amara.jpg",
    onEnter: () => {
      if (!state.promises.amara) state.promises.amara = state.flags.prom_amara ? "made" : "declined";
    },
    get text() {
      if (!isAlive("amara")) return `The trays keep their own count.`;
      return state.promises.amara === "made"
        ? `"Right so," says Amara. She wipes her hands. She gets a small book out of her apron, and writes in it, with the date. She lets you see that she's writing it, and she doesn't let you see the rest of the page.

"Don't be asking me what it comes to," she says. "You'll know when I call it in."

She goes back to the trays. The next row has fifty-eight.`
        : `"Well, I'd sooner have a gap than a lie," says Amara. She gets a small book out of her apron, and leaves one line of it empty, and shows you. "That's you, love. Mind that you chose it."`;
    },
    choices: [ { text: "Leave her to the trays.", next: "lead_prompt" } ]
  },

  // PRE: isAlive(amara) && !promises.amara && state.romance.amara | WRITES: choice flag + remember | DEATH: none | IMG: reuse intimate
  prom_make_amara_ag: {
    image: "images/afterglow_amara.jpg",
    onEnter: () => {
      if (!isAlive("amara") || state.promises.amara || !state.romance.amara) return "debt_notice";
    },
    text: () => `You don't get as far as the hatch. She's tracing the old burn on your forearm like she's reading soil depth.

"This is the part where you're meant to make a speech," she says. "Don't. I've heard the speeches. They compost badly."

She props herself on an elbow, all attention, nothing soft about it. "Every vent on this ship opens outward, love, and you're the one with the lever. Would you ever pull it, with one of us on the wrong side? One line, and make it true. I'll hold you to the interest."`,
    choices: [
      { text: `"I will not vent anyone who is still breathing."`,
        flag: { prom_amara: true },
        remember: "You promised Amara: no one breathing gets vented.",
        next: "prom_r_amara_ag" },
      { text: `"I won't promise what a bad day can take back."`,
        next: "prom_r_amara_ag" }
    ]
  },

  // PRE: entered from prom_make_amara_ag only | WRITES: onEnter promises.amara (idempotent) | DEATH: none | IMG: reuse intimate
  prom_r_amara_ag: {
    image: "images/afterglow_amara.jpg",
    onEnter: () => {
      if (!state.promises.amara) state.promises.amara = state.flags.prom_amara ? "made" : "declined";
    },
    get text() {
      if (!isAlive("amara")) return `The bay holds its warmth a while after.`;
      return state.promises.amara === "made"
        ? `"Entered," she says, and it has the weight of a signature. "One line, banked. The interest is that I believe it."

She settles back against you. Neither of you performs sleep.`
        : `"Then we keep clean books. Better a true blank than false credit, love." She shuts her hand round the key on its string, unoffended, exact about it.`;
    },
    choices: [ { text: "Go, before the corridor invents the rest.", next: "debt_notice" } ]
  },

  // PRE: isAlive(lena) && !promises.lena | WRITES: choice flag + remember | DEATH: none | IMG: reuse
  prom_make_lena: {
    image: "images/prom_make_lena.jpg",
    onEnter: () => {
      if (!isAlive("lena") || state.promises.lena) return "past_leak";
    },
    text: () => `Lena has something to show you in medbay. It's a clear tube, about as thick as a finger, and it goes from a pump to a bed.

Lena: That's the med-loop. When somebody's going, and nothing else will hold them for longer than an hour, that will. The ship was built with four. This is the one that still works, and it only does one person.

She turns off the light over the bed. She hasn't called you Commander since the blister.

Lena: One day somebody's going to be on that, and I'm going to fall over. I've seen what your face does when one of the numbers is somebody you like. You'd pull it out of them, and give it to me.

Lena: Will you promise me that you won't?`,
    choices: [
      { text: `"I will never kill one of them to keep you."`,
        flag: { prom_lena: true },
        remember: "You promised Lena you would never kill one of them to keep her.",
        next: "prom_r_lena" },
      { text: `"I can't promise you that. I don't know what I'd do."`,
        next: "prom_r_lena" }
    ]
  },

  // PRE: entered from prom_make_lena only | WRITES: onEnter promises.lena (idempotent) | DEATH: none | IMG: reuse
  prom_r_lena: {
    image: "images/medbay_dim.jpg",
    onEnter: () => {
      if (!state.promises.lena) state.promises.lena = state.flags.prom_lena ? "made" : "declined";
    },
    get text() {
      if (!isAlive("lena")) return `Medical keeps its own hours.`;
      return state.promises.lena === "made"
        ? `"Good," says Lena. She writes it down. You watch her look for the right box on the chart, and there isn't one, so she puts it under ALLERGIES.

She keeps her back to you for rather longer than it takes to write. "You'll want to break that," she says. "You'll have a very good reason. Go and be the Commander somewhere."`
        : `"That's honest," says Lena. "It's bad medicine, but it's honest." She puts the light on again. "Then I'll tell you what I'd want, and you can forget it until you need it. Not at that price. There. Now nobody can say that I didn't say."`;
    },
    choices: [ { text: "Leave her to the charts.", next: "past_leak" } ]
  },

  // PRE: isAlive(lena) && !promises.lena && state.romance.lena | WRITES: choice flag + remember | DEATH: none | IMG: reuse intimate
  prom_make_lena_ag: {
    image: "images/afterglow_lena.jpg",
    onEnter: () => {
      if (!isAlive("lena") || state.promises.lena || !state.romance.lena) return "debt_notice";
    },
    text: () => `You don't get as far as the hatch. Her head is on your chest, listening to the heartbeat like it owes her data.

"Baseline sixty-two. Elevated for you." A long exhale. "I'm going to say something true, so notice the setting. There's one medical line on this ship that still works, and it does one person. When I crash — when, not if — somebody else will be on it. You'll be tempted to pull it out of them and give it to me. Promise me that you won't."`,
    choices: [
      { text: `"I will never kill one of them to keep you."`,
        flag: { prom_lena: true },
        remember: "You promised Lena you would never kill one of them to keep her.",
        next: "prom_r_lena_ag" },
      { text: `"I can't promise that. I don't know what I'd do."`,
        next: "prom_r_lena_ag" }
    ]
  },

  // PRE: entered from prom_make_lena_ag only | WRITES: onEnter promises.lena (idempotent) | DEATH: none | IMG: reuse intimate
  prom_r_lena_ag: {
    image: "images/afterglow_lena.jpg",
    onEnter: () => {
      if (!state.promises.lena) state.promises.lena = state.flags.prom_lena ? "made" : "declined";
    },
    get text() {
      if (!isAlive("lena")) return `The bunk cools at the standard rate.`;
      return state.promises.lena === "made"
        ? `She doesn't move. From Lena that's a signature. "Good. Charted." Her hand flattens over your sternum once. "Contraindications include loving me stupidly. Read the label twice."`
        : `"Honest. Bad medicine, but honest." She sits up and the doctor comes back on shift between one breath and the next. "The correct dose of me is: not at that price. I've charted worse."`;
    },
    choices: [ { text: "Go, before the coat is fully buttoned.", next: "debt_notice" } ]
  },

  // PRE: isAlive(tomas) && recovered && !promises.tomas | WRITES: choice flag + remember | DEATH: none | IMG: reuse
});
