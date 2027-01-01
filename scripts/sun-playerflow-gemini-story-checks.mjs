#!/usr/bin/env node
// SUN-GEMINI-FULL-03: what Gemini's reading of the story found, and was true. Checks that:
//   A. the push that brings the blister back is told in both tellings before it's ordered;
//   B. Deck 4's record is what was said at its door on the last day, in the promise and in the record;
//   C. the vault is kept cold, and never heated, in every telling of the early orders;
//   D. both ways to clear the ring after custody get a reply, with a full crew and with nearly nobody;
//   E. a vent after a promise to Amara says so, and one without a promise doesn't.
// SUN-GEMINI-FULL-05:
//   F. the last fan never offers what has no button; the hard burn is as long as the drive's one burn;
//   G. Vess's ship is let go in every telling, and she isn't in the room when she's on the channel;
//   H. without Sela the card was finished by somebody else, and the half circle isn't the last one;
//   I. Sela has a line of her own at the first order; Jiro his own when Lena is gone.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  resetRunState();
  say(/swing it back in against the wall/.test(text("act3_reckoning_heading")), "A: first telling");
  say(/swings? it back in|swings back in against the wall/.test(TOLD_AGAIN.act3_reckoning_heading()), "A: second telling");
  say(/recorded what was said at this door/.test(text("prom_make_elias")), "B: the promise");
  say(/heard on the last day, from the tube/.test(text("prom_deck4")), "B: the record");
  const alone = () => { for (const who of Object.keys(crew)) if (who !== "lena" && !state.dead.includes(who)) state.dead.push(who); };
  for (const few of [false, true]) { resetRunState(); if (few) alone();
    say(nearlyAlone() === few, "D: alone is " + nearlyAlone());
    const two = scenes.custody_possession.choices.slice(0, 2);
    for (const c of two) say(c.reply && c.reply.length === 1 && !/undefined/.test(c.reply[0]), "D: " + c.text);
    if (few) say(!two.some(c => /\\bThey\\b/.test(c.reply[0])), "D: somebody else is there"); }
  resetRunState(); say(!/You'd promised Amara/.test(text("vent")), "E: no promise");
  state.promises.amara = "made"; say(/You'd promised Amara/.test(text("vent")), "E: a promise");
  // F
  for (const who of ["mira", "jiro", "elias", "lena", "tomas", "amara", "sela", "vess", ""]) { resetRunState();
    for (const other of Object.keys(crew)) if (other !== who && !state.dead.includes(other)) state.dead.push(other); if (who) state.recovered[who] = true;
    const t = text("last_fan"); say(/morning/.test(t) && !/all three,? for|the lot for|three, for an hour/.test(t), "F: the fan, " + who); }
  resetRunState(); say(!/ten hours/.test(JSON.stringify(scenes.turn_over.choices)) && /quarter of an hour/.test(JSON.stringify(scenes.turn_over.choices)), "F: the burn");
  say(/isn't|no need to/.test(text("turn_over")), "F: the turn"); state.flags.patch = "aborted"; say(/listening for Deck 4/.test(text("turn_over")), "F: after the patch");
  // G
  for (const run of [1, 2, 3]) { const was = [toldAgain, toldThird]; toldAgain = () => run > 1; toldThird = () => run === 3;
    resetRunState(); state.recovered.vess = true; const loose = /cut loose at noon|let Dawnbreak go this morning|Dawnbreak went at noon/;
    say(loose.test(text("vess_offer")), "G: telling " + run); state.flags.dawn_end = "hand"; say(!loose.test(text("vess_offer")), "G: seen already, telling " + run); [toldAgain, toldThird] = was; }
  resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
  for (const who of LIVING_CREW_KEYS) state.trust[who] = state.affinity[who] = 100;
  state.trust.jiro = state.affinity.jiro = 40; const near = whoIsWithYou(); state.flags.press_who = "vess"; state.flags.home_end = "apart";
  say(/Vess/.test(near) && !/Vess/.test(whoIsWithYou()), "G: on the channel | " + near + " | " + whoIsWithYou());
  // H
  resetRunState(); kill("sela", "vented at twenty"); say(/somebody else's hand/.test(listLinesText()), "H: the card");
  for (const t of [text("arc_living_2"), TOLD_AGAIN.arc_living_2()]) say(/number eleven/.test(t) && !/twenty-three/.test(t), "H: the half circle");
  // I
  resetRunState(); say(/Sela: They are circles/.test(text("status")) && /Sela: It is not a sun/.test(TOLD_AGAIN.status()), "I: Sela");
  kill("sela", "test"); say(!/Sela:/.test(text("status")), "I: Sela is dead");
  resetRunState(); state.recovered.jiro = true; for (const who of ["amara", "sela", "lena"]) kill(who, "test"); 
  say(/I hadn't checked the other fact/.test(NIGHTS.lena.text()), "I: Jiro");
  return { wrong };
})())`));

// C
for (const file of readdirSync(`${ROOT}/src`).filter(name => name.endsWith(".js"))) {
  const code = readFileSync(`${ROOT}/src/${file}`, "utf8");
  for (const bad of [/heat the vault/i, /heat (?:from|is in) the vault/i, /the vault has the heat/i, /The vault drops by/]) if (bad.test(code)) out.wrong.push(`C: ${file} ${bad}`);
}
assert.deepEqual(out.wrong, []);
console.log("GEMINI STORY CHECKS PASS: the blister, Deck 4's record, the cold vault, custody's replies, Amara's promise, the last fan, Dawnbreak let go, Sela's card without her.");
