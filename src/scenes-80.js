// Sunsplitter — scenes-80.js
// SUN-CREW-LIVES-01 (L-069): the crew have lives of their own, and your orders shape them.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: lamp_on, packs_gone, refuse_ring, refuse_line, refuse_door, names_up, lives_back
// SPINE: none of these has a fixed place. livesHandoff(id), called by showScene after eventHandoff, looks at the
//   scene a run is walking into, and when a moment is due it plays first. The scene it stood in front of waits in
//   flags.lives_next, and lives_back sends the run on to it, by way of the course map where the moment names its own
//   way back. No other scene's exits change.
//   lamp_on       leaving debt_notice                   Lena and Elias
//   packs_gone    instead of act3_lethal_lena_clock     Elias, for Lena, against an order
//   refuse_*      before arc_future_2 / arc_living_2 / vess_signal / faction_split    one refusal a run
//   names_up      before faction_split, after the crisis    Sela and Vess
// PRECONDITIONS: a run started since SUN-EVENT-ORDER-01 (older saves are untouched) and LIVES_BEATS below.
// STATE WRITES: flags lamp, packs, refusal, refusal_end, names_up, lives_next, lives_last (LIVES_SECOND below); declared integrity, cohesion and
//   supplies; trust, affinity and one lean; elias_power when his keys are taken; packs_gone clears dying.lena, as
//   act3_lethal_lena_sterile does, and costs the same eight supplies.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: LIVES_BEATS names the cast of each moment and every scene redirects without it; anyone
//   else is read from isAlive.
// CANON: Elias's guard over Mira stays what it was: one-sided, and not a romance. Dawnbreak's dead are never counted.
// IMAGE: mira_arms_folded.jpg; REUSE offshift_lena.jpg, quiet_elias.jpg, elias.jpg, tomas.jpg, lena.jpg, sela_ritual.jpg.
//   Wanted: Elias asleep on the second cot with his boots beside it; tape across the engineering deck; Sela and
//   Vess painting circles along the spine.
// ═════════════════════════════════════════════════════════════════

// A crew member's own moment: who it needs, and when it is due in front of scene `id`.
const LIVES_BEATS = {
  // SUN-TIME-PASSES-01, src/scenes-135.js: ahead of everything else.
  night_after: { cast: [], due: id => nightDue(id) },
  long_middle: { cast: [], due: id => monthsDue(id) },
  // SUN-SELA-ARC-01, src/scenes-137.js
  list_lines: { cast: [], due: id => id === "act3_vault_face" && !state.flags.list_told },
  list_chart: { cast: [], due: id => listKnown() && !state.flags.list_chart && (id === "act3_crisis_declare" || id === "act3_spine_next" && state.crisisPath == null && act3SpineSpent() >= 2) },
  lamp_on: { cast: ["lena", "elias"], due: () => state.scene === "debt_notice" && !state.flags.lamp },
  packs_gone: { cast: ["lena", "elias"], back: "act3_vault_face", due: id => id === "act3_lethal_lena_clock" && state.flags.lamp === "apart" &&
    !state.flags.packs && !!(state.dying && state.dying.lena) && state.supplies >= 8 &&
    !(state.crisisPath == null && state.promises.lena === "made" && ["jiro", "vess"].some(isAlive)) },
  refuse_ring: { cast: ["mira", "elias"], due: id => (["arc_future_2", "arc_living_2"].includes(id) || (id === "rooms_plan" && roomsStop() === 1) || (id === "vault_sacrifice" && bigRun() && !state.flags.vault_sacrifice)) && !state.flags.refusal &&
    state.flags.crisis === "vent" },
  refuse_line: { cast: ["tomas", "lena"], due: id => id === "vess_signal" && !state.flags.refusal &&
    state.promises.lena === "broken" && state.flags.prom_line_other === "jiro" && state.dead.includes("jiro") },
  refuse_door: { cast: ["lena", "mira"], due: id => id === "faction_split" && state.crisisPath == null && !state.flags.refusal &&
    livesLove() && state.deathCause.elias === "held the line" },
  names_up: { cast: ["sela", "vess"], due: id => id === "faction_split" && state.crisisPath != null && !state.flags.names_up &&
    !state.flags.junctionChoice }
};

// Lena and Elias are together, if she never shared a bed or a night's company with the Commander.
function livesLove() { return ["left", "watch", "apart"].includes(state.flags.lamp); }
function livesJealous() { return ["asked", "carried", "told"].includes(state.flags.lamp); }
function livesCast(beat) { return LIVES_BEATS[beat].cast.every(isAlive); }
// SUN-GPT-DIALOGUE-01: whoever is missed at the power cut is missed before the order. Once it is given, its result is read first, and the moment stands in front of the evening.
function livesVaultPlace(id) { return id === (state.flags.vault_sacrifice ? "intimacy_window" : "vault_sacrifice"); }

// Where a hand-off really goes. Called by showScene for every scene that is walked into, never on a resume.
function livesHandoff(id) {
  if (!eventOrderDrawn("act1") || LIVES_BEATS[id] || !scenes[id]) return id;
  const isDue = key => livesCast(key) && LIVES_BEATS[key].due(id), last = livesLastPlace(id), again = state.scene === "lives_back", owed = hisLate(id) ? livesOwed(id) : [];
  // SUN-LAST-STRETCH-01: at the last place before the supper, whatever the crew still owe you comes ahead of the rest of the evening.
  let beat = last && owed.length || again && hisLate(id) ? livesTurn(owed) : (!again && ownTurn(id)) || Object.keys(LIVES_BEATS).find(isDue); // ownTurn: scenes-145.js
  if (owed.includes(beat)) beat = livesTurn(owed);
  if (!beat) return id;
  state.flags.lives_next = LIVES_BEATS[beat].back || id;
  if (LIVES_SECOND[beat]) state.flags.lives_last = beat;
  if (last ? owed.includes(beat) : !again && owed.filter(key => key !== beat).length > livesPlacesLeft(id)) state.flags.lives_more = true;
  return beat;
}
// SUN-LAST-STRETCH-01: after the late crisis, the second halves of the crew's own stories come a place apart, and all of them are told before
// the supper. From there on nobody has a story: you tell them, the ship asks, Sela asks, and you give the last order. When more are owed than
// there are places left, two share a place. Only the last place takes whatever is left.
const LIVES_SECOND = { tap_part: "all", sofa_out: "all", rob_back: "elias", rob_left: "elias", lander_down: "jiro", blue_log: "vess", coat_done: "elias", coat_left: "elias", pot_up: "tomas", pot_left: "tomas", star: "jiro",
  unfit_hers: "lena", off_duty: "elias", six_percent: "mira", her_voice: "amara", ladle_hers: "sela", penance: "tomas", full_house: "jiro", six_mugs: "vess", want_left: "all", // SUN-OWN-STORY-01
  wire_after: "amara", rounded_after: "jiro", red_light_after: "sela", good_night_after: "vess", // SUN-WHOSE-ALARM-01
  frame_twice: "sela", words_right: "vess", hair: "mira", tune_left: "mira", jar_open: "amara" };
function livesOwed(id) { return Object.keys(LIVES_SECOND).filter(key => livesCast(key) && LIVES_BEATS[key].due(id)); }
// Never the same person twice running, while there's anybody else.
function livesTurn(owed) { return owed.find(key => LIVES_SECOND[key] !== LIVES_SECOND[state.flags.lives_last]) || owed[0]; }
function livesLastPlace(id) { return id === "faction_split" && state.crisisPath != null && !!state.flags.junctionChoice; }
function livesPlacesLeft(id) { return livesLastPlace(id) ? 0 : ["aftermath_seal", "offshift_open"].includes(id) || !isAlive("elias") ? 1 : 2; }

// ─── Lines in other people's scenes. Text only. ───

// SUN-EMPTY-PLACE-01: the crew who have died this run, oldest loss first. Rourke has lines of his own. `aboard` leaves out
// anybody who never got here.
function livesLost(aboard) { return state.dead.filter(who => who !== "rourke" && crew[who] && (!aboard || !["tomas", "jiro", "vess"].includes(who) || isRecovered(who))); }
// faction_split: the supper goes on, and somebody isn't at it.
function livesCupLine() {
  const lost = livesLost(true).map(who => crew[who].first);
  if (!lost.length) return "";
  const many = ["Three", "Four", "Five", "Six", "Seven", "Eight"][lost.length - 3];
  if (toldThird()) return lost.length === 1 ? `They've set out one cup too many. It's ${lost[0]}'s. Whoever did it has gone red, and nobody says a word.\n\n`
    : `They've set out ${lost.length === 2 ? `two cups too many, ${lost[0]}'s and ${lost[1]}'s` : `${many.toLowerCase()} cups too many`}. Whoever did it has gone red, and nobody says a word.\n\n`;
  if (toldAgain()) return lost.length === 1 ? `There's a cup on the rack that nobody takes down. It's ${lost[0]}'s. Somebody has washed it.\n\n`
    : `There are cups on the rack that nobody takes down. ${lost.length === 2 ? `One was ${lost[0]}'s, and one was ${lost[1]}'s.` : `${many} of them.`} Somebody has washed them.\n\n`;
  return lost.length === 1 ? `${lost[0]}'s cup is on its hook. Everybody reaches round it.\n\n`
    : `${lost.length === 2 ? `${lost[0]}'s cup is on its hook, and so is ${lost[1]}'s` : `${many} of the cups are still on their hooks`}. Everybody reaches round them.\n\n`;
}
// names_up: whoever this ship has lost has a circle already, on the other wall.
function livesOwnCircle() {
  const lost = livesLost().map(who => crew[who].first);
  if (!lost.length) return "";
  const names = whatRemainsJoinNames(lost), one = lost.length === 1;
  if (toldThird()) return `\n\nBefore you ever heard the reading, you'd passed ${one ? `a circle` : `some circles`} on the other wall.\n\nSela: ${names}. I did ${one ? `that one` : `those`} at the time. I did not wait for a list.`;
  return toldAgain() ? `\n\nBack by your door ${one ? `there was one circle` : `there were some`} on the other wall. You'd gone past without thinking.\n\nSela: ${one ? `That is` : `Those are`} ${names}. ${one ? `It is` : `They are`} not on Vess's list. I did not like to leave ${one ? `it` : `them`} until the end.`
    : `\n\nThere's ${one ? `one circle` : `a short row`} on the other wall, and the paint on it is dry.\n\nSela: That is ${names}. Nobody asked me for ${one ? `it` : `them`}. I could not wait until somebody did.`;
}

// time_pass: a small sign, before anything has been said. SUN-FEWER-TAPS-01: one of the two, by the telling.
function livesEarlyLine() {
  if (!eventOrderDrawn("act1")) return "";
  const [coat, circle] = livesEarlySigns().split(/(?=\n\n)/).reduce((two, line) => { two[/coat/.test(line) ? 0 : 1] = line; return two; }, ["", ""]);
  return toldAgain() && !toldThird() ? circle || coat : coat || circle;
}
function livesEarlySigns() {
  let t = "";
  if (toldThird()) {
    if (isAlive("lena") && isAlive("elias")) t += `\n\nLena put her hand into the torn pocket of her coat this morning, and it stopped. Somebody has sewn it up. She has asked the laundry, and it wasn't the laundry.`;
    if (isAlive("sela") && isAlive("mira")) t += `\n\nSomebody has painted a yellow circle on the underside of Mira's console. Sela must have lain on her back to do it. "It isn't authorized," says Mira. She hasn't touched it.`;
    return t;
  }
  if (toldAgain()) { // SUN-SECOND-TELLING-01
    if (isAlive("lena") && isAlive("elias")) t += `\n\nSomebody has mended the torn pocket of Lena's coat. She has written THANK YOU on the laundry door, and the laundry has written underneath it, WHAT FOR?`;
    if (isAlive("sela") && isAlive("mira")) t += `\n\nMira has found a yellow circle on the underside of her console. She has logged it as a fault. Under ACTION she has written NONE.`;
    return t;
  }
  if (isAlive("lena") && isAlive("elias")) t += `\n\nSomebody has mended the pocket of Lena's coat, with very small stitches. She has asked for her thanks to be passed on to the laundry. The laundry says it wasn't them.`;
  if (isAlive("sela") && isAlive("mira")) t += `\n\nSela has painted a yellow circle on the underside of Mira's console, where only Mira will ever see it. Mira has logged it as unauthorized and left it there.`;
  return t;
}

// act3_lethal_lena_clock: he asks this time.
function livesClockLine() {
  if (!isAlive("elias") || !["left", "watch"].includes(state.flags.lamp) || state.supplies < 8) return "";
  return `\n\nElias is in the doorway with a crate of sterile packs under one arm. The seals are on.

Elias: I haven't opened it. I'm asking.`;
}

// act3_lethal_lena_end: his answer to her death, when it is his to give.
function livesLenaEndReply() {
  if (!isAlive("elias")) return null;
  if (livesLove()) return { who: "elias", text: `Elias sits down on the second cot. He takes off his boots and puts them side by side on the floor, and he stays there until the watch changes. Then he puts them on again. "Medical's uncovered, Commander," he says. "I'll take nights."` };
  if (livesJealous()) return { who: "elias", text: `Elias asks if he can have her coat. He mends the pocket, and then he hangs the coat back up on its hook. "It was torn," he says.` };
  return null;
}

// act3_lethal_elias_order: who else is on the channel.
function livesOrderLine() {
  const f = state.flags;
  let t = "";
  if (livesLove()) t += isAlive("lena")
    ? `\n\nThe medbay channel has been open since the alarm. Nobody is saying anything on it. You can hear her breathing.`
    : `\n\nHe takes a pen out of his top pocket. It's Lena's. He gives it to you to hold, and he doesn't say until when.`;
  if (f.refusal === "ring" && isAlive("mira")) t += f.refusal_end === "order"
    ? `\n\nMira reads the gauge to him over the channel. She calls him Station B-four.`
    : `\n\nMira comes down the corridor and stops beside him. "Six minutes ten," she says. She stands on his side of the deck to say it.`;
  return t;
}
// He goes in without being ordered when there is nobody left for him to go home to.
function livesEliasVolunteers() { return livesLove() && !isAlive("lena"); }
function livesMiraTries() {
  return state.flags.refusal === "ring" && ["mine", "apart"].includes(state.flags.refusal_end) && isAlive("mira") && isAlive("elias");
}

// act3_lethal_elias_end: Lena, if they were together.
function livesEliasEndReply() {
  if (!livesLove() || !isAlive("lena")) return null;
  if (state.flags.lamp === "apart") return { who: "lena", text: `Lena asks what time it was. You tell her, and she writes it down. "We had nine minutes, when the watch changed," she says. "I never told him that I counted them."` };
  return { who: "lena", text: `Lena asks what time it was. You tell her, and she writes it down. "He did five hours on Tuesday," she says. "Straight through. I never told him. I was saving it up."` };
}

// warmth_meal, after Elias's line.
function livesMealLine() {
  return livesLove() && isAlive("lena") && isAlive("elias")
    ? `Lena puts her bowl down on the shelf next to where he stands. She does it at every meal now. She has stopped pretending it was the nearest shelf.\n\n` : "";
}

// file_spent: Elias turns on the Commander in front of the woman he sleeps beside, or the one he doesn't.
function livesFileLine() {
  if (!isAlive("lena")) return "";
  if (livesLove()) return `\n\nLena has moved her chair. She isn't sitting next to him, and she isn't sitting next to you. "I heard this at two in the morning," she says. "I told him it would keep until breakfast. It's kept for some time."`;
  if (livesJealous()) return `\n\nHe looks at everybody in the room while he reads, one after another, the way he was trained to. He doesn't look at Lena.`;
  return "";
}

// ─── The endings and What Remains. Text only. ───

function livesPairEnding() {
  const f = state.flags, lena = isAlive("lena"), elias = isAlive("elias");
  if (livesLove()) {
    if (lena && elias) return {
      left: `There is a lamp on in medbay most nights. There is a pair of boots under it.`,
      watch: `The roster still gives Elias and Lena the same night off. Neither of them has ever asked for it.`,
      apart: `Lena has the days and Elias has the nights. They overlap for nine minutes. Nobody books anything in medbay for those nine minutes.`
    }[f.lamp];
    if (elias) return `Elias sleeps in medbay now, on the second cot. He says somebody should.`;
    if (lena) return `Lena still does her charts at night. She has stopped turning the lamp away from the second cot.`;
    return "";
  }
  if (livesJealous() && lena) return {
    asked: elias ? `Elias still mends the pocket of Lena's coat. She leaves it out for him.` : `The pocket of Lena's coat has held. She checks it more often than she needs to.`,
    carried: `Lena mends the pocket of her own coat now. She's bad at it, and she won't be helped.`,
    told: `The pocket of Lena's coat is still torn. She has started carrying things in the other one.`
  }[f.lamp];
  return "";
}
function livesRefusalEnding() {
  const f = state.flags;
  if (f.refusal === "ring" && isAlive("mira")) return {
    mine: `There is a strip of yellow tape along the edge of Mira's desk. It is on your side.`,
    apart: isAlive("elias") ? `The tape is still down in engineering. There is a gap in it now, about as wide as a man carrying a box.` : `The tape is still down in engineering. Mira steps over it.`,
    order: isAlive("elias") ? `In engineering the tools still go from hand to hand, handle first. Nobody says what they are for.` : `Mira has kept the list of tools she handed him. She has never said what it is for.`
  }[f.refusal_end];
  if (f.refusal === "line" && isAlive("tomas") && isAlive("lena")) return {
    mine: `Tomas goes to clinic on the hour. Lena does his eyes in four seconds, and they are both still angry with you.`,
    apart: `You still do Tomas's eyes, twice a day. You have got it down to nine seconds.`,
    order: `Tomas still calls Lena "Doctor". He is always on time.`
  }[f.refusal_end];
  if (f.refusal === "door" && isAlive("lena") && isAlive("mira")) return {
    mine: `Lena and Mira eat at the same table again. They leave a space between them, and they both reach round it for the salt.`,
    apart: `Lena and Mira eat at the same table again. They leave a space between them, and they both reach round it for the salt.`,
    order: `Lena tells Mira everything a doctor is required to. Mira has kept the cards.`
  }[f.refusal_end];
  return "";
}
function livesNamesEnding() {
  // SUN-WEAK-SCENES-01: the last order about the circles (sun_payoff) comes after this one. SUN-WHOLE-RUN-01: it is about Sela's twenty-three, and these are left alone.
  if (state.flags.sun_doctrine === "scrubbed" && ["helped", "ours"].includes(state.flags.names_up)) return isAlive("vess")
    ? `The gray paint stopped where the spine starts. Dawnbreak's circles are still up. Vess walks along them at the same hour every night, and says the names.`
    : `The gray paint stopped where the spine starts. Dawnbreak's circles are still up, all in a row.`;
  return {
    helped: `The circles are still up along the spine. The last one isn't very round.`,
    ours: `The circles are still up along the spine, theirs and yours. There is a space at the end of the row. Nobody has said what it is for.`,
    scrubbed: `The wall along the spine has been scrubbed. In the right light you can still see them.`
  }[state.flags.names_up] || "";
}
// At most three, so that an ending does not turn into a list. The run's own stories (SUN-CREW-LIVES-02) go first.
function livesEndingLine() {
  return [...livesStoryEndings(), livesPairEnding(), livesRefusalEnding(), livesNamesEnding()].filter(Boolean).slice(0, 3).join("\n\n");
}

// The person you ended closest to, when that is Lena and she has somebody else as well.
function livesClosingLine(who) {
  return who === "lena" && livesLove() && isAlive("elias")
    ? `Lena puts out three cups at the end of her shift now. One is hers. One is for Elias, who says he doesn't want it and then drinks it. One is yours. When you don't come, she notes it in your chart.` : "";
}

// What Remains: one sentence, on the one person it belongs to. Text only.
function livesRemainsLine(who) { return livesRemainsFirst(who) + (who === "sela" ? listRemainsLine() : "") + monthsRemainsLine(who); } // SUN-SELA-ARC-01, src/scenes-137.js; SUN-TIME-PASSES-01, src/scenes-135.js
function livesRemainsFirst(who) {
  const f = state.flags;
  if (who === "lena" && livesLove()) return f.lamp === "apart" ? ` She had the days and Elias had the nights, on your order, and the lamp in medbay was out by ten.` : ` ${toldEnding("remains_lamp")}`;
  if (who === "elias" && f.packs) return ` He took eight sealed packs for Lena without an order, and signed for every one.`;
  if (who === "elias" && livesJealous()) return f.lamp === "asked" ? ` He mended the same pocket of Lena's every week, and in the end he took the coat to her himself.` : f.lamp === "carried" ? ` He mended the same pocket of Lena's every week, until you told her whose stitches they were.` : ` He mended the same pocket of Lena's every week, until you told him to leave it alone.`;
  if (who === "mira" && f.refusal === "ring") return ` She put a line of tape between herself and Elias, and measured what it cost him to go round.`;
  if (who === "mira" && f.refusal === "door") return ` She timed eleven minutes with her hand on the handle at B-four. She told Lena all of it.`;
  if (who === "tomas" && f.refusal === "line") return ` He couldn't look at Lena without counting who wasn't there. He knew it wasn't her doing.`;
  if (who === "vess" && f.names_up) return ` She read the last of Dawnbreak's names with somebody holding the brush.`;
  return hisRemains(who) || herRemains(who) || bandRemains(who) || blueRemains(who) || livesStoryRemains(who) || ordinaryRemains(who); // SUN-HIS-OWN-STORY-01, SUN-CREW-LIVES-02, SUN-UNUSED-ART-SCENES-01
}

// SUN-VOTES-FINALE-01: names_up, for all three tellings. The words of two of them are in src/tellings-5-last-order.js.
function namesText(w) {
  const f = state.flags;
  // SUN-EMPTY-PLACE-01; SUN-FEWER-TAPS-01: one of these: the circles for our own dead, the two of them and you, or the night on the wreck.
  const aside = firstSaid(livesOwnCircle().trim(), state.romance.sela && state.romance.vess && w.both, f.dawn_end && w.dawn);
  return [w.start, w.found + pressHandsLine(), aside, ["measured", "carried", "waited"].includes(f.dawn_door) ? w.straight : w.silent, w.ask].filter(Boolean).join("\n\n");
}

registerScenes({

  // Where every moment ends: on to the scene it stood in front of.
  // PRE: lives_next set by livesHandoff | WRITES: clears lives_next | DEATH: none | IMAGE: never rendered
  lives_back: {
    onEnter: () => {
      arcShut(); // SUN-FIRST-DATES-01, src/scenes-128.js
      const next = state.flags.lives_next;
      delete state.flags.lives_next;
      if (!next || !scenes[next] || next === "lives_back") return "act3_spine_next";
      const breath = alarmBreath(next); // SUN-OTHER-FOUR-01: something quiet, before whoever is next has theirs
      if (breath) return breath;
      if (callsMixed() && (OWN_ALARMS[state.flags.call_now] || Object.values(EVENT_GROUPS.calls.entries).includes(next))) return laterHandoff(eventHandoff(next)); // SUN-OTHER-FOUR-01: it was one of the late calls
      if (state.flags.lives_more) { // SUN-SELA-ARC-01, src/scenes-137.js: look again for whoever else's moment it stood in front of
        delete state.flags.lives_more;
        const more = livesHandoff(next);
        if (more !== next) return more;
      }
      if (LIVES_BEATS.packs_gone.due(next) && livesCast("packs_gone")) return livesHandoff(next); // SUN-TIME-PASSES-01: long_middle stood in front of the alarm that he takes the place of
      // SUN-PACKS-ROUTE-01: a moment with its own way back has only named the written route. The course map has still to
      // see it, or the stop after this rescue, and any rescue still to come, are lost.
      const on = Object.values(LIVES_BEATS).some(beat => beat.back === next) ? courseHandoff(eventHandoff(next)) : next;
      return laterHandoff(on); // SUN-CREW-LIVES-02: what a branch still owes, which this moment may have stood in front of
    },
    text: `The watch goes on.`,
    choices: [{ text: "Go on.", next: "act3_spine_next" }]
  },

  // PRE: leaving debt_notice, Lena and Elias living | WRITES: lamp by choice | DEATH: none
  // Two versions: they are together, or the Commander is with her and he has been mending her coat.
  // IMAGE: images/lena_elias_medbay_lamp.jpg (both of them), or REUSE images/quiet_elias.jpg
  lamp_on: {
    get image() { return livesTaken() ? "images/quiet_elias.jpg" : "images/lena_elias_medbay_lamp.jpg"; },
    onEnter: () => { if (!livesCast("lamp_on")) return "lives_back"; },
    text: () => {
      const told = toldOtherwise("lamp_on"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-02
      if (told) return told;
      const f = state.flags;
      if (livesTaken()) {
        return `It is after two in the morning when you pass medbay on your way back. Elias is sitting on the floor outside it. He has a doctor's coat across his knees, and he is putting small, tight stitches in the lining. He doesn't get up.

Elias: Hers. She tears the same pocket every week. She keeps an oxygen key in it. She thinks the laundry does it.

${state.romance.lena ? `Elias: I'm on the doors at night, Commander. I know who goes through them, and I know when they come out. I'm not reporting it. I'm saying I won't be reporting it.`
        : `Elias: You sat with her. All that time. I was on the doors. She laughed. I'd never heard it. ${isAlive("mira") ? `I had to ask Mira what the noise was.` : `It took me a minute to place the noise.`}`}

He bites off the thread.

You: Does she know?

Elias: No. I had a sentence ready. I've had it ready since the lower ring. It's not a good one. I was still working on it.

He holds the coat out to you. The pocket is perfect.`;
      }
      let t = `On your way back you pass medbay. It is very late, and there is a lamp on.

Elias Kane is asleep on the second cot, on his back with his mouth open. His boots are on the floor, side by side. You have never seen him with his boots off.

Lena is in the chair next to him, in her coat and not much else. She doesn't cover up, and she doesn't get up.

Lena: Keep your voice down. ${hasMark("lena", "declined") ? "That's forty minutes. He came in as you went out. I'd like to see what happens at an hour." : "That's four hours. He hasn't done four hours since launch. I'd like to see what happens at five."}\n\n`;
      t += {
        self: `Lena: It started when I had you in that bed${f.ring === "mask_kept" ? " for a day" : " with your lungs"}. He came in every hour to look at your oxygen. I said it would be the same number sitting down.`,
        vent: `Lena: It started after the lower ring. Mira wouldn't sit at a table with either of us, and you were eating in your quarters. So we sat at the same one.`,
        lent: `Lena: It started after you gave the ring our air. He came in at three in the morning to tell me how much there was left. The next night he came in and told me the same.`,
        cut: `Lena: It started after you cut that wall. He came in at three in the morning to give me the hull figure. The next night he came in and gave me the same figure.`
      }[f.crisis] || `Lena: It started with him giving me the hull figure at three in the morning. The next night he gave me the same figure.`;
      if (isAlive("mira")) t += `\n\nLena: He still goes past engineering on his way here. Every night. He thinks I don't know why. I don't mind it. It's on the way.`;
      if (hasMark("lena", "declined")) t += `\n\nLena: You were asked first. I want that noted, and then I want it never mentioned.`;
      t += `

She looks at the boots.

Lena: I have months, and he knows the number. He asked me for it in writing. Then he took his boots off.

It occurs to you that for the last four hours nobody on this ship has been counting exits.

Lena: It isn't a secret. We hadn't found the form for it. Have you got one?`;
      return t;
    },
    get choices() {
      if (livesTaken()) return [
        { text: "\"Give it to her yourself. And say the sentence.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { lamp: "asked" }, affinity: { lena: 2 }, trust: { elias: 10 },
          reply: [`He is in there for about a minute. He comes out without the coat.`, { who: "elias", text: `"She said thank you," says Elias. "She said she's known about the pocket since the second week. She said no." He thinks about it. "She was very decent. I'd sooner have been shot." He is on the doors at ten, the same as always.` }] },
        { text: "Take the coat. \"I'll see that she gets it.\"", next: "lives_back", flag: { lamp: "carried" }, affinity: { lena: 4 }, trust: { elias: -4 },
          reply: [{ who: "lena", text: `Lena puts it on. Her hand goes into the pocket and stops. "You didn't do this," she says. You tell her who did. She stands there for a while with her hand in the pocket. "Somebody ought to have told me," she says.` }] },
        { text: "\"That's not your job. Leave her mending alone.\"", next: "lives_back", effects: { integrity: 1, cohesion: -2 }, flag: { lamp: "told" }, trust: { elias: -8 },
          reply: [{ who: "elias", text: `"Understood, Commander," says Elias. He takes out every stitch. It takes him longer than putting them in. Then he hangs the coat on her hatch, with the pocket hanging open.` }] }
      ];
      return [
        { text: "Turn the lamp down a little, and take the door watch yourself.", next: "lives_back", effects: { cohesion: 3 }, flag: { lamp: "left" }, trust: { elias: 4, lena: 4 },
          reply: [`You count exits until six. It is harder than he makes it look.`, { who: "elias", text: `Elias finds you with his collar done up wrong. "How many?" he says. "Eleven," you say. "Twelve," says Elias. It is the nearest he will come to mentioning it.` }] },
        { text: "\"Put it on the roster. Same nights off, both of you.\"", next: "lives_back", effects: { cohesion: 4, integrity: -2 }, flag: { lamp: "watch" }, affinity: { elias: 6, lena: 6 },
          reply: [{ who: "lena", text: `"You want to schedule it," says Lena. She thinks about it, and while she's thinking she puts his boots together, side by side, where he'll find them. "Good," she says.` }] },
        { text: "\"Wake him up. I need the doors watched more than you need the company.\"", next: "lives_back", effects: { integrity: 3, cohesion: -3 }, flag: { lamp: "apart" }, lean: { future: 1 }, trust: { elias: -2, lena: -6 },
          reply: [`Lena puts her hand flat on his chest, and he is awake and standing. He looks at you. He looks at his boots.`, { who: "elias", text: `"Commander," says Elias.` }, `He has the doors every night from then on, and she has the days. The lamp in medbay is out by ten.`] }
      ];
    }
  },

  // PRE: lamp "apart", Lena's clock running out, eight supplies aboard | WRITES: entry clears dying.lena; every
  //   answer pays the eight supplies and writes packs | DEATH: none, this is the death he prevents
  // IMAGE: REUSE images/elias.jpg
  packs_gone: {
    image: "images/elias.jpg",
    onEnter: () => {
      if (!livesCast("packs_gone")) return "lives_back";
      delete state.dying.lena;
    },
    text: () => {
      let t = `The alarm is in medbay. By the time you get there it has stopped.

There are eight empty wrappers on the deck. They're from the sterile packs, the sealed ones, the ones that need your order. Lena is on the cot with a line in each arm. She is gray, and awake, and so angry that you can see it on her readings.

"My blood went over the red line at noon," she says. "I was going to put it to you tonight. There's a procedure." She turns her head. "That was mine, Elias. That was my death, and I had it in order."

Elias is standing at the foot of the cot. He still has the lid of the crate.

"You put me on the doors, Commander," he says. "Stores is a door."

Nobody says anything.

"Eight packs," he says. "I signed for them. I'd sooner you had me up for it than ask you and hear no."`;
      if (state.flags.vault_sacrifice === "future") t += `\n\nHe puts the lid down.\n\nElias: I've said feed the future. I've said it in front of everybody. I know what I've said.`;
      // SUN-THIRD-READING-01: the second key, in a run that opened with it (src/scenes-39.js).
      if (opensOtherwise() && state.flags.lena_authority === false) t += `\n\nThe key that she gave you is in your pocket. You feel for it. It's for a different cupboard. It was meant to stop the same thing.`;
      t += `\n\nOn the screen her trace has come back under the red line. It is staying there.`;
      return t;
    },
    choices: [
      { text: "\"It was the right call. Ask me next time.\"", next: "lives_back", effects: { supplies: -8, cohesion: 1 }, flag: { packs: "stood" }, trust: { elias: 8, lena: 4 },
        reply: [{ who: "elias", text: `"No," says Elias. He has thought about it. "I don't think I would, Commander. I'm telling you now so that it isn't a surprise."` }] },
      { text: "\"You took eight packs that belong to everybody. Tell them so, at supper.\"", next: "lives_back", effects: { supplies: -8, cohesion: 3 }, flag: { packs: "table" }, trust: { elias: -2 },
        reply: [{ who: "elias", text: `He stands up at supper and says it. "Eight sterile packs. I took them. They're in the doctor."` }, `For a while there is only the sound of spoons. Then somebody moves along the bench, and there is a gap, and Elias sits down in it. He only does it the once.`] },
      { text: "\"Hand me your keys. You're off stores.\"", next: "lives_back", effects: { supplies: -8, cohesion: -2 }, flag: { packs: "keys", elias_power: "limited" }, trust: { elias: -6 },
        reply: [{ who: "elias", text: `The keys are warm. "Worth it," says Elias.` }, { who: "lena", text: `Lena tells him to get out of her medbay. He gets as far as the other side of the door.` }] }
    ]
  },

  // PRE: the lower ring was vented; Mira and Elias living | WRITES: refusal and refusal_end by choice | DEATH: none
  // IMAGE: REUSE images/mira.jpg
  refuse_ring: {
    image: "images/mira_arms_folded.jpg", // SUN-UNUSED-ART-SCENES-01
    onEnter: () => { if (!livesCast("refuse_ring")) return "lives_back"; },
    text: () => toldThird() ? THIRD_LATE.refuse_ring() : `There is a strip of yellow tape across the engineering deck. Mira is on one side of it. Elias is on the other, with a tray of relays.

"He isn't to cross that," says Mira. "I've measured it. He can do his rounds without it. It adds forty seconds."

"She's had it down eight days," says Elias.

"I was at the board when the ring vented," says Mira. "You gave the order. He stood well clear of the panel, and he asked for it."

There is a yellow circle on the underside of her console. She's standing in front of it, with her arms folded.

"I can't work with him," she says. "I've tried to find the fault and fix it. There isn't a fault. I just can't."

Elias puts the tray down on the deck. He pushes it across the tape with his foot, and keeps the foot on his own side.`,
    choices: [
      { text: "\"It was my order. Be angry at me.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { refusal: "ring", refusal_end: "mine" }, affinity: { elias: 4 }, trust: { mira: -8 },
        reply: [{ who: "mira", text: `"I am," says Mira. "You're on a different list. It's longer."` }, `She peels up the tape. She doesn't throw it away. She sticks it down again along the edge of her own desk, on the side nearest the door you came in by.`] },
      { text: "\"There are four of us to run this ship. You'll work with him. That's an order.\"", next: "lives_back", effects: { integrity: 3, cohesion: -3 }, flag: { refusal: "ring", refusal_end: "order" }, trust: { mira: -3 },
        reply: [`Mira takes up the tape and works with him. She passes him tools handle first. She never tells him what any of them are for.`, { who: "elias", text: `"It's fine," says Elias, when you ask. He has started eating before he goes down there.` }] },
      { text: "\"Keep the tape. I'll carry things across it.\"", next: "lives_back", effects: { cohesion: 1, integrity: -2 }, flag: { refusal: "ring", refusal_end: "apart" }, trust: { mira: 6 },
        reply: [`You do it twice a day. On the fourth day Elias gives you a reel of thread and a needle to take over. There is a tear in her sleeve.`, { who: "mira", text: `"Return to sender," says Mira. You carry the thread back. It is some time before either of you notices that she has kept the needle.` }] }
    ]
  },

  // PRE: Jiro died when the Commander moved the shared line to Lena; Tomas and Lena living | WRITES: refusal and
  //   refusal_end by choice | DEATH: none
  // IMAGE: REUSE images/tomas.jpg
  refuse_line: {
    image: "images/tomas.jpg",
    onEnter: () => { if (!livesCast("refuse_line")) return "lives_back"; },
    text: () => `Tomas is sitting on the floor of the growing bay with his head back, putting drops in his eyes. He misses. He tries again, and waters his ear.

Lena is in the hatchway with her arms folded.

"It takes me four seconds," she tells you. "I've told him that. He has two corneas like frosted glass, and he's watering his ear."

"I'll manage," says Tomas.

"You won't."

"Then I'll not manage." He wipes his neck. "There was one line, Commander, and there were two of them on it. I know she never asked. But Jiro and I had a good long argument saved up, the kind you keep for a slow year. And I look at her, and all I can see is that she's here."

"I didn't ask for it," says Lena. "I told the Commander not to. It's written down."

"I know it is," says Tomas. "I had it read to me. It doesn't help."`,
    choices: [
      { text: "\"She didn't move the line. I did.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { refusal: "line", refusal_end: "mine" }, affinity: { lena: 4 }, trust: { tomas: -8 },
        reply: [{ who: "tomas", text: `"I know who moved it," says Tomas. "I was coming to you. I was working up to it." He holds the bottle out, to nobody in particular.` }, { who: "lena", text: `Lena takes it. It takes four seconds.` }] },
      { text: "\"You need your eyes, and she's the doctor. Go to clinic.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { refusal: "line", refusal_end: "order" }, trust: { tomas: -4 },
        reply: [`Tomas goes to clinic. He is on time. He thanks her, and he calls her Doctor.`, { who: "lena", text: `"I've had patients spit at me," says Lena afterward. "It was friendlier."` }] },
      { text: "\"Give me the bottle. I'll do it.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { refusal: "line", refusal_end: "apart" }, trust: { tomas: 5 },
        reply: [`You do it twice a day. The first time takes you half an hour. The next morning there is a drawing of an eye on the hatch, with an arrow. It isn't signed.`, { who: "tomas", text: `On the eighth day Tomas asks you to hold the drawing up close, where he can see it. He looks for a long time. "She draws well," he says.` }] }
    ]
  },

  // PRE: Lena and Elias were together and he died at Station B-four; Lena and Mira living | WRITES: refusal and
  //   refusal_end by choice | DEATH: none
  // IMAGE: REUSE images/lena.jpg
  refuse_door: {
    image: "images/lena.jpg",
    onEnter: () => { if (!livesCast("refuse_door")) return "lives_back"; },
    text: `Mira has burned her hand, and Lena is dressing it. She does it properly. She does it without a word.

"She hasn't spoken to me for six days," says Mira. "She uses cards."

There is a stack of them on the tray. The top one says OTHER HAND.

"The door at B-four has a handle on each side," says Lena, to you. "He was on one side of it, and she was on the other."

"You can't open it until the pressure is flat," says Mira. "He said that. It was his rule. He was eleven minutes past the end of his feed when it went flat. I timed it. I had my hand on the handle."

Lena finishes the bandage and cuts the tape. She turns over a card. It says NEXT.`,
    get choices() { const left = state.flags.alarm_elias === "stayed"; return [ // SUN-TWO-ALARMS-01: nobody had sent him
      { text: left ? "\"I left him in there. She only kept his rule.\"" : "\"I sent him in there. She only kept his rule.\"", next: "lives_back", effects: { cohesion: 2 }, flag: { refusal: "door", refusal_end: "mine" }, affinity: { mira: 4 }, trust: { lena: -8 },
        reply: [{ who: "lena", text: `"I know ${left ? "who left him" : "whose order it was"}," says Lena. "I'm not speaking to you either. You hadn't noticed. You're never ill." Then she drops the cards in the bin and takes hold of Mira's wrist. "Does that hurt?"` }, { who: "mira", text: `"Yes," says Mira. "Good," says Lena, and loosens it.` }] },
      { text: "\"You're her doctor. Talk to her. That's an order.\"", next: "lives_back", effects: { integrity: 2, cohesion: -2 }, flag: { refusal: "door", refusal_end: "order" }, trust: { lena: -3 },
        reply: [{ who: "lena", text: `Lena tells Mira the dose, the interval and the side effects. She tells her all of them, in alphabetical order.` }, { who: "mira", text: `"I preferred the cards," says Mira.` }] },
      { text: "Pick up the cards. \"I'll read them out.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { refusal: "door", refusal_end: "apart" }, trust: { lena: 4, mira: 4 },
        reply: [`KEEP IT DRY, you read. COME BACK THURSDAY. The last one has been in the stack for some time. The corners have gone soft. WAS HE FRIGHTENED.`, { who: "mira", text: `"No," says Mira. "He told me that I was standing in a draft."` }] }
    ]; }
  },

  // PRE: after the crisis, Sela and Vess living | WRITES: names_up by choice | DEATH: none
  // Dawnbreak's dead are not counted, and only their one fact each is printed, never a name.
  // IMAGE: images/sela_vess_circles.jpg
  names_up: {
    image: "images/sela_vess_circles.jpg",
    onEnter: () => { if (!livesCast("names_up")) return "lives_back"; },
    text: () => {
      const told = toldOtherwise("names_up"); // SUN-SECOND-TELLING-02, SUN-THIRD-RUN-03
      if (told) return told;
      return namesText({
        start: `The all-ship speaker wakes you. It's Vess, reading out everybody who was on her ship. She reads a name, and then she says one thing about them. After each one there's a gap, and in the gap there's a small wet scraping sound.

Vess: Couldn't whistle. Took sugar. Owed me a pencil.`,
        dawn: `You have heard this once before, with your hand on a cold lever. Nobody else has.`,
        found: `You find them in the spine. Vess is walking backward with the handset on a long wire. Sela's on her knees in front of her with a brush. There's a yellow circle on the wall for each name. They go back round the bend, and you can't see where they start.

Vess: I used to do this by myself. It takes half as long with two. No. It takes longer, actually. I don't know why I said that.`,
        both: `Sela: We have also compared notes about you.\n\nVess: It was very informative.`,
        straight: `There's one left. Vess presses the key.\n\nVess: My mother. Stand up straight.\n\nSela starts that one a little higher than the rest.`,
        silent: `There's one left. Vess presses the key.\n\nVess: My mother.\n\nThen she doesn't say anything. The whole ship can hear her not saying it. Sela waits with the brush up. She looks as if she could wait all night.`,
        ask: `Sela: We did not ask you first. May we finish?`
      });
    },
    asks: () => [
      { who: "vess", say: "Who are they all?", answer: "Vess: Dawnbreak's crew. They're all dead but me. I've read the list out every night, so that it gets read." },
      { who: "sela", say: "Aren't your knees sore?", answer: "Sela: Yes. They are only knees." },
      { who: "sela", say: "Who said that you could?", answer: "Sela: We filled in a form. It asks who authorized it. We wrote, both of us." }
    ].filter(ask => isAlive(ask.who)),
    choices: [
      { text: "\"Carry on. Is there a second brush?\"", next: "lives_back", effects: { cohesion: 4 }, flag: { names_up: "helped" }, affinity: { sela: 5, vess: 5 },
        reply: [{ who: "sela", text: `There is. Sela holds your wrist for the first half of it, and then she lets go. It doesn't come out round.\n\nSela: It is recognizable.` }] },
      { text: "\"When you've done hers, do ours.\"", next: "lives_back", effects: { cohesion: 4 }, flag: { names_up: "ours" }, lean: { living: 1 }, trust: { sela: 4, vess: 4 },
        reply: [`They start with Rourke. Vess reads the name and waits, and nobody has a fact ready. It is a while before somebody comes on the channel from another deck. He whistled, they say. In the docking tube. It drove everyone mad.`, { who: "vess", text: `Vess: Noted.\n\nShe presses the key and reads his name again, with that after it.` }] },
      { text: "\"Turn it off. People are asleep. And scrub the wall.\"", next: "lives_back", effects: { integrity: 2, cohesion: -3 }, flag: { names_up: "scrubbed" }, trust: { sela: -6, vess: -6 },
        reply: [`They scrub from opposite ends. When they meet in the middle they look at each other and start to laugh, and they can't stop. Neither of them will tell you why. The yellow doesn't all come off.`] }
    ]
  }
});

// The Commander is with Lena, or kept her company once: then Elias has only the coat.
function livesTaken() { return !!state.romance.lena || hasMark("lena", "held_only"); }
