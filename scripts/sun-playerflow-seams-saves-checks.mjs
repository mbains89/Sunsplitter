#!/usr/bin/env node
// SUN-SEAMS-SAVES-01: a run that is closed and opened again, or brought over in a file, shows the screen that it was left on.
// - Whole runs, three in a row on one device: every screen's words, buttons, picture and numbers, after Continue on the same device and after an
//   import into one that has never seen the game. What the ship remembers from other runs stays on its device, and is left out here.
// - What an order did is kept until it has been read, and a new picture on its own before it is no reading of it.
// - A run that was left before its first order doesn't use up a telling.
// - A warning that the hull or the food is going belongs to the screen that it was given on. It isn't given again by another one that is opened.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const live = loadGame(ROOT), same = loadGame(ROOT), fresh = loadGame(ROOT);
for (const game of [live, same, fresh]) game.evaluate(`
  shipRemembersEchoLine = shipRemembersWakeLine = () => "";
  globalThis.seen = () => { const ending = document.getElementById("ending-title").textContent, plain = html => String(html).replace(/<p class="choice-reply[^]*?<\\/p>/g, "").replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim();
    return JSON.stringify({ scene: state.scene, ending, last: ending && document.getElementById("ending-text").textContent, words: ending ? "" : plain(document.getElementById("story").innerHTML),
      buttons: ending ? [] : [...document.getElementById("choices").children].map(b => (b.disabled ? "shut: " : "") + plain(b.innerHTML)), picture: ending ? "" : document.getElementById("scene-image").src,
      run: Object.entries({ ...snapshotState(), savedAt: 0 }).sort((a, b) => a[0] < b[0] ? -1 : 1) }); };
  globalThis.closed = () => { cancelCinematic(); localStorage.clear(); document.getElementById("ending-title").textContent = ""; }; 0`);
const open = (game, raw) => JSON.parse(game.evaluate(`closed(); importSaveText(${JSON.stringify(raw)}, 1) && resumeGame() ? seen() : "null"`, 20_000));
const reload = (raw, memory) => JSON.parse(same.evaluate(`closed(); localStorage.setItem(SAVE_KEY, ${JSON.stringify(raw)}); localStorage.setItem(SHIP_MEMORY_KEY, ${JSON.stringify(memory)}); resumeGame() ? seen() : "null"`, 20_000));

// The warnings first: each of them, on a screen of its own, and then the next screen that could give one.
const warned = JSON.parse(live.evaluate(`JSON.stringify(["hull", "food"].map(kind => {
  localStorage.clear(); cancelCinematic(); Math.random = seededRandom(7); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic();
  Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60 }); Object.assign(state.flags, { orders: "big", act1_left: "none", calls_left: "none", lamp: "left" }); state[DRY[kind].stat] = 18;
  const at = id => { showScene(id); persistSave({ silent: true }); return [state.scene, readRawSave(1), dryWarned]; };
  return [at("vess_signal"), at("breath_hub")];
}))`, 20_000));
for (const [first, next] of warned) {
  assert.deepEqual([first[0], next[0], !!first[2], next[2]], ["vess_signal", "breath_hub", true, ""]);
  const words = raw => open(fresh, raw).words, says = first[2].replace(/^\w+: /, "");
  assert.ok(words(first[1]).includes(says), "the warning is gone from its own screen");
  assert.ok(!words(next[1]).includes(says), "the warning is given again by the next screen");
}

// What an order did stands on the first page with words. Where a new picture comes before that page, it hasn't been read yet either.
const unread = JSON.parse(live.evaluate(`JSON.stringify((() => {
  answerNow = { scene: state.scene, made: { chosen: "x", only: false, statsBefore: {}, statsOrdered: {}, feltBefore: {} }, still: null }; turnPages = [{ els: [], picture: true }, { els: [{ id: "choice-made" }] }, { els: [], last: true }];
  const at = [0, 1, 2].map(page => { turnAt = page; return !!answerUnread(); });
  turnPages = answerNow = null; turnAt = 0; return at;
})())`));
assert.deepEqual(unread, [true, true, false]);

// A run that was left before its first order is no run yet: the next one is told what that one would have been.
const turns = JSON.parse(live.evaluate(`JSON.stringify((() => {
  closed(); resetRunState(); const told = [], begin = () => { beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); told.push(state.flags.round + state.flags.telling); };
  const order = () => { [...document.getElementById("choices").children].find(b => !b.disabled && b.onclick).onclick(); cancelCinematic(); };
  begin(); begin(); resetRunState(); begin(); order(); begin(); order(); resetRunState(); begin(); return told;
})())`, 20_000));
assert.deepEqual(turns, ["1b", "1b", "1b", "2a", "3b"]);

let screens = 0, runs = 0, endings = 0;
const wrong = [];
for (let player = 1; player <= 3; player++) for (let run = 1; run <= 3; run++) {
  live.evaluate(`cancelCinematic(); ${run === 1 ? "localStorage.clear(); resetRunState();" : ""} document.getElementById("ending-title").textContent = ""; Math.random = seededRandom(${player * 6421 + run * 97});
    beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); 0`, 20_000);
  for (let n = 0; n < 400; n++) {
    const [now, raw, memory] = JSON.parse(live.evaluate(`JSON.stringify([seen(), readRawSave(1), localStorage.getItem(SHIP_MEMORY_KEY) || ""])`)), was = JSON.parse(now);
    screens++;
    for (const [how, is] of [["Continue", reload(raw, memory)], ["import", open(fresh, raw)]])
      for (const key of Object.keys(was)) if (JSON.stringify(is?.[key]) !== JSON.stringify(was[key])) wrong.push(`${how}, ${was.scene}: ${key}`);
    if (was.ending) { endings++; break; }
    live.evaluate(`{ const open = [...document.getElementById("choices").children].filter(b => !b.disabled && b.onclick); open[Math.floor(Math.random() * open.length)].onclick(); cancelCinematic(); }`, 20_000);
  }
  runs++;
}
assert.deepEqual([...new Set(wrong)], []);
assert.ok(screens > 600 && endings >= 7, `too few to tell: ${screens} screens, ${endings} endings`);
console.log(`PASS sun-playerflow-seams-saves: ${screens} screens of ${runs} runs, each opened again and brought over, are what they were; a warning isn't given twice`);
