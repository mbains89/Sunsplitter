// SUN-NEW-PLAYER-01 — what five new players tripped over.
//   A. what is said before the last order is true: an order to set the course reaches the planet when somebody says the
//      ship can be landed, and never when they say that it can't; so does going hungry, which is offered only then;
//   B. whoever says it is alive and aboard, and both briefings name the ten from the stores;
//   C. Lena and Mira speak of the airlock when it was opened, and never otherwise; a partner is named only when she is alive.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const wrong = [], tally = { open: 0, blocked: 0, hungry: 0 };
  const read = id => { const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text; };
  const board = document.getElementById("choices");
  const go = id => { board.children = []; showScene(id); };
  const click = text => {
    const b = gameplayChoiceButtons().find(x => x.innerHTML.includes(text));
    if (!b || b.disabled) return false;
    board.children = []; b.onclick(); return true;
  };
  const fits = [["crisis", ["cut", "vent"]], ["vault", ["split", "living", "future"]], ["leadership", ["together", "hard"]], ["memory", ["proper_seal", "jury_rig"]],
    ["pilot", ["jiro", "mira", "rough", "nobody"]], ["survivors", [9, 5]], ["embryos", [80, 50]], ["integrity", [80, 45, 37]], ["cohesion", [90, 64, 52, 30]], ["supplies", [40, 11, 6, 0]]];
  const start = f => {
    localStorage.clear(); resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { crisis: f.crisis, vault_sacrifice: f.vault, leadership: f.leadership, ship_memory: f.memory });
    state.trust.jiro = f.pilot === "jiro" ? 60 : 10; state.trust.mira = f.pilot === "mira" ? 60 : 10;
    if (f.pilot === "nobody") { kill("jiro", "a check"); kill("mira", "a check"); }
    for (const k of ["survivors", "embryos", "integrity", "cohesion", "supplies"]) state[k] = f[k];
  };
  const land = (f, text) => { start(f); go("final_choice"); if (!click(text)) return null; if (state.scene === "patch_fails") click("Hold course anyway."); return state.scene === "landfall_window"; };
  let v = 7; const pick = list => { v = (v * 48271) % 2147483647; return list[v % list.length]; };
  for (let i = 0; i < 1500; i++) {
    const f = {}; for (const [k, list] of fits) f[k] = pick(i % 2 ? list.slice(0, Math.max(1, list.length - 1)) : list);
    start(f); go("final_choice");
    const text = read("final_choice"), blocked = text.includes("not a landing"), hungry = scenes.final_choice.choices.some(c => /hungry/.test(c.text));
    if (/undefined|null|NaN/.test(text)) wrong.push("words: " + JSON.stringify(f));
    if (!isAlive("jiro") && /Jiro says/.test(text) || !isAlive("mira") && /Mira says/.test(text)) wrong.push("the dead speak: " + JSON.stringify(f));
    const course = land(f, "Set course for the rogue planet");
    if (course !== null && course === blocked) wrong.push((blocked ? "lands, and was told it could not: " : "does not land, and was told it could: ") + JSON.stringify(f));
    tally[blocked ? "blocked" : "open"]++;
    if (hungry) { tally.hungry++; if (blocked || land(f, "Ask them to go hungry") !== true) wrong.push("hungry for nothing: " + JSON.stringify(f)); }
  }
  const brief = ["a", "b"].map(t => ["split", "living"].map(vault => { resetRunState(); state.recovered.jiro = true; Object.assign(state.flags, { telling: t, vault_sacrifice: vault }); return read("act3_reckoning_briefing"); }));
  const hours = ["cut", "vent"].map(crisis => ["bond_lena", "romance_lena_1", "bond_mira"].map(id => { resetRunState(); state.flags.crisis = crisis; return read(id); }));
  const pair = [false, true].map(dead => ["bond_mira", "bond_amara"].map((id, i) => { resetRunState(); state.flags.spoon = "told"; if (dead) kill(i ? "mira" : "amara", "a check"); return read(id); }));
  return { wrong, tally, brief, hours, pair };
})())`, 60_000));

assert.deepEqual(out.wrong.slice(0, 5), [], `${out.wrong.length} wrong`);
assert.ok(out.tally.open > 50 && out.tally.blocked > 50 && out.tally.hungry > 20, JSON.stringify(out.tally));
for (const [split, living] of out.brief) {
  assert.match(split, /ten from the stores/); assert.match(living, /ten from the stores/);
  assert.ok(living !== split, "a spent vault is not named in the briefing");
}
for (const text of out.hours[0]) assert.doesNotMatch(text, /You gave that order|airlock log/);
for (const text of out.hours[1]) assert.match(text, /You gave that order|airlock log/);
assert.match(out.pair[0][0], /Amara knows/); assert.match(out.pair[0][1], /Mira knows/);
assert.doesNotMatch(out.pair[1][0], /Amara knows/); assert.doesNotMatch(out.pair[1][1], /Mira knows/);
console.log(`PASS sun-playerflow-new-player: ${out.tally.open} last orders told they can land and ${out.tally.blocked} told why not, all true; ${out.tally.hungry} may go hungry for it`);
