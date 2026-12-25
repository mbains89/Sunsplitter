// SUN-WHOSE-ORDER-01 (L-075) — who gave the order to seal Tube 3. Drives the real scripts through simulate.loadGame. Checks that:
//   1. the ship's reply comes once, after the late crisis: to Elias, when he has told the Commander about the ten seconds, or in
//      his place when he is dead; never before, never twice, never in an older save;
//   2. the account is the same in every telling, and Elias has nothing to say when he is dead;
//   3. every answer pays what it says, sends the run on, and survives Continue;
//   4. afterwards Elias doesn't want to go back and ask, at the supper or after the last order; before it, he does;
//   5. his two short answers at the hatch have no screen of their own, and are still told, with his name.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], value = v => typeof v === "function" ? v() : v;
  const clear = () => { document.getElementById("choices").children = []; };
  const start = ({ dead = [], flags = {}, old = false, crisis = "breath", stats = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, w === "elias" ? "held the line" : "test");
    if (!old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { crisisPath: crisis, integrity: 50, supplies: 40, cohesion: 60, scene: "act3_spine_next" }, stats); Object.assign(state.flags, { telling: "a", names_up: "done", farewell: "names", said_order: "asked" }, flags);
  };
  const show = id => { clear(); showScene(id); return state.scene; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : isAlive(l.who) ? l.text : "").join(" ");
  const r = { due: {}, rows: [], paid: [], ends: {}, errors: [], wants: {}, folded: {} };
  const at = (name, o, to = "faction_split") => { start(o); r.due[name] = show(to) === "reply_ready"; };
  at("asked", {}); at("holds", { flags: { said_order: "holds" } }); at("late", {}, "spine_late"); at("not told yet", { flags: { said_order: undefined } }); at("no crisis yet", { crisis: null });
  at("dead", { dead: ["elias"], flags: { said_order: undefined } }); at("twice", { flags: { order_by: "wait" } }); at("old", { old: true });
  const casts = [[], ["elias"], ALL.filter(w => w !== "elias"), ALL, ["lena", "mira", "elias"]];
  for (const dead of casts) for (const telling of ["a", "b", "c"]) for (const tug of [undefined, "berthed"]) { start({ dead, flags: { telling, tug } });
    r.rows.push({ dead, tug, telling, text: value(scenes.reply_ready.text), choices: value(scenes.reply_ready.choices).map(c => ({ text: c.text, said: said(c) })) }); }
  for (const dead of [[], ["elias"], ALL]) for (let n = 0; n < 3; n++) {
    start({ dead, stats: { supplies: 0, cohesion: 0, integrity: 1 } }); if (show("faction_split") !== "reply_ready") { r.errors.push("not due without " + dead); continue; }
    if (!document.getElementById("choices").children.filter(b => !b.disabled).length) r.errors.push("nothing to press");
    start({ dead }); show("faction_split"); saveGame(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame() || state.scene !== "reply_ready") r.errors.push("Continue lost the scene");
    const c = value(scenes.reply_ready.choices)[n], was = [state.integrity, state.cohesion]; clear(); makeChoice(c);
    r.paid.push([state.integrity - was[0] - ((c.effects || {}).integrity || 0), state.cohesion - was[1] - ((c.effects || {}).cohesion || 0), state.flags.order_by, state.scene, document.getElementById("choices").children.length]);
    const kept = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, kept); if (!resumeGame() || !state.flags.order_by) r.errors.push("the flag is lost on Continue");
  }
  for (const order_by of ["wait", "kane", "told"]) for (const dead of casts) { start({ dead, flags: { order_by } }); r.ends[[order_by, dead.length]] = replyEndingLine(); }
  for (const order_by of [undefined, "wait"]) { start({ dead: ALL.filter(w => w !== "elias"), flags: { order_by } }); r.wants[order_by || "before"] = [WHERE_TO.elias.says, ...["hold", "comfort", "transmission", "endure"].map(o => orderAnswer(o).length)]; }
  for (const [n, id] of ["aftermath_seal_order", "aftermath_seal_holds"].entries()) { start({ flags: { said_order: undefined, order_by: undefined } }); show("aftermath_seal"); if (state.scene !== "aftermath_seal") { r.errors.push("no hatch: " + state.scene); continue; }
    const c = value(scenes.aftermath_seal.choices).find(c => c.next === id); clear(); makeChoice(c); r.folded[id] = [state.scene, text()]; }
  return r;
})())`));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.due, { asked: true, holds: true, late: true, "not told yet": false, "no crisis yet": false, dead: true, twice: false, old: false });
for (const { dead, tug, telling, text, choices } of out.rows) {
  const at = `${telling} without ${dead}`, all = [text, ...choices.map(c => c.text + " " + c.said)].join("\n"), gone = dead.includes("elias");
  assert.doesNotMatch(all, /undefined|\[object|\bNaN\b/, at);
  for (const fact of [/THANK YOU FOR WAITING\. I DID\./, /I ASKED STATION COMMAND IF I COULD SHUT THE DOOR FOR A MOMENT\. NOBODY ANSWERED/, /I TOOK IT AS A YES/, /WHEN THE DOOR IS SHUT WE LEAVE/]) assert.match(text, fact, at);
  assert.ok(text.includes(tug ? "STILL 339 PEOPLE" : "STILL 341 PEOPLE"), at);
  assert.equal(/says Elias|Elias (is|reaches|types|says)/.test(all), !gone, `${at}: Elias`);
  assert.equal(choices.length, 3);
}
for (const [integrity, cohesion, flag, scene, buttons] of out.paid) { assert.deepEqual([integrity, cohesion], [0, 0]); assert.ok(flag && scene !== "reply_ready" && buttons > 0, `${flag} went to ${scene}`); }
for (const [key, line] of Object.entries(out.ends)) assert.ok(line && !/undefined/.test(line), key);
assert.match(out.wants.before[0], /I'd like to ask them about it/); assert.deepEqual(out.wants.before.slice(1), [1, 1, 1, 1]);
assert.match(out.wants.wait[0], /I've had my answer/); assert.deepEqual(out.wants.wait.slice(1), [0, 0, 0, 0]);
for (const [id, words] of [["aftermath_seal_order", /says Elias\..*Standing question/], ["aftermath_seal_holds", /The seal held,.*says Elias/]]) {
  assert.notEqual(out.folded[id][0], id, `${id} still has a screen`); assert.match(out.folded[id][1], words, id);
}
console.log(`Whose-order checks passed (${out.rows.length} screens, ${out.paid.length} answers).`);
