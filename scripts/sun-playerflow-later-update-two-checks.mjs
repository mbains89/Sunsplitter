#!/usr/bin/env node
// SUN-LATER-UPDATE-02: what one change says has to fit what another change did. Drives the real scripts.
// - Once the crew have voted Elias's keys on to the galley's hook, nobody speaks as if he had them, and they can't be taken from him.
// - The two from the tug are where you laid them. Lena remembers a kiss. Jiro's star isn't told as new. Tomas knows about the paper on the lock.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT), run = (code, most = 120_000) => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, most));

const out = run(`
  const errors = [], r = { errors }, has = (at, text, yes, no) => { for (const w of yes) if (!text.includes(w)) errors.push(at + ": no " + w); for (const w of no) if (text.includes(w)) errors.push(at + ": says " + w); };
  const start = (flags = {}, dead = []) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 60 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { orders: "big", round: "1", telling: "a", vault_sacrifice: "living" }, flags); for (const who of dead) kill(who, "test"); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, replies = id => scenes[id].choices.map(c => JSON.stringify([c.text, c.reply])).join(" ");
  const first = (who, flags, dead) => { start(flags, dead); HANG_NOW[who].forEach(([key, when]) => when() && r.keys.push(who + "." + key)); };

  // The keys.
  const ON = [{ vote_how: "live" }, { vote_how: "half" }, { vote_how: "fight", vote_end: "gave" }, { vote_how: "half", vote_end: "hand" }, { vote_how: "live", vote_end: "still" }], OFF = [{}, { vote_how: "fight" }, { vote_how: "fight", vote_end: "left" }, { vote_how: "half", vote_end: "down" }, { vote_how: "half", vote_end: "toss" }];
  for (const [list, on] of [[ON, true], [OFF, false]]) for (const how of list) for (const elias_power of ["high", "limited"]) {
    const flags = { elias_power, ...how, ...(how.vote_how ? { vote: "keys" } : {}) }, at = JSON.stringify(flags); start(flags);
    if (keysOnHook() !== on) errors.push(at + ": hook " + !on);
    has(at, text("file_spent"), on ? ["on a hook"] : [], on ? ["You gave me the doors", "You took mine"] : ["on a hook"]);
    state.flags.file_call = "stood"; for (const who of CREW_ORDER) state.trust[who] = 90;
    if (!fileCount().held) errors.push(at + ": not held"); has(at, replies("file_count"), on ? ["Take Elias off the doors", "never went on the hook"] : ["Take Elias's keys"], on ? ["Take Elias's keys", "largest to smallest"] : ["never went on the hook"]);
    has(at, text("file_small"), on ? ["since he gave it to you"] : ["since you took them off him"], []); has(at, text("off_duty"), on ? ["one key on your desk"] : ["all his keys"], []);
    start(flags); const supper = [factionStanding()].flat().join(" "); if (supper.includes("on their hook") !== on || on && supper.includes("keys that you gave")) errors.push(at + ": supper");
    if (elias_power === "high") { r.keys = []; for (const who of ["lena", "elias", "amara"]) first(who, flags); const keys = r.keys.filter(k => /keys|hook/.test(k)).join(); if (keys !== (on ? "elias.hook" : "lena.keys,elias.keys,amara.keys")) errors.push(at + ": " + keys); }
  }
  start({ vote: "aloud", vote_how: "live", elias_power: "high" }); if (keysOnHook()) errors.push("another vote moves the keys");

  // The two from the tug.
  for (const [tug_end, yes] of Object.entries({ planted: "the bed where they're planted", sent: "two empty berths", kept: "berths thirty-one and thirty-two" })) { start({ tug: "berthed", tug_end }); const all = ["planted", "two empty berths", "berths thirty-one"]; has("tug " + tug_end, text("file_spent"), [yes], all.filter(w => !yes.includes(w))); }

  // Lena, both ways of telling the stocktake.
  for (const round of ["1", "2"]) for (const kiss of [true, false]) { start({ round, telling: round === "1" ? "a" : "b", almost: "lena", almost_end: kiss ? "kiss" : "friend" }); mark("lena", "held_only"); const at = "lena " + round + kiss; has(at, text("lena_last_hour"), kiss ? ["kissed me"] : [], kiss ? [] : ["kissed me"]); r[at] = text("lena_last_hour").slice(0, 30); }

  // Jiro's star.
  for (const round of ["1", "2"]) for (const told of [true, false]) { start({ round, telling: round === "1" ? "a" : "b" }); if (told) mark("jiro", "bonded"); has("star " + round + told, text("star"), told ? ["the eight of them", "which side he was on"] : ["There were going to be eight"], told ? ["There were going to be eight"] : []); }

  // Tomas, all three ways.
  const seen = new Set();
  for (const round of ["1", "2", "3"]) for (const left_sign of ["yes", "down", "mine", undefined]) { start({ round, telling: round === "2" ? "b" : "a", tomas_asker: "mira", ...(left_sign ? { left_sign } : {}) }); const t = text("tomas_break"); seen.add(t.slice(0, 20)); has("tomas " + round + left_sign, t, left_sign ? [{ yes: "you signed the paper", down: "took the paper down", mine: "one of those ticks is mine" }[left_sign]] : [], left_sign ? [] : ["the paper"]); }
  r.tellings = seen.size;
  return r;
`);
assert.deepEqual(out.errors, []);
assert.notEqual(out["lena 1true"], out["lena 2true"], "two ways of telling the stocktake");
assert.equal(out.tellings, 3, "three ways of telling Tomas's question");
console.log("PASS sun-playerflow-later-update-two: the voted keys stay on their hook; the two from the tug are where you laid them; a kiss, a star and a paper on the lock are remembered");
