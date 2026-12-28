// Sunsplitter — scenes-30.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: bond_mira + romance_mira + bond_amara + romance_amara + bond_sela + romance_sela
// Strict scene shape only: text | choices | onEnter | image
// Once in a run, a ship that was patched up badly breaks in on a private hour, and then the hour goes on.
function shipInterrupts(id) {
  const f = state.flags, due = !f.ship_interrupt_fired && (f.ship_memory === "jury_rig" || f.ship_memory === "open_wound" || (state.integrity || 0) < 40);
  f.interrupt_return = due ? id : null;
  if (due) return "ship_interrupt";
}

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
    onEnter: () => shipInterrupts("bond_mira"),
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
    get text() { return `She takes off her watch first. She puts it face down on the console, next to the mug. "So that I don't time it," says Mira.\n\nThen she stops being careful, all at once. She has you by the front of the jacket, and her mouth is on yours, hard and hungry and slightly off center, and she corrects it. There's grease on her hands. By the time she has got your shirt open there's a good deal of it on you.\n\nShe gets out of her suit the way she'd strip a panel. She sits on the edge of the console with nothing on and pulls you in between her knees, and tells you what she wants, in order. Your hands. Your mouth. "Lower," says Mira. "There. Harder than that. I won't break. I'd tell you." Then she wants the rest of you, and when she gets it, whatever she was going to say next doesn't get said.\n\nThe drive is running underneath her. You can both feel it, coming up through the metal. She finds the beat of it and moves to that, naked and slippery and nearly angry, with her heels locked in the small of your back, as if she'd been owed this for years. Behind her an amber light comes on. She knows without looking. She reaches back and puts the flat of her hand over it, and keeps it there.\n\n"It's a filter," she says, into your mouth. "It can wait. Don't you dare wait."\n\nWhen she comes she gets her teeth into your shoulder, so that the crew won't hear. All of her shakes, except for that one hand.\n\nYou end up on the deck with your backs against the console. She puts her ear to your chest. You think that she's counting, and then you find that she's asleep. It lasts for eleven minutes, and she wakes up furious.\n\n"That wasn't a mistake," says Mira. She has the print of your collarbone on her cheek. "I'd know. I find them for a living." She turns the watch over, and looks at it, and doesn't get up.${isAlive("elias") ? ` "Elias is going to smell drive grease on you from the end of the corridor. Don't tell him that you walked into something. He'll want to see the something."` : ""}`; },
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
    onEnter: () => shipInterrupts("bond_amara"),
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
  // IMAGE: images/amara_single_amber.jpg, Manraj's pick for this scene (SUN-NIGHT-PICTURES-01).
  //   Later linger stays on amara_rear / rear_amara.jpg. Shower/rinse is not this beat.
  romance_amara_1: {
    text: `Amara locks the bay hatch, and then she hangs a bucket on the handle. "So we'll hear them," she says.

There's one long bed at the back, among the warm trays, with nothing planted in it. It's a yard deep in black soil, and she has been keeping it raked. "There's only the one decent bed on this ship, love," says Amara, "and I made it. Get in."

She undresses you like a woman with the whole evening, and tells you what she thinks of each part as she comes to it. She pulls her own shirt off over her head, key and all, and the key drops back down between her breasts. Then she lies down in the dirt, and gets you by the hips, and brings you down on top of her.

Nobody has ever been plainer about it. She likes that. She doesn't like that. She'd like your mouth lower, and she'd like it to stay there until she says. She says it a good while later, at the top of her voice, with her heels digging two trenches. Then she rolls you over on your back and gets astride you and takes you in, and stops there, with her eyes shut and her muddy hands flat on your chest, and gets the good of it before she'll move. When she does move she's slow, and very strong, from all the digging, and she talks the whole time, low down, in your ear. It's filthy. Some of it's in Irish. The key swings and hits you on the chin, and neither of you does a thing about it.

When she finishes she laughs, once, right out. Then she goes quite still, with her forehead on your shoulder.

"They'll smell this bay on you for a week," says Amara, after a time. "Let them. I'm done pretending that it's only the vault gets a future." She sits up. There's soil in her hair, and all down the both of you, and in the bed there's the shape of two people, very clear, with knees. She has a good look at it. She reaches up to the shelf for a jar of seed.

"I'll put carrots in that," she says.`,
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
    image: "images/amara_single_amber.jpg"
  },

  bond_sela: {
    onEnter: () => shipInterrupts("bond_sela"),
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
    text: `Sela puts the lid on the pigment. She moves the plate to the far side of the room, so that nobody can say afterward that it was involved.

"I would like to do this truthfully," she says. "One true thing, for each thing that we take off. I will begin." She undoes her collar. "On Thursday I lost my place in a prayer. I was thinking about your hands."

You take off your boots, and you tell her something. She looks at you until she's sure that it's true. It gets harder as it goes on, and it gets quicker. "I am told that I seem calm," says Sela, and her shirt goes. "I am not at all calm." At the end she's sitting on the bunk with nothing left to take off, and she still has one to say. "I want you now," says Sela. "That one was easy."

She takes your hand and shows you where, and how slowly. She tells you "there," and she tells you "not yet," and later on, very distinctly, she tells you, "Do not stop." You don't. Her back comes up off the bunk. She pulls you up to her by the hair, and draws you into her with both her hands, and holds you still there until she's had time to know what it's like. Then she isn't slow. She's strong, and she's soaked, and her hair's stuck to her neck, and she says one word, over and over, and it's "yes." She means it every time. She comes nearly without a sound, holding your face between her hands so that you'll have to see it.

There was yellow on her fingers after all. It's on your shoulders, and your hips, and other places. "I had washed them," says Sela. "I believed that to be true." So she takes you under the shower, and stands there with the water running down her back, and gets all of it off you, mark by mark. When the water's off she finds a last bit under her thumbnail. She draws one small circle on the inside of your wrist. She looks at it, and she rubs it away before it can dry.

"I only wanted to see how it looked," says Sela. "If they notice something, that is their measurement. This one was mine."`,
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
