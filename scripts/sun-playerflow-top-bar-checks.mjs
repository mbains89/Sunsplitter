// SUN-TOP-BAR-01: what the menus of the top bar say about a number is the whole of it.
//   A. Whole runs without a page: where a number started, and every move in its list, come to where it stands, on every screen. Each move
//      has words. A save brings the list back, and a Backlog from before this opens and says that the reasons weren't kept.
//   B. Chromium, at phone size, by touch: each of the four opens, one at a time. A tap beside it closes it and does nothing else.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const RUNS = 12;
const r = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  localStorage.clear(); localStorage.setItem("sunsplitter_text_pace_v1", "instant"); window.confirm = () => true;
  const wrong = [], keys = ["integrity", "cohesion", "supplies"], terms = [null, "hull", "stores", "all", "every"]; let screens = 0, moves = 0;
  for (let seed = 1; seed <= ${RUNS}; seed++) {
    Math.random = seededRandom(seed * 7919); const pick = seededRandom(seed);
    beginFreshCampaign({ persist: false, before: null, ...(terms[seed % 5] ? { terms: terms[seed % 5] } : {}) });
    for (const who of visibleCrewKeys()) crewRowLine(who); // Rourke is still alive here
    const start = Object.fromEntries(keys.map(key => [key, state[key]]));
    for (let n = 0; n < 330 && state.scene !== "ending_check" && !state.ended; n++) {
      const list = (typeof scenes[state.scene].choices === "function" ? scenes[state.scene].choices() : scenes[state.scene].choices).filter(choiceIsOpen);
      if (!list.length) break;
      makeChoice(list[Math.floor(pick() * list.length)]); screens++;
      if (state.scene === "ending_check") break;
      for (const key of keys) {
        const all = statMoves(key), sum = all.reduce((total, move) => total + move.by, start[key]);
        if (sum !== state[key]) wrong.push(seed + " " + state.scene + ": " + key + " is " + state[key] + ", and the list comes to " + sum);
        if (all.some(move => !move.why)) wrong.push(state.scene + ": a move of " + key + " without words");
        moves = Math.max(moves, all.length);
      }
      if (wrong.length > 5) return { wrong };
    }
  }
  const kept = backlogSnapshot(), before = JSON.stringify(statMoves("supplies"));
  localStorage.setItem(backlogKey(1), backlogSerialize(5));
  backlogReset(); backlogLoad(1, 5);
  const after = JSON.stringify(statMoves("supplies"));
  runBacklog = { gap: false, entries: kept.entries.map(({ n, w, ...entry }) => entry) };
  const old = statPanelHtml("integrity");
  runBacklog = { gap: false, entries: [] };
  return { wrong, screens, moves, same: before === after && before.length > 20, old, fresh: statPanelHtml("integrity") };
})())`, 120_000)); // like the other whole-run checks: a slow runner needs more than the usual five seconds
assert.deepEqual(r.wrong, []);
assert.ok(r.same, "A: the list is the same after a load");
assert.match(r.old, /wasn't kept/); assert.doesNotMatch(r.old, /<li>/);
assert.match(r.fresh, /Nothing yet/);

const playwright = await loadPlaywright();
if (!playwright) { console.log("PASS sun-playerflow-top-bar (A); B NOT_AVAILABLE: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  for (const [width, height] of [[390, 664], [320, 568]]) {
    const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(home, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => { acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("paced"); beginFreshCampaign({ persist: false }); state.flags.priority = "crew"; document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("intro_lena"); makeChoice({ text: "Shut the door. It's cold.", next: "aftermath", effects: { integrity: 4, cohesion: -3, supplies: -2 } }); });
    const at = () => page.evaluate(() => [state.scene, turnAt].join()), here = await at(), panel = page.locator("#stat-panel"), crew = page.locator("#crew-panel");
    for (const [id, says] of [["integrity", /\+4\s*Shut the door\./], ["cohesion", /−3\s*Shut the door\./], ["supplies", /−2\s*Shut the door\./]]) {
      await page.locator(`#btn-${id}`).tap();
      assert.match(await panel.innerText(), says);
      assert.equal(await page.locator('#status [aria-expanded="true"]').count(), 1);
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth), `${id} is wider than the phone`);
    }
    await page.locator("#btn-crew").tap();
    assert.ok(!await panel.isVisible() && await crew.isVisible(), "Crew takes the other's place");
    assert.match((await crew.locator('[data-crew="lena"]').innerText()).replace(/\s+/g, " "), /^Lena (Unsure|Wary|Trusts|Devoted|Romance|Not sure|[A-Z][a-z ]+)/);
    assert.match(await crew.locator('[data-crew="lena"]').getAttribute("aria-label"), /Lena.*(wary of|not sure about|trusts|devoted to) you.*(still to come|Nothing more to start)/);
    assert.ok(await crew.evaluate(el => el.scrollWidth <= el.clientWidth), "the crew's cards are wider than the phone");
    await page.locator("#btn-integrity").tap();
    assert.ok(await panel.isVisible() && !await crew.isVisible(), "and Hull takes Crew's");
    await page.touchscreen.tap(width / 2, height - 90);
    assert.ok(!await panel.isVisible(), "a tap beside it closes it");
    assert.equal(await at(), here, "and does nothing more");
    await page.locator("#btn-integrity").tap(); await page.locator("#btn-integrity").tap();
    assert.ok(!await panel.isVisible(), "a second tap closes it");
    await page.touchscreen.tap(width / 2, height - 150);
    assert.notEqual(await at(), here, "with nothing open a tap reads on");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log(`PASS sun-playerflow-top-bar: ${r.screens} screens in ${RUNS} runs, and every number is what its list comes to (up to ${r.moves} moves)`);
