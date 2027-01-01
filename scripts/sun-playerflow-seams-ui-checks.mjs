#!/usr/bin/env node
// SUN-BUG-HUNT-UI: a double tap counts only on what took the first tap. On a phone, in a real browser.
// - On a face in the ship it doesn't also press "Spend the night" in the room that comes up under the finger.
// - On the Menu's Close it doesn't also give the order behind it. Either one works again after a moment.
// - "Show costs", turned off or on in free time, leaves the other words on the buttons ("End free time").
// - "Text: instant", turned on in the middle of a scene, puts all of its words on the screen. Only the buttons came.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-seams-ui: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" })).newPage();
  await page.addInitScript(() => { for (const key of ["tone_ack", "tutorial_seen", "opening_seen"]) localStorage.setItem(`sunsplitter_${key}_v1`, "1"); });
  await page.goto(home);
  // A finger's two clicks, as the browser sends them, `gap` ms apart, each on whatever is on top there by then.
  const tapTwice = (setup, what, gap) => page.evaluate(async ([setup, what, gap]) => {
    const wait = ms => new Promise(done => setTimeout(done, ms));
    await wait(500); new Function(setup)(); await wait(450); revealSettledAt = runOpenedAt = -Infinity;
    const r = document.querySelector(what).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const tap = at => document.elementFromPoint(x, y).dispatchEvent(Object.defineProperty(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }), "timeStamp", { value: at })), first = performance.now();
    tap(first); await wait(0);
    const look = document.querySelector(".ship-look .choice-btn"); // put the order under the finger, wherever this phone has it
    if (look) { Object.assign(look.style, { position: "fixed", left: "0", top: "0", width: "100vw", height: "100vh", zIndex: 99 }); look.closest(".ship-look").style.transition = "none"; look.closest(".ship-words").style.cssText = "max-height:none;position:fixed;inset:0"; }
    tap(first + gap); await wait(50); // tapped then, however late a slow machine hears of it
    return state.scene;
  }, [setup, what, gap]);
  const free = `beginFreshCampaign({ persist: false }); cancelCinematic(); showScreen("game"); commanderSigning = null; Object.assign(state, { integrity: 60, cohesion: 60, supplies: 60 }); state.flags.first = "signed"; kill("rourke", "test"); showScene("intimacy_window", { skipOnEnter: true, resume: true }); while (sceneReveal) { revealSettledAt = 0; advanceSceneReveal("pointer"); }`;
  assert.equal(await tapTwice(free, ".ship-one.ship-has", 60), "intimacy_window", "a double tap on a face in the ship gives no order");
  assert.notEqual(await tapTwice(free, ".ship-one.ship-has", 500), "intimacy_window", "a second tap after a moment does");
  const close = `${free} openMenuSheet(); const r = document.getElementById("menu-body-close").getBoundingClientRect(), last = gameplayChoiceButtons().pop(); Object.assign(last.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });`;
  assert.equal(await tapTwice(close, "#menu-body-close", 60), "intimacy_window", "a double tap on the Menu's Close gives no order");
  assert.notEqual(await tapTwice(close, "#menu-body-close", 500), "intimacy_window", "a tap after a moment does");
  const ends = await page.evaluate(start => { new Function(start)(); const last = () => gameplayChoiceButtons().map(btn => btn.querySelector("b")?.textContent).join(); const was = last(); toggleShowCosts(); const off = last(); toggleShowCosts(); return [was, off, last()]; }, free);
  assert.ok(ends[0].endsWith("End free time") && ends[1] === ends[0] && ends[2] === ends[0], `the costs come and go, and nothing else: ${ends.join(" / ")}`);
  const words = await page.evaluate(() => {
    resetRunState(); setTextPace("paced"); showScene("wake"); turnBegins(""); const pages = turnPages.length;
    openMenuSheet(); openMenuView("settings"); toggleTextPace(); closeBacklogView(); closeMenuSheet();
    const all = [...document.querySelectorAll("#story .scene-text > p")]; setTextPace("paced");
    return [pages > 1, all.length, all.filter(p => p.getClientRects().length).length];
  });
  assert.deepEqual(words, [true, words[1], words[1]], "all of a scene is there once it's to be shown at once");
  console.log("PASS sun-playerflow-seams-ui: a double tap counts on what took the first, and Text: instant shows the whole scene");
} finally { await browser.close(); server.close(); }
