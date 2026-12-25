import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readEngineSource } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// SUN-CREW-BOARD-FOLLOW-CLARITY-01 — first Crew tap shows the living board.
export function playtestCrewBoardFollowClarity01Checks(runtime) {
  const errors = [];
  const engine = readEngineSource(ROOT);
  const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
  if (!html.includes('id="btn-crew"') || !html.includes('id="crew-panel"') || !html.includes('id="crew-sheet"')) {
    errors.push("Crew board markup tokens missing");
  }
  // SUN-ART-RULINGS-01: the default paint is the first living member (Lena while she lives).
  if (!engine.includes('renderCrewPanel(crewPanelDefaultKey())')) {
    errors.push("toggleCrewPanel lost the default panel paint required by crewOverviewChecks");
  }
  if (!engine.includes("!crewPanelDefaultPaint) openCrewSheet(selectedKey)") || !engine.includes("closeCrewSheet()")) {
    errors.push("first-open sheet hold missing crewPanelDefaultPaint / closeCrewSheet");
  }
  if (typeof runtime === "undefined" || !runtime || typeof runtime.evaluate !== "function") return errors;
  try {
    const fixture = runtime.evaluate(`(() => {
      localStorage.clear();
      resetRunState();
      showScene("wake");
      const panel = document.getElementById("crew-panel");
      const sheet = document.getElementById("crew-sheet");
      toggleCrewPanel();
      const first = {
        panel: panel.classList.contains("visible"),
        sheet: sheet.classList.contains("visible") && !sheet.classList.contains("hidden"),
        chips: (panel.innerHTML.match(/crew-chip/g) || []).length,
        count: /Crew · \\d+ living \\/ \\d+ listed/.test(panel.innerHTML),
        trust: panel.innerHTML.includes("Trust: 40/100")
      };
      // The headless DOM has no selectors: there, check the chip is painted and make the call
      // the chip's onclick makes (renderCrewPanel with that key; Lena is preselected on open).
      const miraBtn = typeof panel.querySelector === "function" ? panel.querySelector('[data-crew="mira"]') : null;
      if (miraBtn && typeof miraBtn.click === "function") miraBtn.click();
      else if (panel.innerHTML.includes('data-crew="mira"')) renderCrewPanel("mira");
      const afterChip = {
        sheet: sheet.classList.contains("visible") && !sheet.classList.contains("hidden"),
        name: document.getElementById("crew-sheet-name").textContent
      };
      return { first, afterChip };
    })()`);
    if (!fixture.first.panel || fixture.first.sheet) errors.push("first Crew tap did not show the board with the sheet closed");
    if (!fixture.first.chips || !fixture.first.count) errors.push("first Crew tap missing chips or living/listed count");
    if (!fixture.first.trust) errors.push("first Crew tap lost Lena panel trust paint");
    if (!fixture.afterChip.sheet || fixture.afterChip.name !== "Mira Solis") {
      errors.push("tapping a name did not open that official sheet");
    }
  } catch (error) {
    errors.push(`crew board follow clarity runtime: ${error.message}`);
  }
  return errors;
}
