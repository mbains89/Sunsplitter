#!/usr/bin/env node
// SUN-SEAMS-SAVES-01: a run that is closed and opened again, or brought over in a file, shows the screen that it was left on.
// - Whole runs, three in a row on one device: every screen's words, buttons, picture and numbers, after Continue on the same device and after an
//   import into one that has never seen the game. What the ship remembers from other runs stays on its device, and is left out here.
// - What an order did is kept until it has been read, and a new picture on its own before it is no reading of it.
// - A run that was left before its first order doesn't use up a telling.
// - On a phone: from any screen of one run into another run's free time, without opening the page again. It was the old screen with the new run under it,
//   and its buttons gave their orders in the new run.
// - A warning that the hull or the food is going belongs to the screen that it was given on. It isn't given again by another one that is opened.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";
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

// What there was to notice, and was looked at before the page was dropped, is still on the screen that it was noticed on, and can be looked at again. It isn't on another screen.
const looked = JSON.parse(live.evaluate(`JSON.stringify((() => {
  closed(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); state.flags.night = "key"; showScene("past_leak"); nightAsks("past_leak")[0].asked(); persistSave({ silent: true });
  return readRawSave(1);
})())`, 20_000));
assert.ok(open(fresh, looked).words.includes("There's a gap in them"), "what was looked at is gone from its screen");
assert.deepEqual(JSON.parse(fresh.evaluate(`const asks = nightAsks(state.scene).map(ask => ask.say); showScene("past_leak"); JSON.stringify([asks, nightAsks(state.scene).length])`)), [["Which key is missing?"], 0]);

// A run that was left before its first order is no run yet: the next one is told what that one would have been.
const turns = JSON.parse(live.evaluate(`JSON.stringify((() => {
  closed(); resetRunState(); const told = [], begin = () => { beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); told.push(state.flags.round + state.flags.telling); };
  const order = () => { [...document.getElementById("choices").children].find(b => !b.disabled && b.onclick).onclick(); cancelCinematic(); };
  begin(); begin(); resetRunState(); begin(); order(); begin(); order(); resetRunState(); begin(); return told;
})())`, 20_000));
assert.deepEqual(turns, ["1b", "1b", "1b", "2a", "3b"]);

const playwright = await loadPlaywright();
if (!playwright) console.log("NOT_AVAILABLE sun-playerflow-seams-saves, the two runs on a phone (no browser)");
else {
  const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" }), page = await context.newPage(), errors = [];
    await context.route(/\.mp3$/, route => route.abort());
    page.on("pageerror", error => errors.push(error.message));
    await context.addInitScript(() => { for (const key of ["tone_ack", "tutorial_seen", "opening_seen"]) localStorage.setItem(`sunsplitter_${key}_v1`, "1"); });
    await page.goto(home);
    const into = await page.evaluate(() => {
      commanderWaits = () => false;
      const words = () => document.getElementById("story").textContent, order = () => makeChoice(gameplayChoiceButtons().find(btn => !btn.disabled).__ssChoice), read = () => { while (turnPages && turnAt < turnPages.length - 1) turnNext("pointer"); }, out = [];
      beginFreshCampaign({ persist: true, slot: 2 }); order(); showScene("crew_walk"); persistSave({ silent: true });
      const free = gameplayChoiceButtons().map(btn => btn.textContent);
      beginFreshCampaign({ persist: true, slot: 1 }); order(); read();
      const one = { scene: state.scene, words: words() };
      for (const slot of [2, 1, 2]) {
        menuReturnToTitle(); loadSaveSlot(slot); read();
        out.push(slot === 1 ? state.scene === one.scene && !document.getElementById("free-time") : state.scene === "crew_walk" && !!document.getElementById("free-time") && JSON.stringify(gameplayChoiceButtons().map(btn => btn.textContent)) === JSON.stringify(free));
      }
      return out;
    }).catch(error => [error.message]);
    assert.deepEqual([into, errors], [[true, true, true], []]);
  } finally { await browser.close(); server.close(); }
}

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
