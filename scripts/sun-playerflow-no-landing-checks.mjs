// SUN-SAY-NO-LANDING-01: letting the air out of the lower ring ends any landing. The button says so, somebody says why, and afterwards nobody talks as if it could still happen.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const errors = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], start = (dead = []) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; for (const who of dead) kill(who, "test"); };
  const tellings = id => [() => scenes[id].text, TOLD_AGAIN[id], TOLD_THIRD[id]].filter(Boolean).map(tell => { const t = tell(); return typeof t === "function" ? t() : t; });
  for (const dead of [[], ["mira"]]) {
    start(dead);
    for (const text of [scenes.crisis.text, saysNoLanding(TOLD_AGAIN.crisis()), saysNoLanding(TOLD_THIRD.crisis())]) {
      if (!/never land this ship/.test(text)) errors.push("crisis: nobody says why");
      if (dead.length && /Mira:/.test(text)) errors.push("crisis: Mira is dead, and speaks");
      if (!/\\?$/.test(text.trim())) errors.push("crisis: doesn't end on its question");
    }
    const vent = scenes.crisis.choices.find(c => c.flag && c.flag.crisis === "vent"); if (!/never land/.test(vent.text)) errors.push("the button doesn't say it");
    for (const vented of [true, false]) for (const id of ["vault_sacrifice", "act3_reckoning_briefing", "act3_reckoning_heading"]) {
      start(vented ? [...dead, "amara", "sela"] : dead); state.flags.crisis = vented ? "vent" : "cut"; state.flags.planet = "committed";
      const all = tellings(id); if (all.length < 3) errors.push(id + ": a telling is missing");
      for (const text of all) if (/since the lower ring|at the lower ring|before the lower ring|can't land/.test(text) !== vented && /land|stop/.test(text)) errors.push(id + (vented ? ": talks as if they could still land" : ": forgets that they still can"));
    }
  }
  return [...new Set(errors)]; })())`, 60_000));
assert.deepEqual(errors, []);
console.log("SUN-SAY-NO-LANDING-01 PASS: the order that ends the landing says so, and so does everybody after it.");
