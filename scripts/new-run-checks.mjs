import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { titleChromeKeyboardChecks } from "./title-chrome-keyboard-checks.mjs";
import { ROOT } from "./verify/shared.mjs";

export function newRunChecks(runtime) {
  const errors = [];
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  if (!indexSource.includes('id="btn-begin"') || !indexSource.includes('onclick="startGame()"')) {
    errors.push("title New Run control is not wired to startGame");
  }

  const fixture = runtime.evaluate(`(() => {
    const stableDigest = value => JSON.stringify((function sort(input) {
      if (Array.isArray(input)) return input.map(sort);
      if (input && typeof input === "object") {
        return Object.keys(input).sort().reduce((out, key) => {
          out[key] = sort(input[key]);
          return out;
        }, {});
      }
      return input;
    })(value));
    resetRunState();
    const expectedFreshDigest = stableDigest(state);
    const distinctiveRun = () => {
      resetRunState();
      state.scene = "act2_spine_next";
      state.survivors = 7;
      state.cohesion = 17;
      state.supplies = 23;
      state.flags.priority = "repairs";
      state.dead = ["vess"];
      state.deathCause.vess = "test fixture";
      state.affinity.amara = 6;
      state.trust.elias = 11;
      state.romance.amara = true;
      state.pursuit.amara = 2;
      state.favors.tomas = 1;
      state.past_known_by.mira = true;
      state.dying.lena = "test fixture";
      state.past_known = true;
      state.marks.sela = "yellow_sun";
      state.memories.push("test fixture");
      state.ideology.future = 8;
      state.recovered.jiro = true;
      state.promises.amara = "made";
      state.crisisPath = "custody";
      persistSave({ silent: true });
    };
    const liveDigest = () => JSON.stringify(state);
    const withoutCommander = value => {
      const copy = JSON.parse(JSON.stringify(value));
      delete copy.commanderCallsign;
      delete copy.commanderSeal;
      delete copy.commanderOath;
      return copy;
    };
    // SUN-EVENT-ORDER-01: a new run also holds its drawn order of events. A whole order is taken out before the
    // comparison; a part order, or anything else, stays in and fails it.
    const withoutOrder = value => {
      const flags = { ...value.flags }, big = flags.orders === "big" && isSideList(sidesOf(flags).join("-")); // SUN-BIG-ORDERS-01: one alarm and the seal, with a side story or none
      for (const group of Object.values(EVENT_GROUPS)) {
        const drawn = String(flags[group.left]).split("-"), keys = Object.keys(group.entries);
        if (group.draw) { // SUN-EARLY-EVENTS-01: some of them, always the seal, and otherwise none that last run had
          const was = String(flags.act1_was || "").split("-");
          if (!(big ? [2, 3].includes(drawn.length) : drawn.length === group.draw) || new Set(drawn).size !== drawn.length || !(big && flags.round === "2" || group.always.every(key => drawn.includes(key))) || flags.act1_drawn !== flags[group.left]
            || !drawn.every(key => keys.includes(key) && (group.always.includes(key) || !was.includes(key)))) continue;
          delete flags.act1_drawn; delete flags.act1_was; delete flags[group.left];
        } else if (flags.calls_drawn === flags[group.left] && (big ? drawn.length === (flags.calm ? 2 : 3) && new Set(drawn).size === drawn.length && drawn.filter(key => keys.includes(key)).length === drawn.length - 1 && drawn.every(key => CALL_KEYS.includes(key)) : drawn.sort().join() === keys.sort().join())) { // SUN-REVIEW-SAVES-01: kept for the same ship. SUN-OTHER-FOUR-01: two of the three, and one of the other four
          delete flags.calls_drawn; delete flags[group.left]; if (alarmLists.includes(flags.alarms_was)) delete flags.alarms_was;
        }
      }
      if (["a", "b"].includes(flags.telling)) delete flags.telling; // SUN-SECOND-TELLING-01
      if (["1", "2", "3"].includes(flags.round)) delete flags.round; // SUN-THIRD-RUN-01
      const clues = nightList(flags.night); // SUN-FIRST-NIGHT-01: one from each part, and nothing found yet
      if (clues.length === NIGHT_PARTS.length && NIGHT_PARTS.every(part => part.some(id => clues.includes(id)))) delete flags.night;
      const marks = String(flags.course_marks).split("-"), was = String(flags.course_was || "").split("-");
      if (marks.length === COURSE_DRAW && new Set(marks).size === COURSE_DRAW && marks.every(key => COURSE_MARKS.includes(key) && !was.includes(key))) { // SUN-COURSE-MAP-01, SUN-MORE-PLACES-01
        delete flags.course_marks; delete flags.course_was;
      }
      for (const [place, { draws }] of Object.entries(RESCUE_TROUBLES)) { // SUN-RESCUE-TROUBLE-01
        const drawn = flags[place + "_trouble"];
        if (big && drawn === undefined) { delete flags[place + "_was"]; continue; }
        if (Object.keys(draws).includes(drawn) && drawn !== flags[place + "_was"]) { delete flags[place + "_trouble"]; delete flags[place + "_was"]; }
      }
      const game = flags.aside === "locker" ? LOCKER_CODES.includes(flags.locker_code) && LOCKER_HOLDS.includes(flags.locker_holds) && flags.locker_holds !== flags.locker_was && !flags.shop_limit
        : flags.aside === "shop" ? SHOP_LIMITS.includes(flags.shop_limit) && !flags.locker_code && !flags.locker_holds
        : flags.aside === "chess" ? Object.keys(CHESS_PLAYERS).includes(flags.chess_who) && flags.chess_who !== flags.chess_was && !flags.duct_rule && !flags.locker_code && !flags.shop_limit // SUN-CHESS-01
        : flags.aside === "wakeup" ? WAKEUP_FIXES.includes(flags.wakeup_fix) && !flags.duct_rule && !flags.locker_code && !flags.shop_limit && !flags.chess_who // SUN-WAKE-UP-CALL-01
        : flags.aside === "lost" ? lostDrawn().length === 2 && !flags.wakeup_fix && !flags.duct_rule && !flags.locker_code && !flags.shop_limit && !flags.chess_who // SUN-LOST-PROPERTY-01
        : flags.aside === "duct" && DUCT_RULES.includes(flags.duct_rule) && !flags.locker_code && !flags.shop_limit;
      if (game && flags.aside !== flags.aside_was) for (const flag of ["aside", "aside_was", "locker_code", "locker_holds", "locker_was", "shop_limit", "duct_rule", "chess_who", "chess_was", "wakeup_fix", "lost_bag"]) delete flags[flag]; // SUN-SMALL-GAMES-01
      const early = LIVES_STORIES.early.of.filter(key => String(flags.lives_draw).split("-").includes(key)); // SUN-CREW-LIVES-02
      if (livesDraws().includes(flags.lives_draw) && !early.some(key => String(flags.lives_was || "").split("-").includes(key))) { delete flags.lives_draw; delete flags.lives_was; }
      if (flags.calm === "on" && big) delete flags.calm; // SUN-FEWER-EMERGENCIES-01
      if (isOwnDraw(flags.own) && !flags.own_was) delete flags.own; // SUN-OWN-STORY-01: nobody has had a turn yet
      if (Object.keys(MATTERS).includes(flags.matter) && flags.matter !== flags.matter_was) { delete flags.matter; delete flags.matter_was; } // SUN-SMALL-MATTERS-01
      if (roomLists(ROOMS_DRAWN).includes(flags.rooms_draw) && flags.rooms_draw !== flags.rooms_was && flags.rooms_draw.split("-").includes(flags.rooms_frail)) { // SUN-REBUILD-SHIP-01
        delete flags.rooms_draw; delete flags.rooms_frail; delete flags.rooms_was;
      }
      if (big) { if (!flags.matter) delete flags.matter_was; for (const flag of ["orders", "evenings", "early_side", "side_long", "side_small", "side_turn", "sides_was", "gabriel_truth"]) delete flags[flag]; }
      return { ...value, flags };
    };
    const freshDigestOf = value => stableDigest(withoutOrder(withoutCommander(value)));
    // SUN-NEW-RUN-SLOT-01 (O-3(A)): New run opens the slot picker on the first empty slot. The cases
    // below replace the run in slot 1, so they pick slot 1 explicitly, as a player would.
    const pickSlot = slot => {
      if (typeof selectNewRunSlot === "function" && typeof newRunPickerOpen === "function" && newRunPickerOpen()) selectNewRunSlot(slot);
    };

    localStorage.clear();
    distinctiveRun();
    showTitleScreen();
    const priorRaw = localStorage.getItem(SAVE_KEY);
    const priorLive = liveDigest();
    let confirmCalls = 0;
    window.__ssForceNew = true;
    window.confirm = () => { confirmCalls += 1; return false; };
    const cancelResult = startGame();
    const cancel = {
      result: cancelResult,
      confirmCalls,
      rawPreserved: localStorage.getItem(SAVE_KEY) === priorRaw,
      livePreserved: liveDigest() === priorLive,
      titleVisible: !document.getElementById("title-screen").classList.contains("hidden"),
      label: document.getElementById("btn-begin").textContent
    };
    delete window.__ssForceNew;

    confirmCalls = 0;
    window.confirm = () => { confirmCalls += 1; return true; };
    const acceptOpened = startGame();
    pickSlot(1);
    let acceptResult = typeof confirmNewRun === "function" ? confirmNewRun() : acceptOpened;
    if (!acceptResult && typeof advancePastCommanderCreate === "function") acceptResult = advancePastCommanderCreate();
    finishCinematic();
    const acceptedRaw = localStorage.getItem(SAVE_KEY);
    const accepted = JSON.parse(acceptedRaw);
    const acceptedState = Object.assign({}, accepted);
    delete acceptedState.v;
    delete acceptedState.gameVersion;
    delete acceptedState.savedAt;
    delete acceptedState.sceneEntered;
    const accept = {
      result: acceptResult,
      confirmCalls,
      rawChanged: acceptedRaw !== priorRaw,
      liveFresh: freshDigestOf(state) === expectedFreshDigest,
      savedFresh: freshDigestOf(acceptedState) === expectedFreshDigest,
      liveScene: state.scene,
      savedScene: accepted.scene,
      liveCohesion: state.cohesion,
      savedCohesion: accepted.cohesion,
      liveSurvivors: state.survivors,
      savedSurvivors: accepted.survivors,
      gameVisible: !document.getElementById("game-screen").classList.contains("hidden")
    };

    localStorage.clear();
    distinctiveRun();
    showTitleScreen();
    const failedPriorRaw = localStorage.getItem(SAVE_KEY);
    const failedPriorLive = liveDigest();
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = (key, value) => {
      if (key === SAVE_STAGING_KEY) throw new Error("injected new-run write failure");
      return originalSetItem(key, value);
    };
    window.confirm = () => true;
    startGame();
    pickSlot(1);
    let failedResult = typeof confirmNewRun === "function" ? confirmNewRun() : false;
    if (!failedResult && typeof advancePastCommanderCreate === "function") failedResult = advancePastCommanderCreate();
    localStorage.setItem = originalSetItem;
    const failed = {
      result: failedResult,
      rawPreserved: localStorage.getItem(SAVE_KEY) === failedPriorRaw,
      livePreserved: liveDigest() === failedPriorLive,
      titleVisible: !document.getElementById("title-screen").classList.contains("hidden")
    };

    localStorage.clear();
    resetRunState();
    state.scene = "act2_spine_next";
    state.cohesion = 29;
    const legacy = snapshotState();
    delete legacy.v;
    delete legacy.sceneEntered;
    const legacyRaw = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY_LEGACY, legacyRaw);
    showTitleScreen();
    confirmCalls = 0;
    window.confirm = () => { confirmCalls += 1; return false; };
    let legacyResult = startGame();
    if (!legacyResult && typeof advancePastCommanderCreate === "function") legacyResult = advancePastCommanderCreate();
    const legacyCancel = {
      result: legacyResult,
      confirmCalls,
      v3Absent: localStorage.getItem(SAVE_KEY) === null,
      legacyPreserved: localStorage.getItem(SAVE_KEY_LEGACY) === legacyRaw,
      label: document.getElementById("btn-begin").textContent
    };

    confirmCalls = 0;
    window.confirm = () => { confirmCalls += 1; return true; };
    const legacyOpened = startGame();
    pickSlot(1);
    let legacyAcceptResult = typeof confirmNewRun === "function" ? confirmNewRun() : legacyOpened;
    if (!legacyAcceptResult && typeof advancePastCommanderCreate === "function") legacyAcceptResult = advancePastCommanderCreate();
    const legacyAccept = {
      result: legacyAcceptResult,
      confirmCalls,
      legacyRetired: localStorage.getItem(SAVE_KEY_LEGACY) === null,
      currentFresh: freshDigestOf(state) === expectedFreshDigest
    };
    localStorage.removeItem(SAVE_KEY);
    legacyAccept.staleResurrected = hasSave();

    return { cancel, accept, failed, legacyCancel, legacyAccept };
  })()`);

  if (fixture.cancel.result !== false) errors.push("cancelled New Run did not report a stopped transition");
  if (fixture.cancel.confirmCalls !== 0) errors.push(`New Run asked window.confirm ${fixture.cancel.confirmCalls} times; the picker on the page asks`);
  if (!fixture.cancel.rawPreserved || !fixture.cancel.livePreserved || !fixture.cancel.titleVisible) {
    errors.push("cancelled New Run changed save, live state, or title-screen state");
  }
  if (fixture.cancel.label !== "New run") errors.push(`saved title action label ${fixture.cancel.label} != New run`);
  if (fixture.accept.result !== true || fixture.accept.confirmCalls !== 0 || !fixture.accept.rawChanged) {
    errors.push("accepted New Run did not confirm and replace the saved slot");
  }
  if (!fixture.accept.liveFresh || !fixture.accept.savedFresh) {
    errors.push("accepted New Run retained non-fresh live or persisted state");
  }
  if (fixture.accept.liveScene !== "wake" || fixture.accept.savedScene !== "wake") {
    errors.push("accepted New Run did not start and persist wake");
  }
  if (fixture.accept.liveCohesion !== 48 || fixture.accept.savedCohesion !== 48 ||
      fixture.accept.liveSurvivors !== 9 || fixture.accept.savedSurvivors !== 9 || !fixture.accept.gameVisible) {
    errors.push("accepted New Run did not produce the canonical fresh campaign");
  }
  if (fixture.failed.result !== false || !fixture.failed.rawPreserved || !fixture.failed.livePreserved || !fixture.failed.titleVisible) {
    errors.push("failed New Run persistence did not preserve the prior slot, live run, and title screen");
  }
  if (fixture.legacyCancel.result !== false || fixture.legacyCancel.confirmCalls !== 0 ||
      !fixture.legacyCancel.v3Absent || !fixture.legacyCancel.legacyPreserved) {
    errors.push("cancelled legacy New Run migrated or replaced storage");
  }
  if (fixture.legacyCancel.label !== "New run") errors.push("legacy save did not expose the New run title action");
  if (fixture.legacyAccept.result !== true || fixture.legacyAccept.confirmCalls !== 0 ||
      !fixture.legacyAccept.legacyRetired || !fixture.legacyAccept.currentFresh || fixture.legacyAccept.staleResurrected) {
    errors.push("accepted legacy New Run did not retire the stale slot and preserve only a fresh campaign");
  }
  errors.push(...titleChromeKeyboardChecks(runtime));
  return errors;
}
