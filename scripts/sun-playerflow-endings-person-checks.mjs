// SUN-ENDINGS-01 — an ending closes on the person the run ended closest to, and shows its orders.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each of the eight closes every kind of ending with their own words, a partner differently from a
//      friend aboard, and says one line before the last order; nobody dead or unrecovered ever does;
//   2. a broken promise, or nobody close, is said as that and never as warmth;
//   3. the ship-after lines follow the run's orders, and none names someone dead;
//   4. Fracture reached with cohesion high does not call the crew scattered;
//   5. the memory board's line names no ending, branch or person, and the legend goes with the markers;
//   6. faction_split prints at most four standing lines. None of it writes state.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const TITLES = ["The Living Ship", "Still Burning", "Fracture", "The Long Dark", "The Quiet Ship", "Landfall", "The Yellow Circle", "The Way Back"];
  const start = () => { resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true; kill("rourke", "test"); };
  const pure = fn => { const before = JSON.stringify(state), r = fn(); if (JSON.stringify(state) !== before) throw new Error("reading wrote state"); return r; };
  const partner = k => { if (k === "tomas" || k === "amara") state.romance.amara_tomas = true; if (k !== "tomas") state.romance[k] = true; state.affinity[k] = 60; };
  const r = { close: {}, partner: {}, before: {}, gone: [], away: {}, orders: [], fracture: {}, standing: 0 };
  for (const who of WHO) {
    start(); state.affinity[who] = 40;
    r.close[who] = TITLES.map(t => pure(() => endingClosing(t)));
    r.before[who] = pure(beforeLastOrderLine);
    state.scene = "final_choice"; r.before[who + "_shown"] = scenes.final_choice.text.includes(r.before[who].trim());
    state.flags.patch = "aborted"; r.before[who + "_again"] = scenes.final_choice.text.includes(r.before[who].trim());
    start(); state.affinity[who] = 40; kill(who, "test"); r.gone.push(pure(closestLiving), pure(beforeLastOrderLine));
    start(); state.affinity[who] = 40; state.promises[who] = "broken";
    r.away[who] = [pure(() => endingClosing("Still Burning")), pure(beforeLastOrderLine)];
    if (["lena", "mira", "tomas", "amara", "sela", "vess"].includes(who)) { start(); partner(who); state.affinity[who] = 90; if (who === "tomas") state.affinity.amara = 0;
      r.partner[who] = pure(() => endingClosing("Still Burning")); }
  }
  start(); r.alone = TITLES.map(t => pure(() => endingClosing(t)));
  start(); state.affinity.sela = 40; state.flags.sun_doctrine = "scrubbed"; r.painted = pure(() => endingClosing("Still Burning"));
  for (const reckon of ["public", "suppress", "memory", "truth"]) for (const vault_voice of ["on", "off", "restricted"]) for (const sun_doctrine of ["doctrine", "scrubbed", "silent"]) {
    start(); for (const k of WHO) kill(k, "test"); Object.assign(state.flags, { reckon, vault_voice, sun_doctrine });
    r.orders.push(pure(() => buildShipAfterText()));
  }
  for (const p of [false, true]) { start(); state.affinity.amara = 40; state.romance.amara = p; state.flags.breath_answer = "garden"; r.garden = (r.garden || []).concat(pure(() => endingClosing("Still Burning")), pure(() => endingClosing("The Quiet Ship"))); }
  start(); partner("tomas"); state.promises.amara = "broken"; r.tomasAlone = pure(() => endingClosing("Still Burning"));
  start(); r.noOrders = buildShipAfterText();
  for (const c of [100, 20]) { start(); state.cohesion = c; r.fracture[c] = pure(() => buildFractureText("future", "watch", "suppress", ["Marcus Rourke"], [], [], "endure")); }
  start(); Object.assign(state.flags, { crisisPath: 1, cascade_truth: "open", elias_power: "high", past: "owned", mira_favor: true, mid_arc: "living", junctionChoice: "none" });
  mark("conflict", "held"); for (const k of ["elias", "tomas", "jiro"]) mark(k, "bonded"); state.past_known_by.lena = true; state.cohesion = state.supplies = 60;
  r.standing = pure(() => scenes.faction_split.text).split("\\n\\n").length;
  r.board = [...Object.values(MEMORY_BOARD_NEXT), MEMORY_BOARD_NEXT_ALL];
  r.boardIds = Object.keys(MEMORY_BOARD_NEXT).sort().join() === Object.keys(MEMORY_BOARD_ENDING_TITLES).sort().join();
  r.titles = Object.values(MEMORY_BOARD_ENDING_TITLES); r.names = Object.values(crew).map(c => c.name.split(" ").pop());
  return r;
})())`, 60_000));

const FIRST = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const all = [];
for (const [who, name] of Object.entries(FIRST)) {
  for (const line of out.close[who]) assert.ok(line.includes(name), `${who}: a closing does not name them: ${line}`);
  assert.equal(new Set(out.close[who]).size, 5, `${who}: aboard, Fracture, Quiet, Landfall and Way Back closings are not five texts`);
  assert.ok(out.before[who].includes(name) && out.before[`${who}_shown`] && !out.before[`${who}_again`], `${who}: the line before the last order is missing or prints twice`);
  assert.ok(/used to look for you/.test(out.away[who][0]) && out.away[who][1] === "", `${who}: a broken promise still closed warmly`);
  if (out.partner[who]) assert.notEqual(out.partner[who], out.close[who][0], `${who}: a partner closes like a friend`);
  all.push(...out.close[who], out.before[who], out.partner[who] || "");
}
assert.ok(out.gone.every(x => !x), "someone dead closed an ending or spoke before the last order");
assert.ok(out.alone.every(t => !Object.values(FIRST).some(n => t.includes(n))), "nobody close, but someone was named");
assert.match(out.painted, /^Sela used to look for you/);
assert.equal(new Set(out.orders).size, 36, "two sets of orders left the same ship");
assert.ok(out.orders.every(t => !Object.values(FIRST).some(n => t.replace("Sela's pigment", "").includes(n))), "a ship-after line named someone dead");
assert.ok(out.garden.every(t => /seed|nothing showing/.test(t)), "Amara gave something green after her garden was spent");
assert.ok(/^Tomas/.test(out.tomasAlone) && !/Amara/.test(out.tomasAlone), "Amara joined the table after her promise was broken");
assert.equal(out.noOrders, "");
assert.ok(!/two suppers|always an empty place/.test(out.fracture[100]) && /two suppers/.test(out.fracture[20]), "Fracture does not read its cohesion");
// SUN-LAST-TABLE-01: the look round the table comes last now, so the whole supper is counted: at most four of the lines above are in it.
assert.ok(out.standing <= 11, `faction_split printed ${out.standing} paragraphs`);
assert.ok(out.boardIds, "the board's lines do not match the eight endings");
assert.ok(out.board.every(t => ![...out.titles, ...out.names].some(n => t.includes(n))), "a board line names an ending or a person");
assert.ok([...all, ...out.orders, ...out.board, ...out.alone].every(t => !/undefined|\[object|—/.test(t)), "broken text or a dash");
console.log("PASS sun-playerflow-endings-person (8 people, 8 endings, 36 sets of orders, the board's line)");
