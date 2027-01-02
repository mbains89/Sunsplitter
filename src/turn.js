// Sunsplitter — turn.js
// SUN-THE-TURN-01 (Manraj 2026-12-30): how a screen plays on a phone, held upright. The picture stays where it is, whole, and the words come
// up on it: a line or two at a time, in the lower half. A tap anywhere brings the next ones, and the ones before go. Swipe down to read back.
//
//   the answer     what you chose, what it did, whom it moved, and what they said to it, on the picture that it was said in. Nothing cuts in on it:
//                  the card about the top bar and the form for the log come after it (SUN-GEMINI-UI-01)
//   the picture    one that this run hasn't shown yet stands alone first, and a tap starts the words (SUN-PICTURE-FIRST-01, Manraj 2026-12-31)
//   the pages      where you are on the first; what you chose stands there too when nobody answered it
//   the last page  the last piece of the text, and the buttons. What you can ask first waits behind a button in the bar at the bottom
//
// The words stand under the picture (a smaller one) on a map, and there are only words where there is no picture.
// It is only how the text is shown. The scenes, the Backlog and a save are as they were, and the paced reveal (src/engine.js) still knows how far
// you've read. "Show all" and the setting "Text: instant" give the whole screen at once, to scroll. A long scene isn't cut: it has more pages.
// STATE WRITES: none.

const TURN_PICTURE_GOOD = 0.46, TURN_PICTURE_LEAST = 128; // under a picture: a part of the room between the bars, and px: with the buttons it's never less than that
const TURN_BUBBLES = 0.52, TURN_BUBBLE = 0.42; // on a picture: the most that a page takes of it, and one piece of the text
const TURN_SHORT = 9, TURN_ALL = 0.64; // words in a short line; and the most of a picture that the last two pieces take with the buttons
const TURN_MAP = 0.75; // how small a map gets, so that it can stay over the words and the buttons
const TURN_FACE_GAP = 8; // px between a face and the words, or the top
// Where the words say that somebody has died of the order. The number of the crew stays as it was until then, and a picture of the body isn't seen before.
const TURN_DIED = {
  rourke_end: /only one who's holding on/, rourke_stop: /one small sound/, rourke_try: /Rourke dies/, silence: /Rourke dies/, intro_lena: /zipped up|body bag|in a bag/,
  vent: /(is|are) dead/, act3_lethal_lena_end: /pulled the sheet up|gone to lie down|coat is on the hook/, act3_lethal_tomas_end: /Tomas is dead/, act3_lethal_elias_end: /Elias is dead/, act3_lethal_mira_end: /Mira is dead/,
  left_tomas_dark: /gaps are longer than the light/, left_jiro_quiet: /It is a long pause/, left_vess_night: /there is only hiss/,
  long_stops: /(didn't|did not) wake up/, // SUN-PLANET-YEAR-03
  prom_vent_break: /suit tag stops|wait for the next one/, prom_line_break: /other trace|wait for the next one/
};
const TURN_BODY = "images/covered_body.jpg";
let turnPages = null; // [{ els, kept, answer, picture, maps, still, before, told, last }] while this screen is shown in pages
let turnAt = 0;
let turnHome = 0; // how far down the page being read stands
let turnFresh = false; // this screen's picture hasn't been seen in this run, or since the page was opened
const turnSeen = new Set();
let turnHeld = false; // an order is being carried out: what it did has still to be printed (makeChoice)
let turnLost = 0; // how many were aboard before the order that somebody died of, until the words have said so
let turnLent = null; // the answer is being read on the old picture, and this screen has none of its own, or a map: { bare }
let turnSide = null; // where the reader was when the phone was turned on its side: the piece, and if the buttons were up
let turnFaceOf = ""; // the picture that turnFaceUp has placed

function turnOn() { return readTextPace() === "paced" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 1023px) and (orientation: portrait)").matches; }
function turnShip() { return !!document.getElementById("ship-board"); } // SUN-ALIVE-SHIP-01: the words stand over the ship, in the lower half
function turnPicture() { const wrap = document.getElementById("scene-image-wrap"); return wrap?.classList.contains("visible") ? wrap : null; }
function turnText() { return document.querySelector("#story .scene-text"); }
// A map or the plan of the ship stands over the text in place of a picture. It isn't there while the answer to the last order is read.
function turnMaps() { return turnLent ? [] : turnAllMaps(); }
function turnAllMaps() { const text = turnText(); return [...text.parentElement.children].slice(0, [...text.parentElement.children].indexOf(text)).filter(el => !["free-time", "ship-board", "where-you-were"].includes(el.id)); }
function turnOver() { return !!turnPicture() && turnOn() && !turnMaps().length; }
function turnIsOver() { return document.getElementById("app").classList.contains("turn-over"); }
function turnRoom() { const over = turnIsOver(), box = getComputedStyle(document.getElementById("main")); return document.getElementById("main").clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom) + (over ? 0 : turnPicture()?.offsetHeight || 0); }
function turnTall(els) { return els.reduce((sum, el) => sum + el.getBoundingClientRect().height + (parseFloat(getComputedStyle(el).marginBottom) || 0), 0); }

// Where the faces in the picture that is shown are, from the top of it, in px: { top, bottom }, or null without any.
function turnFacesAt(img = document.getElementById("turn-still") || document.getElementById("scene-image")) {
  const at = pictureFaces(img.__ssManagedSource), wrap = turnPicture();
  if (!at || !wrap) return null;
  const tall = Math.min(wrap.clientHeight, wrap.clientWidth * (img.naturalHeight / img.naturalWidth || 1168 / 784));
  return { top: tall * at[0] / 100, bottom: tall * at[1] / 100 };
}
// How much of the picture has to stay free for the faces, once it has been moved up as far as it goes.
function turnFaceRoom() { const at = turnFacesAt(document.getElementById("scene-image")); return at ? at.bottom - Math.max(0, at.top - TURN_FACE_GAP) + TURN_FACE_GAP : 0; }
// How far the words come up over the faces, in px, wherever the picture stands.
function turnFaceUnder(els) {
  const at = turnFacesAt(), main = document.getElementById("main").getBoundingClientRect().top, tops = els.filter(el => el.offsetHeight).map(el => el.getBoundingClientRect().top - main);
  return at && tops.length ? at.bottom + TURN_FACE_GAP - Math.min(...tops) : 0;
}
// The picture goes up by as much as the words need, and never so far that a face is cut off at the top.
function turnFaceUp(els) {
  const at = turnFacesAt(), up = at ? Math.round(Math.min(Math.max(0, turnFaceUnder(els)), Math.max(0, at.top - TURN_FACE_GAP))) : 0, wrap = turnPicture();
  const shown = (document.getElementById("turn-still") || document.getElementById("scene-image")).__ssManagedSource;
  wrap.classList.toggle("turn-glides", turnFaceOf === shown); // another picture is there at once
  turnFaceOf = shown;
  wrap.style.setProperty("--turn-up", `${-up}px`);
}
// The picture that the order was given under, to be kept while the answer is read.
function turnStill() {
  const img = document.getElementById("scene-image");
  return turnPicture() && turnOn() && !turnPicture().classList.contains("picture-covered") && img.currentSrc ? { src: img.currentSrc, alt: img.alt, source: img.__ssManagedSource } : null;
}
function turnStillOf(source) { return { src: new URL(lightPicture(source), document.baseURI).href, alt: imageAlternative(source), source }; }
// SUN-FOLD-REPORTS-01: an answer that had a screen of its own is read on that screen's picture, unless somebody in it is gone. Only where the order's
// picture would have been kept.
function turnHoldOn(source, own) {
  if (!turnHeld?.source || source !== own) return;
  turnHeld = turnStillOf(source);
  shipMemoryNotePlate(document.getElementById("scene-image"), source);
}
function turnDropStill() { document.getElementById("turn-still")?.remove?.(); }
// This screen has no picture to read on, or a map. The answer keeps the old one, and the screen is laid out as its own when it has been read.
function turnLend(still) {
  if (!still || !turnText().querySelector(".choice-reply") || turnOver()) return;
  const wrap = document.getElementById("scene-image-wrap");
  turnAllMaps().forEach(el => el.classList.add("turn-past"));
  turnLent = { bare: !wrap.classList.contains("visible") };
  wrap.classList.add("visible");
}
function turnGiveBack() {
  if (turnLent?.bare) document.getElementById("scene-image-wrap").classList.remove("visible");
  turnLent = null;
}

// Which of the ways a screen can be shown this one has: on the picture, under it, or (sideways, on a computer, all at once) as it always was.
function turnLook() {
  const app = document.getElementById("app"), main = document.getElementById("main"), on = turnOn() && !!turnText();
  main.classList.toggle("turn", on); main.classList.remove("turn-tight", "turn-tightest");
  app.classList.toggle("turning", on); app.classList.toggle("turn-over", on && turnOver());
  app.classList.remove("ship-asks");
  app.classList.remove("turn-whole", "turn-back", "turn-asks", "turn-card");
  const controls = document.getElementById("reveal-controls"), home = on ? document.getElementById("turn-bar") : document.getElementById("game-screen");
  if (controls.parentElement !== home) { if (on) home.append(controls); else document.getElementById("hold-it").before(controls); }
  if (!on && turnShip()) shipBoardFits(); // turned on its side
  return on;
}

// Called when a new screen is there, with the lines about the order that led to it.
function turnBegins(still) {
  turnPages = null; turnAt = 0; turnLent = null; turnSide = null;
  if (typeof document.getElementById("story").prepend !== "function") return;
  turnDropStill();
  if (state.scene === "ending_check") return; // the ending has its own screen by now, and its own bar
  if (turnOn() && turnText()) turnLend(still);
  if (!turnLook()) { turnBar(); return; }
  const text = turnText();
  if (freeTimeOn() && text.querySelector(".choice-reply")) {
    // The faces wait until the answer has been read, on the picture as on any screen.
    document.getElementById("app").classList.remove("free-time");
    document.getElementById("free-time").classList.add("reveal-hidden");
  }
  const picture = document.getElementById("scene-image").__ssManagedSource;
  if (runBacklog.entries.length < 2) turnSeen.clear(); // a new run
  turnFresh = !!turnPicture() && !!picture && !turnSeen.has(picture);
  if (turnPicture() && picture) turnSeen.add(picture);
  turnCut(text, turnRoom(), turnPicture());
  turnLay(); turnDied(picture === TURN_BODY && !!still); turnPictureFirst();
  const wrap = turnPicture();
  if (turnPages[0].still && still && wrap && still.src !== document.getElementById("scene-image").src) {
    const img = document.createElement("img");
    img.id = "turn-still"; img.alt = still.alt; img.src = still.src; img.__ssManagedSource = still.source;
    wrap.append(img);
  }
  // Somebody has just died of the order. The number goes down once the words have said it, and nothing hurries the reader on.
  if (!turnPages[0].before) turnLost = 0;
  if (turnLost) {
    document.getElementById("stat-survivors").textContent = turnLost;
    const bar = document.getElementById("turn-bar");
    if (!turnPages[0].picture) { bar.classList.add("turn-wait"); setTimeout(() => bar.classList.remove("turn-wait"), 800); }
  }
  turnShow("setting");
}
// The number waits for the words that somebody has died. The picture of the body comes after them: they stand on the old one.
function turnDied(body) {
  for (const page of turnPages) if (page.answer) page.still = page.before = true;
  const said = turnLost && TURN_DIED[state.scene];
  if (!said) return;
  let at = turnPages.findIndex(page => !page.answer && page.els.some(el => said.test(el.textContent)));
  if (body && at >= 0) {
    // Said over the buttons: a page of its own first, and its last line once more with them.
    if (turnPages[at].last) { const page = turnPages[at]; turnPages.splice(at, 0, { ...page, last: false }); page.els = page.els.slice(-1); page.kept = null; }
    turnPages[at++].told = true; // never passed over, however often it has been read
  }
  turnPages.slice(0, at).forEach(page => { page.before = true; if (body) page.still = true; });
}
function turnPictureAlone() { return !!(turnPages && turnPages[turnAt]?.picture); }
function turnKnown(page) { const words = page.els.filter(el => el.tagName === "P"); return !page.told && words.length > 0 && words.every(p => hasReadBefore(p.textContent) || !!p.__whole && hasReadBefore(p.__whole)); }

// The pieces that the text comes in.
function turnCut(text, room, wrap) {
  const all = [...text.querySelectorAll(":scope > p")], replies = all.filter(p => p.classList.contains("choice-reply")), made = document.getElementById("choice-made"), over = turnIsOver();
  if (!freeTimeOn()) turnPieces(all.filter(p => !replies.includes(p)), over ? room * TURN_BUBBLE : room - (wrap ? room * TURN_PICTURE_GOOD : 0));
  // An answer stands under what you chose, and a long one goes on over the page.
  turnPieces(replies, over ? room * TURN_BUBBLE : Math.max(110, room - (wrap ? TURN_PICTURE_LEAST : 0) - 20 - (made ? turnTall([made]) : 0)));
  // The buttons are many, or long: only the end of the last piece stands over them, three lines at least.
  const last = text.lastElementChild;
  if (last?.tagName === "P" && !freeTimeOn()) turnPieces([last], Math.max(84, over ? Math.min(room * 0.34, room * 0.8 - turnButtons()) : room - (wrap ? TURN_PICTURE_LEAST : 0) - turnButtons(true)));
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
  const text = turnText(), wrap = turnPicture(), all = [...text.children], room = turnRoom(), over = turnIsOver();
  all.forEach(el => el.classList.remove("reveal-hidden", "turn-past", "turn-ahead"));
  const head = all.find(el => el.classList.contains("scene-head")), made = all.find(el => el.id === "choice-made");
  const replies = all.filter(el => el.classList.contains("choice-reply")), story = all.filter(el => el !== head && el !== made && !replies.includes(el));
  turnPages = [];
  if (replies.length) {
    const most = over ? room * 0.62 : room - (wrap ? TURN_PICTURE_LEAST : 0);
    let els = [made].filter(Boolean), left = most - turnTall(els);
    for (const p of replies) {
      const some = els.filter(el => el !== made).length;
      if (some && (turnTall([p]) > left || over && some > 1)) { turnPages.push({ els, answer: true }); els = []; left = over ? room * TURN_BUBBLES : most; }
      els.push(p); left -= turnTall([p]);
    }
    turnPages.push({ els, answer: true });
  }
  if (freeTimeOn()) { turnPages.push({ els: story, last: true }); return; }
  const first = [replies.length ? null : made, head].filter(Boolean);
  if (over) return turnLayOver(first, story, room);
  const last = story.pop();
  turnMapsAt(1); turnMaps().forEach(el => el.classList.remove("turn-past"));
  const maps = turnTall(turnMaps()), pinned = maps > 0 && maps * TURN_MAP + turnTall([last].filter(Boolean)) + turnButtons(true) + 20 <= room;
  const page = Math.max(120, room - (wrap || turnShip() ? room * TURN_PICTURE_GOOD : pinned ? maps * TURN_MAP + 8 : 0));
  let els = first, left = page - turnTall(els), some = false;
  // A map that leaves room for the buttons stays up all the way. A larger one is read first, with the heading and what fits under it.
  if (maps && !pinned && turnTall([...els, ...story, last].filter(Boolean)) + maps + turnButtons() + 20 > room) {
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
  const tail = last ? [last] : [], small = wrap ? Math.max(TURN_PICTURE_LEAST, room * TURN_PICTURE_GOOD * 0.72) : pinned ? maps * TURN_MAP : 0;
  const together = !turnShip() && !some || !turnShip() && turnTall([...els, ...tail]) + turnButtons() + 20 <= room - small;
  if (!together) { turnPages.push({ els }); els = []; }
  turnPages.push({ els: [...els, ...tail], last: true, maps: maps > 0 && turnTall([...els, ...tail]) + maps + turnButtons(true) + 10 <= room });
  if (!pinned) return;
  // One size for all of them, so that it stands still while the words change.
  const shown = turnPages.filter(page => !page.answer), under = Math.max(...shown.map(page => turnTall(page.els) + (page.last ? turnButtons(true) + 10 : 0)));
  shown.forEach(page => { page.maps = Math.min(1, Math.max(TURN_MAP - 0.05, (room - under - 10) / maps)); });
}
// A map is as wide as the page, or as much of it as leaves room for what stands under it.
function turnMapsAt(part) { for (const el of turnMaps()) { el.style.width = part < 1 ? `${Math.floor(part * 100)}%` : ""; el.style.marginInline = part < 1 ? "auto" : ""; } }
// On the picture: one or two pieces to a tap, or three when they're short or one person goes on. Somebody's death has a tap of its own, so that it lands.
function turnLayOver(first, story, room) {
  const words = p => p.textContent.trim().split(/\s+/).length, last = story.pop(), most = room * TURN_BUBBLES, said = TURN_DIED[state.scene];
  const size = (p, before) => words(p) <= TURN_SHORT || turnGoesOn(p, before) ? 0.5 : 1;
  let els = first, count = first.some(el => el.id === "choice-made") ? 1 : 0, left = most - turnTall(els), before = null, alone = false;
  for (const p of story) {
    const lands = before && words(p) <= TURN_SHORT && !!said?.test(p.textContent);
    if (before && (count + size(p, before) > 2 || alone || lands || turnTall([p]) > left)) { turnPages.push({ els }); els = []; count = 0; left = most; }
    alone = !!lands;
    count += size(p, els.includes(before) ? before : null);
    els.push(p); left -= turnTall([p]); before = p;
  }
  // The last piece comes with the buttons. One before it stays on that page too, where the picture still has the upper part to itself.
  const apart = before && (count + size(last || before, before) > 2 || alone || said?.test(before.textContent));
  if (els.length && last && (apart || turnTall([...els, last]) + turnButtons() > (before ? Math.min(room * TURN_ALL, room - turnFaceRoom()) : room * 0.8))) { turnPages.push({ els }); els = []; }
  turnPages.push({ els: [...els, last].filter(Boolean), last: true });
  // What was said just before stays while there's room for it, so that one can be read against the other.
  turnPages.forEach((page, at) => {
    const prior = turnPages[at - 1];
    if (!prior || prior.answer || page.last || page.els.length !== 1) return;
    const stays = prior.els[prior.els.length - 1];
    if (stays.tagName === "P" && turnTall([stays, ...page.els]) <= most) page.kept = stays;
  });
}

// The same person says this as said the one before it.
function turnGoesOn(p, before) { return !!before && p.classList.contains("spoken") && before.getAttribute("data-who") === p.getAttribute("data-who"); }

// The new picture on its own, after what is read on the old one (the answer to the last order) and before the first words on it.
function turnPictureFirst() {
  if (!turnFresh || turnLent || !turnPicture() || freeTimeOn() || turnPicture().classList.contains("picture-covered") || turnMaps().length) return;
  const at = turnPages.findIndex(page => !page.still);
  turnPages.splice(at, 0, { els: [], picture: true, before: turnPages[at].before || at === 0 && turnLost > 0 }); // the number waits for the words here too
}

// "Read on", or a tap on the text. Pages that this browser has shown before are passed over (SUN-READ-BEFORE-01), but never the first.
function turnNext(source) {
  orderAnsweredAt = -Infinity; // only the first page after an order is held
  if (turnAt >= turnPages.length - 1) return false;
  const left = document.getElementById("where-you-were");
  left?.remove(); // reading on is carrying on
  if (left && answerUnread()) { turnShow(source); return true; } // the answer stood under it (SUN-ANSWER-AGAIN-01)
  do turnAt++; while (turnAt < turnPages.length - 1 && turnKnown(turnPages[turnAt]));
  turnShow(source);
  return true;
}
function turnShow(source) {
  if (turnPages[turnAt].last && commanderWaits()) return commanderSigns(); // src/engine-dialogs.js: the answer has been read
  if (turnLent && !turnPages[turnAt].answer) { turnGiveBack(); return turnAgain(source); }
  const now = turnPages[turnAt], wrap = turnPicture(), main = document.getElementById("main"), game = document.getElementById("game-screen"), blocks = sceneRevealBlocks(), all = [...turnText().children];
  const from = Math.min(...(now.picture ? turnPages[turnAt + 1] : now).els.map(el => all.indexOf(el))), passed = new Set(all.slice(0, from).concat(now.els)), first = now.els.find(el => el.tagName === "P"), over = turnIsOver();
  if (!now.still) turnDropStill();
  if (!now.before && turnLost) { turnLost = 0; renderStatus(); }
  if (!now.answer) shipAlarm();
  if (now.last) {
    sceneReveal = { blocks, shown: blocks.length };
    finishSceneReveal(source, first);
    showTutorialAtNumbers(); // src/engine-opening.js
  } else {
    blocks.forEach(p => p.classList.toggle("reveal-hidden", !passed.has(p))); // what hasn't been read yet: a named sound waits for its words (src/audio.js)
    sceneReveal = { blocks, shown: blocks.filter(p => passed.has(p)).length };
    setSceneRevealChrome(true);
    if (source !== "setting") sayRevealed(now.picture ? [{ textContent: document.getElementById("scene-image").alt }] : now.els);
  }
  turnMaps().forEach(el => el.classList.toggle("turn-past", !now.maps));
  if (now.last && freeTimeOn()) return turnFaces();
  all.forEach((el, at) => { const here = now.els.includes(el) || el === now.kept; el.classList.toggle("turn-past", !here && at < from); el.classList.toggle("turn-ahead", !here && (at > from || now.picture && at === from)); });
  for (const el of now.els) { el.classList.remove("reveal-hidden", "reveal-fade"); if (source !== "setting" && !revealPrefersReducedMotion()) { void el.offsetWidth; el.classList.add("reveal-fade"); } }
  // One name over what one person says.
  now.els.forEach((el, at) => el.classList.toggle("turn-same", turnGoesOn(el, now.els[at - 1] || now.kept)));
  now.kept?.classList.remove("turn-same");
  // At a choice, what is being answered stands out.
  all.forEach(el => el.classList.toggle("turn-question", !!now.last && over && el === now.els[now.els.length - 1] && now.els.length < 3 && el.textContent.split(" ").length <= 30));
  document.getElementById("app").classList.remove("turn-whole", "turn-back");
  main.classList.remove("turn-tight", "turn-tightest");
  game.style.minHeight = "";
  if (over) {
    const answers = ["hold-it", "posts-board", "choices"].map(id => document.getElementById(id)).filter(el => el?.offsetHeight), tall = () => turnTall([...now.els, ...answers]);
    if (now.last) {
      // Closer together when they'd fill the picture, or stand on somebody's face.
      const free = main.clientHeight - turnFaceRoom() - 18;
      if (tall() > Math.min(turnRoom() * 0.86, free)) { main.classList.add("turn-tight"); turnPairs(); }
      main.classList.toggle("turn-tightest", main.classList.contains("turn-tight") && tall() > Math.min(main.clientHeight - 30, free));
    }
    turnPictureHeight(wrap, null);
    // The page stands at the bottom. One that is taller than the picture begins at its top, and the cue counts what is below.
    main.scrollTop = Math.min(main.scrollHeight, ...now.els.map(el => el.offsetTop - 8));
    turnHome = main.scrollTop;
    turnFade(true);
    turnFaceUp([...now.els, now.kept].filter(Boolean));
    return turnBar();
  }
  document.getElementById("app").classList.toggle("ship-asks", !!now.last && turnShip());
  document.getElementById("app").classList.toggle("turn-words", !wrap && !now.maps); // nothing to look at: the words stand at the bottom, by the thumb and the buttons
  const room = turnRoom(), good = room * TURN_PICTURE_GOOD;
  if (now.maps) turnMapsAt(Number(now.maps)); // true: as wide as the page
  let rest = game.offsetHeight;
  if (now.last && rest > room - (wrap ? TURN_PICTURE_LEAST : 0)) { main.classList.add("turn-tight"); turnPairs(); rest = game.offsetHeight; }
  if (now.last && !wrap && rest > room) { main.classList.add("turn-tightest"); rest = game.offsetHeight; } // the rooms behind the panel, seven buttons (SUN-SCREENS-02)
  const tall = wrap ? Math.max(TURN_PICTURE_LEAST, Math.min(good, room - rest)) : 0;
  turnPictureHeight(wrap, wrap ? tall : null);
  game.style.minHeight = `${Math.max(0, room - tall)}px`;
  main.scrollTop = turnHome = 0;
  shipBoardFits(); // src/ship-alive.js
  turnBar();
}

// The bar at the bottom: the picture on its own, and on the right, under the thumb, the way on.
function turnBar() {
  const app = document.getElementById("app"), bar = document.getElementById("turn-bar"), faces = app.classList.contains("free-time");
  bar.classList.toggle("hidden", !app.classList.contains("turning") || faces && !sceneReveal);
  const [picture, back, ask] = ["turn-picture", "turn-read-back", "turn-ask"].map(id => document.getElementById(id));
  const card = app.classList.contains("turn-card"), asking = app.classList.contains("turn-asks"), up = app.classList.contains("turn-back"), waits = document.querySelectorAll("#asks button");
  picture.classList.toggle("turn-gone", !turnPicture() || card || turnPictureAlone());
  back.classList.toggle("hidden", !!sceneReveal || card || asking || !up && document.getElementById("main").scrollHeight - document.getElementById("main").clientHeight < 24 && turnIsOver() || !turnIsOver() && !turnPages);
  back.textContent = up ? "Your answer" : "Read back";
  ask.classList.toggle("hidden", !!sceneReveal || !waits.length && !card || up);
  // SUN-LATE-BOAT-PAYS-01: the same gold words wherever there is something about the first night to look at.
  const closer = !card && !asking && !!document.querySelector("#asks [data-closer]:not(.asked)");
  ask.className = `${ask.classList.contains("hidden") ? "hidden " : ""}${card || asking ? "turn-gold" : closer ? "turn-closer" : [...waits].every(btn => btn.classList.contains("asked")) ? "asked" : ""}`.trim();
  ask.textContent = card ? "Put it away" : asking ? "Back to choices" : closer ? "Look closer" : document.getElementById("asks")?.getAttribute("data-label") || "";
}
// SUN-MESSAGE-FADE-01 (Manraj 2027-01-01: "the messages could slowly fade as you scroll up and down"): on the picture the messages dissolve as they
// come near its top and its foot, so that the faces show through. Nothing is faded where the page stands still to be read, nor at either end.
const TURN_FADE = { top: 0.42, foot: 0.16 }; // how deep, in heights of the page
let turnFadeFrom = 0;
function turnFade(home) {
  const main = document.getElementById("main");
  if (home) turnFadeFrom = main.scrollTop;
  const gone = turnIsOver() ? Math.abs(main.scrollTop - turnFadeFrom) * 1.5 : 0, depth = (part, left) => `${Math.round(Math.max(0, Math.min(main.clientHeight * part, gone, left)))}px`;
  main.style.setProperty("--fade-top", depth(TURN_FADE.top, main.scrollTop * 1.5));
  main.style.setProperty("--fade-foot", depth(TURN_FADE.foot, main.scrollHeight - main.clientHeight - main.scrollTop));
  main.classList.toggle("turn-fades", gone >= 1);
}
// At the choice: everything on this screen up to here, and back down to the buttons.
function turnReadBack() {
  const main = document.getElementById("main"), app = document.getElementById("app");
  if (!turnIsOver()) { turnShowWhole(); return turnBar(); }
  main.scrollTo({ top: app.classList.contains("turn-back") ? turnHome : 0, behavior: revealPrefersReducedMotion() ? "auto" : "smooth" });
}
// "Ask Sela": a list of what you can ask. The order waits until you come back to it. One thing to ask is asked at once, and so is "Look closer".
function turnAskPressed() {
  const app = document.getElementById("app"), waits = [...document.querySelectorAll("#asks button")];
  if (app.classList.contains("turn-card")) { app.classList.remove("turn-card"); return turnAsked(null); }
  if (app.classList.contains("turn-asks")) { app.classList.remove("turn-asks"); return turnAsked(null); }
  const closer = waits.find(btn => btn.hasAttribute("data-closer") && !btn.classList.contains("asked")) || waits.length === 1 && waits[0];
  app.classList.toggle("turn-asks", !waits[0].hasAttribute("data-card") || waits.length > 1);
  if (closer) closer.click(); else turnAsked(null);
}

// Short buttons stand two in a row, when there are many: "Ask Lena.", "Ask Elias."
function turnPairs() {
  const all = gameplayChoiceButtons(), most = all.length > 4 ? 23 : 20, short = all.map(btn => btn.textContent.trim().length <= most ? btn : null);
  for (let i = 0; i < short.length - 1; i++) if (short[i] && short[i + 1]) { short[i].classList.add("turn-half"); short[++i].classList.add("turn-half"); }
}
// Free time: the faces, and one line of the story.
function turnFaces() {
  for (const el of turnText().children) el.classList.toggle("turn-past", el.tagName !== "P" || el.classList.contains("choice-reply"));
  document.getElementById("free-time").classList.remove("reveal-hidden");
  document.getElementById("app").classList.add("free-time");
  document.getElementById("app").classList.remove("turn-over", "turn-back");
  turnPictureHeight(turnPicture(), null);
  document.getElementById("game-screen").style.minHeight = "";
  // Everybody, and what there is to do, in sight at once: smaller faces, and everything closer together, when there is a lot of it.
  const main = document.getElementById("main"), below = () => main.scrollHeight - main.clientHeight > 1;
  main.classList.remove("turn-tight", "turn-tightest");
  main.scrollTop = 0;
  main.classList.toggle("turn-tight", below());
  main.classList.toggle("turn-tightest", main.classList.contains("turn-tight") && document.getElementById("choices").getBoundingClientRect().bottom > main.getBoundingClientRect().bottom); // the line about the corridor, under the buttons, may run on
  main.scrollTop = 0;
  shipBoardFits(); // src/ship-alive.js
  turnBar();
}
// Something was asked: the question and the answer stand over the list, and nothing else does. Without one, it's what has to be answered.
function turnAsked(els) {
  if (!turnOn()) return;
  turnPages = [{ els: els || [turnText().lastElementChild], last: true }]; turnAt = 0;
  turnShow("setting");
}
function turnPictureHeight(wrap, px) {
  if (!wrap) return;
  wrap.classList.remove("minimized");
  wrap.classList.toggle("turn-sized", px !== null);
  if (px !== null) wrap.style.setProperty("--turn-picture", `${Math.round(px)}px`);
}

// "Show all": the whole screen, to scroll, from what hasn't been read yet.
function turnShowWhole() {
  if (!turnPages) return;
  const next = turnPages[turnAt + 1]?.els[0], over = turnIsOver(), main = document.getElementById("main");
  turnPages = null;
  turnDropStill();
  if (turnLent) { turnGiveBack(); turnLook(); }
  if (turnLost) { turnLost = 0; renderStatus(); }
  showTutorialAtNumbers();
  document.getElementById("game-screen").style.minHeight = "";
  turnPictureHeight(turnPicture(), null);
  turnMapsAt(1);
  for (const el of [...turnMaps(), ...turnText().children]) el.classList.remove("turn-past", "turn-ahead", "reveal-hidden");
  document.getElementById("app").classList.toggle("turn-whole", over || turnShip());
  document.getElementById("app").classList.remove("ship-asks");
  if (turnShip()) shipBoardFits(); // as it stands under all of the words
  if (over && freeTimeOn()) {
    // The rest of an answer, and under it the faces: without them there would be nobody to go to.
    turnFaces();
    return turnText().querySelectorAll(".choice-reply, #choice-made").forEach(el => el.classList.remove("turn-past"));
  }
  if (!over) return;
  main.scrollTop = next ? next.offsetTop - 8 : 0;
  turnFade(true);
  turnHome = 0;
}

// A paragraph that would push the picture off the screen comes in two or three pieces, between sentences. No word is left out.
function turnPieces(all, room) {
  for (const p of [...all]) {
    if (!p.__line && p.children.length) continue;
    const hidden = ["reveal-hidden", "turn-past", "turn-ahead"].filter(name => p.classList.contains(name)); p.classList.remove(...hidden); // out of sight it has no height
    const pieces = Math.ceil((p.offsetHeight - (p.__line ? 24 : 0)) / (room - (p.__line ? 24 : 0)));
    p.classList.add(...hidden);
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
    const uncut = p.__whole || p.textContent; // it counts as read under these words: in another size it's cut elsewhere (SUN-READ-BEFORE-01)
    groups.forEach((group, index) => {
      const piece = index ? p.cloneNode(false) : p;
      if (p.__line) {
        const parts = [];
        for (const one of group) { const end = parts[parts.length - 1]; if (end && end.said === one.said) end.text += ` ${one.text}`; else parts.push({ ...one }); }
        piece.__line = { who: p.getAttribute("data-who"), parts };
        piece.innerHTML = spokenHtml(piece.__line);
      } else piece.textContent = group.map(one => one.text).join(" ");
      piece.__whole = uncut;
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
  // A tap anywhere on the text goes on, or on a map beside its places. A picture that stands over the text opens full size (src/phone-view.js). A button, a link or a selection is left alone.
  document.addEventListener("click", event => {
    const at = event.target;
    if (!sceneReveal || !turnPages || !at || typeof at.closest !== "function" || !at.closest("#main") || at.closest("button, a, summary, [data-go]")) return;
    if (openModalDialogElement() || String(window.getSelection?.() || "")) return;
    if (document.getElementById("app").classList.contains("turn-back")) return turnReadBack(); // read back: down to where you were
    if (orderJustTapped()) return; // the second tap of a double one: the answer it brought isn't read yet
    turnNext("pointer");
  });
  whenPageReady(() => {
    const main = document.getElementById("main"), app = document.getElementById("app");
    main?.addEventListener?.("scroll", () => {
      turnFade();
      const up = !app.classList.contains("turn-card") && turnIsOver() && !!turnPages && main.scrollTop < turnHome - 24;
      if (up === app.classList.contains("turn-back")) return;
      app.classList.toggle("turn-back", up);
      turnBar();
    }, { passive: true });
  });
  onScreenChange({ after(id) {
    const app = document.getElementById("app");
    if (id !== "game") { app.classList.remove("turning", "turn-over", "turn-whole", "turn-back", "turn-asks", "turn-card"); document.getElementById("turn-bar")?.classList.add("hidden"); }
    else if (turnPages) turnAgain(); // it was laid out while the screen was still out of sight
  } });
  // Turned on its side there is no room for pages. Held upright again, or in larger letters, the pages are laid out anew, at the piece that was being read.
  let width = window.innerWidth, height = window.innerHeight;
  window.addEventListener?.("resize", () => {
    if ((window.innerWidth === width && Math.abs(window.innerHeight - height) < 60)) return;
    width = window.innerWidth; height = window.innerHeight;
    turnAgain();
    if (currentCinematic) cinematicUp(); // src/engine-opening.js
  });
})();
function turnAgain(source = "setting") {
  if (document.getElementById("game-screen").classList.contains("hidden") || !turnText()) return;
  if (!turnOn()) {
    if (turnPages) turnSide = { piece: turnPages[turnAt].els.find(el => el.tagName === "P"), done: !sceneReveal };
    if (sceneReveal) finishSceneReveal("setting");
    turnShowWhole(); turnLook(); return turnBar();
  }
  const app = document.getElementById("app"), side = !turnPages && turnSide;
  turnSide = null;
  if (!turnPages && !side) { if (!app.classList.contains("turning")) { turnLook(); if (freeTimeOn()) return turnFaces(); app.classList.toggle("turn-whole", turnIsOver()); turnBar(); } return; }
  // What was asked is being read, or the list is up: the order is waiting behind it, and stays there.
  if (!side && (app.classList.contains("turn-asks") || app.classList.contains("turn-card"))) return turnShow(source);
  const piece = side ? side.piece : turnPages[turnAt].els.find(el => el.tagName === "P"), done = side ? side.done : !sceneReveal;
  if (side) turnFresh = false; // the picture has been seen
  turnLook();
  turnCut(turnText(), turnRoom(), turnPicture());
  turnLay(); turnDied(document.getElementById("turn-still") && document.getElementById("scene-image").__ssManagedSource === TURN_BODY); turnPictureFirst();
  const same = turnPages.findIndex(page => piece ? page.els.includes(piece) : page.picture);
  turnAt = done ? turnPages.length - 1 : same < 0 ? turnPages.findIndex(page => !page.answer) : same; // buttons that were up stay up
  turnShow(source);
}
