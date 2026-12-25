#!/usr/bin/env node
// SUN-NEW-CODE-REVIEW-01: what the review of PRs 626 to 691 found, held in place.
//   A. 80 seeded runs under the promise, each after a finished run that did everything: no remembered line prints
//      twice in a run, and none prints on the vault screen once the switch is thrown; every hard call that can
//      still speak does so on its first screen;
//   B. the screen that says the promise broke says it again when the run is resumed there, and nowhere else;
//   C. the corridor counts the names on the board from who was brought back;
//   D. the fork before the vault reads itself out once: a return from the breaker closet gets a short line;
//   E. every private hour's memory is kept as private, and is the one What Remains can cite.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = createStressRuntime(ROOT);

const played = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], tally = { ended: 0, calls: 0, broken: 0, vault: 0, final: 0, fork: 0 };
  const CARE = "very careful not to say so";
  const story = () => document.getElementById("story").innerHTML;
  const endings = Object.fromEntries(SHIP_MEMORY_ENDING_IDS.map(id => [id, 1]));
  for (let seed = 1; seed <= 80; seed++) {
    let v = seed * 6151 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState();
    const end = seed % 3 === 0 ? "lost" : "lived";
    localStorage.setItem("sunsplitter_ship_memory_v1", JSON.stringify({ v: 1, runs: 1 + seed % 5, endings, plates: [], trail: {}, last: { ending: "long_dark", lost: [],
      forks: { vault: "split", tether: "slow", final: "endure", crisis: "breath", lethal: Object.fromEntries(Object.keys(SHIP_MEMORY_LETHALS).map(who => [who, end])) } } }));
    if (!shipMemoryRead().runs) return { wrong: ["the made-up memory does not read back"], tally };
    const turn = Object.fromEntries(["vault_sacrifice", "act3_lethal_mira_board"].map(id => [id, shipEchoTurn(shipMemoryRead(), id)])); // SUN-THIRD-READING-01
    document.getElementById("ending-title").textContent = "";
    Math.random = rnd; showScreen("game"); showScene("wake"); applyRunTerms("all");
    for (let i = 0; i < 600 && !document.getElementById("ending-title").textContent; i++) {
      const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!buttons.length) { wrong.push(seed + " stuck at " + state.scene); break; }
      buttons[Math.floor(rnd() * buttons.length)].onclick();
      if (document.getElementById("ending-title").textContent) break;
      const entry = runBacklog.entries[runBacklog.entries.length - 1];
      const says = entry.t.includes(CARE);
      if (says || i % 25 === 0) {
        const live = story(), scene = state.scene;
        const snap = JSON.parse(JSON.stringify(snapshotState()));
        if (!validImportedSnapshot(snap)) wrong.push(seed + " " + scene + " does not import");
        showScene(scene, { resume: true, skipOnEnter: true });
        if (story().includes(CARE) !== says) wrong.push(seed + " " + scene + (says ? " loses" : " invents") + " the promise line on a resume");
        if (/ship-remembers/.test(live) !== /ship-remembers/.test(story())) wrong.push(seed + " " + scene + " changes its remembered line on a resume");
      }
    }
    if (document.getElementById("ending-title").textContent) tally.ended++;
    const said = runBacklog.entries.filter(e => e.m && e.s !== "wake");
    const lines = said.map(e => e.m);
    if (new Set(lines).size !== lines.length) wrong.push(seed + " says a line twice: " + said.map(e => e.s).join(" "));
    const calls = runBacklog.entries.filter(e => Object.values(SHIP_MEMORY_LETHALS).some(([scene]) => scene === e.s));
    if (said.filter(e => e.s !== "status" && e.s !== "dying").length > 2) wrong.push(seed + " remembers too much: " + said.map(e => e.s).join(" "));
    if (calls.length && !!calls[0].m !== turn.act3_lethal_mira_board) wrong.push(seed + " the first hard call, " + calls[0].s + ", is silent");
    if (calls.length > 1) tally.calls++;
    const vault = runBacklog.entries.filter(e => e.s === "vault_sacrifice");
    if (vault.length && !!vault[0].m !== turn.vault_sacrifice) wrong.push(seed + " the vault screen is silent");
    if (vault.length > 1) tally.vault++;
    if (runBacklog.entries.filter(e => e.s === "final_choice").length > 1) tally.final++;
    const forks = runBacklog.entries.filter(e => e.s === "arc_fork");
    if (forks.length > 1) { tally.fork++; if (forks[1].t.includes("Two kinds of work are waiting") || (state.flags.telling !== "b" && !forks[0].t.includes("Two kinds of work are waiting"))) wrong.push(seed + " the fork reads itself out twice"); }
    if (state.flags.terms_broken) tally.broken++;
  }
  return { wrong, tally };
})())`, 600000));
assert.deepEqual(played.wrong.slice(0, 10), []);
assert.equal(played.tally.ended, 80);
for (const key of ["calls", "vault", "broken", "fork"]) assert.ok(played.tally[key] > 10, `${key}: only ${played.tally[key]} runs tested it`);

// The last order, met again after an aborted burn, and the corridor's count.
const placed = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  resetRunState();
  localStorage.setItem("sunsplitter_ship_memory_v1", JSON.stringify({ v: 1, runs: 1, endings: { long_dark: 1 }, plates: [], trail: {}, last: { ending: "long_dark", lost: [], forks: { final: "endure" } } }));
  const first = shipRemembersEchoLine("final_choice"); state.flags.patch = "aborted"; const again = shipRemembersEchoLine("final_choice");
  const board = (...back) => { resetRunState(); ["vess", ...back].forEach(who => { state.recovered[who] = true; }); return /[^\\n]* on the board now/.exec(scenes.act3_spine_next.text())[0]; };
  return { first: !!first, again, none: board(), tomas: board("tomas"), jiro: board("jiro"), both: board("tomas", "jiro") };
})())`));
assert.deepEqual(placed, { first: true, again: "", none: "There is a new name on the board now", tomas: "A second name is on the board now",
  jiro: "A second name is on the board now", both: "A third name is on the board now" });

// E. A memory written with someone's name in it, in a scene that is private, is a private memory.
const src = readdirSync(resolve(ROOT, "src")).filter(f => /^scenes-\d+\.js$/.test(f)).map(f => readFileSync(resolve(ROOT, "src", f), "utf8")).join("\n");
const hours = [...src.matchAll(/remember\(`([^`$]*)\$\{[^`]*`\)/g)].map(m => m[1]).filter(t => !/^(Vented |Amara $)/.test(t));
assert.ok(hours.length >= 6, `only ${hours.length} private hours found`);
for (const text of [...hours, "One spool with Vess, on the night watch. It has no label.", "Jiro showed you the one fix he never took. Nobody else knows."]) {
  assert.ok(src.includes(text), `no scene writes "${text}"`);
  assert.equal(rt.evaluate(`isPrivateMemory(${JSON.stringify(`${text}Vess`)})`), true, `"${text}" is not kept as private`);
}
console.log(`PASS sun-playerflow-new-code-review: ${JSON.stringify(played.tally)}, ${hours.length} private hours`);
