#!/usr/bin/env node
// SUN-TESTER-READY-01. What a first player meets, in Chromium at phone size:
//   1. the content notice says who the game is for before anything else can be pressed, and fits the screen;
//   2. the title says where the run is kept, and a reload really comes back to the same scene;
//   3. the problem report copies from the Menu, the title and What remains, names the place, and sends nothing;
//   4. when the browser refuses to copy, the text is shown, ready to select;
//   5. a script error on the page is in the next report.
import assert from "node:assert/strict";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = await readFile(join(ROOT, "index.html"), "utf8");
assert.match(html, /This game is for adults\. Do not play if you are under 18\./, "the notice does not say who the game is for");
const menuSource = await readFile(join(ROOT, "src/menu-sheet.js"), "utf8");
assert.doesNotMatch(menuSource, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage/, "the report must not send or store anything");

let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch { /* CI without a browser */ }
if (!chromium) { console.log("PASS sun-playerflow-tester-ready (static half; no browser here)"); process.exit(0); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = http.createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^\/+/, "") || "index.html";
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "text/plain" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  const outside = [], errors = [];
  // The page's own web fonts are the one thing it has always loaded from elsewhere.
  page.on("request", r => { if (!/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.url()) && !r.url().startsWith(origin) && !r.url().startsWith("data:")) outside.push(r.url()); });
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(origin);
  const accept = page.getByRole("button", { name: "I am 18 or over — continue" });
  const box = await accept.boundingBox();
  assert.ok(box && box.y + box.height <= 664, "the notice and its button do not fit a phone screen");
  assert.equal(await page.locator("#btn-begin").isVisible(), false, "Begin shows before the notice is accepted");
  await accept.tap();
  assert.ok(await page.locator("#title-save-note").isVisible());
  const copied = async () => page.evaluate(() => navigator.clipboard.readText());

  await page.locator("#btn-report").tap();
  await page.getByText("Copied. Paste it into a message").waitFor();
  assert.match(await copied(), /^SUNSPLITTER PROBLEM REPORT\nWhat went wrong: [\s\S]*Screen: title\nErrors: none\nBrowser: /);

  await page.evaluate(() => { resetRunState(); showScene("wake"); makeChoice(scenes.wake.choices[1]); });
  const scene = await page.evaluate(() => state.scene);
  await page.reload();
  await page.locator("#btn-resume").tap();
  assert.equal(await page.evaluate(() => state.scene), scene, "a reload and Continue does not come back to the same scene");

  await page.evaluate(() => { setTimeout(() => { throw new Error("tester check"); }, 0); });
  await page.waitForTimeout(100);
  const before = await page.evaluate(() => JSON.stringify(state));
  await page.locator("#btn-menu").tap();
  await page.locator("#menu-report").tap();
  await page.locator("#menu-report-chip", { hasText: "Copied." }).waitFor();
  const report = await copied();
  assert.ok(report.includes(`Scene: ${scene}`) && report.includes("Last orders:\n- wake: Go to the dying man first.") && report.includes("tester check"), report);
  assert.equal(await page.evaluate(() => JSON.stringify(state)), before, "the report changed the run");

  await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("no")) } }); });
  await page.locator("#menu-report").tap();
  await page.locator("#report-text").waitFor();
  assert.match(await page.locator("#report-text").inputValue(), /PROBLEM REPORT/);
  assert.ok(await page.evaluate(() => { const t = document.getElementById("report-text"); return t.selectionEnd - t.selectionStart === t.value.length && t.getBoundingClientRect().right <= innerWidth; }), "the shown report is not selected, or runs off the screen");
  await page.evaluate(() => { closeMenuSheet(); document.getElementById("ending-title").textContent = "The Living Ship"; showScreen("ending"); showWhatRemains(); });
  await page.locator("#btn-report-remains").tap();
  assert.match(await page.locator("#report-text").inputValue(), /Screen: what-remains[\s\S]*Ending: The Living Ship/);
  assert.equal(await page.locator("#report-text").count(), 1);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
  assert.deepEqual(outside, [], "the page asked another site for something");
  assert.deepEqual(errors.filter(e => e !== "tester check"), []);
} finally {
  await browser.close();
  server.close();
}
console.log("PASS sun-playerflow-tester-ready: adults notice first and on one phone screen; a reload comes back; the report copies from title, Menu and What remains, or is shown to copy by hand, and nothing is sent");
