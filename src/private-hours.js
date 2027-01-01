// Sunsplitter — private-hours.js
// SUN-READ-AGAIN-01 (L-065, L-054): the private hours and endings this browser has played, kept as they
// were printed, to read again from the Gallery.
//
// - Reached from the Gallery only, so never inside a run (L-047). Read-only: nothing is replayed,
//   no choice is offered, and no run state, scene, save, export or ending reads it.
// - Shows only what a player has reached. No locked rows, no count and no total, as in the gallery.
// - One sitting is one row: the first private screen and the private screens that follow straight on
//   from it, each with its picture, its text, the order given and the answer to it. Playing the same
//   hour again with the same person replaces the row.
// - It keeps the text as printed, so an hour with someone who died later in that run, or in another,
//   stays (D5(a), as pictures do).
// - Pictures go through setManagedImageSource, so "Cover nudity in pictures" covers them, and only a
//   plate the gallery would allow is shown (L-025).
// - SUN-NOTEBOOK-02: a crew notebook read after an ending is kept here too, the last one read from each person.
// - One key per browser: { v, hours: [{ k, w, parts: [{ s, t, i, c, a }] }], endings: { title: { t, i } }, notes: { who: text } }.
//   Every access is in try/catch. A failed write keeps the session copy and touches no other key.
//   "Forget this ship" clears it.

const PRIVATE_HOURS_KEY = "sunsplitter_private_hours_v1";
const PRIVATE_HOURS_VERSION = 1;
const PRIVATE_HOURS_MAX = 120;
const PRIVATE_HOURS_MAX_PARTS = 8;
const PRIVATE_HOURS_MAX_TEXT = 8000;

// Every private screen: who it is with, and the name of the hour when a sitting starts there.
const PRIVATE_HOURS = {
  romance_lena_1: ["lena", "The observation blister"],
  romance_lena_sex: ["lena", "Against the glass"],
  lena_shower: ["lena", "The shower"],
  bond_lena: ["lena", "Medical, after hours"],
  pursuit_lena: ["lena", "Under the medical coat"],
  pursuit_lena_sex: ["lena", "The second time"],
  lena_rear: ["lena", "The treatment bay"],
  prom_make_lena_ag: ["lena", "Baseline sixty-two"],
  prom_r_lena_ag: ["lena", "Baseline sixty-two"],
  offshift_lena: ["lena", "The last off-shift"],
  lena_last_hour: ["lena", "The last hour"],
  bond_mira: ["mira", "The drive bay"],
  romance_mira_1: ["mira", "Against the console"],
  mira_shower: ["mira", "Four minutes of hot water"],
  pursuit_mira: ["mira", "The unlocked hatch"],
  pursuit_mira_sex: ["mira", "Ozone"],
  mira_rear: ["mira", "The drive bay, later"],
  offshift_mira: ["mira", "The last off-shift"],
  mira_root_cause: ["mira", "Root cause"],
  mira_root_cause_logged: ["mira", "Root cause"],
  bond_amara: ["amara", "Between the trays"],
  romance_amara_1: ["amara", "The locked bay"],
  pursuit_amara: ["amara", "The key around her neck"],
  pursuit_amara_sex: ["amara", "Damp green"],
  amara_rear: ["amara", "Under the grow lamps"],
  prom_make_amara_ag: ["amara", "What she asked for after"],
  prom_r_amara_ag: ["amara", "What she asked for after"],
  amara_rows: ["amara", "The spare lamp"],
  offshift_amara: ["amara", "The last off-shift"],
  amara_page: ["amara", "The page"],
  amara_page_reply: ["amara", "The page"],
  bond_sela: ["sela", "The bulkhead"],
  romance_sela_1: ["sela", "Pigment"],
  pursuit_sela: ["sela", "The plate between you"],
  pursuit_sela_sex: ["sela", "Folded once"],
  sela_rear: ["sela", "The bulkhead, later"],
  offshift_sela: ["sela", "The last off-shift"],
  sela_past_amber: ["sela", "Past amber"],
  sela_past_amber_reply: ["sela", "Past amber"],
  romance_amara_tomas: ["amara_tomas", "The three of you"],
  romance_amara_tomas_sex: ["amara_tomas", "The three of you"],
  bond_elias: ["elias", "Two measures"],
  bond_elias_mending: ["elias", "The torn cuff"],
  offshift_elias: ["elias", "The last off-shift"],
  bond_tomas: ["tomas", "The thin pack of cards"],
  offshift_tomas: ["tomas", "The last off-shift"],
  offshift_tomas_r: ["tomas", "The last off-shift"],
  bond_jiro: ["jiro", "The star tracker"],
  bond_jiro_distance: ["jiro", "Forty seconds"],
  jiro_gap: ["jiro", "Day fourteen"],
  jiro_gap_watch: ["jiro", "The four o'clock fix"],
  offshift_jiro: ["jiro", "The last off-shift"],
  vess_intimate: ["vess", "Every name, in order"],
  radio_private: ["vess", "The spool with no label"],
  vess_bunk: ["vess", "Berth fourteen"],
  vess_bunk_night: ["vess", "Berth fourteen"],
  offshift_vess: ["vess", "The last off-shift"],
  vess_item_two: ["vess", "Item two"],
  vess_item_two_logged: ["vess", "Item two"],
  cards_private: [() => state.flags.cards_private, "One more hand, for clothes"],
  drift_private: [() => driftPartner(), "Forty minutes without weight"],
  suite_night: [() => state.flags.suite_with, "The round bed"],
  baths_hour: [() => bathsWith(), "The baths, with the door locked"],
  baths_slow: [() => bathsWith(), "The baths, before the showers"],
  outside_cycle: [() => outsideCompanion(), "Nine minutes in the lock"],
  circle_evening_hour: [() => state.flags.circle_evening, "An ordinary evening"],
  landfall_night_hour: [() => state.flags.landfall_night, "The night before landing"],
  turn_watch_hour: [() => state.flags.turn_watch, "A night on the way back"],
  lead_tonight: [() => leadWho(), "Who leads"]
};
const PRIVATE_HOURS_PEOPLE = ["lena", "mira", "amara", "sela", "vess", "all", "amara_tomas", "elias", "tomas", "jiro"];
const PRIVATE_HOURS_ENDINGS = ["The Yellow Circle", "Landfall", "The Living Ship", "The Quiet Ship", "Still Burning", "Fracture", "The Long Dark", "The Way Back"];

let privateHoursSession = null;
let privateHoursWriteFailed = false;
let privateHoursForeign = false;
let privateHoursReturnFocus = "";

function privateHoursKnown(id) {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(PRIVATE_HOURS, id);
}

function privateHoursWho(id) {
  const who = PRIVATE_HOURS[id][0];
  try { return typeof who === "function" ? who() : who; } catch (e) { return ""; }
}

function privateHoursName(who) {
  if (who === "all") return "All of them"; // SUN-FIRST-DATES-01
  if (who === "amara_tomas") return "Amara and Tomas";
  return crewFirstName(who);
}

function privateHoursText(value) {
  return typeof value === "string" ? value.slice(0, PRIVATE_HOURS_MAX_TEXT) : "";
}

function privateHoursStem(src) {
  const match = typeof src === "string" ? /images\/([a-z0-9_]+)\.jpg(?:[?#]|$)/.exec(src) : null;
  return match ? match[1] : "";
}

function privateHoursEmpty() {
  return { v: PRIVATE_HOURS_VERSION, hours: [], endings: {}, notes: {} };
}

// Keep only well-formed rows. A newer version's value reads as null and is never written over.
function privateHoursSanitize(parsed) {
  const clean = privateHoursEmpty();
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return clean;
  if (typeof parsed.v === "number" && parsed.v > PRIVATE_HOURS_VERSION) return null;
  for (const row of Array.isArray(parsed.hours) ? parsed.hours : []) {
    if (!row || typeof row !== "object" || !privateHoursKnown(row.k) || !PRIVATE_HOURS_PEOPLE.includes(row.w)) continue;
    const parts = (Array.isArray(row.parts) ? row.parts : []).filter(part => part && privateHoursKnown(part.s) && typeof part.t === "string" && part.t)
      .slice(0, PRIVATE_HOURS_MAX_PARTS).map(part => ({
        s: part.s, t: privateHoursText(part.t), i: /^[a-z0-9_]+$/.test(part.i) ? part.i : "",
        c: privateHoursText(part.c), a: (Array.isArray(part.a) ? part.a : []).filter(line => typeof line === "string").map(privateHoursText)
      }));
    if (parts.length && !clean.hours.some(other => other.k === row.k && other.w === row.w)) clean.hours.push({ k: row.k, w: row.w, parts });
  }
  clean.hours = clean.hours.slice(-PRIVATE_HOURS_MAX);
  const endings = parsed.endings && typeof parsed.endings === "object" ? parsed.endings : {};
  for (const title of PRIVATE_HOURS_ENDINGS) {
    const ending = Object.prototype.hasOwnProperty.call(endings, title) ? endings[title] : null;
    if (ending && typeof ending.t === "string" && ending.t) {
      clean.endings[title] = { t: ending.t.slice(0, PRIVATE_HOURS_MAX_TEXT * 2), i: /^[a-z0-9_]+$/.test(ending.i) ? ending.i : "" };
    }
  }
  const notes = parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {};
  for (const who of LIVING_CREW_KEYS) {
    if (Object.prototype.hasOwnProperty.call(notes, who) && typeof notes[who] === "string" && notes[who]) clean.notes[who] = privateHoursText(notes[who]);
  }
  return clean;
}

// SUN-GEMINI-FULL-02: "Forget this ship" in another tab forgets the copy that this tab holds too.
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("storage", event => {
  if (event.key !== null && (event.key !== PRIVATE_HOURS_KEY || event.newValue !== null)) return;
  privateHoursSession = null;
  privateHoursWriteFailed = false;
});

function privateHoursRead() {
  if (privateHoursWriteFailed && privateHoursSession) return privateHoursSession;
  let parsed = null;
  try {
    const raw = localStorage.getItem(PRIVATE_HOURS_KEY);
    if (typeof raw === "string") { try { parsed = JSON.parse(raw); } catch (e) { parsed = null; } }
  } catch (e) {
    return privateHoursSession || (privateHoursSession = privateHoursEmpty());
  }
  const clean = privateHoursSanitize(parsed);
  privateHoursForeign = clean === null;
  privateHoursSession = clean || privateHoursEmpty();
  return privateHoursSession;
}

function privateHoursWrite(book) {
  if (privateHoursForeign) return false;
  privateHoursSession = book;
  try {
    localStorage.setItem(PRIVATE_HOURS_KEY, JSON.stringify(book));
    privateHoursWriteFailed = false;
    return true;
  } catch (e) {
    privateHoursWriteFailed = true;
    return false;
  }
}

// Called by showScene once a live screen has joined the run's backlog. `previous` is the backlog
// entry before it: when that was a private screen, its order and answer are now known.
function privateHoursNoteScreen(id, text, replyLines, src, previous) {
  try {
    const after = previous && privateHoursKnown(previous.s);
    const here = privateHoursKnown(id);
    if (!after && !here) return false;
    const book = privateHoursRead();
    let row = null;
    if (after) {
      row = book.hours.find(item => item.parts[item.parts.length - 1].s === previous.s && item.parts[item.parts.length - 1].t === privateHoursText(previous.t));
      if (row) {
        const last = row.parts[row.parts.length - 1];
        last.c = privateHoursText(previous.c);
        last.a = (replyLines || []).map(privateHoursText);
      }
    }
    if (here && privateHoursText(text)) {
      const who = privateHoursWho(id);
      if (PRIVATE_HOURS_PEOPLE.includes(who)) {
        const part = { s: id, t: privateHoursText(text), i: privateHoursStem(src), c: "", a: [] };
        if (row && row.w === who && row.parts.length < PRIVATE_HOURS_MAX_PARTS) row.parts.push(part);
        else {
          book.hours = book.hours.filter(item => !(item.k === id && item.w === who)).slice(1 - PRIVATE_HOURS_MAX);
          book.hours.push({ k: id, w: who, parts: [part] });
        }
      }
    }
    return privateHoursWrite(book);
  } catch (e) {
    return false;
  }
}

// Called by resolveEnding after the ending is on screen.
function privateHoursNoteEnding(title, text, src) {
  try {
    if (!PRIVATE_HOURS_ENDINGS.includes(title) || typeof text !== "string" || !text) return false;
    const book = privateHoursRead();
    const ending = { t: text.slice(0, PRIVATE_HOURS_MAX_TEXT * 2), i: privateHoursStem(src) };
    if (book.endings[title] && book.endings[title].t === ending.t) return false;
    book.endings[title] = ending;
    return privateHoursWrite(book);
  } catch (e) {
    return false;
  }
}

// Called by readNotebook (src/notebooks.js) when a notebook is opened.
function privateHoursNoteNotebook(who, text) {
  try {
    if (!LIVING_CREW_KEYS.includes(who) || !privateHoursText(text)) return false;
    const book = privateHoursRead();
    book.notes[who] = privateHoursText(text);
    return privateHoursWrite(book);
  } catch (e) {
    return false;
  }
}

// A save found the browser full: give up this key's room. The session copy stays, and the next
// private screen tries to write it again. True when there was something to give up.
function privateHoursMakeRoom() {
  try {
    if (localStorage.getItem(PRIVATE_HOURS_KEY) === null) return false;
    privateHoursRead();
    if (privateHoursForeign) return false;
    localStorage.removeItem(PRIVATE_HOURS_KEY);
    privateHoursWriteFailed = true;
    return true;
  } catch (e) {
    return false;
  }
}

function privateHoursForget() {
  try {
    privateHoursRead();
    if (privateHoursForeign) return false;
  } catch (e) { /* unreadable: forget the session copy below */ }
  privateHoursSession = privateHoursEmpty();
  try {
    localStorage.removeItem(PRIVATE_HOURS_KEY);
    privateHoursWriteFailed = false;
    return true;
  } catch (e) {
    privateHoursWriteFailed = true;
    return false;
  }
}

function privateHoursHas(book) {
  return book.hours.length > 0 || Object.keys(book.endings).length > 0 || Object.keys(book.notes).length > 0;
}

// ─── The screen: a list, and one hour or ending open to read ───

function privateHoursOpen() {
  const screen = document.getElementById("hours-screen");
  return !!(screen && !screen.classList.contains("hidden"));
}

function privateHoursReading() {
  const reader = document.getElementById("hours-reader");
  return !!(reader && !reader.classList.contains("hidden"));
}

function privateHoursClearReader() {
  const reader = document.getElementById("hours-reader");
  if (!reader) return;
  for (const img of privateHoursPictures()) { setManagedImageSource(img, ""); img.onerror = null; }
  reader.classList.add("hidden");
  const page = document.getElementById("hours-page");
  if (page) page.innerHTML = "";
}

// Every picture on the open page, for release and for the nudity setting.
function privateHoursPictures() {
  const page = document.getElementById("hours-page");
  return page && typeof page.querySelectorAll === "function" ? Array.from(page.querySelectorAll("img")) : [];
}

function renderPrivateHoursList() {
  const box = document.getElementById("hours-list");
  if (!box) return;
  box.innerHTML = "";
  const book = privateHoursRead();
  const section = (heading, rows, faces = []) => {
    if (!rows.length) return;
    const group = memoryBoardElement("section", "hours-group");
    const head = memoryBoardElement("h2", "ending-subheading", heading);
    if (typeof head.insertAdjacentHTML === "function") head.insertAdjacentHTML("afterbegin", faces.map(who => faceCrop(who)).join("")); // SUN-PLAIN-SCREENS-01
    group.appendChild(head);
    const list = memoryBoardElement("div", "set-group");
    group.appendChild(list);
    for (const [id, label, open] of rows) {
      const button = memoryBoardElement("button", "set-row hours-entry", label);
      button.type = "button";
      button.id = id;
      button.onclick = () => { privateHoursReturnFocus = id; open(); };
      list.appendChild(button);
    }
    box.appendChild(group);
  };
  const order = Object.keys(PRIVATE_HOURS);
  for (const who of PRIVATE_HOURS_PEOPLE) {
    const rows = book.hours.filter(row => row.w === who).sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
    section(privateHoursName(who), rows.map(row => [`hours-entry-${row.k}-${who}`, PRIVATE_HOURS[row.k][1],
      () => readPrivateHour(`${privateHoursName(who)} · ${PRIVATE_HOURS[row.k][1]}`, row.parts)]), who.split("_").filter(key => crew[key]));
  }
  section("Endings", PRIVATE_HOURS_ENDINGS.filter(title => book.endings[title]).map((title, index) =>
    [`hours-entry-ending-${index}`, title, () => readPrivateHour(title, [{ t: book.endings[title].t, i: book.endings[title].i, c: "", a: [] }])]));
  section("Notebooks", LIVING_CREW_KEYS.filter(who => book.notes[who]).map(who => [`hours-entry-notebook-${who}`, `${crewFirstName(who)}'s notebook`,
    () => readPrivateHour(`${crewFirstName(who)}'s notebook`, [{ t: book.notes[who], i: "", c: "", a: [] }])]));
}

function readPrivateHour(title, parts) {
  privateHoursClearReader();
  const heading = document.getElementById("hours-reader-title");
  const page = document.getElementById("hours-page");
  if (heading) heading.textContent = title;
  let shown = "";
  for (const part of parts) {
    if (part.i && part.i !== shown && galleryRenderableStems().has(part.i) && !GALLERY_WITHHELD.has(part.i)) {
      shown = part.i;
      const frame = memoryBoardElement("span", "hours-picture");
      const img = document.createElement("img");
      img.alt = "";
      img.setAttribute("decoding", "async");
      img.onerror = () => frame.classList.add("hidden");
      frame.appendChild(img);
      page.appendChild(frame);
      setManagedImageSource(img, galleryPlateSource(part.i));
    }
    const text = memoryBoardElement("div", "scene-text hours-text");
    text.innerHTML = sceneTextHtml(escapeHtml(part.t)); // kept in the browser, so it's words here and never markup
    page.appendChild(text);
    if (part.c) page.appendChild(memoryBoardElement("p", "hours-order", part.c));
    if (part.a.length) {
      const answer = memoryBoardElement("div", "scene-text hours-text");
      answer.innerHTML = choiceReplyHtml(part.a.map(escapeHtml));
      page.appendChild(answer);
    }
  }
  document.getElementById("hours-index").classList.add("hidden");
  document.getElementById("hours-reader").classList.remove("hidden");
  const main = document.getElementById("main");
  if (main) main.scrollTop = 0;
  if (heading) heading.focus({ preventScroll: true });
  return true;
}

function closePrivateHour() {
  if (!privateHoursReading()) return false;
  privateHoursClearReader();
  document.getElementById("hours-index").classList.remove("hidden");
  const back = document.getElementById(privateHoursReturnFocus) || document.getElementById("hours-heading");
  if (back) back.focus();
  return true;
}

function openPrivateHours() {
  if (!galleryScreenOpen() || !privateHoursHas(privateHoursRead())) return false;
  privateHoursClearReader();
  document.getElementById("hours-index").classList.remove("hidden");
  renderPrivateHoursList();
  showScreen("hours");
  const main = document.getElementById("main");
  if (main) main.scrollTop = 0;
  return true;
}

function closePrivateHours() {
  if (!privateHoursOpen()) return false;
  privateHoursClearReader();
  openGallery();
  const entry = document.getElementById("gallery-hours");
  if (entry && !entry.classList.contains("hidden")) entry.focus();
  return true;
}

(function wirePrivateHours() {
  onScreenChange({
    before(id) { if (id !== "hours") privateHoursClearReader(); },
    after(id) {
      const entry = id === "gallery" && document.getElementById("gallery-hours");
      if (entry) entry.classList.toggle("hidden", !privateHoursHas(privateHoursRead()));
    }
  });
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", event => {
    if (!event || event.key !== "Escape" || event.defaultPrevented || event.repeat || !privateHoursOpen()) return;
    event.preventDefault();
    if (!closePrivateHour()) closePrivateHours();
  });
})();
