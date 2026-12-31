import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

// SUN-BUTTON-ORDER-01: the place of a button does not tell what kind of answer it is.
const runtime = loadGame(ROOT);
const out = JSON.parse(runtime.evaluate(`JSON.stringify((${check.toString()})())`, 60_000));

for (const { id, order, texts } of out.table) {
  assert(texts, `${id}: no such scene, or its orders are not a plain list`);
  assert.deepEqual([...order].sort(), texts.map((_, i) => String(i + 1)), `${id}: "${order}" does not place each of its ${texts.length} orders once`);
  assert.notDeepEqual([...order], [...order].sort(), `${id}: the order is the written one, so the line is not needed`);
}
for (const { id, order, now, drawn, written, older } of out.shown) {
  assert.deepEqual(drawn, [...order].map(n => now[n - 1]), `${id}: the buttons are not in the order of the table`);
  assert.deepEqual(older, written, `${id}: an older run no longer has its buttons where they were`);
}
assert(out.shown.length > out.table.length * 0.8, `only ${out.shown.length} of ${out.table.length} scenes could be shown`);
const share = (list, test) => list.filter(test).length / list.length;
const first = share(out.values, v => v[0] === Math.max(...v)), last = share(out.values, v => v.at(-1) === Math.min(...v));
assert(first > 0.2 && first < 0.4, `the first button is the kindest in ${Math.round(first * 100)} of 100 scenes`);
assert(last > 0.1 && last < 0.4, `the last button is the coldest in ${Math.round(last * 100)} of 100 scenes`);
console.log(`SUN-BUTTON-ORDER-01 PASS — ${out.table.length} scenes reordered. Of ${out.values.length} with a clear kindest and coldest order, the first button is the kindest in ${Math.round(first * 100)} of 100, and the last is the coldest in ${Math.round(last * 100)} of 100.`);

function check() {
  persistSave = () => true;
  beginFreshCampaign({ persist: false }); // SUN-RING-VOICES-01: crisis has its fourth order only in a run
  const table = Object.entries(BUTTON_ORDER).map(([id, line]) => {
    const texts = Array.isArray(scenes[id]?.choices) ? scenes[id].choices.map(c => c.text) : null;
    return { id, order: line.split(" ").find(one => one.length === texts?.length) || line, texts }; // SUN-SIX-SCENES-OUT-01: a line for each number of orders
  });
  // How kind an order reads: what it does to the crew's trust, and which way it leans.
  const sum = who => Object.values(who || {}).reduce((a, b) => a + b, 0);
  const kind = c => (c.effects?.cohesion || 0) + ((c.lean?.living || 0) - (c.lean?.future || 0)) * 1.5 + (sum(c.affinity) + sum(c.trust)) * 0.2;
  beginFreshCampaign({ persist: false });
  const values = Object.entries(scenes).filter(([, s]) => Array.isArray(s.choices) && s.choices.length > 2)
    .map(([id, s]) => orderedChoices(id, s.choices).map(kind)).filter(v => Math.max(...v) - Math.min(...v) >= 3);
  const box = document.getElementById("choices");
  const buttons = id => {
    box.children.length = 0;
    state.integrity = state.cohesion = state.supplies = state.embryos = 70;
    for (const who of Object.keys(crew)) { state.recovered[who] = true; state.trust[who] = 90; }
    state.dead = [];
    showScene(id, { skipOnEnter: true }); cancelCinematic();
    written = state.scene === id ? scenes[id].choices.map(c => escapeHtml(c.text)) : [];
    return box.children.map(b => b.innerHTML.match(/choice-label">([^<]*)/)[1]);
  };
  const shown = [];
  let written = []; // some scenes offer other orders in another run, so they are read off the same run
  for (const { id, order, texts } of table) {
    if (!texts || order.length !== texts.length) continue;
    beginFreshCampaign({ persist: false });
    if (commanderSigning) confirmCommanderCreate();
    const drawn = buttons(id), now = written;
    beginFreshCampaign({ persist: false });
    if (commanderSigning) confirmCommanderCreate();
    delete state.flags[EVENT_GROUPS.act1.left];
    const older = buttons(id);
    if (drawn.length === order.length && now.length === order.length) shown.push({ id, order, now, drawn, written, older });
  }
  return { table, shown, values };
}
