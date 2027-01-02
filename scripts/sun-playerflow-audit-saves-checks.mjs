// Audit of 2027-01-01, saves and ship memory. Drives the real scripts through simulate.loadGame; no browser half.
//  1. Every vault order that a run can give is kept by the ship, named on the memory board, and has its line in the next run.
//  2. So is every way of catching the annex, given on the sighting screen itself, and letting it go is still no catch.
//  3. An import file that arrives after play has begun changes nothing and asks nothing; on the title it still goes in.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const game = loadGame(ROOT);
const ask = async code => JSON.parse(await game.evaluate(code));

const SETUP = `
  globalThis.__recorded = (flags, fork, scene) => {
    localStorage.clear(); resetRunState(); kill("rourke", "x");
    Object.assign(state.flags, flags, { final: "endure" }); state.scene = "ending_check";
    shipMemoryRecordRun("The Long Dark", 1);
    const memory = shipMemoryRead(), branch = memory.last.forks[fork] || "";
    resetRunState();
    localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify({ v: 1, runs: 1, endings: { long_dark: 1 }, last: { ending: "long_dark", lost: [], forks: { [fork]: branch } } }));
    return { branch, count: memory.forks[fork][branch] || 0, label: MEMORY_BOARD_FORKS.find(row => row.fork === fork).branches[branch] || "", line: shipRemembersEchoLine(scene) };
  };`;
game.evaluate(`${SETUP} 0`);

for (const order of ["future", "living", "split", "behind"]) {
  const kept = await ask(`JSON.stringify(__recorded({ vault_sacrifice: "${order}" }, "vault", "vault_sacrifice"))`);
  assert.ok(kept.branch === order && kept.count === 1 && kept.label && kept.line, `vault order "${order}" is not remembered: ${JSON.stringify(kept)}`);
}

// Give the order with this key (or the scene's own first or last one) on the sighting screen of that run, and ask what the ship would keep.
const catches = await ask(`(() => {
  const given = (round, pick) => {
    localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); kill("rourke", "x");
    Object.assign(state.flags, { round, vault_sacrifice: "living" }); state.supplies = 60; state.scene = "act2_tether_sighting";
    const scene = scenes.act2_tether_sighting, choices = typeof scene.choices === "function" ? scene.choices() : scene.choices;
    makeChoice(choices.find(c => c.text.includes(pick))); cancelCinematic();
    const { others = "", water_vented = false, tether_rushed = false } = state.flags;
    return [pick, __recorded({ others, water_vented, tether_rushed }, "tether", "act2_tether_sighting")];
  };
  return JSON.stringify([given("1", "reserve water"), given("1", "Catch it fast"), given("2", "push from his end"), given("3", "Throw out bunks"), given("1", "Let it go")]);
})()`);
assert.deepEqual(catches.map(([, kept]) => kept.branch), ["slow", "hard", "push", "bunks", ""], `the ship keeps the wrong catch: ${JSON.stringify(catches)}`);
for (const [pick, kept] of catches.slice(0, 4)) assert.ok(kept.count === 1 && kept.label && kept.line, `"${pick}" is not remembered: ${JSON.stringify(kept)}`);
for (const [pick, kept] of catches.slice(2, 4)) assert.ok(!/water/.test(kept.line), `"${pick}" threw out no water: ${kept.line}`);

// A store from before these answers still loads as it was.
const old = await ask(`(() => {
  localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify({ v: 1, runs: 3, endings: { long_dark: 3 }, forks: { vault: { split: 2, future: 1 }, tether: { slow: 2, hard: 1 } }, last: { ending: "long_dark", lost: [], forks: { vault: "split", tether: "slow" } } }));
  const { runs, forks, last } = shipMemoryRead();
  return JSON.stringify({ runs, vault: forks.vault, tether: forks.tether, last: last.forks });
})()`);
assert.deepEqual(old, { runs: 3, vault: { split: 2, future: 1 }, tether: { slow: 2, hard: 1 }, last: { vault: "split", tether: "slow" } });

// The file is chosen on the title and arrives late: once after Continue, once with the title still up.
const late = await ask(`(async () => {
  const go = () => { const s = scenes[state.scene]; makeChoice((typeof s.choices === "function" ? s.choices() : s.choices).find(c => choiceIsOpen(c))); cancelCinematic(); };
  const saved = () => localStorage.getItem(SAVE_KEY);
  localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); for (let i = 0; i < 5; i++) go();
  const file = saved();
  beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); go();
  const arrive = async meanwhile => {
    let give, asked = 0;
    window.confirm = () => { asked++; return true; };
    showTitleScreen();
    const reading = handleSaveImportSelection({ files: [{ size: file.length, text: () => new Promise(done => { give = done; }) }], getAttribute: () => "1", removeAttribute() {}, value: "" });
    meanwhile(); const before = saved(); give(file);
    return { ok: await reading, asked, kept: saved() === before, imported: saved() === file, said: document.getElementById("save-status").textContent };
  };
  const playing = await arrive(() => { if (!resumeGame()) throw new Error("no Continue"); });
  return JSON.stringify({ playing, title: await arrive(() => {}) });
})()`);
assert.ok(!late.playing.ok && !late.playing.asked && late.playing.kept && /^Import cancelled/.test(late.playing.said), `an import came in over the run in play: ${JSON.stringify(late.playing)}`);
assert.ok(late.title.ok && late.title.asked === 1 && late.title.imported, `an import on the title did not go in: ${JSON.stringify(late.title)}`);
console.log("sun-playerflow-audit-saves: OK");
