import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readEngineSource } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// SUN-PLAYTEST-NEW-RUN-01 — title NEW RUN with a save must confirm then commander then wake/intro.
export function playtestNewRunChecks(runtime) {
  const errors = [];
  const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const engine = readEngineSource(ROOT);
  const validate = readFileSync(resolve(ROOT, "src/validate.js"), "utf8");
  const runtimeSrc = engine + "\n" + validate;

  if (!html.includes('id="btn-begin"') || !html.includes('onclick="startGame()"')) {
    errors.push("title Begin/New run lost startGame wiring");
  }
  if (!html.includes('id="new-run-confirm"') || !html.includes("confirmNewRun()") || !html.includes("cancelNewRun()")) {
    errors.push("in-page new-run confirm markup missing");
  }
  if (!html.includes('id="commander-create"') || !html.includes("confirmCommanderCreate()") || !html.includes("cancelCommanderCreate()")) {
    errors.push("commander creation markup missing");
  }
  if (!engine.includes("function startGame") || !engine.includes("beginFreshCampaign({ persist: true })")) {
    errors.push("engine lost persist-true new run");
  }
  if (!runtimeSrc.includes("function confirmNewRun") || !runtimeSrc.includes("function cancelNewRun") || !runtimeSrc.includes("function commitNewRun")) {
    errors.push("confirmNewRun/cancelNewRun/commitNewRun handlers missing");
  }
  if (!runtimeSrc.includes("function confirmCommanderCreate") || !runtimeSrc.includes("function advancePastCommanderCreate")) {
    errors.push("commander creation handlers missing");
  }
  if (!runtimeSrc.includes('showCinematic("intro")')) {
    errors.push("new run no longer reaches intro cinematic");
  }

  try {
    const fixture = runtime.evaluate(`(() => {
      const rawSave = () => {
        try { return localStorage.getItem("sunsplitter_save_v3"); } catch (e) { return null; }
      };
      const begin = document.getElementById("btn-begin");
      const panel = document.getElementById("new-run-confirm");
      const commander = document.getElementById("commander-create");
      const results = {};
      localStorage.clear();
      resetRunState();
      const noSaveStart = startGame();
      const commanderVisible = !!(commander && commander.classList.contains("visible"));
      const afterCommander = typeof advancePastCommanderCreate === "function" ? advancePastCommanderCreate() : false;
      // SUN-ONE-EVENING-01: a first run goes straight in, and signs the form on the way from Lena to Elias.
      results.noSave = {
        started: noSaveStart,
        commanderVisible,
        afterCommander,
        unsigned: state.flags.first === "unsigned" && !state.commanderCallsign,
        intro: !!(currentCinematic && currentCinematic.kind === "intro"),
        scene: state.scene
      };
      if (typeof finishCinematic === "function" && currentCinematic) finishCinematic();
      showScene("intro_elias");
      const signing = !!(commander && commander.classList.contains("visible")) && state.flags.first === "unsigned";
      const signed = confirmCommanderCreate();
      results.noSave.signed = signing && signed && state.flags.first === "signed" && state.scene === "intro_elias" && !!state.commanderCallsign;

      resetRunState();
      state.scene = "hydroponics";
      state.survivors = 6;
      persistSave({ silent: true });
      const savedRaw = rawSave();
      showTitleScreen();
      results.labeled = begin && begin.textContent === "New run";

      const opened = startGame();
      results.panelOpen = {
        opened,
        visible: !!(panel && !panel.classList.contains("hidden"))
      };

      const cancelled = cancelNewRun();
      results.afterCancel = {
        cancelled,
        scene: state.scene,
        saveKept: rawSave() === savedRaw,
        hidden: !!(panel && panel.classList.contains("hidden"))
      };

      const resumed = resumeGame();
      results.afterResume = {
        resumed,
        scene: state.scene,
        cinematic: !!(currentCinematic && currentCinematic.kind)
      };

      showTitleScreen();
      startGame();
      // SUN-NEW-RUN-SLOT-01 (O-3(A)): the picker starts on empty slot 2; this case replaces slot 1's run.
      if (typeof selectNewRunSlot === "function") selectNewRunSlot(1);
      const confirmed = confirmNewRun();
      const commanderAfterConfirm = !!(commander && commander.classList.contains("visible"));
      const afterCommanderConfirm = typeof confirmCommanderCreate === "function" ? confirmCommanderCreate() : false;
      let saveIsWake = false;
      try {
        const live = JSON.parse(rawSave() || "null");
        saveIsWake = !!(live && live.scene === "wake");
      } catch (e) { saveIsWake = false; }
      results.afterConfirm = {
        confirmed,
        commanderAfterConfirm,
        afterCommanderConfirm,
        intro: !!(currentCinematic && currentCinematic.kind === "intro"),
        scene: state.scene,
        saveIsWake,
        callsign: state.commanderCallsign
      };
      return results;
    })()`);

    if (!fixture.noSave || !fixture.noSave.started || fixture.noSave.commanderVisible || fixture.noSave.afterCommander || !fixture.noSave.unsigned || !fixture.noSave.intro || fixture.noSave.scene !== "wake" || !fixture.noSave.signed) {
      errors.push("Begin with no save did not start a fresh intro/wake run");
    }
    if (!fixture.labeled) {
      errors.push("btn-begin did not relabel to New run when a save exists");
    }
    if (!fixture.panelOpen || fixture.panelOpen.opened || !fixture.panelOpen.visible) {
      errors.push("NEW RUN with a save did not open the in-page confirm panel");
    }
    if (!fixture.afterCancel || fixture.afterCancel.cancelled || fixture.afterCancel.scene !== "hydroponics" || !fixture.afterCancel.saveKept || !fixture.afterCancel.hidden) {
      errors.push("Cancel confirm did not leave the existing save intact");
    }
    if (!fixture.afterResume || !fixture.afterResume.resumed || fixture.afterResume.scene !== "hydroponics" || fixture.afterResume.cinematic) {
      errors.push("Continue no longer loads the existing save");
    }
    if (!fixture.afterConfirm || fixture.afterConfirm.confirmed || !fixture.afterConfirm.commanderAfterConfirm || !fixture.afterConfirm.afterCommanderConfirm || !fixture.afterConfirm.intro || fixture.afterConfirm.scene !== "wake" || !fixture.afterConfirm.saveIsWake || !fixture.afterConfirm.callsign) {
      errors.push("Confirm NEW RUN did not call persist-true fresh campaign to intro/wake");
    }
  } catch (error) {
    errors.push(`new-run runtime: ${error.message}`);
  }
  return errors;
}
