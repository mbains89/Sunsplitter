// SUN-036-CREW-SHEET-WIDE-01 -- Crew character sheet shows the portrait beside the bio on desktop
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

export function sunPlayerflowCrewSheetWideChecks() {
  const errors = [];
  const crewCss = readFileSync(resolve(ROOT, "css/crew-sheet.css"), "utf8");
  const indexHtml = readFileSync(resolve(ROOT, "index.html"), "utf8");

  // GUARDS
  const g1Required = ["position: fixed", "#crew-sheet.visible", "aspect-ratio: 784 / 1168", ".crew-chip.selected"];
  for (const req of g1Required) {
    if (!crewCss.includes(req)) errors.push(`G1 FAIL: missing '${req}'`);
  }

  const closeIdx = indexHtml.indexOf('id="crew-sheet-close"');
  const portraitIdx = indexHtml.indexOf('id="crew-sheet-portrait-wrap"');
  const bodyIdx = indexHtml.indexOf('id="crew-sheet-body"');
  if (!(closeIdx >= 0 && portraitIdx > closeIdx && bodyIdx > portraitIdx)) {
    errors.push("G2 FAIL: ids order");
  }

  try {
    const game = loadGame(ROOT);
    const result = game.evaluate(`(() => {
      localStorage.clear();
      resetRunState();
      showScene("wake");
      renderCrewPanel("lena");
      const sheet = document.getElementById("crew-sheet");
      const wrap = document.getElementById("crew-sheet-portrait-wrap");
      const name = document.getElementById("crew-sheet-name");
      const opened = sheet && sheet.classList.contains("visible") && wrap && wrap.classList.contains("visible") && name && name.textContent.trim();
      closeCrewSheet();
      const closed = sheet && !sheet.classList.contains("visible");
      return { opened, closed };
    })()`);
    if (!result || !result.opened || !result.closed) errors.push("G3 FAIL: runtime " + JSON.stringify(result));
  } catch (e) {
    errors.push("G3 FAIL: " + e.message);
  }

  // SUN-CLEAN-LOOK-01: from 720px across, a phone on its side too, the portrait stands beside the page.
  const wide = crewCss.slice(crewCss.indexOf("@media (min-width: 720px)"));
  for (const part of ["display: grid", "grid-template-columns", "grid-column: 1 / -1", "grid-column: 1;", "#crew-sheet-portrait-wrap.visible + #crew-sheet-body", "grid-column: 2"]) {
    if (!crewCss.includes("@media (min-width: 720px)") || !wide.includes(part)) errors.push(`F1 FAIL: the wide layout is missing '${part}'`);
  }
  // SHAPE: the picture fills a frame of its own shape, so nothing of it is cut off.
  if (wide.includes("aspect-ratio:") || !/#crew-sheet-portrait-wrap \{[^}]*aspect-ratio: 784 \/ 1168;/.test(crewCss)) errors.push("SHAPE FAIL: the frame isn't the portrait's shape");
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const errors = sunPlayerflowCrewSheetWideChecks();
  if (errors.length) {
    console.error("FAIL sun-playerflow-crew-sheet-wide", errors);
    process.exit(1);
  }
  console.log("PASS sun-playerflow-crew-sheet-wide all cases");
}
