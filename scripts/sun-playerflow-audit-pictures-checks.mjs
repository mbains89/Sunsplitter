// Audit of 2027-01-01, pictures and menus:
//   1. a picture that a scene takes from a table reaches the Gallery, has a sentence, and is covered with the others.
//   2. an ending's picture is read out as what it shows, on the ending and on What Remains.
//   3. the ship memory has room for every picture that the Gallery can show.
//   4. on a slow line the worker shows the picture it has kept, and never cuts off one that is arriving.
//   5. in Chromium: the list that the offline copy takes its pictures from has room for them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const game = loadGame(ROOT), read = code => JSON.parse(game.evaluate(`JSON.stringify((() => { ${code} })())`));

const tables = read(`
  const all = [...new Set([...Object.values(NIGHT_PLATES), BATHS_PLATES].flatMap(table => Object.values(table)))].map(src => src.slice(7, -4));
  return { all, missing: all.filter(stem => !galleryShowsStem(stem)), unworded: all.filter(stem => !PICTURE_WORDS.has(stem)),
    bare: all.filter(stem => /naked/.test(PICTURE_WORDS.get(stem)) && !pictureShowsNudity(galleryPlateSource(stem))) };`);
assert.ok(tables.all.length >= 15, "the tables of night and bath pictures were not read");
assert.deepEqual(tables.missing, [], "these pictures are shown in play and never reach the Gallery");
assert.deepEqual(tables.unworded, [], "these pictures have no sentence");
assert.deepEqual(tables.bare, [], "these nude pictures are not covered by Cover nudity in pictures");
console.log(`1: ${tables.all.length} pictures from tables reach the Gallery, have a sentence, and are covered when nude`);

const endings = read(`
  return [...new Set(Object.values(ENDING_ART))].map(src => {
    showScreen("ending"); setEndingArt(src);
    const ending = document.getElementById("ending-image").alt;
    showScreen("what-remains");
    return { src, words: PICTURE_WORDS.get(src.slice(7, -4)), ending, remains: document.getElementById("what-remains-image").alt };
  });`);
assert.ok(endings.length >= 8, "the ending pictures were not read");
for (const { src, words, ending, remains } of endings) assert.ok(words && ending === words && remains === words, `${src} is read out as "${ending}" and "${remains}"`);
console.log(`2: ${endings.length} ending pictures are read out as what they show, on both screens`);

const memory = read(`
  const stems = [...galleryRenderableStems()].filter(shipMemoryPlateStemAllowed), last = stems[stems.length - 1];
  localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify({ v: 1, runs: 40, plates: stems.slice(0, -1) }));
  showScreen("game"); setManagedImageSource(document.getElementById("scene-image"), galleryPlateSource(last));
  return { can: stems.length, kept: shipMemoryRead().plates.length, last: shipMemoryRead().plates.includes(last) };`);
assert.ok(memory.can > 256 && memory.kept === memory.can && memory.last, `the ship remembers ${memory.kept} pictures, and the Gallery can show ${memory.can}`);
console.log(`3: the ship remembers all ${memory.can} pictures that the Gallery can show`);

// The worker, over stand-ins for the browser's caches and network, with its 8 seconds made 40 ms. A picture takes 120 ms to arrive, after its first bytes.
const SITE = "https://game.test/", handlers = {}, store = new Map([[`${SITE}images/old.jpg`, new Response("kept", { headers: { etag: "1" } })]]);
const cache = { match: async request => store.get(request.url || request)?.clone(), put: async (request, answer) => { store.set(request.url, new Response(await answer.text(), { headers: answer.headers })); } };
const worker = vm.createContext({
  URL, Response, AbortController, Promise, clearTimeout, setTimeout: (go, ms) => setTimeout(go, Math.min(ms, 40)),
  caches: { keys: async () => [], open: async () => cache },
  self: { location: new URL("sw.js", SITE), addEventListener: (type, go) => { handlers[type] = go; } },
  fetch: async (request, { signal } = {}) => new Response(new ReadableStream({ start(out) {
    const end = setTimeout(() => { out.enqueue(new TextEncoder().encode("new")); out.close(); }, 120);
    signal?.addEventListener("abort", () => { clearTimeout(end); out.error(new Error("cut off")); });
  } }), { headers: { etag: "2" } })
});
vm.runInContext(readFileSync(resolve(ROOT, "sw.js"), "utf8"), worker);
const picture = async (name, clientId = "page") => {
  let answer; const waits = [], start = Date.now();
  handlers.fetch({ request: { url: `${SITE}images/${name}.jpg`, method: "GET", mode: "no-cors", headers: new Headers() }, clientId, respondWith: given => { answer = given; }, waitUntil: wait => waits.push(wait) });
  const text = await (await answer).text().catch(() => "cut off"), took = Date.now() - start;
  for (const wait of waits) await wait;
  return { text, took };
};
const late = await picture("old");
assert.equal(late.text, "kept", "a kept picture is not shown when the new one is slow to arrive");
assert.ok(late.took < 110, `the kept picture was waited on for ${late.took} ms`);
assert.equal(await store.get(`${SITE}images/old.jpg`).clone().text(), "new", "the slow picture is not kept for the next time");
assert.equal((await picture("first")).text, "new", "a slow picture that was never kept is cut off");
vm.runInContext(`fromCopy.add("copied")`, worker);
assert.equal((await picture("third", "copied")).text, "new", "a page opened from the copy cuts off a picture that is arriving");
console.log("4: on a slow line a kept picture is shown in its place, and no picture is cut off while it arrives");

const playwright = await loadPlaywright();
let browser = null;
try { browser = playwright && await playwright.chromium.launch(); } catch { /* not installed */ }
if (!browser) console.log("5: NOT_AVAILABLE (no browser here)");
else {
  const { server, home } = await serveGame();
  try {
    const page = await (await browser.newContext({ serviceWorkers: "block" })).newPage();
    await page.goto(home, { waitUntil: "load" });
    const listed = await page.evaluate(async () => {
      const ask = src => new Promise(done => { const img = new Image(); img.onload = img.onerror = done; img.src = src; });
      for (let i = 0; i < 20; i++) await ask(`images/light/vess.webp?${i}`);
      return performance.getEntriesByType("resource").filter(entry => /vess\.webp\?/.test(entry.name)).length;
    });
    assert.equal(listed, 20, "the browser's list of loaded files is full, and pictures fall off it");
    console.log("5: the pictures that load after all the game's files are still on the browser's list");
  } finally { await browser.close(); server.close(); }
}
