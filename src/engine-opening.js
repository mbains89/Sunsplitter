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
  screen.classList.toggle("cinematic-whole", intro && !!c.slides[c.index].whole); // SUN-OPENING-FRAMING-01
  const back = document.getElementById("cinematic-back");
  back.classList.toggle("hidden", !intro && c.index === 0);
  back.textContent = intro && c.index === 0 ? "Back to title" : "Back";
  document.getElementById("cinematic-skip").textContent = intro ? "Skip intro" : "Skip ending";
  if (intro) {
    const img = document.getElementById("cinematic-image");
    setManagedImageSource(img, introSlideArt(c.index));
    if (img) img.alt = c.slides[c.index].alt || "";
    if (c.index < c.slides.length - 1) warmPicture(introSlideArt(c.index + 1));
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
const INTRO_SLIDE_ALT = ["Two rows of made-up bunks with no one in them, bags left on the floor.", "The Sunsplitter from outside, its hull plates torn open.", "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side."];

// SUN-OPENING-SHOTS-01 (L-091): the long opening, seen once on each device. One shot for everybody aboard on the last night, and what
// happened to Rourke: he heard something at door six and went to look. What it was is the mystery of src/first-night.js, so no
// shot shows it or hints at it. That Lena went in without a suit is hers to tell, months later (scenes-03).
// SUN-OPENING-PICTURES-01: opening_names, opening_keys and opening_ring are Manraj's, approved on 2026-12-29. The hole in the last one
// shows only stars. The ring of keys is still in his hand there, and key six is not on it: it is in the lock (src/first-night.js).
// SUN-OPENING-PICTURES-02: so are opening_count, opening_hands, opening_listen, opening_seeds and opening_blister, the same day.
// SUN-OPENING-PICTURES-03: and opening_hatch, approved on 2026-12-30: Lena, who came last, by the stairs (src/crew-word.js).
// SUN-OPENING-FRAMING-01: `whole` shows the whole picture above the words on a phone, for a shot whose point is low in the picture.
// Two shots start a run with no past; a picked past starts with its own two. Both end on their own third short slide.
const OPENING_START = [
  { art: "images/opening_hatch.jpg", alt: "Lena stands at a big round hatch, shut behind her, one hand on its lock, looking at you.",
    text: "On the last night it got light at two in the morning, and people took photographs. By twenty past four the door was shut." },
  { art: INTRO_SLIDE_ART[0], alt: INTRO_SLIDE_ALT[0],
    text: "Inside there are bunks made up for thousands, and bags on the floor, sent ahead by people who never reached the hatch." }
];
const OPENING_CREW = [
  { who: ["elias"], art: "images/opening_count.jpg", alt: "Elias, from the side, one hand on a rack of bunks. Two people stand far behind him in the dark.",
    text: "Elias Kane, security, is counting who got in. It doesn't take him long, so he does it again." },
  { who: ["lena"], whole: true, art: "images/opening_hands.jpg", alt: "Lena washes her hands at a steel sink, looking at you. There's an empty bed behind her.",
    text: "Dr. Lena Voss has a whole hospital to herself. She washes her hands, and waits for somebody to need it." },
  { who: ["mira"], art: "images/opening_listen.jpg", alt: "Mira sits against a wall of open pipes and cables, writing in a big logbook and looking at you.",
    text: "Mira Solis, the drive engineer, has the wall off. The ship is making a noise that isn't in the manual, and she's writing it in." },
  { who: ["amara", "sela"], art: "images/opening_names.jpg", alt: "Amara reads names off a sheet between rows of bunks. Sela sits on a crate in front of her.",
    text: "Amara Vale is calling out names, one at a time, and waiting after each one. Sela is twenty. She sits on a crate at the end of the row, and listens to all of them." },
  { who: ["tomas"], whole: true, art: "images/opening_seeds.jpg", alt: "Tomas leans over a tray of seedlings, his eyes down and one hand on the soil.",
    text: "Brother Tomas has taken the last of the seeds out to the growing annex. He says good night to them." },
  { who: ["jiro"], art: "images/opening_blister.jpg", alt: "Jiro draws on a star chart under a dome of stars. Behind him, one small dark red world.",
    text: "Jiro Okada is out in the navigation blister, working out where you are. He doesn't look back at where you were." },
  { who: ["rourke"], art: "images/opening_keys.jpg", alt: "Rourke in a dark corridor, a ring of keys in his hand, looking at something off to one side.",
    text: "Marcus Rourke, docking crew, is whistling in the tube. He stops. There's something at door six. He gets out his keys, and he goes to look." },
  { who: [], art: "images/opening_ring.jpg", alt: "Rourke, from behind, holds on to a rail as he's pulled toward a hole torn in the docking ring.",
    text: "Then the docking ring tears open, with him in it, and the drive goes dark. Nobody else saw what it was. Lena goes in to get him." }
];
const OPENING_SEEN_KEY = "sunsplitter_opening_seen_v1";
let openingSeenHere = false; // where storage is blocked, once a visit
function openingSeen() { try { return openingSeenHere || localStorage.getItem(OPENING_SEEN_KEY) === "1"; } catch (_) { return openingSeenHere; } }
function markOpeningSeen() { openingSeenHere = true; try { localStorage.setItem(OPENING_SEEN_KEY, "1"); } catch (_) {} }
function introSlides() {
  const past = before(); // SUN-COMMANDER-PAST-01
  const short = past ? past.slides : INTRO_SLIDE_TEXT.map((text, n) => ({ text, art: INTRO_SLIDE_ART[n], alt: INTRO_SLIDE_ALT[n] }));
  return openingSeen() ? short : [...(past ? short.slice(0, 2) : OPENING_START), ...OPENING_CREW, short[2]];
}
function introSlideArt(index) { return currentCinematic.slides[index].art; }
function retreatCinematic() {
  if (!currentCinematic) return false;
  if (currentCinematic.index > 0) { currentCinematic.index -= 1; renderCinematicFrame(true); return true; }
  if (currentCinematic.kind === "intro") { cancelCinematic(); showTitleScreen(); return true; }
  return false;
}

function showCinematic(kind) {
  cancelCinematic();
  const intro = kind === "intro";
  // SUN-OPENING-01: the title prologue has just been read, so the intro does not replay it. It ends where wake begins.
  // The ending cinematic still reuses the already-resolved ending, never new prose.
  const slides = intro ? introSlides() : null;
  const frames = intro ? slides.map(slide => slide.text)
    : document.getElementById("ending-text").textContent.split(/\n\n+/).slice(0, 2);
  const reduced = typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  currentCinematic = { kind, slides, frames, index: 0, paused: reduced };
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
    markOpeningSeen();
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
