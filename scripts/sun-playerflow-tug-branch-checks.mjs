// SUN-TUG-BRANCH-01 (L-066) — the signal the Commander turns the ship for leads somewhere.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. only the chase order reaches the tug, and the other two go straight to the vault voice as before;
//   2. for every companion and every order, the walk ends at the vault voice, writes its flags and pays what it says;
//   3. nobody dead is offered, speaks or is named on the tug, and a companion who is gone cannot be entered with;
//   4. every screen has a free way on with empty stores, and reads the same after Continue;
//   5. what was done on the tug is remembered later, and a run that never went is told nothing about it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WHO = ["elias", "mira", "lena", "amara", "sela"], errors = [], walks = [];
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); state.past_known = true; Object.assign(state, { integrity: 60, supplies: 40, cohesion: 40 }, o.stats);
    Object.assign(state.flags, { crisis: o.dead ? "vent" : "cut" }, o.flags); for (const w of o.dead || []) kill(w, "test"); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => { const c = scenes[state.scene].choices; return c.filter(x => !x.alive || isAlive(x.alive)); };
  const take = m => { const c = list().find(x => x.text.includes(m)); if (!c) throw new Error("no " + m + " on " + state.scene); document.getElementById("choices").children = []; makeChoice(c); return c; };
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); const now = text().replace(/\\s+/g, " "); if (!seen.includes(now.trim())) errors.push(at + ": Continue changed the screen"); };
  const r = { orders: {} };
  for (const [k, m] of [["chase", "Change course enough"], ["ignore", "Log it, and hold"], ["study", "Have Mira try"]]) { start(); show("transmission"); take(m); r.orders[k] = [state.scene, state.flags.signal]; }
  for (const heard of [false, true]) for (const dead of [[], ["amara", "sela"]]) for (const who of WHO.filter(w => !dead.includes(w))) for (const order of ["Bring them across", "Strip the tug", "Answer them"]) for (const place of ["In hydroponics", "On the common table", "Beside your own bunk"]) {
    const at = [who, dead.length, order, place].join("/");
    start({ dead }); if (heard) state.past_known_by.elias = true; show("transmission"); take("Change course enough");
    const look = () => { for (const w of dead) if (text().includes(crew[w].first)) errors.push(at + ": " + w + " is dead and named on " + state.scene); if (enabled() !== list().length) errors.push(at + ": a dead button on " + state.scene); };
    look(); if (list().length !== 6 - dead.length) errors.push(at + ": " + list().length + " offers"); reload(at);
    take("Go across with " + crew[who].first); look(); if (!text().includes(crew[who].first)) errors.push(at + ": alone on the tug"); reload(at);
    take("Read what they were sending"); look(); reload(at);
    if (text().includes("I told you two specialists") !== heard || text().includes("I struck those two") === heard) errors.push(at + ": Elias says the wrong thing");
    const before = [state.supplies, state.cohesion], c = take(order);
    if (state.supplies - before[0] !== (c.effects.supplies || 0) || state.cohesion - before[1] !== (c.effects.cohesion || 0)) errors.push(at + ": paid wrong");
    look(); reload(at); take(place); if (state.scene !== "vault_voice" || !text().includes("the names off the tug")) errors.push(at + ": came home to " + state.scene);
    walks.push([state.flags.tug, state.flags.tug_tree, state.flags.tug_with].join());
  }
  start(); show("tug_lamps"); take("Leave the hatch shut"); r.shut = [state.scene, state.flags.tug, state.supplies, text().includes("off the tug")];
  r.gone = ["tug_cabin", "tug_berths"].map(id => { start({ dead: ["amara"], flags: { tug_with: "amara" } }); show(id); return state.scene; });
  start({ stats: { supplies: 0, integrity: 5, cohesion: 0 } }); show("tug_lamps"); r.empty = []; while (state.scene !== "vault_voice") { r.empty.push(enabled()); take(list()[0].text); }
  const later = (flags) => { start({ flags: { signal: "chase", ...flags } }); const t = x => typeof x === "function" ? x() : x;
    const seen = ["act2_tether_sighting", "act3_reckoning_pattern", "vess_signal", "reckon_summary", "vault_voice"].map(id => { state.scene = id; return t(scenes[id].text); });
    state.recovered.tomas = true; seen.push(t(scenes.act2_tether_dock.text)); return [...seen, tugEndingLine("Still Burning"), tugEndingLine("Landfall")]; };
  r.later = {}; for (const tug of ["berthed", "stripped", "answered"]) for (const tug_tree of ["bay", "table", "bunk"]) r.later[tug + "_" + tug_tree] = later({ tug, tug_tree, tug_with: "elias" });
  r.later.shut = later({ tug: "shut" }); r.later.old = later({}); r.racks = later({ tug: "berthed", tug_tree: "bay", breath_answer: "garden" })[6];
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 12), walks: new Set(walks).size });
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.orders, { chase: ["tug_lamps", "chase"], ignore: ["vault_voice", "ignore"], study: ["vault_voice", "study"] });
assert.equal(out.walks, 45, "five companions, three orders, three places");
assert.deepEqual(out.shut, ["vault_voice", "shut", 45, false]);
assert.deepEqual(out.gone, ["vault_voice", "vault_voice"]);
assert.ok(out.empty.length === 4 && out.empty.every(n => n > 0), "empty stores trap the player on the tug");
const { old, shut, ...went } = out.later;
assert.match(old[0], /never gave a name/); assert.match(old[1], /thinned out to nothing/); assert.match(old[2], /never became anybody/); assert.match(old[3], /You went after the signal\.\n/);
assert.doesNotMatch(old.join(" "), /\btug\b|lemon|thirty-one/); assert.equal(old[6] + old[7], "");
assert.match(shut[1], /a dead tug/); assert.doesNotMatch(shut.join(" "), /lemon|thirty-one/);
for (const [k, t] of Object.entries(went)) {
  assert.match(t[0], /already dead/, k); assert.match(t[1], /four days late/, k); assert.match(t[4], /names off the tug/, k); assert.match(t[5], /this much soil/, k);
  assert.match(t[6], /fourteen leaves/, k); assert.match(t[7], /inside the open hatch/, k); assert.doesNotMatch(t.join(" "), /never became anybody|undefined/, k);
}
assert.match(out.racks, /turned up in the bay a week later/);
console.log(`PASS sun-playerflow-tug-branch (${out.walks} ways through)`);
