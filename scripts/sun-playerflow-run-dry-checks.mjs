#!/usr/bin/env node
// SUN-RUN-DRY-01: a ship with no hull left, or no food, is in trouble (src/run-dry.js).
//   1. each crisis comes at 10 or less, after a warning, once a run, in a run with big orders and two people or more, and never otherwise;
//   2. whoever trusts you decides what the crew's own way is worth: at half of them it works, and below that the button says what is lost;
//   3. every answer pays what its button says, writes its flag, survives Continue and import, and has its line in What Remains;
//   4. with nothing left at all there's still an answer, in every crew; nobody dead is named, and nobody dies of it;
//   5. an order that would bring one on says so on its button, and only then;
//   6. whole runs: a wasteful player is always warned first, never stuck, and never meets either twice.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 120_000));

const out = run(`
  const errors = [], lines = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = ({ stats = {}, dead = [], big = true, told = true, friends = 0, flags = {} } = {}) => {
    cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", lamp: "left", lull: "sat", ...(big && { orders: "big" }), ...(told && big && { dry_told: "hull-food" }) }, flags);
    Object.assign(state, { integrity: 50, supplies: 50, cohesion: 50, embryos: 60 }, stats); for (const who of dead) kill(who, "test");
    for (const who of ALL.filter(isAlive).slice(0, friends)) state.trust[who] = 100; state.scene = "vess_offer";
  };
  const go = id => { showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML;
  const buttons = () => Array.from(document.getElementById("choices").children), open = () => buttons().filter(b => !b.disabled && b.onclick);
  for (const [kind, { stat, end, scene }] of Object.entries(DRY)) {
    const low = { [stat]: 10 };
    for (const spot of DRY_PLACES) { start({ stats: low }); if (go(spot) !== scene) errors.push(scene + ": not in front of " + spot); }
    start({ stats: { [stat]: 11 } }); if (go("act3_spine_next") === scene) errors.push(scene + ": too early");
    start({ stats: low, big: false }); if (go("act3_spine_next") === scene) errors.push(scene + ": in a run from before the big orders");
    start({ stats: low, flags: { [end]: kind === "hull" ? "seams" : "box" } }); if (go("act3_spine_next") === scene) errors.push(scene + ": after the old one");
    for (const left of [[], ["lena"]]) { start({ stats: low, dead: ALL.filter(who => !left.includes(who)) }); if (go("act3_spine_next") === scene) errors.push(scene + ": for a crew of " + left.length); }
    // The warning comes first, and the crisis the next time. It's there again on Continue.
    start({ stats: low, told: false }); if (go("vess_signal") === scene || state.flags.dry_told !== kind || !html().includes(kind === "hull" ? "aft hold" : "no supper")) errors.push(scene + ": no warning first");
    showScene(state.scene, { resume: true }); if (!html().includes(kind === "hull" ? "aft hold" : "no supper")) errors.push(scene + ": the warning is gone on Continue");
    if (go("aftermath_seal") !== scene) errors.push(scene + ": not after the warning");
    for (const who of ["mira", "tomas", "elias"]) { start({ stats: low, told: false, dead: who === "elias" ? ["mira", "tomas", "elias"] : [who] }); go("vess_signal"); if (new RegExp("<b[^>]*>" + crewFirstName(who) + "|" + crewFirstName(who) + ":").test(html())) errors.push(scene + ": " + who + " warns you, and is dead"); }
    // At half of them it works.
    for (let n = 0; n <= 8; n++) {
      start({ stats: low, friends: n }); go("act3_spine_next"); const ok = n >= 4, first = scenes[scene].choices[0], button = buttons()[0].innerHTML;
      if (opinionCrew().filter(trustsYou).length !== n) { errors.push("the test's own friends, " + n); continue; }
      if (ok === !!dryFate(first) || ok === ["torn", "hungry"].includes(first.flag[end]) || ok === button.includes("choice-fate")) errors.push(scene + ": with " + n + " who trust you");
      if (html().includes("enough") && html().includes("isn't enough") === ok && n) errors.push(scene + ": says the wrong thing at " + n);
    }
    // Every answer, with and without them.
    for (const friends of [1, 8]) for (let n = 0; n < (kind === "food" ? 4 : 3); n++) {
      start({ stats: low, friends, flags: { secret: "amara", secret_end: "kept" } }); makeChoice({ text: "On.", next: "act3_spine_next" }); cancelCinematic(); const raw = localStorage.getItem(SAVE_KEY);
      resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== scene) errors.push(scene + ": Continue"); cancelCinematic();
      const c = scenes[scene].choices[n], was = { ...state, dead: state.dead.length };
      if (c.text.split(/[.?!]/)[0].split(" ").length > 6) errors.push(c.text + ": too long a start");
      makeChoice(c); cancelCinematic();
      for (const k of ["supplies", "integrity", "cohesion", "embryos"]) if (state[k] !== was[k] + statChange(k, c.effects[k] || 0, was[k])) errors.push(scene + "/" + n + ": pays " + k + " wrongly");
      if (state.flags[end] !== c.flag[end] || state.flags.later_next !== undefined || LATER_SCENES[state.scene] || state.dead.length !== was.dead) errors.push(scene + "/" + n + ": went to " + state.scene);
      if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(scene + "/" + n + ": does not import");
      const line = bareShipEndingLine(); if (!line || !endingLeftAboard("The Living Ship").includes(line)) errors.push(scene + "/" + n + ": no line in What Remains"); lines.push(line);
      if (c.reply.length > 3) errors.push(c.text + ": too long an answer");
      state[stat] = 5; if (go("act3_spine_next") === scene) errors.push(scene + ": twice");
    }
    // Nothing left at all, and every crew of two or more with one of them gone.
    for (const dead of [[], ...ALL.map(who => [who]), ALL.slice(2), ALL.slice(0, 6), ["elias", "mira", "lena", "amara"]]) for (const friends of [0, 8]) {
      start({ stats: { integrity: 0, supplies: 0, cohesion: 0, embryos: 0 }, dead, friends, flags: { [end === "hull_end" ? "stores_end" : "hull_end"]: "held" === end ? "" : end === "hull_end" ? "half" : "held" } }); go("act3_spine_next");
      if (state.scene !== scene || !open().length) { errors.push(scene + ": no way on without " + dead); continue; }
      for (const who of dead) if (html().includes(crewFirstName(who))) errors.push(scene + ": names " + who + ", who is dead");
      for (const who of dead) if (scenes[scene].choices[0].reply.some(r => r.who === who || String(r.text || r).includes(crewFirstName(who)))) errors.push(scene + ": an answer from " + who + ", who is dead");
    }
    // What it costs, on the button of the order that brings it on.
    start({ stats: { [stat]: 15 } }); const order = by => dryFate({ text: "x", next: "x", effects: { [stat]: by } });
    if (order(-5) !== DRY[kind].fate || order(-4) || order(5)) errors.push(scene + ": the sign on the button");
    state.flags[end] = kind === "hull" ? "held" : "half"; if (order(-5)) errors.push(scene + ": the sign, after it's over");
  }
  // Both at once: one after the other, never back to back.
  start({ stats: { integrity: 5, supplies: 5 } }); go("act3_spine_next"); const one = state.scene; open()[0].onclick(); cancelCinematic(); const between = state.scene; go("aftermath_seal");
  if (!one.startsWith("dry_") || between.startsWith("dry_") || !state.scene.startsWith("dry_") || state.scene === one) errors.push("both at once: " + [one, between, state.scene]);
  // What it says that you did: each is an answer that the game has, at the price that it has, the dearest first.
  for (const [kind, { stat }] of Object.entries(DRY)) {
    const at = ["integrity", "cohesion", "supplies"].indexOf(stat), rows = DRY_CAUSES[kind], other = Object.values(OTHER_ORDERS).flatMap(Object.values);
    rows.forEach(([flag, answer, took], i) => {
      const big = Object.values(BIG_NUMBERS).find(b => b.by === flag && b[answer]), new1 = other.find(o => (o.flag || {})[flag] === answer), row = new1 ? new1.row : big && big[answer];
      if (!row || row[at] !== -took || i && took > rows[i - 1][2]) errors.push(kind + ": " + flag + " " + answer + " took " + (row && row[at]));
    });
  }
  const said = JSON.stringify([HELD_SAYS.sela, GAVE_SAYS.sela]) + scenes.dry_hull.choices[1].reply[1].text + scenes.dry_food.choices[1].reply[1].text;
  return { errors: [...new Set(errors)], lines: [...new Set(lines)].length, said };`);
assert.deepEqual(out.errors, []);
assert.equal(out.lines, 9, "each answer has a line of its own in What Remains");
assert.doesNotMatch(out.said, /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");

// A wasteful player: always the button that costs the most food, or the most hull.
const played = run(`
  const met = { dry_food: 0, dry_hull: 0 }, wrong = [];
  for (const stat of ["supplies", "integrity"]) for (let seed = 1; seed <= 10; seed++) {
    const rnd = seededRandom(seed * 7927);
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic();
    const here = {};
    for (let i = 0; i < 400 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const id = state.scene;
      if (id in met) { here[id] = (here[id] || 0) + 1; if (here[id] === 1 && !String(state.flags.dry_told).includes(id.slice(4))) wrong.push(seed + ": " + id + " without a warning"); }
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + id); break; }
      const cost = b => ((b.__ssChoice || {}).effects || {})[stat] || 0, low = Math.min(...list.map(cost)), top = list.filter(b => cost(b) === low);
      top[Math.floor(rnd() * top.length)].onclick(); cancelCinematic();
    }
    for (const id of Object.keys(here)) { met[id]++; if (here[id] > 1) wrong.push(seed + ": " + id + " twice"); }
  }
  return { met, wrong };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met.dry_food >= 9 && played.met.dry_hull >= 9, JSON.stringify(played.met));
console.log(`SUN-RUN-DRY-01 PASS — seven answers and two that aren't enough, each with its line; 20 wasteful runs met the empty stores ${played.met.dry_food} times and the torn hull ${played.met.dry_hull} times, always warned.`);
