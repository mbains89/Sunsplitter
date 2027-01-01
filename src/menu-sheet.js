// Sunsplitter — menu-sheet.js
// SUN-MENU-SHEET-01 (Wave 2 T2; Manraj 2026-11-25, D2(a) and O-8), SUN-CLEAN-LOOK-01 (Manraj, 2026-12-30). One dialog with
// five views: the Menu, and what it opens, which are Settings, the journal, Read back (L-062) and the course map (L-068). The game is
// turn-based, so it pauses nothing. The title's Settings opens the Settings view of it by itself.
//
// Presentation only: no run state, no save field and no storage key of its own. The run saves itself after every order;
// Leave to title and Saved runs save first.
//
// Dialog rules, as for the crew sheet and the title dialogs (SUN-MODAL-HOTKEYS-01, SUN-TUTORIAL-DIALOG-01): it registers
// itself in engine-dialogs.js's MODAL_DIALOG_PRIMARY and MODAL_DIALOG_CANCEL, so gameplay digits, Enter and Space stand
// down while it is open, Tab and Shift+Tab stay inside it, and everything else in #app is inert. Escape goes back to the
// Menu, and from there to the scene. Focus goes to the close button on open and back to what opened it on close.
//
// Read back prints runBacklog (src/engine-backlog.js) as text and changes nothing. The screen the player is on is left
// out: it is behind the sheet, and under paced reveal part of it may still be unread.

const MENU_SHEET_ID = "menu-sheet";
let menuSheetBackground = [];
let menuSheetReturnFocus = null;

// What each view is called, and the button in the Menu that opens it.
const MENU_VIEWS = {
  menu: ["menu-body", "Menu"],
  settings: ["settings-view", "Settings", "menu-settings-open"],
  backlog: ["backlog-view", "Read back", "menu-backlog-open"],
  course: ["course-view", "Course map", "menu-course-open"],
  journal: ["journal-view", "Journal", "menu-journal-open"] // SUN-JOURNAL-01, src/journal.js; the book in the top bar opens it by itself
};
let menuFromTitle = false; // the title's Settings, or the book in the top bar: there is no Menu to go back to

const MENU_RETURN_TITLE_CHIP = "Saves first";
// After Play Again and before the new run's first order, the slot still holds the finished run, and
// autosave leaves it there (preserveCompletedSlotUntilChoice). Return to title does the same.
const MENU_RETURN_TITLE_CHIP_KEPT = "Not saved until your first order. The slot keeps your finished run";
// SUN-BLOCKED-STORAGE-01 (O-7(A)): when the browser keeps nothing, Leave to title says so and asks before it ends the run.
const MENU_RETURN_TITLE_CHIP_OFF = "Can't save or load in this browser. Leaving loses this run";
const MENU_RETURN_TITLE_QUESTION_OFF = "This browser can't save, so this run will be lost. Leave anyway?";

function menuSheetOpen() {
  const sheet = document.getElementById(MENU_SHEET_ID);
  return !!(sheet && sheet.classList.contains("visible") && !sheet.classList.contains("hidden"));
}

// What Leave to title will do. SUN-SECOND-TAB-GUARD-01: while another tab holds the slot this run
// plays, leaving saves nothing, and the chip says so (also repainted when that happens with the sheet
// open, from engine-save.js).
function syncMenuReturnTitleChip() {
  const chip = document.getElementById("menu-return-title-chip");
  if (!chip) return;
  // SUN-BLOCKED-STORAGE-01: with saving off there is no slot to keep or lose, so that line comes first.
  chip.textContent = savingIsOff() ? MENU_RETURN_TITLE_CHIP_OFF
    : saveSlotTakenElsewhere(activeSaveSlot) ? saveSlotTakenChip(activeSaveSlot)
    : menuKeepsFinishedRun() ? MENU_RETURN_TITLE_CHIP_KEPT : MENU_RETURN_TITLE_CHIP;
  chip.classList.toggle("long", chip.textContent !== MENU_RETURN_TITLE_CHIP);
  // What to press when this run isn't being saved any more: the other tab's run, or this one written back.
  const taken = !savingIsOff() && saveSlotTakenElsewhere(activeSaveSlot) ? saveSlotTaken[activeSaveSlot] : "";
  document.getElementById("menu-load").classList.toggle("hidden", taken !== "tab");
  document.getElementById("menu-save").classList.toggle("hidden", taken !== "deleted");
}

function menuSaveGame() {
  closeMenuSheet();
  return saveGame();
}

function menuLoadGame() {
  closeMenuSheet();
  return loadGame();
}

function menuKeepsFinishedRun() {
  return !!preserveCompletedSlotUntilChoice;
}

function setMenuSheetStatus(text, isError) {
  const el = document.getElementById("menu-status");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("error", !!(text && isError));
}

function openTitleSettings() {
  return openMenuSheet("title");
}

// from: "title" for the title's Settings, "journal" for the book in the top bar; otherwise the bar that carries Menu, which shows in a run only.
function openMenuSheet(from) {
  const sheet = document.getElementById(MENU_SHEET_ID), title = from === "title", journal = from === "journal";
  if (!sheet || menuSheetOpen()) return false;
  const under = document.getElementById(title ? "title-screen" : "game-screen");
  if (!under || under.classList.contains("hidden")) return false;
  // Never over another dialog (the first-run tutorial does not make the bar inert).
  const other = openModalDialogElement();
  if (other && other !== sheet) return false;
  // Painted while still hidden, so the status chips announce nothing on open.
  syncMenuReturnTitleChip();
  setMenuSheetStatus("");
  menuFromTitle = title || journal;
  document.getElementById("menu-saved-runs").disabled = savingIsOff();
  document.getElementById("stat-embryos").textContent = state.embryos + "%";
  // The notice is the title's: read again from a run, it would end the run.
  document.getElementById("btn-content-notice").classList.toggle("hidden", !title);
  document.getElementById("menu-close").setAttribute("aria-label", title ? "Close Settings" : "Back to the scene");
  showMenuView(title ? "settings" : journal ? "journal" : "menu");
  menuSheetReturnFocus = document.getElementById(title ? "btn-title-settings" : journal ? "btn-journal" : "btn-menu");
  const app = document.getElementById("app");
  menuSheetBackground = Array.from((app && app.children) || [])
    .filter(el => el !== sheet).map(el => [el, !!el.inert]);
  menuSheetBackground.forEach(([el]) => { el.inert = true; });
  sheet.classList.remove("hidden");
  sheet.classList.add("visible");
  const panel = menuPanel();
  if (panel) panel.scrollTop = 0;
  const close = document.getElementById("menu-close");
  if (close && typeof close.focus === "function") close.focus();
  return true;
}

// opts.returnFocus === false: the screen is changing, so the Menu button is about to hide.
function closeMenuSheet(opts) {
  opts = opts || {};
  const sheet = document.getElementById(MENU_SHEET_ID);
  if (!sheet) return false;
  const wasOpen = menuSheetOpen();
  sheet.classList.add("hidden");
  sheet.classList.remove("visible");
  showMenuView("menu");
  menuSheetBackground.forEach(([el, inert]) => { el.inert = inert; });
  menuSheetBackground = [];
  const returnFocus = menuSheetReturnFocus;
  menuSheetReturnFocus = null;
  if (!wasOpen || opts.returnFocus === false) return wasOpen;
  const usable = modalFocusUsable;
  if (usable(returnFocus) && typeof returnFocus.focus === "function") {
    returnFocus.focus();
    if (document.activeElement === returnFocus) return true;
  }
  const fallback = firstStoryControl();
  if (fallback && typeof fallback.focus === "function") fallback.focus();
  return true;
}

const BACKLOG_NOTE_GAP = "Earlier screens were not kept.";
const BACKLOG_NOTE_EMPTY = "Nothing to read back yet. What you've read is kept here once you give an order.";

function menuViewOpen(view) {
  const el = document.getElementById(MENU_VIEWS[view][0]);
  return menuSheetOpen() && !!el && !el.classList.contains("hidden");
}

// The kept screens the player has left, oldest first.
function backlogPastEntries() {
  const entries = typeof runBacklog === "object" && runBacklog && Array.isArray(runBacklog.entries) ? runBacklog.entries : [];
  const last = entries[entries.length - 1];
  return last && last.c === null && last.s === state.scene ? entries.slice(0, -1) : entries.slice();
}

// SUN-REVIEW-GPT-STORY-01: the answer to the last order is printed once, over the screen it led to, and a reload takes it off.
// It can be read here until the next order, when it joins that screen.
function backlogLastAnswer() {
  const entries = typeof runBacklog === "object" && runBacklog && Array.isArray(runBacklog.entries) ? runBacklog.entries : [], last = entries[entries.length - 1];
  return last && last.c === null && last.s === state.scene && last.r && last.r.length && !/class="choice-reply"/.test(document.getElementById("story").innerHTML) ? [{ r: last.r, t: "", c: null }] : [];
}

// Stored text is shape-checked on load but not trusted: everything is escaped before it becomes markup.
function backlogEntryHtml(entry) {
  return "<li>" + choiceReplyHtml((entry.r || []).map(escapeHtml)) + (entry.t ? sceneHeadHtml(entry.s) + rememberedTextHtml(escapeHtml(entry.t), entry.m) : "") +
    (entry.c ? `<p class="backlog-order"><span class="backlog-order-label">Your order</span> ${escapeHtml(entry.c)}</p>` : "") + "</li>";
}

// SUN-WHERE-YOU-WERE-01: a run is long, and a phone gets put down in the middle of one. Coming back to it three hours
// later or more, the first screen opens under the last few orders and where each was given. It is read from the backlog,
// so it says only what the player has already read; it goes at the button, or with the next order. Nothing is saved.
const WHERE_YOU_WERE_AFTER = 3 * 60 * 60 * 1000;
const WHERE_YOU_WERE_ORDERS = 3;

function awayFor(ms) {
  const hours = ms / 3600000, days = Math.round(hours / 24);
  if (hours < 20) return "a few hours";
  if (days <= 1) return "a day";
  if (days < 14) return `${days} days`;
  return days < 60 ? `${Math.round(days / 7)} weeks` : "a long time";
}
// The same, as somebody aboard would write it (src/away-note.js).
function awayInWords(ms) {
  const hours = ms / 3600000;
  return hours < 20 ? `${numberWord(Math.round(hours))} hours` : awayFor(ms).replace(/^\d+/, numberWord);
}

// The opening words of a screen: its first sentence, or two when the first is very short.
function screenOpening(text) {
  const words = String(text).split(/\n\n+/).find(p => p.trim()) || "";
  const sentences = words.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+["”]?|$)\s*/g) || [];
  let t = sentences.shift() || "";
  while (t.length < 40 && sentences.length) t += sentences.shift();
  t = t.trim();
  if (t.length <= 150) return t;
  return t.slice(0, t.lastIndexOf(" ", 147)).replace(/[,;:]$/, "") + "…";
}

function whereYouWereHtml(savedAt, now) {
  const away = now - savedAt;
  if (typeof savedAt !== "number" || !(away >= WHERE_YOU_WERE_AFTER)) return "";
  const last = backlogPastEntries().filter(entry => entry.c && entry.c !== "Continue.").slice(-WHERE_YOU_WERE_ORDERS);
  if (!last.length) return "";
  const note = awayNote(awayInWords(away)); // SUN-AWAY-NOTE-01
  return `<aside class="where-you-were" id="where-you-were" aria-labelledby="where-you-were-heading">` +
    `<h2 id="where-you-were-heading">Where you left off</h2><p>It has been ${awayFor(away)}.</p>` +
    (note ? `<p class="where-you-were-note"><span class="backlog-order-label">A note from ${escapeHtml(crewFirstName(note.who))}</span> ${escapeHtml(note.text)}</p>` : "") + `<ul>` +
    last.map(entry => `<li>${escapeHtml(screenOpening(entry.t))} <span class="where-you-were-order"><span class="backlog-order-label">Your order</span> ${escapeHtml(entry.c)}</span></li>`).join("") +
    `</ul><button type="button" class="btn" id="where-you-were-close">Carry on</button></aside>`;
}

// Continue and Load, once the saved screen is up.
function showWhereYouWere(savedAt) {
  const story = document.getElementById("story"), html = whereYouWereHtml(savedAt, Date.now());
  if (!html || !story || typeof story.insertAdjacentHTML !== "function") return false;
  story.insertAdjacentHTML("afterbegin", html);
  const close = document.getElementById("where-you-were-close");
  if (close) close.onclick = () => {
    const box = document.getElementById("where-you-were");
    if (box) box.remove();
    const first = document.querySelector("#story .scene-text");
    if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    const main = document.getElementById("main"); // what scrolls is #main, not the page
    if (main) main.scrollTop = 0;
  };
  return true;
}

// Puts one view up. What Read back and the map print is dropped as they close.
function showMenuView(view) {
  for (const [name, [id]] of Object.entries(MENU_VIEWS)) document.getElementById(id).classList.toggle("hidden", name !== view);
  document.getElementById("menu-heading").textContent = MENU_VIEWS[view][1];
  document.getElementById("backlog-back").classList.toggle("hidden", view === "menu" || menuFromTitle);
  const entries = view === "backlog" ? [...backlogPastEntries(), ...backlogLastAnswer()] : [];
  document.getElementById("backlog-list").innerHTML = entries.map(backlogEntryHtml).join("");
  const note = document.getElementById("backlog-note");
  note.textContent = view !== "backlog" ? "" : runBacklog.gap ? BACKLOG_NOTE_GAP : entries.length ? "" : BACKLOG_NOTE_EMPTY;
  note.classList.toggle("hidden", !note.textContent);
  document.getElementById("course-view").innerHTML = view === "course" ? courseMapHtml() + shipStillHtml() : ""; // SUN-REBUILD-SHIP-01: the ship itself, under the course
  paintShipStill(document.getElementById("course-view"));
  document.getElementById("journal-view").innerHTML = view === "journal" ? openJournalPage() : "";
}

// Read back opens on the newest screen left, so reading back goes up. The others open at their top.
function openMenuView(view) {
  if (!menuViewOpen("menu")) return false;
  showMenuView(view);
  document.getElementById("backlog-back").focus();
  const panel = menuPanel();
  if (panel) panel.scrollTop = view === "backlog" ? panel.scrollHeight : 0;
  return true;
}
function openSettingsView() { return openMenuView("settings"); }
function openBacklogView() { return openMenuView("backlog"); }
function openCourseView() { return openMenuView("course"); }
function openJournalView() { return openMenuView("journal"); }

function menuPanel() {
  const sheet = document.getElementById(MENU_SHEET_ID);
  return sheet && sheet.querySelector ? sheet.querySelector(".menu-panel") : null;
}

// Back to the Menu, from whichever view it opened.
function closeBacklogView() {
  const view = menuFromTitle ? "" : ["settings", "backlog", "course", "journal"].find(menuViewOpen);
  if (!view) return false;
  showMenuView("menu");
  const panel = menuPanel();
  if (panel) panel.scrollTop = 0;
  document.getElementById(MENU_VIEWS[view][2]).focus();
  return true;
}

// The crew at the top of the screen, from the thumb's end of it.
function menuCrew() {
  closeMenuSheet();
  const panel = document.getElementById("crew-panel");
  if (!panel || !panel.classList.contains("visible")) document.getElementById("btn-crew").click();
}

// The runs are listed on the title. This one is saved on the way.
function menuSavedRuns() {
  return menuReturnToTitle() && showSavedRuns();
}

// SUN-SECOND-TAB-GUARD-01: another tab has saved over the slot this run plays, so this tab saves
// nothing there. Leave to title asks first, then leaves without saving: the other tab's save stays
// untouched and Continue loads it. Cancel keeps the run and the sheet as they were.
function menuLeaveTakenSlot() {
  const slot = activeSaveSlot;
  if (!saveSlotTakenElsewhere(slot)) return null;
  reportSaveSlotTaken(slot);
  let ok = false;
  try { ok = window.confirm(saveSlotTakenLeaveQuestion(slot)) === true; } catch (e) { ok = false; }
  return ok;
}

// O-8: back to the title, saving first. If the save fails, the sheet
// stays open, says so, and the run goes on; nothing is lost that was not already lost.
// With saving off there is nothing to save to: it asks, and on yes leaves the run unsaved.
function menuReturnToTitle() {
  if (savingIsOff()) {
    let leave = false;
    try { leave = window.confirm(MENU_RETURN_TITLE_QUESTION_OFF) === true; } catch (e) { leave = false; }
    if (!leave) return false;
    closeMenuSheet({ returnFocus: false });
    showTitleScreen();
    return true;
  }
  const leaveTaken = menuLeaveTakenSlot();
  if (leaveTaken === false) return false;
  if (leaveTaken === null && !menuKeepsFinishedRun()) {
    if (saveGame() !== true) {
      const bar = document.getElementById("save-status");
      const said = bar && bar.textContent ? bar.textContent : "Save failed";
      setMenuSheetStatus(said + ". You are still in the run", true);
      return false;
    }
    // SUN-SECOND-TAB-GUARD-01: Continue on the title picks up here, so point it at this run's slot,
    // and only once this run's own save has succeeded (never when leaving a slot another tab holds).
    writeCurrentSlotPointer(activeSaveSlot);
  }
  closeMenuSheet({ returnFocus: false });
  showTitleScreen();
  return true;
}

(function registerMenuSheetDialog() {
  MODAL_DIALOG_PRIMARY[MENU_SHEET_ID] = "menu-close";
  MODAL_DIALOG_CANCEL[MENU_SHEET_ID] = () => closeBacklogView() || closeMenuSheet();
  // Any screen change closes the sheet first, so it can never sit over the title or an ending.
  onScreenChange({ before() { if (menuSheetOpen()) closeMenuSheet({ returnFocus: false }); } });
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  function bind() {
    const sheet = document.getElementById(MENU_SHEET_ID);
    // Desktop: a click on the backdrop around the panel is Back to the scene.
    if (sheet && typeof sheet.addEventListener === "function") {
      sheet.addEventListener("click", event => { if (event && event.target === sheet) closeMenuSheet(); });
    }
  }
  whenPageReady(bind);
})();
