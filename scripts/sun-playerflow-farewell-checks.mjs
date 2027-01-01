// SUN-FAREWELL-01 — the dead are let go, once, late in the run. Drives the real scripts through simulate.loadGame. Checks that:
//   1. it plays when somebody besides Rourke lies in the cold section, once, and not in an older save, nor after the sheet
//      on the galley wall has said goodbye to one of them;
//   2. whoever was left behind outside isn't there, and whoever is still in the lower ring is said to be there;
//   3. nobody dead speaks or acts, whoever is missing, and the text counts who is left;
//   4. every answer pays what it says, sends the run on, and survives Continue;
//   5. the ending remembers it: an order that lights the drive leaves them behind.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], value = v => typeof v === "function" ? v() : v;
  const clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = {}, adrift = [], flags = {}, old = false, stats = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!adrift.includes(w)) state.recovered[w] = true;
    for (const [w, cause] of Object.entries(dead)) kill(w, cause);
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { crisisPath: "breath", integrity: 50, supplies: 40, cohesion: 60, scene: "act3_spine_next" }, stats); Object.assign(state.flags, { telling: "a", names_up: "done", order_by: "wait", both: "sit_let" }, flags);
  };
  const show = id => { clear(); showScene(id); return state.scene; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : isAlive(l.who) ? l.text : "DEAD " + l.who).join(" ");
  const r = { due: {}, rows: [], paid: [], ends: {}, errors: [] };
  const VENT = { amara: "vented with the lower ring", sela: "vented at twenty" };
  const at = (name, o, to = "faction_split") => { start(o); r.due[name] = show(to) === "farewell"; };
  at("one", { dead: { elias: "held the line" } }); at("offshift", { dead: { mira: "finished the repair" } }, "offshift_open"); at("nobody", {}); at("old", { dead: { elias: "held the line" }, old: true });
  at("twice", { dead: { elias: "held the line" }, flags: { farewell: "names" } }); at("sheet", { dead: { elias: "held the line" }, flags: { ifme: "wrote", ifme_end: "done" } });
  at("ring shut", { dead: VENT, flags: { crisis: "vent", ring: "named" } }); at("ring carried", { dead: VENT, flags: { crisis: "vent", ring: "carried" } });
  for (const w of ["tomas", "jiro", "vess"]) { at("left " + w, { dead: { [w]: LEFT_CAUSE[w] }, adrift: [w] }); }
  const causes = { lena: "kept working until the clock ran out", elias: "held the line", mira: "finished the repair", tomas: "went back for the living and did not return", amara: "vented breathing in the service pocket", jiro: "lost the shared medical line to Lena", sela: "test", vess: "test" };
  const pick = list => Object.fromEntries(list.map(w => [w, causes[w]]));
  const casts = [...ALL.map(w => pick([w])), pick(["elias", "lena"]), pick(["mira", "jiro", "lena"]), ...ALL.map(w => pick(ALL.filter(one => one !== w))), pick(ALL), { ...VENT, lena: "test" }];
  for (const dead of casts) for (const telling of ["a", "b", "c"]) for (const drift of [undefined, "aim"]) {
    start({ dead, flags: { telling, drift, ...(dead.sela === VENT.sela ? { crisis: "vent", ring: "named" } : {}) } }); if (show("faction_split") !== "farewell") { r.errors.push("not due for " + Object.keys(dead)); continue; }
    r.rows.push({ dead: Object.keys(dead), telling, text: value(scenes.farewell.text), choices: value(scenes.farewell.choices).map(c => ({ text: c.text, said: said(c) })) });
  }
  for (const dead of [casts[1], pick(ALL)]) for (let n = 0; n < 3; n++) {
    start({ dead }); show("faction_split"); saveGame(); const raw = localStorage.getItem(SAVE_KEY), seen = text(); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame() || state.scene !== "farewell") r.errors.push("Continue lost the scene");
    const c = value(scenes.farewell.choices)[n], was = [state.supplies, state.cohesion]; clear(); makeChoice(c);
    r.paid.push([state.supplies - was[0] - (c.effects.supplies || 0), state.cohesion - was[1] - (c.effects.cohesion || 0), state.flags.farewell, state.scene, !LIVES_BEATS[state.scene] && state.flags.lives_next || "" /* the next moment has a bookmark of its own */, document.getElementById("choices").children.length]);
    const kept = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, kept); if (!resumeGame() || !state.flags.farewell) r.errors.push("the flag is lost on Continue");
  }
  start({ dead: casts[1], stats: { supplies: 0, cohesion: 0 } }); show("faction_split"); r.poor = document.getElementById("choices").children.filter(b => !b.disabled).length;
  for (const farewell of ["names", "lamps", "kept"]) for (const final of ["hold", "comfort", "transmission", "endure", "turn"]) for (const dead of [casts[1], pick(ALL)]) { start({ dead, flags: { farewell, final } }); r.ends[[farewell, final, Object.keys(dead).length]] = farewellEndingLine(); }
  start({ dead: casts[1] }); r.none = farewellEndingLine();
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.due, { one: true, offshift: true, nobody: false, old: false, twice: false, sheet: false, "ring shut": false, "ring carried": true, "left tomas": false, "left jiro": false, "left vess": false });
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const { dead, text, choices, telling } of out.rows) {
  const at = `${telling} without ${dead}`, all = [text, ...choices.map(c => c.text + " " + c.said)].join("\n");
  assert.doesNotMatch(all, /undefined|\[object|DEAD|\bNaN\b/, at);
  for (const w of dead) {
    assert.ok(text.includes(NAMES[w]), `${at}: ${w} isn't mentioned`);
    assert.doesNotMatch(all, new RegExp(`(says|asks) ${NAMES[w]}|^${NAMES[w]}: |${NAMES[w]} (says|asks|counts|worked)`, "m"), `${at}: ${w} is dead and speaks`);
  }
  const left = 8 - dead.length;
  assert.equal(/you've all come down|Nobody has owned up/.test(text), left > 1, `${at}: the crowd`);
  assert.equal(/There was nobody to take the other end/.test(text), left === 0, `${at}: alone`);
  assert.equal(/Everybody has gone round|somebody else in it/.test(all), left > 1, `${at}: the crowd in the answers`);
  assert.equal(/The lower ring is still shut/.test(text), dead.includes("sela") && dead.includes("amara") && dead.includes("lena") && dead.length === 3, `${at}: the ring`);
  assert.equal(choices.length, 3);
}
for (const [supplies, cohesion, flag, scene, bookmark, buttons] of out.paid) {
  assert.deepEqual([supplies, cohesion, bookmark], [0, 0, ""]); assert.ok(flag && scene !== "farewell" && buttons > 0, `${flag} went to ${scene}`);
}
assert.ok(out.poor >= 1, "nothing can be pressed with empty stores");
assert.equal(out.none, "");
for (const [key, line] of Object.entries(out.ends)) {
  const [farewell, final] = key.split(",");
  assert.ok(line, key);
  assert.equal(/When you lit the drive/.test(line), farewell !== "kept" && ["hold", "turn"].includes(final), key);
}
console.log(`Farewell checks passed (${out.rows.length} screens, ${out.paid.length} answers).`);
