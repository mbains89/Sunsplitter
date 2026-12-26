// SUN-AN-HOUR-AS-01 (L-081) — an hour as one of the crew, while the Commander sleeps (src/scenes-127.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the hour comes once a run, when it's due, and never before Vess is settled, in the crisis, or in an older save;
//   2. only somebody living and aboard has the chair, not the one from last run, and today's ship gives everybody the same one;
//   3. it takes the place of a late crew story that hasn't begun, and never one that has, or one that a romance has;
//   4. every way through it lands where the run was going, survives Continue on each screen, and writes its flags;
//   5. what they think of you goes by the vault order, a promise broken, a romance, and how you stand with them;
//   6. nobody else aboard is named, no text is broken, Sela's hour has no shortened word, and the Commander is only ever "they";
//   7. waking up, you're shown the log and not what they did, and What Remains knows it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], CALL = "act3_crisis_declare", BACK = "act3_spine_next";
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (flags = {}, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!(o.left || []).includes(w)) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 40, scene: "bond_elias" });
    Object.assign(state.flags, o.old ? {} : { act1_left: "none", calls_left: "none", lives_draw: "cat-half-ifme" }, { priority: "ration", vault_sacrifice: "future", telling: "b", refusal: "x", warmth_music: true, warmth_meal: true, vess_bunk: "x" }, flags);
    for (const w of o.dead || []) kill(w, "test"); if (o.path) state.crisisPath = o.path; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed it"); };
  const due = (flags, o) => { start(flags, o); return go(CALL) === "hour_chair"; };
  const r = { ways: 0, views: {}, vaults: {}, after: [], days: [], logs: [] };

  if (!due()) errors.push("not due");
  for (const [why, flags, o] of [["twice", { hour: "mira" }], ["in the crisis", {}, { path: "breath" }], ["in the lull", { lull: "x" }], ["before Vess", {}, { left: ["vess"] }], ["in an older save", {}, { old: true }]]) if (due(flags, o)) errors.push("comes " + why);
  if (!due({}, { left: ["vess"], dead: ["vess"] }) || state.flags.hour === "vess") errors.push("a Vess who was left");
  // Who has the chair.
  for (const who of HOUR_KEYS) { const rest = HOUR_KEYS.filter(w => w !== who);
    start({}, { dead: rest }); const pool = hourPool(); if (pool.join() !== (who === "sela" ? "" : who)) errors.push(who + " alone: " + pool);
    for (let i = 0; i < 12; i++) { start({ hour_was: who }, { dead: i % 2 ? [rest[0]] : [] }); const now = drawHour(); if (now === who || !isAlive(now)) errors.push("drew " + now + " after " + who); } }
  for (const day of ["2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"]) { start({ day }); const one = drawHour(); start({ day }); if (drawHour() !== one) errors.push("today's ship differs"); r.days.push(one); }
  // Whose place it takes.
  start(); const takes = hourTakes(); if (!["half", "ifme"].includes(takes) || livesHas(takes) || !livesHas(takes === "half" ? "ifme" : "half")) errors.push("takes " + takes);
  start({ half: "signed" }); if (hourTakes() !== "ifme") errors.push("takes a story that has begun: " + hourTakes());
  start({ half: "signed", ifme: "wrote" }); if (hourTakes() !== null) errors.push("takes one of two that have begun"); go(CALL);
  if (state.scene !== "hour_chair" || state.flags.hour_for) errors.push("no story to give, and no hour");
  start(); setBefore(BEFORE_KEYS[0]); if (hourTakes() !== null || livesLate().filter(livesHas).length !== 1) errors.push("takes the only one that a past has left");
  start(); state.romance.lena = true; if (hourTakes() === closeTakes() || livesHas("half") || livesHas("ifme")) errors.push("shares a place with a romance");
  start({ hour_for: "half" }); if (!livesHas("ifme") || livesHas("half")) errors.push("does not keep its place");

  const sayings = (at, who, t) => { if (/undefined|null|\\[object/.test(t)) errors.push(at + ": broken text, " + t);
    for (const w of HOUR_KEYS) if (w !== who && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": names " + w);
    if (who === "sela" && /\\b\\w+(n't|'m|'re|'ll|'d|'ve)\\b|\\b(it|that|there|he|she|who|what)'s\\b/i.test(t)) errors.push(at + ": Sela shortens a word: " + t);
    if (/\\bCommander(?:'s)?\\b[^.]{0,40}\\b(he|she|his|her|him|himself|herself)\\b/i.test(t)) errors.push(at + ": the Commander is given a gender: " + t); };
  for (const who of HOUR_KEYS) {
    const H = HOURS[who], at = { hour: who };
    // The three tellings of the start, and what they think of you.
    r.views[who] = []; const base = freshState().trust[who];
    for (const [love, trust, promise] of [[false, base], [false, base + 30], [false, base - 20], [true, base], [true, base, "broken"], [false, base + 30, "broken"]]) {
      if (love && ["elias", "tomas", "jiro"].includes(who)) continue; start(at); if (love) state.romance[who] = true; state.trust[who] = trust; if (promise) state.promises[who] = promise; r.views[who].push(Object.keys(H.view).find(key => H.view[key] === hourView(who))); }
    r.vaults[who] = ["future", "living", "split"].map(vault_sacrifice => { start({ vault_sacrifice }); state.flags.hour = who; const t = scenes.hour_chair.text(); sayings(who + " chair", who, t.slice(t.indexOf(H.chair))); return t; });
    for (const [telling, round] of [["b", "1"], ["a", "1"], ["b", "3"]]) { start({ telling, round }); state.flags.hour = who; if (!scenes.hour_chair.text().includes("You're " + (["sela", "vess"].includes(who) ? crew[who].first : crew[who].name))) errors.push(who + ": does not say who you are"); }
    for (const list of [H.first, H.does]) for (const [key, button, reply] of list) { sayings(who + " " + key, who, reply); sayings(who + " " + key, who, button.replace(/^[^"]*$/, "")); }
    sayings(who + " trouble", who, who === "sela" ? H.trouble.replace(/"[^"]*"/g, "") : H.trouble); // somebody else is speaking
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) {
      start(); state.flags.hour_was = "none"; state.scene = "bond_elias"; state.flags.hour = undefined; const real = drawHour; go(CALL); state.flags.hour = who; clear(); showScene("hour_chair"); persistSave(); reload(who + " chair");
      for (const [pick, next] of [[i, "hour_alone"], [j, "hour_back"], [k, null]]) { const before = state.scene, c = scenes[before].choices[pick]; clear(); makeChoice(c); if (next) { if (state.scene !== next) errors.push(who + ": " + before + " went to " + state.scene); reload(who + " " + next); }
        if (next === "hour_back") { const t = text().replace(/^[^]*?(You're the Commander again|You wake up|Then it's you again)/, "$1"); if (!t.includes(H.log[state.flags.hour_did])) errors.push(who + ": no log entry"); r.logs.push(H.log[state.flags.hour_did]); if (t.includes(H.does[pick][2].slice(0, 40))) errors.push(who + ": the Commander is told too much"); } }
      r.ways++; const f = state.flags; if (state.scene !== CALL || f.lives_next !== undefined || !f.hour_first || !f.hour_did || !f.hour_end) errors.push(who + ": left on " + state.scene);
      if (go(BACK).startsWith("hour_")) errors.push(who + ": a second hour");
      if (!i && !k) for (const dead of [[], [who]]) { start({ hour: who, hour_did: f.hour_did }, { dead }); const line = hourRemainsLine(who); r.after.push(line); if (!line || crewEpilogues().filter(p => p.includes(line.trim())).length !== 1) errors.push(who + ": What Remains does not know " + f.hour_did); }
    }
  }
  start(); if (HOUR_KEYS.some(hourRemainsLine)) errors.push("remembers an hour that never was");
  return { errors, ...r };
})())`, 240_000));

assert.deepEqual([...new Set(out.errors)], []);
for (const [who, views] of Object.entries(out.views)) assert.deepEqual(views, ["elias", "tomas", "jiro"].includes(who) ? ["mid", "close", "wary", "wary"] : ["mid", "close", "wary", "love", "wary", "wary"], `${who}: thinks the wrong thing of you`);
for (const [who, texts] of Object.entries(out.vaults)) assert.equal(new Set(texts).size, 3, `${who}: the vault order makes no difference`);
assert.equal(new Set(out.after).size, 24, "two people's hours are remembered in the same words");
assert.equal(new Set(out.logs).size, 24, "two log entries are the same");
assert.ok(new Set(out.days).size > 1, "every day gives the same person");
console.log(`PASS sun-playerflow-hour-as: eight people, ${out.ways} ways through the hour land and resume; one late crew story makes room; what they think of you goes by the run; the log and What Remains know`);
