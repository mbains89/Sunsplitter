#!/usr/bin/env node
// SUN-LAST-ORDERS-01 (L-067): the last order of the game has a second telling.
//   1. both tellings offer the same orders, and keep the same facts: the course, the window, the failed burn, the price of landing;
//   2. nothing is missing or doubled in any state that a run can bring, and nobody dead speaks or is spoken of as living;
//   3. the form, read, comes back to the same screen in both; an older save has the first telling.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], rnd = seededRandom(37001), pick = list => list[Math.floor(rnd() * list.length)];
  const NEW = "The log is open at a clean page|open at a clean page|The page in the log is still clean";
  let n = 0;
  for (let i = 0; i < 1500; i++) {
    const dead = ALL.filter(() => rnd() < i / 1500), flags = { ship_memory: pick(["jury_rig", "open_wound", "proper_seal", undefined]), alarm_elias: pick(["out", undefined]), mira_fault_known: pick([true, undefined]), outside_weld: pick(["nine", "four", "lockers", undefined]),
      sun_doctrine: pick(["doctrine", "scrubbed", undefined]), departure_truth: pick(["plural", "records", undefined]), patch: pick(["aborted", undefined, undefined]), planet: pick(["committed", "deferred", undefined]), position_certain: pick([true, undefined]),
      last_tx_spent: pick([true, undefined]), vess_intimate: pick([true, undefined]), book: pick(["hold", undefined]), form: pick(["aloud", undefined, undefined]) };
    const stats = { integrity: pick([10, 60]), supplies: pick([0, 8, 60]), cohesion: pick([20, 60]), embryos: pick([10, 60]) };
    const read = telling => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, stats); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; for (const who of dead) kill(who, "test");
      state.crisisPath = "breath"; Object.assign(state.flags, { act1_left: "none", calls_left: "none", vault_sacrifice: "living" }, flags); if (telling) state.flags.telling = telling; state.scene = "final_choice"; return [scenes.final_choice.text, JSON.stringify(scenes.final_choice.choices)]; };
    const [a, orders] = read("a"), [b, same] = read("b"), [old] = read(""), where = i + " " + JSON.stringify({ dead, flags, stats });
    const formRead = flags.form && flags.patch !== "aborted"; n += !formRead;
    if (orders !== same) errors.push("the orders differ: " + where); if (old !== a) errors.push("an older save reads something else: " + where);
    if (formRead ? a !== b : !new RegExp(NEW).test(b) || new RegExp(NEW).test(a)) errors.push("the wrong telling: " + where);
    if (/undefined|null|  |\\\\n\\\\n\\\\n|—/.test(b) && !formRead) errors.push("a gap: " + where); if (!b.endsWith(formRead ? "What do you order?" : "So what do you write?")) errors.push("it doesn't end on the question: " + where);
    if (!formRead) {
      if (/hard burn/.test(b) !== (flags.patch === "aborted")) errors.push("the failed burn: " + where); if (/She's (still )?p/.test(b) !== (flags.planet === "committed")) errors.push("the course: " + where);
      if (/won't be a last message/.test(b) !== !!flags.last_tx_spent) errors.push("the last message: " + where); if (flags.patch !== "aborted" && !b.includes(landfallSaid(holdOrder().cost, holdOrder().need))) errors.push("the price of landing: " + where);
      for (const who of dead) if (new RegExp("says " + crewFirstName(who) + "|" + crewFirstName(who) + " (says|told|is|has)").test(b)) errors.push(who + " is dead: " + where);
      if (nearlyAlone() && /Everybody|[Pp]eople|[Ss]omebody/.test(b.replace(/everybody aboard knows/g, ""))) errors.push("a crowd: " + where);
    }
  }
  return { n, errors: errors.slice(0, 6) };
})())`, 200_000));
assert.deepEqual(out.errors, []); assert.ok(out.n > 800);
console.log(`SUN-LAST-ORDERS-01 PASS — ${out.n} last orders read in both tellings: the same facts, prices and exits.`);
