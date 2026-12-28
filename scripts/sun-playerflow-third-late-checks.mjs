#!/usr/bin/env node
// SUN-THIRD-RUN-05: the late scenes that every third run comes to have a third set of words (THIRD_LATE, src/third-telling.js).
//   1. in a third run each of them shares next to nothing with the first two, whoever is alive;
//   2. it's no longer than they are, give or take a line, so that runs don't grow;
//   3. nobody dead speaks, nothing is left blank, and the choices and the picture are the ones that were there before.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const rows = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const value = x => typeof x === "function" ? x() : x, rows = [];
  const ALL = Object.keys(crew).filter(who => who !== "rourke");
  const casts = [[], ["elias"], ["mira"], ["jiro"], ["amara", "sela"], ["jiro", "tomas", "vess"], ALL.filter(who => who !== "elias"), ALL.filter(who => who !== "lena"), ALL];
  const need = { coat_measure: ["elias"], coat_done: ["elias"], list_string: ["sela"], observation_nightshift: ["jiro"], refuse_ring: ["mira", "elias"] }, many = ["aboard_alarm", "aboard_birthday", "left_sign", "last_warm"];
  const ways = { reply_ready: [{}, { tug: "berthed" }], coat_measure: [{}, { before: "coat" }], coat_done: ["rain", "supper", "first", "no"].map(coat => ({ coat })),
    ship_did: ["all", "small", "ask"].map(leave_to => ({ leave_to, final: "endure", last_order: "stars" })), order_out: ["hold", "endure"].map(final => ({ final })), last_warm: ["endure", "hold"].map(final => ({ final })) };
  for (const id of ["list_string", "coat_measure", "coat_done", "reply_ready", "ship_did", "observation_nightshift", "farewell", "order_out", "last_warm", "left_sign", "refuse_ring", "aboard_alarm", "aboard_birthday", "left_tomas"])
    for (const dead of casts) {
      if ((need[id] || []).some(who => dead.includes(who)) || many.includes(id) && dead.length > 3 || id === "left_tomas" && !dead.includes("tomas") && dead.length > 3) continue;
      for (const way of ways[id] || [{}]) {
        const told = [["2", "a"], ["1", "b"], ["3", "b"], ["3", "a"]].map(([round, telling]) => {
          cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test");
          for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
          for (const who of dead) kill(who, "test");
          Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60, crisisPath: "breath", scene: id });
          Object.assign(state.flags, { act1_left: "none", calls_left: "none", vault_sacrifice: "split", round, telling, lives_next: "x" }, way);
          return { text: String(value(scenes[id].text)), choices: value(scenes[id].choices).map(c => c.text), image: scenes[id].image };
        });
        rows.push({ id, dead, way, told });
      }
    }
  return rows;
})())`, 120_000));

const sentences = text => text.split(/\n+|(?<=[.?!]["”]?)\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length > 5);
const words = text => text.split(/\s+/).length;
// What each scene says the same way on purpose: the crew's own lines, and the ship's one long answer.
const SHARED = { coat_measure: /^"It was cut for|what he wants|where he's going in it/, coat_done: /^(The third one down was|Two of them were|Some of them came|You can tell which|The thread's been)|says Elias/, reply_ready: /^[^a-z]+$/ };
// Where the crew's own lines stand between the new ones, less than this much of it may be theirs.
const PARTLY = { ship_did: .35, order_out: .75, aboard_alarm: .5, aboard_birthday: .6, farewell: .75, left_sign: .7, last_warm: .5 };
const seen = new Set(), parts = {};
for (const { id, dead, way, told: [first, second, third, other] } of rows) {
  const at = `${id} without ${dead} ${JSON.stringify(way)}`; seen.add(id);
  assert.equal(third.text, other.text, `${at}: a third run has one telling, whichever the last one was`);
  assert.ok(!/undefined|null|\[object|NaN|\$\{/.test(third.text), `${at}: ${third.text}`);
  assert.deepEqual(third.choices, second.choices, `${at}: the choices`); assert.deepEqual(first.choices, second.choices, `${at}: the choices`);
  assert.ok([first.image, second.image].includes(third.image), `${at}: the picture`);
  const old = new Set([first, second].flatMap(t => sentences(t.text))), same = sentences(third.text).filter(s => old.has(s));
  if (PARTLY[id]) { const part = words(same.join(" ")) / words(third.text); parts[id] = Math.max(parts[id] || 0, part); assert.ok(part <= PARTLY[id], `${at}: ${Math.round(part * 100)}% is from the first two`); }
  else assert.deepEqual(same.filter(s => !(SHARED[id] && SHARED[id].test(s))), [], `${at}: words from the first two`);
  const longest = Math.max(words(first.text), words(second.text));
  assert.ok(words(third.text) <= longest + 25, `${at}: ${words(third.text)} words, and the others have ${words(first.text)} and ${words(second.text)}`);
  assert.notEqual(third.text.slice(0, 60), first.text.slice(0, 60), at); assert.notEqual(third.text.slice(0, 60), second.text.slice(0, 60), at);
  for (const who of dead) { const name = who[0].toUpperCase() + who.slice(1); assert.ok(!new RegExp(`says ${name}\\b`).test(third.text), `${at}: ${name} speaks`); }
}
assert.equal(seen.size, 14);
const mean = i => Math.round(rows.reduce((n, r) => n + words(r.told[i].text), 0) / rows.length);
console.log(`SUN-THIRD-RUN-05 PASS — ${seen.size} late scenes, ${rows.length} ways: ${mean(2)} words each in a third run, ${mean(1)} and ${mean(0)} in the first two.`);
