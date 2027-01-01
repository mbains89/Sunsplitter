// SUN-ASK-THE-CREW-01 — while cohesion is high, the crew can carry the price of a kind order (src/ask-the-crew.js). Checks that:
//   1. in every telling each button stands next to the order that it copies, goes and writes what that one does, and has a price of its own: no
//      other order on the screen gives the ship more and costs less cohesion, unless somebody is hurt by it, and no two come to the same;
//      It isn't there beside an order that only a later run has, or on a screen with five buttons already (SUN-LATER-UPDATE-01);
//   2. it isn't there below CLOSE_CREW, in an older run, or without somebody whom it names; it can always be paid; and whoever is wary of you won't do it, and it says so;
//   3. the count is saved, survives Continue, stops at its highest value, and What Remains has it; the menu of cohesion says what it's for;
//   4. the words: short buttons, nobody named who isn't asked for, and Sela never shortens a word;
//   5. whoever is always kind has it offered several times a run, and by using it stays off the ceiling and keeps more of the hull; and runs are as long as they were;
//   6. in Chromium at 390 px: the button says that they'll carry it, and a tap pays what it says.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const rt = loadGame(ROOT), S = ["integrity", "cohesion", "supplies"];
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { const S = ${JSON.stringify(S)}; ${body} })())`, 100_000));

const out = run(`
  const r = { errors: [], words: {}, rows: 0, later: 0 }, again = toldAgain, third = toldThird, plain = ({ next, trust, lean, affinity }) => JSON.stringify([next, trust, lean, affinity]);
  let round = "1";
  const ready = () => { cancelCinematic(); localStorage.clear(); resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state, { integrity: 60, cohesion: 90, supplies: 60 }); state.flags.orders = "big"; state.flags.round = round; };
  const own = id => { const c = scenes[id].choices; return orderedChoices(id, typeof c === "function" ? c() : c); };
  const drawn = id => habitsPay(id, weighedChoices(id, askTheCrew(id, own(id)))), mine = list => list.findIndex(c => c.tag === "carried");
  for (const telling of [0, 1, 2]) {
    round = String(telling + 1); // a second and a third run have orders of their own (src/other-orders.js)
    toldAgain = () => telling === 1; toldThird = () => telling === 2;
    for (const [id, { as, who, near = [], row, text, reply }] of Object.entries(ASK_THE_CREW)) {
      const where = id + " (telling " + (telling + 1) + ")"; ready(); state.scene = id; r.rows++;
      const list = drawn(id), at = mine(list), c = list[at], from = own(id).filter(o => as({ ...o, flag: o.flag || {} }));
      if (list.some(o => otherRow(id, o))) { r.later++; if (at >= 0) r.errors.push(where + ": two new things on one screen"); continue; }
      if (at < 1 || from.length !== 1) { r.errors.push(where + ": " + from.length + " orders to copy, button " + at); continue; }
      const { crew_carried, ...flags } = c.flag; if (crew_carried !== "1" || plain(c) !== plain(from[0]) || JSON.stringify(flags) !== JSON.stringify(from[0].flag || {})) r.errors.push(where + ": it isn't the order that it copies");
      if (!choiceIsOpen(c)) r.errors.push(where + ": it can't be paid");
      const sums = list.map(o => S.map(k => (o.effects || {})[k] || 0)); r.words[id] = [[...who, ...near], c.text, ...reply.map(l => l.text || l)];
      list.forEach((o, i) => { if (o === c || !o.effects) return; const hurt = /_end$|^left_/.test(o.next) || Object.values(o.trust || {}).some(n => n < 0) && !c.trust || id === "vault_sacrifice";
        if (sums[i].every((n, k) => n >= sums[at][k]) && !hurt) r.errors.push(where + ": nobody would ask, with " + o.text); });
      for (const cohesion of [75, 85, 100]) { const seen = list.map((o, i) => sums[i].map((n, k) => statChange(S[k], n, k === 1 ? cohesion : 60)).join() + "," + ((o.effects || {}).embryos || 0)).filter(x => x !== "0,0,0,0"); if (new Set(seen).size !== seen.length) r.errors.push(where + ": two orders with the same numbers"); }
      const gone = (why, change) => { ready(); state.scene = id; change(); if (mine(askTheCrew(id, own(id))) >= 0) r.errors.push(where + ": it's there " + why); };
      gone("with a crew that isn't close", () => { state.cohesion = CLOSE_CREW - 1; }); gone("in an older run", () => { delete state.flags.orders; });
      for (const name of near) gone("without " + name, () => kill(name, "x"));
      for (const name of who) { ready(); state.scene = id; state.trust[name] = -60; const shut = drawn(id)[mine(drawn(id))]; if (!shut || choiceIsOpen(shut) || formatRequiresReason(shut.requires) !== opinionRefusal(name)) r.errors.push(where + ": " + name + " is wary, and does it all the same"); gone("without " + name, () => kill(name, "x")); }
    }
  }
  toldAgain = again; toldThird = third; round = "1";
  // A screen that is nearly full has no room for it.
  ready(); kill("rourke", "x"); state.scene = "rounded"; const more = own("rounded"), spare = { text: "x", next: "later_back" }; while (more.length < ASK_ROOM_FOR) more.push(spare);
  if (mine(askTheCrew("rounded", more)) >= 0 || mine(askTheCrew("rounded", more.slice(0, -1))) < 0 || mine(askTheCrew("rounded", [...more.slice(0, -1), { ...spare, alive: "rourke" }])) < 0) r.errors.push("it doesn't look for room");
  // Pressed, saved and read again; and the ninth is the last that is counted.
  ready(); state.flags.orders = "big"; state.scene = "red_light"; const c = drawn("red_light").find(o => o.tag === "carried"), was = S.map(k => state[k]); makeChoice(c); cancelCinematic();
  S.forEach((k, i) => { if (state[k] !== was[i] + statChange(k, c.effects[k], was[i])) r.errors.push("paid " + k + " wrong"); });
  saveGame(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.flags.crew_carried !== "1") r.errors.push("Continue loses the count");
  r.said = ["1", "2", "9"].map(n => { state.flags.crew_carried = n; return whatRemainsCarriedFact(); }); if (!whatRemainsFacts().join(" ").includes(r.said[2])) r.errors.push("What Remains forgets it");
  ready(); state.flags.crew_carried = "9"; if (drawn("red_light").find(o => o.tag === "carried").flag.crew_carried !== "9") r.errors.push("it counts past nine");
  r.menu = [CLOSE_CREW, CLOSE_CREW - 1].map(n => { state.cohesion = n; return statPanelHtml("cohesion"); });
  return r;`);
assert.deepEqual([...new Set(out.errors)], []);
assert.ok(out.later >= 3, "no screen where a later run has an order of its own");
assert.deepEqual(out.said, ["Once, your crew carried the price of an order for you.", "Your crew carried the price of your orders for you, twice.", "Your crew carried the price of your orders for you, nine times."]);
assert.match(out.menu[0], /kind orders bring them back/); assert.match(out.menu[1], /At 75% or more, they'll sometimes carry/);
const NAMES = "Lena Elias Mira Amara Sela Tomas Jiro Vess".split(" "), count = line => line.split(/\s+/).length;
for (const [id, [who, button, ...lines]] of Object.entries(out.words)) {
  const text = [button, ...lines].join("\n");
  assert.ok(count(button.split(/[.?]/)[0]) <= 6, `${id}: a long order`); assert.ok(count(button) <= 14, `${id}: a long button`); assert.ok(lines.length <= 3 && lines.every(line => count(line) <= 45), `${id}: a long answer`);
  for (const name of NAMES) if (new RegExp(`\\b${name}\\b`).test(text) && !(id === "vess_signal" && name === "Vess")) assert.ok(who.includes(name.toLowerCase()), `${id} names ${name}, and doesn't ask whether they're there`);
  assert.doesNotMatch(text, /undefined|\u2014/, id); for (const line of lines) if (line.startsWith("Sela:")) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}

// 5. The kindest order every time, by somebody who never asks the crew and by somebody who always does.
const kind = asks => run(`
  const r = { high: 0, screens: 0, offered: 0, full: 0, hull: [], long: [], wrong: [] };
  for (let seed = 1; seed <= 20; seed++) {
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = seededRandom(seed * 6421); const met = {}; beginFreshCampaign({ persist: false }); cancelCinematic(); let n = 0;
    for (; n < 400 && !document.getElementById("ending-title").textContent; n++) {
      if (commanderSigning) confirmCommanderCreate();
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick), c = list.map(b => b.__ssChoice || {}), ask = c.findIndex(x => x.tag === "carried"); if (!list.length) { r.wrong.push(seed + ": stuck at " + state.scene); break; }
      // Each screen has its own luck, from the seed and its name, so that the two runs of a seed stay side by side and can be compared.
      const at = state.scene; met[at] = (met[at] || 0) + 1; const rnd = Math.random = seededRandom([...(seed + at + met[at])].reduce((h, x) => Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0, 2166136261));
      const worth = c.map((x, i) => { const e = x.effects || {}; return i === ask ? -999 : (e.cohesion || 0) * 10 + (e.integrity || 0) + (e.supplies || 0); }), best = worth.map((w, i) => [w, i]).filter(([w]) => w === Math.max(...worth));
      let pick = state.scene === "final_choice" ? Math.floor(rnd() * list.length) : best[Math.floor(rnd() * best.length)][1]; if (ask >= 0) { r.offered++; if (${asks}) pick = ask; }
      r.screens++; if (state.cohesion >= 90) r.high++; if (/Cohesion can't go higher/.test(formatEffectsHtml(c[pick].effects))) r.full++;
      list[pick].onclick(); cancelCinematic(); if (n % 20 === 9 && !document.getElementById("ending-title").textContent && !validImportedSnapshot(snapshotState())) r.wrong.push(seed + ": a bad save at " + state.scene);
    }
    r.hull.push(state.integrity); r.long.push(n);
  }
  return r;`);
const mean = list => list.reduce((a, b) => a + b, 0) / list.length, middle = list => [...list].sort((a, b) => a - b)[list.length >> 1], [never, always] = [kind(false), kind(true)];
assert.deepEqual([...never.wrong, ...always.wrong], []);
const share = r => r.high / r.screens;
assert.ok(always.offered >= 50, `offered ${always.offered} times in 20 runs`); assert.ok(share(always) < 0.2 && share(never) > 0.5, `at 90 or more for ${share(always)} of the run, and ${share(never)}`);
assert.ok(always.full * 4 <= never.full, `${always.full} kind orders with nothing to win`); assert.ok(middle(always.hull) >= middle(never.hull) + 6, `the hull ends at ${middle(always.hull)}, and ${middle(never.hull)} without`);
assert.ok(mean(always.long) <= mean(never.long) + 2, `a run is ${mean(always.long)} screens, and ${mean(never.long)} without`);

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("6: NOT_AVAILABLE (no Playwright here); the browser half did not run");
else {
  const { server, home } = await serveGame(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }), errors = [];
    page.on("pageerror", error => errors.push(String(error))); await page.goto(home);
    await page.evaluate(() => { beginFreshCampaign({ persist: false }); cancelCinematic(); Object.assign(state, { integrity: 40, cohesion: 90, supplies: 50 }); showScene("vault_sacrifice"); finishSceneReveal("setting"); });
    const button = page.locator(".choice-btn", { hasText: "they'll carry it" }); await button.scrollIntoViewIfNeeded();
    assert.ok((await button.textContent()).includes("Save the ring, and never land. Ask everybody to pump for the vault."));
    for (const part of ["+4 Hull", "-18 Cohesion", "+4 Supplies", "-12% Embryos"]) assert.ok((await button.textContent()).includes(part), part);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    const box = await button.boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= 390, "the button is wider than the phone");
    await page.waitForTimeout(900); await button.tap(); await page.waitForFunction(() => state.cohesion === 72);
    assert.deepEqual(await page.evaluate(() => [state.integrity, state.supplies, state.flags.crew_carried]), [44, 54, "1"]); assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
}
console.log(`SUN-ASK-THE-CREW PASS: ${Object.keys(out.words).length} orders in three tellings; always kind, 20 runs: cohesion at 90 or more for ${Math.round(share(never) * 100)}% of the screens, ${Math.round(share(always) * 100)}% when the crew is asked; the hull ends at ${middle(never.hull)} and ${middle(always.hull)}; ${mean(never.long)} and ${mean(always.long)} screens; offered ${(always.offered / 20).toFixed(1)} times a run`);
