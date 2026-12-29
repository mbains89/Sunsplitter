#!/usr/bin/env node
// SUN-TESTER-READY-01. What a first player meets, in Chromium at phone size:
//   1. the content notice says who the game is for before anything else can be pressed, and fits the screen;
//   2. the title says where the run is kept, and a reload really comes back to the same scene;
//   3. the report opens from the Menu, the title and What remains, carries what the player wrote and where they are,
//      shows them all of it first, and goes nowhere but the phone's own share sheet or the clipboard (SUN-TESTER-READY-02);
//   4. when the browser refuses to copy, the text is shown, ready to select;
//   5. a script error on the page is in the next report;
//   6. the notice names the kinds of adult and hard content that the story has.
import assert from "node:assert/strict";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = await readFile(join(ROOT, "index.html"), "utf8");
assert.match(html, /This game is for adults\. Do not play if you are under 18\./, "the notice does not say who the game is for");
for (const said of [/Explicit sex and nudity, in words and in pictures/, /under your command/, /Deaths stick/, /suffocation/, /pregnancy and termination/, /private recordings made public/]) {
  assert.match(html, said, `the content notice no longer says ${said}`);
}
const reportSource = await readFile(join(ROOT, "src/report.js"), "utf8");
assert.doesNotMatch(reportSource, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage/, "the report must not send or store anything");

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
  // SUN-FAST-OPEN-01: the web fonts come with the game now, so nothing at all is loaded from elsewhere.
  page.on("request", r => { if (!r.url().startsWith(origin) && !r.url().startsWith("data:")) outside.push(r.url()); });
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(origin);
  const accept = page.getByRole("button", { name: "I am 18 or over — continue" });
  const box = await accept.boundingBox();
  assert.ok(box && box.y + box.height <= 664, "the notice and its button do not fit a phone screen");
  assert.equal(await page.locator("#btn-begin").isVisible(), false, "Begin shows before the notice is accepted");
  await accept.tap();
  assert.ok(await page.locator("#title-save-note").isVisible());
  const copied = async () => page.evaluate(() => navigator.clipboard.readText());

  // The title: opens on the way out, not on the keyboard, and copies what was written with where it was written.
  await page.locator("#btn-report").tap();
  assert.equal(await page.evaluate(() => document.activeElement.id), "report-close");
  await page.locator("#report-note").fill("The first page is long.\n2 of us read it.");
  await page.locator("#report-copy").tap();
  await page.locator("#report-status", { hasText: "Copied." }).waitFor();
  assert.match(await copied(), /^SUNSPLITTER REPORT\nThe first page is long\.\n2 of us read it\.\n\n---\nVersion: [\s\S]*Screen: title\nErrors: none\nBrowser: /);
  await page.keyboard.press("Escape");
  assert.deepEqual(await page.evaluate(() => [reportOpen(), document.activeElement.id, [...document.getElementById("app").children].some(el => el.inert)]), [false, "btn-report", false]);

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
  assert.equal(await page.evaluate(() => menuSheetOpen()), false, "the Menu stays open under the report");
  const facts = await page.locator("#report-facts").textContent();
  assert.ok(facts.includes(`Scene: ${scene}`) && facts.includes("Last orders:\n- wake: Go to the dying man first.") && facts.includes("tester check"), facts);
  // Digits and Enter typed into the note are words, not orders.
  await page.locator("#report-note").fill("");
  await page.locator("#report-note").tap();
  await page.keyboard.type("1 2");
  await page.keyboard.press("Enter");
  await page.keyboard.type("3");
  assert.equal(await page.locator("#report-note").inputValue(), "1 2\n3");
  const fits = await page.evaluate(() => [...document.querySelectorAll("#report-sheet .btn:not(.hidden), #report-note, #report-facts")].every(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }));
  assert.ok(fits, "the report runs off the side of a phone");
  assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById("report-note")).fontSize) >= 16), "an iPhone would zoom in on the note");

  // Send: the phone's own sheet gets the same text. Closing that sheet keeps the note; sending it clears the note.
  const share = answer => page.evaluate(ok => {
    window.shared = null;
    Object.defineProperty(navigator, "share", { configurable: true, value: data => { window.shared = data; return ok ? Promise.resolve() : Promise.reject(Object.assign(new Error("closed"), { name: "AbortError" })); } });
    closeReport(); openReport();
  }, answer);
  await share(false);
  await page.locator("#report-send").tap();
  assert.equal(await page.evaluate(() => Object.keys(window.shared).join()), "text");
  assert.equal(await page.evaluate(() => window.shared.text), `SUNSPLITTER REPORT\n1 2\n3\n\n---\n${await page.locator("#report-facts").textContent()}`);
  assert.equal(await page.locator("#report-note").inputValue(), "1 2\n3", "closing the share sheet lost the note");
  await share(true);
  await page.locator("#report-send").tap();
  await page.locator("#report-status", { hasText: "Handed over." }).waitFor();
  assert.equal(await page.locator("#report-note").inputValue(), "");
  assert.equal(await page.evaluate(() => JSON.stringify(state)), before, "the report changed the run");
  await page.evaluate(() => { delete navigator.share; Object.defineProperty(navigator, "share", { configurable: true, value: undefined }); closeReport(); openReport(); });
  assert.equal(await page.locator("#report-send").isVisible(), false, "Send shows where the browser has no share sheet");

  await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("no")) } }); });
  await page.locator("#report-copy").tap();
  await page.locator("#report-text").waitFor();
  assert.match(await page.locator("#report-text").inputValue(), /^SUNSPLITTER REPORT\n\(no note written\)/);
  assert.ok(await page.evaluate(() => { const t = document.getElementById("report-text"); return t.selectionEnd - t.selectionStart === t.value.length && t.getBoundingClientRect().right <= innerWidth; }), "the shown report is not selected, or runs off the screen");
  await page.locator("#report-close").tap();
  assert.equal(await page.evaluate(() => document.activeElement.id), "btn-menu");

  // After an ending it says how the run went, in the memory board's words.
  await page.evaluate(() => { state.flags.vault_sacrifice = "living"; state.flags.final = "hold"; document.getElementById("ending-title").textContent = "The Living Ship"; showScreen("ending"); showWhatRemains(); });
  // SUN-SAY-HOW-01: the way to say so comes under the first lines and before the crew, and again at the end of the page.
  const order = await page.evaluate(() => {
    const top = id => document.getElementById(id).getBoundingClientRect().top, screen = document.getElementById("what-remains-screen").getBoundingClientRect().top;
    return { inOrder: top("what-remains-heading") < top("what-remains-text") && top("what-remains-text") < top("btn-report-remains") && top("btn-report-remains") < top("what-remains-crew-heading")
      && top("what-remains-crew") < top("btn-report-remains-end"), down: top("btn-report-remains") - screen };
  });
  assert.ok(order.inOrder, "Say how it went is not between the first lines and the crew, and at the end");
  assert.ok(order.down < page.viewportSize().height * 2, `Say how it went is ${Math.round(order.down)} pixels down What remains`);
  await page.locator("#btn-report-remains-end").tap();
  assert.equal(await page.evaluate(() => reportOpen()), true, "the button at the end opens no report");
  await page.locator("#report-close").tap();
  assert.equal(await page.evaluate(() => document.activeElement.id), "btn-report-remains-end");
  await page.locator("#btn-report-remains").tap();
  assert.match(await page.locator("#report-facts").textContent(), /Screen: what-remains\nEnding: The Living Ship\n[\s\S]*This run:\n- The vault fault: Habitation kept\n- The last order: The course held\n/);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
  assert.deepEqual(outside, [], "the page asked another site for something");
  assert.deepEqual(errors.filter(e => e !== "tester check"), []);
} finally {
  await browser.close();
  server.close();
}
console.log("PASS sun-playerflow-tester-ready: adults notice first and on one phone screen; a reload comes back; the report opens from title, Menu and What remains, shows all it carries, goes to the share sheet or the clipboard, and nothing is sent by the game");
