// SUN-SCREENS-01: every screen, looked at by eye in whole runs, and kept so.
// A, headless: a picture named after somebody has a row in PICTURE_FACES, and every row has its picture.
// B, in a real browser at phone size, one whole run at a script's speed: the words and the buttons keep off the faces, and the way out of
//    free time is in sight. Then the four posts with everybody aboard, Sela's card, and the name of an ending.
// C, on a laptop: the picture is tall, and stays so when the words are scrolled.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const source = readFileSync(resolve(ROOT, "src/picture-faces.js"), "utf8"), rows = Function(`${source}; return PICTURE_FACES;`)();
const words = readdirSync(resolve(ROOT, "src")).filter(name => name !== "picture-faces.js").map(name => readFileSync(resolve(ROOT, "src", name), "utf8")).join("\n");
const NOBODY = ["sela_card"]; // named after somebody who isn't in it
for (const [name, [top, bottom]] of Object.entries(rows)) {
  assert.ok(existsSync(resolve(ROOT, `images/${name}.jpg`)), `PICTURE_FACES has a row for ${name}, and there is no such picture`);
  assert.ok(top >= 0 && top < bottom && bottom <= 100, `${name}: [${top}, ${bottom}]`);
}
const named = readdirSync(resolve(ROOT, "images")).filter(name => /\.jpg$/.test(name)).map(name => name.slice(0, -4)).filter(name => /lena|elias|mira|tomas|amara|jiro|sela|vess/.test(name) && new RegExp(`\\b${name}\\b`).test(words));
assert.ok(named.length > 60, "the pictures of the crew were not found");
assert.deepEqual(named.filter(name => !rows[name] && !NOBODY.includes(name)), [], "pictures of the crew without a row in src/picture-faces.js (where the faces are)");

const START = `localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1");`;
// Everybody aboard, and a screen's last page.
const AT = `(id => { cancelCinematic(); resetRunState(); kill("rourke", "died with company"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); state.flags.orders = "big";
  commanderWaits = () => false; showScreen("game"); showScene(id, { resume: true }); for (let n = 0; n < 40 && turnPages && turnAt < turnPages.length - 1; n++) turnNext("pointer"); return state.scene; })`;

async function wholeRun(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(START + `{ let a = 303; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }`);
  await page.goto(home, { waitUntil: "load" });
  const found = await page.evaluate(async () => {
    const wait = ms => new Promise(done => setTimeout(done, ms)), $ = id => document.getElementById(id), on = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    const r = { faces: 0, covered: [], free: 0, hidden: [], end: false };
    commanderWaits = () => false; beginFreshCampaign({ persist: false }); cancelCinematic(); $("title-screen").classList.add("hidden"); showScreen("game"); showScene("wake");
    for (let n = 0; n < 4000; n++) {
      if (n % 40 === 0) await wait(4);
      if (state.scene === "ending_check") { r.end = true; break; }
      const main = $("main").getBoundingClientRect(), last = !turnPages || turnAt >= turnPages.length - 1;
      if (last && freeTimeOn()) {
        r.free++;
        const out = gameplayChoiceButtons().filter(btn => on(btn)).pop();
        if (out && out.getBoundingClientRect().bottom > main.bottom + 1) r.hidden.push(state.scene);
      } else if (last && turnIsOver()) {
        const at = turnFacesAt();
        if (at) {
          r.faces++;
          const top = $("scene-image-wrap").getBoundingClientRect().top + parseFloat(getComputedStyle($("scene-image-wrap")).getPropertyValue("--turn-up") || 0), stands = [...document.querySelectorAll("#story .scene-text > :not(.turn-past, .turn-ahead), #hold-it, #posts-board, #choices > *")].filter(on).map(el => el.getBoundingClientRect().top).filter(y => y > main.top - 400);
          // how much of the height of the faces the first thing on the picture stands on
          const over = (top + at.bottom - Math.min(...stands)) / (at.bottom - at.top);
          if (over > 0.34) r.covered.push(state.scene + " " + over.toFixed(2));
        }
      }
      if (!last) { turnNext("pointer"); continue; }
      if (!turnPages && sceneReveal) { finishSceneReveal("pointer"); continue; }
      revealSettledAt = 0;
      const open = gameplayChoiceButtons().filter(btn => !btn.disabled && btn.getAttribute("aria-disabled") !== "true");
      if (!open.length) { await wait(10); continue; }
      activateGameplayChoice(open[Math.floor(Math.random() * open.length)]);
    }
    return r;
  });
  assert.deepEqual(errors, []);
  assert.ok(found.end, "the run did not end");
  assert.ok(found.faces > 20 && found.free > 3, `too little was seen: ${JSON.stringify(found)}`);
  assert.ok(found.covered.length <= 1, `words or buttons on a face: ${found.covered.join(", ")}`);
  assert.deepEqual(found.hidden, [], "the way out of free time is under the edge");

  // The posts, with all eight.
  assert.equal(await page.evaluate(`${AT}("posts")`), "posts");
  assert.ok(await page.evaluate(() => Math.max(...[...document.querySelectorAll("#posts-names button, #choices > button")].map(b => b.getBoundingClientRect().bottom)) <= document.getElementById("main").getBoundingClientRect().bottom + 1), "a name or the order is under the edge at the four posts");

  // Sela's card: it opens as a page, and is put away.
  await page.evaluate(`${AT}("list_words")`);
  await page.locator("#turn-ask").tap();
  await page.evaluate(() => { if (!document.getElementById("app").classList.contains("turn-card")) document.querySelector("#asks [data-card]").click(); });
  const card = () => page.evaluate(() => [document.querySelector("#story .blessing").getClientRects().length > 0, document.querySelector("#story .scene-text").getClientRects().length > 0, document.getElementById("turn-ask").textContent]);
  assert.deepEqual(await card(), [true, false, "Put it away"], "her card is not a page of its own");
  await page.waitForTimeout(150); // a scroll that comes late must not take the button away
  assert.ok(await page.locator("#turn-ask").isVisible(), "her card can't be put away");
  await page.locator("#turn-ask").tap();
  assert.deepEqual((await card()).slice(0, 2), [false, true], "her card stays");

  // The name of an ending.
  await page.evaluate(() => { showScene("ending_check"); while (currentCinematic && currentCinematic.index < currentCinematic.frames.length - 1) advanceCinematic(); });
  assert.ok(await page.evaluate(() => { const name = document.getElementById("cinematic-heading"); return name.textContent.length > 3 && parseFloat(getComputedStyle(name).fontSize) >= 24; }), "the ending's name is not large on its last page");
  await page.context().close();
}

async function laptop(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" })).newPage();
  await page.addInitScript(START);
  await page.goto(home, { waitUntil: "load" });
  const tall = () => page.evaluate(() => document.getElementById("scene-image-wrap").getBoundingClientRect().height);
  await page.evaluate(() => { commanderWaits = () => false; beginFreshCampaign({ persist: false }); cancelCinematic(); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("vault_reveal", { resume: true }); });
  await page.waitForTimeout(100);
  const before = await tall();
  assert.ok(before > 600, `the picture is only ${before}px tall on a laptop`);
  await page.evaluate(() => { const main = document.getElementById("main"); document.getElementById("story").style.minHeight = "2000px"; main.scrollTop = 900; });
  await page.waitForTimeout(200);
  assert.equal(await tall(), before, "the picture shrinks when the words are scrolled");
  await page.context().close();
}

const playwright = await loadPlaywright();
if (!playwright) console.log("NOT_AVAILABLE sun-playerflow-screens: the browser half needs Playwright");
else {
  const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
  try { await Promise.all([wholeRun(browser, home), laptop(browser, home)]); } finally { await browser.close(); server.close(); }
}
console.log("PASS sun-playerflow-screens");
