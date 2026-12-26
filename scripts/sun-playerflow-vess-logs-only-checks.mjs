#!/usr/bin/env node
// SUN-VESS-LOGS-ONLY-01: Vess can have the last long-range window without the private hour, the private hour is
// where it was, and everything that says later where the window went says the right one.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const wrong = JSON.parse(loadGame(resolve(dirname(fileURLToPath(import.meta.url)), "..")).evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const start = () => {
    localStorage.clear(); resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; kill("rourke", "test");
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 70 }); showScreen("game"); showScene("vess_transmission");
  };
  const text = id => { state.scene = id; const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };
  const take = words => { const c = scenes.vess_transmission.choices.find(c => c.text === words); if (c) makeChoice(c); return c; };
  const HOUR = "Let her send them. All six years.", LOGS = "Let her send them, and then say good night.", KEEP = "Keep it for the ship. Her logs can wait.";

  start(); say(scenes.vess_transmission.choices.map(c => c.text).join("|") === [HOUR, LOGS, KEEP].join("|"), "the three orders, the private hour first");
  take(HOUR); say(state.scene === "vess_intimate" && state.flags.vess_intimate && !state.flags.vess_logs, "the private hour has moved");
  start(); take(KEEP); say(!state.flags.last_tx_spent && !state.flags.vess_logs, "the window that was kept is spent");

  const after = order => { start(); take(order); return state.flags; };
  const flags = after(LOGS); say(flags.last_tx_spent === true && flags.vess_logs === "sent" && !flags.vess_intimate && state.scene !== "vess_intimate", "the logs go and the evening goes on");
  say(state.romance.vess && state.cohesion === 61, "Vess is still the one you said yes to");
  say(state.memories.some(m => /all six years of her logs/.test(m)) && !state.memories.some(m => /private hour/.test(m)), "the board");
  say(text("vess_item_two").includes("Logs sent.") && !text("vess_item_two").includes("Window kept by the ship"), "item two says that the window was kept");
  say(!/beacon/.test(JSON.stringify(scenes.offshift_vess.choices.map(c => c.text))) && !scenes.offshift_vess.choices.some(c => c.text === "Answer it."), "a spent window is offered again");
  for (const round of [1, 2, 3]) {
    after(LOGS); state.flags.telling = round === 1 ? "a" : "b"; if (round === 3) state.flags.round = "3"; else delete state.flags.round;
    const said = text("final_choice"); say(/logs/.test(said) && !/beacon/.test(said) && !/one burst/.test(said), "the last order, telling " + round);
    say(!scenes.final_choice.choices.some(c => c.flag && c.flag.final === "transmission"), "a last message is still offered");
  }
  after(LOGS); const page = JSON.stringify(crewEpilogues()); say(/carried her logs/.test(page) && !/orphan beacon/.test(page), "What Remains");
  after(LOGS); const kept = JSON.parse(JSON.stringify(snapshotState())); say(validImportedSnapshot(kept), "the save is refused"); kept.flags.vess_logs = "burned"; say(!validImportedSnapshot(kept), "a wrong value is loaded");
  return wrong;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-vess-logs-only");
