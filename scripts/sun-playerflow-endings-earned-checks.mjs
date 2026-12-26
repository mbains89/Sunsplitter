// SUN-ENDINGS-EARNED-01 — the eight endings, and the last stretch that leads to each.
//   1. an order that ends in one of the five endings without a route meets that ending's own scene, on every roster and for
//      every order; it names nobody dead; each answer has an effect on nothing, ends in that ending, and is told in it;
//   2. the three endings with a route never meet one of those scenes;
//   3. the form is no longer in the way: every table order goes to its own answer. It can be read once at the last order,
//      costs nothing, and comes back to the same orders. A save parked on the old form still goes on by the old way;
//   4. every ending says how the air or the heat was got through;
//   5. what was picked up on the way is on What Remains, in full, and in the ending as it is kept;
//   6. the line about another way is there after every ending, is never about the ending reached, names none, and prefers
//      one that this device has not seen;
//   7. a save in the middle of a last scene comes back to it, and a value that is not on the list is dropped.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = (body, ms = 90_000) => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, ms));
rt.evaluate(`
  globalThis.WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  globalThis.RUNS = {
    "The Living Ship": { survivors: 8, cohesion: 60, integrity: 60, embryos: 62, flags: { vault_sacrifice: "living" } },
    "Still Burning": { survivors: 8, cohesion: 70, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future", reckon: "memory" } },
    "The Quiet Ship": { survivors: 4, cohesion: 60, integrity: 60, embryos: 70, flags: { vault_sacrifice: "future" } },
    "Fracture": { survivors: 7, cohesion: 20, integrity: 60, embryos: 70, flags: { vault_sacrifice: "future", crisis: "cut" } },
    "Fracture obeys": { survivors: 7, cohesion: 60, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future", reckon: "suppress" } },
    "The Long Dark": { survivors: 7, cohesion: 42, integrity: 60, embryos: 60, flags: { vault_sacrifice: "split", reckon: "truth" } },
    "Landfall": { survivors: 8, cohesion: 80, integrity: 70, embryos: 80, flags: { vault_sacrifice: "future", reckon: "public" } },
    "The Way Back": { survivors: 8, cohesion: 60, integrity: 60, embryos: 60, flags: { vault_sacrifice: "future" } }
  };
  globalThis.begin = (name, final, dead = [], flags = {}) => {
    cancelCinematic(); resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true;
    if (!state.dead.includes("rourke")) kill("rourke", "test");
    for (const k of dead) kill(k, "test");
    const { flags: own, ...stats } = RUNS[name]; Object.assign(state, stats, { supplies: 60 }); Object.assign(state.flags, { crisis: "cut", sun_doctrine: "silent", last_order: "seen" }, own, flags, { final }); // SUN-LAST-ORDER-01: its scene has been met
  };
  globalThis.go = id => { showScene(id); return state.scene; };
  globalThis.screen = () => String(document.getElementById("story").innerHTML).replace(/<[^>]*>/g, "\\n");
  globalThis.told = id => document.getElementById(id).textContent;
  globalThis.named = (text, dead) => dead.filter(k => new RegExp("\\\\b" + crewFirstName(k) + "\\\\b").test(text));
`);
const ENTRY = { hold: "landfall_window", comfort: "circle_count", endure: "circle_count", transmission: "last_warm", turn: "turn_count" };

const five = run(`
  const r = { wrong: [], bad: [], names: [], moved: [], told: [], seen: {}, screens: 0, long: 0 }, ENTRY = ${JSON.stringify(ENTRY)};
  const rosters = [[], ...WHO.map(k => [k]), ["elias", "jiro", "mira"], ["amara", "jiro", "sela"], ["lena", "tomas", "sela", "vess"], WHO.slice(1), WHO];
  for (const name of Object.keys(RUNS).slice(0, 6)) for (const final of ["hold", "comfort", "endure", "transmission", ...(name === "The Quiet Ship" ? ["turn"] : [])]) for (const dead of rosters) {
    const title = name.replace(" obeys", "");
    const start = () => { begin(name, final, dead, dead.includes("sela") && dead.includes("jiro") && dead.includes("amara") ? { crisis: "vent" } : {}); if (title === "The Quiet Ship") state.survivors = 4; return go(ENTRY[final]); };
    const at = start(); if (at !== LAST_NIGHTS[title].scene) { r.wrong.push([name, final, dead.join(), at]); continue; }
    const text = screen(); r.screens++; r.long = Math.max(r.long, text.split(/\\s+/).length); (r.seen[name] ??= new Set()).add(text);
    if (/undefined|\\[object|NaN|—|  (?=\\S)/.test(text)) r.bad.push([name, final, text]);
    const list = scenes[at].choices; r.names.push(...named(text, dead).map(k => name + " names " + k));
    for (let i = 0; i < list.length; i++) {
      start(); const c = scenes[at].choices[i], before = JSON.stringify([state.integrity, state.supplies, state.cohesion, state.embryos, state.survivors, state.dead]);
      if (c.effects || c.affinity || c.trust || c.lean || c.requires) r.moved.push(at + ": " + c.text);
      makeChoice(c); const got = told("ending-title"), end = told("ending-text"), line = lastNightLine(title);
      if (got !== title || JSON.stringify([state.integrity, state.supplies, state.cohesion, state.embryos, state.survivors, state.dead]) !== before) r.moved.push([name, c.text, got]);
      if (!line || !end.includes(line) || end.split(line).length !== 2) r.told.push([name, c.text]);
      if (/undefined|\\[object|NaN|—|\\n\\n\\n/.test(end)) r.bad.push([name, "ending", end]);
    }
  }
  r.seen = Object.fromEntries(Object.entries(r.seen).map(([k, v]) => [k, v.size]));
  return r;`);
assert.deepEqual([five.wrong, five.bad, five.names, five.moved, five.told], [[], [], [], [], []]);
assert.ok(five.long <= 260, `a last scene is ${five.long} words`);
for (const [name, n] of Object.entries(five.seen)) assert.ok(name === "Fracture obeys" || n >= 4, `${name} reads the same whoever is left: ${n}`);

const routes = run(`
  const r = []; begin("Landfall", "hold"); r.push([endingAhead(), go("landfall_window")]); begin("The Way Back", "turn"); r.push([endingAhead(), go("turn_count")]);
  begin("The Living Ship", "endure"); mark("sela", "spoken"); state.flags.sela_attention = "present"; r.push([endingAhead(), go("circle_count")]);
  for (const id of ["last_warm", "last_lamps", "last_fan", "last_plates", "last_calendar"]) { begin("Landfall", "hold"); go(id); r.push(state.scene); }
  return r;`);
assert.deepEqual(routes, [["Landfall", "landfall_window"], ["The Way Back", "turn_count"], ["The Yellow Circle", "circle_count"], ...Array(5).fill("ending_check")]);

const form = run(`
  const r = {}; begin("Landfall", undefined); delete state.flags.sun_doctrine; r.table = scenes.faction_split.choices.map(c => c.flag.reckon + ">" + c.next);
  state.flags.reckon = "truth"; r.old = scenes.reckon_summary.choices.map(c => c.next); state.flags.sun_doctrine = "silent";
  state.flags.last_tx_spent = true; go("final_choice"); const orders = () => scenes.final_choice.choices.filter(c => c.flag && c.flag.final).map(c => c.text), first = orders(), offer = scenes.final_choice.choices.find(c => c.next === "reckon_summary");
  const was = JSON.stringify([state.integrity, state.supplies, state.cohesion, state.memories]); makeChoice(offer); r.at = state.scene; r.blank = screen().includes("it's blank");
  makeChoice(scenes.reckon_summary.choices[1]); r.back = state.scene; r.same = JSON.stringify(orders()) === JSON.stringify(first); r.free = was === JSON.stringify([state.integrity, state.supplies, state.cohesion, state.memories]);
  r.once = !scenes.final_choice.choices.some(c => c.next === "reckon_summary"); r.short = !/You walk the ship once|no destination|locked on the rogue planet|no final transmission left/.test(screen()) && screen().includes("What do you order?");
  return r;`);
assert.deepEqual(form, { table: ["public>reckon_public", "suppress>reckon_suppress", "public>reckon_public", "public>reckon_public", "memory>reckon_memory", "truth>reckon_truth"],
  old: ["reckon_truth", "reckon_truth"], at: "reckon_summary", blank: true, back: "final_choice", same: true, free: true, once: true, short: true });

const crisis = run(`
  const r = { silent: [], bad: [], names: [] }, FINAL = { Landfall: "hold", "The Way Back": "turn" };
  for (const name of [...Object.keys(RUNS), "The Yellow Circle"]) for (const [path, ways] of [["breath", ["racks", "trunks", "garden", "blacksleep", "alone", "oneroom", "bled"]], ["custody", ["possession", "thawed", "severed", "shared", "alone", "steam", "shares"]]]) for (const way of ways) for (const dead of [[], ["mira"], ["sela"]]) {
    if (name === "The Yellow Circle" && dead[0] === "sela") continue;
    begin(name === "The Yellow Circle" ? "The Living Ship" : name, FINAL[name] || "endure", dead, { [path + "_answer"]: way, landfall_first: "walk" }); state.crisisPath = path;
    if (name === "The Yellow Circle") { mark("sela", "spoken"); state.flags.sela_attention = "present"; }
    go("ending_check"); if (told("ending-title") !== name.replace(" obeys", "")) r.bad.push([name, told("ending-title")]);
    const text = told("ending-text"), want = name === "The Quiet Ship" ? "You got her through the " : crisisAfterLine(name === "Landfall");
    if (!want || !text.includes(want)) r.silent.push([name, way]);
    if (name !== "The Quiet Ship" && /\\b(says|wears|picks)\\b/.test(want) && named(want, dead).length) r.names.push([name, way]);
  }
  return r;`);
assert.deepEqual(crisis, { silent: [], bad: [], names: [] });

const roads = run(`
  const r = { none: [], own: [], names: [], first: {}, left: null }, TITLES = Object.keys(SHIP_MEMORY_ENDINGS);
  const FINAL = { Landfall: "hold", "The Way Back": "turn" };
  for (const name of Object.keys(RUNS)) for (const dead of [[], ["jiro"], ["elias", "mira", "jiro"], ["sela", "amara", "jiro"]]) for (const f of [{}, { sun_doctrine: "scrubbed" }, { sela_attention: "ignored" }, { crisis: "vent" }]) {
    localStorage.clear(); begin(name, FINAL[name] || "endure", dead, f); if (name === "Landfall" && f.crisis) continue;
    go("ending_check"); showWhatRemains(); const title = told("ending-title"), line = told("what-remains-road");
    if (!line || document.getElementById("what-remains-road").classList.contains("hidden")) r.none.push([title, dead.join(), JSON.stringify(f)]);
    if (named(line, dead).length || TITLES.some(t => line.includes(t)) || /undefined|—/.test(line)) r.names.push([title, line]);
    if (OTHER_ROADS.some(([id, make]) => id === SHIP_MEMORY_ENDINGS[title] && make(title) === line)) r.own.push([title, line]);
  }
  localStorage.clear(); begin("Still Burning", "endure"); state.embryos = 80; go("ending_check"); r.first.fresh = otherRoadLine("Still Burning") === OTHER_ROADS[0][1]("Still Burning");
  shipMemoryUpdate(m => { m.endings.landfall = 1; return true; }); r.first.seen = otherRoadLine("Still Burning") === OTHER_ROADS.find(([id]) => id === "way_back")[1]("Still Burning");
  begin("Still Burning", "endure", [], { radio: "blank", radio_one: "x" }); state.recovered.vess = true; go("ending_check"); const small = aboardFeatureLines("Still Burning"); showWhatRemains();
  r.left = [small.length > 0, small.every(l => l.split("\\n\\n").every(x => told("what-remains-ship").includes(x.trim()) && !told("ending-text").includes(x.trim())))];
  begin("The Quiet Ship", "endure", [], { radio: "blank" }); go("ending_check"); showWhatRemains(); r.quiet = [told("what-remains-ship"), document.getElementById("what-remains-ship-heading").classList.contains("hidden")];
  return r;`);
assert.deepEqual(roads, { none: [], own: [], names: [], first: { fresh: true, seen: true }, left: [true, true], quiet: ["", true] });

const saves = run(`
  localStorage.clear(); begin("The Long Dark", "endure"); go("circle_count"); persistSave({ silent: true }); const text = screen(), at = state.scene;
  resetRunState(); loadGame(); const back = [state.scene === at, screen() === text];
  makeChoice(scenes[state.scene].choices[1]); const ended = [told("ending-title"), told("ending-text").includes("thirteen months")];
  state.flags.last_night = "nonsense"; return { back, ended, bad: lastNightLine("The Long Dark"), other: (state.flags.last_night = "lit", lastNightLine("The Long Dark")) };`);
assert.deepEqual(saves, { back: [true, true], ended: ["The Long Dark", true], bad: "", other: "" });

// 8. an ending doesn't contradict the run that led to it (found by reading twenty runs in full).
const honest = run(`
  const r = {}, end = (name, final, flags, more = () => {}) => { localStorage.clear(); begin(name, final, [], flags); more(); go("ending_check"); return told("ending-text"); };
  r.love = [end("Fracture", "endure", { lamp: "apart" }), end("Fracture", "endure", {})].map(t => /(Elias|Lena) and (Elias|Lena) send each other notes/.test(t));
  r.hull = Object.keys(RUNS).slice(0, 7).filter(n => !["Still Burning", "The Quiet Ship", "Landfall"].includes(n)).map(n => /The hull is at 0%/.test(end(n, "endure", {}, () => { state.integrity = 0; })));
  r.whole = Object.keys(RUNS).slice(0, 5).some(n => /The hull is at/.test(end(n, "endure", {})));
  r.side = [["The Living Ship", "vault"], ["The Living Ship", "room"], ["Still Burning", "room"], ["Still Burning", "vault"]].map(([n, side]) => /next time it would be/.test(end(n, "endure", { side })));
  const vess = () => { state.romance.vess = true; };
  r.vess = [{}, { vess_intimate: true }].map(f => /takes her boots off/.test(end("The Living Ship", "endure", f, vess)));
  r.hour = [{ landfall_night: "lena" }, { circle_evening: "lena" }, { turn_watch: "lena" }, { turn_watch: "listen" }, { turn_watch: "listen", junctionChoice: "mira" }].map(f => { begin("The Way Back", "turn", [], f); return lastPrivateHour(); });
  r.elias = [{}, { file_late: "read" }].map(f => /Elias used to look for you/.test(end("The Living Ship", "endure", f, () => { state.affinity.elias = 60; state.promises.elias = "broken"; })));
  r.galley = ["lit", "galley"].map(last_night => /in front of it every morning/.test(end("The Living Ship", "endure", { last_night })));
  return r;`);
assert.deepEqual(honest, { galley: [true, false], love: [false, true], hull: [true, true, true, true], whole: false, side: [true, false, true, false], vess: [false, true],
  hour: ["lena", "lena", "lena", null, "mira"], elias: [true, false] });

// 9. The Quiet Ship with one person left, and with nobody: no crowd in the last scene or in the ending, whichever way it goes.
const alone = run(`
  const r = { crowd: [], unnamed: [], broken: [], seen: 0 }, CROWD = /You've all|you're all|You all|you all|[Ss]omebody|all of us|Nobody expects|enough of you left|round it/;
  for (const left of [null, ...WHO]) for (const final of ["comfort", "endure", "transmission", "hold", "turn"]) for (const way of [0, 1, 2]) {
    begin("The Quiet Ship", final, WHO.filter(k => k !== left)); state.survivors = left ? 2 : 1; if (go("last_fan") !== "last_fan") { r.broken.push([left, state.scene]); continue; }
    const scene = screen().replace("better with somebody to ask", ""); makeChoice(scenes.last_fan.choices[way]); const text = told("ending-text"), at = [left, final, way].join(); r.seen++;
    for (const t of [scene, text]) { if (CROWD.test(t)) r.crowd.push([at, t.match(CROWD)[0]]); if (/undefined|null|\\[object/.test(t)) r.broken.push(at); if (left && !t.includes(crewFirstName(left))) r.unnamed.push([at, t === scene]); }
  }
  begin("The Quiet Ship", "endure", ["lena"]); state.survivors = 4; go("last_fan"); r.many = CROWD.test(screen());
  return r;`);
assert.deepEqual([alone.crowd, alone.broken, alone.many], [[], [], true]); assert.ok(alone.unnamed.every(([, scene]) => !scene), "the last scene for two doesn't say who the other one is"); assert.equal(alone.seen, 135);

// 10. The baths: the ending says so when they carried the air or the heat, and they aren't full after the water was boiled off.
const baths = run(`
  const r = {}, start = f => { localStorage.clear(); begin("The Long Dark", "endure", [], { rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_stop: "3", rooms_fixed: "baths", ...f }); go("ending_check"); return told("ending-text"); };
  r.breath = start({ breath_answer: "bath" }).includes("faces to the painted sea"); r.heat = start({ custody_answer: "bath" }).includes("still says forty-one");
  r.steam = [{ custody_answer: "steam" }, {}].map(f => start(f).includes("The baths are a third full")); start({ custody_answer: "steam" }); r.quiet = roomsQuietLine().includes("a third full");
  return r;`);
assert.deepEqual(baths, { breath: true, heat: true, steam: [true, false], quiet: true });

console.log(`PASS sun-playerflow-endings-earned (${five.screens} last scenes of at most ${five.long} words, 14 crisis answers in 9 endings, the form, the other way, saves)`);
