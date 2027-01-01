#!/usr/bin/env node
// SUN-REVIEW-SCREENS-01: what the outside code review found on the screens.
//   A. the report counts the crew as the top bar does, and locked choices call them Crew;
//   B. kept private hours and notebooks are shown as words, never as markup, and Mira's last scene is kept too;
//   C. Escape leaves a picture that the player has made small as it is; closing the crew list still brings it back;
//   D. Chromium: on a phone held sideways the Menu has its settings beside everything else, and the report is one column;
//   E. Chromium: there's no sound while the notice for adults is up, and the button that answers it starts the sound.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const wrong = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  localStorage.clear(); resetRunState(); kill("rourke", "test"); state.scene = "status"; showScreen("game");
  say(reportFacts().includes("Ship: crew " + visibleLivingCrewCount() + ","), "A: the report counts somebody who isn't aboard");
  say(formatRequiresReason({ survivors: { min: 99 } }).startsWith("Needs 99 Crew;"), "A: " + formatRequiresReason({ survivors: { min: 99 } }));
  document.getElementById("hours-reader-title").focus = () => {};
  const page = document.getElementById("hours-page"), shown = () => page.children.map(el => el.innerHTML).join("");
  readPrivateHour("x", [{ t: "one <b>two</b>", i: "", c: "", a: ["<i>three</i>"] }]);
  say(!/<[bi]>/.test(shown()) && shown().includes("&lt;b&gt;two") && shown().includes("&lt;i&gt;three"), "B: " + shown());
  privateHoursNoteScreen("mira_root_cause", "words", [], "", null);
  say(privateHoursRead().hours.some(row => row.w === "mira" && row.k === "mira_root_cause"), "B: Mira's last scene isn't kept");
  return wrong;
})())`));
assert.deepEqual(wrong, []);

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("C to E: NOT_AVAILABLE, no Playwright here");
else {
  const { server, home } = await serveGame();
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
    await page.goto(home);
    await page.waitForTimeout(300);
    const context = () => page.evaluate(() => shipSoundPlayer.report().context);
    await page.touchscreen.tap(8, 200); await page.keyboard.press("ArrowDown"); await page.waitForTimeout(200);
    assert.equal(await context(), "none", "E: sound before the notice is answered");
    await page.tap("#tone-screen .btn-primary");
    await page.waitForFunction(() => shipSoundPlayer.report().context === "running", null, { timeout: 5000 });

    await page.evaluate(() => { localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); beginFreshCampaign({ persist: true }); openMenuSheet(); });
    const boxes = await page.evaluate(() => [...document.querySelectorAll("#menu-body > .menu-row")].filter(el => el.offsetWidth).map(el => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top) }; }));
    assert.ok(boxes.length === 8 && boxes.every((b, i) => b.left === boxes[0].left && (!i || b.top > boxes[i - 1].top)), "D: the Menu " + JSON.stringify(boxes));
    await page.evaluate(() => openReport());
    const lefts = await page.evaluate(() => [...document.querySelectorAll("#report-sheet .menu-body > *")].filter(el => el.offsetWidth).map(el => Math.round(el.getBoundingClientRect().left)));
    assert.equal(new Set(lefts).size, 1, "D: the report " + lefts);

    const small = () => page.evaluate(() => document.getElementById("scene-image-wrap").classList.contains("minimized"));
    await page.evaluate(() => { closeReport(); if (typeof closeMenuSheet === "function") closeMenuSheet(); showScene("hydroponics"); document.getElementById("scene-image-wrap").classList.add("minimized"); });
    await page.keyboard.press("Escape"); await page.waitForTimeout(50);
    assert.equal(await small(), true, "C: Escape made the picture large again");
    await page.evaluate(() => toggleCrewPanel()); await page.waitForTimeout(50);
    await page.evaluate(() => document.getElementById("scene-image-wrap").classList.add("minimized"));
    await page.keyboard.press("Escape"); await page.waitForTimeout(50);
    assert.equal(await small(), false, "C: closing the crew list left the picture small");
  } finally { await browser.close(); server.close(); }
}
console.log("PASS sun-playerflow-review-screens");
