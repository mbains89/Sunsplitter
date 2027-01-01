// SUN-CHAPTERS-01: between two chapters stands one page, once, in order, and the run behind it is the same as without it.
//   Chromium at phone size: whole runs by their own buttons. Every break opens one page that fits, with a way on and a way to stop; the saved run
//   goes on at the next screen; and a save from before the chapters loads and meets its next break.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-chapters: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch(), shots = process.env.CHAPTER_SHOTS;
try {
  for (const [seed, width, height] of [[7919, 390, 664], [15838, 320, 568]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: shots ? 2 : 1, isMobile: true, hasTouch: true, reducedMotion: "reduce" }), page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(home);
    await page.evaluate(seed => {
      let a = seed; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("instant"); beginFreshCampaign({ persist: false, before: null });
      document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("wake");
    }, seed);
    const play = () => page.evaluate(() => {
      for (let n = 0; n < 330; n++) {
        if (chapterOpen()) return { page: chapterNow(), scene: state.scene };
        if (commanderSigning) confirmCommanderCreate();
        if (document.getElementById("ending-title").textContent || state.scene === "ending_check") return { end: true };
        const list = (typeof scenes[state.scene].choices === "function" ? scenes[state.scene].choices() : scenes[state.scene].choices || []).filter(choiceIsOpen);
        if (!list.length) return { stuck: state.scene };
        makeChoice(list[Math.floor(Math.random() * list.length)]); cancelCinematic();
      }
      return { stuck: "330 screens" };
    });
    const met = [];
    for (let n = 0; n < 9; n++) {
      const at = await play(), where = `${width}px, chapter ${at.page}: `;
      assert.ok(!at.stuck, `${width}px: stuck at ${at.stuck}`);
      if (at.end) break;
      met.push(at.page);
      const seen = await page.evaluate(() => {
        const box = id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.top, r.bottom, r.height]; }, body = document.getElementById("chapter-body");
        return { go: box("chapter-go"), stop: box("chapter-stop"), wide: body.scrollWidth - innerWidth, tall: innerHeight, orders: body.querySelectorAll(".chapter-orders li").length, text: body.innerText, inert: document.getElementById("main").closest("[inert]") !== null };
      });
      assert.ok(seen.go[1] <= seen.tall && seen.go[2] >= 44 && seen.stop[1] <= seen.tall, where + "both buttons are on the screen");
      assert.ok(seen.wide <= 0 && seen.inert && seen.orders, where + "it fits, holds the screen behind it still, and names an order");
      assert.doesNotMatch(seen.text, /undefined|NaN|null|\[object/, where + "no gaps in the words");
      if (shots) { await page.waitForTimeout(250); await page.screenshot({ path: `${shots}/chapter-${width}-${at.page - 1}.png` }); await page.evaluate(() => { document.getElementById("chapter-body").scrollTop = 9999; }); await page.screenshot({ path: `${shots}/chapter-${width}-${at.page - 1}-end.png` }); }
      const before = await page.evaluate(() => JSON.stringify(state));
      await page.tap("#chapter-go");
      assert.deepEqual(await page.evaluate(was => [chapterOpen(), JSON.stringify(state) === was, document.getElementById("main").closest("[inert]") === null], before), [false, true, true], where + "the way on closes it and changes nothing");
    }
    if (process.env.CHAPTER_TRAIL) console.log(await page.evaluate(() => runBacklog.entries.map(e => e.s).join(" ")));
    assert.deepEqual(met, [2, 3, 4, 5, 6], `${width}px: five breaks, each once and in order`);
    // A save from before: no flags of the chapters, in the middle of the run.
    const old = await page.evaluate(() => {
      beginFreshCampaign({ persist: false, before: null }); state.flags.crisis = "cut"; state.scene = "aftermath"; backlogStartGap();
      showScene("aftermath", { resume: true }); const quiet = chapterOpen();
      for (let n = 0; n < 5 && !chapterOpen(); n++) { const list = scenes[state.scene].choices; makeChoice((typeof list === "function" ? list() : list).filter(choiceIsOpen)[0]); }
      return [quiet, chapterOpen(), chapterNow()];
    });
    assert.deepEqual(old, [false, true, 2], `${width}px: an older save goes on, and meets its next break`);
    await page.tap("#chapter-stop");
    assert.deepEqual(await page.evaluate(() => [chapterOpen(), document.getElementById("title-screen").classList.contains("hidden")]), [false, false], `${width}px: the way to stop goes to the title`);
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally { await browser.close(); server.close(); }
console.log("PASS sun-playerflow-chapters: two whole runs, five breaks each");
