#!/usr/bin/env node
// SUN-READ-AGAIN-01 (L-065, L-054): private hours and endings, kept as printed, to read again from the gallery.
//   A. every scene the engine calls intimate is on the private list, and every listed id is a scene;
//   B. seeded full runs: each private screen played is kept word for word with its order and the answer
//      to it, the ending is kept, and no other screen is; run state never holds any of it;
//   C. an older or damaged value never throws, and a newer version's value is not written over;
//   D. in Chromium at phone size: the row opens from the gallery, reads whole without sideways scroll,
//      follows "Cover nudity in pictures", and Escape goes back a step at a time; Forget clears it.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = "sunsplitter_private_hours_v1";
const rt = createStressRuntime(ROOT);

const lists = JSON.parse(rt.evaluate(`JSON.stringify({
  missing: Object.keys(PRIVATE_HOURS).filter(id => !scenes[id]),
  unlisted: Object.keys(scenes).filter(id => { const d = Object.getOwnPropertyDescriptor(scenes[id], "image");
    return (/^romance_/.test(id) || (d && typeof d.value === "string" && isIntimateScene(id, scenes[id]))) && !PRIVATE_HOURS[id]; }),
  titles: Object.values(PRIVATE_HOURS).filter(row => !row[1] || /\\d|—/.test(row[1])),
  endings: JSON.stringify(PRIVATE_HOURS_ENDINGS.slice().sort()) === JSON.stringify(Object.keys(SHIP_MEMORY_ENDINGS).sort())
})`));
assert.deepEqual(lists, { missing: [], unlisted: [], titles: [], endings: true });

const played = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], seen = new Set(), endings = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    let v = seed * 7919 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); privateHoursSession = null;
    document.getElementById("ending-title").textContent = "";
    Math.random = rnd; showScreen("game"); showScene("wake");
    for (let i = 0; i < 600 && !document.getElementById("ending-title").textContent; i++) {
      const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      const warm = buttons.filter(b => /private|stay|kiss|her|together|yes/i.test(b.innerHTML));
      const from = warm.length && rnd() < 0.5 ? warm : buttons;
      from[Math.floor(rnd() * from.length)].onclick();
    }
    const book = JSON.parse(localStorage.getItem(PRIVATE_HOURS_KEY) || "null") || privateHoursEmpty();
    const parts = book.hours.flatMap(row => row.parts);
    const log = runBacklog.entries;
    for (const part of parts) {
      const at = log.findIndex(entry => entry.s === part.s && entry.t === part.t);
      seen.add(part.s);
      if (at < 0) wrong.push(seed + " " + part.s + " is not what was printed");
      else if (part.c !== log[at].c) wrong.push(seed + " " + part.s + " lost its order");
      else if (log[at + 1] && JSON.stringify(part.a) !== JSON.stringify(log[at + 1].r || [])) wrong.push(seed + " " + part.s + " lost its answer");
    }
    for (const entry of log) if (PRIVATE_HOURS[entry.s] && !parts.some(part => part.s === entry.s)) wrong.push(seed + " " + entry.s + " was not kept");
    const title = document.getElementById("ending-title").textContent;
    endings.add(title);
    if (!book.endings[title] || book.endings[title].t !== [document.getElementById("ending-text").textContent, endingLeftAboard(title)].filter(Boolean).join("\\n\\n")) wrong.push(seed + " the ending was not kept");
    if (JSON.stringify(snapshotState()).includes("private_hours")) wrong.push(seed + " run state holds the store");
    if (JSON.stringify(privateHoursSanitize(book)) !== JSON.stringify(book)) wrong.push(seed + " does not survive a reload");
  }
  return { wrong, seen: seen.size, endings: endings.size };
})())`, 300000));
assert.deepEqual(played.wrong.slice(0, 8), []);
assert.ok(played.seen >= 20, `only ${played.seen} private screens were reached`);

const store = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const o = {};
  for (const raw of ["{", "[]", "3", '{"v":1,"hours":[null,{"k":"wake","w":"lena","parts":[]},{"k":"bond_lena","w":"nobody","parts":[{"s":"bond_lena","t":"x"}]}],"endings":[1]}']) {
    localStorage.setItem(PRIVATE_HOURS_KEY, raw); privateHoursSession = null; if (privateHoursHas(privateHoursRead())) o.bad = raw;
  }
  localStorage.setItem(PRIVATE_HOURS_KEY, '{"v":2,"x":1}'); privateHoursSession = null;
  privateHoursNoteEnding("Landfall", "text", ""); privateHoursForget();
  o.newer = localStorage.getItem(PRIVATE_HOURS_KEY);
  return o;
})())`));
assert.deepEqual(store, { newer: '{"v":2,"x":1}' });

let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch { /* CI without a browser */ }
if (!chromium) { console.log(`PASS sun-playerflow-read-again (no browser here): ${played.seen} private screens and ${played.endings} endings kept word for word`); process.exit(0); }
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("sunsplitter_tone_ack_v1", "1"));
  await page.goto(pathToFileURL(resolve(ROOT, "index.html")).href);
  assert.equal(await page.evaluate(() => { showScreen("gallery"); return document.getElementById("gallery-hours").classList.contains("hidden"); }), true, "the row shows with nothing kept");
  await page.evaluate(() => {
    resetRunState(); showScreen("game");
    showScene("romance_lena_1"); makeChoice(scenes.romance_lena_1.choices.find(c => c.next === "romance_lena_sex")); showScene("wake");
    privateHoursNoteEnding("Landfall", "First <line>.\n\nSecond line.", "images/ending_landfall.jpg");
    showTitleScreen();
  });
  await page.locator("#btn-gallery").tap();
  await page.locator("#gallery-hours").tap();
  const rows = await page.locator(".hours-entry").allTextContents();
  assert.deepEqual(rows, ["The observation blister", "Landfall"]);
  await page.locator(".hours-entry").first().tap();
  const wide = () => page.evaluate(() => { const m = document.getElementById("main"); return m.scrollWidth - m.clientWidth; });
  const read = await page.evaluate(() => ({ text: document.getElementById("hours-page").textContent, orders: document.querySelectorAll(".hours-order").length,
    pictures: privateHoursPictures().length, buttons: document.querySelectorAll("#hours-page button").length }));
  assert.ok(read.text.includes("What happens next is not gentle and not slow."), "the second screen of the hour is missing");
  assert.ok(read.pictures >= 1 && read.orders >= 1 && read.buttons === 0, JSON.stringify(read));
  assert.equal(await wide(), 0, "the page scrolls sideways");
  assert.equal(await page.evaluate(() => { setCoverNudity(true); return privateHoursPictures().some(img => img.classList.contains("nudity-covered")); }), true, "the nudity setting does not reach the page");
  await page.evaluate(() => setCoverNudity(false));
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "The observation blister");
  assert.equal(await page.evaluate(() => privateHoursPictures().length), 0, "a closed page keeps its pictures");
  await page.locator(".hours-entry").nth(1).tap();
  assert.ok((await page.locator("#hours-page").textContent()).includes("First <line>."));
  await page.locator("#hours-reader-back").tap();
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement.id), "gallery-hours");
  await page.keyboard.press("Escape");
  await page.locator("#title-screen").waitFor();
  assert.equal(await page.evaluate(key => { confirmMemoryForget(); return localStorage.getItem(key); }, KEY), null, "Forget this ship keeps the private hours");
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
console.log(`PASS sun-playerflow-read-again: ${played.seen} private screens and ${played.endings} endings kept word for word over 60 runs; the page reads, covers, closes and forgets at 390x664`);
