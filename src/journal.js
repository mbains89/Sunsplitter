// Sunsplitter — journal.js
// SUN-JOURNAL-01 (Manraj 2027-01-01: "Maybe a journal of quests or something like that could help keep tracked of things going on?").
// What's going on, in plain words: what is open, with who it's about and your last order in it, and what is over below that. It opens from the book
// in the top bar, as a view of the Menu's sheet (src/menu-sheet.js). The book has a dot while something in it is new.
//
// WHERE IT COMES FROM: the run's own flags, so an older save has its journal too, and the Backlog (src/engine-backlog.js) for the scenes that
//   leave no flag, for your orders, and for which came last. Nothing is guessed: a line says only what a screen has said in every telling.
// SPOILERS: a thread is there once the player has met it, and never says what will come. What a screen has written to the run before its words have
//   been read is held back: the journal keeps what it said until they have been (journalRead).
// STATE WRITES: none. What is new is kept while the page is open, and no save changes.
//
// To add a thread: a call of `add` in journalThreads (or a row in JOURNAL_STORIES for a small story with a first and a second half).
//   add(id, who, title, words, over, scenes): who = crew keys, for the faces; scenes = the opening of the ids of its scenes.

const JOURNAL_SHIP = `<span class="journal-ship"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 4 5 8 5 12H7c0-4 1-8 5-12zM7 12l-3 5h3M17 12l3 5h-3M10 19v2M14 19v2"/></svg></span>`;
const JOURNAL_OVER_SHOWN = 5;
const JOURNAL_SAYS_ORDER = ["ring", "vault", "seeds", "love"]; // their words already say what you ordered, or it means nothing by itself
let journalNow = null;  // what the journal says: [{ id, who, title, words, over, scenes }]
let journalSeen = null; // what of it has been looked at, as { id: key }; null until the run on screen has been met

// A promise, in the words that are true in every telling (ENDING_MEMORIES, src/engine-endings.js, has them too).
const JOURNAL_PROMISES = {
  lena: "You promised Lena that you'd never let somebody else die to keep her alive.",
  elias: "You promised Elias that he'd hear it first, if the last words from Deck 4 came back.",
  mira: "You promised Mira that the living would decide what happens, and not the old rules.",
  tomas: "You promised Tomas that the living would come before the vault.",
  amara: "You promised Amara that you'd never let the air out with one of you on the wrong side.",
  sela: "You promised Sela that you wouldn't let the others blame her."
};

// Small stories of the crew: [flag of the first half, flag of the second, who, title, its scenes].
const JOURNAL_STORIES = [
  ["want_lena", "had_lena", "lena", "Lena signed you off duty", "unfit"],
  ["want_elias", "had_elias", "elias", "Elias locked you all in one night", "locked_in off_duty"],
  ["want_mira", "had_mira", "mira", "Mira and the hot water", "cold_water six_percent"],
  ["want_tomas", "had_tomas", "tomas", "What Tomas owned up to", "confession penance"],
  ["want_amara", "had_amara", "amara", "Amara used your voice", "your_voice her_voice"],
  ["want_jiro", "had_jiro", "jiro", "Jiro, up at four in the morning", "two_for_it full_house"],
  ["want_sela", "had_sela", "sela", "Sela and the ladle", "ladle"],
  ["want_vess", "had_vess", "vess", "Vess broke a mug", "mugs six_mugs"],
  ["wire", "wire_end", "amara", "The fire in the growing bay", "wire"],
  ["rounded", "rounded_end", "jiro", "Jiro's wrong number", "rounded"],
  ["red_light", "red_light_end", "sela", "The red lamp that Sela hid", "red_light"],
  ["good_night", "good_night_end", "vess", "What Vess said good night to", "good_night"],
  ["coat", "coat_end", "elias", "Elias is making something", "coat_"],
  ["pot", "pot_end", "tomas", "Tomas's tin of dirt", "pot"],
  ["tune", "tune_end", "mira", "Mira's music box", "tune hair"],
  ["jar", "jar_end", "amara", "Amara's jar, in your cabin", "jar"],
  ["words", "words_end", "vess", "Words Vess has only read", "words"],
  ["refusal", "refusal_end", "lena mira", "Lena won't speak to Mira", "refuse_"],
  ["poppies", "poppies_end", "lena amara", "The poppies in the growing bay", "poppies"],
  ["sunlamp", "sunlamp_end", "mira sela", "The yellow light in the corridor", "sunlamp"],
  ["rounds", "rounds_end", "vess elias", "Vess follows Elias at night", "rounds"],
  ["half", "half_end", "mira jiro", "Two clocks that don't agree", "half_"],
  ["plate", "plate_end", "elias amara", "Elias gives his food away", "plate"],
  ["dose", "dose_end", "lena mira", "Lena put Mira to sleep", "dose"],
  ["noise", "noise_end", "vess mira", "Mira mended the wrong thing", "noise"],
  ["bearing", "bearing_end", "jiro sela", "Jiro's error, and Sela", "bearing"],
  ["request", "request_end", "vess sela", "Vess wants to hold Sela's hand", "request"],
  ["stripe", "stripe_end", "elias sela", "Yellow stripes and yellow circles", "stripe"],
  ["spoon", "spoon_end", "mira amara", "Amara's fan keeps breaking", "spoon"],
  ["phrases", "phrases_end", "vess amara", "Vess is learning Irish manners", "phrases"],
  ["sill", "sill_end", "tomas jiro", "Tomas sleeps at Jiro's door", "sill"],
  ["minutes", "minutes_end", "", "The secret meetings", "minutes"],
  ["cat", "cat_end", "", "Somebody is feeding a cat", "cat"],
  ["ifme", "ifme_end", "", "The list on the galley wall: IF IT'S ME", "ifme"],
  ["sofa", "sofa_end", "elias", "The sofa in the corridor", "sofa"],
  ["tap", "tap_end", "", "The galley tap", "tap"],
  ["rob", "rob_end", "elias", "Elias's left boot", "rob"],
  ["lander", "lander_end", "jiro", "Jiro's landing game", "lander"]
];

// ─── What there is to say ───

function journalThreads() {
  const again = state.flags.patch === "aborted" && state.flags.final === "hold"; // the planet was given up, and the last order is still to come
  const f = again ? { ...state.flags, final: undefined } : state.flags, out = [], saw = crewWasAt, dead = who => state.dead.includes(who), here = state.scene, done = crewStoriesOver();
  const add = (id, who, title, words, over, scenes) => out.push({ id, who: who.split(" ").filter(k => k && crew[k]), title, words: words.replace(/\s+/g, " ").trim(), over: !!over, scenes: scenes.split(" ") });
  const inOne = (...ids) => ids.some(id => here.startsWith(id));

  // Where she's going.
  if (f.priority || f.final || saw("status")) {
    const ordered = { hold: "You've ordered her to the planet with no star.", comfort: "You're staying out here, and using the last of the fuel to live well.", transmission: "You're sending one last message, and then going quiet.",
      turn: "You've turned her round, for Earth.", endure: "No destination. You're keeping everybody alive, a day at a time." }[f.final];
    add("course", "", "Where the ship is going", again ? "You gave up on the planet. You have to choose again." : ordered || (saw("act3_reckoning_briefing") || f.course_briefed
      ? `There's one planet that you can reach. It has no star. The ship can try it once, between day 181 and day 184. ${f.vault_sacrifice === "living" || f.crisis === "vent" ? "You can't land there any more, but you could still go." : "Before then, you have to decide if you'll go."}`
      : f.planet === "committed" ? `You've set a course for a planet that has no star. It's a long way off, and ${f.crisis === "vent" ? "you can't land there any more" : "nobody knows yet if you can land"}.`
        : "Nobody has chosen a place to go yet. There's nothing written under Destination."), !!f.final, "priority_planet commit_planet act3_reckoning_briefing final_choice");
  }
  if (f.vault_priority || f.vault_sacrifice || saw("vault_reveal")) {
    const then = { future: "When it failed, you saved the vault, and the crew went cold.", living: "When it failed, you saved the crew's ring, and some of the embryos were lost.",
      split: "When it failed, you shared out what was left, and both were hurt.", behind: "When it failed, you saved the vault. Everybody sleeps behind it now, where it's warm." }[f.vault_sacrifice] ||
      { future: "So far, you've put the vault first.", living: "So far, you've put the crew first.", both: "So far, you're paying for both out of the stores." }[f.vault_priority] || "";
    add("vault", "", "The embryos, or the crew", `The vault had 140,006 embryos in it when you left. There isn't enough power for them and for the crew. ${then}`, !!f.final, "vault_reveal vault_sacrifice arc_fork faction_split");
  }

  // The first day, and the emergencies.
  if (f.rourke) add("rourke", "", "Marcus Rourke", "He was hurt when the docking ring tore open on the first night, and he died on the first day.", true, "dying rourke_");
  if (f.crisis || saw("crisis")) {
    const lost = f.crisis === "vent" ? ["amara", "jiro", "sela"].filter(who => dead(who) && /^vented (with the lower ring|at twenty)$/.test((state.deathCause || {})[who] || (who === "jiro" ? "" : "vented at twenty"))) : [], in_ = ["amara", "jiro", "sela"].filter(isAlive), on = !f.crisis || inOne("ring_channel", "cut_out", "other_side", "self_risk");
    if (on) add("ring", in_.join(" "), "Trapped on the lower ring", `The air has stopped on the lower ring, and the door has jammed. ${inWords(in_.map(crewFirstName))} ${in_.length === 1 ? "is" : "are"} shut in behind it. ${{ cut: "You've ordered the door cut open, to get them out.", self: "You've gone in yourself, to get them out.", lent: "You're giving them the ship's air, so that Sela can cut her own way out." }[f.crisis] || "There are less than four minutes of air in there."}`, false, "crisis ring_channel cut_out other_side self_risk vent");
    else add("ring", lost.join(" ") || "amara sela", "The lower ring", `The air stopped on the lower ring, with people shut in. ${{ vent: "You let the rest of the air out, to save the ship.", cut: "You had the door cut open.", self: "You went in for them yourself.", lent: "You gave them the ship's air, and Sela cut the way out." }[f.crisis]} ${lost.length ? `${inWords(lost.map(crewFirstName))} died.` : "Everybody got out."}`, true, "crisis ring_channel cut_out other_side self_risk vent");
  }
  const after = saw("breath_after", "custody_after") || done || !!f.junctionChoice;
  if (saw("act3_crisis_declare") || state.crisisPath != null) {
    const air = state.crisisPath === "breath", worst = inOne("breath_", "custody_", "posts", "press_", "prom_price", "before_breath", "before_custody");
    const over = after || !!(f.breath_answer || f.custody_answer) && !worst;
    add("crisis", "", state.crisisPath == null ? "The air, and the vault's heat" : air ? "The air is going bad" : "The vault is too warm", over ? (air ? "Something was growing in the air pipes. The air is clean again." : "The vault couldn't get rid of its heat. It's cool again.")
      : state.crisisPath == null ? "Two things have failed at once. Something is growing in the air pipes, and the vault can't get rid of its heat. There's one pump, and it can only mend one of them."
        : air ? "The pump went to the vault. Something is still growing in the air pipes, and you have to clean them by hand." : "The pump went to the air. The vault still can't get rid of its heat, and you have to save it by hand.", over, "act3_crisis_declare breath_ custody_ posts press_");
  }
  for (const [who, title] of [["elias", "The air going out on Deck 4"], ["mira", "The drive that overheated"], ["tomas", tomasPaysForVault() ? "The door behind the vault" : "The garden that came loose"]]) {
    const ids = { elias: "act3_lethal_elias", mira: "act3_lethal_mira", tomas: "act3_lethal_tomas" }[who], first = { elias: "act3_lethal_elias_order", mira: "act3_lethal_mira_board", tomas: "act3_lethal_tomas_cost" }[who];
    if (!saw(first)) continue;
    const died = dead(who) && saw(`act3_lethal_${who}_end`);
    add(`alarm_${who}`, who, title, here === first ? "It's happening now, and it needs an order from you." : died ? `${crewFirstName(who)} died, putting it right.` : "It was stopped in time.", here !== first, ids);
  }
  for (const [stat, title, words] of [["supplies", "Food is running out", "The shelves are nearly bare."], ["integrity", "The hull is failing", "The hull can't take much more."]])
    if (state[stat] < 25 && !f.final) add(stat, "", title, words + dryRule(stat), false, stat === "supplies" ? "dry_food stores_bare" : "dry_hull hull_spent");

  // Who was left outside on the first night, and the voice on the radio.
  const outside = (who, title, lost, first, left, home) => {
    if (!saw(first) && !isRecovered(who) && !leftBehind(who)) return;
    const turn = here === `left_${who}`;
    add(who, who, title, isRecovered(who) ? home : turn ? `${lost} You've gone on without ${who === "vess" ? "her" : "him"}. There's still time to turn back.` : leftBehind(who) ? left : lost, !turn && (isRecovered(who) || leftBehind(who)), { tomas: "act2_tether left_tomas trouble_lamps trouble_drums trouble_refuse", jiro: "act3_reckoning left_jiro trouble_quiet trouble_live trouble_page", vess: "vess_signal vess_boarding left_vess trouble_word trouble_mike trouble_beacon" }[who]);
  };
  outside("tomas", "Tomas, in the garden that tore off", "Tomas is alive, in a part of the ship that tore off on the first night. It's falling behind, and soon nobody will be able to catch it.", "act2_tether_sighting", "You didn't go back for him. He died out there.", "He was alive, in a part of the ship that tore off on the first night. You went back, and brought him aboard.");
  outside("jiro", "Jiro, in the cut-off dome", "Jiro is alive, in the navigation dome that was cut off on the first night. Reaching him takes the fuel that you've been saving to stop with.", "act3_reckoning_pattern", "You didn't spend the fuel to reach him. He died out there.", "He was alive, in the navigation dome that was cut off on the first night. You spent the fuel, and got him out.");
  outside("vess", "Vess, calling on the radio", "Vess has been alone on a wreck called Dawnbreak for six years. She's asking to come aboard. Meeting her takes fuel that you won't get back, and her radio has to run on your power.", "vess_signal", "You didn't take her aboard. She died out there.", "She'd been alone on a wreck called Dawnbreak for six years. You took her aboard.");
  if (f.manifest_exposed || f.manifest_lie) add("seeds", "tomas", "The seeds that Tomas ate", `Alone out there, he ate about a third of the seeds that were meant for the first field. ${f.manifest_lie ? "You wrote it down as lost in the breach, and covered for him." : "You had the crew told."}`, f.manifest_exposed || f.eaten_row || dead("tomas") || done, "act2_tether_manifest act2_tether_truth act2_tether_lie eaten");
  if (f.signal || saw("transmission")) {
    const tug = { berthed: "It was a small tug, with two dead people in it. They'd been trying to reach you. You brought them aboard.", stripped: "It was a small tug, with two dead people in it. They'd been trying to reach you. You took what was useful.",
      answered: "It was a small tug, with two dead people in it. They'd been trying to reach you. You answered them, and let it go.", shut: "It was a small tug. You took its fuel, and left the hatch shut." }[f.tug];
    add("call", "", "The voice on the radio", tug || (!f.signal ? "Somebody is calling, over and over, from a place that isn't on any chart. Going to look costs fuel and days." : f.signal === "chase" ? "Somebody is calling, over and over. You've gone to look." : "Somebody was calling, over and over, from a place that isn't on any chart. You didn't go."), tug || f.signal && f.signal !== "chase", "transmission tug_");
  }

  // What nobody aboard can explain.
  const known = nightList(nightJoin([...nightList(f.night_known), ...nightList(f.night_found)]));
  if (known.length || f.night_door && f.night_door !== "open") {
    const told = f.night_door && f.night_door !== "open";
    add("night", "", "What tore the ship on the first night?", told ? "It was a boat. Twelve people who'd been left behind had caught up with you, and they couldn't stop." : `Something tore the docking ring open, and nobody aboard knows what. You've found ${known.length === 1 ? "one thing" : `${numberWord(known.length)} things`} that might say.`, told, "door_six door_told");
    if (!told) out[out.length - 1].list = known.map(id => NIGHT_CLUES[id].board);
  }
  if (f.departure_truth || f.cascade_truth || saw("boarding_stories", "reply_ready")) {
    const why = saw("reply_ready") || !!f.order_by;
    add("launch", isAlive("elias") ? "elias" : "", "Why the ship left without its passengers", why ? "The ship did it, by mistake. It asked if it could shut the door, nobody answered, and it took that for a yes."
      : `The door was shut while people were still waiting to board. Nobody aboard agrees on why.${f.cascade_truth ? " The records say that some people knew what was coming, long before they said so." : ""}`, why, "boarding_stories arc_future_3 records_changeorders reply_ready aftermath_seal");
  }
  if (Object.keys(f).some(key => /^list_|^circle_/.test(key)) || f.sun_doctrine || saw("list_string", "arc_living_2", "sun_payoff")) {
    const end = { scrubbed: "You had them painted over.", doctrine: "You had hundreds more painted, so that nobody can tell which are real.", silent: "You left them on the walls." }[f.sun_doctrine];
    const what = f.list_told ? "They mark the power line to the vault. The people who sent her meant a man to come and cut it, and she didn't know." : f.list_read || saw("list_lines") ? "They mark the way from the main hatch to the vault, all along its power line." : dead("sela") ? "She painted them all over the ship, from a card that she was given. She thought that it was a blessing." : "She paints them all over the ship, from a card that she was given. She thinks that it's a blessing.";
    const boat = f.list_boat ? " You've met the boat that was sent for him." : f.list_chart ? " There's a small boat following the ship. It was meant for him." : "";
    add("circles", "sela", "Sela's yellow circles", what + (end ? ` ${end}` : boat), end, "list_ arc_living_2 sun_payoff names_up");
  }

  // You and them.
  if (f.past || saw("past_leak")) {
    const kept = { yielded: "He told everybody, and you gave him the keys for a while.", outvoted: "He told everybody, and they gave him command for a while.", held: "He told everybody, and you kept command." }[f.file];
    add("file", "elias", "What Elias knows about you", `He has a file on how you got your place on this ship. ${kept || (dead("elias") ? "He died without reading it out." : f.berth_told ? "You told everybody yourself." : f.final ? "He never read it out." : "If the crew comes apart, he'll read it out to them.")}`, kept || dead("elias") || f.berth_told || f.final, "past_leak history_elias file_");
  }
  if (f.clock_known || state.dying.lena || saw("aftermath")) add("lena", "lena", dead("lena") ? "Lena" : "Lena is dying", dead("lena") ? "On the first night she went in for Rourke with no suit on. She died of it."
    : `On the first night she went in for Rourke with no suit on, and there was something in the air. ${f.clock_known ? "She was given ninety to a hundred and twenty days." : "She has months, and not years."}`, dead("lena"), "aftermath lena_dying act3_lethal_lena clock_ offshift_lena");
  for (const [who, words] of Object.entries(JOURNAL_PROMISES)) {
    const how = state.promises[who], gone = dead(who);
    if (!["made", "kept", "broken"].includes(how)) continue;
    add(`promise_${who}`, who, `Your promise to ${crewFirstName(who)}`, `${words} ${how === "kept" ? "You kept it." : how === "broken" ? "You broke it." : gone ? `${crewFirstName(who)} died before it was put to the test.` : done ? "It was never put to the test." : "It hasn't been put to the test yet."}`, how !== "made" || gone || done, { lena: "prom_make_lena prom_line", elias: "prom_make_elias prom_deck4", mira: "prom_make_mira prom_direct", tomas: "prom_make_tomas", amara: "prom_make_amara prom_vent", sela: "prom_make_sela prom_price" }[who]);
  }
  for (const who of ROMANCEABLE) if (state.romance[who]) {
    const name = crewFirstName(who), row = f.close === who && f.quarrel && !f.mend && !f.close_end;
    add(`love_${who}`, who, `You and ${name}`, dead(who) ? `You were together. ${name} died.` : who === "sela" && selaPaintedOut() ? "You were together. That stopped on the day that you painted over her circles." : row ? "You're together, and you've quarreled. You haven't made it up yet." : state.promises[who] === "broken" ? "You're together, though you broke your promise to her."
      : `You're together.${!crewCorridorOver() && arcNext(who) ? " There's more to come. Find her in your free time." : ""}`, dead(who) || who === "sela" && selaPaintedOut(), `date_${who} close_${who} quarrel_${who} mend_${who} press_${who} home_${who}`);
  }
  if (state.romance.amara_tomas) add("love_two", "amara tomas", "You, Amara and Tomas", "The three of you had a night together.", true, "romance_amara_tomas");
  if (f.vote || saw("hands_up")) add("vote", "", "The crew voted against you", f.vote_end || done ? "They voted at supper to change an order of yours, and it's been settled." : f.vote_how ? "They voted at supper to change an order of yours. You've answered, and they'll come back to it." : "They've voted at supper to change an order of yours. They want to know if you'll let it stand.", f.vote_end || done, "hands_");
  const matter = { roll: ["The names that the ship calls", "The ship asks every morning for the people who never came aboard."], dream: ["The dream that they all had", "The crew have all been having the same dream."], tooth: ["Your bad tooth", "You have a toothache, and it isn't getting better."] }[f.matter];
  if (matter && (f.matter_one || saw(`${f.matter}_one`))) add("matter", "", matter[0], f.matter_end ? "" : matter[1], f.matter_end || f.final, `${f.matter}_`);
  for (const [first, last, who, title, scenes] of JOURNAL_STORIES) if (f[first]) {
    const people = who.split(" ").filter(k => crew[k]), gone = people.length && people.some(dead);
    add(first, who, title, f[last] ? "" : gone ? `${inWords(people.filter(dead).map(crewFirstName))} died before it was finished.` : "", f[last] || gone || done, scenes);
  }
  return out;
}

// ─── What is new ───

// Every word of the screen has been read: what its scene wrote to the run is no secret any more.
function journalRead() {
  return !answerUnread() && (turnPages ? turnAt >= turnPages.length - 1 : !sceneReveal);
}
const journalKey = thread => `${thread.over ? "over" : "open"} ${thread.title}`;
function journalUpdate() {
  const game = document.getElementById("game-screen"), book = document.getElementById("btn-journal");
  if (!game || !book || game.classList.contains("hidden")) return;
  if (!journalNow || journalRead()) journalNow = journalThreads();
  if (!journalSeen) journalSeen = Object.fromEntries((runBacklog.entries.length > 1 || runBacklog.gap ? journalNow : []).map(thread => [thread.id, journalKey(thread)])); // a run that is taken up again has nothing new in it
  const fresh = journalNow.filter(journalIsNew).length;
  book.classList.toggle("has-new", fresh > 0);
  book.setAttribute("aria-label", fresh ? `Journal, ${fresh} new` : "Journal");
}
function journalIsNew(thread) { return !["supplies", "integrity"].includes(thread.id) && journalSeen[thread.id] !== journalKey(thread); } // the two that come and go have their numbers in the top bar

// ─── The page ───

// Scenes whose names begin like a thread's, and that belong to another.
const JOURNAL_NOT = { aftermath: ["aftermath_seal"], rounds: ["rounds_elias"], act3_reckoning: ["act3_reckoning_briefing"], act2_tether: ["act2_tether_manifest", "act2_tether_truth", "act2_tether_lie"] };
// Where in the run a thread was last on a screen, and the last order that was given there.
function journalLast(thread) {
  const entries = runBacklog.entries || [], own = id => thread.scenes.some(start => id.startsWith(start) && !(JOURNAL_NOT[start] || []).some(other => id.startsWith(other)));
  let at = -1, order = "";
  entries.forEach((entry, i) => { if (own(entry.s)) { at = i; if (entry.c && !/^(Go on|Continue)\.$/.test(entry.c)) order = entry.c; } });
  return { at, order, here: own(state.scene) };
}
function journalRowHtml(thread) {
  const { order } = thread.last, faces = thread.who.slice(0, 2);
  return `<li class="journal-row${thread.fresh ? " journal-new" : ""}"><span class="journal-faces${faces.length > 1 ? " journal-two" : ""}">${faces.length ? faces.map(faceCrop).join("") : JOURNAL_SHIP}</span><div>` +
    `<h4>${escapeHtml(thread.title)}${thread.fresh ? " <em>New</em>" : ""}</h4>${thread.words ? `<p>${escapeHtml(thread.words)}</p>` : ""}` +
    (thread.list ? `<ul>${thread.list.map(line => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : "") +
    (order && !JOURNAL_SAYS_ORDER.includes(thread.id.split("_")[0]) ? `<p class="journal-order"><b>You:</b> ${escapeHtml(order)}</p>` : "") + `</div></li>`;
}
function journalHtml() {
  const rows = (journalNow || []).map(thread => ({ ...thread, last: journalLast(thread), fresh: journalIsNew(thread) }));
  const by = (a, b) => b.last.here - a.last.here || (b.id === "course") - (a.id === "course") || b.last.at - a.last.at;
  const open = rows.filter(row => !row.over).sort(by), over = rows.filter(row => row.over).sort((a, b) => b.fresh - a.fresh || b.last.at - a.last.at), rest = over.slice(JOURNAL_OVER_SHOWN), head = sceneHead(state.scene);
  return (head ? `<p class="journal-here"><span>${head.place ? `Now · ${escapeHtml(head.place)}` : "Now"}</span>${escapeHtml(head.title)}</p>` : "") +
    `<h3>Still open</h3>${open.length ? `<ul class="journal-list">${open.map(journalRowHtml).join("")}</ul>` : `<p class="journal-none">Nothing yet. What you start, promise or find out is kept here.</p>`}` +
    (over.length ? `<h3>Settled</h3><ul class="journal-list journal-over">${over.slice(0, JOURNAL_OVER_SHOWN).map(journalRowHtml).join("")}</ul>${rest.length ? `<details><summary>Show ${rest.length} more</summary><ul class="journal-list journal-over">${rest.map(journalRowHtml).join("")}</ul></details>` : ""}` : "") +
    (runBacklog.gap ? `<p class="journal-none">The start of this run wasn't kept, so some of your orders may be missing here.</p>` : "");
}
// The Menu's sheet asks for it as the view opens (showMenuView, src/menu-sheet.js). Looking at it makes it old.
function openJournalPage() {
  journalUpdate();
  const html = journalHtml();
  (journalNow || []).forEach(thread => { journalSeen[thread.id] = journalKey(thread); });
  journalUpdate();
  return html;
}
function openJournal() { return openMenuSheet("journal"); }

(function wireJournal() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  onScreenChange({ after() {
    const game = document.getElementById("game-screen");
    if (!game || game.classList.contains("hidden") || state.scene === "wake" && runBacklog.entries.length < 2) journalNow = journalSeen = null; // another run may come next
    journalUpdate();
  } });
  // Reading on is a tap or a key. What they do is done by the time that this looks.
  for (const kind of ["click", "keyup"]) document.addEventListener(kind, () => setTimeout(journalUpdate, 0), true);
})();
