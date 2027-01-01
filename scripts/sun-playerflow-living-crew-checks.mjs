// SUN-LIVING-CREW-01 — the crew's own small stories in free time: src/living-crew.js. Drives the real scripts. Checks that:
//   1. every step says who did it and why, in few words, names only people that its pair has in it, and none is told twice in a run, whatever you do;
//   2. everybody is in at least two pairs, and both stories end together;
//   3. a visit is one step, painting it again isn't, and each order can only be given at the third step, once;
//   4. nothing is told about anybody who is dead or not aboard, and a pair that has lost somebody is never told any further;
//   5. it writes the flag `living` and nothing else, the save with it opens again, and a broken list is refused;
//   6. in a real browser, on two small phones and one held sideways: the line is in sight over the ship, and an order given there shows at once and is saved.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT as root } from "./verify/shared.mjs";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const rt = createStressRuntime(root);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], say = (at, what) => errors.push(at + ": " + what), LATE = ["tomas", "jiro", "vess"], ALL = LIVING_CREW_KEYS, count = {}, told = new Set(); let runs = 0;
  const named = text => ALL.filter(who => new RegExp("\\\\b" + crew[who].first + "\\\\b").test(text));
  for (const [name, pair] of Object.entries(LIVING_PAIRS)) {
    for (const who of pair.all) count[who] = (count[who] || 0) + 1;
    if (pair.steps.length !== 3) say(name, "the third step isn't where you step in");
    for (const way of ["a", "b", "n"]) {
      const steps = [...pair.steps, ...pair[way].steps], had = new Set();
      if (steps.length !== LIVING_STEPS) say(name + way, "hasn't five steps");
      for (const [who, room, what, why] of steps) {
        const at = name + "." + way + ": " + what;
        if (!who.every(one => pair.all.includes(one)) || named(what + " " + why).some(one => !pair.all.includes(one))) say(at, "somebody isn't in the pair");
        if (!named(what).includes(who[0])) say(at, "doesn't say who did it");
        if (!SHIP_ROOMS[room] || shipSideRoom(room)) say(at, "is in a room that may be shut");
        if (what.length > 90 || why.length > 110 || /\\u2014|undefined|  /.test(what + why)) say(at, "is too long, or broken: " + why.length);
        if (had.has(what)) say(at, "comes twice"); had.add(what); told.add(what);
      }
      if (way !== "n" && (!/^You told|^You asked|^You sent/.test(pair[way].steps[0][3]) || !pair[way].do || !/^You/.test(pair[way].left))) say(name + way, "doesn't say that it came of you");
    }
  }
  for (const who of ALL) if (!(count[who] >= 2)) say(who, "is in fewer than two pairs");

  const start = (round, dead = [], away = []) => {
    cancelCinematic(); resetRunState(); kill("rourke", "test");
    for (const who of LATE) if (!away.includes(who)) state.recovered[who] = true;
    for (const who of dead) kill(who, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, scene: "act3_spine_next" }); Object.assign(state.flags, { orders: "big", evenings: 0, round: String(round) });
  };
  const rest = () => JSON.stringify({ ...state, scene: "", flags: { ...state.flags, evenings: 0, living: 0 } });
  for (const round of [1, 2, 3]) for (const [dead, away] of [[[], []], ...ALL.map(who => [[who], []]), [[], LATE], [["elias", "amara", "lena"], []], [ALL, []]]) for (const way of ["a", "b", ""]) for (const later of ["", ...ALL]) {
    start(round, dead, away); runs++; const at = JSON.stringify([round, dead, away, way, later]), before = rest(), lines = new Set(); let gone = false;
    for (let evenings = 0; evenings < 12; evenings++) {
      if (evenings === 2 && later && isAlive(later)) { kill(later, "test"); gone = true; }
      state.flags.evenings = evenings; if (evenings === 9) state.scene = "spine_late";
      livingVisit(); const html = livingCrewHtml(), list = state.flags.living; livingVisit();
      if (state.flags.living !== list || livingCrewHtml() !== html) say(at, "painting it again goes a step on");
      const text = html.replace(/<[^>]*>/g, "");
      for (const who of named(text)) if (!isAlive(who)) say(at, who + " is named: " + text);
      if (html) { if (lines.has(text)) say(at, "told twice: " + text); lines.add(text); }
      const now = livingNow();
      if (now && !livingAsks(now)) { livingStepIn("a"); if (state.flags.living !== list) say(at, "an order at another step"); }
      if (now && livingAsks(now) && way) {
        if (!html.includes("Step in")) say(at, "nothing to step in with");
        livingStepIn(way); const once = state.flags.living; livingStepIn(way === "a" ? "b" : "a");
        if (once === list || state.flags.living !== once || !/stepped in/.test(livingCrewHtml())) say(at, "the order isn't kept");
      }
    }
    if (!gone && rest() !== before) say(at, "it changes something else");
    if (state.flags.living !== undefined && !isLivingList(state.flags.living)) say(at, "the list is refused: " + state.flags.living);
    if (!dead.length && !away.length && !gone && livingTold()[0]?.visits.length !== LIVING_STEPS) say(at, "twelve visits aren't enough");
    if (!!whatRemainsLivingFact() !== livingTold().some(one => one.way !== "n" && one.visits.length === LIVING_STEPS)) say(at, "What Remains");
  }
  start(1); livingVisit(); const snap = JSON.parse(JSON.stringify(state)); 
  for (const bad of ["x", "cards", "cards.z.a1", "cards.a.a1-a2-a3-a4-a5-a6", 4, "a.a.a1/b.b.a1/c.n.a1"]) if (isLivingList(bad)) say("a broken list", String(bad));
  if (!isLivingList(snap.flags.living) || !isLivingList("gone_pair".replace("_", "") + ".n.a1")) say("save", "a good list is refused");
  return { errors: errors.slice(0, 20), pairs: Object.keys(LIVING_PAIRS).length, told: told.size, runs };
})())`, 60_000));
assert.deepEqual(out.errors, []);

const playwright = await loadPlaywright();
if (playwright) {
  const { server, home } = await serveGame(root), browser = await playwright.chromium.launch();
  try {
    for (const viewport of [{ width: 375, height: 560 }, { width: 390, height: 664 }, { width: 844, height: 390 }]) {
      const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true }), broken = [];
      page.on("pageerror", error => broken.push(error.message));
      await page.addInitScript(`localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1");`);
      await page.goto(home, { waitUntil: "load" });
      const faults = await page.evaluate(async () => {
        const faults = [], wait = ms => new Promise(done => setTimeout(done, ms)), box = el => el.getBoundingClientRect();
        cancelCinematic(); resetRunState(); kill("rourke", "x"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1" }); commanderWaits = () => false; showScreen("game");
        for (let evenings = 0; evenings < 4; evenings++) {
          state.flags.evenings = evenings; showScene("act3_spine_next"); const kept = state.flags.living; showScene("act3_spine_next", { resume: true }); if (state.flags.living !== kept) faults.push("opening a save is another visit"); for (let n = 0; n < 40 && turnPages && turnAt < turnPages.length - 1; n++) turnNext("pointer");
          await wait(80);
          const line = document.querySelector(".living-crew"), more = line?.querySelector(".living-more"), at = innerHeight + ", visit " + (evenings + 1);
          if (!line) { faults.push(at + ": no line"); continue; }
          const flat = innerWidth > innerHeight, r = box(line), room = Math.min(...[...document.querySelectorAll(".ship-room")].map(el => box(el).top));
          if (r.right > innerWidth + 1 || !flat && (r.top < 0 || r.bottom > room + 2)) faults.push(`${at}: the line lies over the rooms (${Math.round(r.bottom)} and ${Math.round(room)})`);
          if (!!more !== evenings > 0) faults.push(at + ": the button");
          if (evenings !== 2) continue;
          if (flat) more.scrollIntoView({ block: "center" });
          const b = box(more), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          if (hit !== more) faults.push(at + ": the button is under " + (hit?.className || hit?.id));
          more.click(); await wait(450);
          const look = document.querySelector(flat ? ".living-flat" : ".ship-look"), ways = [...look.querySelectorAll(".living-way")], words = look.querySelector(".ship-words");
          if (ways.length !== 2 || look.querySelectorAll("p").length !== 3 || words && (box(ways[1]).bottom > box(look.querySelector(".ship-bar")).top + 1 || box(ways[0]).top < box(words).top)) faults.push(at + ": not all of it is in reach");
          ways[0].click(); await wait(450);
          if (!/stepped in/.test(document.querySelector(".living-crew").textContent) || document.querySelector(".ship-look, .living-flat")) faults.push(at + ": the order doesn't show");
          if (!Object.keys(localStorage).some(key => /"living":"[a-z]+\.a\./.test(localStorage.getItem(key) || ""))) faults.push(at + ": the order isn't saved");
        }
        if (!/^.{5,}You (told|asked|sent)/.test(document.querySelector(".living-crew").textContent)) faults.push("the next visit doesn't say what came of you");
        return faults;
      });
      assert.deepEqual([...broken, ...faults], []);
      await page.close();
    }
  } finally { await browser.close(); server.close(); }
}
console.log(`PASS sun-playerflow-living-crew (${out.pairs} pairs, ${out.told} steps, ${out.runs} runs)`);
