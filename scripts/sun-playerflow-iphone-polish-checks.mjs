// SUN-IPHONE-POLISH-01 — how the game handles on a phone.
//   A. Source: the title's settings sit inside #title-settings behind the Settings button; the phone view writes no
//      run, save or ship memory; the choices cue is out of the tab order, because the choices themselves are in it.
//   B. In chromium and in webkit, at 390x664 and 320x568: the title opens with the settings away, and Settings opens
//      and closes them; the Commander form opens at its top with 44px fields; after the last Read on every choice
//      that fits under the paragraph is on screen, and the cue counts the rest and brings them in; a tap on the picture shows it whole and
//      Back returns to the same place; "Cover nudity" covers it there too; the ending's buttons do not touch;
//      What Remains shows a line for each person and opens the rest at a tap, with every word still there.
// CI installs both engines (sun-browser). An engine that is not installed says so and does not run.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const index = readFileSync(resolve(ROOT, "index.html"), "utf8");
const source = readFileSync(resolve(ROOT, "src/phone-view.js"), "utf8").replace(/\/\/.*$/gm, "");
const box = index.slice(index.indexOf('id="title-settings"'), index.indexOf('aria-label="Problem report"'));
for (const id of ["btn-show-costs", "btn-content-notice", "btn-text-pace", "btn-text-size", "btn-line-spacing", "btn-reading-font", "btn-sound", "btn-cover-nudity"]) {
  assert.ok(box.includes(`id="${id}"`), `A: ${id} is not inside the title's Settings`);
}
assert.ok(!/localStorage|persistSave|shipMemory|\bstate\b/.test(source), "A: src/phone-view.js must stay presentation only");
assert.ok(/id="choices-more"[^>]*aria-hidden="true"/.test(index) && /id="choices-more-btn"[^>]*tabindex="-1"/.test(index), "A: the choices cue must stay out of the tab order");
console.log("A: eight settings behind one button; the phone view writes nothing");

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
  if (!browser) { console.log(`B ${engine}: NOT_AVAILABLE (not installed here); this engine did not run`); continue; }
  try {
    for (const [width, height] of [[390, 664], [320, 568]]) {
      const at = `${engine} ${width}x${height}`;
      const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage();
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); });
      await page.reload({ waitUntil: "load" });

      // Title.
      assert.equal(await page.isVisible("#btn-text-size"), false, `${at}: the settings are open on the title`);
      await page.tap("#btn-title-settings");
      assert.equal(await page.isVisible("#btn-text-size"), true, `${at}: Settings did not open them`);
      await page.tap("#btn-title-settings");
      assert.equal(await page.isVisible("#btn-text-size"), false, `${at}: Settings did not close them`);
      // SUN-ONE-EVENING-01: a first run meets the form after the opening (scripts/sun-playerflow-one-evening-checks.mjs). It is the same form.
      await page.evaluate(() => { showCommanderCreate(); });
      const form = await page.evaluate(() => {
        const main = document.getElementById("main").getBoundingClientRect();
        // SUN-NEW-PLAYER-01: a first run is not offered the harder starts or the choice of ship. They are measured all the same.
        const later = ["commander-terms", "commander-ship"].map(id => document.getElementById(id).closest("label"));
        const first = later.every(label => label.getBoundingClientRect().height === 0);
        for (const label of later) label.classList.remove("hidden");
        return { first, top: document.getElementById("commander-create-title").getBoundingClientRect().top - main.top,
          small: [...document.querySelectorAll("#commander-create select, #commander-seal-group label")].filter(el => el.getBoundingClientRect().height < 44).length,
          own: [...document.querySelectorAll("#commander-create select")].filter(el => getComputedStyle(el).appearance !== "none").length };
      });
      assert.ok(form.top >= 0 && form.top < 160, `${at}: the Commander form did not open at its top (${form.top})`);
      assert.ok(form.first, `${at}: a first run is asked for terms and a ship`);
      assert.equal(form.small, 0, `${at}: a field in the Commander form is under 44px`);
      assert.equal(form.own, 0, `${at}: a list in the Commander form is left to the engine to paint, which can be pale text on white`);
      await page.evaluate(() => { cancelCommanderCreate(); });
      await page.tap("#btn-begin");
      await page.tap("#cinematic-skip");

      // The first scene, read to its choices.
      await page.waitForFunction(() => document.getElementById("scene-image").naturalWidth > 0);
      for (let n = 0; n < 30 && await page.isVisible("#reveal-next"); n++) { await page.tap("#reveal-next"); await page.waitForTimeout(60); }
      await page.waitForTimeout(900);
      const seen = await page.evaluate(() => {
        const edge = document.getElementById("main").getBoundingClientRect();
        const last = [...document.querySelectorAll("#story .scene-text > p")].pop().getBoundingClientRect();
        const choices = gameplayChoiceButtons().map(b => b.getBoundingClientRect());
        const all = choices.every(b => b.bottom - last.top <= edge.height), room = edge.height - (all ? 0 : choicesCueRoom());
        return { fits: choices.filter(b => b.bottom - last.top <= room).length, shown: choices.filter(b => b.bottom <= edge.bottom + 2).length,
          below: choicesBelow().below, all: choices.length, cue: !document.getElementById("choices-more").classList.contains("hidden") };
      });
      assert.ok(seen.shown >= seen.fits && seen.shown >= 1, `${at}: ${seen.shown} of the ${seen.fits} choices that fit are on screen`);
      assert.equal(seen.cue, seen.below > 0 && seen.below < seen.all, `${at}: the cue for choices below is wrong (${seen.shown} of ${seen.all} shown)`);

      // Text that arrives whole: no cue over it while the choices are all below. With one choice in, the cue counts
      // the other two and brings them in.
      await page.evaluate(() => { document.getElementById("main").scrollTop = 0; });
      await page.waitForTimeout(400);
      assert.equal(await page.isVisible("#choices-more-btn"), false, `${at}: the cue covers text that is still to be read`);
      await page.evaluate(() => { const main = document.getElementById("main"); main.scrollTop += gameplayChoiceButtons()[0].getBoundingClientRect().bottom - main.getBoundingClientRect().bottom + choicesCueRoom(); });
      await page.waitForFunction(() => !document.getElementById("choices-more").classList.contains("hidden"));
      assert.equal(await page.textContent("#choices-more-btn"), "2 more below", `${at}: the cue does not count the choices`);
      // SUN-IPHONE-POLISH-02: it is a bar the width of the choices, so it never sits on part of a line of one.
      const bar = await page.evaluate(() => {
        const cue = document.getElementById("choices-more-btn").getBoundingClientRect(), edge = document.getElementById("main").getBoundingClientRect().bottom;
        const shown = gameplayChoiceButtons().map(b => b.getBoundingClientRect()).filter(b => b.top + b.height / 2 <= edge - choicesCueRoom());
        return { side: Math.max(...shown.map(b => Math.max(cue.left - b.left, b.right - cue.right))), foot: Math.abs(cue.bottom - edge), height: cue.height - choicesCueRoom(), over: Math.max(...shown.map(b => b.bottom - cue.top)) };
      });
      assert.ok(bar.side <= 1 && bar.foot <= 1 && Math.abs(bar.height) <= 1 && bar.over <= 1, `${at}: the cue covers part of a choice (${JSON.stringify(bar)})`);
      for (let n = 0; n < 8 && await page.isVisible("#choices-more-btn"); n++) { await page.tap("#choices-more-btn"); await page.waitForTimeout(700); }
      assert.equal(await page.isVisible("#choices-more-btn"), false, `${at}: the cue never brought the last choice in`);

      // The picture.
      const place = await page.evaluate(() => document.getElementById("main").scrollTop);
      const tapPicture = async () => {
        const b = await page.evaluate(() => { const r = document.getElementById("scene-image-wrap").getBoundingClientRect(); return [r.left + 20, r.top + 20]; });
        await page.touchscreen.tap(...b);
        await page.waitForSelector("#plate-viewer.visible");
      };
      await tapPicture();
      const whole = await page.evaluate(() => { const r = document.getElementById("plate-viewer-image").getBoundingClientRect(); return [r.width, r.height, getComputedStyle(document.getElementById("plate-viewer-image")).objectFit]; });
      assert.ok(whole[0] >= width - 2 && whole[1] > height * 0.7 && whole[2] === "contain", `${at}: the picture is not shown whole and large (${whole})`);
      await page.tap("#plate-viewer-close");
      assert.equal(await page.isVisible("#plate-viewer"), false, `${at}: Back did not close the picture`);
      assert.ok(Math.abs(await page.evaluate(() => document.getElementById("main").scrollTop) - place) < 3, `${at}: Back lost the reader's place`);
      await page.evaluate(() => { setCoverNudity(true); setManagedImageSource(document.getElementById("scene-image"), "images/" + [...NUDITY_PICTURES][0]); });
      await page.waitForTimeout(450);
      await tapPicture();
      assert.ok(await page.evaluate(() => document.getElementById("plate-viewer-image").classList.contains("nudity-covered")), `${at}: Cover nudity does not reach the full-screen picture`);
      await page.keyboard.press("Escape");
      assert.equal(await page.isVisible("#plate-viewer"), false, `${at}: Escape did not close the picture`);

      // The ending's buttons.
      const gaps = await page.evaluate(() => {
        setCoverNudity(false); resolveEnding(); showScreen("ending"); showWhatRemains();
        const rows = [...document.querySelectorAll("#what-remains-screen > .btn")].map(b => b.getBoundingClientRect()).filter(b => b.height);
        return rows.slice(1).map((b, i) => Math.round(b.top - rows[i].bottom));
      });
      assert.ok(gaps.length >= 3 && Math.min(...gaps) >= 8, `${at}: buttons on What Remains touch (${gaps})`);
      // SUN-REMAINS-PAGE-01: one line each, the rest a tap away, and every word of it still there.
      const folds = await page.evaluate(() => {
        for (const who of ["lena", "elias", "mira", "amara"]) state.promises[who] = "kept";
        Object.assign(state.flags, { junctionChoice: "lena", lena_notes: "kept" }); state.romance.lena = true; showWhatRemains();
        const box = document.getElementById("what-remains-crew"), flat = text => text.replace(/\s+/g, " ").trim(), heads = [...box.querySelectorAll("summary")];
        return { whole: flat(box.textContent) === flat(crewEpilogues().join(" ")), open: [...box.querySelectorAll("details[open] > summary")].map(h => h.textContent.split(" ")[0]), count: heads.length,
          low: Math.min(...heads.map(h => h.getBoundingClientRect().height)), label: document.getElementById("btn-remains-folds").textContent };
      });
      assert.ok(folds.whole && folds.count >= 3 && folds.low >= 44, `${at}: What Remains lost words, or its lines are too small (${JSON.stringify(folds)})`);
      assert.deepEqual([folds.open, folds.label], [["Lena"], "Open all of it"], `${at}: who is open on What Remains`);
      await page.tap("#btn-remains-folds");
      assert.deepEqual(await page.evaluate(() => [remainsFolds().every(f => f.open), document.getElementById("btn-remains-folds").textContent]), [true, "Fold it up again"], `${at}: Open all of it`);
      await page.tap("#what-remains-crew summary");
      await page.waitForFunction(() => remainsFolds().some(f => !f.open) && document.getElementById("btn-remains-folds").textContent === "Open all of it");
      const wide = await page.evaluate(() => document.getElementById("main").scrollWidth - document.getElementById("main").clientWidth);
      assert.ok(wide <= 0, `${at}: What Remains runs off the side`);
      assert.deepEqual(errors, [], `${at}: page errors`);
      await page.context().close();
    }
    console.log(`B ${engine}: title, form, choices, picture and endings hold at two phone sizes`);
  } finally { await browser.close(); }
}
server.close();
console.log("PASS sun-playerflow-iphone-polish");
