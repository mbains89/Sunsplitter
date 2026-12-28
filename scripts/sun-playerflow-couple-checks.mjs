// The runs that have the quarrel (telling "a"); the others have SUN-UNDER-PRESSURE-01 in its place.
// SUN-BEING-A-COUPLE-01 (L-050) — a quarrel with a partner, and making up or not (src/scenes-126.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a romance takes the place of both late crew stories, never of one that has begun, and a run with a past has no quarrel;
//   2. the quarrel comes after her first moment and before the crisis, once, and never with fewer than three aboard;
//   3. the making up waits for the crisis, and her last moment waits for the making up, unless a promise to her is broken;
//   4. every answer writes its flag, lands where the moment stood, survives Continue, and moves nothing but her;
//   5. what she holds against you is something this run did, nobody dead is named, and Sela never shortens a word;
//   6. her last moment and What Remains know how it ended, also when she died before you had finished.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], WHO = CLOSE_PARTNERS, ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], CALL = "act3_crisis_declare", LATE = "offshift_open";
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (who, flags = {}, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 40, scene: "act3_spine_next" }); state.romance[who] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", lives_draw: "cat-half-ifme", farewell: "names", order_by: "wait", leave_to: "small", both: "sit_let", call_now: "mira", junctionChoice: "none", rounds: "bed", rounds_end: "own", vess_intimate: true, telling: "a", round: "1" }, flags);
    if (o.after) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; } if (o.broken) state.promises[who] = "broken"; for (const w of o.dead || []) kill(w, "test"); };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed it"); };
  const read = (at, who, dead, t = text()) => { if (/undefined|null|\\[object|\\u2014/.test(t)) errors.push(at + ": broken text"); for (const w of dead) if (t.includes(crew[w].first)) errors.push(at + ": names " + w);
    if (who === "sela") for (const said of t.match(/"[^"]*"/g) || []) if (/\\b(don't|can't|won't|I'm|it's|isn't|didn't|you're|that's|I'd|I've)\\b/i.test(said)) errors.push("Sela shortens: " + said); return t; };
  const r = { ways: 0, facts: {}, endings: {} };
  const begun = { close_for: "half", quarrel_for: "ifme" };
  for (const who of WHO) {
    const on = { close: who, close_did: scenes["close_" + who].choices[0].flag.close_did, ...begun }, others = ALL.filter(w => w !== who);
    // Both stories give way, from before the first moment and after it. With one of them begun, only one does.
    start(who); if (livesHas("half") || livesHas("ifme")) errors.push(who + ": a late crew story still plays"); closeEnter(who);
    if (new Set([state.flags.close_for, state.flags.quarrel_for]).size !== 2 || !state.flags.quarrel_for || livesHas("half") || livesHas("ifme")) errors.push(who + ": the places are not taken");
    start(who, { half: "signed" }); closeEnter(who); if (state.flags.quarrel_for) errors.push(who + ": takes a story that has begun");
    for (const [why, flags, o] of [["a past", { ...on, quarrel_for: undefined, before: BEFORE_KEYS[0] }], ["before her first moment", { ...begun, close: who }], ["said", { ...on, quarrel: "said" }], ["broken", on, { broken: true }], ["dead", on, { dead: [who] }], ["after", on, { after: true }], ["alone", on, { dead: others.slice(1) }]]) {
      start(who, flags, o); if (go(CALL).startsWith("quarrel_")) errors.push(who + ": quarrels when it should not, " + why); }
    for (const dead of [[], ...others.map(w => [w]), others.slice(2)]) { start(who, on, { dead }); if (go(CALL) !== "quarrel_" + who) { errors.push(who + ": no quarrel without " + dead + ", " + state.scene); continue; } read("quarrel " + who, who, dead); }
    for (let i = 0; i < 3; i++) {
      start(who, on); go(CALL); reload("quarrel " + who); const before = [state.integrity, state.supplies, state.cohesion].join(), c = scenes[state.scene].choices[i]; clear(); makeChoice(c); r.ways++; read("quarrel reply " + who, who, [], c.reply[0].text);
      if (state.scene !== CALL || state.flags.quarrel !== c.flag.quarrel || state.flags.lives_next !== undefined || [state.integrity, state.supplies, state.cohesion].join() !== before) errors.push(who + " " + i + ": landed on " + state.scene);
      for (const vault_sacrifice of ["future", "living", "split"]) for (let j = 0; j < 3; j++) for (const dead of [[], others]) {
        const row = { ...on, quarrel: c.flag.quarrel, vault_sacrifice };
        start(who, row, { after: true, dead }); if (go(LATE) !== "mend_" + who) { errors.push(who + ": nothing to mend, " + state.scene); continue; }
        read("mend " + who, who, dead); reload("mend " + who); const m = scenes[state.scene].choices[j]; clear(); makeChoice(m); r.ways++; read("mend reply " + who, who, dead, m.reply[0].text);
        if (/^(mend_|lives_back)/.test(state.scene) || state.flags.mend !== m.flag.mend || state.flags.lives_next !== undefined && !state.scene.startsWith("close_")) errors.push(who + " mend " + j + ": " + state.scene);
        if (state.scene !== "close_" + who + "_late" && go(LATE) !== "close_" + who + "_late") errors.push(who + ": her last moment is lost, " + state.scene);
        const line = quarrelLateLine(who).trim(); if (!!line !== (m.flag.mend === "not") || !text().includes(line)) errors.push(who + ": her last moment does not know, " + m.flag.mend);
      }
    }
    start(who, { ...on, quarrel: "said" }, { after: true, broken: true }); if (go(LATE) !== "close_" + who + "_late") errors.push(who + ": a broken promise waits for a quarrel, " + state.scene);
    r.endings[who] = [["made", []], ["not", []], [undefined, [who]], ["made", [who]]].map(([mend, dead]) => { start(who, { ...on, quarrel: "left", mend }, { dead }); const line = quarrelRemainsLine(who);
      if (!line || !crewEpilogues().some(p => p.includes(line.trim()))) errors.push(who + ": What Remains does not know, " + mend); return line; });
    start(who); if (quarrelRemainsLine(who) || quarrelLateLine(who)) errors.push(who + ": remembers a quarrel that never was");
  }
  const facts = { lena: [{ said_lena: "power" }, { said_lena: "sterile" }, { lena_authority: true }, { lena_authority: false }, {}], mira: [{ burn_unverified: true }, {}],
    amara: [{ secret: "amara", secret_end: "kept" }, { secret: "amara", secret_end: "told" }, { stores: "seize" }, { stores: "vote" }, { priority: "ration" }, {}],
    sela: [{ vault_sacrifice: "future" }, { vault_sacrifice: "living" }, { vault_sacrifice: "split" }], vess: [{ signal: "chase", tug: "sent" }, { signal: "chase" }, { signal: "ignore" }, { signal: "study" }, {}] };
  for (const [who, list] of Object.entries(facts)) r.facts[who] = list.map(flags => { start(who, { close: who, close_did: "x", ...begun, ...flags }); return quarrelFact(who); });
  return { errors, ...r };
})())`, 240_000));

assert.deepEqual([...new Set(out.errors)], []);
for (const [who, said] of Object.entries(out.facts)) assert.equal(new Set(said).size, said.length, `${who}: two different runs give her the same thing to say`);
for (const [who, lines] of Object.entries(out.endings)) assert.ok(new Set(lines.slice(0, 3)).size === 3, `${who}: What Remains reads the same however it ended`);
console.log(`PASS sun-playerflow-couple: five partners, ${out.ways} answers land and resume in place of a late crew story; what she holds against you happened; her last moment and What Remains know how it ended`);
