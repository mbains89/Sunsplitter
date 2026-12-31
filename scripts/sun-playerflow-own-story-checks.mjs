// SUN-OWN-STORY-01 (L-107) — each of the eight does one thing without asking (src/scenes-145.js and 146.js).
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  drawBigOrders = () => {}; // SUN-BIG-ORDERS-01: a run drawn before it. The shorter run has a check of its own (big-orders).
  persistSave = () => true;
  const errors = [], WHO = Object.keys(OWN_STORIES), words = text => text.split(/\\s+/).filter(Boolean).length, turns = {}, told = [];
  // All eight take turns: nobody twice running, and everybody once in every two runs. Nobody has the same story again within two of their turns.
  let before = [], last = []; lastRuns = () => last;
  for (let run = 0; run < 40; run++) {
    const was = run && lastOwn(1); Math.random = seededRandom(900 + run * 31); beginFreshCampaign({}); if (was) { state.flags.own_was = was; state.flags.own = drawOwn(); }
    const keys = state.flags.own.split("-"), four = keys.map(ownWho);
    if (new Set(four).size !== 4 || (run && four.some(who => before.includes(who)))) errors.push("run " + run + ": not the other four: " + keys);
    for (const key of keys) { const who = ownWho(key); turns[who] = (turns[who] || 0) + 1; (told[who] ||= []).push(key); }
    if (!validImportedSnapshot(snapshotState())) errors.push("a save with this draw isn't taken: " + keys);
    before = four; last = [{ ...state.flags, ...Object.fromEntries(keys.map(key => [ownFlag(key), "x"])) }];
  }
  // Whoever was drawn and never got their turn has it in the next run.
  for (let i = 0; i < 40; i++) { resetRunState(); Math.random = seededRandom(i); state.flags.own_was = "unfit-coat-ladle-tune-jar-confession-two_for_it"; if (!drawOwn().split("-").some(key => ownWho(key) === "vess")) errors.push("Vess has never had a turn, and doesn't get one"); }
  for (const who of WHO) { if (turns[who] !== 20) errors.push(who + " had " + turns[who] + " turns of 40"); if (OWN_STORIES[who].length > 1 && told[who].some((key, i) => i && key === told[who][i - 1])) errors.push(who + " has the same story twice running"); }
  for (const bad of ["unfit-unfit-mugs-ladle", "unfit-mugs", "nobody-mugs-ladle-pot", 3]) if (isOwnDraw(bad)) errors.push("a draw that can't be: " + bad);

  // Every moment, with every answer to its first half, with everybody aboard and with nobody but that person.
  const FIRST = Object.fromEntries(WHO.map(who => [who, OWN_STORIES[who][0]])), late = ["tomas", "jiro", "vess"], seen = new Set(), ends_seen = [];
  const start = (who, alone, flags) => { resetRunState(); Object.assign(state.flags, { own: "", priority: "repairs", vault_sacrifice: "living", signal: "study", ...flags });
    for (const w of late) state.recovered[w] = true; state.dead = ["rourke", ...(alone ? WHO.filter(w => w !== who) : [])]; for (const w of state.dead) state.deathCause[w] = "test"; };
  const read = (id, who, alone, at) => {
    const scene = scenes[id], text = typeof scene.text === "function" ? scene.text() : scene.text, choices = scene.choices; seen.add(id);
    if (/undefined|null|NaN|\\u2014/.test(text)) errors.push(at + ": broken text");
    if (words(text) > 80) errors.push(at + ": " + words(text) + " words before the buttons");
    if (choices.length < 2 || choices.length > 4) errors.push(at + ": " + choices.length + " buttons");
    for (const c of choices) {
      const order = c.text.split(/[.?!]/)[0], reply = c.reply.map(r => r.text || r).join(" ");
      if (words(order) > 6) errors.push(at + ": a long order: " + c.text);
      if (words(reply) > 40) errors.push(at + ": a long answer (" + words(reply) + "): " + c.text);
      if (c.next !== "lives_back" || !c.flag) errors.push(at + ": " + c.text + " leads nowhere");
      if (who) for (const other of [...WHO, "rourke"]) if (alone && other !== who && (text + c.text + reply).includes(crew[other].first)) errors.push(at + ": names " + other + ", who is dead");
      for (const said of (text + " " + reply).match(/"[^"]*"/g) || []) if (who === "sela" && !alone && id.startsWith("ladle") && /[a-z]'(s|t|re|ve|ll|d|m)\\b/i.test(said)) errors.push("Sela shortens a word: " + said);
    }
    return choices;
  };
  for (const who of WHO) for (const alone of [false, true]) {
    start(who, alone); const back = Object.keys(LIVES_BEATS).find(id => id !== FIRST[who] && LIVES_SECOND[id] === who && LIVES_BEATS[id].due.toString().includes("ownBack"));
    for (const c of read(FIRST[who], who, alone, FIRST[who])) {
      start(who, alone, c.flag); const ends = read(back, who, alone, back + " after " + Object.values(c.flag)[0]);
      for (const end of ends) {
        start(who, alone, { ...c.flag, ...end.flag }); const at = back + " " + Object.values(end.flag)[0];
        if (!ownNow(who) || !ownEndingLine() || !ownMood(who)) errors.push(at + ": nothing shows of it afterward");
        ends_seen.push({ ...c.flag, ...end.flag });
      }
    }
  }
  // Whoever died between the halves. Amara and Sela can't have.
  for (const who of ["lena", "elias", "mira", "tomas", "jiro", "vess"]) {
    start(who, false, { ["want_" + who]: scenes[FIRST[who]].choices[0].flag["want_" + who] }); state.dead.push(who); state.deathCause[who] = "test";
    if (ownGone() !== who) errors.push(who + ": nobody notices"); for (const c of read("want_left", null, false, "want_left " + who)) if (!("had_" + who in c.flag)) errors.push("want_left " + who + ": doesn't end"); else ends_seen.push(c.flag);
    if (ownNow(who)) errors.push(who + " is dead, and at supper");
  }

  for (const flags of ends_seen) { beginFreshCampaign({}); Object.assign(state.flags, flags); if (!validImportedSnapshot(snapshotState())) errors.push("a save with these isn't taken: " + JSON.stringify(flags)); }

  // A tap on somebody in free time: their first half, then their second, and nothing for whoever isn't on this run's list.
  start("lena", false, { own: "unfit-coat-ladle-mugs" }); state.scene = "act3_spine_next";
  const r = { first: Object.fromEntries(WHO.map(who => [who, ownReady(who) && ownReady(who).next])) };
  for (const who of WHO) { const c = ownReady(who); if (c && (words(c.text.split(/[.?!]/)[0]) > 6 || !scenes[c.next] || c.alive !== who)) errors.push(who + ": a tap that goes nowhere"); }
  state.flags.lives_next = "act3_spine_next"; showScene("unfit"); makeChoice(scenes.unfit.choices[0]); r.back = state.scene; r.wait = ownReady("lena");
  act3SpineSpent = () => 3; state.scene = "act3_spine_next"; r.second = ownReady("lena") && ownReady("lena").next; state.romance.sela = true; r.partner = ownReady("sela");
  state.flags.own = undefined; r.old = WHO.map(ownReady).filter(Boolean).length;
  return { errors, seen: [...seen].sort(), r };
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.equal(out.seen.length, 17);
assert.deepEqual(out.r, { first: { lena: "unfit", elias: "coat_measure", mira: null, tomas: null, amara: null, jiro: null, sela: "ladle", vess: "mugs" }, back: "act3_spine_next", wait: null, second: "unfit_hers", partner: null, old: 0 });
console.log("sun-playerflow-own-story: all eight take turns, and what you say to them shows.");
