// SUN-LAST-STRETCH-01 — the end of a run builds to the last order: what the crew still owe you is told before the supper, and spread out. Drives the
// real scripts through simulate.loadGame. Checks that:
//   1. at the last place before the supper everything still owed is told, one after the other, and then the supper comes. Continue in the middle loses none of it;
//   2. it is never the same person twice running while there's anybody else, and before the last place no more than two come together;
//   3. once the supper has begun nobody has a story, whatever is owed;
//   4. a second half may come in the corridor already, two hours after the last first half, and not behind another story;
//   5. the dream comes before you tell them in every ending of the evening;
//   6. in whole runs, 2 and 3 hold, and nearly every story that was begun is finished;
//   7. the scenes rewritten for a second run still hold what the rest of the game leans on.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; }, errors = [], r = { back: {}, runs: 0, begun: 0, ended: 0, spread: {}, text: {} };
  const start = ({ dead = [], flags = {}, late = true } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of dead) kill(w, "test"); delete state.dying.lena;
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, embryos: 60, scene: "crew_walk" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling: "b", months: "watch", list_held: "asked", list_told: "all", list_chart: "read", frame: "mine", names_up: "ours", vault_sacrifice: "split", reply: "read" }, flags);
    if (late) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; } };
  const show = id => { clear(); showScene(id); return state.scene; };
  const pick = n => { const c = value(scenes[state.scene].choices)[n]; clear(); makeChoice(c); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const OWED = { tap: "wrench", tap_over: "game", tap_by: "elias-tomas-jiro", rob: "glue", rob_say: "won", coat: "tape", pot: "kept", jiro_gap: "kept", tune: "fast", jar: "noise", words: "supper", blue: "blue" };
  const person = id => LIVES_SECOND[id];

  // 1 and 2
  for (const id of Object.keys(LIVES_SECOND)) if (!LIVES_BEATS[id] || !scenes[id]) errors.push(id + " isn't a moment");
  for (const dead of [[], ["elias"], ["mira"], ["tomas"], ["elias", "mira", "tomas"], ["jiro", "vess", "amara", "sela"]]) for (const again of [false, true]) {
    start({ dead, flags: { ...OWED, junctionChoice: "none" } }); state.scene = "offshift_open"; const owed = livesOwed("faction_split"), told = []; show("faction_split");
    for (let i = 0; i < 20 && state.scene !== "faction_split"; i++) { told.push(state.scene); if (again && (saveGame(), !reload() || state.scene !== told[told.length - 1])) errors.push(dead + ": Continue lost " + told[told.length - 1]); pick(0); }
    if (state.scene !== "faction_split" || new Set(told).size !== told.length || owed.some(id => !told.includes(id))) errors.push(dead + ": owed " + owed + " and told " + told); if (owed.length < 4) errors.push(dead + ": only " + owed);
    for (const id of told) if (person(id) === undefined) errors.push(id + " isn't in the list"); if (state.flags.lives_more || state.flags.lives_next) errors.push(dead + ": still looking");
    told.forEach((id, i) => { if (i && person(id) === person(told[i - 1]) && told.slice(i).some(later => person(later) !== person(id))) errors.push(dead + ": " + told[i - 1] + " and then " + id); });
    if (!again && !dead.length) r.last = told.length;
    show("dream_again"); show("sun_payoff"); if (state.scene !== "sun_payoff") errors.push("before the knife: " + state.scene); }
  start({ flags: OWED }); show("aftermath_seal"); r.two = [state.scene]; for (let i = 0; i < 6 && state.scene !== "aftermath_seal"; i++) r.two.push(pick(0));

  // 3
  for (const id of ["reply_ready", "reckon_ask", "reckon_confess", "reckon_summary", "ship_asks", "sun_payoff", "final_choice"]) { start({ flags: { ...OWED, junctionChoice: "none" } }); if (!scenes[id]) continue; if (livesHandoff(id) !== id) errors.push("in front of " + id + ": " + livesHandoff(id)); }

  // 4
  for (const doors of [1, 2, 3]) { start({ late: false, flags: { pot: "kept", his_at: 1, words: "supper", tune: "fast", jar: "noise", blue: "blue", her_at: 9, band_at: 9 } }); ["warmth_meal", "warmth_music", "warmth_laughter"].slice(0, doors).forEach(key => { state.flags[key] = true; });
    r.back[doors] = LIVES_BEATS.pot_up.due("act3_spine_next"); state.scene = "lives_back"; if (LIVES_BEATS.pot_up.due("act3_spine_next")) errors.push("straight behind another story"); }

  // 5
  r.dream = MATTER_PLACES.three.includes("reckon_confess");

  // 6
  const FIRST = { tap: "tap_end", rob: "rob_end", lander: "lander_end", coat: "coat_end", pot: "pot_end", jiro_gap: "star", tune: "tune_end", jar: "jar_end", words: "words_end", blue: "blue_end" };
  for (let seed = 1; seed <= 60; seed++) {
    Math.random = seededRandom(seed * 7919); beginFreshCampaign({}); Object.assign(state.flags, [{ round: "1", telling: "b" }, { round: "2", telling: "a" }, { round: "3", telling: "b" }][seed % 3]); const trail = [];
    let supper = -1, order = -1, late = -1;
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) {
      trail.push(state.scene); if (state.scene === "faction_split" && state.flags.junctionChoice && state.crisisPath) supper = i; if (late < 0 && (state.flags.breath_answer || state.flags.custody_answer)) late = i; if (state.scene === "final_choice" && order < 0) order = i;
      const all = value(scenes[state.scene].choices).filter(choiceIsOpen), nice = all.filter(c => c.text !== SPINE_LEAVE), open = nice.length ? nice : all; if (!open.length) { errors.push(seed + ": stuck at " + state.scene); break; }
      clear(); makeChoice(open[Math.floor(Math.random() * open.length)]); }
    if (state.scene !== "ending_check") { errors.push(seed + ": no ending"); continue; } r.runs++;
    if (supper >= 0) for (const id of trail.slice(supper)) if (LIVES_SECOND[id]) errors.push(seed + ": " + id + " after the supper");
    let run = 0, most = 0; trail.slice(late < 0 ? trail.length : late).forEach(id => { run = LIVES_SECOND[id] ? run + 1 : 0; most = Math.max(most, run); }); r.spread[most] = (r.spread[most] || 0) + 1;
    if (order >= 0) for (const [first, end] of Object.entries(FIRST)) if (state.flags[first]) { r.begun++; r.ended += !!state.flags[end]; } }

  // 7
  for (const id of ["vess_offer", "tomas_break", "offshift_open", "lena_last_hour"]) { start({ flags: { round: "2", telling: "a" } }); r.text[id] = [value(scenes[id].text), ...value(scenes[id].choices).flatMap(c => [c.text, ...[].concat(c.reply || []).map(l => l.text || l)])].join("\\n"); }
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 25) });
})())`, 120_000));

assert.deepEqual(out.errors, []);
assert.ok(out.last >= 6, `${out.last} at the last place`);
assert.equal(out.two.length, 3, `two share a place, and then it goes on: ${out.two}`); assert.equal(out.two[2], "aftermath_seal");
assert.deepEqual(out.back, { 1: false, 2: false, 3: true }); assert.equal(out.dream, true);
assert.equal(out.runs, 60); assert.ok(out.ended / out.begun > 0.85, `${out.ended} of ${out.begun} stories finished`);
assert.ok(Object.entries(out.spread).filter(([n]) => n > 2).reduce((sum, [, runs]) => sum + runs, 0) <= 9, `three or more together in too many runs: ${JSON.stringify(out.spread)}`);
for (const [id, text] of Object.entries(out.text)) assert.doesNotMatch(text, /undefined|NaN|\[object|—| {2}|\n{3}/, id);
console.log(`last stretch: OK (${out.runs} whole runs, ${out.ended} of ${out.begun} stories finished, none after the supper; most together ${JSON.stringify(out.spread)})`);
