#!/usr/bin/env node
// SUN-GEMINI-FULL-03: what Gemini's reading of the story found, and was true. Checks that:
//   A. the push that brings the blister back is told in both tellings before it's ordered;
//   B. Deck 4's record is what was said at its door on the last day, in the promise and in the record;
//   C. the vault is kept cold, and never heated, in every telling of the early orders;
//   D. both ways to clear the ring after custody get a reply, with a full crew and with nearly nobody;
//   E. a vent after a promise to Amara says so, and one without a promise doesn't.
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
  say(/kept what was said at this door/.test(text("prom_make_elias")), "B: the promise");
  say(/heard on the last day, from the tube/.test(text("prom_deck4")), "B: the record");
  const alone = () => { for (const who of Object.keys(crew)) if (who !== "lena" && !state.dead.includes(who)) state.dead.push(who); };
  for (const few of [false, true]) { resetRunState(); if (few) alone();
    say(nearlyAlone() === few, "D: alone is " + nearlyAlone());
    const two = scenes.custody_possession.choices.slice(0, 2);
    for (const c of two) say(c.reply && c.reply.length === 1 && !/undefined/.test(c.reply[0]), "D: " + c.text);
    if (few) say(!two.some(c => /\\bThey\\b/.test(c.reply[0])), "D: somebody else is there"); }
  resetRunState(); say(!/You'd promised Amara/.test(text("vent")), "E: no promise");
  state.promises.amara = "made"; say(/You'd promised Amara/.test(text("vent")), "E: a promise");
  return { wrong };
})())`));

// C
for (const file of readdirSync(`${ROOT}/src`).filter(name => name.endsWith(".js"))) {
  const code = readFileSync(`${ROOT}/src/${file}`, "utf8");
  for (const bad of [/heat the vault/i, /heat (?:from|is in) the vault/i, /the vault has the heat/i, /The vault drops by/]) if (bad.test(code)) out.wrong.push(`C: ${file} ${bad}`);
}
assert.deepEqual(out.wrong, []);
console.log("GEMINI STORY CHECKS PASS: the blister, Deck 4's record, the cold vault, custody's replies, Amara's promise.");
