// SUN-CRISIS-PEOPLE-01 — the air and vault-heat crises are met by the people standing in them.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each voice added to the crises, and to three one-button scenes, shows while its owner is alive
//      and is gone once they are dead, and no dead crew member's name is left on the crisis screens;
//   2. the screens that had a single button and gained a second still send both to the same next scene,
//      and the added choice writes nothing;
//   3. the last line of each crisis fits what was paid.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = path => { resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true; kill("rourke", "test"); state.crisisPath = path; };
  const read = id => { const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text; };
  const list = id => { const s = scenes[id]; return (typeof s.choices === "function" ? s.choices() : s.choices) || []; };
  // The game drops a reply line whose speaker is gone, so this does too.
  const said = r => (r || []).filter(x => !x.who || isAlive(x.who)).map(x => typeof x === "string" ? x : x.text).join(" ");
  const VOICES = [
    ["breath_hub", "mira", "in chalk"], ["breath_hub", "lena", "stop writing 'tired.'"],
    ["breath_racks", "sela", "reads out the ones"], ["breath_trunks", "elias", "My hands won't close"],
    ["breath_blacksleep", "jiro", "fix when I wake"],
    ["custody_onset", "mira", "climbing one a shift"], ["custody_hub", "amara", "say it to our faces"],
    ["custody_hub", "mira", "I wrote the limit"], ["custody_hub", "sela", "I am not making an offer"],
    ["custody_possession", "lena", "palms up"], ["custody_thaw", "sela", "mops up the water"]
  ];
  const r = { voices: [], names: [], pairs: [], last: {} };
  for (const [id, who, line] of VOICES) {
    const path = id.split("_")[0];
    start(path); const alive = read(id).includes(line);
    start(path); kill(who, "test"); r.voices.push([id, who, alive, read(id).includes(line)]);
  }
  // Scenes that only open with a living host are left out for that host.
  const HOST = { breath_garden: ["amara"], breath_blacksleep: ["lena"], custody_severed: ["mira"], custody_shared: ["sela"], breath_after: [], custody_after: [] };
  for (const id of ["breath_hub", "breath_racks", "breath_trunks", "breath_garden", "breath_blacksleep", "breath_after", "custody_hub", "custody_possession", "custody_thaw", "custody_severed", "custody_after"])
    for (const who of WHO) {
      if ((HOST[id] || []).includes(who)) continue;
      start(id.split("_")[0]); kill(who, "test");
      const name = crew[who].first || who[0].toUpperCase() + who.slice(1);
      const all = read(id) + " " + list(id).map(c => said(c.reply)).join(" ");
      if (new RegExp("\\\\b" + name + "\\\\b").test(all)) r.names.push(id + ":" + who);
    }
  for (const id of ["breath_racks", "breath_garden", "breath_blacksleep", "custody_thaw", "custody_severed", "act3_reckoning_pattern", "act3_reckoning_briefing", "act2_tether_lie"]) {
    start("breath"); const c = list(id).filter(x => x.next !== "amara_rows"); // her scene (SUN-ONE-STORY-01) is a third answer, not a second
    r.pairs.push([id, c.length, new Set(c.map(x => x.next)).size, c.some(x => x.effects || x.onChoose || x.requires), c.filter(x => x.reply).length]);
  }
  for (const [id, key, answers] of [["breath_after", "breath_answer", ["racks", "trunks", "garden", "blacksleep"]], ["custody_after", "custody_answer", ["possession", "thawed", "severed", "shared"]]])
    for (const a of answers) { start(id.split("_")[0]); state.flags[key] = a; r.last[a] = read(id).trim().split("\\n").pop(); }
  return r;
})())`));

for (const [id, who, alive, dead] of out.voices) {
  assert.equal(alive, true, `${id}: ${who} alive does not speak`);
  assert.equal(dead, false, `${id}: ${who} is dead and still there`);
}
assert.deepEqual(out.names, [], "a dead crew member is named on a crisis screen");
for (const [id, n, nexts, writes, replies] of out.pairs) {
  assert.equal(n, 2, `${id}: expected two choices`);
  assert.equal(nexts, 1, `${id}: the choices should lead to the same scene`);
  assert.equal(writes, false, `${id}: an added choice costs or writes something`);
  assert.ok(replies >= 1, `${id}: no choice answers back`);
}
const last = out.last;
assert.match(last.trunks, /stops halfway up a ladder/);
for (const a of ["racks", "garden", "blacksleep"]) assert.match(last[a], /runs up a ladder/, a);
assert.match(last.possession, /Nobody puts a hand on it/);
for (const a of ["thawed", "severed", "shared"]) assert.match(last[a], /clean patch in the frost/, a);
console.log(`PASS sun-playerflow-crisis-people: ${out.voices.length} voices follow the living, ${out.pairs.length} one-button scenes have a second answer that writes nothing, and each crisis closes on what was paid`);
