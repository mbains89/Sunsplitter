// SUN-THE-TURN-01, SUN-CONVERSATION-01, SUN-FREE-TIME-01: what the player does every turn, checked as they meet it.
// A, headless: who says a line is named only where it's certain. Free time: every way on has a short name, everybody who has something
//    for you is there, and a hang-out comes once, takes an hour and brings you back.
// B, in a real browser at phone size, whole runs by taps: every word of a screen comes up on one of its pages, nothing on a page is out of
//    sight, the picture is never small, and the buttons don't show before the last page.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const r = {}; resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
  const said = (text, before = "") => { const line = spokenLine(text, before); return line && [line.who, line.parts.filter(p => p.said).map(p => p.text).join(" ")]; };
  r.own = {};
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
      if (from) { if (HANGOUTS[state.scene]) opened.push(state.scene); else if (state.scene !== "lives_back" && !LIVES_BEATS[state.scene] && !homes[from]) homes[from] = state.scene; if (!HANGOUTS[state.scene] && state.scene !== "lives_back") from = null; }
      // Somebody's own story, begun from their page: it's over in a few screens, and back where it was begun or at somebody else's moment.
      if (own && (state.scene === own.home || LIVES_BEATS[state.scene] || ++own.screens > 8)) { if (own.screens > 8) bad["does not come back: " + own.id] = 1; else r.own[own.id] = 1; own = null; }
      if (freeTimeOn()) for (const c of list.filter(c => c !== all[all.length - 1])) {
        seen.add(c.next);
        if (!freeDoName(c)) bad["no short name: " + c.next] = 1;
        for (const who of freeDoWho(c)) if (!isAlive(who)) bad["on a dead person's page: " + c.next] = 1;
      }
      if (!list.length) break;
      const hang = freeTimeOn() && list.filter(c => HANGOUTS[c.next] || c.flag?.lives_next && !HANGOUTS[c.next]);
      const c = hang && hang.length && roll() < 0.6 ? hang[Math.floor(roll() * hang.length)] : list[Math.floor(roll() * list.length)];
      if (freeTimeOn() && c.flag?.lives_next && !HANGOUTS[c.next]) { if (came.includes(c.next)) bad["came twice: " + c.next] = 1; came.push(c.next); own = { id: c.next, home: state.scene, screens: 0 }; }
      if (freeTimeOn() && c.flag?.hangouts) { if (HANGOUTS[c.next]) from = c.next; const before = spineWalks(); makeChoice(c); if (spineWalks() !== before + 1) bad["takes no hour: " + c.next] = 1; } else makeChoice(c);
      cancelCinematic();
    }
    if (new Set(opened).size !== opened.length) bad["a hang-out came twice"] = 1;
  }
  return { ...r, bad: Object.keys(bad), seen: seen.size, homes };
})())`, 60_000));
assert.deepEqual(out.lines, [["sela", "You are standing on it."], ["mira", "It drips."], ["mira", "It drips."], null, null, null, null], "who says what");
assert.deepEqual(out.bad, []);
assert.ok(Object.keys(out.homes).length >= 5 && Object.values(out.homes).every(scene => ["act3_spine_next", "spine_late"].includes(scene)), `hang-outs lead back to free time: ${JSON.stringify(out.homes)}`);

assert.ok(Object.keys(out.own).length >= 12, `people's own stories, begun from their page: ${Object.keys(out.own).join(" ")}`);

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
        acknowledgeTone(); setTextPace("paced"); beginFreshCampaign({ persist: false }); document.getElementById("title-screen").classList.add("hidden"); showScreen("game");
        const words = text => text.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean), out = { bad: [], pages: 0, screens: 0 }, main = document.getElementById("main"), end = Date.now() + 40000;
        const text = p => (p.querySelector(".line") || p).textContent;
        while (out.screens < 170 && Date.now() < end && !state.ended && state.scene !== "ending_check" && turnPages) {
          await new Promise(done => requestAnimationFrame(done));
          const id = state.scene, blocks = sceneRevealBlocks(), up = new Set(); let taps = 0;
          const look = () => {
            const last = !sceneReveal, wrap = document.getElementById("scene-image-wrap"), over = main.scrollHeight - main.clientHeight, map = turnMaps().some(el => el.getBoundingClientRect().height);
            blocks.forEach(p => { if (p.getBoundingClientRect().height) up.add(p); });
            if (gameplayChoiceButtons().some(b => b.getBoundingClientRect().height) !== last && !freeTimeOn()) out.bad.push(`${id}: buttons on page ${taps + 1}`);
            if (!freeTimeOn() && wrap.classList.contains("visible") && wrap.offsetHeight < 126) out.bad.push(`${id}: the picture is ${wrap.offsetHeight}px`);
            if (!last && !map && over > 60) out.bad.push(`${id}: page ${taps + 1} runs ${over}px past the screen`);
            if (over > 60 && last && !freeTimeOn()) out.long = (out.long || 0) + 1;
            out.pages++;
          };
          look(); while (sceneReveal && taps++ < 40) { advanceSceneReveal("pointer"); look(); }
          if (sceneReveal) { out.bad.push(`${id}: never ends`); break; }
          // Read before on this browser: those pages are passed over.
          if (!freeTimeOn()) for (const p of blocks) if (!up.has(p) && !hasReadBefore(p.textContent)) out.bad.push(`${id}: never shown: ${p.textContent.slice(0, 50)}`);
          // No word lost: what the pages say is what the Backlog has.
          const entry = runBacklog.entries[runBacklog.entries.length - 1], bare = part => part.replace(/(^|\n)[A-Z][a-z]+: /g, "$1");
          // The name stands over the line, so "says Mira" goes. Nothing else does.
          const kept = words(bare(entry.t.replace(/<[^>]+>/g, " "))), shown = words(blocks.filter(p => !p.classList.contains("choice-reply")).map(text).join("\n"));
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
    pages = rows.reduce((sum, row) => sum + row.pages, 0); screens = rows.reduce((sum, row) => sum + row.screens, 0);
    const long = rows.reduce((sum, row) => sum + (row.long || 0), 0);
    assert.ok(screens > 200, `only ${screens} screens`);
    assert.ok(long / screens < 0.06, `${long} of ${screens} screens have buttons out of sight`);
  } finally { await browser.close(); server.close(); }
}
console.log(`PASS sun-playerflow-turn: ${out.seen} ways to spend free time, each with a name; ${Object.keys(out.own).length} halves of people's own stories begun from their page; ${browser ? `${screens} screens in ${pages} pages, nothing lost and nothing to scroll` : "browser half NOT_AVAILABLE"}`);
