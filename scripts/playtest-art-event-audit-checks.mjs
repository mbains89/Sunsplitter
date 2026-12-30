import { ROOT } from "./verify/shared.mjs";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readEngineSource } from "./simulate.mjs";

// SUN-PLAYTEST-ART-EVENT-AUDIT-01: the pictures that a playtest had moved stay where Manraj put them, and seven of them stay as
// they are. The table and the briefs that went with it are in git's history.

// romance_lena_1.jpg is the landed HITL living map (MEASURE_LIVE_VS_HITL_88 + OWNER).
const FACE_REVEAL = [
  "images/romance_mira_1.jpg",
  "images/romance_amara_1.jpg"
];
const LOCKED_HASHES = {
  // Stage zip intentionally refreshed these HITL bytes — pin tip hashes, do not revert JPEGs.
  "images/quiet_mira.jpg": "ffb9071c2c545808c95720aaa9f80e6c3ff34b9be782540c2d43348b14536dda",
  "images/mira.jpg": "5ae85a49cf099554d41f9b25a1a7b666d9cf106c96a62c56b0f6ed4b0d540b7f",
  "images/hydroponics.jpg": "00ab1cb40167e3b2882e2c1ebe02964898c52e7aa04ab8fb94f8beecb99a8960",
  "images/observation_bridge_alt_2.jpg": "bd39f540276e44b9c5c8d26da9f7e7fe7b8f5e19d6e15861ca4de07485bb8a55",
  "images/vess.jpg": "c298efe0880e68beded7c42c561046a017eaf55617a7ce7028d38bd17cab8961",
  "images/vess_boarding.jpg": "cdf5b87d92ba8a5cdf3c606f53eb6114b498f7ee40f1dc97db094dcbecd58b06",
  "images/corridor_variant.jpg": "6878b95f603fc7addcd5108c5c98f5317200923003ede04e6f8812d4d839886f"
};

function sha256(relativePath) {
  return createHash("sha256").update(readFileSync(resolve(ROOT, relativePath))).digest("hex");
}

function sourceErrors() {
  const errors = [];
  const stateSource = readFileSync(resolve(ROOT, "src/state.js"), "utf8");
  const engineSource = readEngineSource(ROOT);
  const bondSource = readFileSync(resolve(ROOT, "src/scenes-30.js"), "utf8");
  const livingCastSource = readFileSync(resolve(ROOT, "src/scenes-55.js"), "utf8");

  if (!/bond_mira:\s+"images\/quiet_mira\.jpg"/.test(stateSource)) {
    errors.push("state.js bond_mira is not quiet_mira.jpg");
  }
  if (stateSource.includes('bond_mira:        "images/mira.jpg"')) {
    errors.push("state.js bond_mira still on official portrait stand-in");
  }
  if (!bondSource.includes('image: "images/quiet_mira.jpg"')) {
    errors.push("bond_mira scene declaration is not quiet_mira.jpg");
  }
  if (!bondSource.includes("Mira has the drive schematic up")) {
    errors.push("bond_mira lost drive-schematic event text");
  }
  if (!/romance_mira_1:[\s\S]*?image: "images\/quiet_mira\.jpg"/.test(bondSource)) {
    errors.push("romance_mira_1 living stand-in must stay quiet_mira.jpg until Grok PASS");
  }
  if (!/romance_amara_1:[\s\S]*?image: "images\/amara_single_amber\.jpg"/.test(bondSource)) {
    errors.push("romance_amara_1 must show amara_single_amber.jpg, Manraj's pick");
  }
  // Tip state.js uses single quotes for this HITL remap (MEASURE_LIVE_VS_HITL_88 + OWNER).
  if (!/romance_lena_1:\s+['"]images\/romance_lena_1\.jpg['"]/.test(stateSource)) {
    errors.push("romance_lena_1 map drifted off HITL staged plate");
  }
  if (!stateSource.includes('vess_boarding:        "images/vess_boarding.jpg"')) {
    errors.push("vess_boarding unwired; discarded-plate campaign is forbidden on this ticket");
  }
  if (!livingCastSource.includes('requireLivingCast(`bond_${who}`, [who], "intimacy_window", { entryOnly: true })')) {
    errors.push("bond_* living-cast entryOnly contract drifted");
  }
  if (!livingCastSource.includes('requireLivingCast("warmth_meal", ["tomas"], "act3_spine_next")')) {
    errors.push("warmth_meal Tomas living-cast drifted");
  }
  if (!engineSource.includes('setManagedImageSource(img, currentEndingArt || "images/onboarding_background.jpg")')) {
    errors.push("intro cinematic bookend plate drifted");
  }
  if (!engineSource.includes('"Landfall": () => ["images/ending_landfall_ice.jpg"')) {
    errors.push("Landfall ending art selection drifted");
  }
  for (const plate of FACE_REVEAL) {
    if (stateSource.includes(`"${plate}"`) || stateSource.includes(`'${plate}'`) || engineSource.includes(`"${plate}"`) || bondSource.includes(`image: "${plate}"`)) {
      errors.push(`runtime still wires face-revealing plate ${plate}`);
    }
  }

  for (const [image, expected] of Object.entries(LOCKED_HASHES)) {
    const actual = sha256(image);
    if (actual !== expected) errors.push(`locked audit plate drifted: ${image} sha256=${actual}`);
  }
  return errors;
}

function runtimeErrors(runtime) {
  return runtime.evaluate(`(() => {
    const errors = [];
    const expectedBond = "images/quiet_mira.jpg";
    const deadFallback = "images/corridor_variant_2.jpg";
    const prior = {
      // HITL wire (MEASURE_LIVE_VS_HITL_88 + OWNER): match tip state.js staged plate.
      romance_lena_1: "images/romance_lena_1.jpg",
      romance_amara_1: "images/amara_single_amber.jpg",
      romance_mira_1: "images/quiet_mira.jpg",
      vess_boarding: "images/vess_boarding.jpg",
      warmth_meal: "images/hydroponics.jpg",
      past_leak: "images/elias_waiting_hatch.jpg",
      bond_tomas: "images/bond_tomas.jpg",
      hold_bolts: "images/tomas_vault_bolts.jpg", // SUN-DIET-REPLY-FOLD-01: hold_bolts_again is a reply on hold_bolts now
      pursuit_lena: "images/lingerie_lena.jpg",
      pursuit_amara: "images/lingerie_amara.jpg",
      prom_make_lena_ag: "images/afterglow_lena.jpg",
      prom_r_amara: "images/quiet_amara.jpg"
    };
    resetRunState();
    state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true;
    const before = JSON.stringify(state);
    const mapped = sceneImages.bond_mira;
    const declared = scenes.bond_mira && scenes.bond_mira.image;
    const resolved = resolveSceneImage("bond_mira", scenes.bond_mira);
    for (const [field, value] of Object.entries({ mapped, declared, resolved })) {
      if (value !== expectedBond) errors.push("bond_mira " + field + " is " + (value || "missing") + "; expected " + expectedBond);
      if (value === "images/mira.jpg") errors.push("bond_mira " + field + " still uses official portrait stand-in");
    }
    for (const [id, image] of Object.entries(prior)) {
      const got = resolveSceneImage(id, scenes[id]);
      if (got !== image) errors.push(id + " resolved " + (got || "missing") + "; expected living stand-in " + image);
      if (Object.prototype.hasOwnProperty.call(sceneImages, id) && sceneImages[id] !== image) {
        errors.push(id + " map is " + (sceneImages[id] || "missing") + "; expected " + image);
      }
    }
    if (JSON.stringify(state) !== before) errors.push("audit resolve wrote run state");

    resetRunState();
    state.dead.push("mira");
    const beforeDead = JSON.stringify(state);
    const deadResolved = resolveSceneImage("bond_mira", scenes.bond_mira);
    if (JSON.stringify(state) !== beforeDead) errors.push("dead Mira bond_mira resolve wrote run state");
    if (isAlive("mira")) errors.push("dead Mira fixture still reports living Mira");
    if (deadResolved !== deadFallback) errors.push("dead Mira bond_mira resolved to " + (deadResolved || "missing") + "; expected " + deadFallback);
    if (deadResolved === expectedBond || deadResolved === "images/mira.jpg") {
      errors.push("dead Mira bond_mira still shows a living Mira plate");
    }

    resetRunState();
    const beforeResume = JSON.stringify(state);
    state.scene = "bond_mira";
    const saved = snapshotState();
    saved.sceneEntered = true;
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    if (!resumeGame() || state.scene !== "bond_mira") errors.push("bond_mira Continue failed to restore scene");
    const first = document.getElementById("scene-image").__ssManagedSource;
    if (first !== expectedBond) errors.push("bond_mira Continue image is " + (first || "missing"));
    if (JSON.stringify(state) === beforeResume) errors.push("bond_mira Continue did not load saved scene state");
    const afterFirst = JSON.stringify(state);
    if (!resumeGame() || JSON.stringify(state) !== afterFirst) errors.push("bond_mira second Continue mutated state");
    if (document.getElementById("scene-image").__ssManagedSource !== first) errors.push("bond_mira second Continue mutated image");

    resetRunState();
    markOpeningSeen(); // the three short slides
    showCinematic("intro");
    if (!currentCinematic || currentCinematic.frames.length !== 3) errors.push("intro cinematic is not three slides");
    const introPlates = ["images/art_r2_empty_berths.jpg", "images/ship_exterior_2.jpg", "images/onboarding_background.jpg"];
    for (let i = 0; i < 3; i++) {
      const got = document.getElementById("cinematic-image").__ssManagedSource;
      if (got !== introPlates[i]) errors.push("intro slide " + (i + 1) + " art is " + (got || "missing") + "; expected " + introPlates[i]);
      if (i < 2) advanceCinematic();
    }
    finishCinematic();
    resetRunState();
    return errors;
  })()`);
}

export function playtestArtEventAuditChecks(runtime) {
  const errors = sourceErrors();
  if (errors.length) return errors;
  return runtimeErrors(runtime);
}
