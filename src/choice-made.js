// Sunsplitter — choice-made.js
// SUN-WHAT-CHANGED-01 (Manraj 2026-12-30): the first lines of the screen after an order. What you chose, in the button's own words,
// and what it moved: the ship's numbers, and whoever feels different about you now. A tap on a name opens their page.
// The answer to the order (SUN-CHOICE-REPLY-01) follows it, and then the new scene.
// STATE WRITES: none. It isn't kept, so a resumed run opens without it. What the order did to somebody is never told before the tap.

const CHOICE_MADE_STATS = { integrity: "Hull", cohesion: "Cohesion", supplies: "Supplies", embryos: "Embryos", survivors: "Crew" };
function crewFeelings() { return Object.fromEntries(LIVING_CREW_KEYS.map(who => [who, { by: opinionScore(who), is: opinionOf(who) }])); }

// Before the order: how things stood. `only`: there was one button, and nothing was chosen. Null without a page to print on.
function choiceMadeFrom(choice) {
  if (typeof document.getElementById("story").prepend !== "function") return null;
  return { chosen: choice.text, only: gameplayChoiceButtons().length < 2, statsBefore: statusPulseSnapshot(), feltBefore: crewFeelings() };
}
// And after it, on the new screen.
function noteChoiceMade(from) {
  const text = from && document.querySelector("#story .scene-text");
  if (!text) return;
  const { only, statsBefore, feltBefore } = from, stats = statusPulseSnapshot(), felt = crewFeelings(), ordered = from.statsOrdered || stats;
  turnLost = stats.survivors < statsBefore.survivors ? statsBefore.survivors : 0;
  // When somebody has just died of it, no number stands beside the order.
  const movedNumbers = (was, is) => Object.keys(CHOICE_MADE_STATS).filter(key => !turnLost && is[key] !== was[key]).map(key => {
    const by = is[key] - was[key];
    return `<span class="effect-${by > 0 ? "pro" : "con"}">${by > 0 ? "+" : "\u2212"}${Math.abs(by)}${key === "embryos" ? "%" : ""} ${CHOICE_MADE_STATS[key]}</span>`;
  });
  // SUN-GEMINI-FULL-04: the order's own numbers, as its button had them, and apart from them what the way to this screen has cost.
  const numbers = movedNumbers(statsBefore, ordered), then = movedNumbers(ordered, stats);
  // What the others think of you can wait then too. It's on their pages.
  const people = LIVING_CREW_KEYS.filter(who => !turnLost && isAlive(who) && felt[who].by !== feltBefore[who].by).map(who => {
    const way = felt[who].by > feltBefore[who].by ? "warmer" : "colder", name = crew[who].first, words = felt[who].is !== feltBefore[who].is ? `${OPINION_WORDS[felt[who].is]} now` : way; // SUN-OPINIONS-01
    return `<button type="button" data-crew="${who}" aria-label="${name}: ${words}. Open ${name}'s page"><b>${name}</b> <span class="effect-${way === "warmer" ? "pro" : "con"}">${way === "warmer" ? "▲" : "▼"} ${words}</span></button>`;
  });
  // The words of an only button are there when it moved something, or the numbers would have no reason. "Go on." is no reason.
  const chosen = only && (from.chosen === "Go on." || !numbers.length && !people.length) ? "" : from.chosen;
  if (!chosen && !numbers.length && !then.length && !people.length) return;
  const box = document.createElement("div");
  box.id = "choice-made";
  const words = chosen.startsWith('"') ? chosen.replace(/^"([^"]*)"$/, "$1") : turnOn() ? turnOrder(chosen)[0] : chosen;
  box.innerHTML = (chosen ? `<p class="chose"><b class="speaker">You</b> ${escapeHtml(words)}</p>` : "") + (numbers.length || people.length ? `<div class="moved">${numbers.join("")}${people.join("")}</div>` : "") + (then.length ? `<div class="moved then"><span>Since then:</span>${then.join("")}</div>` : "");
  text.prepend(box);
  box.querySelectorAll("[data-crew]").forEach(button => { button.onclick = event => { event.stopPropagation(); openCrewSheet(button.getAttribute("data-crew")); }; });
}
