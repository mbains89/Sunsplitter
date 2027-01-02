// SUN-THE-TURN-01, SUN-CONVERSATION-01, SUN-FREE-TIME-01: what the player does every turn, checked as they meet it.
// A, headless: who says a line is named only where it's certain. Free time: every way on has a short name, everybody who has something
//    for you is there, and a hang-out comes once, takes an hour and brings you back.
// B, in a real browser at phone size, whole runs by taps: every word of a screen comes up on one of its pages, nothing on a page is out of
//    sight, the words leave the upper part of the picture clear, two pieces stand on it at most, and the buttons don't show before the last page.
//    Then what you can ask, reading back, the picture on its own, and the picture that stays for the answer.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  drawBigOrders = () => {}; // SUN-BIG-ORDERS-01: a run drawn before it, with every room and hour. The shorter run has a check of its own.
  persistSave = () => true;
  const r = {}; resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
  const said = (text, before = "") => { const line = spokenLine(text, before); return line && [line.who, line.parts.filter(p => p.said).map(p => p.text).join(" ")]; };
  r.own = {}; r.met = {}; r.starts = { 1: {}, 2: {} };
  r.lines = [said("Sela: You are standing on it."), said('"It drips," says Mira. She looks up.'), said('"It drips," she says.', "Mira has the pipe in both hands."), said('"It drips," she says.', "Mira and Lena are at the pipe."),
    said('"No," says Mira. "Yes," says Lena.'), said("Lena's list says 'do not touch'."), said("You go on.")];
  // Every way on that free time offers in whole runs.
  const bad = {}, seen = new Set(), homes = {};
  for (let run = 0; run < 40; run++) {
    let a = 7300 + run >>> 0; const roll = Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic();
    state.flags.round = String(run % 3 + 1); showScene("wake");
    const opened = [], came = []; let from = null, own = null;
    for (let n = 0; n < 330 && state.scene !== "ending_check"; n++) {
      const scene = scenes[state.scene], all = (typeof scene.choices === "function" ? scene.choices() : scene.choices) || [], list = all.filter(choiceIsOpen);
      if (from && !["baths_hour", "baths_slow", "lead_tonight"].includes(state.scene)) { if (HANGOUTS[state.scene]) opened.push(state.scene); else if (state.scene !== "lives_back" && !LIVES_BEATS[state.scene] && !homes[from]) homes[from] = state.scene; if (!HANGOUTS[state.scene] && state.scene !== "lives_back") from = null; }
      // Somebody's own story, begun from their page: it's over in a few screens, and back where it was begun or at somebody else's moment.
      if (own && (state.scene === own.home || LIVES_BEATS[state.scene] || ++own.screens > 8)) { if (own.screens > 8) bad["does not come back: " + own.id] = 1; else r.own[own.id] = 1; own = null; }
      if (freeTimeOn()) for (const c of list.filter(c => c !== all[all.length - 1])) {
        seen.add(c.next);
        if (!freeDoName(c)) bad["no short name: " + c.next] = 1;
        for (const who of freeDoWho(c)) if (!isAlive(who)) bad["on a dead person's page: " + c.next] = 1;
      }
      if (!list.length) break;
      if (freeTimeOn() && !visitsDone().length && r.starts[state.flags.round]) for (const c of list) if (HANGOUTS[c.next] && !(c.next === "lies_amara" && (bayBare() || state.flags.hydro === "minimal")) /* there's nothing to sing to, or only the one row */ && !Object.keys(HANGOUTS).some(hangoutHurts)) /* somebody who is hurt has the next thing on the list */ r.starts[state.flags.round][c.next] = 1;
      if (HANGOUTS[state.scene]) r.met[state.scene] = 1;
      const hang = freeTimeOn() && list.filter(c => HANGOUTS[c.next] || c.flag?.lives_next && !HANGOUTS[c.next]);
      const c = hang && hang.length && roll() < 0.6 ? hang[Math.floor(roll() * hang.length)] : list[Math.floor(roll() * list.length)];
      if (freeTimeOn() && c.flag?.lives_next && !HANGOUTS[c.next]) { if (came.includes(c.next)) bad["came twice: " + c.next] = 1; came.push(c.next); own = { id: c.next, home: state.scene, screens: 0 }; }
      if (freeTimeOn() && c.flag?.hangouts) { if (HANGOUTS[c.next]) from = c.next; const before = spineWalks(); makeChoice(c); if (spineWalks() !== before + 1) bad["takes no hour: " + c.next] = 1; } else makeChoice(c);
      cancelCinematic();
    }
    if (new Set(opened).size !== opened.length) bad["a hang-out came twice"] = 1;
  }
  r.never = Object.keys(HANGOUTS).filter(id => !r.met[id]);
  r.same = Object.keys(r.starts[1]).filter(id => r.starts[2][id] && HANGOUTS[id].friend); // the baths are one evening each
  // What you did together is remembered as you did it.
  r.flat = Object.keys(HANGOUTS).filter(id => { const all = scenes[id].choices.filter(c => c.next === "lives_back").map(c => c.remember); /* a private hour leaves its own */ return all.includes(undefined) || new Set(all).size !== all.length; });
  return { ...r, bad: Object.keys(bad), seen: seen.size, homes };
})())`, 60_000));
assert.deepEqual(out.lines, [["sela", "You are standing on it."], ["mira", "It drips."], ["mira", "It drips."], null, null, null, null], "who says what");
assert.deepEqual(out.bad, []);
assert.deepEqual(out.never.filter(id => !/^bath_/.test(id)), [] /* the baths have a check of their own, and forty runs can miss them */, "every hang-out is met in whole runs");
assert.ok(Object.keys(out.starts[2]).length && !out.same.length, `a second run begins with other hang-outs: ${out.same}`);
assert.deepEqual(out.flat, [], "each answer in a hang-out has a memory of its own");
assert.ok(Object.keys(out.homes).length >= 5 && Object.values(out.homes).every(scene => ["act3_spine_next", "spine_late"].includes(scene)), `hang-outs lead back to free time: ${JSON.stringify(out.homes)}`);

assert.ok(Object.keys(out.own).length >= 12, `people's own stories, begun from their page: ${Object.keys(out.own).join(" ")}`);

// SUN-GEMINI-UI-01: a screen that somebody dies on says where its words tell it, in every telling. (before_wake tells of what has been.)
const untold = loadGame(ROOT).evaluate(`(() => {
  const bad = [];
  for (const id of Object.keys(scenes)) if (/\\bkill\\(/.test(String(scenes[id].onEnter || "")) && id !== "before_wake" && !Object.hasOwn(TURN_DIED, id)) bad.push(id + ": no row in TURN_DIED");
  for (const [id, words] of Object.entries(TURN_DIED)) for (const telling of ["a", "b"]) for (const round of ["1", "3"]) {
    beginFreshCampaign({ persist: false }); Object.assign(state.flags, { telling, round, prom_line_other: "jiro" }); Object.assign(state.promises, { amara: "broken", lena: "broken" });
    if (id === "long_stops") { for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; Object.assign(state.flags, { year_split: "go", year_warm: "jiro_vess", lamps_share: "even", long_keep: "warm", long_go: "send", long_who: "mira" }); scenes.long_stops.onEnter(); } // SUN-PLANET-YEAR-03
    const text = scenes[id].text; if (!words.test(typeof text === "function" ? text() : text)) bad.push(id + ": not said in telling " + telling + round);
  }
  return bad;
})()`);
assert.equal(untold.join("\n"), "", "where somebody's death is told");
// SUN-GEMINI-UI-01: what an order did is read on the picture that it was given under, and nothing cuts in on it.
const at = page => page.evaluate(() => ({ still: !!document.getElementById("turn-still"), crew: +document.getElementById("stat-survivors").textContent, over: turnIsOver(), map: turnMaps().some(el => el.getBoundingClientRect().height), alone: turnPictureAlone(), last: !sceneReveal, words: (turnPages?.[turnAt].els || []).map(el => el.textContent).join(" ") }));
async function afterTheAnswer(page) {
  const readOn = () => page.evaluate(() => { turnNext("pointer"); });
  // To a screen with a map, or with no picture: the old one stays for the answer, and the map stands over every page after it, the buttons too.
  await page.evaluate(() => { while (sceneReveal) turnNext("pointer"); scenes.turn_bare = { text: "The lamps are off.\n\nWhat now?", image: "", choices: [{ text: "Go on.", next: "intro_lena" }, { text: "Wait.", next: "intro_lena" }] }; const real = resolveSceneImage; resolveSceneImage = (id, scene) => id === "turn_bare" ? "" : real(id, scene); makeChoice({ text: "Go.", next: "turn_bare", reply: "Nobody answers." }); });
  let now = await at(page);
  assert.ok(now.still && now.over && /Nobody answers/.test(now.words), `the answer keeps its picture: ${JSON.stringify(now)}`);
  await readOn(); now = await at(page);
  assert.ok(!now.still && !now.over && !await page.evaluate(() => turnPicture()) && /lamps are off/.test(now.words), `and then the screen is its own: ${JSON.stringify(now)}`);
  await page.evaluate(() => { showScene("intro_lena"); while (sceneReveal) turnNext("pointer"); });
  await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
  await page.evaluate(() => { state.scene = "lives_back"; makeChoice({ text: "Go.", next: "course_men", reply: "Nobody answers." }); });
  now = await at(page);
  assert.ok(now.still && now.over && !now.map, `the answer comes before the map: ${JSON.stringify(now)}`);
  do { await readOn(); now = await at(page); assert.ok(!now.still && now.map, `the map stays up: ${JSON.stringify(now)}`); } while (!now.last);
  assert.ok(await page.evaluate(() => { const main = document.getElementById("main"); return main.scrollHeight - main.clientHeight < 4; }), "the map, the question and every button are in sight");
  // Somebody dies of it: how many are aboard, and the picture of the body, wait for the words.
  await page.evaluate(() => { state.dead = []; state.survivors = 9; state.dying.lena = "x"; showScene("act3_lethal_lena_clock"); while (sceneReveal) turnNext("pointer"); });
  await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
  const aboard = (await at(page)).crew;
  await page.evaluate(() => makeChoice(scenes.act3_lethal_lena_clock.choices.find(c => c.next === "act3_lethal_lena_end")));
  now = await at(page);
  assert.ok(now.still && now.crew === aboard && !now.alone, `nothing shows it yet: ${JSON.stringify(now)}`);
  let said = false;
  while (now.still) { assert.equal(now.crew, aboard, "the number waits"); said ||= await page.evaluate(words => TURN_DIED.act3_lethal_lena_end.test(words), now.words); await readOn(); now = await at(page); }
  assert.ok(said, "the words come first");
  assert.equal(now.crew, aboard - 1, "and then it falls");
  assert.ok(now.alone, "the picture alone"); await readOn();
  assert.ok(await page.evaluate(() => TURN_DIED.act3_lethal_lena_end.test(turnPages[turnAt].els.map(el => el.textContent).join(" "))), "with the words");
  // "Show all" on an answer that comes before free time: the rest of it, and the faces under it.
  await page.evaluate(() => { showScene("intro_lena"); while (sceneReveal) turnNext("pointer"); state.scene = "lives_back"; makeChoice({ text: "Go.", next: "crew_walk", reply: "Nobody answers." }); });
  assert.ok(!await page.locator("#free-time").isVisible(), "the faces wait for the answer");
  await page.locator("#reveal-all").tap();
  assert.ok(await page.locator("#free-time .ship-has").count() > 0 && await page.locator("#free-time .ship-has").first().isVisible() && await page.locator("#story .choice-reply").isVisible(), "the answer and the faces");
  // On a picture that stands alone it brings back the button for the picture.
  await page.evaluate(() => { turnSeen.clear(); showScene("intro_lena"); });
  assert.ok(await page.evaluate(() => turnPictureAlone()), "the picture alone again");
  await page.locator("#reveal-all").tap();
  assert.ok(await page.locator("#turn-picture").isVisible(), "the bar after Show all");
}
// SUN-GEMINI-UI-02: Rourke's death, by taps from the first screen of a run, and then in every telling: the words, and only after them the number and the body.
async function firstDeath(browser, home, order) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("paced"); drawBigOrders = () => {}; beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); });
  const read = async () => { while (await page.evaluate(() => !!sceneReveal)) { await page.waitForTimeout(450); await page.locator("#reveal-next").tap(); } await page.waitForTimeout(450); };
  const told = async (aboard, next, where) => {
    for (let said = false, body = false; ;) {
      const now = await at(page), shown = await page.evaluate(() => !document.getElementById("turn-still") && document.getElementById("scene-image").__ssManagedSource === TURN_BODY), dies = await page.evaluate(words => TURN_DIED[state.scene].test(words), now.words);
      assert.ok(said || now.crew === aboard && !shown, `${where}: the number and the body wait: ${JSON.stringify(now)}`);
      if (shown && !body) { body = true; assert.ok(now.alone && now.crew === aboard - 1, `${where}: the body alone first: ${JSON.stringify(now)}`); }
      said ||= dies;
      if (now.last) { assert.ok(body && now.crew === aboard - 1, `${where}: at the end`); return; }
      await next();
    }
  };
  await read(); await page.locator("#choices > button", { hasText: "dying man" }).tap(); await read();
  const aboard = (await at(page)).crew;
  await page.locator("#choices > button:visible").nth(order).tap();
  const id = await page.evaluate(() => state.scene), first = await at(page);
  assert.ok(first.still && !first.alone && first.crew === aboard, `${id}: the first page is words on the old picture: ${JSON.stringify(first)}`);
  await told(aboard, async () => { await page.waitForTimeout(900); await page.locator("#reveal-next").tap(); }, id);
  for (const [telling, round] of [["a", "1"], ["a", "3"], ["b", "1"], ["b", "3"]]) for (const quiet of order ? [false] : [false, true]) {
    await page.evaluate(([telling, round, from]) => { beginFreshCampaign({ persist: false }); Object.assign(state.flags, { telling, round }); turnSeen.clear(); showScene(from, { resume: true }); while (sceneReveal) turnNext("pointer"); }, [telling, round, quiet ? "wake" : "dying"]);
    await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
    const crew = (await at(page)).crew;
    await page.evaluate(([from, id]) => makeChoice(scenes[from].choices.find(c => c.next === id)), quiet ? ["wake", "silence"] : ["dying", id]);
    await told(crew, () => page.evaluate(() => { turnNext("pointer"); }), `${quiet ? "silence" : id} ${telling}${round}`);
  }
  await page.close();
}
// The card about the top bar, and the form for the log on a first run.
async function firstOrders(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { acknowledgeTone(); setTextPace("paced"); drawBigOrders = () => {}; });
  await page.evaluate(() => { beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); state.flags.first = "unsigned"; tutorialAfterFirstOrder = true; while (sceneReveal) turnNext("pointer"); });
  await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
  await page.evaluate(() => makeChoice({ text: "Take command.", next: "intro_lena", reply: "Nobody answers." }));
  // SUN-FIRST-FIFTEEN-01: the card about the numbers comes with the first answers that have one under them, not before.
  const early = await page.evaluate(() => { let seen = isTutorialOpen(); while (sceneReveal && turnNext("pointer")) seen ||= isTutorialOpen() && !gameplayChoiceButtons().some(b => b.innerHTML.includes("choice-effects")); return seen; });
  assert.equal(early, false, "the card comes before there is a number to explain");
  await page.evaluate(() => { tutorialAfterFirstOrder = false; dismissTutorial(); });
  await page.evaluate(() => { while (sceneReveal) turnNext("pointer"); });
  await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
  const lena = await page.evaluate(() => document.getElementById("scene-image").src);
  for (const all of [false, true]) {
    await page.evaluate(() => makeChoice(scenes.intro_lena.choices[0]));
    const form = page.locator("#commander-create-ok");
    assert.ok(!await form.isVisible() && /Lena/.test((await at(page)).words) && await page.evaluate(src => document.getElementById("scene-image").src === src && !!document.querySelector("#choice-made .chose"), lena), "her answer is read on her own picture, before the form");
    if (all) { await page.evaluate(() => { showAllFromControl({ detail: 1 }); }); await page.waitForTimeout(700); await page.locator("#choices > button").tap(); }
    else for (let n = 0; n < 6 && !await form.isVisible(); n++) await page.evaluate(() => turnNext("pointer"));
    assert.ok(await form.isVisible(), "then the form");
    await form.tap();
    assert.equal(await page.evaluate(() => [state.scene, state.flags.first, document.querySelectorAll("#story .choice-reply, #choice-made").length].join()), "intro_elias,signed,0", "and then Elias, without her answer");
    assert.ok(await page.evaluate(() => { const e = runBacklog.entries[runBacklog.entries.length - 1]; return e.s === "intro_elias" && e.r.length > 0; }), "the Backlog has it");
    await page.evaluate(() => { showScene("intro_lena", { resume: true }); state.flags.first = "unsigned"; });
    await page.waitForFunction(() => document.getElementById("scene-image").currentSrc.includes("lena"));
  }
  await page.evaluate(() => { drawBigOrders = () => {}; beginFreshCampaign({ persist: false }); showScene("intro_lena"); });
  await page.waitForFunction(() => document.getElementById("scene-image").currentSrc);
  await afterTheAnswer(page);
  await page.close();
}

// One conversation, by hand: everything that a thumb can do on it.
async function oneConversation(browser, home) {
  const page = await (await browser.newContext({ viewport: { width: 393, height: 660 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("paced"); drawBigOrders = () => {}; beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); makeChoice({ text: "Go on.", next: "intro_lena" }); });
  const bar = () => page.evaluate(() => [...document.querySelectorAll("#turn-bar button")].filter(b => b.offsetWidth && getComputedStyle(b).visibility === "visible").sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(b => b.textContent.replace("▾", "").trim()));
  if (await page.evaluate(() => turnPictureAlone())) { assert.deepEqual(await bar(), ["Show all", "Read on"], "on a new picture"); await page.evaluate(() => turnNext("pointer")); }
  assert.deepEqual(await bar(), ["Picture only", "Show all", "Read on"], "while there is more to read");
  assert.equal(await page.locator("#story p.spoken > .face-crop").count(), 0, "no second face for somebody who is in the picture");
  for (let at = await page.evaluate(() => turnAt); await page.evaluate(() => !!sceneReveal); at++) {
    await page.locator("#main").tap({ position: { x: 190, y: 120 } });
    assert.equal(await page.evaluate(() => turnAt), at + 1, "a tap turns one page");
  }
  assert.deepEqual(await bar(), ["Picture only", "Read back", "Ask Lena"], "at the choice");
  const asked = await page.evaluate(() => state.scene);
  await page.locator("#turn-ask").tap();
  assert.equal(await page.locator("#choices > button:visible").count(), 0, "the orders wait while you ask");
  await page.locator("#asks button").first().tap();
  assert.equal(await page.locator("#asks button.asked").count(), 1, "what has been asked is gray");
  assert.equal(await page.locator("#story p.spoken:not(.turn-past):visible").count(), 2, "the question and the answer");
  await page.locator("#turn-ask").tap();
  assert.equal(await page.locator("#choices > button:visible").count(), 2, "back to the choices");
  assert.equal(await page.evaluate(() => state.scene), asked, "asking decides nothing");
  await page.locator("#turn-read-back").tap(); await page.waitForTimeout(60);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll("#story .turn-past")].every(el => getComputedStyle(el).opacity === "1") && document.getElementById("main").scrollTop < 5), "read back from the first line");
  await page.locator("#turn-read-back").tap(); await page.waitForTimeout(60);
  await page.locator("#turn-picture").tap();
  assert.ok(await page.locator("#plate-viewer-image").isVisible(), "the picture on its own");
  await page.locator("#plate-viewer-frame").tap();
  await page.waitForTimeout(400);
  const picture = await page.evaluate(() => document.getElementById("scene-image").src);
  await page.locator("#choices > button").first().tap();
  assert.equal(await page.evaluate(() => (document.getElementById("turn-still") || document.getElementById("scene-image")).src), picture, "the picture stays for the answer");
  assert.match(await page.locator("#choice-made").innerText(), /You\s+You decide/);
  // A picture that this run hasn't shown stands alone once, after the answer, and a tap on it starts the words. The second time they're there at once.
  const alone = () => page.evaluate(() => [turnPictureAlone(), turnPages ? turnPages.filter(p => p.picture).length : 0, [...document.querySelectorAll("#story .scene-text > *")].filter(el => el.getBoundingClientRect().height && getComputedStyle(el).opacity !== "0").length].join());
  await page.evaluate(() => {
    turnSeen.clear(); scenes.turn_new = { text: "The lamps are on.\n\nWhat now?", image: "images/hydroponics.jpg", choices: [{ text: "Go on.", next: "intro_lena" }, { text: "Wait.", next: "intro_lena" }] };
    showScene("intro_lena"); while (sceneReveal) turnNext("pointer"); makeChoice({ text: "Go and look.", next: "turn_new", reply: "Nobody answers." });
  });
  assert.match(await alone(), /^false,1,[1-9]/, "first the answer");
  await page.evaluate(() => turnNext("pointer"));
  assert.equal(await alone(), "true,1,0", "then the picture, and nothing on it");
  assert.ok(await page.evaluate(() => document.getElementById("scene-image-wrap").getBoundingClientRect().bottom > document.getElementById("turn-bar").getBoundingClientRect().top - 24), "it has the whole room");
  await page.locator("#main").tap({ position: { x: 100, y: 120 } });
  await page.waitForTimeout(500);
  assert.match(await alone(), /^false,1,[1-9]/, "a tap on it starts the words");
  assert.ok(!await page.locator("#plate-viewer-image").isVisible(), "and opens nothing");
  await page.evaluate(() => { while (sceneReveal) turnNext("pointer"); makeChoice({ text: "Look again.", next: "turn_new" }); });
  assert.match(await alone(), /^false,0,[1-9]/, "not a second time");
  // Every private hour that has a picture is read on it as well, whole, a page at a time, however long it is.
  const hours = await page.evaluate(() => [...new Set([...Object.keys(PRIVATE_HOURS), ...Object.keys(scenes).filter(id => isIntimateScene(id))])].filter(id => scenes[id]).flatMap(id => {
    beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game");
    try { showScene(id, { skipOnEnter: true }); } catch (e) { return []; } // one that needs a run behind it
    if (!turnPicture() || !turnPages) return [];
    const wrong = turnIsOver() || turnMaps().length ? [] : ["under the picture"], unread = new Set(document.querySelectorAll("#story .scene-text > p")), main = document.getElementById("main");
    for (;;) {
      for (const el of [...turnPages[turnAt].els, turnPages[turnAt].kept]) unread.delete(el);
      if (!turnPages[turnAt].last && turnTall(turnPages[turnAt].els) > main.clientHeight * 0.66) wrong.push("a page over two thirds of the picture");
      if (!sceneReveal) break;
      turnNext("pointer");
    }
    if (unread.size) wrong.push(`${unread.size} paragraphs never shown`);
    return [[id, wrong.join()]];
  }));
  assert.ok(hours.length >= 13, `only ${hours.length} private hours were read`);
  assert.deepEqual(hours.filter(([, wrong]) => wrong), []);
  await page.evaluate(() => { beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game"); showScene("intro_lena"); });
  // Somebody dies of it: no gain stands beside the order, and the number goes down once the answer has been read.
  await page.evaluate(() => { while (sceneReveal) turnNext("pointer"); });
  const died = await page.evaluate(() => {
    const before = document.getElementById("stat-survivors").textContent;
    scenes.turn_check = { text: () => { kill("elias", "for the check"); return "Elias is dead."; }, onEnter() { kill("elias", "for the check"); }, choices: [{ text: "Go on.", next: "intro_lena" }] };
    makeChoice({ text: "Shut the door.", next: "turn_check", effects: { integrity: 5 }, reply: "The door goes shut." });
    const held = document.getElementById("stat-survivors").textContent, made = document.getElementById("choice-made").textContent;
    turnNext("pointer");
    return { before, held, made, after: document.getElementById("stat-survivors").textContent };
  });
  assert.equal(died.held, died.before); assert.equal(Number(died.after), Number(died.before) - 1); assert.doesNotMatch(died.made, /Hull/);
  // The names of whoever was moved stand where the thumb is. A tap on one reads on; they open a page once the answer has been read back.
  await page.evaluate(() => {
    scenes.turn_names = { text: `${"One line of the scene, and then ".repeat(12)}\n\n${"Another line of it, and then ".repeat(12)}\n\nWhat now?`, choices: [{ text: "Go on.", next: "intro_lena" }, { text: "Wait.", next: "intro_lena" }] };
    sceneImages.turn_names = sceneImages.intro_lena;
    showScene("intro_lena"); makeChoice({ text: "Sit down beside her.", next: "turn_names", trust: { lena: 5, mira: -5 }, reply: "She moves over." });
  });
  const name = page.locator('#choice-made [data-crew="lena"]'), sheet = page.locator("#crew-sheet");
  const tapName = async () => { const box = await name.boundingBox(); await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); };
  assert.ok(await name.isVisible());
  const was = await page.evaluate(() => turnAt);
  await tapName();
  assert.ok(!await sheet.isVisible(), "a tap to read on opened somebody's page");
  assert.equal(await page.evaluate(() => turnAt), was + 1, "a tap on a name reads on");
  await page.evaluate(() => { while (sceneReveal) turnNext("pointer"); });
  await tapName();
  assert.ok(!await sheet.isVisible(), "a name that is out of sight opened a page");
  await page.locator("#turn-read-back").tap(); await page.waitForTimeout(60);
  await tapName();
  assert.ok(await sheet.isVisible(), "read back, a name opens the page");
  await page.locator("#crew-sheet-close").tap();
  // A map: beside its places a tap reads on, and nothing opens.
  await page.evaluate(() => { showScene("course_men"); turnBegins(null); });
  assert.ok(await page.evaluate(() => turnMaps().length > 0 && turnPages.length > 1), "course_men begins with its map");
  await page.evaluate(() => turnMaps().map(el => el.querySelector("svg") || el).pop().dispatchEvent(new MouseEvent("click", { bubbles: true })));
  assert.equal(await page.evaluate(() => turnAt), 1, "a tap on the map reads on");
  await page.close();
}

const playwright = await loadPlaywright();
let browser = null;
try { browser = playwright && await playwright.chromium.launch(); } catch { /* not installed */ }
let pages = 0, screens = 0;
if (browser) {
  const { server, home } = await serveGame();
  try {
    const rows = await Promise.all([[393, 660, 5], [390, 664, 6]].map(async ([width, height, seed]) => {
      const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(home, { waitUntil: "domcontentloaded" });
      const row = await page.evaluate(async seed => {
        let x = seed; Math.random = () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) / 16777216; };
        acknowledgeTone(); setTextPace("paced"); drawBigOrders = () => {}; beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game");
        const words = text => text.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean), out = { bad: [], pages: 0, screens: 0 }, main = document.getElementById("main"), end = Date.now() + 40000;
        const text = p => (p.querySelector(".line") || p).textContent;
        while (out.screens < 170 && Date.now() < end && !state.ended && state.scene !== "ending_check" && turnPages) {
          await new Promise(done => requestAnimationFrame(done));
          const id = state.scene, blocks = sceneRevealBlocks(), up = new Set(); let taps = 0;
          const look = () => {
            const last = !sceneReveal, app = document.getElementById("app"), over = app.classList.contains("turn-over"), stage = main.getBoundingClientRect(), wrap = document.getElementById("scene-image-wrap").getBoundingClientRect(), map = turnMaps().some(el => el.getBoundingClientRect().height);
            const shown = [...turnText().children].filter(el => el.getBoundingClientRect().height && !el.matches(".turn-past")), top = Math.min(...shown.map(el => el.getBoundingClientRect().top)), low = Math.max(...shown.map(el => el.getBoundingClientRect().bottom));
            blocks.forEach(p => { if (shown.includes(p)) up.add(p); });
            if (gameplayChoiceButtons().some(b => b.getBoundingClientRect().height) !== last && !freeTimeOn()) out.bad.push(`${id}: buttons on page ${taps + 1}`);
            if (over && (wrap.height < stage.height - 2 || Math.abs(wrap.top - stage.top) > 1)) out.bad.push(`${id}: the picture is ${wrap.height}px of ${stage.height}`);
            if (!over && !freeTimeOn() && turnPicture() && wrap.height < 126) out.bad.push(`${id}: the picture is ${wrap.height}px`);
            if (!map && shown.length && (top < stage.top - 2 || !last && low > stage.bottom + (over ? 2 : 60))) out.bad.push(`${id}: page ${taps + 1} stands from ${Math.round(top - stage.top)} to ${Math.round(low - stage.top)} of ${stage.height}`);
            // Two pieces to a page. A short one, and one that the same person goes on with, count half.
            const said = shown.filter(el => el.tagName === "P"), size = said.reduce((sum, el) => sum + (el.classList.contains("turn-same") || el.textContent.trim().split(/\s+/).length <= TURN_SHORT + 1 ? 0.5 : 1), 0);
            if (over && !last && size > 2) out.bad.push(`${id}: ${shown.length} on page ${taps + 1}`);
            if (over && !last && top < stage.top + stage.height * 0.22) out.bad.push(`${id}: page ${taps + 1} covers the picture from ${Math.round(top - stage.top)}`);
            if (over && [...document.querySelectorAll("#story .turn-past")].some(el => el.getClientRects().length && Number(getComputedStyle(el).opacity) > 0.01 && revealPrefersReducedMotion())) out.bad.push(`${id}: what has been read still shows`);
            if (last && !freeTimeOn() && main.scrollHeight - main.clientHeight - main.scrollTop > 30) out.long = (out.long || 0) + 1;
            out.pages++;
          };
          look(); while (sceneReveal && taps++ < 40) { advanceSceneReveal("pointer"); look(); }
          if (sceneReveal) { out.bad.push(`${id}: never ends`); break; }
          // Read before on this browser: those pages are passed over.
          if (!freeTimeOn()) for (const p of blocks) if (!up.has(p) && !hasReadBefore(p.textContent)) out.bad.push(`${id}: never shown: ${p.textContent.slice(0, 50)}`);
          // No word lost: what the pages say is what the Backlog has.
          const entry = runBacklog.entries[runBacklog.entries.length - 1], bare = part => part.replace(/(^|\n)(?!Survivors|Dead)[A-Z][a-z]+: /g, "$1");
          // The name stands over the line, so "says Mira" goes. Nothing else does. The short story under the ship says the same words again.
          const kept = words(bare(entry.t.replace(/<[^>]+>/g, " "))), shown = words(blocks.filter(p => !p.matches(".choice-reply, .ship-short")).map(text).join("\n"));
          let i = 0; const lost = kept.filter(word => word === shown[i] ? (i++, false) : !/^(says?|asks?|she|he|you|lena|elias|mira|tomas|amara|jiro|sela|vess|rourke)$/.test(word));
          const stray = blocks.map(p => p.textContent).find(part => /[.!?] "( |$)/.test(part)); if (stray) out.bad.push(`${id}: a space before the closing quote: ${stray.slice(-60)}`);
          if (entry.s === id && !document.querySelector("#asks") && (lost.length || i < shown.length)) out.bad.push(`${id}: not as it was written: ${lost.slice(0, 5).join(" ")} / ${shown.slice(i, i + 5).join(" ")}`);
          out.screens++;
          const list = orderedChoices(id, (typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices) || []).filter(choiceIsOpen);
          if (!list.length) break; makeChoice(list[Math.floor(Math.random() * list.length)]);
        }
        return out;
      }, seed);
      return { ...row, bad: [...row.bad, ...errors] };
    }));
    assert.deepEqual(rows.flatMap(row => row.bad), []);
    await Promise.all([oneConversation(browser, home), firstOrders(browser, home), ...[0, 1, 2].map(order => firstDeath(browser, home, order))]);
    pages = rows.reduce((sum, row) => sum + row.pages, 0); screens = rows.reduce((sum, row) => sum + row.screens, 0);
    const long = rows.reduce((sum, row) => sum + (row.long || 0), 0);
    assert.ok(screens > 200, `only ${screens} screens`);
    assert.ok(long / screens < 0.06, `${long} of ${screens} screens have buttons out of sight`);
  } finally { await browser.close(); server.close(); }
}
console.log(`PASS sun-playerflow-turn: ${out.seen} ways to spend free time, each with a name; ${Object.keys(out.own).length} halves of people's own stories begun from their page; ${browser ? `${screens} screens in ${pages} pages, nothing lost and nothing to scroll` : "browser half NOT_AVAILABLE"}`);
