#!/usr/bin/env node
// SUN-WEEKS-01 (src/weeks.js): free time in weeks of three evenings. What a visit takes, what the end of a week leaves behind, who cools and how it
// is mended; a run from before it, which keeps its one pool of visits; and whole runs, in which the counting never goes wrong.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT), run = (code, most = 120_000) => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, most));

const out = run(`
  const r = {}, HUB = "act3_spine_next", LATE = "spine_late", F = () => state.flags, errors = r.errors = [];
  const start = (flags = {}) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 60 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { orders: "big", evenings: 0, act1_left: "none", calls_left: "none", evening_from: 0, evening_at: 0, lena_regen: true, call_back: "out", leadership: "together", ship_memory: "jury_rig", jiro_gap: "marked" }, flags); state.romance.mira = true; };
  const go = id => { state.scene = id; scenes[id].onEnter?.(); return scenes[id].choices; }; // without what may come in between on the way (showScene)
  const valid = where => { const s = JSON.parse(JSON.stringify(snapshotState())); s.flags = Object.fromEntries(Object.entries(s.flags).filter(([k]) => /^week_|^evenings$/.test(k))); if (!validImportedSnapshot(s)) errors.push(where + ": a save that can't be opened"); };
  const take = next => { const list = scenes[state.scene].choices, c = typeof next === "string" ? list.find(c => c.next === next) : next; if (!c) { errors.push("no way to " + next); return; } applied(c); };
  const applied = c => { Object.assign(state.flags, c.flag); };
  const words = id => typeof scenes[id].text === "function" ? scenes[id].text(state) : scenes[id].text;
  const names = key => weekList(key);

  // What each thing takes.
  start(); let list = go(HUB); r.first = [F().evenings, F().week_at, weekLeft(), names("week_here").length > 5];
  const by = next => scenes[state.scene].choices.find(c => c.next === next);
  r.price = [by("wrestle_elias").flag.evenings, by("date_mira").flag.evenings]; r.words = [weekPriceWords(by("wrestle_elias")), weekPriceWords(by("date_mira"))];
  r.way = scenes[HUB].choices.at(-1).flag; // the way out takes nothing
  F().evenings = 2; F().week_at = 0; r.last = [by("date_mira").flag.evenings, weekPriceWords(by("date_mira"))]; valid("two gone");

  // One week, and then another.
  start(); go(HUB); take("wrestle_elias"); take("date_mira"); r.gone = weekLeft(); go(HUB);
  r.two = { left: weekLeft(), wait: names("week_wait"), cold: names("week_cold"), text: words(HUB), face: [LIVING_CREW_KEYS.filter(w => weekFace(w) === "waiting").length, weekFace("elias")], line: weekLineHtml() }; valid("the second week");
  const told = words(HUB); persistSave(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); resumeGame(); cancelCinematic(); r.again = [words(HUB) === told, weekLeft(), names("week_wait").length === r.two.wait.length];
  start(); Object.assign(state.flags, { evenings: 3, week_at: 0, week_here: weekJoin(LIVING_CREW_KEYS), week_seen: "mira" }); state.trust.jiro = 90; go(HUB);
  Object.assign(state.flags, { evenings: 6, week_seen: weekJoin(["elias", "lena"]), week_here: weekJoin(LIVING_CREW_KEYS.filter(w => w !== "vess")) }); r.due = weekDue(); const before = Object.fromEntries(LIVING_CREW_KEYS.map(w => [w, opinionScore(w)])); go(HUB);
  r.three = { cold: names("week_cold"), wait: names("week_wait"), by: LIVING_CREW_KEYS.map(w => opinionScore(w) - before[w]), why: opinionReasons("jiro").map(x => x.words), text: words(HUB), over: spineQuiet(SPINE_HOURS), lateOver: spineQuiet(SPINE_HOURS_ALL) }; valid("the third week");
  // SUN-FREE-EVENINGS-01: one evening with the one who's named, and nobody cools.
  { const keep = JSON.parse(JSON.stringify(state.flags)); Object.assign(state.flags, { evenings: 6, week_at: 3, week_wait: weekJoin(LIVING_CREW_KEYS), week_cold: "", week_here: weekJoin(LIVING_CREW_KEYS), week_seen: weekDue() || "jiro" }); r.spared = weekEnds().week_new;
    state.flags.week_seen = ""; r.partner = (state.flags.week_wait = weekJoin(LIVING_CREW_KEYS), weekDue()); r.night = [weekPrivate({ next: "bond_sela", alive: "sela" }), weekPrivate({ next: "bond_mira", alive: "mira" }), weekPrivate({ next: "wrestle_elias", alive: "elias" })]; state.flags = keep; }
  r.kept = scenes[HUB].choices.map(c => c.next).filter(n => /^(bond_(mira|lena|amara|sela)|date|pursuit)/.test(n)); // whoever you're with
  // After the crisis there is a week with everybody in it, and a visit mends it.
  state.crisisPath = "breath"; go(LATE); r.late = { left: weekLeft(), at: F().week_late, here: names("week_here"), cold: names("week_cold") }; const jiro = scenes[LATE].choices.find(c => freeDoWho(c).includes("jiro"));
  r.jiro = !!jiro; if (jiro) applied(jiro); r.end = scenes[LATE].choices.at(-1).flag; Object.assign(state.flags, r.end); r.mended = [names("week_cold").includes("jiro"), opinionReasons("jiro").some(x => x.words.includes("two weeks"))]; valid("the end");
  // SUN-DAYS-TO-PLANET-01: the days go down with the evenings, they're always more than the 44 at the hour off, and nobody is told before Jiro's report.
  { const days = (scene, flags) => { start(); delete state.flags.both; Object.assign(state.flags, { position_certain: true, week_at: 0 }, flags); state.scene = scene; return [daysToPlanet(), /[0-9] days to the planet[.] /.test(weekLineHtml())]; };
    r.days = [...[0, 1, 3, 5, 6, 12].map(evenings => days(HUB, { evenings })[0]), ...[0, 1, 3, 9].map(n => days(LATE, { evenings: 6 + n, week_late: 6 })[0])];
    r.daysTold = [days(HUB, { evenings: 0 })[1], days(HUB, { evenings: 0, position_certain: false })[1], days(LATE, { evenings: 6, week_late: 6, both: "count_off" })[1], days(LATE, { evenings: 6, week_late: 6, both: "count_on" })[1]]; }
  // SUN-GEMINI-FULL-01: leaving free time without seeing anybody is a week gone by, before the crisis and after it. The weeks that only somebody
  // you're with has a door in are not, and a line about who cooled isn't said again after the crisis.
  start(); state.crisisPath = "breath"; Object.assign(state.flags, { week_wait: "jiro", evenings: 6, week_at: 6, week_seen: "" }); go(LATE); r.atOnce = [scenes[LATE].choices.at(-1).flag.week_cold || ""]; Object.assign(state.flags, { evenings: 9, week_at: 9 }); r.atOnce.push("week_cold" in scenes[LATE].choices.at(-1).flag);
  start(); go(HUB); state.crisisPath = "breath"; go(LATE); r.skipped = [names("week_wait").length > 5, names("week_cold").length]; start(); Object.assign(state.flags, { evenings: 6, week_at: 6, week_new: "jiro", week_cold: "jiro" }); state.crisisPath = "breath"; go(LATE); r.stale = [F().week_new, F().week_cold];
  start({ jiro_gap: undefined }); go(HUB); take("wrestle_elias"); r.back = words(HUB); start({ jiro_gap: undefined }); r.firstTime = words(HUB) === r.back;
  // The dead are in none of the lists.
  start(); Object.assign(state.flags, { evenings: 3, week_at: 0, week_here: weekJoin(LIVING_CREW_KEYS), week_wait: weekJoin(LIVING_CREW_KEYS), week_seen: "" }); kill("jiro", "his oxygen ran out"); go(HUB); r.dead = [F().week_cold.includes("jiro"), F().week_wait.includes("jiro"), F().week_here.includes("jiro"), words(HUB).includes("Jiro")];
  // With hardly anybody left, nobody else is said to be sitting next to Sela.
  const sela = left => { start(); for (const who of LIVING_CREW_KEYS) if (!left.includes(who)) kill(who, "his oxygen ran out"); Object.assign(state.flags, { evenings: 3, week_at: 0, week_here: "sela", week_wait: "sela", week_seen: "" }); go(HUB); return weekTurnText(); };
  r.sela = [sela(["sela"]), sela(["sela", "mira"]), sela(["sela", "mira", "lena"])].map(t => [t.includes("Somebody else is in it"), t.includes("Her coat is on it")]);
  // A run from before.
  start(); delete state.flags.evenings; go(HUB); r.old = [Object.keys(F()).filter(k => /^week_/.test(k)).length, scenes[HUB].choices.some(c => c.flag && "evenings" in c.flag), freeTimeVisits() > 0, weekFace("lena"), weekPriceWords({ next: "date_mira" })];
  // Each of them has a line, and none is about somebody else.
  r.lines = LIVING_CREW_KEYS.filter(w => !WEEK_COLD[w].includes(crewFirstName(w)));
  r.bad = [isWeekList("mira-lena"), isWeekList("nobody"), isWeekList("lena-mira"), isWeekList("")];
  return r;`);
assert.deepEqual(out.errors, []);
assert.deepEqual(out.first, [0, 0, 3, true]);
assert.deepEqual(out.price, [1, 2]); assert.deepEqual(out.words, ["", "Takes two evenings"]);
assert.ok(!out.way || !("evenings" in out.way)); assert.deepEqual(out.last, [3, ""]);
assert.equal(out.gone, 0); assert.equal(out.two.left, 3); assert.deepEqual(out.two.cold, []);
assert.ok(out.two.wait.includes("lena") && !out.two.wait.includes("elias") && !out.two.wait.includes("mira"), String(out.two.wait));
assert.deepEqual(out.two.face, [1, ""], "only the one who will cool is marked"); assert.match(out.two.line, /Three evenings left this week.*waited a week/); assert.match(out.two.text, /week/);
assert.deepEqual(out.again, [true, 3, true]);
assert.equal(out.due, "jiro"); assert.deepEqual(out.three.cold, ["jiro"], "one in a week, whoever minds most");
assert.ok(["tomas", "sela", "vess"].every(w => out.three.wait.includes(w)) && !out.three.wait.includes("jiro"), String(out.three.wait));
assert.equal(out.spared, ""); assert.equal(out.partner, "mira", "somebody you are with minds most"); assert.deepEqual(out.night, [true, false, false]);
assert.deepEqual(out.three.by, [0, 0, 0, 0, 0, -8, 0, 0]); assert.ok(out.three.why.includes("You let two weeks go by, and never came."));
assert.match(out.three.text, /Jiro has started to bring a book to supper\./);
assert.ok(out.three.over && !out.three.lateOver); assert.ok(out.kept.length, "somebody you're with still has a door open");
assert.equal(out.late.left, 3); assert.equal(out.late.at, 6); assert.ok(out.late.here.length > 3); assert.ok(out.late.cold.includes("jiro"));
assert.ok(out.jiro); assert.deepEqual(out.mended, [false, false]); assert.ok("week_cold" in out.end);
assert.deepEqual(out.sela, [[false, true], [false, true], [true, false]]); assert.deepEqual(out.atOnce, ["jiro", false]); assert.deepEqual(out.skipped, [true, 0]); assert.deepEqual(out.stale, ["", "jiro"]); assert.equal(out.firstTime, false, "the first look at the corridor is told once"); assert.deepEqual(out.dead, [false, false, false, false]);
assert.deepEqual(out.old, [0, false, true, "", ""]); assert.deepEqual(out.lines, []); assert.deepEqual(out.bad, [false, false, true, true]);

// Whole runs. Half of them take every evening there is.
const played = run(`
  const wrong = [], met = { visits: 0, weeks: 0, cold: 0, mended: 0, late: 0 };
  for (let seed = 1; seed <= 50; seed++) {
    const rnd = seededRandom(seed * 5309); cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); cancelCinematic(); let was = "";
    for (let i = 0; i < 500 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const f = state.flags, list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick), hub = ["act3_spine_next", "spine_late"].includes(state.scene), at = seed + " " + state.scene + ": ";
      if (!list.length) { wrong.push(at + "stuck"); break; }
      let pick = Math.floor(rnd() * list.length);
      if (hub) {
        const left = weekLeft(); met.visits++; if (state.scene === "spine_late") met.late++;
        if (left < 1 || left > 3 || !Number.isInteger(f.week_at)) wrong.push(at + left + " evenings left");
        if (f.evenings === f.week_at) { met.weeks++; met.cold += weekList("week_new").length; }
        for (const who of weekList("week_seen")) if (weekFace(who)) wrong.push(at + who + " was seen, and is " + weekFace(who));
        for (const who of weekList("week_wait")) if (weekList("week_cold").includes(who)) wrong.push(at + who + " waits, and has cooled");
        if (was) for (const who of was.split("-")) if (isAlive(who) && !f.week_cold.includes(who) && f.week_cold !== was) met.mended++;
        was = f.week_cold || "";
        if (seed % 2 && list.length > 1) pick = Math.floor(rnd() * (list.length - 1));
      }
      list[pick].onclick(); cancelCinematic();
      if (hub && !document.getElementById("ending-title").textContent && !validImportedSnapshot(snapshotState())) wrong.push(at + "a save that can't be opened");
    }
    if (!document.getElementById("ending-title").textContent) wrong.push(seed + ": no ending");
  }
  return { wrong: wrong.slice(0, 12), met };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met.cold > 20 && played.met.mended > 3 && played.met.late > 50, JSON.stringify(played.met));
assert.deepEqual(out.days, [79, 77, 72, 68, 65, 60, 58, 56, 51, 46], "the days to the planet go down with the evenings");
assert.deepEqual(out.daysTold, [true, false, false, true], "the days are there once Jiro has reported, and not once they've been wiped off");
console.log(`PASS sun-playerflow-weeks: the price of an evening, the turn of a week, who waits, who cools and what mends it; in 50 whole runs ${JSON.stringify(played.met)}`);
