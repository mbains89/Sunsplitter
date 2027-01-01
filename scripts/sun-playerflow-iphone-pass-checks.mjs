// SUN-IPHONE-PASS-01: what an iPhone showed that other browsers don't.
//   A. with "Reduce Motion" on, the ship's canvas is drawn again after a change and once a second after that (Safari leaves out a new canvas's first
//      frame, and loses it while the phone is locked), and not at every frame;
//   B. in a browser: the opening's pictures are asked for two ahead, one after the other, and the first scene's before the opening ends;
//   C. a screen with nothing else to ask for fetches the ship's own pictures, once.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const drawn = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  let drawn = 0;
  const gl = new Proxy({}, { get: (_, name) => name === "drawArrays" ? () => { drawn++; } : () => {} });
  const light = Object.assign(Object.create(MovingLight.prototype), { gl, image: { width: 2, height: 3 }, at: {}, now: {}, to: {}, canvas: { isConnected: true, clientWidth: 390, clientHeight: 600 } });
  const frames = (from, seconds) => { drawn = 0; for (let n = 0; n < seconds * 30; n++) light.draw(from + n / 30); return drawn; };
  light.load();
  return [MovingLight.still.matches, frames(10, 0.5), frames(11, 5), (light.set({ dark: 1 }), frames(20, 0.5))];
})())`));
assert.equal(drawn[0], true, "the check expects less motion");
assert.ok(drawn[1] >= 3 && drawn[3] >= 3, `a change is drawn ${drawn[1]} and ${drawn[3]} times`);
assert.ok(drawn[2] >= 4 && drawn[2] <= 10, `${drawn[2]} times in five still seconds`);

const playwright = await loadPlaywright();
let browserSays = "NOT_AVAILABLE (no browser)";
if (playwright) {
  const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, serviceWorkers: "block" })).newPage();
    const asked = []; // pictures in the order in which they were asked for
    page.on("request", request => { const name = /images\/(?:light\/)?([^/]+)\.(?:webp|jpg)$/.exec(request.url())?.[1]; if (name && !asked.includes(name)) asked.push(name); });
    const until = async (names, when) => {
      for (const end = Date.now() + 10_000; !names.every(name => asked.includes(name)); await page.waitForTimeout(50)) assert.ok(Date.now() < end, `${when}: ${names} not asked for, only ${asked}`);
    };
    await page.goto(home);
    const slides = await page.evaluate(() => introSlides().map(slide => slide.art.replace(/^images\/|\.jpg$/g, "")));
    await until(slides.slice(0, 2), "before Begin");
    await page.evaluate(() => { startGame(); advancePastCommanderCreate(); });
    assert.equal(await page.evaluate(() => currentCinematic?.kind), "intro");
    for (let n = 0; n < slides.length - 1; n++) {
      await until(slides.slice(n + 1, n + 3), `slide ${n + 1}`);
      await page.evaluate(() => { advanceCinematic(); });
    }
    await until(["medical_bay"], "the last slide");
    assert.equal(await page.evaluate(() => currentCinematic?.index), slides.length - 1, "the opening was over already");
    const order = slides.map(name => asked.indexOf(name));
    assert.deepEqual(order, [...order].sort((a, b) => a - b), "the opening's pictures come in another order");
    assert.ok(!asked.includes("ship_hull"), "the ship was asked for before the opening was over");
    const ship = await page.evaluate(() => {
      finishCinematic(); prefetchChoicePlates([]);
      return ["ship_hull", ...SHIP_DECKS.flat().filter(place => shipPlaceState(place) !== "none").map(place => shipPlacePicture(place).slice(7, -5))];
    });
    await until(ship, "a screen with nothing to ask for");
    assert.equal(await page.evaluate(() => warmShip() === warmShip()), true);
    browserSays = `${slides.length} opening pictures two ahead, the ship's ${new Set(ship).size} ahead of it`;
  } finally { await browser.close(); server.close(); }
}
console.log(`PASS sun-playerflow-iphone-pass: still ship drawn ${drawn[1]} times, then ${drawn[2]} in 5 s; ${browserSays}`);
