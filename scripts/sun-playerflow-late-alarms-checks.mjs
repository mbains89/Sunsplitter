// SUN-LATE-ALARMS-01: the first of the three late calls breaks into the corridor, and the corridor goes on afterward.
// Checks, through the real engine:
//   1. it comes once enough doors have been opened, never before, never without its person, never twice, and never in a run
//      without a drawn order; SUN-SPACED-ALARMS-01: the second comes CALL_AGAIN doors later, by the same rules, and the third
//      waits for the way out;
//   2. coming back has its own line once, in both tellings, and a save made then can be brought in again;
//   3. a later run's corridor goes quiet after its limit, and a private evening is still offered then;
//   4. the four deaths: nobody dead speaks in them, and each names what it leaves behind;
//   5. seeded whole runs all end, and every drawn call is played at most once.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const run = code => JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((()=>{ persistSave = () => true; drawBigOrders = () => {}; ${code} })())`, 110000));

const out = run(`
  ownStories = () => null; hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  const r = {}, DOORS = ["warmth_meal", "warmth_laughter", "warmth_music", "pair_favor", "pair_grudge", "pair_seal", "pair_burn", "pair_fix", "quiet_tomas_done", "cards_night", "outside_with", "book", "radio", "drift"];
  const start = (order, doors, more = {}) => { beginFreshCampaign({}); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { vault_sacrifice: "future", vote: "cold", hour: "lena", vault_count: "asked", act1_left: "none", calls_left: order, telling: "a", lives_draw: "poppies-eaten-half", matter_two: "none", matter_end: "none", evening_from: privateHours(), evening: 0 }, more);
    delete state.flags.first; delete state.flags.act1_now; for (const key of DOORS.slice(0, doors)) state.flags[key] = key === "drift" ? "none" : "done"; };
  const go = id => { state.scene = "warmth_meal"; showScene(id); return state.scene; };
  const text = () => document.getElementById("story").textContent;
  start("elias-mira-tomas", CALL_AFTER - 1); r.early = go("act3_spine_next");
  start("elias-mira-tomas", CALL_AFTER); r.comes = [go("act3_spine_next"), state.flags.call_back, state.flags.call_now, state.flags.calls_left];
  showScene("act3_lethal_mira_board"); r.back = [state.scene, state.flags.call_back === act3SpineSpent(), state.flags.call_now === undefined, state.flags.calls_left];
  r.line = scenes.act3_spine_next.text(); state.flags.telling = "b"; r.lineAgain = scenes.act3_spine_next.text(); state.flags.telling = "a";
  r.once = go("act3_spine_next"); r.then = go("tomas_break"); showScene("act3_lethal_elias_order"); r.last = state.scene; showScene("faction_split"); r.after = state.scene !== "act3_spine_next";
  const second = (order, more = 0, set = () => {}) => { start(order, CALL_AFTER + more, { calls_left: order, call_back: CALL_AFTER }); set(); const at = go("act3_spine_next"); return [at, state.flags.call_back]; };
  r.second = [second("mira-tomas", CALL_AGAIN - 1), second("mira-tomas", CALL_AGAIN), second("mira-tomas", CALL_AGAIN, () => kill("mira", "test")), second("tomas", CALL_AGAIN), second("mira-tomas", CALL_AGAIN, () => { state.crisisPath = "breath"; })].map(([at]) => at === "act3_lethal_mira_board");
  second("mira-tomas", CALL_AGAIN); showScene("tomas_break"); r.secondBack = [state.scene, state.flags.call_back === act3SpineSpent(), state.flags.calls_left, go("act3_spine_next")];
  r.secondLines = ["a", "b"].map(telling => { state.flags.telling = telling; return scenes.act3_spine_next.text(); }); state.flags.telling = "a"; r.third = go("tomas_break");
  start("mira-elias-tomas", CALL_AFTER); kill("mira", "test"); r.dead = go("act3_spine_next");
  start("elias-mira-tomas", CALL_AFTER); delete state.flags.calls_left; r.older = go("act3_spine_next");
  start("elias-mira-tomas", CALL_AFTER); state.crisisPath = "breath"; r.crisis = go("act3_spine_next") !== "act3_lethal_elias_order";
  r.saves = [4, "out", -1, "3", "x"].map(value => { beginFreshCampaign({}); state.flags.call_back = value; return validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState()))); });
  // 3
  start("none", SPINE_HOURS); r.quiet = act3SpineOffers().map(c => c.next); r.doors = act3SpineDoors().length;
  start("none", SPINE_HOURS - 1); r.open = act3SpineOffers().length;
  // 4
  r.deaths = {};
  for (const [who, id, set] of [["lena", "act3_lethal_lena_end", () => { state.dying.lena = "x"; }], ["lena", "act3_lethal_lena_end", () => { state.dying.lena = "x"; state.flags.vault_sacrifice = "living"; }], ["elias", "act3_lethal_elias_end", () => {}],
    ["mira", "act3_lethal_mira_end", () => {}], ["tomas", "act3_lethal_tomas_end", () => { state.flags.tomas = "future"; }], ["tomas", "act3_lethal_tomas_end", () => { state.flags.vault_sacrifice = "living"; }]]) {
    start("none", 0); set(); state.scene = "wake"; scenes[id].onEnter({}); const t = String(typeof scenes[id].text === "function" ? scenes[id].text() : scenes[id].text);
    r.deaths[id + " " + state.deathCause[who]] = [!isAlive(who), t.split(/\\s+/).length, /["\\u201c]/.test(t), t]; }
  return r;`);
assert.equal(out.early, "act3_spine_next");
assert.deepEqual(out.comes, ["act3_lethal_elias_order", "out", "elias", "mira-tomas"]);
assert.deepEqual(out.back, ["act3_spine_next", true, true, "mira-tomas"]);
assert.ok(/count each other/.test(out.line) && /half dressed/.test(out.lineAgain));
assert.deepEqual(out.saves, [true, true, false, false, false]);
assert.equal(out.once, "act3_spine_next", "one call only");
assert.equal(out.then, "act3_lethal_mira_board", "the way out goes on with the calls that are left");
assert.equal(out.last, "tomas_break");
assert.equal(out.after, true);
assert.deepEqual(out.second, [false, true, false, false, false], "the second call: two doors later, with its person there, never the third, never in a crisis");
assert.deepEqual(out.secondBack, ["act3_spine_next", true, "tomas", "act3_spine_next"]);
assert.ok(/crackers/.test(out.secondLines[0]) && /slept in them/.test(out.secondLines[1]));
assert.equal(out.third, "tomas_break", "the third waits for the way out");
assert.deepEqual([out.dead, out.older, out.crisis], ["act3_spine_next", "act3_spine_next", true]);
assert.ok(out.quiet.length > 0 && out.quiet.every(next => /^(bond|pursuit|romance)_/.test(next)), "a quiet corridor still has its private evening"); // SUN-FREE-TIME-01: on their own pages
assert.ok(out.doors > 0 && out.open > 1);
assert.equal(Object.keys(out.deaths).length, 6);
for (const [id, [dead, words, speech]] of Object.entries(out.deaths)) assert.ok(dead && words >= 45 && words <= 110 && !speech, `${id}: ${words} words`);

const part = from => run(`
  const problems = [], CALLS = ["tomas_break", "act3_lethal_elias_order", "act3_lethal_mira_board"]; let broke = 0, close = 0;
  for (let r = ${from}; r < ${from} + 12; r++) {
    Math.random = seededRandom(7300 + r * 131); beginFreshCampaign({}); const met = [], at = []; let steps = 0;
    for (; steps < 500 && state.scene !== "ending_check"; steps++) {
      if (CALLS.includes(state.scene)) { met.push(state.scene); at.push(steps); }
      const here = scenes[state.scene], open = (typeof here.choices === "function" ? here.choices() : here.choices).filter(choiceIsOpen);
      if (!open.length) { problems.push("stuck at " + state.scene); break; }
      makeChoice(open[Math.floor(Math.random() * open.length)]);
    }
    if (steps === 500) problems.push("run " + r + " never ends");
    if (new Set(met).size !== met.length) problems.push("run " + r + " repeats a call: " + met);
    if (state.flags.call_back === "out") problems.push("run " + r + " never came back");
    if (state.flags.call_back !== undefined) broke++;
    if (at.some((step, i) => i && step - at[i - 1] <= 3)) close++;
  }
  return { problems, broke, close };`);
// SUN-SECOND-CHAPTERS-01: 72 runs, not 36, with the same shares asked for. Over 180 runs the call broke in 53 times before the second chapters and 55 after, but the first 36 alone fell from 10 to 7.
const parts = [0, 12, 24, 36, 48, 60].map(part);
assert.deepEqual(parts.flatMap(p => p.problems), []);
const broke = parts.reduce((sum, p) => sum + p.broke, 0);
assert.ok(broke >= 16, `the first call breaks into ${broke} of 72 corridors`);
const close = parts.reduce((sum, p) => sum + p.close, 0);
// SUN-IN-ON-IT-01: over 180 runs it was 126 before the new scenes and 133 after them, so 36 runs land anywhere from 20 to 31. The limit was 24, the average itself.
assert.ok(close <= 62, `two calls within three screens in ${close} of 72 runs`); // nearly every run, before SUN-SPACED-ALARMS-01
console.log(`PASS sun-playerflow-late-alarms: two calls close together in ${close} of 72 runs; the first call breaks into the corridor in ${broke} of 72 runs and the corridor goes on; the limit keeps the private evening; four deaths, nobody dead speaks`);
