#!/usr/bin/env node

// Release-gate ownership. main() below runs every check in order and prints a PASS or FAIL line
// for each. A check function lives in one of three places: this file; a module under
// scripts/verify/ (image-truth, interface, saves, choices, story, remains; shared constants in
// shared.mjs); or one of the scripts/*-checks.mjs files imported below. A new
// check is one import and one add() line in main().
// - Manifest + syntax: index.html loads every file in src/ once, and each one parses.
// - Runtime + validator: every scene is registered once. No count or list of scenes is kept here:
//   scripts/guards/tidy-code.mjs compares with the base branch and says which scene is gone.
// - Policy simulations: Living, Future, and pragmatic routes reach truthful endings.
// - V6 fixtures: Amara and Sela stay "made" when they die before an authored test,
//   and their untested promises are omitted from ending reflection.
// - What Remains fixtures (scripts/verify/remains.mjs): 3–6 current-run facts, significance order,
//   exact causes, tested-promise selection, relational tense, and separate-surface rendering.
// - This file keeps main(), the self-test and the source checks: manifest, syntax, retired runtime
//   flags, version surfaces, desktop and phone layout, accessibility and performance source,
//   registration, validator, release posture, and the title Continue crew count. Policy simulations
//   and V6 come from simulate.mjs. The private package has a check of its own
//   (scripts/sun-playerflow-private-package-checks.mjs).

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import {
  POLICY_NAMES,
  assertV6,
  loadGame,
  readEngineSource,
  readScriptManifest,
  runPolicySet,
  simulationAssertions
} from "./simulate.mjs";
import { offshiftDefensiveGuardChecks } from "./l026-offshift-guards.mjs";
import { offshiftChoiceChecks } from "./offshift-choice-checks.mjs";
import { midgameVarietyChecks } from "./midgame-variety-checks.mjs";
import { cinematicChecks } from "./cinematic-checks.mjs";
import { maleCrewChecks } from "./male-crew-checks.mjs";
import { artEventChecks } from "./art-event-checks.mjs";
import { livingCastChecks } from "./living-cast-checks.mjs";
import { selaAnswerChecks } from "./sela-answer-checks.mjs";
import { capacitorChecks } from "./capacitor-checks.mjs";
import { epilogueChecks } from "./epilogue-checks.mjs";
import { pregnancyLenaChecks } from "./pregnancy-lena-checks.mjs";
import { destinationChecks } from "./destination-checks.mjs";
import { remainsLeanChecks } from "./remains-lean-checks.mjs";
import { openingBackstoryChecks } from "./opening-backstory-checks.mjs";
import { artR2PlaytestCloseChecks } from "./art-r2-playtest-close-checks.mjs";
import { playtestArtEventAuditChecks } from "./playtest-art-event-audit-checks.mjs";
import { newRunChecks } from "./new-run-checks.mjs";
import { stillBurningCorridorChecks } from "./still-burning-corridor-checks.mjs";
import { pcViewportChecks } from "./pc-viewport-checks.mjs";
import { reviewBuildStampChecks } from "./review-build-stamp-checks.mjs";
import { ventBunksChecks } from "./vent-bunks-checks.mjs";
import { playtestCrewBoardFollowClarity01Checks } from "./playtest-crew-board-follow-clarity-01-checks.mjs";
import { ROOT } from "./verify/shared.mjs";
import {
  warmthLaughterChecks,
  rourkeDyingImageHonestyChecks,
  romanceLena1ImageTruthChecks,
  romanceAmara1ImageTruthChecks,
  tetherHandEliasImageTruthChecks,
  lethalEliasOrderImageTruthChecks,
  lethalEliasSealantImageTruthChecks,
  romanceMira1ImageTruthChecks,
  lenaIntimacyImageTruthChecks,
  tetherRushImageTruthChecks,
  act3SpineImageRepeatChecks,
  offshiftVessImageTruthChecks,
  vessHairCanonChecks,
  arcLivingImageTruthChecks,
  remainingArcLivingTruthChecks,
  warmthMealPresenceChecks,
  cutOutPresenceChecks
} from "./verify/image-truth.mjs";
import {
  crewOverviewChecks,
  accessibilityRuntimeChecks,
  suppliesReserveChecks,
  suppliesBandChecks,
  performanceRuntimeChecks,
  screenTransitionScrollChecks,
  contentNoticeRevisitChecks,
  keyboardChoiceChecks
} from "./verify/interface.mjs";
import {
  whatRemainsChecks,
  tomasDeadHolderPromiseChecks,
  finalOrderEndingChecks
} from "./verify/remains.mjs";
import {
  saveTransferChecks,
  playAgainChecks,
  unknownSaveSceneChecks,
  malformedSnapshotShapeChecks,
  saveWriteFailureChecks,
  resumeEntryIdempotenceChecks,
  saveVersionSemanticChecks
} from "./verify/saves.mjs";
import {
  vaultPriorityChecks,
  arcForkCostChecks,
  custodyPossessionTradeoffChecks,
  vaultRevealTradeoffChecks,
  pairShieldReachabilityChecks,
  resourceFeedbackChecks,
  sameTapPaymentChecks
} from "./verify/choices.mjs";
import {
  renderPurityChecks,
  romanceOpenGateChecks,
  lastTransmissionChecks,
  vessTransmissionReplayChecks,
  vessCourseRetirementChecks,
  commanderIdentityChecks,
  cascadeAndMirrorChecks
} from "./verify/story.mjs";

function syntaxChecks(scripts) {
  const errors = [];
  for (const relativePath of scripts) {
    const source = readFileSync(resolve(ROOT, relativePath), "utf8");
    try {
      new vm.Script(source, { filename: relativePath });
    } catch (error) {
      errors.push(`${relativePath}: ${error.message}`);
    }
  }
  return errors;
}

function manifestChecks(scripts) {
  const errors = [];
  const duplicates = scripts.filter((script, index) => scripts.indexOf(script) !== index);
  if (duplicates.length) errors.push(`duplicate script entries: ${[...new Set(duplicates)].join(", ")}`);
  // The page is the one list of scripts. A file that nobody loads is a scene or a feature that is not in the game.
  const files = readdirSync(resolve(ROOT, "src")).map(name => `src/${name}`);
  for (const file of files) if (!scripts.includes(file)) errors.push(`index.html does not load ${file}`);
  for (const script of scripts) if (!files.includes(script)) errors.push(`index.html loads ${script}, which is not there`);
  return errors;
}

function retiredRuntimeFlagChecks(scripts) {
  const errors = [];
  const runtimeSource = scripts
    .map(relativePath => readFileSync(resolve(ROOT, relativePath), "utf8"))
    .join("\n");
  if (/\bpair_turn\b/.test(runtimeSource)) {
    errors.push("L-023 retired pair_turn is still present in runtime source");
  }
  return errors;
}

function versionSurfaceChecks() {
  const errors = [];
  const expectedVersion = "0.36";
  const versionFile = readFileSync(resolve(ROOT, "VERSION.md"), "utf8").trim().split(/\r?\n/, 1)[0];
  const stateSource = readFileSync(resolve(ROOT, "src/state.js"), "utf8");
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const stateMatch = stateSource.match(/const\s+VERSION\s*=\s*["']([^"']+)["']/);
  const subtitleMatch = indexSource.match(/id=["']game-subtitle["'][^>]*>v([^<]+)</);
  if (!/^\d+\.\d+(?:\.\d+)?(?:[-.][0-9A-Za-z.-]+)?$/.test(versionFile)) errors.push(`VERSION.md=${versionFile}; malformed version`);
  if (versionFile !== expectedVersion) errors.push(`VERSION.md=${versionFile}; expected painted version ${expectedVersion}`);
  if (stateMatch?.[1] !== versionFile) errors.push(`src/state.js VERSION=${stateMatch?.[1] || "missing"}; expected ${versionFile}`);
  if (subtitleMatch?.[1] !== versionFile) errors.push(`index subtitle=${subtitleMatch?.[1] || "missing"}; expected ${versionFile}`);
  if (/id=["']game-subtitle["'][^>]*>v0\.30</.test(indexSource)) errors.push("title screen still exposes v0.30");
  for (const requiredId of ["what-remains-screen", "what-remains-image", "what-remains-text"]) {
    if (!indexSource.includes(`id="${requiredId}"`)) errors.push(`index missing ${requiredId}`);
  }
  return errors;
}

function desktopCompositionChecks() {
  const errors = [];
  const cssSource = readFileSync(resolve(ROOT, "css/style.css"), "utf8");
  const requiredRules = [
    ["@media (min-width: 1024px) and (min-height: 501px)", "widescreen breakpoint"],
    ["grid-template-columns: calc(var(--plate-w) + 16px) minmax(0, 1fr)", "two-column app grid"],
    ["#scene-image-wrap.visible + #main", "image-present prose selector"],
    ["grid-column: 2", "prose placement beside scene art"],
    ["width: var(--plate-w)", "portrait plate desktop sizing"],
    ["max-width: 68ch", "desktop prose line-length cap"],
    ["font-size: 1.02rem", "prose type scale (one size at every width, D5a 2026-11-25)"]
  ];
  for (const [rule, label] of requiredRules) {
    if (!cssSource.includes(rule)) errors.push(`0.32 desktop composition missing ${label}`);
  }
  return errors;
}

function mobileUsabilityContractChecks() {
  const errors = [];
  const cssSource = readFileSync(resolve(ROOT, "css/style.css"), "utf8");
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const engineSource = readEngineSource(ROOT);
  const requiredRules = [
    ["viewport-fit=cover", "safe-area viewport opt-in"],
    ["--touch: 48px", "48px phone touch contract"],
    ["min-width: var(--touch)", "two-dimensional compact-control touch target"],
    ["#crew-panel", "bounded crew panel"],
    ["overflow-y: auto", "independent phone scrolling"],
    ["@media (max-width: 360px)", "compact phone footer"],
    ["@media (max-width: 480px) and (max-height: 700px)", "short-phone layout"],
    ["max-height: min(48dvh, 320px)", "short-phone scene-art cap"]
  ];
  if (!indexSource.includes(requiredRules[0][0])) errors.push(`0.34 mobile contract missing ${requiredRules[0][1]}`);
  for (const [rule, label] of requiredRules.slice(1)) {
    if (!cssSource.includes(rule)) errors.push(`0.34 mobile contract missing ${label}`);
  }
  // SUN-CLEAN-LOOK-01: the crew board is everybody's face, in a grid, and css/crew-sheet.css draws it.
  const crewSource = readFileSync(resolve(ROOT, "css/crew-sheet.css"), "utf8");
  if (!crewSource.includes("max-height: min(72dvh, 560px)")) errors.push("0.34 mobile contract missing crew-panel height boundary");
  const controlBlock = selector => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return cssSource.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, "m"))?.[1] || "";
  };
  for (const selector of [".choice-btn", ".btn", "#meta button"]) {
    if (!/min-height:\s*var\(--touch\)/.test(controlBlock(selector))) {
      errors.push(`0.34 ${selector} lost the 48px minimum touch height`);
    }
  }
  for (const selector of ["#meta button"]) {
    if (!/min-width:\s*var\(--touch\)/.test(controlBlock(selector))) {
      errors.push(`0.34 ${selector} lost the 48px minimum touch width`);
    }
  }
  const chip = crewSource.match(/\.face,\n\.crew-chip \{([^}]*)\}/)?.[1] || "", row = crewSource.match(/#crew-panel \.crew-chips \{([^}]*)\}/)?.[1] || "";
  if (!/min-height:\s*var\(--touch\)/.test(chip) || !/text-align:\s*center/.test(chip) || !/display:\s*grid/.test(row) || !/repeat\(var\(--faces, 4\), minmax\(0, 1fr\)\)/.test(row)) {
    errors.push("crew faces must keep the 48px touch height and share the row in equal columns");
  }
  const appBlock = cssSource.match(/#app\s*\{([\s\S]*?)\}/)?.[1] || "";
  if (!/height:\s*100%/.test(appBlock) || !/max-height:\s*100%/.test(appBlock) || /100dvh/.test(appBlock)) {
    errors.push("0.34 #app no longer sizes inside the body-owned safe-area content box");
  }
  const directSafeAreaConsumers = cssSource.match(/env\(safe-area-inset-(?:top|bottom)[^)]*\)/g) || [];
  if (directSafeAreaConsumers.length !== 2) {
    errors.push(`0.34 safe-area custody expected two root tokens; found ${directSafeAreaConsumers.length} direct env() consumers`);
  }
  if (!engineSource.includes("e.touches.length !== 1") || !engineSource.includes("touchHasMultiplePointers")) {
    errors.push("0.34 scene-image drag does not preserve multi-touch browser gestures");
  }
  const touchEndBlock = engineSource.match(/wrap\.addEventListener\("touchend"[\s\S]*?\}, \{ passive: true \}\);/)?.[0] || "";
  if (!touchEndBlock || touchEndBlock.includes("preventDefault")) {
    errors.push("0.34 scene-image touchend still consumes browser zoom behavior");
  }
  return errors;
}

function cssHexVariable(cssSource, name) {
  const match = cssSource.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,6})\\s*;`));
  return match ? match[1] : null;
}

function relativeLuminance(hex) {
  let raw = String(hex || "").replace(/^#/, "");
  if (raw.length === 3) raw = raw.split("").map(char => char + char).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return null;
  const channels = raw.match(/.{2}/g).map(pair => parseInt(pair, 16) / 255).map(value =>
    value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground, background) {
  const left = relativeLuminance(foreground);
  const right = relativeLuminance(background);
  if (left == null || right == null) return null;
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function accessibilitySourceChecks() {
  const errors = [];
  const cssSource = readFileSync(resolve(ROOT, "css/style.css"), "utf8");
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const engineSource = readEngineSource(ROOT);
  const requiredHtml = [
    ['<main id="main">', "main landmark"],
    ['id="scene-heading" class="sr-only"', "scene heading"],
    ['id="story" role="region" aria-labelledby="scene-heading" tabindex="-1"', "focusable labelled story region"],
    ['id="choices" role="group" aria-label="Choices"', "labelled choices group"],
    ['id="status" class="hidden" role="region" aria-label="Ship status"', "labelled ship-status region"],
    ['id="stat-announcer" class="sr-only" role="status" aria-live="polite"', "deduplicated ship-status announcement"],
    ['id="btn-crew" type="button"', "stable Crew disclosure control"],
    ['aria-controls="crew-panel" aria-expanded="false"', "Crew disclosure state"],
    ['id="scene-id" aria-hidden="true"', "technical scene id hidden from assistive technology"]
  ];
  for (const [fragment, label] of requiredHtml) {
    if (!indexSource.includes(fragment)) errors.push(`0.34 accessibility contract missing ${label}`);
  }
  if ((indexSource.match(/class="stat" role="group" aria-label=/g) || []).length !== 4) {
    errors.push("0.34 ship-status values are not grouped with four full accessible labels");
  }
  for (const id of ["tone-heading", "title-heading", "ending-title", "what-remains-heading"]) {
    if (!new RegExp(`<h1[^>]+id=["']${id}["']`).test(indexSource)) {
      errors.push(`0.34 accessibility contract missing h1 ${id}`);
    }
  }
  const readingOrder = ["scene-heading", 'id="story"', 'id="choices"'].map(fragment => indexSource.indexOf(fragment));
  if (readingOrder.some(index => index < 0) || !(readingOrder[0] < readingOrder[1] && readingOrder[1] < readingOrder[2])) {
    errors.push("0.34 story heading, passage, and choices lost semantic reading order");
  }
  if (/img\.alt\s*=\s*id\b/.test(engineSource)) errors.push("0.34 scene image still exposes raw scene id as alt text");
  if (!engineSource.includes("imageAlternative(imgSrc)")) errors.push("0.34 scene image lacks human-readable alternative resolver");
  if (!cssSource.includes("@media (prefers-reduced-motion: reduce)")) errors.push("0.34 reduced-motion preference is not honored");
  if (!cssSource.includes(':where(button, input, [role="button"]):focus-visible')) {
    errors.push("0.34 shared keyboard focus indicator is missing");
  }
  const panel = cssHexVariable(cssSource, "panel-2");
  for (const token of ["dim", "accent", "danger", "ok", "pro", "con"]) {
    const value = cssHexVariable(cssSource, token);
    const ratio = contrastRatio(value, panel);
    if (ratio == null || ratio < 4.5) {
      errors.push(`0.34 ${token} contrast ${ratio == null ? "unavailable" : ratio.toFixed(2)}:1 < 4.5:1 on panel-2`);
    }
  }
  const focusRatio = contrastRatio(cssHexVariable(cssSource, "focus"), panel);
  if (focusRatio == null || focusRatio < 3) {
    errors.push(`0.34 focus contrast ${focusRatio == null ? "unavailable" : focusRatio.toFixed(2)}:1 < 3:1 on panel-2`);
  }
  return errors;
}

function performanceSourceChecks() {
  const errors = [];
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const engineSource = readEngineSource(ROOT);
  if ((indexSource.match(/<img[^>]+decoding=["']async["']/g) || []).length !== 6) {
    errors.push("all six runtime art surfaces, including cinematic and the two picture viewers, must request asynchronous decode");
  }
  for (const fragment of [
    "function setManagedImageSource(img, src)",
    "function releaseInactiveArtForScreen(id)",
    "preserveCompletedSlotUntilChoice",
    'window.addEventListener("pagehide", saveIfPlaying)',
    'window.addEventListener("pageshow", resumePresentation)',
    'document.addEventListener("freeze", saveIfPlaying)'
  ]) {
    if (!engineSource.includes(fragment)) errors.push(`0.34 performance contract missing ${fragment}`);
  }
  if (engineSource.includes('window.addEventListener("freeze", saveIfPlaying)')) {
    errors.push("0.34 freeze lifecycle save is wired to window instead of document");
  }
  return errors;
}

function registrationChecks(runtime) {
  const errors = [];
  const counts = new Map();
  for (const event of runtime.registrations) counts.set(event.id, (counts.get(event.id) || 0) + 1);
  const nonOnce = [...counts.entries()].filter(([, count]) => count !== 1);
  if (nonOnce.length) errors.push(`scenes not registered exactly once: ${nonOnce.map(([id, count]) => `${id}=${count}`).join(", ")}`);
  if (runtime.registrations.length !== runtime.sceneIds.length) {
    errors.push(`registration event count ${runtime.registrations.length} != registered scene count ${runtime.sceneIds.length}`);
  }
  return errors;
}

function validatorChecks(runtime) {
  const errors = [];
  const result = runtime.evaluate("window.validateSunsplitter()");
  if (!result || typeof result !== "object") errors.push("validator returned no result");
  else if (result.errors?.length) errors.push(...result.errors.map(error => `validator: ${error}`));
  if (result && result.count !== runtime.sceneIds.length) {
    errors.push(`validator count ${result.count} != expected ${runtime.sceneIds.length}`);
  }
  const vessGateWarnings = runtime.evaluate(`(() => {
    const original = scenes.intimacy_window;
    scenes.intimacy_window = {
      get text() { return original.text; },
      get choices() {
        if ((state.affinity.vess || 0) >= 99 || (state.trust.vess || 0) >= 99) return original.choices;
        return original.choices;
      }
    };
    const injected = window.validateSunsplitter();
    scenes.intimacy_window = original;
    return injected.warnings.filter(warning => warning.startsWith("romance: intimacy_window"));
  })()`);
  for (const expected of ["numeric affinity gates", "numeric trust gates"]) {
    if (!vessGateWarnings.some(warning => warning.includes(expected))) {
      errors.push(`validator missed injected Vess ${expected}`);
    }
  }
  // Scenes that are broken in one way each: the validator names each of them, as an error.
  const missed = runtime.evaluate(`(() => {
    const button = more => ({ text: "A scene.", choices: [{ text: "Go on", next: "wake", ...more }] });
    const broken = {
      "choices threw": { text: "A scene.", get choices() { throw new Error("broken on purpose"); } },
      "no choices": { text: "A scene.", choices: [] },
      'effects "hull"': button({ effects: { hull: -5 } }),
      'affinity "bob"': button({ affinity: { bob: 5 } }),
      'trust "bob"': button({ trust: { bob: 5 } }),
      'alive "bob"': button({ alive: "bob" }),
      'aliveAll "bob"': button({ aliveAll: ["lena", "bob"] }),
      'aliveAny "bob"': button({ aliveAny: ["lena", "bob"] })
    };
    const whats = Object.keys(broken), said = console.error;
    console.error = () => {};
    try {
      whats.forEach((what, i) => { scenes["broken_scene_" + i] = broken[what]; });
      const found = window.validateSunsplitter().errors;
      return whats.filter((what, i) => !found.some(error => error.startsWith("broken_scene_" + i + ": ") && error.includes(what)));
    } finally { whats.forEach((_, i) => { delete scenes["broken_scene_" + i]; }); console.error = said; }
  })()`);
  errors.push(...Array.from(missed, what => `validator missed a broken scene: ${what}`));
  return { errors, result };
}

function git(args) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${(result.stderr || result.stdout).trim()}`);
  return result.stdout.trim();
}

// The checks read pinned commits from the full history. A shallow clone lacks them and still fails;
// this says why, and what to run.
function releasePostureChecks() {
  const errors = [];
  const head = git(["rev-parse", "HEAD"]);
  const testedSha = process.env.VERIFY_EXPECTED_SHA || head;
  if (head !== testedSha) errors.push(`HEAD ${head} != expected tested SHA ${testedSha}`);
  const status = readFileSync(resolve(ROOT, "artifacts/PROJECT_STATUS.md"), "utf8");
  if (!status.includes("`release_state: NO-PUBLISH`")) errors.push("STATUS release state is not NO-PUBLISH");
  if (!status.includes("`version_integrity: NOT_CERTIFIED`")) errors.push("STATUS integrity state is not NOT_CERTIFIED");
  if (!status.includes("PRESENT / UNRECONCILED / NO INTEGRATION OR RELEASE CREDIT")) errors.push("STATUS art posture missing");
  for (const token of ["L-025 — LOCKED", "L-026 — LOCKED", "L-027 — LOCKED", "L-028 — DEFERRED"]) if (!status.includes(token)) errors.push(`STATUS missing ${token}`);
  if (status.length > 16000) errors.push(`STATUS is ${status.length} characters long: take out the rows of a version that is on main already (git keeps them) and name the commit that holds them`);
  // Without this line every push to GitHub would put the site live.
  if (!readFileSync(resolve(ROOT, "netlify.toml"), "utf8").includes('ignore = "exit 0"')) errors.push("netlify.toml lost its ignore line");
  return errors;
}

function negativeFixtureErrors(fixture) {
  const errors = [];
  if (!fixture.manifestPresent) errors.push("missing manifest");
  if (fixture.script.includes("&quot;")) errors.push("historical entity corruption");
  try { new vm.Script(fixture.script); } catch { errors.push("JavaScript truncation or syntax corruption"); }
  if (!Buffer.isBuffer(fixture.image) || fixture.image.length < 1024 || fixture.image[0] !== 0xff || fixture.image[1] !== 0xd8 || fixture.image.at(-2) !== 0xff || fixture.image.at(-1) !== 0xd9) errors.push("bad image magic or size");
  if (fixture.versionFile !== fixture.stateVersion || fixture.versionFile !== fixture.subtitleVersion) errors.push("version drift");
  if (!fixture.registrationPresent) errors.push("missing registration/load-order entry");
  if (fixture.validatorErrors.length) errors.push("validator failure");
  return errors;
}

function runSelfTest() {
  const good = {
    manifestPresent: true,
    script: "const fixture = 'ok';",
    image: Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.alloc(1020), Buffer.from([0xff, 0xd9])]),
    versionFile: "0.30",
    stateVersion: "0.30",
    subtitleVersion: "0.30",
    registrationPresent: true,
    validatorErrors: []
  };
  assert.deepEqual(negativeFixtureErrors(good), []);
  const cases = [
    value => { value.manifestPresent = false; },
    value => { value.script = "const broken = &quot;fixture&quot;;"; },
    value => { value.script = "function truncated("; },
    value => { value.image = Buffer.from("not-a-jpeg"); },
    value => { value.stateVersion = "0.28.1d"; },
    value => { value.registrationPresent = false; },
    value => { value.validatorErrors = ["injected"]; }
  ];
  for (const mutate of cases) {
    const value = { ...good, image: Buffer.from(good.image), validatorErrors: [...good.validatorErrors] };
    mutate(value);
    assert.ok(negativeFixtureErrors(value).length, "negative fixture passed");
  }
  console.log(`PASS verify self-test — ${cases.length} corruption, manifest, load-order, validator, and version-drift negatives rejected`);
}

function titleContinueCrewCountChecks(runtime) {
  const errors = [];
  const fixture = runtime.evaluate(`(() => {
    const paint = () => {
      refreshTitleResumeUI();
      const meta = document.getElementById("resume-meta");
      const resume = document.getElementById("btn-resume");
      const chip = document.getElementById("title-save-chip");
      const hint = document.getElementById("save-hint");
      const begin = document.getElementById("btn-begin");
      const extra = ["export-import-chip", "new-run-confirm-copy", "new-run-confirm-chip"]
        .map(id => {
          const el = document.getElementById(id);
          return el ? String(el.textContent || "") : "";
        });
      return {
        meta: meta ? String(meta.textContent || "") : "",
        metaHidden: !!(meta && meta.classList.contains("hidden")),
        metaPaint: meta ? meta.getAttribute("data-paint") : null,
        resumeHidden: !!(resume && resume.classList.contains("hidden")),
        resumeText: resume ? String(resume.textContent || "") : "",
        chip: chip ? String(chip.textContent || "") : "",
        chipHidden: !!(chip && chip.classList.contains("hidden")),
        hint: hint ? String(hint.textContent || "") : "",
        begin: begin ? String(begin.textContent || "") : "",
        extra
      };
    };
    const stored = () => {
      const raw = readRawSave();
      const data = raw ? JSON.parse(raw) : null;
      return {
        raw,
        survivors: data ? data.survivors : null,
        dead: data && Array.isArray(data.dead) ? data.dead.slice() : [],
        recovered: data && data.recovered ? Object.assign({}, data.recovered) : {}
      };
    };
    const diverge = () => {
      state.survivors = 1;
      state.dead = CREW_ORDER.slice();
      state.recovered = { tomas: true, jiro: true, vess: true };
    };
    const loadHud = () => {
      const ok = loadGame();
      return {
        ok,
        hud: String(document.getElementById("stat-survivors").textContent),
        resource: state.survivors
      };
    };
    const drive = (mutate) => {
      localStorage.clear();
      resetRunState();
      if (mutate) mutate();
      const resource = state.survivors;
      persistSave({ silent: true });
      const snap = stored();
      const painted = paint();
      const raw = snap.raw;
      diverge();
      const diverged = paint();
      const rawHeld = readRawSave() === raw;
      const loaded = loadHud();
      return { resource, snap, painted, diverged, rawHeld, loaded };
    };

    localStorage.clear();
    resetRunState();
    const empty = paint();
    const freshResource = state.survivors;
    const rosterLength = CREW_ORDER.length;
    const version = typeof VERSION === "undefined" ? "" : String(VERSION);

    const wake = drive();
    const death = drive(() => { kill("lena", "visible death fixture"); });
    const recovery = drive(() => { scenes.act2_tether_dock.onEnter(); });

    clearSave();
    const cleared = paint();
    localStorage.clear();
    resetRunState();
    return { empty, cleared, freshResource, rosterLength, version, wake, death, recovery };
  })()`);

  const aliveCount = (text) => {
    const matches = String(text ?? "").match(/\d+\s+alive/g) || [];
    if (matches.length !== 1) return null;
    return matches[0].match(/\d+/)[0];
  };
  const hiddenSlot = (label, row) => {
    if (!row.resumeHidden || !row.metaHidden) errors.push(`${label}: Continue control still visible`);
    if (row.meta) errors.push(`${label}: #resume-meta still shows ${JSON.stringify(row.meta)}`);
    if (aliveCount(row.meta) != null || aliveCount(row.chip) != null || aliveCount(row.hint) != null) {
      errors.push(`${label}: crew count is still shown`);
    }
    if (row.begin !== "Begin") errors.push(`${label}: Begin label is ${JSON.stringify(row.begin)}`);
  };
  const adjacentClean = (label, row, resource, roster) => {
    const blobs = [row.chip, row.hint, row.resumeText, row.begin, ...(row.extra || [])];
    for (const blob of blobs) {
      if (/\d+\s+alive/.test(blob) || blob.includes(`${resource} alive`) || blob.includes(`${roster} alive`)) {
        errors.push(`${label}: continue-adjacent status presents a crew count (${JSON.stringify(blob)})`);
      }
    }
  };
  const assertCase = (label, row, { moves, direction, lost }) => {
    const count = aliveCount(row.painted.meta);
    const diverged = aliveCount(row.diverged.meta);
    const hud = String(row.loaded.hud);
    const survivors = row.snap.survivors;
    if (!row.loaded.ok) errors.push(`${label}: load failed`);
    if (count == null) errors.push(`${label}: Continue count missing from ${JSON.stringify(row.painted.meta)}`);
    if (count !== hud) errors.push(`${label}: Continue ${count} != HUD Crew ${hud}`);
    if (count != null && count === String(survivors)) errors.push(`${label}: Continue tracks survivors ${survivors}`);
    if (count != null && count === String(fixture.rosterLength)) errors.push(`${label}: Continue tracks roster length ${fixture.rosterLength}`);
    if (String(survivors) === hud) errors.push(`${label}: HUD Crew collapsed onto survivors ${survivors}`);
    if (row.snap.survivors !== row.resource) errors.push(`${label}: save rewrote survivors from ${row.resource} to ${row.snap.survivors}`);
    if (row.loaded.resource !== row.resource) errors.push(`${label}: load rewrote survivors to ${row.loaded.resource}`);
    if (row.painted.resumeHidden || row.painted.metaHidden) errors.push(`${label}: Continue hidden while a save exists`);
    if (row.painted.metaPaint !== fixture.version || !row.painted.meta.startsWith(`v${fixture.version} · `)) {
      errors.push(`${label}: version paint drifted (${JSON.stringify(row.painted.meta)})`);
    }
    if (!row.painted.meta.includes(lost)) errors.push(`${label}: Continue dropped ${lost}`);
    if (diverged !== count || row.diverged.meta !== row.painted.meta) {
      errors.push(`${label}: Continue followed unsaved live state (${JSON.stringify(row.diverged.meta)})`);
    }
    if (!row.rawHeld) errors.push(`${label}: title repaint wrote the save slot`);
    if (moves != null && count != null && Number(count) === Number(moves)) {
      errors.push(`${label}: Continue did not move from the wake count ${moves}`);
    }
    if (direction && count != null && moves != null) {
      const delta = Number(count) - Number(moves);
      if (direction === "down" && !(delta < 0)) errors.push(`${label}: Continue did not fall after a visible death`);
      if (direction === "up" && !(delta > 0)) errors.push(`${label}: Continue did not rise after a recovery`);
    }
    adjacentClean(label, row.painted, survivors, fixture.rosterLength);
    adjacentClean(`${label} diverged`, row.diverged, survivors, fixture.rosterLength);
    return count;
  };

  if (!fixture || fixture.freshResource == null) {
    errors.push("Continue crew fixture did not run");
    return errors;
  }
  hiddenSlot("empty slot", fixture.empty);
  hiddenSlot("cleared slot", fixture.cleared);
  if (fixture.freshResource === fixture.rosterLength && String(fixture.wake.loaded.hud) === String(fixture.freshResource)) {
    errors.push("wake HUD matches both survivors and the full roster; fixture cannot separate them");
  }

  const wakeCount = assertCase("wake", fixture.wake, { lost: "intact" });
  if (fixture.wake.snap.survivors !== fixture.freshResource) {
    errors.push(`wake survivors ${fixture.wake.snap.survivors} != fresh resource ${fixture.freshResource}`);
  }
  if (wakeCount != null && wakeCount === String(fixture.freshResource)) {
    errors.push("wake Continue still prints the mechanical survivors resource");
  }

  assertCase("visible death", fixture.death, { moves: wakeCount, direction: "down", lost: "1 lost" });
  if (fixture.death.snap.dead.length !== 1 || fixture.death.snap.dead[0] !== "lena") {
    errors.push(`visible death snapshot dead list is ${JSON.stringify(fixture.death.snap.dead)}`);
  }

  assertCase("recovery", fixture.recovery, { moves: wakeCount, direction: "up", lost: "intact" });
  if (!fixture.recovery.snap.recovered || fixture.recovery.snap.recovered.tomas !== true) {
    errors.push("recovery snapshot did not record recovered.tomas");
  }
  if (fixture.recovery.snap.recovered.jiro || fixture.recovery.snap.recovered.vess) {
    errors.push("recovery snapshot recovered someone other than Tomas");
  }
  if (fixture.recovery.resource !== fixture.freshResource) {
    errors.push("Tomas recovery changed the mechanical survivors resource");
  }
  return errors;
}

// SUN-CLEAN-ORPHAN-CHECKS-01: regression checks that were written for this gate and never
// registered, so nothing ran them. The two that need a runtime get one of their own, so they
// cannot disturb the shared runtime or be disturbed by it. The two scripts keep their own
// entry points and run as child processes from the repository root; each must exit 0 and
// print its pass line, so a script that asserts nothing cannot read as a pass.
function printCheck(label, errors, detail = "") {
  if (errors.length) {
    console.error(`FAIL ${label}${detail ? ` (${detail})` : ""}`);
    errors.forEach(error => console.error(`  - ${error}`));
  } else {
    console.log(`PASS ${label}${detail ? ` (${detail})` : ""}`);
  }
}

async function main() {
  const failures = [];
  const add = (label, errors, detail = "") => {
    printCheck(label, errors, detail);
    failures.push(...errors);
  };
  add("SUN-037-REVIEW-BUILD-01 private review build stamp", reviewBuildStampChecks());
  const { scripts } = readScriptManifest(ROOT);

  add("release posture", releasePostureChecks());
  add("script manifest", manifestChecks(scripts), `${scripts.length} files`);
  add("L-023 retired pair_turn runtime state", retiredRuntimeFlagChecks(scripts));
  const observedVersion = readFileSync(resolve(ROOT, "VERSION.md"), "utf8").trim().split(/\r?\n/, 1)[0];
  add("version + What Remains HTML surfaces", versionSurfaceChecks(), `v${observedVersion}`);
  add("0.32 widescreen scene composition", desktopCompositionChecks());
  add("0.36 short desktop viewport", pcViewportChecks(ROOT));
  add("SUN-FREE-TIME-RETURNS-01 what you did in an hour with one of the crew comes back",
    await import("./sun-playerflow-free-time-returns-checks.mjs").then(() => [], error => [error.stack || error.message]));
  add("SUN-CRISIS-AFTER-01 the late crisis is remembered before the last order",
    await import("./sun-playerflow-crisis-after-checks.mjs").then(() => [], error => [error.stack || error.message]));
  add("0.34 real-phone layout + gesture contract", mobileUsabilityContractChecks());
  add("0.34 accessibility source contract", accessibilitySourceChecks());
  add("0.34 image + lifecycle performance source contract", performanceSourceChecks());
  add("loaded JavaScript syntax", syntaxChecks(scripts), `${scripts.length} files compiled`);
  let runtime;
  try {
    runtime = loadGame(ROOT);
    add("full runtime execution", []);
  } catch (error) {
    add("full runtime execution", [error.stack || error.message]);
  }

  if (runtime) {
    add("scene registration", registrationChecks(runtime), `${runtime.sceneIds.length} scenes`);
    const validator = validatorChecks(runtime);
    add("runtime validator", validator.errors, `${validator.result?.warnings?.length || 0} warning(s)`);
    add("What Remains selector + separate surface", whatRemainsChecks(runtime));
    add("L-024 dead-holder Tomas promise preservation", tomasDeadHolderPromiseChecks(runtime));
    add("final-order consequence in all ending families", finalOrderEndingChecks(runtime));
    add("course_briefed Still Burning corridor citation", stillBurningCorridorChecks(runtime));
    add("Cascade hosts + mirrors + phrase ownership", cascadeAndMirrorChecks(runtime));
    add("0.32 New Run confirmation + atomic replacement", newRunChecks(runtime));
    add("L-009 content notice revisitable from title/utilities", contentNoticeRevisitChecks(runtime));
    add("0.35 finite Supplies reserve + unchanged saved balances", suppliesReserveChecks(runtime));
    add("0.32 local save export/import custody", await saveTransferChecks(runtime));
    add("Play Again fresh campaign without consuming completed save", playAgainChecks(runtime));
    add("unknown save scene fails closed without mutating live state", unknownSaveSceneChecks(runtime));
    add("malformed save snapshot shape fails atomically", malformedSnapshotShapeChecks(runtime));
    add("autosave write failure custody + player warning", saveWriteFailureChecks(runtime));
    add("0.32 keyboard choice controls", keyboardChoiceChecks(runtime));
    add("0.34 phone surface scroll reset", screenTransitionScrollChecks(runtime));
    add("0.34 accessibility runtime labels + alternatives", accessibilityRuntimeChecks(runtime));
    add("0.35 existing mid-game event variety + saved offer stability", midgameVarietyChecks(runtime));
    add("0.35 skippable intro/ending + presentation-only save custody", cinematicChecks(runtime));
    add("0.35 existing male crew personality follow-through + save custody", maleCrewChecks(runtime));
    add("0.35 confirmed event-art retargets + saved-render guards", artEventChecks(runtime));
    add("0.35 HUD Crew disclosure + truthful read-only crew stats", crewOverviewChecks(runtime));
    add("title Continue crew count matches snapshot-visible HUD crew", titleContinueCrewCountChecks(runtime));
    add("0.34 image residency + background resume runtime", performanceRuntimeChecks(runtime));
    add("resume preserves completed scene entry", resumeEntryIdempotenceChecks(runtime));
    add("0.32 semantic save-version compatibility", saveVersionSemanticChecks(runtime));
    add("warmth_laughter living/dead Vess guard", warmthLaughterChecks(runtime));
    add("dying Rourke image honesty", rourkeDyingImageHonestyChecks(runtime));
    add("SUN-V035-ART-R2-LENA-01 clothed blister plate", romanceLena1ImageTruthChecks(runtime));
    add("SUN-V035-ART-R2-AMARA-01 her own plate", romanceAmara1ImageTruthChecks(runtime));
    add("SUN-V035-ART-R2-ELIAS-TETHER-01 exterior tether plate", tetherHandEliasImageTruthChecks(runtime));
    add("SUN-V035-ART-R2-ELIAS-LETHAL-01 station work plate", lethalEliasOrderImageTruthChecks(runtime));
    add("SUN-V035-ART-R2-MIRA-01 engineering console plate", romanceMira1ImageTruthChecks(runtime));
    add("SUN-V035-ART-R2-ELIAS-SEALANT-01 station work plate", lethalEliasSealantImageTruthChecks(runtime));
    add("0.33 Lena intimacy locked-plate truth", lenaIntimacyImageTruthChecks(runtime));
    add("0.33 tether rush distinct locked-plate truth", tetherRushImageTruthChecks(runtime));
    add("0.35 Off-Shift Vess official portrait + saved-scene resume", offshiftVessImageTruthChecks(runtime));
    add("0.35 act3 hub distinct image + neighboring routes + saved-scene resume", act3SpineImageRepeatChecks(runtime));
    add("Vess boarding hair canon", vessHairCanonChecks(runtime));
    add("arc_living_2 yellow-mark image truth", arcLivingImageTruthChecks(runtime));
    add("remaining arc_living image + living/dead state truth", remainingArcLivingTruthChecks(runtime));
    add("warmth_meal living Tomas entry guard", warmthMealPresenceChecks(runtime));
    add("cut_out unrecovered-Jiro presence guard", cutOutPresenceChecks(runtime));
    add("L-022 early vault_priority preservation", vaultPriorityChecks(runtime));
    add("0.33 arc_fork visible costs + L-021 floor", arcForkCostChecks(runtime));
    add("0.33 custody_possession visible tradeoff + L-021 floor", custodyPossessionTradeoffChecks(runtime));
    add("0.33 vault_reveal legible mandates + L-021 floor", vaultRevealTradeoffChecks(runtime));
    add("L-020 pair_shield_cold one-shot reachability", pairShieldReachabilityChecks(runtime));
    add("L-026 Off-Shift defensive save-recovery guards", offshiftDefensiveGuardChecks(runtime));
    add("0.35 Off-Shift dead-holder choices + save/resume", offshiftChoiceChecks(runtime));
    add("0.35 full-graph living cast + Import/Continue custody", livingCastChecks(runtime));
    add("0.35 Sela answer before conflict + exact save roundtrip", selaAnswerChecks(runtime));
    add("0.35 capacitor tradeoff honesty + unchanged mechanics and saves", capacitorChecks(runtime));
    add("0.35 current living private-hours recap + unchanged rewards and saves", epilogueChecks(runtime));
    add("0.35 Lena participant-aware medical opening + unchanged outcomes and saves", pregnancyLenaChecks(runtime));
    add("0.35 final-order destination labels + unchanged outcomes and saves", destinationChecks(runtime));
    add("0.35 What Remains lean matches recorded order weights", remainsLeanChecks(runtime));
    add("0.35 opening path shows only the pinned prologue, slide lines and plates", openingBackstoryChecks(runtime));
    add("SUN-V035-ART-R2-PLAYTEST-CLOSE-01 named-scene cluster already satisfied", artR2PlaytestCloseChecks(runtime));
    add("SUN-PLAYTEST-ART-EVENT-AUDIT-01 pictures stay where they were put", playtestArtEventAuditChecks(runtime));
    add("scene text render purity + one-shot entry writes", renderPurityChecks(runtime));
    add("truthful public-resource status + blocker feedback", resourceFeedbackChecks(runtime));
    add("FH-01B same-tap payment + parked-save compatibility", sameTapPaymentChecks(runtime));
    add("intimacy_window authoritative romance-open gate", romanceOpenGateChecks(runtime));
    add("last_tx final transmission spent/unspent guard", lastTransmissionChecks(runtime));
    add("vess_transmission spent-window replay guard", vessTransmissionReplayChecks(runtime));
    add("L-027 retired Vess course promise and legacy flag", vessCourseRetirementChecks(runtime));
    add("L-025 player-shaped Commander rendered paths", commanderIdentityChecks(runtime));
  }

  const simulations = runPolicySet(ROOT, { policies: POLICY_NAMES, runs: 1, seed: 20260817 });
  for (const result of simulations) {
    const errors = simulationAssertions(result);
    const detail = result.completed
      ? `${result.ending.title}; ${result.steps} steps; economy=${result.economy?.transactions?.length || 0} tx reconciled`
      : result.failure;
    printCheck(`simulation ${result.policy}`, errors, detail);
    failures.push(...errors.map(error => `${result.policy}: ${error}`));
  }

  add("0.35 Supplies band after real fresh-run costs", suppliesBandChecks(simulations));
  for (const holder of ["amara", "sela"]) {
    const v6 = assertV6(ROOT, holder);
    printCheck(`V6 untested dead-holder promise (${holder})`, v6.errors,
      `before=${v6.beforeEnding}; after=${v6.afterEnding}; ending=${v6.endingTitle}`);
    failures.push(...v6.errors.map(error => `V6/${holder}: ${error}`));
  }

  add("SUN-BUGHUNT-01 board counts, vent memorial, cylinder wording",
    await import("./sun-bughunt-01-checks.mjs").then(() => [], error => [error.stack || error.message]));
  add("SUN-FIX-VENT-BUNKS-01 aftermath bunk and living counts", ventBunksChecks(loadGame(ROOT)));
  add("SUN-CREW-BOARD-FOLLOW-CLARITY-01 first Crew tap shows the board", playtestCrewBoardFollowClarity01Checks(loadGame(ROOT)));

  if (failures.length) {
    console.error(`\nRELEASE GATE FAIL — ${failures.length} failure(s)`);
    process.exitCode = 1;
  } else {
    console.log("\nRELEASE GATE PASS");
  }
}

try {
  if (process.argv.length === 3 && process.argv[2] === "--self-test") runSelfTest();
  else if (process.argv.length === 2) await main();
  else throw new Error("Usage: node scripts/verify.mjs [--self-test]");
} catch (error) {
  console.error(`RELEASE GATE CRASH\n${error.stack || error.message}`);
  process.exitCode = 1;
}
