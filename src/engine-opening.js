// Sunsplitter — engine-opening.js
// The slides before a run and before an ending (showCinematic), and the card that explains the five numbers after the
// first order (showTutorialAfterOrder). Moved out of src/engine.js and src/validate.js (SUN-CLEAN-SELF-CHECK-01, L-043).
// A plain script that index.html loads after engine.js.

// Presentation only: never serialized into run state or save flags.
let currentCinematic = null;
let cinematicTimer = null;

function cancelCinematic() {
  if (cinematicTimer !== null) clearTimeout(cinematicTimer);
  cinematicTimer = null;
  currentCinematic = null;
}

// SUN-FIX-UIUX-P2-INTRO-PACE-01: slide 1 waits for the player, so it can't move on while they reach for Back to title.
function introWaits() {
  const c = currentCinematic;
  return !!c && c.kind === "intro" && c.index === 0 && !c.paceArmed;
}

function scheduleCinematicFrame() {
  if (cinematicTimer !== null) clearTimeout(cinematicTimer);
  cinematicTimer = null;
  if (!currentCinematic || currentCinematic.paused || introWaits()) return;
  const timer = setTimeout(() => {
    if (cinematicTimer === timer) advanceCinematic();
  }, 6000);
  cinematicTimer = timer;
}

function renderCinematicFrame(resetScroll = false) {
  if (!currentCinematic) return;
  if (resetScroll) document.getElementById("cinematic-body").scrollTop = 0;
  const c = currentCinematic;
  document.getElementById("cinematic-text").textContent = c.frames[c.index];
  document.getElementById("cinematic-progress").textContent = `${c.index + 1} / ${c.frames.length}`;
  document.getElementById("cinematic-next").textContent = c.index + 1 === c.frames.length
    ? (c.kind === "intro" ? "Begin story" : "Read ending") : "Next";
  const pause = document.getElementById("cinematic-pause");
  const waits = c.paused || introWaits(); // SUN-REVIEW-SCREENS-01: nothing is moving on slide 1, so there's nothing to pause
  pause.textContent = waits ? "Resume" : "Pause";
  pause.setAttribute("aria-pressed", String(waits));
  const screen = document.getElementById("cinematic-screen"), intro = c.kind === "intro";
  screen.classList.toggle("cinematic-paused", c.paused);
  screen.classList.toggle("cinematic-intro", intro);
  const back = document.getElementById("cinematic-back");
  back.classList.toggle("hidden", !intro && c.index === 0);
  back.textContent = intro && c.index === 0 ? "Back to title" : "Back";
  document.getElementById("cinematic-skip").textContent = intro ? "Skip intro" : "Skip ending";
  if (intro) {
    const img = document.getElementById("cinematic-image");
    setManagedImageSource(img, introSlideArt(c.index));
    if (img) img.alt = (before() ? before().slides[c.index].alt : INTRO_SLIDE_ALT[c.index]) || "";
    if (c.index < INTRO_SLIDE_ART.length - 1) warmPicture(introSlideArt(c.index + 1));
  }
  scheduleCinematicFrame();
}

// SUN-OPENING-01: one line for each picture (INTRO_SLIDE_ART). Slide 1 uses the people-free bunks, because the reader has
// met no one yet. Only what the first scenes already state (the damaged docking ring, the dark drive, no
// destination, Rourke on the table). How the Commander came aboard and what the cascade was are left
// alone (SUN-LAST-DAY-01 says only what it looked like from the pad, and when), and no cross-run line goes here (L-054: title, tone and wake only).
const INTRO_SLIDE_TEXT = [
  "On the last night it got light at two in the morning, and people took photographs. By twenty past four the door was shut. Inside there are bunks made up for thousands, and bags on the floor, sent ahead by people who never reached the hatch.",
  "The docking ring is torn open. The drive is dark. No one has set a course, because no one has said where there is left to go.",
  "Alarm lights run the length of the corridor. In the medical bay, a man is dying on the next table, and you open your eyes."
];

const INTRO_SLIDE_ART = ["images/art_r2_empty_berths.jpg", "images/ship_exterior_2.jpg", "images/onboarding_background.jpg"];
const INTRO_SLIDE_ALT = ["Two rows of made-up bunks with no one in them, bags left on the floor.", "The Sunsplitter from outside, its hull plates torn open.", "An empty corridor in red alarm light, one wall broken through."];
function introSlideArt(index) {
  if (before()) return before().slides[index].art; // SUN-COMMANDER-PAST-01
  return INTRO_SLIDE_ART[index] || INTRO_SLIDE_ART[0];
}
function retreatCinematic() {
  if (!currentCinematic) return false;
  if (currentCinematic.index > 0) { currentCinematic.index -= 1; renderCinematicFrame(true); return true; }
  if (currentCinematic.kind === "intro") { cancelCinematic(); showTitleScreen(); return true; }
  return false;
}

function showCinematic(kind) {
  cancelCinematic();
  const intro = kind === "intro";
  // SUN-OPENING-01: the title prologue has just been read, so the intro does not replay it. Its three
  // lines (INTRO_SLIDE_TEXT) go with its three pictures and end where wake begins.
  // The ending cinematic still reuses the already-resolved ending, never new prose.
  const frames = intro
    ? INTRO_SLIDE_TEXT.slice().map((line, index) => before() ? before().slides[index].text : line) // SUN-COMMANDER-PAST-01
    : document.getElementById("ending-text").textContent.split(/\n\n+/).slice(0, 2);
  const reduced = typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  currentCinematic = { kind, frames, index: 0, paused: reduced };
  document.getElementById("cinematic-heading").textContent = intro ? "Sunsplitter" : document.getElementById("ending-title").textContent;
  showScreen("cinematic");
  if (!intro) {
    // Neutral bookend: no new roster or baked-in HUD assertion from an enlarged plate.
    // The existing ending screen retains its own outcome-selected art unchanged.
    const img = document.getElementById("cinematic-image");
    setManagedImageSource(img, "images/onboarding_background.jpg");
    img.alt = "Ending cinematic bookend — empty corridor (not the outcome plate).";
  }
  renderCinematicFrame(true);
}

function finishCinematic() {
  if (!currentCinematic) return false;
  const kind = currentCinematic.kind;
  cancelCinematic();
  showScreen(kind === "intro" ? "game" : "ending");
  // The first scene was rendered behind the intro; this is the player's first look at it.
  if (kind === "intro") {
    showScene(state.scene, { skipOnEnter: true, resume: true, firstView: true });
    tutorialAfterFirstOrder = !tutorialSeen();
  }
  return true;
}

function advanceCinematic() {
  if (!currentCinematic) return;
  if (++currentCinematic.index >= currentCinematic.frames.length) finishCinematic();
  else renderCinematicFrame(true);
}

function toggleCinematicPause() {
  if (!currentCinematic) return;
  const waits = currentCinematic.paused || introWaits();
  if (waits) currentCinematic.paceArmed = true;
  currentCinematic.paused = !waits;
  renderCinematicFrame();
}

function pauseCinematicForBackground() {
  if (!currentCinematic) return;
  currentCinematic.paused = true;
  renderCinematicFrame();
}

if (typeof document.addEventListener === "function") {
  document.addEventListener("keydown", e => {
    if (currentCinematic && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      finishCinematic();
    }
  });
}

const TUTORIAL_SEEN_KEY = "sunsplitter_tutorial_seen_v1";
const TUTORIAL_TOPFIELDS = ["Crew", "Hull", "Coh", "Sup", "Emb"];
function tutorialSeen() { try { return localStorage.getItem(TUTORIAL_SEEN_KEY) === "1"; } catch (_) { return false; } }
function markTutorialSeen() { try { localStorage.setItem(TUTORIAL_SEEN_KEY, "1"); } catch (_) {} }
function isTutorialOpen() {
  const overlay = document.getElementById("tutorial-overlay");
  return !!(overlay && !overlay.classList.contains("hidden"));
}
function dismissTutorial() {
  const overlay = document.getElementById("tutorial-overlay");
  if (overlay) { overlay.classList.add("hidden"); overlay.classList.remove("visible"); }
  markTutorialSeen();
  restoreModalDialogFocus("tutorial-overlay");
  return true;
}
function skipTutorial() { return dismissTutorial(); }
function showTutorialOverlay() {
  const overlay = document.getElementById("tutorial-overlay");
  if (!overlay) return false;
  const copy = document.getElementById("tutorial-copy");
  if (copy && !copy.textContent) copy.textContent = "Your first order has already moved one of these five numbers. When one runs low, some choices close.";
  const list = document.getElementById("tutorial-topfields");
  if (list && !list.textContent) list.textContent = TUTORIAL_TOPFIELDS.join(" ");
  overlay.classList.remove("hidden");
  overlay.classList.add("visible");
  focusModalDialog("tutorial-overlay");
  return true;
}
// SUN-FIRST-SCENE-CLEAR-01: the card waits for the first order, so nothing covers the first scene. Every
// choice in wake moves cohesion, which is what the card's first sentence says.
let tutorialAfterFirstOrder = false;
// A reload before the first order comes back through Continue (loadSaveSlot), not the intro: wait for the order again.
function askForTutorialAgain() { tutorialAfterFirstOrder = state.scene === "wake" && !tutorialSeen(); }
function showTutorialAfterOrder(from) {
  // SUN-REVIEW-GPT-SCREENS-01: the orders under the card can be pressed while it's up. Pressing one is an answer to the card, too.
  if (isTutorialOpen() && state.scene !== from) { dismissTutorial(); return; }
  const game = document.getElementById("game-screen");
  if (!tutorialAfterFirstOrder || from !== "wake" || state.scene === "wake" || !game || game.classList.contains("hidden")) return;
  tutorialAfterFirstOrder = false;
  showTutorialOverlay();
}
onScreenChange({ after(id) {
  if (id === "game" || !isTutorialOpen()) return;
  const overlay = document.getElementById("tutorial-overlay");
  if (overlay) { overlay.classList.add("hidden"); overlay.classList.remove("visible"); }
  delete modalDialogOpeners["tutorial-overlay"];
} });
