// SUN-ART-BATCH-01. Exercise the player choices, saved pictures and the paths that share the old art.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const report = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [];
  let checks = 0, resumes = 0;
  function check(ok, where) { checks++; if (!ok) errors.push(where); }
  function start(partners = [], flags = {}) {
    localStorage.clear();
    resetRunState();
    kill("rourke", "test");
    for (const who of ["vess", "tomas", "jiro"]) state.recovered[who] = true;
    for (const who of partners) state.romance[who] = true;
    Object.assign(state.flags, flags);
    showScreen("game");
  }
  function picture(id, stem) {
    const src = "images/" + stem + ".jpg";
    const before = JSON.stringify(state);
    const resolved = resolveSceneImage(id, scenes[id]);
    check(resolved === src, id + " expected " + stem + " got " + resolved);
    check(before === JSON.stringify(state), id + " changed run state while picking art");
    return src;
  }
  function take(id) {
    const choice = scenes[state.scene].choices.find(c => c.next === id);
    if (!choice) throw Error(state.scene + " has no choice for " + id);
    makeChoice(choice);
    check(state.scene === id, id + " went to " + state.scene);
  }
  function seen(id, stem, covered) {
    const src = picture(id, stem), img = document.getElementById("scene-image");
    check(state.scene === id && img.__ssManagedSource === src, id + " displayed the wrong picture");
    check(galleryShowsStem(stem) && shipMemoryRead().plates.includes(stem), id + " missing from gallery");
    check(privateHoursRead().hours.some(h => h.parts.some(p => p.s === id && p.i === stem)), id + " missing from private hours");
    check(PICTURE_WORDS.has(stem) && PICTURE_FACES[stem], id + " missing description or phone framing");
    for (const setting of [true, false]) {
      setCoverNudity(setting);
      check(img.classList.contains("nudity-covered") === (setting && covered), id + " cover " + setting);
    }
    persistSave();
    const raw = localStorage.getItem(SAVE_KEY);
    check(!!raw && validImportedSnapshot(JSON.parse(raw)), id + " invalid save");
    resetRunState();
    localStorage.setItem(SAVE_KEY, raw);
    check(resumeGame() && state.scene === id && img.__ssManagedSource === src, id + " wrong after Continue");
    resumes++;
  }

  start();
  showScene("romance_amara_tomas");
  seen("romance_amara_tomas", "amara_tomas_invitation", false);
  take("romance_amara_tomas_sex");
  picture("romance_amara_tomas_sex", "romance_amara_tomas");
  start(["amara_tomas"], { bath_with: "amara_tomas", suite_with: "amara_tomas" });
  for (const id of ["baths_hour", "suite_night"]) picture(id, "romance_amara_tomas");
  for (const missing of ["amara", "tomas", "unrecovered"]) {
    start();
    if (missing === "unrecovered") state.recovered.tomas = false;
    else kill(missing, "test");
    picture("romance_amara_tomas", "corridor_variant_2");
    picture("romance_amara_tomas_sex", "corridor_variant_2");
  }

  start();
  showScene("romance_amara_1");
  seen("romance_amara_1", "amara_growing_bay", true);
  check(galleryShowsStem("amara_single_amber"), "old amber portrait missing from saved memories");
  picture("amara_rear", "rear_amara");
  for (const who of ["mira", "amara", "vess", "sela", "lena"]) {
    start([who]);
    showScene("bath_" + who);
    picture("bath_" + who, "room_baths");
    take("baths_slow");
    if (who === "mira") seen("baths_slow", "mira_baths_slow", true);
    else picture("baths_slow", "room_baths");
  }
  start(["mira"], { baths_night: "mira" });
  picture("baths_slow", "mira_baths_slow");
  picture("baths_hour", "shower_mira");
  kill("mira", "test");
  picture("baths_slow", "room_baths");
  start();
  picture("baths_slow", "room_baths");

  start(["amara", "vess"], { turn_watch: "all", circle_evening: "all", landfall_night: "all" });
  showScene("turn_watch_hour");
  seen("turn_watch_hour", "vess_amara_way_back", true);
  picture("circle_evening_hour", "vess_amara_covering");
  picture("landfall_night_hour", "vess_amara_covering");
  state.flags.turn_watch = "vess";
  picture("turn_watch_hour", "afterglow_vess");
  state.flags.turn_watch = "all";
  state.romance.mira = true;
  picture("turn_watch_hour", "art_r2_empty_berths");
  for (const who of ["vess", "amara"]) {
    start(["amara", "vess"], { turn_watch: "all" });
    state.promises[who] = "broken";
    picture("turn_watch_hour", "art_r2_empty_berths");
    start(["amara", "vess"], { turn_watch: "all" });
    kill(who, "test");
    picture("turn_watch_hour", "art_r2_empty_berths");
  }

  for (const option of [0, 1]) {
    start(["amara"]);
    showScene("pursuit_amara");
    picture("pursuit_amara", "lingerie_amara");
    makeChoice(scenes.pursuit_amara.choices[option]);
    seen("pursuit_amara_sex", "afterglow_amara_lamp", true);
  }
  for (const flags of [{ trays_dead: true }, { breath_answer: "garden" }]) {
    start(["amara"], flags);
    picture("pursuit_amara_sex", "afterglow_amara");
  }
  start(["amara"], { suite_with: "amara" });
  for (const id of ["suite_night", "prom_make_amara_ag", "prom_r_amara_ag"]) picture(id, "afterglow_amara");
  kill("amara", "test");
  for (const id of ["romance_amara_1", "pursuit_amara_sex"]) picture(id, "corridor_variant_2");
  return { errors, checks, resumes };
})())`));
assert.deepEqual(report.errors, []);
console.log("PASS SUN-ART-BATCH-01", report.checks, "checks and", report.resumes, "resumes");
