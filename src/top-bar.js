// Sunsplitter — top-bar.js
// SUN-TOP-BAR-01 (Manraj 2026-12-31): the four numbers at the top open. Crew is the list of everybody aboard (paintCrewPanel, src/engine.js);
// Hull, Cohesion and Supplies each say what moved them, newest first, and what a low number does. One is open at a time, and a tap
// anywhere else closes it and does nothing more.
// What moved a number is kept with the screen that it moved on, in the Backlog (backlogRecordMoves). A run from before this has no reasons
// for its earlier screens, and says so.
// STATE WRITES: none.

const TOP_STATS = {
  integrity: { name: "Hull", what: "How much of the ship still holds.", low: "It's failing, and everybody can hear it.", mid: "It holds, and it creaks.", high: "It's holding.", worn: "Another piece of the old hull gave way." },
  cohesion: { name: "Cohesion", what: "How well the crew holds together, and whether they still follow you.", low: "They're close to going their own way.", mid: "They do what you ask, and they talk about it afterward.", high: "They're with you.", worn: "Everybody is worn out." },
  supplies: { name: "Supplies", what: "Food, medicine and parts. Meals and repairs both use them.", low: "The shelves are nearly bare.", mid: "Everybody has started counting.", high: "There's enough, for now.", worn: "Some of the stores were lost." }
};
const TOP_MOVES_SHOWN = 4;
let topBarOpen = null;

// What has moved a number, newest first: [{ by, why, where }]. The words are the order's own, as the button had them.
function statMoves(key) {
  const at = BACKLOG_MOVED.indexOf(key), out = [];
  for (const entry of runBacklog.entries) {
    const where = sceneHead(entry.s)?.title || "";
    if (entry.w?.[at]) out.push({ by: entry.w[at], why: key === "cohesion" && state.flags.terms_broken_at === entry.s ? "Somebody died, and you'd promised that nobody would." : TOP_STATS[key].worn, where });
    if (entry.n?.[at]) out.push({ by: entry.n[at], why: entry.c, where });
  }
  return out.reverse();
}
function statPanelHtml(key) {
  const stat = TOP_STATS[key], value = state[key], moves = statMoves(key), rest = moves.slice(TOP_MOVES_SHOWN), room = key === "cohesion" ? cohesionRoom() : 100;
  const row = move => `<li><b class="effect-${move.by > 0 ? "pro" : "con"}">${move.by > 0 ? "+" : "\u2212"}${Math.abs(move.by)}</b><span>${escapeHtml(turnOrder(move.why)[0])}${move.where ? `<small>${escapeHtml(move.where)}</small>` : ""}</span></li>`;
  const early = runBacklog.gap || runBacklog.entries.some(entry => entry.c !== null && !entry.n && !entry.w) && !moves.length;
  const level = value < 30 ? "low" : value < 60 ? "mid" : "high"; // SUN-PLAIN-SCREENS-01: how it stands first and large, and then the rest
  return `<div class="stat-top ${level}"><h2 id="stat-panel-name">${stat.name} <b>${value}%</b></h2><i style="--at: ${value}%"></i><strong>${stat[level]}</strong></div><p>${stat.what}${value < 30 ? " An order that costs more than you have left is closed." : ""}${value < 30 ? dryRule(key) : ""}${aheadRule(key)}${closeCrewRule(key)}</p>` +
    (room < 100 ? `<p>It can't go above ${room}% again, because of who was left behind.</p>` : "") +
    `<h3>What moved it</h3>` +
    (moves.length ? `<ul>${moves.slice(0, TOP_MOVES_SHOWN).map(row).join("")}</ul>${rest.length ? `<details><summary>Show ${rest.length} more</summary><ul>${rest.map(row).join("")}</ul></details>` : ""}` : "") +
    (early ? `<p>What moved it earlier in this run wasn't kept.</p>` : moves.length ? "" : `<p>Nothing yet.</p>`);
}

function closeStatPanel() {
  const panel = document.getElementById("stat-panel");
  if (!topBarOpen || !panel) return;
  topBarOpen = null;
  panel.classList.add("hidden");
  document.querySelectorAll(".stat-open").forEach(button => button.setAttribute("aria-expanded", "false"));
}
function toggleStatPanel(key) {
  const panel = document.getElementById("stat-panel"), was = topBarOpen;
  closeStatPanel();
  if (crewPanelIsOpen(document.getElementById("crew-panel"))) toggleCrewPanel();
  if (was === key) return;
  topBarOpen = key;
  panel.innerHTML = statPanelHtml(key);
  panel.classList.remove("hidden");
  panel.scrollTop = 0;
  const button = document.getElementById(`btn-${key}`);
  button.setAttribute("aria-expanded", "true");
  button.focus();
}

// ─── The crew's cards ───

// SUN-CREW-GRID-01 (Manraj 2027-01-01: "a grid version of the crew that shrinks and grows"): the face, the name, and one line. A heart says that
// a romance can begin (an outline) or has begun (full). The rest is on their page, a tap away, and in the card's label.
const CREW_HEART = { "romance open": "open", perhaps: "open", together: "full" };
function crewCardHtml(who, name, word, think) {
  const heart = CREW_HEART[word], free = freeTimeOn() && who !== "rourke", now = free && freeTimeButtons(who).length > 0;
  const line = free ? (now ? "Free now" : "Busy just now") : word && !heart ? word : think === OPINION_WORDS.unsure ? "unsure" : think, said = line.charAt(0).toUpperCase() + line.slice(1);
  return `${faceCrop(who)}${heart ? `<svg class="crew-heart ${heart}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.4 2.8 12 2.8 8.7 2.8 5.9 5 4 7.3 4c2 0 3.7 1.1 4.7 3 1-1.9 2.7-3 4.7-3 2.3 0 4.5 1.9 4.5 4.7 0 3.300-2.200 6.700-9.200 11.800Z"/></svg>` : ""}` +
    `<span class="crew-chip-words"><b>${name}</b>${line ? `<span class="crew-chip-think${now || word && !heart && !free ? " bright" : ""}">${escapeHtml(said)}</span>` : ""}</span>`;
}

// What the card's label says last: what the two of you can do now, or how much is still to come.
function crewRowLine(who) {
  if (!isAlive(who)) return crewConditionNote(who) || "";
  if (who === "rourke") return ""; // he is there for the first minutes, and has no page of what is to come
  const now = freeTimeButtons(who).map(btn => freeDoName(btn.__ssChoice) || "Go and see");
  if (now.length) return `Now: ${now.join(", ")}`;
  if (freeTimeOn()) return "Busy just now";
  const left = crewAhead(who).length;
  return left ? `${left} ${left === 1 ? "thing" : "things"} still to come` : "Nothing more to start";
}

(function wireTopBar() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  // A tap beside an open menu only closes it: it doesn't read on, and it doesn't give an order.
  document.addEventListener("click", event => {
    const at = event.target, board = document.getElementById("crew-panel"), crewOpen = crewPanelIsOpen(board);
    if (isTutorialOpen() && at?.closest?.("#status")) dismissTutorial(); // it says to tap there, and it would lie over what opens
    if (!topBarOpen && !crewOpen || typeof at?.closest !== "function" || at.closest("#stat-panel, #crew-panel, #crew-sheet, .stat")) return;
    closeStatPanel();
    if (crewOpen) toggleCrewPanel();
    if (at.closest("#main, #scene-image-wrap, #turn-bar")) { event.stopPropagation(); event.preventDefault(); }
  }, true);
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !topBarOpen) return;
    const button = document.getElementById(`btn-${topBarOpen}`);
    closeStatPanel();
    button.focus();
  });
  onScreenChange({ before: closeStatPanel });
})();
