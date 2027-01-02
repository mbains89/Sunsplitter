// Sunsplitter — engine.js
// Version 0.25.3 — Causality lies (dead speech / unread state)
// Core game loop: showScene, choices, stats. Endings are in engine-endings.js; save/load is in engine-save.js;
// the slides and the first card are in engine-opening.js; the crew sheet is in engine-crew-sheet.js; dialogs are in engine-dialogs.js.
// Keep story content out of this file.

const TONE_ACK_KEY = "sunsplitter_tone_ack_v1";
// SUN-PRICE-TAGS-01: reader setting "Show costs on choices". "1" = on; anything else = off.
const SHOW_COSTS_KEY = "sunsplitter_show_costs_v1";
// SUN-NUDITY-FILTER-01 (L-040): reader setting "Cover nudity in pictures". "1" = on; anything else = off.
const COVER_NUDITY_KEY = "sunsplitter_cover_nudity_v1";
// The save keys (SAVE_KEY and the rest) and all save / resume code are in src/engine-save.js,
// which index.html loads just before this file.

// 0.25: track loaded save gameVersion for in-flight skip of new Elias/Mira lethals
let loadedGameVersion = VERSION;
let renderingSavedScene = false;
let pendingLegacyResume = null;
let preserveCompletedSlotUntilChoice = false;
let currentEndingArt = "";
let suspendedImagePresentation = null;
// A rapid second pointer click can hit a newly rendered scene's choice.
// Keep this presentation-only guard outside run state and save data.
let lastChoicePointerCommitAt = -Infinity;
let orderAnsweredAt = -Infinity; // when the screen that a tapped order led to was drawn
let choiceRenderRevision = 0;
// SUN-PACED-REVEAL-01: reader preference and the in-scene paragraph reveal.
// Presentation only, like the tone acknowledgement: never in run state, saves or exports.
const TEXT_PACE_KEY = "sunsplitter_text_pace_v1";
const REVEAL_MIN_WORDS = 40; // shorter scenes arrive whole
const REVEAL_SETTLE_MS = 350; // a burst of taps/keys that finished the reveal cannot also pick a choice
let textPaceSession = null; // survives a session when storage is blocked
let sceneReveal = null; // { blocks, shown } while paragraphs are still waiting
let revealSettledAt = -Infinity;
let runOpenedAt = -Infinity; // when a saved run or a new one last opened: the same tap can't give an order in it
let choicePressedAt = 0; // when the finger or the mouse last went down (0: never yet)
if (typeof document !== "undefined" && typeof document.addEventListener === "function") document.addEventListener("pointerdown", () => { choicePressedAt = Date.now(); }, true);

function parseSemanticVersion(value) {
  if (typeof value !== "string") return null;
  // Optional lowercase hotfix letter after the last number (0.28.1c, 0.28.1d) is a
  // later build of the same core, not unknown syntax.
  const match = value.trim().match(/^(?:v)?(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\.(0|[1-9]\d*))?([a-z])?(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/);
  if (!match) return null;
  const prerelease = match[5] ? match[5].split(".") : [];
  if (prerelease.some(part => /^\d+$/.test(part) && part.length > 1 && part.startsWith("0"))) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3] || 0)],
    hotfix: match[4] || "",
    prerelease
  };
}

function compareSemanticVersions(left, right) {
  const a = parseSemanticVersion(left);
  const b = parseSemanticVersion(right);
  if (!a || !b) return null;
  for (let i = 0; i < a.core.length; i += 1) {
    if (a.core[i] !== b.core[i]) return a.core[i] < b.core[i] ? -1 : 1;
  }
  if (a.hotfix !== b.hotfix) return a.hotfix < b.hotfix ? -1 : 1;
  if (!a.prerelease.length && !b.prerelease.length) return 0;
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < length; i += 1) {
    if (a.prerelease[i] == null) return -1;
    if (b.prerelease[i] == null) return 1;
    if (a.prerelease[i] === b.prerelease[i]) continue;
    const aNumeric = /^\d+$/.test(a.prerelease[i]);
    const bNumeric = /^\d+$/.test(b.prerelease[i]);
    if (aNumeric && bNumeric) return Number(a.prerelease[i]) < Number(b.prerelease[i]) ? -1 : 1;
    if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
    return a.prerelease[i] < b.prerelease[i] ? -1 : 1;
  }
  return 0;
}

function isGameVersionBefore(version, minimum) {
  const comparison = compareSemanticVersions(version, minimum);
  // Unknown version syntax fails closed into the older-save compatibility path.
  return comparison == null || comparison < 0;
}

function hasAcknowledgedTone() {
  try {
    return localStorage.getItem(TONE_ACK_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function acknowledgeTone() {
  try {
    localStorage.setItem(TONE_ACK_KEY, "1");
  } catch (e) {
    // Private mode: still proceed. The browser refused a one-character write, so it will not keep a
    // save either; the title says saving is off (SUN-BLOCKED-STORAGE-01).
    noteSaveStorageRefused();
  }
  showTitleScreen();
}

function revisitTone() {
  showScreen("tone");
  syncShipRemembersLine("tone-remembers", shipRemembersToneLine());
}

// SUN-PRICE-TAGS-01 — reader setting "Show costs on choices". SUN-COSTS-SHOWN-01 (L-106, Manraj 2026-12-30): ON
// until the reader turns it off.
// Presentation only: never serialized into run state or save data, and it never
// changes what a choice does. Disabled choices keep their honest reason either way.
// Once the reader toggles it this session, that value wins over storage, so a
// blocked or full localStorage still leaves a working toggle.
let showCostsSessionValue = null;

// SUN-REVIEW-GPT-SCREENS-01: one answer is right here, and it's the one that pays. A price tag would give it away.
const GUESSING_SCENES = ["locker_try", "chess_table", "lost_crate", "lost_third", "posts"];

function showCostsOnChoices() {
  if (showCostsSessionValue !== null) return showCostsSessionValue;
  try {
    return localStorage.getItem(SHOW_COSTS_KEY) !== "0";
  } catch (e) {
    return true;
  }
}

function setShowCostsOnChoices(on) {
  showCostsSessionValue = !!on;
  try {
    localStorage.setItem(SHOW_COSTS_KEY, showCostsSessionValue ? "1" : "0");
  } catch (e) { /* private mode — the setting still holds for this session */ }
  syncShowCostsControls();
  refreshChoiceCostLabels();
  return showCostsSessionValue;
}

function toggleShowCosts() {
  return setShowCostsOnChoices(!showCostsOnChoices());
}

function syncShowCostsControls() {
  const on = showCostsOnChoices();
  for (const id of ["btn-show-costs", "btn-show-costs-meta"]) {
    const btn = document.getElementById(id);
    if (btn) btn.setAttribute("aria-pressed", String(on));
  }
  const chip = document.getElementById("show-costs-chip");
  if (chip) {
    chip.textContent = on
      ? "On · every choice says what it costs and what it gives"
      : "Off · choices show no costs · locked choices still say why";
  }
}

whenPageReady(syncShowCostsControls);

// SUN-NUDITY-FILTER-01 (L-040) — reader setting "Cover nudity in pictures". Default OFF.
// Presentation only, like the cost and text-pace settings: never serialized into run state,
// saves or exports, and it changes no text and no choice. While it is on, a picture on
// NUDITY_PICTURES is shown blurred (css/paced-reveal.css, .nudity-covered), or a
// scene shows the clothed picture that CLOTHED_INSTEAD names for it, after the face gate.
//
// The list is Muse's audit of 2026-11-23, which looked at every file in images/. A file is on
// it when it shows a bare breast, genitals or bare buttocks, or a person plainly nude with those
// parts hidden. It is keyed on the file that renders, never on a scene id or on isIntimateScene,
// and it includes files no scene can render today, so wiring one later cannot slip past the
// setting. File names are no guide to content (the lingerie_* pictures show no lingerie): a new
// or replaced picture is looked at before it is listed or left off, and
// scripts/sun-playerflow-nudity-filter-checks.mjs pins the audited set.
const NUDITY_PICTURES = new Set([
  // Rendered by a scene today.
  "afterglow_amara.jpg", "afterglow_lena.jpg", "afterglow_mira.jpg", "afterglow_sela.jpg",
  "lingerie_amara.jpg", "lingerie_lena.jpg", "lingerie_mira.jpg", "lingerie_sela.jpg",
  "pursuit_lena.jpg",
  "rear_amara.jpg", "rear_lena.jpg", "rear_mira.jpg", "rear_sela.jpg",
  "romance_amara_tomas.jpg", "romance_lena_1.jpg",
  "shower_amara.jpg", "shower_lena.jpg", "shower_mira.jpg", "shower_sela.jpg", "shower_vess.jpg", // SUN-REBUILD-SHIP-01
  "vess_intimate.jpg",
  // SUN-NIGHT-PICTURES-01
  "afterglow_vess.jpg", "amara_tomas_afterglow.jpg", "lingerie_vess.jpg", "pursuit_mira.jpg", "pursuit_sela.jpg", "rear_vess.jpg",
  "night_amara.jpg", "vess_amara_covering.jpg",
  "amara_growing_bay.jpg", "mira_baths_slow.jpg", "vess_amara_way_back.jpg", "afterglow_amara_lamp.jpg",
  "vess_window_night.jpg", // SUN-VESS-WINDOW-01
  // In images/ but rendered by no scene today.
  "amara_single_amber.jpg",
  "amara_rear.jpg", "mira_rear.jpg", "mira_shower.jpg", "romance_amara_1.jpg", "romance_mira_1.jpg", "romance_sela_1.jpg", "romance_vess_1.jpg", "sela_rear.jpg"
]);
// Every element setManagedImageSource writes to, plus the title plate.
const MANAGED_PICTURE_IDS = ["scene-image", "crew-sheet-image", "cinematic-image", "ending-image", "what-remains-image", "title-ship-image", "plate-viewer-image"];
// Once the reader toggles it this session, that value wins over storage, so a blocked or full
// localStorage still leaves a working toggle.
let coverNuditySessionValue = null;

function coverNudityInPictures() {
  if (coverNuditySessionValue !== null) return coverNuditySessionValue;
  try {
    return localStorage.getItem(COVER_NUDITY_KEY) === "1";
  } catch (e) {
    return false;
  }
}

// SUN-CLOTHED-INSTEAD-01: with the setting on, a scene shows this clothed picture of the same moment and not a blur.
// With it off, nothing changes. A picture on the list that has no row here is still blurred.
const CLOTHED_INSTEAD = { "images/romance_lena_1.jpg": "images/lena_star_bench.jpg" };

// The setting was switched with the scene's picture on screen: put up the other one of the pair.
function swapClothedPicture() {
  const img = document.getElementById("scene-image"), now = img && img.__ssManagedSource;
  const other = coverNudityInPictures() ? CLOTHED_INSTEAD[now] : Object.keys(CLOTHED_INSTEAD).find(bare => CLOTHED_INSTEAD[bare] === now);
  if (!other) return;
  setManagedImageSource(img, other);
  img.alt = imageAlternative(other);
}

function pictureShowsNudity(src) {
  if (typeof src !== "string" || !src) return false;
  return NUDITY_PICTURES.has(masterPicture(src).split(/[?#]/)[0].split("/").pop());
}

// A picture element is covered while the setting is on and any of these is on the list: the
// picture it was asked to show, the last one it finished loading, or the one the browser reports
// as current. A browser keeps the old picture on screen until the new one has loaded, so
// uncovering on the request alone would show the old picture bare for that moment.
function syncPictureCover(img) {
  if (!img || !img.classList || typeof img.classList.toggle !== "function") return false;
  const asked = typeof img.__ssManagedSource === "string"
    ? img.__ssManagedSource
    : ((typeof img.getAttribute === "function" && img.getAttribute("src")) || "");
  const loaded = typeof img.__ssLoadedSource === "string" ? img.__ssLoadedSource : "";
  const current = asked && typeof img.currentSrc === "string" ? img.currentSrc : "";
  const covered = coverNudityInPictures()
    && (pictureShowsNudity(asked) || pictureShowsNudity(loaded) || pictureShowsNudity(current));
  img.classList.toggle("nudity-covered", covered);
  const wrap = img.parentElement;
  if (wrap && wrap.classList && typeof wrap.classList.toggle === "function") wrap.classList.toggle("picture-covered", covered);
  return covered;
}

// Follow what the element has actually loaded, so a cover held for an outgoing picture lifts
// when its replacement is on screen (or failed to load and nothing is).
function watchPictureCover(img) {
  if (!img || img.__ssCoverWatched || typeof img.addEventListener !== "function") return;
  img.__ssCoverWatched = true;
  img.addEventListener("load", () => {
    img.__ssLoadedSource = (typeof img.currentSrc === "string" && img.currentSrc)
      || (typeof img.__ssManagedSource === "string" ? img.__ssManagedSource : "");
    markPictureWaiting(img, false);
    syncPictureCover(img);
  });
  img.addEventListener("error", () => {
    img.__ssLoadedSource = "";
    markPictureWaiting(img, false);
    syncPictureCover(img);
  });
}

function refreshPictureCovers() {
  for (const id of MANAGED_PICTURE_IDS) {
    const img = document.getElementById(id);
    watchPictureCover(img);
    syncPictureCover(img);
  }
  // SUN-GALLERY-01: the gallery's pictures follow the setting too.
  for (const img of galleryPictureElements()) syncPictureCover(img);
  if (typeof privateHoursPictures !== "function") return; // the first call can come before src/private-hours.js has loaded
  for (const img of privateHoursPictures()) syncPictureCover(img);
}

function setCoverNudity(on) {
  coverNuditySessionValue = !!on;
  try {
    localStorage.setItem(COVER_NUDITY_KEY, coverNuditySessionValue ? "1" : "0");
  } catch (e) { /* private mode — the setting still holds for this session */ }
  syncCoverNudityControls();
  swapClothedPicture();
  refreshPictureCovers();
  return coverNuditySessionValue;
}

function toggleCoverNudity() {
  return setCoverNudity(!coverNudityInPictures());
}

function syncCoverNudityControls() {
  const on = coverNudityInPictures();
  for (const id of ["btn-cover-nudity", "meta-cover-nudity"]) {
    const btn = document.getElementById(id);
    if (btn) btn.setAttribute("aria-pressed", String(on));
  }
  const chip = document.getElementById("cover-nudity-chip");
  if (chip) {
    chip.textContent = on
      ? "On · pictures with nudity are blurred or show a clothed one · the text is unchanged"
      : "Off · pictures show as drawn";
  }
}

whenPageReady(() => { syncCoverNudityControls(); refreshPictureCovers(); });

// SUN-PRICE-TAGS-01 — after a choice, each status value that changed pulses once.
// Feedback on the existing status bar only: no toast, no popup, no new layer.
// #stat-announcer still carries the full status for screen readers.
const STATUS_PULSE_IDS = {
  survivors: "stat-survivors",
  integrity: "stat-integrity",
  cohesion: "stat-cohesion",
  supplies: "stat-supplies"
};
const STATUS_PULSE_MS = 1200;
const statusPulseTimers = {};

function statusPulseSnapshot() {
  return {
    survivors: visibleLivingCrewCount(),
    integrity: state.integrity,
    cohesion: state.cohesion,
    supplies: state.supplies,
    embryos: state.embryos
  };
}

function pulseChangedStatus(before) {
  if (!before) return [];
  const after = statusPulseSnapshot();
  const changed = [];
  for (const [key, id] of Object.entries(STATUS_PULSE_IDS)) {
    if (before[key] === after[key] || key === "survivors" && turnLost) continue; // who died is told by the words first
    const el = document.getElementById(id);
    if (!el || !el.classList) continue;
    changed.push(key);
    el.classList.remove("stat-pulse", "stat-up", "stat-down");
    void el.offsetWidth; // restart the one-shot highlight when the same value changes again
    el.classList.add("stat-pulse", after[key] > before[key] ? "stat-up" : "stat-down");
    if (statusPulseTimers[key]) clearTimeout(statusPulseTimers[key]);
    statusPulseTimers[key] = setTimeout(() => {
      statusPulseTimers[key] = null;
      el.classList.remove("stat-pulse", "stat-up", "stat-down");
    }, STATUS_PULSE_MS);
  }
  return changed;
}

function resetRunState() {
  cancelCinematic();
  turnPages = leftInOpening = null; // as in applySnapshot
  turnLost = 0;
  loadedGameVersion = VERSION;
  Object.keys(state).forEach(k => { delete state[k]; });
  Object.assign(state, freshState());
  // SUN-BACKLOG-RECORD-01 (L-062): a new run starts with an empty backlog.
  pendingChoiceReply = null; // an answer that nobody read belongs to the run it was given in
  backlogReset();
}

function replaceRunState(next) {
  Object.keys(state).forEach(k => { delete state[k]; });
  Object.assign(state, next);
}

// SUN-CREW-SECRET-01 (L-067): who had the secret in the run before this one: lastRuns below
// says which that is. A slot that can't be read just means nobody is passed over.
function lastSecretHolder(slot) {
  return lastRunFlag(slot, "secret", who => Object.prototype.hasOwnProperty.call(SECRETS, who));
}
// SUN-AN-HOUR-AS-01: who had the chair for an hour in that run.
function lastHourWho(slot) {
  return lastRunFlag(slot, "hour", who => HOUR_KEYS.includes(who));
}
// SUN-MORE-PLACES-01 (L-068): the marks on that run's map, in the same way.
function lastCourseMarks(slot) {
  return lastRunFlag(slot, "course_marks", marks => typeof marks === "string" && marks.split("-").every(key => COURSE_MARKS.includes(key)));
}
// SUN-CREW-LIVES-02 (L-069): which of the crew's own stories that run had.
function lastLives(slot) {
  return lastRunFlag(slot, "lives_draw", drawn => livesDraws().includes(drawn));
}
// SUN-OWN-STORY-01 (L-107): the four who had a story of their own in that run, and then everybody's from the runs before it, the latest first.
function lastOwn(slot) {
  const last = lastRuns(slot).find(flags => isOwnDraw(flags.own));
  if (!last) return null;
  const told = Object.values(OWN_STORIES).flat().filter(key => last[ownFlag(key)]), was = isOwnList(last.own_was) ? last.own_was.split("-") : [];
  return [...told, ...was.filter(key => !told.includes(key))].join("-");
}
// SUN-RESCUE-TROUBLE-01 (L-067): what went wrong at a rescue in that run.
function lastTrouble(slot, place) {
  return lastRunFlag(slot, `${place}_trouble`, key => Object.prototype.hasOwnProperty.call(RESCUE_TROUBLES[place].draws, key));
}
function lastRunFlag(slot, flag, known) {
  const last = lastRuns(slot).find(flags => known(flags[flag]));
  return last ? last[flag] : null;
}
// SUN-SAME-SHIP-01: the runs that may be the last one, likeliest first: the one in memory, the one Continue would open,
// and the one in the slot this run goes into. After a reload a new run is offered an empty slot first, so without the
// middle one it forgot what the last run had, and could repeat it.
function lastRuns(slot) {
  const saved = [continueSlot(), slot].map(from => {
    try { return JSON.parse(readRawSave(from)).flags; } catch (e) { return null; }
  });
  return [state.flags, ...saved].filter(flags => flags && typeof flags === "object");
}

// SUN-FEATURE-SEAMS-01: the run that was just left from the first page of its opening (retreatCinematic, src/engine-opening.js). Nobody has been told
// anything of it, so a run begun from that title takes its turn. Null once another run is taken up.
let leftInOpening = null;

// SUN-SAME-SHIP-01 (L-065): what the last run drew, so that a player can fly the same ship again and choose
// differently. Null when no run is left that drew anything. A new draw goes at the end of the list: a link to a ship
// (src/ship-link.js) has them in this order.
const SHIP_DRAWS = ["act1_drawn", "course_marks", "annex_trouble", "blister_trouble", "collar_trouble", "matter", "lives_draw",
  "aside", "locker_code", "locker_holds", "shop_limit", "duct_rule", "chess_who", "wakeup_fix", "lost_bag", "rooms_draw", "rooms_frail", "calls_drawn", "own", "calm", "orders", "early_side", "side_long", "side_small", "side_turn"];
function lastShip(slot) {
  const flags = lastRuns(slot).find(run => run.act1_drawn);
  if (!flags) return null;
  const ship = Object.fromEntries(SHIP_DRAWS.filter(key => flags[key] !== undefined).map(key => [key, flags[key]]));
  const again = [flags.secret, flags.again].find(who => SECRET_HOLDERS.includes(who)) || "same";
  return { day: isRunDay(flags.day) ? flags.day : "", flags: { ...ship, ...shipOrders(ship), again } };
}
// The two orders that a run uses up as it goes, from what was drawn. A run or a link from before SUN-REVIEW-SAVES-01
// says nothing about the late alarms, and gets an order of its own.
function shipOrders(ship) {
  return { act1_left: ship.act1_drawn, ...(ship.calls_drawn ? { calls_left: ship.calls_drawn } : {}) };
}

function beginFreshCampaign(opts) {
  opts = opts || {};
  // SUN-SAVE-SLOTS-CORE-01 (L-052): a persisted new run writes opts.slot, else the active slot,
  // and on success that slot becomes active and current. Play Again (no persist) stays in the slot.
  const slot = saveSlotArg(opts.slot);
  if (opts.persist && !slot) {
    // A slot value that names no slot: keep the current run and write nothing.
    flashSaveStatus("New run failed · current run kept", true, true);
    return false;
  }
  let previousState = null;
  const previousGameVersion = loadedGameVersion;
  const previousSlotGuard = preserveCompletedSlotUntilChoice;
  if (opts.persist) {
    try {
      previousState = JSON.parse(JSON.stringify(state));
    } catch (e) {
      flashSaveStatus("New run failed · current run kept", true, true);
      return false;
    }
  }
  // SUN-BACKLOG-RECORD-01 (L-062): a refused new run keeps the current run's backlog too.
  const previousBacklog = opts.persist ? backlogSnapshot() : null;
  const lastHour = lastHourWho(slot); // SUN-AN-HOUR-AS-01, the same
  const lastSecret = lastSecretHolder(slot); // SUN-CREW-SECRET-01: read before the reset and the first write
  const lastMarks = lastCourseMarks(slot);
  const lastStories = lastLives(slot);
  const lastOwns = lastOwn(slot);
  const lastEvents = lastRunFlag(slot, "act1_drawn", drawn => eventOrders("act1").includes(drawn));
  // SUN-SECOND-TELLING-01: a last run from before there were two tellings was told the first.
  const unopened = leftInOpening;
  const lastTelling = lastRunFlag(slot, "telling", v => v === "a" || v === "b"), telling = unopened ? unopened.telling : nextTelling(lastTelling);
  const round = unopened ? unopened.round : nextRound(lastRunFlag(slot, "round", v => RUN_ROUNDS.includes(v)), lastTelling); // SUN-THIRD-RUN-01
  // SUN-SMALL-GAMES-01: a run without a locker passes on what the last one held.
  const lastAside = lastRunFlag(slot, "aside", key => ASIDES.includes(key));
  const lastLocker = ["locker_holds", "locker_was"].map(flag => lastRunFlag(slot, flag, held => LOCKER_HOLDS.includes(held))).find(Boolean);
  const lastChess = ["chess_who", "chess_was"].map(flag => lastRunFlag(slot, flag, who => Object.keys(CHESS_PLAYERS).includes(who))).find(Boolean); // SUN-CHESS-01
  const lastRooms = lastRunFlag(slot, "rooms_draw", drawn => roomLists(ROOMS_DRAWN).includes(drawn)); // SUN-REBUILD-SHIP-01
  const lastTroubles = Object.keys(RESCUE_TROUBLES).map(place => [place, lastTrouble(slot, place)]);
  const lastMatter = lastRunFlag(slot, "matter", key => Object.prototype.hasOwnProperty.call(MATTERS, key)); // SUN-SMALL-MATTERS-01
  const lastSideStories = lastSides(slot); // SUN-BIG-ORDERS-01
  const lastCalls = lastAlarms(slot); // SUN-OTHER-FOUR-01
  const nightRuns = lastRuns(slot).map(flags => unopened ? { ...flags, night: undefined } : flags); // SUN-FIRST-NIGHT-01: nobody has walked past what was in an unopened one
  const hadVisits = lastVisits(slot); // SUN-FREE-TIME-AGAIN-01
  const hadLoves = lastLoves(slot); // SUN-ROMANCE-AGAIN-01
  const again = opts.ship || (opts.again ? lastShip(slot) : null); // SUN-SEND-A-SHIP-01, SUN-SAME-SHIP-01
  resetRunState();
  // SUN-DAYS-RUN-01: today's ship is the same for everybody, so it doesn't look at this player's last run.
  const day = again ? again.day : isRunDay(opts.day) ? opts.day : "";
  if (day) state.flags.day = day;
  else {
    if (lastMatter) state.flags.matter_was = lastMatter;
    if (lastEvents) state.flags.act1_was = lastEvents; // SUN-EARLY-EVENTS-01
    for (const [place, was] of lastTroubles) if (was) state.flags[`${place}_was`] = was;
    if (lastAside) state.flags.aside_was = lastAside;
    if (lastLocker) state.flags.locker_was = lastLocker;
    if (lastChess) state.flags.chess_was = lastChess;
    if (lastSecret) state.flags.secret_was = lastSecret;
    if (lastHour) state.flags.hour_was = lastHour;
    if (lastMarks) state.flags.course_was = lastMarks;
    if (lastStories) state.flags.lives_was = lastStories;
    if (lastOwns) state.flags.own_was = lastOwns; // SUN-OWN-STORY-01
    if (lastRooms) state.flags.rooms_was = lastRooms;
    if (lastSideStories) state.flags.sides_was = lastSideStories;
    if (lastCalls) state.flags.alarms_was = lastCalls;
    if (hadVisits) state.flags.visits_was = hadVisits;
    if (hadLoves) state.flags.loves_was = hadLoves;
  }
  state.flags.round = round; // SUN-OTHER-ORDERS-01: the draw asks which run this is
  drawForDay(day, "run", drawEventOrder); // SUN-EVENT-ORDER-01 (L-067)
  if (again && !day) {
    const drawn = { ...state.flags };
    for (const key of Object.keys(state.flags)) if (SHIP_DRAWS.includes(key) || /_was$/.test(key)) delete state.flags[key];
    Object.assign(state.flags, { calls_drawn: drawn.calls_drawn }, again.flags);
    if (!validImportedSnapshot(snapshotState())) state.flags = drawn; // a damaged save gives a new ship, not a broken one
  }
  if (opts.ship && (day || state.flags.again)) state.flags.ship_sent = true;
  state.flags.telling = telling; state.flags.round = round;
  drawForDay(day, "night", () => drawNight(nightRuns, day)); // SUN-FIRST-NIGHT-01
  if (opts.terms) applyRunTerms(opts.terms); // SUN-RUN-TERMS-01
  if (opts.unsigned) state.flags.first = "unsigned"; // SUN-ONE-EVENING-01
  if (opts.commander) applyCommanderTokens(opts.commander); // SUN-REVIEW-SAVES-01: all of it is in the first save
  setHabits(opts.habits); // SUN-TWO-HABITS-01
  setBefore(opts.before); // SUN-COMMANDER-PAST-01: last, so that the ship it draws is the same whoever you were
  // SUN-SECOND-TAB-GUARD-01: a new run replaces the slot on purpose (newRun), even one another tab
  // saved over, and gives it back to this tab.
  // SUN-BLOCKED-STORAGE-01 (O-7(A)): when the browser keeps nothing, the run starts anyway, unsaved,
  // and writes nothing (newRunPlaysUnsaved). Any other failed first write keeps the current run.
  if (opts.persist && !persistSave({ silent: true, retireLegacy: true, slot, newRun: true }) && !newRunPlaysUnsaved()) {
    replaceRunState(previousState);
    loadedGameVersion = previousGameVersion;
    preserveCompletedSlotUntilChoice = previousSlotGuard;
    if (previousBacklog) backlogRestore(previousBacklog);
    // SUN-BLOCKED-STORAGE-01: a read that failed once and works again is not saving off; the line
    // persistSave posted for it gives way to the ordinary failure line.
    if (!savingIsOff() && savingOffNoticeShown()) reportSaveWriteFailure(true, false);
    return false;
  }
  const unsaved = savingIsOff();
  // An unsaved run stays unsaved: if storage comes back mid-run, its autosave must not write this
  // run over an older run in the slot.
  if (unsaved) noteSaveStorageRefused();
  if (opts.persist && !unsaved) {
    activeSaveSlot = slot;
    writeCurrentSlotPointer(slot);
  }
  // SUN-MEMORY-STORE-01 (L-054): a fresh run has faced no hard calls yet (in its slot; SUN-SAVED-RUNS-01).
  // SUN-SECOND-TAB-GUARD-01: Play Again in a slot another tab has saved over clears no trail there.
  shipMemoryClearTrail(opts.persist ? slot : runTrailSaveSlot());
  preserveCompletedSlotUntilChoice = !!opts.preserveCompletedSlotUntilChoice;
  wakeRemembersArmed = true; // SUN-SHIP-REMEMBERS-01: this wake, and its first look after the intro
  showScreen("game");
  renderStatus();
  runOpenedAt = Date.now(); // showScene only sees to it while the game is hidden
  showScene("wake");
  if (unsaved) {
    updateMetaSaveHint();
    showSavingOffNotice();
  }
  return true;
}

function playAgain(sameShip) {
  // Ending / What Remains: start a fresh campaign in memory.
  // Leave the completed slot on disk so Continue can still load it.
  // SUN-PLAY-AGAIN-NAME-01: the same Commander plays again, so the callsign, seal and oath carry over.
  // SUN-COMMANDER-PAST-01, SUN-TWO-HABITS-01: and so do who the Commander was, and what they're like.
  const { commanderCallsign, commanderSeal, commanderOath, flags: { before: past, habits } } = state;
  if (!beginFreshCampaign({ persist: false, preserveCompletedSlotUntilChoice: true, again: sameShip === true, before: past, habits })) return;
  applyCommanderTokens({ commanderCallsign, commanderSeal, commanderOath });
  showCinematic("intro");
}

function showTitleScreen() {
  showScreen("title");
  // SUN-SECOND-TAB-GUARD-01: the in-run not-saving line names the Menu, which the title has not.
  clearSaveSlotTakenNotice();
  refreshTitleResumeUI();
  syncShipRemembersLine("title-remembers", shipRemembersTitleLine());
  // SUN-GALLERY-01: the Gallery button shows once a plate has been seen.
  renderGallery();
}

// SUN-SHIP-REMEMBERS-01 (L-054): the title and tone screens' one line, hidden when there is none.
function syncShipRemembersLine(id, line) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = line || "";
  el.classList.toggle("hidden", !line);
}

function imageAlternative(src) {
  if (!src || typeof src !== "string") return "";
  const filename = src.split("/").pop().replace(/\.[^.]+$/, "");
  const crewNames = {
    lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas",
    amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess", rourke: "Rourke"
  };
  if (PICTURE_WORDS.has(filename)) return PICTURE_WORDS.get(filename); // SUN-PICTURE-WORDS-01
  if (crewNames[filename]) return `Portrait of ${crewNames[filename]}.`;
  const words = filename
    .replace(/_(?:alt|\d+)$/, "")
    .split("_")
    .filter(Boolean)
    .map(word => crewNames[word] || word)
    .join(" ");
  const label = words ? words.charAt(0).toUpperCase() + words.slice(1) : "the ship";
  return `Scene illustration: ${label}.`;
}

// SUN-LIGHT-LOAD-01: every picture has a light copy, the same picture at the same size in a file less
// than half as big (scripts/make-light-pictures.py). Scenes, saves, the ship's memory and the picture
// lists all go on naming the master, images/<name>.jpg; only the address an element loads is the copy.
const LIGHT_PICTURE_RE = /(^|\/)images\/light\/([^/?#]+)\.webp$/;
function lightPicture(src) {
  return typeof src === "string" ? src.replace(/^images\/([^/?#]+)\.jpg$/, "images/light/$1.webp") : "";
}

function masterPicture(src) {
  return typeof src === "string" ? src.replace(LIGHT_PICTURE_RE, "$1images/$2.jpg") : "";
}

// A copy that will not load, or a browser that cannot read it, gets the master instead. Caught on the
// way down, so that no picture's own error handler runs before the master has been tried.
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("error", event => {
    const img = event.target;
    if (!img || img.tagName !== "IMG" || typeof img.getAttribute !== "function") return;
    const src = img.getAttribute("src") || "";
    if (!LIGHT_PICTURE_RE.test(src) || navigator.onLine === false) return; // with no connection the master won't come either
    event.stopImmediatePropagation();
    img.src = masterPicture(src);
  }, true);
}

// On a slow connection the last scene's picture used to stay beside the new scene's words until the
// new one arrived. It goes dark after a moment instead (css/phone-view.css), and comes back loaded.
function markPictureWaiting(img, waiting) {
  if (img && img.classList && typeof img.classList.toggle === "function") img.classList.toggle("picture-waiting", waiting);
}

// The next pictures, asked for before they are needed: one after the other, so that the nearest is there first. The last few are held on to, or the
// browser may drop them again before they're shown (SUN-IPHONE-PASS-01).
const warmPictures = [];
function warmPicture(src) {
  if (typeof Image !== "function" || !src || warmPictures.some(one => one.src === src)) return;
  const picture = new Image(), before = warmPictures[warmPictures.length - 1];
  picture.fetchPriority = "low";
  const there = new Promise(done => { picture.onload = picture.onerror = () => done(); });
  warmPictures.push({ src, picture, there });
  Promise.resolve(before && before.there).then(() => { picture.src = lightPicture(src); });
  if (warmPictures.length > 4) warmPictures.shift();
}

// Someone with nothing to continue starts at the intro: its first picture is asked for once the page is in.
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("load", () => {
    const resume = document.getElementById("btn-resume");
    if (resume && resume.classList.contains("hidden")) introSlides().slice(0, 2).forEach(slide => warmPicture(slide.art)); // SUN-IPHONE-PASS-01: whichever opening it is
  });
}

// Keep one decoded resource per visible surface. Reassigning the same URL can
// restart image work on constrained browsers, while hidden image references
// can keep large decoded plates resident after their surface is gone.
function setManagedImageSource(img, src) {
  if (!img) return false;
  const next = typeof src === "string" ? src : "";
  const current = typeof img.__ssManagedSource === "string"
    ? img.__ssManagedSource
    : ((typeof img.getAttribute === "function" && img.getAttribute("src")) || "");
  if (current === next) return false;
  watchPictureCover(img);
  if (next) img.src = lightPicture(next);
  else if (typeof img.removeAttribute === "function") img.removeAttribute("src");
  img.__ssManagedSource = next;
  markPictureWaiting(img, !!next && img.complete === false);
  // SUN-NUDITY-FILTER-01: an emptied element shows nothing, so nothing is left to keep covered.
  if (!next) img.__ssLoadedSource = "";
  syncPictureCover(img);
  // SUN-MEMORY-STORE-01 (L-054): the plate this element now shows, after the face gate.
  if (next) shipMemoryNotePlate(img, next);
  return true;
}

function endingArtAlternative() {
  const words = PICTURE_WORDS.get(masterPicture(currentEndingArt).split("/").pop().replace(/\.jpg$/, ""));
  if (words) return words;
  const endingTitle = document.getElementById("ending-title");
  const title = endingTitle && endingTitle.textContent ? endingTitle.textContent.trim() : "Ending";
  return `${title} ending illustration.`;
}

function syncEndingArtForScreen(id) {
  for (const [screenId, wrapId, imageId] of [
    ["ending", "ending-image-wrap", "ending-image"],
    ["what-remains", "what-remains-image-wrap", "what-remains-image"]
  ]) {
    const wrap = document.getElementById(wrapId);
    const img = document.getElementById(imageId);
    const activeSource = id === screenId ? currentEndingArt : "";
    setManagedImageSource(img, activeSource);
    if (img) img.alt = activeSource ? endingArtAlternative() : "";
    if (wrap) wrap.classList.toggle("visible", !!activeSource);
  }
}

function releaseInactiveArtForScreen(id) {
  if (id !== "cinematic") {
    const img = document.getElementById("cinematic-image");
    setManagedImageSource(img, "");
    if (img) img.alt = "";
  }
  if (id !== "game") {
    const sceneImage = document.getElementById("scene-image");
    setManagedImageSource(sceneImage, "");
    if (sceneImage) sceneImage.alt = "";
  }
  // SUN-GALLERY-01: leaving the gallery lets go of every picture it decoded.
  if (id !== "gallery") releaseGalleryPictures();
  syncEndingArtForScreen(id);
}

function suspendPresentationImages() {
  if (suspendedImagePresentation) return;
  suspendedImagePresentation = ["scene-image", "ending-image", "what-remains-image", "cinematic-image"].map(id => {
    const img = document.getElementById(id);
    return {
      id,
      src: img && typeof img.__ssManagedSource === "string" ? img.__ssManagedSource : "",
      alt: img ? img.alt : ""
    };
  });
  for (const item of suspendedImagePresentation) {
    setManagedImageSource(document.getElementById(item.id), "");
  }
}

function restorePresentationImages() {
  const presentation = suspendedImagePresentation;
  suspendedImagePresentation = null;
  if (!presentation) return;
  for (const item of presentation) {
    const img = document.getElementById(item.id);
    setManagedImageSource(img, item.src);
    if (img) img.alt = item.alt;
  }
}

// SUN-034-PLATE-PREFETCH-01: warm the next plate after choices render.
// Read-only. Does not call onEnter, write state, or touch #scene-image.
const warmedPlates = [];
const warmedPlateSet = new Set();
let prefetchWaits = null;
function prefetchChoicePlates(choices) {
  if (typeof Image !== "function") return;
  try {
    if (typeof navigator !== "undefined" && navigator.connection && navigator.connection.saveData) return;
  } catch (e) { /* headless */ }
  const currentImg = document.getElementById("scene-image");
  const current = currentImg && typeof currentImg.__ssManagedSource === "string" ? currentImg.__ssManagedSource : "";
  // SUN-LIGHT-LOAD-01: the picture in front of the reader first. The next ones wait until it is in.
  if (current && currentImg.complete === false && typeof currentImg.addEventListener === "function") {
    const go = () => { if (currentImg.__ssManagedSource === current) prefetchChoicePlates(choices); };
    if (prefetchWaits) currentImg.removeEventListener("load", prefetchWaits); // one screen waits at a time, also after a picture that never came
    prefetchWaits = go;
    currentImg.addEventListener("load", go, { once: true });
    return;
  }
  const seen = new Set();
  let warmedThisPass = 0;
  const list = choices || [];
  for (let i = 0; i < list.length && warmedThisPass < 3; i++) {
    const choice = list[i];
    if (!choice || !choice.next || !scenes[choice.next]) continue;
    let src = "";
    try { src = resolveSceneImage(choice.next, scenes[choice.next]) || ""; }
    catch (e) { src = ""; }
    if (!src || src === current || seen.has(src) || warmedPlateSet.has(src)) continue;
    seen.add(src);
    try {
      const plate = new Image();
      plate.fetchPriority = "low";
      plate.src = lightPicture(src);
      if (typeof plate.decode === "function") {
        Promise.resolve(plate.decode()).catch(() => {});
      }
    } catch (e) { /* swallow decode/load errors */ }
    warmedPlateSet.add(src);
    warmedPlates.push(src);
    while (warmedPlates.length > 6) warmedPlateSet.delete(warmedPlates.shift());
    warmedThisPass++;
  }
  if (!warmedThisPass) warmShip(); // src/ship-alive.js: nothing else is wanted, so the ship's own pictures come now
}

// SUN-REPLY-ENGINE-01 (proposed L-057): a choice may carry `reply`, one to three lines in which the
// person in front of you answers the order, rendered as the first paragraph of the next screen.
// Shape: a string (narration), { who, text }, or an array of those. `who` is a crew key; a line
// whose speaker is dead or absent when the next screen renders is dropped (the next scene's
// onEnter may have just killed them). Never written to state or the save, carried across onEnter redirects, dropped when the
// choice ends the run, and on resume unless it hadn't been read yet (L-124, src/choice-made.js).
let pendingChoiceReply = null;
// SUN-SHIP-REMEMBERS-01 (L-054): the wake's ship-remembers paragraph shows only on a fresh run, from
// beginFreshCampaign until the first committed choice. Load, Continue and import never arm it.
// Presentation only, held in memory: never in state or the save.
let wakeRemembersArmed = false;

function choiceReplyLines(reply) {
  if (!reply) return [];
  const list = Array.isArray(reply) ? reply : [reply];
  return list.map(entry => typeof entry === "string" ? { who: "", text: entry } : entry)
    .filter(entry => entry && typeof entry.text === "string" && entry.text.trim());
}

// The pending reply's lines as they print: a dead or absent speaker's line is dropped here, once.
// SUN-BACKLOG-RECORD-01 split this from the markup so the backlog (L-062) keeps exactly these lines.
function takePendingChoiceReplyLines() {
  const lines = pendingChoiceReply || [];
  pendingChoiceReply = null;
  return lines.filter(line => !line.who || isAlive(line.who)).map(line => String(line.text));
}

function choiceReplyHtml(lines) {
  return (lines || []).flatMap(text => String(text).split(/\n\n+/)).map(text => `<p class="choice-reply">${text.replace(/\n/g, "<br>")}</p>`).join("");
}

// SUN-TIGHT-RUN-01: screens that only finish what the last order started, with one button to leave by. On a run begun
// since event order was drawn they take no screen of their own. FOLDED_SCREENS are told at the top of the next screen, as
// the answer to the order (L-057); PASSED_SCREENS had nothing left to say, and are walked through. Each is entered as
// ever, so its writes, its place in the trail and every hand-off after it are the same. It still opens as a screen of its
// own when it has a real choice to offer, in an older run, and from a save that was made on it. So does a crisis that
// broke the promise to Tomas, and a corridor where he is about to be quoted (its way out spends that line). A screen
// with a picture that no other scene shows is never folded (the corridors show theirs whenever they have a door open), and neither is a whole scene with somebody, nor one that
// stands between two alarms (SUN-SECOND-READING-01: act3_lethal_elias_sealant is a breath, so it is a screen again).
const FOLDED_SCREENS = new Set(`prom_r_lena prom_r_elias prom_r_mira prom_r_amara prom_r_sela prom_r_tomas
  observation_nightshift_ask observation_nightshift_leave berths_manifest aftermath_seal_order aftermath_seal_holds mira_root_cause_logged vault_sacrifice act3_vault_face_read
  act3_lethal_lena_sterile act3_lethal_lena_power breath_after custody_after pregnancy_check`.split(/\s+/));
const PASSED_SCREENS = new Set(["act2_spine_next", "act3_spine_next", "spine_late", "pursuit_window"]);

// The one plain way out of a folded screen, or null when the screen has to be shown.
function foldedExit(id) {
  if (!(FOLDED_SCREENS.has(id) || PASSED_SCREENS.has(id)) || !eventOrderDrawn("act1") || nightClueAt(id)) return null; // SUN-FIRST-NIGHT-01: something to notice keeps the screen
  const list = scenes[id].choices, open = habitChoices(id, typeof list === "function" ? list() : list).filter(choiceHasItsPeople);
  const only = open.length === 1 && open[0];
  if (only && ["breath_after", "custody_after"].includes(id) && state.promises.tomas === "broken") return null;
  if (only && id.startsWith("observation_nightshift_") && state.promises.lena === "made") return null; // he is carried in on the next one (prom_line)
  if (only && only.flag && !["spine_late", "vault_sacrifice"].includes(id)) return null;
  return only && Object.keys(only).every(key => ["text", "next", "flag"].includes(key)) ? only : null;
}

function foldScreen(id, exit) {
  if (FOLDED_SCREENS.has(id)) {
    const text = scenes[id].text, told = beforeText(id, tightText(id, String(typeof text === "function" ? text() : text || "")));
    pendingChoiceReply = [...(pendingChoiceReply || []), ...choiceReplyLines(told.split(/\n\n+/))];
  }
  if (exit.flag) Object.assign(state.flags, exit.flag);
  showScene(exit.next);
}

// SUN-TIGHT-RUN-01: three screens gain a paragraph for nearly everything a run has done, and grew past four hundred words.
// Over the limit, on a run that folds screens, they leave out these paragraphs, the first listed first: each repeats what
// another screen says, or only sets the scene. Nothing an order changed is on the list unless it is said elsewhere too.
const SPARE_PARAGRAPHS = {
  // SUN-SHORTER-SCREENS-01: the limits leave room for the answer to the last order, which stands above the text.
  time_pass: [5, ["There's a new yellow circle farther down", "There's another yellow circle by the ladder", "five paces on from the last one", "People stop at the bay on their way", "Amara has put up a sign that says", "say good morning to one plant each", "The bay smells of wet cardboard", "Everything's still running. Mira has told you", "goes knock, now and then", "part of the ship knocks", "Half the ship's still dark", "Half the lights are off",
    "is on the list every morning", "Mira has labeled it TEMPORARY", "a few private lockers with food in them", "The rations are holding out.", "The rationing works.",
    "a knock, some nights, in the dark part of the ship", "The lights that you had cut have stayed cut", "Nobody has gone hungry on your rations",
    "put your planet up on the galley screen", "ball of tape on a string", "The planet's numbers keep coming in", "The plants aren't dead", "The plants are holding on", "The lights work, on every deck", "All the lights are on",
    "Rourke has been moved to somewhere colder", "Rourke isn't in medbay any more", "Somebody has moved Rourke to a colder part",
    "four hundred and twenty-six days", "a list of suggestions by the galley door", "still on course for the planet with no sun", "They leave a little gap in the conversation", "who's going to have a birthday on the way", "They've stopped asking you where",
    "are the only ones on the ship that nobody has had to do twice", "The seals that Mira did first", "which seals you had done before anything else", "a leaf in a cup", "left another leaf on", "leaves you notes on the engineering hatch", "leave you notes on the engineering hatch", "taped to the engineering hatch"]],
  // SUN-KEY-SCENES-01: the scenes that are conversations. What somebody says about the choice stays, and so does anything about a promise.
  aftermath: [7, ["a fraction longer than on anyone else", "you'd looked for", "before you asked after anybody else",
    "It had to be the whole ring", "of the bunks", "empty bunk", "The tin of sweets goes round", "the tin of sweets from the galley shelf", "tin of sweets is still in her locker", "He gives it back four minutes early",
    "his cross in both hands", "with his cross shut", "the last eleven seconds", "the same metallic knock", "at the back of your throat", "in the back of your throat", "tastes of pennies", "her pigment stick", "It's a long time before Amara looks up",
    "They listen to you. God knows why", "She isn't thanking you.", "People come to you without being ordered", "People wait for orders. They do not", "People watch you more carefully than before", "They come and find you, one after another",
    "Nobody comes up to you. They wait to be told", "somebody has just stopped looking at you", "People keep turning up at your door", "They stop what they're doing when you come in", "they do it a little too well", "No one picks it up for a long time", "a woman she knew who kept goats on a roof"]],
  vault_sacrifice: [110, ["on the top bunk, love", "in with us, love", "to bed in my own bunk, love", "You can hear her teeth", "I am quite warm enough", "It takes her three goes to say it", "There isn't a clean one", "talk about at supper", "who the passengers are", "We were the escort"]],
  lamp_on: [150, ["stops outside engineering first", "still goes past engineering", "the long way round, past engineering"]],
  vault_voice: [110, ["Amara brought it", "People come down here", "It's getting visitors", "pair of pliers"]],
  act2_tether_sighting: [6, ["for people who haven't been born", "who'll need somebody to show them how to grow", "so that everybody aboard could be warm", "to keep everyone aboard warm", "to keep everybody warm", "One of them's suits", "Suit prep takes an hour", "I want one of them for the suits", "seeds through the death of a world", "for people who could not see it", "I can treat thin", "half blind from the lamps", "half blind, and about half", "the whole time.", "ever since.", "a way to knock", "anything to walk on", "over a fire exit", "nobody had looked behind you"]],
  act2_tether_dock: [7, ["He gets hold of your sleeve.", "It's soil.", "you can smell soil", "for a moment nobody goes in", "whether there's going to be a list", "Jiro is the one who looks away"]],
  act2_tether_manifest: [130, ["It's all written down", "stock count by Friday", "off a manifest", "before the stock list does"]],
  vess_signal: [130, ["ear against our wall", "She has our number", "what we're short of"]],
  vess_boarding: [5, ["because the vault has the power", "as if it were somebody that she knew", "stops in it for a second with her eyes shut", "puts one hand out into it", "You're feeding something", "The warm air has got to her", "Is it all right?", "something hot", "gives her a cup", "She coughs, and tells you what time", "She has it back at once", "She puts it right"]],
  priority_planet: [110, ["Fourteen months. That's longer"]],
  // SUN-FEWER-TAPS-01: the small scenes keep their words, and these paragraphs are left out. To put one back, take it off its list.
  // The number is how many paragraphs the screen may have before anything goes.
  sun_payoff: [6, ["who say that they were just passing", "The corridor has filled up behind you", "It's easier than looking at each other", "Nobody else has come", "Nobody has asked whose blanket", "Anybody can count to twenty-three",
    "you'd get twenty-three gray patches", "you'd have twenty-three gray patches", "I'd have sat there too",
    "a knife would not do it", "I have thought about it myself", "They have kept all the screws"]],
  final_choice: [6, ["Deck 4 never got its seal", "the thin patch on Deck 4 from here", "Deck 4 was never sealed", "Deck 4's thin patch has already", "Deck 4 never did get mended", "Deck 4 is still on its thin patch"]],
  left_sign: [8, ["in case it helps", "She has underlined the question", "Tomas has ticked YES, in ink"]],
  dream_one: [8, ["put their spoon down", "I can never find the basket", "The ninth is loose"]],
  lander_crowd: [9, ["so he writes STILL UP", "I'm not putting it down there", "that gives it away"]],
  blue: [7, ["She turns the lid round again.", "whether to tell you the rest"]],

  tug_radio: [6, ["The ship believes it."]],
  // The two mornings after the late crisis, which stand under the answer to it: what became of it, whoever was hurt, and one thing more.
  breath_after: [4, ["just because they can", "waits, and goes on.", "It was too quiet, and there was too much room", "People have started keeping a seat for", "They've stopped asking you where you stand", "Nobody talks about who came aboard last", "they stop if Tomas comes in"]],
  custody_after: [4, ["People have started keeping a seat for", "Nobody puts a hand on it", "at about the height of a hand"]],
  turn_light: [7, ["The panels have all turned themselves down", "she is furious about the blanket"]],
  offshift_vess: [7, ["while she checks that the joke's allowed", "It lives in berth fourteen"]],
  ten_minutes: [10, ["Everybody waits for the rest of it"]],
  ifme: [9, ["people have been standing in front of that bit of wall"]],
  turn_who: [9, ["Nobody made them, and everybody knows them"]],
  chess_table: [7, ["You go over what you've got"]],
  reckon_confess: [7, ["It takes about ten seconds"]],
  // SUN-LATE-ALARMS-TALK-01: what goes first is what doesn't bear on the order.
  act3_lethal_mira_board: [145, ["half a second out"]],
  act3_lethal_elias_order: [130, ["taped up on the outer lock", "clean square of paint on the outer lock"]]
};

// SUN-FEWER-TAPS-01: on a screen that has this many paragraphs, a small answer (src/small-answers.js) waits for one with room.
const SCREEN_ROOM = 9;
const screenHasRoom = raw => String(raw).split(/\n\n+/).filter(p => p.trim()).length < SCREEN_ROOM;

function tightText(id, raw) {
  if (!Object.prototype.hasOwnProperty.call(SPARE_PARAGRAPHS, id) || !eventOrderDrawn("act1")) return raw;
  const [limit, spare] = SPARE_PARAGRAPHS[id];
  let kept = String(raw).split(/\n\n+/).filter(p => p.trim());
  const size = () => limit < 20 ? kept.length : kept.join(" ").split(/\s+/).length; // SUN-FEWER-TAPS-01: a small limit counts paragraphs
  for (const words of spare) {
    if (size() <= limit) break;
    kept = kept.filter(paragraph => !paragraph.includes(words));
  }
  return kept.join("\n\n");
}

// SUN-EMPTY-PARAGRAPHS-01: a blank paragraph (a leading or trailing "\n\n", or one around a
// conditional line that printed nothing) is dropped here, so paced reveal never spends a
// "Read on" tap on nothing. Paced, instant and resume all render from this one markup, and the
// backlog keeps the raw text this turns into #story's paragraphs (SUN-BACKLOG-RECORD-01).
function sceneTextHtml(raw) {
  return String(raw)
    .split(/\n\n+/)
    .filter(p => p.trim())
    .map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

// The wake's remembered-ending paragraph (SUN-SHIP-REMEMBERS-01), one markup for the screen and the backlog.
function rememberedLineHtml(line) {
  return `<p class="ship-remembers">${escapeHtml(line)}</p>`;
}
// A screen's words with that paragraph. SUN-COLD-READ-01: a screen that ends by asking the player something keeps the question last.
function rememberedTextHtml(raw, line) {
  const html = sceneTextHtml(raw), at = /\?\s*$/.test(raw) ? html.lastIndexOf("<p>") : html.length;
  return line ? html.slice(0, at) + rememberedLineHtml(line) + html.slice(at) : html;
}

function showScene(id, opts) {
  const renderedRevision = ++choiceRenderRevision;
  opts = opts || {};
  // SUN-EVENT-ORDER-01, SUN-COURSE-MAP-01: this run's order of events and its stops. SUN-CREW-LIVES-01: then a moment of
  // the crew's own, if one is due. Leaving that moment the scene is already chosen, and choosing twice would move on.
  if (!opts.resume && !opts.skipOnEnter && !opts.signed && !["lives_back", "later_back"].includes(state.scene)) id = postsHandoff(laterHandoff(livesHandoff(roomsHandoff(troubleHandoff(courseHandoff(eventHandoff(asideHandoff(shopHandoff(id))))))))); // SUN-RESCUE-TROUBLE-01: what goes wrong at a rescue; SUN-BRANCHES-LATER-01: last, what a branch still owes; SUN-POSTS-01: the slate, once the crisis has its answer
  chapterGate(id, opts); // SUN-CHAPTERS-01
  state.scene = id;
  if (commanderToSign(id, opts)) return; // SUN-ONE-EVENING-01
  document.getElementById("scene-id").textContent = id;
  clearSceneReveal();

  if (id === "ending_check") {
    pendingChoiceReply = null;
    resolveEnding();
    if (!opts.resume) showCinematic("ending");
    return;
  }

  const scene = scenes[id];
  if (!scene) {
    document.getElementById("story").innerHTML = `<div class="scene-text"><p>Scene missing: ${id}</p></div>`;
    return;
  }

  // onEnter may return a redirect scene id (avoids recursive showScene overwrite bug)
  // Pass entry context so ordering can preserve a legacy resume's waiting offer.
  if (scene.onEnter && !opts.skipOnEnter) {
    const redirect = scene.onEnter(opts);
    if (typeof redirect === "string" && redirect && redirect !== id) {
      showScene(redirect);
      return;
    }
  }
  // SUN-BIG-ORDERS-01, src/shorter-run.js: a step that this run walks through, which has no line to say that the hull has slipped.
  if (opts.resume || document.getElementById("game-screen").classList.contains("hidden")) runOpenedAt = Date.now();
  const step = opts.resume || opts.skipOnEnter ? null : stepOn(id);
  if (!opts.resume && !step) runTermsSlip(id); // SUN-RUN-TERMS-01: before the screen's prices are read
  if (!opts.resume) lateWear(id); // SUN-TENSER-NUMBERS-01
  // SUN-MEMORY-STORE-01 (L-054, D10): a hard call that renders joins this run's trail.
  // SUN-SECOND-TAB-GUARD-01: no slot once another tab has saved over the slot this tab plays (runTrailSaveSlot).
  shipMemoryNoteScene(id, runTrailSaveSlot());

  // SUN-TIGHT-RUN-01: nothing to decide here, so the next screen tells it.
  if (step) { takeStep(step); return; }
  const folded = opts.resume || opts.skipOnEnter ? null : foldedExit(id);
  if (folded) { foldScreen(id, folded); return; }

  // Scene illustration
  const imgWrap = document.getElementById("scene-image-wrap");
  const img = document.getElementById("scene-image");
  // Prefer per-scene image override, else death-aware sceneImages resolution
  const imgSrc = resolveSceneImage(id, scene);
  imgWrap.classList.remove("intimate");
  imgWrap.classList.remove("minimized"); // full size on every new scene
  window.__ssImagePinned = false; // 0.24.92: clear manual pin
  if (imgSrc) {
    if (setManagedImageSource(img, imgSrc)) restartPlateDrift(img);
    img.alt = imageAlternative(imgSrc);
    imgWrap.classList.add("visible");
    if (isIntimateScene(id, scene)) imgWrap.classList.add("intimate");
  } else {
    imgWrap.classList.remove("visible");
    setManagedImageSource(img, "");
    img.alt = "";
  }

  // Reset text scroll so image starts expanded
  const mainEl = document.getElementById("main");
  if (mainEl) mainEl.scrollTop = 0;

  let raw;
  renderingSavedScene = !!opts.resume;
  try {
    raw = typeof scene.text === "function" ? scene.text() : (scene.text || "");
  } finally {
    renderingSavedScene = false;
  }
  raw = tightText(id, settledText(id, raw)); // SUN-TIGHT-RUN-01, SUN-BIG-ORDERS-01
  raw = dryText(id, lateWearText(id, runTermsText(id, beforeText(id, raw), !!opts.resume)), !!opts.resume); // SUN-RUN-TERMS-01, SUN-COMMANDER-PAST-01, SUN-TENSER-NUMBERS-01
  raw = guestText(id, raw); // SUN-NICO-TRIAL-02, SUN-GABRIEL-TRIAL-01
  raw = smallAnswersText(id, raw, !!opts.resume); // SUN-SMALL-ANSWERS-01
  raw = nightText(id, raw, !!opts.resume); // SUN-FIRST-NIGHT-01
  let html = sceneTextHtml(raw);
  // SUN-SHIP-REMEMBERS-01 (L-054): on a fresh run's wake, one more paragraph when the ship remembers
  // an earlier ending. It joins the paced reveal like any other paragraph. The backlog keeps the line
  // as printed (SUN-BACKLOG-RECORD-01), since it is not part of the scene's text.
  let rememberedLine = "";
  if (id === "wake" && wakeRemembersArmed) {
    const line = shipRemembersWakeLine();
    rememberedLine = line || "";
  } else if (id !== "wake") {
    // SUN-SHIP-ECHOES-01 (L-065): the same, at the places where the last finished run turned. A resume
    // prints it again, like the rest of the screen.
    rememberedLine = shipRemembersEchoLine(id);
  }
  if (rememberedLine) html = rememberedTextHtml(raw, rememberedLine);

  const replyLines = opts.resume ? (pendingChoiceReply = null, opts.answer || []) : takePendingChoiceReplyLines(); // answer: SUN-ANSWER-AGAIN-01
  document.getElementById("story").innerHTML = `${courseSceneMapHtml(id)}${roomsSceneHtml(id)}<div class="scene-text">${choiceReplyHtml(opts.answered ? [] : replyLines)}${sceneHeadHtml(id)}${html}</div>${listCardHtml(id)}`; // listCardHtml: SUN-SELA-CARD-01, src/scenes-137.js
  // SUN-BACKLOG-RECORD-01 (L-062): a live screen joins the run's backlog as printed. A resume,
  // Continue or the intro's first view re-renders a screen that is already kept (or lost to a gap).
  if (!opts.resume) {
    backlogRecordScreen(id, raw, replyLines, rememberedLine);
    // SUN-READ-AGAIN-01 (L-054): a private hour is also kept to read again from the gallery.
    privateHoursNoteScreen(id, raw, replyLines, imgSrc, runBacklog.entries[runBacklog.entries.length - 2]);
  }

  const choicesEl = document.getElementById("choices");
  choicesEl.innerHTML = "";

  const choiceList = settledHere(id) ? settledChoices(id, typeof scene.choices === "function" ? scene.choices() : scene.choices)
    : savingPrice(id, habitsPay(id, weighedChoices(id, askTheCrew(id, habitChoices(id, orderedChoices(id, typeof scene.choices === "function" ? scene.choices() : (scene.choices || []))))))); // SUN-BUTTON-ORDER-01; SUN-ASK-THE-CREW-01
  const showCosts = showCostsOnChoices();
  choiceList.forEach(c => {
    // Death-gated options stay hidden (person is gone). Resource gates show disabled + reason.
    if (!choiceHasItsPeople(c)) return;

    const requirementsMet = !c.requires || meetsRequirements(c.requires);
    const unpaid = c.effects && !canAffordEffects(c.effects);
    const gated = !requirementsMet || unpaid;
    const btn = document.createElement("button");
    btn.className = "choice-btn" + (gated ? " disabled" : "");
    btn.type = "button";
    btn.__ssChoice = c;
    const renderedChoiceNumber = choicesEl.children.length + 1;
    if (renderedChoiceNumber <= 9) btn.setAttribute("aria-keyshortcuts", String(renderedChoiceNumber));
    const tagHtml = formatTagHtml(c.tag);
    if (gated) {
      btn.disabled = true;
      let reason = requirementsMet ? "" : formatRequiresReason(c.requires);
      if (!reason && unpaid) reason = formatUnpaidEffectsReason(c.effects);
      if (!reason) reason = "Requirements not met";
      btn.innerHTML = `<span class="choice-label">${escapeHtml(c.text)}${tagHtml}</span>` +
        (reason ? `<span class="choice-reason">${escapeHtml(reason)}</span>` : "");
    } else {
      // SUN-PRICE-TAGS-01: enabled choices read as orders. Their resource changes
      // show unless the reader has turned off "Show costs on choices".
      const labelHtml = `<span class="choice-label">${escapeHtml(c.text)}${tagHtml}</span>${formatFateHtml(c)}`; // SUN-WHO-DIES-01
      const effectsHtml = GUESSING_SCENES.includes(id) ? "" : formatEffectsHtml(c.effects, id === "final_choice" && c.flag && c.flag.final === "hold");
      btn.__ssChoiceLabelHtml = labelHtml;
      btn.__ssChoiceEffectsHtml = effectsHtml;
      btn.innerHTML = labelHtml + (showCosts ? effectsHtml : "");
      btn.onclick = event => {
        if (btn.disabled || renderedRevision !== choiceRenderRevision) return;
        const pointerClick = event && event.detail > 0;
        const now = Date.now();
        // SUN-PACED-REVEAL-01: the tap or key that revealed the choices cannot also commit one.
        // Nor can a press that began before they were there, however long it's held.
        if ((pointerClick && choicePressedAt || now) - revealSettledAt < REVEAL_SETTLE_MS) return;
        // Native keyboard/programmatic clicks have detail 0. Pointer bursts
        // must finish before a new scene can accept another pointer choice.
        if (pointerClick && (event.detail > 1 || now - lastChoicePointerCommitAt < 400 || (choicePressedAt || now) - runOpenedAt < 400)) return;
        if (!canAffordEffects(c.effects)) return;
        if (pointerClick) lastChoicePointerCommitAt = now;
        makeChoice(c);
        if (pointerClick) orderAnsweredAt = Date.now();
      };
    }
    choicesEl.appendChild(btn);
  });

  const enabledChoices = gameplayChoiceButtons().filter(btn => !btn.disabled);
  if (enabledChoices.length === 1) {
    const shortcuts = enabledChoices[0].getAttribute("aria-keyshortcuts");
    enabledChoices[0].setAttribute("aria-keyshortcuts", `${shortcuts ? `${shortcuts} ` : ""}Enter Space`);
  }
  paintFreeTime(); // SUN-FREE-TIME-01, src/free-time.js
  paintShipBoard(); // SUN-ALIVE-SHIP-01, src/ship-alive.js
  turnOrders(); // SUN-THE-TURN-01, src/turn.js
  drawConversation(turnHeld); // SUN-CONVERSATION-01, src/conversation.js
  prefetchChoicePlates(choiceList.filter(c => c && choiceIsOpen(c)));
  holdDraw(id); // SUN-HOLD-IT-01
  postsDraw(id); // SUN-POSTS-01

  renderStatus();

  // SUN-PACED-REVEAL-01: hold later paragraphs and the choices until the player
  // reads on. Resume and re-render paths always arrive whole.
  beginSceneReveal(opts);
  shipAlarmAt = opts.resume ? "" : id; // SUN-ALIVE-SHIP-01, src/ship-alive.js
  if (!turnHeld) turnBegins(""); // SUN-THE-TURN-01, src/turn.js
  if (!turnOn()) shipAlarm();

  // A choice replaces the focused button. Move the reading cursor to the new
  // passage without disturbing the explicit scroll reset above.
  const storyEl = document.getElementById("story");
  if (storyEl && typeof storyEl.focus === "function") {
    try { storyEl.focus({ preventScroll: true }); }
    catch (e) { storyEl.focus(); }
  }
}

// ─── SUN-PACED-REVEAL-01: paced paragraph reveal, text setting, plate drift ───
// Presentation only. Reads the paragraphs showScene already rendered; never
// changes scene text, run state, saves, or which choices exist in #choices.

function readTextPace() {
  if (textPaceSession) return textPaceSession;
  try {
    return localStorage.getItem(TEXT_PACE_KEY) === "instant" ? "instant" : "paced";
  } catch (e) {
    return "paced";
  }
}

function syncTextPaceControls() {
  const paced = readTextPace() === "paced";
  for (const id of ["btn-text-pace", "meta-text-pace"]) paintSetting(id, paced ? "Text: paced" : "Text: instant");
  const chip = document.getElementById("text-pace-chip");
  if (chip) {
    chip.textContent = paced
      ? "Paced · tap for each new paragraph"
      : "Instant · the whole scene at once";
  }
}

function setTextPace(mode) {
  const next = mode === "instant" ? "instant" : "paced";
  textPaceSession = next;
  try { localStorage.setItem(TEXT_PACE_KEY, next); } catch (e) { /* storage blocked: this session only */ }
  syncTextPaceControls();
  // Switching to instant mid-scene shows the rest now; focus stays on the toggle.
  if (next === "instant" && sceneReveal) { turnShowWhole(); finishSceneReveal("setting"); turnBar(); } // as "Show all": the pages hold back what hasn't been read
  return next;
}

function toggleTextPace() {
  return setTextPace(readTextPace() === "paced" ? "instant" : "paced");
}

// SUN-READER-TYPE-01 — reader settings "Size" and "Spacing" (Wave 2 design, WS6 §6-7).
// Presentation only, like text pace: per-browser localStorage, a session value that wins when
// storage throws, unknown stored values read "standard". Never in run state, saves or exports.
// Applied as attributes on <html> (data-text-size, data-line-spacing); "standard" removes the
// attribute, and css/reader-settings.css scales the reading surfaces only. Chrome is not scaled.
const TEXT_SIZE_KEY = "sunsplitter_text_size_v1";
const LINE_SPACING_KEY = "sunsplitter_line_spacing_v1";
const TEXT_SIZE_STEPS = ["standard", "large", "larger", "largest"];
const LINE_SPACING_STEPS = ["standard", "relaxed", "open"];
const TEXT_SIZE_CHIPS = {
  standard: "Standard · the usual size",
  large: "Large · story and choices a step up",
  larger: "Larger · two steps up",
  largest: "Largest · three steps up"
};
const LINE_SPACING_CHIPS = {
  standard: "Standard · the usual line spacing",
  relaxed: "Relaxed · more room between lines",
  open: "Open · the most room between lines"
};
let textSizeSession = null; // survives a session when storage is blocked
let lineSpacingSession = null;
// SUN-READER-FONT-01 — reader setting "Font" (Wave 2 design WS6 §6-8, T3; D3(a), 2026-11-25):
// OpenDyslexic, named as such, with no claim that it helps anyone read. The same pattern as Size and
// Spacing, applied as data-reading-font on <html>. css/reader-settings.css declares the typeface; the
// browser fetches it only once text on a reading surface uses it, so "standard" downloads nothing.
const READING_FONT_KEY = "sunsplitter_reading_font_v1";
const READING_FONT_STEPS = ["standard", "opendyslexic"];
const READING_FONT_NAMES = { standard: "standard", opendyslexic: "OpenDyslexic" };
const READING_FONT_CHIPS = {
  standard: "Standard · the usual typeface",
  // The chip says where the typeface goes, not who it is for: "for dyslexic readers" read as a
  // recommendation, the wrong side of D3(a). The design's "a typeface made for dyslexic readers" also
  // wrapped in every title layout and moved the buttons under it on the first tap (Myth and Muse,
  // 2026-11-26). One line at 360px.
  opendyslexic: "OpenDyslexic · on story and choices"
};
let readingFontSession = null;

function readReaderStep(session, key, steps) {
  if (session) return session;
  try {
    const stored = localStorage.getItem(key);
    return steps.includes(stored) ? stored : "standard";
  } catch (e) {
    return "standard";
  }
}

function readTextSize() {
  return readReaderStep(textSizeSession, TEXT_SIZE_KEY, TEXT_SIZE_STEPS);
}

function readLineSpacing() {
  return readReaderStep(lineSpacingSession, LINE_SPACING_KEY, LINE_SPACING_STEPS);
}

function readReadingFont() {
  return readReaderStep(readingFontSession, READING_FONT_KEY, READING_FONT_STEPS);
}

function applyReaderType() {
  const root = typeof document !== "undefined" ? document.documentElement : null;
  if (!root || typeof root.setAttribute !== "function") return;
  for (const [attr, value] of [["data-text-size", readTextSize()], ["data-line-spacing", readLineSpacing()], ["data-reading-font", readReadingFont()]]) {
    if (value === "standard") root.removeAttribute(attr);
    else root.setAttribute(attr, value);
  }
}

function syncReaderTypeControls() {
  const size = readTextSize();
  const spacing = readLineSpacing();
  paintSetting("btn-text-size", `Size: ${size}`);
  const sizeChip = document.getElementById("text-size-chip");
  if (sizeChip) sizeChip.textContent = TEXT_SIZE_CHIPS[size];
  paintSetting("btn-line-spacing", `Spacing: ${spacing}`);
  const spacingChip = document.getElementById("line-spacing-chip");
  if (spacingChip) spacingChip.textContent = LINE_SPACING_CHIPS[spacing];
  const font = readReadingFont();
  paintSetting("btn-reading-font", `Font: ${READING_FONT_NAMES[font]}`);
  const fontChip = document.getElementById("reading-font-chip");
  if (fontChip) fontChip.textContent = READING_FONT_CHIPS[font];
}

function readerTypeChanged() {
  applyReaderType();
  syncReaderTypeControls();
  // Larger lines need more room under a sticky Read on (watchRevealRoom), and other pages (src/turn.js).
  refreshRevealRoom();
  turnAgain();
}

function setTextSize(step) {
  const next = TEXT_SIZE_STEPS.includes(step) ? step : "standard";
  textSizeSession = next;
  try { localStorage.setItem(TEXT_SIZE_KEY, next); } catch (e) { /* storage blocked: this session only */ }
  readerTypeChanged();
  return next;
}

function setLineSpacing(step) {
  const next = LINE_SPACING_STEPS.includes(step) ? step : "standard";
  lineSpacingSession = next;
  try { localStorage.setItem(LINE_SPACING_KEY, next); } catch (e) { /* storage blocked: this session only */ }
  readerTypeChanged();
  return next;
}

// Cycling wraps: largest -> standard, open -> standard.
function cycleTextSize() {
  return setTextSize(TEXT_SIZE_STEPS[(TEXT_SIZE_STEPS.indexOf(readTextSize()) + 1) % TEXT_SIZE_STEPS.length]);
}

function cycleLineSpacing() {
  return setLineSpacing(LINE_SPACING_STEPS[(LINE_SPACING_STEPS.indexOf(readLineSpacing()) + 1) % LINE_SPACING_STEPS.length]);
}

function setReadingFont(step) {
  const next = READING_FONT_STEPS.includes(step) ? step : "standard";
  readingFontSession = next;
  try { localStorage.setItem(READING_FONT_KEY, next); } catch (e) { /* storage blocked: this session only */ }
  readerTypeChanged();
  return next;
}

// Two steps, so cycling toggles: standard -> opendyslexic -> standard.
function cycleReadingFont() {
  return setReadingFont(READING_FONT_STEPS[(READING_FONT_STEPS.indexOf(readReadingFont()) + 1) % READING_FONT_STEPS.length]);
}

// Applied while the script is evaluated, before any screen is shown, so no story text is ever
// laid out at the standard size first.
applyReaderType();

whenPageReady(syncReaderTypeControls);

function revealPrefersReducedMotion() {
  try {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {
    return false;
  }
}

// The renderer's own paragraphs. Hosts without a parsed DOM (the headless
// harness in scripts/simulate.mjs) return none, so they always render instant.
function sceneRevealBlocks() {
  const story = document.getElementById("story");
  if (!story || typeof story.querySelectorAll !== "function") return [];
  try { return Array.from(story.querySelectorAll(".scene-text > p")); }
  catch (e) { return []; }
}

function sceneRevealWordCount(blocks) {
  return blocks.reduce((sum, p) => sum + String(p.textContent || "").trim().split(/\s+/).filter(Boolean).length, 0);
}

function setSceneRevealChrome(pending) {
  const choicesEl = document.getElementById("choices");
  const controls = document.getElementById("reveal-controls");
  const main = document.getElementById("main");
  if (choicesEl) choicesEl.classList.toggle("reveal-pending", pending);
  for (const board of ["hold-it", "posts-board"].map(id => document.getElementById(id))) if (board) board.classList.toggle("reveal-pending", pending);
  if (controls) controls.classList.toggle("hidden", !pending);
  if (main) main.classList.toggle("reveal-active", pending);
  // SUN-READER-TYPE-01: a new scene's text sets the line height the sticky threshold uses.
  if (pending) refreshRevealRoom();
  const next = document.getElementById("reveal-next");
  if (next && pending && sceneReveal) {
    next.setAttribute("aria-label", `Read on: paragraph ${sceneReveal.shown + 1} of ${sceneReveal.blocks.length}`);
  }
}

function clearSceneReveal() {
  sceneReveal = null;
  setSceneRevealChrome(false);
  const choicesEl = document.getElementById("choices");
  if (choicesEl) choicesEl.classList.remove("reveal-fade");
}

// SUN-READ-BEFORE-01 (src/read-before.js): a tap shows the next paragraph, and goes on through the ones after it that
// this browser has shown before, up to the next one that is new. A screen that starts on something read before opens
// on everything up to its first new paragraph. That one waits for a tap, which scrolls to it. from: how many show already, counting the next.
function sceneRevealThrough(blocks, from) {
  const known = block => hasReadBefore(block.textContent);
  let shown = from;
  while (shown < blocks.length && known(blocks[shown])) shown++;
  return shown;
}
function noteBlocksRead(blocks) {
  if (blocks.length) noteRead(blocks.flatMap(block => block.__whole ? [block.textContent, block.__whole] : [block.textContent])); // __whole: cut in pieces for a phone (turnPieces, src/turn.js)
}

function beginSceneReveal(opts) {
  opts = opts || {};
  clearSceneReveal();
  sayRevealed([]);
  const rerender = (opts.resume || opts.skipOnEnter) && !opts.firstView;
  const blocks = rerender ? [] : sceneRevealBlocks();
  dimBlocksRead(blocks); // SUN-DIM-READ-01
  const shown = sceneRevealThrough(blocks, 1);
  if (readTextPace() !== "paced" || freeTimeOn() || blocks.length < 2 || shown >= blocks.length || !turnOn() && sceneRevealWordCount(blocks) < REVEAL_MIN_WORDS) {
    // SUN-SCREENS-03: on a phone the answer is read over some pages before the faces come (turnShow notes it then). Noted here, its later pages were passed over.
    noteBlocksRead(freeTimeOn() && turnOn() ? blocks.filter(block => !block.classList.contains("choice-reply")) : blocks);
    return false;
  }
  blocks.forEach((p, index) => {
    p.classList.remove("reveal-fade");
    if (index >= shown) p.classList.add("reveal-hidden");
  });
  sceneReveal = { blocks, shown };
  setSceneRevealChrome(true);
  return true;
}

// SUN-READON-SCROLL-01: where #main should scroll so a newly revealed paragraph is on screen.
// Values are in #main's content coordinates (0 = the top of its scrolled content): scrollTop,
// viewHeight (#main.clientHeight), maxScroll (scrollHeight - clientHeight), the paragraph's top and
// bottom, reserve (the sticky Read on bar's height; 0 when the bar is in normal flow or hidden) and
// follow (the bottom of an in-flow Read on bar, which comes into view with the paragraph when both
// fit). Returns the scrollTop to move to, or null when the paragraph is already in view.
function revealScrollTarget(v) {
  const room = v.viewHeight - v.reserve;
  const visibleBottom = v.scrollTop + room;
  const end = v.follow > v.bottom && v.follow - v.top <= room ? v.follow : v.bottom;
  if (v.top >= v.scrollTop && end <= visibleBottom) return null;
  // Too tall for the room, or above the view: start it at the top. Otherwise lift its end to just above the bar.
  const target = v.bottom - v.top > room || end <= visibleBottom ? v.top : end - room;
  return Math.round(Math.min(Math.max(0, v.maxScroll), Math.max(0, target)));
}

// SUN-READON-SCROLL-01: scroll #main itself. The Read on bar is sticky at the bottom of #main, so it
// always counts as in view: scrolling it "into view" never moved #main, the plate never minimized,
// and on a 390x664 phone 221 of 403 taps revealed a paragraph under the bar or below the fold.
// Scrolling #main past MINIMIZE_AT minimizes the plate as any scroll does, which frees more room.
function scrollRevealedIntoView(block, keepChoice) {
  const main = document.getElementById("main");
  const controls = document.getElementById("reveal-controls");
  if (!block || !main || turnOn() || typeof block.getBoundingClientRect !== "function" || typeof main.getBoundingClientRect !== "function") return;
  try {
    const offset = main.scrollTop - main.getBoundingClientRect().top - (main.clientTop || 0);
    const box = block.getBoundingClientRect();
    const pending = !!(sceneReveal && controls && !controls.classList.contains("hidden"));
    const bar = pending ? controls.getBoundingClientRect() : null;
    const sticky = pending && main.classList.contains("reveal-roomy"); // css/paced-reveal.css: sticky only there
    // A sticky bar sticks above #main's bottom padding (20px on a phone), so that strip is covered too.
    const padBottom = sticky && typeof getComputedStyle === "function" ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0;
    // After the last Read on the choices are out (finishSceneReveal dropped .reveal-pending): bring
    // the first one along with the last paragraph when both fit, as the in-flow bar comes along.
    const firstChoice = !pending && typeof document.querySelector === "function" ? document.querySelector("#choices:not(.reveal-pending) button") : null;
    const choiceBox = firstChoice && typeof firstChoice.getClientRects === "function" && firstChoice.getClientRects().length ? firstChoice.getBoundingClientRect() : null;
    // SUN-IPHONE-POLISH-01: and with it as many of the choices as fit under the whole paragraph. On a phone
    // only the first used to show, flush with the bar, and read as the only one.
    // SUN-IPHONE-POLISH-02: when they don't all fit, the bar that counts the rest needs its strip as well.
    let lastFit = choiceBox, cueRoom = 0;
    if (choiceBox) {
      const boxes = gameplayChoiceButtons().map(btn => typeof btn.getBoundingClientRect === "function" ? btn.getBoundingClientRect() : null).filter(b => b && b.height > 0);
      const lastIn = room => boxes.filter(b => b.bottom - box.top <= room).pop();
      const strip = lastIn(main.clientHeight) !== boxes[boxes.length - 1] ? choicesCueRoom() : 0;
      if (strip && lastIn(main.clientHeight - strip)) cueRoom = strip;
      lastFit = lastIn(main.clientHeight - cueRoom) || choiceBox;
    }
    // SUN-READON-KEY-SCROLL-01: the first choice has the keyboard focus, so it stays on screen when the
    // paragraph and it do not both fit.
    if (keepChoice && choiceBox && choiceBox.bottom - box.top > main.clientHeight) return;
    const target = revealScrollTarget({
      scrollTop: main.scrollTop,
      viewHeight: main.clientHeight,
      maxScroll: main.scrollHeight - main.clientHeight,
      top: box.top + offset,
      bottom: box.bottom + offset,
      reserve: sticky ? bar.height + padBottom : cueRoom,
      follow: pending && !sticky ? bar.bottom + offset : (lastFit ? lastFit.bottom + offset : 0)
    });
    if (target == null || target === Math.round(main.scrollTop)) return;
    const behavior = revealPrefersReducedMotion() ? "auto" : "smooth";
    if (typeof main.scrollTo === "function") main.scrollTo({ top: target, behavior });
    else main.scrollTop = target;
  } catch (e) { /* layout-free hosts */ }
}

// SUN-READON-SCROLL-01: a new scene's plate grows back from minimized over 0.28s (css/style.css),
// so a Read on tapped while it grows aims at a #main that is still shrinking, and the paragraph
// slides back under the bar. For a short time after a Read on, a resize of #main (watchRevealRoom)
// brings that paragraph back into view. Resizes after that leave the reader's place alone, and so
// does any resize after the reader scrolls by hand (touch drag, wheel, scrolling keys).
const REVEAL_FOLLOW_MS = 700;
let revealFollow = null; // { block, keepChoice, until } just after a Read on
function followRevealedBlock(block, keepChoice) {
  revealFollow = block ? { block, keepChoice, until: Date.now() + REVEAL_FOLLOW_MS } : null;
  scrollRevealedIntoView(block, keepChoice);
}
function refollowRevealedBlock() {
  const follow = revealFollow;
  if (!follow) return;
  const main = document.getElementById("main");
  if (Date.now() > follow.until || !main || typeof main.contains !== "function" || !main.contains(follow.block)) { revealFollow = null; return; }
  scrollRevealedIntoView(follow.block, follow.keepChoice);
}

function showRevealBlock(block) {
  block.classList.remove("reveal-hidden");
  if (!revealPrefersReducedMotion()) block.classList.add("reveal-fade");
}

// SUN-PICTURE-WORDS-01: Read on keeps the focus, and the new paragraph appears above it, so a screen
// reader said nothing. It is read out through its own quiet line (#reveal-announcer, never on screen).
function sayRevealed(blocks) {
  const line = document.getElementById("reveal-announcer");
  if (line) line.textContent = blocks.map(block => { const name = block.querySelector?.(".speaker"), line = block.querySelector?.(".line"); return name && line ? `${name.textContent}: ${line.textContent}` : block.textContent || ""; }).join(" ");
}

// source: "story-key" (Space/Enter/→ in the passage), "control-key" (keyboard on Read on /
// Show all), "pointer" (tap/click), "setting" (the Text toggle).
function advanceSceneReveal(source) {
  const reveal = sceneReveal;
  if (!reveal) return false;
  if (turnPages) return turnNext(source); // SUN-THE-TURN-01, src/turn.js
  const block = reveal.blocks[reveal.shown];
  if (block) {
    const shown = sceneRevealThrough(reveal.blocks, reveal.shown + 1);
    const added = reveal.blocks.slice(reveal.shown, shown);
    added.forEach(showRevealBlock);
    reveal.shown = shown;
    if (source !== "setting" && reveal.shown < reveal.blocks.length) sayRevealed(added);
  }
  if (reveal.shown < reveal.blocks.length) {
    setSceneRevealChrome(true);
    followRevealedBlock(block);
    return true;
  }
  finishSceneReveal(source, block);
  // Keep the last paragraph in view with the choices under it. From a keyboard control, focusing the
  // first choice has just scrolled that choice in, which could push the paragraph's top off screen.
  followRevealedBlock(block, source === "control-key");
  return true;
}

function finishSceneReveal(source, firstNew) {
  const reveal = sceneReveal;
  if (!reveal) return false;
  const from = firstNew || reveal.blocks[reveal.shown];
  const rest = reveal.blocks.slice(reveal.shown);
  rest.forEach(showRevealBlock);
  reveal.shown = reveal.blocks.length;
  sayRevealed(source === "control-key" ? reveal.blocks.slice(reveal.blocks.indexOf(from)) : []);
  noteBlocksRead(reveal.blocks);
  const active = document.activeElement;
  const controls = document.getElementById("reveal-controls");
  const focusWasOnControls = !!(active && controls && typeof controls.contains === "function" && controls.contains(active));
  sceneReveal = null;
  setSceneRevealChrome(false);
  revealSettledAt = Date.now();
  if (!turnPages) showTutorialAtNumbers(); // src/engine-opening.js
  const choicesEl = document.getElementById("choices");
  if (choicesEl && !revealPrefersReducedMotion()) choicesEl.classList.add("reveal-fade");
  if (source === "control-key") {
    // Keyboard focus was on a control that just hid: move it to the first enabled choice.
    const first = gameplayChoiceButtons().find(btn => !btn.disabled);
    if (first && typeof first.focus === "function") first.focus();
  } else if (source !== "setting" && focusWasOnControls) {
    // A tapped control just hid; put the reading cursor on the text it brought in, not on <body> and
    // not back at the top of the passage (SUN-PICTURE-WORDS-01: that is where VoiceOver reads on from).
    if (from && typeof from.focus === "function") {
      from.setAttribute("tabindex", "-1");
      from.focus({ preventScroll: true });
    }
  }
  // "story-key" leaves focus on the passage: digits 1-9 stay live (a focused choice button
  // keeps native handling under SUN-CREW-FOCUS-DIGITS-01) and Tab reaches the first choice next.
  return true;
}

function revealSourceFromEvent(event) {
  return event && event.detail > 0 ? "pointer" : "control-key";
}

function readOnFromControl(event) {
  if (event && event.detail > 0 && orderJustTapped()) return false;
  return advanceSceneReveal(revealSourceFromEvent(event));
}

// The rest of the text lands where "read on" was, so a tap keeps the reader's place.
function showAllFromControl(event) {
  if (event && event.detail > 0 && orderJustTapped()) return false;
  turnShowWhole();
  const done = finishSceneReveal(revealSourceFromEvent(event));
  turnBar(); // nothing waits any more, so the picture and the questions can be had
  return done;
}

// Restart the slow plate drift only when the plate itself changes; a scene that
// keeps its plate keeps drifting instead of snapping back.
function restartPlateDrift(img) {
  if (!img || !img.classList) return;
  const wasA = img.classList.contains("plate-drift-a");
  img.classList.remove(wasA ? "plate-drift-a" : "plate-drift-b");
  img.classList.add(wasA ? "plate-drift-b" : "plate-drift-a");
}

// L-059: Read on sticks to the bottom of #main only while #main shows enough text for it.
// On a portrait phone #main shows about 180px or more. When something above squeezes it (the
// open crew panel; phone landscape before SUN-LANDSCAPE-PLATE-01 put the plate beside the text,
// 844x390: 137px, 640x360: 75px), a 66px sticky bar would cover a third to all of the text it
// leads into, so below 160px the controls stay in normal flow.
// SUN-READER-TYPE-01: 160px assumed ~28px lines. With a larger text size or line spacing the
// threshold is Read on's height, #main's bottom padding and three of the scene's own lines, never
// below the 160px floor. Standard on a phone: 66 + 20 + 3 x 28 = 171px; every tested standard
// layout has #main at 228px or more (scripts/sun-playerflow-reader-type-checks.mjs, C).
const REVEAL_STICKY_MIN_HEIGHT = 160;
const REVEAL_STICKY_LINES = 3;
let revealBarHeight = 66; // last measured Read on height; the controls measure 0 while hidden
let revealRoomUpdate = null; // set once watchRevealRoom is bound to a real layout

function revealStickyMinHeight() {
  try {
    // Measured only while sticky: in normal flow the bar has no 18px fade strip on top.
    const main = document.getElementById("main");
    const controls = document.getElementById("reveal-controls");
    const sticky = !!(main && main.classList && main.classList.contains("reveal-roomy") && main.classList.contains("reveal-active"));
    const bar = sticky && controls && typeof controls.getBoundingClientRect === "function" ? controls.getBoundingClientRect().height : 0;
    if (bar > 0) revealBarHeight = bar;
    const text = typeof document.querySelector === "function" ? document.querySelector("#story .scene-text") : null;
    const line = text && typeof getComputedStyle === "function" ? parseFloat(getComputedStyle(text).lineHeight) : NaN;
    if (!(line > 0)) return REVEAL_STICKY_MIN_HEIGHT;
    // A stuck bar sits above #main's bottom padding (20px on a phone), so that strip is not room.
    const pad = main && typeof getComputedStyle === "function" ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0;
    return Math.max(REVEAL_STICKY_MIN_HEIGHT, Math.ceil(revealBarHeight + pad + REVEAL_STICKY_LINES * line));
  } catch (e) {
    return REVEAL_STICKY_MIN_HEIGHT;
  }
}

// A text setting, or a new scene's text, can change the line height without resizing #main.
function refreshRevealRoom() {
  if (revealRoomUpdate) revealRoomUpdate();
}

(function watchRevealRoom() {
  if (typeof document === "undefined" || typeof ResizeObserver !== "function") return;
  function bind() {
    const main = document.getElementById("main");
    if (!main) return;
    const roomy = () => main.classList.toggle("reveal-roomy", main.clientHeight >= revealStickyMinHeight());
    const update = () => {
      roomy();
      refollowRevealedBlock();
    };
    revealRoomUpdate = roomy;
    try { new ResizeObserver(update).observe(main); } catch (e) { /* layout-free hosts */ }
    // A reader who scrolls by hand while the plate still resizes keeps their place.
    const stopFollow = () => { revealFollow = null; };
    ["touchmove", "wheel"].forEach(type => main.addEventListener(type, stopFollow, { passive: true }));
    // Scrolling keys only: Space, Enter and → read on, so they must not cancel the follow they start.
    const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
    document.addEventListener("keydown", event => { if (SCROLL_KEYS.includes(event.key)) stopFollow(); }, { capture: true, passive: true });
    update();
  }
  whenPageReady(bind);
})();

(function wireSceneRevealPointer() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  function bind() {
    syncTextPaceControls();
    const main = document.getElementById("main");
    if (!main || typeof main.addEventListener !== "function") return;
    main.addEventListener("click", event => {
      if (!sceneReveal || turnPages || event.defaultPrevented) return; // on a phone the tap belongs to src/turn.js: two listeners would turn two pages
      const game = document.getElementById("game-screen");
      if (!game || game.classList.contains("hidden")) return;
      if (keyboardTargetIsInteractive(event.target)) return;
      if (openModalDialogElement()) return;
      try {
        const selection = typeof window.getSelection === "function" ? window.getSelection() : null;
        if (selection && !selection.isCollapsed && String(selection).trim()) return; // selecting text, not reading on
      } catch (e) { /* ignore */ }
      advanceSceneReveal("pointer");
    });
  }
  whenPageReady(bind);
})();

function gameplayChoiceButtons() {
  const choices = document.getElementById("choices");
  if (!choices || !choices.children) return [];
  return Array.from(choices.children).filter(btn => {
    const classes = String(btn.className || "").split(/\s+/);
    return classes.includes("choice-btn");
  });
}

function keyboardTargetIsInteractive(target) {
  if (!target) return false;
  const tag = String(target.tagName || target.nodeName || "").toUpperCase();
  if (["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(tag)) return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === "function") {
    return !!target.closest("button, a, input, select, textarea, [contenteditable='true']");
  }
  return false;
}

// SUN-CREW-FOCUS-DIGITS-01: digit shortcuts stand down only for text entry and for a focused
// choice button (native focus handling owns it). A focused Crew toggle or other chrome button
// keeps digits live; Enter/Space still defer to every focused control.
function keyboardTargetIsTextEntry(target) {
  if (!target) return false;
  const tag = String(target.tagName || target.nodeName || "").toUpperCase();
  if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === "function") {
    return !!target.closest("input, select, textarea, [contenteditable='true']");
  }
  return false;
}

function activateGameplayChoice(btn, event) {
  if (!btn || btn.disabled) return false;
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  if (typeof btn.click === "function") btn.click();
  else if (typeof btn.onclick === "function") btn.onclick();
  return true;
}

// An order was tapped a moment ago, so this tap is the second of a double one and reads nothing on. Counted from when the answer
// is drawn: a slow phone can take longer than the wait to draw it.
function orderJustTapped() { return Date.now() - orderAnsweredAt < 400; }

function handleGameplayKeydown(event) {
  if (!event || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  const digitKey = /^[1-9]$/.test(event.key || "");
  if (digitKey
    ? keyboardTargetIsTextEntry(event.target) || gameplayChoiceButtons().includes(event.target)
    : keyboardTargetIsInteractive(event.target)) return false;

  const game = document.getElementById("game-screen");
  if (!game || game.classList.contains("hidden")) return false;
  // SUN-MODAL-HOTKEYS-01: never commit a choice behind an open dialog.
  if (openModalDialogElement()) return false;

  // SUN-PACED-REVEAL-01: while paragraphs are waiting, Space/Enter/→ read on and
  // digits stay inert, so no key can pick a choice the player has not seen.
  if (sceneReveal) {
    if (digitKey) return false;
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar" || event.key === "ArrowRight") {
      if (typeof event.preventDefault === "function") event.preventDefault();
      return advanceSceneReveal("story-key");
    }
    return false;
  }

  const buttons = gameplayChoiceButtons().filter(btn => !btn.classList?.contains("on-a-page"));
  if (/^[1-9]$/.test(event.key || "")) {
    return activateGameplayChoice(buttons[Number(event.key) - 1], event);
  }

  if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
    const enabled = gameplayChoiceButtons().filter(btn => !btn.disabled); // what waits on somebody's page is something to do as well
    if (enabled.length === 1 && buttons.includes(enabled[0])) return activateGameplayChoice(enabled[0], event);
  }
  return false;
}

(function wireGameplayKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleGameplayKeydown);
})();

// SUN-CLEAN-HOOKS-01: everybody that a choice needs is aboard and alive. Without them it is not shown at all.
function choiceHasItsPeople(c) {
  return !(c.alive && !isAlive(c.alive)) && !(c.aliveAll && !c.aliveAll.every(k => isAlive(k))) && !(c.aliveAny && !c.aliveAny.some(k => isAlive(k)));
}

// A choice that can be picked now: its people are here, and the ship can pay for it.
function choiceIsOpen(c) {
  return choiceHasItsPeople(c) && (!c.requires || meetsRequirements(c.requires)) && (!c.effects || canAffordEffects(c.effects));
}

function canAffordEffects(effects) {
  if (!effects || typeof effects !== "object") return true;
  for (const [k, v] of Object.entries(effects)) {
    if (typeof v !== "number" || v >= 0) continue;
    // Negative resource effect — must be fully payable
    const cur = typeof state[k] === "number" ? state[k] : 0;
    if (cur + v < 0) return false;
  }
  return true;
}

// SUN-GEMINI-UI-01: a part of the embryos, and never so many of them. There are 140,006.
function needsWords(need, key, label, have) { const part = key === "embryos" ? "%" : ""; return `Needs ${need}${part} ${label}; ${have}${part} available`; }
function formatUnpaidEffectsReason(effects) {
  if (!effects || typeof effects !== "object") return "";
  const labels = { integrity: "Hull", cohesion: "Cohesion", supplies: "Supplies", embryos: "Embryos", survivors: "Crew" };
  for (const key of ["integrity", "cohesion", "supplies", "embryos", "survivors"]) {
    const delta = effects[key];
    if (typeof delta !== "number" || delta >= 0) continue;
    const have = typeof state[key] === "number" ? state[key] : 0;
    const need = -delta;
    if (have < need) return needsWords(need, key, labels[key], have);
  }
  return "";
}

function formatRequiresReason(req) {
  if (!req || typeof req !== "object") return "";
  for (const [who, level] of Object.entries(req.opinion || {})) if (isAlive(who) && !opinionAtLeast(who, level)) return opinionRefusal(who); // SUN-OPINIONS-01
  const labels = { integrity: "Hull", cohesion: "Cohesion", supplies: "Supplies", embryos: "Embryos", survivors: "Crew" };
  for (const key of ["integrity", "cohesion", "supplies", "embryos", "survivors"]) {
    const rule = req[key];
    const need = typeof rule === "number" ? rule : (rule && rule.min);
    const have = key === "survivors" ? visibleLivingCrewCount() : state[key];
    if (need !== undefined && typeof have === "number" && have < need) {
      return needsWords(need, key, labels[key], have);
    }
  }
  const trust = req.trust;
  if (trust && typeof trust === "object") {
    for (const [who, rule] of Object.entries(trust)) {
      const need = typeof rule === "number" ? rule : (rule && rule.min);
      const have = (state.trust && state.trust[who]) || 0;
      // SUN-PRICE-TAGS-01: one generic line in plain words, not a meter reading.
      // A dead or unrecovered person is never voiced; the generic reason covers that case.
      if (need !== undefined && have < need && isAlive(who)) return `${crewFirstName(who)} won't take this from you${state.promises[who] === "broken" ? `` : ` yet`}.`;
    }
  }
  return "";
}

function crewFirstName(key) {
  if (crew[key] && crew[key].first) return crew[key].first;
  if (crew[key] && crew[key].name) {
    // Prefer first token unless title-like (Dr., Brother)
    const parts = crew[key].name.split(" ");
    if (parts[0] === "Dr." || parts[0] === "Brother") return parts[1] || parts[0];
    return parts[0];
  }
  return key;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function meetsRequirements(req) {
  if (!req || typeof req !== "object") return true;
  for (const [k, rule] of Object.entries(req)) {
    if (k === "opinion") { // SUN-OPINIONS-01: { elias: "trusts" }, src/opinions.js
      if (Object.entries(rule).some(([who, level]) => !opinionAtLeast(who, level))) return false;
      continue;
    }
    // trust: { mira: 40 } or { mira: { min: 40, max: 90 } }
    if (k === "trust") {
      if (!rule || typeof rule !== "object") continue;
      for (const [who, tRule] of Object.entries(rule)) {
        const val = (state.trust && state.trust[who]) || 0;
        if (typeof tRule === "number") {
          if (val < tRule) return false;
        } else if (typeof tRule === "object") {
          if (tRule.min !== undefined && val < tRule.min) return false;
          if (tRule.max !== undefined && val > tRule.max) return false;
        }
      }
      continue;
    }
    const val = k === "survivors" ? visibleLivingCrewCount() : state[k];
    if (val === undefined) continue;
    if (typeof rule === "number") {
      if (val < rule) return false;
    } else if (typeof rule === "object") {
      if (rule.min !== undefined && val < rule.min) return false;
      if (rule.max !== undefined && val > rule.max) return false;
    }
  }
  return true;
}

// vault: the last order, for the planet, says what the ship still carries to it.
function formatEffectsHtml(effects, vault) {
  if (!effects || typeof effects !== "object") { if (!vault) return ""; effects = {}; }
  const labels = {
    integrity: "Hull",
    cohesion: "Cohesion",
    supplies: "Supplies",
    embryos: "Embryos",
    survivors: "Crew"
  };
  const caps = {
    integrity: [0, 100],
    cohesion: [0, Math.max(state.cohesion, cohesionRoom())],
    supplies: [0, 100],
    embryos: [0, 100],
    survivors: [0, 20]
  };
  const parts = [];
  for (const [k, asked] of Object.entries(effects)) {
    if (!labels[k] || !asked) continue;
    const v = statChange(k, asked); // SUN-TENSER-NUMBERS-01
    const cur = typeof state[k] === "number" ? state[k] : 0;
    const [lo, hi] = caps[k] || [0, 100];
    const applied = Math.max(lo, Math.min(hi, cur + v)) - cur;
    if (applied === 0) {
      // Attempted change is fully blocked by floor/ceiling — do not look free or applied
      if (v < 0) parts.push(`<span class="effect-con">${labels[k]} can't go lower</span>`);
      else parts.push(`<span class="effect-pro">${labels[k]} can't go higher now</span>`);
      continue;
    }
    const cls = applied > 0 ? "effect-pro" : "effect-con";
    const sign = applied > 0 ? "+" : "";
    // Show the real applied delta (honest); if clamp truncated, note it
    let note = "";
    if (applied !== v) note = v < 0 ? " (all that's left)" : " (all it can take)";
    if (k === "embryos") note += ` (now ${cur}%)`; // SUN-CLEAN-LOOK-01: that number isn't on the bar at the top
    parts.push(`<span class="${cls}">${sign}${applied}${k === "embryos" ? "%" : ""} ${labels[k]}${note}</span>`);
  }
  if (vault) parts.push(`<span>${state.embryos}% of the embryos are alive</span>`);
  return parts.length ? ` <span class="choice-effects">${parts.join(" ")}</span>` : "";
}

// SUN-PRICE-TAGS-01: flipping the reader setting repaints the enabled buttons in
// place (same scene, same state, same focus). Disabled buttons are never touched.
function refreshChoiceCostLabels() {
  const show = showCostsOnChoices();
  for (const btn of gameplayChoiceButtons()) {
    if (btn.disabled || typeof btn.__ssChoiceLabelHtml !== "string") continue;
    // Only the numbers come and go: free time and the phone have their own words on a button by now ("End free time", what it takes of the week).
    const at = typeof btn.querySelector === "function" && (btn.querySelector(".choice-fate") || btn.querySelector(".choice-label"));
    if (!at || typeof at.insertAdjacentHTML !== "function") { btn.innerHTML = btn.__ssChoiceLabelHtml + (show ? (btn.__ssChoiceEffectsHtml || "") : ""); continue; }
    btn.querySelector(".choice-effects")?.remove();
    if (show) at.insertAdjacentHTML("afterend", btn.__ssChoiceEffectsHtml || "");
  }
}

/** Quiet discoverability cue for romance / non-sexual bond offers. */
function formatTagHtml(tag) {
  if (!tag || typeof tag !== "string") return "";
  const allowed = { private: "private", bond: "bond", carried: "they'll carry it" }; // carried: SUN-ASK-THE-CREW-01
  const label = allowed[tag] || (HABITS[tag] ? HABITS[tag].name.toLowerCase() : ""); // SUN-TWO-HABITS-01
  if (!label) return "";
  return ` <span class="choice-tag">[${label}]</span>`;
}


// Endings (resolveEnding, the ending texts, showWhatRemains, buildEndingFooter, setEndingArt) are in
// src/engine-endings.js, which index.html loads before this file.




// --- v0.13 art continuity ---
function isIntimateScene(id, scene) {
  if (scene && scene.image && /shower_|rear_|romance_|lingerie_|afterglow_/.test(scene.image)) return true;
  // bond_* are non-sexual (Elias/Tomas/Jiro hangouts + consent gates); only romance_ is intimate by id
  return /^romance_/.test(id);
}

// SUN-PLATE-FACES-06: the face gate wraps every resolver path. Event-art aliases and other early
// returns used to skip it (offshift_lena / breath_blacksleep -> medbay_dim with Lena or Jiro gone,
// custody_possession -> corridor_pressure_1 with Tomas dead).
function resolveSceneImage(id, scene) {
  const chosen = resolveSceneImageUngated(id, scene);
  if (chosen && !plateFacesPresent(chosen)) return PLATE_FACE_FALLBACK[chosen] || "images/corridor_variant_3.jpg";
  return (coverNudityInPictures() && CLOTHED_INSTEAD[chosen]) || chosen;
}

// SUN-FEWER-TAPS-01, SUN-SIX-SCENES-OUT-01: screens whose second one is folded away show its picture on every other run, so that it is still seen.
const SHARED_PLATES = { observation_nightshift: "observation_nightshift_leave", aftermath_seal: "aftermath_seal_order", empty_berths: "berths_manifest", act3_lethal_mira_board: "act3_lethal_mira_reserve" };

function resolveSceneImageUngated(id, scene) {
  // SUN-UNUSED-ART-SCENES-01: Amara at the far end with the list. Three runs in six; the two pictures that were here before have the other three.
  if (id === "empty_berths" && toldAgain() === toldThird() && isAlive("amara") && !state.flags.manifest) return "images/amara_berths_list.jpg";
  if (Object.prototype.hasOwnProperty.call(SHARED_PLATES, id) && eventOrderDrawn("act1") && !toldAgain()) id = SHARED_PLATES[id];
  const map = sceneImages;
  // SUN-V035-PLAYTEST-ART-AUDIT-01: pixel-verified event-fit aliases.
  // PRE: existing scene admission / saved-scene render, unchanged.
  // WRITES: none (including no scene, choice, memory, relationship or RNG writes).
  // DEATH: no new exposure; silence/vent depict their existing committed losses.
  // APPEARANCE: every new named portrait is live-guarded, even on saved renders.
  // IMAGE: exact existing bytes; declarations and before/after evidence in ART_REQUESTS.
  // These explicit repairs precede historical scene/map defaults; all other IDs
  // still use the existing guards below. No story object or save format changes.
  const eventArt = {
    silence: "images/covered_body.jpg",
    offshift_lena: "images/lena_folders.jpg", // SUN-PICKED-PICTURES-01
    breath_blacksleep: "images/medbay_dim.jpg",
    // SUN-DIET-MEMORY-FOLD-01: ship_memory_payoff is retired (its text opens final_choice, which keeps
    // images/final_choice.jpg); the corridor_pressure_4 alias went with it.
    patch_fails: "images/power_stress_2.jpg",
    // SUN-CREW-ARCS-01: the ring takes the heat; the people-free hot corridor fits it, a portrait did not.
    custody_possession: "images/custody_onset.jpg",
    prom_deck4: "images/corridor_pressure_3.jpg"
  };
  if (Object.prototype.hasOwnProperty.call(eventArt, id)) return eventArt[id];
  if (id === "vent" || (["aftermath", "crisis", "priority_repairs"].includes(id) && state.flags.crisis === "vent")) {
    return "images/aftermath.jpg";
  }
  // Stay at the window through Lena's invitation. A stale visit must never show her after death.
  if (id === "romance_lena_1") {
    return isAlive("lena") ? map[id] : "images/observation_bridge_alt_2.jpg";
  }
  if (["prom_deck4_keep", "prom_deck4_break"].includes(id)) {
    return isAlive("elias") ? "images/elias.jpg" : "images/corridor_pressure_3.jpg";
  }
  // HITL wire (MEASURE_LIVE_VS_HITL_88 + OWNER): living order uses staged event_id plate;
  // sealant shows the door itself (SUN-GPT-PICTURES-10). Dead fallback unchanged.
  if (id === "act3_lethal_elias_order") {
    if (eliasInside()) return "images/corridor_pressure_3.jpg"; // SUN-TWO-ALARMS-01: he is on the far side of the door
    return isAlive("elias") ? "images/act3_lethal_elias_order.jpg" : "images/corridor_pressure_3.jpg";
  }
  if (id === "act3_lethal_elias_sealant") {
    return isAlive("elias") ? "images/sealed_door.jpg" : "images/corridor_pressure_3.jpg";
  }
  if (id === "pregnancy_check") {
    return isAlive("lena") ? "images/lena.jpg" : "images/corridor_pressure_3.jpg";
  }
  // SUN-CREW-ARCS-01: her hour is lit by the lamp at amber, as her own off-shift plate is.
  if (id === "offshift_sela") return isAlive("sela") ? "images/offshift_sela_lamp.jpg" : "images/corridor_pressure_3.jpg";
  if (id === "filters_stencil") {
    return isAlive("sela") ? "images/sela.jpg" : "images/corridor_pressure_3.jpg";
  }
  // HITL wire (MEASURE_LIVE_VS_HITL_88 + OWNER): living Elias tether uses staged event_id plate;
  // SUN-ART-REVIEW-01: Mira and Sela have their own plates too. Dead fallback unchanged.
  if (id === "act2_tether_hand_elias") {
    return isAlive("elias") ? "images/act2_tether_hand_elias.jpg" : "images/corridor_pressure_3.jpg";
  }
  if (["act2_tether_hand_mira", "act2_tether_hand_sela"].includes(id)) {
    return isAlive(id.slice("act2_tether_hand_".length)) ? "images/" + id + ".jpg" : "images/corridor_pressure_3.jpg";
  }
  // Hard-catch sibling plate (Canon PASS); intact dock plate still HOLD — default map stays bulkhead.
  if (id === "act2_tether_dock" && state.flags && state.flags.trays_dead) {
    return "images/tether_dock_ruined.jpg";
  }
  // Preserve the previously repaired live yellow-mark plate, but not a dead artist.
  if (id === "arc_living_2" && !isAlive("sela")) return "images/corridor_pressure_3.jpg";

  // Remaining death-aware + unrecovered-aware historical group plates.
  // isAlive already treats !recovered.tomas/jiro as not alive (0.22+).
  // Fallbacks use literal paths — map keys are scene ids, not generic location names.
  // Scene-level image: is honored only after guards fall through (0.24.2).

  // The Off-Shift portrait asserts Vess is present, including on saved renders.
  if (id === "offshift_vess" && !isAlive("vess")) return "images/corridor_variant_2.jpg";

  // Crisis / priority_repairs: Amara + Jiro + Mira faces. Fallback when any missing.
  if (id === "crisis" || id === "priority_repairs" || id === "aftermath") {
    if (state.flags.crisis === "vent" && map.vent) return map.vent;
    // SUN-GPT-PICTURES-11: after the cut, the hour is Lena's, at the window. Without her, the hole again.
    if (id === "aftermath" && ["cut", "lent"].includes(state.flags.crisis) && isAlive("lena")) return "images/aftermath_lena.jpg";
    if (["cut", "lent"].includes(state.flags.crisis) && map.cut_out) return map.cut_out; // lent: the same hole, cut from the other side (SUN-OTHER-SIDE-01)
    // SUN-PLATE-FACES-AUDIT-01: the kneeling welder in crisis.jpg reads as Mira (Muse a-m audit).
    // SUN-NEW-PICTURES-01: the crisis has its own plate, Mira at the panel by the bent bulkhead and one hand at the glass.
    if (id === "crisis" && isAlive("mira")) return "images/mira_warped_hatch.jpg";
    // SUN-ART-REVIEW-01: the repairs show the two people who do them, Mira and Amara; Jiro is never aboard yet.
    // SUN-UNUSED-ART-SCENES-01: and Elias, who comes to look at it.
    if (id === "priority_repairs" && ["mira", "amara", "elias"].every(isAlive)) return "images/repairs_three.jpg";
    if (id === "priority_repairs" && isAlive("mira") && isAlive("amara")) return "images/priority_repairs.jpg";
    // SUN-ART-RULINGS-01 (ruled 2026-11-25): Sela is not in the plate, so her death no longer hides it.
    if (!isAlive("amara") || !isAlive("jiro") || !isAlive("mira")) {
      return "images/corridor_variant_2.jpg";
    }
  }

  // SUN-ART-REVIEW-01: competence_watch left this list. Its plate shows Mira, Lena, Amara and Sela, not Jiro,
  // and the face gate swaps in the people-free bridge when one of them is gone (PLATE_FACE_FALLBACK).
  // SUN-HIDDEN-PLATES-01: act3_reckoning_pattern left this guard. Its plate shows Tomas, Lena, Mira and
  // Sela, not Jiro, who is never aboard yet at that scene, so the plate never rendered.
  // Cascade / briefing plates that carried unrecovered faces.
  if (id === "arc_future_3" || id === "act3_reckoning_briefing") {
    if (!isAlive("jiro") || !isAlive("tomas")) {
      return (id === "arc_future_3")
        ? (map.power_crisis || "images/power_crisis.jpg")
        : "images/observation_bridge_alt_2.jpg"; // SUN-PLATE-FACES-07: people-free, no baked HUD text
    }
  }

  // Living-arc conflict plate: the bytes show Tomas and Elias (PLATE_FACES); the scene-level guard
  // below keeps its historical Tomas/Mira/Amara roster.
  if (id === "arc_living_3") {
    if ((livingQuarrel() || {}).cage) return "images/parts_cage.jpg"; // SUN-PICKED-PICTURES-03
    if (!isAlive("tomas") || !isAlive("mira") || !isAlive("amara")) {
      return "images/corridor_variant_2.jpg";
    }
  }

  // Elias's private Mira-loss plate requires the same living/death predicate
  // as the scene. Saved invalid state must never render a dead speaker's face.
  if (id === "pair_shield_cold") {
    if (!isAlive("elias") || isAlive("mira") || !miraDiedByCommanderCall()) {
      return "images/corridor_variant_2.jpg";
    }
  }

  // Group / observation_crew family — never show while Tomas or Jiro unrecovered
  // SUN-PLATE-FACES-07: observation.jpg shows Tomas and Elias plus baked crew text, so the guard now
  // uses the people-free ART-R2 observation wreck.
  // SUN-HIDDEN-PLATES-01: lead_together (Elias, Amara) and act2_tether_truth (Tomas, Sela, Mira, Amara,
  // Elias) left this guard. Their own approved plates do not show whoever is not aboard yet; the face
  // gate still swaps in this same wreck when anyone they do show is gone.
  // SUN-NEW-PICTURES-01: status left this guard too. Its plate shows nobody but Rourke, under a sheet.
  // SUN-ART-REVIEW-01: it shows everyone who is there for it, so the face gate holds it as well.
  if (id === "status" && isAlive("rourke")) return "images/art_r2_observation_wreck.jpg";
  if (id === "arc_fork" || id === "reckon_truth" || id === "observation_crew") {
    if (!isAlive("tomas") || !isAlive("jiro")) {
      return "images/art_r2_observation_wreck.jpg";
    }
  }

  // Faction / debt / group plates: substitute whenever ANY of the eight named crew is not alive (0.25 Edit H).
  // Enumerated against live sceneImages map at implementation. When any of the eight is gone,
  // faction_split_alt falls back to the empty corridor_variant_3.jpg;
  // reckon_summary falls back to the people-free art_r2_observation_wreck.jpg (SUN-PLATE-FACES-07).
  // SUN-NEW-PICTURES-01: debt_notice left this guard; its own plate is an empty table.
  // SUN-ART-REVIEW-01: faction_split left it as well: two shapes at two ends of a corridor, nobody in particular.
  // SUN-GROK-REDOS-03: so did reckon_public, for a table with nobody at it.
  if (id === "faction_split_alt" || id === "reckon_summary") {
    const anyMissing = LIVING_CREW_KEYS.some(k => !isAlive(k));
    if (anyMissing) {
      if (id === "faction_split_alt") {
        return "images/corridor_variant_3.jpg";
      }
      return "images/art_r2_observation_wreck.jpg";
    }
  }

  if (id === "crew_walk") {
    // absence felt — prefer corridor / empty capacity plates when depleted
    if (state.survivors <= 5) return "images/corridor_variant_2.jpg";
  }

  // SUN-GPT-PICTURES-05: corridor_variant.jpg shows open cabin doors and nobody now, so no scene has to
  // wait for Amara and Jiro (SUN-CORRIDOR-SCENES-04). The vent keeps the long corridor.
  if (id === "prom_vent_break") return "images/corridor_variant_3.jpg";

  // The same absent-participant view must not retain an intimate portrait.
  // Earlier audited neutral aliases remain authoritative; this only covers
  // the remaining conversation defaults, using existing in-tree empty art.
  if (!livingCastPresent(id) || (livingCastImageOnly[id] && !livingCastImageOnly[id].every(isAlive))) {
    return "images/corridor_variant_2.jpg";
  }

  // After all id-keyed guards: honor explicit scene.image, then map. SUN-PLATE-FACES-05: a
  // shared plate that shows named crew renders only while all of them are alive and aboard.
  // SUN-HITL-SHADOW-02: owner-approved HITL event plates (SUN_ART_HITL_APPROVED_ANALYSIS.md, verdict
  // APPROVE = replace LIVE) were wired as sceneImages[id] = images/<id>.jpg but each scene's own older
  // image took precedence, so they never rendered. These ids prefer their event plate.
  if (HITL_EVENT_PLATE_IDS.has(id) && map[id] === "images/" + id + ".jpg") return map[id];
  // The face gate (and its per-setting fallback) is applied once, in resolveSceneImage.
  return (scene && scene.image) || map[id] || null;
}

// SUN-PLATE-FACES-05: named crew visible in shared (non-portrait) plates, checked by eye
// against images/bodysuit_*.jpg. The fallback corridor_variant_3.jpg is an empty corridor distinct
// from the act3_spine_next hub plate (corridor_variant_2.jpg), so hub -> warmth never repeats.
const PLATE_FACES = {
  // SUN-ONE-MORE-01: child_coming, whoever it is.
  "images/pregnancy_lena.jpg": ["lena"], "images/pregnancy_mira.jpg": ["mira"], "images/pregnancy_amara.jpg": ["amara"],
  "images/pregnancy_sela.jpg": ["sela"], "images/pregnancy_vess.jpg": ["vess"],
  "images/corridor.jpg": ["vess"],
  "images/observation_bridge_alt.jpg": ["amara", "elias"],
  "images/crisis.jpg": ["amara", "jiro", "mira"], // SUN-ART-RULINGS-01: no Sela in the bytes
  "images/empty_berths.jpg": ["amara"],
  // SUN-PLATE-FACES-06: from the owner HITL approval record (SUN_ART_HITL_APPROVED_ANALYSIS.md,
  // 2026-09-27), each confirmed by eye against images/bodysuit_*.jpg. medbay_dim shows Lena in
  // the lab coat as well as Jiro on the cot (the record names only Jiro).
  "images/corridor_pressure_1.jpg": ["tomas"],
  "images/corridor_pressure_2.jpg": ["tomas"],
  "images/medbay_dim.jpg": ["lena", "jiro"],
  "images/cut_out.jpg": ["amara", "sela"],
  "images/vault_reveal.jpg": ["sela"],
  // SUN-HITL-SHADOW-02: rosters checked by eye against the official portraits (2026-11-05). Uncertain
  // calls list the likelier crew member so the gate errs toward the empty fallback.
  "images/records_changeorders.jpg": ["mira"],
  "images/records_changeorders_after.jpg": ["mira"],
  "images/act2_tether_vent.jpg": ["mira", "amara"],
  "images/act2_tether_dock.jpg": ["tomas"],
  "images/act2_tether_truth.jpg": ["tomas", "sela", "mira", "amara", "elias"],
  "images/act2_tether_lie.jpg": ["tomas"],
  "images/act3_reckoning_heading.jpg": ["mira", "tomas", "elias"],
  "images/act3_reckoning_burn_stale.jpg": ["mira"],
  "images/act3_reckoning_burn_verified.jpg": ["mira", "tomas"],
  "images/act3_reckoning_delay.jpg": ["mira", "amara", "tomas"],
  "images/act3_reckoning_cut.jpg": ["jiro"],
  "images/act3_reckoning_briefing.jpg": ["lena", "jiro", "sela"],
  "images/observation_nightshift.jpg": ["jiro"],
  "images/observation_nightshift_ask.jpg": ["jiro"],
  "images/observation_nightshift_leave.jpg": ["jiro"],
  "images/vess_signal.jpg": ["mira", "elias"],
  "images/vess_cost.jpg": ["mira", "elias"],
  "images/vess_transmission.jpg": ["vess"],
  "images/act3_lethal_mira_board.jpg": ["mira"],
  "images/act3_lethal_mira_reserve.jpg": ["mira"],
  "images/aftermath_seal.jpg": ["elias"],
  "images/aftermath_seal_order.jpg": ["elias"],
  "images/aftermath_seal_holds.jpg": ["elias"],
  "images/sun_payoff.jpg": ["sela"],
  "images/pair_grudge_settle.jpg": ["tomas", "jiro"],
  "images/custody_shared.jpg": ["sela"],
  // SUN-HITL-LATE-SIX-01: the six approved Grok Imagine cards recovered from the $ Art chat
  // (XCckB, CzOb5, wT0pe, SJDX2, 8flOC, njQ5P), each checked against the official portraits.
  "images/shower_mira.jpg": ["mira"],
  "images/shower_amara.jpg": ["amara"], "images/shower_vess.jpg": ["vess"], // SUN-REBUILD-SHIP-01
  "images/rear_mira.jpg": ["mira"],
  "images/rear_amara.jpg": ["amara"],
  "images/rear_sela.jpg": ["sela"],
  "images/priority_ration.jpg": ["elias", "lena", "mira", "amara", "sela"],
  "images/berths_manifest.jpg": ["amara"],
  // SUN-PLATE-FACES-07 (Muse art audit at 52ecdd8, E.1/E.2/E.6): rosters read from the bytes against
  // the official portraits. observation.jpg and vess_boarding.jpg change the render; the rest are
  // defensive (their scenes are already guarded upstream).
  "images/observation.jpg": ["elias", "tomas"],
  "images/vess_boarding.jpg": ["vess"], // SUN-GPT-PICTURES-08: Vess comes aboard alone
  "images/act3_reckoning_pattern.jpg": ["tomas", "lena", "mira", "sela"],
  "images/arc_future_3.jpg": ["mira", "jiro"],
  "images/power_crisis.jpg": ["mira"],
  "images/arc_living_3.jpg": ["tomas", "elias"],
  "images/lead_together.jpg": ["elias", "amara"], "images/lead_supper.jpg": ["elias", "amara"],
  "images/vault_sacrifice.jpg": ["mira", "elias"],
  "images/ship_interrupt_resolve.jpg": ["mira"],
  // SUN-PLATE-FACES-AUDIT-01 (Muse audits a-m and n-z): rosters read from the bytes against the
  // official portraits. tether_dock_ruined.jpg (Tomas holding a tray) is returned for act2_tether_dock
  // when the trays died; the rest are defensive (their scenes are guarded upstream or never show
  // them). mira_thermal_cut.jpg is byte-identical to custody_severed.jpg, so both names are mapped.
  "images/tether_dock_ruined.jpg": ["tomas"],
  "images/cascade_records.jpg": ["mira", "jiro"],
  "images/custody_severed.jpg": ["mira"],
  "images/mira_thermal_cut.jpg": ["mira"],
  "images/medical_bay.jpg": ["lena", "elias", "rourke"],
  "images/lena.jpg": ["lena"],
  // SUN-CREW-ARCS-01: three plates locked on 2026-08-25, first shown now.
  "images/offshift_lena.jpg": ["lena"],
  "images/offshift_sela.jpg": ["sela"],
  "images/offshift_amara.jpg": ["amara"],
  // SUN-SPINE-PLATES-01: plates locked on 2026-08-25 (and Vess's two signal plates), first shown now.
  "images/offshift_elias.jpg": ["elias"],
  "images/bond_elias_close.jpg": ["elias"],
  "images/quiet_tomas_2.jpg": ["tomas"],
  // SUN-JIRO-PICTURES-01: bond_jiro_close, work_jiro_nav and offshift_jiro show another man, so no scene uses them.
  "images/bond_jiro.jpg": ["jiro"],
  "images/vess_signal_2.jpg": ["vess"],
  "images/vess_signal_3.jpg": ["vess"],
  // SUN-MEDBAY-EMPTY-01 (story call 8, 2026-12-22): the man in both plates reads as Elias (short dark
  // hair, stubble, build, against images/elias.jpg). Neither may show once he is dead.
  // SUN-GPT-PICTURES-04: Jiro brings the news, so it is Jiro and his tablet. Without him it is the empty corridor.
  "images/transmission.jpg": ["jiro"],
  "images/bulkhead.jpg": ["elias"],
  // SUN-NEW-PICTURES-01: the pictures approved on 2026-12-26 that show somebody, checked against the portraits.
  "images/elias_waiting_hatch.jpg": ["elias"],
  "images/elias_amara_seal.jpg": ["elias", "amara"],
  "images/sela_reads_names.jpg": ["sela"],
  "images/elias_asks_ship.jpg": ["elias"],
  "images/tomas_medbay_confession.jpg": ["tomas"],
  "images/tomas_vault_bolts.jpg": ["tomas"],
  "images/lena_elias_medbay_lamp.jpg": ["lena", "elias"],
  "images/mira_warped_hatch.jpg": ["mira"],
  "images/sela_vess_circles.jpg": ["sela", "vess"],
  // SUN-ART-REVIEW-01: the pictures picked on 2026-12-28 that show somebody, checked against the portraits.
  // act3_reckoning_pattern, _cut and _burn_stale are new pictures of the same people as before.
  "images/status_roll.jpg": ["elias", "mira", "lena", "amara", "sela"],
  "images/competence_watch.jpg": ["mira", "lena", "amara", "sela"],
  "images/priority_repairs.jpg": ["mira", "amara"],
  "images/tomas_break.jpg": ["tomas"],
  "images/act3_lethal_tomas_cost.jpg": ["tomas"],
  "images/book_slate.jpg": ["jiro"],
  "images/jiro_star_window.jpg": ["jiro"],
  "images/act2_tether_hand_mira.jpg": ["mira"],
  "images/act2_tether_hand_sela.jpg": ["sela"],
  "images/prom_make_lena.jpg": ["lena"],
  "images/prom_make_elias.jpg": ["elias"],
  "images/prom_make_tomas.jpg": ["tomas"],
  "images/prom_direct.jpg": ["mira"],
  "images/prom_direct_keep.jpg": ["mira"],
  "images/prom_direct_break.jpg": ["mira"],
  // SUN-DATE-PICTURES-01: the hours out, checked against the portraits. Lena's shows the back of the Commander's head only.
  "images/date_lena.jpg": ["lena"],
  "images/date_mira.jpg": ["mira"],
  "images/date_amara.jpg": ["amara"],
  "images/date_sela.jpg": ["sela"],
  "images/date_vess.jpg": ["vess"],
  // SUN-NIGHT-PICTURES-01: who is in each comes from the file names and the art notes; Manraj approved the placing. Not looked at again.
  "images/afterglow_vess.jpg": ["vess"],
  "images/rear_vess.jpg": ["vess"],
  "images/lingerie_vess.jpg": ["vess"],
  "images/pursuit_sela.jpg": ["sela"],
  "images/pursuit_mira.jpg": ["mira"],
  "images/night_amara.jpg": ["amara"],
  "images/amara_single_amber.jpg": ["amara"],
  "images/amara_tomas_invitation.jpg": ["amara", "tomas"],
  "images/amara_growing_bay.jpg": ["amara"],
  "images/mira_baths_slow.jpg": ["mira"],
  "images/vess_amara_way_back.jpg": ["vess", "amara"],
  "images/afterglow_amara_lamp.jpg": ["amara"],
  "images/vess_amara_covering.jpg": ["vess", "amara"],
  "images/amara_tomas_afterglow.jpg": ["amara", "tomas"],
  "images/amara_tomas_2.jpg": ["amara", "tomas"],
  "images/amara_tomas_intimate.jpg": ["amara", "tomas"],
  "images/amara_tomas_explicit_2.jpg": ["amara", "tomas"],
  // SUN-UNUSED-ART-SCENES-01: ten good pictures that had never been shown, checked against the portraits. Approved by Manraj 2026-12-28.
  "images/lena_star_bench.jpg": ["lena"],
  "images/lena_star_window.jpg": ["lena"],
  "images/repairs_three.jpg": ["mira", "amara", "elias"],
  "images/mira_arms_folded.jpg": ["mira"],
  "images/elias_sews_jacket.jpg": ["elias"],
  "images/amara_berths_list.jpg": ["amara"],
  "images/tomas_reads_motion.jpg": ["tomas", "mira", "amara", "sela", "elias"],
  "images/reckoning_pattern_three.jpg": ["mira", "tomas", "elias"],
  "images/mira_bunk_lamp.jpg": ["mira"],
  "images/amara_leak.jpg": ["amara"],
  "images/jiro_vault_count.jpg": ["jiro"],
  // SUN-HIS-OWN-STORY-01
  "images/quiet_elias.jpg": ["elias"],
  "images/offshift_tomas_r.jpg": ["tomas"],
  "images/quiet_tomas.jpg": ["tomas"],
  // SUN-SELA-PICTURES-01: made in Studio from her portrait, each approved by Manraj on 2026-12-29. offshift_sela_lamp is
  // offshift_sela with a lantern in place of the corner light; the older file stays for players who have seen it.
  "images/bond_sela.jpg": ["sela"],
  "images/close_sela.jpg": ["sela"],
  "images/quarrel_sela.jpg": ["sela"],
  "images/offshift_sela_lamp.jpg": ["sela"],
  // SUN-OPENING-PICTURES-01: opening_ring shows Rourke from behind only.
  "images/opening_names.jpg": ["amara", "sela"],
  "images/opening_keys.jpg": ["rourke"],
  // SUN-OPENING-PICTURES-02: the two people far behind Elias are nobody in particular.
  "images/opening_count.jpg": ["elias"],
  "images/opening_hands.jpg": ["lena"],
  "images/opening_listen.jpg": ["mira"],
  "images/opening_seeds.jpg": ["tomas"],
  "images/opening_blister.jpg": ["jiro"],
  "images/opening_hatch.jpg": ["lena"], // SUN-OPENING-PICTURES-03
  "images/mend_sela.jpg": ["sela"], "images/evening_sela.jpg": ["sela"], // SUN-GPT-PICTURES-01
  // SUN-GPT-PICTURES-08: each made for its scene, where a borrowed picture showed somebody else or nobody.
  "images/crisis_pump.jpg": ["mira"], "images/vault_opens.jpg": ["mira", "elias"],
  "images/sofa_out.jpg": ["elias", "tomas", "jiro"], "images/locked_in.jpg": ["elias"], "images/half_after.jpg": ["mira", "jiro"],
  // SUN-GPT-PICTURES-09
  "images/slate_found.jpg": ["jiro"], "images/tap_flood.jpg": ["elias", "tomas", "jiro"], "images/tomas_bare_racks.jpg": ["tomas"],
  "images/aftermath_lena.jpg": ["lena"], // SUN-GPT-PICTURES-11
  "images/lena_clock.jpg": ["lena"], "images/amara_drill.jpg": ["amara"], // SUN-GPT-PICTURES-13
  // SUN-PICKED-PICTURES-01: each made for its own scene.
  "images/lander_crowd.jpg": ["jiro"], "images/file_second.jpg": ["elias"], "images/pot_up.jpg": ["tomas"],
  "images/star.jpg": ["jiro"], "images/noodles_jiro.jpg": ["jiro"], "images/half_second.jpg": ["mira", "jiro"],
  "images/coat_measure.jpg": ["elias"], "images/tomas_supper.jpg": ["tomas"], "images/vess_and_mira.jpg": ["vess", "mira"],
  "images/drink_tomas.jpg": ["tomas"], "images/lamp_on.jpg": ["elias"], "images/triage_chart.jpg": ["tomas", "lena"],
  "images/wrestle_elias.jpg": ["elias"], "images/sofa.jpg": ["elias"], "images/pot.jpg": ["tomas"],
  "images/off_duty.jpg": ["elias"], "images/good_night_after.jpg": ["vess"], "images/six_mugs.jpg": ["vess"],
  "images/radio_first.jpg": ["vess"], "images/blue_log.jpg": ["vess"], "images/good_night.jpg": ["vess"],
  "images/blue.jpg": ["vess"], "images/mira_cuts_pipe.jpg": ["mira"], "images/cold_water.jpg": ["mira"],
  "images/tune.jpg": ["mira"], "images/mira_asleep.jpg": ["mira"], "images/kettle_mira.jpg": ["mira"],
  "images/tug_tree.jpg": ["amara"],
  "images/drift_loose.jpg": ["amara"], "images/lena_folders.jpg": ["lena"], "images/lena_last_hour.jpg": ["lena"],
  // SUN-PICKED-PICTURES-02: each made for its own scene.
  "images/words.jpg": ["vess"], "images/sofa_new.jpg": ["tomas", "elias"], "images/jiro_second_chair.jpg": ["jiro"],
  "images/lander.jpg": ["jiro"], "images/book_bet.jpg": ["jiro"], "images/mugs.jpg": ["vess"],
  "images/jar.jpg": ["amara"], "images/refuse_line.jpg": ["tomas", "lena"], "images/confession.jpg": ["tomas", "lena"],
  "images/history_elias.jpg": ["elias"], "images/file_drawer.jpg": ["elias"], "images/refuse_door.jpg": ["lena", "mira"],
  "images/dose_late.jpg": ["lena", "mira"], "images/warmth_laughter.jpg": ["vess", "jiro"], "images/prom_line.jpg": ["lena", "jiro"],
  "images/prom_vent_keep.jpg": ["amara"],
  // SUN-PICKED-PICTURES-03: each made for its own scene.
  "images/arc_future_1.jpg": ["mira", "elias"], "images/parts_cage.jpg": ["mira", "elias"], "images/bond_amara.jpg": ["amara"],
  "images/almost_amara.jpg": ["amara"], "images/phrases_late.jpg": ["amara"], "images/amara_page.jpg": ["amara"],
  "images/amara_tea.jpg": ["amara"], "images/your_voice.jpg": ["amara"], "images/breath_garden.jpg": ["amara"],
  "images/cards_table.jpg": ["amara", "tomas", "elias"],
  // SUN-VESS-WINDOW-01: Vess and the Commander, whose brow shows over her hair. Manraj took it as it is, this picture only (L-095).
  "images/vess_window_night.jpg": ["vess"]
};
// SUN-HITL-SHADOW-02: only plates whose bytes differ from the scene's own image. Byte-identical
// copies under event names stay shadowed so the face gate keeps matching the original filename.
const HITL_EVENT_PLATE_IDS = new Set([
  "records_changeorders", "records_changeorders_after", "act2_tether_vent", "act2_tether_dock",
  "act2_tether_truth", "act2_tether_lie", "act3_reckoning_heading", "act3_reckoning_burn_stale",
  "act3_reckoning_burn_verified", "act3_reckoning_delay", "act3_reckoning_cut", "act3_reckoning_briefing",
  "observation_nightshift", "observation_nightshift_ask", "observation_nightshift_leave", "vess_signal",
  // SUN-DIET-VESS-MERGE-01: vess_cost is retired (merged into vess_signal); its plate stays on disk
  // and in PLATE_FACES, referenced by no scene.
  "vess_transmission", "act3_lethal_mira_board", "act3_lethal_mira_reserve", "aftermath_seal",
  "aftermath_seal_order", "aftermath_seal_holds", "sun_payoff", "ship_interrupt", "pair_grudge_settle",
  "custody_shared",
  // SUN-HITL-LATE-SIX-01: njQ5P is berths_manifest's own plate; empty_berths keeps empty_berths.jpg.
  "berths_manifest"
]);

// SUN-ART-R2-FALLBACKS-01 (Manraj opened ART-R2 for people-free fallbacks, 2026-11-05): a blocked
// plate falls back to an empty plate of its own setting from the held ART-R2 reserve (style-matched
// 2026-08-24; QA'd 2026-11-05: no people, no readable text, 784x1168). Others keep the empty corridor.
const PLATE_FACE_FALLBACK = {
  "images/corridor.jpg": "images/art_r2_empty_berths.jpg",
  "images/empty_berths.jpg": "images/art_r2_empty_berths.jpg",
  "images/observation_bridge_alt.jpg": "images/art_r2_observation_wreck.jpg",
  "images/vault_reveal.jpg": "images/art_r2_vault_racks.jpg",
  "images/observation_nightshift.jpg": "images/art_r2_observation_wreck.jpg",
  "images/observation_nightshift_ask.jpg": "images/art_r2_observation_wreck.jpg",
  "images/observation_nightshift_leave.jpg": "images/art_r2_observation_wreck.jpg",
  "images/custody_shared.jpg": "images/art_r2_observation_wreck.jpg",
  "images/berths_manifest.jpg": "images/art_r2_empty_berths.jpg",
  // SUN-PLATE-FACES-07
  "images/observation.jpg": "images/art_r2_observation_wreck.jpg",
  "images/vess_boarding.jpg": "images/art_r2_empty_berths.jpg",
  // SUN-MEDBAY-EMPTY-01 (Manraj, 2026-12-22): the v0.27.2 treatment bay (medbay_dim.jpg at f667962),
  // empty beds and one faceless distant silhouette. medbay_dim.jpg itself is unchanged.
  "images/medbay_dim.jpg": "images/medbay_dim_empty.jpg",
  "images/prom_make_lena.jpg": "images/medbay_dim_empty.jpg", // SUN-BETTER-PICTURES-01: the same bay without her
  // SUN-HIDDEN-PLATES-01: the same empty plates these scenes showed before their own plates came back.
  "images/lead_together.jpg": "images/art_r2_observation_wreck.jpg",
  "images/act2_tether_truth.jpg": "images/art_r2_observation_wreck.jpg",
  "images/act3_reckoning_pattern.jpg": "images/observation_bridge_alt_2.jpg",
  // SUN-NEW-PICTURES-01: the plates these scenes showed before.
  "images/sela_reads_names.jpg": "images/bridge_briefing_charts.jpg",
  "images/elias_asks_ship.jpg": "images/observation_bridge_alt_2.jpg",
  "images/tomas_medbay_confession.jpg": "images/medbay_dim_empty.jpg",
  "images/tomas_vault_bolts.jpg": "images/vault.jpg",
  // SUN-ART-REVIEW-01: the same moment from outside, and the plates that two scenes showed before.
  "images/act2_tether_vent.jpg": "images/ship_water_vent.jpg",
  "images/act3_reckoning_heading.jpg": "images/correction_burn.jpg",
  "images/status_roll.jpg": "images/roll_outside_medical.jpg",
  "images/competence_watch.jpg": "images/observation_bridge_alt_2.jpg",
  // SUN-GPT-PICTURES-08: an empty place that fits, or the empty picture the scene showed before.
  "images/crisis_pump.jpg": "images/corridor_pressure_3.jpg",
  "images/vault_opens.jpg": "images/art_r2_vault_racks.jpg",
  "images/sofa_out.jpg": "images/corridor_bunks_music.jpg",
  "images/locked_in.jpg": "images/spine_late_night.jpg",
  "images/half_after.jpg": "images/art_r2_observation_wreck.jpg",
  // SUN-GPT-PICTURES-09: the same place with nobody in it.
  "images/slate_found.jpg": "images/galley.jpg",
  "images/book_slate.jpg": "images/observation_bridge_alt_2.jpg",
  "images/act3_reckoning_cut.jpg": "images/corridor_pressure_3.jpg",
  "images/tap_flood.jpg": "images/after_supper_cold.jpg",
  "images/aftermath_lena.jpg": "images/observation_reckon.jpg", // SUN-GPT-PICTURES-11
  "images/lena_clock.jpg": "images/medbay_dim_empty.jpg", "images/amara_drill.jpg": "images/corridor_variant_3.jpg", // SUN-GPT-PICTURES-13
  // SUN-PICKED-PICTURES-01: what the scene showed before, where somebody in the new picture can be missing.
  "images/tug_tree.jpg": "images/hydroponics.jpg",
  "images/triage_chart.jpg": "images/medbay_dim_empty.jpg",
  "images/lena_folders.jpg": "images/medbay_dim_empty.jpg",
  "images/mira_cuts_pipe.jpg": "images/corridor_pressure_3.jpg",
  "images/arc_future_1.jpg": "images/power_stress_2.jpg",
  "images/lead_supper.jpg": "images/art_r2_observation_wreck.jpg"
};
function plateFacesPresent(src) {
  const faces = PLATE_FACES[src];
  return !faces || faces.every(isAlive);
}

// SUN-CREW-CHIP-FIRST-TAP-01: the board opens with Lena's facts painted, a default the player
// did not pick. A chip toggles off only when the player picked it, so the first tap on Lena
// opens her like any other name. UI state for one paint; never saved.
let crewPanelDefaultPaint = false;

// SUN-ART-RULINGS-01 (ruled 2026-11-25): the board used to open on Lena even when she was dead.
// The default is now the first living member in board order (Lena while she lives). A dead
// member's chip and sheet are unchanged: they stay on the board as a memorial.
function crewPanelDefaultKey() {
  return visibleCrewKeys().find(k => crew[k] && isAlive(k)) || null;
}

function toggleCrewPanel() {
  const el = document.getElementById("crew-panel");
  if (!el) return;
  el.classList.toggle("hidden");
  el.classList.toggle("visible");
  const opening = el.classList.contains("visible");
  const toggle = document.getElementById("btn-crew");
  if (toggle) toggle.setAttribute("aria-expanded", opening ? "true" : "false");
  if (opening) {
    crewPanelDefaultPaint = true;
    try { renderCrewPanel(crewPanelDefaultKey()); }
    finally { crewPanelDefaultPaint = false; }
    // Opening Crew must not squeeze the story out of a short phone viewport.
    const wrap = document.getElementById("scene-image-wrap");
    if (wrap && wrap.classList.contains("visible")) {
      wrap.classList.add("minimized");
      window.__ssImagePinned = false;
    }
    if (typeof el.querySelector === "function") {
      const firstChip = el.querySelector(".crew-chip");
      if (firstChip && typeof firstChip.focus === "function") firstChip.focus();
    }
  } else if (toggle && typeof toggle.focus === "function") {
    toggle.focus();
  }
  if (opening) closeStatPanel(); // SUN-TOP-BAR-01
  closeCrewSheet();
}

(function wireCrewDisclosureKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", event => {
    if (!event || event.key !== "Escape") return;
    const panel = document.getElementById("crew-panel");
    if (!panel || !panel.classList.contains("visible")) return;
    panel.classList.add("hidden");
    panel.classList.remove("visible");
    const toggle = document.getElementById("btn-crew");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      if (typeof toggle.focus === "function") toggle.focus();
    }
  });
})();

// SUN-CREW-BOARD-LANDSCAPE-01: on a short landscape phone the board's own scroller is shorter
// than nine names plus the picked member's facts, so Condition, Trust and Romance sat below its
// fold. Scroll only #crew-panel (never #main or the page), with no animation and no focus change,
// and only as far as needed: a detail that already fits leaves scrollTop exactly as it was.
function revealCrewDetail(panel) {
  if (!panel || typeof panel.querySelector !== "function" || typeof panel.getBoundingClientRect !== "function") return;
  const detail = panel.querySelector(".crew-detail");
  if (!detail || typeof detail.getBoundingClientRect !== "function") return;
  const box = panel.getBoundingClientRect();
  const viewTop = box.top + (panel.clientTop || 0);
  const viewBottom = viewTop + (panel.clientHeight || 0);
  const facts = detail.getBoundingClientRect();
  // Measure the facts' full height even if a flex layout ever squeezes their box again.
  const factsBottom = facts.top + Math.max(facts.height, detail.scrollHeight || 0);
  const below = factsBottom - viewBottom;
  if (!(below > 0.5)) return;
  // Never push the detail's own first line above the fold to show its last.
  const room = Math.max(0, facts.top - viewTop);
  panel.scrollTop += Math.ceil(Math.min(below + 4, room));
}

function renderCrewPanel(selectedKey) {
  paintCrewPanel(selectedKey);
  // A name that the player picked opens the full sheet; the default one that the board opens on doesn't.
  if (selectedKey && crew[selectedKey] && !crewPanelDefaultPaint) openCrewSheet(selectedKey);
  else closeCrewSheet();
}

function paintCrewPanel(selectedKey) {
  const el = document.getElementById("crew-panel");
  if (!el || el.classList.contains("hidden")) return;
  // 0.22.0+: Tomas/Jiro/Vess only appear once recovered. 0.25.1: use isRecovered so recovered-then-killed still show as dead chips.
  const order = visibleCrewKeys();
  const fav = favoritism();
  const favored = fav ? fav.favored : null;
  const chip = k => {
    const dead = !isAlive(k);
    const name = crewFirstName(k), said = crewWordFor(k), word = said === opinionWords(k) ? "" : said; // SUN-YOU-AND-THEM-01
    const think = dead ? "" : opinionWords(k), line = crewRowLine(k); // SUN-TOP-BAR-01; what they think of you in words, and no number (SUN-OPINION-WORDS-01)
    const cls = "crew-chip" +
      (dead ? " dead" : "") +
      (!dead && favored === k ? " favored" : "") +
      (selectedKey === k ? (crewPanelDefaultPaint ? " selected by-default" : " selected") : "");
    return `<button type="button" class="${cls}" data-crew="${k}" aria-label="${name} — ${dead ? "Dead" : "Alive"}${word && !dead ? `, ${word}` : ""}${think ? `, ${think}` : ""}${line ? `. ${escapeHtml(line)}` : ""}" aria-pressed="${selectedKey === k ? "true" : "false"}">${dead ? `<b>${name}</b>` : crewCardHtml(k, name, word, think)}</button>`;
  };
  // SUN-CREW-GRID-01: a card for everybody living, as large as their number allows, and the names of the lost in a line under them.
  const listed = order.filter(k => crew[k]), living = listed.filter(k => isAlive(k)), lost = listed.filter(k => !isAlive(k));
  const chips = living.map(chip).join("");

  let detail = "";
  if (selectedKey && order.includes(selectedKey) && crew[selectedKey]) {
    const c = crew[selectedKey];
    const dead = !isAlive(selectedKey);
    const role = c.role && c.role !== "None" ? c.role : "No rank";
    // Owner-requested read-only facts, not affinity, eligibility, or new meters.
    const trust = state.trust && state.trust[selectedKey];
    const trustText = Number.isFinite(trust) ? `${trust}/100` : "Not recorded";
    const romance = [];
    if (state.romance && state.romance[selectedKey]) romance.push("Recorded this run");
    if ((selectedKey === "amara" || selectedKey === "tomas") && state.romance && state.romance.amara_tomas) {
      romance.push("Shared Amara–Tomas encounter recorded");
    }
    const cause = crewConditionNote(selectedKey);
    const condition = (dead ? "Dead" : "Alive") + (cause ? ` — ${cause}` : "");
    const bits = [role];
    // SUN-PHONE-UI-POLISH-01: player words, not internal tags. The ending's own phrase for
    // favoritism is "who you chose to keep close"; raw marks (e.g. "dying_held") stay internal.
    if (!dead && favored === selectedKey) bits.push("kept close");
    // SUN-CREW-MARK-WORDS-01 (decision 35): the marks come back as words (crewMarkWords in state.js),
    // living members only; a member with no worded mark gets no extra line.
    const between = !dead ? crewMarkWords(selectedKey) : "";
    detail = `<div class="crew-detail" role="status"><strong>${escapeHtml(c.name)}</strong> · ${bits.map(escapeHtml).join(" · ")}<br>Condition: ${escapeHtml(condition)}<br>${!dead && opinionWords(selectedKey) ? escapeHtml(opinionSentence(selectedKey)) : `Trust (last recorded): ${escapeHtml(trustText)}`}<br>Romance: ${escapeHtml(romance.join("; ") || (dead ? "None" : "None so far"))}${between ? `<br>Between you: ${escapeHtml(between)}` : ""}</div>`;
  } else {
    detail = `<div class="crew-detail dim" role="status">Tap a name for what they think of you, romance, and condition.</div>`;
  }

  const countLine = `<div class="crew-count" role="status">${living.length} aboard${lost.length ? `, ${lost.length} lost` : ""}</div>`;
  el.innerHTML = `${countLine}<div class="crew-chips crew-by-${living.length % 3}">${chips}</div>${lost.length ? `<div class="crew-lost"><span>Lost</span>${lost.map(chip).join("")}</div>` : ""}${detail}`;
  const pickedKey = crewPanelDefaultPaint ? null : selectedKey;
  // Opening the board paints the first living member by default (#543); that paint must not jump-scroll.
  if (pickedKey && order.includes(pickedKey) && crew[pickedKey]) revealCrewDetail(el);
  el.querySelectorAll(".crew-chip[data-crew]").forEach(btn => {
    btn.onclick = () => {
      const key = btn.getAttribute("data-crew");
      renderCrewPanel(key); // also the name that is still picked: the player has come back to ask something else
      if (typeof el.querySelector === "function") {
        const replacement = el.querySelector(`[data-crew="${key}"]`);
        if (replacement && typeof replacement.focus === "function") replacement.focus();
      }
    };
  });
}

// Autosave after every committed choice (state already mutated)
function makeChoice(choice) {
  // Recheck before any writes: resources may have changed since rendering.
  if (!canAffordEffects(choice.effects)) return;
  const statusBefore = statusPulseSnapshot(), made = choiceMadeFrom(choice), from = state.scene;
  let still = turnStill();
  if (choice.effects) updateStats(choice.effects);
  if (choice.flag && typeof choice.flag === "object") {
    Object.assign(state.flags, choice.flag);
  }
  if (choice.affinity && typeof choice.affinity === "object") {
    Object.keys(choice.affinity).forEach(k => addAffinity(k, choice.affinity[k]));
  }
  if (choice.trust && typeof choice.trust === "object") {
    Object.keys(choice.trust).forEach(k => addTrust(k, choice.trust[k]));
  }
  if (choice.mark && typeof choice.mark === "object") {
    Object.keys(choice.mark).forEach(k => mark(k, choice.mark[k]));
  }
  if (choice.remember) {
    remember(choice.remember);
  }
  if (choice.lean && typeof choice.lean === "object") {
    Object.keys(choice.lean).forEach(side => lean(side, choice.lean[side]));
  }
  // SUN-BACKLOG-RECORD-01 (L-062): the order given closes the screen it was given on.
  backlogRecordOrder(state.scene, choice.text);
  backlogRecordMoves("n", statusBefore, state.scene); // SUN-TOP-BAR-01
  const afterOrder = statusPulseSnapshot();
  pendingChoiceReply = choiceReplyLines(choice.reply);
  wakeRemembersArmed = false; // SUN-SHIP-REMEMBERS-01: gone after the first order
  turnHeld = still || true;
  chapterFrom = from; // SUN-CHAPTERS-01
  try { showScene(choice.next); still = turnHeld.source ? turnHeld : still; } finally { turnHeld = false; } // turnHoldOn may have changed it
  backlogRecordMoves("w", afterOrder, state.scene);
  if (made) made.statsOrdered = afterOrder;
  if (commanderSigning && !commanderWaits()) commanderSigning.made = made; // the form is up: it's told on the screen after it
  else noteChoiceMade(made); // SUN-WHAT-CHANGED-01
  // Changes from the order and from the next scene's entry both show on the bar.
  pulseChangedStatus(statusBefore);
  turnBegins(still); // SUN-THE-TURN-01, src/turn.js
  answerNow = made && !commanderSigning ? { scene: state.scene, made, still } : null; // SUN-ANSWER-AGAIN-01
  // Persist after scene is current so resume lands on the post-choice beat
  preserveCompletedSlotUntilChoice = false;
  persistSave({ silent: true });
  showTutorialAfterOrder(from);
  chapterShow(); // SUN-CHAPTERS-01
}

// iOS Safari: pagehide is the reliable background/close signal; visibilitychange for switch-away
(function wireLifecycleSave() {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  let savedWhileBackgrounded = false;
  const resetBackgroundSave = () => { savedWhileBackgrounded = false; };
  const saveIfPlaying = () => {
    if (!savedWhileBackgrounded && !preserveCompletedSlotUntilChoice) {
      try {
        const game = document.getElementById("game-screen");
        if (game && !game.classList.contains("hidden") && state && state.scene) {
          savedWhileBackgrounded = persistSave({ silent: true }) === true;
        }
      } catch (e) { /* ignore */ }
    }
    suspendPresentationImages();
  };
  const resumePresentation = () => {
    resetBackgroundSave();
    restorePresentationImages();
  };
  window.addEventListener("pagehide", saveIfPlaying);
  window.addEventListener("pageshow", resumePresentation);
  if (typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") saveIfPlaying();
      else resumePresentation();
    });
    document.addEventListener("freeze", saveIfPlaying);
    document.addEventListener("resume", resumePresentation);
  }
})();

// 0.34: scroll minimizes; desktop double-click toggles; one-finger image drags
// forward to #main without consuming phone pinch/zoom gestures.
function toggleSceneArtSize() {
  const wrap = document.getElementById("scene-image-wrap");
  if (!wrap || !wrap.classList.contains("visible")) return false;
  wrap.classList.toggle("minimized");
  window.__ssImagePinned = true;
  return wrap.classList.contains("minimized");
}

(function wireImageCollapseOnScroll() {
  window.__ssImagePinned = false;
  function bind() {
    const main = document.getElementById("main");
    const wrap = document.getElementById("scene-image-wrap");
    if (!main || !wrap) return;
    const MINIMIZE_AT = 36;
    const DRAG_SLOP = 10; // px — below this, treat as tap not drag
    let lastToggleAt = 0;
    let touchMode = false;
    let touchStartY = 0;
    let touchDragging = false;
    let touchHasMultiplePointers = false;

    function toggleImageSize() {
      if (!wrap.classList.contains("visible")) return;
      const now = Date.now();
      // Cooldown: blocks touchend + dblclick double-fire (common on iOS)
      if (now - lastToggleAt < 400) return;
      lastToggleAt = now;
      const willExpand = wrap.classList.contains("minimized");
      wrap.classList.toggle("minimized");
      window.__ssImagePinned = willExpand;
    }

    main.addEventListener("scroll", () => {
      if (!wrap.classList.contains("visible")) return;
      if (window.__ssImagePinned) return;
      if (typeof window.matchMedia === "function" && window.matchMedia("(min-width: 1024px) and (min-height: 501px)").matches) return; // beside the words it takes no room from them
      if (main.scrollTop > MINIMIZE_AT) wrap.classList.add("minimized");
    }, { passive: true });

    // Desktop: wheel on image scrolls #main
    wrap.addEventListener("wheel", (e) => {
      if (!wrap.classList.contains("visible")) return;
      main.scrollTop += e.deltaY;
      e.preventDefault();
    }, { passive: false });

    // Touch: drag on image scrolls #main
    wrap.addEventListener("touchstart", (e) => {
      touchMode = true;
      if (!e.touches || e.touches.length !== 1) {
        touchHasMultiplePointers = true;
        touchDragging = false;
        return;
      }
      touchHasMultiplePointers = false;
      touchStartY = e.touches[0].clientY;
      touchDragging = false;
    }, { passive: true });

    wrap.addEventListener("touchmove", (e) => {
      if (!wrap.classList.contains("visible")) return;
      if (!e.touches || e.touches.length !== 1) {
        touchHasMultiplePointers = true;
        touchDragging = false;
        return;
      }
      if (touchHasMultiplePointers) return;
      const y = e.touches[0].clientY;
      const dy = touchStartY - y;
      if (!touchDragging && Math.abs(dy) < DRAG_SLOP) return;
      touchDragging = true;
      main.scrollTop += dy;
      touchStartY = y;
      e.preventDefault();
    }, { passive: false });

    // Desktop path
    wrap.addEventListener("dblclick", (e) => {
      if (touchMode) return;
      e.preventDefault();
      toggleImageSize();
    });

    // Never consume touchend: browser double-tap/pinch zoom remains available.
    wrap.addEventListener("touchend", (e) => {
      touchMode = true;
      touchDragging = false;
      if (!e.touches || e.touches.length === 0) touchHasMultiplePointers = false;
    }, { passive: true });

    wrap.addEventListener("touchcancel", () => {
      touchDragging = false;
      touchHasMultiplePointers = false;
    }, { passive: true });
  }
  whenPageReady(bind);
})();

// --- end engine.js ---
