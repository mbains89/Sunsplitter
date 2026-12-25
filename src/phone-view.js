// SUN-IPHONE-POLISH-01: how the game handles on a phone. Presentation only: nothing here reads or
// writes the run, the save or the ship memory, and no scene text or choice changes.
//   1. The title's settings sit behind one Settings button.
//   2. A tap on a scene's or an ending's picture shows it over the whole screen.
//   3. Once one choice is on screen and others sit below the edge, a small cue says how many.
// The rules are in css/phone-view.css.

// ---- 1. Title ----
function toggleTitleSettings() {
  const box = document.getElementById("title-settings");
  const button = document.getElementById("btn-title-settings");
  if (!box || !button) return false;
  const open = box.classList.contains("hidden");
  box.classList.toggle("hidden", !open);
  button.setAttribute("aria-expanded", String(open));
  if (open) showPanelFromTop(button);
  return open;
}

// Bring the top of a panel that has just opened to the top of #main.
function showPanelFromTop(el) {
  const main = document.getElementById("main");
  if (!el || !main || typeof el.getBoundingClientRect !== "function" || typeof main.getBoundingClientRect !== "function") return;
  try { main.scrollTop += el.getBoundingClientRect().top - main.getBoundingClientRect().top - 12; } catch (e) { /* layout-free hosts */ }
}

// ---- 2. The picture, full screen ----
if (typeof MODAL_DIALOG_PRIMARY === "object") MODAL_DIALOG_PRIMARY["plate-viewer"] = "plate-viewer-close";
if (typeof MODAL_DIALOG_CANCEL === "object") MODAL_DIALOG_CANCEL["plate-viewer"] = () => closePlateViewer();

const PLATE_TAP_MS = 330; // a second tap inside this is the double tap that shrinks or grows the picture
let plateTapTimer = null;

function plateSourceNow() {
  for (const [wrapId, imgId] of [["scene-image-wrap", "scene-image"], ["ending-image-wrap", "ending-image"], ["what-remains-image-wrap", "what-remains-image"]]) {
    const wrap = document.getElementById(wrapId);
    const img = document.getElementById(imgId);
    if (wrap && img && wrap.classList.contains("visible") && wrap.getClientRects().length && img.__ssManagedSource) return img;
  }
  return null;
}

function openPlateViewer(event) {
  if (event && typeof event.stopPropagation === "function") event.stopPropagation();
  cancelPlateTap();
  const from = plateSourceNow();
  const viewer = document.getElementById("plate-viewer");
  if (!from || !viewer || (typeof openModalDialogElement === "function" && openModalDialogElement())) return false;
  const img = document.getElementById("plate-viewer-image");
  // Set the engine's way, so "Cover nudity in pictures" covers it here too.
  setManagedImageSource(img, from.__ssManagedSource);
  img.alt = from.alt || "";
  viewer.classList.remove("hidden");
  viewer.classList.add("visible");
  focusModalDialog("plate-viewer");
  return true;
}

function closePlateViewer() {
  const viewer = document.getElementById("plate-viewer");
  if (!viewer || viewer.classList.contains("hidden")) return false;
  viewer.classList.add("hidden");
  viewer.classList.remove("visible");
  const img = document.getElementById("plate-viewer-image");
  setManagedImageSource(img, "");
  img.alt = "";
  // Focus goes back where it was, and so does the reader's place on the page.
  const main = document.getElementById("main");
  const place = main ? main.scrollTop : 0;
  restoreModalDialogFocus("plate-viewer");
  if (main) main.scrollTop = place;
  return true;
}

function cancelPlateTap() {
  if (plateTapTimer !== null) clearTimeout(plateTapTimer);
  plateTapTimer = null;
}

// ---- 3. Choices below the edge ----
const CHOICES_CUE_HEIGHT = 44; // css/phone-view.css, #choices-more-btn
// How much of the bottom of #main the cue takes while it shows. None on a wide screen, which has no cue.
function choicesCueRoom() {
  return typeof window.matchMedia === "function" && window.matchMedia("(min-width: 1024px)").matches ? 0 : CHOICES_CUE_HEIGHT;
}

function choicesBelow() {
  const main = document.getElementById("main");
  const game = document.getElementById("game-screen");
  const box = document.getElementById("choices");
  if (!main || !game || !box || game.classList.contains("hidden") || box.classList.contains("reveal-pending")) return null;
  const edge = main.getBoundingClientRect().bottom;
  const buttons = gameplayChoiceButtons();
  // One counts as below while less than half of it shows. What the cue itself would cover does not show.
  const under = line => buttons.filter(btn => { const b = btn.getBoundingClientRect(); return b.height > 0 && b.top + b.height / 2 > line; }).length;
  return { below: under(edge) && under(edge - choicesCueRoom()), all: buttons.length };
}

function syncChoicesMore() {
  const cue = document.getElementById("choices-more");
  const button = document.getElementById("choices-more-btn");
  if (!cue || !button) return;
  const at = choicesBelow();
  // Not before the first choice shows: until then there is text to read, and the cue would cover it.
  const show = !!(at && at.below && at.below < at.all);
  cue.classList.toggle("hidden", !show);
  if (!show) return;
  const words = `${at.below} more below`;
  if (button.textContent !== words) button.textContent = words;
}

function showMoreChoices() {
  const main = document.getElementById("main");
  const edge = main.getBoundingClientRect().bottom - choicesCueRoom();
  const next = gameplayChoiceButtons().find(btn => { const b = btn.getBoundingClientRect(); return b.top + b.height / 2 > edge; });
  if (!next) return false;
  // Nearly a screen at a time, and always far enough to bring the next one in.
  const past = next.getBoundingClientRect().bottom - edge + 24;
  main.scrollBy({ top: Math.max(past, main.clientHeight * 0.7), behavior: revealPrefersReducedMotion() ? "auto" : "smooth" });
  return true;
}

(function wirePhoneView() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  function bind() {
    for (const id of ["scene-image-wrap", "ending-image-wrap", "what-remains-image-wrap"]) {
      const wrap = document.getElementById(id);
      if (!wrap || typeof wrap.addEventListener !== "function") continue;
      wrap.addEventListener("click", event => {
        // A mouse keeps its double-click; the corner button is there for it.
        if (typeof window.matchMedia !== "function" || !window.matchMedia("(pointer: coarse)").matches) return;
        if (event.defaultPrevented) return;
        if (plateTapTimer !== null) { cancelPlateTap(); return; }
        const shown = plateSourceNow();
        const src = shown && shown.__ssManagedSource;
        plateTapTimer = setTimeout(() => {
          plateTapTimer = null;
          const now = plateSourceNow();
          if (now && now.__ssManagedSource === src) openPlateViewer(); // not a picture that has since moved on
        }, PLATE_TAP_MS);
      });
    }
    const main = document.getElementById("main");
    const game = document.getElementById("game-screen");
    if (!main || !game || typeof ResizeObserver !== "function" || typeof requestAnimationFrame !== "function") return;
    let queued = false;
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; syncChoicesMore(); });
    };
    main.addEventListener("scroll", queue, { passive: true });
    const sizes = new ResizeObserver(queue);
    sizes.observe(main);
    sizes.observe(game);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
