import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readEngineSource } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TOPFIELDS = ["Crew", "Hull", "Coh", "Sup", "Emb"];

function readOptional(path) {
  try { return readFileSync(path, "utf8"); }
  catch (_) { return ""; }
}

// SUN-PLAYTEST-TUTORIAL-TOPFIELDS-01 — overlay names the five HUD cells; Skip still starts.
export function playtestTutorialTopfieldsChecks(runtime) {
  const errors = [];
  const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const css = [
    readFileSync(resolve(ROOT, "css/style.css"), "utf8"),
    readOptional(resolve(ROOT, "css/tutorial-topfields.css"))
  ].join("\n");
  const runtimeSrc = [
    readFileSync(resolve(ROOT, "src/validate.js"), "utf8"),
    readEngineSource(ROOT)
  ].join("\n");

  if (html.includes("src/tutorial-topfields.js")) {
    errors.push("tutorial overlay added a locked script-manifest entry");
  }
  if (!html.includes('id="tutorial-overlay"') || !html.includes('id="tutorial-topfields"')) {
    errors.push("tutorial overlay markup missing");
  }
  if (!html.includes('href="css/tutorial-topfields.css"')) {
    errors.push("tutorial overlay stylesheet link missing");
  }
  if (!html.includes('id="tutorial-skip"') || !html.includes("skipTutorial()")) {
    errors.push("tutorial Skip control markup missing");
  }
  for (const label of TOPFIELDS) {
    if (!html.includes(`>${label}<`) && !html.includes(`>${label} —`) && !html.includes(`>${label}</span>`)) {
      errors.push(`tutorial overlay lost ${label} copy`);
    }
  }
  if (!html.includes('id="stat-survivors"') || !html.includes(">Crew<") || !html.includes(">Hull<") || !html.includes(">Coh<") || !html.includes(">Sup<") || !html.includes(">Emb<")) {
    errors.push("status bar lost Crew/Hull/Coh/Sup/Emb labels");
  }
  if (!css.includes("#tutorial-overlay") || !css.includes("#tutorial-topfields")) {
    errors.push("tutorial overlay CSS missing");
  }
  if (!runtimeSrc.includes("function skipTutorial") || !runtimeSrc.includes("function showTutorialOverlay") || !runtimeSrc.includes("TUTORIAL_TOPFIELDS")) {
    errors.push("runtime lost tutorial overlay or Skip wiring");
  }

  try {
    const fixture = runtime.evaluate(`(() => {
      localStorage.clear();
      resetRunState();
      let started = startGame();
      if (!started && typeof advancePastCommanderCreate === "function") started = advancePastCommanderCreate();
      if (!started || !currentCinematic || currentCinematic.kind !== "intro") {
        return { started, kind: currentCinematic && currentCinematic.kind };
      }
      finishCinematic();
      const overlay = document.getElementById("tutorial-overlay");
      // SUN-FIRST-SCENE-CLEAR-01: nothing covers the first scene, and its every choice moves cohesion.
      const clearOnWake = state.scene === "wake" && !isTutorialOpen();
      const allMoveCohesion = scenes.wake.choices.every(c => c.effects && c.effects.cohesion);
      makeChoice(scenes.wake.choices[1]);
      const copy = [
        document.getElementById("tutorial-copy") && document.getElementById("tutorial-copy").textContent,
        document.getElementById("tutorial-topfields") && document.getElementById("tutorial-topfields").textContent
      ].join(" ");
      const labels = ["Crew", "Hull", "Coh", "Sup", "Emb"].map(label => copy.includes(label));
      const afterIntro = {
        game: !document.getElementById("game-screen").classList.contains("hidden"),
        overlayOpen: overlay && !overlay.classList.contains("hidden") && overlay.classList.contains("visible"),
        skip: !!document.getElementById("tutorial-skip"),
        labels,
        scene: state.scene
      };
      const skipped = skipTutorial();
      const afterSkip = {
        skipped,
        overlayHidden: overlay.classList.contains("hidden") && !overlay.classList.contains("visible"),
        game: !document.getElementById("game-screen").classList.contains("hidden"),
        scene: state.scene
      };
      const blocked = afterSkip.scene !== "dying" || !afterSkip.game;
      resetRunState(); showScene("wake"); showCinematic("intro"); finishCinematic(); makeChoice(scenes.wake.choices[1]);
      const again = isTutorialOpen();
      // A reload in the first scene, then Continue: the card still waits for the first order.
      localStorage.clear(); resetRunState(); state.scene = "wake"; persistSave({ silent: true });
      tutorialAfterFirstOrder = false;
      const resumed = resumeGame() && !isTutorialOpen();
      makeChoice(scenes.wake.choices[1]);
      const afterReload = resumed && isTutorialOpen();
      dismissTutorial();
      return { afterIntro, afterSkip, blocked, clearOnWake, allMoveCohesion, again, afterReload };
    })()`);
    if (!fixture.clearOnWake) errors.push("something covers the first scene after the intro");
    if (!fixture.allMoveCohesion) errors.push("a wake choice moves no number; the tutorial's first sentence is not true");
    if (!fixture.afterReload) errors.push("tutorial overlay did not open after a reload in the first scene");
    if (fixture.again) errors.push("tutorial overlay came back after it was seen");
    if (!fixture.afterIntro || !fixture.afterIntro.overlayOpen) {
      errors.push("tutorial overlay did not open after the first order on a fresh start");
    }
    if (fixture.afterIntro && fixture.afterIntro.labels.some(ok => !ok)) {
      errors.push("tutorial overlay does not surface Crew/Hull/Coh/Sup/Emb");
    }
    if (!fixture.afterIntro || !fixture.afterIntro.skip) {
      errors.push("tutorial Skip control #tutorial-skip missing at runtime");
    }
    if (!fixture.afterSkip || !fixture.afterSkip.skipped || !fixture.afterSkip.overlayHidden) {
      errors.push("Skip did not dismiss the tutorial overlay");
    }
    if (!fixture.afterSkip || fixture.blocked || fixture.afterSkip.scene !== "dying") {
      errors.push("Skip blocked the run or moved the player");
    }
  } catch (error) {
    errors.push(`tutorial topfields runtime: ${error.message}`);
  }
  return errors;
}
