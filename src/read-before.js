// Sunsplitter — read-before.js
// SUN-READ-BEFORE-01 (L-065): with the text on "paced", a paragraph that this browser has already shown
// comes up together with the one before it, so on a second run the taps go to what is new.
//
// - Presentation only. No run state, scene, save, export, choice or ending reads it, and nothing on
//   screen says how much has been read.
// - SUN-DIM-READ-01: once a run has been finished here, such a paragraph is a little darker, so the new ones stand out.
//   The reader setting "Read before" turns that off.
// - Every paragraph still prints, in its place. Only the waiting for a tap is left out.
// - What is kept is a five-character mark for each paragraph, never its words: one string in one key,
//   oldest first. Two different paragraphs share a mark about once in sixty million.
// - Every access is in try/catch. A full or blocked store keeps the marks for this session only, and
//   a save that needs the room takes it (putSaveBytes). "Forget this ship" clears it.

const READ_BEFORE_KEY = "sunsplitter_read_before_v1";
const READ_BEFORE_WIDTH = 5;
const READ_BEFORE_MAX = 12000;
const DIM_READ_KEY = "sunsplitter_dim_read_v1";

let readBeforeMarks = null;
let readBeforeRaw = null; // the stored string that readBeforeMarks was read from
let readBeforeBlocked = false; // the last write failed: the session copy is the newer one

function readBeforeMark(text) {
  const words = String(text || "").replace(/\s+/g, " ").trim();
  let hash = 5381;
  for (let i = 0; i < words.length; i++) hash = (Math.imul(hash, 33) ^ words.charCodeAt(i)) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d) >>> 0;
  return words ? (hash % 36 ** READ_BEFORE_WIDTH).toString(36).padStart(READ_BEFORE_WIDTH, "0") : "";
}

function readBeforeSet() {
  if (readBeforeBlocked && readBeforeMarks) return readBeforeMarks;
  let raw = "";
  try { raw = localStorage.getItem(READ_BEFORE_KEY) || ""; } catch (e) { return readBeforeMarks || (readBeforeMarks = new Set()); }
  if (readBeforeMarks && raw === readBeforeRaw) return readBeforeMarks;
  readBeforeRaw = raw;
  readBeforeMarks = new Set(/^[0-9a-z]*$/.test(raw) && raw.length % READ_BEFORE_WIDTH === 0 ? raw.match(/.{5}/g) || [] : []);
  return readBeforeMarks;
}

function hasReadBefore(text) {
  const mark = readBeforeMark(text);
  return !mark || readBeforeSet().has(mark);
}

// Called with every paragraph of a screen once the last of them is showing.
function noteRead(texts) {
  const marks = readBeforeSet(), before = marks.size;
  for (const text of texts) { const mark = readBeforeMark(text); if (mark) marks.add(mark); }
  if (marks.size === before) return false;
  if (marks.size > READ_BEFORE_MAX) readBeforeMarks = new Set([...marks].slice(-READ_BEFORE_MAX));
  const raw = [...readBeforeMarks].join("");
  try {
    localStorage.setItem(READ_BEFORE_KEY, raw);
    readBeforeRaw = raw;
    readBeforeBlocked = false;
    return true;
  } catch (e) {
    readBeforeBlocked = true;
    return false;
  }
}

// A save found the browser full. True when there was something to give up; the session copy stays.
function readBeforeMakeRoom() {
  try {
    if (localStorage.getItem(READ_BEFORE_KEY) === null) return false;
    readBeforeSet();
    localStorage.removeItem(READ_BEFORE_KEY);
    readBeforeBlocked = true;
    return true;
  } catch (e) {
    return false;
  }
}

function readBeforeForget() {
  readBeforeMarks = new Set();
  readBeforeRaw = "";
  try {
    localStorage.removeItem(READ_BEFORE_KEY);
    readBeforeBlocked = false;
    return true;
  } catch (e) {
    readBeforeBlocked = true;
    return false;
  }
}

// SUN-DIM-READ-01. Called with a screen's paragraphs as it opens, before they count as read.
function dimBlocksRead(blocks) {
  const again = shipMemoryRead().runs > 0;
  for (const block of blocks) block.classList.toggle("read-before", again && hasReadBefore(block.textContent));
}

let dimReadSession = null; // survives a session when storage is blocked
function readDimRead() {
  if (dimReadSession) return dimReadSession;
  try { return localStorage.getItem(DIM_READ_KEY) === "off" ? "off" : "on"; } catch (e) { return "on"; }
}
function syncDimRead() {
  const on = readDimRead() === "on", root = document.documentElement;
  if (root && root.setAttribute) { if (on) root.removeAttribute("data-dim-read"); else root.setAttribute("data-dim-read", "off"); }
  const button = document.getElementById("btn-dim-read"), chip = document.getElementById("dim-read-chip");
  if (button) button.textContent = on ? "Read before: dimmed" : "Read before: as new";
  if (chip) chip.textContent = on ? "Dimmed · on a later run, new text stands out" : "As new · all the text looks the same";
}
function toggleDimRead() {
  dimReadSession = readDimRead() === "on" ? "off" : "on";
  try { localStorage.setItem(DIM_READ_KEY, dimReadSession); } catch (e) { /* storage blocked: this session only */ }
  syncDimRead();
  return dimReadSession;
}
whenPageReady(syncDimRead);
