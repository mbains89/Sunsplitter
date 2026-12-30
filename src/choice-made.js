// Sunsplitter — choice-made.js
// SUN-WHAT-CHANGED-01 (Manraj 2026-12-30): the first lines of the screen after an order. What you chose, in the button's own words,
// and what it moved: the ship's numbers, and whoever feels different about you now. A tap on a name opens their page.
// The answer to the order (SUN-CHOICE-REPLY-01) follows it, and then the new scene.
// STATE WRITES: none. It isn't kept, so a resumed run opens without it. What the order did to somebody is never told before the tap.

const CHOICE_MADE_STATS = { integrity: "Hull", cohesion: "Cohesion", supplies: "Supplies", embryos: "Embryos", survivors: "Crew" };
function crewFeelings() { return Object.fromEntries(LIVING_CREW_KEYS.map(who => [who, (state.trust[who] || 0) + (state.affinity[who] || 0)])); }

// Before the order: how things stood. `chosen` is "" when there was only one button, and nothing was chosen. Null without a page to print on.
function choiceMadeFrom(choice) {
  if (typeof document.getElementById("story").prepend !== "function") return null;
  return { chosen: gameplayChoiceButtons().length > 1 ? choice.text : "", statsBefore: statusPulseSnapshot(), feltBefore: crewFeelings() };
}
// And after it, on the new screen.
function noteChoiceMade(from) {
  const text = from && document.querySelector("#story .scene-text");
  if (!text) return;
  const { chosen, statsBefore, feltBefore } = from, stats = statusPulseSnapshot(), felt = crewFeelings();
  const numbers = Object.keys(CHOICE_MADE_STATS).filter(key => stats[key] !== statsBefore[key]).map(key => {
    const by = stats[key] - statsBefore[key];
    return `<span class="effect-${by > 0 ? "pro" : "con"}">${by > 0 ? "+" : "\u2212"}${Math.abs(by)} ${CHOICE_MADE_STATS[key]}</span>`;
  });
  // When somebody has just died, what the others think of you can wait. It's on their pages.
  const people = LIVING_CREW_KEYS.filter(who => stats.survivors >= statsBefore.survivors && isAlive(who) && felt[who] !== feltBefore[who]).map(who => {
    const way = felt[who] > feltBefore[who] ? "warmer" : "colder", name = crew[who].first;
    return `<button type="button" data-crew="${who}" aria-label="${name} is ${way} to you now. Open ${name}'s page"><b>${name}</b> <span class="effect-${way === "warmer" ? "pro" : "con"}">${way === "warmer" ? "▲" : "▼"} ${way}</span></button>`;
  });
  if (!chosen && !numbers.length && !people.length) return;
  const box = document.createElement("div");
  box.id = "choice-made";
  box.innerHTML = (chosen ? chosen.startsWith('"') ? `<p class="chose"><b class="speaker">You</b> ${escapeHtml(chosen.replace(/^"([^"]*)"$/, "$1"))}</p>` : `<p class="chose"><span>You chose:</span> ${escapeHtml(turnOn() ? turnOrder(chosen)[0] : chosen)}</p>` : "") + (numbers.length || people.length ? `<div class="moved">${numbers.join("")}${people.join("")}</div>` : "");
  text.prepend(box);
  box.querySelectorAll("[data-crew]").forEach(button => { button.onclick = event => { event.stopPropagation(); openCrewSheet(button.getAttribute("data-crew")); }; });
}
