// SUN-LIGHT-LOAD-01, SUN-PICTURE-WORDS-01, SUN-PHONE-READABLE-01 — a quick first screen, light pictures, and a
// game that can be read at any size or read out.
//   A. Files: every picture in images/ has a light copy made from the picture as it is now, at the same size and
//      smaller. If this fails after a picture was added or replaced: python3 scripts/make-light-pictures.py
//   B. Engine: elements load the copy while everything else goes on naming the picture; every picture a scene can
//      show has a sentence that says what is in it.
//   C. In chromium and in webkit: a copy that will not load gives way to the picture; "Cover nudity" covers copies; a
//      late picture never leaves the last one standing; the notice is up, and its button counts, before the game has
//      arrived; Read on is read out; nothing is cut off at Safari's 150% and 200% zoom; sideways, the title has its
//      buttons on the first screen.
// CI installs both engines (sun-browser). An engine that is not installed says so and does not run.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright } from "./check-helpers.mjs";

const at = (...parts) => resolve(ROOT, ...parts);

function jpegSize(data) {
  for (let i = 2; i < data.length;) {
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
    i += 2 + data.readUInt16BE(i + 2);
  }
  return null;
}
// The plain lossy container only, which is what the tool writes.
function webpSize(data) {
  assert.equal(data.toString("latin1", 12, 16), "VP8 ", "not a plain WebP");
  return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
}

const pictures = readdirSync(at("images")).filter(name => name.endsWith(".jpg")).map(name => name.slice(0, -4));
const copies = readdirSync(at("images/light"));
const record = JSON.parse(readFileSync(at("artifacts/light-pictures.json"), "utf8"));
const again = "run python3 scripts/make-light-pictures.py";
assert.deepEqual([...copies].sort(), pictures.map(name => `${name}.webp`).sort(), `images/light/ does not match images/; ${again}`);
let full = 0, light = 0;
for (const name of pictures) {
  const master = readFileSync(at("images", `${name}.jpg`)), copy = readFileSync(at("images/light", `${name}.webp`));
  assert.equal(record[name], createHash("sha256").update(master).digest("hex"), `${name}.jpg has changed since its light copy was made; ${again}`);
  assert.deepEqual(webpSize(copy), jpegSize(master), `${name}: the light copy is another size`);
  assert.ok(copy.length < master.length, `${name}: the light copy is not lighter`);
  full += master.length; light += copy.length;
}
console.log(`A: ${pictures.length} light copies match their pictures, ${(light / 1e6).toFixed(1)} MB for ${(full / 1e6).toFixed(1)} MB`);

const engine = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const img = document.getElementById("scene-image");
  setManagedImageSource(img, "images/shower_mira.jpg");
  return {
    asked: img.__ssManagedSource, loads: img.src, back: masterPicture(img.src), full: masterPicture("https://x.test/a/" + img.src),
    other: [lightPicture(""), lightPicture("blob:x"), lightPicture("images/light/vess.webp")],
    nude: [pictureShowsNudity(img.src), pictureShowsNudity("images/light/vess.webp")],
    unworded: [...galleryRenderableStems()].filter(stem => !PICTURE_WORDS.has(stem) && !/^Portrait of /.test(imageAlternative("images/" + stem + ".jpg"))),
    wrong: [...PICTURE_WORDS].filter(([, words]) => !/^[A-Z][^_]{10,110}\\.$/.test(words)).map(([stem]) => stem),
    strangers: Object.keys(PLATE_FACES).filter(src => {
      const words = PICTURE_WORDS.get(src.slice(7, -4));
      return words && ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess", "rourke"].some(who => words.includes(crewFirstName(who)) && !PLATE_FACES[src].includes(who));
    }),
    gone: [...PICTURE_WORDS.keys()]
  };
})())`));
assert.equal(engine.asked, "images/shower_mira.jpg");
assert.equal(engine.loads, "images/light/shower_mira.webp");
assert.equal(engine.back, engine.asked);
assert.equal(engine.full, "https://x.test/a/images/shower_mira.jpg");
assert.deepEqual(engine.other, ["", "blob:x", "images/light/vess.webp"]);
assert.deepEqual(engine.nude, [true, false], "the nudity list does not know a light copy");
assert.deepEqual(engine.unworded, [], "these pictures need a sentence in src/picture-words.js that says what they show");
assert.deepEqual(engine.wrong, [], "a sentence in src/picture-words.js is too short, too long or not a sentence");
assert.deepEqual(engine.strangers, [], "src/picture-words.js names someone PLATE_FACES does not see in the picture");
assert.deepEqual(engine.gone.filter(stem => !pictures.includes(stem)), [], "src/picture-words.js describes a picture that is not there");
console.log(`B: elements load the copies, the rest of the game names the pictures; ${engine.gone.length} pictures have a sentence`);

const playwright = await loadPlaywright();
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
const held = new Map(); // path -> the promise it waits for
let missing = "";
const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html";
  const file = at(path);
  await held.get(path);
  if (path === missing || !file.startsWith(ROOT + sep) || !statSync(file, { throwIfNoEntry: false })) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${server.address().port}/`;
const hold = path => { let open; held.set(path, new Promise(go => { open = go; })); return () => { held.delete(path); open(); }; };

for (const engineName of ["chromium", "webkit"]) {
  let browser = null;
  try { browser = playwright && await playwright[engineName].launch(); } catch { /* not installed */ }
  if (!browser) { console.log(`C ${engineName}: NOT_AVAILABLE (not installed here); this engine did not run`); continue; }
  const say = text => `${engineName}: ${text}`;
  const open = async (width, height, known = true) => {
    const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true })).newPage();
    if (known) await page.addInitScript(() => localStorage.setItem("sunsplitter_tone_ack_v1", "1"));
    return page;
  };
  try {
    // Someone new: the notice is there and its button counts while a script is still on its way.
    const fresh = await open(390, 664, false);
    const arrive = hold("src/engine.js");
    const loaded = fresh.goto(url, { waitUntil: "load" });
    loaded.catch(() => {}); // or a failure below closes the browser, and this one is reported in its place
    // Until the styles are here nothing is painted, but the driver calls every button visible and would tap it. The notice takes the loading line away.
    await fresh.waitForFunction(() => document.querySelector("#tone-screen .btn") && !document.getElementById("boot-line"), null, { timeout: 10000 });
    assert.ok(await fresh.locator("#tone-screen .btn").isVisible(), say("the loading line went, and the notice isn't there"));
    // force: a tap at the button's place. The usual wait for it to hold still counts animation frames, and Safari's engine can hold those back while a script is awaited.
    await fresh.click("#tone-screen .btn", { force: true });
    assert.equal(await fresh.locator("#tone-screen .btn").textContent(), "Loading", say("an early tap gets no answer"));
    arrive();
    await loaded;
    await fresh.locator("#title-screen").waitFor({ state: "visible", timeout: 10000 });
    assert.deepEqual(await fresh.evaluate(() => [localStorage.getItem("sunsplitter_tone_ack_v1"), document.querySelector("#tone-screen .btn").textContent, document.querySelector("#tone-screen .btn").hasAttribute("aria-disabled")]),
      ["1", "I am 18 or over", false], say("an early tap was not carried through"));
    await fresh.close();

    const page = await open(390, 664);
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => { resetRunState(); showScreen("game"); showScene("wake"); });
    const picture = () => page.evaluate(() => { const img = document.getElementById("scene-image"); return [img.currentSrc.split("/images/")[1], img.naturalWidth > 0, img.classList.contains("nudity-covered"), getComputedStyle(img).opacity]; });
    const show = name => page.evaluate(src => { setManagedImageSource(document.getElementById("scene-image"), src); }, `images/${name}.jpg`);
    const shown = () => page.waitForFunction(() => getComputedStyle(document.getElementById("scene-image")).opacity === "1", null, { timeout: 5000 });
    const settled = name => page.waitForFunction(end => { const img = document.getElementById("scene-image"); return img.currentSrc.endsWith(end) && img.complete && img.naturalWidth > 0; }, name);
    // Late: the last picture goes dark, then the new one is shown.
    await settled("light/medical_bay.webp");
    const deliver = hold("images/light/hydroponics.webp");
    await show("hydroponics");
    await page.waitForFunction(() => getComputedStyle(document.getElementById("scene-image")).opacity === "0", null, { timeout: 5000 });
    deliver();
    await settled("light/hydroponics.webp");
    await shown();
    // Missing, and covered when it is on the list.
    missing = "images/light/shower_mira.webp";
    await page.evaluate(() => setCoverNudity(true));
    await show("shower_mira");
    await settled("images/shower_mira.jpg");
    await shown(); // Safari's engine can call a picture complete just before the page hears that it's there
    assert.deepEqual(await picture(), ["shower_mira.jpg", true, true, "1"], say("a missing copy did not give way to its picture, covered"));
    missing = "";
    await show("shower_sela");
    await settled("light/shower_sela.webp");
    assert.equal((await picture())[2], true, say("a light copy is not covered"));
    await page.evaluate(() => setCoverNudity(false));

    // Read out.
    await page.evaluate(() => showScene("wake"));
    const spoken = () => page.evaluate(() => document.getElementById("reveal-announcer").textContent);
    assert.equal(await spoken(), "", say("a new scene starts with something already said"));
    const second = await page.evaluate(() => turnPages[1].els.map(el => el.textContent).join(" "));
    await page.evaluate(() => { document.getElementById("reveal-next").focus(); readOnFromControl({ detail: 1 }); });
    assert.equal(await spoken(), second, say("Read on does not read the new paragraph out"));
    const cursor = await page.evaluate(() => { const next = sceneReveal.blocks[sceneReveal.shown]; showAllFromControl({ detail: 1 }); return [document.activeElement === next, document.getElementById("reveal-announcer").textContent]; });
    assert.deepEqual(cursor, [true, ""], say("Show all does not leave the reading cursor on the first new paragraph"));

    // Safari's zoom narrows the page. Everything that can be pressed stays on it.
    for (const [width, height] of [[260, 443], [195, 332]]) {
      await page.setViewportSize({ width, height });
      for (const [name, prepare] of [
        ["the title", () => { showTitleScreen(); }],
        ["the Commander", () => { showCommanderCreate(); }],
        ["a scene", () => { hideCommanderCreate(); showScreen("game"); showScene("wake"); }],
        ["the menu", () => { openMenuSheet(); }],
        ["the crew", () => { closeMenuSheet(); toggleCrewPanel(); }]
      ]) {
        await page.evaluate(prepare);
        const off = await page.evaluate(() => [...document.querySelectorAll("button, select, h1, h2, #commander-create label")].filter(el => {
          if (!el.getClientRects().length || el.closest(".sr-only")) return false;
          const box = el.getBoundingClientRect();
          return box.left < -1 || box.right > innerWidth + 1;
        }).map(el => el.id || el.textContent.trim().slice(0, 30)));
        assert.deepEqual(off, [], say(`cut off on ${name} at ${width}px`));
        if (name === "a scene") assert.ok(await page.locator("#btn-menu").isVisible(), say(`no Menu at ${width}px`));
      }
      await page.evaluate(() => toggleCrewPanel());
    }

    // Sideways.
    await page.setViewportSize({ width: 750, height: 342 });
    await page.evaluate(() => showTitleScreen());
    assert.ok(await page.evaluate(() => document.getElementById("btn-begin").getBoundingClientRect().bottom <= innerHeight), say("sideways, Begin is not on the title's first screen"));
    await page.evaluate(() => { showScreen("game"); showScene("wake"); openCrewSheet("lena"); });
    assert.ok(await page.evaluate(() => document.getElementById("crew-sheet-portrait-wrap").getBoundingClientRect().height >= 200), say("sideways, a person's picture is a stamp"));
    console.log(`C ${engineName}: early notice, light pictures with their fallback, late pictures, Read on read out, two zooms, sideways`);
  } finally { await browser.close(); }
}
server.close();
console.log("PASS sun-playerflow-light-load");
