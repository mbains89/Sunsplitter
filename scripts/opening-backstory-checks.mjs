import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readEngineSource } from "./simulate.mjs";
import { playtestTitleWhitespaceChecks } from "./playtest-title-whitespace-checks.mjs";
import { playtestTitleRotatingShipChecks } from "./playtest-title-rotating-ship-checks.mjs";
import { playtestTitleContrastChecks } from "./playtest-title-contrast-checks.mjs";
import { playtestTitleBodyFollowChecks } from "./playtest-title-body-follow-checks.mjs";
import { playtestMobileReadFollow02Checks } from "./playtest-mobile-read-follow-02-checks.mjs";
import { playtestCrewBoardFollow02Checks } from "./playtest-crew-board-follow-02-checks.mjs";
import { playtestEventOrderMix01Checks } from "./playtest-event-order-mix-01-checks.mjs";
import { playtestCacheBustFollow02Checks } from "./playtest-cache-bust-follow-02-checks.mjs";
import { playtestCrewJoinFollow03Checks } from "./playtest-crew-join-follow-03-checks.mjs";
import { playtestMobileReadReconfirm01Checks } from "./playtest-mobile-read-reconfirm-01-checks.mjs";
import { playtestPaintHonestyFollow01Checks } from "./playtest-paint-honesty-follow-01-checks.mjs";
import { playtestTitleContrastFollow02Checks } from "./playtest-title-contrast-follow-02-checks.mjs";
import { playtestIntroBackArtChecks } from "./playtest-intro-back-art-checks.mjs";
import { playtestTutorialTopfieldsChecks } from "./playtest-tutorial-topfields-checks.mjs";
import { playtestAmaraRomanceReproChecks } from "./playtest-amara-romance-repro-checks.mjs";
import { playtestNewRunChecks } from "./playtest-new-run-checks.mjs";

// SUN-V035-OPENING-BACKSTORY-01. The opening uses the in-tree title prologue and plates and invents
// no cascade backstory. SUN-OPENING-01: the intro slides no longer replay the prologue; they carry
// their own three lines (INTRO_SLIDE_TEXT, src/engine-opening.js), pinned here word for word.
// SUN-OPENING-SHOTS-01: those three are what a device shows once it has seen the long opening, which has checks of its own
// (scripts/sun-playerflow-opening-shots-checks.mjs).

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const EXISTING_INTRO_LINES = [
  "Earth failed in a cascade measured in hours.",
  "The Sunsplitter was a colonization ark — built for thousands. Nine of you cleared the hatch.",
  "You are the Commander. The ship is damaged. The living are already arguing about what to save."
];
const INTRO_SLIDE_TEXT = [
  "On the last night it got light at two in the morning, and people took photographs. By twenty past four the door was shut. Inside there are bunks made up for thousands, and bags on the floor, sent ahead by people who never reached the hatch.",
  "The docking ring is torn open. The drive is dark. No one has set a course, because no one has said where there is left to go.",
  "Alarm lights run the length of the corridor. In the medical bay, a man is dying on the next table, and you open your eyes."
];
const EXISTING_PLATE = "images/onboarding_background.jpg";
const INTRO_SLIDE_ART = [
  "images/art_r2_empty_berths.jpg",
  "images/ship_exterior_2.jpg",
  "images/onboarding_background.jpg"
];
// SUN-CONTINUITY-01: the head count lives in the title prologue; wake keeps the official story only.
const EXISTING_WAKE_OFFICIAL = "The official story is that the cascade gave you hours, maybe two days.";
// SUN-NEW-PLAYER-01: a first run is told the second telling, which says the same of the cascade.
const TOLD_AGAIN_OFFICIAL = "They'll tell you that it was the cascade, and that it gave you hours, or two days at the most.";
const PROLOGUE_HEAD_COUNT = "Nine of you cleared the hatch.";
const INVENTED_OPENING = [
  "standoff operation",
  "fragment train",
  "People were tier four",
  "change orders 4417",
  "I am the hand-off",
  "Standing question",
  "sponsor codes"
];

function stripTags(html) {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function parseExistingIntroLines(indexSource) {
  return [1, 2, 3].map(n => {
    const match = indexSource.match(new RegExp(`id=["']intro-line-${n}["'][^>]*>([\\s\\S]*?)</p>`));
    if (!match) throw new Error("missing intro-line-" + n);
    return stripTags(match[1]);
  });
}

function sourceErrors() {
  const errors = [];
  const indexSource = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const engineSource = readEngineSource(ROOT);
  const wakeSource = readFileSync(resolve(ROOT, "src/scenes-38.js"), "utf8");
  try {
    const parsed = parseExistingIntroLines(indexSource);
    parsed.forEach((line, index) => {
      if (line !== EXISTING_INTRO_LINES[index]) {
        errors.push(`intro-line-${index + 1} is not the in-tree official account: ${JSON.stringify(line)}`);
      }
    });
  } catch (error) {
    errors.push(error.message);
  }
  if (!indexSource.includes(`id="intro-line-1"`) || !indexSource.includes(`id="intro-line-2"`) || !indexSource.includes(`id="intro-line-3"`)) {
    errors.push("title prologue intro-line ids missing");
  }
  if (!engineSource.includes("still reuses the already-resolved ending, never new prose.")) {
    errors.push("engine no longer documents that the ending cinematic reuses the resolved ending");
  }
  if (!/const slides = intro \? introSlides\(\) : null;/.test(engineSource) || !/INTRO_SLIDE_TEXT\.map\(/.test(engineSource)) {
    errors.push("intro cinematic no longer reads INTRO_SLIDE_TEXT");
  }
  if (engineSource.includes('showCinematic("intro")') === false) {
    errors.push("start path no longer shows the existing intro cinematic");
  }
  if (!engineSource.includes(`setManagedImageSource(img, "${EXISTING_PLATE}")`)) {
    errors.push("ending cinematic no longer uses the existing onboarding plate");
  }
  for (const plate of INTRO_SLIDE_ART) {
    if (!engineSource.includes(`"${plate}"`)) {
      errors.push(`intro cinematic lost in-tree slide plate ${plate}`);
    }
  }
  for (const line of INTRO_SLIDE_TEXT) {
    if (!engineSource.includes(JSON.stringify(line))) errors.push(`intro slide line changed or missing: ${JSON.stringify(line)}`);
  }
  if (EXISTING_INTRO_LINES.some(line => engineSource.includes(line))) {
    errors.push("engine hardcodes opening backstory instead of reading in-tree prologue");
  }
  if (!wakeSource.includes(EXISTING_WAKE_OFFICIAL)) {
    errors.push("wake lost the existing official-account sentence");
  }
  if (!EXISTING_INTRO_LINES[1].includes(PROLOGUE_HEAD_COUNT) || wakeSource.includes(PROLOGUE_HEAD_COUNT)) {
    errors.push("the head count must be read once, in the prologue, not repeated in wake");
  }
  const openingSurfaces = [indexSource, INTRO_SLIDE_TEXT.join("\n"), engineSource.match(/function showCinematic[\s\S]*?\n\}/)?.[0] || ""];
  for (const phrase of INVENTED_OPENING) {
    if (openingSurfaces.some(source => source.includes(phrase))) {
      errors.push(`opening surface invents later contested backstory: ${phrase}`);
    }
  }
  return errors;
}

function openingPathErrors(runtime) {
  const errors = [];
  const check = (label, source) => {
    try { assert.equal(runtime.evaluate(source), true); }
    catch (e) { errors.push(`opening path ${label}: ${e.message}`); }
  };
  const seeded = JSON.stringify(INTRO_SLIDE_TEXT);
  check("Begin shows the three pinned slide lines over their plates", `(() => {
    const lines = ${seeded};
    const invented = ${JSON.stringify(INVENTED_OPENING)};
    const plates = ${JSON.stringify(INTRO_SLIDE_ART)};
    localStorage.clear(); markOpeningSeen();
    resetRunState();
    if (!(startGame() || (typeof advancePastCommanderCreate === "function" && advancePastCommanderCreate())) || !currentCinematic || currentCinematic.kind !== "intro") return false;
    if (currentCinematic.frames.length !== 3) return false;
    for (let i = 0; i < 3; i++) {
      if (currentCinematic.frames[i] !== lines[i]) return false;
      if (document.getElementById("cinematic-text").textContent !== lines[0] && i === 0) return false;
    }
    if (document.getElementById("cinematic-text").textContent !== lines[0]) return false;
    if (document.getElementById("cinematic-image").__ssManagedSource !== plates[0]) return false;
    if (invented.some(phrase => currentCinematic.frames.some(frame => frame.includes(phrase)))) return false;
    if (state.scene !== "wake") return false;
    const live = JSON.stringify(state);
    finishCinematic();
    if (currentCinematic || state.scene !== "wake" || JSON.stringify(state) !== live) return false;
    const wake = typeof scenes.wake.text === "function" ? scenes.wake.text() : scenes.wake.text;
    if (!String(wake).includes(state.flags.telling === "b" ? ${JSON.stringify(TOLD_AGAIN_OFFICIAL)} : ${JSON.stringify(EXISTING_WAKE_OFFICIAL)})) return false;
    if (invented.some(phrase => String(wake).includes(phrase))) return false;
    return true;
  })()`);
  check("Play Again intro shows the same three slide lines", `(() => {
    const lines = ${seeded};
    resetRunState();
    state.scene = "ending_check";
    persistSave({ silent: true });
    const plates = ${JSON.stringify(INTRO_SLIDE_ART)};
    playAgain();
    if (!currentCinematic || currentCinematic.kind !== "intro") return false;
    if (currentCinematic.frames.join("\\n") !== lines.join("\\n")) return false;
    if (document.getElementById("cinematic-image").__ssManagedSource !== plates[0]) return false;
    finishCinematic();
    return state.scene === "wake" && !currentCinematic;
  })()`);
  check("Continue does not invent a replacement opening backstory", `(() => {
    resetRunState();
    state.scene = "wake";
    persistSave({ silent: true });
    if (!resumeGame() || currentCinematic) return false;
    return state.scene === "wake";
  })()`);
  return errors;
}

export function openingBackstoryChecks(runtime) {
  const errors = sourceErrors();
  errors.push(...playtestTitleWhitespaceChecks(runtime));
  errors.push(...playtestTitleRotatingShipChecks(runtime));
  errors.push(...playtestTitleContrastChecks(runtime));
  errors.push(...playtestTitleBodyFollowChecks(runtime));
  errors.push(...playtestMobileReadFollow02Checks());
  errors.push(...playtestCrewBoardFollow02Checks());
  errors.push(...playtestEventOrderMix01Checks());
  errors.push(...playtestCacheBustFollow02Checks());
  errors.push(...playtestCrewJoinFollow03Checks());
  errors.push(...playtestMobileReadReconfirm01Checks());
  errors.push(...playtestPaintHonestyFollow01Checks());
  errors.push(...playtestTitleContrastFollow02Checks());
  errors.push(...playtestIntroBackArtChecks(runtime));
  errors.push(...playtestTutorialTopfieldsChecks(runtime));
  errors.push(...playtestAmaraRomanceReproChecks(runtime));
  errors.push(...playtestNewRunChecks(runtime));
  if (errors.length) return errors;
  return openingPathErrors(runtime);
}
