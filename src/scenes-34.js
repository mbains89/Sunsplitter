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
    get text() {
      let t = `Lena's second approach is clinical until it is not. The lingerie is under the open medical coat — practical, deliberate, not soft. She stops you outside the treatment bay, not for a report.\n\n`;
      t += `"I am not improved. The math is the same. If you are here out of pity, walk."\n\n`;
      t += `She does not look away. She opens the cold drawer just far enough for you to see the sealed regenerative.\n\n`;
      t += `"This is the last uncontaminated dose. It buys months. It does not cure. If you stay, you authorize it for me. The board will see a private name on a medical expenditure that was meant for the next triage. I will not take it as an invisible favor. The living will notice who the last treatment went to."\n\n`;
      t += `The bay smells of antiseptic and her skin. The body clock and the medical clock are the same instrument.`;
      return t;
    },
    choices: [
      { text: "Authorize the last regenerative for her. Stay. Accept the public cost.", next: "pursuit_lena_sex", effects: { supplies: -4, cohesion: -4 }, affinity: { lena: 12, elias: -3, mira: -2 }, trust: { lena: 8 }, flag: { pursuit_lena_cost: "regen", lena_regen: true }, lean: { living: 2 } },
      { text: "Negotiate: authorize it, but record that the private history is not invisible.", next: "pursuit_lena_sex", effects: { supplies: -3, cohesion: -2 }, affinity: { lena: 9 }, trust: { lena: 5 }, flag: { pursuit_lena_cost: "honest_regen", lena_regen: true } },
      { text: "Walk. You will not take comfort that spends the last dose on private history.", next: "debt_notice", affinity: { lena: 3 }, mark: { lena: "pursuit_declined" } }
    ],
    onEnter: () => { if (!isAlive("lena")) return "pursuit_window"; },
    image: "images/lingerie_lena.jpg"
  },

  pursuit_lena_sex: {
    get text() {
      let t = `It is slower this time. She still does not ask you to be careful. The intimacy is frank, close, unsentimental. Afterward she buttons the coat over the lingerie like a uniform and checks the time. The cold drawer is open.\n\n`;
      if (state.flags.pursuit_lena_cost === "regen") {
        t += `"The dose is spent," she says. "If the next triage list is written while I am still breathing, the board already knows where the last regenerative went. Do not make me a soft story in the crew's theory."\n\n`;
      } else {
        t += `"The dose is spent and the history is on the record," she says. "Do not let either one become a story you use to feel less brutal."\n\n`;
      }
      t += `The medical clock is still running. The private hour and the last treatment share the same expenditure.`;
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
      if (entry.resume || !state.flags.evening || !rescueSettled("tomas") || !rescueSettled("jiro")) return;
      if (state.flags.evening_seen) return "act3_spine_next";
      state.flags.evening_seen = true;
    },
    get text() {
      const debt = typeof relationshipDebtors === "function" ? relationshipDebtors() : [];
      const activeOriginals = ["lena", "mira", "amara", "sela"]
        .filter(k => state.romance[k] && isAlive(k));
      const joinNames = (keys) => {
        const names = keys.map(k => crew[k] ? crew[k].first : k);
        if (names.length < 2) return names[0] || "";
        if (names.length === 2) return names[0] + " and " + names[1];
        return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
      };
      // SUN-PRIVATE-HOURS-01: a later return does not replay the first notice word for word.
      if (rescueSettled("tomas")) {
        let r = `The private hours end again. The ship did not wait for these either.\n\n`;
        if (state.romance.vess && isAlive("vess")) {
          r += state.flags.vess_intimate
            ? `Shared the last long-range window and a private hour with Vess.\n\n`
            : `Vess offered the attempt and you accepted. Power stayed hers.\n\n`;
        }
        if (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) {
          r += `You shared the hydroponics bay with Amara and Tomas.\n\n`;
        }
        const still = debt.filter(k => !["tomas", "jiro", "vess"].includes(k) && !(k === "amara" && hasMark("amara", "privacy_left")));
        r += still.length
          ? `The common corridor is no warmer than the last time you came back to it. ${joinNames(still)} ${still.length === 1 ? "gives" : "give"} you the work and nothing extra.`
          : `Nobody in the common corridor makes a speech about it.`;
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

      if (state.romance.lena && isAlive("lena")) {
        const others = joinNames(activeOriginals.filter(k => k !== "lena"));
        t += others
          ? `Lena's first report after the private hours is verdict-first. "No acute injury. I know about ${others}. Nobody gets rounded off. Now give me the ship."\n\n`
          : `Lena's first report after the private hours is verdict-first. "No acute injury. Personal chart closed. Now give me the ship."\n\n`;
      }

      if (state.romance.mira && isAlive("mira")) {
        const others = joinNames(activeOriginals.filter(k => k !== "mira"));
        t += others
          ? `Mira opens the next watch without preamble. "Private interval logged. ${others} ${activeOriginals.length > 2 ? "remain known conditions, not faults" : "remains a known condition, not a fault"}. Drive load unchanged."\n\n`
          : `Mira opens the next watch without preamble. "Private interval logged. Drive load unchanged."\n\n`;
      }

      if (state.romance.amara && isAlive("amara")) {
        const others = joinNames(activeOriginals.filter(k => k !== "amara"));
        t += others
          ? `Amara sends the next yield sheet with one dry line. "I know who else gets your quiet hours: ${others}. I'll not make them smaller. The crop ledger still carries everyone."\n\n`
          : `Amara sends the next yield sheet with one dry line. "Private hour's over. The crop ledger still carries everyone."\n\n`;
      }

      if (state.romance.sela && isAlive("sela")) {
        const others = joinNames(activeOriginals.filter(k => k !== "sela"));
        t += others
          ? `Sela returns to the vault count. "I know about ${others}. I will not pretend otherwise. The private mark is not a claim on the next watch."\n\n`
          : `Sela returns to the vault count. "The private mark is not a claim on the next watch."\n\n`;
      }
      if (state.romance.vess && isAlive("vess")) {
        t += state.flags.vess_intimate
          ? `Shared the last long-range window and a private hour with Vess.\n\n`
          : `Vess offered the attempt and you accepted. Power stayed hers.\n\n`;
      }
      if (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) {
        t += `You shared the hydroponics bay with Amara and Tomas.\n\n`;
      }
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
        t += onlySatUp() ? `You only talked. You say so, once, to somebody who hadn't asked, and you can hear it being not believed all the way down the corridor.` : `Nobody says a word about who you kept close. They're all very polite about it, and it's a degree or two colder than you remember.`;
      }
      return t;
    },
    get choices() {
      const next = debtNoticeNext();
      const eliasCool = typeof relationshipDebtors === "function" && relationshipDebtors().includes("elias");
      // SUN-PRIVATE-HOURS-01: same two exits on a later return (pinned); the replies are new.
      if (rescueSettled("tomas")) {
        return [
          { text: "Take the temperature change as data. Move on.", next, reply: [`You keep walking. The ship reads no warmer than it did the last time you checked.`] },
          { text: "Spend one public hour fixing something with your own hands.", next, effects: { cohesion: 3, integrity: 1 }, reply: [`A pressure door on the spine sticks at half-open. You take the track apart in plain view, and people step around you.`, { who: "elias", text: eliasCool ? `Elias steps around you with the rest and does not slow.` : `Elias stops long enough to hold the door while you reseat the track. Then he goes back to his round.` }] }
        ];
      }
      const meant = privateHourTaken() ? null : debtNoticeMeant();
      return [
        ...(meant ? [{ text: `Go and tell ${crew[meant].first} why you never came.`, next, alive: meant, affinity: { [meant]: 6 }, trust: { [meant]: 4 }, reply: [{ who: meant, text: debtNoticeAnswer(meant) }] }] : []),
        { text: "Take the temperature change as data. Move on.", next, reply: [`You note who looks up when you pass and who does not, and keep walking. By the next watch the ship reads the same: a degree cooler, wherever you go.`] },
        { text: "Spend one public hour fixing something with your own hands.", next, effects: { cohesion: 3, integrity: 1 }, reply: [`You spend the hour on the junction panel in the common corridor, cover off, sleeves pushed back, where anyone can see. Nobody says anything about it.`, { who: "elias", text: eliasCool ? `Elias passes on his round, sees which driver you picked, and keeps walking.` : `Elias stops on his round and hands you the right driver without being asked. Then he keeps walking.` }] }
      ];
    }
  },

});
