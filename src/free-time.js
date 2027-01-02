// Sunsplitter — free-time.js
// SUN-FREE-TIME-01 (Manraj 2026-12-30): when nothing needs you, you see everybody aboard, tap whoever you'd like to spend it with, and
// get what the two of you can do now. It was a page to read, and a list of doors to scroll through.
//
// - The scenes still say what can be done, as ever: the buttons in #choices are theirs, with their prices, flags and ways on. A button
//   that belongs to somebody is put on that person's page (#crew-sheet-now) and hidden in the list. What belongs to nobody, and the way
//   out, stay in the list under the faces. So nothing that a door offered is lost, and a save made here before opens the same.
// - SUN-ALIVE-SHIP-01 (Manraj 2027-01-01): the faces are on the ship, each in a room (src/ship-alive.js). The row of them that is made here is
//   for a phone held sideways.
// - FREE_DO gives each way on a short name, and says whose it is where the button itself doesn't (`alive`, `aliveAll`). One that isn't
//   in the table shows its own words. A way on that belongs to two people is on both their pages.
// - Everybody is the same size and in the same place each time, and the dead come last. Somebody with nothing for you now is there, and says so. The dead have no
//   picture, and nobody is shown before they've come aboard.
// STATE WRITES: none.

// Where there is time to spend, and what the screen asks.
const FREE_TIME = {
  crew_walk: "Who do you look in on?",
  act3_spine_next: "Who do you want to see?",
  intimacy_window: "Whose door do you knock on?",
  spine_late: "Who do you want to see?",
  offshift_open: "Who gets your last free hour?"
};
const FREE_DO = {
  bond_elias: ["Sit with him"], bond_tomas: ["Play cards"], quiet_tomas: ["Sit with him"], bond_jiro: ["Watch the stars"], jiro_gap: ["He's up late"],
  cards_table: ["Join his card game"], radio_desk: ["Share her radio watch"], vess_bunk: ["Find her a bunk"],
  bond_mira: ["Spend the night"], bond_amara: ["Spend the night"], bond_sela: ["Spend the night"], bond_lena: ["Spend the night"], romance_lena_1: ["Spend the night"], vess_offer: ["Go up to the blister"],
  pursuit_mira: ["Another night"], pursuit_amara: ["Another night"], pursuit_sela: ["Another night"], pursuit_lena: ["Another night"],
  romance_amara_tomas: ["Join them, late", "amara", "tomas"],
  date_lena: ["Let her cut your hair"], date_mira: ["Go on a date"], date_amara: ["Go on a date"], date_sela: ["Let her draw you"], date_vess: ["Go on a date"],
  close_lena: ["Sit with her"], close_mira: ["See her locker"], close_amara: ["Help her"], close_sela: ["Your appointment"], close_vess: ["Answer her"],
  quarrel_lena: ["She's angry"], quarrel_mira: ["She's angry"], quarrel_amara: ["She's hurt"], quarrel_sela: ["She's angry"], quarrel_vess: ["She's hurt"],
  mend_lena: ["Make it up"], mend_mira: ["Make it up"], mend_amara: ["Make it up"], mend_sela: ["Make it up"], mend_vess: ["Make it up"],
  close_lena_late: ["Sit up with her"], close_mira_late: ["Hear her out"], close_amara_late: ["Go and see"], close_sela_late: ["Stay at the table"], close_vess_late: ["Let her in"],
  share_lena: ["Join them", "lena", "elias"], share_mira: ["Join them", "mira", "jiro"], share_sela: ["Join them", "sela", "vess"],
  pair_shield_cold: ["Have it out", "elias"], pair_favor_confront: ["Hear her out", "amara"], pair_grudge_settle: ["Settle a quarrel", "tomas", "jiro"], pair_seal_ledger: ["Settle a quarrel", "elias", "tomas"],
  pair_burn_archive: ["Settle a quarrel", "mira", "jiro"], pair_fix_track: ["Settle a quarrel", "jiro", "vess"],
  quiet_amara: ["Look in on her"], quiet_mira: ["Wake her"], quiet_sela: ["Look in on her"],
  offshift_lena: ["Answer her", "lena"], offshift_elias: ["Let him in", "elias"], offshift_mira: ["Meet her", "mira"], offshift_tomas: ["Eat with him", "tomas"], offshift_amara: ["Go to her", "amara"],
  offshift_jiro: ["Hear his numbers", "jiro"], filters_stencil: ["Her ritual", "sela"], offshift_vess: ["See what she's kept", "vess"],
  // Something of their own that they have for you (OWN_OPEN, src/scenes-145.js).
  unfit: ["Hear what she's written"], unfit_hers: ["Ask how she is"], locked_in: ["When did he sleep?"], off_duty: ["Is he sleeping?"], coat_measure: ["Stand still for him"], coat_done: ["See what he's made"],
  cold_water: ["What has she turned off?"], six_percent: ["See the heater"], tune: ["See what she's made"], hair: ["Bring her music box"], confession: ["Have supper with him"], penance: ["Hear the rest"],
  pot: ["Take his tin"], pot_up: ["Show him what grew"], your_voice: ["Who's on the intercom?"], her_voice: ["Look in on her"], jar: ["What's in her jar?"], jar_open: ["Open the jar"],
  two_for_it: ["Help him find the ship"], full_house: ["The four o'clock fix"], star: ["Why is he running?"], ladle: ["What's she hiding?"], ladle_hers: ["Ask about the ladle"],
  mugs: ["See what she broke"], six_mugs: ["Look in on her"], words: ["Hear her read"], words_right: ["Hear her get it right"],
  wire_after: ["Why the bells?"], rounded_after: ["Why is he late?"], red_light_after: ["Ask about the tape"], good_night_after: ["Sit by the radio"],
  // Nobody's in particular: these stay in the list, and so does a noise that you don't know the reason for.
  warmth_meal: ["Eat with everybody"], warmth_music: ["Follow the music"], warmth_laughter: ["Follow the laughter"], outside_lock: ["Mend the hull"], book_slate: ["Find out what's rattling"],
  baths_evening: ["The baths"], cinema_evening: ["The cinema"], drift_bell: ["A work order"], the_bunks: ["The hammering"], empty_berths: ["The empty berths"]
};
// An order that only a later run has (src/other-orders.js) goes by its own words, and stays in the list: nobody's page has it.
function newOrder(c) { return !!(c.flag && c.flag.others); }
const FREE_AROUND = ["book_slate", "lead_prompt"];

// SUN-HANG-OUT-01: things to do with somebody that can be picked at any time. A file of scenes adds its own: the scene's id, whose page it's
// on (`who`), two to four words for it (`title`), the button (`text`), and any condition of its own (`open`). It takes one
// of the corridor's hours, and it's there once a run. Of the things to do with a friend (`friend`) one waits on each page at a time: the one that you
// haven't had, or had longest ago (friendRows, src/free-time-again.js). Each scene leaves by lives_back.
const HANGOUTS = {};
function hangoutsDone() { return flagList("hangouts"); }
// After the late crisis somebody may have an arm in a sling (postsHurt, src/scenes-144.js), bandaged hands, or a cough (the hour that hurt, src/scenes-141.js).
// What they couldn't do like that isn't offered. Your own hands count as well.
const HANG_ARMS = ["wrestle_elias", "ball_tomas", "race_sela", "trolley_lena"], HANG_HANDS = ["cards_jiro", "noodles_jiro", "kettle_mira", "drop_mira", "darts_lena", "tins_vess"];
function hangoutHurts(id) {
  const who = HANGOUTS[id].who, f = state.flags, arms = HANG_ARMS.includes(id), worn = f.press === "sent" && f.press_who === who || f.press === "spared" && f.press_for === who;
  return arms && (worn || pressHandsYou() || postsHurt().some(at => at.who === who)) || HANG_HANDS.includes(id) && (pressHands(who) || pressHandsYou()) || id === "run_vess" && worn && pressAir();
}
// What somebody has of their own for you comes first (ownReady, src/scenes-145.js), and takes an hour like the rest. The four that
// hisHours counts (src/scenes-136.js) have theirs already.
function hangoutDoors(late = state.scene === "spine_late") {
  const done = hangoutsDone(), had = visitsDone(), taken = new Set(), doors = [];
  if (!spinePaced() || spineQuiet(late ? SPINE_HOURS_ALL : SPINE_HOURS)) return doors;
  for (const own of CREW_ORDER.map(ownReady).filter(Boolean)) doors.push({ ...own, tag: "bond", flag: { ...(["coat_measure", "pot", "locked_in", "two_for_it"].includes(own.next) ? {} : { hangouts: [...done, own.next].join("-") }), lives_next: state.scene, ...(LIVES_SECOND[own.next] ? { lives_last: own.next } : {}) } });
  const open = id => !had.includes(id) && isAlive(HANGOUTS[id].who) && HANGOUTS[id].open() && !hangoutHurts(id), door = (id, more) => doors.push({ text: HANGOUTS[id].text, next: id, aliveAll: [HANGOUTS[id].who], tag: "bond", flag: { hangouts: [...done, id].join("-"), lives_next: state.scene, ...more } });
  for (const id of Object.keys(HANGOUTS).filter(key => !HANGOUTS[key].friend && open(key))) door(id); // a partner's evening never waits for anything
  for (const id of friendRows().filter(open)) {
    if (taken.has(HANGOUTS[id].who)) continue;
    taken.add(HANGOUTS[id].who);
    door(id, visitFlag(id));
  }
  return doors;
}
function freeDoName(c) { return loveDate(c.next)?.page || HANGOUTS[c.next]?.title || FREE_DO[c.next]?.[0] || ""; }

function freeTimeOn() { return !!FREE_TIME[state.scene]; }
function freeDoWho(c) {
  if (FREE_AROUND.includes(c.next) || newOrder(c)) return [];
  const [, ...whose] = FREE_DO[c.next] || [];
  return whose.length ? whose : c.aliveAll || (c.alive ? [c.alive] : []);
}
// How many more visits there's time for, or 0 where nothing counts them.
function freeTimeVisits() {
  if (!["act3_spine_next", "spine_late"].includes(state.scene) || !(firstRun() || spinePaced())) return 0;
  return Math.max(0, spineHours(state.scene === "spine_late" ? SPINE_HOURS_ALL : SPINE_HOURS) - act3SpineSpent() - arcHours());
}
function freeTimeButtons(who) { return freeTimeOn() ? gameplayChoiceButtons().filter(btn => btn.__ssChoice && freeDoWho(btn.__ssChoice).includes(who)) : []; }

// Called once the scene's own buttons are there.
function paintFreeTime() {
  const story = document.getElementById("story"), list = document.getElementById("choices");
  if (typeof story.prepend !== "function") return;
  const on = freeTimeOn();
  document.getElementById("app").classList.toggle("free-time", on);
  document.getElementById("app").classList.remove("ship-in"); // whoever was being looked in on, that was another screen
  document.getElementById("main").classList.remove("ship-read"); // and so were the words that lay open
  if (!on) return;
  const exit = gameplayChoiceButtons().filter(btn => !freeDoWho(btn.__ssChoice).length).pop(); // the way out is a scene's last button
  for (const btn of gameplayChoiceButtons()) {
    const c = btn.__ssChoice;
    if (freeDoWho(c).length) { btn.classList.add("on-a-page"); btn.removeAttribute("aria-keyshortcuts"); }
    else if (FREE_DO[c.next] || btn === exit || newOrder(c)) {
      const label = btn.querySelector(".choice-label"), more = document.createElement("span");
      more.className = "free-more"; more.append(...label.childNodes);
      label.innerHTML = `<b>${escapeHtml(newOrder(c) ? turnOrder(c.text)[0].replace(/\.$/, "") : FREE_DO[c.next]?.[0] || btn === exit && "End free time" || turnOrder(c.text)[0].replace(/\.$/, ""))}</b> `; label.append(more);
      btn.classList.add("free-aboard");
    }
    if (!freeDoWho(c).length && btn !== exit) btn.insertAdjacentHTML?.("beforeend", weekTakesHtml(c));
  }
  if (list.querySelectorAll(".free-aboard").length % 2) exit?.classList.remove("free-aboard"); // an odd one out has the whole width
  const visits = weeksOn() ? 0 : freeTimeVisits(), weekly = weeksOn() && ["act3_spine_next", "spine_late"].includes(state.scene), board = document.createElement("div"), all = visibleCrewKeys().filter(who => who !== "rourke"), people = [...all.filter(isAlive), ...all.filter(who => !isAlive(who))]; // the dead come last
  board.id = "free-time";
  board.innerHTML = `<h2>${FREE_TIME[state.scene]}</h2>` + (state.scene === "crew_walk" ? "<p>There's time for one visit</p>" : visits ? `<p>${visits === 1 ? "One visit left" : `${visits} visits left`}</p>` : "") + (weekly && gameplayChoiceButtons().length > 1 ? weekLineHtml() : "") +
    `<div class="faces" style="--faces:${people.length === 5 ? 5 : 4}">${people.map(who => {
      const name = crew[who].first, alive = isAlive(who), now = freeTimeButtons(who).map(btn => freeDoName(btn.__ssChoice) || "Go and see");
      const word = !alive ? "dead" : now[0] || "busy", more = now.length > 1 ? ` <small>${now.length - 1} more</small>` : "", week = alive && weekly && (now.length || weekFace(who) !== "waiting") ? weekFace(who) : "";
      return `<button type="button" class="face${now.length ? " face-now" : ""}${alive ? "" : " face-dead"}" data-crew="${who}" aria-label="${name}: ${escapeHtml(now.join(", ") || word)}${week ? `, ${week}` : ""}">${week ? `<u class="face-week week-${week}">${week}</u>` : ""}${alive ? faceCrop(who) : `<i></i>`}<b>${name}</b><span>${escapeHtml(word)}${more}</span></button>`;
    }).join("")}</div>`;
  const todo = shipTodo(gameplayChoiceButtons().filter(btn => btn !== exit && !freeDoWho(btn.__ssChoice).length)); // SUN-ALIVE-SHIP-01, src/ship-alive.js
  board.insertAdjacentHTML("beforeend", shipFreeHtml(todo));
  story.prepend(board);
  Object.values(todo).forEach(({ real }) => real.classList.add("in-a-room"));
  // The number that is read out is the key that presses it: what is on somebody's page isn't counted (handleGameplayKeydown, src/engine.js).
  gameplayChoiceButtons().filter(btn => !btn.classList.contains("on-a-page")).forEach((btn, at) => {
    const keys = [at < 9 ? String(at + 1) : "", ...(btn.getAttribute("aria-keyshortcuts") || "").split(" ").filter(key => key && !/^\d$/.test(key))].filter(Boolean).join(" ");
    if (keys) btn.setAttribute("aria-keyshortcuts", keys); else btn.removeAttribute("aria-keyshortcuts");
  });
  paintShipFree(board, todo);
  if (visits && list.querySelector(".free-aboard:not(:last-child)")) {
    const note = document.createElement("p");
    note.className = "free-note"; note.textContent = "Or one of these. Each takes a visit too.";
    list.prepend(note);
  }
  // One line of the story is enough over a choice of people, and whatever somebody says. The Backlog has the rest.
  const blocks = sceneRevealBlocks().filter(p => !p.classList.contains("choice-reply")), warns = dryWarned && blocks.find(p => p.textContent.includes(dryWarned.replace(/^[A-Z][a-z]+: /, "")));
  blocks.forEach((p, index) => { p.classList.toggle("free-past", warns ? p !== warns : index > 0 && !p.textContent.includes('"')); p.classList.toggle("free-warns", p === warns); });
  // SUN-TOLD-WHOLE-01: what comes back of something you said is there in full. Two lines of it didn't say what it was about.
  const back = state.flags.said_now && smallLine(state.flags.said_now), told = back && back.text.replace(/^[A-Z][a-z]+: /, "").slice(0, 24);
  blocks.forEach(p => p.classList.toggle("free-told", !!told && p.textContent.includes(told)));
  board.querySelectorAll(".face").forEach(face => { face.onclick = event => { event.stopPropagation(); openCrewSheet(face.getAttribute("data-crew")); }; });
}

// On somebody's page: what the two of you can do now. A tap gives the scene's own order.
function paintFreeTimeNow(who) {
  const box = document.getElementById("crew-sheet-now");
  if (!box || typeof box.append !== "function") return;
  box.replaceChildren();
  if (!freeTimeOn() || !isAlive(who) || document.getElementById("choices").classList.contains("reveal-pending")) return; // an answer is still being read
  const buttons = freeTimeCopies(who, closeCrewSheet);
  if (!buttons.length) { box.innerHTML = `<p class="crew-none">${escapeHtml(crew[who].first)} is busy just now.</p>`; return; }
  if (weeksOn() && ["act3_spine_next", "spine_late"].includes(state.scene)) box.innerHTML = `<p class="week-left">${weekLeftWords()}</p>`; // the page covers the one under the question
  box.append(...buttons);
}
// What the two of you can do now, as buttons for another place than the list. `leave` closes that place first.
function freeTimeCopies(who, leave) { return freeTimeButtons(who).map(real => freeTimeCopy(real, leave)); }
function freeTimeCopy(real, leave) {
  const c = real.__ssChoice, copy = document.createElement("button"), short = real.classList.contains("free-aboard"); // that one has its short name on it already
  const label = short ? `<span class="choice-label">${escapeHtml(c.text)}</span>${real.querySelector(".choice-reason")?.outerHTML || ""}` : real.innerHTML.replace(` <span class="choice-tag">`, `<span class="choice-tag" hidden>`);
  copy.type = "button"; copy.className = "choice-btn"; copy.disabled = real.disabled;
  copy.innerHTML = (freeDoName(c) ? `<b>${escapeHtml(freeDoName(c))}</b>${label}` : label) + weekTakesHtml(c);
  copy.onclick = event => { event?.stopPropagation?.(); leave(); activateGameplayChoice(real); };
  return copy;
}
