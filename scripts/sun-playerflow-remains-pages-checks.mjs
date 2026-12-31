// SUN-AFTER-THE-RUN-01: What Remains a page at a time, one person's pictures in the gallery, and a picture for each ending
// reached on the memory board; and the ending has one bar at the bottom, not two. In a browser, at three sizes.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) { console.log("sun-playerflow-remains-pages: NOT_AVAILABLE (no browser here)"); process.exit(0); }
const { server, home } = await serveGame(), browser = await chromium.launch();
try {
  for (const [width, height] of [[320, 568], [390, 664], [1280, 800]]) {
    const at = `${width}x${height}`, page = await browser.newPage({ viewport: { width, height } }), errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto(home);
    await page.evaluate(() => {
      localStorage.setItem("sunsplitter_tone_ack_v1", "1"); acknowledgeTone(); beginFreshCampaign({ persist: false }); state.flags.act1_drawn = "x";
      for (const src of ["vault", "medbay_dim", "observation_bridge"]) shipMemoryNotePlate(document.getElementById("scene-image"), `images/${src}.jpg`);
      showScreen("game"); showScene("wake"); makeChoice({ text: "End it here.", next: "ending_check" });
    });
    assert.deepEqual(await page.evaluate(() => ["cinematic-next", "turn-bar"].map(id => !!document.getElementById(id).getClientRects().length)), [true, false], `${at}: the bar of the last scene is still there under the ending`);
    await page.evaluate(() => showWhatRemains());
    const seen = [], words = await page.evaluate(() => document.getElementById("what-remains-screen").textContent.replace(/\s+/g, ""));
    for (let n = 0; n < 9; n++) {
      const now = await page.evaluate(() => {
        const bar = document.getElementById("remains-next").getBoundingClientRect(), on = [...document.querySelectorAll(".remains-page:not(.hidden)")];
        const show = [...on[0].querySelectorAll("*")].filter(e => !e.children.length && e.textContent.trim() && e.getClientRects().length && !e.classList.contains("sr-only"));
        return { on: on.map(p => p.id), next: document.getElementById("remains-next").textContent, back: document.getElementById("remains-back").textContent, of: document.getElementById("remains-progress").textContent,
          at: [Math.round(bar.right), Math.round(bar.bottom)], under: bar.bottom <= innerHeight + 1, words: show.length, wide: document.documentElement.scrollWidth - innerWidth, focus: on[0].contains(document.activeElement) };
      });
      assert.equal(now.on.length, 1, `${at}: ${now.on} show at once`);
      assert.ok(now.words && now.under && now.wide <= 0 && now.focus, `${at}: ${JSON.stringify(now)}`);
      seen.push(now);
      if (now.next === "Play again") break;
      await page.click("#remains-next");
    }
    assert.ok(seen.length >= 4 && seen[0].back === "Skip to the end" && seen[1].back === "Back", `${at}: the way through`);
    assert.equal(new Set(seen.map(s => s.at.join())).size, 1, `${at}: the gold button moves: ${seen.map(s => s.at)}`);
    assert.deepEqual(seen.map(s => s.of), seen.map((s, n) => `${n + 1} of ${seen.length}`), at);
    assert.equal(seen[seen.length - 1].on[0], "remains-page-keep");
    assert.equal(await page.evaluate(() => { remainsAt = "remains-page-faces"; paintRemainsPage(); return document.getElementById("what-remains-screen").textContent.replace(/\s+/g, ""); }), words, `${at}: turning the pages changed the words`);
    await page.click("#remains-back"); // Skip to the end
    await page.click("#btn-memory-board-remains");
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("#memory-endings li")].map(li => !!li.querySelector("img"))), [true, ...Array(7).fill(false)], `${at}: a picture for the ending reached, and for no other`);
    await page.click("#memory-back");
    assert.equal(await page.locator("#btn-memory-board-remains").isVisible(), true, `${at}: back to the page it was opened from`);

    // The gallery: everybody, then one person, then everybody.
    await page.evaluate(() => { showTitleScreen(); openGallery(); });
    const people = await page.evaluate(() => [...document.querySelectorAll(".gallery-person")].map(b => b.textContent.trim()));
    assert.ok(people[0] === "All" && people.includes("Lena") && people.includes("Jiro"), `${at}: ${people}`);
    assert.equal(await page.evaluate(() => Object.keys(crew).filter(who => gallerySeen.some(stem => galleryWho(stem).includes(who))).length), people.length - 1, `${at}: a face with no picture behind it`);
    const all = await page.evaluate(() => galleryStems.length);
    await page.click('.gallery-person[data-who="jiro"]');
    assert.ok(await page.evaluate(all => galleryStems.length < all && galleryStems.every(stem => galleryWho(stem).includes("jiro")), all), `${at}: Jiro's pictures`);
    await page.click(".gallery-tile");
    assert.equal(await page.locator("#gallery-viewer").isVisible(), true);
    await page.click("#gallery-viewer-close");
    await page.click('.gallery-person[data-who=""]');
    assert.equal(await page.evaluate(() => galleryStems.length), all);
    assert.deepEqual(errors, [], at);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log("PASS sun-playerflow-remains-pages");
