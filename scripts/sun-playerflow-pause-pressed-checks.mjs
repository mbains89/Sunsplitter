// SUN-036-PAUSE-PRESSED-01 — Pause looks pressed while aria-pressed is true.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadGame } from "./simulate.mjs";
import { ROOT, outsideForcedColors } from "./check-helpers.mjs";

const SELECTOR = "#cinematic-pause[aria-pressed=\"true\"]";

export function sunPlayerflowPausePressedChecks() {
  const errors = [];
  const css = readFileSync(resolve(ROOT, "css/intro-nav.css"), "utf8");
  const hasSelector = css.includes(SELECTOR) || css.includes(".cinematic-actions " + SELECTOR);
  if (!hasSelector) errors.push("case 1/3 failed: pressed selector missing");
  else if (!outsideForcedColors(css, SELECTOR)) errors.push("case 3/3 failed: pressed rule sits in a forced-colors block");

  const game = loadGame(ROOT);
  const result = game.evaluate(`(() => {
    window.matchMedia = () => ({ matches: false });
    resetRunState();
    showCinematic("intro");
    const pause = document.getElementById("cinematic-pause"), said = () => pause.textContent + " " + pause.getAttribute("aria-pressed");
    // SUN-REVIEW-SCREENS-01: the first slide waits for the player, and says so; one press starts it, and the next one stops it.
    const waits = said(); toggleCinematicPause(); const runs = said() + " " + (cinematicTimer !== null); toggleCinematicPause();
    return { waits, runs, pressed: pause && pause.getAttribute("aria-pressed"), label: pause && pause.textContent };
  })()`);
  if (!result || result.waits !== "Resume true" || result.runs !== "Pause false true" || result.pressed !== "true" || result.label !== "Resume") {
    errors.push("case 2/3 failed: pause toggle " + JSON.stringify(result));
  }
  if (hasSelector && outsideForcedColors(css, SELECTOR) && errors.some(item => item.startsWith("case 3"))) {
    // already recorded
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const errors = sunPlayerflowPausePressedChecks();
  if (errors.length) {
    console.error("FAIL sun-playerflow-pause-pressed", errors);
    process.exit(1);
  }
  console.log("PASS sun-playerflow-pause-pressed 3/3 (pressed selector in intro-nav.css; toggle sets aria-pressed true and Resume; rule outside forced-colors)");
}
