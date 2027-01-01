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
    assert.ok(d.shut.includes("Elias is wary of you, and won't do this."), `${d.at}: nothing says that he won't`);
    if (!d.inside) assert.ok(!d.sends && /I'm not going in there on your word/.test(d.text) && !/, or me\?/.test(d.text), `${d.at}: he can be sent in`);
  } else assert.ok(!d.shut.includes("Elias is wary of you, and won't do this."), `${d.at}: he refuses, and he isn't wary`);
}
assert.deepEqual(new Set(door.map(d => d.inside)), new Set([true, false]), "only one of the two alarms was tried");

// 1b. SUN-OPINIONS-02: the same for Lena, Mira and Tomas (src/opinion-alarms.js), in every telling, rich and poor, in an older run and in one with big orders.
const more = run(() => {
  __op.start(); state.scene = "act3_spine_next"; const out = [], fresh = JSON.parse(JSON.stringify(snapshotState()));
  if (!validImportedSnapshot(fresh)) throw new Error("the plain save isn't valid, so the ones with an answer in them prove nothing");
  for (const [who, id, death, extra] of [["lena", "act3_lethal_lena_clock", "act3_lethal_lena_end", ["half", "taught"]], ["mira", "act3_lethal_mira_board", "act3_lethal_mira_end", ["both"]], ["tomas", "act3_lethal_tomas_cost", "act3_lethal_tomas_end", ["line", "carried"]]])
    for (const orders of ["big", undefined]) for (const [telling, round] of [["a", "2"], ["b", "1"], ["b", "3"]]) for (const level of ["wary", "unsure", "trusts"]) for (const poor of [false, true]) {
      const begin = () => {
        __op.start(poor ? { integrity: 5, supplies: 2, embryos: 4 } : { embryos: 60 }, { telling, round, act1_left: "none", calls_left: "none", lull: "sat", months: "watch", call_now: who, orders });
        state.dying.lena = "kept working until the clock ran out"; __op.make(who, level); showScene(id); cancelCinematic();
      };
      begin();
      const list = weighedChoices(id, scenes[id].choices), open = list.filter(choiceIsOpen), ends = list.find(c => c.next === death), flag = c => (c.flag || {})["alarm_" + who];
      const row = { at: [who, orders || "old", telling, round, level, poor].join("/"), level: opinionOf(who), here: state.scene === id, no: who === "lena" ? lenaSaysNo() : who === "tomas" ? tomasSaysNo() : false,
        text: scenes[id].text, open: open.map(c => c.text), shut: list.filter(c => !choiceIsOpen(c)).map(c => [c.text, formatRequiresReason(c.requires)]), ways: open.filter(c => c.next !== death).length, sends: !!ends && choiceIsOpen(ends),
        trusted: open.some(c => extra.includes(flag(c))), refused: list.some(c => !choiceIsOpen(c) && formatRequiresReason(c.requires) === opinionRefusal(who)), asks: (scenes[id].asks?.() || []).map(a => [a.say, a.answer]), after: [] };
      const sums = open.map(c => JSON.stringify(["integrity", "cohesion", "supplies", "embryos"].map(k => (c.effects || {})[k] || 0)));
      if (orders && new Set(sums).size !== sums.length) throw new Error(row.at + ": two orders with the same numbers " + sums.join(" "));
      open.forEach((c, i) => {
        begin(); const again = weighedChoices(id, scenes[id].choices).filter(choiceIsOpen)[i]; makeChoice(again); cancelCinematic();
        const saved = { ...fresh, flags: Object.fromEntries(Object.entries(state.flags).filter(([f]) => f.startsWith("alarm_"))) };
        if (!validImportedSnapshot(saved)) throw new Error(row.at + ": a save made after \"" + c.text + "\" can't be opened");
        row.after.push([c.text, isAlive(who) === (c.next !== death), ["integrity", "supplies", "cohesion", "embryos"].every(k => state[k] >= 0), scenes[state.scene].text, [].concat(again.reply || []).map(r => r.text || r), livesWayRemains(who), flag(c) || ""]);
      });
      out.push(row);
    }
  return out;
});
for (const d of more) {
  const [who, , , , level, poor] = d.at.split("/");
  assert.ok(d.here, `${d.at}: the scene didn't come`);
  assert.equal(d.level, level, `${d.at}: the opinion is ${d.level}`);
  if (level === "wary") assert.ok(d.ways, `${d.at}: a refusal leaves only a death`); // on a poor ship that has not lost them, it can come to that
  if (level === "wary" && !d.no) assert.ok(!/be neither|let me be|finish the watch|Or neither|me in\?|ship, or me/.test(d.text), `${d.at}: the text offers what the button refuses`);
  assert.equal(d.refused, level === "wary", `${d.at}: ${level}, and a refusal is ${d.refused ? "" : "not "}there`);
  if (level === "wary" && !(who === "lena" && d.no)) assert.ok(!d.sends, `${d.at}: somebody who's wary of you dies for you`);
  if (poor === "false") assert.equal(d.trusted, level === "trusts", `${d.at}: the way that only somebody who trusts you has`);
  for (const [text, lives, paid, after, , remains, flag] of d.after) {
    assert.ok(lives, `${d.at}: "${text}" ends wrong`);
    assert.ok(paid, `${d.at}: "${text}" takes more than there is`);
    assert.ok(!/undefined|NaN/.test(after + remains), `${d.at}: a gap after "${text}"`);
    if (["half", "herself", "both", "cold", "line", "carried", "less"].includes(flag)) assert.ok(remains, `${d.at}: What Remains doesn't tell of "${text}"`);
  }
}

// 1c. SUN-OPINIONS-03: Amara, Jiro, Sela and Vess, each in the alarm that is their own mistake (scenes-148.js).
const own = run(() => {
  __op.start(); state.scene = "act3_spine_next"; const out = [], fresh = JSON.parse(JSON.stringify(snapshotState()));
  const refused = { amara: "shut", jiro: "his", sela: "held", vess: "talked" }, trusted = { amara: "beer", jiro: "list", sela: "hands", vess: "word" };
  for (const who of Object.keys(OWN_ALARMS)) for (const orders of ["big", undefined]) for (const level of ["wary", "unsure", "trusts"]) {
    const id = OWN_ALARMS[who], begin = () => { __op.start({ embryos: 60 }, { orders, own: id, vault_sacrifice: "split" }); __op.make(who, level); state.flags.lives_next = "act3_spine_next"; state.scene = id; };
    begin(); const list = weighedChoices(id, scenes[id].choices), open = list.filter(choiceIsOpen), shut = list.filter(c => !choiceIsOpen(c)), key = c => c.flag[id];
    const sums = open.map(c => ["integrity", "cohesion", "supplies", "embryos"].map(k => (c.effects || {})[k] || 0).join());
    const row = { at: [who, orders || "old", level].join("/"), level: opinionOf(who), want: level, text: scenes[id].text, open: open.map(key), shut: shut.map(c => [key(c), formatRequiresReason(c.requires)]), no: opinionRefusal(who), refused: refused[who], trusted: trusted[who],
      asks: (scenes[id].asks() || []).map(a => a.answer), same: orders ? sums.length - new Set(sums).size : 0, prices: sums, wrong: [], after: [] };
    if (open.some(c => c.next !== "lives_back" || whoDiesOf(c).length)) row.wrong.push("an answer that kills, or leads somewhere else");
    for (const answer of open.map(key)) { begin(); makeChoice(weighedChoices(id, scenes[id].choices).find(c => key(c) === answer)); cancelCinematic();
      if (!LIVING_CREW_KEYS.every(isAlive)) row.wrong.push(answer + ": somebody died");
      if (["integrity", "supplies", "cohesion"].some(k => state[k] < 0) || state.flags[id] !== answer) row.wrong.push(answer + ": not what was ordered");
      if (!validImportedSnapshot({ ...fresh, flags: { [id]: answer } })) row.wrong.push(answer + ": a save that can't be opened");
      const back = scenes[id + "_after"].text; if (/undefined|null|NaN/.test(back)) row.wrong.push(answer + ": a gap later"); row.after.push(back); }
    // A ship that can hardly pay: whenever the alarm comes, there's an answer left.
    let came = 0; for (const integrity of [10, 12, 13, 15, 40]) for (const supplies of [0, 3, 6, 40]) for (const cohesion of [0, 3, 40]) for (const embryos of [20, 80]) {
      begin(); delete state.flags.lives_next; Object.assign(state, { integrity, supplies, cohesion, embryos, scene: "crew_walk" }); if (!alarmDue(who, "act3_vault_face") && !alarmDue(who, "act3_reckoning_pattern")) continue;
      came++; if (!weighedChoices(id, scenes[id].choices).some(choiceIsOpen)) row.wrong.push(["stuck with", integrity, supplies, cohesion, embryos].join(" ")); }
    if (!came) row.wrong.push("it never came to a poor ship"); out.push(row);
  }
  return out;
});
for (const d of own) {
  assert.deepEqual(d.wrong, [], d.at); assert.equal(d.level, d.want, d.at); assert.equal(d.same, 0, `${d.at}: two orders with the same numbers`);
  assert.deepEqual(d.shut, d.want === "wary" ? [[d.refused, d.no]] : [], `${d.at}: what is refused`);
  assert.equal(d.open.includes(d.trusted), d.want === "trusts", `${d.at}: the way that only somebody who trusts you has`); assert.equal(d.open.length, { wary: 2, unsure: 3, trusts: 4 }[d.want], d.at);
  assert.equal(d.asks.length, d.want === "wary" ? 1 : 0, `${d.at}: asking why`); assert.ok(d.text.split(/\s+/).length <= 115, `${d.at}: ${d.text.split(/\s+/).length} words`);
}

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
  assert.equal(/So the ship can get there, and it can't land/.test(l.text), l.no.length > 2, `${l.at}: what the order can end in`);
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
if (process.argv.includes("--show")) { for (const d of door.filter(d => !d.at.endsWith("true"))) console.log(`\n### ${d.at}\n${d.text}\n> ${d.open.join("\n> ")}\nASK ${JSON.stringify(d.asks?.[1] || "")}`); for (const l of last) console.log(`\n### ${l.at}\n${l.text}\nASK ${JSON.stringify(l.ask)}\nEND ${l.line}`); for (const d of own.filter(d => /big/.test(d.at))) console.log(`\n### ${d.at}\n${d.text}\n> ${d.open.map((o, i) => `${o} ${d.prices[i]}`).join("\n> ")}\nSHUT ${JSON.stringify(d.shut)}\nASK ${JSON.stringify(d.asks)}`); for (const d of more.filter(d => /big/.test(d.at) && (d.at.endsWith("false") || /wary/.test(d.at)))) console.log(`\n### ${d.at}\n${d.text}\n> ${d.open.join("\n> ")}\nSHUT ${JSON.stringify(d.shut)}\nASK ${JSON.stringify(d.asks)}`); }
console.log(`PASS opinions: ${door.length} times at Station B-four, ${more.length} with Lena, Mira and Tomas, ${own.length} with Amara, Jiro, Sela and Vess, ${last.length} last orders, and their pages`);
