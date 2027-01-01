// SUN-WHOLE-RUN-SLIPS-01 — what 72 whole runs in a row (24 players, three runs each) and 300 saves from the live version turned up. Checks that:
//   1. the name over a line is the one who says it, where the paragraph has somebody else's name in it as an owner ("Amara's hair goes everywhere");
//   2. a line that quotes somebody inside it ends on a full stop, not on a comma, when its "says Mira" has gone into the name;
//   3. Lena's alarm says what came before it when the pump with one line was the screen before, in every telling, and nothing when it wasn't;
//   4. Elias says that Lena already knows about Mira, when the two of them are together and she's alive, and not otherwise;
//   5. each of the Commander's four pasts has a heading of its own on its event;
//   6. robbing Elias with one other person says "both", and the board with somebody dead has no happy Elias;
//   7. a cut screen never keeps an answer without what it answers.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const r = { who: {}, ends: {}, clock: [], lamp: [], heads: {}, rob: {}, drill: {}, crowd: "" }, value = v => typeof v === "function" ? v() : v;
  const start = ({ dead = [], flags = {} } = {}) => { localStorage.clear(); resetRunState(); drawEventOrder(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); delete state.dying.lena; Object.assign(state.flags, flags); };

  // 1
  const speaks = (key, paragraph, before) => { start(); const line = spokenLine(paragraph, before, null); r.who[key] = line && line.who; };
  speaks("owner", "Amara's hair goes everywhere at once. \\"Oh, that's grand,\\" she says, from somewhere inside it.", "Mira lets go of the rail.");
  speaks("same", "Mira's finger is on the switch. \\"I do that,\\" she says.", "Mira stands by the microphone.");
  speaks("above", "\\"I do that,\\" she says.", "Mira stands by the microphone.");
  for (const [id, who] of [["cold_night", "sela"], ["mirror_lights", "amara"], ["drift_loose", "amara"], ["trouble_mike", "mira"]]) for (const [round, telling] of [["1", "b"], ["2", "a"], ["3", "b"]]) {
    start({ flags: { round, telling } }); let before = ""; const found = [];
    for (const p of String(value(scenes[id].text)).split("\\n\\n")) { if (/I do not need the middle|Would you look at that|Oh, that's grand|I do that,/.test(p)) { const line = spokenLine(p, before, sceneHost(id)); found.push(line ? line.who : "nobody"); } before += "\\n\\n" + p; }
    if (found.length) r.who[id + " " + round] = found.join() === who ? "right" : found.join(); }

  // 2
  for (const [key, words] of Object.entries({ inner: "\\"It says 'granted,'\\" says Mira.", plain: "\\"It's granted,\\" says Mira.", goesOn: "\\"He said 'see you tomorrow,' and went,\\" says Mira." })) { start(); r.ends[key] = spokenLine(words).parts[0].text; }

  // 3
  for (const [round, telling] of [["1", "b"], ["2", "a"], ["3", "b"]]) for (const pump of [undefined, "kept", "broken"]) for (const no of [false, true]) {
    start({ dead: pump === "broken" ? ["jiro"] : [], flags: { round, telling, ...(pump ? { prom_line_other: "jiro" } : {}) } }); if (pump) state.promises.lena = pump;
    const keep = lenaSaysNo; lenaSaysNo = () => no; const first = String(value(scenes.act3_lethal_lena_clock.text)).split("\\n\\n")[0]; lenaSaysNo = keep;
    r.clock.push([round, pump || "none", no, /kept Lena going for a week/.test(first) ? "broken" : /two days after the pump stopped/.test(first) ? "kept" : "none"]); }

  // 4
  for (const lamp of [undefined, "asked", "left"]) for (const dead of [["mira"], ["mira", "lena"]]) { start({ dead, flags: lamp ? { lamp } : {} }); const called = miraDiedByCommanderCall; miraDiedByCommanderCall = () => true; r.lamp.push([lamp || "", dead.length, /Lena knows that/.test(value(scenes.pair_shield_cold.text))]); miraDiedByCommanderCall = called; }

  // 5
  for (const key of BEFORE_KEYS) { start(); setBefore(key); r.heads[key] = sceneHead("event_before"); }

  // 6
  for (const dead of [["tomas"], []]) { start({ dead, flags: { rob: "glue" } }); r.rob[dead.length ? "two" : "three"] = (value(scenes.rob_night.text).match(/\\b(both|all) (?:trying|get)/g) || []).join(); }
  for (const dead of [[], ["mira"]]) { start({ dead }); r.drill[dead.length] = /never looked happier/.test(value(scenes.wire_after.text)); }

  // 7
  start(); r.crowd = SPARE_PARAGRAPHS.lander_crowd[1].slice(0, 2).join(" / ");
  return r;
})())`));

const { who, ends, clock, lamp, heads, rob, drill, crowd } = out;
assert.equal(who.owner, null, "nobody's name over a line that somebody else in the paragraph may have said");
assert.deepEqual([who.same, who.above], ["mira", "mira"], "her own name as an owner, or no name, still finds her above");
const named = Object.entries(who).filter(([key]) => /\d$/.test(key));  // "nobody": the line is shown as it was written, with "says Sela" in it
assert.ok(named.length >= 4, `the four scenes still have the lines: ${JSON.stringify(who)}`);
for (const [key, said] of named) assert.ok(/^(?:right|nobody)$/.test(said), `${key}: ${said} has somebody else's line`);
assert.deepEqual(ends, { inner: "It says 'granted.'", plain: "It's granted.", goesOn: "He said 'see you tomorrow,' and went." }, "how a line ends when its tag has gone");
for (const [round, pump, no, said] of clock) assert.equal(said, pump, `Lena's alarm, run ${round}, pump ${pump}${no ? ", she says no" : ""}`);
assert.deepEqual(lamp, [["", 1, false], ["", 2, false], ["asked", 1, false], ["asked", 2, false], ["left", 1, true], ["left", 2, false]], "Elias on what Lena knows");
assert.equal(new Set(Object.values(heads).map(h => h.title)).size, 4, "each past has its own heading");
for (const [key, h] of Object.entries(heads)) assert.ok(h.title.length <= 60 && h.place.length <= 40 && /^[A-Z][^?]{1,58}\?$/.test(h.ask), `${key}: ${JSON.stringify(h)}`);
assert.deepEqual(rob, { two: "both trying,both get", three: "all trying,all get" }, "how many of you there are behind the pipe");
assert.deepEqual(drill, { 0: true, 1: false }, "nobody has never been happier the week after a death");
assert.equal(crowd, "so he writes STILL UP / I'm not putting it down there", "the answer goes before what it answers");
console.log(`PASS sun-playerflow-whole-run-slips: ${named.length} lines by the right person, ${clock.length} openings of Lena's alarm, four pasts with a heading each`);
