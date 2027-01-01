// Sunsplitter — remains-pages.js
// SUN-AFTER-THE-RUN-01: What Remains was one column, over seven phone screens long, with thirteen buttons. It is a few short
// pages now, turned with the bar at the bottom: Back or Skip to the end on the left, the gold button on the right, always there.
// The words are the same, and src/engine-endings.js still writes them. A page with nothing on it is passed by.
let remainsAt = "remains-page-faces";

function remainsPages() {
  return ["faces", "run", "night", "crew", "table", "keep"].map(name => document.getElementById("remains-page-" + name))
    .filter(page => page && (["remains-page-faces", "remains-page-run", "remains-page-keep"].includes(page.id) || remainsPageHas(page.id)));
}
// What each of the other pages is for. Read when a page is turned, because a notebook can be gone by then.
function remainsPageHas(id) {
  if (id === "remains-page-night") return !!document.getElementById("remains-night-lead").textContent; // SUN-LATE-BOAT-PAYS-01
  const parts = { "remains-page-crew": ["what-remains-crew"], "remains-page-table": ["what-remains-ship", "notebooks", "log-line"] }[id];
  return parts.some(part => !document.getElementById(part).classList.contains("hidden"));
}

function paintRemainsPage() {
  const pages = remainsPages(), n = Math.max(0, pages.findIndex(page => page.id === remainsAt)), last = n === pages.length - 1;
  remainsAt = pages[n].id; // the page that it stood on can have emptied
  for (const page of document.querySelectorAll(".remains-page")) page.classList.toggle("hidden", page !== pages[n]);
  document.getElementById("remains-back").textContent = n ? "Back" : "Skip to the end";
  document.getElementById("remains-next").textContent = last ? "Play again" : "Next";
  document.getElementById("remains-progress").textContent = `${n + 1} of ${pages.length}`;
}

let remainsTurnedAt = 0;
function turnRemainsTo(page) {
  remainsTurnedAt = Date.now();
  remainsAt = page.id;
  paintRemainsPage();
  document.getElementById("main").scrollTop = 0;
  const heading = page.querySelector("h1, h2:not(.hidden)");
  if (heading) heading.focus({ preventScroll: true });
}
function remainsNext() {
  const pages = remainsPages(), n = pages.findIndex(page => page.id === remainsAt);
  if (n === pages.length - 1 && Date.now() - remainsTurnedAt < 400) return; // the second tap of two on Next, which turned to this page
  if (n === pages.length - 1) playAgain();
  else turnRemainsTo(pages[n + 1]);
}
function remainsBack() {
  const pages = remainsPages(), n = pages.findIndex(page => page.id === remainsAt);
  turnRemainsTo(n ? pages[n - 1] : pages[pages.length - 1]);
}

// Coming back from the memory board or the run's own log finds the page that it was opened from.
onScreenChange({ after(id) { if (id === "what-remains" && typeof document.querySelectorAll === "function") paintRemainsPage(); } });
