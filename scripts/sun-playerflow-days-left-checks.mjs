// SUN-DAYS-LEFT-01 — the days until the window, on three late screens and in the ending. Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. the number goes down, 44, 16, 5, in every telling, in front of the paragraph that asks for an answer, or, at the last
//      order, at the end of the first paragraph;
//   2. it is there only after the crisis and only when there's a date; the last order's short form doesn't have it;
//   3. nobody dead chalks it, and one person alone isn't "people" or "somebody";
//   4. after the order the number is 3 for a ship that holds course, 0 for the others, and nothing for one that landed;
//   5. nothing on the last screen says that there is plenty of time.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], value = v => typeof v === "function" ? v() : v;
  const start = ({ dead = [], flags = {}, crisis = "breath", known = true } = {}) => {
    resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test");
    Object.assign(state, { past_known: true, crisisPath: crisis, integrity: 50, supplies: 40, cohesion: 60 });
    Object.assign(state.flags, { telling: "a", junctionChoice: "none", spine_late: "done", vault_sacrifice: "split", [EVENT_GROUPS.act1.left]: "none" }, known ? { position_certain: true } : {}, flags);
  };
  const read = id => value(scenes[id].text), r = { rows: [], off: [], ends: {}, before: [] };
  const IDS = ["offshift_open", "faction_split", "final_choice"], tellings = [{}, { telling: "b" }, { telling: "a", round: "3" }];
  const casts = [[], ["jiro"], ["elias", "mira"], ALL.filter(w => w !== "sela"), ALL.filter(w => w !== "jiro"), ALL];
  for (const flags of tellings) for (const dead of casts) for (const id of IDS) { if (id === "offshift_open" && dead.length === 8) continue; start({ dead, flags }); r.rows.push({ id, dead, flags, line: DAYS_LEFT[id](), text: read(id) }); }
  for (const id of IDS) { start({ known: false }); r.off.push(read(id)); start({ crisis: null }); r.off.push(read(id)); }
  start({ flags: { form: "read" } }); r.off.push(read("final_choice"));
  for (const final of ["hold", "comfort", "transmission", "endure", "turn"]) for (const dead of [[], ALL]) { start({ dead, flags: { final } }); r.ends[final + dead.length] = daysLeftEndingLine("Still Burning"); }
  start({ flags: { final: "hold" } }); r.landed = daysLeftEndingLine("Landfall"); start({ known: false, flags: { final: "hold" } }); r.undated = daysLeftEndingLine("Still Burning");
  for (const before of BEFORE_KEYS) { start({ flags: { before } }); r.before.push(beforeText("final_choice", read("final_choice"))); }
  return r;
})())`));

let full = 0;
const NUMBER = { offshift_open: /\b44\b/, faction_split: /\b16\b/, final_choice: /\b5\b/ };
for (const { id, dead, flags, line, text } of out.rows) {
  const at = `${id} ${JSON.stringify(flags)} without ${dead.join(", ") || "nobody"}`, parts = text.split("\n\n");
  assert.match(line, NUMBER[id], at);
  if (id === "faction_split" && !parts.includes(line)) { full++; continue; } // SUN-FEWER-TAPS-01: a supper that has enough on it leaves the number out
  if (id === "final_choice") { assert.equal(text.split(line).length, 2, `${at}: once`); assert.ok(parts.length > 1 && parts[0].endsWith(` ${line}`), `${at}: beside what the order is about`); } // SUN-LESS-SLOG-01
  else {
    assert.equal(parts.filter(p => p === line).length, 1, `${at}: once`);
    assert.equal(parts.indexOf(line), parts.length - 2, `${at}: in front of the question`);
  }
  if (dead.includes("jiro")) assert.doesNotMatch(line, /Jiro takes/, at);
  if (dead.length >= 8 && id !== "final_choice") assert.doesNotMatch(line, /people|somebody|jiro/i, at);
}
for (const id of ["faction_split", "final_choice"]) assert.equal(new Set(out.rows.filter(r => r.id === id && !r.dead.length).map(r => r.line)).size, 3, `${id}: three tellings`);
for (const text of out.off) assert.doesNotMatch(text, /galley door/);
for (const [final, line] of Object.entries(out.ends)) { assert.match(line, final.startsWith("hold") ? /door is 3\./ : /door is 0\./, final); if (final.endsWith("8")) assert.doesNotMatch(line, /body/, final); }
assert.deepEqual([out.landed, out.undated], ["", ""]);
for (const text of out.before) assert.doesNotMatch(text, /as long as you like/);
console.log(`Days-left checks passed (${out.rows.length} screens, ${Object.keys(out.ends).length} endings).`);
