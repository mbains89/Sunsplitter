// SUN-OVERRULED-01 (L-085) — the crew vote against an order (src/scenes-130.js). Drives the real scripts through simulate.loadGame. Checks that:
//   1. the vote comes once, between the vault order and the late crisis, with four people or more, and never in an older save;
//   2. three runs in a row are asked about three different orders, and without Elias nobody asks about the keys;
//   3. it's always carried, everybody alive is counted once, and people who trust the Commander keep their hands down;
//   4. every answer pays what it says, sends the run on and survives Continue, with nothing left as well;
//   5. what comes of it is there four nights later, or not at all when too few are left, and has its line at the last order and in the ending;
//   6. SUN-VOTE-REASONS-01: what they bring up is something the Commander did in this run, no two of them bring up the same thing,
//      and every line can be got;
//   7. nobody dead is named, and Sela never shortens a word.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], CALL = "act3_lethal_mira_board", LATE = "act3_crisis_declare", value = v => typeof v === "function" ? v() : v;
  const TELL = { 1: "b", 2: "a", 3: "a" };
  const clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, old = false, stats = {}, trust, round = 1 } = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); if (trust !== undefined) for (const w of ALL) state.trust[w] = trust; if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { crisisPath: null, integrity: 50, supplies: 40, cohesion: 50, scene: "act3_spine_next" }, stats);
    Object.assign(state.flags, { telling: TELL[round], round: String(round), hour: "lena", lull: "sat", call_now: "mira", vault_sacrifice: "living", elias_power: "high", lives_draw: "none" }, flags); lateWear = () => {}; };
  const show = id => { clear(); showScene(id); return state.scene; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : isAlive(l.who) ? l.text : "").join("\\n");
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const r = { due: {}, errors: [], rows: [], motions: {}, counts: [], ends: [] };
  const at = (name, o, to = CALL) => { start(o); r.due[name] = show(to) === "hands_up"; };
  at("call", {}); at("too early", { flags: { vault_sacrifice: undefined } }); at("after the crisis", { stats: { crisisPath: "breath" } }); at("three left", { dead: ALL.slice(3) }); at("four left", { dead: ALL.slice(4) });
  at("twice", { flags: { vote: "warm" } }); at("old", { old: true }); at("elsewhere", {}, "offshift_open");
  for (const [name, o] of Object.entries({ first: { round: 1 }, second: { round: 2 }, third: { round: 3 }, "cold ring": { round: 1, flags: { vault_sacrifice: "future" } }, "second without Elias": { round: 2, dead: ["elias"] } })) { start(o); r.motions[name] = handsMotion(); }
  const casts = [[], ["elias"], ["sela", "jiro"], ["lena", "tomas", "amara", "mira"], ["elias", "jiro", "mira"]];
  const add = (at, dead, text, choices) => r.rows.push({ at, dead, all: [text, ...choices.map(c => c.text + "\\n" + said(c))].join("\\n") });
  for (const dead of casts) for (const trust of [0, 45, 100]) for (const [round, flags] of [[1, {}], [1, { vault_sacrifice: "future" }], [2, {}], [2, { elias_power: "limited" }], [3, { stores: "vote" }]]) {
    start({ dead, trust, round, flags }); const motion = handsMotion(), { all, up, down } = handsVoters(motion); r.counts.push({ trust, motion, all: all.length, up: up.length, down: down.length, right: all.every(isAlive) && new Set([...up, ...down]).size === all.length });
    add([motion, trust].join(" "), dead, value(scenes.hands_up.text), value(scenes.hands_up.choices));
    for (const vote_how of Object.keys(HANDS_END)) { Object.assign(state.flags, { vote: motion, vote_how }); const choices = value(scenes.hands_after.choices); add([motion, vote_how, "after"].join(" "), dead, value(scenes.hands_after.text), choices);
      if (choices.map(c => c.flag.vote_end).join() !== HANDS_END[vote_how].join()) r.errors.push(vote_how + ": not the answers on the list");
      for (const vote_end of HANDS_END[vote_how]) { state.flags.vote_end = vote_end; add("last " + vote_end, dead, handsFinalLine(), []); r.ends.push({ vote_end, line: handsEndingLine() }); } delete state.flags.vote_end; } }
  for (const vote_end of Object.values(HANDS_END).flat()) { start({ dead: ALL.slice(1), flags: { vote: "warm", vote_end } }); add("alone " + vote_end, ALL.slice(1), handsEndingLine(), []); }
  const play = (from, id, n, o, name) => { start(o); if (show(from) !== id) { r.errors.push(name + ": went to " + state.scene); return; } saveGame(); const was = document.getElementById("story").innerHTML; if (!reload() || state.scene !== id) r.errors.push(name + ": Continue lost it"); if (document.getElementById("story").innerHTML.length !== was.length) r.errors.push(name + ": Continue changed it");
    const c = value(scenes[id].choices)[n], before = ["integrity", "cohesion", "supplies"].map(k => state[k]); if (!canAffordEffects(c.effects || {})) return; clear(); makeChoice(c);
    ["integrity", "cohesion", "supplies"].forEach((k, i) => { if (state[k] !== before[i] + statChange(k, (c.effects || {})[k] || 0, before[i])) r.errors.push(name + ": paid " + k + " wrong for " + c.text); });
    if (state.flags.lives_next !== undefined || !scenes[state.scene] || state.scene === id) r.errors.push(name + ": went on to " + state.scene);
    for (const [k, v] of Object.entries(c.flag)) { if (state.flags[k] !== v) r.errors.push(name + ": no " + k); } if (!reload() || Object.entries(c.flag).some(([k, v]) => state.flags[k] !== v)) r.errors.push(name + ": lost on Continue"); };
  for (const stats of [{}, { integrity: 1, cohesion: 0, supplies: 0 }]) for (const round of [1, 2, 3]) for (let n = 0; n < 3; n++) { play(CALL, "hands_up", n, { stats, round }, "vote " + round + n);
    for (const vote_how of Object.keys(HANDS_END)) play(LATE, "hands_after", n, { stats, round, flags: { quarrel_for: "half", vote: "warm", vote_how } }, "after " + vote_how + n); }
  // What they bring up. Every speaker, for and against, over runs that differ in what was done.
  const heard = new Set(), rnd = seededRandom(7), one = list => list[Math.floor(rnd() * list.length)], rows = Object.values(HANDS_PAST).flatMap(side => Object.values(side).flat());
  for (let i = 0; i < 6000; i++) {
    const crisis = one(["vent", "cut", "self", "lent"]), burn = one(["stale", "extra", "verified"]), seed = one(["manifest_lie", "manifest_exposed"]);
    start({ dead: crisis === "vent" ? ["amara", "sela"] : [], flags: { crisis, ring: one({ vent: ["named", "fault", "carried"], cut: ["sela", "amara", "both"], self: ["mask_sela", "mask_amara", "mask_kept"], lent: ["slept_you", "slept_elias", "slept_none"] }[crisis]), rourke: one(["stopped", "stayed", "tried", "ignored"]), leadership: one(["together", "hard", "watch"]),
      stores: one(["seize", "ignore", "vote"]), power: one(["cut", "burn", "risk"]), priority: one(["repairs", "ration", "planet"]), said_mass: one(["fine", "much", undefined]), [seed]: true, margin_committed: true, ...(i % 7 ? {} : { others: "askhim" } /* a later run's order, src/other-orders.js */), ...(burn === "stale" ? { burn_unverified: true } : burn === "extra" ? { margin_spent_extra: true } : {}) } });
    for (const who of ALL) state.trust[who] = one([20, 60, 95]);
    const motion = handsMotion(), { up, down } = handsVoters(motion), spoken = handsSpoken(motion, up, down), lines = [...spoken.up, spoken.down], about = lines.map(t => (rows.find(row => row[2] === t) || [])[0]).filter(Boolean);
    if (new Set(about).size !== about.length) r.errors.push("two bring up " + about.join()); if (!lines.every(t => !t || value(scenes.hands_up.text).includes(t))) r.errors.push("not on the screen");
    lines.forEach(t => heard.add(t));
  }
  r.never = rows.map(row => row[2]).filter(t => !heard.has(t)); r.past = rows.length;
  start({ flags: { rourke: "stopped" } }); r.lena = handsSpoken("warm", ["elias", "lena", "mira"], []).up; delete state.flags.rourke; r.plain = handsSpoken("warm", ["elias", "lena", "mira"], []).up.join() === HANDS_UP.warm.lena + "," + HANDS_UP.warm.mira;
  start({ stats: { integrity: 1, cohesion: 0, supplies: 0 } }); show(CALL); r.open = document.getElementById("choices").children.filter(b => !b.disabled).length;
  start({ dead: ALL.slice(2), flags: { vote: "warm", vote_how: "live" } }); r.few = show(LATE);
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.due, { call: true, "too early": false, "after the crisis": false, "three left": false, "four left": true, twice: false, old: false, elsewhere: false });
assert.deepEqual(out.motions, { first: "warm", second: "keys", third: "aloud", "cold ring": "cold", "second without Elias": "aloud" });
assert.ok(out.open >= 1); assert.notEqual(out.few, "hands_after");
for (const { trust, motion, all, up, down, right } of out.counts) { const at = `${motion}, trust ${trust}: ${up} of ${all}`; assert.ok(right && up + down === all && up > all / 2, at); if (trust === 100) assert.equal(down, Math.floor((all - 1) / 2), at); if (!trust) assert.equal(down, 0, at); }
assert.deepEqual(out.never, [], "a line that nobody can get");
assert.match(out.lena[0], /that first day/); assert.doesNotMatch(out.lena[1], /that first day|said to stop/); assert.ok(out.plain, "with nothing to bring up, they talk about the order");
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const { at, dead, all } of out.rows) {
  assert.ok(all.trim() || at.startsWith("last"), `${at} without ${dead}: nothing`); assert.doesNotMatch(all, /undefined|\[object|\bNaN\b|\bnull\b|\u2014/, `${at} without ${dead}`);
  for (const who of dead) assert.ok(!all.includes(NAMES[who]), `${at}: ${who} is dead`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"|(?<=^Sela: ).*$/gm)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
assert.equal(new Set(out.ends.filter(e => e.line).map(e => e.vote_end)).size, 9);
if (process.argv.includes("--print")) for (const { at, dead, all } of out.rows) console.log(`\n=== ${at} without ${dead}\n${all}`);
console.log(`SUN-OVERRULED PASS: ${out.counts.length} votes, ${out.rows.length} readings`);
