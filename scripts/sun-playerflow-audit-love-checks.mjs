// Audit of 1 January 2027: what the love stories and the endings remember about who is with whom, who has died, and whether there has been a night.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const wrong = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const out = [], is = (what, ok) => { if (!ok) out.push(what); };
  const start = (partners = [], flags = {}) => {
    resetRunState(); Object.assign(state, { integrity: 80, supplies: 60, cohesion: 60, crisisPath: "breath" });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    for (const who of partners) { state.romance[who] = true; state.trust[who] = 80; state.affinity[who] = 60; }
    Object.assign(state.flags, { breath_answer: "racks", junctionChoice: "none" }, flags); };
  const list = id => { const c = scenes[id].choices; return typeof c === "function" ? c.call(scenes[id]) : c; };

  // Vess's own story, told to its end without a night: the last picture is from it. With no story, she's still waiting.
  for (const did of ["line", "knock", "backs"]) { start(["vess"], { close: "vess", close_did: did }); is("no night for " + did, !vessNight());
    is("Vess's picture: " + did, endingClosing("The Living Ship").startsWith(CLOSING_SHARED.vess[did])); }
  start(["vess"]); is("Vess waits", endingClosing("The Living Ship").startsWith(CLOSING_VESS_WAITING));

  // Elias and the recording.
  for (const late of [undefined, "his"]) { start([], { file_late: late }); state.promises.elias = "broken"; is("the recording, " + late, coldReason("elias").includes("recording") === !late); }

  // Dinner with Lena, who is with Elias: as with every other door of hers.
  const dinner = flags => { start([], { almost: "lena", ...flags }); return list("almost_late").map(c => c.flag.almost_end).join(); };
  is("dinner", dinner({}) === "kiss,wait,friend"); is("dinner, and asked at the lamp", dinner({ lamp: "asked" }) === "kiss,wait,friend");
  for (const lamp of ["left", "watch", "apart"]) is("dinner with the lamp " + lamp, dinner({ lamp }) === "friend" && !romanceOpen("lena"));
  is("dinner, and all three agreed", dinner({ lamp: "left", share_lena: "yes" }) === "kiss,wait,friend");

  // The child is hers who sat on the table, and there's none when she has died.
  for (const gone of ["mira", "amara"]) { start(["mira", "amara"], { pregnancy_risk: true, chart_who: "mira" }); is("a child", childComing()); kill(gone, "test"); is("a child without " + gone, childComing() === (gone !== "mira")); }

  // Vess: a night is a night, wherever it was.
  for (const [flags, night] of [[{}, false], [{ vess_intimate: true }, true], [{ bath_vess: "slow" }, true], [{ baths_night: "vess" }, true], [{ suite_with: "vess" }, true]]) {
    const at = what => what + " " + JSON.stringify(flags);
    start(["vess"], { pregnancy_risk: true, ...flags }); is(at("cards"), cardsPrivateWith("vess") === night); is(at("the table"), (chartWho() === "vess") === night);
    is(at("a child"), childComing() === night && (childWho() === "vess") === night); is(at("the tape"), (scenes.radio_private.onEnter() === "act3_spine_next") === !night);
    state.flags.drift_place = "vess"; is(at("drift"), list("drift_race").some(c => c.next === "drift_private") === night); is(at("the tape's offer"), list("radio_record").some(c => c.next === "radio_private") === night);
    state.flags.outside_with = "vess"; is(at("the lock"), list("outside_dark").some(c => c.next === "outside_cycle") === night);
    start(["amara", "vess"], flags); state.affinity.amara = 90; is(at("the list on your door"), closingOthersLine("The Living Ship", { who: "amara", partner: true, away: false }).includes("Vess") === night);
  }
  return out;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-audit-love");
