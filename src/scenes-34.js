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
  if (state.flags.night_back === "open") return "course_open"; // SUN-DATE-FIRST-01
  return !rescueSettled("tomas") ? "act2_tether_sighting" : rescueSettled("jiro") ? "act3_spine_next" : "act3_reckoning_pattern";
}

// SUN-WEAKEST-TEN-01: the first morning, one of the people who didn't get the evening says so to your face, and asks for something.
// What they say to each answer: `data` (you don't explain) and `panel` (you make up for it).
const DEBT_ASKS = {
  elias: { asks: `Elias: I knocked at your cabin at four, about a seal. You weren't in it. If that had been an alarm, whose door do I knock on?`,
    data: `Elias: Understood. Then I'll knock on all of them.`, panel: `Elias hands you the right driver without being asked.\n\nElias: Your own door, then. That's where I'll knock.` },
  mira: { asks: `Mira: I had the fault list ready for you last night. Nineteen lines. You went past at a quarter past eleven, nearly running. I did them by myself. Do I wait for you tonight, or don't I?`,
    data: `Mira tears the list off the pad. She gives you the bottom half of it, and goes.`, panel: `Mira watches you do one screw, and then she takes the driver off you.\n\nMira: I'll do it. You read me the list. There are four new ones.` },
  amara: { asks: `Amara: I'd your supper on the warm pipe until eleven, Commander. Then I ate it myself, for spite. Will I keep you one tonight, or will I not bother?`,
    data: `Amara: It is, so. And so's your supper, Commander, from now on.`, panel: `Amara: There's a plate on the pipe for you, love. I never said that you were forgiven. I said that there was a plate.` },
  lena: { asks: `Lena: I don't care whose bed it was. I had a dose to ask you about at two this morning, and I couldn't find you, so I guessed. I guessed right. Do I go on guessing?`,
    data: `Lena: Fine. I'll go on guessing, and you go on hoping that I'm good at it.`, panel: `Lena holds the lamp for you, for nine minutes.\n\nLena: That's you forgiven. Don't tell anybody that it only took nine.` },
  sela: { asks: `Sela: I heard you go past my door, and I heard where you stopped. I had something to ask you. Is there a list, for when you visit people? I would like to know where I am on it.`,
    data: `Sela: Then I am not on it.\n\nShe only wanted to know.`, panel: `Sela sits down on the deck next to you.\n\nSela: I was going to ask how one can tell that a person is only being polite. I think that I know now.` },
  jiro: { asks: `Jiro: I had your footsteps at 2310, going forward, and again at 0555. I log everything. There's a column for the reason, and it's empty. What do I put?`,
    data: `Jiro: "Private."\n\nHe writes it down. It takes him some time. He has never used that one before.`, panel: `Jiro reads you the wire numbers off the cover, so that you needn't look round.\n\nJiro: I've put "late." It's true, and it isn't anybody's business.` }
};
function debtSpeaker(debt) { return inTelling(["sela", "elias", "jiro", "amara", "mira", "lena"], ["amara", "mira", "lena", "sela", "elias", "jiro"], ["elias", "jiro", "lena", "mira", "sela", "amara"]).find(who => debt.includes(who) && !state.romance[who]); }

// SUN-OUTSIDE-FINDINGS-05: whoever you've been out with, or went to see last night, can't say that you walked past their door.
function debtPassedBy() { return relationshipDebtors().filter(who => !courted(who) && state.flags.evening_with !== who); }

registerScenes({

  pursuit_lena: {
    text: `There's a sign up on the treatment bay. SURGERY IN PROGRESS, it says. Inside, Lena's standing with her hands on her hips, and a stethoscope round her neck, and nothing else on whatsoever.

"If you laugh, I'm putting the coat back on," she says. You don't laugh. "All right. You can laugh a bit."

Then she stops being funny. "I'm no better," says Lena. "It's the same math. If this is pity, the door's behind you."

She hooks the cold drawer open with one foot. There's a single dose in it, with the seal still on. "I told you that there was none left. I found one," she says. "It'd buy me months. It won't cure anything. It was meant for whoever comes through that door next on a stretcher. If you're staying, then you sign it out to me, and it goes up on the board with my name beside it. I won't have it as a quiet favor. They've a right to know where it went."

She's looking straight at you. "I've talked myself out of it twice," says Lena. "I'm asking because it turns out that I'd like the months."`,
    choices: [
      { text: "Sign it out to her, with her name on the board. Stay.", next: "pursuit_lena_sex", effects: { supplies: -4, cohesion: -4 }, affinity: { lena: 12, elias: -3, mira: -2 }, trust: { lena: 8 }, flag: { pursuit_lena_cost: "regen", lena_regen: true }, lean: { living: 2 } },
      { text: "Sign it out, and write down that the two of you are together. Stay.", next: "pursuit_lena_sex", effects: { supplies: -3, cohesion: -2 }, affinity: { lena: 9 }, trust: { lena: 5 }, flag: { pursuit_lena_cost: "honest_regen", lena_regen: true } },
      { text: "Say no. The dose stays in the drawer.", next: "debt_notice", affinity: { lena: 3 }, mark: { lena: "pursuit_declined" },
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
        { text: "Don't say anything soft. Go.", next: "prom_make_lena_ag", affinity: { lena: 8 } },
        { text: "Sit with her a minute longer, and then go.", next: "prom_make_lena_ag", affinity: { lena: 6 } }
      ];
      // 0.22.1 optional one-shot rear linger
      if (isAlive("lena") && !state.flags.lena_rear_done) {
        opts.push({ text: "Stay a bit longer. She hasn't done the coat up.", next: "lena_rear" });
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
      if (state.flags.night_back === "open" && !closeSaid().length) return "course_open"; // SUN-DATE-FIRST-01: nobody has anything to say about it
      if (state.flags.evening && rescueSettled("tomas") && rescueSettled("jiro")) {
        if (nearlyAlone()) return "act3_spine_next"; // there's no crew left to face
        // SUN-ROMANCES-01: once more, for a second partner. SUN-WARM-MIDDLE-01: and the first time only if somebody has something to say.
        if (state.flags.evening_seen ? !closeSecond() : eventOrderDrawn("act1") && !closeSaid().length) return "act3_spine_next";
        state.flags.evening_seen = true;
      }
      closeTell();
    },
    get text() {
      const debt = debtPassedBy();
      // SUN-PRIVATE-HOURS-01: a later return does not replay the first notice word for word.
      if (rescueSettled("tomas")) {
        let r = `Another night off is over, and everybody aboard knows how you spent it.\n\n`;
        const heard = closeSaid();
        for (const line of heard) r += line + `\n\n`;
        const still = debt.filter(k => !["tomas", "jiro", "vess"].includes(k) && !(k === "amara" && hasMark("amara", "privacy_left")));
        r += still.length
          ? `They know who you didn't spend it with, too. ${whatRemainsJoinNames(still)} ${still.length === 1 ? "does" : "do"} what you ask for, and nothing extra.`
          : heard.length ? `Nobody else says anything about it. They only look up when you come in, and then down again.` : `Nobody says anything about it. They only look up when you come in, and then down again.`;
        return r;
      }
      // SUN-WEAK-SCENES-01: a run in which nobody's door was opened is not told whom it kept close.
      if (!privateHourTaken() && !debt.length) {
        const meant = debtNoticeMeant();
        return meant
          ? `You were on your way to ${crew[meant].first} last night when the Deck 4 alarm went, and the alarm got the hour instead.\n\nYou never told her why you didn't come.`
          : `You worked through the quiet hours, so nobody can say that you chose one of them over the others.${nearlyAlone() ? `` : ` It hasn't cheered anybody up. They'd been guessing whose door it would be.`}`;
      }
      let t = `It's morning. All the doors are on one corridor, so the whole ship knows where you spent the ${onlySatUp() ? "evening" : "night"}.\n\n`;

      // SUN-ROMANCES-01: what each of them does about it, and about the others; then somebody you turned down.
      for (const line of closeSaid()) t += line + `\n\n`;
      if (debt.length) {
        // SUN-WEAKEST-TEN-01: the others can be heard not saying it, and then one of them does.
        const who = debtSpeaker(debt), rest = debt.filter(key => key !== who && key !== "tomas" && !state.romance[key]);
        t += `Not everybody is pleased. You had time for one person, and it wasn't them.${rest.length ? ` ${whatRemainsJoinNames(rest)} ${rest.length > 1 ? "say" : "says"} good morning to the table, and not to you.` : ``}`;
        if (who) t += `\n\n${DEBT_ASKS[who].asks}`;
      } else {
        t += onlySatUp() ? `You only talked. You say so, once, to somebody who hadn't asked, and you can hear it being not believed all the way down the corridor.` : `Nobody else says a word about it. They're all very polite, and the talk stops when you sit down.`;
      }
      return t;
    },
    get choices() {
      const next = debtNoticeNext();
      const eliasCool = relationshipDebtors().includes("elias");
      // SUN-PRIVATE-HOURS-01: same two exits on a later return (pinned); the replies are new.
      if (rescueSettled("tomas")) {
        return [
          { text: "Don't explain yourself. It's nobody else's business.", flag: { said_door: "data" }, next, reply: [`You eat your breakfast, and you look at everybody who looks at you. It's the same as the last time. They'll get over it, or they won't.`] },
          { text: "Make up for it. Work an extra hour where they can see you.", next, flag: { said_door: "door" }, effects: { cohesion: 3, integrity: 1 }, reply: [`A pressure door on the spine sticks at half-open. You take the track apart out in the open, and people step around you.`, { who: "elias", text: eliasCool ? `Elias steps around you like everybody else, and he doesn't slow down.` : `Elias stops long enough to hold the door while you reseat the track. Then he goes back to his round.` }] }
        ];
      }
      const meant = privateHourTaken() ? null : debtNoticeMeant(), asks = debtSpeaker(debtPassedBy()), says = key => asks ? [{ who: asks, text: DEBT_ASKS[asks][key] }] : null;
      return [
        ...(meant ? [{ text: `Go and tell ${crew[meant].first} why you never came.`, next, alive: meant, affinity: { [meant]: 6 }, trust: { [meant]: 4 }, reply: [{ who: meant, text: debtNoticeAnswer(meant) }] }] : []),
        { text: "Don't explain yourself. It's nobody else's business.", flag: { said_door: "data" }, next, reply: says("data") || [`You go to work. You can see who looks up when you pass, and who doesn't. By the next watch it's only one more thing that everybody knows.`] },
        { text: "Make up for it. Work an extra hour where they can see you.", next, flag: { said_door: "panel" }, effects: { cohesion: 3, integrity: 1 }, reply: [`You spend the hour on the junction panel in the common corridor, where anybody can see.`, ...(says("panel") || [{ who: "elias", text: eliasCool ? `Elias passes on his round, sees which driver you picked, and keeps walking.` : `Elias stops on his round and hands you the right driver without being asked. Then he keeps walking.` }])] }
      ];
    }
  },

});
