// SUN-PLATE-FACES-05/06 — no shared plate shows a named crew member who is dead or not yet aboard,
// on any resolver path (event-art aliases included).
// For every scene, resolve its plate under each single-death roster and under the opening roster
// (Tomas, Jiro, Vess unrecovered); the resolved plate's listed faces must all be alive.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const runtime = loadGame(ROOT);
const result = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const crewKeys = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const rosters = [{ label: "opening", dead: ["rourke"], recovered: {} }];
  for (const k of crewKeys) rosters.push({ label: "dead:" + k, dead: ["rourke", k], recovered: { tomas: true, jiro: true, vess: true } });
  const bad = [];
  const rendered = new Set();
  let checked = 0;
  for (const roster of rosters) {
    resetRunState();
    state.dead = roster.dead.slice();
    state.recovered = Object.assign({}, roster.recovered);
    for (const id of Object.keys(scenes)) {
      let src;
      try { src = resolveSceneImage(id, scenes[id]); } catch (e) { continue; }
      checked += 1;
      if (src) rendered.add(src);
      const faces = PLATE_FACES[src];
      if (faces && !faces.every(isAlive)) bad.push(roster.label + " " + id + " -> " + src);
    }
  }
  // SUN-ART-R2-FALLBACKS-01: per-setting fallbacks are people-free plates and are actually reached.
  const fallbackErrors = [];
  for (const [plate, fallback] of Object.entries(PLATE_FACE_FALLBACK)) {
    if (!PLATE_FACES[plate]) fallbackErrors.push(plate + " has a fallback but no face entry");
    if (PLATE_FACES[fallback]) fallbackErrors.push(fallback + " is not people-free");
  }
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("sela");
  if (resolveSceneImage("vault_reveal", scenes.vault_reveal) !== "images/vault_opens.jpg") fallbackErrors.push("vault_reveal without Sela lost its plate, which shows Mira and Elias");
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("elias");
  if (resolveSceneImage("status", scenes.status) !== "images/art_r2_observation_wreck.jpg") fallbackErrors.push("status without Elias did not use the observation fallback");
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("amara");
  if (resolveSceneImage("empty_berths", scenes.empty_berths) !== "images/art_r2_empty_berths.jpg") fallbackErrors.push("empty_berths without Amara did not use the berths fallback");
  // SUN-PLATE-FACES-07 (Muse E.1-E.4/E.6): pinned face rosters and fallbacks, and the renders they change.
  const PINNED_FACES = {
    "images/observation.jpg": ["elias", "tomas"],
    "images/vess_boarding.jpg": ["vess"], // SUN-GPT-PICTURES-08: she comes aboard alone
    "images/crisis_pump.jpg": ["mira"],
    "images/vault_opens.jpg": ["mira", "elias"],
    "images/sofa_out.jpg": ["elias", "tomas", "jiro"],
    "images/locked_in.jpg": ["elias"],
    "images/half_after.jpg": ["mira", "jiro"],
    // SUN-GPT-PICTURES-09
    "images/cut_out.jpg": ["amara", "sela"],
    "images/act3_reckoning_cut.jpg": ["jiro"],
    "images/slate_found.jpg": ["jiro"],
    "images/tap_flood.jpg": ["elias", "tomas", "jiro"],
    "images/tomas_bare_racks.jpg": ["tomas"],
    "images/aftermath_lena.jpg": ["lena"], // SUN-GPT-PICTURES-11
    "images/lena_clock.jpg": ["lena"], "images/amara_drill.jpg": ["amara"], // SUN-GPT-PICTURES-13
    "images/act3_reckoning_pattern.jpg": ["tomas", "lena", "mira", "sela"],
    "images/arc_future_3.jpg": ["mira", "jiro"],
    "images/power_crisis.jpg": ["mira"],
    "images/arc_living_3.jpg": ["tomas", "elias"],
    "images/lead_together.jpg": ["elias", "amara"], "images/lead_supper.jpg": ["elias", "amara"],
    "images/vault_sacrifice.jpg": ["mira", "elias"],
    "images/ship_interrupt_resolve.jpg": ["mira"]
  };
  for (const [plate, faces] of Object.entries(PINNED_FACES)) {
    if (JSON.stringify(PLATE_FACES[plate]) !== JSON.stringify(faces)) fallbackErrors.push(plate + " face roster is not " + faces.join(","));
  }
  const PINNED_FALLBACKS = {
    "images/observation.jpg": "images/art_r2_observation_wreck.jpg",
    "images/vess_boarding.jpg": "images/art_r2_empty_berths.jpg",
    "images/medbay_dim.jpg": "images/medbay_dim_empty.jpg",
    "images/lead_together.jpg": "images/art_r2_observation_wreck.jpg", "images/lead_supper.jpg": "images/art_r2_observation_wreck.jpg",
    "images/act2_tether_truth.jpg": "images/art_r2_observation_wreck.jpg",
    "images/act3_reckoning_pattern.jpg": "images/observation_bridge_alt_2.jpg"
  };
  for (const [plate, fallback] of Object.entries(PINNED_FALLBACKS)) {
    if (PLATE_FACE_FALLBACK[plate] !== fallback) fallbackErrors.push(plate + " does not fall back to " + fallback);
  }
  // SUN-PLATE-FACES-AUDIT-01 (Muse audits a-m and n-z): pinned rosters, and the ruined-dock plate
  // (Tomas holding a tray) under a stale or edited save with the trays dead and Tomas absent.
  const AUDIT_FACES = {
    "images/tether_dock_ruined.jpg": ["tomas"],
    "images/crisis.jpg": ["amara", "jiro", "mira"], // SUN-ART-RULINGS-01: Sela is not in the plate
    "images/cascade_records.jpg": ["mira", "jiro"],
    "images/custody_severed.jpg": ["mira"],
    "images/mira_thermal_cut.jpg": ["mira"],
    "images/medical_bay.jpg": ["lena", "elias", "rourke"],
    "images/lena.jpg": ["lena"],
    "images/transmission.jpg": ["jiro"],
    "images/bulkhead.jpg": ["elias"]
  };
  for (const [plate, faces] of Object.entries(AUDIT_FACES)) {
    if (JSON.stringify(PLATE_FACES[plate]) !== JSON.stringify(faces)) fallbackErrors.push(plate + " face roster is not " + faces.join(","));
  }
  for (const [label, setup] of [
    ["Tomas unrecovered", () => { state.recovered.jiro = state.recovered.vess = true; }],
    ["Tomas dead", () => { state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("tomas"); }]
  ]) {
    resetRunState(); setup(); state.flags.trays_dead = true;
    const src = resolveSceneImage("act2_tether_dock", scenes.act2_tether_dock);
    if (src !== "images/corridor_variant_3.jpg" || PLATE_FACES[src]) fallbackErrors.push("act2_tether_dock with trays dead and " + label + " rendered " + src + ", not the people-free corridor");
  }
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.flags.trays_dead = true;
  if (resolveSceneImage("act2_tether_dock", scenes.act2_tether_dock) !== "images/tether_dock_ruined.jpg") fallbackErrors.push("act2_tether_dock with trays dead and Tomas aboard no longer shows the ruined dock");
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("mira");
  if (resolveSceneImage("crisis", scenes.crisis) !== "images/corridor_variant_2.jpg") fallbackErrors.push("crisis without Mira did not use corridor_variant_2");
  // SUN-ART-RULINGS-01 (ruled 2026-11-25): Sela is not in the plate, so her death leaves it up. SUN-NEW-PICTURES-01: it is Mira's now.
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("sela");
  if (resolveSceneImage("crisis", scenes.crisis) !== "images/mira_warped_hatch.jpg") fallbackErrors.push("crisis without Sela no longer shows its own plate");
  // SUN-HIDDEN-PLATES-01: these approved plates render at the roster their scene really has (Jiro and
  // Vess, and for lead_together Tomas, not aboard yet), and give way when anyone they show has died.
  // SUN-UNUSED-ART-SCENES-01: without Lena or Sela, the pattern has a picture of the other three.
  for (const [id, aboard, faces, fallback] of [
    ["lead_together", [], ["elias", "amara"], "images/art_r2_observation_wreck.jpg"],
    ["act2_tether_truth", ["tomas"], ["tomas", "sela", "mira", "amara", "elias"], "images/art_r2_observation_wreck.jpg"],
    ["act3_reckoning_pattern", ["tomas"], ["tomas", "lena", "mira", "sela"], "images/observation_bridge_alt_2.jpg"]
  ]) {
    const own = id === "lead_together" ? "images/lead_supper.jpg" : "images/" + id + ".jpg";
    const board = () => { resetRunState(); for (const k of aboard) state.recovered[k] = true; };
    board();
    if (resolveSceneImage(id, scenes[id]) !== own) fallbackErrors.push(id + " no longer shows its own plate before Jiro is aboard");
    for (const face of faces) {
      board(); state.dead.push(face);
      const src = resolveSceneImage(id, scenes[id]);
      // The living-cast guard may answer first (a scene whose own speaker is gone); either way the plate is people-free.
      if (id === "act3_reckoning_pattern" && ["lena", "sela"].includes(face)) { if (src !== "images/reckoning_pattern_three.jpg") fallbackErrors.push(id + " without " + face + " used " + src); continue; }
      if (src === own || PLATE_FACES[src]) fallbackErrors.push(id + " without " + face + " rendered " + src);
      else if (src !== fallback && src !== "images/corridor_variant_2.jpg") fallbackErrors.push(id + " without " + face + " used " + src + ", not " + fallback);
    }
  }
  // Elias alone is in the three seal plates, so Amara's or Jiro's death leaves them up.
  for (const id of ["aftermath_seal", "aftermath_seal_order", "aftermath_seal_holds"]) for (const gone of ["amara", "jiro"]) {
    resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push(gone);
    if (resolveSceneImage(id, scenes[id]) !== "images/" + id + ".jpg") fallbackErrors.push(id + " without " + gone + " lost its Elias plate");
  }
  // SUN-MEDBAY-EMPTY-01: the treatment bay is empty, not a corridor, when Lena or Jiro is not there.
  resetRunState(); state.recovered.tomas = true;
  if (resolveSceneImage("act2_tether_manifest", scenes.act2_tether_manifest) !== "images/tomas_medbay_confession.jpg") fallbackErrors.push("act2_tether_manifest lost its Tomas plate");
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true;
  if (resolveSceneImage("act3_lethal_lena_power", scenes.act3_lethal_lena_power) !== "images/medbay_dim.jpg") fallbackErrors.push("act3_lethal_lena_power with Lena and Jiro aboard lost medbay_dim.jpg");
  state.dead.push("jiro");
  if (resolveSceneImage("act3_lethal_lena_power", scenes.act3_lethal_lena_power) !== "images/medbay_dim_empty.jpg") fallbackErrors.push("act3_lethal_lena_power without Jiro did not use the empty treatment bay");
  // SUN-GPT-PICTURES-13: her own alarm shows her alone, with Jiro aboard or not.
  if (resolveSceneImage("act3_lethal_lena_clock", scenes.act3_lethal_lena_clock) !== "images/lena_clock.jpg") fallbackErrors.push("act3_lethal_lena_clock lost lena_clock.jpg");
  // SUN-GPT-PICTURES-04: Jiro brings the news, so the plate is Jiro and his tablet.
  resetRunState(); state.recovered.jiro = true;
  if (resolveSceneImage("transmission", scenes.transmission) !== "images/transmission.jpg") fallbackErrors.push("transmission with Jiro aboard lost its plate");
  state.dead.push("jiro");
  if (resolveSceneImage("transmission", scenes.transmission) === "images/transmission.jpg") fallbackErrors.push("transmission still shows a dead Jiro");
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("lena");
  if (resolveSceneImage("vess_boarding", scenes.vess_boarding) !== "images/vess_boarding.jpg") fallbackErrors.push("vess_boarding without Lena lost its plate, which shows Vess alone");
  // SUN-GPT-PICTURES-08: each scene shows its own picture with everybody in it aboard, and the empty one when any of them is gone.
  for (const [id, own, faces, fallback, flags] of [
    ["act3_crisis_declare", "crisis_pump", ["mira"], "corridor_pressure_3"], ["vault_reveal", "vault_opens", ["mira", "elias"], "art_r2_vault_racks"],
    ["sofa_out", "sofa_out", ["elias", "tomas", "jiro"], "corridor_bunks_music"], ["locked_in", "locked_in", ["elias"], "spine_late_night"],
    ["half_after", "half_after", ["mira", "jiro"], "art_r2_observation_wreck", { half: "told" }]
  ]) for (const gone of [null, ...faces]) {
    resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; Object.assign(state.flags, flags);
    if (gone) state.dead.push(gone);
    const got = resolveSceneImage(id, scenes[id]), want = "images/" + (gone ? fallback : own) + ".jpg";
    if (got !== want) fallbackErrors.push(id + (gone ? " without " + gone : "") + " shows " + got + ", not " + want);
  }
  resetRunState(); state.recovered.jiro = state.recovered.vess = true;
  if (resolveSceneImage("status", scenes.status) !== "images/art_r2_observation_wreck.jpg") fallbackErrors.push("status with Tomas unrecovered did not use the observation wreck");
  // SUN-ART-REVIEW-01: pictures that show the people a scene is about, at the roster it really has, and an empty one when somebody is gone.
  for (const [id, own, faces, fallback] of [
    ["competence_watch", "competence_watch", ["mira", "lena", "amara", "sela"], "observation_bridge_alt_2"],
    ["status", "status_roll", ["elias", "mira", "lena", "amara", "sela"], "roll_outside_medical"],
    ["priority_repairs", "repairs_three", ["mira", "amara"], "corridor_variant_2"],
    ["act2_tether_vent", "act2_tether_vent", ["mira", "amara"], "ship_water_vent"],
    ["act3_reckoning_heading", "act3_reckoning_heading", ["mira", "elias"], "correction_burn"]
  ]) {
    const board = () => { resetRunState(); state.dead.push("rourke"); state.recovered.tomas = true; };
    const shown = () => resolveSceneImage(id, scenes[id]);
    board();
    if (shown() !== "images/" + own + ".jpg") fallbackErrors.push(id + " shows " + shown() + " with everybody there");
    for (const face of faces) { board(); state.dead.push(face); if (shown() !== "images/" + fallback + ".jpg") fallbackErrors.push(id + " without " + face + " shows " + shown()); }
  }
  resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.dead.push("sela");
  // sun_payoff renders its HITL event plate (face-gated on Sela); its own dead-Sela image string is pinned too.
  if (scenes.sun_payoff.image !== "images/art_r2_observation_wreck.jpg") fallbackErrors.push("sun_payoff dead-Sela image is not the observation wreck");
  if (resolveSceneImage("sun_payoff", scenes.sun_payoff) === "images/sun_payoff.jpg") fallbackErrors.push("sun_payoff without Sela still shows Sela");
  if (sceneImages.arc_future_4 !== "images/power_stress_1.jpg") fallbackErrors.push("arc_future_4 is not mapped to power_stress_1.jpg");
  // Retired plates (people or baked text) must not render from any scene under any checked roster.
  for (const plate of ["images/observation.jpg", "images/observation_bridge.jpg", "images/abandoned_section.jpg"]) {
    if (rendered.has(plate)) fallbackErrors.push(plate + " still renders");
  }
  return { checked, bad, plates: Object.keys(PLATE_FACES).length, fallbackErrors, fallbacks: [...new Set(Object.values(PLATE_FACE_FALLBACK))],
    rendered: [...rendered], faced: Object.keys(PLATE_FACES) };
})())`));
assert.ok(result.plates >= 10, "PLATE_FACES table missing entries (SUN-PLATE-FACES-06 lists 10 plates)");
assert.ok(result.checked > 1000, `too few scene renders checked (${result.checked})`);
assert.deepEqual(result.bad, [], `plates show absent crew:\n${result.bad.join("\n")}`);
assert.deepEqual(result.fallbackErrors, [], result.fallbackErrors.join("\n"));
for (const file of result.fallbacks) {
  const bytes = readFileSync(resolve(ROOT, file));
  let i = 2, size = null;
  while (i < bytes.length && !size) { if (bytes[i] !== 0xff) { i++; continue; } const m = bytes[i + 1];
    if (m >= 0xc0 && m <= 0xc2) size = [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)]; else i += 2 + bytes.readUInt16BE(i + 2); }
  // 784x1168, or a larger copy in the same frame (SUN-ART-REVIEW-01).
  assert.ok(size[0] >= 784 && Math.abs(size[0] / size[1] - 784 / 1168) < 0.012, `${file} is ${size.join("x")}, not the 784x1168 portrait frame`);
}
// SUN-HITL-SHADOW-02: a byte-identical copy of a face-mapped plate rendered under another name would
// bypass the gate (the gate keys on filename). Every rendered plate whose bytes match a faced plate
// must itself be face-mapped.
const digest = file => { try { return createHash("sha256").update(readFileSync(resolve(ROOT, file))).digest("hex"); } catch { return null; } };
const facedByHash = new Map(result.faced.map(file => [digest(file), file]));
const copies = result.rendered.filter(file => !result.faced.includes(file) && facedByHash.has(digest(file)))
  .map(file => file + " = " + facedByHash.get(digest(file)));
assert.deepEqual(copies, [], `unmapped copies of face plates render and bypass the gate:\n${copies.join("\n")}`);
// SUN-HITL-LATE-SIX-01: the six owner-approved Grok Imagine cards recovered from the $ Art chat
// (approved 2026-09-08/09, never saved until 2026-11-05) are pinned to their exact card bytes.
const LATE_SIX = {
  "images/shower_mira.jpg": ["XCckB", "1ddbff58230148475bc2b8e43512e57381e488473e10304eac18ff01f32cccdb"],
  "images/rear_mira.jpg": ["CzOb5", "c4df40109b15ae35e32f7d2f846d9d709ed4a16d52a03756a31c58ba536511b5"],
  "images/rear_amara.jpg": ["wT0pe", "e8167625d3facc2af56bdb16cca6f2eb034cf098bd6928bb05fc890d7742a737"],
  "images/rear_sela.jpg": ["SJDX2", "4ba2d86b4d035f24daeeb5e8499d64d05a54d52ce577734004256f2ae3ff52f0"],
  "images/priority_ration.jpg": ["remade with GPT, picked 2026-12-30 (was 8flOC)", "3baaaed04ccf393c600e8eebe5d54c133196aa4e9a48abb81b1ca2d26a195952"],
  "images/berths_manifest.jpg": ["njQ5P", "07e1f1a35a50839e20911849d0f28d90ce087b447372dbf9dfc1dd3cff573940"]
};
for (const [file, [card, sha]] of Object.entries(LATE_SIX)) {
  assert.equal(digest(file), sha, `${file} is not the approved picture ${card}`);
  assert.ok(result.faced.includes(file), `${file} (card ${card}) is not face-gated`);
}
console.log(`PASS sun-playerflow-plate-faces: ${result.checked} scene/roster renders, no absent crew on shared plates`);
