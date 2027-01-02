#!/usr/bin/env node
// SUN-NEW-PLAYERS-01: what eight simulated first-time players stumbled on. The price of the vault order is said before it is given, in every telling;
// the last order says when it can't end on the ground; free time names who has cooled, and promises an evening only with somebody who has one;
// wear isn't shown as if the order had done it.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT), run = code => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, 120_000));
const out = run(`
  const r = {}, start = (flags = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "died with company"); Object.assign(state, { integrity: 60, cohesion: 70, supplies: 40, embryos: 90 }); Object.assign(state.recovered, { tomas: true, jiro: true }); Object.assign(state.flags, flags); };
  const words = id => String(typeof scenes[id].text === "function" ? scenes[id].text(state) : scenes[id].text);
  r.vault = ["a", "b", "c"].flatMap(telling => [true, false].map(mira => { start({ telling }); if (!mira) kill("mira", "his oxygen ran out"); state.scene = "vault_sacrifice"; return [words("vault_sacrifice").includes("restart package"), scenes.vault_sacrifice.choices.some(c => /never land/.test(c.text))]; }));
  r.last = ["living", "future"].map(vault_sacrifice => { start({ vault_sacrifice, leadership: "together", reckon: "public" }); state.scene = "final_choice"; const no = !!landfallObstacle(holdOrder().cost); return [no, scenes.final_choice.choices.filter(c => c.flag?.final === "hold").some(c => c.text.includes("You can't land there.")), words("final_choice").includes("it can't land")]; });
  start({ orders: "big", evenings: 6, week_at: 6, week_new: "elias-jiro", week_cold: "elias-jiro", week_here: "jiro", week_wait: "", week_seen: "" }); r.cold = weekLineHtml();
  Object.assign(state.flags, { week_wait: "jiro", week_new: "", week_cold: "" }); r.wait = weekLineHtml();
  // SUN-NEW-PLAYERS-02: enough hull for the rule, and not after the turn, is explained in the menu and by whoever reads the plan; the hatch answers at once.
  start({ ship_memory: "jury_rig", vault_sacrifice: "future", leadership: "together", reckon: "public", orders: "big" }); state.integrity = 42;
  r.turn = [landfallSaid(holdOrder().cost, 10), aheadRule("integrity")]; kill("jiro", "x"); r.turn.push(landfallSaid(holdOrder().cost, 10)); kill("mira", "x"); r.turn.push(landfallSaid(holdOrder().cost, 10));
  start({ ship_memory: "proper_seal", vault_sacrifice: "future", orders: "big" }); r.sealed = aheadRule("integrity");
  r.hatch = scenes.landfall_threshold.choices.map(c => !!c.reply);
  // SUN-OUTSIDE-FINDINGS-01: in every telling, why the ring can't be left and where else you can get in; what the package is for; and no alarm that is only now over after a day in medbay.
  r.ring = [["a", "2"], ["b", "1"], ["a", "3"]].map(([telling, round]) => { start({ telling, round, leadership: "watch" }); state.scene = "crisis"; const why = /bad air/.test(words("crisis")), hatch = scenes.crisis.choices.some(c => c.flag?.crisis === "self" && /hatch/.test(c.text));
    state.scene = "vault_sacrifice"; const heat = /heat for|heating a town|town warm/.test(words("vault_sacrifice")); Object.assign(state.flags, { crisis: "self", ring: "mask_kept" }); state.scene = "aftermath"; return why && hatch && heat && !/The alarm is over/.test(words("aftermath")); });
  return r;`);
assert.ok(out.vault.every(([said, button]) => said && button), JSON.stringify(out.vault));
for (const [no, button, said] of out.last) assert.deepEqual([button, said], [no, no]);
assert.equal(out.last[0][0], true, "without the restart package there is no landing");
assert.match(out.cold, /After two weeks, Elias and Jiro have cooled toward you\. An evening with Jiro mends it\./);
assert.match(out.wait, /Jiro has waited a week, and will cool/);
for (const said of out.turn) assert.match(said, /(forty-two[^]*(twelve|sixteen)[^]*Deck 4[^]*thirty-five)|(Turning for the planet will take 12% first)/);
assert.doesNotMatch(out.sealed, /Turning/);
assert.ok(out.hatch.length > 2 && out.hatch.every(Boolean), "the hatch answers at once");
assert.deepEqual(out.ring, [true, true, true], "the ring, its hatch, the package and the day in medbay are explained");
console.log("new players: ok");
