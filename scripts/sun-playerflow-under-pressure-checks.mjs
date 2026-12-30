// SUN-UNDER-PRESSURE-01 (L-100) — the late crisis wants one person for an hour, and it's your partner (src/scenes-141.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a run has the hour or the quarrel, never both, and neither with fewer than three aboard, a broken promise or a dead partner;
//   2. the hour comes in front of either crisis hub, once, with somebody living to go in her place, and never with an order that can't be paid;
//   3. she asks first, unless she was the one who waited while you sat up with the others; going home after a death puts that right;
//   4. every answer writes its flags, lands where the moment stood and survives Continue; home comes after the crisis and before her last moment;
//   5. nobody dead is named, Sela never shortens a word, no text is broken, and with two partners the second goes in;
//   6. the corridor, her last moment, the last order and What Remains know how it ended, also when she has died.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], WHO = CLOSE_PARTNERS, ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = "offshift_open", HUB = { breath: "breath_hub", custody: "custody_hub" };
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (who, flags = {}, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 40, scene: "act3_spine_next", crisisPath: o.path || "breath" }); for (const w of [who, ...(o.also || [])]) state.romance[w] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", lives_draw: "cat-half-ifme", farewell: "names", order_by: "wait", leave_to: "small", both: "sit_let", junctionChoice: "none", rounds: "bed", rounds_end: "own", vess_intimate: true, months: "watch",
      close: who, close_did: scenes["close_" + who].choices[0].flag.close_did, close_for: "half", quarrel_for: "ifme", telling: "b", round: "2" }, flags);
    if (o.after) state.flags[o.path === "custody" ? "custody_answer" : "breath_answer"] = "alone"; if (o.broken) state.promises[who] = "broken"; for (const w of o.dead || []) kill(w, "test"); };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed it"); };
  const read = (at, dead, t) => { if (!t || /undefined|null|NaN|\\[object|\\u2014|  /.test(t)) errors.push(at + ": broken text: " + t); for (const w of dead) if (new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": names " + w);
    for (const said of t.match(/"[^"]*"[^"]{0,24}\\bSela\\b/g) || []) if (/\\b\\w+(n't|'m|'ll|'d|'ve|'re)\\b|\\b(it|that|there|he|she|what)'s\\b/i.test(said)) errors.push("Sela shortens: " + said); return t; };
  const said = c => (c.reply || []).map(p => typeof p === "string" ? p : p.text).join("\\n\\n");
  const r = { ways: 0, texts: 0, asked: {}, ends: {} };
  const quarrels = who => LIVES_BEATS["quarrel_" + who].due("act3_crisis_declare");
  for (const who of WHO) {
    const others = ALL.filter(w => w !== who), press = "press_" + who, home = "home_" + who;
    // One or the other.
    for (const [telling, round, want] of [["b", "1", true], ["a", "2", false], ["b", "3", true], ["a", "3", true]]) { start(who, { telling, round }); const hour = go("breath_hub") === press; state.crisisPath = null; state.flags.press = undefined;
      if (hour !== want || quarrels(who) === want) errors.push(who + ": telling " + telling + " round " + round + " has " + (hour ? "the hour" : "no hour") + " and " + (quarrels(who) ? "the quarrel" : "no quarrel")); }
    for (const [why, flags, o] of [["it has begun", { quarrel: "said" }], ["a past", { quarrel_for: undefined, before: BEFORE_KEYS[0] }], ["before her first moment", { close_did: undefined }], ["done", { press: "sent", press_who: who }], ["broken", {}, { broken: true }], ["dead", {}, { dead: [who] }], ["two aboard", {}, { dead: others.slice(1) }]]) {
      start(who, flags, o); if (go("breath_hub") === press) errors.push(who + ": the hour comes when it should not, " + why); }
    for (const path of ["breath", "custody"]) for (const waited of [undefined, "no", ...["lena", "tomas", "elias", "mira"].filter(w => w !== who).map(w => who + "_" + w)]) for (const more of [[], others.slice(2), others.filter(w => !["jiro", "vess"].includes(w))]) for (const also of [[], [WHO.find(w => w !== who && !more.includes(w))].filter(Boolean)]) {
      const lost = waited && waited !== "no" ? waited.split("_")[1] : null, dead = [...new Set([...(lost ? [lost] : []), ...more])]; if (ALL.length - dead.length < 3 || also.some(w => dead.includes(w))) continue;
      const at = [who, path, waited, dead.join("+"), also].join(" ");
      for (let i = 0; i < 3; i++) {
        start(who, { waited }, { path, dead, also }); if (go(HUB[path]) !== press) { errors.push(at + ": no hour, " + state.scene); break; }
        read(at, dead.filter(w => w !== lost), text()); r.texts++; if (i === 0 && more.length === 0) { reload(at); r.asked[who + (lost ? " gone" : "")] = text().slice(-300); }
        const how = lost ? "gone" : "asked", c = scenes[press].choices[i]; if (i < 2) read(at + " reply " + i, dead, said(c)); clear(); makeChoice(c); r.ways++;
        if (i === 2) { if (state.scene !== "press_in") { errors.push(at + ": not in there, " + state.scene); continue; } read(at + " in there", dead, text()); if (more.length === 0) reload(at + " in there"); // SUN-HOLD-IT-01
          const hold = scenes.press_in.choices[r.ways % 2]; read(at + " after forty minutes", dead, said(hold)); clear(); makeChoice(hold); }
        const f = state.flags; if (state.scene !== HUB[path] || f.press !== ["sent", "spared", "self"][i] || f.press_who !== who || f.press_how !== how || f.lives_next !== undefined) errors.push(at + " " + i + ": " + [state.scene, f.press, f.press_how]);
        if (i === 1 && (!isAlive(f.press_for) || f.press_for === who || also[0] && f.press_for !== also[0])) errors.push(at + ": sends " + f.press_for);
        if (go(HUB[path]) === press) errors.push(at + ": twice"); if (go(LATE) === home) errors.push(at + ": home before the crisis is over");
        const kept = { press: f.press, press_who: who, press_how: how, press_for: f.press_for, press_held: f.press_held };
        start(who, { waited, ...kept }, { path, dead, also, after: true }); const line = pressAfterLine(); read(at + " corridor", dead, line); go(path + "_after"); if (!text().replace(/\\s+/g, " ").includes(line.trim().replace(/\\s+/g, " "))) errors.push(at + ": the corridor does not know");
        for (let j = 0; j < 3; j++) {
          start(who, { waited, ...kept }, { path, dead, also, after: true }); if (go(LATE) !== home) { errors.push(at + ": not home, " + state.scene); continue; }
          read(at + " home", dead, text()); if (j === 0 && more.length === 0) reload(at + " home"); const h = scenes[home].choices[j]; read(at + " home reply", dead, said(h)); clear(); makeChoice(h); r.ways++;
          if (state.flags.home_end !== h.flag.home_end || /^(home_|lives_back)/.test(state.scene)) errors.push(at + " home " + j + ": " + state.scene);
          if (state.scene !== "close_" + who + "_late" && go(LATE) !== "close_" + who + "_late") errors.push(at + ": her last moment is lost, " + state.scene);
          const late = homeLateLine(who).trim(); if (!!late !== (h.flag.home_end === "apart") || !text().includes(late)) errors.push(at + ": her last moment does not know"); if (late) read(at + " late", dead, late);
          state.affinity[who] = 95; const last = beforeLastOrderLine(); if (h.flag.home_end === "rule" && last !== homeLastOrderLine(closestLiving()) + "\\n\\n") errors.push(at + ": the rule is not kept"); if ((h.flag.home_end === "rule" || h.flag.home_end === "apart" && closestLiving().who === who) && !homeLastOrderLine(closestLiving())) errors.push(at + ": the last order does not know, " + h.flag.home_end); read(at + " last order", dead, last); }
        // Whoever went in her place has died since, and so on.
        start(who, { ...kept }, { path, dead: [...new Set([...dead, ...(kept.press_for ? [kept.press_for] : [])])], also: also.filter(w => w !== kept.press_for), after: true }); if (go(LATE) === home) read(at + " home, without them", state.dead.filter(w => w !== "rourke"), text());
      }
    }
    // What Remains, all twelve ways, living and dead.
    const lines = []; for (const press of ["sent", "spared", "self"]) for (const home_end of ["rule", "held", "apart", undefined]) for (const dead of [[], [who]]) { start(who, { press, press_who: who, press_how: "asked", home_end }, { after: true, dead });
      const line = homeRemainsLine(who); if (!dead.length) lines.push(line); if (!crewEpilogues().some(p => p.includes(line.trim()))) errors.push(who + ": What Remains does not know, " + press + " " + home_end); read(who + " remains", dead, line); }
    r.ends[who] = new Set(lines).size;
    // Nothing said when it never happened, and an order that costs too much isn't offered as if it could be paid.
    start(who); if (homeRemainsLine(who) || homeLateLine(who) || pressAfterLine() || homeLastOrderLine(closestLiving())) errors.push(who + ": remembers an hour that never was");
    for (const path of ["breath", "custody"]) { start(who, {}, { path }); Object.assign(state, { integrity: 3, cohesion: 2 }); go(HUB[path]); if (!scenes[press].choices.some(c => !c.effects || Object.values(c.effects).every(n => n > 0))) errors.push(who + ": every order costs"); }
    // The evening after: she goes to your bunk, and you go too, or you don't.
    for (const dead of ["lena", "tomas", "elias", "mira"].filter(w => w !== who)) for (const wide of [true, false]) {
      const gone = wide ? [dead] : [...others.filter(w => w !== dead).slice(1), dead], n = () => scenes.night_after.choices.length;
      start(who, { press: undefined }, { dead: gone }); state.crisisPath = null; state.scene = "act3_lethal_" + dead + "_end"; clear(); go("night_after"); if (state.scene !== "night_after") { errors.push(who + ": no evening after " + dead); continue; }
      const cs = scenes.night_after.choices, last = cs[cs.length - 1]; read(who + " after " + dead, gone.filter(w => w !== dead), text()); if (last.flag["night_" + dead] !== "home" || last.flag.waited !== "no") { errors.push(who + " after " + dead + ": can't go home"); continue; }
      if (cs.slice(0, -1).some(c => c.flag.waited !== who + "_" + dead)) errors.push(who + " after " + dead + ": she waited, and nobody wrote it down"); read(who + " going home", gone.filter(w => w !== dead), said(last)); r.ways++; if (!text().includes(NIGHT_HOME[who][dead].slice(0, 30))) errors.push(who + " after " + dead + ": not on the page"); }
    start(who, {}, { dead: ["elias"], broken: true }); state.crisisPath = null; go("night_after"); if (scenes.night_after.choices.some(c => c.flag.waited || c.flag.night_elias === "home")) errors.push(who + ": waits up for you after a broken promise");
  }
  return { errors: [...new Set(errors)].slice(0, 40), ...r };
})())`, 240_000));

assert.deepEqual(out.errors, []);
assert.equal(new Set(Object.values(out.asked)).size, 10, "each of the five asks in her own way, and goes in without asking in her own way");
for (const [who, n] of Object.entries(out.ends)) assert.equal(n, 12, `${who}: What Remains reads the same however it ended`);
console.log(`PASS sun-playerflow-under-pressure: five partners, ${out.texts} hours read and ${out.ways} answers land and resume, in place of the quarrel; the corridor, her last moment, the last order and What Remains know how it ended`);
