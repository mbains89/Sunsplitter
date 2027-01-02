// Sunsplitter — engine-save.js
// Save / resume: the save keys and schema limits, snapshot and apply, save export and import,
// autosave (persistSave), load and resume, the title screen's resume line, the title's Saved runs
// dialog (rows and actions; SUN-SAVED-RUNS-01, with Delete; SUN-DELETE-SLOT-01), and the second-tab
// guard (SUN-SECOND-TAB-GUARD-01).
// Moved out of src/engine.js unchanged (SUN-CLEAN-ENGINE-SAVE-01, L-043). A plain script that
// index.html loads just before engine.js, so everything here exists before engine.js runs.
// Three run variables it uses are declared in engine.js: loadedGameVersion, pendingLegacyResume
// and preserveCompletedSlotUntilChoice.

// ---------- Storage keys (the full inventory) ----------
// Every localStorage key in src/. scripts/sun-playerflow-storage-keys-checks.mjs holds the same
// list and fails if a sunsplitter_ string literal in src/ is missing from it or extra to it.
//
// Save slots. L-052 covers exactly these keys (Manraj 2026-11-25, O-5; SUN-SAVE-SLOTS-CORE-01):
//   slot 1   sunsplitter_save_v3            live snapshot (today's save, unchanged)
//            sunsplitter_save_v3_staging    slot 1 write transaction
//            sunsplitter_save_v3_backup     slot 1 write transaction
//            sunsplitter_save_v2            legacy, read for slot 1 only, retired by a slot 1 new run or import
//   slot 2   sunsplitter_save_v3_slot2, sunsplitter_save_v3_slot2_staging, sunsplitter_save_v3_slot2_backup
//   slot 3   sunsplitter_save_v3_slot3, sunsplitter_save_v3_slot3_staging, sunsplitter_save_v3_slot3_backup
//   pointer  sunsplitter_save_current_v1    1, 2 or 3: the slot Continue resumes. Written by a new run,
//                                           a load and an import; never by autosave. Best effort.
// Every slot holds the same v3 snapshot. No slot number, name or pointer goes inside a snapshot or
// an export, so a file is a run, not a slot.
//
// Text backlog (L-062; SUN-BACKLOG-RECORD-01). One key per slot, beside that slot's save and bound to
// it by savedAt. persistSave removes it before the save transaction and writes it again only after the
// save has verified; clearSave and an import remove it; never in a snapshot or an export. Its code is
// in src/engine-backlog.js.
//   slot 1   sunsplitter_backlog_v1
//   slot 2   sunsplitter_backlog_v1_slot2
//   slot 3   sunsplitter_backlog_v1_slot3
//
// Reader settings and title keys. Not saves: never in a snapshot or an export, never touched by a
// save, a new run, an import or clearSave. One exception, which changes no bytes in a browser that
// saves: after a new run's first save fails, the tone key is written back with the value it holds
// (or "1"), to learn whether the browser refuses every write (SUN-BLOCKED-STORAGE-01).
//   sunsplitter_tone_ack_v1        content notice acknowledged (engine.js)
//   sunsplitter_show_costs_v1      Show costs on choices (engine.js)
//   sunsplitter_cover_nudity_v1    Cover nudity in pictures (engine.js)
//   sunsplitter_text_pace_v1       text pace (engine.js)
//   sunsplitter_text_size_v1       text size (engine.js)
//   sunsplitter_line_spacing_v1    line spacing (engine.js)
//   sunsplitter_reading_font_v1    reading font (engine.js)
//   sunsplitter_dim_read_v1        text read before: dimmed or as new (read-before.js)
//   sunsplitter_sound_v1           sound: on, low or off (audio.js, L-063)
//   sunsplitter_voices_v1          voices: on or off (voices.js, L-090)
//   sunsplitter_tutorial_seen_v1   first-run tutorial seen (engine-opening.js)
//   sunsplitter_opening_seen_v1    the long opening seen or skipped (engine-opening.js)
//   sunsplitter_validate           developer scene validation switch (validate.js)
//
// Private hours and endings to read again (L-054; SUN-READ-AGAIN-01). One key per browser, outside the
// save slots, never in a snapshot or an export; only "Forget this ship" clears it (private-hours.js).
//   sunsplitter_private_hours_v1
//
// Marks of the paragraphs already shown (L-065; SUN-READ-BEFORE-01, read-before.js). One key per browser, never in a snapshot or
// an export. A save that needs the room takes it, and "Forget this ship" clears it.
//   sunsplitter_read_before_v1
//
// Notes written while playing (SUN-PLAY-NOTES-01, play-notes.js), and whether this browser shows their button. One of each per
// browser, only where the notes were switched on. Never in a snapshot or an export, and no game code reads them. A second copy of the
// notes is in IndexedDB (database "sunsplitter-play-notes").
//   sunsplitter_play_notes_v1
//   sunsplitter_play_notes_on_v1
//
// Ship memory (L-054). One key per browser, outside the save slots and never in a snapshot or an
// export. Its name is written only in src/ship-memory.js and src/state.js (the ship memory
// isolation check keeps it out of every other file); the storage-keys check records it too.
// clearSave never removes it; a new run, an import and a Delete (SUN-DELETE-SLOT-01) clear only that
// slot's in-progress trail.
const SAVE_KEY = "sunsplitter_save_v3";
const SAVE_KEY_LEGACY = "sunsplitter_save_v2";
const SAVE_STAGING_KEY = "sunsplitter_save_v3_staging";
const SAVE_BACKUP_KEY = "sunsplitter_save_v3_backup";
const SAVE_SCHEMA_VERSION = 3;
const MIN_IMPORT_SCHEMA_VERSION = 2;
const MAX_IMPORT_BYTES = 1_048_576;

// SUN-SAVE-SLOTS-CORE-01 (L-052, design S-1): three slots. Slot 1 is today's save on today's keys,
// byte for byte, so an older build still sees it and nothing moves on upgrade. Slots 2 and 3 use
// their own keys and have no legacy fallback, so a write to one slot never touches another.
const SAVE_SLOT_COUNT = 3;
const SAVE_POINTER_KEY = "sunsplitter_save_current_v1";
const SAVE_SLOT_KEYS = Object.freeze({
  1: Object.freeze({ live: SAVE_KEY, staging: SAVE_STAGING_KEY, backup: SAVE_BACKUP_KEY, legacy: SAVE_KEY_LEGACY }),
  2: Object.freeze({
    live: "sunsplitter_save_v3_slot2",
    staging: "sunsplitter_save_v3_slot2_staging",
    backup: "sunsplitter_save_v3_slot2_backup",
    legacy: null
  }),
  3: Object.freeze({
    live: "sunsplitter_save_v3_slot3",
    staging: "sunsplitter_save_v3_slot3_staging",
    backup: "sunsplitter_save_v3_slot3_backup",
    legacy: null
  })
});
// The slot this tab plays and saves. Set by a new run (its target slot) and by a Continue or Load
// that succeeds (the slot loaded; a failed one leaves it as it was); an import does not change it.
// Never stored except through the pointer.
let activeSaveSlot = 1;

// SUN-SECOND-TAB-GUARD-01 (L-052, design S-5): two tabs of the game share one localStorage, so
// without this a tab's autosave could write over a newer run another tab saved in the same slot.
// For each slot this tab remembers the save it last wrote or loaded there (saveSlotSeen, in memory
// only: no storage key). When the slot later holds a different run, another tab saved it: the slot is
// marked taken (saveSlotTaken), this tab stops writing it and says so, and nothing is deleted.
// A Load or Continue of the slot, or a new run the player starts in it, gives this tab the slot back.
// SUN-DELETE-SLOT-01: a slot another tab deleted while this tab played it is taken too ("deleted"):
// autosave leaves it empty, and only the player's own Save (in the Menu) writes the run back there.
const saveSlotSeen = {};
const saveSlotTaken = {};

function isSaveSlot(n) {
  return Number.isInteger(n) && n >= 1 && n <= SAVE_SLOT_COUNT;
}
// 1-3 or "1"-"3" name that slot; any other value names no slot (null).
function parseSaveSlot(n) {
  const slot = typeof n === "string" && /^[0-9]$/.test(n) ? Number(n) : n;
  return isSaveSlot(slot) ? slot : null;
}
// An optional slot argument. Left out, or an event object from a handler: the active slot.
// Anything else must name a slot; a value that names none (4, "x", 0, null) gives null, and every
// save function then fails closed without touching any slot.
function saveSlotArg(slot) {
  const isEvent = slot !== null && typeof slot === "object" && typeof slot.type === "string";
  return parseSaveSlot(slot === undefined || isEvent ? activeSaveSlot : slot);
}
// The slot's keys, or null for a value that names no slot.
function saveSlotKeys(n) {
  const slot = parseSaveSlot(n);
  return slot ? SAVE_SLOT_KEYS[slot] : null;
}
// Every key one slot owns, in the import transaction's order (slot 1 includes legacy v2).
function saveSlotStorageKeys(slot) {
  const keys = saveSlotKeys(slot);
  return keys ? [keys.live, keys.legacy, keys.staging, keys.backup].filter(Boolean) : [];
}

function readCurrentSlotPointer() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_POINTER_KEY); } catch (e) { return null; }
  return raw === "1" || raw === "2" || raw === "3" ? Number(raw) : null;
}
// Best effort: a failed pointer write never fails a save; continueSlot() then picks by savedAt.
function writeCurrentSlotPointer(n) {
  if (!isSaveSlot(n)) return false;
  try {
    const value = String(n);
    if (localStorage.getItem(SAVE_POINTER_KEY) !== value) localStorage.setItem(SAVE_POINTER_KEY, value);
    return localStorage.getItem(SAVE_POINTER_KEY) === value;
  } catch (e) {
    return false;
  }
}

function savedAtOfSlot(slot) {
  try {
    const data = JSON.parse(readRawSave(slot));
    return data && typeof data.savedAt === "number" && Number.isFinite(data.savedAt) ? data.savedAt : 0;
  } catch (e) {
    return 0;
  }
}

// The slot Continue resumes: the pointer's slot if it is readable; else the readable slot saved
// most recently (ties go to the lowest number); else null, and there is no Continue. With no
// pointer and only slot 1 readable this is slot 1, so "slot 1 is the current save" holds on
// upgrade without writing anything.
function continueSlot() {
  const pointer = readCurrentSlotPointer();
  if (pointer && hasSave(pointer)) return pointer;
  let best = null;
  let bestSavedAt = -Infinity;
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    if (!hasSave(slot)) continue;
    const savedAt = savedAtOfSlot(slot);
    if (savedAt > bestSavedAt) {
      best = slot;
      bestSavedAt = savedAt;
    }
  }
  return best;
}

// ---------- Save / Resume (v0.19) ----------
// One run per slot (L-052). Survives refresh, background, tab close on iOS Safari via localStorage.
// Schema versioned. Never wipe an existing save on failed write/parse.

function snapshotState() {
  // Explicit allowlist — full run state 0.17.1+ relies on
  const snap = {
    v: SAVE_SCHEMA_VERSION,
    gameVersion: loadedGameVersion,
    savedAt: Date.now(),
    sceneEntered: true,
    survivors: state.survivors,
    integrity: state.integrity,
    cohesion: state.cohesion,
    supplies: state.supplies,
    embryos: state.embryos,
    flags: Object.assign({}, state.flags),
    dead: (state.dead || []).slice(),
    deathCause: Object.assign({}, state.deathCause || {}),
    scene: state.scene,
    affinity: Object.assign({}, state.affinity),
    trust: Object.assign({}, state.trust),
    romance: Object.assign({}, state.romance || {}),
    pursuit: Object.assign({}, state.pursuit || {}),
    favors: Object.assign({}, state.favors || {}),
    past_known_by: Object.assign({}, state.past_known_by || {}),
    dying: (state.dying && typeof state.dying === "object") ? Object.assign({}, state.dying) : {},
    past_known: !!state.past_known,
    marks: Object.assign({}, state.marks || {}),
    memories: (state.memories || []).slice(),
    ideology: Object.assign({ future: 0, living: 0 }, state.ideology || {}),
    // 0.22.0 groundwork
    recovered: Object.assign({ tomas: false, jiro: false, vess: false }, state.recovered || {}),
    promises: Object.assign({}, state.promises || {}),
    crisisPath: state.crisisPath != null ? state.crisisPath : null
  };
  if (typeof state.commanderCallsign === "string" && state.commanderCallsign) snap.commanderCallsign = state.commanderCallsign;
  if (typeof state.commanderSeal === "string" && state.commanderSeal) snap.commanderSeal = state.commanderSeal;
  if (typeof state.commanderOath === "string" && state.commanderOath) snap.commanderOath = state.commanderOath;
  return snap;
}

// SUN-DIET-REPLY-FOLD-01 (L-057): one-line answer screens folded into the previous choice's reply
// and retired from the registry. Autosave lands on every screen, so a save can be parked on one;
// it resumes at that screen's only exit, entered fresh, exactly as if its Continue had been
// pressed. None of them wrote anything on entry that a save parked there does not already hold.
const RETIRED_SCENE_EXITS = {
  hold_bolts_again: "act3_spine_next",
  hold_bolts_silent: "act3_spine_next",
  breath_word_given: "breath_hub",
  breath_word_refused: "breath_hub",
  arc_living_sela_answer: "arc_living_3",
  filters_stencil_luck: "offshift_sela",
  filters_stencil_silent: "offshift_sela",
  act3_lethal_tomas_stores: "act3_lethal_elias_order",
  act3_lethal_tomas_structure: "act3_lethal_elias_order",
  act3_lethal_elias_brace: "act3_lethal_mira_board",
  act3_lethal_mira_collar: () => state.romance && state.romance.mira ? "mira_root_cause" : "faction_split",
  // SUN-DIET-MEMORY-FOLD-01 (D11 Deep step 1, C04): the memory pass-through's text now opens
  // final_choice on first arrival; a save parked on it has no patch flag yet, so the resumed
  // final_choice prints the same debts the parked screen showed, then the final orders.
  ship_memory_payoff: "final_choice",
  // SUN-DIET-VESS-MERGE-01: the cost screen is merged into the signal screen, which now carries its
  // docking choices and its entry writes (idempotent: flags re-set, memories deduped by remember()).
  // A save parked on vess_cost resumes on the merged screen with the same two choices it had.
  vess_cost: "vess_signal",
  // SUN-OPEN-PATHS-01: the four pair arguments' answers. Their memory was written on entry, so a parked save has it.
  pair_triage_after: "act3_reckoning_pattern",
  pair_seal_after: "act3_spine_next",
  pair_burn_after: "act3_spine_next",
  pair_fix_after: "act3_spine_next",
  // SUN-SIX-SCENES-OUT-01: six weak screens that Manraj had taken out.
  custody_onset: "prom_price",
  reckon_memory: "sun_payoff",
  act3_lethal_mira_reserve: () => miraAfter(),
  wakeup_more: "wakeup_box",
  wakeup_last: "wakeup_box",
  lost_second: "lost_third"
};
const SCENES_EVER = [...Object.keys(scenes), ...Object.keys(RETIRED_SCENE_EXITS)]; // SUN-GEMINI-FULL-02: a save may still name one that has gone
function retiredSceneExit(id) {
  if (!Object.prototype.hasOwnProperty.call(RETIRED_SCENE_EXITS, id)) return null;
  const exit = RETIRED_SCENE_EXITS[id];
  return typeof exit === "function" ? exit() : exit;
}

// SUN-SAVE-VERSION-GUARD-01: a snapshot whose format version (v) is newer than SAVE_SCHEMA_VERSION
// was written by a newer build and may carry fields this build misreads. This build cannot read it:
// it is never loaded and never stood in for by older bytes, so it is kept as it is, shown as
// unreadable and offered for download, like any unreadable slot. A missing or older v reads as before.
function snapshotFormatIsNewer(data) {
  return data !== null && typeof data === "object" && typeof data.v === "number" && data.v > SAVE_SCHEMA_VERSION;
}
function rawSnapshotFormatIsNewer(raw) {
  if (typeof raw !== "string") return false;
  try {
    return snapshotFormatIsNewer(JSON.parse(raw));
  } catch (e) {
    return false;
  }
}

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
function validSnapshotShape(data) {
  if (!isRecord(data)) return false;
  if (snapshotFormatIsNewer(data)) return false;

  const sceneId = typeof data.scene === "string" && data.scene ? data.scene : "";
  if (!sceneId || !(Object.prototype.hasOwnProperty.call(scenes, sceneId) ||
      Object.prototype.hasOwnProperty.call(RETIRED_SCENE_EXITS, sceneId))) return false;

  for (const key of ["survivors", "integrity", "cohesion", "supplies", "embryos"]) {
    const value = data[key];
    const cap = STAT_CAPS[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value < cap.min || value > cap.max) return false;
  }

  for (const key of ["flags", "deathCause", "affinity", "trust", "romance", "pursuit", "favors", "past_known_by", "marks", "ideology", "recovered", "promises"]) {
    if (data[key] != null && !isRecord(data[key])) return false;
  }
  for (const key of ["dead", "memories"]) {
    if (data[key] != null && !Array.isArray(data[key])) return false;
  }
  if (data.dying != null && typeof data.dying !== "string" && !isRecord(data.dying)) return false;
  if (data.past_known != null && typeof data.past_known !== "boolean") return false;
  if (data.crisisPath != null && typeof data.crisisPath !== "string") return false;
  for (const key of ["commanderCallsign", "commanderSeal", "commanderOath"]) {
    if (data[key] != null && (typeof data[key] !== "string" || data[key].length > 128)) return false;
  }
  if (data.gameVersion != null && typeof data.gameVersion !== "string") return false;
  if (data.savedAt != null && (typeof data.savedAt !== "number" || !Number.isFinite(data.savedAt))) return false;
  if (data.sceneEntered != null && typeof data.sceneEntered !== "boolean") return false;
  return true;
}

function applySnapshot(data) {
  if (!validSnapshotShape(data)) return false;
  turnPages = null; // the screen that is still up is another run's: it isn't laid out again for this one (SUN-FEATURE-SEAMS-01, src/turn.js)
  turnLost = 0; // and so is the number that waited for its words
  journalNow = journalSeen = null; // the journal, too: what was old in that run isn't new in this one (src/journal.js)
  leftInOpening = null;
  const sceneId = data.scene;
  if (typeof data.gameVersion === "string") loadedGameVersion = data.gameVersion;
  else loadedGameVersion = VERSION;
  // Resources
  state.survivors = typeof data.survivors === "number" ? data.survivors : state.survivors;
  state.integrity = typeof data.integrity === "number" ? data.integrity : state.integrity;
  state.cohesion = typeof data.cohesion === "number" ? data.cohesion : state.cohesion;
  state.supplies = typeof data.supplies === "number" ? data.supplies : state.supplies;
  state.embryos = typeof data.embryos === "number" ? data.embryos : state.embryos;
  // Causality-critical
  state.flags = Object.assign({}, data.flags || {});
  // L-027: retire the unused Vess course consequence from legacy saves.
  delete state.flags.vess_course_lost;
  state.dead = Array.isArray(data.dead) ? data.dead.slice() : [];
  state.deathCause = Object.assign({}, data.deathCause || {});
  state.scene = sceneId;
  state.affinity = Object.assign({ lena: 0, elias: 0, mira: 0, tomas: 0, amara: 0, jiro: 0, sela: 0, vess: 0 }, data.affinity || {});
  state.trust = Object.assign({ lena: 40, elias: 35, mira: 45, tomas: 50, amara: 40, jiro: 40, sela: 30, vess: 35 }, data.trust || {});
  state.romance = Object.assign({}, data.romance || {});
  state.pursuit = Object.assign({}, data.pursuit || {});
  state.favors = Object.assign({}, data.favors || {});
  state.past_known_by = Object.assign({}, data.past_known_by || {});
  // 0.25: dying is a map { name: cause }. Normalize legacy scalar "lena".
  if (data.dying != null && typeof data.dying === "object" && !Array.isArray(data.dying)) {
    state.dying = Object.assign({}, data.dying);
  } else if (typeof data.dying === "string" && data.dying) {
    state.dying = { [data.dying]: data.dying === "lena" ? "kept working until the clock ran out" : data.dying };
  } else {
    state.dying = {};
  }
  state.past_known = !!data.past_known;
  state.marks = Object.assign({}, data.marks || {});
  state.memories = Array.isArray(data.memories) ? data.memories.slice() : [];
  state.ideology = Object.assign({ future: 0, living: 0 }, data.ideology || {});
  // 0.22.0 groundwork (default missing for older saves)
  state.recovered = Object.assign({ tomas: false, jiro: false, vess: false }, data.recovered || {});
  state.promises = Object.assign({}, data.promises || {});
  state.crisisPath = data.crisisPath != null ? data.crisisPath : null;
  // SUN-CALLSIGN-SLOT-LEAK-01: a save that names no Commander clears the last run's callsign, seal and
  // oath, or this run would show them and autosave them into its own slot.
  for (const key of ["commanderCallsign", "commanderSeal", "commanderOath"]) {
    if (typeof data[key] === "string" && data[key]) state[key] = data[key];
    else delete state[key];
  }
  // SUN-DIET-REPLY-FOLD-01: a retired answer screen resumes at its exit (loadGame enters it fresh).
  const retiredExit = retiredSceneExit(sceneId);
  if (retiredExit) state.scene = retiredExit;
  // SUN-GEMINI-FULL-02: a side story that was on the way to a scene that has gone goes to its exit.
  for (const key of ["later_next", "lives_next"]) if (retiredSceneExit(state.flags[key])) state.flags[key] = retiredSceneExit(state.flags[key]);
  return true;
}

function validRawSnapshot(raw) {
  if (!raw) return false;
  try {
    return validSnapshotShape(JSON.parse(raw));
  } catch (e) {
    return false;
  }
}

function safeImportTree(value, depth, budget) {
  if (depth > 8 || budget.count > 2_000) return false;
  if (value === null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= 4_096;
  if (Array.isArray(value)) {
    if (value.length > 512) return false;
    budget.count += value.length;
    return value.every(item => safeImportTree(item, depth + 1, budget));
  }
  if (typeof value !== "object") return false;
  const keys = Object.keys(value);
  if (keys.length > 512) return false;
  budget.count += keys.length;
  for (const key of keys) {
    if (key === "__proto__" || key === "prototype" || key === "constructor" || key.length > 128) return false;
    if (!safeImportTree(value[key], depth + 1, budget)) return false;
  }
  return true;
}

let saveFlagDomains = null; // which words each flag may hold: made at the first save that is read, and kept (SUN-SCENE-COVERAGE-02)
function validImportedSnapshot(data) {
  if (!safeImportTree(data, 0, { count: 0 }) || !validSnapshotShape(data)) return false;
  const schema = data.v == null ? MIN_IMPORT_SCHEMA_VERSION : data.v;
  if (!Number.isInteger(schema) || schema < MIN_IMPORT_SCHEMA_VERSION || schema > SAVE_SCHEMA_VERSION) return false;
  const allowedTopLevel = new Set([
    "v", "gameVersion", "savedAt", "sceneEntered", "survivors", "integrity", "cohesion", "supplies", "embryos",
    "flags", "dead", "deathCause", "scene", "affinity", "trust", "romance", "pursuit", "favors",
    "past_known_by", "dying", "past_known", "marks", "memories", "ideology", "recovered", "promises", "crisisPath", "commanderCallsign", "commanderSeal", "commanderOath"
  ]);
  if (Object.keys(data).some(key => !allowedTopLevel.has(key))) return false;
  if (data.gameVersion != null && (!data.gameVersion.trim() || data.gameVersion.length > 32)) return false;
  const isCrewKey = key => Object.prototype.hasOwnProperty.call(crew, key);
  const validMap = (map, validKey, validValue) => map == null ||
    Object.entries(map).every(([key, value]) => validKey(key) && validValue(value, key));
  const isBoolean = value => typeof value === "boolean";
  const isCause = value => typeof value === "string" && value.length > 0;
  const isBoundedScore = value => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
  const booleanFlags = new Set([
    "amara_rear_done", "amara_vent_delayed", "book_pin", "burn_unverified", "busDowngraded", "cards_night", "clock_known", "course_briefed",
    "course_option_lost", "custody_roll", "hub_elias_hour", "last_tx_spent", "lena_authority", "lena_last_hour", "lena_notes", "lena_rear_done",
    "lena_regen", "lena_shower_done", "manifest_exposed", "manifest_lie", "margin_committed", "margin_spent_extra",
    "mira_fault_known", "mira_favor", "mira_memory_public", "mira_rear_done", "mira_shower_done", "outside_cycle", "pair_favor",
    "pair_grudge", "pair_shield", "position_certain", "prom_amara", "prom_amara_alluded", "prom_deck4_buried",
    "prom_deck4_edited", "prom_elias", "prom_elias_alluded", "prom_lena", "prom_lena_alluded", "prom_line_held",
    "prom_mira", "prom_mira_alluded", "prom_sela", "prom_sela_alluded", "lives_more", "blue_late", "prom_tomas", "prom_tomas_alluded",
    "quiet_tomas_done", "reaction_mass_spent", "sela_rear_done", "ship_interrupt_fired", "ship_sent", "tether_jiro", "tether_hand_elias",
    "tether_hand_mira", "tether_hand_sela", "tether_rushed", "tomas_scapegoated", "trays_dead", "evening_seen", "evening_off", "vault_face",
    "vault_face_read", "vess_intimate", "warmth_laughter", "warmth_meal", "warmth_music", "water_vented"
  ]);
  // Lists, not Sets: a save sets a few flags, and a Set of every order the map can come in took longer to build than all the rest.
  const flagDomains = saveFlagDomains = saveFlagDomains || {
    abandoned: ["opened", "sealed", "scanned"], breath_answer: ["racks", "trunks", "garden", "blacksleep", "alone", "oneroom", "bled", "bath", ...BEFORE_KEYS.map(key => BEFORE[key].breath.answer)],
    mira_root_cause: ["drive", "you", "both"], vess_item_two: ["floor", "chair"], amara_page: ["open", "closed", "hers"], sela_amber: ["meaning", "sentence", "silence"],
    // SUN-CREW-FRICTION-01: one flag per pair scene, written by the Commander's answer.
    pair_triage: ["chart", "count", "open"], pair_seal: ["bulkhead", "names", "both"], pair_burn: ["finding", "width", "both"], pair_fix: ["fix", "track", "both"],
    // SUN-RUN-TERMS-01 (L-065)
    notebook: LIVING_CREW_KEYS, // SUN-NOTEBOOK-01
    again: ["same", ...SECRET_HOLDERS], // SUN-SAME-SHIP-01
    terms: ["hull", "stores", "all", "every"], terms_broken: LIVING_CREW_KEYS, terms_broken_at: SCENES_EVER,
    ...SMALL_DOMAINS, said_now: SMALL_IDS, // SUN-SMALL-ANSWERS-01
    // SUN-COMMANDER-PAST-01
    habits: habitValues(), // SUN-TWO-HABITS-01
    crew_carried: Array.from({ length: CREW_CARRIED_MAX }, (_, i) => String(i + 1)), // SUN-ASK-THE-CREW-01
    ...Object.fromEntries(POST_KEYS.map(post => ["post_" + post, LIVING_CREW_KEYS])), posts_end: ["well", "held", "hurt"], // SUN-POSTS-01
    posts_to: `breath_racks breath_trunks breath_garden breath_blacksleep breath_alone breath_oneroom breath_bled breath_bath before_breath
      custody_possession custody_thaw custody_severed custody_shared custody_alone custody_steam custody_shares custody_bath before_custody`.split(/\s+/),
    before: BEFORE_KEYS, before_did: BEFORE_KEYS.flatMap(key => BEFORE[key].event.choices.map(c => c.did)), before_told: ["elias"],
    before_end: BEFORE_KEYS.flatMap(key => Object.keys(BEFORE[key].ends).filter(end => end !== "none")), before_with: [...new Set(BEFORE_KEYS.flatMap(key => Object.keys(BEFORE[key].late.who)))],
    // SUN-COURSE-MAP-01 (L-068)
    course: Object.keys(COURSE_RESCUES), course_leg: ["first", "second"], course_spare: ["yes", "used"],
    course_marks: courseLists(), course_seen: courseLists(), course_was: courseLists(),
    tender: ["signed", "rourke", "cut"], relay: ["given", "opened", "held", "left"], relay_sela: ["owed"],
    lighter: ["signed", "shared", "emptied", "passed"], barge: ["vault", "seed", "plate", "boots", "passed"],
    suite: ["bath", "bar", "night", "stripped"], suite_with: Object.keys(SUITE_NIGHTS), sail: ["told", "won", "asked", "silent"], // SUN-MORE-PLACES-01
    customs: ["signed", "all", "cargo", "passed"], knock: ["stores", "shut", "open", "left"],
    hive: ["aboard", "honey", "told", "passed"], hive_told: ["dead", "going", "quiet"], diner: ["pie", "tab", "beans", "passed"], diner_end: ["closed", "open", "truth"],
    probe: ["company", "names", "battery", "stripped", "passed"], mirror: ["lit", "hull", "home", "cut"], // SUN-MORE-PLACES-02
    place_back: Object.keys(PLACES_BACK), place_did: ["first", "second"], // SUN-PLACES-BACK-01
    // SUN-SMALL-MATTERS-01 (L-067)
    matter: Object.keys(MATTERS), matter_was: Object.keys(MATTERS), ...Object.fromEntries(["one", "two", "end"].map(part => [`matter_${part}`, Object.values(MATTERS).flatMap(m => m[part])])),
    // SUN-RESCUE-TROUBLE-01 (L-067)
    ...Object.fromEntries(Object.entries(RESCUE_TROUBLES).flatMap(([place, trouble]) => [[`${place}_trouble`, Object.keys(trouble.draws)], [`${place}_was`, Object.keys(trouble.draws)],
      [`${place}_end`, Object.values(trouble.draws).flat()]])),
    // SUN-EVENT-ORDER-01 (L-067)
    calm: ["on"], given: orderedPicks(Object.keys(GIVEN), 4), // SUN-FEWER-EMERGENCIES-01
    orders: ["big"], early_side: Object.keys(SIDE_EARLY), side_long: Object.keys(SIDE_LONG), side_small: Object.keys(SIDE_SMALL), side_turn: Object.keys(SIDE_TURN), // SUN-BIG-ORDERS-01
    act1_drawn: eventOrders("act1"), calls_drawn: eventOrders("calls"), act1_was: eventOrders("act1"),
    mouse: ["trapped", "berthed", "free"], course_done: ["all", "you", "broken"], cold: ["together", "vault", "ice"], cold_by: Object.keys(COLD_BESIDE),
    birthday: ["off", "cake", "answered"], hum: ["mended", "kept", "tuned"], // SUN-EARLY-EVENTS-01
    locker_code: LOCKER_CODES, locker_holds: LOCKER_HOLDS, locker_was: LOCKER_HOLDS, locker: ["found", "left", "cut", "opened", "jammed"],
    locker_asked: orderedPicks(Object.keys(LOCKER_CLUES), 2), locker_end: LOCKER_ENDS.flat(), aside: ASIDES, aside_was: ASIDES,
    shop: ["open", ...SHOP_ENDS], shop_limit: SHOP_LIMITS, shop_round: ["1", "2", "3", "4"], duct: ["in", ...DUCT_ENDS], duct_rule: DUCT_RULES, duct_step: ["1", "2", "3"], duct_wrong: ["0", "1"], // SUN-SMALL-GAMES-01
    chess: ["in", ...CHESS_ENDS], chess_who: Object.keys(CHESS_PLAYERS), chess_was: Object.keys(CHESS_PLAYERS), chess_asked: Object.keys(CHESS_PLAYERS), chess_notes: orderedPicks(Object.keys(CHESS_TESTS), 3), // SUN-CHESS-01
    wakeup: ["in", ...WAKEUP_ENDS], wakeup_fix: WAKEUP_FIXES, wakeup_say: WAKEUP_WAYS.flatMap(a => [a, ...WAKEUP_WAYS.flatMap(b => [`${a}-${b}`, ...WAKEUP_WAYS.map(c => `${a}-${b}-${c}`)])]), // SUN-WAKE-UP-CALL-01
    lost_end: ["in", ...LOST_ENDS], lost_gave: LOST_OWNERS.flatMap(a => [a, ...LOST_OWNERS.flatMap(b => [`${a}-${b}`, ...LOST_OWNERS.map(c => `${a}-${b}-${c}`)])]), // SUN-LOST-PROPERTY-01
    lost_bag: LOST_KEYS.flatMap(a => LOST_KEYS.filter(b => LOST_THINGS[a].who !== LOST_THINGS[b].who).map(b => `${a}-${b}`)).concat(LOST_KEYS.flatMap(a => LOST_KEYS.flatMap(b => LOST_KEYS.filter(c => new Set([a, b, c].map(key => LOST_THINGS[key].who)).size === 3).map(c => `${a}-${b}-${c}`)))),
    act1_left: eventOrders("act1"), act1_now: Object.keys(EVENT_GROUPS.act1.entries),
    calls_left: eventOrders("calls"), call_now: CALL_KEYS, calls_had: eventOrders("calls"), alarms_was: alarmLists, // SUN-OTHER-FOUR-01
    // SUN-REBUILD-SHIP-01, src/scenes-120.js to 123
    rooms_draw: roomLists(ROOMS_DRAWN), rooms_was: roomLists(ROOMS_DRAWN), rooms_frail: ROOM_KEYS, rooms_stop: ["1", "2", "3"], rooms_fixed: [1, 2, 3].flatMap(roomLists),
    rooms_last: ["none", "closet", ...ROOM_KEYS], rooms_gone: ["none", ...ROOM_KEYS], room_surgery: ["hers", "taught", "kept"], room_baths: ["swim", "reserve"],
    room_kitchen: ["table", "stores"], room_cinema: ["fridays", "seats"], room_lathe: ["hers", "mending"], room_suits: ["names", "ours"],
    baths_night: ["all", "alone", ...Object.keys(BATHS_NIGHTS)], bath_with: Object.keys(BATHS_NIGHTS), ...Object.fromEntries(CLOSE_PARTNERS.map(who => [`bath_${who}`, ["showers", "slow", "talk"]])), cinema_end: ["rows", "light", "stopped"], rooms_supper: ["table", "film"],
    // SUN-CREW-SECRET-01 (L-067)
    secret: SECRET_HOLDERS, secret_was: SECRET_HOLDERS, secret_asked: SECRET_HOLDERS,
    secret_how: ["left", "asked", "wrong", "caught", "came", "found"], secret_end: ["kept", "told", "ended"],
    // SUN-LANDFALL-ROUTE-01 (L-051)
    landfall_pass: ["centre", "stores", "edge"], landfall_site: ["basin", "shelf"], landfall_first: ["lamp", "noor", "dead", "walk"],
    winter_built: ["porch", "garden", "hall"], winter_name: ["none", ...Object.keys(WINTER_WORDS)], winter_door: ["ours", "hers", "theirs", "turns", "open"], winter_out: ["names", "stay", "dark"], aboard_alarm: ["laugh", "keep", "chair", "sock", "hands"], aboard_day: ["table", "swap", "class", "nothing", "jobs"], aboard_birthday: ["take", "tell", "share"], aboard_pass: ["wave", "name", "dark"], aboard_told: ["again", "wrong", "new"], child_coming: ["hand", "tell", "rota"], water_joint: ["held", "shut", "trays"], vault_count: ["asked", "opened", "column"],
    night_door: ["open", "arrived", "crew", "lit", "told"], door_mark: ["name", "circles"], // SUN-LATE-BOAT-PAYS-01
    months: ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess", "watch"], night_lena: ["given", "surgery", "shut", "sat", "home"], night_tomas: ["crate", "racks", "read", "asked", "home"],
    night_elias: ["handles", "turns", "bed", "mine", "shared", "left", "home"], night_mira: ["fork", "aloud", "supper", "side", "home"], // SUN-TIME-PASSES-01
    winter_cold: ["dig", "wait", "built"], winter_cradle: ["noor", "asked", "wait"], // SUN-FIRST-WINTER-01
    year: ["go", "stop"], year_lead: ["table", "you", "own"], year_walk: [...YEAR_KEYS, "pair", "wait"], year_ice: ["say", "stand", "ask"], year_raise: [...YEAR_KEYS, "all", "later"], year_doc: [...YEAR_KEYS, "you"],
    year_house: ["one", "two", "give", "none"], year_roll: ["with", "rope", "stop"], year_split: ["go", "wait", "along"], // SUN-PLANET-YEAR-01
    lamps_heater: ["them", "us", "share"], lamps_visit: ["wash", "ask", "say"], lamps_night: ["slow", "laugh", "sleep", "talk", "listen", "quiet"], lamps_rule: ["lamp", "each", "you"], lamps_sled: ["back", "why", "stay"], lamps_moved: YEAR_KEYS,
    lamps_pod: ["eat", "plant", "send"], lamps_names: ["say", "ask", "quiet"], lamps_cold: ["tell", "check", "finder"], lamps_share: ["ship", "warm", "even"], // SUN-PLANET-YEAR-02
    year_warm: Object.keys(YEAR_LEAN).reduce((sets, who) => sets.concat(sets.map(set => set.concat(who))), [[]]).filter(set => set.length).map(set => set.join("_")),
    long_keep: ["save", "warm", "dark"], long_row: ["joke", "row", "dig"], long_go: ["send", "stay", "all"], long_who: YEAR_KEYS, long_wait: ["lamp", "talk", "work"], long_said: ["own", "ask", "go"], long_half: ["rope", "hut", "bell"],
    long_night: ["wash", "her", "stay", "towel", "wear", "water", "short", "talk", "even"], long_child: ["in", "wait", "tell"], // SUN-PLANET-YEAR-03
    chair_say: ["doc", "two", "sick"], chair_lead: ["table", "you", "own"], chair_cut: ["now", "wait", "hand"], chair_out: ["stones", "rock", "up"], chair_race: ["push", "cheat", "lose"], // SUN-PLANET-YEAR-04
    born_told: ["log", "song", "names"], born_begun: ["now", "asked", "later"], born_with: [...YEAR_KEYS, "all"], born_home: ["one", "turns", "middle"], born_eve: ["sit", "say", "list"], born_first: ["give", "name", "hold"], born_last: ["bed", "pass", "up"], // SUN-PLANET-YEAR-05
    landfall_night: ["walk", "watch", "all", "lena", "mira", "amara", "sela", "vess", "amara_tomas"],
    // SUN-YELLOW-CIRCLE-ROUTE-01 (L-051)
    circle_rule: ["worse", "better", "thumb", "walls", "label", "none"], circle_hand: ["paint", "lamp", "names"], circle_table: ["feast", "said", "knife", "paste"],
    list_held: ["morning", "asked", "string"], list_read: ["order", "way", "lullaby"], list_told: ["all", "hers", "kept"], list_chart: ["read"], list_boat: ["hers", "no", "lied", "stripped", "passed"], frame: ["mine", "ship", "someone"], // SUN-SELA-ARC-01
    circle_evening: ["yellow", "sleep", "all", "lena", "mira", "amara", "sela", "vess", "amara_tomas"], circle_log: ["nothing", "count", "names", "blank"],
    form: ["read", "aloud"], side: ["room", "vault"], last_order: Object.values(LAST_ORDERS).flat(), last_night: ["lit", "galley", "unlit", "bed", "sit", "hour", "heater", "radio", "songs", "near", "middle", "both", "ask", "work", "go", "again", "ruled", "ink"], // SUN-ENDINGS-EARNED-01
    // SUN-CARD-NIGHT-01 (L-064)
    cards_vs: LIVING_CREW_KEYS.flatMap(who => [`${who}_real`, `${who}_bluff`]), cards_tell: LIVING_CREW_KEYS.flatMap(who => [`${who}_real`, `${who}_bluff`]),
    cards_one: LIVING_CREW_KEYS.flatMap(who => [`${who}_won`, `${who}_lost`, `${who}_fold`]), cards_two: LIVING_CREW_KEYS.flatMap(who => [`${who}_won`, `${who}_lost`, `${who}_fold`]),
    cards_three: LIVING_CREW_KEYS.flatMap(who => [`${who}_won`, `${who}_lost`, `${who}_fold`]), cards_private: ["lena", "mira", "amara", "sela", "vess"],
    // SUN-OUTSIDE-SHIFT-01 (L-064)
    outside_with: ["none", ...LIVING_CREW_KEYS], outside_weld: ["nine", "four", "lockers"],
    // SUN-THE-BOOK-01 (L-064)
    book: ["run", "closed", "hold", "leave"],
    // SUN-NIGHT-RADIO-01 (L-064)
    radio: ["none", "ship", "voices", "blank", "private"], radio_one: ["tick", "hail", "cargo"], radio_two: ["tick", "hail", "cargo"],
    radio_voices: ["2", "3", "4", "5", "6", "7", "8"],
    // SUN-NO-WEIGHT-01 (L-064)
    drift: ["none", "hard", "aim", "belt"], spine_late: ["open", "done"], drift_place: ["garden", "blister", "medbay", "race", "lena", "mira", "amara", "sela", "vess"],
    // SUN-CREW-ARCS-01 (L-064)
    jiro_gap: ["marked", "kept", "watch"], vess_bunk: ["granted", "carried", "captain"], amara_rows: ["arrival", "table", "both"],
    // SUN-TUG-BRANCH-01 (L-066)
    tug: ["berthed", "stripped", "answered", "shut"], tug_with: ["elias", "mira", "lena", "amara", "sela"], tug_tree: ["bay", "table", "bunk"],
    // SUN-ELIAS-FILE-01 (L-066)
    file: ["yielded", "held", "outvoted"], file_call: ["stood", "corridor"], file_days: ["work", "table", "watch"], file_end: ["post", "keys", "back", "shared", "wall"],
    // SUN-DAWNBREAK-01 (L-066)
    dawn_box: ["filed", "answered", "kept"], dawn_door: ["left", "measured", "carried", "waited"], dawn_end: ["hand", "stripped", "relieved"],
    // SUN-LEFT-BEHIND-01 (L-066)
    vess_logs: ["sent"], left_tomas: ["watched", "logged", "shut", "turned"], tomas_missed: LIVING_CREW_KEYS.filter(who => who !== "tomas").reduce((sets, who) => sets.concat(sets.map(set => set.concat(who))), [[]]).filter(set => set.length).map(set => set.join("_")), left_jiro: ["open", "locked"], left_vess: ["told", "silent"],
    // SUN-BRANCHES-LATER-01, src/scenes-77.js and 78
    later_next: SCENES_EVER, tug_end: ["planted", "kept", "sent", "confirmed", "pulled", "owned", "opened", "shelved", "given", "shown", "wiped", "named"],
    dawn_late: ["signed", "upheld", "nine", "standing", "dead", "first", "watch", "vault", "out", "leave", "together", "refused"],
    stores_end: ["gel", "lockers", "box", "cabinet", "asked", "half", "hungry"], hull_end: ["jacket", "cabin", "seams", "held", "severed", "torn"], dry_told: ["hull", "food", "hull-food", "food-hull"], dry_now: ["hull", "food", "crew", "land", "vault"], told_ahead: ["crew", "land", "vault", "crew-land", "crew-vault", "land-crew", "land-vault", "vault-crew", "vault-land", "crew-land-vault", "crew-vault-land", "land-crew-vault", "land-vault-crew", "vault-crew-land", "vault-land-crew"], // SUN-BARE-SHIP-01, src/scenes-104.js; SUN-RUN-DRY-01, src/run-dry.js
    lull: ["sat", "mended", "evening"], green_end: ["vault", "plate", "store", "pan"], // SUN-SECOND-READING-01, src/scenes-105.js
    ten: ["dark", "table", "source", "leave"], ten_end: ["cut", "kept"], // SUN-TEN-MINUTES-01, src/scenes-106.js
    left_sign: ["yes", "down", "mine"], left_crate: ["planted", "vault", "read"], left_heading: ["played", "own", "off", "kept", "muffled", "moved"], left_fact: ["asked", "kept", "me"],
    file_late: ["his", "both", "tie", "hats", "badges", "shut", "sheet", "said", "yours", "read", "burned", "passed", "moved", "stayed", "fixed"],
    // SUN-TURN-BACK-01 (L-066)
    turn_why: ["look", "home", "unknown"], turn_stop: ["frame", "stores", "vault"],
    turn_watch: ["listen", "walk", "all", "lena", "mira", "amara", "sela", "vess", "amara_tomas"], turn_last: ["call", "names", "dark", "quiet"],
    turn_cost: ["room", "stores", "plate", "ate", "back", "weighed", "who", "sorry", "beans"], turn_place: Object.keys(TURN_AGAIN), turn_did: ["first", "second"], turn_first: ["walk", "sleep", "knock"],
    // SUN-CREW-LIVES-01 (L-069)
    lamp: ["left", "watch", "apart", "asked", "carried", "told"], packs: ["stood", "table", "keys"], lives_next: SCENES_EVER, lives_last: Object.keys(LIVES_SECOND),
    refusal: ["ring", "line", "door"], refusal_end: ["mine", "order", "apart"], names_up: ["helped", "ours", "scrubbed"],
    lives_draw: livesDraws(), lives_was: livesDraws(), poppies: ["kept", "shared", "pulled"], poppies_end: ["hers", "spent", "sat", "helped", "dry", "talked"], // SUN-CREW-LIVES-02
    sunlamp: ["secret", "told", "stopped"], sunlamp_end: ["mine", "came", "drift", "learned", "watched", "torch", "set", "dark", "stood", "off", "turns"],
    eaten: ["read", "owed", "torn"], eaten_row: ["crossed", "added", "food"], rounds: ["half", "bed", "asked"], rounds_end: ["gap", "own", "hers"],
    half: ["signed", "told", "one"], half_end: ["slept", "woke", "logged", "mended", "third", "set", "knew", "signed", "sat"],
    plate: ["ordered", "asked", "let"], plate_end: ["eaten", "said", "standing", "paid", "kept", "closed"], // SUN-CREW-LIVES-03
    dose: ["asked", "slept", "nights"], dose_end: ["bed", "worked", "chair"], dose_left: ["took", "sat", "kept"],
    noise: ["back", "taps", "told"], noise_end: ["gave", "fair", "swap", "whole", "drive", "shut"],
    bearing: ["told", "marked", "kept"], bearing_end: ["named", "error", "taught", "last", "carried", "lifted"],
    request: ["signed", "waved", "denied"], request_end: ["started", "quiet", "joined", "closed", "open", "hand"],
    stripe: ["shapes", "doors", "tin"], stripe_end: ["both", "steel", "his", "held", "again", "fade"], // SUN-CREW-LIVES-04
    spoon: ["told", "stay", "stopped"], spoon_end: ["quiet", "cough", "sign", "beans", "spoon", "closed"],
    phrases: ["played", "told", "stopped"], phrases_end: ["pipe", "outed", "lesson", "said", "card", "spread"],
    sill: ["closed", "knock", "berth"], sill_end: ["open", "talk", "three", "kept", "lay", "shut"],
    minutes: ["left", "joined", "moved"], minutes_with: ["tomas_jiro", "tomas", "jiro"], minutes_end: ["rota", "served", "off", "quorum", "read", "galley"],
    way_lena: ["mira", "amara", "surgery"], way_tomas: ["jiro", "sela", "suits"], way_elias: ["vess", "amara", "archive", "suits"], way_mira: ["jiro", "amara", "sela", "lathe"],
    alarm_elias: ["sealant", "brace", "kept", "out", "pulled", "shut", "stayed"], alarm_mira: ["both", "cold"], // SUN-TWO-ALARMS-01, src/late-alarms.js, and SUN-OPINIONS-02, src/opinion-alarms.js
    alarm_lena: ["ordered", "vault", "taught", "hers", "half", "herself"], alarm_tomas: ["loose", "hull", "line", "ordered", "carried", "less"], // SUN-CREW-LIVES-05, SUN-REBUILD-SHIP-01
    cat: ["fed", "hunted", "denied"], cat_end: ["kept", "seen", "read"],
    farewell: ["names", "lamps", "kept"], order_by: ["wait", "kane", "told"], leave_to: ["small", "all", "ask"], ship_did: Object.values(SHIP_DID).flat(), vote: ["cold", "warm", "keys", "aloud"], vote_how: Object.keys(HANDS_END), vote_down: handsDownKeys(), vote_end: Object.values(HANDS_END).flat(), both: ["door_open", "door_shut", "door_half", "door_talk", "sit_let", "sit_stop", "sit_half", "count_on", "count_off", "count_in"], ifme: ["wrote", "left", "down"], ifme_end: ["done", "slow", "burned", "turned", "stayed"],
    talk: Object.keys(TALKS).flatMap(key => TALKS[key].says.map((_, i) => `${key}-${i + 1}`)), // SUN-LET-THEM-TALK-01
    lead_from: Object.keys(LEAD_AFTER), ...Object.fromEntries(Object.keys(LEADS).map(who => [`lead_${who}`, leadValues()])), // SUN-WHO-LEADS-01
    almost: ["none", "lena", "mira", "amara", "sela"], almost_did: ["near", "talk", "slow"], almost_end: ["kiss", "wait", "friend", "kept", "given"], // SUN-SLOW-BURN-01
    close: ["lena", "mira", "amara", "sela", "vess"], close_for: LIVES_STORIES.late.of, // SUN-ROMANCES-01
    press: ["sent", "spared", "self"], press_who: CLOSE_PARTNERS, press_how: ["asked", "gone"], press_held: ["all", "shared"], press_for: LIVING_CREW_KEYS, home_end: ["rule", "held", "apart"],
    waited: ["no", ...CLOSE_PARTNERS.flatMap(who => ["lena", "tomas", "elias", "mira"].filter(dead => dead !== who).map(dead => `${who}_${dead}`))], // SUN-UNDER-PRESSURE-01
    quarrel_for: LIVES_STORIES.late.of, quarrel: ["said", "sorry", "left"], mend: ["made", "hers", "not"], // SUN-BEING-A-COUPLE-01
    coat: ["rain", "supper", "first", "no"], coat_end: ["worn", "shop", "owed", "bag", "self", "sewn", "theirs", "tin"], pot: ["kept", "asked", "no"], pot_end: ["safe", "listed", "seed", "trays", "shelf"], star: ["told", "far", "named"], // SUN-HIS-OWN-STORY-01
    tune: ["fast", "slow", "hum", "no"], tune_end: ["nine", "dusted", "played", "logged", "wound"], jar: ["rules", "noise", "boots"], jar_end: ["crowd", "elias", "step"], words: ["supper", "straight", "yours"], words_end: ["known", "said", "looked"], // SUN-HER-OWN-STORY-01
    want_lena: ["slept", "torn", "first"], had_lena: ["signed", "sat", "kept", "done", "left"], want_elias: ["opened", "hour", "off"], had_elias: ["round", "both", "watch", "done", "left"],
    want_mira: ["off", "on", "apart"], had_mira: ["right", "again", "shout", "listen", "signed", "note", "done", "left"], want_amara: ["sung", "asked", "never"], had_amara: ["told", "flat", "badly", "sorry", "grand"],
    wire: ["shut", "space", "woke", "beer", "flood", "mattress"], wire_end: ["cross", "seeds", "drill"], rounded: ["his", "checked", "burned", "list", "crates", "eyes"], rounded_end: ["one", "aloud", "night"], // SUN-WHOSE-ALARM-01
    red_light: ["held", "sent", "moved", "hands", "ice", "shared"], red_light_end: ["first", "fed", "job"], good_night: ["talked", "burned", "arm", "word", "paid", "tow"], good_night_end: ["you", "all", "log"],
    want_sela: ["back", "kept", "soup"], had_sela: ["mine", "given", "fair", "own", "asked", "took"], want_tomas: ["week", "tins", "asked"], had_tomas: ["too", "sela", "vault", "no", "done", "left"],
    want_jiro: ["held", "read", "sent"], had_jiro: ["lamp", "error", "box", "mine", "chair", "asked", "done", "left"], want_vess: ["shouted", "rota", "careful"], had_vess: ["furious", "quiet", "boring", "list", "enough", "together", "done", "left"], // SUN-OWN-STORY-01
    sofa: ["push", "sat", "saw"], sofa_new: ["slept", "asked", "pass", "sat", "ruler", "cups"], sofa_end: ["stuck", "room", "legs"], // SUN-MEN-EARLY-01
    tap: ["wrench", "manual", "door", "bed"], tap_by: ["elias-tomas", "elias-jiro", "tomas-jiro", "elias-tomas-jiro"], tap_over: ["pocket", "told", "game"], tap_end: ["mira", "graph", "on", "kept", "elias", "tomas", "jiro"], // SUN-IN-ON-IT-01
    rob: ["glue", "feet", "laces"], rob_say: ["won", "slow", "sit"], rob_end: ["guard", "bed", "boot", "pair", "stolen"], // SUN-IN-ON-IT-01
    lander: ["go", "watch", "secret"], lander_by: ["elias-jiro", "tomas-jiro", "elias-tomas-jiro"], lander_how: ["shout", "out", "bet"], lander_end: ["like", "list", "sat"], // SUN-IN-ON-IT-01
    blue: ["blue", "new", "like"], blue_end: ["manners", "move", "birthday"], // SUN-IN-ON-IT-01
    // SUN-FIRST-DATES-01
    date_lena: ["looked", "swapped", "dreadful", "read", "told", "tested"], date_mira: ["left_in", "capella", "home", "again", "catch", "nothing"],
    date_amara: ["two_up", "higher", "caught", "dance", "wet", "door"], date_sela: ["faceless", "turned", "minute", "note", "kiss", "tune"],
    date_asked: ["lena", "mira", "amara", "sela"], date_vess: ["dubbed", "weather", "four_minutes", "asked", "found", "led"], bunks: ["in", "asked", "rota"], share_lena: ["yes", "no"], share_mira: ["yes", "no"], share_sela: ["yes", "no"], arc_home: ["lena", "mira", "amara", "sela", "vess"],
    supper_now: LIVING_CREW_KEYS, hour: HOUR_KEYS, hour_was: HOUR_KEYS, hour_for: LIVES_STORIES.late.of, hour_end: ["asked", "signed"], // SUN-AN-HOUR-AS-01
    hour_first: HOUR_KEYS.flatMap(who => HOURS[who].first.map(([key]) => key)), hour_did: HOUR_KEYS.flatMap(who => HOURS[who].does.map(([key]) => key)),
    close_did: ["signed", "hers", "torn", "away", "bearing", "unknown", "window", "light", "none", "argued", "owned", "asked", "line", "knock", "backs"],
    close_end: ["quiet", "told", "one", "spare", "held", "kept", "why", "apart", "nothing", "small", "cold"],
    chart_who: CLOSE_PARTNERS, tomas_asker: ["", ...TOMAS_ASKERS], breath_list: ["torn", "left"], meal_watch: MEAL_WATCH, // SUN-WEAKEST-TEN-01
    names_who: Object.keys(NAMES_TOLD), // SUN-WEAKEST-TEN-02
    breath_word: ["given", "refused"], cascade_truth: ["open", "sealed", "senior"], changeorders: ["logged", "buried"],
    coolant: ["loop", "medical", "split"], crisis: ["vent", "cut", "self", "lent"],
    custody_answer: ["severed", "possession", "thawed", "shared", "alone", "steam", "shares", "bath", ...BEFORE_KEYS.map(key => BEFORE[key].custody.answer)],
    departure_truth: ["plural", "records", "living_only"], elias_power: ["high", "limited", "low"],
    embryo_ceiling: ["lowered"], feedstock: ["seal", "food", "thin"],
    final: ["endure", "hold", "comfort", "transmission", "turn"], hydro: ["full", "minimal", "rebuild"],
    interrupt_return: ["bond_mira", "bond_amara", "bond_sela", "bond_lena", null],
    junctionChoice: ["none", "lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"],
    leadership: ["together", "hard", "watch"], leadership_style: ["hard", "balanced", "soft"],
    manifest: ["read", "declined"], mid_arc: ["living", "future"],
    past: ["owned", "denied", "deal", "lena_only", "threatened", "deflected"], patch: ["failed", "aborted"],
    planet: ["committed", "deferred"], power: ["cut", "burn", "risk"], priority: ["repairs", "ration", "planet", "sleep", "count"],
    prom_line_other: ["mira", "jiro", "vess"], pursuit_amara_cost: ["vent_delay", "half"],
    pursuit_lena_cost: ["regen", "honest_regen"], pursuit_mira_cost: ["disclosed", "partial"],
    pursuit_sela_cost: ["vow", "private_vow"], reckon: ["public", "suppress", "memory", "truth"], berth_told: ["names", "chair", "said"], course_heard: ["again", "plain", "own"],
    rourke: ["stopped", "stayed", "tried", "ignored"], sela_attention: ["ignored", "present"],
    sela_vault_vow: ["accepted", "refused"], ship_interrupt: ["answered", "deferred", "remote"],
    ship_memory: ["open_wound", "jury_rig", "proper_seal"], signal: ["chase", "ignore", "study", "answer", "light"],
    stores: ["seize", "ignore", "vote"], stores_who: ["lena", "mira", "amara", "sela"].flatMap(a => ["lena", "mira", "amara", "sela"].filter(b => b !== a).map(b => `${a}-${b}`)),
    // SUN-WEAK-SCENES-01
    ring: ["sela", "amara", "both", "named", "fault", "carried", "mask_sela", "mask_amara", "mask_kept", "slept_you", "slept_elias", "slept_none"], elias_list: ["watched", "four"], rules: ["please"], telling: ["a", "b"], round: RUN_ROUNDS, first: ["unsigned", "signed"], night_back: ["open", "done"], evening_with: ["mira", "amara", "sela", "lena", "vess", "amara_tomas"], // SUN-ONE-EVENING-01
    sun_doctrine: ["scrubbed", "doctrine", "silent"],
    tomas: ["future", "living", "hold"], vault_priority: ["future", "living", "both"],
    swap: ["elias", "lena", "none"], vault_sacrifice: ["future", "living", "split", "behind"], behind: ["garden", "curtain", "flat"], vault_voice: ["off", "on", "restricted"]
  };
  const isArc = value => typeof value === "string" && value.split("/").length === ARC_PARTS.length && value.split("/").every((part, i) => !part || flagDomains[ARC_PARTS[i]].includes(part));
  const isFlagValue = (value, key) => {
    if (booleanFlags.has(key)) return typeof value === "boolean";
    if (key === "day") return isRunDay(value); // SUN-DAYS-RUN-01
    if (key === "close_told") return typeof value === "string" && /^[a-z0-9-]*\/[a-z0-9-]+$/.test(value); // SUN-ROMANCES-01
    if (/^arc_(lena|mira|amara|sela|vess)$/.test(key)) return isArc(value); // SUN-FIRST-DATES-01
    if (key === "arc_last") return typeof value === "string" && /^(lena|mira|amara|sela|vess|all)-\d{1,3}$/.test(value);
    if (key === "call_walk") return Number.isInteger(value) && value >= 0; // SUN-GEMINI-FULL-01
    if (key === "call_back") return value === "out" || Number.isInteger(value) && value >= 0; // SUN-LATE-ALARMS-01
    if (["evening", "evening_at", "evening_from", "date_at", "her_at", "his_at", "band_at", "want_at", "alarm_at", "evenings", "week_at", "week_late"].includes(key)) return Number.isInteger(value) && value >= 0; // SUN-ONE-EVENING-01
    if (["night", "night_met", "night_known", "night_found"].includes(key)) return isNightList(value); // SUN-FIRST-NIGHT-01
    if (key === "own") return isOwnDraw(value); // SUN-OWN-STORY-01
    if (key === "own_was") return isOwnList(value);
    if (key === "hour_asks") return isHourAsks(value);
    if (WEEK_LISTS.includes(key)) return isWeekList(value); // SUN-WEEKS-01
    if (key === "others") return isOtherList(value); // SUN-OTHER-ORDERS-01
    if (key === "visits" || key === "visits_was") return isVisitList(value); // SUN-FREE-TIME-AGAIN-01
    if (key === "looked") return isLookedList(value); // SUN-SHIP-FINDS-01
    if (key === "hang_now") return isHangNow(value);
    if (key === "loves" || key === "loves_was") return isLoveList(value); // SUN-ROMANCE-AGAIN-01
    if (key === "sides_was") return isSideList(value); // SUN-BIG-ORDERS-01
    if (key === "said_back") return typeof value === "string" && smallJoin(smallList(value)) === value; // SUN-SMALL-ANSWERS-01
    if (key === "pregnancy_risk") return typeof value === "boolean" || value === "unknown";
    if (Object.prototype.hasOwnProperty.call(flagDomains, key)) return flagDomains[key].includes(value);
    return value === null || typeof value === "boolean" || typeof value === "string" ||
      (typeof value === "number" && Number.isFinite(value));
  };
  const isMarkValue = value => typeof value === "string" ||
    (isRecord(value) && Object.values(value).every(isBoolean));
  const promiseStates = new Set(["made", "declined", "kept", "broken"]);

  const dead = data.dead || [];
  if (dead.some(key => typeof key !== "string" || !isCrewKey(key)) || new Set(dead).size !== dead.length) return false;
  if ((data.memories || []).length > 12 || (data.memories || []).some(memory => typeof memory !== "string")) return false;
  if (!validMap(data.flags, () => true, isFlagValue)) return false;
  if (!validMap(data.deathCause, isCrewKey, isCause)) return false;
  if (!validMap(data.affinity, isCrewKey, isBoundedScore) || !validMap(data.trust, isCrewKey, isBoundedScore)) return false;
  if (!validMap(data.romance, key => isCrewKey(key) || key === "amara_tomas", isBoolean)) return false;
  for (const map of [data.pursuit, data.favors, data.past_known_by, data.recovered]) {
    if (!validMap(map, isCrewKey, isBoolean)) return false;
  }
  if (typeof data.dying === "string") {
    if (!isCrewKey(data.dying)) return false;
  } else if (!validMap(data.dying, isCrewKey, isCause)) return false;
  if (!validMap(data.marks, () => true, isMarkValue)) return false;
  if (!validMap(data.promises, isCrewKey, value => promiseStates.has(value))) return false;
  if (!validMap(data.ideology, key => key === "future" || key === "living",
    value => typeof value === "number" && Number.isFinite(value))) return false;
  return true;
}

function inspectSaveImportText(text) {
  if (typeof text !== "string" || !text.trim()) return { ok: false, error: "empty file" };
  const normalizedText = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  const byteLength = typeof TextEncoder === "function"
    ? new TextEncoder().encode(normalizedText).length
    : normalizedText.length;
  if (byteLength > MAX_IMPORT_BYTES) return { ok: false, error: "file is too large" };
  let parsed;
  try {
    parsed = JSON.parse(normalizedText);
  } catch (e) {
    return { ok: false, error: "file is not valid JSON" };
  }
  const schema = parsed && parsed.v == null ? MIN_IMPORT_SCHEMA_VERSION : parsed && parsed.v;
  if (!Number.isInteger(schema) || schema < MIN_IMPORT_SCHEMA_VERSION) {
    return { ok: false, error: "unsupported save format" };
  }
  if (schema > SAVE_SCHEMA_VERSION) return { ok: false, error: "save format is newer than this game" };
  if (!validImportedSnapshot(parsed)) return { ok: false, error: "save data is unsupported or unsafe" };
  const legacyFile = parsed.v == null || parsed.v === 2;
  // Some later v2 saves already carry the one-time scene-entry marker.
  if (legacyFile && parsed.sceneEntered !== true) delete parsed.sceneEntered;
  return { ok: true, raw: JSON.stringify(parsed), snapshot: parsed, legacyFile };
}

function buildSaveExport(slot) {
  slot = saveSlotArg(slot);
  if (!slot) return null;
  const raw = readRawSave(slot);
  if (!validRawSnapshot(raw)) return null;
  const save = JSON.parse(raw);
  const exportedAt = Date.now();
  const version = String(save.gameVersion || "legacy").replace(/[^0-9A-Za-z.-]+/g, "-").slice(0, 32) || "legacy";
  const stamp = new Date(exportedAt).toISOString().slice(0, 10);
  return {
    filename: `sunsplitter-save-v${version}-${stamp}.json`,
    text: raw
  };
}

// The Saved runs dialog's Export save button (SUN-SAVED-RUNS-01). It exports the slot of the row the
// player selected, read once here and passed on explicitly; it never falls back to activeSaveSlot.
function exportSaveFile() {
  const prepared = buildSaveExport(savedRunsActionSlot());
  if (!prepared) {
    flashSaveStatus("No valid save to export", true, true);
    return false;
  }
  return downloadPreparedSave(prepared, "Export prepared");
}

// SUN-UNREADABLE-EXPORT-01 (Manraj 2026-11-05, ruling 2): a slot this build cannot read can be
// downloaded byte-for-byte before a new run replaces it. It is never loaded, validated or
// re-exported as a playable save; Export save above stays fail-closed (0.32) for these bytes.
function buildUnreadableSaveExport(slot) {
  slot = saveSlotArg(slot);
  if (!slot) return null;
  const raw = unreadableSaveRaw(slot);
  if (!raw) return null;
  const stamp = new Date(Date.now()).toISOString().slice(0, 10);
  return { filename: `sunsplitter-unreadable-save-${stamp}.json`, text: raw };
}

function exportUnreadableSaveFile() {
  const prepared = buildUnreadableSaveExport(savedRunsActionSlot());
  if (!prepared) {
    flashSaveStatus("No unreadable save to download", true, true);
    return false;
  }
  return downloadPreparedSave(prepared, "Unreadable save downloaded");
}

function downloadPreparedSave(prepared, doneMessage) {
  let url = null;
  let link = null;
  try {
    const blob = new Blob([prepared.text], { type: "application/json" });
    url = URL.createObjectURL(blob);
    link = document.createElement("a");
    link.href = url;
    link.download = prepared.filename;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    flashSaveStatus(doneMessage);
    return true;
  } catch (e) {
    flashSaveStatus("Export failed", true, true);
    return false;
  } finally {
    if (link && link.parentNode) link.parentNode.removeChild(link);
    // Give mobile Safari time to consume the blob after the synthetic click.
    if (url) setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

function restoreStorageValue(key, value) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  return localStorage.getItem(key) === value;
}

function commitImportedSave(raw, slot) {
  slot = saveSlotArg(slot);
  if (!slot) {
    flashSaveStatus("Import failed · original slot kept", true, true);
    return false;
  }
  const slotKeys = saveSlotKeys(slot);
  const keys = saveSlotStorageKeys(slot);
  let originals;
  try {
    originals = Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)]));
  } catch (e) {
    flashSaveStatus("Import failed · storage unavailable", true, true);
    return false;
  }
  const hadOriginal = keys.some(key => originals[key] !== null);
  let priorRaw = null;
  try {
    // A first save that was cut short is all that the slot has: it's kept as the way back until the import is in.
    priorRaw = readRawSave(slot) || originals[slotKeys.live];
    putSaveBytes(slotKeys.staging, raw);
    if (localStorage.getItem(slotKeys.staging) !== raw || !validRawSnapshot(raw)) throw new Error("staging verification failed");
    if (validRawSnapshot(priorRaw)) {
      putSaveBytes(slotKeys.backup, priorRaw);
      if (localStorage.getItem(slotKeys.backup) !== priorRaw) throw new Error("backup verification failed");
    } else {
      localStorage.removeItem(slotKeys.backup);
    }
    putSaveBytes(slotKeys.live, raw);
    if (localStorage.getItem(slotKeys.live) !== raw || !validRawSnapshot(localStorage.getItem(slotKeys.live))) {
      throw new Error("import verification failed");
    }
    if (slotKeys.legacy) {
      localStorage.removeItem(slotKeys.legacy);
      if (localStorage.getItem(slotKeys.legacy) !== null) throw new Error("legacy retirement failed");
    }
    // SUN-GEMINI-FULL-02: staging first. Cut short between the two, the import has been made; the other way round neither run could be read.
    localStorage.removeItem(slotKeys.staging);
    if (localStorage.getItem(slotKeys.staging) === null) localStorage.removeItem(slotKeys.backup);
    if (localStorage.getItem(slotKeys.backup) !== null || localStorage.getItem(slotKeys.staging) !== null) {
      throw new Error("transaction cleanup failed");
    }
  } catch (e) {
    let liveRestored = false;
    try { liveRestored = restoreStorageValue(slotKeys.live, originals[slotKeys.live]); } catch (restoreError) { /* recover below */ }
    if (slotKeys.legacy) {
      try { restoreStorageValue(slotKeys.legacy, originals[slotKeys.legacy]); } catch (restoreError) { /* recover below */ }
    }
    if (liveRestored) {
      try { restoreStorageValue(slotKeys.staging, originals[slotKeys.staging]); } catch (restoreError) { /* checked below */ }
      try { restoreStorageValue(slotKeys.backup, originals[slotKeys.backup]); } catch (restoreError) { /* checked below */ }
    } else {
      // Keep a durable interrupted-transaction marker. readRawSave() treats
      // the matching live candidate as uncommitted and selects this backup.
      try { restoreStorageValue(slotKeys.staging, raw); } catch (restoreError) { /* checked below */ }
      if (validRawSnapshot(priorRaw)) {
        try { restoreStorageValue(slotKeys.backup, priorRaw); } catch (restoreError) { /* checked below */ }
      } else {
        try { restoreStorageValue(slotKeys.backup, originals[slotKeys.backup]); } catch (restoreError) { /* checked below */ }
      }
    }
    let priorRecoverable = false;
    try {
      const effective = readRawSave(slot);
      priorRecoverable = priorRaw === null ? effective === null && (!hadOriginal || localStorage.getItem(slotKeys.live) === originals[slotKeys.live]) : effective === priorRaw;
    } catch (readError) { /* fail closed below */ }
    const message = priorRecoverable
      ? "Import failed · original slot kept"
      : (hadOriginal ? "Import failed · storage recovery required" : "Import failed · no replacement written");
    updateMetaSaveHint();
    remarkNewRunSlot(slot); // SUN-SECOND-TAB-GUARD-01: this tab's own write
    // Repaint first, so the title's unreadable-slot line cannot replace the failure (SUN-SAVED-RUNS-01).
    refreshTitleResumeUI();
    flashSaveStatus(message, true, true);
    return false;
  }
  if (!pendingLegacyResume || pendingLegacyResume.slot === slot) pendingLegacyResume = null;
  if (slot === activeSaveSlot) preserveCompletedSlotUntilChoice = false;
  // SUN-SECOND-TAB-GUARD-01: the slot holds this tab's own import now, not another tab's run.
  noteSaveSlotSeen(slot, raw);
  const pointed = writeCurrentSlotPointer(slot);
  // SUN-MEMORY-STORE-01 (L-054): the imported run has faced no hard calls in this slot yet.
  shipMemoryClearTrail(slot);
  // L-062: the imported save replaced this slot's save, so the slot's backlog goes with it.
  backlogClear(slot);
  updateMetaSaveHint();
  refreshTitleResumeUI();
  flashSaveStatus(pointed ? "Imported · Continue to load" : `Imported into Slot ${slot} · open it from Saved runs`);
  return true;
}

function importSaveText(text, slot) {
  slot = saveSlotArg(slot);
  if (!slot) {
    flashSaveStatus("Import failed · original slot kept", true, true);
    return false;
  }
  const inspected = inspectSaveImportText(text);
  if (!inspected.ok) {
    flashSaveStatus(`Import rejected · ${inspected.error}`, true, true);
    return false;
  }
  let hasStoredBytes = false;
  try {
    hasStoredBytes = saveSlotStorageKeys(slot)
      .some(key => localStorage.getItem(key) !== null);
  } catch (e) {
    flashSaveStatus("Import failed · storage unavailable", true, true);
    return false;
  }
  // SUN-SAVED-RUNS-01: the prompt names the slot the file goes into.
  const prompt = hasStoredBytes
    ? `Import this save into Slot ${slot}? This will replace the saved run in that slot.`
    : `Import this save into Slot ${slot}?`;
  const asked = saveSlotFingerprint(slot);
  if (!window.confirm(prompt)) {
    flashSaveStatus("Import cancelled");
    return false;
  }
  // SUN-GEMINI-FULL-02: another tab may have saved a run here while the question was open.
  if (saveSlotFingerprint(slot) !== asked) {
    flashSaveStatus(`Slot ${slot} changed in another tab · nothing imported`, true, true);
    return false;
  }
  return commitImportedSave(inspected.raw, slot);
}

// The Saved runs dialog's Import save button. The selected row's slot is read here, before the file
// picker opens, and kept on the input until the file arrives, so the file goes into that slot.
function requestSaveImport() {
  const input = document.getElementById("save-import-file");
  if (!input) return false;
  if (typeof input.setAttribute === "function") input.setAttribute("data-slot", String(savedRunsActionSlot()));
  input.value = "";
  input.click();
  return true;
}

function readSaveImportFile(file) {
  if (file && typeof file.text === "function") return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("read failed"));
    reader.readAsText(file);
  });
}

async function handleSaveImportSelection(input) {
  const file = input && input.files ? input.files[0] : null;
  if (!file) return false;
  // The slot requestSaveImport recorded; with none recorded, the selected row. A recorded value
  // that names no slot fails closed in importSaveText.
  const recorded = typeof input.getAttribute === "function" ? input.getAttribute("data-slot") : null;
  const slot = recorded === null ? savedRunsActionSlot() : parseSaveSlot(recorded);
  try {
    if (typeof file.size === "number" && file.size > MAX_IMPORT_BYTES) {
      flashSaveStatus("Import rejected · file is too large", true, true);
      return false;
    }
    const text = await readSaveImportFile(file);
    // A slow file can arrive once play has begun, and the next order would save that run over the import.
    const title = document.getElementById("title-screen");
    if (commanderSigning || !title || title.classList.contains("hidden")) {
      flashSaveStatus("Import cancelled · go back to the title to import", true, true);
      return false;
    }
    return importSaveText(text, slot);
  } catch (e) {
    flashSaveStatus("Import failed · file could not be read", true, true);
    return false;
  } finally {
    input.value = "";
    if (typeof input.removeAttribute === "function") input.removeAttribute("data-slot");
  }
}

// A write into this slot stopped halfway: live still matches staging, which goes only once the write is done.
function saveSlotUncommitted(keys) {
  const staging = localStorage.getItem(keys.staging);
  return validRawSnapshot(staging) && localStorage.getItem(keys.live) === staging;
}

function readRawSave(slot) {
  const keys = saveSlotKeys(saveSlotArg(slot));
  if (!keys) return null;
  try {
    let raw = localStorage.getItem(keys.live);
    const staging = localStorage.getItem(keys.staging);
    const backup = localStorage.getItem(keys.backup);
    // SUN-SAVE-VERSION-GUARD-01: a committed save from a newer build holds this slot. Neither the
    // backup nor legacy v2 stands in for it, so nothing older is loaded here and then autosaved
    // over it. (A live value that still matches staging never committed: it reads on as below.)
    if (raw !== staging && rawSnapshotFormatIsNewer(raw)) return null;
    if (saveSlotUncommitted(keys)) {
      // A live value that still matches staging never completed its
      // transaction. Prefer the preserved prior slot, or fail closed.
      raw = validRawSnapshot(backup) ? backup : null;
    } else if (!validRawSnapshot(raw)) {
      raw = validRawSnapshot(backup) ? backup : null;
    }
    if (!validRawSnapshot(raw) && keys.legacy) {
      // Read legacy v2 (slot 1 only) without mutating storage. A successful explicit
      // load adopts it through the ordinary verified v3 save transaction.
      const legacy = localStorage.getItem(keys.legacy);
      raw = validRawSnapshot(legacy) ? legacy : null;
    }
    return raw;
  } catch (e) {
    return null;
  }
}

// SUN-UNREADABLE-SAVE-01: bytes in a slot that this build cannot load (a scene id it does not
// know, a corrupt write). The title still fails closed (no Continue/Export, per 0.32), but it
// says the slot exists and Begin confirms before replacing it; before this Begin replaced it unasked.
// SUN-UNREADABLE-EXPORT-01: the raw bytes can be downloaded (buildUnreadableSaveExport).
function unreadableSaveRaw(slot) {
  slot = saveSlotArg(slot);
  if (!slot || hasSave(slot)) return null;
  const keys = saveSlotKeys(slot);
  for (const key of [keys.live, keys.backup, keys.legacy, keys.staging].filter(Boolean)) {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { raw = null; }
    if (typeof raw === "string" && raw.trim()) return raw;
  }
  return null;
}
function slotHasAnyBytes(slot) {
  slot = saveSlotArg(slot);
  if (!slot) return false;
  return hasSave(slot) || !!unreadableSaveRaw(slot);
}

function hasSave(slot) {
  slot = saveSlotArg(slot);
  return !!slot && validRawSnapshot(readRawSave(slot));
}

function getSaveMeta(slot) {
  slot = saveSlotArg(slot);
  if (!slot) return null;
  const raw = readRawSave(slot);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || !data.scene) return null;
    return {
      slot,
      callsign: typeof data.commanderCallsign === "string" && data.commanderCallsign ? data.commanderCallsign : "",
      finished: data.scene === "ending_check",
      scene: data.scene,
      savedAt: data.savedAt || 0,
      survivors: data.survivors,
      deadCount: Array.isArray(data.dead) ? data.dead.length : 0,
      livingCrew: visibleLivingCrewCountFrom(data.dead, data.recovered),
      aboard: visibleLivingCrewFrom(Array.isArray(data.dead) ? data.dead : [], data.recovered || {})
    };
  } catch (e) {
    return null;
  }
}

// ---------- Second tab (SUN-SECOND-TAB-GUARD-01) ----------
// A save without its time: two saves with the same run point hold the same run at the same moment,
// so writing one over the other loses nothing but the time.
function saveRunPoint(raw) {
  if (typeof raw !== "string") return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    delete data.savedAt;
    return JSON.stringify(data);
  } catch (e) {
    return null;
  }
}

// This tab holds the slot at this save, which it has just written or loaded.
function noteSaveSlotSeen(slot, raw) {
  slot = parseSaveSlot(slot);
  if (!slot) return;
  saveSlotSeen[slot] = typeof raw === "string" ? raw : null;
  delete saveSlotTaken[slot];
  remarkNewRunSlot(slot);
}

// The bytes a slot holds as this tab compares them: its run if this build can read one, else the
// first bytes it cannot read (unreadableSaveRaw), else null for an empty slot.
function saveSlotBytesNow(slot) {
  const raw = readRawSave(slot);
  if (validRawSnapshot(raw)) return raw;
  return unreadableSaveRaw(slot);
}

// True once another tab has put something else in the slot since this tab last wrote or loaded it:
// a different run ("tab"), or bytes this build cannot read ("newer"; most likely a newer version of
// the game open in another tab, and never to be written over). An empty slot stays free (site data
// cleared): this tab's next save writes it, as before, unless another tab's Delete emptied it while
// this tab played it ("deleted", noteSaveSlotDeletedElsewhere). A tab that has never written or
// loaded the slot has nothing there to protect. A taken slot stays taken until this tab loads it,
// imports into it or starts a new run in it (noteSaveSlotSeen), or, when it was deleted, until the
// player's own Save writes this run back (persistSave opts.explicit).
function saveSlotTakenElsewhere(slot) {
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  // SUN-DELETE-SLOT-01: a deleted slot that holds something again was filled by another tab (a new run
  // or an import there): that tab's run, which this tab must not write over either.
  if (saveSlotTaken[slot] === "deleted" && saveSlotBytesNow(slot) !== null) {
    if (!hasSave(slot) && slotMidSaveElsewhere(slot)) return true; // SUN-GEMINI-FULL-02: halfway through a write. Whose it is shows when it's done.
    saveSlotTaken[slot] = validRawSnapshot(readRawSave(slot)) ? "tab" : "newer";
  }
  if (saveSlotTaken[slot]) return true;
  if (!Object.prototype.hasOwnProperty.call(saveSlotSeen, slot)) return false;
  const seen = saveSlotSeen[slot];
  const current = readRawSave(slot);
  if (current === seen) return false;
  if (!validRawSnapshot(current)) {
    if (!hasSave(slot) && slotMidSaveElsewhere(slot)) return true; // the other tab is halfway through its save: it isn't a newer version
    const bytes = unreadableSaveRaw(slot);
    if (!bytes || bytes === seen) return false;
    saveSlotTaken[slot] = "newer";
    return true;
  }
  const point = saveRunPoint(current);
  if (point !== null && point === saveRunPoint(seen)) {
    // The other tab saved this same moment of this same run (a background save with a new time).
    saveSlotSeen[slot] = current;
    return false;
  }
  saveSlotTaken[slot] = "tab";
  return true;
}

// SUN-DELETE-SLOT-01: another tab's storage event removed one of this slot's keys and left the slot
// holding nothing, while this tab plays a run it wrote or loaded there. That is the other tab's Delete
// (Saved runs), so the slot is taken as "deleted": no autosave writes this run back unasked, and the
// Menu's Save may. A slot already taken by another tab's run becomes "deleted" too once that run is
// deleted, since there is no longer anything there to load. Only the event tells a Delete from
// cleared site data (which leaves the slot free, as before), so without one an emptied slot stays free.
function noteSaveSlotDeletedElsewhere(slot) {
  slot = parseSaveSlot(slot);
  if (!slot || saveSlotTaken[slot] === "deleted") return false;
  if (!Object.prototype.hasOwnProperty.call(saveSlotSeen, slot) || typeof saveSlotSeen[slot] !== "string") return false;
  if (saveSlotBytesNow(slot) !== null) return false;
  saveSlotTaken[slot] = "deleted";
  return true;
}

function saveSlotDeletedNotice(slot) {
  return `Slot ${slot} was deleted in another tab · not saving here · Save in Menu to keep this run there`;
}

function saveSlotTakenNotice(slot) {
  if (saveSlotTaken[slot] === "deleted") return saveSlotDeletedNotice(slot);
  return saveSlotTaken[slot] === "newer"
    ? `A newer version saved Slot ${slot} · not saving here · reopen the game to play it`
    : `Another tab saved Slot ${slot} · not saving here · Load in Menu`;
}

// The Menu's Return to title chip while the slot is taken: leaving saves nothing (menu-sheet.js).
function saveSlotTakenChip(slot) {
  if (saveSlotTaken[slot] === "deleted") return `Does not save · Save first to keep this run in Slot ${slot}`;
  return `Does not save · Slot ${slot} keeps the other tab's run`;
}

// Showing the title clears the not-saving line: the title has no Menu, and Continue there opens
// whatever the slot now holds (showTitleScreen).
function clearSaveSlotTakenNotice() {
  const slot = parseSaveSlot(activeSaveSlot);
  if (!slot) return;
  const lines = [
    `Another tab saved Slot ${slot} · not saving here · Load in Menu`,
    `A newer version saved Slot ${slot} · not saving here · reopen the game to play it`,
    saveSlotDeletedNotice(slot)
  ];
  clearSaveStatusLines(line => lines.includes(line));
}

// Takes a line that is no longer true off the save status, wherever it stands.
function clearSaveStatusLines(isStale) {
  const targets = SAVE_STATUS_TARGETS.map(id => document.getElementById(id))
    .filter(el => el && isStale(String(el.textContent || "")));
  if (!targets.length) return;
  clearTimeout(window.__ssSaveFlash);
  targets.forEach(el => {
    el.textContent = "";
    el.classList.remove("error");
    el.classList.remove("visible");
  });
}

// What happened, what it means and what to do, short enough for the bar on a phone: Load (in the
// Menu) picks up the other tab's save here; playing on saves nothing. Sticky, like a failed save.
// Already on screen: left alone, so it is not announced again after every choice.
function reportSaveSlotTaken(slot) {
  const notice = saveSlotTakenNotice(slot);
  const el = document.getElementById("save-status");
  syncMenuReturnTitleChip();
  if (el && el.textContent === notice && el.classList.contains("visible")) return;
  flashSaveStatus(notice, true, true);
}

// Return to title (in the Menu) asks this before it leaves without saving: the other tab's save stays,
// and Continue on the title loads it.
function saveSlotTakenLeaveQuestion(slot) {
  if (saveSlotTaken[slot] === "deleted") return `Slot ${slot} was deleted in another tab · this tab's run is not saved · Return to title anyway?`;
  return `Another tab saved Slot ${slot} · this tab's run is not saved · Return to title anyway?`;
}

// The slot this tab's run keeps its ship-memory trail under (L-054): the active slot, or none once
// another tab has saved over it, so play this tab no longer saves never joins that slot's run.
function runTrailSaveSlot() {
  return saveSlotTaken[activeSaveSlot] ? null : activeSaveSlot;
}

// The storage event reaches every other tab of this origin when one tab writes. A title screen
// repaints its Continue line, chip and Saved runs rows; a tab playing a slot another tab has just
// saved over says so at once, rather than at its next save.
function isSaveStorageKey(key) {
  if (key === SAVE_POINTER_KEY) return true;
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    if (saveSlotStorageKeys(slot).includes(key)) return true;
  }
  return false;
}

// SUN-TITLE-MIDSAVE-01: true while the title repaints because another tab wrote. That tab may be part
// way through a save, when the slot reads as unreadable although its live save is sound (the new save
// still matches staging, or its backup went between two reads here), or about to be replaced: a sound
// save in staging while live still holds bytes this version can't read (SUN-TITLE-MIDSAVE-02).
let repaintingForOtherTab = false;
function slotMidSaveElsewhere(slot) {
  if (!repaintingForOtherTab) return false;
  try {
    const keys = saveSlotKeys(slot);
    return validRawSnapshot(localStorage.getItem(keys.live)) || validRawSnapshot(localStorage.getItem(keys.staging));
  } catch (e) {
    return false;
  }
}

function handleSaveStorageEvent(event) {
  repaintingForOtherTab = true;
  try { return followSaveStorageEvent(event); } finally { repaintingForOtherTab = false; }
}

function followSaveStorageEvent(event) {
  if (!event) return;
  try {
    if (event.storageArea && event.storageArea !== localStorage) return;
  } catch (e) {
    return;
  }
  // key null: another tab cleared the whole store.
  const key = typeof event.key === "string" ? event.key : null;
  if (key !== null && !isSaveStorageKey(key)) return;
  const showing = id => {
    const el = document.getElementById(id);
    return !!el && !el.classList.contains("hidden");
  };
  // SUN-ONE-EVENING-01: the Commander form in the middle of a first run is on the title's page, and it is still that run.
  const signing = !!commanderSigning;
  if (showing("title-screen") && !signing) {
    // The New run flow closes only when the slot it would replace changed; any other save repaints
    // the title behind it (paintTitleSaveState is the repaint that leaves the flow open).
    const target = newRunTargetSlot();
    if (["new-run-confirm", "commander-create"].some(showing) && newRunSlotChanged(target)) {
      refreshTitleResumeUI();
      reportNewRunSlotChanged(target);
    } else {
      paintTitleSaveState();
      // SUN-NEW-RUN-SLOT-01: an open slot picker shows the slots too; repaint it in place.
      refreshNewRunPickerInPlace();
    }
    return;
  }
  // Only a tab with a run on screen (the story, its intro, an ending) has a slot to lose.
  if (!["game-screen", "cinematic-screen", "ending-screen", "what-remains-screen"].some(showing) && !signing) return;
  const slot = parseSaveSlot(activeSaveSlot);
  if (!slot || (key !== null && !saveSlotStorageKeys(slot).includes(key))) return;
  // SUN-DELETE-SLOT-01: one of this slot's keys removed in another tab (its Delete, if the slot is now empty).
  if (key !== null && event.newValue === null) noteSaveSlotDeletedElsewhere(slot);
  if (saveSlotTakenElsewhere(slot)) reportSaveSlotTaken(slot);
}

// ---------- New run beside another tab (SUN-SECOND-TAB-GUARD-01) ----------
// The title's New run flow (engine-dialogs.js) marks every slot's bytes when it opens. Begin run checks the
// slot it is about to replace against that mark, and a title that hears another tab change that slot
// closes the flow; either way the player is told and nothing is written. A save in any other slot
// leaves the flow open. This tab's own writes move the mark with them, so only another tab counts.
let newRunSlotMark = null;

function saveSlotFingerprint(slot) {
  try {
    return JSON.stringify(saveSlotStorageKeys(slot).map(key => localStorage.getItem(key)));
  } catch (e) {
    return null;
  }
}
function markNewRunSlots() {
  newRunSlotMark = {};
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) newRunSlotMark[slot] = saveSlotFingerprint(slot);
}
function clearNewRunSlotMark() {
  newRunSlotMark = null;
}
function remarkNewRunSlot(slot) {
  slot = parseSaveSlot(slot);
  if (newRunSlotMark && slot) newRunSlotMark[slot] = saveSlotFingerprint(slot);
}
function newRunSlotChanged(slot) {
  slot = parseSaveSlot(slot);
  if (!newRunSlotMark || !slot) return false;
  return saveSlotFingerprint(slot) !== newRunSlotMark[slot];
}
function newRunSlotChangedNotice(slot) {
  return `Slot ${slot} changed in another tab · this new run did not start`;
}
function reportNewRunSlotChanged(slot) {
  clearNewRunSlotMark();
  flashSaveStatus(newRunSlotChangedNotice(slot), true, true);
}

// SUN-READ-AGAIN-01: the kept private hours never cost a save. When the browser is full they leave
// storage (this session still has them) and the write is tried once more.
function putSaveBytes(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    // SUN-READ-BEFORE-01: the marks of what has been read go first. They're worth less than the hours.
    const spare = [readBeforeMakeRoom, privateHoursMakeRoom].filter(Boolean);
    let last = e;
    for (const makeRoom of spare) {
      if (!makeRoom()) continue;
      try { localStorage.setItem(key, value); return; } catch (again) { last = again; }
    }
    throw last;
  }
}

function persistSave(opts) {
  opts = opts || {};
  const silent = !!opts.silent;
  // SUN-BLOCKED-STORAGE-01: the browser keeps nothing, so nothing is tried; the line stays up.
  if (savingIsOff()) {
    showSavingOffNotice();
    return false;
  }

  const slot = saveSlotArg(opts.slot);
  if (!slot) {
    // A slot value that names no slot: nothing is written anywhere.
    reportSaveWriteFailure(silent, true);
    return false;
  }
  // SUN-SECOND-TAB-GUARD-01: never write over a run another tab has saved in this slot. A new run
  // the player confirmed (opts.newRun) replaces the slot on purpose and takes it back.
  const guarded = !opts.newRun;
  // SUN-DELETE-SLOT-01: a slot another tab deleted stays empty under autosave; the player's own Save
  // (opts.explicit, saveGame) writes this run back there.
  if (guarded && saveSlotTakenElsewhere(slot) && !(opts.explicit && saveSlotTaken[slot] === "deleted")) {
    reportSaveSlotTaken(slot);
    return false;
  }
  const slotKeys = saveSlotKeys(slot);
  // Only slot 1 has a legacy v2 key to retire.
  const retireLegacy = !!opts.retireLegacy && !!slotKeys.legacy;
  const snap = snapshotState();
  let previousRaw = null;
  let keptBacklog = null;
  let previousValid = false;
  let liveBefore = null;
  let previousLegacyRaw = null;
  let previousLegacyValid = false;
  let json;
  if (retireLegacy) {
    try {
      previousLegacyRaw = localStorage.getItem(slotKeys.legacy);
      previousLegacyValid = validRawSnapshot(previousLegacyRaw);
    } catch (e) {
      reportSaveWriteFailure(silent, false);
      return false;
    }
  }
  // SUN-REVIEW-SAVES-01: an import or a save that was cut short is still in live, with the run it was going to replace in
  // backup. That run goes back first: written over from here, both of its copies would be gone.
  try {
    const recoveryRaw = localStorage.getItem(slotKeys.backup);
    if (saveSlotUncommitted(slotKeys) && validRawSnapshot(recoveryRaw)) {
      putSaveBytes(slotKeys.live, recoveryRaw);
      if (localStorage.getItem(slotKeys.live) !== recoveryRaw) throw new Error("recovery failed");
    }
  } catch (e) {
    reportSaveWriteFailure(silent, hasSave(slot));
    return false;
  }
  try {
    const liveRaw = liveBefore = localStorage.getItem(slotKeys.live);
    const recoveryRaw = localStorage.getItem(slotKeys.backup);
    // SUN-SAVE-VERSION-GUARD-01: a committed newer-format live save is the slot's prior bytes, as
    // readRawSave reads it, not a backup beside it, so a failed write puts the newer save back.
    const newerLive = rawSnapshotFormatIsNewer(liveRaw) && liveRaw !== localStorage.getItem(slotKeys.staging);
    previousRaw = validRawSnapshot(liveRaw) || newerLive
      ? liveRaw
      : (validRawSnapshot(recoveryRaw) ? recoveryRaw : liveRaw);
    previousValid = validRawSnapshot(previousRaw);
  } catch (e) {
    // SUN-REVIEW-GPT-SAVES-01: a slot that can't be read isn't an empty one. Nothing is written over it.
    reportSaveWriteFailure(silent, hasSave(slot));
    return false;
  }
  try {
    json = JSON.stringify(snap);
  } catch (e) {
    reportSaveWriteFailure(silent, previousValid);
    return false;
  }
  try {
    // L-062: the slot's backlog never takes the room this transaction needs; it is written again,
    // bound to the new save, once the save has verified.
    keptBacklog = backlogRaw(slot);
    backlogClear(slot);
    // Stage and verify before touching the live slot. If a prior slot exists,
    // preserve its exact bytes until the replacement has also verified.
    putSaveBytes(slotKeys.staging, json);
    if (localStorage.getItem(slotKeys.staging) !== json) throw new Error("staging verification failed");
    if (previousRaw !== null) {
      putSaveBytes(slotKeys.backup, previousRaw);
      if (localStorage.getItem(slotKeys.backup) !== previousRaw) throw new Error("backup verification failed");
    } else {
      localStorage.removeItem(slotKeys.backup);
    }
    // SUN-REVIEW-GPT-SAVES-01: another tab may have finished a save here since the check above. Its run stays.
    if (guarded && localStorage.getItem(slotKeys.live) !== liveBefore) {
      if (localStorage.getItem(slotKeys.staging) === json) localStorage.removeItem(slotKeys.staging);
      if (localStorage.getItem(slotKeys.backup) === previousRaw) localStorage.removeItem(slotKeys.backup); // SUN-GEMINI-FULL-02: or it would be read as the slot's own run
      if (saveSlotTakenElsewhere(slot)) {
        reportSaveSlotTaken(slot);
        return false;
      }
    }
    putSaveBytes(slotKeys.live, json);
    if (localStorage.getItem(slotKeys.live) !== json) throw new Error("save verification failed");
    if (retireLegacy && previousLegacyRaw !== null) {
      localStorage.removeItem(slotKeys.legacy);
      if (localStorage.getItem(slotKeys.legacy) !== null) throw new Error("legacy retirement failed");
    }
    // SUN-REVIEW-GPT-SAVES-01: while staging still holds the same bytes, Continue opens the run in backup. "Saved" waits for it to go.
    localStorage.removeItem(slotKeys.staging);
    if (localStorage.getItem(slotKeys.staging) !== null) throw new Error("staging cleanup failed");
  } catch (e) {
    let priorRecoverable = false;
    try {
      if (previousRaw !== null && localStorage.getItem(slotKeys.live) !== previousRaw) {
        localStorage.setItem(slotKeys.live, previousRaw);
      } else if (previousRaw === null) {
        localStorage.removeItem(slotKeys.live);
      }
      if (retireLegacy && previousLegacyRaw !== null && localStorage.getItem(slotKeys.legacy) !== previousLegacyRaw) {
        localStorage.setItem(slotKeys.legacy, previousLegacyRaw);
      }
    } catch (restoreError) { /* verified backup remains recovery authority */ }
    try {
      priorRecoverable = (previousValid && (
          localStorage.getItem(slotKeys.live) === previousRaw ||
          localStorage.getItem(slotKeys.backup) === previousRaw
        )) || (previousLegacyValid && localStorage.getItem(slotKeys.legacy) === previousLegacyRaw);
    } catch (readError) { /* status fails closed when custody cannot be read */ }
    try {
      // SUN-REVIEW-SAVES-01: staging goes only once live is back to what it was. Beside a live value that couldn't be put
      // back it is the mark that tells readRawSave to use the backup.
      if (localStorage.getItem(slotKeys.live) === previousRaw) {
        localStorage.removeItem(slotKeys.staging);
        localStorage.removeItem(slotKeys.backup);
      }
    } catch (cleanupError) { /* keep any verified backup for readRawSave recovery */ }
    // Whatever the slot holds now is what this tab's own write left there, readable or not. A failed
    // new run keeps what this tab held before: it did not take the slot.
    if (guarded) saveSlotSeen[slot] = saveSlotBytesNow(slot);
    remarkNewRunSlot(slot);
    if (priorRecoverable) backlogPutBack(slot, keptBacklog); // it belongs to the save that is still there
    reportSaveWriteFailure(silent, priorRecoverable);
    updateMetaSaveHint();
    return false;
  }
  try {
    localStorage.removeItem(slotKeys.backup);
  } catch (e) { /* committed live slot already verified */ }
  noteSaveSlotSeen(slot, json);
  // L-062: the run's backlog, bound to this save by savedAt. Best effort; never changes the result.
  backlogWrite(slot, snap.savedAt);
  if (!silent) flashSaveStatus("Saved");
  else clearSaveWriteFailure();
  updateMetaSaveHint();
  return true;
}

function reportSaveWriteFailure(silent, priorRecoverable) {
  const action = silent ? "Autosave failed" : "Save failed";
  const custody = priorRecoverable ? "prior slot kept" : "progress not saved";
  flashSaveStatus(`${action} · ${custody}`, true, true);
}

function saveGame() {
  // Manual save — always visible feedback. Explicit: it may write a run back into a slot another
  // tab deleted (SUN-DELETE-SLOT-01).
  const saved = persistSave({ silent: false, explicit: true });
  if (saved) preserveCompletedSlotUntilChoice = false;
  return saved;
}

// Back to the title after a failed load, keeping the failure the player needs to read: the title
// repaint can post the sticky unreadable-slot line, so the failure is posted again after it
// (SUN-SAVED-RUNS-01; the same order commitImportedSave uses).
function showTitleKeepingSaveStatus() {
  const el = document.getElementById("title-save-status");
  const text = el ? String(el.textContent || "") : "";
  const isError = !!(el && el.classList.contains("error"));
  showTitleScreen();
  if (text) flashSaveStatus(text, isError, true);
}

// Loads the active slot (resumeGame() first points it at continueSlot()).
function loadGame() {
  wakeRemembersArmed = false; // SUN-SHIP-REMEMBERS-01: Continue, Load and an imported save are not fresh runs
  const slot = saveSlotArg(activeSaveSlot);
  if (!slot || !hasSave(slot)) {
    flashSaveStatus("No save", true);
    return false;
  }
  const raw = readRawSave(slot);
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    flashSaveStatus("Save corrupt", true);
    return false;
  }
  if (pendingLegacyResume && pendingLegacyResume.slot === slot && pendingLegacyResume.raw === raw) {
    if (!applySnapshot(pendingLegacyResume.snapshot)) {
      pendingLegacyResume = null;
      flashSaveStatus("Load failed", true, true);
      return false;
    }
    // SUN-SECOND-TAB-GUARD-01: this tab now plays the slot from the save it just read.
    noteSaveSlotSeen(slot, raw);
    loadedGameVersion = pendingLegacyResume.loadedGameVersion;
    backlogRestore(pendingLegacyResume.backlog); // L-062
    if (!persistSave({ silent: true, slot })) {
      showTitleKeepingSaveStatus();
      return false;
    }
    pendingLegacyResume = null;
    preserveCompletedSlotUntilChoice = false;
    writeCurrentSlotPointer(slot);
    showScreen("game");
    renderStatus();
    showScene(state.scene, { skipOnEnter: true, resume: true });
    updateMetaSaveHint();
    flashSaveStatus("Resumed");
    return true;
  }
  // A held one-time entry belongs to one slot; loading another slot leaves it for that slot.
  if (!pendingLegacyResume || pendingLegacyResume.slot === slot) pendingLegacyResume = null;
  // Do not wipe existing storage if apply fails
  const ok = applySnapshot(data);
  if (!ok) {
    flashSaveStatus("Load failed", true);
    return false;
  }
  // SUN-SECOND-TAB-GUARD-01: this tab now plays the slot from the save it just read, so a Load or
  // Continue of a slot another tab saved over gives it back to this tab.
  noteSaveSlotSeen(slot, raw);
  // L-062: the slot's backlog, kept only when it is bound to this save; otherwise a gap.
  backlogLoad(slot, data.savedAt);
  showScreen("game");
  renderStatus();
  // A save parked on a retired answer screen has not entered its exit yet (SUN-DIET-REPLY-FOLD-01):
  // enter the exit and render it as a live entry, exactly as that screen's Continue did.
  const retiredResume = state.scene !== data.scene;
  const sceneEntered = data.sceneEntered === true && !retiredResume;
  resumeScene({ skipOnEnter: sceneEntered, resume: !retiredResume }, sceneEntered ? answerFrom(backlogAnswer) : null); // src/choice-made.js
  // Older snapshots predate the scene-entry marker. Preserve their one-time
  // compatibility entry, then adopt the marker so later resumes stay pure.
  if (!sceneEntered && !persistSave({ silent: true, slot })) {
    pendingLegacyResume = {
      raw,
      snapshot: snapshotState(),
      loadedGameVersion,
      slot,
      backlog: backlogSnapshot() // L-062
    };
    showTitleKeepingSaveStatus();
    return false;
  }
  preserveCompletedSlotUntilChoice = false;
  writeCurrentSlotPointer(slot);
  updateMetaSaveHint();
  flashSaveStatus("Resumed");
  showWhereYouWere(data.savedAt); // SUN-WHERE-YOU-WERE-01
  return true;
}

// Load one named slot (Continue, and the Saved runs dialog's Load). The slot becomes active only
// if the load succeeds: a failed load puts the previous active slot back, so no later title action
// (New run, the in-run Save) can land on a slot the player only tried to open (SUN-SAVED-RUNS-01).
function loadSaveSlot(slot) {
  // SUN-BLOCKED-STORAGE-01: a run that could not be saved is not loaded (Continue is absent and Load
  // is disabled while saving is off; this holds for any other caller).
  if (savingIsOff()) {
    showSavingOffNotice();
    return false;
  }
  slot = parseSaveSlot(slot);
  if (!slot || !hasSave(slot)) {
    flashSaveStatus("No save", true);
    return false;
  }
  const previous = activeSaveSlot;
  activeSaveSlot = slot;
  let ok = false;
  let threw = true;
  try {
    ok = loadGame();
    threw = false;
  } finally {
    if (!ok) {
      // Put the previous slot back when the load did not take: it returned false, or it threw
      // before leaving the title. A throw after the run is on screen keeps the slot it shows (and
      // points Continue at it), so the run's next save goes to its own slot.
      const title = document.getElementById("title-screen");
      const onTitle = !title || !title.classList.contains("hidden");
      if (!threw || onTitle) activeSaveSlot = previous;
      else writeCurrentSlotPointer(slot);
    }
  }
  if (ok) askForTutorialAgain();
  return ok;
}

// Continue: resume the slot continueSlot() picks (the pointer's, else the newest readable).
function resumeGame() {
  const slot = continueSlot();
  if (!slot) {
    flashSaveStatus("No save", true);
    return false;
  }
  return loadSaveSlot(slot);
}

// Removes one slot's keys (the active slot by default; slot 1 includes legacy v2). Other slots,
// the pointer and the settings keys are never touched.
function clearSave(slot) {
  try {
    // A value that names no slot has no keys, so nothing is removed.
    for (const key of saveSlotStorageKeys(saveSlotArg(slot))) localStorage.removeItem(key);
  } catch (e) { /* ignore */ }
  remarkNewRunSlot(saveSlotArg(slot)); // SUN-SECOND-TAB-GUARD-01: this tab's own write
  backlogClear(saveSlotArg(slot)); // L-062: cleared with the save
  updateMetaSaveHint();
  refreshTitleResumeUI();
}

// #saved-runs-status repeats the title line inside the Saved runs dialog: a live region outside an
// aria-modal dialog may not be announced while the dialog is open.
const SAVE_STATUS_TARGETS = ["save-status", "title-save-status", "saved-runs-status"];
function flashSaveStatus(msg, isError, sticky) {
  const targets = SAVE_STATUS_TARGETS.map(id => document.getElementById(id)).filter(Boolean);
  if (!targets.length) {
    // Fallback if meta not in DOM yet
    if (isError) try { window.alert(msg); } catch (e) {}
    return;
  }
  const behind = savedRunsDialogOpen() ? "title-save-status" : ""; // the dialog says the same line, and once is enough
  targets.forEach(el => {
    el.setAttribute("aria-live", el.id === behind ? "off" : "polite");
    el.textContent = msg;
    el.classList.toggle("error", !!isError);
    el.classList.add("visible");
  });
  clearTimeout(window.__ssSaveFlash);
  if (sticky) return;
  // SUN-PHONE-UI-POLISH-01: a passing notice clears in the game bar too, so a stale
  // "Resumed" does not linger there for the rest of the run.
  window.__ssSaveFlash = setTimeout(() => {
    targets.forEach(el => {
      el.classList.remove("visible");
      el.textContent = "";
    });
  }, 1800);
}

function clearSaveWriteFailure() {
  const targets = SAVE_STATUS_TARGETS.map(id => document.getElementById(id))
    .filter(el => el && el.classList.contains("error"));
  if (!targets.length) return;
  clearTimeout(window.__ssSaveFlash);
  targets.forEach(el => {
    el.textContent = "";
    el.classList.remove("error");
    el.classList.remove("visible");
  });
}

const SAVE_CLOCK = new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit" }); // once: a new one for every save is slow
function updateMetaSaveHint() {
  const el = document.getElementById("save-hint");
  if (!el) return;
  // SUN-BLOCKED-STORAGE-01: with saving off, no slot line (an older save's time is not this run's).
  const meta = savingIsOff() ? null : getSaveMeta();
  if (!meta || !meta.savedAt) {
    el.textContent = "";
    el.removeAttribute("data-paint");
    return;
  }
  const at = new Date(meta.savedAt), clock = isNaN(at) ? "" : SAVE_CLOCK.format(at); // a changed file can hold a time that is none
  const paint = String(VERSION);
  el.textContent = (paint ? "v" + paint + " · " : "") + "Slot " + meta.slot + " · " + clock;
  if (paint) el.setAttribute("data-paint", paint);
  else el.removeAttribute("data-paint");
}

// ---------- Saving is off (SUN-BLOCKED-STORAGE-01; Manraj 2026-11-25, O-7(A)) ----------
// When the browser keeps nothing for this page (private browsing, storage turned off, localStorage
// missing or throwing on access or on a read, or refusing every write), the game is played without
// saving: a run starts and plays as usual, a sticky line says it can't save and why, Continue is
// absent, the Menu's Save and Load are disabled with that line as their reason, and nothing tries to
// write a save. Saved runs is disabled when nothing can be read; when saves can still be read it opens
// read-only (Load and Import disabled, Export and Download unreadable kept, since they only read).
// Before this, Begin run left the player on the title with "Autosave failed · progress not saved"
// and no way to play.
// No storage key of its own and nothing stored: the state below is this page's memory only.
const SAVING_OFF_NOTICE = "Can't save in this browser · progress won't be kept";

// Set once a write the page makes anyway is refused (the content notice's acknowledgement, or the
// probe after a new run's first save failed). It stays set for this page: nothing is retried.
let saveStorageWritesRefused = false;

function saveStorageReadable() {
  try {
    if (!localStorage || typeof localStorage.getItem !== "function") return false;
    localStorage.getItem(SAVE_KEY);
    return true;
  } catch (e) {
    return false;
  }
}

function savingIsOff() {
  return saveStorageWritesRefused || !saveStorageReadable();
}

function noteSaveStorageRefused() {
  saveStorageWritesRefused = true;
}

// After a new run's first save failed: true when that is because the browser keeps nothing, so the
// run should start unsaved. A failure with storage that still takes writes is not that (a one-off
// failure keeps today's rule: the title stays and every slot keeps its bytes). The probe is the
// content notice's own write, which the player made to reach the title: it writes back the value the
// key holds (or "1" when the browser kept none), so it changes no bytes in a browser that saves.
function newRunPlaysUnsaved() {
  if (savingIsOff()) return true;
  let refused = true;
  try {
    const held = localStorage.getItem(TONE_ACK_KEY);
    const value = held === null ? "1" : held;
    localStorage.setItem(TONE_ACK_KEY, value);
    refused = localStorage.getItem(TONE_ACK_KEY) !== value;
  } catch (e) {
    refused = true;
  }
  if (refused) noteSaveStorageRefused();
  return refused;
}

// True while the save line shows the saving-off notice.
function savingOffNoticeShown() {
  const bar = document.getElementById("save-status");
  return !!bar && bar.textContent === SAVING_OFF_NOTICE;
}

// The game bar's save line, sticky like a failed save. Already on screen: left alone, so it is not
// announced again after every choice.
function showSavingOffNotice() {
  const bar = document.getElementById("save-status");
  if (bar && bar.textContent === SAVING_OFF_NOTICE && bar.classList.contains("visible")) return;
  flashSaveStatus(SAVING_OFF_NOTICE, true, true);
}

// The title while saving is off: the line in the save chip above Begin, no Continue, Begin (a new run
// replaces nothing), and Saved runs described by the line: disabled when nothing can be read, read-only
// (see syncSavedRunsReadOnly) when saves can still be read. With saving on, Saved runs is enabled and
// the rest is as refreshTitleResumeUI painted it.
function syncSavingOffTitle() {
  const off = savingIsOff();
  const savedRuns = document.getElementById("btn-saved-runs");
  if (savedRuns) {
    savedRuns.disabled = off && !saveStorageReadable();
    if (typeof savedRuns.setAttribute === "function") {
      if (off) savedRuns.setAttribute("aria-describedby", "title-save-chip");
      else savedRuns.removeAttribute("aria-describedby");
    }
  }
  if (!off) return false;
  const resumeBtn = document.getElementById("btn-resume");
  if (resumeBtn) resumeBtn.classList.add("hidden");
  const resumeMeta = document.getElementById("resume-meta");
  if (resumeMeta) {
    resumeMeta.classList.add("hidden");
    resumeMeta.textContent = "";
  }
  const beginBtn = document.getElementById("btn-begin");
  if (beginBtn) beginBtn.textContent = "Begin";
  const chip = document.getElementById("title-save-chip");
  if (chip) {
    chip.textContent = SAVING_OFF_NOTICE;
    chip.classList.remove("hidden");
    chip.classList.add("saving-off");
  }
  paintTitleRun(null);
  // The chip carries the line on the title, so the status lines below do not repeat it, and a save
  // failure posted before saving was known to be off gives way to it.
  for (const id of ["title-save-status", "saved-runs-status"]) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.textContent = "";
    el.classList.remove("error");
    el.classList.remove("visible");
  }
  return true;
}

// Saved runs while saving is off but saves can still be read: Load (a run that could not be saved),
// Import (a write) and Delete are disabled, and the chip above the transfer buttons carries the line as their
// reason. Export save and Download unreadable save only read, so they work as usual.
let savedRunsChipText = null;
function syncSavedRunsReadOnly() {
  const off = savingIsOff();
  for (const id of ["saved-runs-load", "btn-import-save", "saved-runs-delete"]) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.disabled = off;
    if (typeof button.setAttribute !== "function") continue;
    if (off) button.setAttribute("aria-describedby", "export-import-chip");
    else button.removeAttribute("aria-describedby");
  }
  const chip = document.getElementById("export-import-chip");
  if (!chip) return off;
  if (off) {
    if (chip.textContent !== SAVING_OFF_NOTICE) savedRunsChipText = chip.textContent;
    chip.textContent = SAVING_OFF_NOTICE;
  } else if (savedRunsChipText !== null) {
    chip.textContent = savedRunsChipText;
    savedRunsChipText = null;
  }
  return off;
}

// ---------- Saved runs (SUN-SAVED-RUNS-01, L-052 design S-2) ----------
// The title's Saved runs dialog: one row per slot, a radio each, and the actions that apply to the
// selected row (Load, Export save, Download unreadable save, Import save). Each row's state is read
// from its own slot. Every action reads the selected row's number once and passes it on explicitly;
// none of them reads or changes activeSaveSlot except a successful Load (loadSaveSlot).
// Slot names are derived, never typed (O-2(A)): "Slot N", plus " · callsign" when the run has one.

function formatSaveWhen(savedAt) {
  if (!savedAt) return "";
  try {
    return new Date(savedAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}

function saveSlotName(slot, meta) {
  return "Slot " + slot + (meta && meta.callsign ? " · " + meta.callsign : "");
}

// "5 alive · 1 lost" (or "intact"), or "Run finished" for a completed run.
function saveRunStanding(meta) {
  if (!meta) return "";
  if (meta.finished) return "Run finished";
  const lost = meta.deadCount ? meta.deadCount + " lost" : "intact";
  return (meta.livingCrew != null ? meta.livingCrew + " alive · " : "") + lost;
}

// SUN-CLEAN-LOOK-01: a saved run as its card shows it: where it stands, who's aboard, and the face of somebody who is.
// A scene's question makes no sense away from its scene, so what stands before it is used, or else the place.
function runWhere(meta) {
  if (!meta || meta.finished) return meta ? "This run is finished" : "";
  const head = sceneHead(meta.scene);
  return head ? head.title.replace(/[^.?!]*\?$/, "").trim() || head.place : "";
}
function runAboard(meta) {
  if (!meta || meta.livingCrew == null) return "";
  return `${meta.livingCrew} aboard, ${meta.deadCount ? meta.deadCount + " lost" : "nobody lost"}`;
}
// Whoever the scene is about, if its heading names somebody aboard; else the first who is.
function runFace(meta) {
  if (!meta || !meta.aboard || !meta.aboard.length) return "";
  const where = (sceneHead(meta.scene) || { title: "" }).title;
  return meta.aboard.find(key => where.includes(crewFirstName(key))) || meta.aboard[(meta.slot - 1) % meta.aboard.length];
}
// The dot, the slot's name and its line stay for a screen reader (aria-labelledby); the card is what is seen.
const RUN_RING = `<svg class="run-ring" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.9C6.8 2.7 2.9 6.9 3 12.2c.1 5.3 4.3 8.9 9.3 8.8 5.2-.1 8.8-4.1 8.7-9.2C20.9 6.9 17.3 3.3 11.5 3.3"/></svg>`;
function paintRunCard(prefix, row) {
  const label = document.getElementById(`${prefix}-row-${row.slot}`);
  if (!label || typeof label.querySelector !== "function") return;
  const old = label.querySelectorAll(".run-face, .run-card");
  old.forEach(el => el.remove());
  const meta = row.meta, words = label.querySelector(".saved-runs-row-text");
  words.classList.toggle("sr-only", !!meta);
  label.classList.toggle("is-empty", row.kind === "empty"); // SUN-PLAIN-SCREENS-01
  if (!meta) return;
  const face = runFace(meta), when = formatSaveWhen(meta.savedAt);
  words.insertAdjacentHTML("beforebegin", (face ? `<span class="run-face">${faceCrop(face)}</span>` : "") +
    `<span class="run-card saved-runs-row-text" aria-hidden="true">${row.current ? `<span class="run-here">${RUN_RING}You're here</span>` : ""}` +
    `<span class="saved-runs-row-name">${escapeHtml(runWhere(meta) || row.name)}</span>` +
    `<span class="saved-runs-row-detail">${escapeHtml(runAboard(meta))}</span>` +
    `<span class="saved-runs-row-detail">${escapeHtml([meta.callsign, when].filter(Boolean).join(", "))}</span></span>`);
}

// One slot's row, computed from that slot alone. kind: filled, finished, empty or unreadable.
// current: this is the slot Continue resumes (passed in, so every row compares against one answer).
function savedRunRow(slot, currentSlot) {
  slot = parseSaveSlot(slot);
  if (!slot) return null;
  let readable = false;
  let unreadable = false;
  let meta = null;
  try { readable = hasSave(slot); } catch (e) { readable = false; }
  if (readable) {
    try { meta = getSaveMeta(slot); } catch (e) { meta = null; }
  } else {
    try { unreadable = !!unreadableSaveRaw(slot); } catch (e) { unreadable = false; }
  }
  const row = {
    slot,
    kind: readable ? (meta && meta.finished ? "finished" : "filled") : (unreadable ? "unreadable" : "empty"),
    current: readable && slot === currentSlot,
    name: "",
    detail: "",
    meta
  };
  if (readable) {
    const when = formatSaveWhen(meta && meta.savedAt);
    row.name = saveSlotName(slot, meta);
    row.detail = [saveRunStanding(meta), when ? "saved " + when : ""].filter(Boolean).join(" · ") +
      (row.current ? " · Continue loads this" : "");
  } else if (unreadable) {
    row.name = "Slot " + slot + " · Can't be read by this version";
    row.detail = "Download it to keep a copy. A new run or an import into this slot replaces it.";
  } else {
    row.name = "Slot " + slot + " · Empty";
  }
  return row;
}

function savedRunsDialogOpen() {
  const dialog = document.getElementById("saved-runs");
  return !!(dialog && dialog.classList.contains("visible") && !dialog.classList.contains("hidden"));
}

// The checked row's slot, or null when no row is checked.
function savedRunsSelectedSlot() {
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    const radio = document.getElementById("saved-runs-slot-" + slot);
    if (radio && radio.checked === true) return slot;
  }
  return null;
}

// The row the dialog starts on: the slot Continue resumes, else slot 1.
function savedRunsDefaultSlot() {
  let slot = null;
  try { slot = continueSlot(); } catch (e) { slot = null; }
  return slot || 1;
}

// The slot a dialog action acts on: the checked row. Before the dialog has ever been painted (a
// harness with no markup) that is the row it would start on, never activeSaveSlot.
function savedRunsActionSlot() {
  return savedRunsSelectedSlot() || savedRunsDefaultSlot();
}

// SUN-DELETE-SLOT-01: { slot, bytes } while the delete confirm is open (see "Delete a slot" below).
let savedRunsDeletePending = null;

const SAVED_RUNS_ACTIONS = [
  // [button id, visible when, accessible name]
  ["saved-runs-load", row => row.kind === "filled" || row.kind === "finished", slot => `Load Slot ${slot}`],
  ["btn-export-save", row => row.kind === "filled" || row.kind === "finished", slot => `Export save from Slot ${slot}`],
  ["btn-export-unreadable", row => row.kind === "unreadable", slot => `Download unreadable save from Slot ${slot}`],
  ["btn-import-save", () => true, slot => `Import save into Slot ${slot}`],
  // SUN-DELETE-SLOT-01: a row that holds a run, readable or not.
  ["saved-runs-delete", row => row.kind !== "empty", slot => `Delete Slot ${slot}`]
];

// Paint the rows and the selected row's actions. selectSlot picks a row; without one, an open
// dialog keeps its selection and a closed one returns to its starting row. While the delete confirm
// is open it takes the actions' place (SUN-DELETE-SLOT-01).
function renderSavedRuns(selectSlot) {
  let currentSlot = null;
  try { currentSlot = continueSlot(); } catch (e) { currentSlot = null; }
  const rows = [];
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) rows.push(savedRunRow(slot, currentSlot));
  const selected = parseSaveSlot(selectSlot) ||
    (savedRunsDialogOpen() ? savedRunsSelectedSlot() : null) ||
    currentSlot || 1;
  for (const row of rows) {
    const radio = document.getElementById("saved-runs-slot-" + row.slot);
    if (radio) radio.checked = row.slot === selected;
    const name = document.getElementById("saved-runs-slot-" + row.slot + "-name");
    if (name) name.textContent = row.name;
    const detail = document.getElementById("saved-runs-slot-" + row.slot + "-detail");
    if (detail) {
      detail.textContent = row.detail;
      detail.classList.toggle("hidden", !row.detail);
    }
    const label = document.getElementById("saved-runs-row-" + row.slot);
    if (label && typeof label.setAttribute === "function") label.setAttribute("data-kind", row.kind);
    paintRunCard("saved-runs", row);
  }
  const chosen = rows[selected - 1];
  // SUN-DELETE-SLOT-01: the delete confirm stays only on the row it names, in an open dialog, and only
  // while that slot holds what it held when the confirm opened. Another tab's save or delete of the
  // slot closes it (the storage event repaints the title), says so, and puts focus on the row.
  let changedUnderConfirm = null;
  if (savedRunsDeletePending) {
    const pending = savedRunsDeletePending;
    if (!savedRunsDialogOpen() || selected !== pending.slot) {
      savedRunsDeletePending = null;
    } else if (saveSlotFingerprint(pending.slot) !== pending.bytes) {
      savedRunsDeletePending = null;
      changedUnderConfirm = pending.slot;
    }
  }
  const confirming = !!savedRunsDeletePending;
  for (const [id, visible, name] of SAVED_RUNS_ACTIONS) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.classList.toggle("hidden", confirming || !visible(chosen));
    if (typeof button.setAttribute === "function") button.setAttribute("aria-label", name(selected));
  }
  for (const id of ["export-import-chip", "saved-runs-close"]) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", confirming);
  }
  paintSavedRunsDeleteConfirm();
  if (changedUnderConfirm) {
    flashSaveStatus(savedRunsDeleteChangedNotice(changedUnderConfirm), true, true);
    focusSavedRunsControl("saved-runs-slot-" + changedUnderConfirm);
  }
  // SUN-BLOCKED-STORAGE-01: read-only while saving is off.
  syncSavedRunsReadOnly();
  return { rows, selected, currentSlot };
}

// A radio's change handler: the row it belongs to becomes the selection (and an open delete confirm
// for another row closes).
function selectSavedRunsSlot(slot) {
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  renderSavedRuns(slot);
  return true;
}

// ---------- Delete a slot (SUN-DELETE-SLOT-01, L-052 design S-4) ----------
// O-4 (Manraj 2026-11-25): a slot can be deleted, after a confirm. Delete shows for a row that holds a
// run, readable or not, and opens a confirm in place of the row's actions that names what goes
// ("Delete Slot 2 · Ash? This can't be undone."). Confirming removes every key the slot owns and
// nothing else: its live, staging and backup keys (and legacy v2 for slot 1), its backlog (L-062:
// cleared with the save) and its ship-memory trail of the run in progress (L-054; the endings, forks
// and plates the ship remembers stay). If Continue pointed at the slot, the pointer is removed, so
// Continue resumes the newest run left, or hides when none is left. No key is added.
// The confirm acts on the slot it names while that slot holds what it held when the confirm opened:
// choosing another row, Close, Escape or Cancel closes it, and another tab's change to the slot
// closes it and says so; nothing is deleted then. (savedRunsDeletePending is declared above
// renderSavedRuns, which reads it.)

function savedRunsDeleteConfirmOpen() {
  return !!savedRunsDeletePending;
}

// The confirm's question: what goes, and how to keep a copy first. No crew count (as New run's).
function savedRunsDeleteQuestion(slot) {
  let meta = null;
  try { meta = hasSave(slot) ? getSaveMeta(slot) : null; } catch (e) { meta = null; }
  return meta
    ? `Delete ${saveSlotName(slot, meta)}? This can't be undone. Export it first to keep a copy.`
    : `Delete the unreadable save in Slot ${slot}? This can't be undone. Download it first to keep a copy.`;
}

function paintSavedRunsDeleteConfirm() {
  const pending = savedRunsDeletePending;
  const box = document.getElementById("saved-runs-delete-confirm");
  if (box) {
    box.classList.toggle("hidden", !pending);
    box.classList.toggle("visible", !!pending);
  }
  if (!pending) return;
  const question = document.getElementById("saved-runs-delete-question");
  if (question) question.textContent = savedRunsDeleteQuestion(pending.slot);
  const ok = document.getElementById("saved-runs-delete-ok");
  if (ok) {
    ok.textContent = `Delete Slot ${pending.slot}`;
    if (typeof ok.setAttribute === "function") ok.setAttribute("aria-label", `Delete Slot ${pending.slot}`);
  }
}

function focusSavedRunsControl(id) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains("hidden") || typeof el.focus !== "function") return false;
  el.focus();
  return true;
}

// Delete, the row's action: the confirm for the selected row, if that row holds a run.
function requestDeleteSavedRun() {
  if (!savedRunsDialogOpen() || savingIsOff()) return false; // SUN-BLOCKED-STORAGE-01: read-only
  const slot = savedRunsSelectedSlot();
  if (!slot || !slotHasAnyBytes(slot)) return false;
  savedRunsDeletePending = { slot, bytes: saveSlotFingerprint(slot) };
  renderSavedRuns(slot);
  focusSavedRunsControl("saved-runs-delete-cancel");
  return true;
}

// Cancel and Escape: close the confirm, delete nothing, and put focus back on Delete. Closing the
// dialog passes { focus: false }.
function cancelSavedRunsDelete(opts) {
  const pending = savedRunsDeletePending;
  savedRunsDeletePending = null;
  paintSavedRunsDeleteConfirm();
  if (!pending) return false;
  if (savedRunsDialogOpen()) renderSavedRuns();
  if (!opts || opts.focus !== false) {
    if (!focusSavedRunsControl("saved-runs-delete")) focusSavedRunsControl("saved-runs-slot-" + pending.slot);
  }
  return false;
}

// The confirm's "Delete Slot N": deletes the slot it names, if that slot still holds what it held
// when the confirm opened. Focus goes to the slot's row, which then reads Empty.
function confirmSavedRunsDelete() {
  const pending = savedRunsDeletePending;
  if (!pending || !savedRunsDialogOpen()) return false;
  savedRunsDeletePending = null;
  paintSavedRunsDeleteConfirm();
  const slot = pending.slot;
  let deleted = false;
  if (saveSlotFingerprint(slot) !== pending.bytes) {
    // Another tab saved or changed the slot after the confirm opened (its storage event not yet in).
    refreshTitleResumeUI();
    flashSaveStatus(savedRunsDeleteChangedNotice(slot), true, true);
  } else {
    deleted = deleteSaveSlot(slot);
  }
  renderSavedRuns(slot);
  focusSavedRunsControl("saved-runs-slot-" + slot);
  return deleted;
}

function savedRunsDeleteChangedNotice(slot) {
  return `Slot ${slot} changed in another tab · nothing deleted`;
}

// Removes one slot's save for good. The keys go staging and backup first, then legacy v2, then live,
// so a removal that fails part way most likely leaves the committed save readable. Only once every
// key reads empty do the slot's backlog, its ship-memory trail and a Continue pointer naming it go.
// Says what happened on the save status line; true when the slot is empty.
function deleteSaveSlot(slot) {
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  const keys = saveSlotKeys(slot);
  const order = [keys.staging, keys.backup, keys.legacy, keys.live].filter(Boolean);
  const before = saveSlotBytesNow(slot);
  let gone = true;
  try {
    for (const key of order) localStorage.removeItem(key);
  } catch (e) {
    gone = false;
  }
  try {
    if (order.some(key => localStorage.getItem(key) !== null)) gone = false;
  } catch (e) {
    gone = false;
  }
  remarkNewRunSlot(slot); // SUN-SECOND-TAB-GUARD-01: this tab's own write
  if (!gone) {
    const kept = before !== null && saveSlotBytesNow(slot) === before;
    updateMetaSaveHint();
    // Repaint first, so the title's unreadable-slot line cannot replace the failure.
    refreshTitleResumeUI();
    flashSaveStatus(kept ? `Delete failed · Slot ${slot} kept` : `Delete failed · part of Slot ${slot} is left · try again`, true, true);
    return false;
  }
  // This tab holds nothing in the slot now: to the second-tab guard it is a slot this tab never played.
  delete saveSlotSeen[slot];
  delete saveSlotTaken[slot];
  if (pendingLegacyResume && pendingLegacyResume.slot === slot) pendingLegacyResume = null;
  if (slot === activeSaveSlot) preserveCompletedSlotUntilChoice = false;
  if (readCurrentSlotPointer() === slot) {
    try { localStorage.removeItem(SAVE_POINTER_KEY); } catch (e) { /* continueSlot() passes over an empty slot anyway */ }
  }
  backlogClear(slot); // L-062: cleared with the save
  shipMemoryClearTrail(slot); // L-054: this slot's trail only
  updateMetaSaveHint();
  refreshTitleResumeUI();
  flashSaveStatus(`Slot ${slot} deleted`);
  return true;
}

// "Slot 1", "Slots 1 and 3", "Slots 1, 2 and 3".
function saveSlotList(slots) {
  if (slots.length === 1) return "Slot " + slots[0];
  return "Slots " + inWords(slots);
}

// The title painted afresh, with its New run dialogs closed.
function refreshTitleResumeUI() {
  hideNewRunConfirm();
  hideCommanderCreate();
  paintTitleSaveState();
}

// The title's one line about the run that Continue goes on with. Without one, the prologue stands there.
function paintTitleRun(meta) {
  const line = document.getElementById("title-run"), title = document.getElementById("title-screen");
  if (!line || !title) return;
  line.textContent = !meta ? "" : meta.finished ? "Your last run is finished." : `Your last run: ${runAboard(meta) || "not finished"}.`;
  line.classList.toggle("hidden", !meta);
  title.classList.toggle("has-run", !!meta);
}

// SUN-SECOND-TAB-GUARD-01: the repaint alone, so that another tab's save repaints the title without closing them.
function paintTitleSaveState() {
  const resumeBtn = document.getElementById("btn-resume");
  const resumeMeta = document.getElementById("resume-meta");
  const beginBtn = document.getElementById("btn-begin");
  // SUN-SAVED-RUNS-01: Continue and its line describe the slot Continue resumes. Export, Download
  // unreadable and Import moved into the Saved runs dialog and act on its selected row. New run
  // asks which slot (SUN-NEW-RUN-SLOT-01, engine-dialogs.js).
  const resumeSlot = continueSlot();
  const has = resumeSlot !== null;
  const readable = [];
  const unreadable = [];
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    let isReadable = false;
    let isUnreadable = false;
    try { isReadable = hasSave(slot); } catch (e) { isReadable = false; }
    if (!isReadable) {
      try { isUnreadable = !!unreadableSaveRaw(slot); } catch (e) { isUnreadable = false; }
    }
    if (isReadable) readable.push(slot);
    // The other tab's save ends with another write, and so another repaint; saying "can't be read" now
    // would stick after the slot reads again, over whatever the title was saying.
    if (isUnreadable && !slotMidSaveElsewhere(slot)) unreadable.push(slot);
  }
  if (resumeBtn) {
    if (has) resumeBtn.classList.remove("hidden");
    else resumeBtn.classList.add("hidden");
  }
  if (resumeMeta) {
    if (has) {
      const m = getSaveMeta(resumeSlot);
      const when = formatSaveWhen(m && m.savedAt);
      const paint = String(VERSION);
      // v0.36 · Slot 2 · Ash · 5 alive · 1 lost · Nov 13, 09:58 PM
      resumeMeta.textContent =
        (paint ? "v" + paint + " · " : "") +
        saveSlotName(resumeSlot, m) + " · " +
        (m ? saveRunStanding(m) : "intact") +
        (when ? " · " + when : "");
      resumeMeta.classList.remove("hidden");
      resumeMeta.setAttribute("data-paint", paint);
    } else {
      resumeMeta.classList.add("hidden");
      resumeMeta.textContent = "";
    }
  }
  paintTitleRun(has ? getSaveMeta(resumeSlot) : null);
  const used = readable.length + unreadable.length;
  if (beginBtn) {
    // "New run" when any slot holds a run Continue could load; unreadable bytes alone keep "Begin"
    // (verify's unknown-scene check pins this; Begin still opens the slot picker, which starts on
    // an empty slot).
    beginBtn.textContent = has ? "New run" : "Begin";
  }
  if (unreadable.length) {
    // Name the slots and point to Saved runs, where each has its Download. A new run replaces an
    // unreadable run only if the player picks that slot (SUN-NEW-RUN-SLOT-01), so no line promises it.
    const message = unreadable.length === 1
      ? `A saved run in ${saveSlotList(unreadable)} can't be read by this version · open Saved runs to download it`
      : `The runs in ${saveSlotList(unreadable)} can't be read by this version · open Saved runs to download them`;
    flashSaveStatus(message, true, true);
  } else {
    // SUN-REVIEW-SAVES-01: another tab deleted that run or saved over it, so the line is no longer true.
    clearSaveStatusLines(line => /can't be read by this version · open Saved runs/.test(line));
  }
  const saveChip = document.getElementById("title-save-chip");
  if (saveChip) {
    saveChip.classList.remove("saving-off");
    if (used) {
      saveChip.textContent = `Saved on this device · ${used} of ${SAVE_SLOT_COUNT} slots used`;
      saveChip.classList.remove("hidden");
    } else {
      saveChip.textContent = "";
      saveChip.classList.add("hidden");
    }
  }
  renderSavedRuns();
  // SUN-BLOCKED-STORAGE-01: with saving off, the title says so and offers no saved run.
  syncSavingOffTitle();
}

// SUN-SECOND-TAB-GUARD-01: the storage event fires in every other tab of this origin.
(function wireSaveStorageWatch() {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  window.addEventListener("storage", handleSaveStorageEvent);
})();
