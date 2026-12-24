// SUN-DAWNBREAK-01 (L-066) — two hours aboard Vess's ship, before it is cut loose.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. asking to see the ship goes aboard, and the other first words go straight to her offer as before;
//   2. every way through ends at her offer, writes its flags, pays what it says and survives Continue;
//   3. nobody dead is named aboard, and no scene can be entered without her;
//   4. no screen traps a player with nothing left;
//   5. her offer, her bunk and the endings remember it, with her alive and with her dead, and a run that never went hears nothing.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], walks = new Set(), SCENES = ["dawn_hatch", "dawn_box", "dawn_door", "dawn_room", "dawn_loose"];
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); state.recovered.tomas = state.recovered.jiro = true; for (const w of o.dead || []) { if (w === "vess") state.recovered.vess = true; kill(w, "test"); }
    Object.assign(state.flags, o.flags); Object.assign(state, { integrity: 50, supplies: 30, cohesion: 40 }, o.stats); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => { const c = scenes[state.scene].choices; return c.filter(x => !x.alive || isAlive(x.alive)); };
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const pick = c => { const before = [state.supplies, state.cohesion, state.integrity], from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    if (state.scene === from) { errors.push("stuck on " + from + ": " + c.text); return false; }
    ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== Math.min(100, before[i] + ((c.effects || {})[k] || 0))) errors.push(from + " paid " + k + " wrong for " + c.text); }); return true; };
  const r = { first: [] };
  for (let n = 0; n < 4; n++) { start(); show("vess_boarding"); const c = list()[n]; pick(c); r.first.push([c.text.slice(0, 18), state.scene].join(" > ")); }
  for (const o of [{}, { dead: ["mira", "lena"] }, { stats: { supplies: 0, integrity: 3, cohesion: 0 } }]) {
    const go = trail => { start(o); show("vess_boarding"); if (!pick(list().find(c => c.next === "dawn_hatch"))) return;
      for (const n of trail) { if (!pick(list()[n])) return; reload(trail.join("")); }
      if (state.scene === "vess_offer") { const f = state.flags; if (!f.dawn_end) errors.push("came home without an ending: " + trail.join("")); walks.add([f.dawn_box || "-", f.dawn_door || "-", f.dawn_end].join()); return; }
      if (!SCENES.includes(state.scene)) { errors.push("went astray to " + state.scene); return; }
      for (const w of o.dead || []) if (text().includes(crew[w].first)) errors.push(w + " is dead and named on " + state.scene);
      if (!enabled() || enabled() !== list().length) errors.push("a dead button on " + state.scene);
      list().forEach((c, n) => go([...trail, n])); }; go([]); }
  r.gone = SCENES.map(id => { start({ dead: ["vess"] }); show(id); return state.scene; });
  start({ flags: { dawn_door: "left" } }); state.recovered.vess = true; r.untold = scenes.dawn_loose.text(); state.flags.dawn_door = "waited"; r.told = scenes.dawn_loose.text();
  const offer = f => { start({ flags: f }); state.recovered.vess = true; return scenes.vess_offer.text(); };
  r.offer = [{}, { dawn_end: "relieved" }, { dawn_end: "stripped" }, { dawn_end: "hand", dawn_door: "waited" }].map(offer);
  const bunk = f => { start({ flags: f }); state.recovered.vess = true; return scenes.vess_bunk_night.text; };
  r.bunk = [{ vess_bunk: "carried" }, { vess_bunk: "carried", dawn_door: "carried" }, { vess_bunk: "captain" }, { vess_bunk: "captain", dawn_end: "relieved" }].map(bunk);
  r.ends = [[], ["vess"]].map(dead => ["", "left", "measured", "carried", "waited"].map(dawn_door => { start({ dead, flags: { dawn_door: dawn_door || undefined } }); if (!dead.length) state.recovered.vess = true; return dawnEndingLine(); }));
  start({ flags: { dawn_box: "kept" } }); r.box = dawnEndingLine();
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 12), walks: walks.size });
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.first.map(x => x.split(" > ")[1]), ["vess_offer", "vess_offer", "dawn_hatch", "vess_offer"], out.first.join("; "));
assert.equal(out.walks, 3 + 4 * 4 * 3, "the core only, or four answers about the box, four about the door and three at the lever");
assert.deepEqual(out.gone, Array(5).fill("act3_spine_next"));
assert.match(out.untold, /file that one later/); assert.match(out.told, /"Stand up straight," she says/);
assert.doesNotMatch(out.offer[0], /off watch for three hours|coil of good wire|gray jumper/); assert.match(out.offer[1], /off watch for three hours/); assert.match(out.offer[2], /coil of good wire/); assert.match(out.offer[3], /gray jumper/);
assert.match(out.bunk[0], /It takes one trip\. There/); assert.match(out.bunk[1], /with the door between you/); assert.match(out.bunk[2], /since she was sixteen/); assert.match(out.bunk[3], /You relieved her/);
const [alive, dead] = out.ends;
for (const lines of out.ends) { assert.equal(lines[0] + lines[1], ""); assert.ok(lines.slice(2).every(Boolean)); }
for (const line of dead) assert.doesNotMatch(line, /Vess (is|has)/, line);
assert.equal(new Set([...alive, ...dead]).size, 7);
assert.match(out.box, /complaints box/);
console.log(`PASS sun-playerflow-dawnbreak (${out.walks} ways through)`);
