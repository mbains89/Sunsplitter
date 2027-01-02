// Sunsplitter — state.js
// Version 0.36 — Player Experience and Narrative Closure
// Game state, crew definitions, sceneImages map, core helpers
const VERSION = "0.36";

// FLAGS: see validate + scene onEnter/flag writes. state.dying is sole source for slow-death clock (map form from 0.25).
// Edit this file to change starting stats, characters, or image mappings
//
// 0.22+ locked flag keys (written by later tickets; do not invent meters/quest logs):
//   recovered.tomas / recovered.jiro / recovered.vess  (mirrored in state.recovered{})
//   sela_vault_vow  ("accepted" | "refused" — written by pursuit_sela crisis-request)
//   busDowngraded
//   crisisPath  (top-level: "breath" | "custody" | null)
// Prefer state.recovered.vess over a separate vessAboard alias.
// 0.24.1 crisis-request cost flags: pursuit_*_cost, lena_regen, mira_memory_public, amara_vent_delayed
// SUN-CHAPTERS-01: chapter (2 to 6, none in chapter 1), chapter_from (screens in the Backlog when it began); src/chapters.js.
// 0.25: state.dying is a map { [name]: causeString }; legacy scalar "lena" normalized on load.
// L-050 (2026-11-05, Wave 1 romance arcs): lena_last_hour (boolean; written once by the
//   lena_last_hour scene; read by the ending footer). One flag per arc end state, no meters.
//   mira_root_cause ("drive" | "you" | "both"; written by the mira_root_cause answers; read by
//   mira_root_cause_logged, offshift_mira and the ending footer).
//   vess_item_two ("floor" | "chair"; written by the vess_item_two answers; read by
//   vess_item_two_logged and the ending footer).
//   amara_page ("open" | "closed" | "hers"; written by the amara_page answers; read by
//   amara_page_reply and the ending footer).
//   sela_amber ("meaning" | "sentence" | "silence"; written by the sela_past_amber answers; read by
//   sela_past_amber_reply, the ending footer and the Yellow Circle text).
// L-051 (2026-11-05, Wave 3 story growth II), the Landfall route in src/scenes-56.js. Each is written
//   once by the Commander's answer and read by the route's next scenes and buildLandfallRouteText. No meters.
//   landfall_pass ("centre" | "stores" | "edge"), landfall_site ("basin" | "shelf"),
//   landfall_night ("walk" | "watch" | "all" | a partner's key | "amara_tomas"), landfall_first ("lamp" | "noor" | "dead" | "walk").
//   SUN-FIRST-WINTER-01, src/scenes-109.js: winter_built ("porch" | "garden" | "hall"), winter_name (whose word the place got | "none"), winter_door ("ours" | "hers" | "theirs" | "turns" | "open") and winter_out ("names" | "stay" | "dark"), src/scenes-131.js; aboard_alarm ("laugh" | "keep" | "chair"), aboard_day ("table" | "swap" | "class") and aboard_birthday ("take" | "tell" | "share"), aboard_pass ("wave" | "name" | "dark"), aboard_told ("again" | "wrong" | "new"), src/scenes-132.js, child_coming ("hand" | "tell" | "rota"), src/scenes-133.js, chart_who (which partner sat on Lena's table in pregnancy_check, so that the child is hers), src/scenes-36.js,
//   water_joint ("held" | "shut" | "trays") and vault_count ("asked" | "opened" | "column"), src/scenes-134.js, read by What Remains,
//   SUN-TIME-PASSES-01, src/scenes-135.js: months (who the Commander spent the long middle with, or "watch"), and night_lena, night_tomas, night_elias, night_mira
//   (what was done on the evening after that death; the values are in that file). Read by What Remains, and months by the four late alarms.
//   SUN-HIS-OWN-STORY-01 (L-095), src/scenes-136.js: coat ("rain" | "supper" | "first" | "no") and coat_end ("worn" | "shop" | "owed" | "bag" | "self" | "theirs" | "tin"),
//   pot ("kept" | "asked" | "no") and pot_end ("safe" | "listed" | "seed" | "trays" | "shelf"), star ("told" | "far" | "named"), his_at (the corridor hour of the last first half). Read by that file, the endings and What Remains.
//   SUN-HER-OWN-STORY-01 (L-097), src/scenes-138.js: tune ("fast" | "slow" | "hum" | "no") and tune_end ("nine" | "dusted" | "played" | "logged" | "wound"),
//   jar ("rules" | "noise" | "boots") and jar_end ("crowd" | "elias" | "step"), words ("supper" | "straight" | "yours") and words_end ("known" | "said" | "looked"), her_at (the corridor hour of the last first half). Read there too.
//   SUN-OWN-STORY-01 (L-107), src/scenes-145.js and 146: own (this run's four stories in which somebody comes by themselves, joined with "-") and own_was (every one that an earlier run got to, the latest first);
//   want_<who> (what you said to what they did) and had_<who> (what you said the second time; "done" | "left" when they had died): the values are in those files and in src/engine-save.js. want_at (the corridor hour of
//   the last first half). Read by those files, the supper, the crew sheet and the endings.
//   SUN-WHOSE-ALARM-01 (L-109), src/scenes-148.js: wire, rounded, red_light, good_night (the order in that emergency), the same with _end, alarm_at (its corridor hour). Read there too.
//   SUN-IN-ON-IT-01 (L-099), src/scenes-139.js: tap ("wrench" | "manual" | "door" | "bed"), tap_over ("pocket" | "told" | "game") and tap_end ("mira" | "graph" | "on" | "kept", or who had hidden it),
//   rob ("glue" | "feet" | "laces"), rob_say ("won" | "slow" | "sit") and rob_end ("guard" | "bed" | "boot" | "pair" | "stolen"), lander ("go" | "watch" | "secret"), lander_how ("shout" | "out" | "bet")
//   and lander_end ("like" | "list" | "sat"), tap_by and lander_by (which of Elias, Tomas and Jiro were in on it, joined with "-"), band_at (the corridor hour of the last first half).
//   src/scenes-140.js: blue ("blue" | "new" | "like"), blue_end ("manners" | "move" | "birthday"), blue_late (she started after the late crisis). Read there too.
//   SUN-SELA-ARC-01, src/scenes-137.js: list_held ("morning" | "asked" | "string"), list_read ("order" | "way" | "lullaby": what you said that the card was), list_told ("all" | "hers" | "kept"; set once the ship knows what the circles
//   are), list_chart ("read": yellow rings on the course map), list_boat ("hers" | "no" | "lied" | "stripped" | "passed"), frame ("mine" | "ship" | "someone").
//   lives_more is true while one of its moments is playing, and lives_back clears it. circle_rule and circle_table have new values: src/scenes-57.js.
//   winter_cold ("dig" | "wait" | "built"), winter_cradle ("noor" | "asked" | "wait"). Read by the Landfall ending.
//   SUN-PLANET-YEAR-01, src/scenes-160.js to 165: year ("go" | "stop"), year_lead ("table" | "you" | "own"), year_walk (who walked with you | "pair" | "wait"), year_ice ("say" | "stand" | "ask"),
//   year_raise (a crew key | "all" | "later"), year_doc (a crew key | "you"), year_house ("one" | "two" | "give" | "none"), year_roll ("with" | "rope" | "stop"), year_split ("go" | "wait" | "along").
//   SUN-PLANET-YEAR-02, src/scenes-166.js to 170: lamps_heater ("them" | "us" | "share"), lamps_visit ("wash" | "ask" | "say"), lamps_night ("slow" | "laugh" | "sleep" | "talk" | "listen" | "quiet"),
//   lamps_rule ("lamp" | "each" | "you"), lamps_sled ("back" | "why" | "stay"), lamps_moved (a crew key: who changed houses), lamps_pod ("eat" | "plant" | "send"), lamps_names ("say" | "ask" | "quiet"),
//   lamps_cold ("tell" | "check" | "finder"), lamps_share ("ship" | "warm" | "even").
//   SUN-PLANET-YEAR-03, src/scenes-171.js to 173: year_warm (who moved to the warm rock on day seventy, joined with "_"), long_keep ("save" | "warm" | "dark"), long_row ("joke" | "row" | "dig"), long_go ("send" | "stay" | "all"),
//   long_who (a crew key: who was sent), long_wait ("lamp" | "talk" | "work"), long_said ("own" | "ask" | "go"), long_half ("rope" | "hut" | "bell"), long_night ("wash" | "her" | "stay" | "towel" | "wear" | "water" | "short" | "talk" | "even"), long_child ("in" | "wait" | "tell").
//   SUN-PLANET-YEAR-04, src/scenes-174.js and 175: chair_say ("doc" | "two" | "sick"), chair_lead ("table" | "you" | "own"), chair_cut ("now" | "wait" | "hand"), chair_out ("stones" | "rock" | "up"), chair_race ("push" | "cheat" | "lose").
//   SUN-PLANET-YEAR-05, src/scenes-176.js and 177: born_told ("log" | "song" | "names"), born_begun ("now" | "asked" | "later"), born_with (a crew key | "all"), born_home ("one" | "turns" | "middle"), born_eve ("sit" | "say" | "list"),
//   born_first ("give" | "name" | "hold"), born_last ("bed" | "pass" | "up").
//   SUN-ENDINGS-EARNED-01, src/scenes-115.js: last_night (what was decided in the last scene before one of the five endings
//   that have no route, one of LAST_NIGHTS), read by the ending. last_order (how the last order was carried out, one of LAST_ORDERS, src/scenes-125.js). form ("read" | "aloud"): the form was read at final_choice.
//   side ("room" | "vault"): which side was picked in front of everybody at faction_split.
// L-051, the Yellow Circle route in src/scenes-57.js, written once and read by yellowCircleRouteLines:
//   circle_rule ("walls" | "label" | "none"), circle_hand ("paint" | "lamp" | "names"), circle_table ("feast" | "said" | "paste"),
//   circle_evening ("yellow" | "sleep" | "all" | a partner's key | "amara_tomas"), circle_log ("nothing" | "count" | "names" | "blank").
// L-064 (2026-12-23), Tomas's card table in src/scenes-58.js. No meters; nothing reads these but that scene group,
//   the hub's one-shot gate and one line of the ending footer.
//   cards_night (true once the evening opens), cards_vs and cards_tell ("<crew>_real" | "<crew>_bluff"),
//   cards_one, cards_two, cards_three ("<crew>_won" | "<crew>_lost" | "<crew>_fold"), cards_private (a partner's key).
// L-064, the shift outside in src/scenes-59.js: outside_with (a crew key, or "none"; also the hub's one-shot gate),
//   outside_weld ("nine" | "four" | "lockers"; read by final_choice), outside_cycle (true).
// L-064, the Book in src/scenes-60.js: book ("run" | "closed" | "hold" | "leave"; also the hub's one-shot gate; read by
//   final_choice and the endings), book_pin (true). No currency, no tally.
// L-064, night radio in src/scenes-61.js: radio ("none" | "ship" | "voices" | "blank" | "private"; also the hub's one-shot
//   gate; read by the endings), radio_one and radio_two ("tick" | "hail" | "cargo"), radio_voices (a count, as text).
// L-064, the hour without weight in src/scenes-62.js: drift ("none" | "hard" | "aim" | "belt"; also the hub's one-shot gate),
//   spine_late ("open" | "done") is the second corridor stop's own gate (SUN-CORRIDOR-PACE-01); drift_place ("garden" | "blister" | "medbay" | "race" | a partner's key).
// SUN-ONE-STORY-01 (L-064), src/scenes-63.js: amara_rows ("arrival" | "table" | "both"), what Amara's last spare lamp was
// given to after the briefing. Read by the shared meal, offshift_amara, the closing image and What Remains.
// SUN-CREW-ARCS-01 (L-064), src/scenes-63.js: jiro_gap ("marked" | "kept" | "watch") and vess_bunk ("granted" | "carried" |
//   "captain"); each is also the corridor's one-shot gate, and is read by the Last Off-Shift, the endings and What Remains.
// SUN-EVENT-ORDER-01 (L-067): the big events come in a different order each run.
// Two groups of events can trade places inside themselves. Scenes keep pointing at each other in the written order;
// eventHandoff reads where a scene is sending the player and gives this run's next event instead. A run with no order
// drawn (an older save, a test that sets its own state) plays the written order, untouched.
const EVENT_GROUPS = {
  // Before the lower ring fails: the power bus, the private stores, the coolant, the Deck 4 seal.
  act1: { left: "act1_left", now: "act1_now", exit: "time_pass",
    entries: { power: "power_crisis", stores: "private_stores", coolant: "coolant_trade", seal: "seal_or_food",
      // SUN-EARLY-EVENTS-01: src/scenes-90.js. A run draws the seal, which the late story leans on, and three of the others.
      mouse: "event_mouse", course: "event_course", cold: "event_cold", birthday: "event_birthday", hum: "event_hum",
      // SUN-COMMANDER-PAST-01: never drawn. setBefore (src/scenes-110.js) puts it in the place of one that was.
      before: "event_before",
      plants: "hydroponics" }, // SUN-BIG-ORDERS-01: only in a run with big orders, which draws its own events (src/big-orders.js)
    always: ["seal"], apart: ["before", "plants"], draw: 4 }, // a run with big orders draws its own: every second one has no seal (src/shorter-run.js)
  // After the corridor: Tomas's warning and the annex, Station B-four, the phase board.
  calls: { left: "calls_left", now: "call_now", exit: "faction_split",
    entries: { tomas: "tomas_break", elias: "act3_lethal_elias_order", mira: "act3_lethal_mira_board" } }
};
// Below this, the written order comes back: it takes the dear event first, while there is still something to pay with.
const EVENT_ORDER_FLOOR = { cohesion: 25, supplies: 20, integrity: 15 };

// Every order any part of a group can be left in, for the import check.
const orderedPicks = (keys, most = keys.length) => most < 1 ? [] : keys.flatMap(key => [key, ...orderedPicks(keys.filter(k => k !== key), most - 1).map(rest => `${key}-${rest}`)]);
const eventOrdersMade = {}; // worked out once for each group
function eventOrders(group) {
  const { entries, draw } = EVENT_GROUPS[group], keys = Object.keys(entries), most = draw || keys.length;
  return eventOrdersMade[group] || (eventOrdersMade[group] = ["none", ...orderedPicks(group === "calls" ? CALL_KEYS : keys, most)]); // SUN-OTHER-FOUR-01
}

// SUN-COURSE-MAP-01 (L-068): the marks the map can offer. Each is a scene group that opens on stop_<key> and
// leaves by course_back. A run draws four, in an order; the first two are offered after the first rescue, the next two
// after the second. src/scenes-65.js holds the rest.
const COURSE_MARKS = ["tender", "relay", "lighter", "barge", "suite", "sail", "customs", "knock", "hive", "diner", "probe", "mirror"];
const COURSE_DRAW = 4;
// Every list of marks a save can hold, for the import check. Twelve places make thirteen thousand of them, so they are worked out once.
let courseListsMade = null;
const courseLists = () => courseListsMade || (courseListsMade = orderedPicks(COURSE_MARKS, COURSE_DRAW));

// A new run draws both orders, and the marks on its map. Fisher-Yates over the written order.
// SUN-DAYS-RUN-01 (L-065, L-067): today's ship. A run started as "today's ship" draws from its date, so everybody who starts
// one on the same day gets the same events, places, stories, small game and secret. Any other run draws by chance.
let dayDraw = null;
function chance() { return dayDraw ? dayDraw() : Math.random(); }
function runDay(date = new Date()) {
  const two = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
function isRunDay(value) {
  const [, y, m, d] = /^(20\d\d)-(\d\d)-(\d\d)$/.exec(typeof value === "string" ? value : "") || [];
  return !!y && runDay(new Date(Number(y), Number(m) - 1, Number(d))) === value;
}
// Runs `draw` with numbers that depend only on the date and on `what` is being drawn.
function drawForDay(day, what, draw) {
  if (!isRunDay(day)) return draw();
  let n = 2166136261;
  for (const c of `${day} ${what}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  dayDraw = () => {
    n = n + 0x6D2B79F5 | 0;
    let t = Math.imul(n ^ n >>> 15, n | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  try { return draw(); } finally { dayDraw = null; }
}
function runDayWords(day) {
  if (!isRunDay(day)) return "";
  const [y, m, d] = day.split("-").map(Number);
  return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${d}, ${y}`;
}
function drawnOrder(keys) {
  for (let i = keys.length - 1; i > 0; i--) {
    const j = Math.floor(chance() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  return keys.join("-");
}
// SUN-EARLY-EVENTS-01: which events of a group this run has. act1_was holds last run's, which are passed over.
function eventsDrawn(group) {
  const keys = Object.keys(group.entries);
  if (!group.draw) return keys;
  const was = flagList("act1_was"), open = keys.filter(key => !group.always.includes(key) && !group.apart.includes(key) && !was.includes(key));
  return [...group.always, ...drawnOrder(open).split("-").slice(0, group.draw - group.always.length)];
}
// SUN-SMALL-GAMES-01 (L-067): a run has one small game before the vault, and never the one that the run before it had.
const ASIDES = ["locker", "shop", "duct", "chess", "wakeup", "lost"];
function drawAside() {
  const open = ASIDES.filter(key => key !== state.flags.aside_was);
  state.flags.aside = open[Math.floor(chance() * open.length)];
  if (state.flags.aside === "locker") drawLocker(); // src/scenes-91.js
  else if (state.flags.aside === "shop") state.flags.shop_limit = SHOP_LIMITS[Math.floor(chance() * SHOP_LIMITS.length)]; // src/scenes-92.js
  else if (state.flags.aside === "chess") drawChess(); // src/scenes-94.js
  else if (state.flags.aside === "wakeup") drawWakeup(); // src/scenes-102.js
  else if (state.flags.aside === "lost") drawLost(); // src/scenes-103.js
  else state.flags.duct_rule = DUCT_RULES[Math.floor(chance() * DUCT_RULES.length)]; // src/scenes-93.js
}
// Called by showScene with the scene that the player is walking into. The locker, the ducts, the chess set, the wake-up call and the crate come after the first of the
// early events, which is over once the run is sent on to another. The shop has its own place (shopHandoff).
function asideHandoff(id) {
  const now = state.flags.act1_now, entries = EVENT_GROUPS.act1.entries;
  const opens = state.flags.locker_code && !state.flags.locker ? "locker_tag" : state.flags.duct_rule && !state.flags.duct ? "duct_noise"
    : state.flags.chess_who && !state.flags.chess && isAlive(state.flags.chess_who) ? "chess_board"
    : state.flags.wakeup_fix && !state.flags.wakeup ? "wakeup_box"
    : state.flags.lost_bag && !state.flags.lost_end && lostOpen() ? "lost_crate" : "";
  if (sideWaits() || !opens || !now || entries[now] === id || id !== EVENT_GROUPS.act1.exit && !Object.values(entries).includes(id)) return id; // the seal sends the run on to the exit itself
  if (opens === "locker_tag") state.flags.locker = "found";
  else if (opens === "duct_noise") state.flags.duct = "in";
  else if (opens === "wakeup_box") state.flags.wakeup = "in";
  else if (opens === "lost_crate") state.flags.lost_end = "in";
  else state.flags.chess = "in";
  return opens;
}
// Any early event but the one just played: eventHandoff reads that as "send me on".
function asideExit() { return state.flags.act1_now === "seal" ? "power_crisis" : "seal_or_food"; }
function drawEventOrder() {
  for (const group of Object.values(EVENT_GROUPS)) state.flags[group.left] = drawnOrder(eventsDrawn(group));
  if (state.flags.act1_left) state.flags.act1_drawn = state.flags.act1_left;
  if (state.flags.calls_left) state.flags.calls_drawn = state.flags.calls_left; // SUN-REVIEW-SAVES-01: for "Fly this ship again"
  // SUN-MORE-PLACES-01: the four that last run's map did not have (course_was), so two runs in a row share none.
  const was = flagList("course_was"), fresh = COURSE_MARKS.filter(key => !was.includes(key));
  state.flags.course_marks = drawnOrder(fresh.length < COURSE_DRAW ? [...COURSE_MARKS] : fresh).split("-").slice(0, COURSE_DRAW).join("-");
  drawRescueTroubles(); // SUN-RESCUE-TROUBLE-01
  drawMatter(); // SUN-SMALL-MATTERS-01
  drawAside(); // SUN-SMALL-GAMES-01
  state.flags.lives_draw = drawLives(); // SUN-CREW-LIVES-02
  drawRooms(); // SUN-REBUILD-SHIP-01, last, so that the draws before it don't change
  state.flags.own = drawOwn(); // SUN-OWN-STORY-01, after the last, for the same reason
  drawBigOrders(); // SUN-BIG-ORDERS-01, src/shorter-run.js
}

// SUN-OWN-STORY-01 (L-107): who comes to you with something of their own in this run, by the name of the scene it starts with. The first in each row
// is in src/scenes-145.js or 146.js. All eight take turns: a run has the four who have waited longest, and each of them has the story that hasn't been
// told lately. own_was is what earlier runs really got to, the latest first, so that somebody who was drawn and never got here is next.
const OWN_STORIES = { lena: ["unfit"], elias: ["locked_in", "coat"], mira: ["cold_water", "tune"], tomas: ["confession", "pot"], amara: ["your_voice", "jar", "wire"], jiro: ["two_for_it", "jiro_gap", "rounded"], sela: ["ladle", "red_light"], vess: ["mugs", "words", "good_night"] };
// SUN-WHOSE-ALARM-01 (L-109), src/scenes-148.js: the ones that are an emergency. A run has one at most as an own story (and another as a late call, src/whose-alarms.js).
const OWN_ALARMS = { amara: "wire", jiro: "rounded", sela: "red_light", vess: "good_night" };
const OWN_DRAW = 4, OWN_LATELY = OWN_DRAW * 2; // the stories told since, for whose turn it is; own_was has them all, for which of somebody's own
// Never more than two of the three who come aboard later, or three of the five who are here from the start: there isn't room for more.
const OWN_LATE = ["tomas", "jiro", "vess"];
function drawOwn() {
  const told = flagList("own_was"), was = told.slice(0, OWN_LATELY), waited = who => { const at = was.findIndex(key => ownWho(key) === who); return at < 0 ? was.length : at; };
  const order = drawnOrder(Object.keys(OWN_STORIES)).split("-").sort((a, b) => waited(b) - waited(a)), four = [];
  for (const who of order) if (four.length < OWN_DRAW && four.filter(other => OWN_LATE.includes(other) === OWN_LATE.includes(who)).length < (OWN_LATE.includes(who) ? 2 : 3)) four.push(who);
  // The alarm goes to somebody who hasn't had theirs lately, and first of all to whoever has nothing else that's new.
  const quiet = who => OWN_STORIES[who].filter(key => key !== OWN_ALARMS[who]), open = four.filter(who => OWN_ALARMS[who] && !was.includes(OWN_ALARMS[who]));
  const alarm = open.find(who => quiet(who).every(key => told.includes(key))) || open[0];
  return four.map(who => who === alarm ? OWN_ALARMS[who] : quietStory(who, told)).join("-");
}
// The one that they haven't told lately.
function quietStory(who, was) { const quiet = OWN_STORIES[who].filter(key => key !== OWN_ALARMS[who]); return quiet.find(key => !was.includes(key)) || quiet.sort((a, b) => was.indexOf(b) - was.indexOf(a))[0]; }
function isOwnDraw(value) { const list = isOwnList(value) ? value.split("-") : []; return [OWN_DRAW, OWN_DRAW - 1].includes(list.length) && new Set(list.map(ownWho)).size === list.length; }
function isOwnList(value) { const list = typeof value === "string" ? value.split("-") : []; return list.length > 0 && new Set(list).size === list.length && list.every(ownWho); }

// SUN-CREW-LIVES-02 (L-069): the crew's own stories (src/scenes-81.js on). A run has this many of each kind, and takes
// the ones last run did not have (lives_was) before any that it did.
const LIVES_STORIES = {
  early: { take: 1, of: ["poppies", "sunlamp", "plate", "dose", "stripe", "spoon", "cat", "almost"] },
  late: { take: 2, of: ["eaten", "rounds", "half", "noise", "bearing", "request", "phrases", "sill", "minutes", "ifme"] }
};
function drawLives() {
  const was = flagList("lives_was");
  return Object.values(LIVES_STORIES).flatMap(({ take, of }) => {
    const drawn = drawnOrder([...of]).split("-");
    const picked = [...drawn.filter(key => !was.includes(key)), ...drawn.filter(key => was.includes(key))].slice(0, take);
    // SUN-SLOW-BURN-01: a first run has the notes on the door, and so has every second run after that, or near it.
    if (of.includes("almost") && !was.includes("almost") && (chance() < 0.5 || !state.flags.lives_was)) return ["almost"];
    return of.filter(key => picked.includes(key)); // written order, so that a draw has one spelling
  }).join("-");
}
// Every way to take `n` of `keys`, in their written order.
const listsOf = (keys, n) => n < 1 ? [[]] : keys.flatMap((key, i) => listsOf(keys.slice(i + 1), n - 1).map(rest => [key, ...rest]));
// Every draw there can be, for the save reader.
function livesDraws() {
  return Object.values(LIVES_STORIES).reduce((all, { take, of }) => all.flatMap(head => listsOf(of, take).map(tail => [...head, ...tail])), [[]]).map(keys => keys.join("-"));
}

// A flag that holds a list: its entries are joined with "-", and "none" is an empty one.
function flagList(name) { const list = state.flags[name]; return typeof list === "string" && list !== "none" ? list.split("-").filter(Boolean) : []; }
function eventsLeft(group) { return flagList(group.left); }
// The next event, read without moving on.
function eventNext(name) {
  if (name === "calls" && callsMixed()) return (callTurn() || {}).next; // SUN-OTHER-FOUR-01, src/whose-alarms.js
  const group = EVENT_GROUPS[name], left = eventsLeft(group);
  const short = name === "act1" && Object.entries(EVENT_ORDER_FLOOR).some(([key, floor]) => state[key] < floor);
  return short ? Object.keys(group.entries).find(key => left.includes(key)) : left[0];
}
// Is this run's order drawn for the group (even when none of it is left)?
function eventOrderDrawn(name) {
  return !!state.flags[EVENT_GROUPS[name].left];
}

// SUN-LATE-ALARMS-01: three calls and a crisis used to come one straight after another, behind a long quiet stretch. The first
// call now breaks in once CALL_AFTER doors of the corridor have been opened, if there are more to open afterward and if
// whoever it is about is there to be called. Nothing is added: the other two still wait for the way out.
// SUN-SPACED-ALARMS-01: the second one breaks in too, CALL_AGAIN doors after the first. It used to come right behind the third, so
// that a run could lose two people in three screens. Only the third waits for the way out now.
// SUN-FIRST-DATES-01: an hour out with somebody takes one of the corridor's doors, so there the second call is a door sooner.
const CALL_AFTER = 3, CALL_AGAIN = 2;
function corridorCallDue() {
  const f = state.flags, group = EVENT_GROUPS.calls, left = eventsLeft(group);
  const late = (flagList("calls_drawn").length || Object.keys(group.entries).length) - left.length; // how many have been
  const last = flagList("calls_had").at(-1), quiet = calmRun() ? last && !isAlive(last) ? 2 : 1 : 0; // SUN-FEWER-EMERGENCIES-01: a first run has longer, and longest after a death
  if (state.crisisPath != null || f[group.now] || late > 1 || (late ? !Number.isInteger(f.call_back) : f.call_back !== undefined)) return false;
  if (callsMixed() && f.alarm_at === act3SpineSpent()) return false; // SUN-OTHER-FOUR-01: never straight after an alarm of somebody's own
  const there = callsMixed() ? !!callTurn() : isAlive(left[0]) && (left[0] !== "tomas" || isRecovered("tomas"));
  // SUN-DATE-FIRST-01: an evening out with her counts as one of the hours before the first call.
  return (late ? act3SpineSpent() >= f.call_back + CALL_AGAIN + quiet - (arcHours() ? 1 : 0) : act3SpineHours() + (f.date_at > 0 ? 1 : 0) >= CALL_AFTER - (bigRun() ? 1 : 0)) && there && act3SpineOffers().length > 0;
}

// Where a hand-off really goes. Called by showScene for every scene that is walked into, never on a resume.
function eventHandoff(id) {
  // SUN-LATE-ALARMS-01, SUN-SPACED-ALARMS-01: the first two of the three calls come while there are still doors open in the corridor.
  if (id === "act3_spine_next" && corridorCallDue()) {
    state.flags.call_back = "out";
    id = EVENT_GROUPS.calls.entries[eventNext("calls")] || EVENT_GROUPS.calls.entries.elias; // SUN-OTHER-FOUR-01: any of their screens means "whoever is next"
  }
  for (const [name, group] of Object.entries(EVENT_GROUPS)) {
    if (!eventOrderDrawn(name)) continue;
    const now = state.flags[group.now];
    if (id === group.exit ? !now : !Object.values(group.entries).includes(id)) continue;
    if (id === "hydroponics" && !bigRun()) continue; // SUN-BIG-ORDERS-01: in an older run the plants come before the events
    if (now && group.entries[now] === id) return id; // back to the event in play (a promise is tested first)
    if (name === "calls" && now && state.flags.call_back === "out") { // SUN-LATE-ALARMS-01: and afterward the corridor goes on
      delete state.flags[group.now];
      state.flags.call_back = act3SpineSpent(); state.flags.call_walk = spineWalks();
      delete state.flags.arc_last; // SUN-WHOLE-RUN-02: the corridor has the alarm to talk about, whoever's door was the last one before it
      return "act3_spine_next";
    }
    const breath = name === "calls" && alarmOwed(); // SUN-OTHER-FOUR-01: straight from one alarm to the next
    if (breath) return breath;
    // SUN-FEWER-EMERGENCIES-01: with no corridor left to stand between them, a first run doesn't have the second one.
    if (name === "calls" && now && calmRun()) state.flags[group.left] = "none";
    const next = eventNext(name);
    if (!next) {
      delete state.flags[group.now];
      return group.exit;
    }
    const mixed = name === "calls" && callsMixed();
    state.flags[group.left] = (mixed ? callTurn().left : eventsLeft(group).filter(key => key !== next)).join("-") || "none";
    state.flags[group.now] = next;
    if (mixed) state.flags.calls_had = [...flagList("calls_had"), next].join("-"); // SUN-OTHER-FOUR-01
    if (!group.entries[next]) state.flags.lives_next = group.entries.elias; // theirs leave by lives_back, which sends the run on to whoever is next
    return group.entries[next] || OWN_ALARMS[next];
  }
  return id;
}

// SUN-RUN-TERMS-01 (L-065), how a run starts, chosen in the Commander panel: terms ("hull" | "stores" | "all" | "every";
//   absent in a usual run), terms_broken (the crew key of the first death after the promise) and terms_broken_at (the scene
//   that said so, so a resume there says it again). Read by RUN_TERMS code below.
// L-066 (2026-12-24, new branches), the tug behind the chased signal in src/scenes-70.js: tug ("berthed" | "stripped" |
//   "answered" | "shut"), tug_with (who crossed with you), tug_tree ("bay" | "table" | "bunk"). Read by vault_voice, the
//   tether, Jiro's pattern, Vess's signal, reckon_summary, file_spent and the ending footer.
// SUN-CREW-SECRET-01 (L-067), src/scenes-64.js: secret (the crew key of whoever is hiding something; drawn in time_pass),
//   secret_was (who it was last run, so the draw passes them over), secret_how ("left" | "asked" | "wrong" | "caught" |
//   "came" | "found"), secret_asked (who you asked), secret_end ("kept" | "told" | "ended"). Read by that scene group,
//   the stock-taking, the endings and What Remains.
// SUN-EVENT-ORDER-01 (L-067, reopening L-046), written only by the EVENT_GROUPS code below: act1_left and calls_left (the
//   events still to come this run, in this run's order, joined with "-"; "none" when they are over) and act1_now and
//   call_now (the one being played). All four are absent in a run that plays the written order.
//   SUN-LATE-ALARMS-01: call_back ("out" while a call has broken into the corridor, then how much of the corridor had
//   been spent when the player came back to it). Read by act3_spine_next. SUN-GEMINI-FULL-01: call_walk, every visit counted (spineWalks) at that moment, so that the alarm is spoken of once.
//   SUN-REVIEW-SAVES-01: calls_drawn, the same for calls_left.
//   SUN-OTHER-FOUR-01, src/whose-alarms.js: in a run with big orders the late calls are any three of seven people (calls_drawn, calls_left, call_now).
//   SUN-WHOLE-STORIES-01, src/last-hour.js: hour_asks, who asked for the last free hour, joined with "-"; supper_now, whose line the supper has.
//   calls_had: whose really came, in order. alarms_was: whose came last run, late calls and own alarms together.
//   SUN-EARLY-EVENTS-01: act1_drawn (what this run drew, kept after act1_left runs out) and act1_was (last run's). From
//   src/scenes-90.js: mouse ("trapped" | "berthed" | "free"), course_done ("all" | "you" | "broken"), cold ("together" | "vault" |
//   "ice"), cold_by (who you slept beside), birthday ("off" | "cake" | "answered"), hum ("mended" | "kept" | "tuned"). Read by
//   time_pass and the endings.
// SUN-COMMANDER-PAST-01, src/scenes-110.js to 114: before ("bench" | "yard" | "boat" | "coat"; who the Commander was, picked in the
//   Commander panel and absent when nobody said), before_did (the answer in event_before), before_told ("elias"; the bus driver told
//   him), before_end (the answer in before_late) and before_with (who it was given to). Read by that group, the crises and the endings.
// SUN-DAYS-RUN-01: day (the date of a run started as today's ship, "2026-12-25"; absent in any other run).
// SUN-SLOW-BURN-01, src/scenes-124.js: almost ("lena" | "mira" | "amara" | "sela" | "none"; whose note was answered), almost_did ("near" |
//   "talk" | "slow"), almost_end ("kiss" | "wait" | "friend", or "kept" | "given" when she's dead). Read by the endings and closeWho.
// SUN-NOTEBOOK-01: notebook (whose notebook was read after the ending, src/notebooks.js; it changes nothing).
// SUN-SEND-A-SHIP-01: ship_sent (true: a run that flies a ship that somebody sent, src/ship-link.js; again is set with it).
// SUN-SAME-SHIP-01: again (a run that flies the last one's ship again: who had the secret in it, or "same" when nobody did yet).
//   Written by beginFreshCampaign; read by drawSecret and What Remains. Absent in any other run.
// SUN-REBUILD-SHIP-01 (L-073), src/scenes-120.js to 123: rooms_draw (the five shut rooms this run has, joined with "-") and rooms_frail (the one
//   that the frost takes at the second repair), both drawn at a new run and absent in an older save; rooms_was (last run's); rooms_stop ("1" |
//   "2" | "3"; repairs settled), rooms_fixed (what was opened, joined), rooms_last (the last one opened, "none", or "closet": back from the breaker) and rooms_gone (lost, or
//   "none"). One flag for each room when it's opened: room_surgery ("hers" | "taught" | "kept"), room_baths ("swim" | "reserve"), room_kitchen
//   ("table" | "stores"), room_cinema ("fridays" | "seats"), room_lathe ("hers" | "mending"), room_suits ("names" | "ours"); the records room
//   writes cascade_truth. Later: way_lena "surgery", way_tomas "suits", way_elias "archive" | "suits", way_mira "lathe", breath_answer and
//   custody_answer "bath", baths_night (a partner's key | "all" | "alone"), cinema_end ("rows" | "light" | "stopped"), rooms_supper ("table" |
//   "film"), and SUN-BATHS-ROMANCE-01, src/hangouts-baths.js: bath_<partner> ("showers" | "slow" | "talk") and bath_with (whose private hour it is). Read by those scenes, the corridor, the endings and What Remains.
// SUN-SMALL-GAMES-01 (L-067): aside ("locker" | "shop" | "duct" | "chess" | "wakeup" | "lost"; this run's small game, absent in an older save) and aside_was (last run's).
//   src/scenes-91.js: locker_code (the number that opens Rourke's locker) and locker_holds ("pin" | "bottle" | "parcels"), both
//   drawn at a new run; locker_was (what the last locker held); locker ("found" | "left" |
//   "cut" | "opened" | "jammed"), locker_asked (who was asked, joined with "-"), locker_end (what was done with it: LOCKER_ENDS).
//   src/scenes-92.js: shop_limit ("2" | "3" | "4"; crates before the bill, drawn at a new run), shop ("open", then SHOP_ENDS), shop_round.
//   src/scenes-93.js: duct_rule ("warm" | "clean" | "quiet"; what the thing in the ducts goes toward, drawn at a new run), duct ("in", then
//   DUCT_ENDS), duct_step, duct_wrong.
//   src/scenes-94.js (SUN-CHESS-01): chess_who (who moves the black pieces, drawn at a new run), chess_was (who it was the last time), chess
//   ("in", then CHESS_ENDS), chess_notes (what was tried, joined with "-"), chess_asked (who was named). All are read by the endings.
//   src/scenes-102.js (SUN-WAKE-UP-CALL-01): wakeup_fix ("sponsor" | "cheer" | "clapping"; what the box adds, drawn at a new run), wakeup
//   ("in", then WAKEUP_ENDS), wakeup_say (how each part of the message was said, joined with "-"). Read by time_pass and the endings.
//   src/scenes-103.js (SUN-LOST-PROPERTY-01): lost_bag (three LOST_THINGS, joined with "-", drawn at a new run), lost_gave (who was
//   asked about each, joined with "-") and lost_end ("in", then LOST_ENDS). Read by the endings.
// L-066, Elias spends the file in src/scenes-71.js: file ("yielded" | "held" | "outvoted"; also the one-shot gate on
//   faction_split), file_call ("stood" | "corridor"; how the count was asked), file_days ("work" | "table" | "watch"),
//   file_end ("post" | "keys" | "back" | "shared" | "wall"). Read by faction_split, reckon_summary and the ending footer.
// L-066, aboard Dawnbreak in src/scenes-72.js: dawn_box ("filed" | "answered" | "kept"), dawn_door ("left" | "measured" |
//   "carried" | "waited"), dawn_end ("hand" | "stripped" | "relieved"). Read by vess_offer, vess_bunk_night and the ending footer.
// SUN-COURSE-MAP-01 (L-068), src/scenes-65.js: course_marks (this run's marks in the order they are offered, joined with
//   "-"; drawn with the event order, and absent in a run that has no travel choice), course ("annex" | "blister"; which
//   light the Commander went to first), course_leg ("first" | "second"; rescues behind the ship), course_seen
//   (marks reached, joined with "-"), course_spare ("yes" | "used"; the tender's extra burn). src/scenes-66.js: tender
//   ("signed" | "rourke" | "cut"), relay ("given" | "opened" | "held" | "left"), relay_sela ("owed").
//   src/scenes-75.js (L-066): lighter ("signed" | "shared" | "emptied" | "passed"), barge ("vault" | "seed" | "plate" | "boots" | "passed").
//   SUN-MORE-PLACES-01: course_was (the marks on last run's map, so the draw passes them over). src/scenes-67.js: suite
//   ("bath" | "bar" | "night" | "stripped"), suite_with (the partner who stayed), sail ("told" | "won" | "asked" | "silent").
//   src/scenes-68.js: customs ("signed" | "all" | "cargo" | "passed"), knock ("stores" | "shut" | "open" | "left").
//   SUN-MORE-PLACES-02, src/scenes-95.js: hive ("aboard" | "honey" | "told" | "passed"), hive_told ("dead" | "going" | "quiet"), diner ("pie" |
//   "tab" | "beans" | "passed"), diner_end ("closed" | "open" | "truth"). src/scenes-96.js: probe ("company" | "names" | "battery" |
//   "stripped" | "passed"), mirror ("lit" | "hull" | "home" | "cut").
//   SUN-PLACES-BACK-01, src/scenes-100.js: place_back (the place that comes back late in the run, a key of PLACES_BACK) and place_did
//   ("first" | "second").
// SUN-RESCUE-TROUBLE-01 (L-067), src/scenes-69.js: annex_trouble ("lamps" | "drums" | "refuse") and blister_trouble ("quiet" |
//   "live" | "page"), drawn with the event order and absent in an older save; annex_was and blister_was (last run's, so the
//   draw passes them over); annex_end and blister_end (the answer given: RESCUE_TROUBLES lists them). Read by that group,
//   spine_late and the endings.
// SUN-SMALL-MATTERS-01 (L-067), src/scenes-97.js to 99: matter ("roll" | "dream" | "tooth"), drawn with the event order and absent in an
//   older save; matter_was (last run's); matter_one, matter_two and matter_end (MATTERS lists the answers). Read by that
//   group and the endings.
//   SUN-VESS-ARRIVAL-01, src/scenes-76.js: collar_trouble ("word" | "mike" | "beacon"), collar_was and collar_end, the same for Vess.
// SUN-OTHER-SIDE-01: crisis is "cut" | "vent" | "self", or "lent" in every second run (the ship's air given to the ring; torchInside, src/scenes-02.js).
// SUN-BEHIND-VAULT-01: vault_sacrifice is "living" | "future" | "split", or "behind" in every second run; behind ("garden" | "curtain" | "flat") is what came in
//   there with you (behind_vault, src/scenes-09.js). Read by the supper, the notebooks and the endings.
// SUN-CHANGE-PLACES-01: swap ("elias" | "lena" | "none"): who won when the two sides argued for each other, in every third run (change_places,
//   src/scenes-26.js). Read by final_choice and the endings. The first two also set side.
// SUN-WEAK-SCENES-01: ring (what the Commander did in the middle of the lower ring; src/scenes-02.js lists the values and
//   readers), stores_who (the two who kept food back, joined with "-"), elias_list ("watched" | "four"; the names Elias
//   gave) and rules ("please"; what somebody wrote under yours). src/scenes-42.js. Read by time_pass and aftermath.
// SUN-SECOND-TELLING-01: telling ("a" | "b"; which of its two texts each shared scene uses this run, never last run's).
//   Written in beginFreshCampaign; unset in an older save, which reads the first. src/tellings.js.
// SUN-THIRD-RUN-01: round ("1" | "2" | "3"; which of three texts a scene that every run meets more than once uses, the next one
//   after last run's). Written beside telling; an older save goes by its telling. runRound and byRound, src/tellings.js.
// SUN-FIRST-NIGHT-01 (L-070): night (what this run can notice about the first night, or "none"), night_found (what it
//   has looked at), night_met (what was on a screen, looked at or not: SUN-LATE-BOAT-PAYS-01), night_known (what the runs before it had). Ids of NIGHT_CLUES joined with "-", in written order; unset in
//   an older save, which shows nothing. They change no outcome. src/first-night.js.
// SUN-LATE-BOAT-PAYS-01: night_door ("open": this run has door six; "arrived" | "crew" | "lit": what was done there; "told": an earlier run had it), door_mark ("name" | "circles": what
//   the crew put on the door). Read by the clue draw, small-answers.js and What Remains. Unset in an older save. src/scenes-149.js.
// SUN-SHIP-FINDS-01: looked (what has been seen on a look round the ship in free time: ids of src/ship-finds.js, joined with "-"). Changes no outcome. Unset until
//   the first one. Read by the ship and What Remains.
// SUN-SMALL-ANSWERS-01: said_<id>, one for each question in SMALL_ANSWERS and SMALL_ENDINGS (what the Commander answered;
//   that table lists the values, the scene that asks, and the line that remembers it), said_back (which have been remembered,
//   joined with "-") and said_now (the one on the screen). They change no outcome. src/small-answers.js.
// SUN-FREE-TIME-RETURNS-01: the same for the hours with a friend (said_<the first word of the scene>, src/hang-back.js; some open a button the next time), and said_outside
//   ("talk" | "hush") and said_seat ("air" | "read"), which the table reads together with outside_with and tug_with.
// SUN-WEAKEST-TEN-01: tomas_asker (who had asked Tomas if you'd come for them; written by tomas_break, read by `hatch` in src/small-answers.js),
//   breath_list ("torn" | "left"; the list by the mask locker, beside breath_word; read by breath_after), meal_watch (who was due on watch at
//   warmth_meal) and said_winch ("held" | "let"), which the table reads together with said_meal and tether_hand_<who>. They change no outcome.
// SUN-WEAKEST-TEN-02: names_who (who had talked to Tomas in the night, once he has told you; written by quiet_tomas, read by `names` in the same table).
// SUN-BARE-SHIP-01, src/scenes-104.js: stores_end ("gel" | "lockers" | "box" | "cabinet") and hull_end ("jacket" | "cabin" | "seams"), how
//   the crew got by when there was nothing left. Read by What Remains and faction_split. SUN-RUN-DRY-01, src/run-dry.js, for a run with big orders: stores_end
//   ("asked" | "half" | "hungry") and hull_end ("held" | "severed" | "torn") too, and dry_told, which of the two warnings has been given ("hull", "food", or both, joined with "-").
//   SUN-FAIR-NUMBERS-01: told_ahead, the same for the three that are about how the run ends ("crew": they'll split up; "land": it can't land like this; "vault": too few embryos to land, or nearly). dry_now: which of the five is on the screen that is up.
// SUN-SECOND-READING-01, src/scenes-105.js: lull ("sat" | "mended" | "evening"), what you did with the quiet hour before the crisis;
//   green_end ("vault" | "plate" | "store" | "pan"), what you ran to when the panel turned out to be dead. Read by What Remains.
// SUN-TWO-ALARMS-01, src/late-alarms.js: alarm_elias ("sealant" | "brace" | "out" | "stayed"), how it ended when he had gone into Station
//   B-four without asking. Read by scenes-23.js and What Remains.
// SUN-OPINIONS-02, src/opinion-alarms.js: what their opinion of you added: alarm_elias ("kept" | "pulled" | "shut"), alarm_lena ("half" | "herself"),
//   alarm_mira ("both" | "cold"), alarm_tomas ("line" | "carried" | "less"). Read by scenes-19.js, tellings-5 and What Remains.
// SUN-OPINIONS-03, the same for Amara, Jiro, Sela and Vess: wire "beer", rounded "list", red_light "hands", good_night "word" (src/scenes-148.js).
// SUN-TWO-REFUSALS-01, src/late-alarms.js: alarm_lena ("ordered" | "vault" | "taught" | "hers") and alarm_tomas ("loose" | "hull" | "ordered"),
//   how it ended when they had said no. Read by scenes-19.js to 22.js and What Remains.
// SUN-TEN-MINUTES-01, src/scenes-106.js: ten ("dark" | "table" | "source" | "leave"), what you did when a voice said that there were ten
//   minutes left; ten_end ("cut" | "kept"), what became of the voice. Read by What Remains.
// SUN-REVIEW-GPT-STORY-01, src/scenes-11.js: tomas_missed (who had died aboard before Tomas came, joined with _). Read by diedAtTomasTable.
// SUN-VESS-LOGS-ONLY-01, src/scenes-18.js: vess_logs ("sent"), the last window went to Vess's logs and the evening ended there. Read by
//   vess_item_two, final_choice in its three tellings, and What Remains.
// L-066, a rescue refused in src/scenes-73.js: left_tomas ("watched" | "logged" | "shut"; "turned" when you went back for him), left_jiro ("open" | "locked"),
//   left_vess ("told" | "silent"). Who was left is read from state.dead with recovered unset (leftBehind). Read by What Remains.
// SUN-BRANCHES-LATER-01 (L-066), what those branches come to later (src/scenes-77.js and 78): later_next (the scene one of these is
//   standing in front of, cleared by later_back); tug_end, dawn_late, left_sign, left_crate, left_heading, left_fact and
//   file_late (the answer given in each; the two scene files list the values). Read by the endings and What Remains.
// L-066, turning back for Earth (src/scenes-74.js): final gains "turn"; turn_why ("look" | "home" | "unknown"), turn_stop ("frame" |
//   "stores" | "vault"), turn_watch ("listen" | "walk" | "all" | a partner's key | "amara_tomas"), turn_last ("call" | "names" | "dark" | "quiet").
//   SUN-LONG-FALL-01 (src/scenes-79.js) adds turn_cost (what the stop still costs), turn_place (a key of TURN_AGAIN), turn_did
//   ("first" | "second") and turn_first ("walk" | "sleep" | "knock"). Read by The Way Back.
// SUN-CREW-LIVES-01 (L-069), the crew's own lives in src/scenes-80.js: lamp (Lena and Elias; "left" | "watch" | "apart" when
//   they are together, "asked" | "carried" | "told" when the Commander is with her), packs ("stood" | "table" | "keys";
//   what he did for her against an order), refusal ("ring" | "line" | "door"; who will not work with whom, once a run),
//   refusal_end ("mine" | "order" | "apart"), names_up ("helped" | "ours" | "scrubbed"; Sela and Vess), and lives_next
//   (the scene a moment is standing in front of, cleared by lives_back). SUN-LAST-STRETCH-01: lives_last (the last second half that played, a key of LIVES_SECOND). Read by that group, time_pass, the Lena and
//   Elias calls, warmth_meal, file_spent, romanceOpen, the endings and What Remains.
// SUN-BIG-ORDERS-01 (L-114), src/big-orders.js and src/shorter-run.js: orders ("big" in a run that plays with fewer choices; no
//   flag in an older one, which plays as it did), early_side, side_long, side_small and side_turn (the side stories that this run
//   has, a key of the list of the same name), and sides_was (the ones of the runs before, latest first, joined with "-").
// SUN-FREE-TIME-AGAIN-01, src/free-time-again.js: visits (this run's hours with a friend, joined with "-"; a 2 after one is the other way of it),
//   visits_was (the runs before, latest first) and hang_now (what each has said of this run, "who.key").
// SUN-ROMANCE-AGAIN-01, src/love-again.js: loves (which way this run's scenes round a romance went, "bond_mira.2", joined with "-"; ".s" after one: she
//   said something about this run first) and loves_was (the runs before, latest first). date_<name> has three more values, for the second evening out.
// SUN-OTHER-ORDERS-01, src/other-orders.js: others (the orders that only a second or a third run offers, those given, joined with "-"); and two more
//   values each for priority ("sleep" | "count") and signal ("answer" | "light"). SUN-TALK-AGAIN-01: and the screens where you talk, which write no flag of their own.
// SUN-CREW-LIVES-02 (L-069), src/scenes-81.js and 82: lives_draw (this run's stories, joined with "-") and lives_was (last
//   run's, so the draw takes others first). Each story writes one flag when it opens and one when it is answered:
//   poppies ("kept" | "shared" | "pulled") and poppies_end; sunlamp ("secret" | "told" | "stopped") and sunlamp_end;
//   eaten ("read" | "owed" | "torn") and eaten_row; rounds ("half" | "bed" | "asked") and rounds_end; half ("signed" |
//   "told" | "one") and half_end. SUN-CREW-LIVES-03, src/scenes-83.js and 84: plate ("ordered" | "asked" | "let") and
//   plate_end; dose ("asked" | "slept" | "nights"), dose_end and dose_left; noise ("back" | "taps" | "told") and noise_end;
//   bearing ("told" | "marked" | "kept") and bearing_end; request ("signed" | "waved" | "denied") and request_end.
//   SUN-CREW-LIVES-04, src/scenes-85.js and 86: stripe ("shapes" | "doors" | "tin") and stripe_end; spoon ("told" | "stay" |
//   "stopped") and spoon_end; phrases ("played" | "told" | "stopped") and phrases_end; sill ("closed" | "knock" | "berth")
//   and sill_end; minutes ("left" | "joined" | "moved"), minutes_with (who was at that meeting, besides Vess) and minutes_end.
//   SUN-CREW-LIVES-05, src/scenes-87.js and 88: way_lena, way_tomas, way_elias, way_mira (who found another way out of the
//   order that would have killed them); cat ("fed" | "hunted" | "denied") and cat_end;
//   ifme ("wrote" | "left" | "down") and ifme_end. farewell ("names" | "lamps" | "kept"), src/scenes-117.js. order_by ("wait" | "kane" | "told"), src/scenes-118.js. leave_to ("small" | "all" | "ask") and ship_did, src/scenes-129.js. vote, vote_how, vote_down (who kept a hand down at the first count, HANDS_CREW order, "-" between, or "none") and vote_end, src/scenes-130.js. both, src/scenes-119.js.
//   src/engine-save.js lists the second answers. Read by the group, romanceOpen, the
//   medical and call scenes, the endings and What Remains.
// SUN-ROMANCES-01 (L-050), src/scenes-89.js, what goes on between the private hours: close (whose story it is), close_for
//   (the late crew story that it stands in for), close_did (the first answer: signed, hers, torn; away, bearing, unknown;
//   window, light, none; argued, owned, asked; line, knock, backs) and close_end (quiet, told; one, spare; held, kept; why,
//   apart; nothing, small; or "cold" after a promise broken to her). close_told is what debt_notice has said, so that it says each line
//   once a run. Read by that file, debt_notice, livesHas and What Remains.
// SUN-UNDER-PRESSURE-01 (L-100), src/scenes-141.js: press ("sent" | "spared" | "self"), press_who (the partner), press_how ("asked" | "gone"),
//   press_held ("all" | "shared", SUN-HOLD-IT-01), press_for (who went in her place), home_end ("rule" | "held" | "apart"), and waited ("<partner>_<who died>" | "no").
// SUN-POSTS-01 (L-105), src/scenes-144.js: post_crawl, post_wheel, post_count, post_door (who stood there), posts_to and posts_end ("well" | "held" | "hurt").
// SUN-BEING-A-COUPLE-01 (L-050), src/scenes-126.js: quarrel_for (the other late crew story, whose place it takes), quarrel ("said" |
//   "sorry" | "left") and mend ("made" | "hers" | "not"). Read by that file, close_<name>_late, livesHas and What Remains.
// SUN-FIRST-DATES-01 (L-084), src/scenes-128.js: date_<name> (what the two of you did on her hour out), arc_<name> (another partner's
//   close_did, quarrel, mend and close_end, joined by "/", while the flags above are the first one's), arc_last (whose door was opened last, or "all" for the hatches where there is more than one of them), arc_home (whose the flags above
//   are, while a scene of somebody else's is on the screen), date_asked (who left the note that the first evening out begins with), bunks ("in" | "asked" | "rota"), and share_lena, share_mira and
//   share_sela ("yes" | "no": Elias, Jiro or Vess has said yes too). landfall_night, circle_evening and turn_watch can be "all". Read by
//   arcOf, the corridor, romanceOpen, the endings and What Remains.
// SUN-AN-HOUR-AS-01, src/scenes-127.js, an hour as one of the crew: hour (who), hour_was (last run's, which the draw skips), hour_for
//   (the late crew story whose place it takes), hour_first, hour_did and hour_end ("asked" | "signed"). Read by that file, livesHas and
//   What Remains.
// ROADMAP §14A Wave 1 workstream 3 (growth ruling 2026-11-05, crew friction): one flag per pair scene,
//   written by the Commander's answer, read by the pair's reply scene. No meters.
//   pair_triage ("chart" | "count" | "open"; Lena and Tomas on Rourke, from act2_spine_next).
//   pair_seal ("bulkhead" | "names" | "both"; Elias and Tomas on the Deck 4 feedstock, from the hub).
//   pair_burn ("finding" | "width" | "both"; Mira and Jiro on the reckoning burn, from the hub).
//   pair_fix ("fix" | "track" | "both"; Jiro and Vess on whose position is truer, from the hub).
// L-061 (2026-12-22): hub_elias_hour (true once Elias's hour is taken from the post-vault hub; written by
//   that hub choice; read only by act3_spine_next's text, to tell a return from a first visit).
// L-054 (2026-11-05; rulings 2026-11-25 D1(a) D2(a) D5(a) D6(a) D7(a) D10), cross-run ship memory:
//   localStorage "sunsplitter_ship_memory_v1", owned by src/ship-memory.js. Its own namespace, one
//   per browser: { v, runs, endings, lost, plates, forks { crisis, vault, tether, lethal, final },
//   last, prints, trail, kept, night { found, answer } } (trail = each save slot's in-progress hard-call scene ids, keyed "1"-"3";
//   SUN-SAVED-RUNS-01). Not run state: never in `state`,
//   snapshotState, saves or the export, and no scene or rule reads it. Not `state.memories`.

function freshState() {
  return {
    survivors: 9,
    integrity: 62,
    cohesion: 48,
    supplies: 61,
    embryos: 100,
    flags: {},
    dead: [],
    deathCause: {},
    scene: "wake",
    affinity: { lena: 0, elias: 0, mira: 0, tomas: 0, amara: 0, jiro: 0, sela: 0, vess: 0 },
    trust: { lena: 40, elias: 35, mira: 45, tomas: 50, amara: 40, jiro: 40, sela: 30, vess: 35 },
    romance: {},
    pursuit: {},
    favors: {},
    past_known_by: {},
    dying: {},
    past_known: false,
    marks: {},
    memories: [],
    ideology: { future: 0, living: 0 },
    // 0.22.0 groundwork — Tomas/Jiro missing until recovery; Vess slot for 0.24
    recovered: { tomas: false, jiro: false, vess: false },
    promises: {},          // key = who, value = absent | "made" | "declined" | "kept" | "broken"
    crisisPath: null       // "breath" | "custody" | null — set in 0.26
  };
}

const state = freshState();

// Character ideological lean (locked voice). "swing" characters can move.
const crewLean = {
  lena:   "living",   // treats the breathing first; vault is secondary until forced
  elias:  "future",   // mission and order over comfort; soft leadership is death
  mira:   "swing",    // systems vs people — driven by drive-fix and who she trusts
  tomas:  "living",   // presence, confession, the human cost
  amara:  "living",   // green things, warmth, the key from Lagos
  jiro:   "future",   // numbers, trajectory, the mission that justified escape
  sela:   "living",   // the yellow sun — a world worth arriving in
  vess:   "swing",    // long-range / relay; mourns a ship, not a planet; power stays hers
  rourke: "future"    // died doing the work; docking was for the mission
};

// The first child in the vault, E-6103, from Jakarta. Her name stands here only, in every scene and ending; flags and saves say "noor" whatever she's called.
const FIRST_CHILD = "Cahya";
// SUN-PLANET-YEAR-03: the one death that there can be after a landing, and why (long_stops, src/scenes-172.js).
// Whether it was Sela who read at the vault's list with the Commander: she's alive, or she died on the ground.
const selaRead = () => isAlive("sela") || Object.values(LONG_CAUSE).includes(state.deathCause.sela);
const LONG_CAUSE = { sent: "sent out between the houses", held: "held up the lamp" };

const crew = {
  lena:   { name: "Dr. Lena Voss", first: "Lena", role: "Medical", bio: "Ran a trauma ward in the orbital hospitals, and lost her whole staff on the last night. Attractive, sharp, exhausted. Gives orders to everybody, you too. Won't be fussed over. When she's rude to you, she's frightened, or she's grateful.", bioDead: "Ran a trauma ward, and then the medbay here. She gave orders to everybody, you too. She was rudest to the people she was frightened for." },
  elias:  { name: "Elias Kane", first: "Elias", role: "Security", bio: "Used to be corporate security. Tall, scarred, hard to look away from. Never raises his voice; it only gets shorter. He'll tell you once that you're wrong, and then he'll do exactly what you said. Checks every door. Vain about his sewing.", bioDead: "Security. He told you once when you were wrong, and then he did what you said. There isn't a door aboard that he didn't check." },
  mira:   { name: "Mira Solis", first: "Mira", role: "Engineer", bio: "Knows the drive better than the people who built it. Intense, brilliant, quick to snap. Corrects you in the middle of a sentence, and has no idea that you mind. Hates round numbers, and hands on her tools. Wants one thing aboard to stay mended.", bioDead: "Drive engineer. Quick, cross, and usually right. Most of what still works aboard, she mended." },
  tomas:  { name: "Brother Tomas", first: "Tomas", role: "None", bio: "A hospital chaplain, and then a grower. Carries no rank and no weapon. Warm, with something intense under the calm. Can't leave you alone when you're unhappy; he'll come back and ask twice. When he's hurt, he gets polite. Don't thank him.", bioDead: "A chaplain, and then a grower. He couldn't leave an unhappy person alone. He always came back and asked twice." },
  amara:  { name: "Amara Vale", first: "Amara", role: "Hydroponics", bio: "Fed three habitats before the fall. Still carries the key to her house in Lagos. Warm, sensual, loud. Teases, gossips, and keeps a book of who owes what. Everybody is 'love.' If she calls you 'Commander,' you've done something.", bioDead: "Grew the food. Called everybody 'love,' and kept a book of who owed what. She never did get to the end of it." },
  jiro:   { name: "Jiro Okada", first: "Jiro", role: "Navigation", bio: "Plotted the way out. Reserved, exact, fussy about his chart, and a bad loser at cards. Starts at page one, and gets to the bad news last. He'd like company. He won't tell you that. He'll put out another chair.", bioDead: "Navigator. Exact, fussy, and a bad loser at cards. He always put out a second chair." },
  sela:   { name: "Sela", first: "Sela", role: "None", bio: "Twenty years old. Draws yellow circles that look like suns. Never shortens a word, and never softens one. Grave, stubborn, and hates to lose. A bad liar, and she won't help you with yours. People keep giving her things. Nobody asks what she wants.", bioDead: "Twenty years old. She drew yellow circles that look like suns, and she never shortened a word. The circles are still on the walls." },
  vess:   { name: "Vess", first: "Vess", role: "Relay", bio: "Twenty-two. Kept a beacon going by herself for six years. Tall, wiry-athletic, long white-silver hair. Quick, eager, easily jealous, and she can hear you through two hatches. Interrupts, then goes pink. When she sulks, it's in the log, with the time.", bioDead: "Twenty-two. Six years by herself with a beacon, and after that she had people. She heard everything, and she wrote it all down." },
  rourke: { name: "Marcus Rourke", first: "Rourke", role: "Docking", bio: "Docking crew. Knows the ship better than most.", bioDead: "Docking crew. Knew the ship better than most. Did not make it past the first hour." }
};

const ROMANCEABLE = ["lena", "mira", "amara", "sela", "vess"];
const CREW_ORDER = Object.keys(crew);
const LIVING_CREW_KEYS = CREW_ORDER.filter(k => k !== "rourke"); // starting living set (rourke dies early)

// Scene → illustration mapping (grimdark industrial / cyberpunk hybrid)
const sceneImages = {
  // Opening / medical
  wake:            "images/medical_bay.jpg",
  dying:           "images/medical_bay.jpg",
  rourke_end:      "images/covered_body.jpg",
  rourke_stop:     "images/covered_body.jpg",
  rourke_try:      "images/covered_body.jpg",
  silence:         'images/silence.jpg',

  // Character intros (Batch A portraits — locked)
  intro_lena:      "images/lena.jpg",
  intro_elias:     "images/elias.jpg",

  // Early / status
  vault_reveal:    "images/vault_opens.jpg",
  status:          "images/status_roll.jpg",
  priority_repairs:"images/priority_repairs.jpg",
  priority_ration: "images/priority_ration.jpg",
  priority_planet: "images/dark_planet.jpg",
  commit_planet:   "images/commit_planet.jpg",
  hydroponics:     "images/dark_bay.jpg",
  empty_berths:     "images/empty_berths.jpg",
  bond_elias:       "images/bond_elias.jpg",
  bond_tomas:       "images/bond_tomas.jpg",
  bond_jiro:        "images/bond_jiro.jpg",
  competence_watch: "images/competence_watch.jpg",
  crew_walk:       "images/crew_walk.jpg",
  // SUN-ART-RULINGS-01 (Decision 30, ruled 2026-11-25): the old lead_prompt plate showed a full face
  // with eyes in every run; the Commander stays faceless. Manraj ruled 2026-11-25 ("swap") to use the
  // audited empty, damaged blister instead of the wreck, because lead_together resolves to the wreck
  // on fresh-run state and the same plate showed twice in a row (Muse, 66 of 200 runs).
  // SUN-NEW-PICTURES-01: that blister is the fallback now, for a run without Elias (PLATE_FACE_FALLBACK).
  lead_prompt:     "images/elias_asks_ship.jpg",
  lead_together:   'images/lead_supper.jpg',
  lead_hard:       "images/corridor_pressure_1.jpg",
  lead_watch:      "images/corridor_pressure_2.jpg",
  power_crisis:    'images/power_crisis.jpg',
  private_stores:  "images/hidden_rations.jpg",
  time_pass:       "images/days_go_by.jpg",

  // Crisis family
  crisis:          "images/crisis.jpg",
  cut_out:         "images/cut_out.jpg",
  vent:            "images/vent.jpg",
  self_risk:       "images/self_risk.jpg",
  aftermath:       "images/aftermath.jpg",

  // Private human moments — dedicated quiet plates now wired
  quiet_sela:      "images/quiet_sela.jpg",
  quiet_mira:      "images/mira_asleep.jpg",
  quiet_tomas:     "images/quiet_tomas.jpg",
  quiet_amara:     "images/quiet_amara.jpg",

  // Mid-path exclusive
  // v0.11 exclusive mid-arcs
  arc_fork:         "images/observation_reckon.jpg",
  arc_future_1:     "images/arc_future_1.jpg",
  arc_future_2:     'images/arc_future_2.jpg',
  arc_future_3:     "images/arc_future_3.jpg",
  arc_future_4:     "images/power_stress_1.jpg",
  arc_living_1:     "images/hydroponics.jpg",
  arc_living_2:     "images/sela_ritual.jpg",
  arc_living_3:     'images/arc_living_3.jpg',
  arc_living_4:     "images/corridor_pressure_2.jpg",
  vault_voice:     "images/vault_panel_speaking.jpg",
  vault_sacrifice: "images/vault_sacrifice.jpg",
  transmission:    "images/transmission.jpg",
  tomas_break:     "images/tomas_break.jpg",
  faction_split:   "images/faction_split.jpg",
  pregnancy_check: "images/medbay_dim_alt.jpg",

  // 0.28 Off-Shift + pairs + warmth (all REUSE)
  offshift_open:       "images/corridor_variant.jpg",
  offshift_lena:       "images/medical_bay.jpg",
  offshift_elias:      "images/elias.jpg",
  offshift_mira:       'images/offshift_mira.jpg',
  offshift_tomas:      "images/quiet_tomas.jpg",
  offshift_tomas_r:    "images/offshift_tomas_r.jpg",
  offshift_amara:      "images/quiet_amara.jpg",
  offshift_jiro:       "images/jiro_star_window.jpg",
  offshift_sela:       "images/sela_ritual.jpg",
  offshift_vess:       "images/vess.jpg",
  pair_grudge_settle:  "images/pair_grudge_settle.jpg",
  pair_favor_confront: "images/hydroponics_amara.jpg",
  pair_shield_cold:    "images/bond_elias_close.jpg",
  warmth_meal:         "images/hydroponics.jpg",
  warmth_laughter:     'images/warmth_laughter.jpg',
  warmth_music:        "images/warmth_music.jpg",

  // Romance

  intimacy_window:  "images/evening_four_doors.jpg",
  pursuit_window:   "images/corridor_pressure_3.jpg",
  pursuit_mira:     "images/lingerie_mira.jpg",
  pursuit_mira_sex: "images/afterglow_mira.jpg",
  pursuit_amara:    "images/lingerie_amara.jpg",
  pursuit_amara_sex:"images/afterglow_amara.jpg",
  pursuit_sela:     "images/lingerie_sela.jpg",
  pursuit_sela_sex: "images/afterglow_sela.jpg",
  pursuit_lena:     "images/lingerie_lena.jpg",
  pursuit_lena_sex: "images/pursuit_lena.jpg",
  coolant_trade:    "images/coolant_trade.jpg",
  seal_or_food:     "images/elias_amara_seal.jpg",
  history_elias:    "images/history_elias.jpg",
  favor_mira:       "images/mira.jpg",
  debt_notice:      "images/after_supper_cold.jpg",
  // 0.23 recoveries + vault face (reuse closest plates; dedicated art later)
  act2_tether_sighting: "images/act2_tether_sighting.jpg",
  act2_tether_vent:     'images/act2_tether_vent.jpg',
  act2_tether_rush:     "images/tether_rush.jpg",
  act2_tether_hand_elias: 'images/act2_tether_hand_elias.jpg',
  act2_tether_hand_mira:  "images/act2_tether_hand_mira.jpg",
  act2_tether_hand_sela:  "images/act2_tether_hand_sela.jpg",
  act2_tether_dock:     "images/act2_tether_dock.jpg",
  act2_tether_manifest: "images/tomas_medbay_confession.jpg",
  act2_tether_truth:    "images/act2_tether_truth.jpg",
  act2_tether_lie:      "images/act2_tether_lie.jpg",
  act2_spine_next:      "images/corridor.jpg",
  act3_reckoning_pattern: "images/act3_reckoning_pattern.jpg",
  act3_reckoning_heading: "images/act3_reckoning_heading.jpg",
  act3_reckoning_burn_stale: 'images/act3_reckoning_burn_stale.jpg',
  act3_reckoning_burn_verified: 'images/act3_reckoning_burn_verified.jpg',
  act3_reckoning_delay: 'images/act3_reckoning_delay.jpg',
  act3_reckoning_cut:   "images/act3_reckoning_cut.jpg",
  act3_reckoning_briefing: "images/act3_reckoning_briefing.jpg",
  act3_vault_face:      "images/sela_reads_names.jpg",
  act3_vault_face_read: "images/vault.jpg",
  act3_spine_next:      "images/corridor_vault_ajar.jpg",
  act3_lethal_elias_order: 'images/act3_lethal_elias_order.jpg',
  act3_lethal_elias_sealant: "images/sealed_door.jpg",
  // 0.24 Vess arrival + short asymmetric romance (closest existing plates)
  vess_signal:          "images/vess_signal.jpg",
  // SUN-DIET-VESS-MERGE-01: vess_cost retired into vess_signal; images/vess_cost.jpg stays on disk, unmapped.
  vess_boarding:        "images/vess_boarding.jpg",
  vess_offer:           "images/vess_offer.jpg",
  vess_transmission:    'images/vess_and_mira.jpg',
  vess_intimate:        "images/vess_intimate.jpg",
  ship_interrupt:   "images/ship_interrupt.jpg",
  ship_interrupt_resolve: "images/ship_interrupt_resolve.jpg",
  sun_payoff:       "images/sun_payoff.jpg",
  boarding_stories: "images/corridor.jpg",
  patch_fails:      "images/vent.jpg",
  bond_mira:        "images/quiet_mira.jpg",
  bond_amara:       "images/hydroponics_amara.jpg",
  bond_sela:        "images/bond_sela.jpg", // SUN-SELA-PICTURES-01
  bond_lena:        "images/lena.jpg",
  romance_lena_sex: "images/romance_lena_1.jpg",
  romance_amara_1:  "images/amara_growing_bay.jpg",
  romance_sela_1:   "images/shower_sela.jpg",
  romance_amara_tomas_sex: "images/romance_amara_tomas.jpg",
  romance_mira_1:      "images/quiet_mira.jpg",
  romance_amara_tomas: "images/amara_tomas_invitation.jpg",
  romance_lena_1:      "images/lena_star_window.jpg",

  // 0.22.1 explicit art utilization (one-shot aftermath variants)
  lena_shower:     "images/shower_lena.jpg",
  mira_shower:     "images/shower_mira.jpg",
  lena_rear:       "images/rear_lena.jpg",
  mira_rear:       "images/rear_mira.jpg",
  amara_rear:      "images/rear_amara.jpg",
  sela_rear:       "images/rear_sela.jpg",

  // Character beats
  lena_dying:      "images/lena.jpg",
  past_leak:       "images/elias_waiting_hatch.jpg",

  // Reckoning / late
  reckon_public:   "images/reckon_public.jpg",
  reckon_truth:    "images/observation_reckon.jpg",
  reckon_summary:  "images/observation_reckon.jpg",
  reckon_suppress: "images/after_supper_cold.jpg",
  final_choice:    "images/final_choice.jpg",

  // SUN-HITL-WIRE-01 — Muse 87-slot adds (Slot15 arc_future_2 HOLD omit)
  observation_nightshift: "images/observation_nightshift.jpg",
  observation_nightshift_ask: 'images/observation_nightshift_ask.jpg',
  observation_nightshift_leave: 'images/observation_nightshift_leave.jpg',
  records_changeorders: "images/records_changeorders.jpg",
  records_changeorders_after: 'images/records_changeorders_after.jpg',
  act3_lethal_mira_board: 'images/act3_lethal_mira_board.jpg',
  act3_lethal_mira_reserve: 'images/act3_lethal_mira_reserve.jpg',
  aftermath_seal: "images/aftermath_seal.jpg",
  aftermath_seal_order: 'images/aftermath_seal_order.jpg',
  aftermath_seal_holds: 'images/aftermath_seal_holds.jpg',
  berths_manifest: 'images/berths_manifest.jpg',
  prom_make_tomas: "images/prom_make_tomas.jpg",
  prom_r_tomas: 'images/prom_make_tomas.jpg',
  prom_vent: "images/prom_vent.jpg",
  prom_vent_keep: "images/prom_vent_keep.jpg",
  prom_vent_break: "images/prom_vent_break.jpg",
  prom_line: "images/prom_line.jpg",
  prom_line_keep: "images/prom_line_keep.jpg",
  prom_line_break: "images/prom_line_break.jpg",
  prom_direct: "images/prom_direct.jpg",
  prom_direct_keep: 'images/prom_direct_keep.jpg',
  prom_direct_break: 'images/prom_direct_break.jpg',
  prom_price: "images/prom_price.jpg",
  prom_price_keep: "images/prom_price_keep.jpg",
  prom_price_break: "images/prom_price_break.jpg",
  breath_racks: "images/breath_racks.jpg",
  custody_thaw: "images/custody_thaw.jpg",
  custody_severed: 'images/custody_severed.jpg',
  custody_shared: "images/custody_shared.jpg"

};

const STAT_CAPS = {
  survivors: { min: 0, max: 20 },
  integrity: { min: 0, max: 100 },
  cohesion:  { min: 0, max: 100 },
  supplies:  { min: 0, max: 100 },
  embryos:   { min: 0, max: 100 },
  affinity:  { min: 0, max: 100 },
  trust:     { min: 0, max: 100 }
};

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

// SUN-LEFT-WEIGHT-01: the crew never wholly comes back from some orders. Each person left behind (src/scenes-73.js), and the
// one vented while still breathing (prom_vent_break), takes LEFT_WEIGHT off how high cohesion can go for the rest of the run.
// A run that is above that already, from an older save, keeps what it has.
const LEFT_WEIGHT = 12;
const VENTED_CAUSE = "vented breathing in the service pocket";
function leftWeights() { return Object.keys(crew).filter(who => leftBehind(who) || (state.dead.includes(who) && state.deathCause[who] === VENTED_CAUSE)).length; }
function cohesionRoom() { return STAT_CAPS.cohesion.max - LEFT_WEIGHT * leftWeights(); }
// The price of the order that leaves one more, for its button: what the crew has now above the new room. Spread into the choice.
function leavingCosts(effects = {}) {
  const over = state.cohesion - (cohesionRoom() - LEFT_WEIGHT);
  return { effects: over > 0 ? { ...effects, cohesion: -over } : effects };
}

// SUN-TENSER-NUMBERS-01 (L-082): it's harder to mend a ship that is nearly whole. From 65 up, each point of hull, trust or
// food that a choice gives counts for 0.6, and from 80 up for 0.35, never less than one point in all. A loss is always
// a whole loss. The button prints what this returns, so what it says is what the player gets.
const GAIN_TAPER = [[80, 0.35], [65, 0.6]];
const TAPERED_STATS = ["integrity", "cohesion", "supplies"];
function statChange(k, amount, from = state[k]) {
  if (!(amount > 0) || !TAPERED_STATS.includes(k)) return amount;
  let gained = 0;
  for (let i = 0; i < amount; i++) {
    const step = GAIN_TAPER.find(([at]) => from + gained >= at);
    gained += step ? step[1] : 1;
  }
  return Math.max(1, Math.round(gained));
}

function updateStats(changes = {}) {
  for (const k of ["survivors", "integrity", "cohesion", "supplies", "embryos"]) {
    if (changes[k] !== undefined) {
      const cap = STAT_CAPS[k];
      state[k] = clamp(state[k] + statChange(k, changes[k]), cap.min, k === "cohesion" ? Math.max(state.cohesion, cohesionRoom()) : cap.max);
    }
  }
  renderStatus();
}

function kill(key, cause) {
  if (!state.dead.includes(key)) {
    state.dead.push(key);
    state.survivors = Math.max(0, state.survivors - 1);
    if (cause) state.deathCause[key] = cause;
    runTermsDeath(key); // SUN-RUN-TERMS-01
  }
}

// ─── SUN-RUN-TERMS-01 (L-065): how a run starts, chosen in the Commander panel ───
// Four harder starts for a player who wants one. With no terms, nothing in this block does anything
// (every run has the wear below it). "hull" and "stores" start lower and lose a little more at ten places that every
// route passes, each with its own line, so a drop is never silent. "all" is a promise made to the
// crew: they pull together for it, and take the first death after it harder. "every" is all three.
// Nothing is graded; What Remains says what was started with and what came of it.
const RUN_TERMS = {
  hull: { start: { integrity: 46 }, slip: { integrity: -4 }, big: { integrity: -2 } }, // big: SUN-BIG-ORDERS-01, where only the big orders win any of it back
  stores: { start: { supplies: 46 }, slip: { supplies: -3 }, big: { supplies: -2 } },
  all: { start: {}, slip: {}, promise: true },
  every: { start: { integrity: 48, supplies: 50 }, slip: { integrity: -4, supplies: -2 }, big: { integrity: -2, supplies: -2 }, promise: true }
};
const RUN_TERMS_PROMISE = { made: 6, broken: -12 };
const RUN_TERMS_HULL = {
  time_pass: "Somewhere aft, a seam has opened by the width of a fingernail. Somebody has chalked it and put the date beside it. There is already a column of dates.",
  past_leak: "The leak has moved. It does that now. The patch is where it was, doing its job on a piece of hull that no longer needs it.",
  vault_voice: "The frames tick as they cool. They never used to.",
  act2_tether_sighting: "The hull number on the board is lower than it was at breakfast. Nothing has hit you.",
  act3_reckoning_pattern: "Two more frames have gone soft along the spine. The doors there have to be lifted a little before they will close.",
  act3_vault_face: "You can hear the hull from down here. It sounds like somebody shifting their weight.",
  vess_boarding: "The ring takes the new load, and loses a weld doing it.",
  tomas_break: "The chalk marks on Deck 3 have met in the middle. Somebody has started again in a second color.",
  aftermath_seal: "The outer skin flexes when you put a hand on it.",
  offshift_open: "The hull lets go of one more plate, quietly, as if it did not want to interrupt."
};
const RUN_TERMS_STORES = {
  time_pass: "The count is short again. The breach spoiled half of every crate, and the only way to learn which half is to open it.",
  past_leak: "Another seal has gone in the dry store. What was behind it is gray now, and it comes off the list.",
  vault_voice: "The bowls are smaller than they were. Nobody has said so.",
  act2_tether_sighting: "The ration board has been wiped and written out again, with a smaller number at the bottom.",
  act3_reckoning_pattern: "You have stopped being hungry at mealtimes. You are a little hungry the rest of the time instead.",
  act3_vault_face: "A crate that was marked full is not. It was packed that way on Earth, by somebody in a hurry.",
  vess_boarding: "One more bowl comes down off the shelf. The pot stays the same size.",
  tomas_break: "The last of the pepper went at breakfast. There was a short silence for it.",
  aftermath_seal: "The shelves have been taken out of the dry store and put to other work. They were not holding anything.",
  offshift_open: "The galley light went off early. There was nothing left to do in there."
};
let runTermsBreaking = false;

function runTerms() {
  return RUN_TERMS[state.flags.terms] || null;
}

function applyRunTerms(key) {
  if (!Object.prototype.hasOwnProperty.call(RUN_TERMS, key)) return false;
  state.flags.terms = key;
  runTermsBreaking = false;
  Object.assign(state, RUN_TERMS[key].start);
  if (RUN_TERMS[key].promise) state.cohesion += RUN_TERMS_PROMISE.made;
  return true;
}

function runTermsSlip(id) {
  const terms = runTerms();
  if (terms && Object.prototype.hasOwnProperty.call(RUN_TERMS_HULL, id)) updateStats(bigRun() && terms.big || terms.slip);
}

function runTermsDeath(key) {
  const terms = runTerms();
  if (!terms || !terms.promise || key === "rourke" || state.flags.terms_broken) return;
  state.flags.terms_broken = key;
  runTermsBreaking = true;
  updateStats({ cohesion: RUN_TERMS_PROMISE.broken });
}

// ─── SUN-TENSER-NUMBERS-01 (L-082): what the second half of every run costs ───
// Five screens that every route passes once. Each takes a share of the hull and the food that are left, so a rich ship
// feels it, a poor one hardly does, and it can never take the last of anything. The last one also takes a share of the
// trust above 55. A harder start that already loses hull or food at its own places isn't charged twice for it.
// Each has its line, in all three tellings, so a drop is never silent. A save from before runs had a drawn map has none.
const LATE_WEAR = { integrity: 0.06, supplies: 0.06, cohesion: 0.25, trustFrom: 55 };
const LATE_WEAR_LINES = {
  act3_vault_face: () => inTelling(
    `On the way back up you pass two patched frames and the dry store.`,
    `The frames creak with the cold down here, and there was less on the supper list this week.`,
    `There's a new patch on the stairs, next to the old patch. The bowls were smaller tonight, and everybody was very polite about it.`),
  act3_lethal_mira_board: () => inTelling(
    `The shaking has already warped two doors, and half a shelf of the food is on the deck.`,
    `There's food all along the corridor, shaken out of the dry store.`,
    `Behind you something heavy comes off the galley wall, and then lighter things that sound like supper.`),
  act3_lethal_elias_order: () => inTelling(
    `The cold has reached the dry store. Some food's gone.`,
    `There's frost in the dry store. Some food's ruined.`,
    `The next frame has cracked. Food's going out through it.`),
  act3_crisis_declare: () => inTelling(
    `A frame at the bow has warped. Supper's ruined.`,
    `The dry store's hot. You can smell which crates.`,
    `A frame's gone soft. The dry store smells wrong.`),
  faction_split: () => nearlyAlone() ? `The pot's a lot smaller than it was, and you can hear the hull over it.` : inTelling(
    `The pot's smaller, and the hull creaks through supper.`,
    `The pot's half-empty, and you can hear the hull.`,
    `There's less soup, more draft, and people are snapping.`)
};

function wearsAt(id) {
  const call = callWears(id); // SUN-OTHER-FOUR-01
  return state.flags.course_marks !== undefined && (call === null ? Object.prototype.hasOwnProperty.call(LATE_WEAR_LINES, id) : call);
}
function lateWearLine(id) { return (LATE_WEAR_LINES[id] || CALL_WEAR_LINES[id])(); }

// SUN-GEMINI-FULL-04: a start that loses hull and food at its own places is charged for neither here, so it isn't told of any.
function lateWearTakes(id) { const slip = (runTerms() || { slip: {} }).slip; return id === "faction_split" || !slip.integrity || !slip.supplies; }

function lateWear(id) {
  if (!wearsAt(id)) return;
  const slip = (runTerms() || { slip: {} }).slip;
  const worn = {};
  for (const k of ["integrity", "supplies"]) if (!slip[k]) worn[k] = -Math.round(state[k] * LATE_WEAR[k]);
  if (id === "faction_split") worn.cohesion = -Math.round(Math.max(0, state.cohesion - LATE_WEAR.trustFrom) * LATE_WEAR.cohesion);
  updateStats(worn);
}

// SUN-EVERY-SCENE-03: a round of remarks where everybody has one. `most` of them are said, in the order of the list. Who goes round from
// run to run; whoever is in `due` is always heard.
function voicesInTurn(say, most, due = []) {
  const here = Object.keys(say), first = here.filter(who => due.includes(who)), rest = here.filter(who => !first.includes(who));
  const at = runRound() * most % (rest.length || 1), now = [...first, ...rest.slice(at), ...rest.slice(0, at)].slice(0, most);
  return here.filter(who => now.includes(who)).map(who => say[who]).join("");
}

function lateWearText(id, raw) {
  if (!wearsAt(id) || !lateWearTakes(id)) return raw;
  return beforeQuestion(raw, lateWearLine(id), id === "faction_split"); // SUN-SHORT-VOTES-01: the vote ends on what they're asking you
}
// SUN-LATE-ALARMS-TALK-01: a line that joins a screen's text at its end. A screen that ends on a question keeps the question last.
// SUN-FEWER-TAPS-01: of the things that somebody could say about your past orders, the first that's true, and only that one.
const firstSaid = (...lines) => lines.find(Boolean) || "";
function beforeQuestion(raw, line, always) {
  const text = String(raw).trimEnd(), at = text.lastIndexOf("\n\n");
  return at > 0 && (always || text.endsWith("?")) ? `${text.slice(0, at)}\n\n${line}${text.slice(at)}` : `${raw}\n\n${line}`;
}

// The scene's text with this run's terms in it: the slip at its ten places, and the promise when it breaks.
function runTermsText(id, raw, resumed) {
  const terms = runTerms();
  if (!terms) return raw;
  const lines = [];
  const slip = [];
  if (terms.slip.integrity && RUN_TERMS_HULL[id]) slip.push(RUN_TERMS_HULL[id]);
  if (terms.slip.supplies && RUN_TERMS_STORES[id]) slip.push(RUN_TERMS_STORES[id]);
  if (slip.length) lines.push(slip.join(" "));
  if (runTermsBreaking) state.flags.terms_broken_at = id;
  if (runTermsBreaking || (resumed && state.flags.terms_broken_at === id)) lines.push(`You told them that nobody else would die. They are all very careful not to say so.`);
  runTermsBreaking = false;
  return lines.length ? beforeQuestion(raw, lines.join("\n\n")) : String(raw);
}

// What Remains: one line on how the run started and what came of it.
function whatRemainsTermsFact() {
  const terms = runTerms();
  if (!terms) return "";
  const parts = [];
  if (terms.slip.integrity) parts.push("You took the ship on with a hull that was already failing, and it never stopped.");
  if (terms.slip.supplies) parts.push("You started with three weeks of food, and the count kept coming up short.");
  if (terms.promise) parts.push(state.flags.terms_broken
    ? `You ordered that nobody else would die. ${crew[state.flags.terms_broken].first} was the first.`
    : "You ordered that nobody else would die, and nobody did.");
  return parts.join(" ");
}

// SUN-REVIEW-STORY-01: the board shows what the dead last felt about you, so nothing moves it afterward.
function addAffinity(who, amount) {
  if (state.affinity[who] !== undefined && !state.dead.includes(who)) {
    const cap = STAT_CAPS.affinity;
    state.affinity[who] = clamp(state.affinity[who] + amount, cap.min, cap.max);
  }
}

function addTrust(who, amount) {
  if (state.trust[who] !== undefined && !state.dead.includes(who)) {
    const cap = STAT_CAPS.trust;
    state.trust[who] = clamp(state.trust[who] + amount, cap.min, cap.max);
  }
}

function mark(who, tag) {
  if (!who || !tag) return;
  // Accumulate tags so spoken/declined/bonded etc. do not erase each other (P1.5)
  const cur = state.marks[who];
  if (!cur) {
    state.marks[who] = tag;
  } else if (typeof cur === "string") {
    const set = new Set(cur.split("|").filter(Boolean));
    set.add(tag);
    state.marks[who] = [...set].join("|");
  } else if (typeof cur === "object") {
    cur[tag] = true;
  }
}

function hasMark(who, tag) {
  const cur = state.marks[who];
  if (!cur || !tag) return false;
  if (typeof cur === "string") {
    if (cur === tag) return true;
    return cur.split("|").includes(tag);
  }
  return !!cur[tag];
}

// SUN-RECAP-HONESTY-01: "Something private still sits with you" cites only memories of a private
// hour, a private word or a private promise; logged orders and public acts never print there. Matched
// by the opening words of each remember() text below, so a reworded memory drops out rather than leaks.
const PRIVATE_MEMORY_OPENINGS = [
  "You and Lena had sex", "You and Mira had sex", "You and Amara claimed the hydroponics bay",
  // SUN-HONESTY-LINES-01: the two openings these memories had until then, for saves that hold them.
  "You and Lena crossed a line", "You and Mira crossed a line",
  "Sela chose you without an audience", "You shared the hydroponics bay with Amara and Tomas",
  "Shared the last long-range window and a private hour with Vess", "The ship interrupted a private hour",
  "Lena came back while her clock", "Sela chose a second series under a private vow",
  "Sela said refusal is half", "Sela called the Earth sunrise panels", "Amara put a living leaf",
  "Elias named the cost of your seat", "Tomas told you he was running out", "You held Rourke's hand",
  "You kept one name from a locker list", "You kept one name from Amara's list", "Elias shared a non-regulation drink", "Elias admitted he was selection security",
  "Tomas dealt cards", "Tomas said he refuses to call", "Jiro let you into the dull half", "Jiro said if command went silent",
  "You promised ", "If the vault and the living need the same mercy",
  "You took Lena's succession notes", "You counted Lena's cabinet", "Elias surrendered his off-log contingency",
  "Mira told you about the weld", "Amara offered absolution", "Amara withheld absolution",
  "You took the course numbers privately", "You attended the ritual performed for one person",
  "You heard the beacon Vess was holding", "Vess brought you the beacon alone", "You kept the orphan beacon between the two of you",
  "Elias said she was what the job was for", "Spent the last night before landing with", "Spent an ordinary night with",
  // SUN-NEW-CODE-REVIEW-01: the private hours added since, so they are kept and cited like the others.
  "Spent a night with", "Played one more hand with", "Nine minutes in the outer lock with", "One spool with Vess",
  "Forty minutes with", "Jiro showed you the one fix he never took"
];
function isPrivateMemory(text) {
  const t = String(text || "");
  return PRIVATE_MEMORY_OPENINGS.some(opening => t.startsWith(opening));
}

// The newest private memory, as a sentence, or null. `skip` drops a memory the caller must not cite.
function lastPrivateMemory(skip) {
  const memories = Array.isArray(state.memories) ? state.memories : [];
  for (let i = memories.length - 1; i >= 0; i--) {
    const memory = String(memories[i]);
    if (!isPrivateMemory(memory) || (skip && skip(memory))) continue;
    return /[.!?]$/.test(memory) ? memory : memory + ".";
  }
  return null;
}

function remember(text) {
  if (!text) return;
  if (state.memories.includes(text)) return;
  // SUN-RECAP-HONESTY-01: the list stays at 12 (the save import cap), but a private memory is never
  // crowded out by logged orders: it takes the place of the oldest non-private one, else the oldest.
  if (state.memories.length >= 12) {
    if (!isPrivateMemory(text)) return;
    const drop = state.memories.findIndex(memory => !isPrivateMemory(memory));
    state.memories.splice(drop < 0 ? 0 : drop, 1);
  }
  state.memories.push(text);
}

function lean(side, amount) {
  if (side === "future" || side === "living") {
    state.ideology[side] = (state.ideology[side] || 0) + amount;
  }
}

// Moral shape of the run: which ideology won in practice
function ideologyShape() {
  const f = state.ideology.future || 0;
  const l = state.ideology.living || 0;
  const sac = state.flags.vault_sacrifice;
  // Hard vault choice outweighs soft leans for endings and mid-voyage voice.
  if (sac === "future") return "future";
  if (sac === "living") return "living";
  if (sac === "split") return "split";
  if (f - l >= 8) return "future";
  if (l - f >= 8) return "living";
  return "split";
}

// What Remains first line cites recorded order weights, not the vault override.
function whatRemainsIdeologyShape() {
  const f = state.ideology.future || 0;
  const l = state.ideology.living || 0;
  if (f - l >= 8) return "future";
  if (l - f >= 8) return "living";
  return "split";
}

// Living crew who embody a side (for ending/faction text)
function voicesFor(side) {
  return Object.keys(crewLean)
    .filter(k => crewLean[k] === side && isAlive(k) && k !== "rourke")
    .map(k => crew[k].name);
}

function favoritism() {
  // Returns { favored, othersNotice } if one living affinity is clearly ahead
  const living = Object.keys(state.affinity).filter(k => isAlive(k));
  if (living.length < 2) return null;
  living.sort((a, b) => state.affinity[b] - state.affinity[a]);
  const top = living[0], second = living[1];
  if (state.affinity[top] >= 35 && state.affinity[top] - state.affinity[second] >= 20) {
    return { favored: top, gap: state.affinity[top] - state.affinity[second] };
  }
  return null;
}

// SUN-HONESTY-LINES-01 (item 31, decision 21): the endings list names only, `namedDead({ causes:
// false })`; a death's cause prints once, in What Remains. reckon_summary keeps its causes.
function namedDead({ causes = true } = {}) {
  // Dedup by crew key so the same death is never listed twice
  const seen = new Set();
  const out = [];
  for (const k of state.dead || []) {
    if (seen.has(k)) continue;
    seen.add(k);
    const name = crew[k] ? crew[k].name : k;
    const cause = causes && state.deathCause && state.deathCause[k];
    out.push(cause ? `${name} (${cause})` : name);
  }
  return out;
}

// SUN-HONESTY-LINES-01 (item 33): what the crew board and sheet print after "Condition: Alive".
// state.dying holds the cause a death will be logged with (Lena's is written at aftermath); while
// she lives the board says how she lives, not how she will die. A death prints its logged cause.
const LIVING_CLOCK_CONDITION = { lena: "on a clock she charted herself" };
function crewConditionNote(key) {
  if (!isAlive(key)) return (state.deathCause && state.deathCause[key]) || "gone";
  if (!(state.dying && state.dying[key])) return "";
  return LIVING_CLOCK_CONDITION[key] || "";
}

// SUN-CREW-MARK-WORDS-01 (decision 35, item 34): the crew board's words for state.marks, which
// #565 stopped printing as raw tags. Each inner list is one thread of the run; the first tag
// present prints its sentence, in What Remains' order (crewEpilogues). Many sentences are that
// paragraph's own. A tag with no entry here prints nothing, so no raw tag reaches the board.
const CREW_MARK_WORDS = {
  lena: [
    [["watched_vent", "She watched you vent the lower ring."]],
    [["dying_held", "She said the sex did not change the math, and that she was glad it happened."],
      ["held_only", "You sat up with her one night, and only that."],
      ["declined", "She offered; you stepped back."]],
    [["pursuit_declined", "She asked a second time; you would not spend the last dose."]]
  ],
  elias: [
    [["approved_vent", "He approved the vent."]],
    [["bonded", "You sat with him over a drink that was never ship-issue."],
      ["bond_skipped", "You left his drink untouched."]]
  ],
  mira: [
    [["watched_stop", "She looked away when you ordered Rourke's treatment stopped."]],
    [["people_first", "At the schematic you told her people come first."],
      ["drive_first", "At the schematic you told her the ship comes first."]],
    [["held_only", "You told her that you cared about her, and that you gave her orders, so not that night."],
      ["declined", "She asked you for one honest hour, and you said no, quickly."]],
    [["pursuit_declined", "She asked a second time; you would not make the record public."]]
  ],
  tomas: [
    [["grief", "He grieved the lower ring."]],
    [["bonded", "You sat in on his card game."],
      ["bond_skipped", "You folded early; duty was waiting."]],
    [["held", "He told you he was close to breaking; your answer let him hold."],
      ["broke", "He told you he was close to breaking. You answered with the future; his calm came back all at once, and he did not argue."],
      ["warned", "He told you he was close to breaking."]]
  ],
  amara: [
    [["plants_matter", "She heard you say that living things matter."],
      ["math_first", "She heard you say that the numbers came first."]],
    [["held_only", "You told her that you wanted her company that night, and not sex."],
      ["declined", "She asked if you wanted her; you said no."]],
    [["privacy_left", "You left her and Tomas the hour they had claimed."],
      ["interrupted", "You walked in on her and Tomas and asked them to stop."]],
    [["pursuit_declined", "She asked a second time; you would not claim the vent delay."]]
  ],
  jiro: [
    [["bonded", "You stayed with him at the star tracker."],
      ["bond_skipped", "You left him the work."]]
  ],
  sela: [
    [["spoken", "She spoke to you at her yellow circle."]],
    [["held_only", "You sat with her one evening, as her friend, and only that."],
      ["declined", "She asked, in complete sentences; you did not take it further."]],
    [["pursuit_declined", "She asked a second time; you refused the vault vow."]]
  ],
  vess: [
    [["accepted", "She asked you to try it with her, and you said yes; how far it went was hers to say."],
      ["declined", "She asked you once to try it with her; you said no, and she didn't ask again."]]
  ]
};
function crewMarkWords(key) {
  // Living only, as the board printed marks before #565. Reads state; writes nothing.
  if (!isAlive(key) || !state.marks || !state.marks[key]) return "";
  // A recorded romance is the board's Romance line, so the stay-or-step-back sentence yields to
  // it, as the What Remains paragraph does.
  const romance = !!(state.romance && (state.romance[key] || (key === "amara" && state.romance.amara_tomas)));
  return (CREW_MARK_WORDS[key] || []).map(thread => {
    const hit = thread.find(([tag]) => hasMark(key, tag) && !(romance && (tag === "held_only" || tag === "declined")));
    return hit ? hit[1] : "";
  }).filter(Boolean).join(" ");
}

function isRecovered(who) {
  return !!(state.recovered && state.recovered[who]);
}

function isAlive(key) {
  // Tomas / Jiro start missing (not dead). Alive only after recovered.X and not later killed.
  // Vess is permanent 10th: absent until recovered.vess; then normal death tracking.
  // Rourke uses normal death tracking.
  if (key === "tomas" || key === "jiro" || key === "vess") {
    return isRecovered(key) && !state.dead.includes(key);
  }
  return !state.dead.includes(key);
}

function visibleCrewKeys() {
  // Same roster the Crew panel paints: unrecovered Tomas/Jiro/Vess stay off the board.
  return CREW_ORDER.filter(k => {
    if (!crew[k]) return false;
    if (k === "tomas" || k === "jiro" || k === "vess") return isRecovered(k);
    return true;
  });
}

function visibleLivingCrewCountFrom(dead, recovered) {
  // Snapshot roster only. Callers painting a stored save must not read live state.
  const deadList = Array.isArray(dead) ? dead : [];
  const rec = recovered && typeof recovered === "object" ? recovered : {};
  return visibleLivingCrewFrom(deadList, rec).length;
}
function visibleLivingCrewFrom(dead, recovered) {
  return CREW_ORDER.filter(k => {
    if (!crew[k]) return false;
    const gone = dead.includes(k);
    if (k === "tomas" || k === "jiro" || k === "vess") return !!recovered[k] && !gone;
    return !gone;
  });
}

function visibleLivingCrewCount() {
  // HUD Crew number: living names the player can actually tap, not state.survivors.
  return visibleLivingCrewCountFrom(state.dead, state.recovered);
}

// SUN-STORY-BIBLE-01: a run can lose everybody but one, or everybody. The scenes that take a crowd for granted ask
// here first. lastOneName is empty when nobody is left.
// A small price for a button that has to stay open whatever is left: taken when there's enough of it to spare.
function spareable(stat, amount) { return state[stat] > amount ? { [stat]: -amount } : {}; }

// Nothing grows in the bay: the annex trays died in the rushed catch, or the garden went into the air pipes. What was sown after the catch is up once the ninety-one quiet days are over (SUN-RING-AND-GARDEN-01).
function bayBare() { return !!state.flags.trays_dead && !state.flags.months || state.flags.breath_answer === "garden"; }
function nearlyAlone() { return visibleLivingCrewCount() <= 1; }
function lastOne() { return LIVING_CREW_KEYS.find(isAlive) || ""; }
// The name of the one who is left, when there is one and no more.
function onlyOneName() { return LIVING_CREW_KEYS.filter(isAlive).length === 1 ? lastOneName() : ""; }
function lastOneName() { return lastOne() ? crewFirstName(lastOne()) : ""; }


// SUN-RECAP-HONESTY-01: a private hour was spent this run (a romance, a held hour, or one the
// ship interrupted). Read from existing romance/marks/flags only.
function privateHourTaken() {
  return ROMANCEABLE.some(k => state.romance[k] || hasMark(k, "held_only") || courted(k)) ||
    !!state.romance.amara_tomas ||
    hourInterrupted();
}
// SUN-WEAK-SCENES-01: an hour that the alarm stopped before it began (bond_*) was not spent with anybody.
function hourInterrupted() { return !!state.flags.ship_interrupt_fired && !/^bond_/.test(state.flags.interrupt_return || ""); }

// SUN-NEW-PLAYER-01: every private hour so far was a held one. Nobody aboard believes that.
function onlySatUp() {
  return privateHourTaken() && !ROMANCEABLE.some(k => state.romance[k]) && !state.romance.amara_tomas && !hourInterrupted();
}

// SUN-NEW-PLAYER-01: whoever asks for a private hour after the airlock does not pretend that it was not opened. Text only.
function ventShadow(who) {
  if (state.flags.crisis !== "vent") return "";
  return {
    lena: `"There are two charts in my drawer with nothing to write in them," she says. "You gave that order. I'm not going to chart round it, and it's in here with us. All right. Now I've said it."\n\n`,
    mira: `"I have the airlock log open on the other screen," she says. "It's your order and it's my shift. I haven't forgiven it. I check every day. I'd still rather that you stayed."\n\n`
  }[who] || "";
}

function relationshipDebtors() {
  // Living crew who notice heavy favoritism / exclusive romance and cool off.
  // Not jealousy minigame — people measuring who gets private time.
  // SUN-RECAP-HONESTY-01: nobody measures private hours that were never spent, and nobody whose
  // own numbers say they are fine is listed: trust 60+ (above every starting trust) or affinity 30+
  // (the ending's "still looks for you" bar). See the return below.
  if (!privateHourTaken()) return [];
  const keys = LIVING_CREW_KEYS.filter(isAlive);
  const fav = favoritism();
  const romanced = ["lena", "mira", "amara", "tomas", "sela", "vess"].filter(k => state.romance[k] || state.romance.amara_tomas && (k === "amara" || k === "tomas"));
  const favored = fav ? fav.favored : (romanced.length === 1 ? romanced[0] : null);
  const debtors = [];
  if (!favored && romanced.length === 0) return debtors;
  for (const k of keys) {
    if (k === favored) continue;
    if (romanced.includes(k)) continue;
    const aff = state.affinity[k] || 0;
    const topAff = Math.max(0, ...(favored ? [favored] : romanced).map(who => state.affinity[who] || 0)); // several partners, and none ahead: the closest of them
    if (favored && topAff - aff >= 18) debtors.push(k);
    else if (romanced.length >= 1 && aff < 22 && topAff >= 35) debtors.push(k);
  }
  // Cap so debt stays readable. SUN-RECAP-HONESTY-01: then drop anyone whose own numbers say they
  // are fine, so the list only ever loses names the old rule printed.
  return debtors.slice(0, 4).filter(k => (state.trust[k] || 0) < 60 && (state.affinity[k] || 0) < 30 && k !== state.flags.junctionChoice && !hasMark(k, "held_only") && !(k === "lena" && livesLove()));
}

// ═══ CONTENT-BLOCK DECLARATION ══════════════════════════════════
// CONTENT_ID: what_remains [POST-ENDING REFLECTION DATA]
// VERSION: 0.29        TICKET: What Remains
// SPINE: after the resolved ending screen; separately skippable
// PRECONDITIONS: an ending has resolved; every candidate is proven by
//   current-run state under the selector below
// STATE WRITES: none; selection and rendering are side-effect-free
// DEATH EXPOSURE: reads state.dead plus matching state.deathCause only;
//   dead names are past-tense facts and never emit speech or action
// IMAGE: REUSE resolved ending image/background; NO ART_REQUEST
// ═════════════════════════════════════════════════════════════════

// "a", "a and b", "a, b and c".
function inWords(list) {
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0] || "";
}
function namesOf(keys) { return inWords(keys.map(crewFirstName)); }

function whatRemainsJoinNames(keys) {
  const names = keys.map(key => crew[key] ? crew[key].first : key);
  if (names.length < 2) return names[0] || "";
  if (names.length === 2) return names[0] + " and " + names[1];
  return names.slice(0, -1).join(", ") + ", and " + names[names.length - 1];
}

function whatRemainsDeathClause(key, cause) {
  const name = crew[key] ? crew[key].first : key;
  switch (cause) {
    case "died with company":
      return `${name} died with you beside him`;
    case "ordered to stop treatment":
      return `${name} died after you had the treatment stopped`;
    case "attempted rescue, still died":
      return `${name} died while you were trying to save him`;
    case "died in silence while orders waited":
      return `${name} died while everybody waited for you to say something`;
    case "died while command was taken":
      return `${name} died while you gave your first orders`;
    case "vented with the lower ring":
      return `${name} died when the lower ring was opened to space`;
    case "vented at twenty":
      return `${name} died when the lower ring was opened to space; she was twenty`;
    case "resources diverted to the vault":
      return state.flags.alarm_lena === "hers" ? `${name} died at the end of her watch, after she'd said no to being treated` : `${name} died after the power for her treatment went to the vault`;
    // SUN-BLEAK-ENDING-HONESTY-01: this cause is written only after the Commander kept the packs and
    // power committed elsewhere at act3_lethal_lena_clock, so the clause names that order.
    case "kept working until the clock ran out":
      return state.flags.alarm_lena === "hers" ? `${name} died at the end of her watch, after she'd said no to being treated` : `${name} died finishing her watch, after you kept the packs and the power for something else`;
    case "refused the order and paid for it":
      return `${name} died after refusing the order`;
    case "went back for the living and did not return":
      return `${name} died saving the annex, when his air ran out`;
    // SUN-BLEAK-ENDING-HONESTY-01: written only when the Commander sealed B-four with Elias inside.
    case "held the line":
      return `${name} died holding a door, after you had it sealed`;
    case "would not leave the board":
      return `${name} died after refusing to leave the board`;
    case "finished the repair":
      return `${name} finished the repair and died`;
    case "lost the shared medical line to Lena":
      return `${name} died when the one medical line went to Lena`;
    case "vented breathing in the service pocket":
      return `${name} died when you opened the end of the service run to space`;
    // SUN-LEFT-BEHIND-01: a rescue refused.
    case "left on the annex":
    case "left in the blister":
    case "left on Dawnbreak":
      return `${name} was ${cause}`;
    // SUN-PLANET-YEAR-03: the long cold, after the landing.
    case LONG_CAUSE.sent:
      return `${name} died on the planet, after you sent ${key === "elias" || key === "tomas" || key === "jiro" ? "him" : "her"} out between the two houses`;
    case LONG_CAUSE.held:
      return `${name} died on the planet, holding up a light that you saw`;
    default:
      return `${name} died`;
  }
}

function whatRemainsDeathFacts() {
  const seen = new Set();
  const ordered = [];
  for (const key of (state.dead || [])) {
    if (!key || seen.has(key)) continue;
    seen.add(key);
    ordered.push(key);
  }
  const rourkeIndex = ordered.indexOf("rourke");
  if (rourkeIndex > 0) ordered.unshift(ordered.splice(rourkeIndex, 1)[0]);
  const clauses = ordered.map(key => whatRemainsDeathClause(
    key,
    state.deathCause && state.deathCause[key]
  ));
  if (!clauses.length) return [];
  if (clauses.length <= 3) return [clauses.join("; ") + "."];
  const splitAt = Math.ceil(clauses.length / 2);
  return [
    clauses.slice(0, splitAt).join("; ") + ".",
    clauses.slice(splitAt).join("; ") + "."
  ];
}

function whatRemainsCrisisFact() {
  const vaultClauses = {
    behind: "When there was only power for the vault or the people, everybody moved in behind the vault, and the ring froze", // SUN-BEHIND-VAULT-01
    future: "When there was only power for the vault or the people, the vault got it, and the people were cold",
    living: "When there was only power for the vault or the people, the people got it, and some of the vault was lost",
    split: "When there was only power for the vault or the people, you shared it out, and there was too little for either"
  };
  const breathClauses = {
    racks: "when the air went bad, it was cleaned with filters and outer racks from the vault",
    trunks: "when the air went bad, the crew went into the ducts and scraped them clean by hand",
    garden: "when the air went bad, the whole garden was used up to clean it",
    blacksleep: "when the air went bad, the weakest were put to sleep until it was clean, and Lena stayed awake to run it",
    bath: "when the air went bad, all of it was bubbled through the baths", // SUN-REBUILD-SHIP-01
    alone: "when the air went bad, you went into the ducts alone for three days", // SUN-CRISIS-BRANCHES-01
    oneroom: "when the air went bad, the ducts were opened to space, with everybody aboard in the galley",
    bled: "when the air went bad, everybody lived on suit tanks for six days",
    hearing: "when the air went bad, everybody aboard took ten minutes at a time in the ducts", // SUN-COMMANDER-PAST-01
    sitdown: "when the air went bad, everybody sat still for three days, and starved what was growing in it",
    doors: "when the air went bad, the ship was emptied and cleaned, one room at a time",
    window: "when the air went bad, a vent was opened at each end of the ship, and a dry wind went through"
  };
  const custodyClauses = {
    possession: state.flags.vault_sacrifice === "behind" ? "when the ship overheated, the heat was sent through that same ring, with people asleep at the near end of it" // SUN-BEHIND-VAULT-01
      : ["living", "split"].includes(state.flags.vault_sacrifice) || state.embryos < 100 // SUN-OPEN-PATHS-01
      ? "when the ship overheated, the heat was sent through the ring where the crew slept, and the vault kept what it had left"
      : "when the ship overheated, the heat was sent through the ring where the crew slept, and the vault stayed whole",
    thawed: "when the ship overheated, the vault's outer racks were thawed to take the heat",
    severed: "when the ship overheated, Mira cut the melted junction by hand, and the cold of it hurt her for good",
    shared: "when the ship overheated, Sela was given the second key to the vault",
    bath: "when the ship overheated, the vault's heat was run off into the baths", // SUN-REBUILD-SHIP-01
    alone: "when the ship overheated, you went outside and cut the melted junction by hand", // SUN-CRISIS-BRANCHES-01
    steam: "when the ship overheated, two-thirds of the water was boiled off into space",
    shares: "when the ship overheated, the heat was shared out by hand, a little to every room",
    ruling: "when the ship overheated, there was a hearing, and the vault and the ring each took a part of the heat", // SUN-COMMANDER-PAST-01
    tearun: "when the ship overheated, the heat was let out through a crawlway that was never on the plans",
    rolled: "when the ship overheated, the ship was rolled for four days, so that the dark took the heat",
    asked: "when the ship overheated, the heat went into eleven tons of ice that everybody knew about but you"
  };
  const clauses = [];
  const vault = vaultClauses[state.flags.vault_sacrifice];
  if (vault) clauses.push(vault);
  if (state.crisisPath === "breath") {
    const breath = breathClauses[state.flags.breath_answer];
    if (breath) clauses.push(breath);
  } else if (state.crisisPath === "custody") {
    const custody = custodyClauses[state.flags.custody_answer];
    if (custody) clauses.push(custody);
  }
  // SUN-RECAP-HONESTY-01: the crisis clauses name the event, not its package title.
  if (!clauses.length) return null;
  const line = clauses.join("; ") + ".";
  return line.charAt(0).toUpperCase() + line.slice(1);
}

// Only two promise tests kill: prom_vent_break (Amara's) and prom_line_break (Lena's). The victim's
// death is always in state.dead, so whatRemainsDeathFacts() has already printed it with its cause.
function whatRemainsPromiseCausedDeath(owner) {
  if (state.promises[owner] !== "broken") return false;
  const causes = Object.values(state.deathCause || {});
  if (owner === "amara") return causes.includes("vented breathing in the service pocket");
  if (owner === "lena") return causes.includes("lost the shared medical line to Lena");
  return false;
}

// SUN-TOMAS-PROMISE-LINE-01 (Myth read of #597): Tomas's promise as a crisis test settled it, or null.
// An Off-Shift vow is "kept" by fiat with no test (offshift_tomas_r), so a kept result counts only
// after a pre-crisis make: prom_make_tomas is reached only from bond_tomas, and every bond_tomas
// answer marks Tomas "bonded" or "bond_skipped"; a run that vows at Off-Shift never has either mark.
// "broken" is written only by the crisis tests (custody_after, breath_trunks). No new key.
function tomasCrisisResult() {
  const result = state.promises.tomas;
  if (result === "broken") return state.crisisPath === "custody" || state.crisisPath === "breath" ? "broken" : null;
  if (result === "kept") return hasMark("tomas", "bonded") || hasMark("tomas", "bond_skipped") ? "kept" : null;
  return null;
}

function whatRemainsPromiseLine(owner) {
  const result = state.promises[owner];
  if (result !== "kept" && result !== "broken") return null;
  if (owner === "tomas" && !tomasCrisisResult()) return null;
  // SUN-PROMISE-DEATH-ONCE-01 (decision 21): when the break killed someone, the death line above
  // carries the death and its cause, so the promise line says only that the promise broke.
  const lines = {
    amara: {
      kept: "You promised Amara that nobody breathing would be vented, and you kept the vent shut until everybody was out.",
      broken: "You promised Amara that nobody breathing would be vented, and you opened the vent with somebody still in there.",
      fatal: "You promised Amara that the vent would stay shut, and it didn't."
    },
    tomas: {
      kept: "You promised Tomas that the living would come first, and they did.",
      broken: state.crisisPath === "breath"
        ? "You promised Tomas that the living would come first, and then you spared the vault's racks and sent the crew into the ducts."
        : "You promised Tomas that the living would come first, and then you sent the heat through the ring where they slept."
    },
    lena: {
      kept: "When there was one medical line for two patients, you kept your promise to Lena, and the other one got it.",
      broken: "When there was one medical line for two patients, you broke your promise to Lena and gave it to her, and the other patient died.",
      fatal: "You promised Lena that the medical line would stay with the other patient, and it didn't."
    },
    sela: {
      kept: "When frightened people wanted Sela's job taken away from her, you stood between them.",
      broken: "When frightened people wanted Sela's job taken away from her, you let them have it."
    },
    mira: {
      kept: "The ship asked to go back to the founders' rules, and you said no; whoever is alive decides.",
      broken: "You let the ship go back to the founders' rules; everybody who wrote them is dead."
    }
  };
  if (owner === "elias") {
    if (result === "kept") return "You took the Deck Four recording to Elias first, all of it, as you had promised.";
    if (state.flags.prom_deck4_edited) {
      return "You let everybody read the Deck Four recording with the worst of it taken out, and Elias found out with the rest.";
    }
    if (state.flags.prom_deck4_buried) {
      return "You told nobody about the Deck Four recording; Elias heard it later, from the ship.";
    }
    return null;
  }
  if (!lines[owner]) return null;
  if (lines[owner].fatal && whatRemainsPromiseCausedDeath(owner)) return lines[owner].fatal;
  return lines[owner][result];
}

function whatRemainsPromiseFact() {
  const owners = ["amara", "tomas", "elias", "lena", "sela", "mira"];
  const tested = owners.filter(owner => {
    const result = state.promises[owner];
    return result === "kept" || result === "broken";
  });
  const prioritized = [
    ...tested.filter(whatRemainsPromiseCausedDeath),
    ...tested.filter(owner => !whatRemainsPromiseCausedDeath(owner))
  ];
  for (const owner of prioritized) {
    const line = whatRemainsPromiseLine(owner);
    if (line) return line;
  }
  return null;
}

function whatRemainsRelationalFact() {
  // SUN-RECAP-HONESTY-01: the shared night in the bay makes Amara and Tomas partners too.
  const shared = !!state.romance.amara_tomas;
  const partners = ["lena", "mira", "amara", "tomas", "sela", "vess"]
    .filter(key => state.romance[key] || (shared && (key === "amara" || key === "tomas")));
  if (!partners.length) return null;
  const living = partners.filter(isAlive);
  const dead = partners.filter(key => !isAlive(key));
  const allNames = whatRemainsJoinNames(partners);
  if (partners.length === 1) {
    if (living.length) return `You had a romance with ${allNames}; she was alive when the run ended.`;
    return `You had a romance with ${allNames} before her death.`;
  }
  if (!dead.length) {
    const subject = partners.length === 2 ? "both" : "all";
    return `You had romances with ${allNames}; ${subject} were alive when the run ended.`;
  }
  if (!living.length) return `You had romances with ${allNames} before their deaths.`;
  const livingNames = whatRemainsJoinNames(living);
  const deadNames = whatRemainsJoinNames(dead);
  const livingVerb = living.length === 1 ? "was" : "were";
  return `You had romances with ${allNames}; ${livingNames} ${livingVerb} alive at the ending, and ${deadNames} had died.`;
}

function whatRemainsFacts() {
  const ideologyLines = {
    future: "Most of your orders were for the future.",
    living: "Most of your orders were for the living.",
    split: "Your orders were split between the future and the living."
  };
  const facts = [ideologyLines[whatRemainsIdeologyShape()]];
  const day = runDayWords(state.flags.day); // SUN-DAYS-RUN-01
  const terms = [day && `You flew the ship of ${day}. Everybody who started that day had the same one.`,
    state.flags.ship_sent ? "Somebody sent you this ship." : state.flags.again && "You flew the same ship as the run before.", whatRemainsBeforeFact(), whatRemainsHabitsFact(), whatRemainsCarriedFact(), whatRemainsTermsFact(), whatRemainsRoomsFact(), whatRemainsLookedFact()].filter(Boolean).join(" ");
  if (terms) facts.push(terms);
  facts.push(...whatRemainsDeathFacts());
  const crisis = whatRemainsCrisisFact();
  if (crisis) facts.push([crisis, whatRemainsPostsFact()].filter(Boolean).join(" "));
  const promise = whatRemainsPromiseFact();
  if (promise && facts.length < 6) facts.push(promise);
  const relational = whatRemainsRelationalFact();
  // SUN-GEMINI-FULL-02: six lines at most, but who you were with is never the one that's left out, as it was in a run with many dead.
  if (relational && facts.length < 6) facts.push(relational);
  else if (relational) facts[5] += ` ${relational}`;
  return facts.filter(Boolean).slice(0, 6);
}

// SUN-CREW-EPILOGUES-01 (ROADMAP §14A Wave 1, workstream 4): one paragraph per crew member, alive
// or dead, in the What Remains screen under the 3–6 reflection lines (which stay as L-008 has them).
// Every sentence is a fact of this run: a tested promise, a private line, a recorded answer. The
// logged cause of death is printed once, in the reflection lines above; a dead crew member's
// paragraph opens on the person, not the cause (decision 21, 2026-11-06). When a broken promise
// killed someone, the holder's sentence says where the line or the vent went, not that the other
// one died (SUN-PROMISE-DEATH-ONCE-01). Untested promises are never mentioned (L-024). The dead are
// past tense only and never speak. Unrecovered crew were never aboard and get one sentence saying
// so. Each paragraph is written in that character's own lens for the dead (CHARACTER_BIBLE "Dead:"
// rules): Lena clinical fact plus one detail, Elias by what is covered, Mira by what was built and whether it holds,
// Tomas by present habits, Amara by what was tended and who is owed, Jiro by a logged position,
// Sela by names at yellow, Vess by registry order.
function crewEpilogues() {
  const f = state.flags;
  const dead = (k) => state.dead.includes(k);
  const cause = (k) => state.deathCause[k];
  const gone = (k) => `${crew[k] ? crew[k].first : k} was dead when the run ended.`;
  // SUN-ROMANCE-ENDINGS-REACH-01: a partner who stayed after the junction hour had the last one.
  // The one you picked keeps that line; whoever you went on to afterward, and stayed with, has words of her own.
  const pick = f.junctionChoice, late = !pickedLastNight() && LIVING_CREW_KEYS.includes(pick) && lastPrivateHour() !== pick ? lastPrivateHour() : null;
  const stayedLate = late && LATE_HOURS[late].done();
  const lastHour = (k, her) => late === k ? stayedLate ? ` ${crewFirstName(pick)} had your last free hour, and then you went on to ${crewFirstName(k)}, and stayed.` : ""
    : (late && !stayedLate ? pick : lastPrivateHour()) === k ? ` ${toldEnding("remains_hour_" + her)}`
    : lastPrivateHour() === "amara_tomas" && ["amara", "tomas"].includes(k) ? ` The last private hour of the run was ${k === "amara" ? "hers and Tomas's" : "his and Amara's"}.` : "";
  const rootCause = f.burn_unverified || f.margin_spent_extra;
  const out = [];

  // Rourke: the opening dead. SUN-BLEAK-ENDING-HONESTY-01 (decision 21): his death and its cause are
  // the reflection line's; the paragraph opens on him, like the others, with his crew-sheet fact.
  if (dead("rourke")) out.push(`Rourke was dead when the run ended. ${toldEnding("remains_rourke")}${{ arrived: ` He let twelve people in at door six. The ship has it written down.`, crew: ` He opened door six for twelve people, and the crew know it now.`, lit: ` He opened door six for twelve people. You know it, and you've told nobody. The lamp's still lit.` }[state.flags.night_door] || ""}`);

  // Lena — a clinical fact and one detail.
  {
    let p;
    if (dead("lena")) {
      p = gone("lena");
      if (cause("lena") === "kept working until the clock ran out") p += ` She had finished everybody's chart but her own; the last thing she wrote was about somebody else.`;
    } else {
      // SUN-BLEAK-ENDING-HONESTY-01: every living Lena gave her own prognosis at aftermath (not
      // reversible; months, not years). The trauma circuit or the cradle bus keeps her functional
      // and clears state.dying.lena, but reverses nothing, so the clock she charted still runs.
      p = `Lena was alive when the run ended, ${toldEnding("remains_lena")}`;
    }
    // SUN-FLAG-PAYOFFS-01: the succession notes from offshift_lena (lena_notes).
    if (f.lena_notes) p += dead("lena") || endingAhead() === "The Quiet Ship" ? ` You had her succession notes, for whoever would do her job next, in her handwriting.` : ` You have her succession notes, for whoever does her job next, in her handwriting; the thinner folder is about herself, and it still says no last dose.`;
    if (f.rourke === "stopped") p += ` Rourke's chart still says "treatment stopped, by order"; she never changed it, or what she had written under it.`;
    else if (f.rourke === "tried") p += ` She worked on Rourke for forty-three minutes after she knew that it was no good.`;
    if (state.promises.lena === "kept") p += ` When there was one medical line for two patients, you left it with the other patient, as she had asked.`;
    else if (state.promises.lena === "broken") p += whatRemainsPromiseCausedDeath("lena") ? ` When there was one medical line for two patients, you gave it to her.` : ` When there was one medical line for two patients, you gave it to her, and the other patient died.`;
    if (state.romance.lena) p += ` You had sex with her, not out of pity, and you were the one who stayed.`;
    else if (hasMark("lena", "held_only")) p += lenaKissed() ? ` You sat up with her one night, and only that, and you kissed her on another.` : ` You sat up with her one night, and only that.`;
    else if (hasMark("lena", "declined")) p += ` She asked you to stay once, and you didn't.`;
    p += dateRemainsLine("lena") + closeRemainsLine("lena") + quarrelRemainsLine("lena") + homeRemainsLine("lena") + bathRemainsLine("lena"); // SUN-ROMANCES-01
    if (f.pair_triage === "chart") p += ` You said that Rourke didn't belong on her list, because it was for the living.`;
    p += livesRemainsLine("lena"); // SUN-CREW-LIVES-01
    p += secretRemainsLine("lena"); p += hourRemainsLine("lena");
    p += lastHour("lena", "hers");
    out.push(p);
  }

  // Elias — by what he covers.
  {
    let p;
    if (dead("elias")) p = `${gone("elias")}${f.before_end || ["mine", "shared", "turns", "handles"].includes(f.night_elias) ? "" : " Nobody counts the doors on his round now."}`;
    else p = `Elias was alive when the run ended, ${toldEnding("remains_elias")}`;
    // SUN-FLAG-PAYOFFS-01: the manifest line read beside Elias at act3_vault_face_read. No state records
    // who was at the terminal, so this infers it: Sela reads there when she is alive, Elias only when
    // she is not. That holds because Sela's one death aboard (vent, scenes-02) comes before the vault face. Dead on the ground, after the
    // landing (long_stops), she had read there: selaRead() (SUN-PLANET-YEAR-03). sun-playerflow-flag-payoffs-checks fails if another site becomes reachable after it.
    if (f.vault_face_read && !selaRead()) p += dead("elias") ? ` His manifest count had a second column, one entry long, in your name.` : ` His manifest count has a second column, one entry long, in your name.`;
    if (hasMark("elias", "approved_vent")) p += ` He agreed with you about opening the lower ring.`;
    if (f.ship_memory === "proper_seal") p += ` He slept against the Deck 4 door until you had the seal mended properly.`;
    else if (f.ship_memory === "open_wound") p += ` He slept against the Deck 4 door, beside a seal that you had let go so that people could eat.`;
    else if (f.ship_memory === "jury_rig") p += ` He slept against the Deck 4 door every other night, ${gaveOther("panel") ? "beside a panel out of your cabin" : "because the patch was only half done"}.`;
    if (f.past && !f.file && !f.file_end && f.berth_told) p += ` You told everybody what was in the file that he kept on you. Nobody had made you.`;
    else if (f.past === "lena_only" && !f.file && !f.file_end) p += ` He told Lena what was in the file that he kept on you, because you had said that he could.`;
    else if (f.past && !f.file && !f.file_end) p += dead("elias") || endingAhead() === "The Quiet Ship" ? ` The file that he kept on you was still shut.` : gaveOther("pages") ? ` The file that he keeps on you stayed shut. He had filled in five of your six pages by then, and it isn't all bad.` : ` The file that he keeps on you stayed shut.`; // past_leak
    if (state.promises.elias === "kept") p += ` You took him the Deck Four recording before anybody else, as you had promised.`;
    else if (state.promises.elias === "broken" && f.prom_deck4_edited) p += ` He read the Deck Four recording when everybody did, with the worst of it taken out.`;
    else if (state.promises.elias === "broken" && f.prom_deck4_buried) p += ` You never told him about the Deck Four recording; he heard it from the ship.`;
    if (f.pair_shield) p += ` After Mira he said once what she was to him, and did not say it again.`;
    else if (f.pair_seal === "bulkhead") p += ` On the galley slate, what the Deck 4 repair cost is down under one word: bulkhead.`;
    if (f.vault_sacrifice === "future" && f.custody_answer === "possession" && !dead("elias")) p += ` When you sent the heat through the ring to save the vault, he counted who was sleeping there, and said that the vault was full anyway.`;
    p += livesRemainsLine("elias"); // SUN-CREW-LIVES-01
    p += secretRemainsLine("elias"); p += hourRemainsLine("elias");
    p += lastHour("elias", "his");
    out.push(p);
  }

  // Mira — what she built and whether it holds.
  {
    let p;
    if (dead("mira")) {
      p = gone("mira");
      if (cause("mira") === "finished the repair") p += ` The repair outlasted her.`;
      else if (cause("mira") === "would not leave the board") p += ` She was still at her board when the doors shut.`;
      else p += f.patch === "failed" ? ` Deck 4 did not hold in the last turn.` : ` What she rebuilt was still holding.`;
    } else {
      p = `Mira was alive when the run ended${f.patch === "failed" ? "; Deck 4 did not hold in the last turn" : ", and " + toldEnding("remains_mira")}.`;
    }
    if (f.custody_answer === "severed") p += ` She cut the melted junction by hand, out in the cold, and it hurt her for good.`;
    else if (f.changeorders === "logged") p += ` The papers that show the launch was moved up went into the log, with nothing written under REASON.`;
    else if (f.changeorders === "buried") p += ` You kept the papers that show the launch was moved up out of the log.`;
    if (hasMark("mira", "drive_first")) p += ` You had told her early on that the ship came first.`;
    else if (hasMark("mira", "people_first")) p += ` You had told her early on that she was a person, and not only the repair, and at her board she reminded you.`;
    if (state.promises.mira === "kept") p += ` You said no to the founders' rules, and she took their names off every lock.`;
    else if (state.promises.mira === "broken") p += ` You let the founders' rules run the ship, and she watched the rations change that night.`;
    if (state.romance.mira) p += ` You had sex with her${f.mira_root_cause ? `, and she asked you the one question that she had no way to look up` : ``}.`;
    else if (hasMark("mira", "held_only")) p += ` You told her that you cared about her, and that you gave her orders, so not that night.`;
    else if (hasMark("mira", "declined")) p += ` She asked you for one honest hour, and you said no, quickly.`;
    p += dateRemainsLine("mira") + closeRemainsLine("mira") + quarrelRemainsLine("mira") + homeRemainsLine("mira") + bathRemainsLine("mira");
    if (f.pair_burn === "finding") p += rootCause ? ` The long burn is in the log her way: the number, and the reason for it.` : ` The long burn is in the log her way: ninety-four percent, and that's all.`;
    else if (f.pair_burn === "both") p += ` The long burn is in the log both ways, hers and Jiro's, and they don't agree.`;
    p += livesRemainsLine("mira"); // SUN-CREW-LIVES-01
    p += secretRemainsLine("mira"); p += hourRemainsLine("mira");
    p += lastHour("mira", "hers");
    out.push(p);
  }

  // Tomas — present habits.
  if (!isRecovered("tomas")) {
    out.push(leftBehind("tomas") ? leftEpilogue("tomas") : `Tomas was never brought aboard.`);
  } else {
    let p;
    const bare = bayBare() || f.said_tomas === "annex"; // nothing left to plant in: they died, or they went with the annex
    if (dead("tomas")) p = `${gone("tomas")} ${bare ? "He ate the paste with everybody else, so that it was a meal." : "He used to taste the soil before he planted anything; nobody said a word."}`;
    else if (bare) p = `Tomas was alive when the run ended. ${endingAhead() === "The Quiet Ship" ? "He ate the paste with everybody else, so that it was a meal." : toldEnding("remains_paste")}`;
    else p = `Tomas was alive when the run ended. ${endingAhead() === "The Quiet Ship" ? "He used to taste the soil before he planted anything; nobody said a word." : toldEnding("remains_soil")}`;
    if (f.trays_dead && f.tomas_scapegoated) p += ` His trays were lost when the annex was caught in a hurry, and people blamed him for it.`;
    else if (f.trays_dead && f.manifest_lie) p += ` His trays were lost when the annex was caught in a hurry; he had eaten some of the seeds, and the log says that they were lost in the breach.`;
    else if (f.trays_dead) p += ` His trays were lost when the annex was caught in a hurry, and the log says so.`;
    else if (f.stores === "seize") p += ` You had taken everybody's private food before he came aboard.`;
    else if (f.stores === "vote") p += ` The others had voted for one common store before he came aboard.`;
    if (f.tomas === "living") {
      if (tomasCrisisResult() !== "kept") p += ` When he asked if you'd always come for them, you told him yes, and it was enough for him.`; // kept: the promise below says it
      if (tomasCrisisResult() !== "kept" && state.promises.tomas === "declined") p += ` He asked for your word on it as well, and you wouldn't give it.`;
    }
    else if (f.tomas === "future") p += ` When he asked, you told him that the future was worth it; he went very calm, and he didn't argue.`;
    else if (f.tomas === "hold") p += ` When he asked, you told him to hold on a little longer, and he did.`;
    const tomasTest = tomasCrisisResult();
    if (tomasTest === "kept") p += ` ${f.tomas === "future" ? "Before that you had promised" : "You had promised"} him that the living would come first, and ${f.tomas === "future" ? "in the end " : ""}they did; he counted what it cost.`;
    else if (tomasTest === "broken" && state.crisisPath === "custody") p += ` You had promised him that the living would come first, and then you sent the heat through the ring; he counted who was in there.`;
    else if (tomasTest === "broken") p += ` You had promised him that the living would come first, and then you spared the vault and sent the crew into the ducts; he counted who went.`;
    else if (f.vault_sacrifice === "future") p += ` The power had gone to the vault before he came aboard; he counted who had been cold because of it.`;
    if (f.pair_triage === "count") p += ` You had Rourke put on his list, by name.`;
    else if (f.pair_seal === "names") p += ` What the Deck 4 repair cost is on his slate, under people's names.`;
    else if (f.pair_grudge) p += ` He and Jiro made up their quarrel, and nobody said sorry.`;
    p += livesRemainsLine("tomas"); p += hourRemainsLine("tomas"); // SUN-CREW-LIVES-01
    if (state.romance.amara_tomas && lastPrivateHour() !== "amara_tomas") p += ` He and Amara asked you to stay one night, and you said yes out loud.`;
    p += lastHour("tomas", "his");
    out.push(p);
  }

  // Amara — what she tended and who she owed.
  {
    let p;
    const green = f.breath_answer === "garden" ? "had been used up to clean the air"
      : f.hydro === "full" ? "was still full" : f.hydro === "minimal" ? "was down to a few racks" : f.hydro === "rebuild" ? "was being rebuilt" : null;
    if (dead("amara")) p = `${gone("amara")}${green ? ` Her garden ${green}${f.breath_answer === "garden" ? "" : " without her"}.` : ``}`;
    else p = `Amara was alive when the run ended${green ? `, and her garden ${green}` : ``}.`;
    if (hasMark("amara", "math_first")) p += ` She heard you say that the numbers came first.`;
    else if (hasMark("amara", "plants_matter")) p += ` She heard you say that living things matter.`;
    if (f.amara_vent_delayed) p += ` You kept a vent shut for her once, and put your name on it.`;
    if (state.promises.amara === "kept") p += ` You had promised her that nobody breathing would be vented, and you kept the vent shut until everybody was out.`;
    else if (state.promises.amara === "broken") p += whatRemainsPromiseCausedDeath("amara") ? ` You had promised her that the vent would stay shut, and it didn't, and she wrote it in the log herself.` : ` You had promised her that nobody breathing would be vented, and you opened the vent with somebody still in there.`;
    if (state.romance.amara) p += ` She asked if you wanted her; you said yes and meant it${f.amara_page ? `, and she opened her ledger to your page` : ``}.`;
    else if (state.romance.amara_tomas) p += ` You walked in on her and Tomas, and stayed.`;
    else if (hasMark("amara", "held_only")) p += ` You told her that you wanted her company that night, and not sex.`;
    else if (hasMark("amara", "declined")) p += ` She asked if you wanted her; you said no.`;
    p += dateRemainsLine("amara") + closeRemainsLine("amara") + quarrelRemainsLine("amara") + homeRemainsLine("amara") + bathRemainsLine("amara");
    if (f.amara_rows) p += { arrival: ` Her last spare lamp went to the barley, so that something would get there growing.`, table: ` Her last spare lamp went to a pepper plant, so that people would want to get there.`, both: ` You hung her last spare lamp between the barley and the pepper.` }[f.amara_rows] || ``;
    if (f.pair_favor) p += ` She told you out loud who your favorites are.`;
    p += livesRemainsLine("amara"); // SUN-CREW-LIVES-02
    p += secretRemainsLine("amara"); p += hourRemainsLine("amara");
    p += lastHour("amara", "hers");
    out.push(p);
  }

  // Jiro — final position logged.
  if (!isRecovered("jiro")) {
    out.push(leftBehind("jiro") ? leftEpilogue("jiro") : `Jiro was never cut out of the blister.`);
  } else {
    let p;
    if (dead("jiro")) p = `${gone("jiro")} His last position is in the log.`;
    else p = `Jiro was alive when the run ended, ${toldEnding("remains_jiro")}`;
    if (f.burn_unverified) p += ` You burned once on old numbers of his, and he never got to check them.`;
    if (hasMark("jiro", "bonded")) p += dead("jiro") ? ` He used to argue with a dead star catalog, and win.` : ` He still argues with a dead star catalog, and still wins.`;
    if (f.pair_burn === "width") p += ` The long burn is in the log his way: how far, to the meter.`;
    if (f.pair_fix === "fix") p += isAlive("jiro") && !landfallGate() ? ` You fly by his numbers, and not by Vess's.` : ` You flew by his numbers, and not by Vess's.`;
    if (f.jiro_gap === "marked") p += ` One position in his log is marked "estimated," in his own writing.`;
    else if (f.jiro_gap === "kept") p += ` He told you about the one position that he made up, and you told nobody.`;
    else if (f.jiro_gap === "watch") p += ` You worked out the four o'clock position for him, badly, so that he could sleep.`;
    p += livesRemainsLine("jiro"); p += hourRemainsLine("jiro"); // SUN-CREW-LIVES-02
    p += lastHour("jiro", "his");
    out.push(p);
  }

  // Sela — names spoken at yellow.
  {
    let p;
    // SUN-RECAP-HONESTY-01: "at yellow" is her lamp hour, so the line needs that hour attended: her
    // junction pick, or her late hour after another pick (lastPrivateHour's rule).
    const selaHour = f.junctionChoice === "sela" ||
      (lateHour("sela") && LATE_HOURS.sela.open() && (LATE_HOURS.sela.done() || isAlive("sela")));
    const atYellow = hasMark("sela", "spoken") && selaHour;
    if (dead("sela")) {
      p = `${gone("sela")}${atYellow ? ` You sat with her once at yellow, when she said the names.` : hasMark("sela", "spoken") && f.sela_attention !== "ignored" ? ` She told you once what her yellow circles were, and you listened.` : ``}`;
      // SUN-BLEAK-ENDING-HONESTY-01: one fact for a Sela the vent took before she spoke (the vent is her
      // only death site): the circle the vent screen leaves above the sealed bulkhead, or what
      // sun_payoff's order did to the circles.
      if (p === gone("sela") && cause("sela") === "vented at twenty") p += f.sun_doctrine === "scrubbed"
        ? ` You had her yellow circles painted over.`
        : ` Her last yellow circle is still on the wall, above the door that was sealed.`;
    }
    // SUN-BLEAK-ENDING-HONESTY-01: the amber lamp exists only in her hour, so it is cited only after it.
    // Without her hour, the circles the run showed at sun_payoff, as its doctrine answer left them.
    else p = `Sela was alive when the run ended${selaHour ? `, and she still lights the lamp every night`
      : f.sun_doctrine === "doctrine" ? `; nobody aboard could tell you anymore which of the yellow circles are hers`
      : f.sun_doctrine === "scrubbed" ? `, and you had her yellow circles painted over`
      : gaveOther("labels") ? `; her yellow circles are still up, and each of them says what it feeds`
      : f.sun_doctrine === "silent" ? `; her yellow circles are still up, where you said that they could stay` : ``}.${atYellow ? ` You sat with her once at yellow, when she said the names.` : hasMark("sela", "spoken") && f.sela_attention !== "ignored" ? ` She told you once what her yellow circles were, and you listened.` : ``}`;
    // SUN-FLAG-PAYOFFS-01: the manifest line read beside Sela (inferred as in Elias's block above).
    if (f.vault_face_read && selaRead()) p += ` You read her one line out of the vault's list, E-6104, with no name on it; she didn't ask for the next one.`;
    if (f.sela_vault_vow === "accepted") p += f.pursuit_sela_cost === "private_vow" ? ` You promised her, and nobody else, that neither of you would ever put the other in the vault.` : ` You promised her out loud, so that it's in the log, that neither of you would ever put the other in the vault.`;
    else if (f.sela_vault_vow === "refused") p += ` She asked you to promise that neither of you would ever put the other in the vault, and you said that you couldn't.`;
    if (f.custody_answer === "shared") p += f.turn_stop === "vault" ? ` She had the second key to the vault for as long as there was a vault.` : dead("sela") ? ` She had the second key to the vault.` : ` She has the second key to the vault; nobody can open it alone now${state.romance.sela ? `, not even you` : ``}.`;
    if (state.promises.sela === "kept") p += ` When frightened people wanted her job taken away from her, you stood between them.`;
    else if (state.promises.sela === "broken") p += ` When frightened people wanted her job taken away from her, you let them have it.`;
    if (f.said_place && !dead("sela")) p += ` When she says the names for the ship, there is one place in it that is only yours.`; // SUN-LAST-DAY-01
    if (state.romance.sela) p += ` She chose you, and she didn't ask anybody what they thought.`;
    else if (hasMark("sela", "held_only")) p += ` You sat with her one evening, as her friend, and only that.`;
    else if (hasMark("sela", "declined")) p += ` She asked you once, in complete sentences; you said no.`;
    p += dateRemainsLine("sela") + closeRemainsLine("sela") + quarrelRemainsLine("sela") + homeRemainsLine("sela") + bathRemainsLine("sela");
    p += livesRemainsLine("sela"); // SUN-CREW-LIVES-02
    p += secretRemainsLine("sela"); p += hourRemainsLine("sela");
    p += lastHour("sela", "hers");
    out.push(p);
  }

  // Vess — registry, order, one fact each.
  if (!isRecovered("vess")) {
    out.push(leftBehind("vess") ? leftEpilogue("vess") : `Vess was never brought aboard.`);
  } else {
    let p;
    if (dead("vess")) p = `${gone("vess")} Nobody is left to read out the list of her old crew.`;
    else p = `Vess was alive when the run ended, ${toldEnding("remains_vess")}`;
    if (f.busDowngraded) p += ` ${toldEnding("remains_fuel")}`;
    if (f.vess_intimate && f.last_tx_spent) p += ` The last message that the ship could send was hers.`;
    else if (f.vess_logs) p += ` The last message that the ship could send was her logs: all six years, and every name.`;
    else if (f.last_tx_spent) p += ` The last message that the ship could send went to an orphan beacon that she had heard.`;
    else if (!dead("vess") && (state.romance.vess || f.junctionChoice === "vess")) p += ` You kept the last message for the ship.`;
    if (state.romance.vess || hasMark("vess", "accepted")) p += ` She asked you to try it with her, and you said yes; how far it went was hers to say.`;
    else if (hasMark("vess", "declined")) p += ` She asked you once to try it with her; you said no, and she didn't ask again.`;
    p += dateRemainsLine("vess") + closeRemainsLine("vess") + quarrelRemainsLine("vess") + homeRemainsLine("vess") + bathRemainsLine("vess"); p += hourRemainsLine("vess");
    if (f.pair_fix === "track") p += ` Her own eleven months of positions are on the board, under Jiro's.`;
    else if (f.pair_fix === "both") p += ` She and Jiro went through both of their logs together, and now there's one.`;
    if (f.vess_bunk) p += dead("vess") ? ` Her blanket is still on berth fourteen.` : ` Berth fourteen has her name on it, because she asked you if it could.`;
    p += livesRemainsLine("vess"); // SUN-CREW-LIVES-01
    p += lastHour("vess", "hers");
    out.push(p);
  }

  return out;
}

function romanceOpen(who) {
  // Default-offer gate: held-only and declined both complete the first offer.
  if (!who || !ROMANCEABLE.includes(who)) return false;
  if (who === "amara" && state.romance.amara_tomas) return false;
  if (who === "lena" && livesLove() && !shareAgreed("lena")) return false; // SUN-CREW-LIVES-01: she is with Elias. SUN-FIRST-DATES-01: unless all three of you have said yes
  if (who === "mira" && livesPaired() && isAlive("jiro") && !shareAgreed("mira")) return false; // SUN-CREW-LIVES-02: she is with Jiro
  if (["sela", "vess"].includes(who) && livesSelaVess() && !(who === "sela" && shareAgreed("sela"))) return false; // SUN-CREW-LIVES-03: they are with each other
  return isAlive(who) && !state.romance[who] && !hasMark(who, "declined") && !hasMark(who, "held_only") && state.promises[who] !== "broken";
}

function hasOpenRomanceGates() {
  // Default offer: any romanceable still open
  return ROMANCEABLE.some(romanceOpen);
}

// SUN-ONE-EVENING-01: one private hour each evening. flags.evening_from is how many hours had been taken when this
// evening began, and flags.evening_with is whose door was opened. A run saved before this has neither, and keeps the
// old night, in which there was time for everybody.
const EVENING_WHO = ["mira", "amara", "sela", "lena"];
function privateHours() {
  return EVENING_WHO.filter(who => state.romance[who] || hasMark(who, "held_only")).length +
    EVENING_WHO.filter(who => state.pursuit[who]).length + (state.romance.amara_tomas ? 1 : 0);
}
function eveningCounted() { return typeof state.flags.evening_from === "number"; }
function eveningSpent() { return eveningCounted() && privateHours() > state.flags.evening_from; }
// Who would open a door for the first time. Amara's bay is bare once the garden has gone into the air, and nobody is
// asked for an hour while they are dying of the last order. Lena has been dying since the first day, and has views on it.
function eveningFirst(who) {
  return romanceOpen(who) && !(who !== "lena" && state.dying[who]) && !(who === "amara" && state.flags.breath_answer === "garden");
}
// Who would open it again. Lena's price is the last treatment. In an older save that was settled before the corridor's evenings began.
function eveningAgain(who) {
  if (!eveningCounted() || !state.romance[who] || state.pursuit[who] || !isAlive(who) || state.dying[who] && who !== "lena") return false;
  if (hasMark(who, "pursuit_declined") || state.promises[who] === "broken") return false;
  if (who === "lena" && (livesLove() && !shareAgreed("lena") || rescueSettled("jiro") && !eventOrderDrawn("act1"))) return false; // SUN-DATE-FIRST-01: her first night comes later now, so her second does too
  if (who === "mira" && livesPaired() && isAlive("jiro") && !shareAgreed("mira")) return false;
  if (who === "sela" && livesSelaVess() && !shareAgreed("sela")) return false;
  return !(who === "amara" && bayBare());
}
function eveningWalkIn() {
  // SUN-AMARA-WALKIN-GATE-01: closed by the shared night, by leaving them their privacy, or by asking them to stop.
  // SUN-DATE-FIRST-01: nor while she's expecting you by herself, after the two of you have been out.
  return isAlive("amara") && isAlive("tomas") && !(courted("amara") && eveningFirst("amara")) && !state.romance.amara_tomas && !hasMark("amara", "privacy_left") && !hasMark("amara", "interrupted") && state.flags.hydro === "full" && state.flags.breath_answer !== "garden" && !state.dying.amara && !state.dying.tomas;
}


function renderStatus() {
  const set = (id, value, display, classify) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = display;
    el.className = "stat-value" + (classify ? " " + (value < 30 ? "low" : value < 60 ? "mid" : "high") : "");
    if (classify && el.style?.setProperty) el.style.setProperty("--level", display);
  };
  const livingCrew = visibleLivingCrewCount();
  set("stat-survivors", livingCrew, livingCrew, false);
  set("stat-integrity", state.integrity, state.integrity + "%", true);
  set("stat-cohesion", state.cohesion, state.cohesion + "%", true);
  set("stat-supplies", state.supplies, state.supplies + "%", true);
  const announcement = `Ship status: ${livingCrew} survivors, hull integrity ${state.integrity}%, cohesion ${state.cohesion}%, supplies ${state.supplies}%.`;
  const announcer = document.getElementById("stat-announcer");
  if (announcer && announcer.textContent !== announcement) announcer.textContent = announcement;
  renderCrewPanel();
}

// SUN-CLEAN-HOOKS-01: other files join in a screen change here, instead of each wrapping showScreen in its own function.
// "before" runs while the old screen is still up, the last file to join first; "after" runs once the new one is up and
// has the focus, in the order that the files joined.
const screenHooks = [];
function onScreenChange(hook) { screenHooks.push(hook); }

// A row in Settings: its name on the left and what it stands at on the right. Read aloud, "Size: large".
function paintSetting(id, text) {
  const row = document.getElementById(id);
  if (!row || row.textContent === text) return;
  row.textContent = text;
  const at = text.indexOf(": ");
  if (at > 0 && typeof row.prepend === "function") {
    row.innerHTML = `<span>${escapeHtml(text.slice(0, at))}</span><span class="sr-only">: </span><em>${escapeHtml(text.slice(at + 2))}</em>`;
  }
}

// Runs fn once the page has been read: now, if it has been already.
function whenPageReady(fn) {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
  else fn();
}

function showScreen(id) {
  for (const hook of screenHooks.slice().reverse()) if (hook.before) hook.before(id);
  // Each surface starts at its own top. Short phones otherwise inherit the
  // previous surface's scroll position and can open with the heading hidden.
  const main = document.getElementById("main");
  if (main) main.scrollTop = 0;
  if (main) main.classList.toggle("cinematic-active", id === "cinematic");
  if (id !== "cinematic") cancelCinematic();
  releaseInactiveArtForScreen(id);
  ["tone-screen", "title-screen", "cinematic-screen", "game-screen", "ending-screen", "what-remains-screen", "gallery-screen", "hours-screen", "memory-screen", "run-log-screen", "status", "meta", "crew-panel"].forEach(x => {
    const el = document.getElementById(x);
    if (el) el.classList.add("hidden");
  });
  const crew = document.getElementById("crew-panel");
  if (crew) crew.classList.remove("visible");
  const crewToggle = document.getElementById("btn-crew");
  if (crewToggle) crewToggle.setAttribute("aria-expanded", "false");
  // 0.21.3: scene art lives outside #main; force hide when leaving game
  const imgWrap = document.getElementById("scene-image-wrap");
  if (imgWrap && id !== "game") {
    imgWrap.classList.remove("visible");
    imgWrap.classList.remove("intimate");
  }
  if (id === "tone") {
    const el = document.getElementById("tone-screen");
    if (el) el.classList.remove("hidden");
  }
  if (id === "title") {
    const el = document.getElementById("title-screen");
    if (el) el.classList.remove("hidden");
    const sub = document.getElementById("game-subtitle");
    if (sub) sub.textContent = "v" + VERSION;
  }
  if (id === "game") {
    document.getElementById("game-screen").classList.remove("hidden");
    document.getElementById("status").classList.remove("hidden");
    document.getElementById("meta").classList.remove("hidden");
  }
  if (id === "ending") document.getElementById("ending-screen").classList.remove("hidden");
  if (id === "cinematic") document.getElementById("cinematic-screen").classList.remove("hidden");
  if (id === "what-remains") document.getElementById("what-remains-screen").classList.remove("hidden");
  // SUN-GALLERY-01: reached from the title only (L-047); src/ship-gallery.js fills it.
  if (id === "gallery") document.getElementById("gallery-screen").classList.remove("hidden");
  // SUN-READ-AGAIN-01: reached from the gallery only; src/private-hours.js fills it.
  if (id === "hours") document.getElementById("hours-screen").classList.remove("hidden");
  // SUN-MEMORY-BOARD-01 (L-054): the post-run memory board (src/memory-board.js).
  if (id === "memory") document.getElementById("memory-screen").classList.remove("hidden");

  // SUN-READ-RUN-01 (L-062): the finished run, from What Remains only (src/run-log.js).
  if (id === "run-log") document.getElementById("run-log-screen").classList.remove("hidden");

  const focusTargetId = {
    tone: "tone-heading",
    title: "title-heading",
    cinematic: "cinematic-heading",
    ending: "ending-title",
    "what-remains": "what-remains-heading",
    gallery: "gallery-heading",
    hours: "hours-heading",
    memory: "memory-heading",
    "run-log": "run-log-heading"
  }[id];
  const focusTarget = focusTargetId ? document.getElementById(focusTargetId) : null;
  if (focusTarget && typeof focusTarget.focus === "function") {
    try { focusTarget.focus({ preventScroll: true }); }
    catch (e) { focusTarget.focus(); }
  }
  for (const hook of screenHooks) if (hook.after) hook.after(id);
}

// ─── 0.28 helpers: Last Off-Shift eligibility + pairs + attributable death ───

function leansLiving() {
  return ideologyShape() === "living";
}

function stillFavoring(who) {
  const fav = favoritism();
  return !!(fav && fav.favored === who);
}

// Attributable causes name command agency / spent order / resource choice.
const ATTRIBUTABLE_CAUSES = [
  "resources diverted to the vault",
  "vented with the lower ring",
  "vented at twenty",
  "ordered to stop treatment",
  "finished the repair",
  "would not leave the board",
  "left on the annex", "left in the blister", "left on Dawnbreak" // SUN-LEFT-BEHIND-01
];
function attributableDeath(who) {
  const cause = state.deathCause && state.deathCause[who];
  if (!cause) return false;
  if (ATTRIBUTABLE_CAUSES.includes(cause)) return true;
  const c = String(cause).toLowerCase();
  return c.includes("ordered") || c.includes("refused the order") ||
         c.includes("enforced") || c.includes("paid for it") ||
         c.includes("vented");
}
// SUN-CONSENT-WORDING-01 (item 20, ruled 2026-11-25): Elias's shield breaks when Mira dies by
// Commander call (CHARACTER_BIBLE §2). Moving the shared medical line to Lena is that call, though
// its cause does not name the order (the ending already counts it, ORDERED_DEATH_CAUSES), so the
// shield's test adds it. Mira only: attributableDeath() and every other reader are unchanged.
function miraDiedByCommanderCall() {
  return attributableDeath("mira") ||
    !!(state.deathCause && state.deathCause.mira === "lost the shared medical line to Lena");
}
// SUN-REVIEW-STORY-01: the same, and then the late orders that the endings count (ORDERED_DEATH_CAUSES). What Amara asks about.
function firstDeathOnYou() {
  const who = (state.dead || []).find(k => ORDERED_DEATH_CAUSES.includes(state.deathCause && state.deathCause[k]));
  return firstAttributableDeath() || (who ? { who, name: (crew[who] && crew[who].name) || who, cause: state.deathCause[who] } : null);
}
function firstAttributableDeath() {
  for (const k of (state.dead || [])) {
    if (attributableDeath(k)) return { who: k, name: (crew[k] && crew[k].name) || k, cause: state.deathCause[k] };
  }
  return null;
}
// SUN-DEATH-REACTIONS-01: the dead who died aboard after Tomas's recovery, in order of death. Only
// Rourke (wake) and the lower-ring vent (crisis) precede act2_tether_dock; every other kill() is Act 3.
function deadSinceTether() {
  const before = ["vented with the lower ring", "vented at twenty"];
  return (state.dead || []).filter(k => k !== "rourke" && !leftBehind(k) && !before.includes(state.deathCause && state.deathCause[k]));
}

// SUN-REVIEW-GPT-STORY-01: the ones he ate with. Tomas can be fetched late, and somebody can have died in the meantime.
function diedAtTomasTable() {
  const missed = String(state.flags.tomas_missed || "").split("_");
  return deadSinceTether().filter(who => !missed.includes(who));
}

function eligLena()  { return isAlive("lena"); }
function eligElias() { return isAlive("elias") && !isAlive("mira"); } // LOCK 4: alive-Mira branch cut
function eligMira()  { return isAlive("mira"); } // SUN-WHOLE-STORIES-01: this and Amara's were hardly ever open. Who asks is hourAsks, src/last-hour.js
function eligTomas() { return isAlive("tomas") && (leansLiving() || state.crisisPath === "breath"); }
function eligAmara() { return isAlive("amara"); }
function eligJiro()  { return isAlive("jiro"); }
function eligSela()  { return isAlive("sela"); }
function eligVess()  { return isAlive("vess"); }

function partnerUnchosen() {
  const jc = state.flags.junctionChoice;
  if (!jc || jc === "none") return null;
  const partners = ["lena", "mira", "amara", "sela", "vess"].filter(w => state.romance[w] && isAlive(w));
  for (const p of partners) {
    // SUN-ROMANCE-ENDINGS-REACH-01: a partner whose late hour is still to come is not left behind;
    // that hour opens on her light instead.
    if (LATE_HOURS[p] && lateHour(p) && LATE_HOURS[p].open()) continue; // nor is one whose late hour has been
    if (p !== jc) {
      // only report if they were eligible
      if (p === "lena" && eligLena()) return p;
      if (p === "mira" && eligMira()) return p;
      if (p === "amara" && eligAmara()) return p;
      if (p === "sela" && eligSela()) return p;
      if (p === "vess" && eligVess()) return p;
    }
  }
  return null;
}

function closingPartnerLine() {
  const p = partnerUnchosen();
  if (p === "mira") return "You can hear a wrench from here, somewhere below. It's Mira's, and her shift was over an hour ago.";
  if (p === "amara") return "There's a light on in the growing bay. Amara hasn't gone to bed either.";
  if (p === "sela") return "There's a yellow lamp still lit, at the far end of the corridor. It's Sela's.";
  if (p === "vess") return "There's a blue light under the relay bay hatch. Vess is still up.";
  if (p === "lena") return "There's a light on in medbay, at the far end of the corridor. Lena hasn't gone to bed.";
  return "";
}

// SUN-NEW-PLAYER-01: a partner's late hour is still to come, so the door chosen at the junction is only the first.
function lateHourToCome() {
  return Object.keys(LATE_HOURS).some(w => isAlive(w) && LATE_HOURS[w].open() && !LATE_HOURS[w].done());
}

// SUN-ROMANCE-ENDINGS-REACH-01 (decision 12 widened, ruled 2026-11-08): a romance arc's last scene
// no longer depends on the junction pick. After the hour the Commander chose, each living, aboard
// partner whose last scene has not played gets one late hour, in crew order, and reaches the last
// scene through that partner's own stay choice, as before. The late hour is the partner's own
// off-shift scene: Lena's and Vess's last scenes continue theirs, and the endings cite Sela's
// ritual. Amara's late hour is her absolution hour; with no death to absolve it is the kettle and
// her stay choice only, so the ledger stays opt-in. Mira's arc ends at the Act III board when her own
// emergency is one of the run's; when it isn't, junction seventeen is her last hour (SUN-ROMANCE-ARCS-01).
// Each `open` is the arc's existing stay gate; `done` is the arc's existing end-state flag. No
// state is written: the exits read junctionChoice, the arc flags and who is alive and aboard.
const LATE_HOURS = {
  lena:  { entry: () => "offshift_lena", open: () => (!!state.romance.lena || hasMark("lena", "held_only")) && state.promises.lena !== "broken", done: () => !!state.flags.lena_last_hour },
  mira:  { entry: () => "offshift_mira", open: () => !!state.romance.mira && state.promises.mira !== "broken" && !state.flags.mira_root_cause, done: () => !!state.flags.mira_fault_known },
  amara: { entry: () => "offshift_amara", open: () => !!state.romance.amara, done: () => !!state.flags.amara_page },
  sela:  { entry: () => "offshift_sela", open: () => !!state.romance.sela, done: () => !!state.flags.sela_amber },
  vess:  { entry: () => "offshift_vess", open: () => !!state.romance.vess, done: () => !!state.flags.vess_item_two }
};
// True while `who`'s scenes play after an hour the Commander spent with someone else.
function lateHour(who) {
  const jc = state.flags.junctionChoice;
  return !!jc && jc !== "none" && jc !== who;
}
function lateHourPending(who) {
  const hour = LATE_HOURS[who];
  return !!hour && lateHour(who) && isAlive(who) && hour.open() && !hour.done();
}
// A late hour's first words. Late hours run in crew order, so the ones before `who` tonight are the
// living partners ahead of her with their gates open: the first is past cycle-turn, each later one later.
function lateHourOpener(who) {
  const order = Object.keys(LATE_HOURS);
  const before = order.slice(0, order.indexOf(who)).filter(w => lateHour(w) && isAlive(w) && LATE_HOURS[w].open()).length;
  return ["Past cycle-turn", "Later", "Toward morning", "Nearly morning", "Just before the first watch"][before];
}
// The exit of every off-shift scene; `from` is the crew member whose hour is ending. The junction
// pick's hour leads to the first late hour, each late hour to the next, the last to the spine.
function afterHour(from) {
  const order = Object.keys(LATE_HOURS);
  const start = from === state.flags.junctionChoice ? 0 : order.indexOf(from) + 1;
  for (const who of order.slice(start)) if (lateHourPending(who)) return LATE_HOURS[who].entry();
  return "faction_split";
}
// Whose hour was the run's last private one: the junction pick's, or the last partner whose late
// hour followed it, whether or not she stayed (her hour was private either way, as the pick's is).
// Every partner death site comes before the junction, so a partner living now with her gate open had
// her late hour; done() also covers one who stayed and died later, should a later death site appear.
function lastPrivateHour() {
  // SUN-ENDINGS-EARNED-01: the last night before a landing, at the lamp, or on the way back comes after the junction.
  const late = pickedLastNight(); // src/partner-endings.js
  if (late) return late;
  const jc = state.flags.junctionChoice;
  if (!jc || jc === "none") return null;
  let last = jc;
  for (const who of Object.keys(LATE_HOURS)) {
    if (who !== jc && LATE_HOURS[who].open() && (LATE_HOURS[who].done() || isAlive(who))) last = who;
  }
  return last;
}

// Every scene by its id. A file registers its own; two scenes with one id is an error, so that files cannot silently collide.
var scenes = {};
function registerScenes(map) {
  for (const id of Object.keys(map)) {
    if (Object.prototype.hasOwnProperty.call(scenes, id)) {
      throw new Error('[Sunsplitter] duplicate scene id: "' + id + '"');
    }
    scenes[id] = map[id];
  }
}

// --- end state.js ---
