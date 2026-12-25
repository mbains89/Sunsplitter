// Sunsplitter — scenes-73.js
// SUN-LEFT-BEHIND-01 (L-066): a rescue can be refused.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: left_tomas, left_tomas_dark, left_jiro, left_jiro_quiet, left_vess, left_vess_night
// SPINE: one more order at act2_tether_sighting, act3_reckoning_heading and vess_signal. Each opens a pair of screens:
//   the first can still turn back into the rescue, the second is the death. They go on to act2_spine_next,
//   act3_lethal_lena_clock and act3_spine_next, where a run without that person already went.
// RULING: Manraj, 2026-12-24, chose "Both" on the card that offered this: the person left behind dies, and the crew
//   and the ending remember it.
// STATE WRITES: flags left_tomas ("watched" | "logged" | "shut"), left_jiro ("open" | "locked"), left_vess ("told" |
//   "silent"); declared integrity and cohesion.
// DEATH EXPOSURE: tomas, jiro and vess, each by kill() on entry to the second screen, with the causes in LEFT_CAUSE.
//   recovered.* stays unset, so they never join the crew board, and isAlive is false before and after.
// DEAD SPEECH/APPEARANCE: none of the three speaks here. What they do from where they are (the lamps, the ring, the
//   registry) is reported. Everyone aboard is gated on isAlive.
// IMAGE: REUSE observation_bridge_alt_3.jpg, debris_field_3.jpg, observation_bridge_alt_2.jpg, art_r2_observation_wreck.jpg
//   (all people-free). Wanted: a green light seen from the aft glass.
// CHRONOLOGY: VC-05 (the annex tumbles in nine hours), VC-06 (corrections every six hours, nineteen days in), VC-08.
// ═════════════════════════════════════════════════════════════════

const LEFT_CAUSE = { tomas: "left on the annex", jiro: "left in the blister", vess: "left on Dawnbreak" };

function leftBehind(who) { return who in LEFT_CAUSE && (state.dead || []).includes(who) && !isRecovered(who); }

// What it does to the crew, said in the scene that it happens in: cohesionRoom() in src/state.js (SUN-LEFT-WEIGHT-01).
function leftWeightLine() {
  return leftWeights() > 1 ? `\n\nThis time nobody asks you about it.`
    : `\n\nPeople are careful with each other for a while afterward. That part wears off. They're careful with you too, and that part doesn't.`;
}

// The rescue is over, one way or the other.
function rescueSettled(who) { return isRecovered(who) || leftBehind(who); }
function anyLeftBehind() { return Object.keys(LEFT_CAUSE).some(leftBehind); }
// Every rescue of the run was refused: there is no late arrival aboard for a rumor to point at.
function noLateArrivals() { return !Object.keys(LEFT_CAUSE).some(isRecovered); }

// faction_split, among what stands between the Commander and the crew. Text only.
function leftStandingLine() {
  const where = { tomas: "Tomas on the annex", jiro: "Jiro in the blister", vess: "Vess on her ship" };
  const names = Object.keys(where).filter(leftBehind).map(who => where[who]);
  if (!names.length) return "";
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `You left ${list}. Nobody brings it up. They only watch you a little longer than they used to, whenever there is a door to be shut.`;
}

// What Remains. Text only.
function leftEpilogue(who) {
  const f = state.flags;
  if (who === "tomas") return `Tomas was left on the annex. ` + ({
    logged: `The log has the time, and your name under it.`, shut: `The aft shutters are still down.`
  }[f.left_tomas] || `You stayed at the glass until you couldn't find it.`) + leftLaterLine(who); // SUN-BRANCHES-LATER-01
  if (who === "jiro") return `Jiro was left in the blister. ` + (f.left_jiro === "locked"
    ? `The ring was locked. He went on asking for four days.` : `He flew the ship from there for four more days, and it has never held a truer line.`) + leftLaterLine(who);
  return `Vess was left on Dawnbreak. ` + (f.left_vess === "silent" ? `She had your hull ID down among the dead.` : `Somebody had answered her, once.`) + leftLaterLine(who);
}

registerScenes({

  // PRE: act2_tether_sighting, "Hold course" | WRITES: none | DEATH: none yet; the way back is still open
  // IMAGE: REUSE images/observation_bridge_alt_3.jpg (people-free)
  left_tomas: {
    image: "images/observation_bridge_alt_3.jpg",
    onEnter: () => { if (isRecovered("tomas") || leftBehind("tomas")) return "act2_spine_next"; },
    text: () => {
      let t = `The burn isn't made, and the ship goes on the way it was going.

For a while it looks like nothing at all. The green light is still there, aft and a little below. Each time you look it is only slightly smaller.`;
      if (isAlive("mira")) t += `\n\n"Eleven hundred liters, retained," Mira says. She reads it out the way she reads everything. Then she leaves the board on that page.`;
      if (isAlive("jiro")) t += `\n\n"I could have done it on half," says Jiro. He says it to the plot, and not to you.`; // the blister was reached first (SUN-COURSE-MAP-01)
      t += `

People come to the aft glass. They aren't on shift there, and nobody has sent for them. They stand for a bit, and go, and somebody else comes.

In the seventh hour the lights on the annex start to go out. They go one rack at a time, from the far end to the near one.`;
      t += isAlive("amara") ? `\n\n"He's putting them to bed," says Amara. "That's the night cycle. You do it a rack at a time or they sulk." She watches the last rack go. "He'll be saying good night to them. I would."`
        : `\n\nIt takes somebody a minute to work out that it isn't a fault. It's the night cycle. He is doing it by hand.`;
      t += `\n\nOne lamp stays on, by the hatch.\n\nThere are two hours yet before it starts to tumble.`;
      return t;
    },
    get choices() { return [
      { text: "Turn the ship. Go and get him, hard and fast.", next: "act2_tether_rush", effects: { integrity: -3, cohesion: 2 }, lean: { living: 1 },
        reply: `The whole ship leans. Somewhere aft somebody cheers, and is then embarrassed about it.` },
      { text: "Hold course.", next: "left_tomas_dark", ...leavingCosts(), lean: { future: 1 } }
    ]; }
  },

  // PRE: left_tomas, held | WRITES: left_tomas by choice | DEATH: tomas, on entry
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  left_tomas_dark: {
    image: "images/debris_field_3.jpg",
    onEnter: () => {
      if (isRecovered("tomas")) return "act2_spine_next";
      kill("tomas", LEFT_CAUSE.tomas);
      remember("Held course, and left Tomas on the agri-annex.");
    },
    text: () => {
      let t = `It starts to tumble in the ninth hour, as it was always going to. The one lamp comes round, and goes away, and comes round. After a time the gaps are longer than the light.`;
      if (isAlive("lena")) t += `\n\n"I need a time of death," says Lena. She has the log open. "He has air, and he has things to eat. I can give you a week, and I'd be wrong by a week." She writes something down. She doesn't show you.`;
      if (isAlive("sela")) t += `\n\nSela has drawn a circle on the glass in yellow, around the place where it is. "It is wrong already," she says. "It will be more wrong tomorrow."`;
      if (isAlive("elias")) t += `\n\nElias has stood there for the whole nine hours. "Suit prep takes one," he says, to nobody. He has had the suit on since the first.`;
      if (isAlive("amara")) t += `\n\nAmara left when the last rack went dark. You can hear her in hydroponics, moving trays about that didn't need to be moved.`;
      t += `\n\nThe roster by the hatch has a line on it for Brother Tomas, grower. There is nothing after his name. Nobody ever got as far as filling it in.`;
      t += leftWeightLine();
      return t;
    },
    choices: [
      { text: "Stay at the glass until you can't find it.", next: "act2_spine_next", effects: { cohesion: 1 }, flag: { left_tomas: "watched" },
        reply: `It takes most of the night. For the last hour you aren't certain that you're looking at it. You stay for that too.` },
      { text: "Write it in the log yourself. The time, and whose order it was.", next: "act2_spine_next", flag: { left_tomas: "logged" }, trust: { elias: 4, mira: 3 },
        reply: [`You write it in the first person. It is a short entry.`, { who: "elias", text: `Elias reads it at the end of the shift. "That's how you do it," he says. He doesn't say what.` }] },
      { text: "Close the aft shutters. Put people back to work.", next: "act2_spine_next", effects: { integrity: 1 }, flag: { left_tomas: "shut" }, trust: { sela: -4, amara: -4 },
        reply: `The shutters come down. It works, in the sense that nobody can stand at the glass anymore. They stand at the shutters.` }
    ]
  },

  // PRE: act3_reckoning_heading, "Hold the margin" | WRITES: left_jiro by choice | DEATH: none yet
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  left_jiro: {
    image: "images/observation_bridge_alt_2.jpg",
    onEnter: () => { if (isRecovered("jiro") || leftBehind("jiro")) return "act3_lethal_lena_clock"; },
    text: () => {
      let t = `The margin stays in the tanks. The heading doesn't change.`;
      if (isAlive("tomas")) t += `\n\n"I made you an argument," Tomas says. He says it quietly, by your rank. "I'd have liked to lose it, Commander."`;
      t += `

Nobody has told Jiro. There isn't a signal for it. At the top of the sixth hour the ring twitches: four, a pause, four more. He is trimming the ship from the wrong side of a buckled spine, the way he has for nineteen days, and he is doing it well.`;
      t += isAlive("mira") ? `\n\n"He has us inside a tenth of a degree," says Mira. "I can't do that from here with every instrument I own." She doesn't turn round. "I can lock him out of the ring. Then there's one helm. Or I leave it open, and we fly his numbers for as long as he sends them."`
        : `\n\nThe board offers you a lockout. One key, one helm. Or you can leave the ring open, and fly his numbers for as long as he sends them.`;
      if (isAlive("elias")) t += `\n\n"He'll know," Elias says. "First time the ring doesn't answer him. He'll know."`;
      return t;
    },
    get choices() { return [
      { text: "No. We're going. Burn on what we have.", next: "act3_reckoning_burn_stale", effects: { supplies: -2, integrity: -2, cohesion: 2 }, lean: { living: 1 },
        reply: `It is out of your mouth before you have thought of a reason for it. Nobody asks you for one. They are already moving.` },
      { text: "Leave the ring open. Let him fly it.", next: "left_jiro_quiet", ...leavingCosts({ integrity: 3 }), flag: { left_jiro: "open" } },
      { text: "Lock the ring. One ship, one helm.", next: "left_jiro_quiet", ...leavingCosts(), flag: { left_jiro: "locked" }, lean: { future: 1 } }
    ]; }
  },

  // PRE: left_jiro, answered | WRITES: none beyond the death; declared cohesion and integrity | DEATH: jiro, on entry
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  left_jiro_quiet: {
    image: "images/debris_field_3.jpg",
    onEnter: () => {
      if (isRecovered("jiro")) return "act3_lethal_lena_clock";
      kill("jiro", LEFT_CAUSE.jiro);
      remember("Kept the insertion margin, and left Jiro in the astrogation blister.");
    },
    text: () => {
      const mira = isAlive("mira");
      let t = state.flags.left_jiro === "locked"
        ? `You turn the key.

Six hours later a light comes on at the helm. Four requests, a pause, four requests. REFUSED, says the board, eight times.

It says it again six hours after that. He never sends anything else. He tries for four days, on the hour, and every one of them is inside a tenth of a degree.

Then the board is clear.${mira ? ` "No faults," says Mira. That's what it says. She reads it aloud because that's the procedure.` : ` NO FAULTS, it says.`}`
        : `He flies it for four more days. The ship has never held a truer line. By the second day everybody is living by it. People put the kettle on by it. Four, a pause, four, and it's time for somebody to get up.

On the fifth day, in the small hours, the ring twitches four times, and pauses.

You wait. So does everybody else who is awake.

It is a long pause.${mira ? `\n\n"That's the whole fix," Mira says, in the end. "The second four is only the check." She writes it up as complete. She has to do it twice.` : ``}`;
      if (isAlive("lena")) t += `\n\n"It would have been the air," says Lena. "It's like falling asleep over a chart. I'm not telling you that to be kind. If it was bad, I'd tell you."`;
      if (isAlive("tomas")) t += `\n\nTomas had things to say to Jiro. He says them that night to the locked hatch at the end of the spine, with nobody there, and it takes him a while.`;
      t += leftWeightLine();
      return t;
    },
    choices: [
      { text: "Blink the running lights. Four, a pause, four more.", flag: { said_ring: "blink" }, next: "act3_lethal_lena_clock", effects: { cohesion: 2 },
        reply: `The lights go off and come back. There is nobody out there to see it. You do the second four as well.` },
      { text: "Log his last position. Deck, degree and hour.", flag: { said_ring: "log" }, next: "act3_lethal_lena_clock", trust: { mira: 4, sela: 3 },
        reply: `You write it the way he would have wanted it written, with the error at the end. The error is very small.` },
      { text: "Say nothing about it. There's a heading to hold.", flag: { said_ring: "nothing" }, next: "act3_lethal_lena_clock", effects: { integrity: 1 },
        reply: `Nobody says anything back. For days afterward people look up, every six hours, and then carry on with what they were doing.` }
    ]
  },

  // PRE: vess_signal, "Don't acknowledge" | WRITES: left_vess by choice, or the docking flags | DEATH: none yet
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  left_vess: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => { if (isRecovered("vess") || leftBehind("vess")) return "act3_spine_next"; },
    text: () => {
      let t = `You don't answer. The board waits.

She asks again. She leaves the full interval first, to the second, as you would if you had only ever had yourself to be polite to. It is the same request, in the same flat voice.`;
      if (isAlive("mira")) t += `\n\n"She can't tell if we've heard her," says Mira. "On her side, no answer looks the same as no ship."`;
      if (isAlive("elias")) t += `\n\n"She has our hull ID," Elias says. "She knows there's a ship. She doesn't know there's anybody on it."`;
      if (isAlive("jiro")) t += `\n\nJiro has put the intercept up where you can see it. He has not said anything about it. Nineteen days is written on his sleeve in grease pencil, from before, and he has pulled the sleeve down over his hand.`;
      t += `\n\nThe geometry closes in forty minutes. She asks again.`;
      return t;
    },
    get choices() { return [
      { text: "Acknowledge. Bring her in.", next: "vess_boarding", effects: { cohesion: 1 }, flag: { busDowngraded: true, reaction_mass_spent: true },
        reply: `You key it yourself. For eleven seconds there is nothing. Then there is a docking checklist, read very fast, with a crack in the middle of item two.` },
      { text: "Open the channel, and tell her that you can't.", next: "left_vess_night", ...leavingCosts(), flag: { left_vess: "told" } },
      { text: "Keep the channel shut.", next: "left_vess_night", ...leavingCosts(), flag: { left_vess: "silent" }, lean: { future: 1 } }
    ]; }
  },

  // PRE: left_vess, answered | WRITES: none beyond the death; declared cohesion | DEATH: vess, on entry
  // IMAGE: REUSE images/art_r2_observation_wreck.jpg (people-free)
  left_vess_night: {
    image: "images/art_r2_observation_wreck.jpg",
    onEnter: () => {
      if (isRecovered("vess")) return "act3_spine_next";
      // Vess was never in the count of survivors (vess_boarding adds her), so her death does not lower it.
      if (!state.dead.includes("vess")) state.survivors += 1;
      kill("vess", LEFT_CAUSE.vess);
      remember("Held course, and left the sole survivor of Dawnbreak aboard her ship.");
    },
    text: () => {
      const told = state.flags.left_vess !== "silent";
      let t = told
        ? `You tell her. You give her the numbers, since she would only ask for them. It takes two minutes, and she doesn't interrupt.

The answer comes back at once. Received, she says. Then there is a gap, a good deal longer than the distance needs. She thanks you for answering. She says that it's useful to know the beacon worked.`
        : `She asks eleven times. After that she logs it, out loud, in the same voice. No contact. She gives the time. She says that she'll try again tomorrow.`;
      t += `

That night at 0250 the relay picks her up again, fainter. She isn't calling anybody. She is reading out names, in order, with one fact for each. It takes four minutes. ${told ? `At the end she gives your hull ID, and says that it answered.` : `At the end she adds your hull ID, and puts it with the rest.`}

She does it every night. People find that they are awake. Somebody has started to write the names down.

On the twelfth night it's 0250, and there is only hiss. Somebody turns it up.`;
      if (isAlive("jiro")) t += `\n\n"It could be range," Jiro says. "Insufficient data." You have seen the range. So has he.`;
      else if (isAlive("lena")) t += `\n\n"It could be range," Lena says. She's a doctor. She says it to the board, and not to any of you.`;
      t += leftWeightLine();
      return t;
    },
    choices: [
      { text: "Read the names yourself. You know them by now.", flag: { said_relay: "read" }, next: "act3_spine_next", effects: { cohesion: 2 },
        reply: `You give each one its fact. When you get to the end there is one more. You say that she kept a ship going by herself for six years, and that you heard her.` },
      { text: "Log it. What she asked for, and what you decided.", flag: { said_relay: "log" }, next: "act3_spine_next", trust: { elias: 3, mira: 3 },
        reply: `It comes to four lines. You put her name in the first one. She had only given it as a signature, at the bottom of the request, in case anybody wanted it.` },
      { text: "Take the relay off the night watch.", flag: { said_relay: "off" }, next: "act3_spine_next", effects: { integrity: 1 },
        reply: `Nobody mentions it. At 0250 you wake up anyway.` }
    ]
  }
});
