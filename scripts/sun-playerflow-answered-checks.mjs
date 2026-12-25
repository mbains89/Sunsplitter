// SUN-ANSWERED-01 — an order that leads where its neighbor leads is answered on the spot, or the next screen reads it.
// Checks that, in the scenes below, every such choice has a reply; that the person who asked is the one who answers a
// "no" or a "not tonight"; and that no two of those answers are the same.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const rows = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const out = [];
  for (const id of ["sun_payoff", "act3_reckoning_pattern", "act3_vault_face", "act2_tether_dock", "act3_reckoning_cut", "boarding_stories", "rourke_stop",
    "bond_mira", "bond_amara", "bond_sela", "bond_lena", "romance_lena_1", "romance_mira_1", "romance_amara_1", "romance_sela_1"]) {
    resetRunState(); state.recovered.tomas = state.recovered.jiro = true;
    const list = scenes[id].choices, choices = typeof list === "function" ? list.call(scenes[id]) : list;
    for (const c of choices) out.push({ id, text: c.text, shared: choices.filter(o => o.next === c.next).length > 1, reply: c.reply || null,
      asked: Object.keys(c.mark || {})[0] || null });
  }
  return out;
})())`));

const said = rows.filter(r => r.reply).map(r => ({ ...r, words: r.reply.map(p => typeof p === "string" ? p : p.text).join(" ") }));
for (const r of rows) if (r.shared) assert.ok(r.reply, `${r.id}: "${r.text}" is answered by nothing`);
for (const r of rows) if (r.asked) assert.ok(r.reply && r.reply.some(p => p.who === r.asked), `${r.id}: ${r.asked} asked, and does not answer "${r.text}"`);
assert.equal(new Set(said.map(r => r.words)).size, said.length, "two orders get the same answer");
for (const r of said) assert.ok(r.words.split(/\s+/).length <= 60, `${r.id}: a long answer to "${r.text}"`);
assert.equal(rows.filter(r => r.asked).length, 10, "every way of saying no, or not tonight");
console.log(`PASS sun-playerflow-answered: ${said.length} answers in 15 scenes; whoever asked answers a no; none is used twice`);
