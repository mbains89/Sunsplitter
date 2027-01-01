// SUN-LAST-ORDERS-OPEN-01 — at the last order at least two buttons can be pressed, whatever the ship has left. Checks every mix of numbers that matters:
//   1. two orders or more are open, and the one to be warm is always one of them;
//   2. with enough fuel it's the order it always was; with too little it costs what there is, and no more than there is;
//   3. the run that gives it reaches an ending, and the ending doesn't praise a supper that nobody had.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const r = { rows: [], ends: [] };
  const start = (numbers, flags = {}, dead = []) => { localStorage.clear(); resetRunState(); drawEventOrder(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; delete state.dying.lena;
    for (const w of dead) kill(w, "test"); Object.assign(state, { embryos: 60 }, numbers); Object.assign(state.flags, { act1_left: "none", calls_left: "none", vault_sacrifice: "living", sun_doctrine: "doctrine", form: "read" }, flags); state.crisisPath = "breath"; };
  const orders = () => scenes.final_choice.choices.filter(c => c.flag && c.flag.final);
  for (const integrity of [0, 1, 11, 19, 20, 24, 60]) for (const supplies of [0, 1, 9, 14, 15, 17, 18, 50]) for (const cohesion of [0, 3, 50, 100]) for (const flags of [{}, { planet: "committed" }, { last_tx_spent: true }]) for (const dead of [[], ["amara", "tomas"], ["lena", "elias", "mira", "amara", "jiro", "sela"]]) for (const debt of [false, true]) {
    start({ integrity, supplies, cohesion }, flags, dead); const was = relationshipDebtors; if (debt) relationshipDebtors = () => ["amara"];
    const all = orders(), open = all.filter(choiceIsOpen), warm = all.filter(c => c.flag.final === "comfort"); relationshipDebtors = was;
    r.rows.push([[integrity, supplies, cohesion, dead.length, debt, Object.keys(flags)[0] || ""].join("/"), open.length, warm.length, warm.length === 1 && choiceIsOpen(warm[0]), /last of the fuel/.test(warm[0].text), supplies < (debt ? 18 : 15), -(warm[0].effects.supplies || 0) <= supplies && -(warm[0].effects.cohesion || 0) <= cohesion, /undefined/.test(warm[0].text)]); }
  for (const supplies of [2, 40]) for (const vault_sacrifice of ["living", "future"]) { start({ integrity: 30, supplies, cohesion: 60 }, { vault_sacrifice, leadership: "together" }); state.scene = "final_choice"; makeChoice(orders().find(c => c.flag.final === "comfort"));
    for (let i = 0; i < 60 && state.scene !== "ending_check"; i++) { const c = scenes[state.scene].choices.filter(choiceIsOpen)[0]; if (!c) break; makeChoice(c); cancelCinematic(); }
    resolveEnding(); r.ends.push([supplies, state.scene, state.supplies, document.getElementById("ending-title").textContent, /Nobody has complained about supper/.test(document.getElementById("ending-text").textContent)]); }
  return r;
})())`, 60000));
for (const [at, open, warm, pressed, last, low, pays, broken] of out.rows) {
  assert.ok(open >= 2, `${at}: ${open} last orders open`); assert.ok(warm === 1 && pressed && pays && !broken, `${at}: the order to be warm`); assert.equal(last, low, `${at}: which of the two it is`);
}
for (const [had, scene, left, title, supper] of out.ends) { assert.equal(scene, "ending_check", `${had}: no ending`); assert.ok(title); if (!left) assert.ok(!supper, `${title}: praises a supper that nobody had`); }
console.log(`PASS sun-playerflow-last-orders-open: two orders or more in ${out.rows.length} mixes; ${out.ends.map(e => e[3]).join(", ")}`);
