// SUN-ANSWER-AGAIN-01 (L-124): a phone can drop the page while the answer to an order is read. In a real browser at phone size, orders are given by
// script, and the page is opened again:
//   A. on the answer: the same words, the same numbers and names beside them, the picture that the order was given under, and the run as it was;
//   B. once it has been read on from: the screen opens without it, as it always did;
//      After some hours, the first tap only puts "Where you left off" away;
//   C. a damaged answer, or another screen's, is left out; "Cover nudity" switched on since leaves out its picture; the save holds nothing of it.
import assert from "node:assert/strict";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const playwright = await loadPlaywright();
if (!playwright) { console.log("NOT_AVAILABLE sun-playerflow-answer-again (no browser)"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
let again = 0, gone = 0, stills = 0;
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  await context.route(/\.mp3$/, route => route.abort());
  const page = await context.newPage(), errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.addInitScript(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); let a = 11; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
  // What the reader has in front of them, and what the run is.
  const seen = () => page.evaluate(() => ({
    answer: !!answerUnread(), replies: [...document.querySelectorAll("#story .choice-reply")].map(p => p.textContent), box: document.getElementById("choice-made")?.textContent || "",
    here: turnPages[turnAt].els.map(el => el.textContent), still: document.getElementById("turn-still")?.__ssManagedSource || "", crew: document.getElementById("stat-survivors").textContent,
    scene: state.scene, run: JSON.stringify({ ...snapshotState(), savedAt: 0 }), buttons: gameplayChoiceButtons().map(btn => btn.textContent)
  }));
  const reopen = async () => { await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForFunction(() => typeof resumeGame === "function" && typeof turnBegins === "function" && document.readyState !== "loading"); await page.evaluate(async () => { await Promise.all([...document.fonts].map(font => font.load())); resumeGame(); }); return seen(); };
  const pictured = () => page.waitForFunction(() => [...document.querySelectorAll("#turn-still, #scene-image")].every(img => img.complete));
  // One more order; `read` taps past the whole answer. False when the run is over.
  const order = () => page.evaluate(() => {
    cancelCinematic(); document.getElementById("where-you-were")?.remove();
    while (turnPages && turnAt < turnPages.length - 1) turnNext("pointer");
    const open = gameplayChoiceButtons().filter(btn => !btn.disabled);
    if (!open.length || state.scene === "ending_check") return false;
    makeChoice(open[Math.floor(Math.random() * open.length)].__ssChoice);
    return state.scene !== "ending_check";
  });
  await page.goto(home);
  await page.evaluate(async () => { await Promise.all([...document.fonts].map(font => font.load())); commanderWaits = () => false; beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); showScreen("game"); showScene("wake"); });
  for (let n = 0; n < 60 && again < 14 && await order(); n++) {
    await pictured(); // the next order is given under it
    const was = await seen();
    if (!was.answer || n % 2) continue;
    const is = await reopen();
    for (const key of ["scene", "run", "buttons", "replies", "box", "crew"]) assert.deepEqual(is[key], was[key], `${was.scene}: ${key} after opening again`);
    assert.equal(is.here[0], was.here[0], `${was.scene}: it opens on another page`);
    assert.ok(is.answer, `${was.scene}: kept until it's read`);
    if (was.still) { assert.equal(is.still, was.still, `${was.scene}: the picture under the answer`); stills++; }
    again++;
    if (again % 3) continue;
    await page.evaluate(() => { while (answerUnread() && turnNext("pointer")); });
    if ((await seen()).answer) continue; // the answer stands with the buttons
    const later = await reopen();
    assert.deepEqual([later.answer, later.replies, later.box, later.still], [false, [], "", ""], `${was.scene}: shown again after it was read`);
    assert.deepEqual([later.scene, later.run, later.buttons], [was.scene, was.run, was.buttons]);
    gone++;
  }
  assert.ok(again >= 10 && gone >= 2 && stills >= 3, `too few to tell: ${again} again, ${gone} read, ${stills} pictures`);

  // After some hours "Where you left off" stands over the answer: the first tap puts that away, and doesn't pass over what is under it.
  do assert.ok(await order(), "no answer to come back to"); while (!(await seen()).replies.length);
  const before = await seen();
  await page.evaluate(() => {
    for (const key of [SAVE_KEY, backlogKey(1)]) { const kept = JSON.parse(localStorage.getItem(key)); kept.savedAt -= 5 * 3600e3; localStorage.setItem(key, JSON.stringify(kept)); }
    persistSave = () => true;
  });
  await reopen();
  const tapped = await page.evaluate(() => { const up = !!document.getElementById("where-you-were"); turnNext("pointer"); return [up, !!document.getElementById("where-you-were"), turnAt]; });
  assert.deepEqual(tapped, [true, false, 0], "the tap that puts the card away passes over the answer");
  assert.equal((await seen()).here[0], before.here[0]);

  while (!(await seen()).replies.length) assert.ok(await order(), "no answer to try the rest on");
  const wrong = await page.evaluate(() => {
    persistSave({ silent: true });
    const whole = JSON.parse(localStorage.getItem(backlogKey(1))).answer, bad = [], is = (label, change, want) => { const kept = structuredClone(whole); change(kept); if (!!answerFrom(kept) !== want) bad.push(label); };
    is("whole", () => {}, true); is("another screen", a => { a.s = "wake"; }, false); is("no numbers", a => { delete a.before; }, false); is("a word for a number", a => { a.ordered.integrity = "x"; }, false);
    is("nobody's feelings", a => { a.felt = {}; }, false); is("an unknown feeling", a => { a.felt.mira.is = "<b>"; }, false); is("no order", a => { a.chosen = null; }, false);
    if (answerFrom(null) || answerFrom({ ...whole, still: "https://x.test/a.jpg" })?.still) bad.push("a picture from elsewhere");
    const nude = { ...whole, still: "images/shower_mira.jpg" };
    if (!answerFrom(nude)?.still) bad.push("its picture");
    coverNudityInPictures = () => true;
    if (answerFrom(nude)?.still !== null) bad.push("a covered picture");
    if (/"answer"|"chosen"/.test(localStorage.getItem(SAVE_KEY))) bad.push("it's in the save");
    return bad;
  });
  assert.deepEqual(wrong, []);
  assert.deepEqual(errors, []);
} finally { await browser.close(); server.close(); }
console.log(`PASS sun-playerflow-answer-again: ${again} answers shown again (${stills} on their picture), ${gone} not after they were read`);
