// SUN-LEFT-BEHIND-01 (L-066) — a rescue can be refused.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each of the three refusals can still be turned back into the rescue, from one screen on;
//   2. once held, that person is dead with an authored cause, was never aboard, and the run goes on where it always went;
//      every way through pays what it says and survives Continue, and the survivor count is right;
//   3. none of the three speaks, is offered or is drawn afterward, in seeded runs to the end, with one, two or all left;
//   4. a crew or a ship with nothing left still has a way on;
//   5. the crew, the reckoning, the endings and What Remains remember it, and a run that refused nobody hears nothing.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], walks = {};
  const ROUTES = { tomas: { from: "act2_tether_sighting", first: "left_tomas", rescue: "act2_tether_rush", home: "act2_spine_next", before: [] },
    jiro: { from: "act3_reckoning_heading", first: "left_jiro", rescue: "act3_reckoning_burn_stale", home: ["act3_lethal_lena_clock", "act3_vault_face"], before: ["tomas"] },
    vess: { from: "vess_signal", first: "left_vess", rescue: "vess_boarding", home: "act3_spine_next", before: ["tomas", "jiro"] } };
  const start = (o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of o.recovered || []) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 30, cohesion: 50 }, o.stats); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => { const c = scenes[state.scene].choices; return c.filter(x => !x.alive || isAlive(x.alive)); };
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const pick = c => { const before = [state.supplies, state.cohesion, state.integrity], from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    if (state.scene === from) { errors.push("stuck on " + from + ": " + c.text); return false; }
    ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== Math.min(100, before[i] + ((c.effects || {})[k] || 0))) errors.push(from + " paid " + k + " wrong for " + c.text); }); return true; };
  for (const [who, route] of Object.entries(ROUTES)) for (const [label, o] of [["whole", {}], ["few", { dead: ["mira", "lena", "amara", "sela"] }], ["nobody", { dead: ["mira", "lena", "amara", "sela", "elias"] }], ["empty", { stats: { integrity: 1, supplies: 0, cohesion: 4 } }]]) {
    const at = who + "/" + label, set = { ...o, recovered: route.before }; walks[who] = walks[who] || {};
    const go = trail => { start(set); const survivors = state.survivors; show(route.from); if (!pick(list().find(c => c.next === route.first))) return;
      for (const n of trail) { if (!pick(list()[n])) return; reload(at); }
      if (state.scene === route.rescue) { if (state.dead.includes(who)) errors.push(at + ": rescued and dead"); walks[who].rescued = true; return; }
      const homes = [].concat(route.home);
      if (homes.includes(state.scene) || (who === "vess" && state.scene === "act3_spine_next")) {
        if (!leftBehind(who) || isAlive(who) || isRecovered(who) || state.deathCause[who] !== LEFT_CAUSE[who]) errors.push(at + ": not left as authored");
        if (state.survivors !== survivors - (who === "vess" ? 0 : 1)) errors.push(at + ": survivors " + survivors + " to " + state.survivors);
        walks[who][trail.join("")] = true; show(route.from); if (state.scene === route.from) errors.push(at + ": the rescue is offered again"); return; }
      if (!state.scene.startsWith("left_")) { errors.push(at + ": went astray to " + state.scene); return; }
      for (const w of o.dead || []) if (text().includes(crew[w].first)) errors.push(at + ": " + w + " is dead and named on " + state.scene);
      if (new RegExp(crew[who].first + '[^."]{0,30}(says|said)|"[^"]*" (says|said) ' + crew[who].first).test(text())) errors.push(at + ": " + who + " speaks on " + state.scene);
      const free = list().filter(c => !c.effects || Object.values(c.effects).every(v => v >= 0)); if (!free.length || !enabled()) errors.push(at + ": no free way on from " + state.scene);
      list().forEach((c, n) => { if (canAffordEffects(c.effects || {})) go([...trail, n]); }); }; go([]);
  }
  // Seeded runs to the end, with every refusal in the set taken and held.
  const HOLD = { tomas: ["act2_tether_sighting", "left_tomas"], jiro: ["act3_reckoning_heading", "left_jiro"], vess: ["vess_signal", "left_vess"] };
  const r = { ends: {}, runs: 0, left: 0 };
  for (const [s, set] of [["tomas"], ["jiro"], ["vess"], ["tomas", "jiro"], ["tomas", "jiro", "vess"]].entries()) for (let seed = 1; seed <= 24; seed++) {
    let v = (seed * 7919 + s * 104729) >>> 0; const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); Math.random = rnd; document.getElementById("ending-title").textContent = ""; show("wake"); r.runs++; const once = {};
    for (let i = 0; i < 600 && !document.getElementById("ending-title").textContent; i++) {
      const open = list().filter(c => meetsRequirements(c.requires || {}) && canAffordEffects(c.effects || {})), t = text();
      if (["act2_tether_sighting", "act3_reckoning_pattern", "act3_vault_face", "vess_signal"].includes(state.scene) && (once[state.scene] = (once[state.scene] || 0) + 1) > 1) errors.push("the run went back to " + state.scene);
      if (!open.length) { errors.push("trapped on " + state.scene); break; }
      for (const w of set) if (leftBehind(w) && !state.scene.startsWith("left_")) {
        const n = crew[w].first;
        if (new RegExp('"\\\\s*' + n + " (says|said|asks)|" + n + ' (says|asks|looks|nods|laughs|is standing|sits)|" (says|said|asks) ' + n).test(t)) errors.push(w + " is there on " + state.scene + ": " + t.slice(Math.max(0, t.indexOf(n) - 60), t.indexOf(n) + 80));
        for (const c of list()) if (c.text.includes(n) || c.alive === w) errors.push(w + " is offered on " + state.scene + ": " + c.text);
        const plate = resolveSceneImage(state.scene, scenes[state.scene]); if ((PLATE_FACES[plate] || []).includes(w) || plate === "images/" + w + ".jpg") errors.push(w + " is drawn on " + state.scene);
      }
      let c = open[Math.floor(rnd() * open.length)];
      for (const w of set) if (HOLD[w].includes(state.scene)) { const hold = open.filter(x => String(x.next).startsWith("left_" + w)); if (hold.length) c = hold[Math.floor(rnd() * hold.length)]; }
      document.getElementById("choices").children = []; makeChoice(c);
    }
    const title = document.getElementById("ending-title").textContent, gone = set.filter(leftBehind); r.left += gone.length; r.ends[title] = (r.ends[title] || 0) + 1;
    if (!title) errors.push("no ending, seed " + seed); if (gone.length && title === "The Yellow Circle") errors.push("The Yellow Circle with someone left behind");
    const after = document.getElementById("ending-text").textContent + crewEpilogues().join(" ") + whatRemainsDeathFacts().join(" ");
    for (const w of gone) if (!after.includes(leftEpilogue(w)) || !after.includes(crew[w].first + " was left ") || !after.includes(crew[w].name)) errors.push(w + " is not remembered, seed " + seed);
    if (/undefined|\\[object/.test(after)) errors.push("broken text at the end, seed " + seed);
  }
  start({ recovered: ["tomas", "jiro", "vess"] }); state.crisisPath = "breath"; state.flags.junctionChoice = "none"; r.none = scenes.faction_split.text + scenes.vess_signal.text() + leftStandingLine();
  start(); ["tomas", "jiro", "vess"].forEach(who => kill(who, LEFT_CAUSE[who])); r.all = leftStandingLine(); r.rumor = [scenes.breath_onset.text(), scenes.breath_onset.choices[0].text, scenes.act3_vault_face.text()].join(" ");
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 15), walks: Object.fromEntries(Object.entries(walks).map(([k, v]) => [k, [v.rescued, Object.keys(v).length - 1]])) });
})())`, 300_000));

// SUN-LEFT-WEIGHT-01: each of them, and the one vented while still breathing, lowers how far cohesion can come back.
// The button that gives the order carries the price.
const weight = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const line = "careful with you too, and that part doesn't", again = "nobody asks you about it", r = {};
  const story = () => document.getElementById("story").innerHTML;
  const leave = (from, to) => { showScene(from, { resume: true, skipOnEnter: true }); cancelCinematic(); const all = scenes[from].choices.filter(c => c.next === to); const c = all.at(-1); r.prices.push(all.map(x => x.effects?.cohesion || 0)); makeChoice(c); cancelCinematic(); if (state.scene !== to) showScene(to); cancelCinematic(); return story(); };
  const fresh = () => { cancelCinematic(); resetRunState(); kill("rourke", "x"); state.cohesion = 95; };
  r.prices = [];
  fresh(); updateStats({ cohesion: 20 }); r.nobody = state.cohesion;
  fresh(); r.first = leave("left_tomas", "left_tomas_dark").includes(line); r.one = state.cohesion; updateStats({ cohesion: 20 }); r.stays = state.cohesion;
  r.tag = formatEffectsHtml({ cohesion: 5 }); r.second = leave("left_jiro", "left_jiro_quiet").includes(again); r.two = state.cohesion; leave("left_vess", "left_vess_night"); r.three = state.cohesion;
  fresh(); state.cohesion = 40; leave("left_tomas", "left_tomas_dark"); r.low = state.cohesion;
  fresh(); state.recovered.jiro = true; state.crisisPath = "breath"; state.promises.amara = "made"; state.flags.prom_line_other = "jiro"; r.vent = leave("prom_vent", "prom_vent_break").includes("Jiro's place for supper"); r.vented = state.cohesion;
  fresh(); kill("tomas", "left on the annex"); updateStats({ cohesion: 2 }); r.older = state.cohesion;
  return r;
})())`, 30_000));
assert.deepEqual(weight, { prices: [[-7], [-12, -12], [-12, -12], [0], [-7]], nobody: 100, first: true, one: 88, stays: 88, tag: weight.tag, second: true, two: 76, three: 64, low: 40, vent: true, vented: 88, older: 95 });
assert.match(weight.tag, /Cohesion already at ceiling/);
assert.deepEqual(out.errors, []);
assert.deepEqual(out.walks, { tomas: [true, 3], jiro: [true, 6], vess: [true, 6] });
assert.ok(out.left >= out.runs, `only ${out.left} people left behind in ${out.runs} runs`);
assert.ok(Object.keys(out.ends).length >= 4, JSON.stringify(out.ends));
assert.doesNotMatch(out.none, /You left|the last time somebody was/);
assert.match(out.all, /You left Tomas on the annex, Jiro in the blister and Vess on her ship\./);
assert.match(out.rumor, /no late arrivals to point it at/); assert.match(out.rumor, /Nobody aboard will be treated/); assert.match(out.rumor, /nothing on the other side of it/);
console.log(`PASS sun-playerflow-left-behind (${out.runs} seeded runs, ${out.left} people left behind, ${Object.keys(out.ends).length} endings)`);
