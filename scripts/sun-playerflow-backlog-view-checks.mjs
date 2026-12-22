// SUN-BACKLOG-VIEW-01 (L-062) — the Backlog view inside the in-run Menu sheet.
//
//   A. headless (the real engine in the vm harness; runs in CI): a seeded run played by its own
//      choices; the view lists every kept screen the player has left, oldest first, with its replies
//      and the order given; the screen being played is left out; the empty and gap notes; stored text
//      is escaped; Escape goes back to the Menu and then to the scene; leaving drops the markup; the
//      view changes neither run state, the kept backlog nor storage.
//   B. Chromium at 360x640, 390x844, 844x390 (touch) and 1440x900: opens on the newest entry with no
//      sideways overflow, 48px buttons, focus trapped, keyboard scroll, Size reaches it. Without
//      Playwright (CI) B prints NOT_AVAILABLE; --require-browser makes that a failure.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const plain = value => JSON.parse(JSON.stringify(value));

// Installed in the vm and in the page: plays n affordable first choices.
const PLAY = `globalThis.__play = n => {
  for (let i = 0; i < n; i++) {
    const raw = scenes[state.scene].choices;
    const list = typeof raw === "function" ? raw() : raw;
    const choice = list.find(c => (!c.alive || isAlive(c.alive)) && (!c.aliveAll || c.aliveAll.every(isAlive)) && (!c.aliveAny || c.aliveAny.some(isAlive)) &&
      canAffordEffects(c.effects || {}) && (!c.requires || meetsRequirements(c.requires)));
    makeChoice(choice);
  }
};`;

function headlessChecks(errors, summary) {
  const rt = loadGame(ROOT);
  const r = plain(rt.evaluate(`(() => {
    ${PLAY}
    const o = {};
    const $ = id => document.getElementById(id);
    Object.getPrototypeOf($("story")).focus = function () { document.activeElement = this; };
    const shown = id => !$(id).classList.contains("hidden");
    const items = () => ($("backlog-list").innerHTML.match(/<li>[\\s\\S]*?<\\/li>/g) || []);
    const escape = () => handleModalDialogKeydown({ key: "Escape", target: document.activeElement, preventDefault() {}, stopPropagation() {} });
    for (const id of ["menu-sheet", "backlog-view", "backlog-back"]) $(id).classList.add("hidden");
    localStorage.setItem("sunsplitter_text_pace_v1", "instant");
    localStorage.setItem("sunsplitter_tutorial_seen_v1", "1");
    beginFreshCampaign({ persist: true });
    o.closedOpen = openBacklogView();
    openMenuSheet();
    o.menuFirst = shown("menu-body") && !shown("backlog-view");
    o.opened = openBacklogView();
    o.empty = [items().length, $("backlog-note").textContent, shown("backlog-note")];
    closeMenuSheet();
    __play(30);
    const before = [JSON.stringify(snapshotState()), JSON.stringify(runBacklog), JSON.stringify(localStorage.getItem("sunsplitter_backlog_v1"))];
    openMenuSheet();
    openBacklogView();
    o.view = [shown("backlog-view"), shown("menu-body"), shown("backlog-back"), $("menu-heading").textContent, document.activeElement.id];
    o.note = $("backlog-note").textContent;
    const past = runBacklog.entries.slice(0, -1);
    const got = items();
    o.counts = [got.length, past.length, runBacklog.entries.length];
    o.replies = past.filter(e => e.r).length;
    o.bad = past.map((e, i) => {
      const want = [...(e.r || []).map(escapeHtml), ...e.t.split(/\\n\\n+/).filter(p => p.trim()).map(escapeHtml), escapeHtml(e.c || "")].map(p => p.replace(/\\n/g, "<br>"));
      let at = 0;
      return want.every(p => { const hit = got[i].indexOf(p, at); if (hit < 0) return false; at = hit + p.length; return true; }) ? null : e.s;
    }).filter(Boolean);
    o.currentShown = $("backlog-list").innerHTML.includes('Your order</span> </p>') || got.length > past.length;
    o.esc1 = escape(); o.after1 = [menuSheetOpen(), shown("menu-body"), shown("backlog-view"), $("menu-heading").textContent, document.activeElement.id, $("backlog-list").innerHTML];
    o.esc2 = escape(); o.after2 = [menuSheetOpen(), document.activeElement.id];
    openMenuSheet(); openBacklogView(); closeMenuSheet();
    o.reset = [$("backlog-list").innerHTML, shown("backlog-view")];
    o.same = JSON.stringify([JSON.stringify(snapshotState()), JSON.stringify(runBacklog), JSON.stringify(localStorage.getItem("sunsplitter_backlog_v1"))].map((v, i) => i ? v : v.replace(/"savedAt":\\d+/, ""))) ===
      JSON.stringify(before.map((v, i) => i ? v : v.replace(/"savedAt":\\d+/, "")));
    runBacklog = { gap: true, entries: [{ s: "wake", r: ["<b>r</b>"], t: "<img src=x onerror=1>", m: "<i>m</i>", c: "<u>c</u>" }] };
    openMenuSheet(); openBacklogView();
    o.gap = $("backlog-note").textContent;
    o.hostile = /<(img|b|i|u)[ >]/.test($("backlog-list").innerHTML);
    o.hostileItems = items().length;
    return o;
  })()`));
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (r.closedOpen !== false || !r.menuFirst || r.opened !== true) errors.push("A: the Backlog must open only from the open Menu, which always opens on its own view");
  if (!eq(r.empty, [0, "Nothing to read back yet. Screens join the backlog once you give an order.", true])) errors.push(`A: an unplayed run's Backlog reads ${JSON.stringify(r.empty)}`);
  if (!eq(r.view, [true, false, true, "Backlog", "backlog-back"])) errors.push(`A: the open Backlog is ${JSON.stringify(r.view)}`);
  if (r.note) errors.push(`A: a whole backlog shows the note "${r.note}"`);
  if (r.counts[0] !== r.counts[1] || r.counts[2] < 25 || r.currentShown) errors.push(`A: the list must hold every screen left and not the current one (${r.counts.join("/")})`);
  if (!r.replies) errors.push("A: the played run kept no reply, so replies were not checked");
  if (r.bad.length) errors.push(`A: text, replies or order missing or out of order for ${r.bad.join(", ")}`);
  if (!r.esc1 || !eq(r.after1, [true, true, false, "Menu", "menu-backlog-open", ""])) errors.push(`A: Escape in the Backlog did not return to the Menu (${JSON.stringify(r.after1)})`);
  if (!r.esc2 || !eq(r.after2, [false, "btn-menu"])) errors.push(`A: a second Escape did not return to the scene (${JSON.stringify(r.after2)})`);
  if (!eq(r.reset, ["", false])) errors.push("A: closing the sheet from the Backlog left it filled or open");
  if (!r.same) errors.push("A: reading the Backlog changed run state, the kept backlog or storage");
  if (r.gap !== "Earlier screens were not kept.") errors.push(`A: a gap reads "${r.gap}"`);
  if (r.hostile || r.hostileItems !== 1) errors.push("A: stored text reached the page unescaped");
  summary.push(`A: headless: ${r.counts[1]} left screens listed in order with their orders (${r.replies} with replies), the current screen left out; empty and gap notes; stored text escaped; Escape steps back; nothing changed by reading`);
}

async function loadPlaywright() {
  const candidates = [];
  if (process.env.SUNSPLITTER_PLAYWRIGHT_MODULE) candidates.push(pathToFileURL(resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE)).href);
  candidates.push("playwright");
  try { candidates.push(pathToFileURL(createRequire(join(execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(), "x")).resolve("playwright")).href); } catch {}
  for (const candidate of candidates) {
    try { const mod = await import(candidate); return mod.default || mod; } catch {}
  }
  return null;
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const VIEWPORTS = [[360, 640, true], [390, 844, true], [844, 390, true], [1440, 900, false]];
const LAYOUT = `(() => {
  const panel = document.querySelector("#menu-sheet .menu-panel"), box = id => document.getElementById(id).getBoundingClientRect();
  const last = document.getElementById("backlog-list").lastElementChild.getBoundingClientRect(), p = panel.getBoundingClientRect();
  const back = box("backlog-back"), close = box("menu-close"), text = document.querySelector("#backlog-list p");
  return { overflow: panel.scrollWidth > panel.clientWidth || document.documentElement.scrollWidth > document.documentElement.clientWidth,
    atEnd: panel.scrollTop > 0 && last.bottom <= p.bottom + 1, top: panel.scrollTop, focus: document.activeElement.id,
    buttons: [back, close].every(b => b.width >= 48 && b.height >= 48 && b.left >= p.left && b.right <= p.right && b.top >= p.top),
    apart: back.right <= close.left || back.bottom <= close.top, size: parseFloat(getComputedStyle(text).fontSize), headerHeight: document.querySelector(".menu-top").offsetHeight, vh: innerHeight };
})()`;

async function browserChecks(errors, summary, requireBrowser) {
  const unavailable = why => { const line = `B: NOT_AVAILABLE — ${why}`; if (requireBrowser) errors.push(line); else summary.push(line); };
  const pw = await loadPlaywright();
  if (!pw) return unavailable("Playwright is not installed here (CI has no browser); run this file where it is");
  const server = createServer(async (req, res) => {
    const path = resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!path.startsWith(ROOT + sep)) { res.writeHead(403); return res.end(); }
    try { const body = await readFile(path); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise(ok => server.listen(0, "127.0.0.1", ok));
  let browser;
  try {
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--no-sandbox"] });
  } catch (error) {
    server.close();
    return unavailable(`Chromium did not launch (${String(error && error.message).split("\n")[0].slice(0, 120)})`);
  }
  const done = [];
  try {
    for (const [width, height, touch] of VIEWPORTS) {
      const name = `${width}x${height}`;
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, reducedMotion: "reduce" });
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", e => pageErrors.push(String(e.message).slice(0, 160)));
      await page.addInitScript(() => {
        localStorage.setItem("sunsplitter_tone_ack_v1", "1");
        localStorage.setItem("sunsplitter_tutorial_seen_v1", "1");
        localStorage.setItem("sunsplitter_text_pace_v1", "instant");
      });
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
      await page.waitForFunction(() => typeof openBacklogView === "function" && typeof beginFreshCampaign === "function");
      await page.evaluate(`${PLAY} beginFreshCampaign({ persist: true }); __play(30);`);
      const press = selector => touch ? page.tap(selector) : page.click(selector);
      await press("#btn-menu");
      await press("#menu-backlog-open");
      const at = await page.evaluate(LAYOUT);
      if (at.overflow) errors.push(`B ${name}: the Backlog overflows sideways`);
      if (!at.atEnd || at.focus !== "backlog-back") errors.push(`B ${name}: the Backlog did not open on its newest entry with focus on Back to Menu (${JSON.stringify(at)})`);
      if (!at.buttons || !at.apart) errors.push(`B ${name}: a Backlog button is under 48px, off the panel or overlapping (${JSON.stringify(at)})`);
      if (at.headerHeight > Math.max(112, at.vh * 0.17)) errors.push(`B ${name}: the Backlog's header takes ${at.headerHeight} of ${at.vh}px`);
      await page.keyboard.press("PageUp");
      await page.waitForTimeout(250);
      if (!((await page.evaluate(LAYOUT)).top < at.top)) errors.push(`B ${name}: PageUp does not scroll the Backlog`);
      const strays = new Set();
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press(i % 2 ? "Shift+Tab" : "Tab");
        const id = await page.evaluate(() => document.activeElement && document.activeElement.id);
        if (id !== "backlog-back" && id !== "menu-close") strays.add(id || "body");
      }
      if (strays.size) errors.push(`B ${name}: Tab left the Backlog's controls for ${[...strays].join(", ")}`);
      await press("#backlog-back");
      for (let i = 0; i < 3; i++) await press("#menu-text-size");
      await press("#menu-backlog-open");
      const large = await page.evaluate(LAYOUT);
      if (Math.abs(large.size - at.size * 1.5) > 0.1 || large.overflow) errors.push(`B ${name}: Size: largest did not reach the Backlog cleanly (${at.size} -> ${large.size})`);
      await press("#menu-close");
      const closed = await page.evaluate(() => [menuSheetOpen(), document.activeElement.id, [...document.getElementById("app").children].some(el => el.inert)]);
      if (JSON.stringify(closed) !== JSON.stringify([false, "btn-menu", false])) errors.push(`B ${name}: Back to the scene from the Backlog left ${JSON.stringify(closed)}`);
      if (pageErrors.length) errors.push(`B ${name}: page errors: ${pageErrors.join(" | ")}`);
      done.push(name);
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  summary.push(`B: Chromium ${done.join(", ")}`);
}

const errors = [];
const summary = [];
headlessChecks(errors, summary);
await browserChecks(errors, summary, process.argv.includes("--require-browser"));
for (const line of summary) console.log(line);
if (errors.length) {
  for (const error of errors) console.error(`FAIL ${error}`);
  process.exit(1);
}
console.log("PASS sun-playerflow-backlog-view");
