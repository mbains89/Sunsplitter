// SUN-PLAIN-SCREENS-01: the pages around the story on two phones, in Chromium. Nobody dead has a face after a run, nothing is wider
// than the phone, the menus of the top bar lie over the free-time heading, and the four numbers need no scrolling.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { serveGame } from "./check-helpers.mjs";

let playwright = null;
try { playwright = createRequire(import.meta.url)("playwright"); } catch (e) { /* not installed here */ }
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-plain-screens: needs Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  for (const [width, height] of [[390, 664], [320, 568]]) {
    const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), errors = [], at = `${width}x${height}`;
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(home, { waitUntil: "load" });
    await page.evaluate(() => { acknowledgeTone(); beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("dying"); showTutorialOverlay(); });
    const wide = sel => page.evaluate(sel => { const el = document.querySelector(sel); return el.scrollWidth - el.clientWidth; }, sel);
    assert.ok(await page.evaluate(() => { const el = document.getElementById("tutorial-topfields"); return el.scrollHeight <= el.clientHeight + 1; }), `${at}: the four numbers are cut off`);
    assert.equal(await wide(".tutorial-panel"), 0, `${at}: the four numbers are too wide`);
    await page.locator("#tutorial-dismiss").tap();
    await page.locator("#btn-integrity").tap();
    assert.ok(await page.evaluate(() => { const r = document.getElementById("stat-panel-name").getBoundingClientRect(); return !!document.elementFromPoint(r.left + 20, r.top + r.height / 2)?.closest("#stat-panel"); }), `${at}: something lies over the Hull menu`);
    await page.locator("#btn-integrity").tap();
    await page.evaluate(() => openCrewSheet("mira"));
    assert.equal(await wide("#crew-sheet"), 0, `${at}: somebody's page is too wide`);
    const faces = await page.evaluate(() => {
      closeCrewSheet(); kill("lena", "stopped breathing"); document.getElementById("ending-title").textContent = "The Living Ship"; showWhatRemains();
      const of = sel => [...document.querySelectorAll(`${sel} .face-crop`)].map(el => el.className.match(/face-of-(\w+)/)[1]);
      return { living: visibleCrewKeys().filter(who => isAlive(who)), dead: visibleCrewKeys().filter(who => !isAlive(who)).map(crewFirstName), first: of("#what-remains-faces"), crew: of("#what-remains-crew"), lost: [...document.querySelectorAll(".faces-lost b")].map(b => b.textContent) };
    });
    assert.ok(faces.dead.includes("Lena") && faces.living.length, `${at}: the run has living and dead`);
    assert.deepEqual(faces.first, faces.living, `${at}: a large face for each of the living`);
    assert.deepEqual(faces.lost, faces.dead, `${at}: the lost are named`);
    assert.deepEqual([...faces.crew].sort(), faces.living.filter(who => who !== "rourke").sort(), `${at}: a face beside each of the living, and nobody else`);
    assert.equal(await wide("#main"), 0, `${at}: What Remains is too wide`);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log("PASS sun-playerflow-plain-screens: two phones; the living have faces and the dead have names, and nothing is cut off");
