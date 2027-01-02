// Sunsplitter — crew-history.js
// SUN-YOU-AND-THEM-01 (L-108, Manraj 2026-12-30): on a crew member's page, what the two of you have done this run, how things
// stand, and what can still happen. The board over it says the same in a word or two under each name.
//
// WHERE IT COMES FROM: the hours are read from the Backlog (src/engine-backlog.js), which keeps every screen of the run and the
//   order given on it, so a run begun before this has its history too. How things stand, and what is left, are worked out from
//   the gates that the scenes themselves use. Nothing is guessed: a door that is listed can still be opened, and one that has
//   shut is not (scripts/sun-playerflow-crew-history-checks.mjs plays whole runs to hold both to that).
// STATE WRITES: none. Nothing is remembered, and no save changes.
// SPOILERS: what is left is named by where to look for it, never by what happens there. What comes by itself says only that.

// The scenes that belong to somebody, and what to call them. The private hours keep their names in src/private-hours.js.
const CREW_HOURS = {
  lena: {
    unfit: "She signed you off duty", unfit_hers: "Her day off",
    intro_lena: "The first talk, outside medbay", aftermath: "What her chart says", lena_dying: "What she asked for", prom_make_lena: "The tube on the wall",
    almost_lena: "Whiskey, up to the first line", act3_lethal_lena_clock: "The alarm in medbay", clock_marrow: "Awake for it", locker_tag: "What was in Rourke's pocket",
    room_surgery: "The clean room", stop_lighter: "The hospital lighter", pregnancy_check: "Her work face", date_lena: "A haircut", close_lena: "The handover sheet",
    close_lena_late: "After the crisis", quarrel_lena: "The quarrel over her watch", mend_lena: "The roster, on the floor", share_lena: "Three chairs, with Elias",
    press_lena: "Her name on the slate", home_lena: "After that hour", prom_line: "One line for the pump", drift_medbay: "Medbay, without weight", poppies: "The tray behind the beans",
    dose: "The dose, and Mira's seven hours", dose_late: "The pen torch", pair_triage_chart: "Tomas on the chart"
  },
  elias: {
    locked_in: "The night he locked you all in", off_duty: "Off duty",
    sofa: "Got a sofa stuck in the corridor", sofa_out: "Tried to get the sofa out",
    intro_elias: "The keys to the gun locker", past_leak: "What he knows about you", lead_prompt: "How you'd run it", history_elias: "Where Rourke was hit", prom_make_elias: "The Deck Four seal",
    act3_lethal_elias_order: "The order for Deck 4", aftermath_seal: "The hatch that he'd passed", pair_shield_cold: "After Mira", coat_measure: "A piece of string",
    coat_done: "The gray coat", rob: "His left boot", rob_night: "The boot, that night", rob_back: "The boot comes back", stripe: "The tin of yellow paint", stripe_late: "The stripe on the door", plate: "Eating standing up",
    plate_late: "The clean plate", file_drawer: "The page in the drawer", file_second: "His key, not yours", stop_mirror: "The other ship", room_suits: "The suit room",
    act2_tether_hand_elias: "He went out on the line", share_lena: "Three chairs, with Lena", jar_open: "The bang under your bunk", pair_seal_ledger: "The argument with Tomas", reply_ready: "Tube 3",
    tug_trunks: "The box that caught up"
  },
  mira: {
    cold_water: "The hot water", six_percent: "The heater",
    quiet_mira: "Waking her at the console", act2_tether_hand_mira: "She went out on the line", prom_make_mira: "The printout, underlined twice", favor_mira: "The cage on Deck 2",
    records_changeorders: "Two pages nobody signed", vess_signal: "The signal that wasn't noise", act3_lethal_mira_board: "The shudder in the drive", almost_mira: "Two seat cushions",
    tune: "The music box", hair: "The fault that she'd found", room_lathe: "The machine shop", date_mira: "Three hundred and six stars", close_mira: "The graph in her locker",
    close_mira_late: "After the crisis", quarrel_mira: "The quarrel over the valve", mend_mira: "The list, and the blanket", share_mira: "The third log, with Jiro", press_mira: "Her name on the slate",
    home_mira: "After that hour", spoon: "The warming cabinet", spoon_late: "The noise complaint", sunlamp: "Nine minutes of yellow light", dose: "The seven hours she lost",
    pair_burn_archive: "Her and Jiro, one screen", custody_severed: "She went out with the cutter", commit_planet: "The blank line on her clipboard"
  },
  tomas: {
    confession: "What he owned up to", penance: "What he was sorry for",
    sofa_new: "His first night aboard", sofa_out: "Tried to get the sofa out",
    act2_spine_next: "His first list", hold_bolts: "The vault's deck bolts", prom_make_tomas: "Sprouts in a tin", quiet_tomas: "Socks on the bench", tomas_break: "The same bowl, three times",
    act3_lethal_tomas_cost: "The collar on the annex", pot: "The tin of dirt", pot_up: "Something came up in it", tap: "The galley tap", tap_flood: "The flood", cards_table: "Cards in the galley",
    pair_grudge_settle: "Him and Jiro, not speaking", pair_seal_ledger: "The argument with Elias", eaten: "What he ate", eaten_row: "One green blade", pair_triage_chart: "Lena's chart"
  },
  amara: {
    wire: "The wire off the fire alarm", wire_after: "Two minutes ten", your_voice: "An order in your voice", her_voice: "Her own voice",
    hydroponics: "The half-dead bay", quiet_amara: "Between the roots", water_joint: "Behind the bean rack", prom_make_amara: "Counting seedlings", empty_berths: "The empty berths",
    almost_amara: "A trowel each", pair_favor_confront: "Who you keep favoring", room_kitchen: "The big kitchen", tug_tree: "The lemon tree", jar: "Somebody under your bunk", jar_open: "The bang at four in the morning",
    date_amara: "The swing in the cargo well", close_amara: "Holding the key", close_amara_late: "After the crisis", quarrel_amara: "The quarrel over your supper", mend_amara: "One pot, very late",
    press_amara: "Her name on the slate", home_amara: "After that hour", breath_garden: "She cut the garden down", poppies: "Eleven poppies", poppies_spent: "The row about the poppies", spoon: "The warming cabinet",
    plate: "Making Elias sit down", dark_named: "The dark, and a name"
  },
  jiro: {
    rounded: "The last figure", rounded_after: "Six pages, one answer", two_for_it: "The lamp that has a hook", full_house: "The spare chair",
    sofa_new: "His first night aboard", sofa_out: "Tried to get the sofa out",
    vault_count: "Counting outside the vault", book_slate: "The slate behind the heater", book_bet: "A clean corner of the slate", star: "It has moved", lander: "Beep, beep, crunch",
    lander_crowd: "A crowd at the landing", lander_down: "The last landing", bearing: "The error at the end of the corridor", sill: "The obstruction", sill_late: "The locked door", observation_nightshift: "The chart, on the night shift",
    drift_blister: "The stars, standing still", share_mira: "The third log, with Mira", pair_grudge_settle: "Him and Tomas, not speaking", pair_burn_archive: "Him and Mira, one screen",
    pair_fix_track: "His fix, and Vess's track", half_second: "Half a second", turn_pass: "The road back"
  },
  sela: {
    red_light: "Tape over a red lamp", red_light_after: "Thirty-one things", ladle: "The ladle", ladle_hers: "Whose ladle it is",
    list_string: "The ball of string", quiet_sela: "The lamp, and the tin", prom_make_sela: "What she would like to know", act2_tether_hand_sela: "She went out on the line", act3_vault_face: "At the vault door",
    frame_twice: "Her question about the doors", list_lines: "The card in the pocket", list_words: "What the card says", list_boat: "The boat that came to a lamp", list_chart: "The circles, on a chart",
    filters_stencil: "The name on the filter", room_cinema: "Forty seats", almost_sela: "Behind the steps", date_sela: "A shape that isn't a circle", close_sela: "The argument at nineteen hundred",
    close_sela_late: "After the crisis", quarrel_sela: "The quarrel, and the wall", mend_sela: "Your side of the table", share_sela: "The form, with Vess", press_sela: "Her name on the slate", home_sela: "Two circles",
    custody_shared: "The second key", sunlamp: "Nine minutes of yellow light", eaten: "What Tomas told her", request: "The request, with Vess", circle_brush: "Number one"
  },
  vess: {
    good_night: "Good night to a buoy", good_night_after: "The radio, turned off", mugs: "The third mug", six_mugs: "After the mugs",
    dawn_door: "The door that wasn't a fault", dawn_room: "Her cabin", dawn_loose: "Letting Dawnbreak go", vess_boarding: "She came aboard", vess_offer: "What she asked you", vess_transmission: "The last long message",
    radio_desk: "The spare half of the headset", radio_first: "Year five", dawn_box: "The complaints box", dawn_slips: "The complaints box, again", dawn_hum: "Twenty-six steps", dawn_leave: "Annual leave",
    words: "Radio check", words_right: "The words she'd got wrong", blue: "Her board game", blue_log: "Another game", date_vess: "Something at your hatch", close_vess: "Your headset, on its hook",
    close_vess_late: "After the crisis", quarrel_vess: "The quarrel over the headset", mend_vess: "The back off your headset", share_vess: "Asking her again", press_vess: "Her name on the slate", home_vess: "After that hour",
    noise: "Under the console", request: "The form that she made", rounds: "Two sets of footsteps", pair_fix_track: "Her track, and Jiro's fix"
  }
};

// Whose scene a screen was, for this person, or "".
function crewHourTitle(who, id) {
  if (id === "sofa_new" && sofaFirst() !== who) return ""; // Tomas or Jiro, whoever came aboard first
  if (id === `date_${who}` && loveDate(id)) return loveDate(id).kept; // SUN-ROMANCE-AGAIN-01
  const own = CREW_HOURS[who]?.[id] || ([].concat(HANGOUTS[id]?.who || []).includes(who) && HANGOUTS[id].title); // a hang-out has its title in src/free-time.js's table
  if (own) return own;
  const hour = PRIVATE_HOURS[id];
  return hour && (hour[0] === who || hour[0] === "amara_tomas" && ["amara", "tomas"].includes(who)) ? hour[1] : "";
}
// What the two of you have done, oldest first: [{ title, order }]. An hour of several screens is one line, with the last order that
// was given in it. The screen that is on now is not history yet.
function crewHistory(who) {
  const out = [], entries = runBacklog.entries || [];
  entries.forEach((entry, at) => {
    const title = crewHourTitle(who, entry.s);
    if (!title || entry.c === null && at === entries.length - 1) return;
    const last = out[out.length - 1];
    if (last && last.title === title && last.at >= at - 2) { last.at = at; last.order = entry.c || last.order; }
    else out.push({ title, order: entry.c || "", at });
  });
  return out;
}

// ─── What can still happen ───

// Three clocks, from the soonest to stop to the last. The corridor's hours are counted (SPINE_HOURS_ALL), though the quiet night before
// the crisis has doors of its own. The evenings go on until the late corridor has been left. A story that has begun, and what comes by
// itself, goes on until the ship has met about the last order.
function crewWasAt(...ids) { return ids.includes(state.scene) || (runBacklog.entries || []).some(entry => ids.includes(entry.s)); }
function crewStoriesOver() { return !!state.flags.final || crewWasAt("faction_split", "final_choice"); }
function crewCorridorOver() { return state.flags.spine_late === "done" || !!state.flags.junctionChoice || crewWasAt("offshift_open") || crewStoriesOver(); }
function crewEveningsOver() { return !!state.flags.evening_off || crewCorridorOver(); }
function crewHoursOver() { return crewCorridorOver() || (spineQuiet(SPINE_HOURS_ALL) && state.scene !== "lull"); }
// How a romance stands: [a word or two for the board, a sentence for their page, whether anything can still begin].
function crewRomance(who) {
  const { flags: f, romance, promises } = state, her = crew[who].first;
  if (!ROMANCEABLE.includes(who) && who !== "vess") {
    if (who === "tomas" && romance.amara_tomas) return ["a night, with Amara", "You've had a night with him and Amara."];
    if (who === "tomas" && eveningWalkIn() && !crewEveningsOver()) return ["", "There may be a night with him and Amara, if you go to the growing bay late.", true];
    return ["", "There's no romance with him, only friendship."];
  }
  if (romance.sela && who === "sela" && selaPaintedOut()) return ["it's over", `You were together. That stopped on the day that you painted over her circles.${promises.sela === "broken" ? " You broke your promise to her, too." : ""}`]; // call 4170
  if (romance[who]) return ["together", promises[who] === "broken" ? "You're together, and you broke your promise to her." : "You're together."];
  if (promises[who] === "broken" && who === "amara" && romance.amara_tomas) return ["let down", "You've had a night with her and Tomas, and you broke your promise to her."];
  if (promises[who] === "broken") return ["let down", "You broke your promise to her. Nothing can begin between you now, in this run."];
  if (shareToCome(who)) return ["perhaps", `${her} is with ${crew[ARC_SHARES[who].with].first}. They may both ask you in.`, true];
  if (who === "vess" && hasMark("vess", "declined")) return shareToCome("sela") || !f.share_sela && !state.romance.sela && isAlive("sela") && !crewHoursOver()
    ? ["you said no", "She asked you, and you said no. There's one way back, and it goes through Sela.", true] : ["you said no", "She asked you, and you said no. That's settled, for this run."];
  if (hasMark(who, "declined")) return ["you said no", "She asked, and you said no. That's settled, for this run."];
  if (hasMark(who, "held_only")) return ["stayed close", "You stayed with her for an evening, and left it there. That's settled, for this run."];
  if (who === "amara" && romance.amara_tomas) return ["a night, with Tomas", "You've had a night with her and Tomas."];
  if (who === "lena" && livesLove() && !isAlive("elias") && !romanceOpen(who)) return ["was with Elias", "She was with Elias, and he's dead. She isn't looking for anybody else."]; // call 4171
  if (!romanceOpen(who)) return ["with somebody", `${her} is with somebody else.`];
  if (who === "vess" && !vessEvening()) return ["romance open", "Romance is open. She'll ask you herself.", true];
  if (who !== "vess" && !eveningFirst(who)) return ["", "There isn't time left for anything to begin."];
  if (crewEveningsOver()) return ["", "Nothing began between you, and the quiet evenings are over for this run."];
  if (courted(who)) return ["been out together", `You've been out with ${her} once. Go to her on a quiet evening, when her lamp is on.`, true]; // SUN-DATE-FIRST-01
  if (dateFirst(who)) return ["romance open", who === "lena" && !state.past_known ? "Romance is open. Ask her for an evening when she tells you how she is, or go to her on a quiet one." : "Romance is open. Go out with her on a quiet evening, when her lamp is on.", true];
  return ["romance open", who === "lena" && !state.past_known ? "Romance is open. Stay with her when she tells you how she is, or go to her on a quiet night." : "Romance is open. Go to her on a quiet night, when her lamp is on.", true];
}
// Two of them who have talked about you, or still might.
function shareToCome(who) { return !!ARC_SHARES[who] && !crewHoursOver() && shareOpen(who); }

// What is left with somebody: a list of sentences. Where to look, and never what it will be.
function crewAhead(who, page = false) { // page: without what stands over it on their page, to be tapped
  if (!isAlive(who)) return [];
  const f = state.flags, out = [], hours = !crewHoursOver(), early = state.crisisPath == null;
  const did = tag => hasMark(who, tag), him = ["elias", "tomas", "jiro"].includes(who), they = him ? "He" : "She", them = him ? "him" : "her";
  const [, romance, open] = crewRomance(who), now = page ? freeTimeButtons(who).map(btn => btn.__ssChoice.next) : [], offered = (...ids) => ids.some(id => now.includes(id));
  if (open) out.push(romance);
  if (state.romance[who]) {
    const next = !crewCorridorOver() && arcNext(who);
    if (next === "date") out.push(`An hour out with ${them}. Find ${them} in your free time, if ${they.toLowerCase()} doesn't come for you first.`);
    else if (next) out.push(`There's more to come between you. Find ${them} in your free time.`);
    else if (f.close === who && !f.close_end && !crewStoriesOver()) out.push(`There's more to come between you. ${they}'ll come to you.`);
    if (EVENING_WHO.includes(who) && eveningAgain(who) && !crewEveningsOver()) out.push(`A second night. Go to ${them} on a quiet night, when ${them} lamp is on.`);
  }
  if (hours && early && !did("bonded") && !did("bond_skipped")) {
    if (who === "elias" && !offered("bond_elias")) out.push("A quiet hour with him, and no orders. Find him in your free time.");
    if (who === "tomas" && !f.quiet_tomas_done && !offered("bond_tomas", "quiet_tomas")) out.push("An hour with him, over cards or over nothing. Find him in your free time.");
    if (who === "jiro" && !offered("bond_jiro")) out.push("A night at the star tracker with him. Find him in your free time.");
  }
  if (hours && who === "tomas" && cardNightOpen() && !f.cards_night && (did("bonded") || did("bond_skipped") || f.quiet_tomas_done)) out.push("His card game, in the galley.");
  if (hours && who === "jiro" && did("bonded") && !f.jiro_gap) out.push("He's awake later than he says. Find him in your free time.");
  if (hours && who === "vess") {
    if (!f.radio) out.push("A night watch with her, on the radio.");
    if (!f.vess_bunk) out.push("She hasn't got a berth of her own yet.");
  }
  const story = { ...HIS_FIRST, ...HER_FIRST }[who], end = { elias: "coat_end", tomas: "pot_end", jiro: "star", mira: "tune_end", amara: "jar_end", vess: "words_end" }[who];
  if (story && eventOrderDrawn("act1")) {
    if (f[story] && !f[end] && !crewStoriesOver()) out.push(`You've begun something with ${them} that isn't finished. ${they}'ll come back to it.`);
    else if (!f[story] && early && !f.lull && [...hisStories(), ...herStories()].includes(who)) out.push(`${they} has something to show you. ${they}'ll come to you.`);
  }
  if (ownHas(OWN_STORIES[who][0])) { // SUN-OWN-STORY-01
    if (f[`want_${who}`] && !f[`had_${who}`] && !crewStoriesOver()) out.push(`What you said to ${them} isn't the end of it. ${they}'ll come back to you.`);
    else if (!f[`want_${who}`] && early && !f.lull && !ownShut(who)) out.push(`${they}'s about to do something without asking you.`);
  }
  if (f[OWN_ALARMS[who]] && !f[`${OWN_ALARMS[who]}_end`] && !crewStoriesOver()) out.push(`${they} hasn't got over that alarm. ${they}'ll come back to it.`); // SUN-WHOSE-ALARM-01
  if (state.promises[who] === "made" && !crewStoriesOver()) out.push(`You gave ${them} your word, and it hasn't been tested yet.`);
  if (!f.junctionChoice && !f.final && HOUR_OPEN[who]?.() && (!crewWasAt("offshift_open") || hourAsked(who))) out.push(withYou(who) ? `An hour off shift, near the end. ${they}'ll be one of those who ask for it.` : `An hour off shift, near the end. ${they}'ll ask for it, if you haven't had much time for ${them}.`); // src/last-hour.js
  return out;
}

// ─── The board and the page ───

// A word or two under each name on the board.
function crewWordFor(who) {
  if (!isAlive(who)) return "dead";
  if (who === "rourke") return "";
  const [word] = crewRomance(who);
  if (word) return word;
  if (state.promises[who] === "broken" && !(who === "elias" && state.flags.file_late)) return "let down"; // he and you put it right (src/scenes-78.js)
  if (hasMark(who, "bonded")) return "a friend";
  const now = opinionOf(who);
  return now === "unsure" ? "" : OPINION_WORDS[now]; // SUN-OPINIONS-01, src/opinions.js
}
// How many hours stand on the page before "Show all".
const CREW_HOURS_SHOWN = 4;
function crewHistoryHtml(who) {
  if (who === "rourke" || !state.flags.priority && !runBacklog.entries?.length) return "";
  const alive = isAlive(who), her = crew[who].first, done = crewHistory(who), ahead = crewAhead(who, true), [, stand, open] = crewRomance(who);
  const row = h => `<li><b>${escapeHtml(h.title)}</b>${h.order ? `<span>${escapeHtml(h.order)}</span>` : ""}</li>`;
  const past = done.slice().reverse(), rest = past.slice(CREW_HOURS_SHOWN); // the newest first: that is what is looked for
  const marks = alive ? crewMarkWords(who) : "";
  const card = html => `<section class="crew-card">${html}</section>`; // SUN-PLAIN-SCREENS-01
  const stands = [alive ? (open ? "" : stand) : "", alive ? opinionSentence(who) : "", { kept: "You kept your promise.", declined: "You made no promise.", broken: alive && /broke your promise/.test(stand) ? "" : "You broke your promise." }[state.promises[who]] || ""].filter(Boolean).map(escapeHtml).join(" ");
  return (alive || stands ? card(`<h3>You and ${escapeHtml(her)}</h3><p class="crew-stand">${stands}</p>` + (alive ? opinionWhyHtml(who) : "")) : "") +
    (alive ? card(`<h4>What's left</h4>${ahead.length ? `<ul class="crew-ahead">${ahead.map(line => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : `<p class="crew-none">Nothing more that you can start, in this run.</p>`}`) : "") +
    card(`<h4>What you've done</h4>` +
    (done.length ? `<ol class="crew-past" reversed>${past.slice(0, CREW_HOURS_SHOWN).map(row).join("")}</ol>${rest.length ? `<details class="crew-past-more"><summary>Show ${rest.length} more</summary><ol class="crew-past">${rest.map(row).join("")}</ol></details>` : ""}` : `<p class="crew-none">No time alone together yet.</p>`) +
    (runBacklog.gap ? `<p class="crew-none">The start of this run wasn't kept, so something may be missing here.</p>` : "") +
    (marks ? `<p class="crew-marks">${escapeHtml(marks)}</p>` : ""));
}
