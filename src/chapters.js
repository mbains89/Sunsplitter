// Sunsplitter — chapters.js
// SUN-CHAPTERS-01 (Manraj 2027-01-01: "we could break the game into chapters"; on the board the same day, "Fixes and chapters go on").
// The run in six chapters of about a quarter of an hour each. Between two of them stands one page: what you did, what it changed, how the ship
// stands, and the next chapter's question. The run is already saved there, so it's the place to stop on a phone.
//
// NOTHING IN THE STORY MOVES: a break falls between two screens that follow each other anyway. The page opens over the next screen, which is
//   there behind it, and says nothing that this next screen has to tell (the journal is read before that screen writes anything to the run).
// STATE WRITES: flags.chapter (the chapter you're in, 2 to 6; none in chapter 1) and flags.chapter_from (how many screens the Backlog held when it
//   began). A save from before has neither: it goes on in its place, and meets the page at its next break.
// Starting from a later chapter (L-055) isn't here. It waits for the outside players.

const CHAPTERS = [
  { name: "You have command", ask: "Will this crew follow you?", image: "images/abandoned_sealed.jpg", minutes: 17 },
  { name: "Voices out there", ask: "Who else is still alive out there?", image: "images/art_r2_observation_wreck.jpg", minutes: 22 },
  { name: "The last survivor", ask: "Who else do you let aboard?", image: "images/art_r2_empty_berths.jpg", minutes: 20 },
  { name: "Cracks in the crew", ask: "Who will break first?", image: "images/corridor_half_dark.jpg", minutes: 24 },
  { name: "One pump, two alarms", ask: "Can you keep both the crew and the vault alive?", image: "images/after_supper_cold.jpg", minutes: 24 },
  { name: "The last order", ask: "Where does the ship go?", image: "images/dark_planet.jpg", minutes: 16 }
];
const CHAPTER_ORDERS_SHOWN = 3, CHAPTER_THREADS_SHOWN = 4;
let chapterClosing = null; // what the page will say, from the break until the page is closed
let chapterFrom = "";      // the screen that the last order was given on: a scene that only hands on to another is never one
let chapterInert = [];

function chapterNow() { const n = state.flags.chapter; return Number.isInteger(n) && n >= 2 && n <= CHAPTERS.length ? n : 1; }

// Which chapter begins with the step from one screen to the next, or 0.
function chapterBegins(from, id) {
  if (from === id) return 0;
  if (from === "faction_split") return 6;
  if (from === "act3_crisis_declare") return 5;
  if (id === "act3_spine_next") return 4;
  if (from === "course_open") return 3;
  return id === "past_leak" ? 2 : 0;
}

// showScene asks here before the next screen is entered, so what that screen writes isn't known yet.
function chapterGate(id, opts) {
  if (opts.resume || id === "wake") { chapterClosing = null; chapterFrom = ""; chapterClose(false); } // another run
  if (opts.resume || opts.skipOnEnter) return;
  // An imported run has none of its earlier screens: what comes now belongs to this chapter from the first.
  if (state.flags.chapter_from > runBacklog.entries.length) state.flags.chapter_from = 0;
  const was = chapterNow(), next = chapterBegins(chapterFrom, id);
  if (next <= was) return;
  const entries = runBacklog.entries || [], from = Number.isInteger(state.flags.chapter_from) ? state.flags.chapter_from : 0;
  chapterClosing = chapterPage(next - 1, next, entries.slice(from < entries.length ? from : 0));
  state.flags.chapter = next;
  state.flags.chapter_from = entries.length;
}

// The orders that moved the ship most, in the order that they were given, and where each matter of the chapter stands.
function chapterPage(over, next, entries) {
  const size = entry => (entry.n || []).reduce((sum, n) => sum + Math.abs(n), 0);
  const orders = entries.filter(entry => entry.c && size(entry) && sceneHead(entry.s)).sort((a, b) => size(b) - size(a)).slice(0, CHAPTER_ORDERS_SHOWN);
  const met = journalThreads().map(thread => ({ ...thread, at: entries.reduce((at, entry, i) => thread.scenes.some(start => entry.s.startsWith(start)) ? i : at, -1) }))
    .filter(thread => thread.at >= 0 && thread.words).sort((a, b) => b.over - a.over || b.at - a.at).slice(0, CHAPTER_THREADS_SHOWN);
  const moved = BACKLOG_MOVED.map((stat, i) => entries.reduce((sum, entry) => sum + (entry.n ? entry.n[i] : 0) + (entry.w ? entry.w[i] : 0), 0));
  return { over, next, orders: entries.filter(entry => orders.includes(entry)).map(entry => ({ title: sceneHead(entry.s).title, order: entry.c, moved: entry.n })), threads: met,
    ship: BACKLOG_MOVED.map((stat, i) => ({ name: CHOICE_MADE_STATS[stat], now: state[stat], moved: moved[i] })), crew: visibleLivingCrewCount() };
}

const chapterSigned = n => n > 0 ? `+${n}` : `−${Math.abs(n)}`;
function chapterHtml(page) {
  const over = CHAPTERS[page.over - 1], next = CHAPTERS[page.next - 1];
  const moves = row => row.map((n, i) => n ? `<span class="${n > 0 ? "up" : "down"}">${CHOICE_MADE_STATS[BACKLOG_MOVED[i]]} ${chapterSigned(n)}</span>` : "").join("");
  return `<div class="chapter-top"><img src="${over.image}" alt="" /><div><p>End of chapter ${page.over} of ${CHAPTERS.length}</p><h2 id="chapter-heading" tabindex="-1">${escapeHtml(over.name)}</h2></div></div>` +
    (page.orders.length ? `<h3>What you did</h3><ul class="chapter-orders">${page.orders.map(row => `<li><span>${escapeHtml(row.title)}</span><b>${escapeHtml(row.order)}</b><p>${moves(row.moved)}</p></li>`).join("")}</ul>` : "") +
    (page.threads.length ? `<h3>Where it stands</h3><ul class="chapter-threads">${page.threads.map(row => `<li><b>${escapeHtml(row.title)}</b><p>${escapeHtml(row.words)}</p></li>`).join("")}</ul>` : "") +
    `<h3>The ship now</h3><ul class="chapter-ship"><li><b>${page.crew}</b><span>Crew alive</span></li>${page.ship.map(row => `<li><b>${row.now}</b><span>${row.name}</span><em>${row.moved ? chapterSigned(row.moved) : "no change"}</em></li>`).join("")}</ul>` +
    `<div class="chapter-next"><p>Next, chapter ${page.next}: ${escapeHtml(next.name)}</p><b>${escapeHtml(next.ask)}</b><span>About ${next.minutes} minutes</span></div>`;
}

function chapterOpen() { const el = document.getElementById("chapter-page"); return !!el && el.classList.contains("visible"); }

// makeChoice calls this last: the next screen is up and the run is saved.
function chapterShow() {
  const page = chapterClosing, el = document.getElementById("chapter-page"), body = document.getElementById("chapter-body");
  chapterClosing = null;
  if (!page || !el || !body) return;
  chapterClose(false); // never two at once: what was inert before the first one has to be known
  body.innerHTML = chapterHtml(page);
  document.getElementById("chapter-saved").textContent = savingIsOff() ? "Saving is off in this tab." : "Your run is saved. This is a good place to stop.";
  document.getElementById("chapter-go").textContent = `Start chapter ${page.next}`;
  const app = document.getElementById("app");
  chapterInert = Array.from((app && app.children) || []).filter(child => child !== el).map(child => [child, !!child.inert]);
  chapterInert.forEach(([child]) => { child.inert = true; });
  el.classList.remove("hidden");
  el.classList.add("visible");
  body.scrollTop = 0;
  const heading = document.getElementById("chapter-heading");
  if (heading && typeof heading.focus === "function") heading.focus({ preventScroll: true });
}
function chapterClose(focus = true) {
  const el = document.getElementById("chapter-page");
  if (!el || !chapterOpen()) return;
  el.classList.add("hidden");
  el.classList.remove("visible");
  chapterInert.forEach(([child, inert]) => { child.inert = inert; });
  chapterInert = [];
  const main = focus && document.getElementById("main");
  if (main && typeof main.focus === "function") main.focus({ preventScroll: true });
}
function chapterStop() { chapterClose(); menuReturnToTitle(); }
// Whatever else takes the screen (the title, an ending, another tab's run), the page doesn't stay lying over it.
onScreenChange({ before() { chapterClose(false); } });
