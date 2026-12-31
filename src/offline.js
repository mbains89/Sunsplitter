// Sunsplitter — offline.js
// SUN-OFFLINE-01: once the game has loaded, asks sw.js to keep a copy that opens without a connection, and says so in the Menu.
// Nothing here is needed to play. Where the browser has no service worker, or the page is a file, or sw.js was not
// published with the game, the Menu line stays hidden and the game is what it always was. It reads and writes no save.

// The files this page was built from: the page itself, its scripts and stylesheets, and the fonts that those name.
function offlineFiles() {
  const page = new URL("./", document.baseURI).href;
  const tags = [...document.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="manifest"]')].map(el => el.src || el.href);
  const fonts = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules].filter(rule => rule instanceof CSSFontFaceRule)
    .flatMap(rule => [...rule.cssText.matchAll(/url\("?([^")]+)"?\)/g)].map(match => new URL(match[1], sheet.href || document.baseURI).href)));
  return [page, ...tags, ...fonts];
}

function showOfflineReady() {
  const line = document.getElementById("offline-line");
  if (line) line.classList.remove("hidden");
}

// Opened from the Home Screen, an iPhone keeps this game's storage apart from Safari's.
function openedFromHomeScreen() {
  return navigator.standalone === true;
}
function showHomeScreenNote() {
  const note = document.getElementById("home-screen-note");
  if (!note || !openedFromHomeScreen()) return;
  const played = [1, 2, 3].some(slot => { try { return !!readRawSave(slot); } catch (e) { return false; } });
  note.classList.toggle("hidden", played);
}

// SUN-SAFARI-SAVES-01: Safari clears what a site has kept once it has been used for seven days without a visit there. On the
// Home Screen it doesn't. So: in Safari on an iPhone, and nowhere else.
function showSafariNote() {
  const note = document.getElementById("safari-saves-note");
  if (note) note.classList.toggle("hidden", openedFromHomeScreen() || !/iPhone.*Version\/.*Safari/.test(navigator.userAgent));
}

async function keepOfflineCopy() {
  try {
    await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    const { active } = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    channel.port1.onmessage = event => { if (event.data && event.data.kept) showOfflineReady(); };
    const shown = performance.getEntriesByType("resource").map(entry => entry.name).filter(name => /\/images\//.test(name));
    active.postMessage({ keep: offlineFiles(), shown }, [channel.port2]);
  } catch (e) { /* the game plays as it always did */ }
}

(function wireOffline() {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function" || typeof navigator === "undefined") return;
  // Without a connection, a picture that this device never had is left out, and the words move up into its place.
  const picture = document.getElementById("scene-image"), wrap = document.getElementById("scene-image-wrap");
  if (picture && wrap && typeof picture.addEventListener === "function") {
    picture.addEventListener("error", () => { if (picture.getAttribute("src")) wrap.classList.add("picture-missing"); });
    picture.addEventListener("load", () => wrap.classList.remove("picture-missing"));
  }
  window.addEventListener("load", () => {
    showHomeScreenNote();
    showSafariNote();
    // After the title has settled, so that keeping the copy never competes with the first screen.
    if (navigator.serviceWorker && window.isSecureContext) setTimeout(keepOfflineCopy, 2500);
  });
})();
