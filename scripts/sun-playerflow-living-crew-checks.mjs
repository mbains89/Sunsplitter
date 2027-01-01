// SUN-LIVING-CREW-01 (src/living-crew.js): every step says who and why, names only people it lists, and is told once; the two stories meet at the end.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const source = readFileSync(new URL("../src/living-crew.js", import.meta.url), "utf8");
const names = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const run = (turn, dead = [], key = "a") => new Function("shipTurn", "isAlive", "shipRunKey", "escapeHtml", `${source}; return { LIVING_PAIRS, livingPair, livingSteps, livingCrewHtml };`)(() => turn, who => !dead.includes(who), () => key, text => text);
const { LIVING_PAIRS } = run(0), told = new Set(), seen = {};
for (const [pair, steps] of Object.entries(LIVING_PAIRS)) {
  const all = new Set(steps.flatMap(([who]) => who));
  for (const [who, room, what, why] of steps) {
    assert(who.length && room && what.length <= 90 && why.length <= 110, `${pair}: a step is missing something, or too long: ${what}`);
    for (const [key, name] of Object.entries(names)) assert(!`${what} ${why}`.includes(name) || all.has(key), `${pair} names ${name}, who isn't checked for`);
    assert(who.some(key => what.includes(names[key])) || what.startsWith("The garden pump"), `${pair}: who did it? ${what}`);
    assert(!told.has(what), `told twice: ${what}`); told.add(what);
  }
  assert.equal(new Set(steps.at(-1)[0]).size, all.size, `${pair}: the two stories don't meet in the last step`);
  for (const who of all) seen[who] = (seen[who] || 0) + 1;
}
for (const who of Object.keys(names)) {
  assert(seen[who] >= 2, `${who} is in fewer than two pairs`);
  for (let n = 0; n < 12; n++) { const at = run(1, [who], String.fromCharCode(97 + n)); assert(!at.livingCrewHtml().includes(names[who]), `${who} is dead, and is named`); }
}
assert.equal(run(99).livingCrewHtml(), ""); assert.equal(run(0, Object.keys(names)).livingCrewHtml(), "");
console.log(`PASS sun-playerflow-living-crew (${Object.keys(LIVING_PAIRS).length} pairs, ${told.size} steps)`);
