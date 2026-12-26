// Sunsplitter — scenes-34.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: pursuit_lena + sex + debt_notice
// Strict scene shape only: text | choices | onEnter | image
// SUN-WEAK-SCENES-01: the person the Deck 4 alarm kept the Commander from (flags.interrupt_return), if they still could.
function debtNoticeMeant() {
  const who = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", bond_lena: "lena" }[state.flags.interrupt_return];
  return who && romanceOpen(who) ? who : null;
}
function debtNoticeAnswer(who) {
  const went = state.flags.ship_interrupt === "answered";
  return {
    lena: `"Deck 4," says Lena, before you've opened your mouth. "I know. I could hear it." She takes her feet off the other chair. There are six minutes before her next round. They're good ones.`,
    mira: went ? `"I saw the pressure trace," says Mira. "You were at that bulkhead for thirty-one minutes. If it had been thirty I'd have been angry." She thinks. "I kept the mug warm. It didn't work."`
      : `"I saw the pressure trace," says Mira. "You settled it from the corridor. It took nine seconds." She thinks. "There was some of the hour left." She isn't angry. She only wants the figure to be right.`,
    amara: `"I'd a whole speech ready," says Amara. "It was very dignified. And now you've ruined it, coming down here with a face on you like that." She shoves along the bench to make room.`,
    sela: `"I waited until yellow," says Sela. "Then I painted. It was not time wasted. I would have liked it better with you in it." She gives you a rag, and the other end of the plate to hold.`
  }[who];
}

// 0.23: after private hours close → Tomas recovery (Green Tether) if not yet recovered
// SUN-LEFT-BEHIND-01: a refused rescue is behind the run as much as a made one; it never goes back for it.
// SUN-FIRST-NIGHT-03: what there is to notice here (the warm bunks, src/first-night.js) leaves by the same way.
function debtNoticeNext() {
  return !rescueSettled("tomas") ? "act2_tether_sighting" : rescueSettled("jiro") ? "act3_spine_next" : "act3_reckoning_pattern";
}

registerScenes({

  pursuit_lena: {
    text: `There's a sign up on the treatment bay. SURGERY IN PROGRESS, it says. Inside, Lena's standing with her hands on her hips, and a stethoscope round her neck, and nothing else on whatsoever.

"If you laugh, I'm putting the coat back on," she says. You don't laugh. "All right. You can laugh a bit."

Then she stops being funny. "I'm no better," says Lena. "It's the same math. If this is pity, the door's behind you."

She hooks the cold drawer open with one foot. There's a single dose in it, with the seal still on. "That's the last of the regenerative," she says. "It'd buy me months. It won't cure anything. It was meant for whoever comes through that door next on a stretcher. If you're staying, then you sign it out to me, and it goes up on the board with my name beside it. I won't have it as a quiet favor. They've a right to know where it went."

She's looking straight at you. "I've talked myself out of it twice," says Lena. "I'm asking because it turns out that I'd like the months."`,
    choices: [
      { text: "Authorize the last regenerative for her. Stay. Accept the public cost.", next: "pursuit_lena_sex", effects: { supplies: -4, cohesion: -4 }, affinity: { lena: 12, elias: -3, mira: -2 }, trust: { lena: 8 }, flag: { pursuit_lena_cost: "regen", lena_regen: true }, lean: { living: 2 } },
      { text: "Negotiate: authorize it, but record that the private history is not invisible.", next: "pursuit_lena_sex", effects: { supplies: -3, cohesion: -2 }, affinity: { lena: 9 }, trust: { lena: 5 }, flag: { pursuit_lena_cost: "honest_regen", lena_regen: true } },
      { text: "Walk. You will not take comfort that spends the last dose on private history.", next: "debt_notice", affinity: { lena: 3 }, mark: { lena: "pursuit_declined" },
        reply: [{ who: "lena", text: `Lena shuts the drawer. "Good," she says. "It's what I'd have told you to do, if you'd been a patient's family." She gets the coat down from its hook, and does it up. It takes her two goes to find the first buttonhole.` }] }
    ],
    onEnter: () => { if (!isAlive("lena")) return "pursuit_window"; },
    image: "images/lingerie_lena.jpg"
  },

  pursuit_lena_sex: {
    get text() {
      let t = `You give her the dose yourself, in the hip, because she says that she can't do that and look at you as well. "Twenty minutes' observation," says Lena. "The patient isn't to be left alone. I don't make the rules." She does make the rules.

It's slower this time. She sits up on the edge of the treatment couch, and opens her knees, and has you stand between them. She kisses you for a good while with both her hands inside your clothes. They're freezing, and she isn't sorry. Then she takes the stethoscope off her neck. She puts the ends of it in your ears, and the disc flat under her left breast, and holds it there. "Now," says Lena. You see her say it. All that you can hear is her heart.

So that's how you do it. You hear it when you put your hand between her legs, and you hear it when you go down on your knees and use your mouth. It trips, and picks up. You hear it when she pulls you up again and into her, with her ankles crossed behind you, and from then on it's just going, as hard as it can, like somebody running up a flight of stairs. Her mouth's moving against your cheek. It might be your name. It's probably swearing. You don't need to be told when she comes. It stops, for one whole beat, and so do you. Then it goes off like a drum, and she's shaking from head to foot, and laughing at the look on your face.

"Did it miss one?" says Lena, when she has got the things out of your ears. "It does that. Go on. You're not finished, and I've got ten minutes."

It takes you less. Afterward she puts on the white coat, with nothing under it, and looks at the clock. "No adverse reaction," she says.\n\n`;
      if (state.flags.pursuit_lena_cost === "regen") {
        t += `"So that's spent. If somebody comes in on a stretcher tomorrow, the board already knows who had it. Don't go making a love story out of it when they ask you. It was a drug, and I wanted it."\n\n`;
      } else {
        t += `"So that's spent, and they can read why. Both halves of it. Don't you use the one to feel better about the other."\n\n`;
      }
      t += `The cold drawer's still open, with nothing in it but the cold. She shuts it with her foot.`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Refuse the soft story. Leave on her terms.", next: "prom_make_lena_ag", affinity: { lena: 8 } },
        { text: "Hold the silence with her a minute longer. Then go.", next: "prom_make_lena_ag", affinity: { lena: 6 } }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("lena") && !state.flags.lena_rear_done) {
        opts.push({ text: "Stay a breath longer. Watch her before the coat is fully buttoned.", next: "lena_rear" });
      }
      return opts;
    },
    onEnter: () => {
      if (!isAlive("lena")) return "debt_notice";
      if (!state.pursuit.lena) {
        state.pursuit.lena = true;
        addAffinity("lena", 22);
        if (state.flags.lena_regen) {
          remember("Lena came back while her clock was still running and made the second night cost the last regenerative treatment.");
        } else {
          remember("Lena came back while her clock was still running.");
        }
      }
    },
    image: "images/pursuit_lena.jpg"
  },

  // ═══ SCENE INSERTION DECLARATION ═════════════════════════════════
  // SCENE_ID: debt_notice [TEXT INSERTION ONLY]
  // VERSION: 0.29        TICKET: post-intimacy + cross-route mirrors
  // PACKAGE: Operational Return / Original Four Awareness
  // SPINE: existing debt_notice; no route or choice changes
  // PRECONDITIONS: partner line requires state.romance.<who> && isAlive("<who>");
  //   mirror clause requires another living romance among Lena/Mira/Amara/Sela
  //   Vess completion also requires flags.vess_intimate; shared bay requires
  //   romance.amara_tomas and both Amara/Tomas alive. EPILOGUE-01: text only.
  // STATE WRITES: none on entry/render; existing public-repair choice +3 cohesion/+1 integrity
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: original four, Vess and both shared-bay partners use isAlive
  // IMAGE: REUSE current debt_notice images/corridor_pressure_4.jpg; NO ART_REQUEST
  // SUN-PRIVATE-HOURS-01: the full notice plays once. Every route to Tomas's recovery runs through
  //   this scene (act2_tether_sighting has no other entry), so recovered.tomas marks a later return:
  //   a short acknowledgement (no repeated partner mirrors), the Act III facts (Vess, the shared bay) and different replies on the
  //   same two pinned exits. No state key added. Mira's mirror agrees with one name or several.
  // ═════════════════════════════════════════════════════════════════

  debt_notice: {
    // SUN-ONE-EVENING-01: the corridor's evenings end here too. It says its piece about them once.
    onEnter: (entry = {}) => {
      if (entry.resume) return;
      if (state.flags.evening && rescueSettled("tomas") && rescueSettled("jiro")) {
        // SUN-ROMANCES-01: once more, for a second partner. SUN-WARM-MIDDLE-01: and the first time only if somebody has something to say.
        if (state.flags.evening_seen ? !closeSecond() : eventOrderDrawn("act1") && !closeSaid().length) return "act3_spine_next";
        state.flags.evening_seen = true;
      }
      closeTell();
    },
    get text() {
      const debt = typeof relationshipDebtors === "function" ? relationshipDebtors() : [];
      // SUN-PRIVATE-HOURS-01: a later return does not replay the first notice word for word.
      if (rescueSettled("tomas")) {
        let r = `The private hours end again. The ship did not wait for these either.\n\n`;
        const heard = closeSaid();
        for (const line of heard) r += line + `\n\n`;
        const still = debt.filter(k => !["tomas", "jiro", "vess"].includes(k) && !(k === "amara" && hasMark("amara", "privacy_left")));
        r += still.length
          ? `The common corridor is no warmer than the last time you came back to it. ${whatRemainsJoinNames(still)} ${still.length === 1 ? "gives" : "give"} you the work and nothing extra.`
          : heard.length ? `Nobody else in the common corridor makes a speech about it.` : `Nobody in the common corridor makes a speech about it.`;
        return r;
      }
      // SUN-WEAK-SCENES-01: a run in which nobody's door was opened is not told whom it kept close.
      if (!privateHourTaken() && !debt.length) {
        const meant = debtNoticeMeant();
        return meant
          ? `The hour that you'd put aside for ${crew[meant].first} went into a bulkhead instead.\n\nNobody saw you with anybody. On a ship this size, that gets noticed as well.`
          : `You spend the quiet hours working. At the end of them, there isn't anybody who can say that you chose someone else. It doesn't seem to have cheered anybody up.`;
      }
      let t = `The private hours are over. Somebody has already been round and turned the lights up.\n\n`;

      // SUN-ROMANCES-01: what each of them does about it, and about the others; then somebody you turned down.
      for (const line of closeSaid()) t += line + `\n\n`;
      if (debt.length) {
        // SUN-FLAT-SCREENS-01: one plain thing each, that you can see or hear.
        t += `When you get back to the common corridor, it's a few degrees colder than you left it. There's nothing wrong with the heating.\n\n`;
        if (debt.includes("elias")) t += `Elias's reports have got shorter. He used to stay to see whether there was anything else.\n`;
        if (debt.includes("tomas")) t += `Tomas used to look round for you before he prayed. He doesn't now.\n`;
        if (debt.includes("jiro")) t += `Jiro answers the question that you asked him, and then he stops.\n`;
        if (debt.includes("mira") && !state.romance.mira) t += `Mira has shut the door to engineering. She had to put her shoulder to it, because it sticks.\n`;
        if (debt.includes("amara") && !state.romance.amara) t += `Amara is singing at the trays, with her back to the hatch. She stops when you come in.\n`;
        if (debt.includes("lena") && !state.romance.lena) t += `Lena sends her medical reports as text. She's two doors away.\n`;
        if (debt.includes("sela") && !state.romance.sela) t += `Sela is still painting her circles. She does not look up when you pass, and she always has.\n`;
        t += `\nNobody would call it anything, if you asked. You're getting exactly what you're owed.`;
      } else {
        t += onlySatUp() ? `You only talked. You say so, once, to somebody who hadn't asked, and you can hear it being not believed all the way down the corridor.` : `Nobody else says a word about it. They're all very polite, and it's a degree or two colder than you remember.`;
      }
      return t;
    },
    get choices() {
      const next = debtNoticeNext();
      const eliasCool = typeof relationshipDebtors === "function" && relationshipDebtors().includes("elias");
      // SUN-PRIVATE-HOURS-01: same two exits on a later return (pinned); the replies are new.
      if (rescueSettled("tomas")) {
        return [
          { text: "It's a bit colder. Leave it at that.", flag: { said_door: "data" }, next, reply: [`You keep walking. The ship reads no warmer than it did the last time you checked.`] },
          { text: "Spend an hour mending something, where everybody can see you.", next, flag: { said_door: "door" }, effects: { cohesion: 3, integrity: 1 }, reply: [`A pressure door on the spine sticks at half-open. You take the track apart out in the open, and people step around you.`, { who: "elias", text: eliasCool ? `Elias steps around you like everybody else, and he doesn't slow down.` : `Elias stops long enough to hold the door while you reseat the track. Then he goes back to his round.` }] }
        ];
      }
      const meant = privateHourTaken() ? null : debtNoticeMeant();
      return [
        ...(meant ? [{ text: `Go and tell ${crew[meant].first} why you never came.`, next, alive: meant, affinity: { [meant]: 6 }, trust: { [meant]: 4 }, reply: [{ who: meant, text: debtNoticeAnswer(meant) }] }] : []),
        { text: "It's a bit colder. Leave it at that.", flag: { said_door: "data" }, next, reply: [`You note who looks up when you pass and who does not, and keep walking. By the next watch the ship reads the same: a degree cooler, wherever you go.`] },
        { text: "Spend an hour mending something, where everybody can see you.", next, flag: { said_door: "panel" }, effects: { cohesion: 3, integrity: 1 }, reply: [`You spend the hour on the junction panel in the common corridor, cover off, sleeves pushed back, where anyone can see. Nobody says anything about it.`, { who: "elias", text: eliasCool ? `Elias passes on his round, sees which driver you picked, and keeps walking.` : `Elias stops on his round and hands you the right driver without being asked. Then he keeps walking.` }] }
      ];
    }
  },

});
