// SUN-GRIPPING-ALARMS-01 — the early emergencies are about somebody. Drives the real scripts through simulate.loadGame. Checks, in
// all three tellings, that:
//   1. the lower ring says why both of them were down there, that somebody is knocking, and which early order made it worse;
//   2. the vault order is heard from both ends: Elias at the vault, Lena in the berths; and nobody dead is at either;
//   3. the night without heat is Sela's, the locked doors are Amara's, and the hidden food is Elias's to walk past;
//   4. no reply to those names somebody who is dead.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "amara", "sela"];
  const read = (id, telling, flags = {}, dead = []) => {
    resetRunState(); kill("rourke", "test"); for (const who of dead) kill(who, "test");
    Object.assign(state.flags, { telling: telling === "c" ? "b" : telling, act1_left: "none" }, telling === "c" ? { round: "3" } : {}, flags);
    const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text;
  };
  const r = { ring: {}, vault: {}, named: [], cold: read("event_cold", "b"), doors: read("event_course", "b"), food: read("private_stores", "b", { stores_who: "lena-mira" }) };
  for (const t of ["a", "b", "c"]) {
    r.ring[t] = { plain: read("crisis", t), sung: read("crisis", t, { hum: "kept" }), dark: read("crisis", t, { power: "cut" }), both: read("crisis", t, { hum: "kept", power: "cut" }), tank: read("crisis", t, { hum: "kept", power: "cut", coolant: "loop" }), tankOnly: read("crisis", t, { coolant: "loop" }) };
    r.vault[t] = read("vault_sacrifice", t);
    for (const crisis of ["cut", "self", "vent"]) for (const dead of [["amara", "sela"], ["amara"], ["lena"], ["elias"], ["mira"]]) {
      const said = read("vault_sacrifice", t, { crisis }, dead);
      for (const who of dead) if (said.includes(crew[who].first)) r.named.push("vault_sacrifice " + t + " " + who);
      if (dead.length < 2 && /the two that you/i.test(said) && dead[0] === "amara") r.named.push("vault_sacrifice counts two and there is one, " + t);
    }
  }
  for (const id of ["event_cold", "event_course", "course_test", "cold_night", "private_stores"]) for (const who of ALL) {
    const text = read(id, "b", {}, [who]); if (text.includes(crew[who].first)) r.named.push(id + " " + who);
    for (const c of scenes[id].choices) for (const line of [c.reply || []].flat()) if ((!line.who || isAlive(line.who)) && String(line.text || line).includes(crew[who].first)) r.named.push(id + ", a reply, " + who);
  }
  return r;
})())`));

assert.deepEqual(out.named, []);
for (const [t, ring] of Object.entries(out.ring)) {
  assert.match(ring.plain, /knock/, `${t}: nobody knocks`);
  assert.match(ring.plain, /Sela had /, `${t}: nobody says why Sela was down there`);
  assert.ok(ring.sung !== ring.plain && ring.dark !== ring.plain && ring.sung !== ring.dark, `${t}: an early order is not remembered`);
  assert.equal(ring.both, ring.sung, `${t}: one reason at a time`);
  assert.equal(ring.tank, ring.tankOnly, `${t}: the coolant has said it already`);
}
for (const [t, text] of Object.entries(out.vault)) {
  assert.match(text, /Elias/, t); assert.match(text, /(berths|down here)/, t); assert.match(text, /Lena/, t);
}
assert.match(out.cold, /I have stopped being cold/);
assert.match(out.doors, /Her coat is on the hook/);
assert.match(out.food, /I'm hungry then/);
console.log("PASS sun-playerflow-gripping-alarms: the ring, the vault order, the cold, the doors and the food, in every telling");
