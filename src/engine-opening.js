// Sunsplitter — engine-opening.js
// The slides before a run and before an ending (showCinematic), and the card that explains the four numbers after the
// first order (showTutorialAfterOrder). Moved out of src/engine.js and src/validate.js (SUN-CLEAN-SELF-CHECK-01, L-043).
// A plain script that index.html loads after engine.js.

// Presentation only: never serialized into run state or save flags.
let currentCinematic = null;

function cancelCinematic() {
  currentCinematic = null;
}

function renderCinematicFrame(resetScroll = false) {
  if (!currentCinematic) return;
  if (resetScroll) document.getElementById("cinematic-body").scrollTop = 0;
  const c = currentCinematic;
  document.getElementById("cinematic-text").textContent = c.frames[c.index];
  document.getElementById("cinematic-progress").textContent = `${c.index + 1} of ${c.frames.length}`;
  const screen = document.getElementById("cinematic-screen"), intro = c.kind === "intro";
  screen.classList.toggle("cinematic-intro", intro);
  screen.classList.toggle("cinematic-whole", intro && !!c.slides[c.index].whole); // SUN-OPENING-FRAMING-01
  // An ending goes out on its last line, alone on its picture.
  const last = !intro && c.index + 1 === c.frames.length;
  screen.classList.toggle("cinematic-last", last && inkWords(c.frames[c.index]) <= 20);
  screen.classList.toggle("cinematic-end", last);
  document.getElementById("cinematic-next").textContent = last ? "What remains" : "Read on";
  const back = document.getElementById("cinematic-back");
  back.classList.toggle("hidden", !intro && c.index === 0);
  back.setAttribute("aria-label", intro && c.index === 0 ? "Back to title" : "Back");
  document.getElementById("cinematic-skip").textContent = intro ? "Skip the opening" : "Show all";
  if (intro) {
    const img = document.getElementById("cinematic-image");
    setManagedImageSource(img, introSlideArt(c.index));
    if (img) img.alt = c.slides[c.index].alt || "";
    // SUN-IPHONE-PASS-01: two ahead, and after the last one the first scene. On a slow connection each of them came a second after its words.
    const ahead = [...c.slides.map(slide => slide.art), resolveSceneImage(state.scene, scenes[state.scene])];
    const next = () => ahead.slice(c.index + 1, c.index + 3).forEach(warmPicture);
    if (img && img.complete === false && img.addEventListener) img.addEventListener("load", next, { once: true }); else next();
  }
  cinematicUp();
}
// SUN-SCREENS-02: on a phone an ending's picture goes up as the words need, as a scene's does (turnFaceUp, src/turn.js).
function cinematicUp() {
  const img = document.getElementById("cinematic-image"), at = currentCinematic.kind === "ending" && pictureFaces(currentEndingArt);
  if (!img?.style?.setProperty) return;
  const tall = Math.max(img.clientHeight, img.clientWidth * (img.naturalHeight / img.naturalWidth || 1168 / 784)), words = document.querySelector(currentCinematic.index + 1 === currentCinematic.frames.length ? "#cinematic-heading" : ".cinematic-caption");
  const under = at ? tall * at[1] / 100 + TURN_FACE_GAP - (words.getBoundingClientRect().top - document.getElementById("cinematic-body").getBoundingClientRect().top) : 0;
  img.style.setProperty("--shot-up", `${-Math.round(Math.min(Math.max(0, under), at ? tall * at[0] / 100 : 0))}px`);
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
const INTRO_SLIDE_ALT = ["Two rows of made-up bunks with no one in them, bags left on the floor.", "The Sunsplitter from outside, a wide, short hull with its front torn open.", "A dark corridor through an open door: red alarm light, a torn wall, a stretcher on its side."];

// SUN-OPENING-SHOTS-01 (L-091): the long opening, seen once on each device. One shot for everybody aboard on the last night, and what
// happened to Rourke: he heard something at door six and went to look. What it was is the mystery of src/first-night.js, so no
// shot shows it or hints at it. That Lena went in without a suit is hers to tell, months later (scenes-03).
// SUN-OPENING-PICTURES-01: opening_names, opening_keys and opening_ring are Manraj's, approved on 2026-12-29. The hole in the last one
// shows only stars. His keys aren't in the picture: key six is in the lock (src/first-night.js). SUN-GPT-PICTURES-11: new, no keys in his hand.
// SUN-OPENING-PICTURES-02: so are opening_count, opening_hands, opening_listen, opening_seeds and opening_blister, the same day.
// SUN-OPENING-PICTURES-03: and opening_hatch, approved on 2026-12-30: Lena, who came last, by the stairs (src/crew-word.js).
// SUN-OPENING-FRAMING-01: `whole` shows the whole picture above the words on a phone, for a shot whose point is low in the picture.
// A picked past starts with its own two slides, and ends on its own third.
// SUN-FIRST-FIFTEEN-01: a run with no past has nine. The empty bunks and the dying man on the next table were said again by the title and by the
// first scene, one tap away on either side. They're still in the short opening. So Lena goes in to get him, and then you wake up beside him.
const OPENING_START = [
  { art: "images/opening_hatch.jpg", alt: "Lena stands at a big round hatch, shut behind her, one hand on its lock, looking at you.",
    text: "On the last night it got light at two in the morning, and people took photographs. By twenty past four the door was shut." }
];
const OPENING_CREW = [
  { who: ["elias"], art: "images/opening_count.jpg", alt: "Elias, from the side, one hand on a rack of bunks. Two people stand far behind him in the dark.",
    text: "Elias Kane, security, is counting who got in. It doesn't take him long, so he does it again." },
  { who: ["lena"], whole: true, art: "images/opening_hands.jpg", alt: "Lena washes her hands at a steel sink, looking at you. There's an empty bed behind her.",
    text: "Dr. Lena Voss has a whole hospital to herself. She washes her hands, and waits for somebody to need it." },
  { who: ["mira"], art: "images/opening_listen.jpg", alt: "Mira sits against a wall of open pipes and cables, writing in a big logbook and looking at you.",
    text: "Mira Solis, the drive engineer, has the wall off. The ship is making a noise that isn't in the manual, and she's writing it in." },
  { who: ["amara", "sela"], art: "images/opening_names.jpg", alt: "Amara reads names off a sheet between rows of bunks. Sela sits on a crate in front of her.",
    text: "Amara Vale, who grows the food, is calling out names, one at a time, and waiting after each one. Sela sits on a crate at the end of the row, and listens to all of them." },
  { who: ["tomas"], whole: true, art: "images/opening_seeds.jpg", alt: "Tomas leans over a tray of seedlings, his eyes down and one hand on the soil.",
    text: "Brother Tomas, who runs the growing annex, has taken the last of the seeds out there. He says good night to them." },
  { who: ["jiro"], art: "images/opening_blister.jpg", alt: "Jiro draws on a star chart in a small dark room under a glass dome. Outside it, one small dark red world.",
    text: "Jiro Okada, the navigator, is out in the navigation blister, working out where you are. He doesn't look back at where you were." },
  { who: ["rourke"], art: "images/opening_keys.jpg", alt: "Rourke in a dark corridor, four electronic keys on a clip in his hand, looking at something off to one side.",
    text: "Marcus Rourke, docking crew, is whistling in the tube. He stops. There's something at door six. He gets out his keys, and he goes to look." },
  { who: [], art: "images/opening_ring.jpg", alt: "Rourke, from behind, holds on to a pipe as he's pulled toward a hole torn in the docking ring.",
    text: "Then the docking ring tears open, with him in it, and the drive goes dark. Nobody else saw what it was. Lena goes in to get him." }
];
const OPENING_SEEN_KEY = "sunsplitter_opening_seen_v1";
let openingSeenHere = false; // where storage is blocked, once a visit
function openingSeen() { try { return openingSeenHere || localStorage.getItem(OPENING_SEEN_KEY) === "1"; } catch (_) { return openingSeenHere; } }
function markOpeningSeen() { openingSeenHere = true; try { localStorage.setItem(OPENING_SEEN_KEY, "1"); } catch (_) {} }
function introSlides() {
  const past = before(); // SUN-COMMANDER-PAST-01
  const short = past ? past.slides : INTRO_SLIDE_TEXT.map((text, n) => ({ text, art: INTRO_SLIDE_ART[n], alt: INTRO_SLIDE_ALT[n] }));
  return openingSeen() ? short : past ? [...short.slice(0, 2), ...OPENING_CREW, short[2]] : [...OPENING_START, ...OPENING_CREW];
}
function introSlideArt(index) { return currentCinematic.slides[index].art; }
function retreatCinematic() {
  if (!currentCinematic) return false;
  if (currentCinematic.index > 0) { currentCinematic.index -= 1; renderCinematicFrame(true); return true; }
  if (currentCinematic.kind === "intro") { cancelCinematic(); const { round, telling } = state.flags; showTitleScreen(); leftInOpening = round && telling ? { round, telling } : null; return true; }
  return false;
}

// SUN-CLEAN-LOOK-01: an ending is read as the scenes are, on its own picture, a paragraph or two to a tap. Its last one stands alone.
// "Show all" puts the whole of it on one page, which What Remains leads back to.
// SUN-GEMINI-UI-01: fewer and fuller pages, and none over about ten lines: a longer paragraph goes on over the page, between sentences.
const ENDING_FRAME_WORDS = 80;
function inkWords(text) { return String(text).split(/\s+/).filter(Boolean).length; }
function endingFrames(text) {
  const written = text.split(/\n\n+/).filter(p => p.trim()), last = written.pop(), frames = [];
  const paragraphs = written.flatMap(p => {
    const parts = Math.ceil(inkWords(p) / ENDING_FRAME_WORDS), pieces = [""];
    if (parts > 1) for (const said of p.match(/.+?(?:[.!?]+["')\]]*(?=\s|$)|$)\s*/gs)) {
      if (pieces.length < parts && pieces[pieces.length - 1] && inkWords(pieces.join("") + said) > inkWords(p) * pieces.length / parts) pieces.push("");
      pieces[pieces.length - 1] += said;
    }
    return parts > 1 ? pieces.map(piece => piece.trim()) : [p];
  });
  for (const p of paragraphs) {
    const before = frames[frames.length - 1];
    if (before && inkWords(before) + inkWords(p) <= ENDING_FRAME_WORDS) frames[frames.length - 1] = before + "\n\n" + p;
    else frames.push(p);
  }
  return last ? [...frames, last] : frames;
}

function showCinematic(kind) {
  cancelCinematic();
  const intro = kind === "intro";
  // SUN-OPENING-01: the title prologue has just been read, so the intro does not replay it. It ends where wake begins.
  const slides = intro ? introSlides() : null;
  const frames = intro ? slides.map(slide => slide.text)
    : endingFrames(document.getElementById("ending-text").textContent);
  const heading = intro ? "Sunsplitter" : document.getElementById("ending-title").textContent;
  currentCinematic = { kind, slides, frames, heading, index: 0 };
  document.getElementById("cinematic-heading").textContent = heading;
  showScreen("cinematic");
  if (!intro) {
    const img = document.getElementById("cinematic-image"), own = document.getElementById("ending-image");
    setManagedImageSource(img, currentEndingArt || "images/onboarding_background.jpg");
    img.alt = (currentEndingArt && own && own.alt) || "An empty corridor in red alarm light.";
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
  if (++currentCinematic.index < currentCinematic.frames.length) return renderCinematicFrame(true);
  const ending = currentCinematic.kind === "ending";
  finishCinematic();
  if (ending) showWhatRemains();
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
const TUTORIAL_TOPFIELDS = ["Crew", "Hull", "Cohesion", "Supplies"];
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
  if (copy && !copy.textContent) copy.textContent = "Under each answer you can see what it does to them. When one runs low, some answers close.";
  const list = document.getElementById("tutorial-topfields");
  if (list && !list.textContent) list.textContent = TUTORIAL_TOPFIELDS.join(" ");
  overlay.classList.remove("hidden");
  overlay.classList.add("visible");
  focusModalDialog("tutorial-overlay");
  return true;
}
// SUN-FIRST-SCENE-CLEAR-01: the card waits for the first order, so nothing covers the first scene.
// SUN-FIRST-FIFTEEN-01: and then for the first answers with a number under them, which is what it explains. It used to come a screen or two
// before there was one, and say that the first order had moved a number. On a first run it hadn't.
let tutorialAfterFirstOrder = false;
// A reload before the first order comes back through Continue (loadSaveSlot), not the intro: wait for the order again.
function askForTutorialAgain() { tutorialAfterFirstOrder = !state.flags.vault_priority && !state.flags.priority && !tutorialSeen(); }
function showTutorialAfterOrder(from) {
  // SUN-REVIEW-GPT-SCREENS-01: the orders under the card can be pressed while it's up. Pressing one is an answer to the card, too.
  if (isTutorialOpen() && state.scene !== from) { dismissTutorial(); return; }
  showTutorialAtNumbers();
}
// Called too when the last page of a screen comes up, with its buttons (turnShow).
function showTutorialAtNumbers() {
  const game = document.getElementById("game-screen");
  if (!tutorialAfterFirstOrder || state.scene === "wake" || !game || game.classList.contains("hidden") || openModalDialogElement()) return;
  if ((turnPages ? !turnPages[turnAt]?.last : sceneReveal) || !gameplayChoiceButtons().some(btn => btn.innerHTML.includes("choice-effects"))) return;
  tutorialAfterFirstOrder = false;
  showTutorialOverlay();
}
onScreenChange({ after(id) {
  if (id === "game" || !isTutorialOpen()) return;
  const overlay = document.getElementById("tutorial-overlay");
  if (overlay) { overlay.classList.add("hidden"); overlay.classList.remove("visible"); }
  delete modalDialogOpeners["tutorial-overlay"];
} });
