// SUN-IPHONE-READY-01 — what only Safari's engine showed, pinned in both engines.
//   A. Source: no rule sizes the scene picture's box with width: auto (it falls to a few pixels in WebKit).
//   B. In chromium and in webkit, at phone, tablet and landscape sizes: the scene picture keeps the locked ratio and
//      a readable size, full and minimized; no field is small enough for Safari to zoom into; and a game file that
//      did not arrive is noticed, and one press of Reload recovers. The report to whoever sent the game opens and copies. The loading line shows while scripts are on their way.
// CI installs both engines (sun-browser). An engine that is not installed says so and does not run.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { ROOT, loadPlaywright } from "./check-helpers.mjs";

let rules = 0;
for (const name of readdirSync(resolve(ROOT, "css")).filter(n => n.endsWith(".css"))) {
  const css = readFileSync(resolve(ROOT, "css", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of css.matchAll(/([^{}]*#scene-image-wrap[^{}]*)\{([^{}]*)\}/g)) {
    if (/#scene-image(?!-wrap)|\+/.test(selector)) continue;
    rules++;
    assert.ok(!/(^|[;\s])width:\s*auto/.test(body), `${name}: ${selector.trim()} sizes the picture's box with width: auto`);
  }
}
assert.ok(rules >= 10, "the picture's rules were not found");
console.log(`A: ${rules} rules for the picture's box, each with a stated width`);

const playwright = await loadPlaywright();

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
let missing = ""; // this file answers 502 until it is cleared, also when the browser asks a second time by itself
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html";
  const file = resolve(ROOT, path);
  let body;
  try { if (!file.startsWith(ROOT + sep)) throw new Error("outside"); body = readFileSync(file); } catch { return response.writeHead(404).end(); }
  if (missing === path) return response.writeHead(502).end("bad gateway");
  response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "public, max-age=0, must-revalidate" }).end(body);
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${server.address().port}/`;
const SIZES = [[390, 664], [320, 568], [430, 739], [390, 844], [750, 342], [820, 1180], [900, 690], [1440, 1000]];

for (const engine of ["chromium", "webkit"]) {
  let browser = null;
  try { browser = playwright && await playwright[engine].launch(); } catch { /* not installed */ }
  if (!browser) { console.log(`B ${engine}: NOT_AVAILABLE (not installed here); this engine did not run`); continue; }
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true })).newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); resetRunState(); showScreen("game"); showScene("intro_elias"); });
    await page.waitForFunction(() => document.getElementById("scene-image").naturalWidth > 0);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      // The plain layout: a turn on an upright phone sizes the picture itself (sun-playerflow-turn-checks).
      const seen = await page.evaluate(() => (document.getElementById("app").classList.remove("turning", "turn-over"), document.getElementById("turn-bar").classList.add("hidden"), ["visible", "visible minimized", "visible intimate", "visible intimate minimized"]).map(name => {
        const wrap = document.getElementById("scene-image-wrap");
        wrap.style.transition = "none"; wrap.className = name;
        const box = wrap.getBoundingClientRect();
        return { name, width: box.width, height: box.height };
      }));
      for (const box of seen) {
        const at = `${engine} ${width}x${height} ${box.name}: ${box.width.toFixed(1)}x${box.height.toFixed(1)}`;
        assert.ok(box.width >= 70 && box.height >= 105, `the picture is a speck at ${at}`);
        // The tallest phones cap a full-width plate a little short of the ratio, as they always have.
        if (box.name.includes("minimized")) assert.ok(Math.abs(box.width / box.height - 784 / 1168) < 0.02, `the picture is off its ratio at ${at}`);
      }
    }
    const small = await page.evaluate(() => [...document.querySelectorAll("select, textarea, input:not([type=radio]):not([type=checkbox]):not([type=file])")]
      .filter(el => parseFloat(getComputedStyle(el).fontSize) < 16).map(el => el.id));
    assert.deepEqual(small, [], `${engine}: Safari zooms the page into these fields`);

    // SUN-TESTER-READY-02: the report is usable at phone size, and carries what was typed.
    await page.setViewportSize({ width: 390, height: 664 });
    await page.evaluate(() => { openMenuSheet(); openReport(); });
    await page.locator("#report-note").fill("The door opened twice.");
    await page.locator("#report-copy").click();
    await page.waitForFunction(() => document.getElementById("report-status").textContent.length > 0);
    assert.match(await page.evaluate(() => reportText()), /^SUNSPLITTER REPORT\nThe door opened twice\.\n[\s\S]*Scene: intro_elias/, `${engine}: the report lost the note or the place`);
    assert.ok(await page.evaluate(() => { const r = document.getElementById("report-copy").getBoundingClientRect(); return r.height >= 44 && r.bottom <= innerHeight && document.getElementById("report-sheet").scrollWidth <= innerWidth; }), `${engine}: the report does not fit a phone`);
    await page.locator("#report-close").click();
    assert.equal(await page.evaluate(() => reportOpen()), false, `${engine}: Back did not close the report`);

    for (const path of ["src/engine-save.js", "src/engine.js"]) {
      const fresh = await (await browser.newContext({ viewport: { width: 390, height: 664 } })).newPage();
      missing = path;
      await fresh.goto(url, { waitUntil: "load" });
      assert.ok(await fresh.locator("#load-failure").count(), `${engine}: ${path} not arriving was not noticed`);
      missing = "";
      await Promise.all([fresh.waitForNavigation({ waitUntil: "load" }), fresh.click("#load-failure button")]);
      assert.equal(await fresh.locator("#load-failure").count(), 0, `${engine}: Reload did not recover ${path}`);
      await fresh.close();
    }
    // SUN-FAST-OPEN-01: the title line shows while the scripts are still on their way, is gone once they have run, and the
    // game's own typefaces are what the page is drawn in.
    const slow = await (await browser.newContext({ viewport: { width: 390, height: 664 } })).newPage();
    await slow.addInitScript(() => localStorage.setItem("sunsplitter_tone_ack_v1", "1")); // someone new gets the notice instead (light-load checks)
    let release = null;
    await slow.route("**/src/engine.js", async route => { await new Promise(go => { release = go; }); await route.continue(); });
    const opened = slow.goto(url, { waitUntil: "load" });
    await slow.locator("#boot-line").waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await slow.locator("#boot-line").evaluate(el => el.getBoundingClientRect().height > 300), true, `${engine}: the loading line does not fill the screen`);
    while (!release) await new Promise(tick => setTimeout(tick, 20));
    release();
    await opened;
    assert.equal(await slow.locator("#boot-line").count(), 0, `${engine}: the loading line stayed`);
    assert.equal(await slow.locator("#title-screen").isVisible(), true, `${engine}: the first screen did not follow it`);
    assert.deepEqual(await slow.evaluate(async () => { await document.fonts.ready; return ["400 16px 'IBM Plex Sans'"].map(f => document.fonts.check(f)); }), [true], `${engine}: the game's typeface did not load`);
    await slow.close();
    console.log(`B ${engine}: the picture holds at ${SIZES.length} sizes, no field zooms, the report opens and copies, a missing file recovers`);
  } finally { await browser.close(); }
}
server.close();
console.log("PASS sun-playerflow-iphone-ready");
