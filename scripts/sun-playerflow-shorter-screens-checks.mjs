// SUN-SHORTER-SCREENS-01. Twelve scripted first runs, up to the order at the vault, count the words on every screen (the
// answer to the last order included, the drawing of the ship left out). Checks that:
//   1. the screens that every run goes through stay short, on the median;
//   2. a first run has fewer than nine screens over 200 words (it was twelve);
//   3. every line that SPARE_PARAGRAPHS may leave out is still a line in some scene, so that a rewrite can't quietly turn the
//      limit off.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), RUNS = 12;
const rt = createStressRuntime(root);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const real = Math.random, rows = [];
  for (let seed = 1; seed <= ${RUNS}; seed++) {
    let v = seed * 7927 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = "";
    Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic();
    const run = [];
    for (let i = 0; i < 300 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const open = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      const words = document.getElementById("story").innerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g, "").replace(/<[^>]+>/g, " ").split(/\\s+/).filter(Boolean).length;
      run.push([state.scene, words]);
      if (!open.length || state.scene === "vault_sacrifice") break;
      open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic();
    }
    rows.push({ telling: state.flags.telling, run });
  }
  Math.random = real;
  return { rows, spare: SPARE_PARAGRAPHS };
})())`, 120000));

const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const seen = {};
for (const { telling, run } of out.rows) {
  assert.equal(telling, "b", "a first run is told the plainer way");
  assert.equal(run.at(-1)[0], "vault_sacrifice", "every scripted run gets as far as the vault");
  for (const [id, words] of run) (seen[id] ||= []).push(words);
}
const MOST = { vault_reveal: 215, status: 220, crew_walk: 220, time_pass: 235, vault_voice: 215, vault_sacrifice: 230, past_leak: 220, aftermath: 270 };
for (const [id, most] of Object.entries(MOST)) assert.ok(median(seen[id]) <= most, `${id}: ${median(seen[id])} words on a first run, and the most is ${most}`);
const long = out.rows.map(({ run }) => run.filter(([, words]) => words > 200).length), mean = long.reduce((a, b) => a + b, 0) / RUNS;
assert.ok(mean < 9, `${mean.toFixed(1)} screens over 200 words in a first run`);

const src = readdirSync(resolve(root, "src")).filter(f => f.endsWith(".js")).map(f => {
  const text = readFileSync(resolve(root, "src", f), "utf8");
  return f === "engine.js" ? text.replace(/const SPARE_PARAGRAPHS = \{[\s\S]*?\n\};/, "") : text;
}).join("\n");
for (const [id, [, lines]] of Object.entries(out.spare)) for (const line of lines) assert.ok(src.includes(line), `${id}: no scene says "${line}" any more`);

console.log(`PASS sun-playerflow-shorter-screens: ${RUNS} first runs, ${mean.toFixed(1)} screens over 200 words each before the vault order; ${Object.keys(MOST).map(id => `${id} ${median(seen[id])}`).join(", ")}`);
