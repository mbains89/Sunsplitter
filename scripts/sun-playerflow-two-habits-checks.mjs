// SUN-TWO-HABITS-01 — two habits on the Commander form, and a button of their own in five scenes each (src/habits.js). Checks that:
//   1. a run without habits has no such button, and its orders are the ones it had;
//   2. in seeded runs of all three tellings each habit's buttons come up where they should, most of them in most runs, each no more
//      than once; each goes and writes what the scene's own order does, and the run goes on. It always gives more than that order: somebody
//      trusts you more for it, and where the order moves the ship, one of its numbers is better on the button too, and none is worse
//      (SUN-ABILITIES-PAY-01), with a new run's numbers (src/big-orders.js) and with an older run's;
//   3. the flag holds one habit or two and survives Continue, Play again keeps it, and nonsense is dropped;
//   4. nobody is named who isn't there, and Sela never shortens a word;
//   5. in Chromium at 390 px: a first run is asked too, two can be ticked and not three, and the first button is there on the next screen.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which meets every side story
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const r = { ship: {}, errors: [], met: {}, runs: {}, lines: {}, names: Object.fromEntries(Object.entries(HABITS).map(([key, h]) => [key, Object.keys(h.at)])) }, rnd = seededRandom(7), keys = Object.keys(HABITS); Math.random = rnd;
  const list = id => { const c = scenes[id].choices; return orderedChoices(id, typeof c === "function" ? c() : c || []); }, plain = c => JSON.stringify([c.next, c.flag, c.effects, c.affinity, c.requires, c.lean]);
  const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0), SHIP = ["integrity", "cohesion", "supplies"], moves = c => SHIP.some(k => (c.effects || {})[k]);
  const pays = (id, own) => { for (const big of [false, true]) {
    const was = state.flags.orders; if (big) state.flags.orders = "big"; else delete state.flags.orders;
    const list = habitsPay(id, weighedChoices(id, habitChoices(id, own)));
    for (const c of list.slice(own.length)) {
      const { as } = HABITS[c.tag].at[id], base = list.find(o => !HABITS[o.tag] && as({ ...o, flag: o.flag || {} })), shown = (o, k) => (o.effects || {})[k] ? statChange(k, o.effects[k]) : 0;
      const more = SHIP.map(k => shown(c, k) - shown(base, k)), where = c.tag + " " + id + (big ? " big" : " old");
      if (!Object.keys(c.trust).every(isAlive) || sum(c.trust) < sum(base.trust) + 3) r.errors.push(where + ": nobody thinks better of you");
      if (more.some(n => n < 0) || moves(base) !== more.some(n => n > 0)) r.errors.push(where + ": the ship gets " + more);
      if (moves(base)) (r.ship[where] = r.ship[where] || []).push(more.find(n => n > 0));
    }
    if (was) state.flags.orders = was; else delete state.flags.orders;
  } };
  for (let run = 0; run < 66; run++) {
    const two = habitValues().filter(v => v.includes("-"))[run % 15], off = run % 11 === 10; beginFreshCampaign({ persist: false, habits: off ? "" : two }); if (off && state.flags.habits) r.errors.push("habits that nobody ticked");
    const mine = off ? [] : two.split("-"), seen = new Set(); if (!off && state.flags.habits !== two) r.errors.push("lost " + two); for (const k of mine) r.runs[k] = (r.runs[k] || 0) + 1;
    for (let i = 0; i < 400; i++) {
      const id = state.scene; if (!scenes[id] || id === "ending_check") break;
      const own = list(id), all = habitChoices(id, own), more = all.slice(own.length), open = all.filter(choiceIsOpen); if (off && more.length) r.errors.push(id + ": a habit's button with no habits"); pays(id, own);
      for (const c of more) {
        const at = c.tag + " " + id, base = own.find(o => plain(o) === plain(c)); if (!base) r.errors.push(at + ": not one of the scene's own orders");
        if (!mine.includes(c.tag)) r.errors.push(at + ": not ticked"); r.met[at] = (r.met[at] || new Set()).add(run); if (seen.has(at + "+")) r.errors.push(at + ": again after it was used");
        const dead = LIVING_CREW_KEYS.filter(who => !isAlive(who)).map(who => crew[who].first); (r.lines[at] = r.lines[at] || []).push([dead, c.text, ...c.reply.filter(l => !l.who || isAlive(l.who)).map(l => l.text || l)]);
      }
      if (!open.length) break; const mineOpen = open.filter(c => HABITS[c.tag]), pick = mineOpen.length && rnd() < 0.7 ? mineOpen[Math.floor(rnd() * mineOpen.length)] : open[Math.floor(rnd() * open.length)];
      if (HABITS[pick.tag]) { seen.add(pick.tag + " " + id + "+"); const raw = (saveGame(), localStorage.getItem(SAVE_KEY)); if (raw && !JSON.parse(raw)) r.errors.push("no save"); }
      document.getElementById("choices").children = []; makeChoice(pick);
    }
    if (mine.length && !mine.every(k => whatRemainsFacts().join(" ").includes(HABITS[k].fact))) r.errors.push("What Remains forgets " + two);
  }
  for (const v of habitValues()) { resetRunState(); setHabits(v.split("-").reverse().join("-")); if (state.flags.habits !== v) r.errors.push("order " + v); saveGame(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.flags.habits !== v) r.errors.push("Continue loses " + v); }
  // A full screen doesn't get another button: the habit's own stands where the order does that it copies (SUN-LATER-UPDATE-01).
  resetRunState(); setHabits("joker"); const at = HABITS.joker.at.status, own = list("status"), spare = { text: "x", next: "status" };
  for (const n of [HABIT_ROOM_FOR - 1, HABIT_ROOM_FOR]) {
    const before = [...own]; while (before.length < n) before.push(spare); const after = habitChoices("status", before), i = after.findIndex(c => c.tag === "joker"), full = n === HABIT_ROOM_FOR;
    if (after.length !== (full ? n : n + 1) || i !== (full ? before.findIndex(c => at.as({ ...c, flag: c.flag || {} })) : n)) r.errors.push("with " + n + " buttons the habit's is number " + i + " of " + after.length);
  }
  resetRunState(); setHabits("nonsense-hands-nosy-joker"); r.capped = state.flags.habits; resetRunState(); setHabits(""); r.none = state.flags.habits === undefined; setHabits("liar"); playAgain(); r.again = state.flags.habits;
  for (const k of Object.keys(r.met)) r.met[k] = r.met[k].size;
  return r;
})())`, 60_000));
assert.deepEqual([...new Set(out.errors)], []);
assert.deepEqual([out.capped, out.none, out.again], ["hands-nosy", true, "liar"]);
for (const [at, more] of Object.entries(out.ship)) assert.ok(Math.max(...more) <= 6, `${at} gives the ship ${Math.max(...more)} more`);
if (process.argv.includes("--print")) console.log(out.ship);
const often = {};
for (const [key, scenes] of Object.entries(out.names)) {
  assert.equal(scenes.length, 5, key);
  for (const id of scenes) assert.ok(out.met[`${key} ${id}`], `${key} ${id} never came up`);
  often[key] = scenes.reduce((sum, id) => sum + out.met[`${key} ${id}`], 0) / out.runs[key];
  assert.ok(often[key] >= 3, `${key} comes up ${often[key].toFixed(1)} times in a run`);
}
for (const [at, seen] of Object.entries(out.lines)) for (const [dead, ...lines] of seen) {
  const text = lines.join("\n");
  assert.doesNotMatch(text, /undefined|\u2014|\[object/, at);
  for (const name of dead) assert.ok(!new RegExp(`\\b${name}\\b`).test(text), `${at}: ${name} isn't there`);
  if (/ sela|dark_named|list_string/.test(at)) for (const [line] of text.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela\. )"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}
if (process.argv.includes("--print")) for (const [at, seen] of Object.entries(out.lines)) console.log(`\n=== ${at} (${out.met[at]})\n${seen[0].slice(1).join("\n")}`);

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("5: NOT_AVAILABLE (no Playwright here); the browser half did not run");
else {
  const { server, home } = await serveGame(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), errors = [];
    page.on("pageerror", error => errors.push(String(error))); await page.goto(home);
    await page.evaluate(() => { beginFreshCampaign({ persist: true, slot: 1, unsigned: true }); showScene("intro_elias"); });
    const box = name => page.locator(`input[name="commander-habit"][value="${name}"]`);
    assert.ok(await box("names").isVisible(), "a first run isn't asked"); await box("names").tap(); await box("joker").tap(); assert.ok(await box("liar").isDisabled(), "three habits");
    await box("joker").tap(); assert.ok(await box("liar").isEnabled()); await box("joker").tap();
    if (process.env.SHOT) await page.locator("#commander-habit-group").screenshot({ path: process.env.SHOT });
    await page.locator("#commander-create-ok").tap();
    assert.deepEqual(await page.evaluate(() => [state.scene, state.flags.habits]), ["intro_elias", "names-joker"]);
    const tags = await page.evaluate(() => { finishSceneReveal("setting"); return [...document.querySelectorAll("#choices .choice-tag")].map(tag => tag.textContent); });
    assert.deepEqual(tags, ["[never forgets a name]", "[jokes at the wrong moment]"]); assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
}
console.log(`SUN-TWO-HABITS PASS: six habits, thirty buttons; in a run each comes up ${Object.entries(often).map(([key, n]) => `${key} ${n.toFixed(1)}`).join(", ")}`);
