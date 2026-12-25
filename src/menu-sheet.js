// Sunsplitter — menu-sheet.js
// SUN-MENU-SHEET-01 (Wave 2 T2; Manraj 2026-11-25, D2(a) and O-8). The in-run Menu: one meta-bar
// button, Menu, opens a modal sheet. The game is turn-based, so the sheet pauses nothing and is not
// called Pause. It holds Save and Load (moved out of the bar with their handlers unchanged), Return
// to title (which saves first), and the in-run reader settings. The bar keeps the save line, Text,
// Costs and Menu, plus Cover nudity from 720px wide (#574).
//
// Presentation only: no run state, no save field and no storage key of its own. Settings go through
// the engine's own setters; Save and Load call saveGame() and loadGame() as the bar buttons did.
//
// Dialog rules, as for the crew sheet and the title dialogs (SUN-MODAL-HOTKEYS-01,
// SUN-TUTORIAL-DIALOG-01): the sheet registers itself in validate.js's MODAL_DIALOG_PRIMARY and
// MODAL_DIALOG_CANCEL, so gameplay digits, Enter and Space stand down while it is open, Tab and
// Shift+Tab stay inside it, and Escape closes it. Everything else in #app is inert while it is open.
// Focus goes to "Back to the scene" on open and back to the Menu button on close. It opens only in a
// run, and never over another dialog.
//
// SUN-BACKLOG-VIEW-01 (L-062): the Backlog is a second view inside this same dialog (one dialog, one
// focus trap). It prints runBacklog (src/engine-backlog.js) as text and changes nothing. Escape and
// Back to Menu return to the Menu; Back to the scene closes both. The screen the player is on is left
// out: it is behind the sheet, and under paced reveal part of it may still be unread.

const MENU_SHEET_ID = "menu-sheet";
let menuSheetBackground = [];
let menuSheetReturnFocus = null;

// Each reader control in the sheet mirrors its title twin, which the engine's setters keep in sync
// (syncTextPaceControls, syncReaderTypeControls, syncShowCostsControls, syncSoundControls). Mirroring keeps the strings
// in one place. [sheet button, title button, sheet chip, title chip]
const MENU_SETTING_TWINS = [
  ["menu-text-pace", "btn-text-pace", "menu-text-pace-chip", "text-pace-chip"],
  ["menu-text-size", "btn-text-size", "menu-text-size-chip", "text-size-chip"],
  ["menu-line-spacing", "btn-line-spacing", "menu-line-spacing-chip", "line-spacing-chip"],
  ["menu-reading-font", "btn-reading-font", "menu-reading-font-chip", "reading-font-chip"], // SUN-READER-FONT-01
  ["menu-show-costs", "btn-show-costs", "menu-show-costs-chip", "show-costs-chip"],
  ["menu-sound", "btn-sound", "menu-sound-chip", "sound-chip"] // SUN-AUDIO-01
];
const MENU_SETTING_ACTIONS = {
  pace: () => toggleTextPace(),
  size: () => cycleTextSize(),
  spacing: () => cycleLineSpacing(),
  font: () => cycleReadingFont(),
  costs: () => toggleShowCosts(),
  sound: () => cycleSound()
};
const MENU_RETURN_TITLE_CHIP = "Saves first · Continue on the title picks up here";
// After Play Again and before the new run's first order, the slot still holds the finished run, and
// autosave leaves it there (preserveCompletedSlotUntilChoice). Return to title does the same.
const MENU_RETURN_TITLE_CHIP_KEPT = "Not saved until your first order · the slot keeps your finished run";
// SUN-BLOCKED-STORAGE-01 (O-7(A)): when the browser keeps nothing, Save and Load are disabled with
// this line as their reason, and Return to title asks before it ends the run.
const MENU_RETURN_TITLE_CHIP_OFF = "Can't save or load in this browser · leaving loses unsaved progress";
const MENU_RETURN_TITLE_QUESTION_OFF = "Can't save in this browser · unsaved progress will be lost · Return to title anyway?";

function menuSavingOff() {
  return typeof savingIsOff === "function" && savingIsOff();
}

// Save and Load: disabled while saving is off, described by the line under them.
function syncMenuSaveActions(off) {
  for (const id of ["menu-save", "menu-load"]) {
    const btn = document.getElementById(id);
    if (!btn) continue;
    btn.disabled = off;
    if (off) btn.setAttribute("aria-describedby", "menu-return-title-chip");
    else if (typeof btn.removeAttribute === "function") btn.removeAttribute("aria-describedby");
  }
}

function menuSheetOpen() {
  const sheet = document.getElementById(MENU_SHEET_ID);
  return !!(sheet && sheet.classList.contains("visible") && !sheet.classList.contains("hidden"));
}

function syncMenuSheetSettings() {
  for (const [id, twinId, chipId, twinChipId] of MENU_SETTING_TWINS) {
    const btn = document.getElementById(id);
    const twin = document.getElementById(twinId);
    if (btn && twin) {
      if (twin.textContent && btn.textContent !== twin.textContent) btn.textContent = twin.textContent;
      const pressed = typeof twin.getAttribute === "function" ? twin.getAttribute("aria-pressed") : null;
      if (pressed === "true" || pressed === "false") btn.setAttribute("aria-pressed", pressed);
    }
    const chip = document.getElementById(chipId);
    const twinChip = document.getElementById(twinChipId);
    if (chip && twinChip && twinChip.textContent && chip.textContent !== twinChip.textContent) chip.textContent = twinChip.textContent;
  }
}

// What Return to title will do. SUN-SECOND-TAB-GUARD-01: while another tab holds the slot this run
// plays, leaving saves nothing, and the chip says so (also repainted when that happens with the sheet
// open, from engine-save.js).
function syncMenuReturnTitleChip() {
  const chip = document.getElementById("menu-return-title-chip");
  if (!chip) return;
  // SUN-BLOCKED-STORAGE-01: with saving off there is no slot to keep or lose, so that line comes first.
  if (menuSavingOff()) {
    chip.textContent = MENU_RETURN_TITLE_CHIP_OFF;
    return;
  }
  const taken = typeof saveSlotTakenElsewhere === "function" && typeof activeSaveSlot !== "undefined" &&
    saveSlotTakenElsewhere(activeSaveSlot);
  chip.textContent = taken ? saveSlotTakenChip(activeSaveSlot)
    : (menuKeepsFinishedRun() ? MENU_RETURN_TITLE_CHIP_KEPT : MENU_RETURN_TITLE_CHIP);
}

function menuKeepsFinishedRun() {
  return typeof preserveCompletedSlotUntilChoice !== "undefined" && !!preserveCompletedSlotUntilChoice;
}

function setMenuSheetStatus(text, isError) {
  const el = document.getElementById("menu-status");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("error", !!(text && isError));
}

function openMenuSheet() {
  const sheet = document.getElementById(MENU_SHEET_ID);
  if (!sheet || menuSheetOpen()) return false;
  // In a run only: the bar that carries Menu shows on the game screen alone.
  const game = document.getElementById("game-screen");
  if (!game || game.classList.contains("hidden")) return false;
  // Never over another dialog (the first-run tutorial does not make the bar inert).
  const other = typeof openModalDialogElement === "function" ? openModalDialogElement() : null;
  if (other && other !== sheet) return false;
  // Painted while still hidden, so the status chips announce nothing on open.
  syncMenuSheetSettings();
  syncMenuSaveActions(menuSavingOff());
  syncMenuReturnTitleChip();
  setMenuSheetStatus("");
  showBacklogView(false);
  showCourseView(false);
  menuSheetReturnFocus = document.getElementById("btn-menu");
  const app = document.getElementById("app");
  menuSheetBackground = Array.from((app && app.children) || [])
    .filter(el => el !== sheet).map(el => [el, !!el.inert]);
  menuSheetBackground.forEach(([el]) => { el.inert = true; });
  sheet.classList.remove("hidden");
  sheet.classList.add("visible");
  const panel = sheet.querySelector ? sheet.querySelector(".menu-panel") : null;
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
  showBacklogView(false);
  showCourseView(false);
  menuSheetBackground.forEach(([el, inert]) => { el.inert = inert; });
  menuSheetBackground = [];
  const returnFocus = menuSheetReturnFocus;
  menuSheetReturnFocus = null;
  if (!wasOpen || opts.returnFocus === false) return wasOpen;
  const usable = el => (typeof modalFocusUsable === "function" ? modalFocusUsable(el) : !!el);
  if (usable(returnFocus) && typeof returnFocus.focus === "function") {
    returnFocus.focus();
    if (document.activeElement === returnFocus) return true;
  }
  const fallback = typeof firstStoryControl === "function" ? firstStoryControl() : null;
  if (fallback && typeof fallback.focus === "function") fallback.focus();
  return true;
}

const BACKLOG_NOTE_GAP = "Earlier screens were not kept.";
const BACKLOG_NOTE_EMPTY = "Nothing to read back yet. Screens join the backlog once you give an order.";

function backlogViewOpen() {
  const view = document.getElementById("backlog-view");
  return menuSheetOpen() && !!view && !view.classList.contains("hidden");
}

// The kept screens the player has left, oldest first.
function backlogPastEntries() {
  const entries = typeof runBacklog === "object" && runBacklog && Array.isArray(runBacklog.entries) ? runBacklog.entries : [];
  const last = entries[entries.length - 1];
  return last && last.c === null && last.s === state.scene ? entries.slice(0, -1) : entries.slice();
}

// Stored text is shape-checked on load but not trusted: everything is escaped before it becomes markup.
function backlogEntryHtml(entry) {
  return "<li>" + choiceReplyHtml((entry.r || []).map(escapeHtml)) + sceneTextHtml(escapeHtml(entry.t)) +
    (entry.m ? rememberedLineHtml(entry.m) : "") +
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
  return `<aside class="where-you-were" id="where-you-were" aria-labelledby="where-you-were-heading">` +
    `<h2 id="where-you-were-heading">Where you left off</h2><p>It has been ${awayFor(away)}.</p><ul>` +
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

// Swaps the sheet between the Menu and the Backlog. Leaving the Backlog drops its markup.
function showBacklogView(on) {
  const ids = { view: "backlog-view", body: "menu-body", back: "backlog-back", heading: "menu-heading", list: "backlog-list", note: "backlog-note" };
  const el = {};
  for (const key of Object.keys(ids)) {
    el[key] = document.getElementById(ids[key]);
    if (!el[key]) return false;
  }
  const entries = on ? backlogPastEntries() : [];
  const gap = on && !!runBacklog.gap;
  const note = !on ? "" : gap ? BACKLOG_NOTE_GAP : entries.length ? "" : BACKLOG_NOTE_EMPTY;
  el.list.innerHTML = entries.map(backlogEntryHtml).join("");
  el.note.textContent = note;
  el.note.classList.toggle("hidden", !note);
  el.heading.textContent = on ? "Backlog" : "Menu";
  el.view.classList.toggle("hidden", !on);
  el.back.classList.toggle("hidden", !on);
  el.body.classList.toggle("hidden", on);
  return true;
}

function openBacklogView() {
  if (!menuSheetOpen() || backlogViewOpen() || !showBacklogView(true)) return false;
  document.getElementById("backlog-back").focus();
  // It opens on the newest screen left, so reading back goes up.
  const sheet = document.getElementById(MENU_SHEET_ID);
  const panel = sheet.querySelector ? sheet.querySelector(".menu-panel") : null;
  if (panel) panel.scrollTop = panel.scrollHeight;
  return true;
}

// SUN-COURSE-MAP-01 (L-068): the course map is a third view in the same dialog, and shares the Backlog's
// way back. src/scenes-65.js draws it from the run's flags; closing it drops its markup.
function courseViewOpen() {
  const view = document.getElementById("course-view");
  return menuSheetOpen() && !!view && !view.classList.contains("hidden");
}
function showCourseView(on) {
  const view = document.getElementById("course-view");
  if (!view) return false;
  view.innerHTML = on ? courseMapHtml() + roomsPlanHtml() : ""; // SUN-REBUILD-SHIP-01: the ship itself, under the course
  document.getElementById("menu-heading").textContent = on ? "Course" : "Menu";
  view.classList.toggle("hidden", !on);
  document.getElementById("backlog-back").classList.toggle("hidden", !on);
  document.getElementById("menu-body").classList.toggle("hidden", on);
  return true;
}
function openCourseView() {
  if (!menuSheetOpen() || backlogViewOpen() || courseViewOpen() || !showCourseView(true)) return false;
  document.getElementById("backlog-back").focus();
  const sheet = document.getElementById(MENU_SHEET_ID), panel = sheet.querySelector ? sheet.querySelector(".menu-panel") : null;
  if (panel) panel.scrollTop = 0;
  return true;
}

function closeBacklogView() {
  if (courseViewOpen()) {
    showCourseView(false);
    document.getElementById("menu-course-open").focus();
    return true;
  }
  if (!backlogViewOpen()) return false;
  showBacklogView(false);
  const sheet = document.getElementById(MENU_SHEET_ID);
  const panel = sheet.querySelector ? sheet.querySelector(".menu-panel") : null;
  if (panel) panel.scrollTop = 0;
  document.getElementById("menu-backlog-open").focus();
  return true;
}

function menuSheetSetting(name) {
  const act = Object.prototype.hasOwnProperty.call(MENU_SETTING_ACTIONS, name) ? MENU_SETTING_ACTIONS[name] : null;
  if (act) act();
  syncMenuSheetSettings();
}

// Save and Load: the bar's handlers, unchanged. The sheet closes first, so their notice shows in the
// bar's save line as it always did (on a phone the sheet covers the bar).
function menuSaveGame() {
  if (menuSavingOff()) return false;
  closeMenuSheet();
  return saveGame();
}

function menuLoadGame() {
  if (menuSavingOff()) return false;
  closeMenuSheet();
  return loadGame();
}

// SUN-SECOND-TAB-GUARD-01: another tab has saved over the slot this run plays, so this tab saves
// nothing there. Return to title asks first, then leaves without saving: the other tab's save stays
// untouched and Continue loads it. Cancel keeps the run and the sheet as they were.
function menuLeaveTakenSlot() {
  if (typeof saveSlotTakenElsewhere !== "function" || typeof activeSaveSlot === "undefined") return null;
  const slot = activeSaveSlot;
  if (!saveSlotTakenElsewhere(slot)) return null;
  if (typeof reportSaveSlotTaken === "function") reportSaveSlotTaken(slot);
  let ok = false;
  try { ok = window.confirm(saveSlotTakenLeaveQuestion(slot)) === true; } catch (e) { ok = false; }
  return ok;
}

// O-8: back to the title, saving first with the Save button's own save. If the save fails, the sheet
// stays open, says so, and the run goes on; nothing is lost that was not already lost.
// With saving off there is nothing to save to: it asks, and on yes leaves the run unsaved.
function menuReturnToTitle() {
  if (menuSavingOff()) {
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
      setMenuSheetStatus(said + " · you are still in the run", true);
      return false;
    }
    // SUN-SECOND-TAB-GUARD-01: Continue on the title picks up here, so point it at this run's slot,
    // and only once this run's own save has succeeded (never when leaving a slot another tab holds).
    if (typeof writeCurrentSlotPointer === "function" && typeof activeSaveSlot !== "undefined") writeCurrentSlotPointer(activeSaveSlot);
  }
  closeMenuSheet({ returnFocus: false });
  showTitleScreen();
  return true;
}

// SUN-TESTER-READY-01: a plain-text report the player copies and pastes wherever they like. The game
// sends nothing: no request, no storage key, and no name. It says where the run is, the last orders,
// any script error this page has seen, and the browser. If copying is refused, the text is shown.
const problemErrors = [];
function noteProblemError(message) {
  const text = String(message || "").slice(0, 200);
  if (text && problemErrors[problemErrors.length - 1] !== text) problemErrors.push(text);
  if (problemErrors.length > 3) problemErrors.shift();
}

function buildProblemReport() {
  const shown = id => { const el = document.getElementById(id); return !!el && !el.classList.contains("hidden"); };
  const screen = ["title", "ending", "what-remains", "game"].find(name => shown(name + "-screen")) || "other";
  const inRun = screen !== "title" || (runBacklog.entries || []).length > 0;
  const lines = ["SUNSPLITTER PROBLEM REPORT", "What went wrong: ", "", "What you expected instead: ", "", "---",
    `Version: ${loadedGameVersion || "unknown"}, ${Object.keys(scenes).length} scenes`, `Screen: ${screen}`];
  if (inRun) {
    const ending = document.getElementById("ending-title");
    lines.push(`Scene: ${state.scene}`,
      `Ship: crew ${state.survivors}, hull ${state.integrity}, cohesion ${state.cohesion}, supplies ${state.supplies}, embryos ${state.embryos}`,
      `Dead: ${(state.dead || []).join(", ") || "none"}`);
    if ((screen === "ending" || screen === "what-remains") && ending && ending.textContent) lines.push(`Ending: ${ending.textContent}`);
    const orders = runBacklog.entries.filter(entry => entry.c).slice(-6);
    if (orders.length) lines.push("Last orders:", ...orders.map(entry => `- ${entry.s}: ${entry.c}`));
  }
  if (menuSavingOff()) lines.push("Saving: off in this browser");
  lines.push(`Errors: ${problemErrors.join(" | ") || "none"}`,
    `Browser: ${(typeof navigator !== "undefined" && navigator.userAgent) || "unknown"}`,
    `Window: ${window.innerWidth} x ${window.innerHeight}`);
  return lines.join("\n");
}

const REPORT_COPIED = "Copied. Paste it into a message, and say what went wrong at the top.";
const REPORT_BY_HAND = "Your browser would not copy it. Select the text below and copy it by hand.";
function copyProblemReport(chipId) {
  const chip = document.getElementById(chipId);
  const text = buildProblemReport();
  const old = document.getElementById("report-text");
  if (old) old.remove();
  const done = () => { if (chip) chip.textContent = REPORT_COPIED; };
  const byHand = () => {
    if (!chip) return;
    chip.textContent = REPORT_BY_HAND;
    const box = document.createElement("textarea");
    box.id = "report-text";
    box.className = "report-text";
    box.readOnly = true;
    box.rows = 8;
    box.setAttribute("aria-label", "Problem report");
    box.value = text;
    chip.after(box);
    box.focus();
    box.select();
  };
  try {
    return navigator.clipboard.writeText(text).then(done, byHand);
  } catch (e) {
    byHand();
    return Promise.resolve();
  }
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("error", event => { if (event && event.message) noteProblemError(`${event.message} (${String(event.filename || "").split("/").pop()}:${event.lineno || 0})`); });
  window.addEventListener("unhandledrejection", event => { const why = event && event.reason; noteProblemError(why && why.message ? why.message : why); });
}

(function registerMenuSheetDialog() {
  if (typeof MODAL_DIALOG_PRIMARY !== "undefined") MODAL_DIALOG_PRIMARY[MENU_SHEET_ID] = "menu-close";
  if (typeof MODAL_DIALOG_CANCEL !== "undefined") MODAL_DIALOG_CANCEL[MENU_SHEET_ID] = () => closeBacklogView() || closeMenuSheet();
  // Any screen change closes the sheet first, so it can never sit over the title or an ending.
  if (typeof showScreen === "function") {
    const previousShow = showScreen;
    showScreen = function(id) {
      if (menuSheetOpen()) closeMenuSheet({ returnFocus: false });
      return previousShow.apply(this, arguments);
    };
  }
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  function bind() {
    syncMenuSheetSettings();
    const sheet = document.getElementById(MENU_SHEET_ID);
    // Desktop: a click on the backdrop around the panel is Back to the scene.
    if (sheet && typeof sheet.addEventListener === "function") {
      sheet.addEventListener("click", event => { if (event && event.target === sheet) closeMenuSheet(); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
