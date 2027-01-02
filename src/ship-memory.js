// Sunsplitter — ship-memory.js
// SUN-MEMORY-STORE-01 (L-054, owner rulings 2026-11-25): the cross-run ship memory store.
// One localStorage key per browser, separate from the run save and from save slots. It records what
// finished runs reached (endings, crew lost, the five great forks), which plates were on screen, and,
// for the run in progress in each save slot, the trail of hard-call scenes faced (D10).
//
// It never changes an outcome. Nothing in run state, scene files, saves or the export reads it; the
// engine only calls the guarded recorders below. It draws no random numbers. Every storage access is
// in try/catch; when storage is blocked or full the session copy keeps the record for this session,
// and a failed write never retries in a loop or touches another key.
//
// shipMemoryRead() is the one reader. The ship-remembers lines at the end of this file read it
// (SUN-SHIP-REMEMBERS-01); the gallery and the memory board are their own tickets.

const SHIP_MEMORY_KEY = "sunsplitter_ship_memory_v1";
const SHIP_MEMORY_VERSION = 1;
// resolveEnding titles -> ending ids (design §0).
const SHIP_MEMORY_ENDINGS = {
  "The Yellow Circle": "yellow_circle",
  "Landfall": "landfall",
  "The Living Ship": "living_ship",
  "The Quiet Ship": "quiet_ship",
  "Still Burning": "still_burning",
  "Fracture": "fracture",
  "The Long Dark": "long_dark",
  "The Way Back": "way_back" // SUN-TURN-BACK-01 (L-066)
};
const SHIP_MEMORY_ENDING_IDS = Object.values(SHIP_MEMORY_ENDINGS);
const SHIP_MEMORY_CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess", "rourke"];
// The great forks (D1(a) Act 3 crisis path, D2(a) tether catch). Branch values as run state writes them.
const SHIP_MEMORY_FORKS = {
  crisis: ["breath", "custody"],
  vault: ["future", "living", "split", "behind"],
  tether: ["slow", "hard", "push", "bunks"],
  final: ["hold", "comfort", "transmission", "endure", "turn"]
};
// The hard calls (D10): each person's opener and the scene that ends them. A redirected opener is
// never rendered, so it never reaches the trail.
const SHIP_MEMORY_LETHALS = {
  lena: ["act3_lethal_lena_clock", "act3_lethal_lena_end"],
  tomas: ["act3_lethal_tomas_cost", "act3_lethal_tomas_end"],
  elias: ["act3_lethal_elias_order", "act3_lethal_elias_end"],
  mira: ["act3_lethal_mira_board", "act3_lethal_mira_end"]
};
const SHIP_MEMORY_TRAIL_IDS = Object.values(SHIP_MEMORY_LETHALS).flat();
const SHIP_MEMORY_LETHAL_OUTCOMES = ["lived", "lost"];
// Plates are the scene plate and the ending art (design §1). Intro slides, the cinematic bookend,
// crew-sheet portraits and the title ship are not plates for this purpose.
const SHIP_MEMORY_PLATE_ELEMENTS = ["scene-image", "ending-image", "what-remains-image"];
const SHIP_MEMORY_STEM_RE = /^[a-z0-9_]+$/;
const SHIP_MEMORY_PRINT_RE = /^[0-9a-f]{8}$/;
const SHIP_MEMORY_MAX_PLATES = 1024; // above the number of pictures the Gallery can show, which was 311 in January 2027
const SHIP_MEMORY_MAX_PRINTS = 64; // a slot can hold an old ending for a long time, and opening it again isn't another run
const SHIP_MEMORY_MAX_TRAIL = 16;
const SHIP_MEMORY_MAX_COUNT = 1_000_000;
// SUN-SAVED-RUNS-01 (L-054, lead's call): each save slot holds its own run, and runs in different
// slots can interleave, so the in-progress trail is kept per slot: trail = { "1": [...], "2": [...] }.
// A hard call faced in one slot never reaches another slot's run record. A record written before
// slots (trail as a plain list) was slot 1's run, so it reads as slot 1's trail.
const SHIP_MEMORY_TRAIL_SLOTS = ["1", "2", "3"];

// Session copy: the last good value this session read or wrote. Used whenever storage throws, and
// in preference to storage once a write has failed, so a blocked or full store still remembers this
// session. shipMemoryRawSeen is the stored string the copy was parsed from (skips re-parsing).
let shipMemorySession = null;
let shipMemoryRawSeen = undefined;
let shipMemoryWriteFailed = false;
// SUN-REVIEW-GPT-SAVES-01: the changes that storage hasn't taken yet. The next write puts them on what is stored by then, so
// that a run which another tab finished in the meantime stays.
let shipMemoryPending = [];
// A stored value from a newer version (v > 1): read nothing, write nothing, no downgrade clobber.
let shipMemoryForeign = false;

function shipMemoryEmpty() {
  return {
    v: SHIP_MEMORY_VERSION,
    runs: 0,
    endings: {},
    lost: {},
    plates: [],
    forks: { crisis: {}, vault: {}, tether: {}, lethal: {}, final: {} },
    last: null,
    prints: [],
    trail: {},
    kept: [], // SUN-SHELF-01: the keepsakes on the shelf, in the order they were first left
    night: { found: [], answer: "" } // SUN-FIRST-NIGHT-01: what runs found out about the first night, and what the player says it was
  };
}

function shipMemoryIsObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function shipMemoryCount(value) {
  return Number.isInteger(value) && value > 0 ? Math.min(value, SHIP_MEMORY_MAX_COUNT) : 0;
}

// Keep only allowed keys whose values are positive integer counts.
function shipMemoryCounts(source, allowed) {
  const out = {};
  if (!shipMemoryIsObject(source)) return out;
  // Source order is kept: it is first-reached order (the memory board orders tiles by it).
  for (const key of Object.keys(source)) {
    if (!allowed.includes(key)) continue;
    const count = shipMemoryCount(source[key]);
    if (count) out[key] = count;
  }
  return out;
}

function shipMemoryUniqueList(source, keep, cap) {
  const out = [];
  if (!Array.isArray(source)) return out;
  for (const item of source) {
    if (typeof item !== "string" || !keep(item) || out.includes(item)) continue;
    out.push(item);
  }
  return cap ? out.slice(-cap) : out;
}

function shipMemoryPlateStemAllowed(stem) {
  // D6(a): ART-R2 people-free fallback plates are not recorded.
  return SHIP_MEMORY_STEM_RE.test(stem) && !stem.startsWith("art_r2_");
}

function shipMemoryLastForks(source) {
  const out = {};
  if (!shipMemoryIsObject(source)) return out;
  for (const [fork, branches] of Object.entries(SHIP_MEMORY_FORKS)) {
    if (branches.includes(source[fork])) out[fork] = source[fork];
  }
  if (shipMemoryIsObject(source.lethal)) {
    const lethal = {};
    for (const who of Object.keys(SHIP_MEMORY_LETHALS)) {
      if (SHIP_MEMORY_LETHAL_OUTCOMES.includes(source.lethal[who])) lethal[who] = source.lethal[who];
    }
    if (Object.keys(lethal).length) out.lethal = lethal;
  }
  return out;
}

// Salvage a parsed value field by field. Unknown ending ids, non-crew keys, bad stems, non-integer
// counts and unknown fork branches are dropped. Returns null for a newer version.
function shipMemorySanitize(parsed) {
  const clean = shipMemoryEmpty();
  if (!shipMemoryIsObject(parsed)) return clean;
  if (typeof parsed.v === "number" && parsed.v > SHIP_MEMORY_VERSION) return null;
  clean.runs = shipMemoryCount(parsed.runs);
  clean.endings = shipMemoryCounts(parsed.endings, SHIP_MEMORY_ENDING_IDS);
  clean.lost = shipMemoryCounts(parsed.lost, SHIP_MEMORY_CREW);
  clean.plates = shipMemoryUniqueList(parsed.plates, shipMemoryPlateStemAllowed).slice(0, SHIP_MEMORY_MAX_PLATES);
  const forks = shipMemoryIsObject(parsed.forks) ? parsed.forks : {};
  for (const [fork, branches] of Object.entries(SHIP_MEMORY_FORKS)) {
    clean.forks[fork] = shipMemoryCounts(forks[fork], branches);
  }
  if (shipMemoryIsObject(forks.lethal)) {
    for (const who of Object.keys(SHIP_MEMORY_LETHALS)) {
      const counts = shipMemoryCounts(forks.lethal[who], SHIP_MEMORY_LETHAL_OUTCOMES);
      if (Object.keys(counts).length) clean.forks.lethal[who] = counts;
    }
  }
  if (shipMemoryIsObject(parsed.last) && SHIP_MEMORY_ENDING_IDS.includes(parsed.last.ending)) {
    clean.last = {
      ending: parsed.last.ending,
      lost: shipMemoryUniqueList(parsed.last.lost, key => SHIP_MEMORY_CREW.includes(key)),
      forks: shipMemoryLastForks(parsed.last.forks)
    };
    const left = shipMemoryKept(parsed.last.kept);
    if (left.length) clean.last.kept = left;
    const line = shipMemoryLogLine(parsed.last.line);
    if (line) clean.last.line = line;
  }
  clean.prints = shipMemoryUniqueList(parsed.prints, print => SHIP_MEMORY_PRINT_RE.test(print), SHIP_MEMORY_MAX_PRINTS);
  clean.kept = shipMemoryKept(parsed.kept);
  if (shipMemoryIsObject(parsed.night)) {
    clean.night.found = shipMemoryUniqueList(parsed.night.found, id => NIGHT_IDS.includes(id));
    if (Object.keys(NIGHT_ANSWERS).includes(parsed.night.answer)) clean.night.answer = parsed.night.answer;
  }
  if (Array.isArray(parsed.trail)) {
    const list = shipMemoryTrailList(parsed.trail);
    if (list.length) clean.trail["1"] = list;
  } else if (shipMemoryIsObject(parsed.trail)) {
    for (const key of SHIP_MEMORY_TRAIL_SLOTS) {
      const list = shipMemoryTrailList(parsed.trail[key]);
      if (list.length) clean.trail[key] = list;
    }
  }
  return clean;
}

// SUN-LOG-LINE-01: what the player wrote in the log at the end of the last run, as one plain line, or "".
const LOG_LINE_MAX = 100;
function shipMemoryLogLine(source) {
  if (typeof source !== "string") return "";
  return [...source.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim()].slice(0, LOG_LINE_MAX).join("").trim();
}

// SUN-SHELF-01: ids that src/keepsakes.js knows, each once.
function shipMemoryKept(source) {
  return shipMemoryUniqueList(source, id => KEEPSAKE_IDS.includes(id));
}

function shipMemoryTrailList(source) {
  return shipMemoryUniqueList(source, id => SHIP_MEMORY_TRAIL_IDS.includes(id)).slice(0, SHIP_MEMORY_MAX_TRAIL);
}

// The trail key for a save slot: "1", "2" or "3". Left out, the slot this tab plays; a value that
// names no slot gives null, and the trail recorders then write nothing.
function shipMemoryTrailSlot(slot) {
  const value = slot === undefined ? activeSaveSlot : slot;
  const key = typeof value === "number" || typeof value === "string" ? String(value) : "";
  return SHIP_MEMORY_TRAIL_SLOTS.includes(key) ? key : null;
}

function shipMemoryClone(value) {
  return JSON.parse(JSON.stringify(value));
}

// The one reader. Returns a sanitized copy; a missing, unparsable or newer-version value reads as
// empty. Never throws.
function shipMemoryRead() {
  return shipMemoryClone(shipMemoryCurrent());
}

function shipMemoryCurrent() {
  if (shipMemoryWriteFailed && shipMemorySession) return shipMemorySession;
  let raw;
  try {
    raw = localStorage.getItem(SHIP_MEMORY_KEY);
  } catch (e) {
    // Blocked storage: this session's copy, or empty.
    return shipMemorySession || (shipMemorySession = shipMemoryEmpty());
  }
  if (raw === shipMemoryRawSeen && shipMemorySession) return shipMemorySession;
  let parsed = null;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
  }
  const clean = shipMemorySanitize(parsed);
  shipMemoryForeign = clean === null;
  shipMemorySession = clean || shipMemoryEmpty();
  shipMemoryRawSeen = raw;
  return shipMemorySession;
}

// Writes only this key. On failure the session copy keeps the change for this session; the next
// record tries storage once more (one attempt per record, never a loop).
function shipMemoryWrite(next) {
  if (shipMemoryForeign) return false;
  shipMemorySession = next;
  let raw;
  try {
    raw = JSON.stringify(next);
    localStorage.setItem(SHIP_MEMORY_KEY, raw);
  } catch (e) {
    shipMemoryWriteFailed = true;
    return false;
  }
  shipMemoryWriteFailed = false;
  shipMemoryRawSeen = raw;
  return true;
}

// Apply a change to a working copy and write it if anything changed. Never throws into play.
function shipMemoryUpdate(change) {
  try {
    const memory = shipMemoryCurrent();
    if (shipMemoryForeign) return false;
    let next = shipMemoryClone(memory);
    if (!change(next)) return false;
    if (shipMemoryWriteFailed) next = shipMemoryCaughtUp(next, change);
    const written = !!next && shipMemoryWrite(next);
    if (written) shipMemoryPending = [];
    else shipMemoryPending.push(change);
    return written;
  } catch (e) {
    return false;
  }
}

// After a write that failed: this session's copy with the change in it, or, when another tab has written since, what is
// stored now with everything that is waiting put on top. Null for a newer version's value.
function shipMemoryCaughtUp(mine, change) {
  let raw;
  try { raw = localStorage.getItem(SHIP_MEMORY_KEY); } catch (e) { return mine; }
  if (raw === shipMemoryRawSeen) return mine;
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch (e) { /* unreadable: starts empty, as in shipMemoryCurrent */ }
  const stored = shipMemorySanitize(parsed);
  if (!stored) return null;
  if (raw === null && shipMemoryRawSeen) shipMemoryPending = []; // another tab was told to forget the ship
  for (const waiting of [...shipMemoryPending, change]) waiting(stored);
  return stored;
}

// SUN-LOG-LINE-01: keeps the line with the last finished run, so the next one to finish starts a clean page, and
// "Forget this ship" takes it too. An empty line takes it out again. It never leaves the device and is in no save.
function shipMemoryWriteLogLine(text) {
  const line = shipMemoryLogLine(text);
  let kept = false, run;
  shipMemoryUpdate(memory => {
    if (!memory.last) return false;
    const now = memory.prints[memory.prints.length - 1];
    if ((run = run || now) !== now) return false; // another run has finished since: the line isn't about that one
    kept = true;
    if (line === (memory.last.line || "")) return false;
    if (line) memory.last.line = line;
    else delete memory.last.line;
    return true;
  });
  return kept && !shipMemoryWriteFailed;
}

// SUN-MEMORY-BOARD-01 (D8(a)): "Forget this ship". Removes this key and nothing else: no save, no
// setting, not the tone acknowledgement. A newer version's value (v > 1) is left alone, like every
// other write. When storage is blocked the session copy is emptied, so this session forgets too.
function shipMemoryForget() {
  try {
    shipMemoryCurrent();
    if (shipMemoryForeign) return false;
  } catch (e) { /* storage unreadable: forget the session copy below */ }
  try {
    localStorage.removeItem(SHIP_MEMORY_KEY);
  } catch (e) {
    shipMemoryWriteFailed = true;
    return false; // the session's copy stays too, or the button to try again would be gone
  }
  shipMemorySession = shipMemoryEmpty();
  shipMemoryPending = [];
  shipMemoryWriteFailed = false;
  shipMemoryRawSeen = null;
  return true;
}

function shipMemoryPlateStem(src) {
  if (typeof src !== "string" || !src) return "";
  const path = src.split(/[?#]/)[0];
  const match = /(?:^|\/)images\/([^/]+)\.(?:jpe?g|png|webp)$/i.exec(path);
  return match ? match[1] : "";
}

// Plate seen. Called from setManagedImageSource, the one place every managed picture is set, with
// the file the element was just given: for the scene plate that is resolveSceneImage's answer, so
// the face gate has already run and a blocked plate's fallback is what is recorded. Prefetch uses
// detached Image objects and never reaches this. Other managed elements (intro and cinematic art,
// crew-sheet portraits, the title ship) are not plates and are ignored.
function shipMemoryNotePlate(img, src) {
  if (!img || !SHIP_MEMORY_PLATE_ELEMENTS.includes(img.id)) return false;
  const stem = shipMemoryPlateStem(src);
  if (!stem || !shipMemoryPlateStemAllowed(stem)) return false;
  return shipMemoryUpdate(memory => {
    if (memory.plates.includes(stem) || memory.plates.length >= SHIP_MEMORY_MAX_PLATES) return false;
    memory.plates.push(stem);
    return true;
  });
}

// Hard-call trail (D10). Called from showScene once a scene has passed its onEnter redirect check,
// with the save slot the run plays in.
function shipMemoryNoteScene(id, slot) {
  if (!SHIP_MEMORY_TRAIL_IDS.includes(id)) return false;
  const key = shipMemoryTrailSlot(slot);
  if (!key) return false;
  return shipMemoryUpdate(memory => {
    const trail = memory.trail[key] || [];
    if (trail.includes(id) || trail.length >= SHIP_MEMORY_MAX_TRAIL) return false;
    memory.trail[key] = trail.concat(id);
    return true;
  });
}

// A fresh run (beginFreshCampaign) or an import into a slot starts that slot with no hard calls
// faced. Other slots' trails stay.
function shipMemoryClearTrail(slot) {
  const key = shipMemoryTrailSlot(slot);
  if (!key) return false;
  return shipMemoryUpdate(memory => {
    if (!memory.trail[key]) return false;
    delete memory.trail[key];
    return true;
  });
}

// Stable JSON with sorted object keys, so a snapshot that round-trips through a save prints the same.
function shipMemoryStableJson(value) {
  if (Array.isArray(value)) return `[${value.map(shipMemoryStableJson).join(",")}]`;
  if (shipMemoryIsObject(value)) {
    return `{${Object.keys(value).sort().filter(key => value[key] !== undefined)
      .map(key => `${JSON.stringify(key)}:${shipMemoryStableJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value === undefined ? null : value);
}

// djb2 of the run snapshot without savedAt, as 8 hex digits.
function shipMemoryRunPrint() {
  const snap = snapshotState();
  delete snap.savedAt;
  const text = shipMemoryStableJson(snap);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 33) + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// SUN-REVIEW-GPT-SAVES-01: is the ending on screen the last run that finished? An older one can be opened from its slot.
function shipMemoryLastIsThisRun() {
  try {
    const { prints } = shipMemoryCurrent();
    return prints[prints.length - 1] === shipMemoryRunPrint();
  } catch (e) {
    return true;
  }
}

// The five forks this run took, from run state plus the trail. A fork the run never reached is absent.
function shipMemoryRunForks(trail) {
  const flags = state.flags || {};
  const forks = {};
  if (SHIP_MEMORY_FORKS.crisis.includes(state.crisisPath)) forks.crisis = state.crisisPath;
  if (SHIP_MEMORY_FORKS.vault.includes(flags.vault_sacrifice)) forks.vault = flags.vault_sacrifice;
  const tether = flags.tether_rushed ? "hard" : flags.water_vented ? "slow" : ["push", "bunks"].find(gaveOther); // the last two: other-orders.js
  if (tether) forks.tether = tether;
  const lethal = {};
  for (const [who, [opener, end]] of Object.entries(SHIP_MEMORY_LETHALS)) {
    if (!trail.includes(opener) && !trail.includes(end)) continue;
    // Lost when the call's own death scene rendered, or when the person faced it and is not alive
    // at the end: a dead person is never recorded as having come back.
    const alive = isAlive(who);
    lethal[who] = trail.includes(end) || !alive ? "lost" : "lived";
  }
  if (Object.keys(lethal).length) forks.lethal = lethal;
  if (SHIP_MEMORY_FORKS.final.includes(flags.final)) forks.final = flags.final;
  return forks;
}

// Run end. Called at the end of resolveEnding with the ending title and the run's save slot; only
// that slot's trail feeds the record, and only it is cleared. A Continue of a completed slot
// re-runs resolveEnding on the same snapshot; its print is already in prints, so nothing is counted twice.
function shipMemoryRecordRun(title, slot) {
  const ending = SHIP_MEMORY_ENDINGS[title];
  if (!ending) return false;
  let print;
  try { print = shipMemoryRunPrint(); } catch (e) { return false; }
  let run = null; // read from the run once: storage may take this change later, in the middle of another run
  return shipMemoryUpdate(memory => {
    if (memory.prints.includes(print)) return false;
    const key = shipMemoryTrailSlot(slot);
    const trail = key && memory.trail[key] ? memory.trail[key].slice() : [];
    run = run || {
      forks: shipMemoryRunForks(trail),
      lost: (state.dead || []).filter((key, index, list) => SHIP_MEMORY_CREW.includes(key) && list.indexOf(key) === index),
      left: keepsakesOf(state.flags),
      night: ["night_known", "night_found"].flatMap(flag => nightList((state.flags || {})[flag])) // SUN-FIRST-NIGHT-01
    };
    const { forks, lost, left, night } = run;
    memory.runs = Math.min(memory.runs + 1, SHIP_MEMORY_MAX_COUNT);
    memory.endings[ending] = Math.min((memory.endings[ending] || 0) + 1, SHIP_MEMORY_MAX_COUNT);
    for (const key of lost) memory.lost[key] = Math.min((memory.lost[key] || 0) + 1, SHIP_MEMORY_MAX_COUNT);
    for (const fork of Object.keys(SHIP_MEMORY_FORKS)) {
      const branch = forks[fork];
      if (branch) memory.forks[fork][branch] = Math.min((memory.forks[fork][branch] || 0) + 1, SHIP_MEMORY_MAX_COUNT);
    }
    for (const [who, outcome] of Object.entries(forks.lethal || {})) {
      const counts = memory.forks.lethal[who] || (memory.forks.lethal[who] = {});
      counts[outcome] = Math.min((counts[outcome] || 0) + 1, SHIP_MEMORY_MAX_COUNT);
    }
    memory.last = { ending, lost, forks };
    if (left.length) memory.last.kept = left;
    memory.kept = shipMemoryKept([...memory.kept, ...left]);
    memory.night.found = [...new Set([...memory.night.found, ...night])];
    memory.prints = memory.prints.concat(print).slice(-SHIP_MEMORY_MAX_PRINTS);
    if (key) delete memory.trail[key];
    return true;
  });
}

// SUN-FIRST-NIGHT-01: the player's answer on the memory board. It can be changed as often as they like.
function shipMemoryAnswerNight(answer) {
  if (!Object.keys(NIGHT_ANSWERS).includes(answer)) return false;
  return shipMemoryUpdate(memory => {
    if (memory.night.answer === answer) return false;
    memory.night.answer = answer;
    return true;
  });
}

// ─── SUN-SHIP-REMEMBERS-01 (L-054, ROADMAP §14A Wave 2 workstream 5): the ship remembers ───
// On a later run a few lines acknowledge earlier endings, at three points: the title, the tone
// screen (seen after the first run only through "Revisit content notice"; D11 kept it), and one
// paragraph in the wake of a fresh run. Never on an ending, What Remains or the cinematic. Each line
// is fixed per ending (no randomness), names no crew member, prints no count and points at no choice.
// The engine places them; these three functions read it, and
// shipRemembersEchoLine below (SUN-SHIP-ECHOES-01) places the lines further into a run.

// Title: every ending reached overrides the last ending's line.
const SHIP_REMEMBERS_TITLE_ALL = "The ship has ended every way it knows. It wakes you anyway.";
const SHIP_REMEMBERS_TITLE = {
  yellow_circle: "Under the primer on one bulkhead: something round, something yellow. No one claims it.",
  landfall: "The navigation cache holds a course to a cold world. No one remembers laying it in.",
  living_ship: "The habitation decks have run warm before. The vault remembers what that cost.",
  quiet_ship: "The observation blister has watched the last light go out before.",
  still_burning: "The ship has carried a crew that held together. It keeps no record of how.",
  fracture: "The hull remembers a crew that stopped moving as one.",
  long_dark: "The Sunsplitter has pushed through the black before. One more day, then the next.",
  way_back: "The ship has turned around before. It did not write down what it found."
};
// Tone screen: one line for any later run.
const SHIP_REMEMBERS_TONE = "You have commanded this ship before. It will not go easier for that.";
// Wake: one paragraph after the scene's own, keyed to the last ending. Each is true of every fresh
// wake (the medical bay's ozone and blood, its status board, nobody yet spoken, nothing yellow on the
// bulkheads) and is only the Commander's own sense of it: no one else is said to be present or to
// remember. None repeats the wake's closing "this room".
const SHIP_REMEMBERS_WAKE = {
  yellow_circle: "There is nothing yellow on these bulkheads. You look for it anyway.",
  landfall: "You carry a heading, exact and cold. Nothing on the status board explains it.",
  living_ship: "For a moment the bay is warm and full of people arguing over food. Then it is ozone and blood again.",
  quiet_ship: "You find yourself listening for the systems to fail one by one. For now, they run.",
  still_burning: "Something in you expects these people to hold. You have no grounds for it yet.",
  fracture: "Before anyone has spoken, you are listening for where this crew will split.",
  long_dark: "Before you have even sat up, you are thinking about the next day, and the one after it.",
  way_back: "You wake with your head turned aft, as if somebody had just said: there."
};

// The last ending's line from a table, or "" when no run has finished. Never throws into play.
function shipRemembersLastLine(memory, table) {
  if (!memory || !memory.runs || !memory.last) return "";
  return table[memory.last.ending] || "";
}

function shipRemembersTitleLine() {
  try {
    const memory = shipMemoryRead();
    if (!memory.runs) return "";
    if (SHIP_MEMORY_ENDING_IDS.every(id => memory.endings[id])) return SHIP_REMEMBERS_TITLE_ALL;
    return shipRemembersLastLine(memory, SHIP_REMEMBERS_TITLE);
  } catch (e) {
    return "";
  }
}

function shipRemembersToneLine() {
  try {
    return shipMemoryRead().runs ? SHIP_REMEMBERS_TONE : "";
  } catch (e) {
    return "";
  }
}

function shipRemembersWakeLine() {
  try {
    return shipRemembersLastLine(shipMemoryRead(), SHIP_REMEMBERS_WAKE);
  } catch (e) {
    return "";
  }
}

// ─── SUN-SHIP-ECHOES-01 (L-065, L-054): the last run, felt again at the places it turned ───
// One line under the scene's own text when this run reaches a place where the
// last finished run did something the ship still holds: an entry in the command log, the vault, the
// tether, the crisis, a hard call, the last order, and the first sight of someone who was lost then.
// The log entry is the player's own when they left one on What Remains (SUN-LOG-LINE-01).
// Fixed per fact, no randomness and no count. A line says what was done before and never which order is
// better. It is only the Commander's own sense: nobody aboard remembers, and no lost person is named.
// It changes no choice, cost or outcome. A run that has nothing in common with the last one sees the log entry only.
const SHIP_ECHO_LOG = {
  yellow_circle: "\"Leave the circle where they painted it.\"",
  landfall: "\"The ground holds. Mind the wind.\"",
  living_ship: "\"They ate at one table. Ask me what I paid for the table.\"",
  quiet_ship: "\"Nobody left to hand the watch to. I have left a light on.\"",
  still_burning: "\"All present who could be. Carry on.\"",
  fracture: "\"They have stopped using each other's names.\"",
  long_dark: "\"One more day. I have written this before.\"",
  way_back: "\"We went back to look. I have left the next page for whoever reads this.\""
};
const SHIP_ECHO_VAULT = {
  future: "Your hand already knows this switch. The last time, it chose the ones who had not been born, and you listened to the corridor afterwards.",
  living: "Your hand already knows this switch. The last time, it chose the ones who were breathing, and afterwards you did not go down to the vault for a long while.",
  split: "Your hand already knows this switch. The last time, it tried to choose both.",
  behind: "Your hand already knows this switch. The last time, it let the ring freeze, and you all slept behind the vault."
};
const SHIP_ECHO_TETHER = {
  slow: "You have watched a green light come in on this line before. It came in slowly, and you heard the water go.",
  hard: "You have watched a green light come in on this line before. Your knees remember the deck when it hit.",
  push: "You have watched a green light come in on this line before. It had pushed itself off, on its own air, and you waited.",
  bunks: "You have watched a green light come in on this line before. You had thrown out the empty bunks to slow down for it."
};
const SHIP_ECHO_CRISIS = {
  act3_crisis_declare: { // SUN-OPEN-PATHS-01: both failures are on the board, and the pump goes to one of them
    breath: "You have given this pump away before. The last time it went on the vault, and you counted breaths.",
    custody: "You have given this pump away before. The last time it went on the air, and your palm learned how warm that hatch can be."
  }
};
const SHIP_ECHO_CALL = {
  lost: "You have been asked this before. The last time, it ended with an empty bunk.",
  lived: "You have been asked this before. The last time, everybody walked out. It does not feel like a promise."
};
const SHIP_ECHO_FINAL = {
  hold: "The last time you stood here, you gave the ship a heading.",
  comfort: "The last time you stood here, you gave the ship no heading at all, and told them to be comfortable.",
  transmission: "The last time you stood here, you sent one message into the dark, and went quiet.",
  endure: "The last time you stood here, you asked for one more day.",
  turn: "The last time you stood here, you ordered the ship turned around."
};
const SHIP_ECHO_LOST = {
  intro_lena: ["lena", "For a second you are so glad to see her that you do not know what to do with your face. You cannot think why."],
  intro_elias: ["elias", "You had been certain, for no reason you could give, that you would never hear that voice again."],
  act2_tether_dock: ["tomas", "You had been smiling before the hatch opened. You had no reason to be sure that anybody was behind it."],
  act3_reckoning_cut: ["jiro", "You have the feeling that you have been late for this man before."],
  vess_boarding: ["vess", "She is a stranger. You want very badly to tell her that you are sorry."]
};

// SUN-FIRST-NIGHT-01: Rourke on the table, once the player has worked out what he was doing at the ring.
const SHIP_ECHO_NIGHT = "You look at his hands. There's a burn across both of the palms, about as wide as a line. You find that you had expected it.";

// SUN-NEW-CODE-REVIEW-01: nothing is asked twice in one run. The vault screen after the switch is
// thrown and the last order after an aborted burn are the same scenes again, so is the last order after the
// form has been read (SUN-ENDINGS-EARNED-01), and a hard call whose
// words another hard call of this run has already used stays quiet. A resume prints what the screen printed.
function shipEchoSpent(id) {
  const flags = state.flags || {};
  return (id === "vault_sacrifice" && !!flags.vault_sacrifice) || (id === "final_choice" && (flags.patch === "aborted" || !!flags.form));
}

function shipEchoCallLine(memory, id) {
  const calls = memory.last.forks.lethal || {};
  const lineAt = scene => {
    const who = Object.keys(SHIP_MEMORY_LETHALS).find(key => SHIP_MEMORY_LETHALS[key][0] === scene);
    return who ? SHIP_ECHO_CALL[calls[who]] || "" : "";
  };
  const line = lineAt(id);
  const trail = memory.trail[shipMemoryTrailSlot(runTrailSaveSlot())] || [];
  const earlier = trail.includes(id) ? trail.slice(0, trail.indexOf(id)) : [];
  return line && earlier.some(lineAt) ? "" : line;
}

// SUN-THIRD-READING-01: at most two of these in a run, besides the log entry and Rourke's hands. A run used to have up to
// seven. The places take turns, by how many runs the ship holds, so the next run feels it somewhere else. Read-only.
const SHIP_ECHO_TURNS = [
  { at: ["vault_sacrifice"], held: last => !!SHIP_ECHO_VAULT[last.forks.vault] },
  { at: Object.keys(SHIP_ECHO_LOST), held: last => !!shipEchoLost(last) },
  { at: Object.values(SHIP_MEMORY_LETHALS).map(call => call[0]), held: last => Object.values(last.forks.lethal || {}).some(end => SHIP_ECHO_CALL[end]) },
  { at: ["final_choice"], held: last => !!SHIP_ECHO_FINAL[last.forks.final] },
  { at: ["act2_tether_sighting"], held: last => !!SHIP_ECHO_TETHER[last.forks.tether] },
  { at: Object.keys(SHIP_ECHO_CRISIS), held: last => ["breath", "custody"].includes(last.forks.crisis) }
];
// Of everybody who was lost, the first one that a run can meet.
function shipEchoLost(last) { return Object.keys(SHIP_ECHO_LOST).find(scene => last.lost.includes(SHIP_ECHO_LOST[scene][0])); }
function shipEchoTurn(memory, id) {
  const held = SHIP_ECHO_TURNS.filter(place => place.held(memory.last)), first = memory.runs % held.length;
  return held.some((place, i) => (i === first || i === (first + Math.ceil(held.length / 2)) % held.length) && place.at.includes(id));
}

function shipRemembersEchoLine(id) {
  try {
    if (shipEchoSpent(id)) return "";
    const memory = shipMemoryRead();
    const last = memory.runs ? memory.last : null;
    if (!last) return "";
    if (id === "dying") return nightSolved(memory.night) ? SHIP_ECHO_NIGHT : "";
    if (id === "status") return `One line in the command log is older than your first entry. There is no date on it, and it is in your handwriting: ${last.line ? `"${last.line}"` : SHIP_ECHO_LOG[last.ending]}`;
    if (!shipEchoTurn(memory, id)) return "";
    if (id === "vault_sacrifice") return SHIP_ECHO_VAULT[last.forks.vault] || "";
    if (id === "act2_tether_sighting") return SHIP_ECHO_TETHER[last.forks.tether] || "";
    if (id === "final_choice") return SHIP_ECHO_FINAL[last.forks.final] || "";
    if (Object.prototype.hasOwnProperty.call(SHIP_ECHO_CRISIS, id)) return SHIP_ECHO_CRISIS[id][last.forks.crisis] || "";
    if (Object.prototype.hasOwnProperty.call(SHIP_ECHO_LOST, id)) return shipEchoLost(last) === id ? SHIP_ECHO_LOST[id][1] : "";
    return shipEchoCallLine(memory, id);
  } catch (e) {
    return "";
  }
}
