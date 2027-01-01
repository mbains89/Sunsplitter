#!/usr/bin/env node
// Code audit 2027-01-01, the screens and their buttons. Drives the real page in Chromium:
// - on a computer, Space and Enter don't end free time while somebody still has something for you, and still press a button that is alone;
//   the number that a button there is announced with is its key;
// - a double tap on an order leaves the first page of its answer up, and a tap half a second later reads on;
// - a long paragraph that a small phone cuts in pieces is dimmed when it's met again, like the short ones;
// - after a load, the top bar has the number of people aboard in the run that was loaded.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const NAME = "sun-playerflow-audit-turn", playwright = await loadPlaywright();
let browser = null;
try { browser = playwright && await playwright.chromium.launch(); } catch { /* no browser here */ }
if (!browser) { console.log(`NOT_AVAILABLE ${NAME}: chromium is needed for all of it`); process.exit(0); }
const { server, home } = await serveGame();
const open = async options => {
  const page = await (await browser.newContext(options)).newPage();
  await page.goto(home);
  await page.evaluate(() => { cancelCinematic(); beginFreshCampaign({ persist: false }); cancelCinematic(); showScreen("game"); });
  return page;
};
try {
  const desk = await open({ viewport: { width: 1280, height: 800 } });
  const free = keep => desk.evaluate(keep => {
    showScene("act3_spine_next", { skipOnEnter: true });
    const all = gameplayChoiceButtons(), people = all.filter(btn => btn.classList.contains("on-a-page")), rest = all.filter(btn => !people.includes(btn));
    people.forEach((btn, at) => { btn.disabled = at >= keep; });
    rest.forEach((btn, at) => { btn.disabled = at < rest.length - 1; });
    document.activeElement?.blur?.();
    return people.length;
  }, keep);
  assert.ok(await free(1) > 0, "somebody has something for you at act3_spine_next");
  const numbers = await desk.evaluate(() => gameplayChoiceButtons().filter(btn => !btn.classList.contains("on-a-page")).map(btn => parseInt(btn.getAttribute("aria-keyshortcuts"), 10)));
  assert.deepEqual(numbers, numbers.map((_, at) => at + 1), "the number that is read out is the key that presses the button");
  for (const key of ["Space", "Enter"]) {
    await desk.keyboard.press(key);
    assert.equal(await desk.evaluate(() => state.scene), "act3_spine_next", `${key} ended free time with a visit still open`);
  }
  await free(0);
  await desk.keyboard.press("Space");
  assert.notEqual(await desk.evaluate(() => state.scene), "act3_spine_next", "Space presses the only thing that is left to do");

  const phone = await open({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  // A screen with an order whose answer has pages: its buttons are up, and nothing else waits.
  const order = async () => {
    const at = await phone.evaluate(() => {
      tutorialAfterFirstOrder = false;
      for (let n = 0; n < 40; n++) {
        while (sceneReveal) advanceSceneReveal("pointer");
        const all = gameplayChoiceButtons().filter(btn => !btn.disabled), one = all.find(btn => btn.__ssChoice.reply);
        if (one && !freeTimeOn() && !openModalDialogElement()) { one.scrollIntoView({ block: "center" }); const r = one.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
        makeChoice((one || all[0]).__ssChoice); cancelCinematic();
      }
      return null;
    });
    assert.ok(at, "an order with an answer");
    await phone.waitForTimeout(500);
    return at;
  };
  const shown = () => phone.evaluate(() => [turnAt, turnPages?.length]);
  const { x, y } = await order();
  // Both taps in one go, and a phone that is slow to draw: how busy this computer is makes no difference.
  const [given, page, pages] = await phone.evaluate(({ x, y }) => {
    const draw = makeChoice, before = state.scene, tap = el => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
    makeChoice = c => { draw(c); for (const from = Date.now(); Date.now() - from < 450;); };
    tap(document.elementFromPoint(x, y));
    makeChoice = draw;
    tap(document.querySelector("#story p:not(.turn-past):not(.turn-ahead)"));
    return [state.scene !== before, turnAt, turnPages?.length];
  }, { x, y });
  assert.ok(given, "the order was given");
  assert.ok(pages > 1, "the answer has pages");
  assert.equal(page, 0, "a double tap passed over the first page of the answer");
  await phone.waitForTimeout(450);
  await phone.evaluate(() => document.querySelector("#story p:not(.turn-past):not(.turn-ahead)").click());
  assert.ok((await shown())[0] > 0, "a tap after that reads on");

  const small = await open({ viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true });
  const bright = await small.evaluate(() => {
    const memory = shipMemoryRead, again = { skipOnEnter: true, firstView: true }, out = { cut: 0, bright: [], early: [] };
    shipMemoryRead = () => ({ ...memory(), runs: 1 });
    for (const id of ["crisis", "transmission", "vault_reveal"]) {
      showScene(id, again);
      const pieces = sceneRevealBlocks().filter(p => p.__whole);
      out.cut += pieces.length;
      if (pieces.some(p => hasReadBefore(p.__whole))) out.early.push(id);
      for (let n = 0; sceneReveal && n < 60; n++) advanceSceneReveal("pointer");
      showScene(id, again);
      if (sceneRevealBlocks().some(p => !p.classList.contains("read-before"))) out.bright.push(id);
    }
    return out;
  });
  assert.ok(bright.cut > 0, "a long paragraph is cut in pieces on a small phone");
  assert.deepEqual(bright.early, [], "a paragraph counts as read before it has been");
  assert.deepEqual(bright.bright, [], "screens with a paragraph that was read and isn't dimmed");

  const bar = await phone.evaluate(() => {
    const other = snapshotState();
    turnLost = 99; // somebody died of the last order of this run, and its words weren't read
    applySnapshot(other);
    const load = turnLost;
    turnLost = 99;
    resetRunState();
    return [load, turnLost];
  });
  assert.deepEqual(bar, [0, 0], "another run's number of people aboard waits for the top bar");
} finally { await browser.close(); server.close(); }
console.log(`PASS ${NAME}: Space leaves free time alone while somebody waits, a double tap keeps the answer up, long paragraphs are known again, and a load has its own number aboard`);
