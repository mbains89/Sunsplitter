#!/usr/bin/env node
// SUN-OLD-SAVES-01 — saves that players can really have still open, and can still be played to an ending.
// scripts/fixtures/old-saves.json.gz holds 12 saves from each version that has been on the live site (one old one, and
// every update since .29), made by that version itself in the middle of whole runs, each on another scene. For each one:
//   A. Continue opens it on its own scene, or on the exit that a retired scene has, with the same people dead and the same numbers;
//   B. there is a way on, and random choices lead from there to an ending without an error, a lost scene or a dead end.
// And eight new runs of this version, left at every screen: Continue gives the same screen, the same buttons and the same run.
// On every screen of all of them the words are looked through for what a slip in a line leaves behind ("undefined", "[object").
// Before an update goes live, keep twelve of its own:  node scripts/sun-playerflow-old-saves-checks.mjs --keep <name>
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const FILE = join(ROOT, "scripts/fixtures/old-saves.json.gz");
const kept = JSON.parse(gunzipSync(readFileSync(FILE)));
const PER_VERSION = 12;

function game() {
  const rt = loadGame(ROOT), ev = source => rt.evaluate(source, 30_000), choices = ev(`document.getElementById("choices")`);
  ev(`window.confirm = () => true; var rollSeeded = seed => { Math.random = seededRandom(seed); }`);
  return { rt, ev, choices };
}
const { rt, ev, choices } = game();
const open = () => choices.children.filter(button => !button.disabled);
function press(button) { rt.context.__pressed = button; ev("revealSettledAt = 0; __pressed.onclick({ detail: 0 })"); }
const errors = () => rt.logs.filter(line => line.level === "error").length;
const problems = [];
const SLIP = /\bundefined\b|\bNaN\b|\[object |\$\{|\bfunction \(|=> /;
function readWords(id) {
  const text = [ev(`document.getElementById("story").innerHTML`), ...choices.children.map(button => button.innerHTML)].join(" ").replace(/<[^>]*>/g, "").replaceAll("&gt;", ">");
  const slip = SLIP.exec(text);
  if (slip) problems.push(`${id} says "${text.slice(Math.max(0, slip.index - 50), slip.index + 40).trim()}"`);
}

// From where the run stands to an ending. `each` sees every screen on the way.
function playOn(seed, each = () => {}) {
  ev(`rollSeeded(${seed})`);
  const met = {};
  for (let step = 0; step < 500; step++) {
    const id = ev("state.scene");
    each(id);
    if (id === "ending_check") return "";
    readWords(id);
    if (!ev("!!scenes[state.scene]")) return `${id} is no scene`;
    const buttons = open();
    if (!buttons.length) return `there is no way on at ${id}`;
    met[id] = (met[id] || 0) + 1;
    press(met[id] > 2 ? buttons.at(-1) : buttons[ev(`Math.floor(Math.random() * ${buttons.length})`)]);
  }
  return "it never ends";
}

const label = process.argv[2] === "--keep" && process.argv[3];
if (label) {
  assert.ok(!kept.some(({ from }) => from === label), `saves of ${label} are kept already`);
  const mine = [], had = new Set();
  for (let seed = 1; mine.length < PER_VERSION && seed < 60; seed++) {
    const run = [];
    ev(`rollSeeded(${seed}); beginFreshCampaign({ persist: false })`);
    playOn(seed, id => run.push([id, ev("JSON.stringify(snapshotState())")]));
    for (let quarter = 0; quarter < 4 && mine.length < PER_VERSION; quarter++) {
      const part = run.slice(quarter * run.length / 4, (quarter + 1) * run.length / 4).filter(([id]) => id !== "ending_check" && !had.has(id));
      if (!part.length) continue;
      const [id, save] = part[seed * 7 % part.length];
      had.add(id);
      mine.push({ from: label, save: JSON.parse(save) });
    }
  }
  writeFileSync(FILE, gzipSync(JSON.stringify([...kept, ...mine]), { level: 9 }));
  console.log(`kept ${mine.length} saves of ${label}: ${[...had].join(", ")}`);
  process.exit(0);
}

// A side story could interrupt the order to read the names of the dead. The return
// address in a live backup can still name the removed screen after that order.
{
  const { rt, ev } = game();
  const template = kept.find(({ save }) => save.scene === "dream_three").save;
  for (const [scene, matter_two] of [["dream_three", "down"], ["roll_three", "made"], ["tooth_three", "fuss"]]) {
    const save = { ...template, scene, flags: { ...template.flags, matter_two, later_next: "reckon_memory" } };
    rt.context.__raw = JSON.stringify(save);
    for (const method of ["Continue", "Import"]) {
      if (method === "Import") assert.equal(ev("importSaveText(__raw, 1)"), true, scene);
      else ev("localStorage.setItem(SAVE_SLOT_KEYS[1].live, __raw)");
      assert.ok(ev("writeCurrentSlotPointer(1); resumeGame()"), method + " " + scene);
      assert.equal(ev("state.scene"), scene);
      assert.equal(ev("state.flags.later_next"), "sun_payoff");
      assert.equal(ev("scenes.later_back.onEnter()"), "sun_payoff", "do not repeat the order");
      assert.equal(ev("state.flags.later_next"), undefined);
    }
  }
  const before = ev("localStorage.getItem(SAVE_SLOT_KEYS[1].live)");
  rt.context.__raw = JSON.stringify({ ...template, flags: { ...template.flags, later_next: "not_a_real_screen" } });
  assert.equal(ev("importSaveText(__raw, 1)"), false);
  assert.equal(ev("localStorage.getItem(SAVE_SLOT_KEYS[1].live)"), before);
  console.log("PASS saved return after the order: three interruptions, Continue and Import, unknown return rejected");
}

const SAME = ["survivors", "integrity", "cohesion", "supplies", "embryos", "dead", "recovered", "romance", "promises", "commanderCallsign"];
let retired = 0;
kept.forEach(({ from, save }, index) => {
  const where = `${from}, saved at ${save.scene}`, before = errors();
  rt.context.__save = JSON.stringify(save);
  const opened = ev(`localStorage.setItem(SAVE_SLOT_KEYS[1].live, __save); writeCurrentSlotPointer(1); resumeGame()`);
  if (!opened) { problems.push(`${where}: Continue does not open it`); return; }
  const scene = ev("state.scene"), exit = ev(`retiredSceneExit(${JSON.stringify(save.scene)})`);
  if (exit) retired++;
  const now = JSON.parse(ev("JSON.stringify(snapshotState())"));
  if (exit) for (const key of SAME.filter(key => !["survivors", "integrity", "cohesion", "supplies", "embryos"].includes(key))) { if (JSON.stringify(now[key]) !== JSON.stringify(save[key])) problems.push(`${where}, a scene that's gone: ${key} was ${JSON.stringify(save[key])} and is ${JSON.stringify(now[key])}`); }
  else {
    if (scene !== save.scene) problems.push(`${where}: Continue opens ${scene}`);
    for (const key of SAME) if (JSON.stringify(now[key]) !== JSON.stringify(save[key])) problems.push(`${where}: ${key} was ${JSON.stringify(save[key])} and is ${JSON.stringify(now[key])}`);
  }
  const stopped = playOn(index + 1);
  if (stopped) problems.push(`${where}, then played on: ${stopped}`);
  if (errors() > before) problems.push(`${where}: ${JSON.stringify(rt.logs.filter(line => line.level === "error").at(-1)).slice(0, 200)}`);
});

// New runs, left at every screen and opened again in a page of its own.
const page = game();
const LOOK = `JSON.stringify([state.scene, (({ savedAt, gameVersion, ...run }) => run)(snapshotState()), document.getElementById("choices").children.map(button => button.innerHTML + button.disabled)])`;
let left = 0;
for (let seed = 1; seed <= 8; seed++) {
  ev(`rollSeeded(${seed}); beginFreshCampaign({ persist: true, slot: 1 })`);
  const stopped = playOn(seed, id => {
    left++;
    page.rt.context.__save = ev("localStorage.getItem(SAVE_SLOT_KEYS[1].live)");
    const opened = page.ev("localStorage.setItem(SAVE_SLOT_KEYS[1].live, __save); writeCurrentSlotPointer(1); resumeGame()");
    if (!opened) problems.push(`new run ${seed}: Continue does not open ${id}`);
    else if (page.ev(LOOK) !== ev(LOOK)) problems.push(`new run ${seed}: Continue does not give back ${id} as it was left (it opens ${page.ev("state.scene")})`);
  });
  if (stopped) problems.push(`new run ${seed}: ${stopped}`);
}
assert.deepEqual(problems, [], `Continue, or a run played on from it, is broken:\n${[...new Set(problems)].join("\n")}`);
const versions = new Set(kept.map(({ from }) => from));
console.log(`PASS sun-playerflow-old-saves: ${kept.length} saves from ${versions.size} live versions open where they were left and play on to an ending (${retired} on a scene that is gone); 8 new runs left at ${left} screens come back as they were`);
