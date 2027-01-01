#!/usr/bin/env node
// SUN-LIVE-REPAIR-01: the two serious faults of the live version, on a phone, in a real browser.
// - From a screen of one run into another run's free time, by the Menu. The old screen stayed up with the new run under it, and its buttons gave their orders in the new run.
// - "Text: instant", turned on in the middle of a scene, puts all of its words on the screen. Only the buttons came.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-live-repair: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" }), page = await context.newPage(), errors = [];
  await context.route(/\.mp3$/, route => route.abort());
  page.on("pageerror", error => errors.push(error.message));
  await context.addInitScript(() => { for (const key of ["tone_ack", "tutorial_seen", "opening_seen"]) localStorage.setItem(`sunsplitter_${key}_v1`, "1"); });
  await page.goto(home);
  const into = await page.evaluate(() => {
    commanderWaits = () => false;
    const words = () => document.getElementById("story").textContent, order = () => makeChoice(gameplayChoiceButtons().find(btn => !btn.disabled).__ssChoice), read = () => { while (turnPages && turnAt < turnPages.length - 1) turnNext("pointer"); }, out = [];
    beginFreshCampaign({ persist: true, slot: 2 }); order(); showScene("crew_walk"); persistSave({ silent: true });
    const buttons = () => JSON.stringify(gameplayChoiceButtons().map(btn => btn.textContent)), free = buttons();
    beginFreshCampaign({ persist: true, slot: 1 }); order(); read();
    const one = { scene: state.scene, words: words() };
    for (const slot of [2, 1, 2]) {
      menuReturnToTitle(); loadSaveSlot(slot); read();
      out.push(slot === 1 ? state.scene === one.scene && words() && one.words.endsWith(words()) : state.scene === "crew_walk" && buttons() === free);
    }
    return out;
  }).catch(error => [error.message]);
  const shown = await page.evaluate(() => {
    resetRunState(); setTextPace("paced"); showScene("wake"); turnBegins(""); const pages = turnPages.length;
    openMenuSheet(); openMenuView("settings"); toggleTextPace(); closeBacklogView(); closeMenuSheet();
    const all = [...document.querySelectorAll("#story .scene-text > p")]; setTextPace("paced");
    return [pages > 1, all.length, all.filter(p => p.getClientRects().length).length];
  }).catch(error => [error.message]);
  console.log(JSON.stringify({ into, shown }));
  assert.deepEqual([into, errors], [[true, true, true], []], "a run that is loaded brings its own screen and its own buttons");
  assert.deepEqual(shown, [true, shown[1], shown[1]], "all of a scene is there once it's to be shown at once");
  console.log("PASS sun-playerflow-live-repair: a loaded run has its own buttons, and Text: instant shows the whole scene");
} finally { await browser.close(); server.close(); }
