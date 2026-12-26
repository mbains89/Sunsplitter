#!/usr/bin/env node
// SUN-REVIEW-GPT-SCREENS-01: what a second outside review found on the screens.
//   A. where one answer is right, "Show costs on choices" doesn't point at it;
//   B. Rourke's page doesn't say that he has died while he is still alive;
//   C. the tender's fuel keeps the marks that are left in reach on the map;
//   D. the hull knocks twice when the page says twice;
//   E. an order pressed under the first card closes the card;
//   F. Chromium: Begin run and Cancel can be reached by scrolling on a returning visit, at any size of window;
//   G. Chromium: the crew sheet follows the text size;
//   H. Chromium: the gallery keeps its place when the phone is turned with a picture open.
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
  const buttons = () => Array.from(document.getElementById("choices").children).map(b => b.innerHTML);
  const at = (id, flags) => { resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = false; Object.assign(state.flags, flags); state.scene = id; showScreen("game"); document.getElementById("choices").children.length = 0; showScene(id, { skipOnEnter: true }); return buttons(); };
  localStorage.clear(); setShowCostsOnChoices(true);
  for (const [id, flags] of [["locker_try", { locker_holds: "pin", locker_code: "4226" }], ["chess_table", { chess_who: "mira" }], ["lost_crate", { lost_bag: "stars-list-laces" }]]) {
    const said = at(id, flags); say(said.length > 1 && !said.join().includes("choice-effects"), "A: " + id + " " + said.join());
  }
  say(at("dying", {}).join().includes("choice-effects"), "A: no prices anywhere"); setShowCostsOnChoices(false);
  resetRunState(); openCrewSheet("rourke"); const bio = () => document.getElementById("crew-sheet-bio").textContent;
  say(!/first hour/.test(bio()), "B: alive, " + bio()); kill("rourke", "test"); openCrewSheet("rourke"); say(/first hour/.test(bio()), "B: dead, " + bio()); closeCrewSheet();
  resetRunState(); const offers = (state.flags.course_marks = COURSE_MARKS.slice(0, 4).join("-"), state.flags.course = "annex", state.flags.course_leg = "first", courseOffers("first"));
  if (offers.length === 2) {
    state.flags.course_seen = offers[0]; state.flags.course_spare = "yes"; state.flags.tender = "rourke"; state.scene = "tender_done";
    const missed = () => courseStations().past.filter(p => p.note === "Never reached").length;
    say(missed() === 0, "C: written off with fuel aboard"); state.flags.course_spare = "used"; say(missed() === 1, "C: still in reach without it");
  } else say(false, "C: the fixture has " + offers.length + " marks");
  return wrong;
})())`));
assert.deepEqual(wrong, []);
assert.match(readFileSync(resolve(ROOT, "src/audio.js"), "utf8"), /the hull knocks twice", "twoknocks"\][^]*twoknocks: \[3, [^\n]*\[\[0, 0\.2\], \[0\.9, 0\.17\]\]/, "D");

let chromium = null;
try { chromium = createRequire(import.meta.url)("playwright").chromium; } catch (e) { /* CI has no browser */ }
if (!chromium) console.log("E to H: NOT_AVAILABLE, no Playwright here");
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
    const open = async (width, height, setup) => {
      const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.click("#tone-screen .btn-primary");
      await page.evaluate(setup);
      await page.waitForTimeout(100);
      return page;
    };
    // F. Only what a hand can do: the wheel, over the form and beside it. Nothing scrolls an element by script.
    for (const [width, height] of [[390, 664], [664, 390], [799, 600], [800, 600], [844, 390], [932, 430], [1280, 720], [1440, 900]]) {
      const page = await open(width, height, () => { localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); beginFreshCampaign({ persist: true }); shipMemoryRecordRun("Landfall", 1); showTitleScreen(); showCommanderCreate(); });
      const box = await page.evaluate(() => { const f = document.getElementById("commander-create").getBoundingClientRect(); return [f.x + f.width / 2, Math.max(f.y, 0) + 60]; });
      await page.mouse.move(Math.min(box[0], width - 5), Math.min(box[1], height - 5));
      for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 300);
      await page.waitForTimeout(150);
      const out = await page.evaluate(() => [...document.querySelectorAll("#commander-create [role=group] button")].filter(b => { const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !hit || !b.contains(hit); }).map(b => b.textContent.trim()));
      assert.deepEqual(out, [], `F: out of reach at ${width}x${height}`);
      await page.close();
    }
    // E, G.
    let page = await open(390, 664, () => { beginFreshCampaign({ persist: true }); });
    const card = () => page.evaluate(() => isTutorialOpen());
    const order = async () => {
      await page.evaluate(() => { for (let i = 0; sceneReveal && i < 40; i++) advanceSceneReveal("story-key"); });
      await page.waitForTimeout(700); // the tap that shows the orders can't press one as well
      await page.evaluate(() => [...document.querySelectorAll("#choices button")].find(b => !b.disabled).click());
    };
    await page.evaluate(() => { askForTutorialAgain(); }); await order(); assert.equal(await card(), true, "E: no card");
    await order(); assert.equal(await card(), false, "E: the card stays up over the next screen");
    const size = id => page.evaluate(id => parseFloat(getComputedStyle(document.getElementById(id)).fontSize), id);
    const before = await size("crew-sheet-bio"); await page.evaluate(() => document.documentElement.setAttribute("data-text-size", "largest"));
    assert.ok(await size("crew-sheet-bio") > before * 1.4, "G: the crew sheet stays small"); await page.close();
    // H.
    page = await open(390, 664, () => { const memory = shipMemoryRead(); memory.runs = 1; memory.last = { ending: "landfall", lost: [], forks: {} }; memory.plates = [...galleryRenderableStems()].filter(galleryShowsStem).slice(0, 30); localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify(memory)); showTitleScreen(); openGallery(); openGalleryViewer(1); });
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(100);
    const shown = await page.evaluate(() => { closeGalleryViewer(); return [galleryTiles[0].index, galleryTiles.length]; });
    assert.deepEqual(shown, [0, 12], "H: the page shows " + shown);
  } finally { await browser.close(); server.close(); }
}
console.log("PASS sun-playerflow-review-gpt-screens");
