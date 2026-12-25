// SUN-BOTH-RIGHT-01 — two people ask for opposite things, and being kind to one takes it off the other. Drives the real
// scripts through simulate.loadGame. Checks that:
//   1. it is due once, after the late crisis, in a warm crew of four or more, and only for a pair that is alive and not with the
//      Commander; the two tellings start from different pairs when both are there;
//   2. every answer can be pressed with next to nothing in the stores, costs cohesion, and none is free for both of them;
//   3. only the two of them speak, in both tellings, and the scene leaves for where the run was going;
//   4. a save keeps the answer, and the ending remembers it, or says nothing when one of the two has died since.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], value = v => typeof v === "function" ? v() : v;
  const start = ({ dead = [], love = [], flags = {}, crisis = "breath", stats = {} } = {}) => {
    resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); for (const w of love) state.romance[w] = true;
    Object.assign(state, { past_known: true, crisisPath: crisis, integrity: 50, supplies: 40, cohesion: 80 }, stats);
    Object.assign(state.flags, { telling: "a", junctionChoice: "none", spine_late: "done", vault_sacrifice: "split", vess_bunk: "granted", position_certain: true, [EVENT_GROUPS.act1.left]: "none" }, flags);
  };
  const due = o => { start(o); return LIVES_BEATS.both_right.due("faction_split") ? bothPair() : ""; };
  const r = { due: {}, rows: [], ends: [], errors: [] };
  Object.assign(r.due, { a: due(), b: due({ flags: { telling: "b" } }), c: due({ flags: { round: "3" } }), noDate: due({ flags: { telling: "b", position_certain: undefined } }), noBunk: due({ flags: { vess_bunk: undefined } }), vessLoved: due({ love: ["vess"] }), eliasDead: due({ dead: ["elias"] }), bothLoved: due({ love: ["vess", "lena"] }), allLoved: due({ love: ["vess", "lena", "amara"] }),
    noDinner: due({ flags: { telling: "b" }, stats: { supplies: 2 } }), cold: due({ stats: { cohesion: 30 } }), early: due({ crisis: null }), done: due({ flags: { both: "sit_let" } }), few: due({ dead: ["mira", "amara", "jiro", "sela", "tomas"] }) });
  start(); r.early = LIVES_BEATS.both_right.due("offshift_open");
  for (const [flags, dead] of [[{}, []], [{ telling: "b" }, []], [{ round: "3" }, []], [{ telling: "b" }, ["jiro"]], [{ telling: "b" }, ["jiro", "lena"]], [{}, ["elias", "tomas"]], [{}, ["elias"]], [{ lamp: "left" }, ["vess"]], [{}, ["mira", "amara", "sela", "jiro"]]]) for (const n of [0, 1, 2]) {
    start({ flags, dead, stats: { supplies: 8, integrity: 1 } }); const pair = bothPair(), who = BOTH_PAIRS[pair].who, text = value(scenes.both_right.text), c = value(scenes.both_right.choices)[n];
    r.rows.push({ pair, who, flags, dead, text, button: c.text, next: c.next, open: meetsRequirements(c.requires) && canAffordEffects(c.effects), cohesion: c.effects.cohesion, affinity: c.affinity, both: c.flag.both,
      lines: [].concat(c.reply).map(l => typeof l === "string" ? { text: l } : l) });
    Object.assign(state.flags, c.flag); state.scene = "faction_split"; const saved = JSON.parse(JSON.stringify(snapshotState())); resetRunState();
    if (!applySnapshot(saved) || state.flags.both !== c.flag.both) r.errors.push("a save lost " + c.flag.both);
    const line = bothEndingLine(); r.door = r.door || {}; r.door[c.flag.both] = [daysLeftText("offshift_open", "a\\n\\nb"), daysLeftText("faction_split", "a\\n\\nb"), daysLeftText("final_choice", "a\\n\\nb"), daysLeftEndingLine("Still Burning")]; kill(who[0], "test"); r.ends.push([c.flag.both, line, bothEndingLine()]);
  }
  start({ dead: ["vess", "tomas", "jiro"] }); r.gone = scenes.both_right.onEnter();
  return r;
})())`));

assert.deepEqual(out.due, { a: "door", b: "count", c: "sit", noDate: "sit", noBunk: "sit", vessLoved: "sit", eliasDead: "sit", bothLoved: "count", allLoved: "", noDinner: "sit", cold: "", early: "", done: "", few: "" });
assert.equal(out.early, false); assert.equal(out.gone, "lives_back"); assert.deepEqual(out.errors, []);
for (const [key, [open, split, last, end]] of Object.entries(out.door)) {
  const moved = ["count_off", "count_in"].includes(key);
  assert.equal(/galley door/.test(open), !key.startsWith("count"), key); assert.match(split, /\b16\b/, key); assert.match(last, /\b5\b[^]*drive/, key);
  assert.equal(/on the galley door/.test(split + last + end), !moved, `${key}: the number isn't where it was put`);
}
const NAMES = ["Lena", "Elias", "Mira", "Tomas", "Amara", "Jiro", "Sela", "Vess"], first = who => NAMES.find(n => n.toLowerCase() === who);
for (const row of out.rows) {
  const at = `${row.both} ${JSON.stringify(row.flags)}`, all = [row.text, row.button, ...row.lines.map(l => l.text)].join("\n");
  assert.ok(row.open && row.next === "lives_back" && row.cohesion < 0, at);
  assert.ok(row.who.some(who => row.affinity[who] < 0), `${at}: nobody minds`);
  assert.doesNotMatch(all, /undefined|null|\[object|\bNaN\b/, at);
  for (const name of NAMES) if (!(name === "Elias" && row.pair === "sit") && !row.who.map(first).includes(name)) assert.ok(!all.includes(name), `${at}: ${name} is in it`);
  for (const l of row.lines) if (l.who) assert.ok(row.who.includes(l.who), at);
}
assert.equal(new Set(out.rows.map(r => r.text)).size, 7, "three pairs in two tellings, and Lena with Elias");
assert.equal(new Set(out.ends.map(([key]) => key)).size, 9);
for (const [key, line, after] of out.ends) { assert.ok(line, key); assert.equal(after, "", `${key}: one of them is dead`); }
console.log(`Both-right checks passed (${out.rows.length} answers, 9 endings).`);
