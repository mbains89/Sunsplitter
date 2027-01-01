// SUN-JOURNAL-01: the journal says what this run has shown, and nothing that it hasn't.
//   A. Whole runs without a page, and the saves of older versions: it opens everywhere, no row comes twice, no row is without a title, nobody is
//      named before the run has come to them, somebody who has died is never spoken of as if they hadn't, and looking changes nothing in the run.
//      Every scene that a row goes by is a scene, and every flag that a small story goes by is one that a save may hold.
//   B. Chromium, at phone size, by touch: the book has a dot once something is new, opens the journal, and then the dot is gone. What a screen has
//      written is held back until its words have been read. Escape and the cross go back to the book, and from the Menu the way back is the Menu.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const RUNS = 10, kept = JSON.parse(gunzipSync(readFileSync(join(ROOT, "scripts/fixtures/old-saves.json.gz"))));
const rt = loadGame(ROOT);
rt.context.__kept = JSON.stringify(kept);
const r = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  localStorage.clear(); localStorage.setItem("sunsplitter_text_pace_v1", "instant"); window.confirm = () => true;
  const wrong = [], met = {}, first = { tomas: "act2_tether_sighting", jiro: "act3_reckoning_pattern", vess: "vess_signal" }, open = []; let screens = 0;
  const look = from => {
    const before = JSON.stringify([state, runBacklog]), rows = journalThreads(), at = from + " " + state.scene + ": ", ids = rows.map(row => row.id);
    if (new Set(ids).size !== ids.length) wrong.push(at + "a row comes twice");
    for (const row of rows) {
      met[row.id] = true;
      const words = row.title + " " + row.words;
      if (!row.title || /undefined|NaN|\\[object|  /.test(words)) wrong.push(at + row.id + " says " + words);
      for (const who of ["tomas", "jiro", "vess"]) if (words.includes(crew[who].first) && !isRecovered(who) && !leftBehind(who) && !crewWasAt(first[who])) wrong.push(at + row.id + " names " + who + " too soon");
      for (const who of row.who) if (state.dead.includes(who) && !row.over && !/^(course|circles|launch|ring)$/.test(row.id) && !state.scene.startsWith("left_")) wrong.push(at + row.id + " is open, and " + who + " has died");
      for (const start of row.scenes) if (!Object.keys(scenes).some(id => id.startsWith(start))) wrong.push(row.id + " goes by " + start + ", and there is no such scene");
    }
    journalNow = rows; journalSeen = {}; journalHtml();
    if (JSON.stringify([state, runBacklog]) !== before) wrong.push(at + "looking changed the run");
    open.push(rows.filter(row => !row.over).length); screens++;
  };
  for (let seed = 1; seed <= ${RUNS}; seed++) {
    Math.random = seededRandom(seed * 7919); const pick = seededRandom(seed);
    beginFreshCampaign({ persist: false, before: null });
    for (let n = 0; n < 330 && state.scene !== "ending_check"; n++) {
      look("run " + seed);
      const list = (typeof scenes[state.scene].choices === "function" ? scenes[state.scene].choices() : scenes[state.scene].choices).filter(choiceIsOpen);
      if (!list.length || wrong.length > 8) break;
      makeChoice(list[Math.floor(pick() * list.length)]);
    }
  }
  let old = 0;
  for (const save of JSON.parse(__kept)) {
    const data = [save, ...Object.values(save)].map(value => { try { return typeof value === "string" ? JSON.parse(value) : value; } catch (e) { return null; } }).find(value => value && value.scene && value.flags);
    if (!data || !applySnapshot(data)) continue;
    backlogStartGap(); look("a save of " + save.from); old++;
  }
  const domains = JOURNAL_STORIES.flatMap(row => row.slice(0, 2)).filter(flag => !saveFlagDomains || !saveFlagDomains[flag]);
  return { wrong, screens, old, met: Object.keys(met), most: Math.max(...open), domains: saveFlagDomains ? domains : (validImportedSnapshot(snapshotState()), JOURNAL_STORIES.flatMap(row => row.slice(0, 2)).filter(flag => !saveFlagDomains[flag])) };
})())`, 120_000));
assert.deepEqual(r.wrong, []);
assert.equal(r.old, kept.length, "A: every kept save has a journal");
assert.deepEqual(r.domains, [], "A: small stories go by flags that a save may hold");
for (const id of ["course", "vault", "rourke", "ring", "lena", "file", "call", "tomas", "jiro", "vess", "circles", "launch", "crisis"]) assert.ok(r.met.includes(id), `A: no run ever had ${id}`);

const playwright = await loadPlaywright();
if (!playwright) { console.log("PASS sun-playerflow-journal (A); B NOT_AVAILABLE: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  for (const [width, height] of [[390, 664], [320, 568]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: "reduce" }), page = await context.newPage(), errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(home);
    await page.evaluate(() => { acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("paced"); beginFreshCampaign({ persist: false, before: null }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("intro_lena"); });
    const has = () => page.evaluate(() => document.getElementById("btn-journal").classList.contains("has-new"));
    const at = `B ${width}px: `;
    // To the lower ring, as the run's own orders would.
    await page.evaluate(() => { state.flags.priority = "repairs"; journalNow = null; journalUpdate(); for (const thread of journalNow) journalSeen[thread.id] = journalKey(thread); journalUpdate(); });
    assert.equal(await has(), false, at + "nothing is new yet");
    await page.evaluate(() => { showScene("crisis"); });
    assert.equal(await has(), false, at + "the emergency is held back while its words haven't been read");
    for (let n = 0; n < 20 && !(await page.evaluate(() => journalRead())); n++) { await page.touchscreen.tap(width / 2, 200); await page.waitForTimeout(60); }
    await page.waitForFunction(() => document.getElementById("btn-journal").classList.contains("has-new"), null, { timeout: 5000 });
    const size = await page.locator("#btn-journal").boundingBox();
    assert.ok(size.width >= 40 && size.height >= 44 && size.x + size.width <= width, at + `the book is ${size.width} by ${size.height}`);
    const scene = await page.evaluate(() => JSON.stringify(state));
    await page.tap("#btn-journal");
    await page.waitForSelector("#journal-view .journal-row");
    assert.match(await page.locator("#journal-view .journal-row").first().innerText(), /Trapped on the lower ring/, at + "what's on the screen comes first");
    assert.ok(await page.evaluate(() => document.querySelector("#menu-sheet .menu-panel").scrollWidth <= innerWidth), at + "nothing is wider than the screen");
    await page.keyboard.press("Escape");
    assert.deepEqual(await page.evaluate(() => [menuSheetOpen(), document.activeElement.id, document.getElementById("btn-journal").classList.contains("has-new")]), [false, "btn-journal", false], at + "Escape goes back to the book, and the dot is gone");
    await page.tap("#btn-menu"); await page.tap("#menu-journal-open"); await page.tap("#backlog-back");
    assert.ok(await page.evaluate(() => menuSheetOpen() && menuViewOpen("menu") && !document.querySelector("#journal-view *")), at + "from the Menu, the way back is the Menu");
    await page.tap("#menu-close");
    assert.equal(await page.evaluate(() => JSON.stringify(state)), scene, at + "looking changed nothing");
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally { await browser.close(); server.close(); }
console.log(`PASS sun-playerflow-journal: ${r.screens} screens, ${r.old} older saves, at most ${r.most} open at once`);
