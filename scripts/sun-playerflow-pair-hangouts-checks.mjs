#!/usr/bin/env node
// SUN-PAIR-HANGOUTS-01 (src/hangouts-pairs.js): two of the crew at once in free time. Drives the real scripts.
//   A. eight of them, two for each of the eight; each is short, three answers that pay both, and a line for each answer by one of the two;
//   B. offered from the second visit on, on both pages, one at a time and another after each visit, one a run for each person; not with the dead, the wary or after a broken promise;
//   C. it leaves if one of the two has died; the line comes back once, and not without both; a save takes the flags.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const bad = JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = [], say = (ok, what) => { if (!ok) bad.push(what); }, words = s => s.trim().split(/\\s+/).length;
  const start = (flags = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 70, cohesion: 60, supplies: 60, embryos: 70, scene: "act3_spine_next" });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state.flags, { orders: "big", act1_left: "none", round: "1", vault_sacrifice: "split", visits: "quiet_sela" }, flags); for (const who of LIVING_CREW_KEYS) state.trust[who] = 60; };
  const ids = () => pairDoors().map(c => c.next);
  // A.
  start(); const turns = PAIR_IDS.flatMap(id => PAIR_SCENES[id].who); say(PAIR_IDS.length === 8 && LIVING_CREW_KEYS.every(who => turns.filter(one => one === who).length === 2), "A: turns " + turns);
  for (const id of PAIR_IDS) { const { who, scene, answers, back, doing } = PAIR_SCENES[id], names = who.map(crewFirstName), list = scenes[id].choices, word = "said_" + pairWord(id); say(id === [pairWord(id), ...who].join("_") && doing.length === 2, "A: " + id);
    say(words(scene) <= 110 && scene.split("\\n\\n").length <= 7, "A: " + id + ": " + words(scene) + " words"); say(list.length === 3 && answers.length === 3 && Object.keys(back).length === 3, "A: " + id + ": three answers");
    list.forEach((c, at) => { say(c.next === "lives_back" && c.remember && who.every(one => c.trust[one] > 0 && c.affinity[one] > 0), "A: " + id + " pays both"); say(back[c.flag[word]], "A: " + id + "." + c.flag[word]); });
    for (const text of [scene, ...answers.map(a => a[1]), ...Object.values(back)]) for (const p of text.split("\\n\\n")) { const speaker = p.match(/^(\\w+): /); say(words(p) <= 41 && !/\\u2014/.test(p), "A: " + id + ": " + p); if (speaker) say(names.includes(speaker[1]), "A: " + id + ": who speaks in " + p);
      if (speaker && speaker[1] === "Sela") say(!/\\w'(t|s|m|d|ll|re|ve)\\b/.test(p.replace(/'\\w+\\.?'/g, "")), "A: Sela shortens a word: " + p); }
    for (const line of Object.values(back)) say(names.some(name => line.startsWith(name + ": ")) && hangQuoted(line).includes(" says "), "A: " + line); }
  // B.
  start({ visits: "" }); delete state.flags.visits; say(!ids().length, "B: a first visit"); const two = ["quiet_sela", "quiet_sela-quiet_mira"].flatMap(visits => { start({ visits }); return ids(); }); say(two.length === 2 && two[0] !== two[1], "B: " + two);
  say(pairDoors().every(c => freeDoWho(c).length === 2 && freeDoName(c)), "B: on both pages"); for (const id of PAIR_IDS) { start({ hangouts: id }); say(ids().length === 1, "B: none after " + id); say(ids().every(next => !PAIR_SCENES[next].who.some(who => PAIR_SCENES[id].who.includes(who))), "B: twice after " + id); }
  for (const id of PAIR_IDS) for (const who of PAIR_SCENES[id].who) for (const [what, how] of [["dead", () => kill(who, "test")], ["wary", () => { state.trust[who] = 0; }], ["a promise", () => { state.promises[who] = "broken"; }]]) { start(); how(); say(!ids().some(next => PAIR_SCENES[next].who.includes(who)), "B: " + id + ", " + what); }
  start({ visits_was: two.join("-") }); say(ids().every(id => !two.includes(id)), "B: what you've had waits");
  // C.
  for (const id of PAIR_IDS) { const word = pairWord(id); for (const value of Object.keys(PAIR_SCENES[id].back)) { start({ ["said_" + word]: value }); const c = scenes[id].choices.find(c => c.flag["said_" + word] === value); say(c && smallLine(word) && smallDue(word, "act3_spine_next"), "C: " + id + "." + value); say(validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState()))), "C: the save, " + id + "." + value);
      kill(PAIR_SCENES[id].who[1], "test"); say(!smallLine(word) && scenes[id].onEnter() === "lives_back", "C: " + id + " with one of them dead"); } }
  return bad; })())`));
assert.deepEqual(bad, []);
console.log("PASS pair hangouts: eight things to do with two of the crew, two for each of the eight; offered, paid and remembered with both of them living and on terms.");
