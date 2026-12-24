// Sunsplitter — run-log.js
// SUN-READ-RUN-01 (L-062): the run just finished, to read from its first screen to its ending.
//
// Opened from What Remains only. It prints the run's own backlog (src/engine-backlog.js) as the Menu's
// Backlog does, then the ending as the ending screen shows it. It keeps nothing: the backlog still lives and
// goes with its save, so the next run's first order ends it. Leaving the screen drops the markup.

// The screens of the run. The ending is not one of them, so the last one is kept whatever was ordered on it.
function runLogEntries() {
  return typeof runBacklog === "object" && runBacklog && Array.isArray(runBacklog.entries) ? runBacklog.entries : [];
}

function runLogEndingHtml() {
  const text = id => { const el = document.getElementById(id); return el ? escapeHtml(String(el.textContent || "").trim()) : ""; };
  return `<li><h2 class="ending-subheading">${text("ending-title")}</h2>${sceneTextHtml(text("ending-text"))}</li>`;
}

function renderRunLog(on) {
  const list = document.getElementById("run-log-list");
  const note = document.getElementById("run-log-note");
  if (!list || !note) return false;
  list.innerHTML = on ? runLogEntries().map(backlogEntryHtml).join("") + runLogEndingHtml() : "";
  const gap = on && !!runBacklog.gap;
  note.textContent = gap ? BACKLOG_NOTE_GAP : "";
  note.classList.toggle("hidden", !gap);
  return true;
}

function runLogShown(id) {
  const el = document.getElementById(id + "-screen");
  return !!el && !el.classList.contains("hidden");
}

function openRunLog() {
  if (!runLogShown("what-remains") || !renderRunLog(true)) return false;
  showScreen("run-log");
  return true;
}

function closeRunLog() {
  if (!runLogShown("run-log")) return false;
  showScreen("what-remains");
  const opener = document.getElementById("btn-run-log");
  if (opener && typeof opener.focus === "function") opener.focus();
  return true;
}

(function registerRunLog() {
  if (typeof showScreen !== "function") return;
  const previousShow = showScreen;
  showScreen = function(id) {
    const shown = previousShow.apply(this, arguments);
    if (id !== "run-log") renderRunLog(false);
    // Offered when there is a run to read: a save whose backlog was lost has none.
    if (id === "what-remains") {
      const button = document.getElementById("btn-run-log");
      if (button) button.classList.toggle("hidden", !runLogEntries().length);
    }
    return shown;
  };
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", event => {
    if (!event || event.key !== "Escape" || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (closeRunLog() && typeof event.preventDefault === "function") event.preventDefault();
  });
})();
