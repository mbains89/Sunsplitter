// SUN-LET-THEM-TALK-01 — in four group scenes the Commander can say nothing (src/scenes-142.js). Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. the offer is the last button of its scene, costs nothing, and isn't there in an older run or without somebody it needs;
//   2. every order on the way leaves for where the scene itself was going, can be pressed with next to nothing, and survives Continue;
//   3. the talk is two screens at most, always with an order left, and a reload in the middle shows the same screen;
//   4. nobody who is dead or not aboard is named, Sela never shortens a word, and the handsets have their line in the ending.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"], value = v => typeof v === "function" ? v() : v, story = document.getElementById("story");
  const FROM = { stores: {}, coolant: {}, brief: { late: ["jiro", "tomas"] }, door: { late: LATE, telling: "a" }, sit: { late: LATE, round: "3" }, count: { late: LATE, telling: "b" } };
  const r = { errors: [], rows: [], ends: new Set() }, clear = () => { document.getElementById("choices").children = []; };
  const start = (key, { dead = [], flags = {}, old } = {}) => { const { late = [], telling = "b", round } = FROM[key]; localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of late) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 80, crisisPath: late.includes("vess") ? "breath" : null }); for (const w of ALL) state.trust[w] = 60;
    Object.assign(state.flags, { telling, priority: "repairs", elias_power: "high", vess_bunk: "granted", position_certain: true, junctionChoice: "none", vault_sacrifice: late.length ? "split" : undefined }, round ? { round } : {}, { stores_who: "mira-sela" }, old ? {} : { act1_left: "none", calls_left: "none" }, flags);
    lateWear = () => {}; if (["door", "sit", "count"].includes(key)) state.flags.lives_next = "faction_split"; clear(); showScene(TALKS[key].from, { skipOnEnter: true, firstView: true }); };
  const offer = () => value(scenes[state.scene].choices).at(-1), press = c => { clear(); makeChoice(c); };
  const reload = () => { saveGame(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  for (const key of Object.keys(TALKS)) {
    const { from, who, says } = TALKS[key], home = () => { const c = value(scenes[from].choices); return new Set(c.map(x => x.next)); };
    start(key, { old: true }); if (value(scenes[from].choices).some(c => c.next === "talk_on")) r.errors.push(key + ": offered in an older run");
    start(key, { dead: [who[0]] }); if (value(scenes[from].choices).some(c => c.flag && c.flag.talk === key + "-1")) r.errors.push(key + ": offered without " + who[0]);
    for (const flags of [{}, { elias_power: "limited", stores_who: "lena-amara" }]) for (const dead of [[], ALL.filter(w => !who.includes(w))]) for (let stop = 1; stop <= says.length; stop++) for (let n = 0; n < 4; n++) {
      start(key, { flags, dead }); const at = [key, stop, n, dead.length].join(" "), first = offer(), before = [state.integrity, state.supplies, state.cohesion].join(), leaves = home();
      if (!first || first.next !== "talk_on" || first.effects) { r.errors.push(at + ": no offer in " + state.scene); continue; }
      press(first); if (stop === 2) press(offer());
      if (state.scene !== "talk_on" || state.flags.talk !== key + "-" + stop || before !== [state.integrity, state.supplies, state.cohesion].join()) r.errors.push(at + ": at " + state.scene + " " + state.flags.talk);
      const was = story.innerHTML; if (!reload() || state.scene !== "talk_on" || !story.innerHTML.endsWith(was.slice(-200))) r.errors.push(at + ": another screen after Continue");
      const list = value(scenes.talk_on.choices), text = value(scenes.talk_on.text); if (!list.some(choiceIsOpen)) r.errors.push(at + ": nothing to press");
      if (list.some(c => c.next === "talk_on") !== (stop < says.length)) r.errors.push(at + ": says nothing " + stop);
      const c = list.filter(x => x.next !== "talk_on")[n]; r.rows.push({ at, dead: [...dead, ...LATE.filter(w => !(FROM[key].late || []).includes(w))], all: [text, c && choiceHasItsPeople(c) ? c.text : "", ...[].concat(c && c.reply || []).filter(l => typeof l === "string" || isAlive(l.who)).map(l => l.text || l)].join("\\n") });
      if (!c || !choiceIsOpen(c)) continue;
      if (!leaves.has(c.next)) r.errors.push(at + ": leaves for " + c.next);
      press(c); if (c.next === "lives_back" ? ["talk_on", "both_right"].includes(state.scene) : !scenes[state.scene]) r.errors.push(at + ": went on to " + state.scene);
      for (const [k, v] of Object.entries(c.flag || {})) if (state.flags[k] !== v) r.errors.push(at + ": no " + k); if (state.flags.both) r.ends.add(state.flags.both);
      if (!reload()) r.errors.push(at + ": lost on Continue");
    }
  }
  start("door", { flags: { both: "door_talk" } }); r.line = bothEndingLine(); start("count"); const c = value(TALKS.count.says[1].orders)[0]; r.count = c.flag.both;
  return { ...r, ends: [...r.ends] };
})())`, 60_000));

assert.deepEqual(out.errors, []);
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const { at, dead, all } of out.rows) {
  assert.doesNotMatch(all, /undefined|\[object|\bNaN\b|\bnull\b|\u2014/, at);
  for (const who of dead) assert.ok(!all.includes(NAMES[who]), `${at}: ${who} isn't there`);
  for (const [line] of all.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
assert.ok(out.ends.includes("door_talk") && out.ends.length > 7, out.ends.join()); assert.match(out.line, /handset/); assert.equal(out.count, "count_off");
if (process.argv.includes("--print")) { const seen = new Set(); for (const { at, all } of out.rows) if (!seen.has(all)) { seen.add(all); console.log(`\n=== ${at}\n${all}`); } }
console.log(`SUN-LET-THEM-TALK PASS: ${out.rows.length} readings of six talks`);
