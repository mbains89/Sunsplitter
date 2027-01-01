// SUN-SHIP-FINDS-01 — looking round the ship in free time: src/ship-finds.js, shown by src/ship-alive.js. Drives the real scripts. Checks that:
//   1. whatever is there to see, hear or ask about names nobody who is dead or not aboard (but whose thing it is), and only the living answer;
//   2. Sela never shortens a word, and every line is short;
//   3. a visit has two finds and one aside at most, each in a room that is open, and nothing comes twice in a run;
//   4. looking writes the flag `looked` and nothing else, the save with it opens again, and a broken list is refused;
//   5. each of them can come up in some run, and a shut door shows a little more each time, three times in all;
//   6. in a real browser, on a small phone with the largest text: a dot leads to what there is to see, the words and the buttons are all in reach, the one who can
//      answer does, the dot goes, and a torch to a shut door shows something.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT as root } from "./verify/shared.mjs";
import { loadPlaywright, serveGame } from "./check-helpers.mjs";

const rt = createStressRuntime(root);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], met = new Set(), LATE = ["tomas", "jiro", "vess"], ALL = LIVING_CREW_KEYS, say = (at, what) => errors.push(at + ": " + what); let visits = 0, most = 0;
  const start = ({ dead = [], away = [], fixed = "", flags = {}, numbers = {}, love = [], crisis = null } = {}) => {
    cancelCinematic(); resetRunState(); kill("rourke", "test");
    for (const who of LATE) if (!away.includes(who)) state.recovered[who] = true;
    for (const who of dead) kill(who, "test");
    for (const who of love) state.romance[who] = true;
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, embryos: 60, crisisPath: crisis }, numbers);
    Object.assign(state.flags, { orders: "big", evenings: 0, rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_frail: "lathe", ...(fixed ? { rooms_stop: "1", rooms_fixed: fixed, rooms_last: fixed } : {}) }, flags); state.scene = "act3_spine_next";
  };
  const words = (at, text, but = []) => {
    for (const who of ALL) if (!isAlive(who) && !but.includes(who) && new RegExp("\\\\b" + crew[who].first + "\\\\b").test(text)) say(at, who + " is named: " + text);
    if (/undefined|null|\\u2014|NaN|  /.test(text)) say(at, "broken text: " + text);
    for (const part of text.split("\\n\\n")) if (part.split(/\\s+/).length > 40) say(at, "too long: " + part);
  };
  const sela = (at, text) => { if (/\\w'(t|s|re|ll|ve|d|m)\\b/.test(text)) say(at, "Sela shortens a word: " + text); };
  for (const [id, find] of Object.entries(SHIP_FINDS)) { for (const [who, text] of Object.entries(find.say)) { if (!ALL.includes(who) || who === find.lost) say(id, who + " answers"); if (who === "sela") sela(id, text); } if (!SHIP_ROOMS[find.at] || find.ask.split(" ").length > 6) say(id, "room or button"); }
  for (const [id, lines] of Object.entries(SHIP_ASIDES)) {
    const two = shipAsideWho(id); if (!SHIP_ASIDE_WHEN[id[0]] || two.length !== 2 || lines.length < 3 || lines.length > 4) say(id, "isn't an aside");
    for (const [who, text] of lines) { if (!two.includes(who)) say(id, who + " speaks"); if (who === "sela") sela(id, text); if (ALL.some(other => text.includes(crew[other].first))) say(id, "names somebody"); if (text.split(" ").length > 20) say(id, "long: " + text); }
  }
  for (const key of ROOM_KEYS) if (SHIP_PEEKS[key]?.[0].length !== 3 || !SHIP_PEEKS[key][1]) say(key, "has no three looks");

  const CASTS = [{}, ...ALL.map(who => ({ dead: [who] })), ...ALL.map(who => ({ dead: [who, "elias", "amara"] })), { away: LATE }, { dead: ["elias", "amara", "sela", "vess"] }, { dead: ALL.filter(who => who !== "mira") }, { dead: ALL }];
  const RUNS = [{}, { numbers: { supplies: 15, integrity: 30, cohesion: 20 }, crisis: "breath" }, { numbers: { supplies: 80, integrity: 90, cohesion: 90 }, crisis: "custody" }, { love: CLOSE_PARTNERS }, { love: ["mira"] }];
  let n = 0;
  for (const cast of CASTS) for (const more of RUNS) for (const fixed of ["", "surgery-baths-kitchen", "cinema-lathe-suits", "archive"]) {
    start({ ...cast, ...more, fixed, flags: { rooms_draw: fixed !== "archive" && n % 2 ? "surgery-baths-kitchen-cinema-lathe" : ROOM_KEYS.join("-"), room_baths: "swim", night: ["twelve", "key", "light"][n % 3], round: String(1 + Math.floor(n++ / 3) % 3) } });
    const at = JSON.stringify([cast, more, fixed]), had = new Set(), before = JSON.stringify({ ...state, flags: { ...state.flags, evenings: 0, looked: 0 } });
    for (let evenings = 0; evenings < 14; evenings++) {
      state.flags.evenings = evenings; visits++;
      const where = shipWhere(() => []), here = []; 
      for (let again = 0; again < 3; again++) for (const place of Object.keys(SHIP_ROOMS)) for (const id of shipToSee(place, where)) {
        if (had.has(id)) say(at, id + " comes twice"); had.add(id); met.add(id); here.push(id);
        if (!shipPlaceOpen(place)) say(at, id + " is in a shut room");
        if (SHIP_ASIDES[id]) { for (const who of shipAsideWho(id)) if (!isAlive(who) || where[who].place !== place) say(at, id + ": " + who + " isn't there"); }
        else { const find = SHIP_FINDS[id], who = shipFindTeller(id); if (!isAlive(who)) say(at, id + " can't be asked about"); words(id, find.see, [find.lost]); words(id, find.say[who]); if (shipToAsk(who) === id) say(at, id + " can be asked about before it's seen"); }
        shipLook(id);
        if (SHIP_FINDS[id]) { const who = shipFindTeller(id); if (shipToAsk(who) !== id) say(at, id + ": " + who + " can't be asked"); shipLook(id + "_said"); if (shipToAsk(who) === id) say(at, id + " can be asked twice"); }
      }
      most = Math.max(most, here.length); if (here.filter(id => SHIP_FINDS[id]).length > 2 || here.filter(id => SHIP_ASIDES[id]).length > 1) say(at, "too much on one visit: " + here);
    }
    if (state.flags.looked && !isLookedList(state.flags.looked)) say(at, "the list is refused: " + state.flags.looked);
    if (JSON.stringify({ ...state, flags: { ...state.flags, evenings: 0, looked: 0 } }) !== before) say(at, "looking changes something else");
  }
  // Two that an empty diary never puts in one room are there together when one of them has something for you.
  for (const id of Object.keys(SHIP_ASIDES)) for (const more of RUNS) for (const dead of ALL.filter(who => !shipAsideWho(id).includes(who))) {
    start({ ...more, ...(id[0] === "g" ? { dead: [dead] } : {}) });
    if (shipAsideOpen(id, Object.fromEntries(shipAsideWho(id).map(who => [who, { place: "galley", line: "" }])))) met.add(id);
  }
  const never = [...Object.keys(SHIP_FINDS), ...Object.keys(SHIP_ASIDES)].filter(id => !met.has(id));

  // A shut door, over five evenings, twice on each.
  start(); const looks = [];
  for (let evenings = 0; evenings < 5; evenings++) { state.flags.evenings = evenings; const one = shipPeekText("suits"); if (shipPeekText("suits") !== one) say("peek", "a second knock shows something else"); looks.push(one); }
  if (looks.slice(0, 3).join() !== SHIP_PEEKS.suits[0].join() || looks[4] !== looks[2]) say("peek", "not a little more each time");
  start({ flags: { rooms_gone: "lathe" } }); if (!shipPeekText("lathe").includes(SHIP_PEEKS.lathe[1]) || state.flags.looked) say("peek", "the frost");
  // What Remains, and the save.
  start(); if (whatRemainsLookedFact()) say("remains", "says something about nothing"); state.flags.looked = "l_jar-l_jar_said-m_spoons-e_tape"; if (!/three things/.test(whatRemainsLookedFact())) say("remains", whatRemainsLookedFact());
  for (const bad of ["", "-", "a--b", "l_jar-l_jar", "L_JAR", 3, true, "l_jar-<b>"]) if (isLookedList(bad)) say("save", "takes " + bad);
  return { errors: [...new Set(errors)], visits, most, never, finds: Object.keys(SHIP_FINDS).length, asides: Object.keys(SHIP_ASIDES).length };
})())`, 240000));
assert.deepEqual(out.errors.slice(0, 12), []);
assert.deepEqual(out.never, [], "these never come up");

const playwright = await loadPlaywright();
if (!playwright) console.log("NOT_AVAILABLE sun-playerflow-ship-finds: the browser half needs Playwright");
else {
  const { server, home } = await serveGame(), browser = await playwright.chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage(), broken = [];
    page.on("pageerror", error => broken.push(error.message));
    await page.addInitScript(`localStorage.setItem("sunsplitter_tone_ack_v1", "1"); localStorage.setItem("sunsplitter_tutorial_seen_v1", "1"); localStorage.setItem("sunsplitter_text_size_v1", "largest");`);
    await page.goto(home, { waitUntil: "load" });
    const faults = await page.evaluate(async () => {
      const faults = [], seen = { aside: 0, find: 0, empty: 0, asked: 0 }, wait = ms => new Promise(done => setTimeout(done, ms)), box = el => el.getBoundingClientRect(), look = () => document.querySelector(".ship-look:not([inert])");
      const fits = at => {
        const where = box(look().querySelector(".ship-where")), round = look().querySelector(".ship-round"), words = look().querySelector(".ship-words"), last = words.lastElementChild;
        if (round && box(round).left < where.right) faults.push(at + ": the button is on the room's name");
        words.scrollTop = 99999; if (box(last).bottom > box(look().querySelector(".ship-bar")).top + 1) faults.push(at + ": something is out of reach");
        words.scrollTop = 0; if (box(words.firstElementChild).top < where.bottom - 1 && words.scrollHeight <= words.clientHeight + 1) faults.push(at + ": the words are on the room's name");
      };
      for (let evenings = 0; evenings < 7; evenings++) {
        cancelCinematic(); resetRunState(); kill("rourke", "x"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); if (evenings % 2) kill("jiro", "x");
        Object.assign(state.flags, { orders: "big", evenings, rooms_draw: "surgery-baths-kitchen-cinema-suits", rooms_frail: "cinema", rooms_stop: "1", rooms_fixed: "baths", rooms_last: "baths" });
        commanderWaits = () => false; showScreen("game"); showScene("act3_spine_next", { resume: true }); for (let n = 0; n < 40 && turnPages && turnAt < turnPages.length - 1; n++) turnNext("pointer");
        await wait(60);
        for (const dot of [...document.querySelectorAll(".ship-room.ship-new")]) {
          const place = dot.getAttribute("data-place"), at = "evening " + evenings + ", " + place, had = shipToSee(place, shipNow.where);
          if (!had.length) continue;
          dot.click(); await wait(30);
          for (let n = 0; n < had.length; n++) {
            fits(at); const round = look().querySelector(".ship-round"); if (!round) { seen.empty++; break; }
            seen[round.textContent === "Listen" ? "aside" : "find"]++; round.click(); fits(at + ", looking"); look().querySelector(".ship-words > .ship-ask:last-child").click(); await wait(30);
          }
          const ask = [...look().querySelectorAll(".ship-ask")].find(btn => /sk /.test(btn.textContent));
          if (ask) { ask.click(); await wait(30); fits(at + ", asking"); seen.asked++; if (!/_said/.test(state.flags.looked)) faults.push(at + ": nothing was asked"); }
          look().querySelector(".ship-back").click(); await wait(20);
          if (/something to look at/.test(dot.getAttribute("aria-label"))) faults.push(at + ": the dot is still there");
        }
        document.querySelector(".ship-room[data-place=suits]").click(); await wait(30);
        if (!/torch/.test(look().textContent)) faults.push("the shut door: " + look().textContent); fits("the shut door"); look().querySelector(".ship-back").click(); await wait(20);
      }
      for (const [what, times] of Object.entries(seen)) if (!times) faults.push("never tried: " + what);
      if (!localStorage.getItem("sunsplitter_slot_1") && ![...Object.keys(localStorage)].some(key => (localStorage.getItem(key) || "").includes('"looked"'))) faults.push("what was seen isn't saved");
      return faults;
    });
    assert.deepEqual([...broken, ...faults], []);
  } finally { await browser.close(); server.close(); }
}
console.log(`PASS sun-playerflow-ship-finds (${out.finds} finds, ${out.asides} asides, ${out.visits} visits, ${out.most} to a visit at most)`);
