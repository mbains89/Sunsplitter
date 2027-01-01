#!/usr/bin/env node
// SUN-GEMINI-FULL-04: what Gemini's review found in the engine, in the rules and in Lena and Elias, and was true. Checks that:
//   A. the strip after an order shows the numbers of its button, and apart from them what the way to the new screen cost;
//   B. an answer that nobody read doesn't open the next run;
//   C. several partners, and none ahead, are noticed by whoever got none of the evenings, and the two who shared a night with you aren't on that list;
//   D. a partner whose late hour has been isn't left behind, and the walk-in is closed once the garden has gone into the air;
//   E. a start that loses hull and food at its own places isn't told of the wear that it isn't charged for;
//   F. a vault that was split isn't called whole, and the last hour with Amara and Tomas is told of both;
//   G. Elias's question counts as answered once the ship has answered it, he is there the evening after Lena dies, and "Then we count again" is kept in every run;
//   H. somebody's page says how many evenings are left, and the last one has no price beside it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); }, F = () => state.flags;
  const fresh = () => { resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; };

  // B
  fresh(); pendingChoiceReply = ["left over"]; resetRunState(); say(pendingChoiceReply === null, "B: the answer is still there");

  // C
  fresh(); Object.assign(state.affinity, { lena: 60, mira: 55, sela: 0 }); for (const who of LIVING_CREW_KEYS) state.trust[who] = 20;
  state.romance.lena = state.romance.mira = true;
  say(relationshipDebtors().includes("jiro") && !relationshipDebtors().some(who => ["lena", "mira"].includes(who)), "C: " + relationshipDebtors().join());
  fresh(); for (const who of LIVING_CREW_KEYS) { state.trust[who] = 20; state.affinity[who] = 0; } state.affinity.amara = 60; state.romance.amara_tomas = true;
  say(relationshipDebtors().length && !relationshipDebtors().includes("tomas"), "C: with both, " + relationshipDebtors().join());

  // D
  fresh(); state.romance.amara = state.romance.sela = true; F().junctionChoice = "sela"; F().amara_page = "kept"; state.dead.push("elias"); state.deathCause.elias = "held the line"; F().crisis = "vent";
  say(partnerUnchosen() !== "amara", "D: left behind after her own hour");
  fresh(); F().hydro = "full"; say(eveningWalkIn(), "D: no walk-in at all"); F().breath_answer = "garden"; say(!eveningWalkIn(), "D: a walk-in in a bare bay");

  // E
  for (const key of ["every", "hull"]) { fresh(); F().course_marks = "x"; F().terms = key;
    say((lateWearText("act3_vault_face", "Text.") !== "Text.") === (key === "hull"), "E: " + key);
    const had = state.supplies; lateWear("act3_vault_face"); say((state.supplies < had) === (key === "hull"), "E: charged, " + key); }

  // F
  fresh(); Object.assign(F(), { vault_sacrifice: "split", custody_answer: "possession" }); state.crisisPath = "custody"; F().custody_roll = true;
  say(!/whole/.test(scenes.custody_possession.text()), "F: whole"); say(!/stayed whole/.test(whatRemainsCrisisFact()), "F: What Remains");
  fresh(); F().landfall_night = "amara_tomas"; const remains = crewEpilogues().join(" "); say(/hers and Tomas's/.test(remains) && /his and Amara's/.test(remains), "F: the last hour");

  // G
  fresh(); say(/Still standing/.test(SMALL_ANSWERS.order.lines.asked), "G: before"); F().order_by = "ship"; say(/been answered/.test(SMALL_ANSWERS.order.lines.asked), "G: after");
  fresh(); kill("lena", "kept working until the clock ran out"); say(/Elias is there before any of them/.test(NIGHTS.lena.text()), "G: Elias, the evening after");
  fresh(); F().orders = "big"; F().vault_sacrifice = "living"; Object.assign(F(), { vote: "cold", vote_how: "live" }); say(!LIVES_BEATS.hands_after.due("act3_crisis_declare"), "G: every vote comes back"); F().vote_how = "half"; say(LIVES_BEATS.hands_after.due("act3_crisis_declare"), "G: no second count");

  // H
  fresh(); Object.assign(F(), { evenings: 0, week_at: 0 }); say(weekPriceWords({ next: "date_mira" }) === "Takes two evenings" && /^Three/.test(weekLeftWords()), "H: a new week"); F().evenings = 2; say(weekPriceWords({ next: "date_mira" }) === "" && /^One evening/.test(weekLeftWords()), "H: the last one");
  return wrong;
})())`));
// A
const strip = /movedNumbers\(statsBefore, ordered\), then = movedNumbers\(\{ \.\.\.ordered, survivors: /.test(readFileSync(`${ROOT}/src/choice-made.js`, "utf8")) && /made\.statsOrdered = afterOrder/.test(readFileSync(`${ROOT}/src/engine.js`, "utf8"));
if (!strip) wrong.push("A: the strip");
assert.deepEqual(wrong, []);
console.log("GEMINI RULES CHECKS PASS");
