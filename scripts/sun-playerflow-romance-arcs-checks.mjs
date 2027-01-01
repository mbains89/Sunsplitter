// SUN-ROMANCE-ARCS-01 — the joins of the love stories, and what the endings say about them (src/scenes-89.js, src/partner-endings.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a promise broken before anything had begun still gets its moment: after the crisis, once, for whichever of the four it was, by itself and through the
//      corridor's door, without naming a sheet, a graph or an argument that the player has never seen, and What Remains has it;
//   2. it stays away before the crisis, without a broken promise, and while somebody else's story is the run's;
//   3. Lena's hour off is cold after that, and offers no hour; Mira gets a last hour like the others, and keeps the pick that you made;
//   4. the ending goes to whoever the run was about, or to whoever you picked for the last night, and not to the last in a list;
//   5. the last picture is of what you did in her story, one for every answer; a broken promise is given as the reason, for her or beside somebody else;
//   6. everybody who lived is in the ending by name, and nobody who didn't; nothing here writes a run, and Sela never shortens a word;
//   7. the love stories' own scenes count only whoever is left (none to seven others), and the landing line knows a course that is already set.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], FOUR = ["lena", "mira", "amara", "sela"], r = { cold: 0, pictures: 0, named: 0 };
  const TITLES = ["The Living Ship", "Still Burning", "Fracture", "The Long Dark", "Landfall", "The Way Back"];
  const start = (partners, flags = {}, broken = []) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 80, supplies: 50, cohesion: 60, scene: "spine_late", crisisPath: "breath" }); for (const w of partners) state.romance[w] = true; for (const w of broken) state.promises[w] = "broken";
    Object.assign(state.flags, { act1_drawn: "power-seal", act1_left: "none", calls_left: "none", breath_answer: "racks", vess_intimate: true, hour_end: "asked" }, flags); };
  const pure = fn => { const before = JSON.stringify(state), x = fn(); if (JSON.stringify(state) !== before) errors.push("reading wrote the run"); return x; };
  const words = at => { const s = scenes[state.scene], t = typeof s.text === "function" ? s.text() : s.text; if (/undefined|null|\\[object|\\u2014/.test(t)) errors.push(at + ": broken text"); return t; };
  const list = () => { const c = scenes[state.scene].choices; return typeof c === "function" ? c() : c; };
  const go = next => { document.getElementById("choices").children = []; makeChoice({ text: "On.", next }); return state.scene; };
  const take = c => { document.getElementById("choices").children = []; makeChoice(c); return state.scene; };
  const shortened = (at, t) => { for (const [, said] of t.matchAll(/Sela: ([^\\n]*)/g)) if (/\\b(don't|can't|won't|I'm|it's|isn't|didn't|you're|that's|I'd|I've)\\b/i.test(said)) errors.push(at + ": Sela shortens: " + said); };

  // 1 and 2.
  const unseen = { lena: "the handover sheet. She has typed it", mira: "The graph has gone", amara: '"I let your side', sela: "There isn't any paper" };
  for (const who of FOUR) {
    const id = "close_" + who + "_late", due = scene => LIVES_BEATS[id].due(scene);
    start([who], {}, [who]); if (!due("offshift_open")) errors.push(who + ": nothing comes of a broken promise");
    for (const how of [0, 1]) {
      start([who], {}, [who]); go(id); if (state.scene !== id) { errors.push(who + ": " + state.scene); continue; }
      const t = words(id); shortened(id, t); if (t.includes(unseen[who])) errors.push(who + ": talks of something that was never shown");
      if (state.flags.close !== who || due("offshift_open") && state.flags.close_end) errors.push(who + ": whose story is it");
      take(list()[how]); if (state.flags.close_end !== "cold" || due("offshift_open") || !closeRemainsLine(who)) errors.push(who + " " + how + ": it isn't over, or it's forgotten"); r.cold++;
    }
    start([who], { close: who, close_did: scenes["close_" + who].choices[0].flag.close_did }, [who]); state.scene = id; if (!words(id).includes(unseen[who])) errors.push(who + ": the old words have gone");
    start([who], {}, [who]); delete state.flags.breath_answer; if (due("offshift_open") || arcNext(who)) errors.push(who + ": comes before the crisis is over");
    start([who]); if (due("offshift_open")) errors.push(who + ": comes without a broken promise");
    const other = who === "lena" ? "mira" : "lena"; start([who, other], { close: other, close_did: "away" }, [who]); if (due("offshift_open")) errors.push(who + ": pushes in on another story");
    if (arcNext(who) !== "late") errors.push(who + ": no door in the corridor, " + arcNext(who));
    take({ text: "On.", next: id }); take(list()[0]); if (arcOf(who).close_end !== "cold" || state.flags.close !== other || state.flags.close_did !== "away" || state.flags.close_end) errors.push(who + ": moved the other story");
    start([who, other], {}, [who, other].filter(w => FOUR.includes(w))); take({ text: "On.", next: id }); take(list()[1]); if (state.flags.close !== who || arcNext(other) !== "late") errors.push(who + ": two of them");
  }
  start(["vess"], {}, ["vess"]); if (LIVES_BEATS.close_vess_late.due("offshift_open") || arcNext("vess")) errors.push("vess has no cold moment, and got one");

  // 3.
  start(["lena"], {}, ["lena"]); go("offshift_lena"); if (/uses your name|one from before the rank/.test(words("lena")) || !/not to kill anybody/.test(words("lena")) || list().some(c => c.next === "lena_last_hour")) errors.push("Lena's hour off is warm");
  start(["lena"]); go("offshift_lena"); if (!/from before the rank/.test(words("lena")) || !list().some(c => c.next === "lena_last_hour")) errors.push("Lena's hour off has changed for everybody");
  start(["mira"]); go("offshift_jiro"); take(list()[0]); if (state.scene !== "offshift_mira" || state.flags.junctionChoice !== "jiro" || !/^Past cycle-turn, somebody taps/.test(words("mira"))) errors.push("Mira's late hour: " + state.scene + " " + state.flags.junctionChoice);
  state.flags.both = "sit_let"; take(list()[2]); if (state.scene !== "faction_split" || lastPrivateHour() !== "mira") errors.push("after Mira's late hour: " + state.scene);
  for (const [why, flags, broken] of [["asked at the board", { mira_root_cause: "you" }, []], ["cold", {}, ["mira"]]]) { start(["mira"], flags, broken); go("offshift_jiro"); take(list()[0]); if (state.scene === "offshift_mira") errors.push("Mira's late hour comes: " + why); }
  start(["mira"], {}, ["mira"]); go("offshift_mira"); if (/pulse/.test(words("mira")) || list().length !== 2 || state.flags.junctionChoice !== "mira") errors.push("Mira is warm at the junction after a broken promise");
  for (const who of ["amara", "sela"]) { start([who], { junctionChoice: "jiro" }, [who]); const warm = (state.promises[who] = "kept", scenes["offshift_" + who].text); state.promises[who] = "broken"; if (scenes["offshift_" + who].text === warm) errors.push(who + ": her late hour doesn't know"); shortened("offshift_" + who, scenes["offshift_" + who].text); }

  // 4.
  for (const who of FOUR) {
    const whole = { close: who, close_did: scenes["close_" + who].choices[0].flag.close_did, quarrel: "sorry", mend: "made", close_end: "x", ["date_" + who]: "x", junctionChoice: "elias", vess_item_two: "chair" };
    start([who, "vess"], whole); state.affinity.vess = 90; if (pure(closestLiving).who !== who) errors.push("Vess takes the ending from " + who);
    for (const night of ["landfall_night", "circle_evening", "turn_watch"]) { start([who, "vess"], { ...whole, [night]: "vess" }); if (pure(closestLiving).who !== "vess") errors.push(night + ": the pick is passed over for " + who); }
    start([who, "vess"], whole, [who]); const near = pure(closestLiving); if (near.who !== "vess" || near.away) errors.push(who + ": a broken promise comes to the door");
    const line = pure(() => sharedEndingLine(near)); if (!line.includes(crew[who].first) || !/That stopped when/.test(line)) errors.push(who + ": nobody says why she isn't there: " + line);
    if (/stood by you/.test(opinionEndingLine(near)) && opinionEndingLine(near).split("stood by you")[0].includes(crew[who].first)) errors.push(who + ": stood by you after that");
  }

  // 5.
  const seen = new Set();
  for (const who of CLOSE_PARTNERS) for (const c of scenes["close_" + who].choices) {
    start([who], { close: who, close_did: c.flag.close_did }); const t = pure(() => endingClosing("The Living Ship")); if (!t.includes(crew[who].first) && who !== "lena" || seen.has(t) || /undefined/.test(t)) errors.push(who + " " + c.flag.close_did + ": " + t); seen.add(t); r.pictures++; shortened(who, t);
    for (const [flags, want] of [[{ press: "self", press_who: who, home_end: "rule" }, /without getting hurt/], [{ quarrel: "said", mend: "made" }, /real quarrel/], [{ quarrel: "said", mend: "not" }, /never finished/], [{ ["date_" + who]: "x" }, /./]]) {
      start([who], { close: who, close_did: c.flag.close_did, ...flags }); const line = pure(() => sharedEndingLine(closestLiving())); if (!want.test(line) || !line.includes(crew[who].first) || /undefined/.test(line)) errors.push(who + ": " + line); }
  }
  for (const who of ["lena", "elias", "mira", "tomas", "amara", "sela"]) for (const title of ["Fracture", "Landfall"]) { start([], {}, [who]); state.affinity[who] = 60; const t = pure(() => endingClosing(title)); if (/you both know when|undefined/.test(t) || !/That stopped/.test(t)) errors.push(who + ": " + title + " doesn't say why: " + t); }

  // 6.
  for (const title of TITLES) for (const dead of [[], ["mira"], ["lena", "jiro", "vess"]]) {
    start([]); for (const w of dead) kill(w, "test"); const living = ALL.filter(w => !dead.includes(w)), names = pure(() => notNamedLine(title, "Elias"));
    if (names.includes("Elias") || dead.some(w => names.includes(crew[w].first))) errors.push(title + ": names " + names); if (title === "The Way Back" ? !living.filter(w => w !== "elias").every(w => names.includes(crew[w].first)) : ALL.filter(w => names.includes(crew[w].first)).length < 3) errors.push(title + ": " + names);
    if (notNamedLine(title, living.map(w => crew[w].first).join(" "))) errors.push(title + ": names somebody twice"); r.named++;
  }
  start([]); for (const title of ["The Quiet Ship", "The Yellow Circle"]) if (notNamedLine(title, "")) errors.push(title + ": nobody there is doing anything now");

  // 7. Whoever is left: every one of the close scenes with all, three, two, one and none of the others alive. Nobody dead is named, and no crowd is there that can't be.
  for (const who of CLOSE_PARTNERS) for (const left of [7, 3, 2, 1, 0]) for (const broken of [[], [who]]) for (const c of scenes["close_" + who].choices.map(c => c.flag.close_did)) {
    start([who], { close: who, close_did: c }, broken); const rest = ALL.filter(w => w !== who), dead = rest.slice(left); for (const w of dead) kill(w, "test");
    for (const id of ["close_" + who, "close_" + who + "_late"]) { state.scene = id; const at = id + " " + left, t = pure(() => words(at) + JSON.stringify(list().map(x => x.reply)));
      if (dead.some(w => new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t))) errors.push(at + ": names the dead");
      if (/four people/.test(t) && left < 4 || /It was six[.]/.test(t) && left < 5 || /three names/.test(t) && left < 3) errors.push(at + ": a crowd");
      if (!left && /in front of everybody|People keep|the doorway|everybody aboard|Several people/.test(t)) errors.push(at + ": nobody is left, and they're there"); r.left = (r.left || 0) + 1; }
  }
  for (const planet of ["committed", "survey"]) for (const dead of [[], ["lena", "mira", "sela"]]) { start([], { planet, crisis: "vent" }); for (const w of dead) kill(w, "test"); const t = pure(() => landfallSaid(0, 0)); if (/point us at it/.test(t) && planet === "committed" || /keep us on it/.test(t) && planet !== "committed") errors.push("the course: " + t); r.course = (r.course || "") + (/Jiro: I can/.test(t) ? "j" : "-"); }
  return { ...r, errors };
})())`, 60_000));

assert.deepEqual(out.errors, []);
assert.deepEqual([out.cold, out.pictures, out.named, out.left, out.course], [8, 15, 18, 300, "jjjj"]);
console.log(`PASS sun-playerflow-romance-arcs: a broken promise has its moment for ${out.cold / 2} of them, told from nothing; Mira has a last hour; the ending goes to whoever the run was about, with ${out.pictures} last pictures and a reason when there isn't one; everybody who lived is named; her scenes hold with nobody else left`);
