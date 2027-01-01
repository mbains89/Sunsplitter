import { ROOT } from "./verify/shared.mjs";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readEngineSource } from "./simulate.mjs";

// SUN-V035-ART-R2-PLAYTEST-CLOSE-01. Cluster closeout for the PLAYTEST_SUN
// art/event mismatches already retargeted by PRs 133–141. Proof only: no
// story edits, no new plates, no ART-R2 campaign.

export const ART_R2_PLAYTEST_CLOSE_SCENES = {
  // Keep the window until the player answers Lena.
  romance_lena_1: {
    expected: "images/lena_star_window.jpg",
    forbidden: ["images/romance_lena_1.jpg", "images/shower_lena.jpg", "images/observation_bridge_alt_2.jpg"],
    textNeedle: "cold up here in the blister",
    leftover: { id: "lena_shower", image: "images/shower_lena.jpg" }
  },
  romance_amara_1: {
    expected: "images/amara_growing_bay.jpg", // SUN-ART-BATCH-01
    forbidden: ["images/amara_single_amber.jpg", "images/hydroponics.jpg", "images/shower_amara.jpg", "images/romance_amara_1.jpg"],
    textNeedle: "warm trays",
    leftover: { id: "amara_rear", image: "images/rear_amara.jpg" }
  },
  romance_mira_1: {
    expected: "images/quiet_mira.jpg",
    forbidden: ["images/shower_mira.jpg", "images/romance_mira_1.jpg"],
    textNeedle: "against the console",
    leftover: { id: "mira_shower", image: "images/shower_mira.jpg" }
  },
  act2_tether_hand_elias: {
    expected: "images/act2_tether_hand_elias.jpg",
    forbidden: ["images/self_risk.jpg", "images/tether_ride.jpg"],
    textNeedle: "Elias is going out on the line",
    deadFallback: "images/corridor_pressure_3.jpg"
  },
  act3_lethal_elias_order: {
    expected: "images/act3_lethal_elias_order.jpg",
    forbidden: ["images/bond_elias.jpg", "images/quiet_elias.jpg", "images/work_elias.jpg"],
    textNeedle: "Station B-four",
    leftover: { id: "bond_elias", image: "images/bond_elias.jpg" },
    deadFallback: "images/corridor_pressure_3.jpg"
  },
  act3_lethal_elias_sealant: {
    expected: "images/sealed_door.jpg",
    forbidden: ["images/bond_elias.jpg", "images/quiet_elias.jpg", "images/elias.jpg"],
    textNeedle: "cartridges",
    leftover: { id: "bond_elias", image: "images/bond_elias.jpg" },
    deadFallback: "images/corridor_pressure_3.jpg"
  }
};

const LOCKED_HASHES = {
  "images/romance_lena_1.jpg": "67a79c21d13c72d2e91648f1141cc6171422e579b6702db26d496d6068ae39f4",
  "images/observation_bridge_alt_2.jpg": "b8bf94152ecc5275d751c2695930a48374d0c96679dd447f876620574531e456",
  "images/hydroponics.jpg": "00ab1cb40167e3b2882e2c1ebe02964898c52e7aa04ab8fb94f8beecb99a8960",
  // Stage zip intentionally refreshed quiet_mira HITL bytes — pin tip hash, do not revert JPEG.
  "images/quiet_mira.jpg": "ffb9071c2c545808c95720aaa9f80e6c3ff34b9be782540c2d43348b14536dda",
  "images/act2_tether_hand_elias.jpg": "2b4337cece6d32307131328d419028e45fc506986e52a9c7dd0b4ac46de290dd",
  "images/tether_ride.jpg": "8e404b93340582b0590f12a922331efb6d2e6333d6beb30d366abfb127aeb37c",
  "images/act3_lethal_elias_order.jpg": "801046e8d1604fd2d7a84d48881b03c5d1457191afce47577f9c40a4d1ffaa01",
  "images/work_elias.jpg": "9dfa81959aba082c192c1a9d0ea3c24383dc7695da0ccbe74bc1c3025af63ff2",
  "images/vess.jpg": "c298efe0880e68beded7c42c561046a017eaf55617a7ce7028d38bd17cab8961",
  "images/shower_lena.jpg": "cd0981c0d0e8b31f589658a77591aa73996547707567016d0f6a2a4f119cd097",
  "images/shower_amara.jpg": "588ba8e67d7c1c6f44e38f26da7f25f15a412283c65ffed55831b54065e827f9",
  "images/shower_mira.jpg": "1ddbff58230148475bc2b8e43512e57381e488473e10304eac18ff01f32cccdb", // SUN-HITL-LATE-SIX-01: owner-approved Grok card XCckB (was the as-is plate)
  "images/self_risk.jpg": "faf824c5cdc4fa2769d2880d08d17bdb70c277efd4803b6830d021dac8a9b1c7",
  "images/bond_elias.jpg": "d86d8fec8335efbb16566e13bcc0e49d1b76936c6174f3343c117e06f56057e3",
  "images/rear_amara.jpg": "e8167625d3facc2af56bdb16cca6f2eb034cf098bd6928bb05fc890d7742a737" // SUN-HITL-LATE-SIX-01: owner-approved Grok card wT0pe (was the as-is plate)
};

// Tip images tree after SUN_HITL_WIRE_STAGE_20260927.zip land.
// The bench in romance_lena_1.jpg shows the Commander's back and belongs to the accepted night.
const FACE_REVEAL = [
  "images/romance_mira_1.jpg",
  "images/romance_amara_1.jpg"
];

function sha256(relativePath) {
  return createHash("sha256").update(readFileSync(resolve(ROOT, relativePath))).digest("hex");
}

function sourceErrors() {
  const errors = [];
  const stateSource = readFileSync(resolve(ROOT, "src/state.js"), "utf8");
  const engineSource = readEngineSource(ROOT);
  const sceneSources = {
    romance_lena_1: readFileSync(resolve(ROOT, "src/scenes-03.js"), "utf8"),
    romance_amara_1: readFileSync(resolve(ROOT, "src/scenes-30.js"), "utf8"),
    romance_mira_1: readFileSync(resolve(ROOT, "src/scenes-30.js"), "utf8"),
    act2_tether_hand_elias: readFileSync(resolve(ROOT, "src/scenes-11.js"), "utf8"),
    act3_lethal_elias_order: readFileSync(resolve(ROOT, "src/scenes-23.js"), "utf8"),
    act3_lethal_elias_sealant: readFileSync(resolve(ROOT, "src/scenes-23.js"), "utf8")
  };

  for (const [id, spec] of Object.entries(ART_R2_PLAYTEST_CLOSE_SCENES)) {
    // Tip state.js uses single quotes for HITL remaps; accept either quote style.
    if (!new RegExp(`${id}:\\s+['"]${spec.expected.replace(/\./g, "\\.")}['"]`).test(stateSource)) {
      errors.push(`state.js map for ${id} is not ${spec.expected}`);
    }
    if (!sceneSources[id].includes(`image: "${spec.expected}"`)) {
      errors.push(`${id} scene declaration is not ${spec.expected}`);
    }
    if (!sceneSources[id].includes(spec.textNeedle)) {
      errors.push(`${id} lost event-setting text ${JSON.stringify(spec.textNeedle)}`);
    }
    for (const forbidden of spec.forbidden) {
      const livingAssign = new RegExp(`${id}[\\s\\S]{0,400}image:\\s*"${forbidden.replace(/\./g, "\\.")}"`);
      if (livingAssign.test(sceneSources[id])) {
        errors.push(`${id} declaration still assigns forbidden ${forbidden}`);
      }
    }
  }

  // HITL split: order → staged plate; sealant → sealed_door; Mira/Sela tether keep tether_ride.
  if (!engineSource.includes('return isAlive("elias") ? "images/act3_lethal_elias_order.jpg" : "images/corridor_pressure_3.jpg"')) {
    errors.push("engine no longer resolves living Elias lethal-order to act3_lethal_elias_order.jpg");
  }
  if (!engineSource.includes('return isAlive("elias") ? "images/sealed_door.jpg" : "images/corridor_pressure_3.jpg"')) {
    errors.push("engine no longer resolves living Elias sealant to sealed_door.jpg");
  }
  if (!engineSource.includes('return isAlive("elias") ? "images/act2_tether_hand_elias.jpg" : "images/corridor_pressure_3.jpg"')) {
    errors.push("engine no longer resolves living Elias tether-hand to act2_tether_hand_elias.jpg");
  }
  if (!engineSource.includes('return isAlive(id.slice("act2_tether_hand_".length)) ? "images/" + id + ".jpg" : "images/corridor_pressure_3.jpg"')) {
    errors.push("engine no longer resolves living Mira/Sela tether-hand riders to their own plates");
  }
  for (const plate of FACE_REVEAL) {
    if (stateSource.includes(`"${plate}"`) || stateSource.includes(`'${plate}'`) || engineSource.includes(`"${plate}"`)) {
      errors.push(`runtime still wires face-revealing plate ${plate}`);
    }
  }
  for (const [image, expected] of Object.entries(LOCKED_HASHES)) {
    const actual = sha256(image);
    if (actual !== expected) errors.push(`locked closeout plate drifted: ${image} sha256=${actual}`);
  }
  return errors;
}

function runtimeErrors(runtime) {
  const specJson = JSON.stringify(ART_R2_PLAYTEST_CLOSE_SCENES);
  return runtime.evaluate(`(() => {
    const specs = ${specJson};
    const errors = [];
    resetRunState();
    const before = JSON.stringify(state);
    for (const [id, spec] of Object.entries(specs)) {
      const mapped = sceneImages[id];
      const declared = scenes[id] && scenes[id].image;
      const resolved = resolveSceneImage(id, scenes[id]);
      const livingText = typeof scenes[id].text === "function" ? scenes[id].text() : scenes[id].text;
      for (const [field, value] of Object.entries({ mapped, declared, resolved })) {
        if (spec.forbidden.includes(value)) errors.push(id + " " + field + " still uses forbidden " + value);
        if (value !== spec.expected) errors.push(id + " " + field + " is " + (value || "missing") + "; expected " + spec.expected);
      }
      if (!String(livingText || "").includes(spec.textNeedle)) {
        errors.push(id + " living text lost " + JSON.stringify(spec.textNeedle));
      }
      if (spec.leftover) {
        const leftoverMapped = sceneImages[spec.leftover.id];
        const leftoverDeclared = scenes[spec.leftover.id] && scenes[spec.leftover.id].image;
        const leftoverResolved = resolveSceneImage(spec.leftover.id, scenes[spec.leftover.id]);
        for (const [field, value] of Object.entries({ leftoverMapped, leftoverDeclared, leftoverResolved })) {
          if (value !== spec.leftover.image) {
            errors.push(spec.leftover.id + " " + field + " is " + (value || "missing") + "; expected " + spec.leftover.image);
          }
        }
      }
    }
    if (JSON.stringify(state) !== before) errors.push("ART-R2 playtest-close resolve wrote run state");
    for (const [id, spec] of Object.entries(specs)) {
      if (!spec.deadFallback) continue;
      resetRunState();
      state.dead.push("elias");
      const beforeDead = JSON.stringify(state);
      const resolved = resolveSceneImage(id, scenes[id]);
      if (JSON.stringify(state) !== beforeDead) errors.push("dead Elias " + id + " resolve wrote run state");
      if (isAlive("elias")) errors.push("dead Elias fixture still reports living for " + id);
      if (resolved !== spec.deadFallback) errors.push("dead Elias " + id + " resolved to " + (resolved || "missing") + "; expected " + spec.deadFallback);
      if (resolved === spec.expected || spec.forbidden.includes(resolved)) {
        errors.push("dead Elias " + id + " still shows a living Elias plate");
      }
    }
    return errors;
  })()`);
}

export function artR2PlaytestCloseChecks(runtime) {
  const errors = sourceErrors();
  if (errors.length) return errors;
  return runtimeErrors(runtime);
}
