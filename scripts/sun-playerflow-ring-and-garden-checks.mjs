#!/usr/bin/env node
// SUN-RING-AND-GARDEN-01: two facts that later scenes told two ways.
// - The ring that the vault's heat went through is sealed until it has cooled, and not for good: later scenes have people in their bunks.
// - The bay is bare once the annex trays have died, until the ninety-one quiet days are over. Then it's told that the second lot is up, whoever is left,
//   and it's green. A garden that went into the air pipes, after that, doesn't come back.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const got = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const start = (flags, dead = []) => { resetRunState(); Object.assign(state.flags, flags); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; for (const who of dead) kill(who, "test"); };
  const bare = flags => { start(flags); return bayBare(); }, read = id => { const text = scenes[id].text; return typeof text === "function" ? text() : text; };
  const months = (flags, dead) => { start(flags, dead); return /beans on three/.test(read("long_middle")) };
  const ring = [[], ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"]].map(dead => { start({}, dead); state.supplies = 0;
    return [/seal it until it has cooled/.test(read("custody_possession")), scenes.custody_possession.choices.slice(1).every(c => c.reply.length && !/weld/.test(c.reply) && /be days before|until the deck has cooled/.test(c.reply))]; });
  return { bare: [{}, { trays_dead: true }, { trays_dead: true, months: "watch" }, { breath_answer: "garden", months: "watch" }, { trays_dead: true, months: "watch", breath_answer: "garden" }].map(bare),
    months: [months({ trays_dead: true }), months({ trays_dead: true }, ["amara"]), months({ trays_dead: true }, ["amara", "tomas"]), months({})], ring };
})())`));
assert.deepEqual(got, { bare: [false, true, false, true, true], months: [true, true, true, false], ring: [[true, true], [true, true]] });
console.log("PASS sun-playerflow-ring-and-garden: a sealed ring opens when it has cooled, and the bay is bare until the quiet days are over");
