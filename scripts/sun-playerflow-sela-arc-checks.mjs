// SUN-SELA-ARC-01 (L-098) — what Sela's twenty-three circles are for (src/scenes-137.js, and what leans on it).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each of the five moments is due where it should be and nowhere else, once a run, and goes on to the scene it stood in front of;
//   2. whoever is dead or never came aboard, nobody absent says or does anything, in every telling, and nobody left alone meets a crowd;
//   3. a ship with nothing left has two answers at least, and every answer survives Continue and leaves something behind;
//   4. the boat is offered and not forced, and the map shows the yellow rings and the boat from then on, and never before;
//   5. a moment that list_lines or list_chart stood in front of still gets its turn;
//   6. Sela never shortens a word, and a Commander who was no use to her is told so by the Yellow Circle ending;
//   7. in whole runs, every run finds out, and none of it comes twice;
//   8. SUN-SELA-CARD-01: the card is on the screen in three scenes, its first letters say what the game says they do, its other numbers go up by 131,
//      its ninth line is by the laundry, and the two lines that Sela changes turn it into what the ending says.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"], errors = [], r = { rows: 0, sela: "", openings: {}, met: {} };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; }, name = who => crewFirstName(who);
  const said = c => [].concat(value(c.reply) || []).filter(l => !l.who || isAlive(l.who)).map(l => l.text || l).join("\\n");
  const start = ({ dead = [], missing = [], flags = {}, stats = {}, scene = "act3_spine_next", trust = 20, promises = {}, romance } = {}) => {
    localStorage.clear(); resetRunState(); for (const w of CREW) state.trust[w] = trust; kill("rourke", "test"); for (const w of LATE) state.recovered[w] = !missing.includes(w); for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60 }, stats); Object.assign(state.promises, promises); if (romance) state.romance[romance] = true; delete state.dying.lena;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling: "a", months: "watch", both: "sit_let", lull: "sat", order_by: "told", leave_to: "ask", lamp: "left", hour: "lena", vault_count: "asked", farewell: "names", spine_late: "done", names_up: "ours" }, flags); state.scene = scene; };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const TELLINGS = { a: { telling: "a" }, b: { telling: "b" }, c: { round: "3" } }, POOR = { integrity: 12, supplies: 0, cohesion: 0, embryos: 0 };
  const BEATS = {
    list_string: { to: ["crew_walk", "lead_prompt"], flags: {}, key: "list_held", sela: true },
    list_lines: { to: ["act3_vault_face"], flags: {}, key: "list_told" },
    list_chart: { to: ["act3_crisis_declare"], flags: { list_told: "hers" }, key: "list_boat" },
    frame_twice: { to: ["faction_split", "aftermath_seal"], flags: { list_told: "all" }, key: "frame", sela: true, crisis: "custody" }
  };
  const pairs = CREW.flatMap((a, i) => CREW.slice(i).map(b => [...new Set([a, b])]));
  const casts = [[], ...pairs, CREW.filter(w => w !== "sela"), CREW.filter(w => w !== "mira"), CREW.filter(w => w !== "elias"), CREW];
  // Named only by somebody else, or on paper: Sela, once she's dead.
  const absent = (all, gone, at) => { for (const w of gone) if (w !== "sela" ? all.includes(name(w)) : /says Sela|Sela (says|has|is|looks|comes|goes)/.test(all)) errors.push(at + ": " + w + " is gone and in it"); };

  for (const [id, beat] of Object.entries(BEATS)) for (const [t, telling] of Object.entries(TELLINGS)) for (const gone of casts) for (const how of ["dead", "missing"]) {
    if (how === "missing" && (!gone.length || !gone.every(w => LATE.includes(w)))) continue;
    for (const to of beat.to) {
      const early = id === "list_string", o = { [how]: gone, flags: { ...telling, ...beat.flags } }, at = [id, t, to, how, gone].join("/");
      const begin = extra => { start({ ...o, ...extra }); if (beat.crisis) state.crisisPath = beat.crisis; if (early) delete state.flags.leadership; };
      begin(); state.flags[beat.key] = "had"; if (id === "list_chart") state.flags.list_chart = "read"; const on = show(to); // where the run goes without it
      begin(); const due = !beat.sela || !gone.includes("sela");
      if (show(to) !== id) { if (due) errors.push(at + ": not there, but " + state.scene); continue; }
      if (!due) { errors.push(at + ": there without her"); continue; }
      const text = value(scenes[id].text), list = value(scenes[id].choices); if (!gone.length) (r.openings[id] ||= new Set()).add(text.slice(0, 40));
      begin({ stats: POOR }); show(to); if (value(scenes[id].choices).filter(choiceIsOpen).length < 2) errors.push(at + ": nothing much is open to a poor ship");
      list.forEach((_, n) => {
        begin(); show(to); saveGame(); if (!reload() || state.scene !== id || value(scenes[id].text) !== text) errors.push(at + ": Continue changed it");
        const c = value(scenes[id].choices)[n]; let all = [text, c.text, said(c)].join("\\n"); clear(); makeChoice(c);
        if (c.next === "list_boat") {
          if (state.scene !== "list_boat") errors.push(at + ": no boat"); const boat = value(scenes.list_boat.choices); all += "\\n" + value(scenes.list_boat.text) + boat.map(b => b.text + "\\n" + said(b)).join("\\n");
          const raw = JSON.stringify(snapshotState()); if (boat.filter(choiceIsOpen).length < 2) errors.push(at + ": stuck at the boat");
          boat.forEach((_, i) => { Object.assign(state, JSON.parse(raw)); clear(); const b = value(scenes.list_boat.choices)[i]; makeChoice(b); if (state.scene !== on) errors.push(at + ": the boat went on to " + state.scene); if (!reload() || state.flags.list_boat !== b.flag.list_boat) errors.push(at + ": the boat is lost on Continue");
            if (b.flag.list_boat !== "passed" && !listEndingLine()) errors.push(at + ": nothing left of " + b.flag.list_boat); if (!courseMapHtml().includes("The boat with one seat")) errors.push(at + ": not on the map"); if (show(to) === id) errors.push(at + ": twice"); r.rows++; });
        } else if (c.next === "list_words") {
          if (state.scene !== "list_words" || !reload() || state.flags.list_read !== c.flag.list_read) errors.push(at + ": what you said is lost"); const told = value(scenes.list_words.choices), words = value(scenes.list_words.text);
          if (!gone.length) (r.openings.list_words ||= new Set()).add(words.slice(0, 40)); if (!words.includes("CUT THE LINE TO THE CHILDREN.")) errors.push(at + ": it doesn't say it"); all += "\\n" + words + told.map(b => b.text + "\\n" + said(b)).join("\\n");
          const raw = JSON.stringify(snapshotState()); if (told.filter(choiceIsOpen).length < 2) errors.push(at + ": stuck at the words");
          told.forEach((_, i) => { Object.assign(state, JSON.parse(raw)); clear(); const b = value(scenes.list_words.choices)[i]; makeChoice(b); if (state.scene !== on) errors.push(at + ": the words went on to " + state.scene); if (!reload() || state.flags.list_told !== b.flag.list_told) errors.push(at + ": who was told is lost on Continue"); if (state.flags.lives_more) errors.push(at + ": still looking"); if (show(to) === id) errors.push(at + ": twice"); r.rows++; });
        } else {
          if (state.scene !== on) errors.push(at + ": went on to " + state.scene); if (!reload() || state.flags[beat.key] !== c.flag[beat.key]) errors.push(at + ": the answer is lost on Continue"); if (state.flags.lives_more) errors.push(at + ": still looking");
          if (show(to) === id) errors.push(at + ": twice"); r.rows++;
        }
        if (/undefined|\\[object|null|NaN|\\u2014/.test(all)) errors.push(at + ": " + all.match(/undefined|\\[object|null|NaN|\\u2014/)[0]);
        absent(all, gone, at + "/" + n); if (gone.length > 6 && /[Ee]verybody (is|has|wants)|[Ss]omebody (asks|passes|fetches|works)|[Nn]obody says anything/.test(all.replace("Everybody else is doing something", ""))) errors.push(at + ": a crowd");
        for (const line of all.match(/"[^"]*"(?:,)? says Sela\\.(?: [^"\\n]*"[^"]*")?/g) || []) r.sela += line + "\\n";
      });
    }
  }
  for (const [what, o, to] of [["an older save", { flags: { act1_left: undefined } }, "act3_vault_face"], ["the chart before the lines", {}, "act3_crisis_declare"], ["the frame before the crisis", { flags: { list_told: "all", list_chart: "read" } }, "faction_split"]]) {
    start(o); if (Object.keys(BEATS).includes(show(to))) errors.push(what + ": " + state.scene); }

  // 4: the map.
  start(); r.before = /course-yellow|course-boat/.test(courseMapHtml()); start({ flags: { list_told: "all", list_chart: "read" } });
  for (const past of [{}, { signal: "chase", tug: "berthed", course: "annex", course_leg: "second", course_marks: "tender-relay-lighter-barge", course_seen: "tender-lighter", planet: "committed" }]) { Object.assign(state.flags, past);
    const svg = courseMapHtml(), ys = [...svg.matchAll(/course-yellow" cx="([\\d.]+)" cy="([\\d.]+)"/g)].map(m => [+m[1], +m[2]]); r.rings = ys.length;
    if (ys.some(([x, y], i) => !(x > 35 && x < 95) || i && y >= ys[i - 1][1])) errors.push("the rings leave the line"); if (!svg.includes("A yellow lamp")) errors.push("no lamp on the map"); }
  r.scene = courseSceneMapHtml("list_chart").includes("course-yellow"); r.near = courseMapHtml(true).includes("course-yellow");

  // 5: whoever it stood in front of.
  start({ flags: { list_told: "hers", eaten: undefined } }); const held = LIVES_BEATS.names_up.due; LIVES_BEATS.names_up.due = id => id === "act3_crisis_declare" && !state.flags.tested; show("act3_crisis_declare"); clear(); makeChoice(value(scenes.list_chart.choices)[1]); r.turn = state.scene; LIVES_BEATS.names_up.due = held;

  // 6: the ending.
  const ending = o => { start({ ...o, flags: { list_told: "all", sun_doctrine: "doctrine", final: "endure" } }); return yellowCircleCold(); };
  r.cold = [ending({ trust: 0 }), ending({ trust: 0, romance: "sela" }), ending({ trust: 60 }), ending({ trust: 60, promises: { sela: "broken" } }), ending({ trust: 0, promises: { sela: "kept" } })];

  // 8: the card.
  r.card = BLESSING.map(row => row[1][0]).join(""); r.lines = BLESSING.map(row => row[1]); r.paces = BLESSING.map(row => row[0]); r.cards = Object.keys(scenes).filter(id => listCardHtml(id)); r.html = listCardHtml("list_words"); r.ticks = r.cards.map(id => listCardHtml(id).split("blessing-done").length - 1);
  start({ flags: { list_told: "all", list_read: "order", circle_log: "count" } }); r.hers = yellowCircleRouteLines(); r.twice = listRemainsLine().includes("NOT THE LINE"); state.flags.circle_log = "names"; r.once = listRemainsLine().includes("NOT THE LINE");

  // 7: whole runs.
  let done = 0, told = 0;
  for (let seed = 1; seed <= 90; seed++) {
    Math.random = seededRandom(seed * 7919); localStorage.clear(); resetRunState(); drawEventOrder(); Object.assign(state.flags, Object.values(TELLINGS)[seed % 3]); show("wake"); const trail = ["wake"];
    for (let i = 0; i < 400 && state.scene !== "ending_check"; i++) {
      const open = value(scenes[state.scene].choices).filter(choiceIsOpen); if (!open.length) { errors.push(seed + ": stuck at " + state.scene); break; }
      clear(); makeChoice(open[Math.floor(Math.random() * open.length)]); trail.push(state.scene); }
    done += state.scene === "ending_check"; told += !!state.flags.list_told;
    for (const id of ["list_string", "list_lines", "list_words", "list_chart", "list_boat", "frame_twice"]) { const n = trail.filter(s => s === id).length; if (n > 1) errors.push(seed + ": " + id + " twice"); r.met[id] = (r.met[id] || 0) + n; }
  }
  r.openings = Object.fromEntries(Object.entries(r.openings).map(([k, v]) => [k, v.size]));
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 25), done, told });
})())`, 170_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.openings, { list_string: 3, list_lines: 3, list_words: 4, list_chart: 3, frame_twice: 3 }, "each is told three ways, and the words are found by you, by Sela, or by Mira or Elias");
assert.equal(out.before, false, "the map gives it away"); assert.equal(out.rings, 23); assert.equal(out.scene, true); assert.equal(out.near, false);
assert.equal(out.turn, "names_up", "somebody else's moment is lost");
assert.deepEqual(out.cold, [true, false, false, true, false]);
assert.doesNotMatch((out.sela.match(/"[^"]*"/g) || []).join(" "), /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");
assert.equal(out.card, "CUTTHELINETOTHECHILDREN"); assert.deepEqual(out.cards.sort(), ["list_lines", "list_string", "list_words"]); assert.deepEqual([...out.ticks].sort((a, b) => a - b), [3, 23, 23]);
for (const [i, line] of out.lines.entries()) { assert.ok(line.length <= 42, "too long for a phone: " + line); assert.ok(out.html.includes(`<b>${line[0]}</b>${line.slice(1)}`) && out.html.includes(`>${3011 + 131 * i}<`), line); }
assert.ok(out.paces.every((n, i) => !i || n > out.paces[i - 1])); assert.equal(out.paces[8], 40, "Sela walks forty paces to number nine (scenes-57)"); assert.match(out.lines[8], /washing/, "number nine is by the laundry");
const [n, o] = out.hers.match(/[A-Z][A-Z ,]+\./g); assert.equal(n[0] + o[0] + out.card.slice(2), "NOTTHELINETOTHECHILDREN"); assert.match(out.hers, /NOT THE LINE TO THE CHILDREN/); assert.deepEqual([out.twice, out.once], [false, true]);
assert.equal(out.done, 90); assert.equal(out.told, 90, "a run ended without finding out");
for (const id of ["list_string", "list_lines", "list_words", "list_chart", "list_boat", "frame_twice"]) assert.ok(out.met[id] >= 20, JSON.stringify(out.met));
console.log(`SUN-SELA-ARC-01 PASS — ${out.rows} answers walked; in 90 whole runs ${JSON.stringify(out.met)}.`);
