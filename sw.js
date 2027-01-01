const CORE = "sunsplitter-core-";
const PICTURES = "sunsplitter-pictures-v1";
const DONE = "copy-is-complete";
const SLOW = 8000;
const fromCopy = new Set();
const newer = new Set();
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
async function copies() {
const done = [];
for (const name of (await caches.keys()).filter(key => key.startsWith(CORE)).sort().reverse()) {
if (await (await caches.open(name)).match(DONE)) done.push(name);
}
return done;
}
async function fromCore(request) {
const [name] = await copies();
return name ? (await caches.open(name)).match(request, { ignoreSearch: true }) : undefined;
}
const stamp = response => response ? response.headers.get("etag") || response.headers.get("last-modified") : null;
let keeping = null;
async function keepCopy(urls) {
const wanted = [...new Set(urls)].filter(url => new URL(url).origin === self.location.origin);
if (!wanted.length) return false;
const home = new URL("./", self.location).href;
const answers = await Promise.all(wanted.map(async url => [url, await fetch(url, { cache: "no-cache" })]));
if (answers.some(([, answer]) => !answer.ok)) return false;
const page = answers.find(([url]) => url === home);
const asks = page ? [...(await page[1].clone().text()).matchAll(/ (?:src|href)="((?:src|css)\/[^"]+)"/g)].map(match => new URL(match[1], home).href) : [];
if (asks.some(url => !wanted.includes(url))) return false;
const [last] = await copies(), old = last && await caches.open(last);
if (old && (await old.keys()).length === wanted.length + 1) {
const same = await Promise.all(answers.map(async ([url, answer]) => { const mark = stamp(answer); return mark && mark === stamp(await old.match(url)); }));
if (same.every(Boolean)) return true;
}
const name = CORE + String(Date.now()).padStart(15, "0"), next = await caches.open(name);
try {
for (const [url, answer] of answers) await next.put(url, answer);
await next.put(DONE, new Response("yes"));
} catch (e) {
await caches.delete(name);
return false;
}
for (const key of await caches.keys()) if (key.startsWith(CORE) && key !== name) await caches.delete(key);
return true;
}
async function keepShown(urls) {
const kept = await caches.open(PICTURES);
for (const url of urls.filter(url => new URL(url).origin === self.location.origin)) {
if (await kept.match(url)) continue;
const answer = await fetch(url, { cache: "force-cache" });
if (answer.status === 200) await kept.put(url, answer);
}
}
self.addEventListener("message", event => {
const data = event.data || {};
if (!Array.isArray(data.keep)) return;
keeping = (keeping || Promise.resolve()).then(() => keepCopy(data.keep)).catch(() => false);
if (Array.isArray(data.shown)) event.waitUntil(keepShown(data.shown).catch(() => {}));
const port = event.ports && event.ports[0];
event.waitUntil(keeping.then(async kept => { if (port) port.postMessage({ kept: kept || (await copies()).length > 0 }); }));
});
function soon(request) {
const stop = new AbortController();
setTimeout(() => stop.abort(), SLOW);
return fetch(request, { signal: stop.signal });
}
async function openPage(event) {
const copy = await fromCore(new URL("./", self.location).href);
let timer;
const slow = new Promise(resolve => { if (copy) timer = setTimeout(resolve, SLOW); });
let answer, failed;
try { answer = await Promise.race([fetch(event.request), slow]); } catch (e) { failed = e; }
clearTimeout(timer);
if (answer && (answer.status < 500 || !copy)) {
if (copy && stamp(answer) !== stamp(copy)) newer.add(event.resultingClientId);
return answer;
}
if (!copy) throw failed;
fromCopy.add(event.resultingClientId);
return copy;
}
async function openPicture(event) {
const kept = await caches.open(PICTURES);
if (!fromCopy.has(event.clientId)) {
try {
const answer = await (await kept.match(event.request) ? soon(event.request) : fetch(event.request));
if (answer.status === 200) {
const copy = answer.clone();
event.waitUntil((async () => {
const mark = stamp(copy);
if (!mark || mark !== stamp(await kept.match(event.request))) await kept.put(event.request, copy);
})().catch(() => {}));
}
return answer;
} catch (e) { }
}
return await kept.match(event.request) || soon(event.request);
}
async function openFile(event) {
if (fromCopy.has(event.clientId)) return await fromCore(event.request) || soon(event.request);
try { return await fetch(event.request); } catch (e) {
const copy = !newer.has(event.clientId) && await fromCore(event.request);
if (copy) return copy;
throw e;
}
}
self.addEventListener("fetch", event => {
const { request } = event, url = new URL(request.url);
if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
const path = url.pathname.slice(new URL("./", self.location).pathname.length);
if (request.mode === "navigate") {
if (path === "" || path === "index.html") event.respondWith(openPage(event));
} else if (/^(images|voices)\//.test(path)) event.respondWith(openPicture(event));
else if (/^(src|css|fonts)\//.test(path) || path === "app.webmanifest") event.respondWith(openFile(event));
});

