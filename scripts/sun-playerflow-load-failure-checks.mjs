// SUN-LOAD-FAILURE-01 — a page with a missing file says so, and never starts a broken game.
//   A. Source: the watcher is inline and comes before the first stylesheet and script, so it sees every failure.
//   B. Chromium at phone size, one fault at a time: a dropped script, a 502, a script cut off halfway and a
//      dropped stylesheet each cover the game, focus Reload, and leave the save as it was; Reload recovers.
//      A complete page, and a picture that fails, show nothing.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
const watcher = html.indexOf("watchGameFiles");
assert.ok(watcher > 0, "the watcher is in index.html");
assert.ok(watcher < html.indexOf('rel="stylesheet"') && watcher < html.indexOf("<script src="), "it comes before every file it watches");

// Cut in the middle of a function's head, past the halfway mark. Exactly half can land in a comment between two
// functions, and that half still parses: the watcher can't see such a cut, and doesn't claim to.
function cutInside(body) {
  const at = body.indexOf("\nfunction ", Math.floor(body.length / 2));
  assert.ok(at > 0, "there is a function past the halfway mark");
  return body.subarray(0, body.indexOf("(", at) + 1);
}

async function loadChromium() {
  try {
    if (process.env.SUNSPLITTER_PLAYWRIGHT_MODULE) return (await import(pathToFileURL(resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE)).href)).chromium;
    return createRequire(import.meta.url)("playwright").chromium;
  } catch { return null; }
}

const chromium = await loadChromium();
if (!chromium) {
  console.log("B: NOT_AVAILABLE (no Playwright here); the browser half did not run");
} else {
  let fault = null; // { path, how: "drop" | "502" | "cut" }
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html";
    const file = resolve(ROOT, path);
    if (fault && fault.path === path && fault.how === "drop") return request.socket.destroy();
    if (fault && fault.path === path && fault.how === "502") return response.writeHead(502).end("bad gateway");
    let body;
    try { if (!file.startsWith(ROOT + sep)) throw new Error("outside"); body = readFileSync(file); } catch { return response.writeHead(404).end(); }
    if (fault && fault.path === path && fault.how === "cut") body = cutInside(body);
    response.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(body);
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
    const covered = () => page.evaluate(() => {
      const box = document.getElementById("load-failure");
      if (!box) return null;
      const r = box.getBoundingClientRect(), b = box.querySelector("button");
      return { full: r.width === innerWidth && r.height === innerHeight, focus: document.activeElement === b, tap: b.getBoundingClientRect().height >= 44,
        inert: document.getElementById("app").hasAttribute("inert"), top: box.contains(document.elementFromPoint(195, 30)), text: box.textContent, boxes: document.querySelectorAll("#load-failure").length };
    });
    const open = async next => { fault = next; await page.goto(url, { waitUntil: "load" }); };

    await open(null);
    assert.equal(await covered(), null, "a complete page shows nothing");
    await page.evaluate(() => { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); beginFreshCampaign({ persist: true }); });
    await open(null); // leaving the live run saves it once more; from here on nothing should write
    const saves = () => page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /save/.test(k)).sort().map(k => [k, localStorage.getItem(k)])));
    const before = await saves();
    assert.ok(before.length > 100, "there is a run to protect");

    const faults = [["src/state.js", "drop"], ["src/validate.js", "drop"], ["src/engine-save.js", "502"], ["src/scenes-30.js", "drop"], ["src/engine.js", "cut"], ["css/style.css", "drop"]];
    for (const [path, how] of faults) {
      const at = `${path} (${how})`;
      await open({ path, how });
      const seen = await covered();
      assert.ok(seen, `${at}: nothing was said`);
      assert.deepEqual({ ...seen, text: undefined }, { full: true, focus: true, tap: true, inert: true, top: true, boxes: 1, text: undefined }, at);
      assert.match(seen.text, /did not download.*saved runs are safe/, at);
      assert.equal(await saves(), before, `${at}: the save changed`);
      fault = null;
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#load-failure button")]);
      assert.equal(await covered(), null, `${at}: Reload did not recover`);
      assert.equal(await saves(), before, `${at}: the save changed on Reload`);
    }
    await open({ path: "images/ship_exterior_2.jpg", how: "drop" });
    assert.equal(await covered(), null, "a missing picture is not a missing game");
    console.log(`B: ${faults.length} faults covered and recovered, the save untouched; a missing picture and a complete page show nothing`);
  } finally { await browser.close(); server.close(); }
}
console.log("PASS sun-playerflow-load-failure");
