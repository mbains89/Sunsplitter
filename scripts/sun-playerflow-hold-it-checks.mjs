// SUN-HOLD-IT-01 — an order that you hold on to, and letting go as an answer (src/hold-it.js). Checks that:
//   A. every pad stands for two different buttons of its scene, both free and always there, and every way through that hour leaves whole:
//      the line comes in whoever rides it, and in press_in she's told apart in what follows by whether she had the rest of it;
//   B. in Chromium at 390 px, with a finger (SUN-HAND-MOVES-01): a tap is nothing, and so is a thumb that lies still or goes the wrong way;
//      the right move to the end is `held`, in each of the four moves; lifting for a new grip is part of it; letting go gives a moment, and
//      then it's `letGo`; a gesture that the phone takes away isn't letting go; the pad stays where the thumb is and as high as it was, is
//      gone on other screens and while there is text to read, and is hidden from a screen reader.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

// Both halves start a scene in the same way.
const START = `(id, flags = {}) => { resetRunState(); kill("rourke", "test"); for (const w of ["jiro", "vess"]) state.recovered[w] = true; state.crisisPath = flags.press ? flags.path : null;
  Object.assign(state.flags, { telling: "b", priority: "repairs", act1_left: "none", lives_next: "faction_split" }, flags); showScene(id, { skipOnEnter: true, firstView: true }); }`;
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const start = ${START}, r = { errors: [], lines: [], in: [] };
  const looks = [["elias", {}], ["elias", { tether_rushed: true }], ...CLOSE_PARTNERS.filter(w => LEADS[w]).flatMap(who => ["breath", "custody"].map(path => [who, { press: "self", press_who: who, press_how: "asked", path }]))];
  for (const id of Object.keys(HOLDS)) for (const [who, flags] of looks.filter(([, f]) => !!f.press === (id === "press_in"))) {
    start(id, flags); const at = [id, who, flags.path || ""].join(" "), list = scenes[id].choices, held = list.filter(HOLDS[id].held), letGo = list.filter(HOLDS[id].letGo);
    if (held.length !== 1 || letGo.length !== 1 || held[0].text === letGo[0].text) r.errors.push(at + ": " + held.length + " held, " + letGo.length + " let go");
    for (const c of [held[0], letGo[0]]) if (!choiceIsOpen(c) || c.requires || !scenes[c.next]) r.errors.push(at + ": not always there: " + c.text);
    const lines = HOLDS[id].lines(), moves = HOLDS[id].moves(); if (moves.length !== lines.length || !moves.every(m => HOLD_MOVES[m]) || !HOLDS[id].art) r.errors.push(at + ": a line without a move"); r.lines.push(...lines); if (lines.reduce((ms, line) => ms + holdLineMs(line), 0) > 18000) r.errors.push(at + ": too long to hold");
    if (id !== "press_in") continue;
    r.in.push([who, scenes[id].text()]);
    for (const c of [held[0], letGo[0]]) {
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

    // One stroke is 60 px in 200 ms, from where the thumb is, and half the strokes go back without lifting.
    let x = 0, y = 0, way = 0;
    const move = async (dx, dy) => { x += dx; y += dy; await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }); };
    const take = async () => { const b = await down(); x = b.x + b.width / 2; y = b.y + b.height / 2; return b; };
    const strokes = { down: () => move(0, 60), up: () => move(0, -60), side: () => move((way = -way || 1) * 80, 0), turn: async () => { for (let i = 0; i < 3; i++) { way += .5; await move(Math.cos(way) * 14, Math.sin(way) * 14); } } };
    const line = () => page.locator("#hold-line").innerText(), moveNow = () => page.evaluate(() => holdNow && holdNow.moves[holdNow.at]);
    // Do what the pad says for this long, or until the scene is over; between two pulls the thumb comes up.
    const work = async (ms, kind) => {
      for (let t = 0; t < ms; t += 200) {
        const now = await moveNow(); if (!now) return;
        await strokes[kind || now](); await page.clock.runFor(200);
        if (["down", "up"].includes(now) && t % 600 === 400 && await moveNow()) { await send("touchEnd"); await page.clock.runFor(300); await take(); }
      }
    };

    await start("act2_tether_hand_elias"); assert.equal(await page.locator("#hold-it").getAttribute("aria-hidden"), "true"); assert.match(await page.locator("#hold-how").innerText(), /Pull down/);
    await take(); await page.clock.runFor(500); await send("touchEnd"); await page.clock.runFor(6000); assert.equal(await at(), "act2_tether_hand_elias", "a tap isn't a hold");
    const first = await take(); await page.clock.runFor(4000); await work(1000, "up"); assert.equal(await page.evaluate(() => holdNow.held), 0, "a thumb that lies still, or goes the wrong way, brings in line"); await send("touchEnd");
    await take(); await work(4200); const later = await pad.boundingBox(); assert.match(await line(), /swing/); assert.match(await page.locator("#hold-how").innerText(), /Slide your thumb/);
    assert.ok(Math.abs(first.y - later.y) < 1 && Math.abs(first.height - later.height) < 1, `the pad moved ${first.y - later.y} px from under the thumb`);
    await send("touchEnd"); await page.clock.runFor(1500); assert.match(await line(), /Take hold again/); assert.equal(await at(), "act2_tether_hand_elias");
    await take(); await work(600); await send("touchCancel"); await page.clock.runFor(9000); assert.equal(await at(), "act2_tether_hand_elias", "the phone took it away");
    await take(); await work(20000); await send("touchEnd"); assert.equal(await at(), "act2_tether_dock", "pulled in to the end"); assert.ok(!await pad.isVisible(), "still there on the next screen");
    await start("act2_tether_hand_mira"); await take(); await work(2400); await send("touchEnd"); await page.clock.runFor(4000);
    assert.equal(await at(), "act2_tether_dock"); assert.match(await page.locator("#story").innerText(), /why I'm cross|by herself/, "letting go");
    for (const path of ["breath", "custody"]) {
      const self = { press: "self", press_who: "amara", press_how: "asked", path };
      await start("press_in", self); await take(); await work(22000); await send("touchEnd"); assert.equal(await page.evaluate(() => state.flags.press_held), "all", `${path}: to the end`);
    }
    await start("press_in", { press: "self", press_who: "amara", press_how: "asked", path: "breath" }); await take(); await work(2400); await send("touchEnd"); await page.clock.runFor(4000); assert.equal(await page.evaluate(() => state.flags.press_held), "shared");
    await page.evaluate(`(${START})("act2_tether_hand_elias")`); await page.evaluate(() => setSceneRevealChrome(true)); assert.ok(!await pad.isVisible(), "there while there's text to read");
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
}
console.log(`SUN-HOLD-IT PASS: ${new Set(out.lines).size} lines, ${out.in.length} readings of the hour`);
