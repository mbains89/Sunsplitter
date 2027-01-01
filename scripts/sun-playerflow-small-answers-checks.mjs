#!/usr/bin/env node
// SUN-SMALL-ANSWERS-01: the small answers that a run remembers later (src/small-answers.js).
//   A. the table: every value is written by one choice at least, and every value that a choice writes has its line; a line names nobody
//      living without needing them; Sela never shortens a word; the text has no long dashes;
//   B. played through: a line is on the screen that kept it, once a run, never on the screen after the answer; a resume prints the same
//      screen; the run imports; the corridor is no longer for it; and most answers are remembered before the end;
//   C. nobody dead or left behind says one; an older save and a wrong import are left as they were;
//   E. SUN-THIN-SHIP-01: stores nearly empty and a hull nearly gone are mentioned, by somebody living, and never while there's plenty;
//   F. SUN-RETURNS-ROMANCE-01: the first night with somebody comes back from her, on her own evening;
//   G. SUN-RETURNS-LATE-01: the answers from the briefing on, each on the screen that keeps it;
//   D. the ending says how the form and the room were left, in every way that they can be.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 120_000));

// A.
const table = run(`return { domains: SMALL_DOMAINS, lines: Object.entries(SMALL_ANSWERS).flatMap(([id, one]) => Object.entries(one.lines).map(([value, line]) =>
  ({ id, value, text: line.text || line, who: [...(one.who || []), ...(line.who || [])], at: one.at }))), names: Object.fromEntries(Object.keys(crew).map(k => [k, crewFirstName(k)])), scenes: Object.keys(scenes) };`);
const written = { said_room: new Set(["closed", "held", "ended"]), said_joke: new Set(["moved"]), said_june: new Set(["ask", "lie"]) }; // only an older run holds these, and it keeps its line: SUN-SIX-SCENES-OUT-01, SUN-WEAKEST-TEN-02
for (const file of readdirSync(resolve(ROOT, "src")).filter(name => /^(scenes-\d+|other-orders|date-first)\.js$/.test(name)))
  for (const [, id, value] of readFileSync(resolve(ROOT, "src", file), "utf8").matchAll(/\b(said_[a-z]+): "([a-z]+)"/g)) (written[id] ||= new Set()).add(value);
// The hours with a friend write theirs by where the answer stands: hangBackFlag, src/hang-back.js, and its own check (free-time-returns).
Object.assign(written, Object.fromEntries(Object.entries(run(`return HANG_BACK;`)).map(([id, lines]) => [`said_${id.split("_")[0]}`, new Set(Object.keys(lines))])));
assert.deepEqual(Object.fromEntries(Object.keys(table.domains).sort().map(id => [id, [...table.domains[id]].sort()])),
  Object.fromEntries(Object.keys(written).sort().map(id => [id, [...written[id]].sort()])), "the choices and the table disagree");
const spokenOf = { ring: ["jiro"], bay: ["rourke"], names: ["rourke"], yellow: ["rourke"], sixth: ["rourke"], wrestle: ["rourke"] }; // the dead, spoken of as dead
for (const { id, value, text, who, at } of table.lines) {
  const at_ = `${id}/${value}`;
  for (const [key, name] of Object.entries(table.names)) if (new RegExp(`\\b${name}\\b`).test(text)) assert.ok(who.includes(key) || (spokenOf[id] || []).includes(key), `${at_} names ${name}, and doesn't need them`);
  assert.doesNotMatch(text, /—/, at_);
  assert.ok(text.split(/\s+/).length <= 50, `${at_} is too long`);
  for (const spot of at) assert.ok(spot === "corridor" || table.scenes.includes(spot), `${at_}: ${spot}`);
  if (who.join() === "sela") for (const [quote] of text.matchAll(/"[^"]*"/g)) assert.doesNotMatch(quote.replace(/Rourke's/g, ""), /\w'(t|s|m|d|ll|re|ve)\b/, `${at_}: Sela shortens a word`);
}

// B.
const playFrom = first => run(`
  const wrong = [], count = { answered: 0, said: 0, runs: 0 }, seen = {};
  for (let seed = ${first}; seed < ${first} + 80; seed++) {
    const rnd = seededRandom(seed * 7927);
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd;
    beginFreshCampaign({ persist: false }); if (seed % 2) state.flags.telling = "a"; cancelCinematic(); // both tellings: some answers belong to one of them
    const said = [], since = {}; let answered = new Set(), here = [];
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (typeof commanderSigning !== "undefined" && commanderSigning) confirmCommanderCreate();
      const now = state.flags.said_now, html = () => document.getElementById("story").innerHTML;
      for (const id of SMALL_IDS) if (smallGiven(id) && !(id in since)) { since[id] = i; answered.add(id); }
      if (now) {
        const where = seed + " " + state.scene + " " + now, line = smallLine(now);
        if (said.includes(now)) wrong.push(where + ": twice"); said.push(now); seen[now] = 1;
        if (!line || !html().includes(sceneTextHtml(line.text))) wrong.push(where + ": not on the screen");
        if (!(since[now] < i)) wrong.push(where + ": straight after the answer");
        if (state.scene === "act3_spine_next" && [...SPINE_RETURNS, ...SPINE_RETURNS_AGAIN, ...SPINE_RETURNS_THIRD].some(text => html().includes(text))) wrong.push(where + ": the corridor is longer for it");
        const kept = JSON.stringify(state.flags), before = html().replace(/<p class="choice-reply">.*?<\\/p>/g, "");
        showScene(state.scene, { resume: true, skipOnEnter: true });
        if (JSON.stringify(state.flags) !== kept) wrong.push(where + ": a resume writes");
        if (html().replace(/<p class="choice-reply">.*?<\\/p>/g, "") !== before) wrong.push(where + ": a resume prints something else");
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push(where + ": does not import");
      }
      const open = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!open.length) { wrong.push(seed + " stuck at " + state.scene); break; }
      open[Math.floor(rnd() * open.length)].onclick(); cancelCinematic();
    }
    count.runs++; count.answered += answered.size; count.said += said.length;
  }
  return { wrong, count, seen: Object.keys(seen), all: SMALL_IDS.length };`);
const played = playFrom(1), met = new Set(played.seen);
assert.deepEqual(played.wrong, []);
// SUN-FREE-TIME-RETURNS-01: an hour with a friend is often late in a run, and its line goes last, so there are a few more that the run ends before.
// SUN-FIRST-ORDERS-RETURN-01: counted by the run. More is answered now than a run has places for, so a share of all the answers says less than how many came back.
assert.ok(played.count.said / played.count.runs >= 16 && played.count.said / played.count.answered > .6, `only ${played.count.said} of ${played.count.answered} answers were remembered in ${played.count.runs} runs`);
{ // and a vote that nobody comes back to is spoken of, by what was voted and what you said
  const voted = run(`resetRunState(); const on = flags => { state.flags = { orders: "big", side_small: "names", ...flags }; return votedOn(); };
    return [on({ vote: "warm", vote_how: "live" }), on({ vote: "warm", vote_how: "fight" }), on({ vote: "warm", vote_how: "half" }), on({ vote: "warm", vote_how: "live", side_small: "vote" }), on({ vote: "cold" })];`);
  assert.deepEqual(voted, ["warm", "fight", "", "", ""], "a vote, answered");
}
// Some questions come up in one run of a hundred, so eighty runs can miss a few by chance: then it plays eighty more, up to three times.
for (const first of [81, 161, 241]) if (met.size < played.all - 6) { const more = playFrom(first); assert.deepEqual(more.wrong, []); more.seen.forEach(id => met.add(id)); }
assert.ok(met.size >= played.all - 6, `only ${met.size} of ${played.all} questions came up`);

// C.
const kept = run(`
  const wrong = [];
  const at = (id, flags, dead) => {
    cancelCinematic(); resetRunState(); kill("rourke", "x"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, flags); for (const who of dead || []) kill(who, "x");
    smallAnswered = [...SMALL_IDS]; showScene(id, { skipOnEnter: true });
    return state.flags.said_now || "";
  };
  for (const [id, one] of Object.entries(SMALL_ANSWERS)) for (const [value, line] of Object.entries(one.lines)) {
    if (one.value) continue;
    const spot = one.at[0] === "corridor" ? "spine_late" : one.at.includes("corridor") ? "spine_late" : one.at[0], flags = { ["said_" + id]: value };
    if (at(spot, flags) !== id) wrong.push(id + "/" + value + ": is not said at " + spot);
    for (const who of line.who && !line.who.length ? [] : new Set([...(one.who || []), ...(line.who || [])])) { // an empty list is a line about the one who's gone
      if (spot === "act3_lethal_lena_clock" || spot === "tomas_break" || spot === "act3_reckoning_cut") continue; // that person's own scene
      const other = Object.getOwnPropertyDescriptor(one.lines, value).get; // it may have another wording for when they're gone, which doesn't name them
      if (at(spot, flags, [who]) && !(other && !smallLine(id).text.includes(crewFirstName(who)))) wrong.push(id + "/" + value + ": said with " + who + " dead");
    }
  }
  if (at("final_choice", { side: "room", patch: "aborted" })) wrong.push("the last order is asked for twice with a line");
  if (at("vault_sacrifice", { said_months: "matter", vault_sacrifice: "living" })) wrong.push("after the vault order");
  if (at("spine_late", { said_count: "told", manifest_exposed: true })) wrong.push("the sum is out already");
  at("spine_late", {}); if (Object.keys(state.flags).some(key => key.startsWith("said"))) wrong.push("an older save is written to");
  const base = () => { at("spine_late", { said_vess: "door" }); return JSON.parse(JSON.stringify(snapshotState())); };
  for (const [flags, good] of [[{}, true], [{ said_vess: "window" }, false], [{ said_now: "nobody" }, false], [{ said_back: "vess-bay" }, false], [{ said_back: "bay-vess" }, true]]) {
    const snap = base(); Object.assign((snap.state || snap).flags, flags);
    if (!!validImportedSnapshot(snap) !== good) wrong.push("import " + JSON.stringify(flags));
  }
  return wrong;`);
assert.deepEqual(kept, []);

// F. SUN-RETURNS-ROMANCE-01: the first night comes back from her, on her own evening and on nobody else's; while the last order waits, not from
// somebody who has a line there already, and not after they've asked you something.
const nights = run(`
  const at = (id, flags, prep) => {
    cancelCinematic(); resetRunState(); kill("rourke", "x"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    for (const who of ["mira", "amara", "sela", "lena"]) state.romance[who] = true; Object.assign(state.flags, flags); if (prep) prep();
    smallAnswered = [...SMALL_IDS]; showScene(id, { skipOnEnter: true }); return state.flags.said_now || "";
  };
  const html = () => document.getElementById("story").innerHTML, wrong = [], want = (what, got, is) => { if (got !== is) wrong.push(what + ": " + got); };
  want("her date", at("date_mira", { said_console: "known" }), "console"); want("somebody else's", at("date_amara", { said_console: "known" }), "");
  want("she has begun with something already", at("date_mira", { said_console: "known", loves: "date_mira.1.s" }), "");
  want("a broken promise", at("close_mira", { said_console: "known" }, () => { state.promises.mira = "broken"; }), "");
  want("went back to work", at("close_lena", { said_enough: "lena" }), "enough"); want("and it wasn't Lena", at("close_lena", { said_enough: "mira" }), "");
  for (const [said_steam, words] of [["known", "You said it in the shower"], ["gone", "stood in the steam"]]) { at("close_mira", { said_console: "shower", said_steam }); if (!html().includes(words)) wrong.push("the shower, " + said_steam); }
  for (const [said_rinse, words] of [["time", "picked the shower"], ["towel", "found me a towel"]]) { at("close_lena", { said_blister: "shower", said_rinse }); if (!html().includes(words)) wrong.push("the blister, " + said_rinse); }
  for (const final of ["hold", "comfort", "endure", "transmission"]) {
    at("order_out", { final }); const speaks = html().includes("says Amara");
    want("the last order, " + final, at("order_out", { final, said_pot: "tea" }), final === "transmission" || speaks ? "" : "pot");
  }
  pursuitTonight = who => who === "sela"; state.scene = "pursuit_window";
  want("who'd have had you back", scenes.pursuit_window.choices.at(-1).flag?.said_enough, "sela"); pursuitTonight = () => false;
  want("nobody", scenes.pursuit_window.choices.at(-1).flag, undefined);
  return wrong;`);
assert.deepEqual(nights, []);

// E.
const thin = run(`
  const wrong = [];
  const at = (supplies, integrity, dead, back) => {
    cancelCinematic(); resetRunState(); kill("rourke", "x"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state, { supplies, integrity }); for (const who of dead) kill(who, "x"); if (back) state.flags.said_back = back;
    smallAnswered = [...SMALL_IDS]; showScene("spine_late", { skipOnEnter: true }); return state.flags.said_now || "";
  };
  const want = [[60, 60, [], "", ""], [7, 21, [], "", ""], [6, 60, [], "", "shelves"], [0, 60, [], "", "shelves"], [0, 60, ["amara"], "", "supper"], [0, 60, ["amara", "tomas"], "", ""], [0, 60, ["amara", "mira", "elias", "sela", "jiro", "vess", "lena"], "", ""], [3, 60, [], "shelves", "supper"], [3, 60, [], "shelves-supper", ""],
    [60, 20, [], "", "plates"], [60, 0, [], "", "plates"], [60, 0, ["mira"], "", "doors"], [60, 0, ["mira", "elias"], "", ""], [0, 0, [], "shelves", "plates"]];
  for (const [supplies, integrity, dead, back, id] of want) { const got = at(supplies, integrity, dead, back); if (got !== id) wrong.push([supplies, integrity, dead, back, "wanted " + id, "got " + got].join(" ")); }
  at(0, 60, [], ""); if (!document.getElementById("story").innerHTML.includes("wiped down") || !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) wrong.push("the line or the save");
  return wrong;`);
assert.deepEqual(thin, []);

// G. SUN-RETURNS-LATE-01: the late answers, each on the screen that keeps it, and nobody dead in it. Both answers about every place that comes back have a line.
const late = run(`
  const wrong = [], ALL = ["lena", "elias", "mira", "amara", "sela", "tomas", "jiro", "vess"];
  const at = (id, flags, dead) => {
    cancelCinematic(); resetRunState(); kill("rourke", "x"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, flags); for (const who of dead || []) kill(who, "x");
    smallAnswered = [...SMALL_IDS]; showScene(id, { skipOnEnter: true }); return state.flags.said_now || "";
  };
  const text = () => document.getElementById("story").innerHTML;
  const spots = { calm: ["posts", "lull", ["sat", "mended", "evening"]], box: ["aftermath_seal", "departure_truth", ["plural", "records", "living_only"]], sock: ["aboard_birthday", "aboard_alarm", ["laugh", "keep", "chair", "sock", "hands"]],
    hull: ["turn_over", "outside_weld", ["nine", "four", "lockers"]], leave: ["turn_cost", "leave_to", ["small", "all", "ask"]], charts: ["vess_signal", "said_charts", ["hour"]], brief: ["list_lines", "said_brief", ["amara"]], vess: ["posts", "said_vess", ["ship"]] };
  for (const [id, [scene, key, values]] of Object.entries(spots)) for (const value of values) {
    if (at(scene, { [key]: value }) !== id) wrong.push(id + "/" + value + " at " + scene);
    for (const who of ALL) if (at(scene, { [key]: value }, [who]) === id && smallLine(id).text.includes(crewFirstName(who))) wrong.push(id + "/" + value + " with " + who + " dead");
  }
  for (const others of ["guess", "nearest"]) if (at("order_out", { leave_to: "all", final: "comfort", others }) !== "leave" || text().includes("DRAFT")) wrong.push("the other answer: " + others);
  const ways = { hive: ["aboard", "told"], diner: ["closed", "open"], probe: ["stripped", "names"], mirror: ["cut", "lit"] }, lines = new Set();
  for (const key of Object.keys(PLACES_BACK)) for (const way of ways[key] || [""]) for (const how of ["first", "second"]) {
    if (at("order_out", { place_back: key, place_did: how, [key === "diner" ? "diner_end" : key]: way, final: "endure" }) !== "parcel") wrong.push(key + " " + way + " " + how); lines.add(placeLater());
  }
  if (lines.size !== 32) wrong.push("two places read the same: " + lines.size);
  return wrong;`);
assert.deepEqual(late, []);

// D.
const ends = run(`
  const wrong = [], rooms = { public: ["wrong", "same", "ended"], suppress: ["stands", "named"], memory: ["open", "closed"], truth: ["enough", "asked"] }, texts = new Set();
  for (const [reckon, answers] of Object.entries(rooms)) for (const room of answers) {
    resetRunState(); kill("rourke", "x"); Object.assign(state.flags, { reckon, said_room: room }); const text = buildShipAfterText({ vault: false }); if (!text) wrong.push(room); texts.add(text);
  }
  for (const side of ["room", "vault"]) { resetRunState(); Object.assign(state.flags, { reckon: "public", said_room: "held", side }); texts.add(buildShipAfterText({ vault: false })); }
  if (texts.size !== 11) wrong.push("two rooms read the same: " + texts.size);
  const forms = new Set();
  for (const final of ["hold", "comfort", "transmission", "turn", "endure"]) for (const form of ["read", "aloud"]) { Object.assign(state.flags, { final, form }); forms.add(smallAnswersEndingLine()); }
  if (forms.size !== 10 || forms.has("")) wrong.push("the form");
  resetRunState(); if (smallAnswersEndingLine() || smallRoomLine()) wrong.push("an older save");
  return wrong;`);
assert.deepEqual(ends, []);

console.log(`SUN-SMALL-ANSWERS-01 PASS — ${table.lines.length} lines for ${played.all} questions; in ${played.count.runs} played runs ${played.count.said} of ${played.count.answered} answers came back (${(played.count.said / played.count.runs).toFixed(1)} a run), once each, never on the next screen, with nobody dead speaking.`);
