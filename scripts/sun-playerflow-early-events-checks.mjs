// SUN-EARLY-EVENTS-01 (L-067): five more events before the lower ring fails, and a run draws the Deck 4 seal and three of eight.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every way through each event pays what it says, writes its flag, goes on to the next event, imports and survives Continue;
//   2. nobody dead or not yet aboard is named, and every screen has a free way on with nothing left in the stores;
//   3. a run draws four, always the seal, never one of the other three that last run had, and in time all nine;
//   4. time_pass and the endings remember each answer, never name the dead, and say nothing in a run that had none;
//   5. the later scenes read well in a run that never had the bus, the stores or the coolant.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
rt.evaluate(`LIVES_BEATS.sofa.due = () => false;`); // SUN-MEN-EARLY-01: it comes among these, and has a check of its own
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], METERS = ["supplies", "cohesion", "integrity", "embryos"], ALL = ["elias", "mira", "lena", "amara", "sela", "tomas", "jiro", "vess"];
  const EARLY = { mouse: ["event_mouse"], course: ["event_course", "course_test"], cold: ["event_cold", "cold_night"], birthday: ["event_birthday"], hum: ["event_hum"],
    knock_out: ["event_knock_out"], spin: ["event_spin"], water: ["event_water"] }, ALARMS = ["knock_out", "spin", "water"]; // SUN-EARLY-DANGERS-01: only in a run with big orders, and only with all five aboard
  const FLAG = { course: "course_done", knock_out: "live_charge", spin: "too_fast", water: "bad_water" }, walks = {};
  const start = (key, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, o.stats); state.scene = "lead_prompt"; state.flags.act1_left = state.flags.act1_drawn = key + "-seal"; };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n"), flat = () => text().replace(/\\s+/g, " ").trim();
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => scenes[state.scene].choices.filter(c => !c.alive || isAlive(c.alive));
  const casts = [{}, { dead: ["mira", "lena"] }, { dead: ["elias", "sela"] }, { dead: ["amara"] }, { dead: ["elias", "mira", "lena", "amara", "sela"], stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } }];
  let answers = 0;
  for (const [key, ids] of Object.entries(EARLY)) { walks[key] = new Set();
    for (const o of ALARMS.includes(key) ? [{}, { stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } }] : casts) { const aboard = ALL.slice(0, 5).filter(w => !(o.dead || []).includes(w));
      const go = trail => { start(key, o); if (ALARMS.includes(key)) state.flags.orders = "big";
        // Below the floor the first event in the written order comes first, so the seal is taken out of the way.
        state.flags.act1_left = key; show("power_crisis");
        for (const n of trail) { const c = list()[n], was = METERS.map(k => state[k]), from = state.scene; document.getElementById("choices").children = []; makeChoice(c); answers++;
          METERS.forEach((k, i) => { if (state[k] !== Math.max(0, Math.min(100, was[i] + statChange(k, (c.effects || {})[k] || 0, was[i])))) errors.push(from + " paid " + k + " wrong for " + c.text); });
          const seen = flat(), raw = (persistSave({ silent: true }), localStorage.getItem(SAVE_KEY)), at = state.scene; resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
          if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
        if (!ids.includes(state.scene)) { if (state.scene !== "time_pass") errors.push(key + " leads to " + state.scene); if (!state.flags[FLAG[key] || key]) errors.push(key + " left no answer");
          if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(key + " does not import"); walks[key].add(state.flags[FLAG[key] || key]); return; }
        if (/undefined|\\[object|null|—/.test(text())) errors.push("text at " + state.scene);
        for (const w of ALL) if (!aboard.includes(w) && text().includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
        for (const c of list()) for (const line of c.reply || []) for (const w of ALL) if (!c.alive && String(line).includes(crew[w].first)) errors.push(w + " is named in an open reply on " + state.scene);
        if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
        list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); } }

  const drawn = {}; let was = null; localStorage.clear(); resetRunState();
  for (let i = 0; i < 40; i++) {
    if (i % 3 === 2) state.flags = {}; // only the saved run is left to ask
    beginFreshCampaign({ persist: true, slot: 1 });
    const now = state.flags.act1_drawn.split("-");
    if (now.length !== 4 || new Set(now).size !== 4 || !now.includes("seal") || state.flags.act1_left !== state.flags.act1_drawn) errors.push("drew " + now);
    if (was && now.some(k => k !== "seal" && was.includes(k))) errors.push("run " + i + " repeats: " + was + " then " + now);
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a new run does not import");
    for (const k of now) drawn[k] = 1; was = now;
  }

  const says = {}, answersOf = { mouse: ["trapped", "berthed", "free"], course_done: ["all", "you", "broken"], cold: ["together"], birthday: ["cake", "answered"], hum: ["kept", "tuned"],
    live_charge: ["a", "b", "c"], too_fast: ["a", "b", "c"], bad_water: ["a", "b", "c"] };
  for (const [flag, ways] of Object.entries(answersOf)) for (const way of ways) { start("seal"); state.flags[flag] = way; const line = earlyEventsText().trim(); if (!line) errors.push("nothing said for " + flag + " " + way);
    show("time_pass"); if (!flat().includes(line)) errors.push("time_pass leaves out " + flag + " " + way); says[line] = 1;
    const end = earlyEventsEndingLine("Still Burning"); if (end && !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(end)) errors.push("the ending leaves out " + flag + " " + way); }
  for (const who of Object.keys(COLD_BESIDE)) { start("seal"); Object.assign(state.flags, { cold: "together", cold_by: who }); if (!earlyEventsEndingLine().includes(crew[who].first)) errors.push("the ending forgets " + who);
    kill(who, "test"); if (earlyEventsEndingLine().includes(crew[who].first)) errors.push("the ending names the dead: " + who); }
  for (const [flag, who] of Object.entries(EARLY_ALARM_OF)) for (const way of ["a", "b", "c"]) { start("seal"); state.flags[flag] = way; if (LEFT_LINES[who](state.flags) !== EARLY_ALARM_LATER[flag].late[way]) errors.push(who + " says nothing of " + flag + " " + way);
    kill(who, "test"); if ((earlyEventsText() + earlyEventsEndingLine()).includes(crew[who].first)) errors.push("the dead are named after " + flag + " " + way); }
  start("seal"); if (earlyEventsText() || earlyEventsEndingLine("Landfall")) errors.push("something remembered in a run that had none");
  // a run without the bus, the stores or the coolant
  for (const id of ["time_pass", "crisis", "act3_lethal_mira_board", "seal_or_food"]) { start("mouse"); show(id); if (/undefined|\\[object|tank was split|tins/.test(text())) errors.push(id + " remembers what never happened"); }
  return { errors: [...new Set(errors)].slice(0, 15), answers, drawn: Object.keys(drawn).length, lines: Object.keys(says).length, walks: Object.fromEntries(Object.entries(walks).map(([k, s]) => [k, [...s].sort().join()])) };
})())`, 60_000));
assert.deepEqual(out.errors, []);
assert.deepEqual(out.walks, { mouse: "berthed,free,trapped", course: "all,broken,you", cold: "ice,together,vault", birthday: "answered,cake,off", hum: "kept,mended,tuned", knock_out: "a,b,c", spin: "a,b,c", water: "a,b,c" });
assert.equal(out.drawn, 9, "forty runs draw every event");
assert.equal(out.lines, 20, "each answer has its own line");
console.log(`PASS sun-playerflow-early-events (${out.answers} answers, 9 events, 40 draws)`);
