// SUN-SCREENS-01: every screen, looked at by eye in whole runs, and kept so.
// A, headless: a picture named after somebody has a row in PICTURE_FACES, and every row has its picture.
// B, in a real browser at phone size, one whole run at a script's speed: the words and the buttons keep off the faces, and the way out of
//    free time is in sight. Then the four posts with everybody aboard, Sela's card, and the name of an ending.
// C, on a laptop: the picture is tall, and stays so when the words are scrolled. In free time what the last order did is over the faces.
// D, endings: the ship and the light of Landfall stand clear of the words, and sideways a full page begins at the top.
// E, the ship, on a small phone and with the largest text: in free time and where a shut room is picked, no words and no button stand on a room, and
//    no tag on its name. An answer of some pages that ends in free time is read page by page (SUN-SCREENS-03).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const source = readFileSync(resolve(ROOT, "src/picture-faces.js"), "utf8"), rows = Function(`${source}; return PICTURE_FACES;`)();
const words = readdirSync(resolve(ROOT, "src")).filter(name => name !== "picture-faces.js").map(name => readFileSync(resolve(ROOT, "src", name), "utf8")).join("\n");
const NOBODY = ["sela_card"]; // named after somebody who isn't in it
for (const [name, [top, bottom]] of Object.entries(rows)) {
  assert.ok(existsSync(resolve(ROOT, `images/${name}.jpg`)), `PICTURE_FACES has a row for ${name}, and there is no such picture`);
  assert.ok(top >= 0 && top < bottom && bottom <= 100, `${name}: [${top}, ${bottom}]`);
}
const named = readdirSync(resolve(ROOT, "images")).filter(name => /\.jpg$/.test(name)).map(name => name.slice(0, -4)).filter(name => /lena|elias|mira|tomas|amara|jiro|sela|vess/.test(name) && new RegExp(`\\b${name}\\b`).test(words));
assert.ok(named.length > 60, "the pictures of the crew were not found");
assert.deepEqual(named.filter(name => !rows[name] && !NOBODY.includes(name)), [], "pictures of the crew without a row in src/picture-faces.js (where the faces are)");

const START = `localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1");`;
// Everybody aboard, and a screen's last page.
const AT = `(id => { cancelCinematic(); resetRunState(); kill("rourke", "died with company"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); state.flags.orders = "big";
  commanderWaits = () => false; showScreen("game"); showScene(id, { resume: true }); for (let n = 0; n < 40 && turnPages && turnAt < turnPages.length - 1; n++) turnNext("pointer"); return state.scene; })`;

async function wholeRun(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(START + `{ let a = 303; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }`);
  await page.goto(home, { waitUntil: "load" });
  const found = await page.evaluate(async () => {
    const wait = ms => new Promise(done => setTimeout(done, ms)), $ = id => document.getElementById(id), on = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    const r = { faces: 0, covered: [], free: 0, hidden: [], end: false };
    commanderWaits = () => false; beginFreshCampaign({ persist: false }); cancelCinematic(); $("title-screen").classList.add("hidden"); showScreen("game"); showScene("wake");
    for (let n = 0; n < 4000; n++) {
      if (n % 40 === 0) await wait(4);
      if (state.scene === "ending_check") { r.end = true; break; }
      const main = $("main").getBoundingClientRect(), last = !turnPages || turnAt >= turnPages.length - 1;
      if (last && freeTimeOn()) {
        r.free++;
        const out = gameplayChoiceButtons().filter(btn => on(btn)).pop();
        if (out && out.getBoundingClientRect().bottom > main.bottom + 1) r.hidden.push(state.scene);
      } else if (last && turnIsOver()) {
        const at = turnFacesAt();
        if (at) {
          r.faces++;
          const top = $("scene-image-wrap").getBoundingClientRect().top + parseFloat(getComputedStyle($("scene-image-wrap")).getPropertyValue("--turn-up") || 0), stands = [...document.querySelectorAll("#story .scene-text > :not(.turn-past, .turn-ahead), #hold-it, #posts-board, #choices > *")].filter(on).map(el => el.getBoundingClientRect().top).filter(y => y > main.top - 400);
          // how much of the height of the faces the first thing on the picture stands on
          const over = (top + at.bottom - Math.min(...stands)) / (at.bottom - at.top);
          if (over > 0.34) r.covered.push(state.scene + " " + over.toFixed(2));
        }
      }
      if (!last) { turnNext("pointer"); continue; }
      if (!turnPages && sceneReveal) { finishSceneReveal("pointer"); continue; }
      revealSettledAt = 0;
      const open = gameplayChoiceButtons().filter(btn => !btn.disabled && btn.getAttribute("aria-disabled") !== "true");
      if (!open.length) { await wait(10); continue; }
      activateGameplayChoice(open[Math.floor(Math.random() * open.length)]);
    }
    return r;
  });
  assert.deepEqual(errors, []);
  assert.ok(found.end, "the run did not end");
  assert.ok(found.faces > 20 && found.free > 3, `too little was seen: ${JSON.stringify(found)}`);
  assert.ok(found.covered.length <= 1, `words or buttons on a face: ${found.covered.join(", ")}`);
  assert.deepEqual(found.hidden, [], "the way out of free time is under the edge");

  // The posts, with all eight.
  assert.equal(await page.evaluate(`${AT}("posts")`), "posts");
  assert.ok(await page.evaluate(() => Math.max(...[...document.querySelectorAll("#posts-names button, #choices > button")].map(b => b.getBoundingClientRect().bottom)) <= document.getElementById("main").getBoundingClientRect().bottom + 1), "a name or the order is under the edge at the four posts");

  // The rooms behind the panel, with all seven buttons.
  await page.evaluate(`${AT.replace('state.flags.orders = "big";', 'Object.assign(state.flags, { orders: "big", rooms_draw: "surgery-baths-kitchen-suits-archive", secret: Object.keys(SECRETS)[0] });')}("rooms_plan")`);
  assert.deepEqual(await page.evaluate(() => { const all = gameplayChoiceButtons(); return [state.scene, all.length, all.pop().getBoundingClientRect().bottom <= document.getElementById("main").getBoundingClientRect().bottom + 1]; }), ["rooms_plan", 7, true], "a button is under the edge where a room is picked");

  // Sela's card: it opens as a page, and is put away.
  await page.evaluate(`${AT}("list_words")`);
  await page.locator("#turn-ask").tap();
  await page.evaluate(() => { if (!document.getElementById("app").classList.contains("turn-card")) document.querySelector("#asks [data-card]").click(); });
  const card = () => page.evaluate(() => [document.querySelector("#story .blessing").getClientRects().length > 0, document.querySelector("#story .scene-text").getClientRects().length > 0, document.getElementById("turn-ask").textContent]);
  assert.deepEqual(await card(), [true, false, "Put it away"], "her card is not a page of its own");
  await page.waitForTimeout(150); // a scroll that comes late must not take the button away
  assert.ok(await page.locator("#turn-ask").isVisible(), "her card can't be put away");
  await page.locator("#turn-ask").tap();
  assert.deepEqual((await card()).slice(0, 2), [false, true], "her card stays");

  // The name of an ending.
  await page.evaluate(() => { showScene("ending_check"); while (currentCinematic && currentCinematic.index < currentCinematic.frames.length - 1) advanceCinematic(); });
  assert.ok(await page.evaluate(() => { const name = document.getElementById("cinematic-heading"); return name.textContent.length > 3 && parseFloat(getComputedStyle(name).fontSize) >= 24; }), "the ending's name is not large on its last page");
  await page.context().close();
}

async function laptop(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" })).newPage();
  await page.addInitScript(START);
  await page.goto(home, { waitUntil: "load" });
  const tall = () => page.evaluate(() => document.getElementById("scene-image-wrap").getBoundingClientRect().height);
  await page.evaluate(() => { commanderWaits = () => false; beginFreshCampaign({ persist: false }); cancelCinematic(); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("vault_reveal", { resume: true }); });
  await page.waitForTimeout(100);
  const before = await tall();
  assert.ok(before > 600, `the picture is only ${before}px tall on a laptop`);
  await page.evaluate(() => { const main = document.getElementById("main"); document.getElementById("story").style.minHeight = "2000px"; main.scrollTop = 900; });
  await page.waitForTimeout(200);
  assert.equal(await tall(), before, "the picture shrinks when the words are scrolled");

  const said = await page.evaluate(async () => {
    document.getElementById("story").style.minHeight = "";
    for (let n = 0; n < 2000; n++) {
      if (n % 40 === 0) await new Promise(done => setTimeout(done, 4));
      if (sceneReveal) { finishSceneReveal("pointer"); continue; }
      const made = document.querySelector("#choice-made, .choice-reply");
      if (freeTimeOn() && made) return [made.getBoundingClientRect().bottom, document.getElementById("free-time").getBoundingClientRect().top];
      revealSettledAt = 0;
      const open = gameplayChoiceButtons().filter(btn => !btn.disabled && btn.getAttribute("aria-disabled") !== "true");
      if (open.length) activateGameplayChoice(open[n * 7 % open.length]); else await new Promise(done => setTimeout(done, 10));
    }
    return null;
  });
  assert.ok(said, "no free time came after an order");
  assert.ok(said[0] <= said[1] + 1, `what the last order did stands under the faces: ${said}`);
  await page.context().close();
}

async function endings(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.addInitScript(START);
  await page.goto(home, { waitUntil: "load" });
  const pages = title => page.evaluate(async title => {
    cancelCinematic(); resetRunState(); kill("rourke", "died with company"); document.getElementById("title-screen").classList.add("hidden");
    endingAhead = () => title; resolveEnding(); showCinematic("ending");
    // the fullest page there can be
    currentCinematic.frames[0] = Array(4).fill("There are as many words here as there can be on one page of an ending, twenty to a line.").join("\n\n");
    renderCinematicFrame(true); await document.getElementById("cinematic-image").decode().catch(() => {}); renderCinematicFrame(true);
    const img = document.getElementById("cinematic-image"), box = img.getBoundingClientRect(), at = pictureFaces(currentEndingArt), words = document.querySelector(".cinematic-caption").getBoundingClientRect();
    const tall = Math.max(box.height, box.width * img.naturalHeight / img.naturalWidth), up = parseFloat(getComputedStyle(img).objectPosition.split(" ")[1]) || 0;
    return { words: words.top, top: document.getElementById("cinematic-body").getBoundingClientRect().top, sight: at && box.top + up + tall * at[1] / 100 };
  }, title);
  for (const title of ["Landfall", "The Way Back", "The Long Dark"]) {
    const at = await pages(title);
    assert.ok(at.sight && at.sight <= at.words + 1, `${title}: what it is a picture of is behind the words: ${JSON.stringify(at)}`);
  }
  await page.setViewportSize({ width: 667, height: 375 });
  await page.evaluate(() => document.documentElement.style.setProperty("--reader-size", "1.3")); // and with larger text
  const wide = await pages("Landfall");
  assert.ok(wide.words >= wide.top, `sideways the first line of a full page is over the edge: ${JSON.stringify(wide)}`);
  await page.context().close();
}

async function ship(browser, home, width, height, text) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), size = `${width}x${height} ${text}`;
  await page.addInitScript(START + `localStorage.setItem("sunsplitter_text_size_v1", "${text}");`);
  await page.goto(home, { waitUntil: "load" });
  const over = () => page.evaluate(() => {
    const at = el => el.getBoundingClientRect(), on = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, sight = what => [...document.querySelectorAll(what)].filter(el => el.offsetHeight && getComputedStyle(el).visibility !== "hidden");
    const words = sight("#free-time > :is(h2, p), #choices > button").concat(sight(freeTimeOn() ? "#story > .scene-text" : "#story > .scene-text > p")), rooms = sight("#free-time .ship-room, #ship-board .ship-room"), found = [];
    for (const room of rooms) {
      for (const el of words) if (on(at(el), at(room))) found.push(`"${el.textContent.trim().slice(0, 24)}" on ${room.getAttribute("data-place")}`);
      const name = document.createRange(), tag = room.querySelector("small");
      name.selectNodeContents(room.querySelector("b"));
      if (tag?.offsetHeight && on(at(tag), name.getBoundingClientRect())) found.push(`the tag on the name of ${room.getAttribute("data-place")}`);
    }
    return { rooms: rooms.length, words: words.length, doors: sight("#ship-board .ship-door").length, low: Math.min(...rooms.map(room => room.offsetHeight)), found };
  });
  const set = `cancelCinematic(); commanderWaits = () => false; document.getElementById("title-screen").classList.add("hidden"); resetRunState(); kill("rourke", "died with company"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, survivors: 8 }); Object.assign(state.flags, { orders: "big", evenings: 3, week_at: 0, act1_left: "none", calls_left: "none", lena_regen: true, leadership: "together", rooms_draw: "surgery-baths-kitchen-suits-archive" }); showScreen("game");`;
  const last = `for (let n = 0; n < 40 && turnPages && turnAt < turnPages.length - 1; n++) turnNext("pointer");`;
  // The longest line that can stand over it.
  await page.evaluate(`${set} Object.assign(state.flags, { rooms_fixed: "suits-kitchen", rooms_stop: "2" }); weekLineHtml = () => '<p class="week-left">Three evenings left this week</p><p class="week-wait">Two weeks went by, and somebody has cooled toward you. An evening mends it.</p>'; showScene("act3_spine_next", { resume: true }); ${last}`);
  await page.waitForTimeout(250);
  let now = await over();
  assert.ok(now.rooms >= 7 && now.words >= 4, `${size}: the ship was not looked at in free time: ${JSON.stringify(now)}`);
  assert.deepEqual(now.found, [], `${size}, free time`);
  assert.ok(now.low >= 30, `${size}: a room is only ${now.low}px tall in free time`);
  // The words under it, opened with a tap, lie over the ship. And it has its size again after a room, whatever the window did in between.
  const plan = () => page.evaluate(() => { const el = document.querySelector("#free-time .ship-plan"); return [el.offsetTop, el.offsetHeight]; }), was = await plan();
  await page.evaluate(() => document.querySelector("#story > .scene-text").click());
  await page.waitForTimeout(150);
  assert.deepEqual([await page.evaluate(() => document.getElementById("main").classList.contains("ship-read")), await plan()], [true, was], `${size}: the ship changes when the words under it are opened`);
  await page.evaluate(() => document.querySelector("#story > .scene-text").click());
  await page.evaluate(() => document.querySelector("#free-time .ship-has").click());
  await page.waitForTimeout(500);
  for (const tall of [height + 56, height]) { await page.setViewportSize({ width, height: tall }); await page.waitForTimeout(150); }
  await page.evaluate(() => document.querySelector(".ship-back").click());
  await page.waitForTimeout(600);
  assert.deepEqual([await plan(), (await over()).found], [was, []], `${size}: the ship has another size after a room`);
  await page.setViewportSize({ width, height: height + 56 }); // and the other way: it changed while the room was open, and stayed so
  await page.waitForTimeout(150);
  const tall = await plan();
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(150);
  await page.evaluate(() => document.querySelector("#free-time .ship-has").click());
  await page.waitForTimeout(500);
  await page.setViewportSize({ width, height: height + 56 });
  await page.waitForTimeout(150);
  await page.evaluate(() => document.querySelector(".ship-back").click());
  await page.waitForTimeout(600);
  assert.deepEqual(await plan(), tall, `${size}: the ship doesn't follow a window that changed while a room was open`);
  await page.setViewportSize({ width, height });
  await page.evaluate(`${set} showScene("rooms_plan", { resume: true }); ${last}`);
  await page.waitForTimeout(250);
  now = await over();
  assert.equal(now.doors, 5, `${size}: five doors to pick from`);
  assert.deepEqual(now.found, [], `${size}, a shut room`);
  assert.ok(now.low >= 30, `${size}: a door is only ${now.low}px tall`);
  if (text === "standard") {
    await page.evaluate(`${set} state.integrity = 8; state.flags.crisis = "cut"; showScene("dry_hull", { resume: true }); ${last} revealSettledAt = 0; activateGameplayChoice(gameplayChoiceButtons().find(btn => /Try to hold it/.test(btn.textContent)));`);
    await page.waitForFunction(() => state.scene !== "dry_hull" && turnPages);
    assert.deepEqual(await page.evaluate(() => { const first = [freeTimeOn(), turnPages.length > 2, turnAt]; document.querySelector("#story > .scene-text > p:not(.turn-past, .turn-ahead)").click(); return [...first, turnAt]; }), [true, true, 0, 1], "a tap on the words turns one page of the answer on the way to free time, and passes none over");
    // SUN-NEXT-UPDATE-01: what happens at ten is said in free time too, whole, and in place of its one line of story. What a thing to do in a room takes is said before it's done.
    await page.evaluate(`${set} state.supplies = 17; showScene("act3_spine_next"); ${last}`);
    await page.waitForTimeout(250);
    const warned = await page.evaluate(() => ({ told: state.flags.dry_told, read: [...document.querySelectorAll("#story > .scene-text > p")].filter(p => p.offsetHeight).map(p => [p.textContent, p.scrollHeight <= p.clientHeight + 1]) }));
    assert.ok(warned.told === "food" && warned.read.length === 1 && /If the stores get to ten/.test(warned.read[0][0]) && warned.read[0][1], `${size}: the warning isn't read in free time: ${JSON.stringify(warned)}`);
    assert.deepEqual((await over()).found, [], `${size}, free time with a warning`);
    const engine = await page.evaluate(() => { const was = state.scene; document.querySelector(".ship-todo[data-place=engine]").click(); return [state.scene === was, document.querySelector(".ship-look .choice-btn")?.textContent]; });
    assert.deepEqual(engine, [true, "Mend the hullGo outside and mend the hull.Takes two evenings"], `${size}: what a room holds is shown first`);
  }
  if (height > 600) {
    // SUN-TOLD-WHOLE-01: what comes back of something you said is read in full in free time, with every room still in sight.
    await page.evaluate(`document.documentElement.dataset.textSize = "standard"; ${set} Object.assign(state, { supplies: 60, integrity: 60 }); { let best = ["", "", 0];
      for (const id of SMALL_IDS.filter(id => !SMALL_ANSWERS[id].value && SMALL_ANSWERS[id].at.includes("corridor"))) for (const said of Object.keys(SMALL_ANSWERS[id].lines)) {
        state.flags["said_" + id] = said;
        const long = smallLine(id)?.text.length || 0; if (long > best[2]) best = [id, said, long];
        delete state.flags["said_" + id];
      }
      state.flags["said_" + best[0]] = best[1]; state.flags.said_now = state.flags.said_back = best[0]; } showScene("act3_spine_next", { resume: true }); ${last}`);
    await page.waitForTimeout(250);
    const told = await page.evaluate(() => [...document.querySelectorAll("#story > .scene-text > p")].filter(p => p.offsetHeight).map(p => [p.textContent, p.classList.contains("free-told"), p.scrollHeight <= p.clientHeight + 1])[0]);
    assert.ok(told && told[1] && told[2], `${width}x${height}: what comes back is cut short in free time: ${JSON.stringify(told)}`);
    now = await over();
    assert.deepEqual(now.found, [], `${width}x${height}, free time with something that comes back`);
    assert.ok(now.low >= 30, `${width}x${height}: a room is only ${now.low}px tall beside it`);
  }
  await page.context().close();
}

const playwright = await loadPlaywright();
if (!playwright) console.log("NOT_AVAILABLE sun-playerflow-screens: the browser half needs Playwright");
else {
  const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
  try { await Promise.all([wholeRun(browser, home), laptop(browser, home), endings(browser, home), ship(browser, home, 375, 553, "standard"), ship(browser, home, 390, 664, "largest")]); } finally { await browser.close(); server.close(); }
}
console.log("PASS sun-playerflow-screens");
