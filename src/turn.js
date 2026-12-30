// Sunsplitter — turn.js
// SUN-THE-TURN-01 (Manraj 2026-12-30): how a screen plays on a phone, held upright. The picture stays, whole and large. Under it stands one page of
// the text: as many pieces as there's room for. A tap anywhere turns the page, and nothing scrolls. The last page has the buttons, and there the
// picture gives them the room that they need.
//
//   the answer     what you chose, what it did, whom it moved, and what they said to it, under the picture that it was said in
//   the pages      the heading on the first; what you chose stands there too when nobody answered it
//   the last page  the last piece of the text, what you can ask, and the buttons
//
// It is only how the text is shown. The scenes, the Backlog and a save are as they were, and the paced reveal (src/engine.js) still knows how far
// you've read. "Show all" and the setting "Text: instant" give the whole screen at once, to scroll. A long scene isn't cut: it has more pages.
// STATE WRITES: none.

const TURN_PICTURE_GOOD = 0.46, TURN_PICTURE_LEAST = 128; // a part of the room between the bars, and px: with the buttons it's never less than that
const TURN_PAD = 32, TURN_BAR = 46; // px: the space round the text, and the line with "Read on"
let turnPages = null; // [{ els, answer, maps, last }] while this screen is shown in pages
let turnAt = 0;
let turnHeld = false; // an order is being carried out: what it did has still to be printed (makeChoice)

function turnOn() { return readTextPace() === "paced" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 1023px) and (orientation: portrait)").matches; }
function turnPicture() { const wrap = document.getElementById("scene-image-wrap"); return wrap?.classList.contains("visible") ? wrap : null; }
function turnText() { return document.querySelector("#story .scene-text"); }
// A map or the plan of the ship stands over the text in place of a picture. It isn't there while the answer to the last order is read.
function turnMaps() { const text = turnText(); return [...text.parentElement.children].slice(0, [...text.parentElement.children].indexOf(text)).filter(el => el.id !== "free-time"); }
function turnRoom() { return document.getElementById("main").clientHeight + (turnPicture()?.offsetHeight || 0) - TURN_PAD; }
function turnTall(els) { return els.reduce((sum, el) => sum + el.getBoundingClientRect().height + (parseFloat(getComputedStyle(el).marginBottom) || 0), 0); }

// The picture that the order was given under, to be kept while the answer is read.
function turnStill() {
  const wrap = turnPicture();
  return wrap && turnOn() && !wrap.classList.contains("picture-covered") ? document.getElementById("scene-image").currentSrc || "" : "";
}
function turnDropStill() { document.getElementById("turn-still")?.remove?.(); }

// Called when a new screen is there, with the lines about the order that led to it.
function turnBegins(still) {
  turnPages = null; turnAt = 0;
  turnDropStill();
  const on = turnOn(), text = on && turnText();
  document.getElementById("main").classList.toggle("turn", on);
  if (!text) return;
  if (freeTimeOn() && text.querySelector(".choice-reply")) {
    // The faces wait until the answer has been read, under the picture as on any screen.
    document.getElementById("app").classList.remove("free-time");
    document.getElementById("free-time").classList.add("reveal-hidden");
  }
  const room = turnRoom(), wrap = turnPicture();
  document.getElementById("main").classList.remove("turn-tight");
  turnCut(text, room, wrap);
  turnLay();
  const answer = turnPages[0]?.answer;
  if (answer && still && wrap && still !== document.getElementById("scene-image").src) {
    const img = document.createElement("img");
    img.id = "turn-still"; img.alt = ""; img.src = still;
    wrap.append(img);
  }
  turnShow("setting");
}
function turnKnown(page) { const words = page.els.filter(el => el.tagName === "P"); return words.length > 0 && words.every(p => hasReadBefore(p.textContent)); }

// The pieces that the text comes in.
function turnCut(text, room, wrap) {
  const all = [...text.querySelectorAll(":scope > p")], replies = all.filter(p => p.classList.contains("choice-reply")), made = document.getElementById("choice-made");
  if (!freeTimeOn()) turnPieces(all.filter(p => !replies.includes(p)), room - (wrap ? room * TURN_PICTURE_GOOD : 0) - TURN_BAR);
  // An answer stands under what you chose, and a long one goes on over the page.
  turnPieces(replies, Math.max(110, room - (wrap ? TURN_PICTURE_LEAST : 0) - TURN_BAR - 20 - (made ? turnTall([made]) : 0)));
  // The buttons are many, or long: only the end of the last piece stands over them, three lines at least.
  const last = text.lastElementChild;
  if (last?.tagName === "P" && !freeTimeOn()) turnPieces([last], Math.max(84, room - (wrap ? TURN_PICTURE_LEAST : 0) - turnButtons(true)));
}
// How much room the buttons take, before they're shown; tight is the closer setting, for when they're many.
function turnButtons(tight = false) {
  const main = document.getElementById("main"), all = ["choices", "hold-it", "posts-board"].map(id => document.getElementById(id)).filter(Boolean), waiting = all.map(el => el.classList.contains("reveal-pending"));
  all.forEach(el => el.classList.remove("reveal-pending")); main.classList.toggle("turn-tight", tight);
  const tall = turnTall(all);
  all.forEach((el, at) => el.classList.toggle("reveal-pending", waiting[at])); main.classList.remove("turn-tight");
  return tall;
}

// Which pieces stand on which page.
function turnLay() {
  const text = turnText(), wrap = turnPicture(), all = [...text.children], room = turnRoom();
  all.forEach(el => el.classList.remove("reveal-hidden", "turn-past"));
  const head = all.find(el => el.classList.contains("scene-head")), made = all.find(el => el.id === "choice-made");
  const replies = all.filter(el => el.classList.contains("choice-reply")), story = all.filter(el => el !== head && el !== made && !replies.includes(el));
  turnPages = [];
  if (replies.length) {
    let els = [made].filter(Boolean), left = room - TURN_BAR - (wrap ? TURN_PICTURE_LEAST : 0) - turnTall(els);
    for (const p of replies) {
      if (els.some(el => el !== made) && turnTall([p]) > left) { turnPages.push({ els, answer: true }); els = []; left = room - TURN_BAR - (wrap ? TURN_PICTURE_LEAST : 0); }
      els.push(p); left -= turnTall([p]);
    }
    turnPages.push({ els, answer: true });
  }
  if (freeTimeOn()) { turnPages.push({ els: story, last: true }); return; }
  const page = Math.max(120, room - (wrap ? room * TURN_PICTURE_GOOD : 0) - TURN_BAR), last = story.pop(), maps = turnTall(turnMaps());
  let els = [replies.length ? null : made, head].filter(Boolean), left = page - turnTall(els), some = false;
  // A map is read first, with the heading and what fits under it. It comes back over the buttons where there's room for both.
  if (maps && turnTall([...els, ...story, last].filter(Boolean)) + maps + turnButtons() + 20 > room) {
    left -= maps;
    while (story.length && turnTall([story[0]]) <= left) { left -= turnTall([story[0]]); els.push(story.shift()); }
    turnPages.push({ els, maps: true }); els = []; left = page;
  }
  // A line or two that would be left over for a page of their own come onto this one, and the picture gives them the room.
  const spare = wrap ? room * 0.14 : 0;
  for (const [at, p] of story.entries()) {
    if (some && turnTall([p]) > left && turnTall(story.slice(at)) > left + spare) { turnPages.push({ els }); els = []; left = page; }
    els.push(p); left -= turnTall([p]); some = true;
  }
  // The last piece comes with the buttons: on the same page as the ones before it where that leaves the picture large enough.
  const tail = last ? [last] : [], small = wrap ? Math.max(TURN_PICTURE_LEAST, room * TURN_PICTURE_GOOD * 0.72) : 0;
  const together = !some || turnTall([...els, ...tail]) + turnButtons() + 20 <= room - small;
  if (!together) { turnPages.push({ els }); els = []; }
  turnPages.push({ els: [...els, ...tail], last: true, maps: maps > 0 && turnTall([...els, ...tail]) + maps + turnButtons(true) + 10 <= room });
}

// "Read on", or a tap on the text. Pages that this browser has shown before are passed over (SUN-READ-BEFORE-01), but never the first.
function turnNext(source) {
  if (turnAt >= turnPages.length - 1) return false;
  do turnAt++; while (turnAt < turnPages.length - 1 && turnKnown(turnPages[turnAt]));
  turnShow(source);
  return true;
}
function turnShow(source) {
  const now = turnPages[turnAt], wrap = turnPicture(), main = document.getElementById("main"), game = document.getElementById("game-screen"), blocks = sceneRevealBlocks();
  const passed = new Set(turnPages.slice(0, turnAt + 1).flatMap(page => page.els)), first = now.els.find(el => el.tagName === "P");
  if (!now.answer) turnDropStill();
  if (now.last) {
    sceneReveal = { blocks, shown: blocks.length };
    finishSceneReveal(source, first);
  } else {
    blocks.forEach(p => p.classList.toggle("reveal-hidden", !passed.has(p))); // what hasn't been read yet: a named sound waits for its words (src/audio.js)
    sceneReveal = { blocks, shown: blocks.filter(p => passed.has(p)).length };
    setSceneRevealChrome(true);
    if (source !== "setting") sayRevealed(now.els);
  }
  turnMaps().forEach(el => el.classList.toggle("turn-past", !now.maps));
  if (now.last && freeTimeOn()) return turnFaces();
  for (const el of turnText().children) el.classList.toggle("turn-past", !now.els.includes(el));
  for (const el of now.els) { el.classList.remove("reveal-hidden", "reveal-fade"); if (source !== "setting" && !revealPrefersReducedMotion()) { void el.offsetWidth; el.classList.add("reveal-fade"); } }
  game.style.minHeight = "";
  main.classList.remove("turn-tight");
  const room = turnRoom(), good = room * TURN_PICTURE_GOOD;
  let rest = game.offsetHeight;
  if (now.last && rest > room - (wrap ? TURN_PICTURE_LEAST : 0)) { main.classList.add("turn-tight"); turnPairs(); rest = game.offsetHeight; }
  const tall = wrap ? Math.max(TURN_PICTURE_LEAST, Math.min(good, room - rest)) : 0;
  turnPictureHeight(wrap, wrap ? tall : null);
  game.style.minHeight = `${Math.max(0, room - tall)}px`;
  main.scrollTop = 0;
}
// Short buttons stand two in a row, when there are many: "Ask Lena.", "Ask Elias."
function turnPairs() {
  const short = gameplayChoiceButtons().map(btn => btn.textContent.trim().length <= 20 ? btn : null);
  for (let i = 0; i < short.length - 1; i++) if (short[i] && short[i + 1]) { short[i].classList.add("turn-half"); short[++i].classList.add("turn-half"); }
}
// Free time: the faces, and one line of the story.
function turnFaces() {
  for (const el of turnText().children) el.classList.toggle("turn-past", el.tagName !== "P" || el.classList.contains("choice-reply"));
  document.getElementById("free-time").classList.remove("reveal-hidden");
  document.getElementById("app").classList.add("free-time");
  turnPictureHeight(turnPicture(), null);
  document.getElementById("game-screen").style.minHeight = "";
  document.getElementById("main").scrollTop = 0;
}
// Something was asked: the question and the answer stand over the buttons.
function turnAsked(els) {
  if (!turnPages) return;
  turnPages = [{ els, last: true }]; turnAt = 0;
  turnShow("setting");
}
function turnPictureHeight(wrap, px) {
  if (!wrap) return;
  wrap.classList.remove("minimized");
  wrap.classList.toggle("turn-sized", px !== null);
  if (px !== null) wrap.style.setProperty("--turn-picture", `${Math.round(px)}px`);
}

// "Show all", and a run that's opened again: the whole screen, to scroll.
function turnShowWhole() {
  if (!turnPages) return;
  turnPages = null;
  turnDropStill();
  document.getElementById("game-screen").style.minHeight = "";
  turnPictureHeight(turnPicture(), null);
  for (const el of [...turnMaps(), ...turnText().children]) el.classList.remove("turn-past");
}

// A paragraph that would push the picture off the screen comes in two or three pieces, between sentences. No word is left out.
function turnPieces(all, room) {
  for (const p of [...all]) {
    if (!p.__line && p.children.length) continue;
    const hidden = p.classList.contains("reveal-hidden"); p.classList.remove("reveal-hidden");
    const pieces = Math.ceil((p.offsetHeight - (p.__line ? 24 : 0)) / (room - (p.__line ? 24 : 0)));
    p.classList.toggle("reveal-hidden", hidden);
    if (pieces < 2) continue;
    // The sentences, each with whether it's said aloud.
    const sentences = (p.__line ? p.__line.parts : [{ said: false, text: p.textContent }]).flatMap(part => part.text.match(/.+?(?:[.!?]+["')\]]*(?=\s|$)|$)/gs).map(one => ({ said: part.said, text: one.trim() })));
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
        piece.__line = { who: p.getAttribute("data-who"), parts };
        piece.innerHTML = spokenHtml(piece.__line);
      } else piece.textContent = group.map(one => one.text).join(" ");
      if (index) { last.after(piece); last = piece; }
    });
  }
}

// A button's words: the order, and the rest.
function turnOrder(words) { const said = /^("[^"]*"|[^.!?]*[.!?]+)(\s+[\s\S]+)?$/.exec(words); return said ? [said[1], said[2] || ""] : [words, ""]; }
// The first sentence of a button is the order. The rest says why, or what comes of it.
function turnOrders() {
  for (const btn of gameplayChoiceButtons()) {
    const label = typeof btn.querySelector === "function" && btn.querySelector(".choice-label"), first = label && label.firstChild;
    if (!first || first.nodeType !== 3) continue;
    const said = turnOrder(first.data.trim());
    if (!said[1]) { label.classList.add("choice-order"); continue; }
    const order = document.createElement("b");
    order.textContent = said[0];
    first.data = `${said[1]} `;
    label.prepend(order);
  }
}

(function wireTurn() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  // A tap anywhere on the text goes on. A button, a link or a selection is left alone.
  document.addEventListener("click", event => {
    const at = event.target;
    if (!sceneReveal || !turnPages || !at || typeof at.closest !== "function" || !at.closest("#main") || at.closest("button, a, summary, svg")) return;
    if (String(window.getSelection?.() || "")) return;
    turnNext("pointer");
  });
  // Turned on its side there is no room for pages. Held upright again, or in larger letters, the pages are laid out anew, at the piece that was being read.
  let width = window.innerWidth, height = window.innerHeight;
  window.addEventListener?.("resize", () => {
    if (!turnPages || (window.innerWidth === width && Math.abs(window.innerHeight - height) < 60)) return;
    width = window.innerWidth; height = window.innerHeight;
    turnAgain();
  });
})();
function turnAgain() {
  if (!turnPages) return;
  if (!turnOn()) { if (sceneReveal) finishSceneReveal("setting"); document.getElementById("main").classList.remove("turn"); return turnShowWhole(); }
  const piece = turnPages[turnAt].els.find(el => el.tagName === "P");
  turnCut(turnText(), turnRoom(), turnPicture());
  turnLay();
  turnAt = Math.max(0, turnPages.findIndex(page => page.els.includes(piece)));
  turnShow("setting");
}
