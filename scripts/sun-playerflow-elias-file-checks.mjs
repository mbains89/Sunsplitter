// SUN-ELIAS-FILE-01 (L-066) — Elias spends the file when the crew has come apart.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. faction_split sends a run to the common area only when it is due, and only once;
//   2. every way through ends back at faction_split, writes its flags, pays what it says and survives Continue;
//   3. the count adds up, level goes to the chair, and nobody dead or not yet aboard is on either side;
//   4. no screen can trap a player with nothing left;
//   5. the reckoning and the endings remember it, and a run where it never happened is told the old words.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], walks = new Set(), ALL = ["lena", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!(o.adrift || []).includes(w)) state.recovered[w] = true;
    state.past_known = true; state.crisisPath = "breath"; Object.assign(state.flags, { junctionChoice: "none", spine_late: "done", vault_sacrifice: "split" }, o.flags);
    for (const w of ALL) { state.trust[w] = o.trust == null ? 60 : o.trust; state.affinity[w] = o.affinity || 0; } state.trust.elias = 60; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 50, supplies: 30, cohesion: 20 }, o.stats); };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const list = () => scenes[state.scene].choices;
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const pick = c => { const before = [state.supplies, state.cohesion, state.integrity], from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== Math.max(0, before[i] + statChange(k, (c.effects || {})[k] || 0, before[i]))) errors.push(from + " paid " + k + " wrong for " + c.text); }); };
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const r = {};
  const enters = o => { start(o); show("faction_split"); return state.scene; };
  r.due = enters(); r.floor = enters({ stats: { cohesion: 0 } }); r.edge = enters({ stats: { cohesion: 45 } });
  r.calm = enters({ stats: { cohesion: 46 } }); r.noElias = enters({ dead: ["elias"] }); r.few = enters({ dead: ["lena", "mira", "tomas", "amara", "jiro"] }); r.done = enters({ flags: { file: "held", file_end: "post" } });
  // SUN-ELIAS-SPENDS-01: with the crew holding together, it takes him being done with you, and he says so.
  const him = (trust, cohesion, past) => { start({ stats: { cohesion }, flags: { past } }); state.trust.elias = trust; show("faction_split"); return state.scene === "file_spent" ? text() : ""; };
  r.him = [him(34, 70, "denied"), him(60, 70, "threatened"), him(20, 95, "owned")]; r.notHim = [him(35, 70, "denied"), him(34, 71, "denied"), him(60, 71, "threatened"), him(21, 95, "owned")];
  start(); state.past_known = false; show("faction_split"); r.untold = state.scene;
  const ways = (o, at) => { const go = trail => {
      start(o); show("faction_split"); for (const n of trail) { const from = state.scene; pick(list()[n]); if (state.scene === from) { errors.push(at + ": stuck on " + from); return; } reload(at); }
      if (state.scene === "faction_split") { const f = state.flags; if (!f.file || !f.file_end) errors.push(at + ": came back without an answer"); walks.add([f.file, f.file_call || "-", f.file_days || "-", f.file_end].join()); show("faction_split"); if (state.scene !== "faction_split") errors.push(at + ": it happened twice"); return; }
      for (const w of [...(o.dead || []), ...(o.adrift || [])]) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(text())) errors.push(at + ": " + w + " is not there and is named on " + state.scene);
      if (enabled() !== list().length || !enabled()) errors.push(at + ": a dead button on " + state.scene);
      list().forEach((c, n) => go([...trail, n])); }; go([]); };
  for (const [trust, affinity] of [[60, 0], [20, 40], [20, 0]]) for (const dead of [[], ["lena", "amara"], ["tomas", "mira", "vess"]]) ways({ trust, affinity, dead, flags: { tug: dead.length ? "berthed" : undefined } }, [trust, affinity, dead.join("+")].join("/"));
  ways({ adrift: ["jiro", "vess"], stats: { cohesion: 0, supplies: 0, integrity: 3 } }, "adrift and empty");
  // Counts: from nobody to everybody on the Commander's side, asked both ways.
  r.counts = [];
  for (const call of ["stood", "corridor"]) for (const crewSize of [3, 4, 6, 7]) for (let n = 0; n <= crewSize; n++) {
    const aboard = ALL.slice(0, crewSize); start({ dead: ALL.slice(crewSize), trust: 0, flags: { file_call: call } }); aboard.slice(0, n).forEach(w => { state[call === "stood" ? "trust" : "affinity"][w] = 60; });
    show("file_count"); const t = text(), c = fileCount(), at = t.indexOf("On Elias");
    for (const w of ALL) { const i = t.indexOf(FILE_SIDES[w].yes.slice(0, 18)); if (aboard.includes(w) && aboard.indexOf(w) < n && !t.includes(FILE_SIDES[w].yes.replace(/<[^>]+>/g, ""))) errors.push(w + " did not stand with you"); }
    if (c.yes.length !== n || c.yes.length + c.no.length !== crewSize) errors.push("miscounted " + [call, crewSize, n]);
    if ((list().length === 3) !== (n * 2 >= crewSize) || t.includes("Level goes to the chair") !== (n * 2 === crewSize)) errors.push("wrong result " + [call, crewSize, n]);
  }
  start({ trust: 35, flags: { file_call: "stood" } }); state.romance.mira = true; r.lover = fileCount().yes;
  r.redirects = ["file_spent", "file_count", "file_watch", "file_back"].map(id => { start({ dead: ["elias"] }); show(id); return state.scene; });
  const t = x => typeof x === "function" ? x() : x;
  const later = (flags, dead) => { start({ flags, dead }); return [t(scenes.faction_split.text), t(scenes.reckon_summary.text), fileEndingLine()]; };
  r.never = later({ past: "denied" }); r.held = later({ file: "held", file_end: "post", past: "denied" }); r.back = later({ file: "yielded", file_end: "back" }); r.wall = later({ file: "outvoted", file_end: "wall" });
  r.ends = []; for (const dead of [[], ["elias"]]) for (const [file, end] of [["held", "post"], ["held", "keys"], ["held", "wall"], ["yielded", "back"], ["outvoted", "back"], ["yielded", "shared"]]) r.ends.push(later({ file, file_end: end }, dead)[2]);
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 12), walks: [...walks].sort() });
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual([out.due, out.floor, out.edge], ["file_spent", "file_spent", "file_spent"]);
assert.deepEqual([out.calm, out.noElias, out.few, out.done, out.untold], Array(5).fill("faction_split"));
assert.deepEqual(out.notHim, ["", "", "", ""]);
for (const said of out.him) { assert.match(said, /He folds the page in half/); assert.match(said, /Either way, they say it knowing/); assert.doesNotMatch(said, /It's worse|can't agree on what time/); }
assert.match(out.him[1], /it buys them a say/); assert.doesNotMatch(out.him[1], /I'm ready/); assert.match(out.him[0], /I've stopped thinking so/);
assert.equal(out.walks.length, 9 + 6 + 18, `yielded, held and outvoted: ${out.walks.join(" ")}`);
assert.deepEqual(out.lover, ["mira"], "someone who shared your bed stands with you at a trust of 35");
assert.deepEqual(out.redirects, Array(4).fill("faction_split"));
assert.match(out.never[0], /Tonight he has brought it to supper/); assert.match(out.never[1], /Elias knows how you got your seat/); assert.equal(out.never[2], "");
for (const [k, first] of [["held", /stood up and were counted/], ["back", /somebody else to be angry with/], ["wall", /clear tape over the two names/]]) {
  assert.match(out[k][0], first, k); assert.doesNotMatch(out[k][0], /still has your file|started to keep a list/, k); assert.match(out[k][1], /Everybody aboard knows/, k); assert.ok(out[k][2], k);
}
assert.equal(new Set(out.ends).size, 9, "six lines, three of which change when Elias is dead");
for (const line of out.ends.slice(6)) assert.doesNotMatch(line, /Elias (has|still has|never did)/, line);
console.log(`PASS sun-playerflow-elias-file (${out.walks.length} ways through)`);
