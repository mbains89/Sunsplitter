// SUN-READ-RUN-01 (L-062) — the finished run, read back from What Remains, in both engines at phone size.
//   Whole runs are played by their own choices. The page lists every kept screen in order with its order given, then the
//   ending as shown. Reading changes no state, no storage and not the backlog. It opens at the top, does not scroll sideways, goes back
//   by button and by Escape, and drops its markup. It is still there after a reload, says when screens were lost, and is not
//   offered when none were kept, nor from inside a run.
// CI installs both engines (sun-browser). An engine that is not installed says so and does not run.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let playwright = null;
try { playwright = createRequire(import.meta.url)("playwright"); } catch { /* none here */ }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const file = resolve(ROOT, decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html");
  try {
    if (!file.startsWith(ROOT + sep)) throw new Error("outside");
    const body = readFileSync(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${server.address().port}/`;

for (const engine of ["chromium", "webkit"]) {
  let browser = null;
  try { browser = playwright && await playwright[engine].launch(); } catch { /* not installed */ }
  if (!browser) { console.log(`${engine}: NOT_AVAILABLE (not installed here); this engine did not run`); continue; }
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true })).newPage();
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_text_pace_v1", "instant"); });

    // One whole run by its own choices, then What Remains.
    const play = seed => page.evaluate(seed => {
      let v = seed >>> 0;
      const rnd = () => { v = (v + 0x6D2B79F5) >>> 0; let n = Math.imul(v ^ v >>> 15, v | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
      const real = Math.random;
      Math.random = rnd;
      cancelCinematic();
      document.getElementById("ending-title").textContent = "";
      beginFreshCampaign();
      const early = openRunLog(); // refused inside a run
      for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
        const open = [...document.querySelectorAll("#choices button")].filter(b => !b.disabled && b.onclick);
        open[Math.floor(rnd() * open.length)].onclick();
      }
      Math.random = real;
      if (typeof finishCinematic === "function") finishCinematic();
      showScreen("ending");
      showWhatRemains();
      return { early, title: document.getElementById("ending-title").textContent, screens: runBacklog.entries.length };
    }, seed);
    const look = () => page.evaluate(() => {
      const items = [...document.querySelectorAll("#run-log-list > li")];
      const flat = text => text.replace(/\s+/g, " ").trim();
      const kept = JSON.stringify([state, runBacklog, Object.entries(localStorage).sort()]);
      return { kept, shown: runLogShown("run-log"), top: document.getElementById("main").scrollTop, note: document.getElementById("run-log-note").textContent,
        items: items.map(item => ({ text: flat(item.textContent), order: flat((item.querySelector(".backlog-order") || { textContent: "" }).textContent) })),
        entries: runBacklog.entries.map(entry => ({ order: entry.c })),
        ending: [document.getElementById("ending-title").textContent, flat(document.getElementById("ending-text").textContent.split("\n\n").pop())],
        sideways: document.documentElement.scrollWidth > innerWidth || document.getElementById("main").scrollWidth > document.getElementById("main").clientWidth };
    });
    let screens = 0;
    for (const seed of [11, 12, 13]) {
      const run = await play(seed);
      const at = `${engine}, run ${seed}`;
      assert.equal(run.early, false, `${at}: it opened inside a run`);
      assert.ok(run.title && run.screens > 40, `${at}: the run did not finish (${run.screens} screens)`);
      const before = await look();
      await page.click("#btn-run-log");
      const seen = await look();
      assert.ok(seen.shown && seen.top === 0 && !seen.sideways, `${at}: opens at the top, inside the page`);
      assert.equal(seen.kept, before.kept, `${at}: reading changed something`);
      assert.equal(seen.items.length, run.screens + 1, `${at}: every screen, and the ending`);
      seen.entries.forEach((entry, i) => assert.equal(seen.items[i].order, entry.order ? `Your order ${entry.order.replace(/\s+/g, " ").trim()}` : "", `${at}: order ${i}`));
      const last = seen.items[seen.items.length - 1].text;
      assert.ok(last.startsWith(seen.ending[0]) && last.endsWith(seen.ending[1]), `${at}: it closes on the ending`);
      if (seed === 11) await page.keyboard.press("Escape");
      else await page.click("#run-log-screen .btn-primary");
      const back = await page.evaluate(() => [runLogShown("what-remains"), document.activeElement.id, document.getElementById("run-log-list").innerHTML]);
      assert.deepEqual(back, [true, "btn-run-log", ""], `${at}: the way back`);
      screens += run.screens;
    }

    // Closed on the ending and opened again: Continue comes back to it, with the whole run.
    const kept = await page.evaluate(() => runBacklog.entries.length);
    await page.reload({ waitUntil: "load" });
    await page.click("#btn-resume");
    const again = await page.evaluate(() => {
      if (document.getElementById("ending-screen").classList.contains("hidden")) return ["not on the ending", state.scene];
      showWhatRemains();
      return [runBacklog.entries.length, document.getElementById("btn-run-log").classList.contains("hidden")];
    });
    assert.deepEqual(again, [kept, false], `${engine}: after a reload`);

    // Lost screens are said, stored text is only text, and a run with nothing kept offers nothing.
    const odd = await page.evaluate(() => {
      runBacklog = { gap: true, entries: [{ s: "wake", t: "<img src=x onerror=boom()> & so on", c: "<b>Go</b>" }] };
      openRunLog();
      const list = document.getElementById("run-log-list");
      const found = [list.querySelectorAll("img, b").length, list.textContent.includes("<b>Go</b>"), document.getElementById("run-log-note").textContent === BACKLOG_NOTE_GAP];
      closeRunLog();
      runBacklog = { gap: true, entries: [] };
      showWhatRemains();
      return [...found, document.getElementById("btn-run-log").classList.contains("hidden")];
    });
    assert.deepEqual(odd, [0, true, true, true], `${engine}: lost, odd and empty runs`);
    assert.deepEqual(pageErrors, [], `${engine}: page errors`);
    console.log(`${engine}: 3 whole runs (${screens} screens) read back in order, with their orders and endings`);
  } finally { await browser.close(); }
}
server.close();
console.log("PASS sun-playerflow-read-run");
