// Sunsplitter — scenes-30.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: bond_mira + romance_mira + bond_amara + romance_amara + bond_sela + romance_sela
// Strict scene shape only: text | choices | onEnter | image
registerScenes({

  // PRE: Mira living; reached from intimacy_window via romanceOpen("mira").
  // WRITES: onEnter may set interrupt_return and redirect to ship_interrupt;
  //   otherwise clears interrupt_return. Choices write affinity/trust/marks only.
  // DEATH: none. DEAD SPEECH/APPEARANCE: living text already empty-engineering;
  //   requireLivingCast entryOnly + engine image guard; dead resolve is
  //   corridor_variant_2.jpg. Continue/Import unchanged.
  // IMAGE: RETARGET_IN_TREE images/quiet_mira.jpg — living Mira at an
  //   engineering console (drive-schematic beat). Not mira.jpg portrait
  //   stand-in. romance_mira_1 keeps quiet_mira.jpg until a Grok intimate
  //   console plate exists. Face-revealing romance_mira_1.jpg stays unwired.
  bond_mira: {
    onEnter: () => {
      if (!state.flags.ship_interrupt_fired && (state.flags.ship_memory === "jury_rig" || state.flags.ship_memory === "open_wound" || (state.integrity || 0) < 40)) {
        state.flags.interrupt_return = "bond_mira";
        return "ship_interrupt";
      }
      state.flags.interrupt_return = null;
    },
    get text() {
      if (!isAlive("mira")) return `Engineering is empty.`;
      return `Mira is alone with the drive schematic and a cooling mug she has not touched.\n\n"I keep fixing things that will break again," she says without looking up. "I need something that is not a system. If that is not you, say so before I make a fool of both of us."\n\nShe finally turns. Grease on her wrist. Tired eyes. No performance.\n\n${ventShadow("mira")}${spoonTogether() ? `"Amara knows I'm down here asking you. I told her this morning. She said good, and then she said to wash my hands first."\n\n` : ``}"One honest hour, off the board. I cannot verify what it does to either of us. I am asking anyway."`;
    },
    get choices() {
      if (!isAlive("mira")) return [{ text: "Leave.", next: "intimacy_window" }];
      return [
        { text: "Stay. Give her the honest hour.", next: "romance_mira_1", affinity: { mira: 10 }, trust: { mira: 6 } },
        { text: "Tell her you care — and that sex would complicate the chain of command tonight.", next: "intimacy_window", affinity: { mira: 8 }, trust: { mira: 8 }, mark: { mira: "held_only" }, effects: { cohesion: 2 }, reply: [{ who: "mira", text: `She nods, twice, as if you'd read her out a figure. "That's an answer," says Mira. "It's better than the one that I had ready for you." She pushes the mug across to your side. It's stone cold, and you drink some of it.` }] },
        { text: "Step back. Not her. Not like this.", next: "intimacy_window", mark: { mira: "declined" }, reply: [{ who: "mira", text: `"Good," says Mira. "You said so in time." She turns back to the schematic. It's some time before she picks up the pen.` }] }
      ];
    },
    image: "images/quiet_mira.jpg"
  },

  // PRE: Mira living; reached from bond_mira yes-path
  // WRITES: onEnter may set romance.mira, affinity, trust, memory; dead Mira redirects
  // DEATH: none here | DEAD SPEECH/APPEARANCE: dead Mira redirects via requireLivingCast / onEnter
  // IMAGE: REUSE images/quiet_mira.jpg; living Mira at an engineering console,
  //   ice-blue eyes, Commander absent. Not shower_mira.jpg (later rinse) and not
  //   romance_mira_1.jpg (face-revealing Commander; wet bunks, not console).
  //   Later rinse stays on mira_shower / shower_mira.jpg.
  romance_mira_1: {
    get text() { return `She does not wait for a speech. She steps into your space, pulls your mouth to hers, and the kiss is immediate and hungry.\n\nClothes come off against the console. She is explicit about what she wants — your hands, your mouth, the weight of you. The sex is intense, almost angry with need, her legs locked around you as the ship vibrates under both of you. When she comes she bites down on a sound so the rest of the crew will not hear. Afterward she stays against you longer than the work schedule allows.\n\n"That was not a mistake," she says quietly. "Do not treat it like one.${isAlive("elias") ? " And do not pretend Elias will not notice who you left engineering smelling like." : ""}"`; },
    get choices() {
      const opts = [
        { text: "Tell her you want more of this, whatever the public cost.", next: "pursuit_window", effects: { cohesion: 3 }, affinity: { mira: 8 }, lean: { living: 1 }, reply: [{ who: "mira", text: `"The public cost is not zero," Mira says. "I ran that number before I kissed you. I am still here."` }] },
        { text: "Hold her. Make no promise the crew can overhear.", next: "pursuit_window", effects: { cohesion: 2 }, affinity: { mira: 5 }, reply: [{ who: "mira", text: `"Good," says Mira, into your shoulder. "A promise has a failure rate."` }] }
      ];
      // 0.22.1 optional one-shot shower linger
      if (isAlive("mira") && !state.flags.mira_shower_done) {
        opts.push({ text: "Linger. Share the rinse station before the corridor takes the rest of the hour.", next: "mira_shower" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("mira")) return "intimacy_window";
      if (!state.romance.mira) {
        state.romance.mira = true;
        addAffinity("mira", 40);
        addTrust("mira", 12);
        remember("You and Mira had sex in engineering. The ship is too small to hide it.");
      }
    },
    image: "images/quiet_mira.jpg"
  },

  bond_amara: {
    onEnter: () => {
      if (!state.flags.ship_interrupt_fired && (state.flags.ship_memory === "jury_rig" || state.flags.ship_memory === "open_wound" || (state.integrity || 0) < 40)) {
        state.flags.interrupt_return = "bond_amara";
        return "ship_interrupt";
      }
      state.flags.interrupt_return = null;
    },
    get text() {
      if (!isAlive("amara")) return `The trays are unattended.`;
      return `Amara is alone in the hydroponics bay. The house key from Lagos turns once between her fingers, then stills.\n\n${state.flags.trays_dead ? `"There's nothing to see but dirt," she says. "I've the next lot in already. They want the lamps on and nobody shouting." She doesn't turn the lamps down.\n\n` : ``}"Half this ship comes in here to be listened to," she says. "I'd like one person to come in for something else."\n\nShe looks at you directly — grounded, not coy.\n\n${spoonTogether() ? `"Mira knows I'm asking you. I told her myself, and she wanted to know what time, so that she could put it in the log. So it's behind nobody's back, love. ` : hasMark("amara", "privacy_left") && isAlive("tomas") ? `"You left me and Tomas the bay, and you shut the hatch quietly. He knows I'm asking. He said it was about time. ` : `"I'll not ask you who else there is. `}I'm asking if you want me. If the answer is no, I will keep growing food and we will still work. If the answer is yes, I need you to mean it when the crew starts counting who gets your private time."`;
    },
    get choices() {
      if (!isAlive("amara")) return [{ text: "Leave.", next: "intimacy_window" }];
      return [
        { text: "Tell her yes. Mean it.", next: "romance_amara_1", affinity: { amara: 10 }, trust: { amara: 8 } },
        { text: "Tell her you want her company without sex tonight.", next: "intimacy_window", affinity: { amara: 8 }, trust: { amara: 6 }, mark: { amara: "held_only" }, effects: { cohesion: 2 }, reply: [{ who: "amara", text: `"Well, sit, then," says Amara. "There's beans want shelling." You do about a bowl of them between you, and she tells you who on this ship snores.` }] },
        { text: "Tell her no. Keep the line clean.", next: "intimacy_window", affinity: { amara: 2 }, trust: { amara: 2 }, mark: { amara: "declined" }, reply: [{ who: "amara", text: `"Right so," says Amara. "That's clean. I can work with clean." She hangs the key back round her neck, and then she hands you a tray to carry, since you're going that way.` }] }
      ];
    }
  },

  // PRE: Amara living; reached from bond_amara yes-path
  // WRITES: onEnter may set romance.amara, affinity, trust, memory; dead Amara redirects
  // DEATH: none here | DEAD SPEECH/APPEARANCE: dead Amara redirects via requireLivingCast / onEnter
  // IMAGE: REUSE images/hydroponics.jpg; person-free grow trays, Commander absent.
  //   Later linger stays on amara_rear / rear_amara.jpg. Shower/rinse is not this beat.
  romance_amara_1: {
    text: `She locks the bay hatch. Not dramatic — practical.\n\nWhat follows is unhurried and explicit. Amara is vocal about what she likes and what she does not. She pulls you down among the warm trays, skin against skin, the smell of wet earth and her mouth at your ear. She does not perform vulnerability; she chooses it. When she finishes she laughs once, quiet, then goes still with her forehead against your shoulder.\n\n"The crew will smell the bay," she says. "Let them. I am done pretending only the vault gets a future."`,
    get choices() {
      const opts = [
        { text: "Stay until the next duty cycle forces you out.", next: "pursuit_window", effects: { cohesion: 3 }, affinity: { amara: 8 }, lean: { living: 2 }, reply: [{ who: "amara", text: `When the bell goes, Amara swears at it in two languages. She does your shirt up for you, and she gets the buttons wrong, and you're at the far end of the corridor before you notice.` }] },
        { text: "Dress. Kiss her once. Return to the corridor before you are missed.", next: "pursuit_window", effects: { cohesion: 1 }, affinity: { amara: 5 }, reply: [{ who: "amara", text: `"Go left, and then left again," says Amara. "There's nobody on that way at this hour." She has given it some thought.` }] }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("amara") && !state.flags.amara_rear_done) {
        opts.push({ text: "Stay a moment longer. Watch her before either of you reaches for clothes.", next: "amara_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("amara")) return "intimacy_window";
      if (!state.romance.amara) {
        state.romance.amara = true;
        addAffinity("amara", 40);
        addTrust("amara", 12);
        remember("You and Amara claimed the hydroponics bay. Favoritism is no longer theoretical.");
      }
    },
    image: "images/hydroponics.jpg"
  },

  bond_sela: {
    onEnter: () => {
      if (!state.flags.ship_interrupt_fired && (state.flags.ship_memory === "jury_rig" || state.flags.ship_memory === "open_wound" || (state.integrity || 0) < 40)) {
        state.flags.interrupt_return = "bond_sela";
        return "ship_interrupt";
      }
      state.flags.interrupt_return = null;
    },
    get text() {
      if (!isAlive("sela")) return `The bulkhead is unmarked tonight.`;
      return `Sela sits with a fresh plate of yellow pigment. She does not look surprised to see you.\n\n"You keep returning. I have counted."\n\nA pause. She chooses the next sentence carefully.\n\n"I am not a project and I am not a child. If you are here for warmth, say the true version. If you are here because the yellow bothers you, leave it alone."\n\nHer voice stays precise. Adult. The ritual plate rests between you like a third party that will not be ignored.`;
    },
    get choices() {
      if (!isAlive("sela")) return [{ text: "Leave.", next: "intimacy_window" }];
      return [
        { text: "Tell her the true version: you want her, not the symbol.", next: "romance_sela_1", affinity: { sela: 12 }, trust: { sela: 8 } },
        { text: "Sit with the ritual only. No further claim.", next: "intimacy_window", affinity: { sela: 8 }, trust: { sela: 6 }, mark: { sela: "held_only" }, effects: { cohesion: 2 }, lean: { living: 1 }, reply: [{ who: "sela", text: `She turns the plate round, so that you can see it as well as she can. "Then be quiet with me," says Sela. You are. It takes her forty minutes to do the one circle.` }] },
        { text: "Leave the plate alone. You will not take this further.", next: "intimacy_window", affinity: { sela: 2 }, mark: { sela: "declined" }, reply: [{ who: "sela", text: `"Thank you for saying it in here," says Sela. "People mostly say it in the corridor, by walking faster."` }] }
      ];
    }
  },

  romance_sela_1: {
    text: `She sets the pigment down.\n\nWhat happens is slower than the ship usually allows. Sela is exact about boundaries and exact about desire — she tells you where to touch and when to stop and when not to stop. The sex is quiet, intense, deliberate; she does not perform for an audience that is not there. Afterward she draws one small yellow mark on the inside of your wrist with a fingertip, then rubs it away before it can dry.\n\n"That was not a claim on the crew's time," she says. "It was mine. If they notice, that is their measurement, not ours."`,
    get choices() {
      const opts = [
        { text: "Tell her you will protect what this was.", next: "pursuit_window", effects: { cohesion: 2 }, affinity: { sela: 10 }, lean: { living: 2 }, reply: [{ who: "sela", text: `"You cannot," says Sela. "You can remember it correctly. Very few people do."` }] },
        { text: "Match her silence. Let the mark be enough.", next: "pursuit_window", affinity: { sela: 8 }, reply: [{ who: "sela", text: `She looks at your wrist, and then at you. "Yes," says Sela.` }] }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("sela") && !state.flags.sela_rear_done) {
        opts.push({ text: "Stay. Let the moment hold a little longer before either of you moves.", next: "sela_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("sela")) return "intimacy_window";
      if (!state.romance.sela) {
        state.romance.sela = true;
        addAffinity("sela", 45);
        addTrust("sela", 15);
        mark("sela", "spoken");
        remember("Sela chose you without an audience. The yellow is still a fact.");
      }
    },
    image: "images/shower_sela.jpg"
  },

});
