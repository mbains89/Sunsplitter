#!/usr/bin/env node
// SUN-GEMINI-FULL-06, in a real browser at phone size. Checks that:
//   A. turned on its side and upright again, the pages are back at the piece that was being read, and the buttons wait for the rest;
//   B. Read back under a picture leaves nothing that a later change of size can trip over;
//   C. a change of letter size cuts what hasn't been read yet, and keeps an answer to a question, with its order, where it is;
//   D. the hold pad answers to one finger, and never lets go behind the menu, a panel or the title;
//   E. the card about the numbers waits for the menu, and never comes up in another run;
//   F. somebody's page gives the focus back to what opened it, and Escape opens no board; no order while an answer is unread;
//   H. somebody's page stays clear of the camera in the phone's edge;
//   I. however much there is to say in free time, three lines of it stand under the ship; and with the whole text open, a tap on a door is seen to open it (SUN-ALIVE-SHIP-01);
//   G. a tap on a picture is forgotten when the next tap is elsewhere; the note after hours away is no map.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-gemini-phone: requires the browser job"); process.exit(0); }
const { server, home } = await serveGame();
const browser = await playwright.chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  const faults = [];
  page.on("pageerror", error => faults.push(error.message));
  await page.goto(home);
  await page.waitForFunction(() => typeof scenes === "object" && document.readyState === "complete");
  const open = (scene, set = "") => page.evaluate(([scene, set]) => {
    localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_v1", "1");
    setSound("off"); setTextPace("paced"); resetRunState(); kill("rourke", "test"); (0, eval)(set);
    showScreen("game"); showScene(scene);
  }, [scene, set]);
  const size = (width, height) => page.setViewportSize({ width, height }).then(() => page.waitForTimeout(120));
  const at = () => page.evaluate(() => ({ pages: turnPages && turnPages.length, turnAt, last: !!turnPages?.[turnAt]?.last, pending: document.getElementById("choices").classList.contains("reveal-pending"),
    words: [...document.querySelectorAll("#story .scene-text > p:not(.turn-past):not(.turn-ahead):not(.reveal-hidden)")].map(p => p.textContent.slice(0, 40)).join("|"), app: document.getElementById("app").className }));

  // A
  await open("vault_reveal");
  await page.evaluate(() => { turnNext("pointer"); if (!turnPages[turnAt].els.length) turnNext("pointer"); });
  const before = await at();
  assert.ok(before.pages > 2 && before.pending && before.words, "A: set up " + JSON.stringify(before));
  await size(664, 390); await size(390, 664);
  const after = await at();
  assert.ok(after.pages > 1 && after.pending && !after.last, "A: back upright " + JSON.stringify(after));
  assert.equal(after.words.split("|")[0], before.words.split("|")[0], "A: the same piece");
  await page.evaluate(() => { while (turnNext("pointer")); }); await size(664, 390); await size(390, 664);
  const done = await at(); assert.ok(done.last && !done.pending, "A: buttons that were up stay up " + JSON.stringify(done));

  // B
  await page.evaluate(() => document.getElementById("scene-image-wrap").classList.remove("visible"));
  await page.evaluate(() => { turnBegins(null); while (turnNext("pointer")); turnReadBack(); turnReadBack(); });
  await size(390, 560); await size(390, 664);
  assert.deepEqual(faults, [], "B");

  // C
  await open("vault_reveal");
  const cut = await page.evaluate(() => { turnNext("pointer");
    const last = turnText().lastElementChild, first = turnText().children.length; last.textContent = "One more sentence that goes on for a good long while here. ".repeat(14).trim();
    turnAgain(); return { hidden: last.classList.contains("turn-ahead"), more: turnText().children.length - first }; });
  assert.ok(cut.more > 0, "C: what's still to come is cut too " + JSON.stringify(cut));
  await open("vault_reveal");
  const asked = await page.evaluate(() => { while (turnNext("pointer")); const ask = document.querySelector("#asks button"); if (!ask) return "no question";
    document.getElementById("app").classList.add("turn-asks"); ask.click(); const words = () => turnPages[turnAt].els.map(el => el.textContent).join(); const was = words(); turnAgain();
    return { same: words() === was, asks: document.getElementById("app").classList.contains("turn-asks"), pending: document.getElementById("choices").classList.contains("reveal-pending") }; });
  assert.deepEqual(asked, { same: true, asks: true, pending: false }, "C: an answer");

  // D
  const pad = await page.evaluate(async () => {
    const id = Object.keys(HOLDS)[0], out = {}; setTextPace("instant"); showScene(id); out.scene = state.scene === id;
    const el = document.getElementById("hold-pad"), send = (type, pointerId) => el.dispatchEvent(new PointerEvent(type, { pointerId, clientX: 50, clientY: 50, bubbles: true }));
    revealSettledAt = 0; el.setPointerCapture = () => {}; send("pointerdown", 7); out.down = holdNow.down; send("pointerup", 8); out.second = holdNow.down; send("pointerup", 7); out.up = !holdNow.down;
    openMenuSheet(); holdAnswer("letGo"); out.waits = state.scene === id && !!holdNow && !holdNow.down; closeMenuSheet();
    holdAnswer("letGo"); out.goes = state.scene !== id || !holdNow; return out;
  });
  assert.deepEqual(pad, { scene: true, down: true, second: true, up: true, waits: true, goes: true }, "D");

  // E
  const card = await page.evaluate(() => { setTextPace("paced"); state.scene = "dying"; showScene("dying"); while (turnPages && !turnPages[turnAt].last) turnNext("pointer"); tutorialAfterFirstOrder = true;
    openMenuSheet(); showTutorialAtNumbers(); const under = isTutorialOpen(); closeMenuSheet(); showTutorialAtNumbers(); const then = isTutorialOpen();
    showScreen("title"); const kept = isTutorialOpen(); return { under, then, kept }; });
  assert.deepEqual(card, { under: false, then: true, kept: false }, "E");

  // I. Up to four lines under the ship, whole sentences (SUN-SHIP-POLISH-01).
  await open("crew_walk");
  const under = await page.evaluate(() => { while (turnNext("pointer")); const text = turnText();
    for (let i = 0; i < 4; i++) { const p = document.createElement("p"); p.textContent = "One more sentence that goes on for a good long while here. ".repeat(3).trim(); text.append(p); }
    const tall = () => text.offsetHeight, out = [tall()]; text.click(); out.push(tall()); text.click(); out.push(tall()); return out; });
  assert.ok(under[0] < 100 && under[1] > 200 && under[2] === under[0], "I: the words under the ship " + under);
  await open("rooms_plan", "state.flags.orders = 'big'; state.flags.rooms_draw = 'surgery-baths-kitchen-cinema-suits'");
  await page.evaluate(() => { document.getElementById("reveal-all").click(); document.getElementById("main").scrollTop = 0; document.querySelector(".ship-door").click(); });
  await page.waitForTimeout(600);
  const opened = await page.evaluate(() => { const at = document.querySelector(".ship-open").getBoundingClientRect(), main = document.getElementById("main").getBoundingClientRect(); return at.top >= main.top && at.bottom <= main.bottom; });
  assert.ok(opened, "I: \"Open it\" is in sight");

  // F
  await open("crew_walk", "state.flags.priority = 'living'");
  const sheet = await page.evaluate(() => { while (turnNext("pointer")); const face = document.querySelector("#free-time .ship-one"), out = { face: !!face }, who = Object.keys(crew).find(key => freeTimeButtons(key).length);
    face.focus(); paintCrewPanel(who); openCrewSheet(who); out.orders = document.querySelectorAll("#crew-sheet-now .choice-btn").length > 0;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); out.back = document.activeElement === face; out.board = crewPanelIsOpen(document.getElementById("crew-panel"));
    document.getElementById("choices").classList.add("reveal-pending"); openCrewSheet(who); out.unread = document.querySelectorAll("#crew-sheet-now .choice-btn").length; closeCrewSheet(); return out; });
  assert.deepEqual(sheet, { face: true, orders: true, back: true, board: false, unread: 0 }, "F");

  await open("vault_reveal");
  const kept = await page.evaluate(() => { toggleCrewPanel(); document.querySelector('#crew-panel [data-crew="lena"]').click(); const out = { sheet: document.getElementById("crew-sheet").classList.contains("visible") };
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    return { ...out, shut: !document.getElementById("crew-sheet").classList.contains("visible"), board: crewPanelIsOpen(document.getElementById("crew-panel")) }; });
  assert.deepEqual(kept, { sheet: true, shut: true, board: true }, "F: Escape over an open board");

  // H
  await open("vault_reveal");
  const clear = await page.evaluate(() => {
    const out = {};
    document.documentElement.style.setProperty("--safe-top", "59px"); openCrewSheet("lena"); out.button = document.querySelector("#crew-sheet-top button").getBoundingClientRect().top >= 59; closeCrewSheet(); document.documentElement.style.removeProperty("--safe-top"); return out; });
  assert.deepEqual(clear, { button: true }, "H");

  // G
  await open("vault_reveal");
  const tap = await page.evaluate(async () => { const wait = () => new Promise(done => setTimeout(done, PLATE_TAP_MS + 80)), out = {};
    document.getElementById("scene-image-wrap").click(); document.getElementById("btn-crew").click(); await wait(); out.over = !document.getElementById("plate-viewer").classList.contains("hidden"); document.getElementById("btn-crew").click();
    document.getElementById("story").insertAdjacentHTML("afterbegin", '<aside id="where-you-were">note</aside>'); out.map = turnAllMaps().length; out.on = turnOver(); turnNext("pointer"); out.note = !!document.getElementById("where-you-were"); return out; });
  assert.deepEqual(tap, { over: false, map: 0, on: true, note: false }, "G");
  assert.deepEqual(faults, []);
  console.log("PASS sun-playerflow-gemini-phone");
} finally { await browser.close(); server.close(); }
