import assert from "node:assert/strict";
import { playtestArtDoubleclickChecks } from "./playtest-art-doubleclick-checks.mjs";

export function cinematicChecks(runtime) {
  const errors = [];
  const check = (label, source) => {
    try { assert.equal(runtime.evaluate(source), true); }
    catch (e) { errors.push(`cinematic ${label}: ${e.message}`); }
  };
  check("Begin skip/completion preserve the committed fresh run and hide gameplay keys", `(() => {
    for (const skip of [true, false]) {
      localStorage.clear(); markOpeningSeen(); resetRunState();
      if (!(startGame() || (typeof advancePastCommanderCreate === "function" && advancePastCommanderCreate())) || !currentCinematic || currentCinematic.kind !== "intro") return false;
      const live = JSON.stringify(state), saved = localStorage.getItem(SAVE_KEY);
      if (!document.getElementById("game-screen").classList.contains("hidden")) return false;
      if (handleGameplayKeydown({ key: "1" })) return false;
      if (skip) finishCinematic();
      else { advanceCinematic(); advanceCinematic(); advanceCinematic(); }
      if (currentCinematic || state.scene !== "wake") return false;
      if (document.getElementById("game-screen").classList.contains("hidden")) return false;
      if (finishCinematic() !== false || JSON.stringify(state) !== live || localStorage.getItem(SAVE_KEY) !== saved) return false;
      if (document.getElementById("cinematic-image").__ssManagedSource) return false;
    }
    return true;
  })()`);
  check("ending skip/completion preserve final result, state and saved bytes", `(() => {
    for (const skip of [true, false]) {
      resetRunState(); state.flags.final = "endure";
      makeChoice({ next: "ending_check" });
      if (currentCinematic.kind !== "ending" || state.scene !== "ending_check") return false;
      const live = JSON.stringify(state), saved = localStorage.getItem(SAVE_KEY);
      const title = document.getElementById("ending-title").textContent;
      const text = document.getElementById("ending-text").textContent;
      const art = currentEndingArt;
      if (document.getElementById("cinematic-image").__ssManagedSource !== (art || "images/onboarding_background.jpg")) return false;
      // SUN-CLEAN-LOOK-01: read by taps, whole and in order, the last paragraph alone; the last tap is What remains.
      if (currentCinematic.frames.join("\\n\\n") !== text.split(/\\n\\n+/).filter(p => p.trim()).join("\\n\\n") || currentCinematic.frames.at(-1).includes("\\n\\n")) return false;
      if (skip) finishCinematic(); else while (currentCinematic) advanceCinematic();
      if (document.getElementById(skip ? "ending-screen" : "what-remains-screen").classList.contains("hidden")) return false;
      if (JSON.stringify(state) !== live || localStorage.getItem(SAVE_KEY) !== saved) return false;
      if (document.getElementById("ending-title").textContent !== title || document.getElementById("ending-text").textContent !== text || currentEndingArt !== art) return false;
      if (skip) showWhatRemains();
      showScreen("ending"); // What Remains leads back to the whole of it
      if (currentCinematic || document.getElementById("ending-image").__ssManagedSource !== art) return false;
    }
    return true;
  })()`);
  check("Continue bypasses beats for fresh, midgame and modern/legacy completed saves", `(() => {
    for (const scene of ["wake", "act3_spine_next", "ending_check"]) for (const legacy of [false, true]) {
      resetRunState(); state.scene = scene;
      const snapshot = snapshotState();
      if (legacy) delete snapshot.sceneEntered;
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      if (!resumeGame() || currentCinematic) return false;
      if (!legacy && state.scene !== scene) return false;
      if (scene === "ending_check" && document.getElementById("ending-screen").classList.contains("hidden")) return false;
    }
    return true;
  })()`);
  check("Play Again intro/background/Skip keep completed slot until actual choice", `(() => {
    resetRunState(); state.scene = "ending_check"; persistSave({ silent: true });
    const completed = localStorage.getItem(SAVE_KEY);
    playAgain();
    if (!preserveCompletedSlotUntilChoice || currentCinematic.kind !== "intro") return false;
    window.dispatchEvent({ type: "pagehide" });
    if (document.getElementById("cinematic-image").__ssManagedSource) return false;
    window.dispatchEvent({ type: "pageshow" });
    if (document.getElementById("cinematic-image").__ssManagedSource !== "images/art_r2_empty_berths.jpg") return false;
    finishCinematic();
    if (localStorage.getItem(SAVE_KEY) !== completed || !preserveCompletedSlotUntilChoice) return false;
    makeChoice(scenes.wake.choices[0]);
    return localStorage.getItem(SAVE_KEY) !== completed && !preserveCompletedSlotUntilChoice;
  })()`);
  check("the opening moves only for the reader, goes back, and Escape leaves it", `(() => {
    // SUN-CLEAN-LOOK-01: there is no timer any more, so nothing to pause, and nothing for reduced motion to stop.
    const oldTimeout = setTimeout;
    let asked = 0;
    try {
      setTimeout = () => { asked++; return 0; };
      resetRunState(); showCinematic("intro");
      const body = document.getElementById("cinematic-body");
      if (asked || currentCinematic.index !== 0) return false;
      if (document.getElementById("cinematic-back").getAttribute("aria-label") !== "Back to title") return false;
      body.scrollTop = 150; advanceCinematic();
      if (asked || currentCinematic.index !== 1 || body.scrollTop !== 0) return false;
      retreatCinematic();
      if (currentCinematic.index !== 0) return false;
      let prevented = false;
      document.dispatchEvent({ type: "keydown", key: "Escape", preventDefault() { prevented = true; this.defaultPrevented = true; } });
      return prevented && !currentCinematic && state.scene === "wake";
    } finally {
      cancelCinematic(); setTimeout = oldTimeout;
      showTitleScreen();
    }
  })()`);
  errors.push(...playtestArtDoubleclickChecks(runtime));
  return errors;
}
