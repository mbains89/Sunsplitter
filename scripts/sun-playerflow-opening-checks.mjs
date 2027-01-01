// SUN-OPENING-01 — the opening tells its setup once, and the first two orders come back.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. no intro slide repeats a sentence of the title prologue, and the three short ones show no crew face;
//   2. the orders about Lena's authority and Elias's powers change the roll call, the food stores and
//      Lena's own chart, each way, and a run without the flag reads as before;
//   3. nobody dead is given one of the new lines, and reading them writes nothing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
const prologue = [1, 2, 3].map(n => html.match(new RegExp(`id="intro-line-${n}">([\\s\\S]*?)</p>`))[1].replace(/<[^>]+>/g, "")).join(" ");
const slides = JSON.parse(rt.evaluate("JSON.stringify(INTRO_SLIDE_TEXT)"));
assert.equal(slides.length, 3, "three slides");
for (const sentence of slides.join(" ").split(/(?<=\.)\s+/)) assert.ok(!prologue.includes(sentence), `slide repeats the prologue: ${sentence}`);
assert.equal(rt.evaluate("INTRO_SLIDE_ART.some(src => (PLATE_FACES[src] || []).length > 0)"), false, "an intro slide shows a crew face");

const read = (scene, flags, dead = []) => {
  const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
    resetRunState();
    Object.assign(state.flags, ${JSON.stringify(flags)});
    state.dying = { lena: "test" };
    for (const who of ${JSON.stringify(dead)}) kill(who, "test");
    const before = JSON.stringify(state), text = scenes[${JSON.stringify(scene)}].text;
    return { text, clean: JSON.stringify(state) === before };
  })())`));
  assert.ok(out.clean, `${scene}: reading it wrote state`);
  return out.text;
};

const LINES = [
  { scene: "status", who: "elias", flag: "elias_power", high: "Everybody's hours are on it", limited: "I'm waiting to be asked for one" },
  { scene: "status", who: "lena", flag: "lena_authority", true: "I've signed it by myself", false: "There's a line on it for you, and it's empty" },
  { scene: "private_stores", who: "elias", flag: "elias_power", high: "You gave me security", limited: "You said to ask you first" },
  { scene: "act3_lethal_lena_clock", who: "lena", flag: "lena_authority", true: "I'll sign for it. You said that I'd never have to ask", false: "You wanted your name on anything big" }
];
for (const { scene, who, flag, ...lines } of LINES) {
  const all = Object.values(lines);
  for (const [value, line] of Object.entries(lines)) {
    const flags = { [flag]: value === "true" ? true : value === "false" ? false : value };
    const text = read(scene, flags);
    assert.deepEqual(all.filter(l => text.includes(l)), [line], `${scene} ${flag}=${value}`);
    const without = read(scene, flags, [who]);
    assert.ok(!all.some(l => without.includes(l)), `${scene} ${flag}=${value}: a line for dead ${who}`);
  }
  assert.ok(!all.some(l => read(scene, {}).includes(l)), `${scene}: a line without ${flag}`);
}
console.log(`PASS sun-playerflow-opening (slides new and faceless, ${LINES.length} callbacks each way)`);
