// SUN-SMALL-MATTERS-01 (L-067) — one small matter runs through a run in three parts: src/scenes-97.js, 98 and 99.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each part stands once in front of its scene, every answer goes on to that scene, pays what it says, always has a
//      free way on, and survives Continue;
//   2. a part is owed only after the part before it, and never in a run without a draw;
//   3. nobody dead or never aboard is named as there, and only the living are offered the pliers;
//   4. two runs in a row never draw the same matter, and all of them are drawn;
//   5. every answer can be saved, and every way it ends is remembered in the ending;
//   6. whole runs meet all three parts, in order.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], seen = {}, texts = new Set(); let answers = 0;
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const PARTS = ["one", "two", "three"], KEY = { one: "matter_one", two: "matter_two", three: "matter_end" };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const start = (o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); state.flags.act1_left = "none"; state.flags.calls_left = "none"; kill("rourke", "test");
    for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); Object.assign(state.flags, o.flags); };
  const show = id => { document.getElementById("choices").children = []; state.scene = "status"; showScene(id); };
  const broken = t => /undefined|null|\\[object|NaN|\\u2014/.test(t);
  const reload = at => { const before = text().replace(/\\s+/g, " ").trim(), raw = localStorage.getItem(SAVE_KEY); if (!raw) return; resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); else if (!before.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed the page"); };
  const COMPANY = { all: {}, early: { away: LATE }, few: { dead: ["lena", "mira", "elias"], away: ["jiro"] }, bare: { dead: ["lena", "elias", "mira", "amara", "sela"], away: LATE }, empty: { stats: { integrity: 9, supplies: 0, cohesion: 0 } } };
  const before = { one: [{}], two: [], three: [] };
  for (const matter of Object.keys(MATTERS)) for (const part of PARTS) {
    const id = matter + "_" + part, was = part === "one" ? [{}] : part === "two" ? MATTERS[matter].one.map(v => ({ matter_one: v })) : MATTERS[matter].two.map(v => ({ matter_one: MATTERS[matter].one[0], matter_two: v }));
    for (const flags of was) for (const [who, o] of Object.entries(COMPANY)) for (const place of MATTER_PLACES[part]) {
      const at = id + " " + who + " " + JSON.stringify(flags) + " at " + place, go = () => { start({ ...o, flags: { matter, ...flags } }); show(place); };
      go(); if (state.scene !== id) { errors.push(at + ": got " + state.scene); continue; }
      const t = text(); texts.add(t); if (broken(t)) errors.push(at + ": broken text");
      const gone = CREW.filter(w => !isAlive(w)); if (id !== "roll_three") for (const w of gone) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " is there");
      const list = scenes[id].choices; if (!list.some(c => !c.requires && !Object.values(c.effects || {}).some(v => v < 0))) errors.push(at + ": no free way on");
      for (let n = 0; n < list.length; n++) { go(); const c = scenes[id].choices[n]; if (!meetsRequirements(c.requires || {}) || !canAffordEffects(c.effects || {})) continue;
        const reply = [].concat(typeof c.reply === "function" ? c.reply() : c.reply).map(r => r && r.who ? (isAlive(r.who) ? r.text : "") : r).join(" "); texts.add(reply); if (!reply.trim() || broken(reply)) errors.push(at + ": broken reply to " + c.text);
        for (const w of gone) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(reply + c.text)) errors.push(at + ": " + w + " answers " + c.text);
        const pay = ["supplies", "cohesion", "integrity"].map(k => Math.min(100, state[k] + ((c.effects || {})[k] || 0)));
        document.getElementById("choices").children = []; makeChoice(c); answers++; (seen[matter + " " + KEY[part]] ||= {})[state.flags[KEY[part]]] = 1;
        if (state.scene === id || LATER_SCENES[state.scene]) errors.push(at + ": " + c.text + " went to " + state.scene);
        if (state.flags.later_next) errors.push(at + ": left the hand-off open"); if (!MATTERS[matter][part === "three" ? "end" : part].includes(state.flags[KEY[part]])) errors.push(at + ": an answer the save won't take");
        if (state.scene === place && ["supplies", "cohesion", "integrity"].some((k, i) => state[k] !== pay[i]) && !scenes[place].onEnter) errors.push(at + ": paid wrong for " + c.text);
        reload(at); show(place); if (state.scene === id) errors.push(at + ": comes twice"); }
    }
  }
  // Only in order, and only with a draw.
  start(); for (const places of Object.values(MATTER_PLACES)) for (const place of places) { show(place); if (/^(roll|dream|tooth)_/.test(state.scene)) errors.push("a matter without a draw at " + place); }
  start({ flags: { matter: "roll" } }); show("reckon_summary"); if (state.scene === "roll_three") errors.push("the last part came first"); show("act2_spine_next"); if (state.scene === "roll_two") errors.push("the second part came first");
  // The draw.
  const drawn = {}; let was = null; localStorage.clear(); resetRunState(); for (let i = 0; i < 40; i++) { if (i % 3 === 2) state.flags = {}; beginFreshCampaign({ persist: true, slot: 1 }); const now = state.flags.matter; drawn[now] = 1; if (now === was) errors.push("run " + i + " repeats " + now); was = now; }
  // The endings.
  const lines = new Set(); for (const [matter, m] of Object.entries(MATTERS)) for (const end of m.end) for (const title of ["Still Burning", "Landfall", "The Yellow Circle"]) { start({ flags: { matter, matter_one: m.one[0], matter_two: m.two[0], matter_end: end } });
    const line = matterEndingLine(title); if (!line || broken(line)) errors.push("no ending line: " + matter + " " + end); lines.add(line); if (title === "Still Burning" && !buildEndingFooter([], title, "lena").includes(line)) errors.push("the ending leaves out " + matter + " " + end);
    if (CREW.includes(end)) { kill(end, "test"); if (matterEndingLine(title).includes(crew[end].first)) errors.push("the ending names the dead: " + end); } }
  start(); if (matterEndingLine("Landfall")) errors.push("remembered in a run that had none");
  // Whole runs.
  const met = { runs: 0, one: 0, two: 0, three: 0 };
  for (let run = 0; run < 60; run++) { let s = 977 + run * 7919; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.clear(); resetRunState(); drawEventOrder(); showScene("wake"); const order = [];
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { const m = /^(roll|dream|tooth)_(one|two|three)$/.exec(state.scene); if (m) order.push(m[2]);
      const open = scenes[state.scene].choices.filter(c => (!c.alive || isAlive(c.alive)) && (!c.aliveAll || c.aliveAll.every(isAlive)) && (!c.aliveAny || c.aliveAny.some(isAlive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects));
      if (!open.length) { errors.push("run " + run + " stuck on " + state.scene); break; } document.getElementById("choices").children = []; makeChoice(open[Math.floor(Math.random() * open.length)]); }
    met.runs++; order.forEach((p, i) => { met[p]++; if (p !== PARTS[i]) errors.push("run " + run + " out of order: " + order); }); }
  return { errors: [...new Set(errors)].slice(0, 20), answers, seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Object.keys(v).sort()])), drawn: Object.keys(drawn).length, lines: lines.size, met, all: Object.fromEntries(Object.entries(MATTERS).flatMap(([k, m]) => [[k + " matter_one", [...m.one].sort()], [k + " matter_two", [...m.two].sort()], [k + " matter_end", [...m.end].sort()]])) };
})())`, 300_000));

assert.deepEqual(out.errors, []);
for (const [key, values] of Object.entries(out.all)) assert.deepEqual(out.seen[key], values, `${key}: not every answer was reached`);
assert.equal(out.drawn, 3, "forty runs draw every matter");
assert.ok(out.met.one >= 45 && out.met.three >= 30, `whole runs meet it: ${JSON.stringify(out.met)}`);
console.log(`PASS sun-playerflow-small-matters (${out.answers} answers, ${out.lines} ending lines, whole runs ${JSON.stringify(out.met)})`);
