// SUN-SECOND-RUN-01 — scenes every run passes through read differently for different earlier orders.
// Drives the real scripts through simulate.loadGame. For each scene and each order it reads, checks that:
//   1. every value of the flag gives its own text, and a run without the flag still has text;
//   2. the text never prints "undefined" or an object, and reading it writes no state;
//   3. nobody dead is named by a line that needs them there.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const ROURKE = ["stayed", "stopped", "tried", "ignored"], RULE = ["together", "hard", "watch"], GRID = ["living", "future"];
const HYDRO = ["full", "minimal", "rebuild"], POWER = ["cut", "burn", "risk"], RING = ["vent", "cut", "self"], SIGNAL = ["chase", "ignore", "study"];
const READS = [
  ["intro_lena", "rourke", ROURKE], ["intro_elias", "rourke", ["stayed", "stopped", "tried"]],
  ["vault_reveal", "rourke", ["stayed", "stopped", "tried"]], ["vault_reveal", "elias_power", ["high", "limited"]], ["vault_reveal", "lena_authority", [true, false]],
  ["status", "vault_priority", GRID],
  ["crew_walk", "priority", ["repairs", "ration", "planet"]], ["crew_walk", "hydro", HYDRO], ["crew_walk", "vault_priority", GRID],
  ["private_stores", "leadership", RULE], ["private_stores", "priority", ["ration", "planet"], { planet: "committed" }],
  ["coolant_trade", "power", POWER], ["coolant_trade", "lena_authority", [true, false]],
  ["seal_or_food", "hydro", HYDRO], ["seal_or_food", "stores", ["seize", "ignore", "vote"]],
  ["time_pass", "leadership", RULE], ["crisis", "coolant", ["loop", "medical", "split"]], ["crisis", "elias_power", ["high", "limited"]],
  ["aftermath", "lena_authority", [true, false]],
  ["past_leak", "leadership", ["together", "watch"]], ["past_leak", "crisis", RING], ["past_leak", "elias_power", ["high", "limited"]],
  ["transmission", "power", ["burn", "risk"]], ["transmission", "planet", ["committed", "deferred"]],
  ["vault_voice", "vault_priority", GRID], ["arc_fork", "leadership", RULE],
  ["vault_sacrifice", "crisis", RING], ["vault_sacrifice", "hydro", ["minimal", "rebuild"], {}, ["elias", "lena"]], /* two people speak here, and Amara only when those two are gone */ ["vault_sacrifice", "power", POWER],
  ["intimacy_window", "vault_sacrifice", GRID],
  ["act2_tether_sighting", "vault_sacrifice", GRID], ["act2_tether_sighting", "signal", ["chase", "ignore"]], ["act2_tether_sighting", "hydro", ["full", "minimal"], {}, ["jiro", "lena"]],
  ["act2_tether_manifest", "vault_sacrifice", GRID],
  ["act3_reckoning_pattern", "signal", SIGNAL], ["act3_reckoning_heading", "planet", ["committed", "deferred"]],
  ["act3_reckoning_briefing", "planet", ["committed", "deferred"]], ["act3_vault_face", "vault_sacrifice", GRID], ["hold_bolts", "vault_sacrifice", GRID],
  ["vess_signal", "signal", SIGNAL], ["vess_boarding", "vault_sacrifice", GRID], ["act3_lethal_mira_board", "power", ["burn", "risk"]],
  ["arc_living_2", "power", ["cut", "burn"], { telling: "a" }], ["arc_living_2", "power", ["cut", "burn"], { telling: "b" }]
];
const read = (scene, flags, dead = []) => {
  const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
    resetRunState();
    if (${/^(act2|act3|hold|vess)_/.test(scene)}) for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, ${JSON.stringify(flags)});
    state.dying = { lena: "test" };
    for (const who of ${JSON.stringify(dead)}) kill(who, "test");
    const before = JSON.stringify(state), t = scenes[${JSON.stringify(scene)}].text;
    const text = typeof t === "function" ? t() : t;
    return { text, clean: JSON.stringify(state) === before };
  })())`));
  assert.ok(out.clean, `${scene}: reading it wrote state`);
  assert.ok(out.text.trim() && !/undefined|\[object|\bnull\b/.test(out.text), `${scene} ${JSON.stringify(flags)}: broken text`);
  return out.text;
};
for (const [scene, flag, values, also = {}, dead = []] of READS) {
  const texts = values.map(value => read(scene, { ...also, [flag]: value }, dead));
  assert.equal(new Set(texts).size, values.length, `${scene}: two values of ${flag} read the same`);
  read(scene, {});
}

const NAMED = [
  ["coolant_trade", { power: "cut", lena_authority: true }, "lena", "without question"],
  ["seal_or_food", { hydro: "full" }, "amara", "love"],
  // SUN-EARLY-ALARMS-01: each early emergency puts somebody at stake, and only while they live
  ["power_crisis", {}, "sela", "her eyes shut"],
  ["coolant_trade", {}, "mira", "relevant to the pump"], ["coolant_trade", {}, "lena", "under the skin"],
  ["seal_or_food", { telling: "a" }, "elias", "a blanket on the deck"], ["seal_or_food", { telling: "a" }, "sela", "Sela has two"],
  ["seal_or_food", { telling: "b" }, "amara", "sleeps up against the Deck 4 door"], ["seal_or_food", { telling: "b" }, "elias", "I see all the plates"],
  ["hydroponics", {}, "amara", "I won't choose"],
  ["crisis", { lena_authority: false }, "lena", "in writing"],
  ["act2_tether_sighting", { signal: "chase" }, "elias", "never gave a name"],
  ["act2_tether_manifest", { vault_sacrifice: "future" }, "lena", "Your doctor"],
  ["act3_reckoning_cut", {}, "sela", "nineteen fingers"]
];
for (const [scene, flags, who, line] of NAMED) {
  assert.ok(read(scene, flags).includes(line), `${scene}: lost "${line}"`);
  assert.ok(!read(scene, flags, [who]).includes(line), `${scene}: "${line}" with ${who} dead`);
}
// The voice names the lower ring's dead only when the lower ring was vented.
assert.ok(read("vault_voice", { crisis: "vent" }, ["amara", "sela"]).includes("Marcus Rourke, Amara Vale and Sela"));
assert.ok(!read("vault_voice", { crisis: "cut" }).includes("Amara Vale"));
console.log(`PASS sun-playerflow-second-run (${READS.length} earlier orders read back, ${NAMED.length} living-only lines)`);
