#!/usr/bin/env node
// SUN-BIG-ORDERS-01 (src/big-orders.js, src/shorter-run.js): a few big orders move the ship's numbers, everything else is talk, the side stories
// take turns, and a run is shorter. A: what a run draws, and that nothing comes back too soon. B: whole runs, by chance and by somebody who wants
// one of the three numbers. C: talk moves no number, and no two orders
// on one screen come to the same (Manraj 2026-12-31). D: every number goes up in many orders, early and late. E: an older save plays as it did.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 100_000));

// A.
const drawn = run(`
  const wrong = [], keys = [SIDE_EARLY, SIDE_LONG, SIDE_SMALL, SIDE_TURN].flatMap(Object.keys); if (new Set(keys).size !== keys.length) wrong.push("two stories with one name");
  const had = { early_side: [], side_long: [], side_small: [], side_turn: [] }, rooms = {};
  cancelCinematic(); localStorage.clear(); resetRunState(); Math.random = seededRandom(77);
  for (let i = 0; i < 60; i++) {
    beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); const f = state.flags, events = f.act1_left.split("-");
    if (!validImportedSnapshot(snapshotState())) wrong.push(i + ": a save that isn't taken");
    const second = f.round === "2"; // SUN-OTHER-ORDERS-01: two alarms, and no seal
    if (events.filter(e => EARLY_ALARMS.includes(e)).length !== (second ? 2 : 1) || events.includes("seal") === second || events.length > 3) wrong.push(i + ": events " + events);
    if (f.own.split("-").length !== 3) wrong.push(i + ": stories of their own " + f.own);
    if (!f.rooms_draw.includes("baths")) wrong.push(i + ": no baths among the doors");
    if (Object.keys(RESCUE_TROUBLES).filter(place => f[place + "_trouble"]).length !== 1) wrong.push(i + ": troubles");
    if (!!f.matter !== !!MATTERS[f.side_long]) wrong.push(i + ": a small matter out of turn");
    for (const key of Object.keys(had)) had[key].push(f[key]);
  }
  return { wrong, had, all: [SIDE_LONG, SIDE_SMALL, SIDE_TURN].map(o => Object.keys(o).length) };`);
assert.deepEqual(drawn.wrong, []);
["side_long", "side_small", "side_turn"].forEach((key, i) => {
  const list = drawn.had[key], n = drawn.all[i];
  for (let at = 0; at + n <= list.length; at++) assert.equal(new Set(list.slice(at, at + n)).size, n, `${key}: one comes back before the others have been: ${list.slice(at, at + n)}`);
});
assert.equal(new Set(drawn.had.early_side).size, 8, `the early side stories: ${[...new Set(drawn.had.early_side)]}`);

// B. Whoever wants cohesion takes every evening there is, so theirs is the longest run and the nearest to the limit: it is measured over
// 100 runs (SUN-WEEKS-01), because the middle of 28 moves by four screens with the luck of the draw.
const played = (mode, runs) => run(`
  const S = ["integrity", "cohesion", "supplies"], M = "${mode}", r = { wrong: [], screens: [], ends: [], moved: [] };
  for (let seed = 1; seed <= ${runs}; seed++) {
    const rnd = seededRandom(seed * 4409); cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = "";
    Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic(); let n = 0;
    for (; n < 400 && !document.getElementById("ending-title").textContent; n++) {
      if (commanderSigning) confirmCommanderCreate();
      const id = state.scene, list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { r.wrong.push(seed + ": stuck at " + id); break; }
      // An ability's own button (src/habits.js) is looked at in sun-playerflow-two-habits.
      const sums = list.map(b => b.__ssChoice || {}).filter(c => !c.tag).map(c => [...S, "embryos"].map(k => (c.effects || {})[k] || 0).join()).filter(sum => sum !== "0,0,0,0");
      if (new Set(sums).size !== sums.length) r.wrong.push(seed + ": two orders with the same numbers at " + id + " " + sums.join(" "));
      let pick = Math.floor(rnd() * list.length);
      if (M !== "chance" && id !== "final_choice") {
        const worth = list.map(b => { const e = (b.__ssChoice || {}).effects || {}, at = S.map(k => e[k] || 0);
          return M === "all" ? Math.min(...S.map((k, i) => state[k] + at[i])) * 10 + at[0] + at[1] + at[2] : at[S.indexOf(M)] * 10 + at[0] + at[1] + at[2]; });
        const best = worth.map((w, i) => [w, i]).filter(([w]) => w === Math.max(...worth)); pick = best[Math.floor(rnd() * best.length)][1];
      }
      list[pick].onclick(); cancelCinematic();
      if (n % 20 === 9 && !document.getElementById("ending-title").textContent && !validImportedSnapshot(snapshotState())) r.wrong.push(seed + ": a bad save at " + state.scene);
    }
    if (!document.getElementById("ending-title").textContent) r.wrong.push(seed + ": no ending");
    r.screens.push(n); r.ends.push(S.map(k => state[k]));
  }
  return r;`);
const middle = list => [...list].sort((a, b) => a - b)[list.length >> 1], line = [];
for (const [mode, at, least] of [["chance"], ["integrity", 0, 70], ["cohesion", 1, 80], ["supplies", 2, 70], ["all"]]) {
  const r = played(mode, mode === "cohesion" ? 100 : 28), ends = [0, 1, 2].map(i => middle(r.ends.map(e => e[i])));
  assert.deepEqual(r.wrong, [], mode);
  assert.ok(middle(r.screens) <= 125, `${mode}: a run is ${middle(r.screens)} screens`);
  if (least) assert.ok(ends[at] >= least, `whoever wants ${mode} ends at ${ends[at]}`);
  if (mode === "all") assert.ok(Math.min(...ends) >= 42, `whoever looks after all three ends at ${ends}`);
  line.push(`${mode} ${middle(r.screens)} screens, ends ${ends.join("/")}`);
}

// C, D and E.
const rest = run(`
  const wrong = [], S = ["integrity", "cohesion", "supplies"];
  cancelCinematic(); localStorage.clear(); resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90 }); state.flags.act1_left = "none";
  const lists = {}; for (const id of Object.keys(scenes)) { try { const c = scenes[id].choices; lists[id] = typeof c === "function" ? c() : c; } catch { /* a scene that can't be read out of its place */ } }
  let talk = 0;
  for (const [id, list] of Object.entries(lists)) if (Array.isArray(list) && list.length) {
    if (weighedChoices(id, list) !== list) wrong.push(id + ": an older run has other numbers");
    state.flags.orders = "big"; const now = weighedChoices(id, list); delete state.flags.orders;
    if (now.length !== list.length || now.some((c, i) => c.text !== list[i].text || JSON.stringify(c.trust) !== JSON.stringify(list[i].trust) || JSON.stringify(c.affinity) !== JSON.stringify(list[i].affinity))) wrong.push(id + ": an answer has changed");
    if (BIG_NUMBERS[id] || STOP_SCENE.test(id) || OWN_NUMBERS.has(id)) continue;
    talk++; if (now.some(c => S.some(k => (c.effects || {})[k]))) wrong.push(id + ": talk moves a number");
  }
  const early = "dying intro_elias vault_reveal status lead_prompt hydroponics power_crisis private_stores coolant_trade event_cold seal_or_food crisis".split(" "), up = {};
  for (const [id, { by, ...rows }] of Object.entries(BIG_NUMBERS)) S.forEach((k, i) => { const half = early.includes(id) ? "early" : "late"; if (Object.values(rows).some(row => row[i] >= 4)) (up[k] = up[k] || { early: 0, late: 0 })[half]++; });
  // As the buttons show them, too: a gain counts for less on a number that's nearly full.
  for (const [id, { by, ...rows }] of Object.entries(BIG_NUMBERS)) for (const at of [40, 70, 85]) {
    const seen = {}; for (const [name, row] of Object.entries(rows)) { const sum = row.map((v, i) => statChange(S[i], v, at)).join("/"); if (row.some(Boolean) && seen[sum]) wrong.push(id + ": " + seen[sum] + " and " + name + " both come to " + sum + " at " + at); seen[sum] = name; }
  }
  for (const id of Object.keys(BIG_NUMBERS)) if (!scenes[id]) wrong.push(id + " isn't a scene");
  // What Lena says much later that you did by Rourke's bed is what the screen told (src/small-answers.js, bay).
  for (const [id, told] of Object.entries({ silence: /"Status," you say/, rourke_end: /twelve minutes/, rourke_stop: /gone .* before anybody has closed his eyes/, rourke_try: /You thank Lena/ })) { state.flags.orders = "big"; if (!told.test(settledText(id, ""))) wrong.push(id + ": Lena will say something that never happened"); delete state.flags.orders; }
  for (const id of Object.keys(SETTLED)) { if (!scenes[id]) wrong.push(id + " isn't a scene"); state.flags.orders = "big"; if (!settledText(id, "").trim() || /undefined/.test(settledText(id, ""))) wrong.push(id + ": no words"); delete state.flags.orders; }
  // The slate is read when the button is pressed, not when it's drawn.
  state.flags.orders = "big"; let how = "hurt"; const [slate] = weighedChoices("posts", [{ text: "x", next: "y", get flag() { return { posts_end: how }; } }]); const before = slate.effects; how = "well"; if (JSON.stringify(before) === JSON.stringify(slate.effects)) wrong.push("the slate keeps its first answer");
  how = "hurt"; const hull = state.integrity, draw = left => { state.integrity = left; return weighedChoices("posts", [{ text: "x", next: "y", get flag() { return { posts_end: how }; } }])[0]; };
  if (!canAffordEffects(draw(3).effects)) wrong.push("the slate can't be pressed on a ship with no hull left");
  const crewHad = state.cohesion; state.cohesion = 1; if (!canAffordEffects(draw(50).effects)) wrong.push("the slate can't be pressed when nobody's together"); state.cohesion = crewHad;
  const low = draw(5), price = low.effects; state.integrity = 1; if (low.effects !== price || !price.integrity) wrong.push("the slate shows one price and takes another"); state.integrity = hull; delete state.flags.orders;
  // The Commander's past has its evening, and the alarm stays.
  beginFreshCampaign({ persist: false, before: BEFORE_KEYS[0] }); const events = state.flags.act1_left.split("-"); if (!events.includes("before") || !events.some(e => EARLY_ALARMS.includes(e))) wrong.push("a past costs the alarm: " + events);
  return { wrong, talk, up };`);
assert.deepEqual(rest.wrong, []);
assert.equal(Object.keys(rest.up).length, 3, "a number that no order raises"); assert.ok(rest.talk > 100, `only ${rest.talk} scenes of talk`);
for (const [key, { early, late }] of Object.entries(rest.up)) assert.ok(early >= 5 && late >= 10, `${key} can go up in ${early} early orders and ${late} later ones`);

// F. SUN-FOLD-REPORTS-01: two screens that only reported how the trip to Jiro began are told as the answer, with all that they said and wrote, in every
// run with big orders. An older run, and a save made on one of them, have the screen.
const reports = run(`
  const wrong = [], go = (id, orders, turn, dead) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); dead.forEach(who => kill(who, "test")); state.recovered.tomas = true;
    if (orders) Object.assign(state.flags, { orders, side_turn: turn }); showScene(id); return document.getElementById("story").innerHTML.replace(/<[^>]+>/g, " ");
  };
  for (const id of ["act3_reckoning_burn_stale", "act3_reckoning_delay"]) for (const dead of [[], ["mira"], ["amara"]]) {
    for (const turn of ["steps", "boat"]) {
      const shown = go(id, "big", turn, dead), at = id + " " + turn + " " + dead, late = id === "act3_reckoning_delay";
      if (state.scene !== "act3_reckoning_cut" || !isRecovered("jiro")) wrong.push(at + ": ends on " + state.scene);
      for (const part of ["needle", late ? "a day late" : "eleven days old", ...(!late && !dead.includes("mira") ? ["Mira does the sums"] : []), ...(late && !dead.includes("amara") ? ["not a vote"] : [])]) if (!shown.includes(part)) wrong.push(at + " doesn't say: " + part);
      if (dead.some(who => scenes[id].text().includes(crew[who].first))) wrong.push(at + ": somebody dead is in it");
      if (!state.flags.margin_committed || !!state.flags.margin_spent_extra !== late || !!state.flags.burn_unverified === late) wrong.push(at + ": the order wasn't kept");
    }
    go(id, "", "", dead); if (state.scene !== id) wrong.push(id + ": an older run has lost its screen");
  }
  go("act3_reckoning_delay", "", "", []); state.flags.orders = "big"; showScene(state.scene, { resume: true }); if (state.scene !== "act3_reckoning_delay") wrong.push("a save made on the screen doesn't open on it");
  return wrong;`);
assert.deepEqual(reports, []);
console.log(`PASS sun-playerflow-big-orders: ${line.join("; ")}; ${rest.talk} scenes of talk; orders that raise each number, early and late: ${Object.entries(rest.up).map(([k, v]) => `${k} ${v.early}+${v.late}`).join(", ")}`);
