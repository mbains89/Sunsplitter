// SUN-LENA-WINDOW-01. Exercise the actual choice buttons and decoded pictures.
// The engine checks also cover stale saves, the shower and later uses of the artwork.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) {
  console.log("NOT_AVAILABLE sun-playerflow-lena-window: requires the browser job");
  process.exit(0);
}

const { server, home } = await serveGame();
try {
  for (const [engine, width, height, phone] of [["webkit", 390, 844, true], ["chromium", 1440, 900, false]]) {
    const browser = await playwright[engine].launch();
    try {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone,
        reducedMotion: "reduce", serviceWorkers: "block" });
      await page.goto(home);
      const sizes = new Set();
      async function picture(scene, stem, cover) {
        assert.equal(await page.evaluate(() => state.scene), scene);
        const image = page.locator("#scene-image");
        await image.waitFor({ state: "visible", timeout: 5000 });
        const actual = await image.evaluate(async img => {
          await img.decode();
          const box = img.getBoundingClientRect();
          return { path: new URL(img.currentSrc).pathname, blurred: getComputedStyle(img).filter.includes("blur("),
            width: box.width, height: box.height, decoded: img.naturalWidth > 0 && img.naturalHeight > 0,
            visible: box.left >= -1 && box.right <= innerWidth + 1 && box.bottom > 0 && box.top < innerHeight };
        });
        assert.equal(actual.path, `/images/light/${stem}.webp`, scene);
        assert.equal(actual.blurred, cover, scene + " cover");
        assert.ok(actual.decoded && actual.visible && actual.width >= 70 && actual.height >= 105,
          scene + " " + JSON.stringify(actual));
        sizes.add(stem + " " + Math.round(actual.width) + "x" + Math.round(actual.height));
      }

      async function choose(answer) {
        // Ignore button order. Wait for the game's tap protection, including after a reset.
        await page.waitForFunction(() => Date.now() - lastChoicePointerCommitAt >= 420
          && Date.now() - revealSettledAt >= REVEAL_SETTLE_MS);
        const buttons = page.locator("#choices .choice-btn");
        const index = await buttons.evaluateAll((all, pick) => all.findIndex(({ __ssChoice: c }) =>
          c.next === pick || c.mark?.lena === pick), answer);
        assert.ok(index >= 0, "missing answer " + answer);
        if (phone) await buttons.nth(index).tap({ timeout: 5000 });
        else await buttons.nth(index).click({ timeout: 5000 });
      }

      for (const medical of [false, true]) for (const cover of [false, true]) {
        for (const answer of ["romance_lena_sex", "held_only", "declined"]) {
          await page.evaluate(({ medical, cover }) => {
            localStorage.setItem("sunsplitter_tone_ack_v1", "1");
            setSound("off"); setTextPace("instant"); setCoverNudity(cover);
            resetRunState(); kill("rourke", "test");
            for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
            state.past_known = medical;
            showScreen("game");
            showScene(medical ? "bond_lena" : "lena_dying");
          }, { medical, cover });
          if (medical) await picture("bond_lena", "lena", false);
          else {
            await picture("lena_dying", "lena_star_window", false);
            await choose("romance_lena_1");
            await picture("romance_lena_1", "lena_star_window", false);
          }
          await choose(answer);
          if (answer === "romance_lena_sex") { // SUN-CLOTHED-INSTEAD-01: with the setting on it's the clothed picture, and the setting swaps the two on screen.
            await picture(answer, cover ? "lena_star_bench" : "romance_lena_1", false);
            await page.evaluate(on => setCoverNudity(on), !cover);
            await picture(answer, cover ? "romance_lena_1" : "lena_star_bench", false);
            await page.evaluate(on => setCoverNudity(on), cover);
            await picture(answer, cover ? "lena_star_bench" : "romance_lena_1", false);
          }
          else {
            assert.equal(await page.evaluate(() => state.scene), medical ? "intimacy_window" : "past_leak");
            assert.doesNotMatch(await page.locator("#scene-image").getAttribute("src") || "", /romance_lena_1/);
          }
        }
      }
      console.log(`PASS Lena ${engine} ${width}x${height}, 12 paths, ${[...sizes].join(", ")}`);
    } finally { await browser.close(); }
  }
} finally { server.close(); }
