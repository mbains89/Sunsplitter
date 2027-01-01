// Sunsplitter — play-notes.js
// SUN-PLAY-NOTES-01 (Manraj 2027-01-01): notes written while playing. One small button on every screen: tap it, write a line, save, and the game
// is where it was. Each note keeps what was going on: the words and the buttons on screen, the picture, the last order and what it did, the
// numbers, who is alive, and the run as it stood, so that the same moment can be opened again.
//
// For whoever tests the game, not for players: it's there only in a copy that was built with it (a <meta name="play-notes">, written by
// scripts/build-live-copy.mjs --notes), or in a browser that has opened the game once at #notes. #notes-off takes it away again.
//
// The game sends nothing. The notes stay in this browser until they're copied or shared by hand, and a note never writes the run.
//
// SUN-PLAY-NOTES-02 (Manraj 2027-01-01, "my notes are gone"): a note is kept twice, under one key and in a small database beside it, and either
// copy brings back the other. Nothing is written over unread: what another tab has saved is taken in first. A deleted note can be brought back.
// When neither copy can be written, the pencil turns red and says so. What can't be mended here: another browser, a private tab, or the page inside
// another app has a store of its own. The list says which browser it is.
// The panel is outside #app, so that it works over every dialog; while it's open, all of #app is inert.

const PLAY_NOTES_KEY = "sunsplitter_play_notes_v1";
const PLAY_NOTES_ON_KEY = "sunsplitter_play_notes_on_v1";
const PLAY_NOTES_WORDS = 1200; // the most of a screen's text that one note keeps
const PLAY_NOTES_SCREENS = ["title", "tone", "cinematic", "ending", "what-remains", "run-log", "memory", "gallery", "hours", "game"];

let playNotes = { notes: [], draft: null }; // { id, words, moment, at: last changed, gone: deleted }
let playNoteNow = null; // the one being written
let playNotesInert = null, playNotesFocus = null, playNotesText = "", playNotesPlace = "", playNotesLost = false;
const PLAY_NOTES_GONE_DAYS = 30; // how long a deleted note can be brought back

function playNotesBuild() { return document.querySelector('meta[name="play-notes"]')?.getAttribute("content") || ""; }
function playNotesOn() {
  const hash = String(location.hash || "");
  try {
    if (hash === "#notes") localStorage.setItem(PLAY_NOTES_ON_KEY, "1");
    if (hash === "#notes-off") localStorage.removeItem(PLAY_NOTES_ON_KEY);
    return !!playNotesBuild() || localStorage.getItem(PLAY_NOTES_ON_KEY) === "1";
  } catch (e) { return !!playNotesBuild() || hash === "#notes"; }
}
function goodPlayNotes(kept) {
  const good = n => !!n && typeof n.words === "string" && !!n.moment && typeof n.moment === "object";
  return { notes: Array.isArray(kept?.notes) ? kept.notes.filter(n => good(n) && n.id) : [], draft: good(kept?.draft) ? kept.draft : null };
}
function playNotesHere() { return playNotes.notes.filter(note => !note.gone); }
// Two sets of notes as one: every note of either, each as it was last changed.
function joinPlayNotes(one, other) {
  const all = new Map(one.map(note => [note.id, note])), since = Date.now() - PLAY_NOTES_GONE_DAYS * 86400000;
  for (const note of other) if (!all.has(note.id) || (note.at || 0) > (all.get(note.id).at || 0)) all.set(note.id, note);
  return [...all.values()].filter(note => !note.gone || note.gone > since).sort((a, b) => a.moment.at - b.moment.at);
}
// draft: the one that has just been written in, or null when it's done with. Left out, the one in the store stays.
function takeInPlayNotes(kept, draft) {
  playNotes = { notes: joinPlayNotes(playNotes.notes, kept.notes), draft: draft === undefined ? kept.draft : draft };
}
function readPlayNotes() {
  try { takeInPlayNotes(goodPlayNotes(JSON.parse(localStorage.getItem(PLAY_NOTES_KEY)))); } catch (e) { /* this browser keeps nothing */ }
}

// The second copy. Resolves to what it holds afterwards, or null where there is no such thing.
function playNotesSecond(write) {
  return new Promise(done => {
    try {
      const open = indexedDB.open("sunsplitter-play-notes", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("notes");
      open.onerror = open.onblocked = () => done(null);
      open.onsuccess = () => {
        const base = open.result;
        try {
          const work = base.transaction("notes", write ? "readwrite" : "readonly"), store = work.objectStore("notes"), had = store.get("all");
          let held = null;
          had.onsuccess = () => {
            held = goodPlayNotes(had.result);
            if (!write) return;
            held = { notes: joinPlayNotes(playNotes.notes, held.notes), draft: playNotes.draft };
            store.put(held, "all");
          };
          work.oncomplete = () => { base.close(); done(held); };
          work.onerror = work.onabort = () => { base.close(); done(null); };
        } catch (e) { base.close(); done(null); }
      };
    } catch (e) { done(null); }
  });
}
// True when the notes are in the first copy, read back to be sure. The promise says if they're in either.
let playNotesSure = Promise.resolve(true);
function keepPlayNotes(draft) {
  let kept = false;
  try {
    takeInPlayNotes(goodPlayNotes(JSON.parse(localStorage.getItem(PLAY_NOTES_KEY))), draft);
  } catch (e) { playNotes.draft = draft === undefined ? playNotes.draft : draft; }
  try {
    const text = JSON.stringify(playNotes);
    localStorage.setItem(PLAY_NOTES_KEY, text);
    kept = localStorage.getItem(PLAY_NOTES_KEY) === text;
  } catch (e) { /* full, or not allowed: the second copy may still have room */ }
  playNotesSure = playNotesSecond(true).then(second => {
    playNotesLost = !kept && !second;
    paintPlayNotesButton();
    return !playNotesLost;
  });
  return kept;
}
// At the start, and on coming back to the page: what another tab wrote, and what only the second copy still has.
async function refreshPlayNotes() {
  readPlayNotes();
  const second = await playNotesSecond(false);
  if (second) {
    const before = JSON.stringify(playNotes.notes), other = JSON.stringify(second.notes);
    playNotes = { notes: joinPlayNotes(playNotes.notes, second.notes), draft: playNotes.draft || (playNotes.notes.length ? null : second.draft) };
    if ([before, other].some(had => had !== JSON.stringify(playNotes.notes))) keepPlayNotes(playNotes.draft);
  }
  paintPlayNotesButton();
}
function playNotesBrowser() {
  const agent = navigator.userAgent, name = /CriOS|Chrome/.test(agent) ? "Chrome" : /FxiOS|Firefox/.test(agent) ? "Firefox" : /EdgiOS|Edg/.test(agent) ? "Edge" : /Safari/.test(agent) ? "Safari" : "this app";
  return navigator.standalone ? "the Home Screen copy" : name;
}

// ---------- What was going on ----------
function playNoteShows(el) {
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height || box.bottom < 2 || box.top > window.innerHeight - 2) return false;
  for (let at = el; at && at !== document.body; at = at.parentElement) {
    const style = getComputedStyle(at);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.05) return false;
  }
  return true;
}
function playNoteTop() {
  const dialog = openModalDialogElement();
  const sheet = dialog || ["plate-viewer", "crew-panel", "stat-panel"].map(id => document.getElementById(id)).find(el => el && el.classList.contains("visible") && playNoteShows(el));
  const screen = PLAY_NOTES_SCREENS.find(id => { const el = document.getElementById(id + "-screen"); return !!el && !el.classList.contains("hidden") && el.getClientRects().length > 0; }) || "other";
  return { screen, sheet };
}
// The words that can be read at this moment, a paragraph to a line.
function playNoteLines(root) {
  const lines = [], seen = new Set();
  let left = PLAY_NOTES_WORDS;
  for (const el of root.querySelectorAll("h1, h2, h3, p, li, .scene-place, .moved, figcaption")) {
    if (el.closest("button, .sr-only, .reveal-hidden") || [...seen].some(one => one.contains(el)) || !playNoteShows(el)) continue;
    const text = el.innerText.replace(/\s*\n\s*/g, ": ").replace(/\s+/g, " ").trim();
    if (!text || left <= 0) continue;
    seen.add(el);
    lines.push(text.slice(0, left));
    left -= text.length;
  }
  return lines;
}
function playNotePictures(root) {
  const at = [...root.querySelectorAll("img")].filter(img => img.getBoundingClientRect().width > 150 && playNoteShows(img)), still = at.find(img => img.id === "turn-still");
  return [...new Set((still ? [still] : at).map(img => String(img.__ssManagedSource || img.currentSrc || img.src).split(/[?#]/)[0].split("/").pop()))].filter(name => name && name.length < 90);
}
function playNoteMoment() {
  const { screen, sheet } = playNoteTop(), moment = { at: Date.now(), build: [loadedGameVersion, playNotesBuild()].filter(Boolean).join(" "), screen };
  const root = sheet || document.getElementById("main"), entries = runBacklog.entries || [], run = screen !== "title" && screen !== "tone" || entries.length > 0;
  if (sheet) moment.over = sheet.querySelector("h2, b")?.textContent.trim() || sheet.id;
  moment.lines = playNoteLines(root);
  moment.pictures = playNotePictures(document.getElementById("app"));
  if (!sheet && screen === "game" && turnPictureAlone()) moment.lines = ["(the picture alone, before the first words)"];
  moment.window = `${window.innerWidth}x${window.innerHeight}, ${playNotesBrowser()}`;
  if (problemErrors.length) moment.errors = problemErrors.slice();
  if (!run) return moment;
  moment.scene = state.scene;
  moment.place = document.querySelector("#story .scene-place")?.textContent.trim() || "";
  if (screen === "game") {
    moment.choices = gameplayChoiceButtons().map(btn => btn.textContent.replace(/\s+/g, " ").trim() + (btn.disabled || btn.classList.contains("disabled") ? " [closed]" : ""));
    moment.waiting = !gameplayChoiceButtons().some(playNoteShows); // the words haven't all been read: no button is up yet
  }
  const last = entries.filter(entry => entry.c).pop();
  if (last) {
    const after = entries[entries.indexOf(last) + 1];
    moment.order = { on: last.s, chose: last.c, moved: BACKLOG_MOVED.map((stat, at) => [CHOICE_MADE_STATS[stat], (last.n || [])[at] || 0, (last.w || [])[at] || 0]).filter(row => row[1] || row[2]), said: (after?.r || []).map(line => line.replace(/<[^>]+>/g, "")) };
  }
  moment.numbers = { crew: visibleLivingCrewCount(), hull: state.integrity, cohesion: state.cohesion, supplies: state.supplies, embryos: state.embryos };
  moment.alive = LIVING_CREW_KEYS.filter(isAlive);
  moment.dead = (state.dead || []).slice();
  moment.partners = Object.keys(state.romance || {}).filter(who => state.romance[who]);
  moment.run = { telling: Number(state.flags.telling) || 1, slot: activeSaveSlot, screens: entries.length };
  moment.save = snapshotState();
  return moment;
}

// ---------- As text ----------
function playNoteTime(at) { return new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
function playNoteWhere(moment) {
  const named = { title: "Title", tone: "Content notice", cinematic: "Opening or ending pictures", ending: "Ending", "what-remains": "What remains", memory: "Memory board", gallery: "Gallery", hours: "Private hours" }[moment.screen];
  return [named || moment.place || moment.scene || moment.screen, moment.over].filter(Boolean).join(", ");
}
function playNoteFacts(moment) {
  const signed = n => (n > 0 ? "+" : "\u2212") + Math.abs(n), lines = [`When: ${playNoteTime(moment.at)}. Build ${moment.build}. ${moment.window}`, `Screen: ${moment.screen}${moment.over ? ` (${moment.over})` : ""}${moment.scene ? `, scene ${moment.scene}` : ""}${moment.place ? `, ${moment.place}` : ""}`];
  if (moment.pictures.length) lines.push(`Picture: ${moment.pictures.join(", ")}`);
  if (moment.lines.length) lines.push("On screen:", ...moment.lines.map(line => `  ${line}`));
  if (moment.choices?.length) lines.push(moment.waiting ? "Choices (not up yet):" : "Choices:", ...moment.choices.map(line => `  - ${line}`));
  if (moment.order) {
    lines.push(`Last order: "${moment.order.chose}" (on ${moment.order.on})`);
    if (moment.order.moved.length) lines.push(`  It moved: ${moment.order.moved.map(([name, by, then]) => [by && `${name} ${signed(by)}`, then && `${name} ${signed(then)} on the way`].filter(Boolean).join(", ")).join(", ")}`);
    lines.push(...moment.order.said.map(line => `  Answer: ${line}`));
  }
  if (moment.numbers) lines.push(`Ship: crew ${moment.numbers.crew}, hull ${moment.numbers.hull}, cohesion ${moment.numbers.cohesion}, supplies ${moment.numbers.supplies}, embryos ${moment.numbers.embryos}`,
    `Alive: ${moment.alive.join(", ") || "nobody"}. Dead: ${moment.dead.join(", ") || "none"}. Partners: ${moment.partners.join(", ") || "none"}`, `Run: number ${moment.run.telling}, slot ${moment.run.slot}, screen ${moment.run.screens}`);
  if (moment.errors) lines.push(`Errors: ${moment.errors.join(" | ")}`);
  return lines.join("\n");
}
// All the runs as they stood, packed together: they're nearly the same, so many take little more room than one.
// To read it: base64, then inflate (raw), then JSON, [[note number, save], ...]. scripts/read-play-notes.mjs does it.
async function playNotesPacked() {
  const saves = playNotesHere().map((note, at) => [at + 1, note.moment.save]).filter(row => row[1]);
  if (!saves.length || typeof CompressionStream !== "function") return "";
  const bytes = new Uint8Array(await new Response(new Blob([JSON.stringify(saves)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}
async function buildPlayNotesText() {
  const all = playNotesHere().map((note, at) => `## ${at + 1}. ${note.words}\n${playNoteFacts(note.moment)}`);
  let packed = "";
  try { packed = await playNotesPacked(); } catch (e) { /* the words are what matters */ }
  return `SUNSPLITTER PLAYTEST NOTES (${all.length})\n\n${all.join("\n\n")}${packed ? `\n\n[The runs at these moments, for Claude]\n${packed}\n[end]` : ""}\n`;
}

// ---------- The button and the panel ----------
function playNotesEl(id) { return document.getElementById("play-notes-" + id); }
function playNotesOpen() { const panel = playNotesEl("panel"); return !!panel && !panel.hidden; }
function paintPlayNotesButton() {
  const count = playNotesHere().length, button = playNotesEl("button");
  button.classList.toggle("play-notes-lost", playNotesLost);
  playNotesEl("count").textContent = playNotesLost ? "!" : count || "";
  button.setAttribute("aria-label", playNotesLost ? "Your notes aren't being saved. Open them and copy them" : count ? `Write a note. ${count} so far` : "Write a note");
}
// In the top bar where there is one, and otherwise in a corner that holds nothing to press. It moves only when the screen is another one.
function placePlayNotesButton() {
  const button = playNotesEl("button"), app = document.getElementById("app");
  if (!button || playNotesOpen()) return;
  const { screen, sheet } = playNoteTop(), box = app.getBoundingClientRect(), look = document.querySelector(".ship-look, #ship-alarm"), view = sheet ? sheet.querySelector(".menu-body:not(.hidden), #backlog-view:not(.hidden), #course-view:not(.hidden)")?.id : "";
  const place = [screen, sheet?.id, view, !!look, Math.round(box.left), Math.round(box.width), window.innerHeight].join();
  if (place === playNotesPlace) return;
  playNotesPlace = place;
  // Something to press, or words. A heading is as wide as the page, so it's the words themselves that count.
  const size = button.offsetWidth, taken = (x, y) => [[4, 4], [size - 4, 4], [size / 2, size / 2], [4, size - 4], [size - 4, size - 4]].some(([dx, dy]) => {
    const el = document.elementsFromPoint(x + dx, y + dy).find(one => !one.closest("#play-notes"));
    if (el?.closest("button, a, input, select, textarea, label")) return true;
    const words = el?.closest("h1, h2, h3, p, pre, b");
    if (!words) return false;
    const range = document.createRange();
    range.selectNodeContents(words);
    return [...range.getClientRects()].some(at => at.left < x + size && at.right > x && at.top < y + size && at.bottom > y);
  });
  const left = Math.max(0, box.left), right = Math.min(window.innerWidth, box.right) - size, top = Math.max(0, box.top) + 3, low = Math.min(window.innerHeight, box.bottom) - size - 3;
  const [x, y] = [[left, top], [right, top], [right - 52, top], [left + 52, top], [(left + right) / 2, top], [left, low], [right, low]].find(([x, y]) => !taken(x, y)) || [left, top];
  button.style.left = `${Math.round(x)}px`;
  button.style.top = `${Math.round(y)}px`;
}
function showPlayNotesView(list) {
  for (const id of ["write", "about-it"]) playNotesEl(id).hidden = list;
  for (const id of ["list", "rows", "end"]) playNotesEl(id).hidden = !list;
  playNotesEl("status").textContent = "";
  playNotesEl("copied")?.remove();
}
function openPlayNotes() {
  if (playNotesOpen()) return;
  // Taken before anything of the panel is up, so that it's the screen as it was.
  let moment;
  try { moment = playNoteMoment(); } catch (e) { noteProblemError(`play-notes: ${e.message}`); moment = { at: Date.now(), build: String(loadedGameVersion), screen: "other", scene: state.scene, lines: [], pictures: [], window: "", errors: problemErrors.slice() }; }
  const app = document.getElementById("app");
  playNotesFocus = document.activeElement;
  playNotesInert = !!app.inert;
  app.inert = true;
  playNotesEl("panel").hidden = false;
  playNotesEl("button").hidden = true;
  // The phone dropped the page in the middle of a note: it goes on from there, with the moment that it was about.
  writePlayNote(playNotes.draft || { id: "", words: "", moment });
}
function writePlayNote(note) {
  playNoteNow = note;
  showPlayNotesView(false);
  const box = playNotesEl("words");
  box.value = note.words;
  playNotesEl("about").textContent = `${playNoteTime(note.moment.at)} · ${playNoteWhere(note.moment)}`;
  playNotesEl("facts").textContent = playNoteFacts(note.moment);
  playNotesEl("more").open = false;
  playNotesEl("all").textContent = `All notes (${playNotesHere().length})`;
  playNotesEl("panel").scrollTop = 0;
  box.focus({ preventScroll: true }); // in the tap itself, or an iPhone leaves its keyboard down
}
function closePlayNotes() {
  const panel = playNotesEl("panel"), app = document.getElementById("app");
  if (!playNotesOpen()) return;
  playNotesEl("words").blur();
  playNoteNow = null;
  // A second tap on Save must not land on the game.
  const shield = playNotesEl("shield");
  shield.hidden = false;
  setTimeout(() => { shield.hidden = true; }, 400);
  panel.hidden = true;
  playNotesEl("button").hidden = false;
  app.inert = playNotesInert;
  window.scrollTo(0, 0); // an iPhone moves the page up for its keyboard
  if (playNotesFocus && playNotesFocus !== document.body && playNotesFocus.isConnected && playNotesFocus !== playNotesEl("button")) playNotesFocus.focus({ preventScroll: true });
  paintPlayNotesButton();
}
const PLAY_NOTES_LOST = "This browser isn't saving your notes. Copy them now, before you close the game.";
// Nothing written: null. Otherwise a promise that says if it was kept.
function storePlayNote() {
  const words = playNotesEl("words").value.trim(), old = playNotes.notes.find(note => note.id === playNoteNow.id);
  if (!words) return null;
  const note = { ...(old || playNoteNow), id: playNoteNow.id || `${playNoteNow.moment.at}-${Math.random().toString(36).slice(2, 8)}`, words, at: Date.now() };
  playNotes.notes = joinPlayNotes(playNotes.notes, [note]);
  return keepPlayNotes(null) ? Promise.resolve(true) : playNotesSure;
}
function sayPlayNotesLost(stored) { stored.then(kept => { if (kept) return; if (!playNotesOpen()) openPlayNotes(); listPlayNotes(); }); }
function savePlayNote() {
  const old = playNoteNow.id, stored = storePlayNote();
  if (!stored) { playNotesEl("status").textContent = "Write something first."; playNotesEl("words").focus({ preventScroll: true }); return; }
  sayPlayNotesLost(stored);
  if (old) return listPlayNotes();
  closePlayNotes();
  const button = playNotesEl("button");
  button.classList.add("play-notes-saved");
  playNotesEl("said").textContent = "Note saved";
  setTimeout(() => { button.classList.remove("play-notes-saved"); playNotesEl("said").textContent = ""; }, 1400);
}
function dropPlayNote() {
  const old = playNoteNow.id;
  keepPlayNotes(null);
  if (old) listPlayNotes(); else closePlayNotes();
}
function listPlayNotes() {
  showPlayNotesView(true);
  const here = playNotesHere(), many = here.length, gone = playNotes.notes.length - many;
  playNotesEl("heading").textContent = many ? `${many} ${many === 1 ? "note" : "notes"}` : "No notes here";
  playNotesEl("where").textContent = `Kept in ${playNotesBrowser()} on this device, and nowhere else until you copy them.${many ? "" : " If you wrote some, open the game where you played it: another browser, a private tab or a link inside another app has its own notes."}`;
  playNotesEl("status").textContent = playNotesLost ? PLAY_NOTES_LOST : "";
  playNotesEl("return").hidden = !gone;
  playNotesEl("return").textContent = `Bring back deleted notes (${gone})`;
  playNotesEl("rows").innerHTML = here.map((note, at) => `<li><p>${escapeHtml(note.words)}</p><small>${at + 1} · ${escapeHtml(playNoteTime(note.moment.at))} · ${escapeHtml(playNoteWhere(note.moment))}</small>` +
    `<div><button type="button" data-edit="${escapeHtml(note.id)}" aria-label="Edit note ${at + 1}">Edit</button><button type="button" data-delete="${escapeHtml(note.id)}" aria-label="Delete note ${at + 1}">Delete</button></div></li>`).join("");
  for (const id of ["copy", "share", "clear"]) playNotesEl(id).hidden = !many || id === "share" && typeof navigator.share !== "function";
  playNotesEl("panel").scrollTop = 0;
  // Made now, because an iPhone copies only in the tap itself, and packing takes a moment.
  playNotesText = "";
  const copy = playNotesEl("copy"), share = playNotesEl("share");
  copy.disabled = share.disabled = true;
  buildPlayNotesText().then(text => { playNotesText = text; copy.disabled = share.disabled = false; });
}
function copyPlayNotes() {
  const byHand = () => {
    playNotesEl("status").textContent = "Your browser would not copy it. Select the text below and copy it by hand.";
    playNotesEl("copied")?.remove();
    const box = document.createElement("textarea");
    box.id = "play-notes-copied"; box.readOnly = true; box.rows = 6; box.value = playNotesText;
    box.setAttribute("aria-label", "All the notes");
    playNotesEl("status").after(box);
    box.focus(); box.select();
  };
  try { navigator.clipboard.writeText(playNotesText).then(() => { playNotesEl("status").textContent = "Copied. Paste it into your playtest notes chat."; }, byHand); } catch (e) { byHand(); }
}
function sharePlayNotes() {
  try { navigator.share({ text: playNotesText }).catch(error => { if (error?.name !== "AbortError") copyPlayNotes(); }); } catch (e) { copyPlayNotes(); }
}
// A deleted note is only put aside, for a month: Delete is one tap from Edit, and Delete all isn't far from Copy.
function deletePlayNote(id) {
  const now = Date.now();
  if (id === "all" && !window.confirm(`Delete all ${playNotesHere().length} notes? You can still bring them back from here.`)) return;
  playNotes.notes = playNotes.notes.map(note => !note.gone && (id === "all" || note.id === id) ? { ...note, gone: now, at: now } : note);
  if (!keepPlayNotes()) sayPlayNotesLost(playNotesSure);
  listPlayNotes();
}
function returnPlayNotes() {
  playNotes.notes = playNotes.notes.map(note => note.gone ? { ...note, gone: 0, at: Date.now() } : note);
  if (!keepPlayNotes()) sayPlayNotesLost(playNotesSure);
  listPlayNotes();
}
function playNotesKeys(event) {
  if (!playNotesOpen()) return;
  event.stopImmediatePropagation(); // none of it is for the game, or for a dialog under this
  if (event.type !== "keydown") return;
  if (event.key === "Escape") { event.preventDefault(); return playNotesEl("list").hidden ? dropPlayNote() : closePlayNotes(); }
  if (event.key !== "Tab") return;
  const stops = [...playNotesEl("panel").querySelectorAll("button, textarea, summary")].filter(el => !el.disabled && el.getClientRects().length), at = stops.indexOf(document.activeElement);
  event.preventDefault();
  stops[(at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
}

(function startPlayNotes() {
  if (typeof document === "undefined" || typeof document.createElement !== "function" || typeof location === "undefined" || !document.body || typeof document.body.append !== "function" || !playNotesOn()) return;
  readPlayNotes();
  document.documentElement.classList.add("play-notes-on");
  const holder = document.createElement("div");
  holder.id = "play-notes";
  holder.innerHTML = `<button id="play-notes-button" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/></svg><span id="play-notes-count"></span></button>
<div id="play-notes-shield" hidden></div><p id="play-notes-said" class="sr-only" role="status"></p>
<section id="play-notes-panel" role="dialog" aria-modal="true" aria-label="Playtest notes" hidden>
<div id="play-notes-write"><textarea id="play-notes-words" rows="4" maxlength="4000" aria-label="Your note" placeholder="What did you notice?"></textarea>
<div class="play-notes-row"><button id="play-notes-save" type="button">Save note</button><button id="play-notes-cancel" type="button">Cancel</button><button id="play-notes-all" type="button"></button></div></div>
<div id="play-notes-list" hidden><div class="play-notes-row"><h2 id="play-notes-heading"></h2><button id="play-notes-back" type="button">Back to the game</button></div>
<div class="play-notes-row"><button id="play-notes-copy" type="button">Copy all</button><button id="play-notes-share" type="button">Share</button></div><p id="play-notes-where"></p></div>
<p id="play-notes-status" role="status"></p>
<div id="play-notes-about-it"><p id="play-notes-about"></p><details id="play-notes-more"><summary>What's kept with it</summary><pre id="play-notes-facts"></pre></details></div><ol id="play-notes-rows"></ol>
<div id="play-notes-end" class="play-notes-row" hidden><button id="play-notes-return" type="button"></button><button id="play-notes-clear" type="button">Delete all</button></div></section>`;
  document.body.append(holder);
  const press = { button: openPlayNotes, save: savePlayNote, cancel: dropPlayNote, all: () => { const stored = storePlayNote(); if (stored) sayPlayNotesLost(stored); listPlayNotes(); }, back: closePlayNotes, copy: copyPlayNotes, share: sharePlayNotes, clear: () => deletePlayNote("all"), return: returnPlayNotes };
  for (const [id, does] of Object.entries(press)) playNotesEl(id).onclick = does;
  playNotesEl("rows").onclick = event => {
    const edit = event.target.closest("[data-edit]"), remove = event.target.closest("[data-delete]");
    if (edit) writePlayNote(playNotes.notes.find(note => note.id === edit.getAttribute("data-edit")));
    if (remove) deletePlayNote(remove.getAttribute("data-delete"));
  };
  playNotesEl("words").oninput = () => {
    if (playNoteNow.id) return; // an old note stays as it was until it's saved
    keepPlayNotes(playNotesEl("words").value.trim() ? { id: "", words: playNotesEl("words").value, moment: playNoteNow.moment } : null);
  };
  for (const type of ["keydown", "keyup", "keypress"]) window.addEventListener(type, playNotesKeys, true);
  refreshPlayNotes();
  window.addEventListener("storage", event => { if (event.key === PLAY_NOTES_KEY && !playNotesOpen()) refreshPlayNotes(); });
  window.addEventListener("pageshow", () => { if (!playNotesOpen()) refreshPlayNotes(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !playNotesOpen()) refreshPlayNotes(); });
  navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clear them by itself
  paintPlayNotesButton();
  placePlayNotesButton();
  setInterval(placePlayNotesButton, 250);
})();
