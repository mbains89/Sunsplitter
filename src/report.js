// Sunsplitter — report.js
// SUN-TESTER-READY-02: a note from the player to whoever sent them the game. Opened from the title, the Menu and
// What Remains. The player writes what they like, sees exactly what goes with it, and then either hands it to the
// phone's own share sheet (Messages, Mail and so on) or copies it.
//
// The game sends nothing: no request, no storage key, and no name. The note stays on the page until it is handed over
// or the page is left. It reads the run and never writes it.

const REPORT_SHEET_ID = "report-sheet";
const REPORT_ORDERS = 6;
const REPORT_SENT = "Handed over. Thank you.";
const REPORT_COPIED = "Copied. Paste it into a message to whoever sent you the game.";
const REPORT_BY_HAND = "Your browser would not copy it. Select the text below and copy it by hand.";

const problemErrors = [];
function noteProblemError(message) {
  const text = String(message || "").slice(0, 200);
  if (text && problemErrors[problemErrors.length - 1] !== text) problemErrors.push(text);
  if (problemErrors.length > 3) problemErrors.shift();
}

function reportScreen() {
  return ["title", "ending", "what-remains", "game"].find(name => {
    const el = document.getElementById(name + "-screen");
    return !!el && !el.classList.contains("hidden");
  }) || "other";
}

// How a finished run went, in the memory board's own words, from this run's state alone.
function reportRunForks() {
  const forks = shipMemoryRunForks([]);
  return MEMORY_BOARD_FORKS.filter(spec => spec.branches && spec.branches[forks[spec.fork]])
    .map(spec => `- ${spec.label}: ${spec.branches[forks[spec.fork]]}`);
}

// Everything that goes with the note. The player reads the same lines before sending them.
function reportFacts() {
  const screen = reportScreen(), entries = runBacklog.entries || [];
  const over = screen === "ending" || screen === "what-remains";
  const lines = [`Version: ${loadedGameVersion || "unknown"}, ${Object.keys(scenes).length} scenes`, `Screen: ${screen}`];
  if (screen !== "title" || entries.length > 0) {
    const ending = document.getElementById("ending-title");
    if (over && ending && ending.textContent) lines.push(`Ending: ${ending.textContent}`);
    lines.push(`Scene: ${state.scene}`,
      `Screens so far: ${runBacklog.gap ? "more than " : ""}${entries.length}${state.flags.telling ? `, telling ${state.flags.telling}` : ""}`,
      `Ship: crew ${visibleLivingCrewCount()}, hull ${state.integrity}, cohesion ${state.cohesion}, supplies ${state.supplies}, embryos ${state.embryos}`,
      `Dead: ${(state.dead || []).join(", ") || "none"}`);
    const forks = over ? reportRunForks() : [];
    if (forks.length) lines.push("This run:", ...forks);
    const orders = entries.filter(entry => entry.c).slice(-REPORT_ORDERS);
    if (orders.length) lines.push("Last orders:", ...orders.map(entry => `- ${entry.s}: ${entry.c}`));
  }
  if (savingIsOff()) lines.push("Saving: off in this browser");
  lines.push(`Errors: ${problemErrors.join(" | ") || "none"}`,
    `Browser: ${(typeof navigator !== "undefined" && navigator.userAgent) || "unknown"}`,
    `Window: ${window.innerWidth} x ${window.innerHeight}`);
  return lines.join("\n");
}

function reportText() {
  const note = document.getElementById("report-note");
  return `SUNSPLITTER REPORT\n${(note && note.value.trim()) || "(no note written)"}\n\n---\n${document.getElementById("report-facts").textContent}`;
}

function reportStatus(text) {
  document.getElementById("report-status").textContent = text;
  const old = document.getElementById("report-text");
  if (old) old.remove();
}

function reportOpen() {
  const sheet = document.getElementById(REPORT_SHEET_ID);
  return !!sheet && sheet.classList.contains("visible");
}

let reportBackground = [];
function openReport() {
  const sheet = document.getElementById(REPORT_SHEET_ID);
  if (!sheet || reportOpen()) return false;
  // From the Menu: the sheet closes first, and its button gets the focus back when the report closes.
  if (menuSheetOpen()) closeMenuSheet();
  if (openModalDialogElement()) return false;
  document.getElementById("report-facts").textContent = reportFacts();
  document.getElementById("report-send").classList.toggle("hidden", !(typeof navigator !== "undefined" && typeof navigator.share === "function"));
  reportStatus("");
  modalDialogOpeners[REPORT_SHEET_ID] = document.activeElement;
  reportBackground = Array.from(document.getElementById("app").children).filter(el => el !== sheet).map(el => [el, !!el.inert]);
  reportBackground.forEach(([el]) => { el.inert = true; });
  sheet.classList.remove("hidden");
  sheet.classList.add("visible");
  sheet.querySelector(".menu-panel").scrollTop = 0;
  focusModalDialog(REPORT_SHEET_ID);
  return true;
}

function closeReport() {
  if (!reportOpen()) return false;
  const sheet = document.getElementById(REPORT_SHEET_ID);
  sheet.classList.add("hidden");
  sheet.classList.remove("visible");
  reportBackground.forEach(([el, inert]) => { el.inert = inert; });
  reportBackground = [];
  restoreModalDialogFocus(REPORT_SHEET_ID);
  return true;
}

// The phone's own share sheet. Closing it is not a failure; a browser that refuses falls back to a copy.
function sendReport() {
  const note = document.getElementById("report-note");
  try {
    return navigator.share({ text: reportText() }).then(() => { reportStatus(REPORT_SENT); note.value = ""; },
      error => (error && error.name === "AbortError" ? undefined : copyReport()));
  } catch (e) {
    return copyReport();
  }
}

function copyReport() {
  const text = reportText();
  const byHand = () => {
    reportStatus(REPORT_BY_HAND);
    const box = document.createElement("textarea");
    box.id = "report-text";
    box.className = "report-text";
    box.readOnly = true;
    box.rows = 8;
    box.setAttribute("aria-label", "The whole report");
    box.value = text;
    document.getElementById("report-status").after(box);
    box.focus();
    box.select();
  };
  try {
    return navigator.clipboard.writeText(text).then(() => reportStatus(REPORT_COPIED), byHand);
  } catch (e) {
    byHand();
    return Promise.resolve();
  }
}

if (typeof MODAL_DIALOG_PRIMARY === "object") MODAL_DIALOG_PRIMARY[REPORT_SHEET_ID] = "report-close";
if (typeof MODAL_DIALOG_CANCEL === "object") MODAL_DIALOG_CANCEL[REPORT_SHEET_ID] = () => closeReport();

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("error", event => { if (event && event.message) noteProblemError(`${event.message} (${String(event.filename || "").split("/").pop()}:${event.lineno || 0})`); });
  window.addEventListener("unhandledrejection", event => { const why = event && event.reason; noteProblemError(why && why.message ? why.message : why); });
}
