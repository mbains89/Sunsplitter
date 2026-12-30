// Sunsplitter — turn.js
// SUN-THE-TURN-01 (Manraj 2026-12-30): how a screen plays on a phone. The picture stays. Under it stands as much of the text as there's room
// for, and each tap brings the next piece and lets the oldest go, so nothing scrolls. Then the buttons, with the order itself in bold.
// After the tap the old picture stays for a moment longer, with what you chose, what it did and whom it moved, and then the story goes on.
//
// It is only how the text is shown. The scenes, the paced reveal (src/engine.js), the Backlog and a save are as they were. "Show all" and
// the setting "Text: instant" still give the whole screen at once. A long scene isn't cut: it takes more taps.
// STATE WRITES: none.

let turnWhole = false; // the reader has asked for all of this screen

function turnOn() { return readTextPace() === "paced" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 1023px) and (orientation: portrait)").matches; }
function turnPicture() { const wrap = document.getElementById("scene-image-wrap"); return wrap?.classList.contains("visible") ? wrap : null; }

// The picture that the order was given under, to be kept while the answer is read.
function turnStill() {
  const wrap = turnPicture();
  return wrap && turnOn() && !wrap.classList.contains("picture-covered") ? document.getElementById("scene-image").currentSrc || "" : "";
}
function turnDropStill() { document.getElementById("turn-still")?.remove?.(); }

// Called after an order, once the new screen and the lines about the order are there.
function turnBegins(still) {
  turnWhole = false; turnSize = null;
  turnDropStill();
  document.getElementById("main").classList.toggle("turn", turnOn());
  if (!turnOn()) return;
  turnPieces();
  const made = document.getElementById("choice-made"), blocks = sceneRevealBlocks(), free = freeTimeOn();
  const replies = blocks.filter(p => p.classList.contains("choice-reply")).length;
  // With nobody's answer to read, what you chose stands over the first lines of the new screen, and takes no tap of its own.
  if (replies && replies < blocks.length) {
    // The answer has the screen to itself, whatever has been read before. A screen of faces waits behind it.
    sceneReveal = { blocks, shown: replies };
    blocks.forEach((p, index) => p.classList.toggle("reveal-hidden", index >= replies));
    if (free) { document.getElementById("app").classList.remove("free-time"); document.getElementById("free-time").classList.add("reveal-hidden"); }
    setSceneRevealChrome(true);
    const wrap = turnPicture();
    if (still && wrap && still !== document.getElementById("scene-image").src) {
      const img = document.createElement("img");
      img.id = "turn-still"; img.alt = ""; img.src = still;
      wrap.append(img);
    }
  }
  else if (sceneReveal) turnTogether(blocks, 0);
  turnFits();
}

// A tap brings enough to be worth it: short pieces come together. `from` is what was shown before the tap. The last piece comes with the buttons, on its own tap.
const TURN_WORDS_LEAST = 20, TURN_WORDS_MOST = 45;
let turnFresh = 1;
function turnTogether(blocks, from) {
  const words = p => p.textContent.trim().split(/\s+/).length;
  let shown = sceneReveal.shown, sum = blocks.slice(from, shown).reduce((n, p) => n + words(p), 0);
  while (turnOn() && !turnWhole && sum < TURN_WORDS_LEAST && shown < blocks.length - 1 && sum + words(blocks[shown]) <= TURN_WORDS_MOST) { sum += words(blocks[shown]); showRevealBlock(blocks[shown++]); }
  sceneReveal.shown = shown;
  turnFresh = shown - from;
}

// A paragraph that would push the picture off the screen comes in two or three pieces, between sentences. No word is left out.
function turnPieces() {
  const main = document.getElementById("main"), wrap = turnPicture(), text = document.querySelector("#story .scene-text");
  if (!wrap || !text || freeTimeOn()) return;
  const room = main.clientHeight + wrap.offsetHeight - 88 - (main.clientHeight + wrap.offsetHeight) * TURN_PICTURE_GOOD - (text.querySelector(".scene-head")?.offsetHeight || 0), waiting = !!sceneReveal;
  let cut = false;
  for (const p of [...text.querySelectorAll("p")]) {
    if (p.closest("#choice-made") || p.classList.contains("choice-reply") || !p.__line && p.children.length) continue;
    const hidden = p.classList.contains("reveal-hidden"); p.classList.remove("reveal-hidden");
    const pieces = Math.ceil((p.offsetHeight - (p.__line ? 24 : 0)) / (room - (p.__line ? 24 : 0)));
    p.classList.toggle("reveal-hidden", hidden);
    if (pieces < 2) continue;
    // The sentences, each with whether it's said aloud.
    const sentences = (p.__line ? p.__line.parts : [{ said: false, text: p.textContent }]).flatMap(part => (part.text.match(/[^.!?]+[.!?]*\s*/g) || [part.text]).map(one => ({ said: part.said, text: one.trim() })));
    const whole = sentences.reduce((sum, one) => sum + one.text.length, 0), groups = [[]];
    let sum = 0;
    for (const one of sentences) {
      if (groups.length < pieces && groups[groups.length - 1].length && sum + one.text.length / 2 > whole * groups.length / pieces) groups.push([]);
      groups[groups.length - 1].push(one); sum += one.text.length;
    }
    let last = p;
    groups.forEach((group, index) => {
      const piece = index ? p.cloneNode(false) : p;
      if (p.__line) {
        const parts = [];
        for (const one of group) { const end = parts[parts.length - 1]; if (end && end.said === one.said) end.text += ` ${one.text}`; else parts.push({ ...one }); }
        piece.innerHTML = spokenHtml({ who: p.getAttribute("data-who"), parts });
      } else piece.textContent = group.map(one => one.text).join(" ");
      if (index) { last.after(piece); last = piece; }
    });
    cut = true;
  }
  if (!cut || !waiting) return;
  const blocks = sceneRevealBlocks();
  sceneReveal = { blocks, shown: 1 };
  blocks.forEach((p, index) => p.classList.toggle("reveal-hidden", index >= 1));
}

// How tall the picture stands on this screen: as tall as it may, so long as the longest piece of the text fits under it. It's worked out
// once, so that the picture doesn't jump from one piece to the next. Only the buttons may take more room.
let turnSize = null;
const TURN_PICTURE_LEAST = 128, TURN_PICTURE_GOOD = 0.52; // px, and a part of the room between the bars
function turnFits(least = sceneReveal ? turnFresh : 1) {
  const main = document.getElementById("main"), game = document.getElementById("game-screen"), wrap = turnPicture();
  if (!turnOn() || turnWhole || !main || typeof document.querySelector !== "function") return;
  const text = document.querySelector("#story .scene-text"), app = document.getElementById("app");
  if (!text) return;
  const about = el => el.id === "choice-made" || el.classList.contains("choice-reply"), said = all => all.some(el => el.classList.contains("choice-reply"));
  const head = text.querySelector(".scene-head"), all = [...text.children].filter(el => el !== head), shown = () => all.filter(el => !el.classList.contains("reveal-hidden"));
  if (freeTimeOn()) {
    head?.classList.add("turn-past");
    if (!shown().some(el => !about(el))) return;
    if (sceneReveal) { finishSceneReveal("pointer"); }
    all.forEach(el => el.classList.toggle("turn-past", about(el)));
    document.getElementById("free-time").classList.remove("reveal-hidden");
    app.classList.add("free-time");
    turnDropStill(); turnPictureHeight(wrap, null); game.style.minHeight = ""; main.scrollTop = 0;
    return;
  }
  game.style.minHeight = "";
  const pad = 32, height = el => el.offsetHeight;
  const total = main.clientHeight + (wrap ? wrap.offsetHeight : 0);
  if (!turnSize) {
    turnPictureHeight(wrap, null);
    const full = wrap ? total * TURN_PICTURE_GOOD : 0;
    const hidden = all.filter(el => el.classList.contains("reveal-hidden"));
    hidden.forEach(el => el.classList.remove("reveal-hidden"));
    const answer = all.filter(about).reduce((sum, el) => sum + height(el), 0), longest = Math.max(0, ...all.filter(el => !about(el)).map(height)) + (head?.offsetHeight || 0);
    hidden.forEach(el => el.classList.add("reveal-hidden"));
    const fit = text => Math.max(TURN_PICTURE_LEAST, Math.min(full, total - pad - text - 46));
    turnSize = { answer: fit(answer), story: fit(longest) };
  }
  const parts = shown(), story = parts.filter(el => !about(el));
  parts.forEach(el => el.classList.remove("turn-past"));
  const overFirst = !said(all) && sceneReveal && sceneReveal.shown <= turnFresh; // what you chose, over the first lines
  if (story.length) { if (!overFirst) parts.filter(about).forEach(el => el.classList.add("turn-past")); turnDropStill(); }
  head?.classList.toggle("turn-past", !story.length); // the heading is the new scene's, not the answer's
  const keep = [...story], rest = () => game.offsetHeight;
  let tall = wrap ? turnSize[story.length ? "story" : "answer"] : 0;
  const room = () => total - pad - tall;
  // With the buttons there, the heading goes before the picture gets any smaller than it must.
  while (story.length && keep.length > least && rest() > room()) keep.shift().classList.add("turn-past");
  if (head && !sceneReveal && rest() > total - pad - Math.min(tall, TURN_PICTURE_LEAST + 40)) head.classList.add("turn-past");
  if (wrap && rest() > room()) tall = total - pad - rest() >= TURN_PICTURE_LEAST - 30 ? total - pad - rest() : TURN_PICTURE_LEAST;
  turnPictureHeight(wrap, wrap ? tall : null);
  game.style.minHeight = `${Math.max(0, total - pad - tall)}px`;
  main.scrollTop = 0;
}
function turnPictureHeight(wrap, px) {
  if (!wrap) return;
  wrap.classList.remove("minimized");
  wrap.classList.toggle("turn-sized", px !== null);
  if (px !== null) wrap.style.setProperty("--turn-picture", `${Math.round(px)}px`);
}

// "Show all", and going back to what has gone.
function turnShowWhole() {
  turnWhole = true;
  turnDropStill();
  document.getElementById("game-screen").style.minHeight = "";
  turnPictureHeight(turnPicture(), null);
  document.querySelectorAll("#story .turn-past").forEach(el => el.classList.remove("turn-past"));
}

// The first sentence of a button is the order. The rest says why, or what comes of it.
function turnOrders() {
  for (const btn of gameplayChoiceButtons()) {
    const label = typeof btn.querySelector === "function" && btn.querySelector(".choice-label"), first = label && label.firstChild;
    if (!first || first.nodeType !== 3) continue;
    const said = /^("[^"]*"|[^.!?]*[.!?]+)(\s+[\s\S]+)?$/.exec(first.data.trim());
    if (!said || !said[2]) { label.classList.add("choice-order"); continue; }
    const order = document.createElement("b");
    order.textContent = said[1];
    first.data = said[2] + " ";
    label.prepend(order);
  }
}

(function wireTurn() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  // A tap anywhere on the text goes on. A button, a link or a selection is left alone.
  document.addEventListener("click", event => {
    const at = event.target;
    if (!sceneReveal || !turnOn() || !at || typeof at.closest !== "function" || !at.closest("#main") || at.closest("button, a, summary, svg")) return;
    if (String(window.getSelection?.() || "")) return;
    advanceSceneReveal("pointer");
  });
})();
