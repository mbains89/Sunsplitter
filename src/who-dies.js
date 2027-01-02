// Sunsplitter — who-dies.js
// SUN-WHO-DIES-01 (Manraj 2026-12-31: "Should we make clear when a choice could result in someone dying?"): the button says so, in red.
//
// - WHO_DIES: the screens that somebody dies on, and who. A button that leads to one says it: "Mira dies".
// - RISKS_A_LIFE: the screens where the ship is leaving somebody behind. There's still one chance to turn round, so a button that leads
//   there says "Risks a life".
// - It isn't a price, so the setting for prices doesn't turn it off. Rourke has no mark: he dies whatever you pick.
// A new scene with a kill() in it needs a row here, or sun-playerflow-who-dies fails.
// STATE WRITES: none.
const WHO_DIES = {
  vent: () => ["amara", isAlive("jiro") || isRecovered("jiro") ? "jiro" : "", "sela"],
  act3_lethal_lena_end: () => ["lena"],
  act3_lethal_tomas_end: () => ["tomas"],
  act3_lethal_elias_end: () => ["elias"],
  act3_lethal_mira_end: () => ["mira"],
  left_tomas_dark: () => ["tomas"],
  left_jiro_quiet: () => ["jiro"],
  left_vess_night: () => ["vess"],
  prom_vent_break: () => [state.promises.amara === "made" ? state.flags.prom_line_other : ""],
  prom_line_break: () => [state.promises.lena === "made" ? state.flags.prom_line_other : ""]
};
const RISKS_A_LIFE = ["left_tomas", "left_jiro", "left_vess"];
// SUN-PLANET-YEAR-03: told a week after the order that did it. That order's own button says "Risks a life" (longRisks, src/scenes-171.js).
const DIES_LATER = ["long_stops"];

function whoDiesOf(choice) {
  return Object.hasOwn(WHO_DIES, choice.next) ? WHO_DIES[choice.next]().filter(who => who && !state.dead.includes(who)) : [];
}
function formatFateHtml(choice) {
  const names = whoDiesOf(choice).map(who => crew[who].first), last = names.pop();
  if (last) return ` <span class="choice-fate">${names.length ? `${names.join(", ")} and ${last} die` : `${last} dies`}</span>`;
  const risks = RISKS_A_LIFE.includes(choice.next) || longRisks(choice) ? "Risks a life" : choice.takes ? GIVEN[choice.takes].label : dryFate(choice); // SUN-RUN-DRY-01, SUN-FEWER-EMERGENCIES-01
  return risks ? ` <span class="choice-fate risks">${risks}</span>` : "";
}
