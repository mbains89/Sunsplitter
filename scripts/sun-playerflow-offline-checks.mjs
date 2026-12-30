// SUN-OFFLINE-01: the game opens without a connection, and with one nothing changes. Runs the real sw.js over small stand-ins for
// the browser's caches and network. Checks that:
//   1. with a connection the page and its files come from the site, never from the copy;
//   2. a copy is used only once every file in it has arrived, and a broken download leaves the last whole copy in place;
//   3. with no connection, or when the site answers 5xx, the page and all it asks for come from one copy;
//   4. a new version replaces the old copy, and an unchanged one is not written again;
//   5. pictures are kept as they are shown; other sites, saves and other methods are left alone;
//   6. the page names its manifest and icons, and they exist.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import { ROOT } from "./verify/shared.mjs";

const read = path => readFileSync(resolve(ROOT, path), "utf8");
const SITE = "https://game.test/", href = request => typeof request === "string" ? new URL(request, SITE).href : request.url;

const site = {}; let network = "ok", asked = [], puts = 0;
const stores = new Map(), handlers = {};
const open = async name => {
  if (!stores.has(name)) stores.set(name, new Map());
  const store = stores.get(name);
  return { match: async request => store.get(href(request))?.clone(), put: async (request, answer) => { puts++; store.set(href(request), answer.clone()); }, keys: async () => [...store.keys()] };
};
const context = vm.createContext({
  URL, Response, Headers, AbortController, Promise, Date, console, setTimeout: (fn, ms) => { const t = setTimeout(fn, Math.min(ms, 40)); return t; }, clearTimeout,
  caches: { keys: async () => [...stores.keys()], open, delete: async name => stores.delete(name) },
  fetch: async (request, options = {}) => {
    const url = href(request); asked.push(url);
    if (network === "hang") return new Promise((_, no) => options.signal?.addEventListener("abort", () => no(new Error("stopped"))));
    if (network === "off" || (network instanceof Set && network.has(url))) throw new TypeError("no connection");
    if (network === "bad") return new Response("bad gateway", { status: 502 });
    return url in site ? new Response(site[url], { status: 200, headers: { etag: `"${site[url]}"` } }) : new Response("", { status: 404 });
  }
});
context.self = { location: new URL("sw.js", SITE), addEventListener: (type, fn) => { handlers[type] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
vm.runInContext(read("sw.js"), context);

const ask = async (path, { mode = "no-cors", client = "page", method = "GET", next = "" } = {}) => {
  let answer = null; const waits = [];
  handlers.fetch({ request: { url: new URL(path, SITE).href, method, mode, headers: new Headers() }, clientId: client, resultingClientId: next, respondWith: a => { answer = a; }, waitUntil: p => waits.push(p) });
  if (!answer) return "left alone";
  try { const got = await answer; const text = got.status === 200 ? await got.text() : `status ${got.status}`; await Promise.all(waits); return text; } catch (e) { return "failed"; }
};
const page = next => ask("", { mode: "navigate", client: "", next });
const keep = (files, shown) => new Promise(done => { const waits = []; handlers.message({ data: { keep: files.map(f => SITE + f), shown }, ports: [{ postMessage: data => done(data.kept) }], waitUntil: p => waits.push(p) }); });
const cores = () => [...stores.keys()].filter(key => key.startsWith("sunsplitter-core-"));
const FILES = ["", "src/a.js", "css/b.css"], publish = version => { for (const file of FILES) site[SITE + file] = `${file || "page"} ${version}`; };

publish(1); site[SITE + "images/x.jpg"] = "picture x"; site[SITE + "images/y.jpg"] = "picture y";
network = "off"; assert.equal(await page("p0"), "failed", "there is no copy yet");
network = "ok"; assert.equal(await page("p1"), "page 1");
network = new Set([SITE + "css/b.css"]); assert.equal(await keep(FILES), false, "half a first download is called a copy"); assert.equal(cores().length, 0); network = "ok";
assert.equal(await keep(FILES, [SITE + "images/y.jpg"]), true); assert.equal(cores().length, 1);
const first = cores()[0]; puts = 0; assert.equal(await keep(FILES), true); assert.deepEqual([cores()[0], puts], [first, 0], "an unchanged copy is written again");
assert.equal(await ask("images/x.jpg"), "picture x");

network = "off";
assert.equal(await page("p2"), "page 1"); assert.equal(await ask("src/a.js?v=3", { client: "p2" }).then(t => t === "failed" || t === "src/a.js 1"), true);
assert.equal(await ask("src/a.js", { client: "p2" }), "src/a.js 1"); assert.equal(await ask("images/x.jpg", { client: "p2" }), "picture x"); assert.equal(await ask("images/y.jpg", { client: "p2" }), "picture y");
assert.equal(await ask("images/z.jpg", { client: "p2" }), "failed");
network = "bad"; assert.equal(await page("p3"), "page 1", "the site is down");
network = "hang"; assert.equal(await page("p4"), "page 1", "the site never answers"); assert.equal(await ask("images/z.jpg", { client: "p4" }), "failed", "a missing picture is not waited on for ever");

// A new version. The page that came from the old copy goes on being given the old files, and a new page gets the new ones.
network = "ok"; publish(2);
assert.equal(await ask("css/b.css", { client: "p2" }), "css/b.css 1"); assert.equal(await page("p5"), "page 2"); assert.equal(await ask("css/b.css", { client: "p5" }), "css/b.css 2");
network = new Set([SITE + "css/b.css"]); assert.equal(await keep(FILES), true, "the copy from before still counts"); assert.deepEqual(cores(), [first], "half a download replaced the copy");
network = "off"; assert.equal(await page("p6"), "page 1");
network = "ok"; await new Promise(done => setTimeout(done, 5)); assert.equal(await keep(FILES), true); assert.equal(cores().length, 1); assert.notEqual(cores()[0], first);
network = "off"; assert.equal(await page("p7"), "page 2"); assert.equal(await ask("src/a.js", { client: "p7" }), "src/a.js 2");

// The page that comes back wants a file that isn't in the list: a new version went up in between, and half of each is no copy.
network = "ok"; const now = cores()[0]; site[SITE] = `page 3 <script src="src/new.js"></script>`; assert.equal(await keep(FILES), true); assert.deepEqual(cores(), [now]);

asked = [];
assert.equal(await ask("https://elsewhere.test/a.js"), "left alone"); assert.equal(await ask("src/a.js", { method: "POST" }), "left alone"); assert.equal(await ask("notes.txt"), "left alone");
assert.deepEqual(asked, []);

const worker = read("sw.js"), html = read("index.html"), manifest = JSON.parse(read("app.webmanifest"));
assert.ok(!/localStorage|sunsplitter_/.test(worker) && !/setItem|persistSave/.test(read("src/offline.js")), "the offline copy touches a save");
assert.ok(!/https?:\/\//.test(worker), "the worker names a site");
for (const file of ["app.webmanifest", ...[...html.matchAll(/href="(icons\/app_icon[^"]+)"/g)].map(m => m[1]), ...manifest.icons.map(icon => icon.src)]) assert.ok(existsSync(resolve(ROOT, file)), file);
assert.match(html, /<link rel="manifest" href="app\.webmanifest">/); assert.match(html, /<link rel="apple-touch-icon" href="icons\/app_icon_180\.png">/);
assert.match(html, /<p id="offline-line" class="menu-chip hidden">/); assert.match(html, /<p id="home-screen-note" class="title-save-status hidden">/);
// SUN-SAFARI-SAVES-01: the line about Safari and a week away is for Safari on an iPhone, and not for the Home Screen.
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
for (const [userAgent, standalone, shown] of [[`${IPHONE} Version/18.0 Mobile/15E148 Safari/604.1`, false, true], [`${IPHONE} Version/18.0 Mobile/15E148 Safari/604.1`, true, false],
  [`${IPHONE} CriOS/131.0 Mobile/15E148 Safari/604.1`, false, false], ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", undefined, false]]) {
  let hidden = true;
  const note = { classList: { toggle: (_, on) => { hidden = on; } } };
  vm.runInNewContext(`${read("src/offline.js")}\nshowSafariNote();`, { navigator: { userAgent, standalone }, document: { getElementById: id => id === "safari-saves-note" ? note : null } });
  assert.equal(!hidden, shown, `the Safari line with standalone ${standalone} in ${userAgent}`);
}
const rules = read("netlify.toml").replace(/\s+/g, " ");
assert.ok(rules.includes('for = "/sw.js" [headers.values] Cache-Control = "no-cache"') && rules.includes('for = "/app.webmanifest" [headers.values] Content-Type = "application/manifest+json"'), "the site's own rules for the worker and the manifest");
console.log("PASS sun-playerflow-offline: the site first, one whole copy without it, pictures as they are shown, no save touched");
