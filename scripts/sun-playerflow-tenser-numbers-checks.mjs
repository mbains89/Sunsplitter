#!/usr/bin/env node
// SUN-TENSER-NUMBERS-01 (L-082): the second half of a run costs something.
//   A. a gain counts for less from 65 up and less again from 80 up, never less than one point; a loss is whole;
//   B. the button prints exactly what the choice then does;
//   C. on every start and in every telling, whole runs meet the five places of late wear once each, the wear is
//      printed there, nothing is worn down to nothing by it, and no run gets stuck;
//   D. a player who sets out to land can do it on every start.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const json = code => JSON.parse(rt.evaluate(`JSON.stringify(${code})`, 600000));

// A, B.
const gains = json(`(() => {
  resetRunState();
  const at = (value, amount, stat = "integrity") => { state[stat] = value; const said = formatEffectsHtml({ [stat]: amount }); updateStats({ [stat]: amount }); return [state[stat] - value, said.replace(/<[^>]*>/g, "").trim()]; };
  return { low: at(40, 10), across: at(60, 10), high: at(70, 10), top: at(85, 10), one: at(90, 1), loss: at(90, -10), full: at(100, 5), trust: at(70, 10, "cohesion"), food: at(70, 10, "supplies"), vault: at(70, 10, "embryos") };
})()`);
assert.deepEqual(gains, {
  low: [10, "+10 Hull"], across: [8, "+8 Hull"], high: [6, "+6 Hull"], top: [4, "+4 Hull"], one: [1, "+1 Hull"],
  loss: [-10, "-10 Hull"], full: [0, "Hull can't go higher now"], trust: [6, "+6 Cohesion"], food: [6, "+6 Supplies"], vault: [10, "+10% Embryos (up to 80%)"]
});

// C, D.
const played = json(`(() => {
  const wrong = [], tally = {}, places = Object.keys(LATE_WEAR_LINES);
  const play = (terms, seed, round, lander) => {
    const rnd = seededRandom(seed * 7919), label = [terms || "usual", seed, round].join(" ");
    cancelCinematic(); localStorage.clear(); resetRunState();
    document.getElementById("ending-title").textContent = "";
    Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic();
    if (terms) applyRunTerms(terms);
    state.flags.round = String(round);
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!buttons.length) { wrong.push(label + " stuck at " + state.scene); break; }
      let pick = Math.floor(rnd() * buttons.length);
      if (lander) {
        const listed = typeof scenes[state.scene].choices === "function" ? scenes[state.scene].choices() : scenes[state.scene].choices;
        const worth = buttons.map(b => {
          const words = String(b.textContent || b.innerHTML).replace(/<[^>]*>/g, "");
          const c = b.__ssChoice || (listed || []).find(c => words.includes(String(c.text).slice(0, 30))) || {}, e = c.effects || {}, f = c.flag || {};
          const w = (k, need) => (e[k] || 0) * (state[k] < need || state[k] + (e[k] || 0) < need ? 1.6 : 0.5);
          let s = w("integrity", 50) + w("cohesion", 65) + w("supplies", 35) + (e.embryos || 0) * 4 + rnd() * 2;
          if (/_end$/.test(c.next || "")) s -= 60;
          if (f.crisis === "vent" || f.leadership === "watch" || f.reckon === "suppress") s -= 80;
          if (f.leadership === "together" || f.reckon === "public") s += 20;
          if (f.vault_sacrifice === "future") s += 200;
          if (f.final === "hold" || /Order the landing/.test(c.text || "")) s += 300;
          return s;
        });
        pick = worth.indexOf(Math.max(...worth));
      }
      buttons[pick].onclick();
    }
    for (const id of places) {
      if (CALL_AT[id]) continue; // SUN-OTHER-FOUR-01: two of the late calls, whoever's they are
      const seen = runBacklog.entries.filter(e => e.s === id);
      if (seen.length !== 1 && !(id === "act3_vault_face" && sideWaits("manifest") && !seen.length)) // SUN-BIG-ORDERS-01: walked past, and told on the next screen
         wrong.push(label + " " + id + " is met " + seen.length + " times");
    }
    const late = Object.keys(CALL_AT).filter(id => callWears(id) && runBacklog.entries.some(e => e.s === id)), due = flagList("calls_had").slice(0, 2);
    if (callsMixed() && late.length !== due.length && !due.includes("tomas")) wrong.push(label + " wears at " + late + ", and its calls were " + due); // nobody may be left for his door to close on
    return document.getElementById("ending-title").textContent;
  };
  const realWear = lateWear;
  lateWear = id => {
    const was = { ...state }, slip = (runTerms() || { slip: {} }).slip;
    realWear(id);
    for (const k of ["integrity", "supplies", "cohesion"]) {
      if (state[k] > was[k]) wrong.push(id + " adds " + k);
      if (state[k] !== was[k] && !wearsAt(id)) wrong.push(id + " wears " + k + " with no line");
      if (was[k] > 0 && state[k] === 0) wrong.push(id + " takes the last of " + k);
      if (slip[k] && state[k] !== was[k]) wrong.push(id + " charges " + k + " twice");
    }
  };
  for (const terms of ["", ...Object.keys(RUN_TERMS)]) {
    const t = tally[terms || "usual"] = { ended: 0, landed: 0 };
    for (let seed = 1; seed <= 12; seed++) if (play(terms, seed, seed % 3 + 1, false)) t.ended++;
    for (let seed = 1; seed <= 12; seed++) if (play(terms, 100 + seed, 1, true) === "Landfall") t.landed++;
  }
  lateWear = realWear;
  // Every line, in every telling: plain words, nobody named, and on the screen where the wear happens.
  for (const round of ["1", "2", "3"]) for (const id of [...places, ...Object.keys(CALL_WEAR_LINES)]) {
    resetRunState(); state.flags.round = round; state.flags.course_marks = "none"; if (CALL_WEAR_LINES[id]) state.flags.calls_drawn = state.flags.calls_had = CALL_AT[id] + "-elias-" + (OWN_ALARMS[CALL_AT[id]] ? "mira" : "amara");
    const line = lateWearLine(id);
    if (!line || /—|\\d{2}/.test(line) || Object.values(crew).some(c => line.includes(c.first))) wrong.push(id + " line: " + line);
    if (!lateWearText(id, "x").endsWith(line)) wrong.push(id + " does not print its line");
  }
  return { wrong, tally };
})()`);
assert.deepEqual(played.wrong.slice(0, 10), []);
if (process.argv.includes("--show")) console.log(JSON.stringify(played.tally));
for (const [name, t] of Object.entries(played.tally)) {
  assert.equal(t.ended, 12, `${name}: ${t.ended} of 12 runs ended`);
  assert.ok(t.landed >= 2, `${name}: a player who sets out to land does it in ${t.landed} of 12 runs`);
}
console.log(`PASS sun-playerflow-tenser-numbers: ${JSON.stringify(played.tally)}`);
