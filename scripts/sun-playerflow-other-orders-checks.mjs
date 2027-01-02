#!/usr/bin/env node
// SUN-OTHER-ORDERS-01 (src/other-orders.js): a second and a third run offer an order that a first run hasn't got, on the big screens that every run has.
// A: a first run, and a run from before the big orders, have none. B: each of them stands in the place of one order, with words, a price and a way on of its own.
// C: what it writes is a good save, and is remembered later. D: a habit's button still goes by the order that its words are about. E: every second run has two early alarms and no seal.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], S = ["integrity", "cohesion", "supplies"], first = text => text.replace(/^"/, "").split(/[.?!]/)[0].trim().split(/\\s+/).length;
  const begin = (round, gone = []) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); const f = state.flags;
    f.round = String(round); f.telling = round === 2 ? "a" : "b"; for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90 }); kill("rourke", "test"); for (const who of gone) kill(who, "test"); };
  // SUN-TALK-AGAIN-01: some of them are only there before the two missing men are found.
  const lost = order => { if (order.missing) delete state.recovered.tomas, delete state.recovered.jiro; };
  const at = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; }, words = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, others = list => list.filter(c => (c.flag || {}).others);
  const keys = [];
  for (const [id, rounds] of Object.entries(OTHER_ORDERS)) {
    begin(1); if (others(at(id)).length) wrong.push(id + ": a first run has one");
    for (const [round, order] of Object.entries(rounds)) {
      const name = id + " " + round + " " + order.key; keys.push(order.key);
      begin(Number(round)); lost(order); delete state.flags.orders; const own = at(id); if (others(own).length) wrong.push(name + ": in a run without the big orders");
      state.flags.orders = "big"; const list = at(id), mine = others(list)[0]; if (!mine) { wrong.push(name + ": isn't there"); continue; }
      if (list.length !== own.length + (order.instead ? 0 : 1)) wrong.push(name + ": another number of buttons");
      for (const flag of order.drop || []) if (flag in mine.flag) wrong.push(name + ": writes " + flag + ", as the order that it replaces does");
      if (first(mine.text) > 6) wrong.push(name + ": too many words on the button");
      if (!scenes[mine.next]) wrong.push(name + ": goes to " + mine.next);
      if (own.some(c => c.text === mine.text)) wrong.push(name + ": the words of another order");
      const said = choiceReplyLines(mine.reply); if (!said.length || said.length > 3) wrong.push(name + ": " + said.length + " lines of answer");
      for (const line of said) if (line.text.split(/\\s+/).length > 55) wrong.push(name + ": a long line, " + line.text.split(/\\s+/).length);
      // No two orders on the screen come to the same, as the buttons show them.
      for (const level of [40, 70, 85]) { const seen = {}; for (const c of weighedChoices(id, list)) { const sum = S.map(k => statChange(k, (c.effects || {})[k] || 0, level)).join("/"); if (sum !== "0/0/0" && seen[sum]) wrong.push(name + ": the same as " + seen[sum] + " at " + level); seen[sum] = c.text; } }
      // Nobody who is gone is asked, or speaks, or is named in the answer.
      for (const who of LIVING_CREW_KEYS) { begin(Number(round), [who]); lost(order); const left = others(at(id) || [])[0]; if (!left) continue;
        for (const line of choiceReplyLines(left.reply)) if (line.who !== who && line.text.includes(crewFirstName(who))) wrong.push(name + ": names " + who + ", who is dead"); if (left.text.includes(crewFirstName(who))) wrong.push(name + ": asks " + who + ", who is dead"); }
      begin(Number(round)); lost(order); state.scene = id; const press = weighedChoices(id, at(id)).find(c => (c.flag || {}).others); if (!choiceIsOpen(press)) wrong.push(name + ": can't be paid for at 90"); makeChoice(press); cancelCinematic();
      if (!gaveOther(order.key)) wrong.push(name + ": not written down"); if (!validImportedSnapshot(snapshotState())) wrong.push(name + ": a save that isn't taken");
      if (others(at(id) || []).some(c => new Set(c.flag.others.split("-")).size !== c.flag.others.split("-").length)) wrong.push(name + ": written down twice");
    }
  }
  if (new Set(keys).size !== keys.length) wrong.push("two with one name");
  for (const bad of ["", "nonsense", "sleep-sleep", "sleep-", 4]) if (isOtherList(bad)) wrong.push("a save may hold others: " + bad);
  // C: later.
  for (const [id, rows] of Object.entries(OTHER_LATER)) for (const [key, line] of rows) { begin(Object.values(OTHER_ORDERS).some(r => (r[2] || {}).key === key) ? 2 : 3); const was = words(id); state.flags.others = key; const now = words(id);
    if (was.includes(line()) || !now.includes(line())) wrong.push(key + ": isn't remembered in " + id); if (now.split("\\n\\n").pop() !== was.split("\\n\\n").pop()) wrong.push(key + ": stands over the buttons of " + id); }
  for (const signal of ["answer", "light"]) for (const round of [1, 2, 3]) { begin(round); state.recovered.vess = false; const was = words("vess_signal"); state.flags.signal = signal; if (words("vess_signal") === was) wrong.push("vess_signal " + round + " doesn't know of " + signal); }
  // SUN-TALK-AGAIN-01: the evening keeps its way out, which is the last button, whoever would come. Tomas's own words take the place of yours. A Commander with a past of their own keeps its answers.
  begin(2); { const was = scenes.intimacy_window.choices, own = (delete state.flags.orders, scenes.intimacy_window.choices), last = was[was.length - 1]; if (last.flag && last.flag.others || last.text !== own[own.length - 1].text) wrong.push("intimacy_window: the way out isn't the last"); if (!/^date_/.test(others(was)[0].next)) wrong.push("intimacy_window: nobody comes");
    for (const [round, id] of [[2, "crew_walk"], [3, "crew_walk"], [2, "intimacy_window"], [3, "intimacy_window"]]) { begin(round); if (id === "crew_walk") lost({ missing: true }); for (const c of others(at(id))) if (freeDoWho(c).length || Object.keys(shipTodo([{ __ssChoice: c }])).length) wrong.push(id + " " + round + ": the new order is on somebody's page, or in a room"); } }
  for (const key of ["himself", "grace"]) { begin(key === "grace" ? 3 : 2); state.flags.others = key; if (/You tell them in the mess/.test(words("act2_tether_truth"))) wrong.push(key + ": you tell them all the same"); }
  begin(2); state.flags.before = Object.keys(BEFORE)[0]; if (!before() || others(at("past_leak")).length) wrong.push("past_leak: a new answer over those of a past");
  // SUN-VESS-AGAIN-01: a scene that is told another way (love-again.js) leaves the new order its own answer, and gives the usual ones theirs.
  { const way = loveWay; for (const id of Object.keys(OTHER_ORDERS).filter(id => LOVE_WAYS[id])) for (const [round, order] of Object.entries(OTHER_ORDERS[id])) { begin(Number(round)); loveWay = () => 1; const plain = at(id), mine = others(plain)[0], k = plain.indexOf(mine);
    for (const n of [2, 3]) { loveWay = () => n; const told = at(id), c = others(told)[0]; if (!c || c.text !== mine.text || JSON.stringify(c.reply) !== JSON.stringify(mine.reply)) wrong.push(id + " " + round + ", told way " + n + ": the new order has somebody else's answer");
      state.flags.round = "1"; const own = at(id); state.flags.round = round; told.forEach(t => { if (!(t.flag || {}).others && !own.some(o => o.text === t.text && JSON.stringify(o.reply) === JSON.stringify(t.reply))) wrong.push(id + " " + round + ", told way " + n + ": another answer behind " + t.text); }); } } loveWay = way; }
  // D.
  for (const [habit, { at: where }] of Object.entries(HABITS)) for (const id of Object.keys(where)) for (const round of Object.keys(OTHER_ORDERS[id] || {})) { begin(Number(round)); state.flags.habits = habit; const button = habitChoices(id, at(id)).find(c => c.tag); if (button && (button.flag || {}).others) wrong.push(id + ": the habit " + habit + " goes by another order"); }
  // The vote goes with who is there.
  begin(2); if (pumpHands().next !== "prom_price") wrong.push("four to three isn't for the air"); begin(2, ["lena", "amara"]); if (pumpHands().next !== "breath_onset") wrong.push("two to three is for the air");
  // E: and who gets out first is asked in those two runs.
  for (let i = 0; i < 24; i++) { beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); const f = state.flags, events = f.act1_left.split("-"), alarms = events.filter(e => EARLY_ALARMS.includes(e)).length;
    if (f.round === "2" ? alarms !== 2 || events.includes("seal") : alarms !== 1 || !events.includes("seal")) wrong.push("round " + f.round + " has " + events); if (settledHere("cut_out") !== (f.round === "1")) wrong.push("cut_out in round " + f.round); }
  return wrong; })())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SUN-OTHER-ORDERS PASS: every order is there in its own run and no other, pays its own price, keeps to who is alive, and is remembered");
