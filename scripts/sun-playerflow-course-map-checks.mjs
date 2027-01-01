#!/usr/bin/env node
// SUN-COURSE-MAP-01 (L-068): the course map, and the stops the player picks on it.
//   A. with no marks drawn (a save from before) the route is the written one, and no course flag is written;
//   B. from the private hours to the vault, every start, draw and stop reaches both men once and comes out at the
//      vault, with every way through each stop walked and every screen leaving at least one free answer;
//   C. there is fuel for one stop after a rescue, and for one more only on the tender's fuel;
//   D. a refused rescue counts as over;
//   E. the map names nothing the player has not reached, says what was missed, and escapes nothing by accident; every place has its picture, and a
//      place that can be tapped on the map leads to the button for that same place;
//   F. a reload on the map moves nothing, and import refuses made-up marks;
//   G. the letters: only the living have one, a kept one is Lena's, and Sela has none;
//   H. the Menu's map view draws the map in place of the Menu, and drops it on the way back.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 30_000)); // several hundred routes: more than the usual five seconds on a busy machine

const out = run(`
  const bad = [], count = { walks: 0, screens: {} };
  const list = id => (typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices);
  const pay = c => (!c.alive || isAlive(c.alive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects);
  const fresh = (marks, dead) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test");
    Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90 });
    Object.assign(state.flags, { signal: "ignore", vault_sacrifice: "living" });
    if (marks) state.flags.course_marks = marks;
    for (const who of dead || []) kill(who, "test");
  };
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6D2B79F5 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  const isStop = id => /^(stop_|tender_|relay_|lighter_|barge_|suite_|sail_|customs_|knock_|hive_|diner_|probe_|mirror_)/.test(id);
  // Plays from debt_notice to the vault, picking with pick(scene, choices). Never the answer that kills Lena, and never one that leaves a man behind unless refuse names him.
  const walk = (pick, refuse) => {
    const seen = [];
    showScene("debt_notice");
    for (let i = 0; i < 90; i++) {
      seen.push(state.scene);
      count.screens[state.scene] = 1;
      if (state.scene === "act3_vault_face") break;
      const options = list(state.scene).filter(pay).filter(c => c.next !== "act3_lethal_lena_end" && (!/^left_/.test(c.next) || (refuse || []).some(who => c.next.startsWith("left_" + who))));
      if (!options.length) { bad.push("no way on from " + state.scene); break; }
      if (/^(course_|stop_|tender_|relay_|lighter_|barge_|suite_|sail_|customs_|knock_|hive_|diner_|probe_|mirror_)/.test(state.scene) && !options.some(c => !c.effects || Object.values(c.effects).every(v => v >= 0))) bad.push("nothing free at " + state.scene);
      if (/undefined|\\[object|—/.test(document.getElementById("story").innerHTML) && (isStop(state.scene) || state.scene.startsWith("course_"))) bad.push("text at " + state.scene);
      makeChoice((pick && pick(state.scene, options)) || options[Math.floor(rnd() * options.length)]);
    }
    count.walks++;
    return seen;
  };
  const at = (seen, id) => seen.indexOf(id);

  // A. the written route
  fresh(); let seen = walk();
  if (seen.some(id => id.startsWith("course_") || isStop(id))) bad.push("a stop in the written route");
  if (Object.keys(state.flags).some(key => key.startsWith("course") && key !== "course_option_lost")) bad.push("the written route writes a course flag");
  if (at(seen, "act2_tether_sighting") > at(seen, "act3_reckoning_pattern") || seen[seen.length - 1] !== "act3_vault_face") bad.push("written route " + seen);

  // B and C. every first light, draw and stop, twelve times each
  const casts = [[], ["mira"], ["lena"], ["sela"], ["elias", "mira"], ["lena", "elias", "mira", "amara", "sela"]];
  for (const marks of ["tender-relay", "relay-tender", "tender-relay-lighter-barge", "relay-tender-barge-lighter", "suite-sail-customs-knock", "hive-diner-probe-mirror", "mirror-probe-diner-hive", "knock-customs-tender-suite"]) for (const first of ["annex", "blister"]) for (const stop of [...marks.split("-").slice(0, 2), "neither"]) for (let n = 0; n < 12; n++) {
    fresh(marks, casts[n % casts.length]);
    if (n % 2) for (const who of ["lena", "mira", "amara", "sela"]) if (isAlive(who)) state.romance[who] = true; // SUN-MORE-PLACES-01: the suite's night
    const hull = {};
    seen = walk((id, options) => {
      if (id === "course_men") return options.find(c => c.flag.course === first);
      if (id === "course_open" && !state.flags.course_seen) return stop === "neither" ? options.find(c => c.effects) : options.find(c => c.next === "stop_" + stop);
    });
    const label = [marks, first, stop, n].join(" ");
    const sight = at(seen, "act2_tether_sighting"), pattern = at(seen, "act3_reckoning_pattern");
    if (sight < 0 || pattern < 0 || (sight < pattern) !== (first === "annex")) bad.push(label + " order");
    if (seen.filter(id => id === "act2_tether_sighting").length !== 1 || seen.filter(id => id === "act3_reckoning_cut").length !== 1) bad.push(label + " repeats a rescue");
    if (!isRecovered("tomas") || !isRecovered("jiro") || seen[seen.length - 1] !== "act3_vault_face") bad.push(label + " ends at " + state.scene);
    if (state.flags.course_leg !== "second") bad.push(label + " leg " + state.flags.course_leg);
    const stops = seen.filter(id => id.startsWith("stop_"));
    if (stop === "neither" ? stops.length : stops[0] !== "stop_" + stop) bad.push(label + " stops " + stops);
    // one stop for each pair of marks this run drew, and one more on the tender's fuel
    const fuel = marks.split("-").length / 2 + (stops.includes("stop_tender") && state.flags.course_spare === "used" && ["signed", "rourke"].includes(state.flags.tender) ? 1 : 0);
    if (stops.length > fuel) bad.push(label + " too many stops on one burn");
    if (new Set(stops).size !== stops.length) bad.push(label + " a stop twice");
    if (stop === "tender" && state.flags.course_spare && !seen.slice(at(seen, "tender_done")).includes("course_open")) bad.push(label + " the tender's fuel buys nothing");
  }
  for (const id of Object.keys(scenes)) if (/^(course_men|course_open|stop_|tender_|relay_|lighter_|barge_|suite_|sail_|customs_|knock_|hive_|diner_|probe_|mirror_)/.test(id) && !count.screens[id]) bad.push("never seen: " + id);

  // D. a rescue the player refuses leaves by the scene that follows it
  fresh("tender-relay"); state.flags.course = "annex"; showScene("act3_reckoning_pattern");
  if (state.scene !== "course_open" || state.flags.course_leg !== "first") bad.push("refused annex: " + state.scene);
  makeChoice(list("course_open").find(c => c.effects)); if (state.scene !== "act3_reckoning_pattern") bad.push("after refusing the annex: " + state.scene);
  showScene("act3_vault_face"); if (state.scene !== "act3_vault_face" || state.flags.course_leg !== "second") bad.push("no marks left still stops at " + state.scene);

  // and the same for real (SUN-LEFT-BEHIND-01): either man or both refused, in either order, still gets every stop and the vault
  for (const first of ["annex", "blister"]) for (const left of [["tomas"], ["jiro"], ["tomas", "jiro"]]) {
    fresh("tender-relay");
    seen = walk((id, options) => id === "course_men" ? options.find(c => c.flag.course === first) : id === "course_open" ? options.find(c => c.effects)
      : left.map(who => options.find(c => c.next === "left_" + who || c.next === { tomas: "left_tomas_dark", jiro: "left_jiro_quiet" }[who])).find(Boolean), left);
    const label = first + " first, without " + left;
    if (left.some(who => !leftBehind(who)) || ["tomas", "jiro"].some(who => !left.includes(who) && !isRecovered(who))) bad.push(label + ": the wrong men came aboard");
    if (state.scene !== "act3_vault_face" || state.flags.course_leg !== "second" || seen.filter(id => id === "course_open").length !== 1) bad.push(label + ": " + state.scene + " " + state.flags.course_leg);
    if (seen.filter(id => id === "act2_tether_sighting").length !== 1 || seen.filter(id => id === "act3_reckoning_pattern").length !== 1) bad.push(label + ": a rescue comes back");
  }

  // E. the map
  const labels = () => { const s = courseStations(); return [...s.past, ...s.ahead].map(p => p.label).join("|"); };
  const secret = /annex|blister|Dawnbreak|tender|buoy|Tomas|Jiro|Vess/;
  fresh("tender-relay"); if (secret.test(courseMapHtml())) bad.push("a new run's map gives something away: " + labels());
  showScene("act2_tether_sighting"); if (state.scene !== "course_men") bad.push("no first pick: " + state.scene);
  if (secret.test(courseMapHtml()) || secret.test(document.getElementById("story").innerHTML)) bad.push("the first pick gives something away: " + labels());
  if (!document.getElementById("story").innerHTML.includes("course-map")) bad.push("no map on the pick screen");
  makeChoice(list("course_men")[1]); state.recovered.jiro = true; showScene("act3_vault_face");
  if (state.scene !== "course_open" || /tender|buoy|annex|Tomas/.test(document.getElementById("story").innerHTML)) bad.push("the second pick gives something away");
  state.scene = "course_back"; if (labels().split("Unknown contact").length !== 3) bad.push("missed marks: " + labels());
  state.flags.course_seen = "relay"; state.flags.relay = "left"; if (!labels().includes("mail buoy") || labels().split("Unknown contact").length !== 2) bad.push("a reached mark: " + labels());
  state.dead.push("tomas"); if (!courseMapHtml().includes("Tomas was left behind")) bad.push("left behind is not on the map");
  fresh(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; if (labels() !== "Earth|The looping signal|The agri-annex|The severed blister|Dawnbreak|No course set") bad.push("an older save's map: " + labels());

  // SUN-MAP-LOOK-01: the pictures, and the places that can be tapped
  for (const place of Object.values(COURSE_PLACES)) if (!COURSE_SHAPES[place.name]) bad.push("no picture for " + place.name);
  const taps = ids => [...courseMapHtml(true).matchAll(/data-go="(-?\\d+)">.*?course-label-light"[^>]*>([^<]*)</g)].forEach(([, go, label], i, all) => {
    const choice = list(state.scene)[go], key = Object.keys(ids).find(at => escapeHtml(ids[at].mark) === label);
    if (all.length !== 2 || !choice || !key || (choice.next !== "stop_" + key && (choice.flag || {}).course !== key)) bad.push(state.scene + ": the mark " + label + " leads to " + (choice && choice.text));
  });
  const marks = Object.keys(COURSE_PLACES); let tapped = 0;
  for (let i = 0; i < marks.length; i++) {
    fresh(marks[i] + "-" + marks[(i + 1) % marks.length]); showScene("act2_tether_sighting"); taps(COURSE_RESCUES); if (state.scene === "course_men") tapped++;
    state.flags.course = "annex"; showScene("act3_reckoning_pattern"); taps(COURSE_PLACES); if (state.scene === "course_open") tapped++;
    if (!/data-go/.test(courseMapHtml(true)) || /data-go/.test(courseMapHtml())) bad.push("taps in the wrong map, " + marks[i]);
  }
  if (tapped !== marks.length * 2) bad.push("only " + tapped + " maps to tap");

  // F. reload and import
  fresh("relay-tender"); state.flags.course = "annex"; showScene("act3_reckoning_pattern"); persistSave({ silent: true });
  const held = JSON.stringify(state.flags), story = document.getElementById("story").innerHTML; loadGame();
  if (state.scene !== "course_open" || JSON.stringify(state.flags) !== held || document.getElementById("story").innerHTML !== story) bad.push("a reload on the map moves something");
  const snap = JSON.parse(JSON.stringify(snapshotState())); if (!validImportedSnapshot(snap)) bad.push("a real course does not import");
  for (const [key, value] of [["course_marks", "relay-relay"], ["course_seen", "vess"], ["course", "earth"], ["course_leg", "third"], ["tender", "x"], ["relay", "x"]]) {
    const copy = JSON.parse(JSON.stringify(snap)); copy.flags[key] = value; if (validImportedSnapshot(copy)) bad.push("imports " + key + " " + value);
  }

  // G. the letters
  const papers = { lena: "ward", elias: "jacket", mira: "bearing", amara: "your pots", tomas: "Sunday", jiro: "library" };
  for (const who of [null, ...Object.keys(papers), "sela"]) {
    fresh(null, who ? [who] : []); state.recovered.tomas = state.recovered.jiro = true;
    showScene("relay_read"); const read = document.getElementById("story").textContent + document.getElementById("story").innerHTML;
    for (const [reader, word] of Object.entries(papers)) if (read.includes(word) !== isAlive(reader)) bad.push(reader + "'s letter without " + who);
    if (list("relay_read").some(c => c.flag.relay === "held") !== isAlive("lena")) bad.push("holding back without " + who);
    state.flags.relay = "given"; showScene("relay_given"); const given = document.getElementById("story").innerHTML;
    for (const reader of Object.keys(papers)) if (given.includes(crew[reader].first + " ") && !isAlive(reader)) bad.push(reader + " reads, dead");
    if (list("relay_given").some(c => c.next === "relay_sela") !== isAlive("sela")) bad.push("Sela without " + who);
    if (courseEndingLine().includes("Lena covers") !== isAlive("lena")) bad.push("ending line without " + who);
  }
  fresh(null, ["lena", "elias", "mira", "amara"]); showScene("stop_relay"); if (list("stop_relay").length !== 1) bad.push("nobody has a letter, and it still offers them");

  // H. the Menu view
  const shut = id => document.getElementById(id).classList.contains("hidden");
  fresh("tender-relay"); showMenuView("course");
  if (!document.getElementById("course-view").innerHTML.includes("<svg") || shut("course-view") || !shut("menu-body")) bad.push("the Menu's map view does not open");
  showMenuView("menu");
  if (document.getElementById("course-view").innerHTML || !shut("course-view") || shut("menu-body")) bad.push("the Menu's map view does not close");
  return { bad: [...new Set(bad)].slice(0, 20), walks: count.walks, pictures: Object.values(COURSE_SHAPES).map(shape => shape[0]).concat("sky", "ship") };
`);
assert.deepEqual(out.bad, []);
for (const name of out.pictures) assert.ok(existsSync(resolve(ROOT, `images/map_${name}.webp`)), `E: images/map_${name}.webp is missing`);
console.log(`PASS SUN-COURSE-MAP-01 (${out.walks} routes)`);
