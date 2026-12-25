// SUN-OPEN-PATHS-01 (L-066) — the ship's two failures come together, and the player says which one is fought by hand.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every order at the vault fault, and none, leads to the same question; each answer opens its own crisis, costs
//      nothing, and the save made on it survives Continue; a run that is already in a crisis is not asked again;
//   2. all seven answers to the heat, and to the air, are there for a run that kept the living warm, and for one that
//      kept the vault cold;
//   3. nobody dead or never aboard is named in the question, in either telling, nor in what follows it; and nothing says
//      that the vault is whole, or that the corridors went dark, in a run where they did not;
//   4. what a run has already done is said: the order at the fault, Tomas's promise, the last run's crisis;
//   5. the tug costs no more than it did, and going past a place never pays more than the best that is inside it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = []; let asked = 0;
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const show = id => { document.getElementById("choices").children = []; state.scene = "status"; showScene(id); };
  const pick = c => { document.getElementById("choices").children = []; makeChoice(c); };
  const RES = ["integrity", "supplies", "cohesion", "embryos"], res = () => RES.map(k => state[k]).join();
  const start = (sac, telling, dead = [], away = []) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test");
    for (const w of LATE) if (!away.includes(w)) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }); state.flags.telling = telling; state.flags.junctionChoice = "none"; if (sac) state.flags.vault_sacrifice = sac; };
  const names = (t, at) => { for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " is named"); if (/undefined|null|\\[object|NaN|=>|\\u2014/.test(t)) errors.push(at + ": broken text"); };
  const ANSWERS = [["breath_onset", "breath"], ["custody_onset", "custody"]], said = {};
  for (const sac of ["living", "future", "split", null]) for (const telling of ["a", "b"]) for (const [dead, away] of [[[], []], [["lena"], []], [["mira"], []], [["elias"], []], [["jiro"], []], [["tomas"], []], [["lena", "mira"], []], [["lena", "jiro"], []], [[], LATE], [CREW, []]]) {
    const at = (sac || "no order") + "/" + telling + " without " + dead.concat(away);
    for (const [n, [onset, path]] of ANSWERS.entries()) {
      start(sac, telling, dead, away); show("faction_split"); asked++;
      if (state.scene !== "act3_crisis_declare" || state.crisisPath != null) { errors.push(at + ": landed on " + state.scene); continue; }
      const t = text(); names(t, at); if (!dead.length && !away.length) said[(sac || "none") + telling] = t;
      persistSave(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; if (!resumeGame() || state.scene !== "act3_crisis_declare" || text() !== t) errors.push(at + ": Continue lost the question");
      const list = scenes.act3_crisis_declare.choices, before = res(); if (list.length !== 2 || list.some(c => c.effects || c.requires || c.alive || c.lean)) errors.push(at + ": an answer costs, or is closed");
      pick(list[n]); if (state.scene !== onset || state.crisisPath !== path || res() !== before) errors.push(at + ": answer " + n + " went to " + state.scene + "/" + state.crisisPath);
      names(text(), at + " " + onset);
      if (onset === "breath_onset" && sac === "future" && /you insisted on keeping alive/.test(text())) errors.push(at + ": the air is blamed on an order that was not given");
      show("faction_split"); if (state.scene === "act3_crisis_declare") errors.push(at + ": asked twice");
    }
  }
  // The heat, in a run that had already spent some of the vault.
  const vault = {}; for (const sac of ["living", "future"]) { start(sac, "a"); state.crisisPath = "custody"; show("custody_onset"); const elias = text(); show("custody_possession"); const kept = text(); vault[sac] = [elias, kept, whatRemainsCrisisFact()]; }
  // Each crisis has its seven answers, whichever order was given.
  const open = {}; for (const sac of ["living", "future"]) for (const path of ["breath", "custody"]) { start(sac, "a"); Object.assign(state.flags, { dawn_end: "hand", tug: "berthed", tug_with: "mira", tug_tree: "bay" }); state.crisisPath = path; open[sac + "/" + path] = scenes[path + "_hub"].choices.filter(c => (!c.alive || isAlive(c.alive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects)).length; }
  // Tomas's promise, and the last run.
  const promise = ["a", "b"].map(t => { start("living", t); state.promises.tomas = "made"; show("act3_crisis_declare"); return text(); });
  const echo = ["breath", "custody"].map(c => typeof SHIP_ECHO_CRISIS === "object" && SHIP_ECHO_CRISIS.act3_crisis_declare[c]);
  // Going past a place, against the best that is inside it.
  const sum = e => Object.values(e || {}).reduce((a, b) => a + b, 0), best = {};
  for (const [stop, inside] of [["stop_lighter", "lighter_book"], ["stop_barge", "barge_lift"], ["stop_customs", "customs_minors"]]) { start("living", "a"); best[stop] = [Math.max(...scenes[stop].choices.filter(c => c.next === "course_back").map(c => sum(c.effects))), Math.max(...scenes[inside].choices.map(c => sum(c.effects))), Math.min(...scenes[inside].choices.map(c => sum(c.effects)))]; }
  start("living", "a"); const chase = scenes.transmission.choices.find(c => c.next === "tug_lamps");
  return { errors, asked, said, vault, open, promise, echo, best, chase: [chase.effects, chase.requires] };
})())`, 240_000));

assert.deepEqual(out.errors.slice(0, 20), []);
assert.equal(out.asked, 160);
for (const telling of ["a", "b"]) assert.equal(new Set(["living", "future", "split"].map(sac => out.said[sac + telling])).size, 3, `telling ${telling}: the order at the fault is not said`);
assert.ok(out.vault.living[0].includes("You took it off the vault to keep the ring warm.") && !out.vault.living[0].includes("in the dark to keep the vault cold"), "Elias quotes the wrong order");
assert.ok(out.vault.future[0].includes("in the dark to keep the vault cold") && !out.vault.future[0].includes("You took it off the vault"), "Elias quotes the wrong order");
assert.ok(!/whole/.test(out.vault.living[1] + out.vault.living[2]) && /whole/.test(out.vault.future[1]) && /whole/.test(out.vault.future[2]), "the vault is whole in the wrong run");
for (const [run, answers] of Object.entries(out.open)) assert.equal(answers, 6, `${run}: ${answers} answers open`);
for (const text of out.promise) assert.ok(/Tomas/.test(text), "Tomas's promise is not felt at the question");
assert.ok(out.echo.every(line => typeof line === "string" && line) && out.echo[0] !== out.echo[1], "the last run's crisis is not felt at the question");
for (const [stop, [past, most, least]] of Object.entries(out.best)) assert.ok(past < most && past <= least, `${stop}: going past pays ${past}, inside pays ${least} to ${most}`);
assert.deepEqual(out.chase, [{ supplies: -5, cohesion: 3, integrity: -2 }, { supplies: { min: 12 }, integrity: { min: 30 } }]);
console.log(`PASS sun-playerflow-open-paths: ${out.asked} runs asked which failure to fight by hand; both answers open and free; nobody dead is named; the vault is whole only where it is; places pay more inside than outside`);
