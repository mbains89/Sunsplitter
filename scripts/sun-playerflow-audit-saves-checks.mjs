// Audit of 2027-01-01, saves and ship memory. Drives the real scripts through simulate.loadGame; no browser half.
//  1. Every vault order that a run can give is kept by the ship, named on the memory board, and has its line in the next run.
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
console.log("sun-playerflow-audit-saves: OK");
