// SUN-HOLD-IT-01 — an order that you do with your hands (src/hold-it.js). Checks that:
//   A. every pad stands for one button of its scene, free and always there, and every way through that hour leaves whole: the line comes in
//      whoever rides it, and in press_in she's told apart in what follows by whether she had the rest of it;
//   B. in Chromium at 390 px, with a finger (SUN-PULL-HANDLE-01): the handle goes where the thumb goes; a tap, a thumb that lies still and one
//      that goes the wrong way do nothing; each of the seven moves, to the end of its way once a line, is `held`, with the thumb lifted in between
//      or not; letting go halfway loses only that pull, however long it lasts, and never answers; the pad stays where it is and as high as it was,
//      (to keep hold is the one that needs the clock, and it waits while the thumb is up; the ring and the dial stay where they were left)
//      is gone on other screens and while there is text to read, and is hidden from a screen reader.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

// Both halves start a scene in the same way.
const START = `(id, flags = {}) => { resetRunState(); kill("rourke", "test"); for (const w of flags.press || id.includes("tether") || id === "water_joint" ? ["jiro", "vess"] : ["tomas", "jiro", "vess"]) state.recovered[w] = true; state.crisisPath = flags.press ? flags.path : null;
  Object.assign(state.flags, { telling: "b", priority: "repairs", act1_left: "none", lives_next: "faction_split" }, flags); showScene(id, { skipOnEnter: true, firstView: true }); }`;
// SUN-MORE-HANDS-01: the six quiet moments, what each needs to be there, and what shows that its own button was pressed.
const QUIET = { coat_done: [{ coat: "rain" }, "coat_end", "worn"], tune: [{}, "tune", "slow"], outside_dark: [{ outside_with: "lena" }, "said_outside", "hush"], drift_loose: [{}, "drift", "aim"], drift_garden: [{}, "button", "Blow on it, very gently, and send it down the row."], good_night_after: [{ good_night: "no" }, "good_night_end", "log"] };
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const start = ${START}, quiet = ${JSON.stringify(QUIET)}, r = { errors: [], lines: [], in: [] };
  const looks = [["elias", {}], ["elias", { tether_rushed: true }], ...CLOSE_PARTNERS.filter(w => LEADS[w]).flatMap(who => ["breath", "custody"].map(path => [who, { press: "self", press_who: who, press_how: "asked", path }]))];
  for (const id of Object.keys(HOLDS)) for (const [who, flags] of quiet[id] ? CREW_ORDER.filter(w => w !== "rourke").map(who => [who, { ...quiet[id][0], ...(id === "outside_dark" && { outside_with: who }) }]) : looks.filter(([, f]) => !!f.press === (id === "press_in"))) {
    start(id, flags); const at = [id, who, flags.path || ""].join(" "), list = scenes[id].choices, held = list.filter(HOLDS[id].held), others = list.filter(c => !HOLDS[id].held(c));
    if (held.length !== 1 || !others.length) r.errors.push(at + ": " + held.length + " held, " + others.length + " others");
    for (const c of [held[0], others.at(-1)].filter(Boolean)) if (!choiceIsOpen(c) || c.requires || !scenes[c.next]) r.errors.push(at + ": not always there: " + c.text);
    const lines = HOLDS[id].lines(), moves = HOLDS[id].moves(); if (moves.length !== lines.length || !moves.every(m => HOLD_MOVES[m]) || !HOLDS[id].art) r.errors.push(at + ": a line without a move"); r.lines.push(...lines); if (lines.length > 5) r.errors.push(at + ": too many pulls");
    if (id !== "press_in") continue;
    r.in.push([who, scenes[id].text()]);
    for (const c of [held[0], others[0]]) {
      start(id, flags); r.in.push([who, c.reply.map(l => l.text || l).join(" ")]); document.getElementById("choices").children = []; makeChoice(c);
      if (state.flags.press_held !== c.flag.press_held || state.scene === "press_in") r.errors.push(at + ": " + state.scene);
      const after = pressAfterLine() + homeText(who) + homeChoices(who).map(x => x.reply[0].text).join(" ") + homeRemainsLine(who); r.in.push([who, after]);
      if (who === "mira" && after.includes("sixty-seven") === (c.flag.press_held === "shared")) r.errors.push(at + ": sixty-seven minutes of yours, " + c.flag.press_held);
    }
  }
  return r;
})())`, 60_000));
assert.deepEqual(out.errors, []);
for (const line of out.lines) assert.ok(line.length < 90 && !/undefined|\u2014/.test(line), line);
for (const [who, text] of out.in) {
  assert.doesNotMatch(text, /undefined|\u2014|\[object/, who);
  if (who === "sela") for (const [line] of text.matchAll(/"[^"]*"(?=,? says Sela)|(?<=says Sela[^"]{0,60})"[^"]*"/g)) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
}

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("B: NOT_AVAILABLE (no Playwright here); the browser half did not run");
else {
  const { server, home } = await serveGame(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.clock.install({ time: 1e12 }); await page.goto(home); await page.clock.pauseAt(1e12 + 6e5); // only runFor moves it, however slow the machine is
    const touch = await page.context().newCDPSession(page), pad = page.locator("#hold-pad"), at = () => page.evaluate(() => state.scene);
    // The page may get a touch a moment after the browser says that it was sent, so wait until the pad has it before the clock goes on.
    const send = async (type, touchPoints = []) => {
      await touch.send("Input.dispatchTouchEvent", { type, touchPoints });
      for (let i = 0; i < 200 && await page.evaluate(() => !!(holdNow && holdNow.down)) !== (type === "touchStart"); i++) await new Promise(done => setTimeout(done, 25));
    };
    const start = async (id, flags = {}) => { await page.evaluate(`showScreen("game"); (${START})(${JSON.stringify(id)}, ${JSON.stringify(flags)}); finishSceneReveal("setting")`);
      // Until the picture is in, the pad can still move, and the thumb would land on a button.
      for (let i = 0; i < 400 && !await page.evaluate(() => { const img = document.getElementById("scene-image"); return img.complete && img.naturalWidth > 0; }); i++) await new Promise(done => setTimeout(done, 25));
      await page.clock.runFor(1000); await pad.scrollIntoViewIfNeeded(); await page.clock.runFor(600); };
    // On a busy machine the page can still be scrolling, whatever its clock says: the thumb goes down once the pad stays where it is.
    const still = async () => { let box = await pad.boundingBox();
      for (let i = 0, same = 0; i < 200 && same < 4; i++) { await new Promise(done => setTimeout(done, 50)); const now = await pad.boundingBox(); same = Math.abs(now.y - box.y) < .01 ? same + 1 : 0; box = now; }
      return box; };
    const down = async () => { const b = await still(); await send("touchStart", [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }]); return b; };

    // The thumb takes hold in the middle of the pad, wherever the handle is, except for the wheel: that goes round its own middle.
    let x = 0, y = 0;
    const to = async (nx, ny) => { x = nx; y = ny; await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }); };
    const take = async () => { const b = await down(); x = b.x + b.width / 2; y = b.y + b.height / 2; return b; };
    const now = () => page.evaluate(() => holdNow && { at: holdNow.at, move: holdNow.moves[holdNow.at], pos: holdNow.pos });
    const line = () => page.locator("#hold-line").innerText(), how = () => page.locator("#hold-how").innerText();
    const reached = async at => { for (let i = 0; i < 80; i++) { const is = await now(); if (!is || is.at >= at) return; await new Promise(done => setTimeout(done, 25)); } assert.fail(`the pull to ${at} didn't count: ${JSON.stringify(await now())}`); };
    const pull = async () => {
      const is = await now(), art = await page.locator("#hold-art").boundingBox();
      if (is.move === "turn") for (let i = 0; i <= 14; i++) await to(art.x + art.width / 2 + Math.cos(i / 2) * 40, art.y + art.height / 2 + Math.sin(i / 2) * 40);
      else if (is.move === "keep") await page.clock.runFor(2100);
      else if (is.move === "aim") { const off = await page.evaluate(() => [holdNow.offX, holdNow.offY]); await to(x - off[0] * art.width / 4, y - off[1] * art.width / 4); }
      else if (is.move === "dial") for (const way = await page.evaluate(() => Math.sign(HOLD_SPOTS[holdNow.at] - holdNow.pos)); (await now())?.at === is.at;) { await to(x + way * 12, y); await new Promise(done => setTimeout(done, 15)); }
      else if (is.move === "side") await to(x + (is.pos > 0.5 ? -1 : 1) * art.width, y);
      else { const way = is.move === "down" ? 1 : -1; if (is.pos > 0.5) await to(x, y - way * 90); await to(x, y + way * 90); }
      await reached(is.at + 1);
    };

    await start("act2_tether_hand_elias"); assert.equal(await page.locator("#hold-it").getAttribute("aria-hidden"), "true"); assert.match(await how(), /all the way down . 4 to go/);
    await take(); await page.clock.runFor(4000); await send("touchEnd"); await page.clock.runFor(9000); assert.deepEqual([await at(), await line(), (await now()).pos], ["act2_tether_hand_elias", "", 0], "a tap isn't a pull");
    const first = await take(); await to(x, y - 90); await to(x + 60, y); assert.deepEqual((await now()).pos, 0, "the wrong way");
    await to(x, y + 40); await new Promise(done => setTimeout(done, 100)); const half = await now(); assert.ok(half.at === 0 && half.pos > 0.4 && half.pos < 0.6, `40 px is half of the way: ${half.pos}`); assert.match(await line(), /comes tight/);
    await send("touchEnd"); assert.equal((await now()).pos, 0, "it slides back"); await page.clock.runFor(60000); assert.equal(await at(), "act2_tether_hand_elias", "letting go is no answer");
    await take(); await pull(); await send("touchEnd"); assert.match(await line(), /swing/); assert.match(await how(), /Slide it across . 3 to go/);
    const later = await pad.boundingBox(); assert.ok(Math.abs(first.y - later.y) < 1 && Math.abs(first.height - later.height) < 1, `the pad moved ${first.y - later.y} px from under the thumb`);
    await take(); await touch.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] }); await page.clock.runFor(9000); assert.deepEqual([await at(), (await now()).at], ["act2_tether_hand_elias", 1], "the phone took it away");
    for (let i = 0; i < 200 && await page.evaluate(() => holdNow.down); i++) await new Promise(done => setTimeout(done, 25));
    await take(); await pull(); await pull(); await pull(); await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); assert.equal(await at(), "act2_tether_dock", "pulled in to the end, without lifting"); assert.ok(!await pad.isVisible(), "still there on the next screen");
    await start("water_joint"); for (let i = 0; i < 4; i++) { await take(); await pull(); await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await new Promise(done => setTimeout(done, 100)); } assert.equal(await page.evaluate(() => state.flags.water_joint), "held", "across and back");
    await page.evaluate(() => { const press = makeChoice; window.pressed = ""; makeChoice = (c, ...rest) => { pressed = c.text; return press(c, ...rest); }; });
    for (const [id, [flags, key, value]] of Object.entries(QUIET)) {
      await start(id, flags); assert.ok(await pad.isVisible(), `${id}: no pad`);
      for (let i = 0; i < 5 && await now(); i++) { const was = await pad.boundingBox(); await take(); await pull(); await send("touchEnd"); if (await now()) { const is = await pad.boundingBox(); assert.ok(Math.abs(is.y - was.y) < 1 && Math.abs(is.height - was.height) < 1, `${id}: the pad moved`); } }
      assert.equal(await page.evaluate(k => k === "button" ? pressed : state.flags[k], key), value, `${id}: done`);
    }
    await start("outside_dark", QUIET.outside_dark[0]); await take(); await page.clock.runFor(900); await send("touchEnd"); const kept = (await now()).pos; await page.clock.runFor(30000); assert.ok(kept > 0.3 && (await now()).pos === kept, "keeping hold waits for the thumb");
    await start("good_night_after", QUIET.good_night_after[0]); await take(); await to(x + 60, y); await send("touchEnd"); assert.ok((await now()).pos > 0.1, "the dial stays where it was left");
    await start("coat_done", QUIET.coat_done[0]); for (let i = 0; i < 2; i++) { await take(); await to(x + 140, y); await send("touchEnd"); } assert.equal((await now()).at, 1, "a button goes through in two goes from the middle of the pad");
    await start("good_night_after", QUIET.good_night_after[0]); await take(); for (let i = 0; i < 12; i++) { await to(x + 1, y); await new Promise(done => setTimeout(done, 15)); } assert.match(await line(), /It hisses/, "a slow slide shows the first line"); await send("touchEnd");
    await start("drift_garden"); assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("hold-pad")).getPropertyValue("--pull").trim()), "#8fc3dd", "water isn't gold");
    await page.evaluate(() => { for (const button of gameplayChoiceButtons()) if (/^Turn the radio on/.test(button.__ssChoice.text)) button.remove(); holdDraw("good_night_after"); }); assert.ok(!await pad.isVisible(), "no pad without its button");
    for (const path of ["breath", "custody"]) {
      await start("press_in", { press: "self", press_who: "amara", press_how: "asked", path }); await take(); for (let i = 0; i < 5; i++) await pull();
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); assert.equal(await page.evaluate(() => state.flags.press_held), "all", `${path}: to the end`);
    }
    await page.evaluate(`(${START})("act2_tether_hand_elias")`); await page.evaluate(() => setSceneRevealChrome(true)); assert.ok(!await pad.isVisible(), "there while there's text to read");
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
}
console.log(`SUN-HOLD-IT PASS: ${new Set(out.lines).size} lines, ${out.in.length} readings of the hour`);
