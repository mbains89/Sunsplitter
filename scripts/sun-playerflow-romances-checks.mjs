// SUN-ROMANCES-01 (L-050) — what goes on between the private hours (src/scenes-89.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a partner's first moment plays once, when due, with her living, and takes the place of one late crew story;
//   2. her second waits for the crisis to be answered, and reads differently after a promise broken to her;
//   3. every answer writes its flags, lands on the scene the moment stood in front of, and survives Continue;
//   4. nobody dead is named on these screens as present, and no text is broken, with one partner or several;
//   5. the morning after, being turned down, the crisis order, the recap form and What Remains know about it, and a run
//      without a romance never meets any of it.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], WHO = ["lena", "mira", "amara", "sela", "vess"], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const clear = () => { document.getElementById("choices").children = []; };
  hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    if (!o.old) Object.assign(state.flags, { act1_left: "none", calls_left: "none", lives_draw: (o.romance || []).includes("vess") ? "cat-eaten-half" : "cat-half-ifme" });
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 50 }); Object.assign(state.flags, { farewell: "names", hour: "lena", order_by: "wait", leave_to: "small", call_now: "mira", vess_intimate: true, junctionChoice: "none", rounds: "bed", rounds_end: "own" }, o.flags); Object.assign(state.promises, o.promises);
    if (o.crisisPath) state.crisisPath = o.crisisPath; for (const w of o.romance || []) state.romance[w] = true;
    for (const w of o.declined || []) mark(w, "declined"); for (const w of o.dead || []) kill(w, "test"); state.scene = o.from || "act3_spine_next"; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const list = () => scenes[state.scene].choices;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };
  const names = (at, gone) => { const t = text(); for (const w of gone) if (t.includes(crew[w].first)) errors.push(at + ": names " + w + ", who is dead"); if (/undefined|null|\\[object/.test(t)) errors.push(at + ": broken text"); };
  const r = { first: {}, late: {}, morning: {}, remains: {}, ways: 0 };
  // Each stands in front of a scene where the run's other late story is not due as well.
  const at = who => who === "vess" ? (isAlive("mira") ? "act3_lethal_mira_board" : "act3_lethal_elias_order") : "vess_signal", LATE = "offshift_open";
  for (const who of WHO) {
    const others = WHO.filter(w => w !== who), casts = [[], others, ...ALL.filter(w => w !== who).map(w => [w]), ALL.filter(w => w !== who && w !== "mira")];
    for (const dead of casts) {
      const o = { romance: [who], dead }; start(o);
      if (who !== "mira" && dead.includes("mira")) state.flags.call_now = "elias";
      if (go(at(who)) !== "close_" + who) { errors.push("close_" + who + ": not due without " + dead + ", went to " + state.scene); continue; }
      names("close_" + who + " without " + dead, dead); if (state.flags.close !== who) errors.push(who + ": not written");
    }
    for (const o of [{ romance: [who], dead: [who] }, { romance: [] }, { romance: [who], old: true }, { romance: [who], flags: { close: who } }, { romance: [who], promises: { [who]: "broken" } }]) { start(o); if (go(at(who)).startsWith("close_")) errors.push(who + ": due when it should not be, " + JSON.stringify(o)); }
    start({ romance: WHO, flags: who === "vess" ? {} : { lives_draw: "cat-half-ifme" } }); state.trust[who] = 90; go(at(who)); r.first[who] = { scene: state.scene, text: text(), takes: state.flags.close_for };
    names("close_" + who + " of five", []);
    // The first answers, then the second moment on each path.
    const n = scenes["close_" + who].choices.length;
    for (let i = 0; i < n; i++) {
      start({ romance: [who] }); go(at(who)); reload("close_" + who); const c = list()[i]; clear(); makeChoice(c); r.ways++;
      if (state.scene !== at(who) || state.flags.lives_next !== undefined || state.flags.close_did !== c.flag.close_did) errors.push(who + " " + i + ": landed on " + state.scene);
      if (state.flags.close_for !== "half") errors.push(who + ": stands in for " + state.flags.close_for);
      if (livesHas(state.flags.close_for)) errors.push(who + ": the story it stands in for still plays");
      const did = state.flags.close_did;
      start({ romance: [who], flags: { close: who, close_did: did } }); if (go(LATE).startsWith("close_")) errors.push(who + ": the second moment came before the crisis");
      for (const [path, flag] of [["breath", { breath_answer: "racks" }], ["custody", { custody_answer: "thawed" }]]) for (const broken of who === "vess" ? [false] : [false, true]) for (const dead of [[], ALL.filter(w => w !== who), ["mira"].filter(w => w !== who)]) {
        const o = { romance: [who], crisisPath: path, dead, flags: { close: who, close_did: did, ...flag }, promises: broken ? { [who]: "broken" } : {} };
        start(o); if (go(LATE) !== "close_" + who + "_late") { errors.push(who + " late: not due, " + state.scene); continue; }
        names("close_" + who + "_late " + did + " without " + dead, dead); r.late[[who, did, broken ? "broken" : "kept"].join(" ")] = text();
        const m = list().length;
        for (let j = 0; j < m; j++) { start(o); go(LATE); reload("late " + who); const c2 = list()[j]; clear(); makeChoice(c2); r.ways++;
          if (state.flags.lives_next !== undefined || !state.flags.close_end || (state.flags.close_end === "cold") !== broken) errors.push(who + " late " + j + ": " + state.flags.close_end);
          for (const x of [c2.reply || []].flat()) if (x.who && !isAlive(x.who)) errors.push(who + " late: a dead speaker");
          if (go(LATE) === "close_" + who + "_late") errors.push(who + ": the second moment came twice"); }
      }
      for (const dead of [[], [who]]) for (const end of ["", who === "vess" ? "small" : "cold"]) { start({ romance: [who], dead, flags: { close: who, close_did: did, ...(end ? { close_end: end } : {}) } }); r.remains[[who, did, end, dead].join(" ")] = closeRemainsLine(who) && crewEpilogues().some(p => p.includes(closeRemainsLine(who).trim())); }
    }
    // The morning after, alone and with somebody else; being turned down.
    const other = who === "lena" ? "mira" : "lena";
    const morning = o => { start(o); for (const w of ["tomas", "jiro", "vess"]) if (w !== who) delete state.recovered[w]; clear(); showScene("debt_notice"); return text(); };
    r.morning[who] = [morning({ romance: [who] }), who === "vess" ? "" : morning({ romance: [who, other] }), who === "vess" ? "" : morning({ romance: [other], declined: [who] })];
    // The corridor's later evenings: a second partner is noticed by the first, once, and the same two are not told again.
    if (who !== "vess") { const again = (o, seen) => { start({ romance: [who, other], flags: { evening: 2, evening_with: who, ...(seen ? { evening_seen: true } : {}) }, ...o }); clear(); showScene("debt_notice"); return state.scene === "debt_notice" ? text() : "passed"; };
      r.evenings = r.evenings || {}; r.evenings[who] = [again({}, false), again({}, true), again({ romance: [who] }, true), again({ romance: WHO.filter(w => w !== "vess") }, true), again({ dead: [other] }, false).includes(crew[other].first)];
      { const three = [who, ...WHO.filter(w => w !== "vess" && w !== who).slice(0, 2)], t = again({ romance: three }, true); if (!/same end of the table/.test(t) || !three.every(w => t.includes(crew[w].first))) errors.push(who + ": two of them have nothing to say to each other: " + t); }
      if (who === "mira") for (const dead of [[], ["elias"], ["elias", "amara"]]) { start({ romance: ["mira"], dead, flags: { evening: 2, evening_with: "mira", evening_seen: true, pursuit_mira_cost: "disclosed" } }); state.pursuit.mira = true; clear(); showScene("debt_notice"); if (!/recording is on the status board/.test(text())) errors.push("nobody has played the recording"); names("recording", dead); }
      start({ romance: [who, other], flags: { evening: 2, evening_with: who, evening_seen: true } }); state.pursuit[who] = true; clear(); showScene("debt_notice"); r.evenings[who].push(state.scene === "debt_notice" ? "told" : "passed"); }
    start({ romance: [who], crisisPath: null }); const stand = closeDeclareLine(); clear(); showScene("act3_crisis_declare"); if (!stand || !text().includes(stand.split("\\"")[0].trim().slice(0, 30))) errors.push(who + ": nowhere to stand in the crisis");
    start({ romance: [who] }); clear(); showScene("reckon_summary"); if (!/NEXT OF KIN/.test(text())) errors.push(who + ": not on the form");
    start(); const no = scenes[who === "vess" ? "vess_offer" : "pursuit_" + who].choices.at(-1); if (!no.reply || no.reply[0].who !== who) errors.push(who + ": says nothing to a no");
  }
  // debt_notice says each line once a run, and Continue shows the same screen.
  start({ old: true, romance: ["vess", "lena"], flags: { evening: 1, evening_with: "lena" } }); state.pursuit.lena = true; clear(); showScene("debt_notice"); persistSave(); const one = text(); reload("debt_notice");
  state.romance.mira = true; Object.assign(state.flags, { evening: 2, evening_with: "mira" }); clear(); showScene("debt_notice"); persistSave(); const two = text(); reload("debt_notice again");
  if (!/Vess says good morning/.test(one) || /Vess says good morning/.test(two) || !/know about Mira/.test(two)) errors.push("debt_notice repeats itself: " + one + two);
  start({ romance: [], flags: { vess_intimate: undefined } }); r.none = [closeWho(), closeTakes(), closeDeclareLine(), closeFormLines().length];
  return { errors, ...r };
})())`, 240_000));

assert.deepEqual(out.errors, []);
for (const [who, first] of Object.entries(out.first)) assert.ok(first.scene === "close_" + who && first.takes, `${who}: with several partners, the one who trusts you most is not the one`);
for (const [key, ok] of Object.entries(out.remains)) assert.ok(ok, `What Remains does not have ${key}`);
for (const [who, [alone, both, no]] of Object.entries(out.morning)) {
  assert.ok(alone.length > 100, `${who}: no morning after`);
  if (who !== "vess") assert.ok(alone !== both && /I (know|minded|noticed)|I'm not asking/.test(both) && no.length > 100, `${who}: the morning does not know about the others`);
}
for (const [who, [first, seen, only, third, ghost, pursued]] of Object.entries(out.evenings)) {
  const name = { lena: "Lena", mira: "Mira", amara: "Amara", sela: "Sela" }[who];
  assert.ok(first === seen && first.includes("know about " + name) || first.includes('"' + name + ',"'), `${who}: nobody notices a second partner: ${first}`);
  assert.deepEqual([only, third, ghost, pursued], ["passed", "passed", false, "passed"], `${who}: the corridor says its piece again`);
}
const late = Object.values(out.late);
assert.equal(new Set(late).size, late.length - Object.keys(out.late).filter(k => k.endsWith("broken")).length * 2 / 3, "two of the second moments read the same");
assert.deepEqual(out.none, [null, null, "", 0]);
console.log(`PASS sun-playerflow-romances: five partners, ${out.ways} answers land and resume, each in place of a late crew story; after a crisis, and after a broken promise; nobody dead named; the morning, the refusal, the form and What Remains know`);
