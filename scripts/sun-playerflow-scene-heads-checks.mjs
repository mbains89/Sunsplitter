// SUN-PLAIN-STORY-01: every scene that a run can stop on opens under a line that says where you are and what it's about.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const story = () => document.getElementById("story").innerHTML;
  const r = { heads: Object.keys(SCENE_HEADS).map(id => [id, SCENE_HEADS[id], sceneHead(id), id in scenes]), scenes: Object.keys(scenes) };
  scenes.__from = { text: "From.", choices: [] };
  scenes.__none = { text: "No head.", choices: [] };
  resetRunState(); showScene("__from");
  makeChoice({ text: "Go.", next: "intro_elias", reply: "The answer." });
  r.html = story();
  showScene("__none"); r.none = story();
  return r;
})())`));

for (const [id, line, head, known] of out.heads) {
  assert.ok(known, `${id} has a heading and is no scene`);
  assert.ok(head.title && head.title.length <= 60 && head.place.length <= 40, `${id}: too long for one line on a phone, or empty: ${line}`);
  assert.ok(!/undefined|\|/.test(head.title), `${id}: ${line}`);
}
// These only pass the player on, or are told at the top of the next screen.
const BARE = /^(act3_crisis_router|ending_check|before_.*|event_before|.*_back|rooms_on|observation_nightshift_leave|prom_r_.*|amara_page_reply|pair_shield_cold|records_changeorders_after|sela_past_amber_reply|sunlamp_late|vess_item_two_logged)$/;
const heads = new Set(out.heads.map(([id]) => id));
const missing = out.scenes.filter(id => !heads.has(id) && !BARE.test(id));
assert.deepEqual(missing, [], "a new scene needs a line in src/scene-heads.js");

const answer = out.html.indexOf("The answer."), head = out.html.indexOf('class="scene-head"'), body = out.html.lastIndexOf("<p>");
assert.ok(answer >= 0 && answer < head && head < body, "the heading stands between the last answer and the new scene");
assert.ok(!out.none.includes("scene-head"), "no line, no heading");
console.log(`PASS sun-playerflow-scene-heads: ${heads.size} scenes say where you are and what it's about`);
