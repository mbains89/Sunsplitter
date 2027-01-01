// Sunsplitter — sw.js
// SUN-OFFLINE-01: opens the game when there is no connection.
//
// - With a connection this changes nothing: every request goes to the site as it always did, and what comes back is what
//   the page gets. A new version of the game is never held back by an old copy.
// - Without one (or when the site itself answers with an error, or takes longer than SLOW ms) the page comes out of the
//   last complete copy, and so does everything that page asks for. Two versions are never mixed on purpose: a copy is used
//   only once every file in it has arrived (DONE), and an older copy goes only after that.
// - src/offline.js sends the list of the files that a page was built from, once the page has loaded. The site is asked whether
//   each of them is still the newest, so that a copy is all of one version; what hasn't changed isn't downloaded twice.
// - Pictures are kept as they are shown, and spoken lines (src/voices.js) as they are heard. There is no list of the others.
// - It asks this site only, reads no save and knows nothing about a run.

const CORE = "sunsplitter-core-";
const PICTURES = "sunsplitter-pictures-v1";
const DONE = "copy-is-complete";
const SLOW = 8000;
const fromCopy = new Set(); // pages that were opened from the copy
const newer = new Set(); // pages that came from the site and aren't the one in the copy: nothing out of it fits them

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
  // SUN-GEMINI-FULL-07: every one is asked for again, and not only the page. The names don't change with a new version, so the browser's
  // own older game.js would have gone in beside a newer page. The page has to want the same files.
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
  } catch (e) { // no room: the last copy stays as it was
    await caches.delete(name);
    return false;
  }
  for (const key of await caches.keys()) if (key.startsWith(CORE) && key !== name) await caches.delete(key);
  return true;
}

// The pictures that were on the page before this worker was there to see them.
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
  // Is there a whole copy? One kept earlier counts: with no connection nothing new can be fetched, and the game is still here.
  event.waitUntil(keeping.then(async kept => { if (port) port.postMessage({ kept: kept || (await copies()).length > 0 }); }));
});

// For a page that was opened from the copy: something the copy hasn't got is asked for once, and not waited on for ever.
function soon(request) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), SLOW);
  return fetch(request, { signal: stop.signal }).finally(() => clearTimeout(timer)); // one that has begun to arrive isn't cut off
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
  const kept = await caches.open(PICTURES), old = await kept.match(event.request);
  if (!fromCopy.has(event.clientId)) {
    // SUN-GEMINI-FULL-02: the browser stops this worker now and then, and the list of pages goes with it. For a picture that's kept, SLOW ms is the longest wait:
    // then the kept one is shown, and the new one goes on arriving for the next time.
    let timer;
    const slow = new Promise(resolve => { if (old) timer = setTimeout(resolve, SLOW); });
    const coming = fetch(event.request).then(async answer => {
      if (answer.status !== 200) return answer;
      const copy = answer.clone(), all = old && answer.clone().blob(), mark = stamp(copy);
      if (!mark || mark !== stamp(old)) event.waitUntil(kept.put(event.request, copy).catch(() => {})); // no room: the picture is shown and not kept
      await all;
      return answer;
    });
    event.waitUntil(coming.catch(() => {}));
    try {
      const answer = await Promise.race([coming, slow]);
      if (answer) return answer;
    } catch (e) { /* no connection: below */ } finally { clearTimeout(timer); }
  }
  return old || soon(event.request);
}

async function openFile(event) {
  if (fromCopy.has(event.clientId)) return await fromCore(event.request) || soon(event.request);
  try { return await fetch(event.request); } catch (e) {
    const copy = !newer.has(event.clientId) && await fromCore(event.request);
    if (copy) return copy;
    throw e; // the page says that part of it is missing, and offers to load again (index.html)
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
