#!/usr/bin/env node
// SUN-REVIEW-SCREENS-01: what the outside code review found on the screens.
//   A. the report counts the crew as the top bar does, and locked choices call them Crew;
//   B. kept private hours and notebooks are shown as words, never as markup, and Mira's last scene is kept too;
//   C. Escape leaves a picture that the player has made small as it is; closing the crew list still brings it back;
//   D. Chromium: on a phone held sideways the Menu has its settings beside everything else, and the report is one column;
//   E. Chromium: there's no sound while the notice for adults is up, and the button that answers it starts the sound.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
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

let chromium = null;
try { chromium = createRequire(import.meta.url)("playwright").chromium; } catch (e) { /* CI has no browser */ }
if (!chromium) console.log("C to E: NOT_AVAILABLE, no Playwright here");
else {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
  const server = createServer((req, res) => {
    const path = resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html"));
    try { if (!path.startsWith(ROOT + sep)) throw new Error("outside"); const body = readFileSync(path); res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" }); res.end(body); }
    catch (e) { res.writeHead(404); res.end(); }
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForTimeout(300);
    const context = () => page.evaluate(() => shipSoundPlayer.report().context);
    await page.touchscreen.tap(8, 200); await page.keyboard.press("ArrowDown"); await page.waitForTimeout(200);
    assert.equal(await context(), "none", "E: sound before the notice is answered");
    await page.tap("#tone-screen .btn-primary");
    await page.waitForFunction(() => shipSoundPlayer.report().context === "running", null, { timeout: 5000 });

    await page.evaluate(() => { localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); beginFreshCampaign({ persist: true }); openMenuSheet(); });
    const boxes = await page.evaluate(() => [...document.querySelectorAll("#menu-body > *")].map(el => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top) }; }));
    assert.ok(boxes.slice(0, -1).every(b => b.left === boxes[0].left) && boxes.at(-1).left > boxes[0].left + 200 && boxes.at(-1).top === boxes[0].top, "D: the Menu " + JSON.stringify(boxes));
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
