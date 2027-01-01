#!/usr/bin/env node
// SUN-CRISIS-AFTER-01: the late crisis is remembered before the last order (PAID, src/scenes-101.js).
//   A. every way through it has somebody to say so, short, in their own voice, and it says what you did;
//   B. at the supper, in every telling: it's said once, by somebody living, who sits where they say that they sit; and the question stays last;
//   C. taking a side: they answer in place of one of the usual answers, and their trust follows; nobody else's order is changed;
//   D. a last hour has its one more answer in that run only, and it leads on; E. the supper for one, or for none;
//   F. the pump and the list come back, and none of it writes a flag of its own.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = [], say = (ok, what) => { if (!ok) bad.push(what); };
  const start = (path, answer, flags = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 70, cohesion: 60, supplies: 60, embryos: 70, crisisPath: path || "breath" });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state.flags, { orders: "big", act1_left: "none", crisis: "cut", junctionChoice: "none" }, path ? { [path + "_answer"]: answer } : {}, flags); state.scene = "faction_split"; };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, words = t => t.split(/\\s+/).length;
  const leave = (...who) => LIVING_CREW_KEYS.filter(k => !who.includes(k)).forEach(k => kill(k, "test"));
  const answers = { breath: ["racks", "trunks", "garden", "blacksleep", "alone", "oneroom", "bled", "bath", ...BEFORE_KEYS.map(k => BEFORE[k].breath.answer)], custody: ["severed", "possession", "thawed", "shared", "alone", "steam", "shares", "bath", ...BEFORE_KEYS.map(k => BEFORE[k].custody.answer)] };
  for (const path in answers) for (const answer of answers[path]) { const rows = PAID[path][answer], at = path + "/" + answer;
    say(rows && rows.length, "A: nobody for " + at); if (!rows) continue;
    for (const one of rows) for (const line of [one.say, one.room && one.room[1], one.vault && one.vault[1]].filter(Boolean)) { say(words(line) <= 42, "A: " + at + " " + one.who + ", " + words(line) + " words");
      say(!/\\u2014/.test(line), "A: dash " + at); if (one.who === "sela") say(!/[a-z]'(t|s|m|d|ll|re|ve)\\b/i.test(line), "A: Sela shortens a word: " + line);
      if (line === one.say) say(/\\b(you|commander|asked to)\\b/i.test(line), "A: doesn't say what you did: " + line); }
    const dead = [];
    for (const one of rows) { for (const t of ["a", "b", "third"]) { start(path, answer); dead.forEach(k => kill(k, "test")); state.flags.telling = t === "a" ? "a" : "b"; if (t === "third") state.flags.round = "3";
        const told = text("faction_split"), line = crew[one.who].first + ": " + one.say, rest = told.split("\\n\\n");
        say(told.split(one.say).length === 2 && rest.includes(line), "B: " + at + " " + one.who + " " + t); say(/\\?$/.test(rest.at(-1)), "B: the question isn't last: " + at);
        if (one.side) { say(rest.filter(p => p.startsWith(crew[one.who].first + ":")).length === 1, "B: twice: " + at); say(supperSide(one.side).includes(one.who) && !supperSide(one.side === "living" ? "future" : "living").includes(one.who), "B: sits elsewhere: " + at); }
        else say(rest.at(-1) === line, "B: Mira asks it");
        state.flags.round = ""; delete state.flags.round;
        for (const side of ["room", "vault"]) { const c = scenes.faction_split.choices.find(c => c.flag.side === side); if (!one[side]) { say(!c.trust, "C: " + at); continue; }
          say(JSON.stringify(c.reply).includes(JSON.stringify(one[side][1]).slice(1, -1)) && c.reply.filter(r => r.who === one.who).length === 1 && ((c.trust || {})[one.who] || 0) === one[side][0], "C: " + at + " " + side);
          say(c.reply.length <= 3, "C: longer"); } }
      dead.push(one.who); }
    // E.
    for (const who of LIVING_CREW_KEYS) { start(path, answer); leave(who); const t = crisisLastTable(); say(!LIVING_CREW_KEYS.some(k => k !== who && new RegExp(crew[k].first + " (?:says|has|puts)|says " + crew[k].first).test(t)), "E: the dead: " + t); say(!/\\b(?:everybody|somebody else)\\b/i.test(t), "E: " + t); say(text("faction_split").includes(t.trim()), "E: not told"); }
    if (["trunks", "racks", "garden", "possession", "severed", "thawed", "shared", "alone", "steam"].includes(answer)) { leave(); say(crisisLastTable(), "E: nothing for none: " + at); } }
  start("breath", "trunks"); say(!supperSide("future").includes("elias") && !OTHER_ORDERS.faction_split[3].when(), "B: Elias has to speak for the kettle that he's at"); say(Object.keys(state.flags).join() === "breath_answer,junctionChoice" || !Object.keys(state.flags).some(k => /paid/.test(k)), "F: a flag");
  start("", ""); say(!crisisPaid() && supperSide("future").join() === "elias,jiro" && scenes.faction_split.choices.every(c => !c.trust || !c.flag.side), "B: an older save plays as before");
  // D.
  for (const [who, path, answer] of [["mira", "custody", "severed"], ["lena", "breath", "blacksleep"], ["tomas", "breath", "trunks"], ["tomas", "custody", "possession"], ["elias", "breath", "trunks"], ["amara", "breath", "garden"], ["sela", "breath", "racks"]]) {
    const count = (p, a) => { start(p, a, { said_work: "pulled" }); state.promises.tomas = "broken"; state.flags.junctionChoice = who; const list = scenes["offshift_" + who].choices; say(list.every(c => scenes[c.next]), "D: no way on: " + who); return list.length; };
    say(count(path, answer) === count(path, "bath") + 1, "D: " + who + " " + answer); }
  // F.
  for (const [late, list] of [[["jiro"], "torn"], [["vess"], "left"], [["tomas"], "torn"], [[], "left"]]) { start("breath", "racks", { breath_list: list }); for (const k of ["tomas", "jiro", "vess"]) if (!late.includes(k)) kill(k, "test");
    const line = smallLine("sheet"); say(line && line.text.includes(crew[late[0] || "elias"].first) && /list/.test(line.text) && !smallGiven("pump"), "F: the list: " + late); }
  start("breath", "racks"); say(/on the vault, where you put it/.test(smallLine("pump").text), "F: on the vault"); start("custody", "shared"); say(/on the air, where you put it/.test(smallLine("pump").text), "F: on the air"); state.flags.others = "hands"; say(!smallGiven("pump"), "F: it was a vote");
  return bad; })())`, 300_000));
assert.deepEqual(out, []);
console.log("SUN-CRISIS-AFTER-01: every way through the crisis is remembered at the supper, at the vote and in a last hour.");
