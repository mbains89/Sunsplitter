#!/usr/bin/env node
// SUN-BROWSER-BOT-01 — real-browser random full runs (manual tool; CI has no Playwright).
//
// Plays complete runs in Chromium the way a player does: title → commander → intro → story → ending →
// What Remains. Reports page errors, console errors, failed requests, broken plates, empty story,
// horizontal overflow, renders with no enabled choice, scene loops, and (with --chaos) drift after
// reloading mid-run and pressing Continue. Exits 1 when anything is found.
//
//   node scripts/sun-browser-bot.mjs [--runs 5] [--viewport desktop|phone|iphone13] [--input mouse|keys|tab]
//                                    [--chaos] [--cover-nudity] [--text-size largest] [--line-spacing open]
//                                    [--reading-font opendyslexic]
//                                    [--seed 1]   (--input touch also accepted)
//
//   --input keys  choices by digit keys, dialogs by focus + Enter
//   --input tab   every button reached by Tab only (keyboard-only evidence for ROADMAP §11 / 0.36)
//   --input touch every press is a tap (touch events)
//   --chaos       per choice: ~4% reload + Continue, ~3% open Crew, ~3% resize the viewport (phone/
//                 tablet/desktop/landscape sizes); state must survive each, and choices must stay on screen
//   --cover-nudity  SUN-NUDITY-FILTER-01 (L-040): play with the reader setting on. On every story screen the
//                 scene picture must be blurred when it is on the engine's list (NUDITY_UNCOVERED if not),
//                 and must not stay blurred once a picture that is off the list has loaded (COVER_STUCK)
//   --text-size / --line-spacing  SUN-READER-TYPE-01: play with the reader setting stored before load
//                 (standard|large|larger|largest, standard|relaxed|open). On every story screen the scene
//                 text must compute at that step (TYPE_NOT_APPLIED) and must not overflow sideways (TYPE_OVERFLOW)
//   --reading-font  SUN-READER-FONT-01: play with the Font setting stored before load (standard|opendyslexic).
//                 On every story screen the scene text must be in that typeface (FONT_NOT_APPLIED); overflow as above
//
// SUN-PACED-REVEAL-01: scenes arrive a paragraph at a time. While "Read on" shows, the bot reads on
// the way its input mode would (tap/click the passage or Read on, Space/Enter/→, Tab to Read on),
// sometimes presses Show all, and flags choices shown early, a reveal that never ends, and a resume
// that replays the reveal (--chaos reloads mid-reveal too). It waits out the settle guard before picking.
//
// SUN-READON-SCROLL-01: after every Read on (tap, click, Space/Enter/→ or Tab + Enter) the bot waits
// for #main to stop scrolling and flags READON_BLIND when the paragraph it revealed is not on screen:
// as much of it as fits must sit inside the visible part of #main, above the sticky Read on bar.
// It used to check only the reveal state, so it passed while a 390x664 phone showed nothing new on
// 221 of 403 taps. `--viewport iphone13` is that phone (Playwright's iPhone 13: 390x664, touch).
//
// Playwright resolves from SUNSPLITTER_PLAYWRIGHT_MODULE (path to index.js), then `playwright`,
// then the global npm root.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const RUNS = Number(opt("--runs", "5"));
const VIEWPORT = opt("--viewport", "desktop");
const INPUT = opt("--input", "mouse");
const CHAOS = args.includes("--chaos");
const COVER_NUDITY = args.includes("--cover-nudity");
const TEXT_SIZE = opt("--text-size", "standard");
const LINE_SPACING = opt("--line-spacing", "standard");
const TYPE_SCALE = { size: { standard: 1, large: 1.15, larger: 1.3, largest: 1.5 }[TEXT_SIZE], leading: { standard: 1, relaxed: 1.13, open: 1.28 }[LINE_SPACING] };
if (!TYPE_SCALE.size || !TYPE_SCALE.leading) throw new Error(`unknown --text-size ${TEXT_SIZE} or --line-spacing ${LINE_SPACING}`);
const READING_FONT = opt("--reading-font", "standard");
if (!["standard", "opendyslexic"].includes(READING_FONT)) throw new Error(`unknown --reading-font ${READING_FONT}`);
let seed = Number(opt("--seed", "1"));
const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
// Dev-server noise, not game defects: the manifest that only exists inside a built private package.
// Generic "Failed to load resource" console lines carry no URL; the response handler reports every
// failed request by URL instead, so those lines are dropped rather than double-counted.
const NOISE = /PRIVATE_PACKAGE_MANIFEST\.json|^Failed to load resource/;

async function loadPlaywright() {
  const candidates = [];
  if (process.env.SUNSPLITTER_PLAYWRIGHT_MODULE) candidates.push(pathToFileURL(resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE)).href);
  candidates.push("playwright");
  try { candidates.push(pathToFileURL(createRequire(join(execSync("npm root -g", { encoding: "utf8" }).trim(), "x")).resolve("playwright")).href); } catch {}
  for (const candidate of candidates) {
    try { const mod = await import(candidate); return mod.default || mod; } catch {}
  }
  throw new Error("Playwright not found; set SUNSPLITTER_PLAYWRIGHT_MODULE to its index.js");
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer(async (req, res) => {
  const path = resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!path.startsWith(ROOT + sep)) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(path); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const { chromium, devices } = await loadPlaywright();
const browser = await chromium.launch();
const DEVICE = { phone: devices["Pixel 7"], iphone13: devices["iPhone 13"] }[VIEWPORT];
const contextOptions = { ...(DEVICE || { viewport: { width: 1440, height: 900 } }), ...(INPUT === "touch" ? { hasTouch: true } : {}) };
const RESIZES = [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 720, height: 450 }];
const findings = new Map();
const note = (kind, detail) => { if (!NOISE.test(detail)) findings.set(`${kind} | ${detail}`, (findings.get(`${kind} | ${detail}`) || 0) + 1); };
// The story fingerprint leaves out a choice's reply (proposed L-057): it opens the screen once,
// is never saved, and a reload or Continue shows the scene without it.
const SNAPSHOT = () => JSON.stringify([state.scene, state.survivors, state.supplies, state.integrity, state.cohesion,
  state.dead.slice().sort(), (() => {
    const story = document.getElementById("story").cloneNode(true);
    story.querySelectorAll(".choice-reply").forEach(p => p.remove());
    return story.textContent.slice(0, 120);
  })()]);
const ORDER = ["new-run-confirm", "commander-create", "tutorial-overlay", "crew-sheet", "what-remains-screen",
  "ending-screen", "cinematic-screen", "game-screen", "title-screen", "tone-screen"];
let incomplete = 0;
let revealPresses = 0, blindPresses = 0;
let coveredScreens = 0;
// The newest shown paragraph against the part of #main the reader can see (above a sticky Read on bar).
const READON_SEEN = () => {
  const main = document.getElementById("main");
  const controls = document.getElementById("reveal-controls");
  const ps = [...document.querySelectorAll("#story .scene-text > p")].filter(p => !p.classList.contains("reveal-hidden"));
  const p = ps[ps.length - 1];
  if (!p) return null;
  const mb = main.getBoundingClientRect();
  const top = Math.max(mb.top, 0);
  let bottom = Math.min(mb.bottom, window.innerHeight);
  if (!controls.classList.contains("hidden") && controls.getClientRects().length) {
    const cb = controls.getBoundingClientRect();
    if (cb.top < bottom && cb.bottom > top) bottom = Math.min(bottom, cb.top);
  }
  const box = p.getBoundingClientRect();
  const visible = Math.max(0, Math.min(box.bottom, bottom) - Math.max(box.top, top));
  return { shown: ps.length, visible: Math.round(visible), height: Math.round(box.height), room: Math.round(bottom - top),
    ok: visible >= Math.min(box.height, bottom - top) - 2, size: `${window.innerWidth}x${window.innerHeight}` };
};
const REVEAL_SETTLE_WAIT = 420; // engine REVEAL_SETTLE_MS is 350

for (let run = 0; run < RUNS; run++) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  let where = "?";
  page.on("console", m => { if (m.type() === "error") note("console", `${m.text().slice(0, 160)} @${where}`); });
  page.on("pageerror", e => note("pageerror", `${String(e.message).slice(0, 160)} @${where}`));
  page.on("response", r => { if (r.status() >= 400) note(`http${r.status()}`, r.url().replace(/^.*?:\d+\//, "")); });
  page.on("dialog", d => { note("dialog", d.message().slice(0, 80)); d.dismiss(); });
  if (TEXT_SIZE !== "standard" || LINE_SPACING !== "standard") await page.addInitScript(([size, spacing]) => { try { localStorage.setItem("sunsplitter_text_size_v1", size); localStorage.setItem("sunsplitter_line_spacing_v1", spacing); } catch (e) { /* storage blocked */ } }, [TEXT_SIZE, LINE_SPACING]);
  if (READING_FONT !== "standard") await page.addInitScript(font => { try { localStorage.setItem("sunsplitter_reading_font_v1", font); } catch (e) { /* storage blocked */ } }, READING_FONT);
  if (COVER_NUDITY) await page.addInitScript(() => { try { localStorage.setItem("sunsplitter_cover_nudity_v1", "1"); } catch (e) { /* storage blocked */ } });
  await page.goto(base);
  const visible = id => page.evaluate(id => { const e = document.getElementById(id); if (!e) return false; const s = getComputedStyle(e); return !e.classList.contains("hidden") && s.display !== "none" && s.visibility !== "hidden" && e.getClientRects().length > 0; }, id);
  const press = async selector => {
    if (INPUT === "tab") {
      let reached = false;
      for (let t = 0; t < 40 && !reached; t++) {
        reached = await page.evaluate(s => document.activeElement === document.querySelector(s), selector);
        if (!reached) await page.keyboard.press("Tab");
      }
      if (!reached) { note("TAB_UNREACHABLE", `${selector} @${where}`); await page.focus(selector).catch(() => {}); }
      await page.keyboard.press("Enter");
    } else if (INPUT === "keys") {
      await page.focus(selector).catch(() => {});
      await page.keyboard.press("Enter");
    } else if (INPUT === "touch") {
      await page.tap(selector, { timeout: 2000 }).catch(e => note("tapfail", `${selector} @${where}: ${e.message.split("\n")[0].slice(0, 100)}`));
    } else {
      await page.click(selector, { timeout: 2000 }).catch(e => note("clickfail", `${selector} @${where}: ${e.message.split("\n")[0].slice(0, 100)}`));
    }
  };
  let steps = 0, ended = false, noExit = 0, same = 0, previous = "", expectResume = null, reloads = 0, resizes = 0;
  let revealSteps = 0, revealScene = "", reveals = 0;
  const readOn = async () => {
    // keys mode stays on digit-key play: read on from the passage only (Show all via the keyboard
    // lands focus on the first choice, where digits keep native handling; tab mode covers it).
    const all = INPUT !== "keys" && rnd() < 0.15;
    const control = all ? "#reveal-all" : "#reveal-next";
    const shownBefore = await page.evaluate(() => [...document.querySelectorAll("#story .scene-text > p")].filter(p => !p.classList.contains("reveal-hidden")).length);
    if (INPUT === "keys") {
      await page.focus("#story").catch(() => {});
      await page.keyboard.press([" ", "Enter", "ArrowRight"][Math.floor(rnd() * 3)]);
    } else if (INPUT === "tab") await press(control);
    else if (!all && rnd() < 0.5) {
      // Tap/click the passage itself: "anywhere on the story area" reads on.
      // Tap near the top of the passage, as a reader does. Since L-059 the sticky Read on bar
      // sits over the bottom of #main while text waits, and a tap there also reads on, but
      // Playwright will not tap #story at a point another element covers. Once #main has scrolled,
      // the top of the passage is off screen, so tap 12px under the top of what #main shows.
      const position = await page.evaluate(() => ({ x: 16, y: Math.max(12, Math.round(document.getElementById("main").getBoundingClientRect().top - document.getElementById("story").getBoundingClientRect().top) + 12) }));
      if (INPUT === "touch") await page.tap("#story", { timeout: 2000, position }).catch(e => note("tapfail", `#story @${where}: ${e.message.split("\n")[0].slice(0, 100)}`));
      else await page.click("#story", { timeout: 2000, position }).catch(e => note("clickfail", `#story @${where}: ${e.message.split("\n")[0].slice(0, 100)}`));
    } else await press(control);
    reveals++; revealPresses++;
    await page.waitForTimeout(40);
    if (!all) {
      // Read on must show what it revealed. Give a smooth scroll time to land before judging.
      let seen = await page.evaluate(READON_SEEN);
      for (let k = 0, last = -1, still = 0; seen && !seen.ok && k < 40 && still < 3; k++) {
        await page.waitForTimeout(40);
        const top = await page.evaluate(() => document.getElementById("main").scrollTop + document.getElementById("main").clientHeight * 1e4);
        still = top === last ? still + 1 : 0; last = top;
        seen = await page.evaluate(READON_SEEN);
      }
      if (seen && seen.shown > shownBefore && !seen.ok) {
        blindPresses++;
        note("READON_BLIND", `${where} paragraph ${seen.shown}: ${seen.visible}/${seen.height}px on screen, ${seen.room}px of room @${seen.size}`);
      }
    }
    const done = await page.evaluate(() => document.getElementById("reveal-controls").classList.contains("hidden"));
    if (done) await page.waitForTimeout(REVEAL_SETTLE_WAIT);
  };
  while (steps++ < 900 && !ended) {
    await page.waitForTimeout(30);
    const screen = await page.evaluate(order => {
      const vis = id => { const e = document.getElementById(id); if (!e) return false; const s = getComputedStyle(e); return !e.classList.contains("hidden") && s.display !== "none" && s.visibility !== "hidden" && e.getClientRects().length > 0; };
      return { on: order.find(vis) || "none", scene: (typeof state !== "undefined" && state.scene) || "",
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 1 };
    }, ORDER);
    where = screen.scene || screen.on;
    if (screen.overflowX) note("overflowX", `${screen.on}:${screen.scene}`);
    switch (screen.on) {
      case "tone-screen": await page.mouse.click(10, 10); await page.keyboard.press("Enter"); continue;
      case "title-screen":
        if (expectResume) {
          if (!(await visible("btn-resume"))) { note("RESUME_MISSING", JSON.parse(expectResume)[0]); expectResume = null; steps = 900; continue; }
          await press("#btn-resume"); await page.waitForTimeout(150);
          const after = await page.evaluate(`(${SNAPSHOT.toString()})()`);
          if (after !== expectResume) note("RESUME_DRIFT", `${expectResume.slice(0, 200)} -> ${after.slice(0, 200)}`);
          // A resumed scene arrives whole: no replayed reveal.
          if (await visible("reveal-controls")) note("RESUME_REPLAYED_REVEAL", JSON.parse(after)[0]);
          expectResume = null;
        } else await press("#btn-begin");
        continue;
      case "new-run-confirm":
        // SUN-NEW-RUN-SLOT-01 (O-3(A)): the slot picker starts on the first empty slot; with every slot
        // in use nothing is selected and Start is disabled, so pick slot 1 first.
        if (await page.evaluate(() => document.getElementById("new-run-ok").disabled)) {
          if (INPUT === "tab" || INPUT === "keys") { await page.focus("#new-run-slot-1").catch(() => {}); await page.keyboard.press("Space"); }
          else if (INPUT === "touch") await page.tap("#new-run-row-1", { timeout: 2000 }).catch(() => {});
          else await page.click("#new-run-row-1", { timeout: 2000 }).catch(() => {});
        }
        await press("#new-run-ok"); continue;
      case "commander-create": await page.fill("#commander-callsign", "Test").catch(() => {}); await press("#commander-create-ok"); continue;
      case "cinematic-screen": await press(rnd() < 0.5 ? "#cinematic-skip" : "#cinematic-next"); continue;
      case "tutorial-overlay": await press("#tutorial-dismiss"); continue;
      case "crew-sheet": await press("#crew-sheet-close"); continue;
      case "ending-screen": if (await visible("btn-what-remains")) await press("#btn-what-remains"); else ended = true; continue;
      case "what-remains-screen": ended = true; continue;
      case "game-screen": {
        const info = await page.evaluate(() => {
          const buttons = [...document.querySelectorAll("#choices .choice-btn")];
          const img = document.getElementById("scene-image");
          const shown = e => !!e && getComputedStyle(e).display !== "none" && e.getClientRects().length > 0;
          return { count: buttons.length,
            enabled: buttons.map((b, i) => (!b.disabled && !b.classList.contains("disabled")) ? i : -1).filter(i => i >= 0),
            story: (document.getElementById("story").textContent || "").length,
            pending: shown(document.getElementById("reveal-controls")),
            choicesShown: shown(document.getElementById("choices")),
            type: (() => { const t = document.querySelector("#story .scene-text"); if (!t) return null; const cs = getComputedStyle(t), root = parseFloat(getComputedStyle(document.documentElement).fontSize);
              return { size: parseFloat(cs.fontSize) / root, leading: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize), opendyslexic: /^"?OpenDyslexic"?,/.test(cs.fontFamily),
                overflow: Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, document.getElementById("main").scrollWidth - document.getElementById("main").clientWidth) }; })(),
            img: img && img.getAttribute("src") ? { src: img.getAttribute("src"), ok: img.complete ? img.naturalWidth > 0 : null,
              listed: typeof pictureShowsNudity === "function" && pictureShowsNudity(img.getAttribute("src")),
              blurred: getComputedStyle(img).filter.includes("blur") } : null };
        });
        if (!info.story) note("emptyStory", screen.scene);
        if (info.type) {
          if (Math.abs(info.type.size - 1.02 * TYPE_SCALE.size) > 0.005 || Math.abs(info.type.leading - 1.72 * TYPE_SCALE.leading) > 0.01) note("TYPE_NOT_APPLIED", `${info.type.size.toFixed(3)}rem / ${info.type.leading.toFixed(3)} @${screen.scene}`);
          if (info.type.opendyslexic !== (READING_FONT === "opendyslexic")) note("FONT_NOT_APPLIED", `@${screen.scene}`);
          if (info.type.overflow > 0) note("TYPE_OVERFLOW", `${info.type.overflow}px @${screen.scene} ${page.viewportSize().width}x${page.viewportSize().height}`);
        }
        if (COVER_NUDITY && info.img) {
          if (info.img.blurred) coveredScreens++;
          if (info.img.listed && !info.img.blurred) note("NUDITY_UNCOVERED", `${info.img.src} @${screen.scene}`);
          if (!info.img.listed && info.img.blurred && info.img.ok) {
            // The cover lifts in the picture's load event, which can trail `complete` by a task: look once more.
            await page.waitForTimeout(200);
            const still = await page.evaluate(() => { const i = document.getElementById("scene-image"); return !!i && getComputedStyle(i).filter.includes("blur") && !pictureShowsNudity(i.getAttribute("src") || ""); });
            if (still) note("COVER_STUCK", `${info.img.src} @${screen.scene}`);
          }
        } else if (!COVER_NUDITY && info.img && info.img.blurred) note("COVERED_WHILE_OFF", `${info.img.src} @${screen.scene}`);
        if (info.img && info.img.ok === false) note("brokenImage", `${info.img.src} @${screen.scene}`);
        if (info.pending) {
          // Paced reveal: read on until the choices appear. Reveal presses do not spend the step budget.
          steps--;
          if (info.choicesShown) note("REVEAL_CHOICES_EARLY", screen.scene);
          if (screen.scene !== revealScene) { revealScene = screen.scene; revealSteps = 0; }
          if (++revealSteps > 40) { note("REVEAL_STUCK", screen.scene); steps = 900; continue; }
          if (CHAOS && rnd() < 0.04) { expectResume = await page.evaluate(`(${SNAPSHOT.toString()})()`); await page.reload(); reloads++; continue; }
          await readOn();
          continue;
        }
        if (!info.choicesShown && info.count) note("CHOICES_HIDDEN", screen.scene);
        if (!info.enabled.length) {
          if (++noExit > 20) { note("NO_EXIT", `${screen.scene} (${info.count} choices, none enabled)`); steps = 900; }
          await page.waitForTimeout(100); continue;
        }
        noExit = 0;
        if (screen.scene === previous) { if (++same > 60) { note("LOOP", screen.scene); steps = 900; continue; } } else { same = 0; previous = screen.scene; }
        if (CHAOS && rnd() < 0.04) { expectResume = await page.evaluate(`(${SNAPSHOT.toString()})()`); await page.reload(); reloads++; continue; }
        if (CHAOS && rnd() < 0.03 && await visible("btn-crew")) { await page.click("#btn-crew").catch(() => {}); continue; }
        if (CHAOS && rnd() < 0.03) {
          // Resize / rotate / zoom-equivalent viewport change mid-scene must not touch state.
          const before = await page.evaluate(`(${SNAPSHOT.toString()})()`);
          const size = RESIZES[Math.floor(rnd() * RESIZES.length)];
          await page.setViewportSize(size); resizes++;
          await page.waitForTimeout(120);
          const after = await page.evaluate(`(${SNAPSHOT.toString()})()`);
          if (after !== before) note("RESIZE_DRIFT", `${size.width}x${size.height} @${screen.scene}`);
          const offscreen = await page.evaluate(() => [...document.querySelectorAll("#choices .choice-btn")].some(b => { const r = b.getBoundingClientRect(); return r.width === 0 || r.right > window.innerWidth + 1; }));
          if (offscreen) note("CHOICE_CLIPPED", `${size.width}x${size.height} @${screen.scene}`);
          continue;
        }
        const pick = info.enabled[Math.floor(rnd() * info.enabled.length)];
        if (INPUT === "tab") {
          await page.evaluate(i => { document.querySelectorAll("[data-bot-target]").forEach(e => e.removeAttribute("data-bot-target")); document.querySelectorAll("#choices .choice-btn")[i].setAttribute("data-bot-target", "1"); }, pick);
          await press("[data-bot-target]");
        } else if (INPUT === "touch") await page.locator("#choices .choice-btn").nth(pick).tap({ timeout: 2000 }).catch(e => note("tapfail", `choice ${pick} @${screen.scene}: ${e.message.split("\n")[0].slice(0, 100)}`));
        else if (INPUT === "keys" && pick < 9) await page.keyboard.press(String(pick + 1));
        else await page.locator("#choices .choice-btn").nth(pick).click({ timeout: 2000 }).catch(e => note("clickfail", `choice ${pick} @${screen.scene}: ${e.message.split("\n")[0].slice(0, 100)}`));
        continue;
      }
      default:
        note("unknownScreen", `${screen.on} @${screen.scene}`); await page.waitForTimeout(200);
        if (steps > 40) steps = 900;
    }
  }
  const end = await page.evaluate(() => ({ scene: typeof state !== "undefined" ? state.scene : "", dead: typeof state !== "undefined" ? state.dead.length : 0, title: ((document.getElementById("ending-title") || {}).textContent || "").trim() }));
  if (!ended) { incomplete++; note("INCOMPLETE", `run ${run} stopped at ${end.scene}`); }
  console.log(`run ${run} ${VIEWPORT}/${INPUT}${CHAOS ? "/chaos" : ""}: steps=${steps} reveals=${reveals} reloads=${reloads} resizes=${resizes} ended=${ended} ending="${end.title.slice(0, 40)}" dead=${end.dead}`);
  await context.close();
}
await browser.close();
server.close();
for (const [finding, count] of findings) console.log(`FINDING ${finding}${count > 1 ? ` (x${count})` : ""}`);
console.log(`${findings.size ? "FAIL" : "PASS"} sun-browser-bot: ${RUNS - incomplete}/${RUNS} runs reached an ending; ${revealPresses} read-on press(es), ${blindPresses} blind;${COVER_NUDITY ? ` nudity covered on ${coveredScreens} screen sample(s);` : ""}${TEXT_SIZE !== "standard" || LINE_SPACING !== "standard" ? ` text ${TEXT_SIZE}/${LINE_SPACING};` : ""}${READING_FONT !== "standard" ? ` font ${READING_FONT};` : ""} ${findings.size} finding(s)`);
process.exit(findings.size ? 1 : 0);
