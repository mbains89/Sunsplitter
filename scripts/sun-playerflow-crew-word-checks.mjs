// SUN-A-WORD-WITH-01 — the questions for anybody aboard, on the crew sheet (src/crew-word.js). Drives the real scripts
// through simulate.loadGame. Checks that:
//   1. nobody answers before the first order, when they're dead, or when they haven't come aboard, or have only just come;
//   2. whoever is there always has an answer, every written answer can be got, and each question has at least three;
//   3. an answer names nobody who is dead or not aboard, unless it is the answer about losing them;
//   4. Sela never shortens a word, Lena doesn't speak of her months before you know, and nobody else goes by the wrong name;
//   5. asking writes nothing to the run.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = new Set(), got = new Set(), rnd = seededRandom(20261225), one = list => list[Math.floor(rnd() * list.length)];
  const WHO = Object.keys(CREW_WORDS), LATE = ["tomas", "jiro", "vess"], ASK = Object.keys(CREW_QUESTIONS);
  const words = WHO.flatMap(who => ASK.flatMap(q => CREW_WORDS[who][q].map(([, t]) => t))).concat(WHO.flatMap(who => CREW_MOODS[who].map(([, t]) => t)), WHO.flatMap(who => [...new Set(Object.values(OWN_MOODS[who]))]));
  if (new Set(words).size !== words.length) errors.add("an answer is written twice");
  for (const who of WHO) for (const q of ASK) { const rows = CREW_WORDS[who][q]; if (rows.length < 3) errors.add(who + " " + q + ": only " + rows.length); if (rows.at(-1)[0] || rows.slice(0, -1).some(([when]) => !when)) errors.add(who + " " + q + ": the last row, and only that, has no condition"); }
  const about = { lena: ["elias"], elias: ["mira", "lena"], mira: ["elias"], amara: ["sela"], sela: ["amara"] };
  for (let i = 0; i < 30000; i++) {
    resetRunState(); kill("rourke", "test"); const f = state.flags;
    if (rnd() < 0.95) f.priority = one(["repairs", "ration", "planet"]);
    const stage = Math.floor(rnd() * 4), often = rnd() < 0.5;
    backlogReset(); const trail = rnd() < 0.3; if (trail) runBacklog.entries = [{ s: one(["vess_boarding", "act2_tether_dock", "act3_reckoning_cut", "romance_lena_1", "act3_lethal_mira_end", "breath_after", "aftermath"]) }];
    if (stage) { if (stage > 1 || rnd() < 0.7) f.signal = "study"; f.crisis = one(["vent", "cut", "self"]); if (f.crisis === "vent") for (const w of ["amara", "sela"]) if (rnd() < 0.7) kill(w, "vented"); if (rnd() < 0.8) state.dying.lena = "x"; f.leadership = one(["together", "hard", "watch"]); f.stores = one(["seize", "ignore", "vote"]); f.stores_who = one(["lena-sela", "amara-sela", "elias-lena"]); if (f.crisis === "cut") f.ring = one(["sela", "amara", "both"]); f.power = one(["burn", "cut"]); }
    if (stage > 1) { f.vault_sacrifice = one(["living", "future", "split"]); for (const w of LATE) if (rnd() < 0.7) state.recovered[w] = true; f.manifest = one(["read", "declined"]); if (rnd() < 0.4) f[one(["manifest_exposed", "manifest_lie"])] = true; if (rnd() < 0.3) f.list_told = one(["all", "hers", "kept"]); if (rnd() < 0.3) f.trays_dead = true; if (rnd() < 0.3) f.burn_unverified = true; if (rnd() < 0.5) f.planet = "committed"; if (rnd() < 0.4) f.lamp = one(["left", "apart", "told"]); }
    if (stage > 1 && rnd() < 0.5) delete state.dying.lena;
    if (stage > 1 && rnd() < 0.4) for (const w of WHO) f["had_" + w] = one(Object.keys(OWN_MOODS[w])); // SUN-OWN-STORY-01
    if (stage > 2) { state.crisisPath = one(["breath", "custody"]); if (rnd() < 0.5) f[state.crisisPath + "_answer"] = "x"; }
    for (const w of WHO) { if (isAlive(w) && rnd() < (often ? 0.4 : 0.05)) kill(w, "test"); state.trust[w] = one([10, 40, 90]); if (rnd() < 0.15) state.romance[w] = true; if (rnd() < 0.1) state.promises[w] = "broken"; }
    state.supplies = one([5, 60]); state.integrity = one([10, 60]); state.cohesion = one([10, 50, 90]);
    const before = JSON.stringify(state);
    for (const who of WHO) { const mood = crewMood(who); if (!!mood !== wordsOpen(who)) errors.add(who + ": a mood with nobody to have it, or none"); got.add(mood); }
    for (const who of WHO) for (const q of ASK) {
      const t = crewWord(who, q), at = who + " " + q;
      const boarding = trail && { tomas: "act2_tether_dock", jiro: "act3_reckoning_cut", vess: "vess_boarding" }[who] === runBacklog.entries[0].s;
      if (boarding ? t : trail && !t && isAlive(who) && f.priority) errors.add(at + ": asked while coming aboard, or shut for no reason");
      if (boarding || !f.priority || !isAlive(who)) { if (t || wordsOpen(who)) errors.add(at + ": answers when nobody could ask"); continue; }
      if (!t) { errors.add(at + ": no answer"); continue; }
      got.add(t);
      for (const other of [...WHO, "rourke"]) if (other !== who && !isAlive(other) && t.includes(crew[other].first) && !(about[who] || []).includes(other)) errors.add(at + ": names " + other + ": " + t);
      if (!state.dying.lena && !f.vault_sacrifice && who === "lena" && /chart|Dying|months/.test(t)) errors.add(at + ": too early: " + t);
      if (!t.includes(crew[who].first)) errors.add(at + ": doesn't say who is speaking: " + t);
    }
    if (JSON.stringify(state) !== before) errors.add("asking wrote to the run");
  }
  for (const q of ASK) for (const [, t] of CREW_WORDS.sela[q]) for (const said of t.match(/"[^"]*"/g)) if (/[a-z]'(t|s|re|ve|ll|d|m)\\b/i.test(said)) errors.add("Sela shortens a word: " + said);
  for (const t of words) if (/undefined|null|\\u2014/.test(t)) errors.add("broken text: " + t);
  return { errors: [...errors].slice(0, 30), never: words.filter(t => !got.has(t)), count: words.length };
})())`, 110_000));
assert.deepEqual(out.errors, []);
assert.deepEqual(out.never, [], "an answer that nobody can get");
console.log(`PASS sun-playerflow-crew-word: ${out.count} answers, every one can be got`);
