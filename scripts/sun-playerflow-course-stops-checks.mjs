// SUN-COURSE-STOPS-01 (L-066) — the hospital lighter and the twin's cargo section, two places on the course map.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every way through each stop goes by course_back to the vault, writes its flag, pays what it says and survives Continue;
//   2. nobody dead or never recovered is named or speaks aboard either one;
//   3. every screen has a free way on, with nothing left in the stores;
//   4. the endings remember each answer once, and a run that never went hears nothing.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  lateWear = () => {}; // the vault screen, which every stop leads to, wears the ship: that is sun-playerflow-tenser-numbers' to check
  const errors = [], walks = {}, STOPS = { lighter: ["stop_lighter", "lighter_ward", "lighter_book"], barge: ["stop_barge", "barge_aisle", "barge_lift"] };
  const HOME = "act3_vault_face"; // course_back sends a second stop on to the vault
  const ALL = ["elias", "mira", "lena", "amara", "sela", "tomas", "jiro", "vess"], LATE = ["tomas", "jiro", "vess"];
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of o.late || []) state.recovered[w] = true;
    for (const w of o.dead || []) kill(w, "test"); Object.assign(state, { integrity: 50, supplies: 30, cohesion: 40, embryos: 60 }, o.stats);
    Object.assign(state.flags, { course: "annex", course_leg: "second", course_marks: "tender-relay-lighter-barge" }); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => scenes[state.scene].choices.filter(x => !x.alive || isAlive(x.alive));
  const free = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const METERS = ["supplies", "cohesion", "integrity", "embryos"];
  const pick = c => { const before = METERS.map(k => state[k]), from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    if (state.scene === from) { errors.push("stuck on " + from + ": " + c.text); return false; }
        METERS.forEach((k, i) => { if (state[k] !== Math.max(0, Math.min(100, before[i] + statChange(k, (c.effects || {})[k] || 0, before[i])))) errors.push(from + " paid " + k + " wrong for " + c.text); }); return true; };
  const runs = [{ late: LATE }, {}, { late: LATE, dead: ["mira", "lena", "amara"] }, { dead: ["elias", "sela", "lena"] }, { dead: ["elias", "amara", "sela", "lena"], stats: { supplies: 0, integrity: 3, cohesion: 0, embryos: 0 } }];
  for (const [stop, ids] of Object.entries(STOPS)) { walks[stop] = new Set();
    for (const o of runs) { const aboard = ALL.filter(w => !(o.dead || []).includes(w) && (!LATE.includes(w) || (o.late || []).includes(w)));
      const go = trail => { start(o); show(ids[0]);
        for (const n of trail) { const from = state.scene; if (!pick(list()[n])) return; if (state.scene !== HOME) reload(from); }
        if (state.scene === HOME) { if (!state.flags[stop]) errors.push(stop + " came home without an answer"); walks[stop].add(state.flags[stop]); return; }
        if (!ids.includes(state.scene)) { errors.push("went astray to " + state.scene); return; }
        for (const w of ALL) if (!aboard.includes(w) && text().includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
        for (const c of list()) for (const line of [].concat(c.reply || [])) { if (line.who && !c.alive) for (const w of ALL) if (!aboard.includes(w) && w !== line.who && line.text.includes(crew[w].first)) errors.push(w + " is not aboard and is named in a reply on " + state.scene);
          if (typeof line === "string") for (const w of ALL) if (line.includes(crew[w].first)) errors.push(w + " is named in an open reply on " + state.scene); }
        if (!free()) errors.push("no free way on from " + state.scene);
        list().map((c, n) => Object.entries(c.effects || {}).every(([k, v]) => state[k] + v >= 0) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); } }
  const end = (flags, title) => { start(); Object.assign(state.flags, flags); return stopsEndingLine(title); };
  const lines = [{ lighter: "signed" }, { lighter: "shared" }, { lighter: "emptied" }, { barge: "vault" }].map(f => end(f, "Still Burning"));
  const boots = ["Landfall", "The Way Back", "Still Burning"].map(t => end({ barge: "boots" }, t));
  return { errors: [...new Set(errors)].slice(0, 12), walks: Object.values(walks).map(s => [...s].sort()), lines, boots,
    none: [end({}, "Landfall"), end({ lighter: "passed", barge: "passed" }, "Landfall")] };
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.walks, [["emptied", "passed", "shared", "signed"], ["boots", "passed", "plate", "seed", "vault"]]);
assert.equal(new Set([...out.lines, ...out.boots]).size, 7); assert.ok([...out.lines, ...out.boots].every(Boolean));
assert.deepEqual(out.none, ["", ""]);
console.log(`PASS sun-playerflow-course-stops (${out.walks.flat().length} answers at two stops)`);
