// SUN-FIRST-WORDS-01 — the player's first words to Tomas, Jiro and Vess as each comes aboard.
// Drives the real scripts through simulate.loadGame. Checks that every arrival:
//   1. offers more than one free way to meet the person, and keeps its old plain exit last;
//   2. answers on the next screen, and writes nothing but that person's affinity;
//   3. leaves out Tomas's walk down the corridor when he did not come to the blister.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const ARRIVALS = [
  { id: "act2_tether_dock", next: "act2_tether_manifest", flags: { tether_rushed: true }, recovered: [], texts: ["wrong order", "to have counted it", ""], who: ["tomas", "tomas", ""], exit: "Get him to medbay." },
  { id: "act2_tether_dock", next: "act2_tether_manifest", flags: {}, recovered: [], texts: ["wrong order", "corrects it by three", ""], who: ["tomas", "tomas", ""], exit: "Get him to medbay." },
  { id: "act3_reckoning_cut", next: "act3_reckoning_briefing", flags: {}, recovered: ["tomas"], texts: ["Day eleven", "civil by the briefing", ""], who: ["jiro", "tomas", ""], exit: "Briefing. One hour." },
  { id: "act3_reckoning_cut", next: "act3_reckoning_briefing", flags: { tomas_scapegoated: true }, recovered: ["tomas"], texts: ["Day eleven", ""], who: ["jiro", ""], exit: "Briefing. One hour." },
  { id: "vess_boarding", next: "vess_offer", flags: {}, recovered: ["tomas", "jiro"], texts: ["Received", "This one will do", ""], who: ["vess", "vess", ""], exit: "Get her through the collar. Then talk." }
];

for (const a of ARRIVALS) {
  const rows = JSON.parse(rt.evaluate(`JSON.stringify((${a => {
    const rows = [];
    for (let i = 0; ; i++) {
      localStorage.clear(); resetRunState();
      for (const who of a.recovered) state.recovered[who] = true;
      Object.assign(state.flags, a.flags);
      const buttons = document.getElementById("choices"); buttons.children = [];
      showScene(a.id);
      const list = scenes[a.id].choices.filter(c => c.next !== "dawn_hatch"); // SUN-DAWNBREAK-01: going aboard her ship has its own check
      if (i >= list.length) return rows;
      const enabled = buttons.children.filter(b => !b.disabled).length - (scenes[a.id].choices.length - list.length), before = JSON.parse(JSON.stringify(state));
      buttons.children = []; makeChoice(list[i]);
      const changed = Object.keys(state).filter(k => !["scene", "affinity"].includes(k) && JSON.stringify(state[k]) !== JSON.stringify(before[k]));
      rows.push({ count: list.length, enabled, text: list[i].text, scene: state.scene, story: document.getElementById("story").innerHTML, changed,
        warmer: Object.keys(state.affinity).filter(k => state.affinity[k] > before.affinity[k]) });
    }
  }})(${JSON.stringify(a)}))`, 60_000));
  const at = `${a.id} ${JSON.stringify(a.flags)}`;
  assert.equal(rows.length, a.texts.length, `${at}: ways to meet`);
  assert.equal(rows.at(-1).text, a.exit, `${at}: the plain exit stays last`);
  rows.forEach((r, i) => {
    assert.equal(r.enabled, r.count, `${at}: a locked choice`);
    assert.equal(r.scene, a.next, `${at}: "${r.text}"`);
    assert.ok(r.story.includes(a.texts[i]), `${at}: "${r.text}" is not answered`);
    assert.deepEqual(r.warmer, a.who[i] ? [a.who[i]] : [], `${at}: "${r.text}" affinity`);
    // The next screen's own entry may record what it always did (Lena's clock at the briefing).
    assert.deepEqual(r.changed.filter(k => !rows.at(-1).changed.includes(k)), [], `${at}: "${r.text}" writes`);
  });
}
console.log(`PASS sun-playerflow-first-words (${ARRIVALS.length} arrivals, every way to meet answered)`);
