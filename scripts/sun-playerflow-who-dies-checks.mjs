// SUN-WHO-DIES-01: a button that kills somebody says who, and no other button does.
//   A. Every scene with a kill() has its row in WHO_DIES. In whole runs, whoever dies of a tap is who the button named, always.
//   B. A button that leaves somebody behind says "Risks a life", and the screen after it still has a way to turn round.
//   C. Chromium, at phone size: the mark is seen whole on its button, with the prices on and off.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const r = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  localStorage.clear(); localStorage.setItem("sunsplitter_text_pace_v1", "instant"); window.confirm = () => true;
  const source = id => { const about = Object.getOwnPropertyDescriptors(scenes[id]); return String(about.onEnter?.value || ""); };
  const unlisted = Object.keys(scenes).filter(id => /\\bkill\\((?!"rourke")/.test(source(id)) && !WHO_DIES[id] && !DIES_LATER.includes(id)); // sun-playerflow-planet-year-checks: what the order says, and who is lost
  const wrong = [], met = new Set(), risks = new Set(); let deaths = 0;
  for (let seed = 1; seed <= 60; seed++) {
    Math.random = seededRandom(seed * 7919); const pick = seededRandom(seed);
    beginFreshCampaign({ persist: false });
    for (let n = 0; n < 330 && state.scene !== "ending_check" && !state.ended; n++) {
      const id = state.scene, list = (typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices).filter(choiceIsOpen);
      if (!list.length) break;
      if (RISKS_A_LIFE.includes(id)) { risks.add(id); if (!list.some(choice => !whoDiesOf(choice).length)) wrong.push(id + ": no way to turn round"); }
      const marked = list.filter(choice => whoDiesOf(choice).length), choice = marked.length && pick() < 0.6 ? marked[Math.floor(pick() * marked.length)] : list[Math.floor(pick() * list.length)];
      const before = [...state.dead], said = whoDiesOf(choice).sort().join();
      makeChoice(choice);
      const died = state.dead.filter(who => who !== "rourke" && !before.includes(who)).sort().join();
      if (died !== said && !DIES_LATER.includes(choice.next)) wrong.push(id + ", " + choice.text + ": says [" + said + "], and [" + died + "] died");
      if (died) { deaths++; met.add(choice.next); }
    }
  }
  return { unlisted, wrong, deaths, met: [...met], all: Object.keys(WHO_DIES).length, risks: [...risks] };
})())`, 120_000));
assert.deepEqual(r.unlisted, [], "A: these scenes kill somebody and have no row in WHO_DIES");
assert.deepEqual(r.wrong, []);
assert.ok(r.deaths > 50 && r.met.length >= 7 && r.risks.length === 3, JSON.stringify(r));

const playwright = await loadPlaywright();
if (!playwright) { console.log("PASS sun-playerflow-who-dies (A, B); C NOT_AVAILABLE: no Playwright"); process.exit(0); }
const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
try {
  for (const [width, height] of [[390, 664], [320, 568]]) {
    const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
    await page.goto(home, { waitUntil: "domcontentloaded" });
    for (const [scene, words] of [["crisis", ["Amara and Sela die"]], ["left_vess", ["Vess dies", "Vess dies"]], ["vess_signal", ["Risks a life"]]]) {
      for (const prices of [true, false]) {
        const seen = await page.evaluate(([scene, prices]) => {
          acknowledgeTone(); showTutorialAfterOrder = () => {}; setTextPace("instant");
          beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game");
          state.dead = []; setShowCostsOnChoices(prices); showScene(scene);
          return [...document.querySelectorAll("#choices .choice-fate")].map(mark => {
            const a = mark.getBoundingClientRect(), b = mark.closest("button").getBoundingClientRect();
            return { words: mark.innerText, inside: a.width > 40 && a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom && b.right <= innerWidth };
          });
        }, [scene, prices]);
        assert.deepEqual(seen.map(mark => mark.words), words, `C: ${scene} at ${width}`);
        assert.ok(seen.every(mark => mark.inside), `C: ${scene} at ${width}: a mark is cut off`);
        if (process.env.SHOTS && prices) await page.screenshot({ path: `${process.env.SHOTS}/${scene}-${width}.png` });
      }
    }
  }
} finally { await browser.close(); server.close(); }
console.log(`PASS sun-playerflow-who-dies: ${r.deaths} deaths in 60 runs, each named on its button (${r.met.length} of ${r.all} places met); ${r.risks.length} places to turn round`);
