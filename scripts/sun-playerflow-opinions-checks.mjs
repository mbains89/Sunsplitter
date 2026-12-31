#!/usr/bin/env node
// SUN-OPINIONS-01 (src/opinions.js): what they make of you, and what comes of it. Station B-four in its three tellings, for an Elias who is
// wary, not sure, or trusts you, on a rich ship and on an empty one; the last order; the Landfall gate; and the words on their pages.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`globalThis.__op = {
  start(stats = {}, flags = {}) { cancelCinematic(); localStorage.clear(); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40 }, stats);
    kill("rourke", "died with company"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { priority: "repairs", ship_memory: "jury_rig", leadership: "hard" }, flags); },
  make(who, level) { const at = { wary: 10, unsure: 60, trusts: 95, devoted: 140 }[level]; state.affinity[who] = 0; state.trust[who] += at - opinionScore(who); }
}`);

// 1. Station B-four.
const door = run(() => {
  const out = [];
  for (const [telling, round] of [["a", "2"], ["b", "1"], ["b", "3"]]) for (const level of ["wary", "unsure", "trusts"]) for (const poor of [false, true]) {
    __op.start(poor ? { integrity: 5, supplies: 2 } : {}, { telling, round }); __op.make("elias", level);
    showScene("act3_lethal_elias_order");
    const list = scenes[state.scene].choices, open = list.filter(choiceIsOpen);
    const death = list.find(c => c.next === "act3_lethal_elias_end"), shut = list.filter(c => !choiceIsOpen(c)).map(c => formatRequiresReason(c.requires));
    out.push({ at: [telling, round, level, poor].join("/"), inside: eliasInside(), level: opinionOf("elias"), text: scenes[state.scene].text, open: open.map(c => c.text), ways: open.filter(c => c.next !== "act3_lethal_elias_end").length,
      sends: choiceIsOpen(death), hid: open.some(c => c.flag?.alarm_elias === "kept"), shut, asks: scenes[state.scene].asks?.() ?? null });
  }
  return out;
});
for (const d of door) {
  const [, , level] = d.at.split("/");
  assert.equal(d.level, level, `${d.at}: his opinion is ${d.level}`);
  assert.ok(d.open.length, `${d.at}: no way on`);
  assert.equal(d.hid, level === "trusts", `${d.at}: the cartridge that he hid`);
  assert.equal(/one more/.test(d.text), level === "trusts", `${d.at}: he speaks of the cartridge`);
  if (level === "wary") {
    assert.ok(d.ways, `${d.at}: his refusal leaves only his death`);
    assert.ok(d.shut.includes("Elias won't do this for you."), `${d.at}: nothing says that he won't`);
    if (!d.inside) assert.ok(!d.sends && /I'm not going in there on your word/.test(d.text) && !/, or me\?/.test(d.text), `${d.at}: he can be sent in`);
  } else assert.ok(!d.shut.includes("Elias won't do this for you."), `${d.at}: he refuses, and he isn't wary`);
}
assert.deepEqual(new Set(door.map(d => d.inside)), new Set([true, false]), "only one of the two alarms was tried");

// 2. The last order, and Landfall: six who will.
const last = run(() => {
  const all = LIVING_CREW_KEYS, out = [];
  for (const round of ["1", "2", "3"]) for (const no of [[], ["sela"], ["sela", "lena"], ["sela", "lena", "jiro"], all]) {
    __op.start({ embryos: 80, cohesion: 70 }, { telling: round === "2" ? "a" : "b", round, vault_sacrifice: "split", leadership: "together", crisis: "cut", planet: "committed", position_certain: true });
    all.forEach(who => __op.make(who, no.includes(who) ? "wary" : "trusts"));
    showScene("final_choice");
    out.push({ at: `${round}/${no.join("-")}`, no, text: scenes.final_choice.text, why: landfallObstacle(), ask: scenes.final_choice.asks()[0], hold: scenes.final_choice.choices.some(c => c.flag?.final === "hold" && choiceIsOpen(c)),
      ending: (state.flags.final = "hold", landfallGate()), line: opinionEndingLine(""), names: no.map(crewFirstName) });
  }
  return out;
});
for (const l of last) {
  assert.equal(l.why, l.no.length > 2 ? "willing" : null, `${l.at}: Landfall is stopped by ${l.why}`);
  assert.equal(l.ending, l.no.length <= 2, `${l.at}: the gate`);
  assert.ok(l.hold, `${l.at}: the order for the planet is gone`);
  assert.equal(/It would be a heading, and not a landing/.test(l.text), l.no.length > 2, `${l.at}: what the order can end in`);
  assert.equal(l.ask?.say === "Why won't you?", l.no.length > 0, `${l.at}: asking why`);
  for (const name of l.names) { assert.ok(l.text.includes(name), `${l.at}: ${name} says nothing about it`); assert.ok(l.line.includes(name), `${l.at}: ${name} isn't in the ending`); }
}

// 3. The words. Every reason is a plain sentence, moves only the living crew, and nobody starts out against you.
const words = run(() => {
  __op.start(); for (const order of ["leadership", "priority", "vault_priority", "coolant", "feedstock", "signal", "stores"]) delete state.flags[order];
  const fresh = LIVING_CREW_KEYS.map(opinionOf), start = LIVING_CREW_KEYS.map(opinionScore);
  __op.start({}, { vault_sacrifice: "living" }); __op.make("jiro", "wary");
  return { fresh, start, page: crewHistoryHtml("jiro"), board: crewWordFor("jiro"), bad: OPINION_REASONS.filter(([is, moves, line]) => typeof is !== "function" || !/^You .*\.$/.test(line) || Object.keys(moves).some(who => !LIVING_CREW_KEYS.includes(who))).length };
});
assert.ok(words.start.every(n => n === words.start[0]), `they don't start level: ${words.start}`);
assert.ok(!words.fresh.includes("wary"), "somebody is wary of you before you've done anything");
assert.equal(words.bad, 0, "a reason isn't a plain sentence");
assert.match(words.page, /Jiro is wary of you, and may say no to you\..*Holds against you:<\/b> You spent the vault to keep the crew warm\./s);
assert.equal(words.board, "wary of you");
if (process.argv.includes("--show")) { for (const d of door.filter(d => !d.at.endsWith("true"))) console.log(`\n### ${d.at}\n${d.text}\n> ${d.open.join("\n> ")}\nASK ${JSON.stringify(d.asks?.[1] || "")}`); for (const l of last) console.log(`\n### ${l.at}\n${l.text}\nASK ${JSON.stringify(l.ask)}\nEND ${l.line}`); }
console.log(`PASS opinions: ${door.length} times at Station B-four, ${last.length} last orders, and their pages`);
