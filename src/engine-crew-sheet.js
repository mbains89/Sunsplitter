// Sunsplitter — engine-crew-sheet.js
// The full-screen sheet for one crew member: the official portrait, condition and biography, over the crew board.
// renderCrewPanel (src/engine.js) opens it when a name is picked and closes it otherwise.
// Moved out of src/validate.js (SUN-CLEAN-SELF-CHECK-01, L-043).

const OFFICIAL_BODYSUIT = {
  lena: "images/bodysuit_lena.jpg", elias: "images/bodysuit_elias.jpg", mira: "images/bodysuit_mira.jpg",
  tomas: "images/bodysuit_tomas.jpg", amara: "images/bodysuit_amara.jpg", jiro: "images/bodysuit_jiro.jpg",
  sela: "images/bodysuit_sela.jpg", vess: "images/bodysuit_vess.jpg", rourke: "images/bodysuit_rourke.jpg"
};
function officialBodysuitSrc(key) { return OFFICIAL_BODYSUIT[key] || ""; }
let crewSheetBackground = [];
let crewSheetReturnFocus = null;
let crewSheetOverBoard = false; // whether the crew board was open under it
function closeCrewSheet() {
  const sheet = document.getElementById("crew-sheet");
  if (!sheet) return;
  sheet.classList.add("hidden");
  sheet.classList.remove("visible");
  crewSheetBackground.forEach(([el, inert]) => { el.inert = inert; });
  crewSheetBackground = [];
  const returnFocus = crewSheetReturnFocus;
  crewSheetReturnFocus = null;
  if (returnFocus && !modalFocusUsable(returnFocus)) firstStoryControl()?.focus?.(); // what opened it is gone, or out of sight
  else if (returnFocus && typeof returnFocus.focus === "function") {
    returnFocus.focus();
    // SUN-CREW-BOARD-LANDSCAPE-01: focusing the chip can scroll the board back up; keep the facts in view.
    const board = document.getElementById("crew-panel");
    if (board && typeof board.contains === "function" && board.contains(returnFocus)) {
      // Keyboard Back keeps the focused chip whole (Muse, #577); mouse and touch keep the facts in view.
      let keyboard = false;
      try { keyboard = typeof returnFocus.matches === "function" && returnFocus.matches(":focus-visible"); }
      catch (e) { keyboard = false; }
      if (keyboard && typeof returnFocus.scrollIntoView === "function") returnFocus.scrollIntoView({ block: "nearest" });
      else revealCrewDetail(board);
    }
  }
  const img = document.getElementById("crew-sheet-image");
  if (img) setManagedImageSource(img, "");
  else if (img && typeof img.removeAttribute === "function") img.removeAttribute("src");
  if (img) img.alt = "";
}
// Their chip on the board, while the board is open. Behind a closed board there's nothing to go back to.
function crewSheetChip(key) { return crewPanelIsOpen(document.getElementById("crew-panel")) ? document.querySelector(`#crew-panel [data-crew="${key}"]`) : null; }
function openCrewSheet(key) {
  const sheet = document.getElementById("crew-sheet");
  if (!sheet || !crew[key]) { closeCrewSheet(); return; }
  if (!sheet.classList.contains("visible")) {
    // renderCrewPanel rebuilds the opener; return to its replacement chip.
    crewSheetOverBoard = crewPanelIsOpen(document.getElementById("crew-panel"));
    crewSheetReturnFocus = crewSheetChip(key) || document.activeElement;
    crewSheetBackground = Array.from(document.getElementById("app")?.children || [])
      .filter(el => el !== sheet).map(el => [el, !!el.inert]);
    crewSheetBackground.forEach(([el]) => { el.inert = true; });
  }
  const c = crew[key];
  const dead = !isAlive(key);
  const role = c.role && c.role !== "None" ? c.role : "No rank";
  const cause = crewConditionNote(key); // SUN-HONESTY-LINES-01: a living clock, never a future cause
  const condition = (dead ? "Dead" : "Alive") + (cause ? " - " + cause : "");
  const nameEl = document.getElementById("crew-sheet-name");
  const roleEl = document.getElementById("crew-sheet-role");
  const factsEl = document.getElementById("crew-sheet-facts");
  const bioEl = document.getElementById("crew-sheet-bio");
  if (nameEl) nameEl.textContent = c.name;
  if (roleEl) roleEl.textContent = [role, dead ? "" : opinionWords(key)].filter(Boolean).join(" \u00b7 "); // how they stand to you, before anything else
  const factLines = dead || cause ? ["Condition: " + condition] : [], mood = crewMood(key); // src/crew-word.js
  if (mood) factLines.push("Today: " + mood);
  if (factsEl) factsEl.textContent = factLines.join("\n");
  if (bioEl) bioEl.textContent = (dead && c.bioDead) || c.bio || "";
  const history = document.getElementById("crew-sheet-history");
  if (history) history.innerHTML = crewHistoryHtml(key); // SUN-YOU-AND-THEM-01, src/crew-history.js
  paintFreeTimeNow(key); // SUN-FREE-TIME-01, src/free-time.js
  crewSheetKey = key;
  const board = document.getElementById("crew-panel"), back = document.getElementById("crew-sheet-close");
  if (back) back.setAttribute("aria-label", board && board.classList.contains("visible") ? "Back to crew" : "Back");
  const topName = document.getElementById("crew-sheet-top-name");
  if (topName) topName.textContent = c.name;
  toggleCrewPicture(false);
  sheet.scrollTop = 0;
  crewSheetScrolled();
  paintCrewWords(key);
  const img = document.getElementById("crew-sheet-image");
  const wrap = document.getElementById("crew-sheet-portrait-wrap");
  const src = officialBodysuitSrc(key);
  if (src) {
    if (img) setManagedImageSource(img, src);
    else if (img) img.src = src;
    if (img) img.alt = "Portrait of " + (c.first || c.name) + ".";
    if (wrap) wrap.classList.add("visible");
  } else {
    if (img) setManagedImageSource(img, "");
    if (img) img.alt = "";
    if (wrap) wrap.classList.remove("visible");
  }
  sheet.classList.remove("hidden");
  sheet.classList.add("visible");
  const close = document.getElementById("crew-sheet-close");
  if (close && typeof close.focus === "function") close.focus();
}
// SUN-YOU-AND-THEM-01: on to the next person aboard, without going back to the board. The board follows, if it's open.
let crewSheetKey = null;
function turnCrewSheet(by) {
  const keys = visibleCrewKeys(), at = keys.indexOf(crewSheetKey);
  if (at < 0) return;
  const key = keys[(at + by + keys.length) % keys.length];
  paintCrewPanel(key);
  openCrewSheet(key);
  crewSheetReturnFocus = crewSheetChip(key) || crewSheetReturnFocus;
  document.getElementById(by < 0 ? "crew-sheet-prev" : "crew-sheet-next")?.focus();
}
// The portrait on its own, all of it, and back.
function toggleCrewPicture(on) {
  const sheet = document.getElementById("crew-sheet"), button = document.getElementById("crew-sheet-picture");
  if (!sheet || !button) return;
  const whole = typeof on === "boolean" ? on : !sheet.classList.contains("whole");
  if (whole) sheet.scrollTop = 0;
  sheet.classList.toggle("whole", whole);
  button.setAttribute("aria-pressed", String(whole));
}
// Once the page has come up to the buttons at the top, they stand on a bar of their own, with the name.
function crewSheetScrolled() {
  const sheet = document.getElementById("crew-sheet"), top = document.getElementById("crew-sheet-top"), name = document.getElementById("crew-sheet-name");
  if (!sheet || !top || !name || typeof name.getBoundingClientRect !== "function") return;
  top.classList.toggle("solid", sheet.scrollTop > 0 && name.getBoundingClientRect().top < top.getBoundingClientRect().bottom);
}
whenPageReady(() => {
  const sheet = document.getElementById("crew-sheet");
  if (sheet && typeof sheet.addEventListener === "function") sheet.addEventListener("scroll", crewSheetScrolled, { passive: true });
});
// SUN-A-WORD-WITH-01: the questions (src/crew-word.js), for somebody who is there to be asked. The answer stands under them
// until another is asked for or the sheet is closed. Presentation only: nothing is written to the run.
function paintCrewWords(key) {
  const ask = document.getElementById("crew-sheet-ask"), list = document.getElementById("crew-sheet-questions"), answer = document.getElementById("crew-sheet-answer");
  if (!ask || !list || !answer) return;
  const open = wordsOpen(key);
  ask.classList.toggle("hidden", !open);
  answer.classList.add("hidden");
  answer.textContent = "";
  list.innerHTML = open ? Object.entries({ ...CREW_QUESTIONS, ...(nicoMet() && { nico: "What do you make of Nico?" }), ...(gabrielMet() && { gabriel: "What do you make of Gabriel?" }) }).map(([id, words]) => `<button type="button" class="btn" data-question="${id}" aria-pressed="false">${escapeHtml(words)}</button>`).join("") : "";
  crewWordButtons().forEach(button => {
    button.onclick = () => {
      crewWordButtons().forEach(other => other.setAttribute("aria-pressed", other === button ? "true" : "false"));
      answer.textContent = crewWord(key, button.getAttribute("data-question"));
      answer.classList.remove("hidden");
      if (typeof answer.scrollIntoView === "function") answer.scrollIntoView({ block: "nearest" });
    };
  });
}
function crewWordButtons() {
  const list = document.getElementById("crew-sheet-questions");
  return list && typeof list.querySelectorAll === "function" ? Array.from(list.querySelectorAll("button")) : [];
}
(function wireCrewSheetKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", event => {
    if (!event) return;
    const sheet = document.getElementById("crew-sheet");
    if (!sheet || !sheet.classList.contains("visible")) return;
    const close = document.getElementById("crew-sheet-close");
    // Back, the two that turn the page, the rest of the history and the questions are the sheet's tabbable controls. Capture
    // before the gameplay and Crew disclosure listeners, allowing their native activation.
    const more = typeof sheet.querySelectorAll === "function" ? Array.from(sheet.querySelectorAll("#crew-sheet-picture, #crew-sheet-prev, #crew-sheet-next, #crew-sheet-now button:not(:disabled), summary")) : [];
    const controls = [close, ...more, ...crewWordButtons()].filter(Boolean), at = controls.indexOf(event.target);
    if (event.key === "Tab") {
      const next = controls[at < 0 ? 0 : (at + (event.shiftKey ? controls.length - 1 : 1)) % controls.length];
      if (typeof next?.focus === "function") next.focus();
    } else if (event.key !== "Escape" && !/^[1-9]$/.test(event.key || "") &&
               !["Enter", " ", "Spacebar"].includes(event.key)) return;
    if (event.key === "Tab" || event.key === "Escape" || at < 0 || /^[1-9]$/.test(event.key)) {
      if (typeof event.preventDefault === "function") event.preventDefault();
    }
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    if (typeof event.stopPropagation === "function") event.stopPropagation();
    if (event.key !== "Escape") return;
    const panel = document.getElementById("crew-panel");
    closeCrewSheet();
    if (!crewSheetOverBoard) return; // opened from free time, or from what came of an order
    if (panel) { panel.classList.add("visible"); panel.classList.remove("hidden"); }
    const toggle = document.getElementById("btn-crew");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
  }, true);
})();
