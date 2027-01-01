// SUN-YOU-AND-THEM-01 (L-108) and SUN-WHAT-CHANGED-01: what a crew member's page says about the two of you is true, and the screen after
// an order says what you chose and what it moved.
//   A. Whole runs without a page: nothing of somebody's comes to the player that their page didn't list the screen before, no romance
//      begins that it called closed, nothing is still listed at the last order, and the dead have nothing left.
//   B. The hours come from the Backlog: several screens of one hour are one line, and the screen that is on isn't history yet.
//   C. Every scene and every person that the tables name exists.
//   D. Chromium, at phone size: the words on the board, a page, the way to the next one, and the line after an order.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const RUNS = 14;
// What each of these scenes is called on the page before it comes.
const LISTED = { bond_elias: "quiet hour", bond_tomas: "An hour with him", quiet_tomas: "An hour with him", bond_jiro: "star tracker", jiro_gap: "later than he says|to show you", cards_table: "card game",
  radio_desk: "night watch", vess_bunk: "berth of her own", coat_measure: "to show you", pot: "to show you", tune: "to show you", jar: "to show you", words: "to show you",
  coat_done: "isn't finished", pot_up: "isn't finished", star: "isn't finished", hair: "isn't finished", jar_open: "isn't finished", words_right: "isn't finished",
  unfit: "without asking", locked_in: "without asking", cold_water: "without asking", your_voice: "without asking", ladle: "without asking", confession: "without asking", two_for_it: "without asking", mugs: "without asking", // SUN-OWN-STORY-01
  unfit_hers: "the end of it", off_duty: "the end of it", six_percent: "the end of it", her_voice: "the end of it", ladle_hers: "the end of it", penance: "the end of it", full_house: "the end of it", six_mugs: "the end of it",
  wire_after: "that alarm", rounded_after: "that alarm", red_light_after: "that alarm", good_night_after: "that alarm" }; // SUN-WHOSE-ALARM-01
const WHOSE = { bond_elias: "elias", bond_tomas: "tomas", quiet_tomas: "tomas", bond_jiro: "jiro", jiro_gap: "jiro", cards_table: "tomas", radio_desk: "vess", vess_bunk: "vess", coat_measure: "elias",
  pot: "tomas", tune: "mira", jar: "amara", words: "vess", coat_done: "elias", pot_up: "tomas", star: "jiro", hair: "mira", jar_open: "amara", words_right: "vess",
  unfit: "lena", locked_in: "elias", cold_water: "mira", your_voice: "amara", ladle: "sela", confession: "tomas", two_for_it: "jiro", mugs: "vess", unfit_hers: "lena", off_duty: "elias", six_percent: "mira", her_voice: "amara", ladle_hers: "sela", penance: "tomas", full_house: "jiro", six_mugs: "vess",
  wire_after: "amara", rounded_after: "jiro", red_light_after: "sela", good_night_after: "vess" };

const r = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  localStorage.clear(); localStorage.setItem("sunsplitter_text_pace_v1", "instant"); persistSave = () => true; window.confirm = () => true;
  const listed = ${JSON.stringify(LISTED)}, whose = ${JSON.stringify(WHOSE)}, wrong = [], tally = { began: 0, came: 0, hours: 0 };
  for (let seed = 1; seed <= ${RUNS}; seed++) {
    Math.random = seededRandom(seed * 7919); const pick = seededRandom(seed);
    beginFreshCampaign({ persist: false, before: null }); if (seed % 3) delete state.flags.first;
    let was = null, last = ""; const seen = new Set();
    for (let step = 0; step < 400 && state.scene !== "ending_check"; step++) {
      const id = state.scene, at = seed + " " + id, now = { romance: { ...state.romance }, stand: {}, ahead: {} };
      for (const who of LIVING_CREW_KEYS) {
        const page = crewHistoryHtml(who); if (/undefined|NaN|\\[object/.test(page)) wrong.push(at + ": " + who + "'s page is broken");
        now.stand[who] = crewRomance(who); now.ahead[who] = crewAhead(who);
        if (!isAlive(who) && (now.ahead[who].length || page.includes("What's left"))) wrong.push(at + ": something is left with " + who + ", who is dead");
        if (id === "final_choice" && now.ahead[who].length) wrong.push(at + ": still listed with " + who + ": " + now.ahead[who].join(" / "));
        if (was && isAlive(who) && now.romance[who] && !was.romance[who]) { tally.began++; if (!was.stand[who][2]) wrong.push(at + ": romance with " + who + " was called closed: " + was.stand[who][1]); }
      }
      if (listed[id] && was && !seen.has(id) && id !== last + "_after") { // SUN-OTHER-FOUR-01: straight behind its own alarm, it wasn't owed yet on the screen before
        tally.came++; if (!was.ahead[whose[id]].some(line => new RegExp(listed[id]).test(line))) wrong.push(at + ": wasn't listed: " + was.ahead[whose[id]].join(" / ")); }
      seen.add(id); was = now; last = id;
      const open = orderedChoices(id, scenes[id].choices).filter(choiceIsOpen); if (!open.length) { wrong.push(at + ": no way on"); break; }
      const kind = open.findIndex(c => /knock|lamp|hour|Stay|yes/i.test(c.text));
      makeChoice(open[seed % 2 && kind >= 0 && pick() < 0.6 ? kind : Math.floor(pick() * open.length)]);
    }
    tally.hours += LIVING_CREW_KEYS.reduce((sum, who) => sum + crewHistory(who).length, 0);
  }
  resetRunState(); runBacklog.entries = [{ s: "almost_lena", c: "Sit down." }, { s: "close_lena", c: "Take the sheet." }, { s: "close_lena", c: "Stay." }, { s: "home_lena", c: null }].map(e => ({ r: [], t: "", m: "", ...e }));
  const history = crewHistory("lena").map(h => [h.title, h.order]);
  const lost = Object.entries(CREW_HOURS).flatMap(([who, hours]) => Object.keys(hours).filter(id => !scenes[id] || !crew[who]).map(id => who + " " + id));
  return { wrong, tally, history, lost };
})())`, 60_000));
assert.deepEqual(r.wrong, [], "A");
assert.ok(r.tally.began >= 5 && r.tally.came >= 40 && r.tally.hours >= RUNS * 8, "A: the runs were too thin to judge: " + JSON.stringify(r.tally));
assert.deepEqual(r.history, [["Whiskey, up to the first line", "Sit down."], ["The handover sheet", "Stay."]], "B");
assert.deepEqual(r.lost, [], "C");

const playwright = await loadPlaywright();
if (!playwright) { console.log("PASS sun-playerflow-crew-history (A to C); D NOT_AVAILABLE: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 393, height: 660 }, hasTouch: true, isMobile: true }), errors = [];
  page.on("pageerror", error => errors.push(String(error)));
  await page.goto(home);
  await page.evaluate(() => { persistSave = () => true; setTextPace("instant"); beginFreshCampaign({ persist: false }); state.flags.priority = "crew"; document.getElementById("title-screen").classList.add("hidden"); showScreen("game");
    const order = { text: "Sit down <beside> her.", next: "aftermath", effects: { cohesion: -3 }, trust: { lena: 5, elias: -5 } };
    showScene("intro_lena"); makeChoice(order); });
  const made = page.locator("#choice-made");
  assert.match(await made.innerText(), /^You\s+Sit down <beside> her\./);
  assert.match(await made.innerText(), /−3 Cohesion/);
  assert.match((await made.innerText()).replace(/\s+/g, " "), /Lena ▲ warmer Elias ▼ colder/);
  await made.locator('[data-crew="lena"]').tap();
  const sheet = page.locator("#crew-sheet");
  assert.match(await sheet.innerText(), /You and Lena[\s\S]*What's left[\s\S]*What you've done[\s\S]*The first talk, outside medbay\s+Sit down <beside> her\./);
  assert.equal(await page.locator("#crew-sheet-close").getAttribute("aria-label"), "Back");
  await page.locator("#crew-sheet-next").tap();
  assert.match(await sheet.innerText(), /You and Elias/);
  assert.ok(await page.evaluate(() => { const s = document.getElementById("crew-sheet"); return s.scrollWidth <= s.clientWidth; }), "D: the page is wider than the phone");
  await page.locator("#crew-sheet-close").tap();
  await page.locator("#btn-crew").tap();
  const mira = page.locator('#crew-panel [data-crew="mira"]');
  assert.equal(await mira.locator(".crew-heart.open").count(), 1, "D: a romance that can begin has a heart on the card");
  assert.match(await mira.getAttribute("aria-label"), /Mira.*romance open/);
  await page.evaluate(() => { showScene("intro_lena", { resume: true }); });
  assert.equal(await made.count(), 0, "D: a screen that was resumed has no order before it");
  assert.deepEqual(errors, []);
} finally { await browser.close(); server.close(); }
console.log(`PASS sun-playerflow-crew-history: ${RUNS} runs, ${r.tally.came} hours that came were listed first, ${r.tally.began} romances began and each was called open; the page, the board and the line after an order at phone size`);
