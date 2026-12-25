// SUN-PLACES-BACK-01 (L-068) — late in a run, one place that it stopped at comes back: src/scenes-100.js.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every place on the map has something to come back with, for each way it was left that the scene file names;
//   2. it stands once in the quiet after the crises, every answer goes on to the scene it stood in front of, pays what
//      it says, has a free way on, and survives Continue;
//   3. nobody dead or never aboard is named;
//   4. a run that stopped nowhere, or has already had an owed scene from a branch, never sees it;
//   5. whole runs meet it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], seen = {}; let answers = 0;
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const LEFT = { tender: ["signed", "rourke", "cut"], relay: ["given", "opened", "held", "left"], lighter: ["signed", "shared", "emptied"], barge: ["vault", "seed", "plate", "boots"], suite: ["bath", "bar", "night", "stripped"], sail: ["told", "won", "asked", "silent"],
    customs: ["signed", "all", "cargo", "passed"], knock: ["stores", "shut", "open", "left"], hive: ["aboard", "honey", "told"], diner: ["closed", "open", "truth"], probe: ["company", "names", "battery", "stripped"], mirror: ["lit", "hull", "cut"] };
  const FLAG = { diner: "diner_end" };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const start = (o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); state.flags.act1_left = "none"; state.flags.calls_left = "none"; state.flags.matter_two = "none"; kill("rourke", "test"); state.crisisPath = "breath"; state.flags.junctionChoice = "order";
    for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); delete state.flags.matter_two; Object.assign(state.flags, o.flags); };
  const show = id => { document.getElementById("choices").children = []; state.scene = "status"; showScene(id); };
  const broken = t => /undefined|null|\\[object|NaN|=>|\\u2014/.test(t);
  const COMPANY = { all: {}, bare: { dead: ["lena", "elias", "mira", "amara", "sela"], away: LATE }, empty: { away: ["jiro"], stats: { integrity: 9, supplies: 0, cohesion: 0 } } };
  for (const [key, ways] of Object.entries(LEFT)) for (const way of ways) for (const [who, o] of Object.entries(COMPANY)) for (const place of ["aftermath_seal", "offshift_open", "faction_split"]) {
    const at = key + " " + way + " " + who + " at " + place, go = () => { start({ ...o, flags: { course_seen: key, [FLAG[key] || key]: way } }); show(place); };
    if (place === "aftermath_seal" && who === "bare") continue; // it needs Elias
    go(); if (state.scene !== "place_back") { errors.push(at + ": got " + state.scene); continue; }
    const t = text(), gone = CREW.filter(w => !isAlive(w)); if (broken(t)) errors.push(at + ": broken text"); for (const w of gone) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " is there");
    if (scenes.place_back.choices.length !== 2 || !scenes.place_back.choices.some(c => !c.requires && !Object.values(c.effects || {}).some(v => v < 0))) errors.push(at + ": no free way on");
    for (const n of [0, 1]) { go(); const c = scenes.place_back.choices[n], reply = String(c.reply); if (!c.text || broken(c.text) || broken(reply) || reply.length < 40) errors.push(at + ": broken answer " + n); for (const w of gone) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(reply)) errors.push(at + ": " + w + " answers");
      document.getElementById("choices").children = []; makeChoice(c); answers++; (seen[key] ||= {})[state.flags.place_did] = 1; if (state.scene === "place_back" || state.flags.later_next || state.flags.place_back !== key) errors.push(at + ": did not go on, " + state.scene);
      const before = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; if (!resumeGame()) errors.push(at + ": Continue failed"); else if (!before.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed the page");
      show("offshift_open"); if (state.scene === "place_back") errors.push(at + ": comes twice"); }
  }
  const quiet = (name, flags) => { start({ flags }); show("offshift_open"); if (state.scene === "place_back") errors.push("it came to a run " + name); };
  quiet("that stopped nowhere", {}); quiet("with a tug already back", { course_seen: "hive", hive: "aboard", tug_end: "kept" }); quiet("that went past", { course_seen: "hive", hive: "passed" }); quiet("with Dawnbreak already back", { course_seen: "relay", relay: "given", dawn_late: "nine" });
  let met = 0, runs = 0; for (let run = 0; run < 60; run++) { let s = 1977 + run * 7919; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.clear(); resetRunState(); drawEventOrder(); showScene("wake"); runs++;
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { if (state.scene === "place_back") met++;
      const open = scenes[state.scene].choices.filter(c => (!c.alive || isAlive(c.alive)) && (!c.aliveAll || c.aliveAll.every(isAlive)) && (!c.aliveAny || c.aliveAny.some(isAlive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects));
      const kind = open.filter(c => !Object.keys(c.flag || {}).some(k => /^left_/.test(k)) && !/^left_/.test(c.next)); // a player who leaves nobody behind
      if (!open.length) { errors.push("run " + run + " stuck on " + state.scene); break; } const pick = kind.length ? kind : open; document.getElementById("choices").children = []; makeChoice(pick[Math.floor(Math.random() * pick.length)]); } }
  return { errors: [...new Set(errors)].slice(0, 20), answers, seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Object.keys(v).length])), marks: [...COURSE_MARKS].sort(), keys: Object.keys(PLACES_BACK).sort(), met, runs };
})())`, 300_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.keys, out.marks, "every place on the map can come back");
for (const key of out.marks) assert.equal(out.seen[key], 2, `${key}: both answers`);
assert.ok(out.met >= 10, `whole runs meet it: ${out.met} of ${out.runs}`);
console.log(`PASS sun-playerflow-places-back (${out.answers} answers at ${out.keys.length} places, met in ${out.met} of ${out.runs} runs)`);
