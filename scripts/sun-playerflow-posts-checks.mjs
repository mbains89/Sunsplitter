// SUN-POSTS-01 — everyone to their posts (src/scenes-144.js): four places, and you say who stands where. Checks that:
//   1. in seeded runs it comes once at most, after the answer to the crisis was picked, only with four people or more, and goes on to that answer;
//   2. everybody has a line for every place and one place that's wrong for them; there's always a way to do it with nobody hurt;
//      nobody dies, and whoever is hurt is named once afterward and in What Remains;
//   3. whoever has put themselves down is wrong for it, and bandaged hands are kept off the wheel;
//   4. a place that's left empty is taken, and by somebody who shouldn't; the button reads the slate when it's pressed; Continue keeps the slate;
//   5. Sela never shortens a word, and nobody is named who isn't there;
//   6. in Chromium at 390 px: "Costs" doesn't give it away; rub out, send, and the run goes on.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const r = { errors: [], met: 0, few: 0, runs: 0, ends: {}, hurt: {}, asked: {}, afterward: 0, said: [] }, rnd = seededRandom(11); Math.random = rnd;
  const pick = list => list[Math.floor(rnd() * list.length)], clear = () => { document.getElementById("choices").children = []; };
  const fill = kind => { const order = POST_KEYS.slice(), used = new Set(), slate = {}; // kind: "good" | "bad" | "any"
    const place = i => { if (i === 4) return true; for (const who of postsCrew()) { if (used.has(who) || order[i] === "wheel" && pressHands(who) || kind === "good" && postFit(order[i], who) === "bad") continue;
      used.add(who); slate[order[i]] = who; if (place(i + 1)) return true; used.delete(who); } return false; };
    if (kind === "bad") { for (const post of order) { const who = postsCrew().find(w => !used.has(w) && postFit(post, w) === "bad" && !(post === "wheel" && pressHands(w))); if (who) { used.add(who); slate[post] = who; } }
      for (const post of ["wheel", ...order]) if (!slate[post]) { const who = postsCrew().find(w => !used.has(w) && !(post === "wheel" && pressHands(w))); used.add(who); slate[post] = who; } return slate; }
    return place(0) ? slate : null; };
  for (let run = 0; run < 90; run++) {
    beginFreshCampaign({ persist: false }); state.flags.telling = run % 3 ? "a" : "b"; state.flags.round = String(run % 3 + 1); r.runs++;
    let times = 0, hub = "", want = "", after = 0;
    for (let i = 0; i < 400; i++) {
      const id = state.scene; if (!scenes[id] || id === "ending_check") break;
      const list = () => { const c = scenes[id].choices; return orderedChoices(id, typeof c === "function" ? c() : c || []).filter(choiceIsOpen); };
      if (id === "posts") {
        times++; r.met++; const crewHere = postsCrew(), dead = LIVING_CREW_KEYS.filter(who => !isAlive(who)).map(crewFirstName), was = state.dead.length, text = scenes.posts.text();
        if (state.flags.posts_to !== want) r.errors.push("goes on to " + state.flags.posts_to + ", not " + want); if (crewHere.length < 4) r.errors.push("too few");
        for (const [post, who] of Object.entries(postsVolunteers())) { r.asked[who + " " + post] = 1; if (postFit(post, who) !== "bad") r.errors.push(who + " is right to ask for " + post); if (postsSlate()[post] !== who) r.errors.push(who + " isn't on the slate"); }
        if (!fill("good")) r.errors.push("no way to do it well with " + crewHere);
        const kind = ["good", "bad", "leave", "any"][(run >> 1) % 4];
        if (kind !== "leave") for (const [post, who] of Object.entries(fill(kind === "any" ? "good" : kind))) state.flags["post_" + post] = who;
        const raw = (saveGame(), localStorage.getItem(SAVE_KEY)); if (raw) { const slate = JSON.stringify(postsSlate()); resumeGame(); if (state.scene !== "posts" || JSON.stringify(postsSlate()) !== slate) r.errors.push("Continue loses the slate"); }
        const c = scenes.posts.choices[0]; if (!choiceIsOpen(c)) { r.errors.push(kind + " isn't open"); break; }
        const flag = c.flag, hurts = POST_KEYS.filter(p => postFit(p, flag["post_" + p]) === "bad").length; if (kind === "good" && hurts || ["bad", "leave"].includes(kind) && !hurts || new Set(POST_KEYS.map(p => flag["post_" + p])).size !== 4) r.errors.push(kind + ": " + JSON.stringify(flag));
        r.said.push([dead, text, ...c.reply]); clear(); makeChoice(c); r.ends[state.flags.posts_end] = (r.ends[state.flags.posts_end] || 0) + 1; const hurt = postsHurt(); for (const h of hurt) r.hurt[h.who] = 1;
        if (state.dead.length !== was) r.errors.push("somebody died"); if (state.scene !== want) r.errors.push("went to " + state.scene + ", not " + want);
        for (const h of hurt) if (!whatRemainsPostsFact().includes(crewFirstName(h.who))) r.errors.push("nobody says that " + h.who + " was hurt"); if (!!hurt.length !== /[a-z]/.test(postsAfterLine()) && state.flags.posts_end !== "well") r.errors.push("afterward");
        if (!whatRemainsFacts().join(" ").includes(whatRemainsPostsFact())) r.errors.push("What Remains forgets it");
        continue;
      }
      const open = list(); if (!open.length) break; const c = pick(open); if (/^(breath|custody)_hub$/.test(id)) { hub = id; want = c.next; if (postsCrew().length < 4) r.few++; }
      clear(); makeChoice(c);
    }
    if (times > 1) r.errors.push("twice in a run");
  }
  for (const who of LIVING_CREW_KEYS) { const bad = POST_KEYS.filter(p => postFit(p, who) === "bad"); if (bad.length !== 1 || !POSTS_HURT[who] || !POSTS_SAY[who][bad[0]] || !POST_KEYS.some(p => postFit(p, who) === "good")) r.errors.push(who + ": the places"); for (const p of POST_KEYS) if (!POSTS_DONE[p][who]) r.errors.push(who + " has no line for " + p); }
  const others = LIVING_CREW_KEYS.filter(w => w !== "sela"); r.sela = [...POST_KEYS.map(p => POSTS_DONE[p].sela), ...Object.values(POSTS_SAY.sela), POSTS_HURT.sela, POSTS_ASKED.wheel.sela].join("\\n");
  return r;
})())`, 90_000));
assert.deepEqual([...new Set(out.errors)], []);
assert.ok(out.met + out.few >= out.runs * 0.8, `the slate came up ${out.met} times in ${out.runs} runs`);
assert.deepEqual(Object.keys(out.ends).sort(), ["held", "hurt", "well"].filter(end => out.ends[end]));
assert.ok(out.ends.hurt && out.ends.held + (out.ends.well || 0) > 0);
assert.ok(Object.keys(out.hurt).length >= 5, `hurt: ${Object.keys(out.hurt)}`);
for (const [quote] of out.sela.matchAll(/"[^"]*"/g)) assert.doesNotMatch(quote, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${quote}`);
for (const [dead, ...lines] of out.said) for (const name of dead) assert.ok(!new RegExp(`\\b${name}\\b`).test(lines.join("\n")), `${name} isn't there`);
if (process.argv.includes("--print")) for (const said of out.said.slice(0, 8)) console.log(`\n=== ${said.slice(1).join("\n\n")}`);

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("6: NOT_AVAILABLE (no Playwright here); the browser half did not run");
else {
  const { server, home } = await serveGame(), browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.SHOT ? 2 : 1 }), errors = [];
    page.on("pageerror", error => errors.push(String(error))); await page.goto(home);
    await page.evaluate(() => { beginFreshCampaign({ persist: true, slot: 1 }); Object.assign(state.flags, { telling: "b", round: "1" }); state.recovered.jiro = true; state.crisisPath = "breath"; showScene("breath_hub"); makeChoice(scenes.breath_hub.choices[1]); });
    assert.equal(await page.evaluate(() => state.scene), "posts"); assert.ok(!await page.locator("#posts-board").isVisible(), "the slate is up before the text is read");
    await page.evaluate(() => finishSceneReveal("setting")); await page.waitForTimeout(700);
    const place = post => page.locator(`#posts-board [data-post="${post}"]`), name = who => page.locator(`#posts-board [data-who="${who}"]`), go = page.locator("#choices button").first();
    assert.match(await place("crawl").textContent(), /Jiro$/); assert.match(await place("door").textContent(), /Elias$/);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "-1.png" });
    await page.evaluate(() => setShowCostsOnChoices(true)); assert.doesNotMatch(await go.textContent(), /\[|\d/, "the price tag says whether the slate is right"); await page.evaluate(() => setShowCostsOnChoices(false));
    await place("crawl").tap(); await name("mira").tap(); assert.match(await page.locator("#posts-said").textContent(), /I put half of it there/);
    await place("door").tap(); await name("sela").tap(); await name("elias").tap(); await name("jiro").tap();
    assert.match(await place("wheel").textContent(), /Elias$/); assert.match(await place("count").textContent(), /Jiro$/);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + "-2.png", fullPage: true });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll("#posts-board button")].some(b => b.getBoundingClientRect().height < 44)); assert.ok(!wide, "too wide, or a button that's too small");
    await go.tap(); assert.deepEqual(await page.evaluate(() => [state.scene, state.flags.posts_end]), ["breath_trunks", "well"]);
    assert.ok(!await page.locator("#posts-board").isVisible()); if (process.env.SHOT) { await page.evaluate(() => finishSceneReveal("setting")); await page.screenshot({ path: process.env.SHOT + "-3.png" }); }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
}
console.log(`SUN-POSTS PASS: the slate in ${out.met} of ${out.runs} runs (${out.few} with too few people); ${JSON.stringify(out.ends)}; hurt: ${Object.keys(out.hurt).join(", ")}`);
