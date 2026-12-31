#!/usr/bin/env node
// SUN-GEMINI-FULL-01: what Gemini's review of the whole game found, and was true. Checks that:
//   1. in a run with big orders a refusal always leaves a way that the ship can pay for, at the big prices, and never two orders with the same numbers;
//      an alarm of their own never comes to a ship that can't pay for a choice of answers;
//   2. Elias pulled out of Station B-four was pulled, everywhere that says how he got out, and the save opens;
//   3. an order that costs more is worth more: what a stop gives rises with it, and trust never opens a worse way than anybody has;
//   4. the corridor says once that the alarm has stopped, whoever you've been to see since;
//   5. the ship doesn't wait for people whose files it has closed, and a hungry or lonely ship isn't told about a crowd.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const rt = loadGame(ROOT), run = code => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${code} })())`, 60_000));

const out = run(`
  const r = { errors: [], least: 0, shutOut: 0 }, S = ["integrity", "cohesion", "supplies"];
  const start = (flags = {}, stats = {}, gone = []) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(3); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 60, embryos: 60 }, stats); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); for (const who of gone) kill(who, "his oxygen ran out");
    Object.assign(state.flags, { orders: "big", evenings: 0, act1_left: "none", calls_left: "none", vault_sacrifice: "living", telling: "b", round: "1" }, flags); };
  const wary = who => { state.trust[who] = -60; state.affinity[who] = -40; if (!isWary(who)) r.errors.push(who + " isn't wary"); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t(state) : t; };

  // 1
  for (const [who, id, death] of [["elias", "act3_lethal_elias_order", "act3_lethal_elias_end"], ["lena", "act3_lethal_lena_clock", "act3_lethal_lena_end"], ["mira", "act3_lethal_mira_board", "act3_lethal_mira_end"], ["tomas", "act3_lethal_tomas_cost", "act3_lethal_tomas_end"]])
    for (const telling of ["a", "b"]) for (const round of ["1", "2"]) for (const integrity of [4, 8, 12]) for (const supplies of [0, 8, 9, 11]) for (const cohesion of [0, 9, 14]) for (const embryos of [4, 60]) {
      start({ telling, round }, { integrity, supplies, cohesion, embryos }); state.dying.lena = "kept working until the clock ran out"; wary(who); state.scene = id;
      const own = scenes[id].choices, big = payableChoices(id, own), open = big.filter(choiceIsOpen), at = [id, telling, round, integrity, supplies, cohesion, embryos].join(" ");
      if (!open.some(c => c.next !== death)) r.errors.push(at + ": nothing to pay with");
      if (big.some(c => c.least)) r.least++;
      const sums = big.filter(c => c.effects && c.next !== death).map(c => S.map(k => c.effects[k] || 0).join()); if (integrity > 11 && supplies > 10 && cohesion > 13 && new Set(sums).size !== sums.length) r.errors.push(at + ": the same numbers twice");
    }
  for (const who of Object.keys(OWN_ALARMS)) for (const integrity of [5, 10, 60]) for (const supplies of [0, 5, 60]) for (const cohesion of [3, 60]) {
    const id = OWN_ALARMS[who]; start({ own: "x" }, { integrity, supplies, cohesion }); const was = ownHas, clear = hisClear, corridor = bandCorridor; ownHas = () => true; hisClear = () => true; bandCorridor = () => true;
    const due = alarmDue(who, "act3_spine_next"); ownHas = was; hisClear = clear; bandCorridor = corridor;
    const ways = payableChoices(id, scenes[id].choices).filter(choiceIsOpen).length; if (due && ways < 2) r.errors.push(id + " comes with " + ways + " ways open"); if (!due && ways < 2) r.shutOut++; if (due) r.came = (r.came || 0) + 1;
  }

  // 2
  start({ telling: "a", round: "2" }, { integrity: 8, supplies: 9, cohesion: 14 }); wary("elias"); state.scene = "act3_lethal_elias_order"; r.inside = eliasInside();
  const pull = payableChoices(state.scene, scenes[state.scene].choices).find(c => c.flag && c.flag.alarm_elias === "pulled"); r.pull = pull && [pull.text, pull.effects];
  Object.assign(state.flags, pull && pull.flag); r.remains = livesWayRemains("elias"); beginFreshCampaign({ persist: false }); if (commanderSigning) confirmCommanderCreate(); cancelCinematic(); const save = flags => validImportedSnapshot(JSON.parse(JSON.stringify({ ...snapshotState(), flags: { ...state.flags, ...flags } }))); r.saved = [save({}), save({ alarm_elias: "pulled", call_walk: 3 }), save({ alarm_elias: "dragged" }), save({ call_walk: -1 })];

  // 3
  r.stop = [1, 2, 3, 4, 5, 6, 7, 8].map(n => stopNumbers({ supplies: n })[2]);
  const sum = row => row.reduce((a, b) => a + b, 0), E = BIG_NUMBERS.act3_lethal_elias_order, L = BIG_NUMBERS.act3_lethal_lena_clock; r.trust = [sum(E.kept) >= sum(E.sealant), sum(L.half) >= sum(L.packs)];

  // 4
  start({ call_back: 1, call_walk: 1, warmth_meal: true }); state.scene = "act3_spine_next"; r.first = [0, 1].map(n => { if (n) state.flags.hangouts = "drink_tomas"; return /in their socks|has stopped\\. There|boots on|Nobody has gone back|nobody trusts it|crackers|kettle/.test(text("act3_spine_next")); });

  // 5
  start({ matter: "roll", matter_two: "made" }); r.files = [shipWants()]; delete state.flags.matter_two; r.files.push(shipWants());
  start({}, { supplies: 4, integrity: 90 }, ["amara", "sela", "tomas", "jiro", "vess", "lena", "mira"]); state.scene = "final_choice"; r.alone = scenes.final_choice.choices.map(c => c.text + " " + [].concat(c.reply || []).map(x => x.text || x).join(" "));
  return r;`);
assert.deepEqual(out.errors, []);
assert.ok(out.least > 20, `the last way came up ${out.least} times`); assert.ok(out.came > 10 && out.shutOut > 0, `alarms: ${out.came} came, ${out.shutOut} kept away`);
assert.ok(out.inside); assert.match(out.pull[0], /pull him out/); assert.ok(out.pull[1].integrity === -7 && !(out.pull[1].cohesion > 0)); assert.match(out.remains, /went in and got him/); assert.doesNotMatch(out.remains, /and he came/); assert.deepEqual(out.saved, [true, true, false, false]);
assert.ok(out.stop.every((n, i) => !i || n > out.stop[i - 1]), String(out.stop)); assert.deepEqual(out.trust, [true, true]);
assert.deepEqual(out.first, [true, false]);
assert.match(out.files[0], /FILES ARE CLOSED/); assert.match(out.files[1], /STILL 341 PEOPLE/);
assert.ok(!out.alone.some(t => /Keep them|They'll|somebody gets up/.test(t)), out.alone.join("\n"));
console.log(`PASS sun-playerflow-gemini-full: a last way ${out.least} times, ${out.came} alarms that can be paid for and ${out.shutOut} that couldn't; a stop gives ${out.stop.join(", ")}`);
