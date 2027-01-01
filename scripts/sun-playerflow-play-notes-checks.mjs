#!/usr/bin/env node
// SUN-PLAY-NOTES-01. Notes written while playing (src/play-notes.js), in Chromium at phone size:
//   1. nobody sees the button who hasn't switched it on, and the live copy is built without it;
//   2. a note is written, with digits and Enter in it, and the game is exactly where it was, in the run and on the page;
//   3. it keeps the scene, the words on screen, the picture, the choices, the last order and the numbers;
//   4. the button never stands on something to press, on any of the screens it's on;
//   5. a note that was being written when the page was dropped is still there, with its own moment;
//   6. the copied text holds the run as it stood, and it opens at the same scene;
//   7. notes stay (SUN-PLAY-NOTES-02): through a new run, a loaded and an imported save, "Forget this ship", a full browser, another tab that was
//      opened before they were written, and the loss of either of the two copies. A deleted one can be brought back, and when nothing can be kept,
//      it says so.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const source = await readFile(join(ROOT, "src/play-notes.js"), "utf8");
assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket/, "the notes must not send anything");
assert.doesNotMatch(await readFile(join(ROOT, "index.html"), "utf8"), /name="play-notes"/, "the notes are switched on for everybody");

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) { console.log("PASS sun-playerflow-play-notes (static half); browser half NOT_AVAILABLE, no browser here"); process.exit(0); }

const { server, home } = await serveGame();
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("dialog", d => d.accept());
  await page.addInitScript(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); });
  await page.goto(home);
  assert.deepEqual(await page.evaluate(() => [!!document.getElementById("play-notes"), localStorage.getItem("sunsplitter_play_notes_v1")]), [false, null], "a player who didn't ask for it has the notes button");

  await page.goto(`${home}#notes`);
  await page.reload();
  const button = page.locator("#play-notes-button"), words = page.locator("#play-notes-words");
  await button.waitFor();
  await page.evaluate(() => { resetRunState(); showScreen("game"); showScene("wake"); makeChoice(scenes.wake.choices[1]); });
  await page.waitForTimeout(500);
  while (await page.evaluate(() => turnPages[turnAt].picture || !turnPages[turnAt].els.some(el => el.tagName === "P"))) { await page.locator("#reveal-next").tap(); await page.waitForTimeout(450); }
  const now = () => page.evaluate(() => JSON.stringify([state, runBacklog, turnAt, document.getElementById("main").scrollTop, document.getElementById("story").innerHTML, document.getElementById("app").inert]));
  const before = await now(), scene = await page.evaluate(() => state.scene);
  await button.tap();
  assert.equal(await page.evaluate(() => document.activeElement.id), "play-notes-words", "a phone's keyboard would stay down");
  assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).fontSize) >= 16 && document.getElementById("play-notes-save").getBoundingClientRect().bottom < 300), "an iPhone would zoom in, or its keyboard would cover Save");
  await page.keyboard.type("1 2");
  await page.keyboard.press("Enter");
  await page.keyboard.type("3 <b>who</b>");
  await page.locator("#play-notes-save").tap();
  assert.equal(await now(), before, "writing a note moved the game");
  const note = await page.evaluate(() => playNotes.notes[0]);
  assert.equal(note.words, "1 2\n3 <b>who</b>");
  const { moment } = note;
  assert.equal(moment.scene, scene);
  assert.ok(moment.lines.length && moment.choices.length && moment.pictures.length === 1 && /\.(jpg|webp)$/.test(moment.pictures[0]), JSON.stringify(moment));
  assert.deepEqual([moment.order.on, moment.order.chose, moment.numbers.hull, moment.run.screens], ["wake", ...(await page.evaluate(() => [runBacklog.entries[0].c, state.integrity, 2]))]);
  await page.waitForTimeout(450);

  // Where it stands, on the other screens and over the dialogs.
  for (const [name, open] of [["menu", "openMenuSheet()"], ["settings", "openSettingsView()"], ["report", "closeMenuSheet(); openReport()"], ["crew", "closeReport(); document.getElementById('btn-crew').click()"], ["a crew page", "openCrewSheet('lena')"],
    ["opening", "closeCrewSheet(); showCinematic('intro')"], ["ending", "showScreen('ending')"], ["what remains", "showWhatRemains()"], ["title", "showTitleScreen()"]]) {
    await page.evaluate(open);
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => {
      const r = document.getElementById("play-notes-button").getBoundingClientRect();
      return [[6, 6], [r.width - 6, 6], [r.width / 2, r.height / 2], [6, r.height - 6], [r.width - 6, r.height - 6]].map(([x, y]) => document.elementsFromPoint(r.left + x, r.top + y).find(el => !el.closest("#play-notes"))?.closest("button, a, input, textarea")?.id).filter(Boolean).join();
    }), "", `on ${name} the button stands on something to press`);
    await button.tap();
    await page.keyboard.type(`on ${name} 1`);
    await page.locator("#play-notes-save").tap();
    await page.waitForTimeout(450);
  }
  assert.equal(await page.evaluate(() => playNotes.notes.length), 10);

  // Dropped in the middle of one.
  await button.tap();
  await words.fill("half a note");
  await page.reload();
  await button.tap();
  assert.equal(await words.inputValue(), "half a note");
  await page.locator("#play-notes-cancel").tap();
  assert.deepEqual(await page.evaluate(() => [playNotes.draft, playNotes.notes.length, document.getElementById("app").inert]), [null, 10, false]);
  await page.waitForTimeout(450);

  // The list: edit, delete, copy.
  await button.tap();
  await page.locator("#play-notes-all").tap();
  await page.locator("[data-delete]").nth(9).tap();
  await page.locator("[data-edit]").nth(1).tap();
  await words.fill("edited");
  await page.locator("#play-notes-save").tap();
  assert.deepEqual(await page.evaluate(() => [playNotesHere().length, playNotesHere()[1].words, document.querySelectorAll("#play-notes-rows li b").length]), [9, "edited", 0]);
  await page.locator("#play-notes-copy:enabled").tap();
  await page.locator("#play-notes-status", { hasText: "Copied." }).waitFor();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(text.startsWith("SUNSPLITTER PLAYTEST NOTES (9)\n\n## 1. 1 2\n3 <b>who</b>\n") && text.includes(`scene ${scene}`) && text.length < 12_000, `${text.length} characters`);
  const saves = JSON.parse(inflateRawSync(Buffer.from(text.match(/for Claude\]\n(\S+)\n\[end\]/)[1], "base64")).toString("utf8"));
  assert.deepEqual(await page.evaluate(save => [importSaveText(JSON.stringify(save), 2) !== false, loadSaveSlot(2) !== false, state.scene], saves[0][1]), [true, true, scene], "the run in a note doesn't open where it was");

  // 7. What could take them away.
  const count = (where = page) => where.evaluate(() => [playNotesHere().length, document.getElementById("play-notes-count").textContent]);
  const stored = (where = page) => where.evaluate(async () => { await playNotesSure; return [JSON.parse(localStorage.getItem(PLAY_NOTES_KEY) || "{}").notes?.filter(n => !n.gone).length, (await playNotesSecond(false)).notes.filter(n => !n.gone).length]; });
  await page.locator("#play-notes-return").tap();
  assert.equal((await count())[0], 10, "a deleted note doesn't come back");
  await page.locator("#play-notes-clear").tap();
  assert.equal((await count())[0], 0);
  await page.locator("#play-notes-return").tap();
  await page.locator("#play-notes-back").tap();
  await page.evaluate(() => { beginFreshCampaign?.(); privateHoursForget(); readBeforeForget(); clearSave(1); clearSave(2); });
  assert.deepEqual([await count(), await stored()], [[10, "10"], [10, 10]]);

  // Two tabs: the second was opened first, and knows none of what the other has written since.
  const other = await context.newPage();
  other.on("pageerror", e => errors.push(e.message));
  await other.goto(home);
  await other.evaluate(() => { playNotes = { notes: [], draft: null }; });
  await other.locator("#play-notes-button").tap();
  await other.keyboard.type("from the other tab");
  await other.locator("#play-notes-save").tap();
  assert.deepEqual([await count(other), await stored(other)], [[11, "11"], [11, 11]], "a tab that was open already wrote over the notes");
  await page.waitForFunction(() => playNotesHere().length === 11);
  await other.close();

  // Either copy gone.
  const again = async () => { await page.reload(); await page.waitForFunction(() => playNotesHere().length === 11); assert.deepEqual(await stored(), [11, 11]); };
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => localStorage.setItem("sunsplitter_play_notes_on_v1", "1"));
  await again();
  await page.evaluate(() => new Promise(done => { indexedDB.deleteDatabase("sunsplitter-play-notes").onsuccess = done; }));
  await again();
  await page.evaluate(() => localStorage.setItem("sunsplitter_play_notes_v1", "{broken"));
  await again();

  // The browser is full: the second copy has it. And when nothing takes it, the button and the list say so.
  await page.evaluate(() => { const set = Storage.prototype.setItem; window.putBack = () => { Storage.prototype.setItem = set; }; Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
  await button.tap();
  await page.keyboard.type("full");
  await page.locator("#play-notes-save").tap();
  await page.waitForFunction(async () => (await playNotesSecond(false)).notes.length >= 12);
  assert.deepEqual(await page.evaluate(() => [playNotesLost, playNotesOpen()]), [false, false]);
  await page.waitForTimeout(450);
  await page.evaluate(() => { IDBFactory.prototype.open = () => { throw new Error("no"); }; });
  await button.tap();
  await page.keyboard.type("nowhere");
  await page.locator("#play-notes-save").tap();
  await page.locator("#play-notes-status", { hasText: "isn't saving your notes" }).waitFor();
  await page.locator("#play-notes-back").tap();
  assert.deepEqual(await page.evaluate(() => [playNotesEl("count").textContent, playNotesHere().length]), ["!", 13]);
  await page.evaluate(() => { putBack(); });
  assert.deepEqual(errors, []);
  console.log("PASS sun-playerflow-play-notes: hidden until it's switched on; a note leaves the game where it was, keeps the moment, and its run opens again; nothing in the game and no other tab takes notes away");
} finally {
  await browser.close();
  server.close();
}
