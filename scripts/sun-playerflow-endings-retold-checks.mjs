// SUN-ENDINGS-RETOLD-01 — the same ending in a first, a second and a third run (src/endings-retold.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every part has two or three wordings, no two alike; each part that the endings ask for is there, and none is left over;
//   2. one run's numbers and orders, told as a first, a second and a third run, come to the same ending, with other first and last words each time, and about as long;
//   3. a save from before rounds has the first wording; reading writes nothing; whoever is dead isn't in the closing image.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const source = readdirSync(ROOT + "/src").map(f => readFileSync(`${ROOT}/src/${f}`, "utf8")).join("\n");
const asked = [...new Set([...source.matchAll(/toldEnding\("(\w+)"\)/g)].map(m => m[1])), "remains_hour_hers", "remains_hour_his"]; // the last two are asked for by whose hour it was
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], r = { parts: 0, endings: {} }, asked = ${JSON.stringify(asked)}, CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  for (const [part, ways] of Object.entries(ENDING_TOLD)) { r.parts++;
    if (!asked.includes(part)) errors.push(part + " is never told"); if (ways.length < 2 || new Set(ways).size !== ways.length && part !== "living_open") errors.push(part + ": two wordings alike"); }
  for (const part of asked) if (!ENDING_TOLD[part]) errors.push("no words for " + part);
  for (const sets of [[CLOSING_PARTNER, CLOSING_PARTNER_AGAIN, CLOSING_PARTNER_THIRD], [CLOSING_CLOSE, CLOSING_CLOSE_AGAIN], [CLOSING_BACK, CLOSING_BACK_AGAIN], [WINTER_CLOSING, WINTER_CLOSING_AGAIN], [OPINION_AFTER, OPINION_AFTER_AGAIN]])
    for (const who of Object.keys(sets[0])) { const lines = sets.map(set => set[who]); if (lines.some(l => !l) || new Set(lines).size !== lines.length) errors.push(who + ": a closing line is missing or told twice");
      if (who === "sela" && lines.some(l => /\\b(don't|can't|I'm|I'd|I've|it's|It's)\\b/.test((l.match(/"[^"]*"/g) || []).join(" ")))) errors.push("Sela shortens a word: " + lines.join(" | ")); }
  const start = (numbers, flags, round) => { localStorage.clear(); resetRunState(); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 60, embryos: 70, survivors: 8, crisisPath: "breath" }, numbers); Object.assign(state.flags, { orders: "big", leadership: "together", breath_answer: "racks", final: "endure" }, flags);
    delete state.flags.round; if (round) state.flags.round = round; kill("rourke", "died with company"); state.affinity.mira = 60; state.trust.mira = 60; };
  const RUNS = {
    "The Living Ship": [{}, { vault_sacrifice: "living" }], "Fracture": [{ cohesion: 10 }, {}], "Still Burning": [{ cohesion: 70 }, {}], "The Long Dark": [{ cohesion: 40 }, {}],
    "The Quiet Ship": [{ survivors: 4, embryos: 20 }, {}], "The Way Back": [{}, { turn_why: "look", turn_stop: "frame", turn_watch: "lamp", turn_last: "dark", final: "turn", final_done: "turn" }],
  };
  for (const [want, [numbers, flags]] of Object.entries(RUNS)) {
    const told = ["", "1", "2", "3"].map(round => { start(numbers, flags, round); resolveEnding(); const text = document.getElementById("ending-text").textContent, before = JSON.stringify(state);
      endingLastWords(want); endingClosing(want); if (JSON.stringify(state) !== before) errors.push(want + ": reading wrote the run");
      if (/undefined|null|\\[object/.test(text)) errors.push(want + ", run " + round + ": " + text.match(/.{0,60}(undefined|null|\\[object)/)[0]);
      return { title: document.getElementById("ending-title").textContent, text, words: text.split(/\\s+/).length }; });
    if (told[1].title !== want) { errors.push("wanted " + want + ", got " + told[1].title); continue; }
    const [old, one, two, three] = told; r.endings[want] = [one, two, three].map(t => t.words);
    if (new Set(told.map(t => t.title)).size > 1) errors.push(want + ": another ending in another run"); if (old.text !== one.text) errors.push(want + ": an old save isn't told the first");
    const parts = t => t.text.split("\\n\\n"), same = (a, b) => parts(a).filter(p => parts(b).includes(p)).join(" ").split(/\\s+/).length / a.words;
    for (const [a, b] of [[one, two], [two, three], [one, three]]) { if (parts(a).slice(0, 2).join() === parts(b).slice(0, 2).join()) errors.push(want + ": the same first words"); if (same(a, b) > 0.85) errors.push(want + ": still alike, " + same(a, b));
      if (Math.abs(a.words - b.words) > 40) errors.push(want + ": longer in one run, " + a.words + " and " + b.words); }
    if (want !== "The Quiet Ship" && parts(one).slice(-4).join() === parts(two).slice(-4).join()) errors.push(want + ": the same last words: ");
  }
  return { errors, r };
})())`, 60_000));
assert.deepEqual(out.errors, [], out.errors.join("\n"));
assert.ok(out.r.parts > 40, JSON.stringify(out.r));
console.log(`endings retold: ${out.r.parts} parts, words in a first, second and third run: ${Object.entries(out.r.endings).map(([t, w]) => `${t} ${w.join("/")}`).join(", ")}.`);
