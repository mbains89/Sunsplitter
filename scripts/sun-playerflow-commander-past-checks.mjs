// SUN-COMMANDER-PAST-01 — who the Commander was before the ship: src/scenes-110.js to 114.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a run that names no past is the game as it was: no new choice, no new event, no new line, the written intro;
//   2. each past has its own form row, intro, wake, early event, file, way through each crisis, late scene and ending, and
//      the same ship (today's ship included) whoever the Commander was;
//   3. every answer goes on, costs only what the hub or the event says, and can be paid or passed by; a save made inside
//      each scene is accepted and survives Continue;
//   4. nobody dead or never aboard is named, with any one of the crew gone, in both tellings;
//   5. Play Again keeps the past; a hundred and sixty whole runs reach an ending with the past in it;
//   6. the last ship over again is the same ship, whoever the Commander was that time and whoever they are now.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = []; let answers = 0, screens = 0;
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const story = () => document.getElementById("story").innerHTML;
  const text = () => story().replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const clean = t => String(t).replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ").trim();
  const show = id => { document.getElementById("choices").children = []; state.scene = "status"; showScene(id); };
  const pick = c => { document.getElementById("choices").children = []; makeChoice(c); };
  const list = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const broken = t => /undefined|null|\\[object|NaN|=>|\\u2014/.test(t);
  const start = (past, o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); state.flags.telling = o.telling || "a"; if (past) setBefore(past);
    if (o.scene !== "wake") kill("rourke", "test"); for (const w of o.adrift || []) state.recovered[w] = false; for (const w of LATE) if (!(o.adrift || []).includes(w)) state.recovered[w] = true;
    for (const w of o.dead || []) kill(w, "test"); Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }); Object.assign(state.flags, o.flags); };
  const parts = reply => [].concat(reply || []).filter(p => typeof p === "string" || isAlive(p.who)).map(p => p.text || p);

  // 1. no past
  const plain = {}; for (const id of Object.keys(BEFORE.bench.says)) for (const telling of ["a", "b"]) { start("", { telling, scene: id }); const s = scenes[id].text; plain[id + telling] = typeof s === "function" ? s() : s; if (beforeText(id, plain[id + telling]) !== plain[id + telling]) errors.push(id + ": a line with no past"); }
  start("", { scene: "wake" }); if (list("wake").length !== 3) errors.push("wake has a new choice with no past");
  if (crisisWays("breath").length || crisisWays("custody").length || beforeEndingLine() || beforeQuietLine() || whatRemainsBeforeFact() || LATER_SCENES.before_late.due("offshift_open")) errors.push("something of a past with none named");
  for (let i = 0; i < 200; i++) { resetRunState(); drawEventOrder(); if (/before/.test(state.flags.act1_left)) errors.push("event_before was drawn by chance"); }
  showCinematic("intro"); if (currentCinematic.frames.join() !== INTRO_SLIDE_TEXT.join() || introSlideArt(1) !== INTRO_SLIDE_ART[1]) errors.push("the written intro changed"); cancelCinematic();
  for (const id of ["before_wake", "event_before", "before_breath", "before_custody", "before_late"]) { start(""); const c = list(id); if (c.length !== 1 || !scenes[c[0].next]) errors.push(id + ": no way out without a past"); }
  setBefore("somebody"); if (state.flags.before) errors.push("an unknown past was taken");

  // 2. each past
  const said = {}, unique = (key, value, where) => { const k = key + "|" + value; if (said[k]) errors.push(where + ": the same words as " + said[k]); said[k] = where; };
  if (Object.keys(BEFORE).join() !== BEFORE_KEYS.join()) errors.push("pasts " + Object.keys(BEFORE));
  for (const past of BEFORE_KEYS) {
    const P = BEFORE[past];
    for (const key of ["name", "about", "card", "fact", "quiet"]) { if (!P[key] || broken(P[key])) errors.push(past + ": " + key); unique(key, P[key], past); }
    if (P.slides.length !== 3 || P.slides.some(s => !s.art || !s.alt || broken(s.text) || s.text.length > 330)) errors.push(past + ": slides");
    if (Object.keys(P.says).join() !== Object.keys(BEFORE.bench.says).join()) errors.push(past + ": speaks in other scenes than the first");
    const day = "2026-12-25"; const ships = ["", past].map(b => { beginFreshCampaign({ persist: false, day, before: b }); const f = { ...state.flags }; return f; });
    for (const key of SHIP_DRAWS) if (ships[0][key] !== ships[1][key]) errors.push(past + ": another ship, by " + key);
    const left = ships.map(f => f.act1_left.split("-")); if (left[1].filter(k => k === "before").length !== 1 || !left[1].includes("seal") || left[0].filter((k, i) => k !== left[1][i]).length !== 1) errors.push(past + ": early events " + left.join(" / "));
    showCinematic("intro"); if (currentCinematic.frames[0] !== P.slides[0].text || introSlideArt(0) !== P.slides[0].art) errors.push(past + ": intro"); cancelCinematic();
    state.commanderCallsign = "Ash"; playAgain(); if (state.flags.before !== past) errors.push(past + ": lost by Play Again"); cancelCinematic();
    // Every answer, with everybody, and with any one of them gone or not yet found.
    const CASTS = [{}, ...CREW.map(w => ({ dead: [w] })), { adrift: LATE }, { dead: ["lena", "elias", "mira", "amara", "sela"] }, { dead: ["elias", "tomas", "jiro", "amara", "vess"] }];
    for (const o of CASTS) for (const telling of ["a", "b"]) {
      const at = where => past + " " + JSON.stringify(o) + telling + " " + where;
      const names = (t, where) => { screens++; if (broken(t)) errors.push(at(where) + ": broken text"); for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at(where) + ": names " + w); };
      for (const [id, s] of Object.entries(P.says)) { start(past, { ...o, telling, scene: id }); if (["wake", "intro_lena", "intro_elias", "history_elias", "file_spent", "lead_prompt"].includes(id) && !(isAlive("elias") && isAlive("lena"))) continue;
        const raw = scenes[id].text, was = typeof raw === "function" ? raw() : raw; if (was === ABSENT_CAST_TEXT) { if (beforeText(id, was) !== was) errors.push(at(id) + ": speaks in an empty room"); continue; }
        const line = s.line(); if (!beforeText(id, was).includes(line) || line.length < 20) errors.push(at(id) + ": line lost"); names(line, id); if (o.dead === undefined && telling === "a" && !o.adrift) unique("line", line, past + " " + id); }
      const walk = (id, exit, over = {}) => { const go = () => { start(past, { ...o, telling, ...over }); if (over.path) state.crisisPath = over.path; };
        go(); show(id); if (state.scene !== id) { errors.push(at(id) + ": went to " + state.scene); return; } names(text(), id); if (!/images\\//.test(resolveSceneImage(id, scenes[id]) || "")) errors.push(at(id) + ": no picture");
        if (!validImportedSnapshot(snapshotState())) errors.push(at(id) + ": the save is refused");
        const all = list(id); if (all.length < 2 || !all.some(c => !Object.values(c.effects || {}).some(v => v < 0))) { if (id !== "event_before") errors.push(at(id) + ": no free way out"); }
        for (let n = 0; n < all.length; n++) { go(); show(id); const c = list(id)[n], was = ["integrity", "supplies", "cohesion", "embryos"].map(k => state[k]); names(c.text, id + " answer " + n); names(parts(c.reply).join(" "), id + " reply " + n);
          if (parts(c.reply).join("").length < 15) { if ((c.reply || []).some && c.reply.some(p => p.who && !isAlive(p.who))) {} else errors.push(at(id) + ": no reply to " + n); }
          if (c.next !== exit) errors.push(at(id) + ": answer " + n + " goes to " + c.next); if (!canAffordEffects(c.effects || {})) { errors.push(at(id) + ": cannot be paid at " + n); continue; }
          pick(c); answers++; ["integrity", "supplies", "cohesion", "embryos"].forEach((k, i) => { if (state.scene !== "ending_check" && state[k] - was[i] !== ((c.effects || {})[k] || 0)) errors.push(at(id) + ": answer " + n + " moved " + k); }); } };
      if (isAlive("lena") && isAlive("elias")) {
        start(past, { ...o, telling, scene: "wake" }); show("wake"); const own = list("wake")[0]; if (!own || own.next !== "before_wake" || !(own.effects || {}).cohesion) errors.push(at("wake") + ": no choice of its own"); else { unique("wake", own.text + at(""), at("wake")); pick(own);
          if (state.scene !== "before_wake" || !state.dead.includes("rourke") || state.flags.rourke !== P.wake.rourke || !state.memories.length) errors.push(at("before_wake") + ": Rourke"); names(text(), "before_wake"); if (!whatRemainsFacts().join(" ").includes(P.fact)) errors.push(at("What Remains"));
          const c = list("before_wake")[telling === "a" ? 0 : 1]; names(parts(c.reply).join(" "), "before_wake reply"); pick(c); answers++; if (state.scene !== "intro_lena" || !clean(text()).includes(clean(P.says.intro_lena.line()))) errors.push(at("intro_lena")); } }
      walk("event_before", "seal_or_food");
      if (isAlive("elias")) for (const crisis of ["vent", "cut", "self"]) { walk("past_leak", "transmission", { flags: { crisis } }); start(past, { ...o, telling, flags: { crisis } }); show("past_leak"); if (!clean(text()).includes(clean(P.leak.text())) || list("past_leak").map(c => c.text).join() !== P.leak.choices.map(c => c.text).join() || P.leak.choices.map(c => (c.flag || {}).past).join() !== "owned,denied,deal,") errors.push(at("past_leak") + ": not this past's file"); }
      for (const path of ["breath", "custody"]) { if (crisisOthers().length < 2) continue; start(past, { ...o, telling }); state.crisisPath = path; show(path + "_hub"); const c = list(path + "_hub").find(x => x.next === "before_" + path); names(text(), path + "_hub"); if (!c) { errors.push(at(path) + ": no way of its own"); continue; }
        if (!clean(text()).includes(clean(P[path].line()))) errors.push(at(path) + ": the hub does not say why"); state.promises.tomas = "made"; const was = ["integrity", "supplies", "cohesion", "embryos"].map(k => state[k]); pick(c); if (state.scene !== "before_" + path || state.flags[path + "_answer"] !== P[path].answer) errors.push(at(path) + ": not taken");
        ["integrity", "supplies", "cohesion", "embryos"].forEach((k, i) => { if (state[k] - was[i] !== ((c.effects || {})[k] || 0)) errors.push(at(path) + ": paid something else"); });
        const seen = text(), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; if (!resumeGame() || state.scene !== "before_" + path || !seen.includes(text().trim())) errors.push(at(path) + ": Continue");
        const a = list("before_" + path)[telling === "a" ? 0 : 1]; names(parts(a.reply).join(" "), path + " reply"); pick(a); answers++; if (state.scene !== path + "_after" || !clean(text()).includes(clean(P[path].after))) errors.push(at(path) + ": after"); names(text(), path + "_after"); if (isAlive("tomas") && state.promises.tomas !== "kept") errors.push(at(path) + ": Tomas");
        if (!/^The/.test(whatRemainsCrisisFact() || "")) errors.push(at(path) + ": What Remains"); }
      for (const e of P.event.choices) { start(past, { ...o, telling, flags: { before_did: e.did } }); if (Object.keys(P.late.who).some(isAlive)) walk("before_late", "later_back", { flags: { before_did: e.did } }); else if (beforeHolder()) errors.push(at("late") + ": nobody holds it"); }
      for (const end of Object.keys(P.ends)) for (const who of Object.keys(P.late.who)) { start(past, { ...o, telling, flags: end === "none" ? { before_told: "elias" } : { before_end: end, before_with: who } }); const line = beforeEndingLine(); if (!line) errors.push(at("ending") + ": none"); names(line, "ending " + end); }
    }
    // The scene's own words that this past would contradict are found and changed, in both tellings.
    for (const [id, s] of Object.entries(P.says)) if (s.fix) for (const telling of ["a", "b"]) for (const flags of id === "file_spent" ? [{ past: "denied" }, { past: "owned", before_told: "elias" }] : [{ rourke: P.wake.rourke }]) {
      start(past, { telling, flags }); const raw = scenes[id].text, was = typeof raw === "function" ? raw() : raw, now = s.fix(was); if (now === was || flags.before_told && now.includes("owned it when I asked")) errors.push(past + " " + id + telling + ": the words to change have moved"); }
    // 4. late in the run, once, and in the place of the place that comes back
    start(past, { flags: { act1_left: "none", act1_drawn: "seal-power-stores-coolant", junctionChoice: "none", course_seen: "tender", tender: "signed" } }); state.crisisPath = "breath"; show("offshift_open"); if (state.scene !== "before_late") errors.push(past + ": the late scene did not come: " + state.scene); else { pick(list("before_late")[0]); if (state.scene === "before_late" || !state.flags.before_end || !state.flags.before_with) errors.push(past + ": the late scene comes twice"); if (state.scene === "place_back") errors.push(past + ": two owed scenes"); }
  }

  // 5. whole runs
  const real = Math.random, titles = {}; let lines = 0; const met = {};
  const en = c => c && (!c.alive || isAlive(c.alive)) && (!c.aliveAll || c.aliveAll.every(isAlive)) && (!c.aliveAny || c.aliveAny.some(isAlive)) && (!c.requires || meetsRequirements(c.requires)) && (!c.effects || canAffordEffects(c.effects));
  for (let seed = 1; seed <= 160; seed++) { let v = Math.imul(seed, 6113); const rnd = () => { v = v + 0x6D2B79F5 | 0; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    const past = BEFORE_KEYS[seed % 4]; cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false, before: past });
    let i = 0; for (; i < 700 && state.scene !== "ending_check"; i++) { if (/^before|event_before/.test(state.scene)) met[state.scene] = (met[state.scene] || 0) + 1; if (broken(text().replace(/\\u2014/g, ""))) errors.push(seed + ": broken text in " + state.scene); const c = list(state.scene).filter(en); if (!c.length) { errors.push(seed + ": no way out of " + state.scene); break; } const own = c.find(x => /^before/.test(x.next || "")); pick(own && rnd() < 0.6 ? own : c[Math.floor(rnd() * c.length)]); }
    const title = document.getElementById("ending-title").textContent, end = document.getElementById("ending-text").textContent; titles[title] = 1; if (!title || i >= 700) { errors.push(seed + ": no ending"); continue; }
    const line = title === "The Quiet Ship" ? beforeQuietLine() : beforeEndingLine(title); if (line) { lines++; if (!end.includes(line)) errors.push(seed + ": " + title + " does not say who you were"); } }
  Math.random = real; for (const id of ["before_wake", "event_before", "before_breath", "before_custody", "before_late"]) if (!met[id]) errors.push(id + ": met by no run");

  // A line never comes between a colon and what the colon leads to.
  for (const past of BEFORE_KEYS) for (const id of Object.keys(BEFORE[past].says)) for (const telling of ["a", "b"]) {
    start(past, { telling, scene: id }); const line = BEFORE[past].says[id].line && BEFORE[past].says[id].line(); if (!line) continue; const t = scenes[id].text;
    if (/:\\s*$/.test(beforeText(id, typeof t === "function" ? t() : t).split(line)[0])) errors.push(past + " " + id + telling + ": the line follows a colon");
  }

  // 6. the last ship over again (SUN-SAME-SHIP-01)
  const ship = () => JSON.stringify(SHIP_DRAWS.map(key => state.flags[key])), early = flags => flags.act1_drawn.split("-");
  for (const was of ["", ...BEFORE_KEYS]) for (const is of ["", ...BEFORE_KEYS]) for (const reload of [false, true]) {
    const at = (was || "none") + " then " + (is || "none") + (reload ? " after a reload" : ""); cancelCinematic(); localStorage.clear(); resetRunState();
    beginFreshCampaign({ persist: true, slot: 1, before: was }); cancelCinematic(); const first = ship();
    makeChoice(list("wake").find(en)); persistSave({ silent: true }); if (reload) resetRunState();
    beginFreshCampaign({ persist: true, slot: 1, before: is, again: true }); cancelCinematic(); const f = state.flags, left = f.act1_left.split("-");
    if (ship() !== first || !f.again) errors.push(at + ": another ship"); if ((f.before || "") !== is) errors.push(at + ": the wrong past, " + f.before);
    if (left.length !== early(f).length || left.includes("before") !== !!is || left.filter(e => !early(f).includes(e)).join() !== (is ? "before" : "")) errors.push(at + ": early events " + f.act1_left);
    if (Object.keys(f).some(key => /^before_/.test(key))) errors.push(at + ": remembers the last past's answers"); if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(at + ": does not import");
  }
  return { errors: [...new Set(errors)].slice(0, 25), count: new Set(errors).size, answers, screens, titles: Object.keys(titles).length, lines, form: BEFORE_KEYS.map(k => [k, BEFORE[k].name, BEFORE[k].about]), art: [...new Set(BEFORE_KEYS.flatMap(k => { const P = BEFORE[k]; return [...P.slides.map(s => s.art), P.wake.image, P.event.image, P.breath.image, P.custody.image, P.late.image]; }))], faced: Object.keys(typeof PLATE_FACES === "undefined" ? {} : PLATE_FACES) };
})())`, 300_000));
assert.deepEqual(out.errors, [], `${out.count} in all`);
assert.ok(out.titles >= 4 && out.lines >= 140, `${out.titles} endings, ${out.lines} with the past in them`);

// The form's rows say what the pasts say, and nobody's past is chosen until the player chooses one.
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
for (const [key, name, about] of out.form) assert.ok(html.includes(`<input type="radio" name="commander-before" value="${key}"><span><b>${name}</b> <span class="commander-before-about">${about}</span>`), `the form's row for ${key}`);
assert.ok(html.includes('name="commander-before" value="" checked'));
// People-free pictures only: there is nobody in these scenes that a picture could be sure of.
for (const art of out.art) { readFileSync(resolve(ROOT, art)); assert.ok(!out.faced.includes(art), `${art} has a face in it`); }
console.log(`PASS sun-playerflow-commander-past (${out.answers} answers, ${out.screens} texts, ${out.lines} endings)`);
