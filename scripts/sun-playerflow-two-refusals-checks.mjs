#!/usr/bin/env node
// SUN-TWO-REFUSALS-01: Lena won't be treated, and Tomas has locked up the suits (src/late-alarms.js).
//   1. only in a run told the second way, with nothing of its own to bring; older saves, the first telling and a third run keep theirs;
//   2. every answer pays what it says, goes where it says, survives Continue and an import, and is in What Remains; there is
//      always a way on with nothing left;
//   3. the two deaths have the causes they always had, and nobody dead says anything;
//   4. whole runs meet both, and end.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 200_000));
const CLOCK = "act3_lethal_lena_clock", ANNEX = "act3_lethal_tomas_cost";

const out = run(`
  const errors = [], told = {}, seen = {}, heard = {};
  const start = ({ flags = {}, stats = {}, trust = 40, dead = [], love = false, promises = {} } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, stats); Object.assign(state.flags, { telling: "b", act1_left: "none", calls_left: "none", lull: "sat", months: "watch" }, flags); Object.assign(state.promises, promises);
    state.trust.lena = state.trust.tomas = trust; state.dying.lena = "kept working until the clock ran out"; if (love) state.romance.lena = state.pursuit.lena = true; for (const who of dead) kill(who, "test"); state.scene = "act3_spine_next";
  };
  const go = id => { if (id === "${ANNEX}") state.flags.call_now = "tomas"; showScene(id); cancelCinematic(); return state.scene; };
  const html = () => document.getElementById("story").innerHTML;
  const NEW = { ${CLOCK}: "I'm allowed to say it about me", ${ANNEX}: "Nobody's going out there for beans" };
  for (const id of ["${CLOCK}", "${ANNEX}"]) {
    const who = id === "${CLOCK}" ? "lena" : "tomas", mine = o => { start(o); state.scene = id; return scenes[id].text.includes(NEW[id]); };
    if (!mine()) errors.push(id + ": not there");
    for (const o of [{ flags: { telling: "a" } }, { flags: { telling: undefined } }, { flags: { round: "3" } }, { flags: { act1_left: undefined } }]) if (mine(o)) errors.push(id + ": there in " + JSON.stringify(o));
    for (const trust of [95, 40]) for (const vault of ["split", "future"]) {
      const o = { trust, flags: { vault_sacrifice: vault } };
      start(o); state.scene = id; const n = scenes[id].choices.length; if (n !== (trust > 90 ? 4 : 3)) errors.push(id + ": " + n + " answers at trust " + trust);
      for (let i = 0; i < n; i++) {
        start(o); if (go(id) !== id) { errors.push(id + " went to " + state.scene); continue; }
        persistSave(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== id) errors.push(id + ": Continue"); cancelCinematic();
        const c = scenes[id].choices[i], was = { ...state }; makeChoice(c); cancelCinematic();
        for (const k of ["supplies", "integrity", "embryos"]) if (state[k] !== was[k] + statChange(k, (c.effects || {})[k] || 0, was[k])) errors.push(c.text + ": pays " + k);
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(c.text + ": can't be imported");
        if (isAlive(who) === /_end$/.test(c.next)) errors.push(c.text + ": " + who + " alive " + isAlive(who));
        if (who === "lena" && isAlive("lena") && state.dying.lena) errors.push(c.text + ": she is still dying");
        const key = state.flags["alarm_" + who]; told[who + "/" + key] = state.dead.includes(who) ? state.deathCause[who] : alarmRemains(who) && livesWayRemains(who) === alarmRemains(who) ? "told" : "";
        if (c.next !== "act3_lethal_elias_order") seen[c.next + "/" + key] = html();
      }
    }
    start({ stats: { supplies: 0, integrity: 1, cohesion: 0, embryos: 0 } }); go(id); if (!Array.from(document.getElementById("choices").children).some(b => !b.disabled && b.onclick)) errors.push(id + ": no way on with nothing left");
    for (const dead of ["elias", "mira", "jiro", "vess", "sela", "amara", who === "lena" ? "tomas" : "lena"]) { start({ dead: [dead] }); state.scene = id; const all = scenes[id].text + JSON.stringify(scenes[id].choices); if (all.includes(crewFirstName(dead))) errors.push(id + " names " + dead); }
  }
  const say = o => { start(o); for (const t of [lenaSaysNoText(), tomasSaysNoText()]) { if (/undefined|null|\\n\\n\\n|  /.test(t)) errors.push("a gap in " + JSON.stringify(o)); heard[t] = 1; } };
  for (const lena_authority of [true, false, undefined]) for (const lena_regen of [true, undefined]) for (const love of [true, false]) say({ flags: { lena_authority, lena_regen }, love });
  for (const stores of ["seize", "vote", undefined]) for (const tomas of ["made", undefined]) say({ flags: { stores }, promises: tomas ? { tomas } : {} });
  say({ dead: ["elias", "mira", "jiro", "vess", "sela", "amara", "tomas"] }); say({ stats: { supplies: 2 } }); say({ promises: { lena: "kept" } }); say({ flags: { lamp: "left" } });
  const pupils = {}; for (const dead of [[], ["sela"], ["sela", "amara"], ["sela", "amara", "tomas"], ["sela", "amara", "tomas", "jiro"], ["sela", "amara", "tomas", "jiro", "vess"], ["sela", "amara", "tomas", "jiro", "vess", "mira"]]) { start({ trust: 95, dead, flags: { alarm_lena: "taught" } }); pupils[lenaPupil() || "nobody"] = lenaTreatedText().slice(0, 40) + lenaSaysNoChoices().length; }
  return { errors, told, seen, heard: Object.keys(heard).length, pupils };`);
assert.deepEqual(out.errors, []);
const LENA = "kept working until the clock ran out", VAULT = "resources diverted to the vault";
assert.ok([LENA, VAULT].includes(out.told["lena/hers"])); delete out.told["lena/hers"];
assert.deepEqual(out.told, { "lena/ordered": "told", "lena/taught": "told", "lena/vault": "told", "tomas/loose": "told", "tomas/line": "told", "tomas/hull": "told", "tomas/ordered": "went back for the living and did not return" });
assert.match(out.seen["act3_lethal_lena_sterile/ordered"], /upside down/); assert.match(out.seen["act3_lethal_lena_sterile/taught"], /terrible angle/); assert.match(out.seen["act3_lethal_lena_power/vault"], /You heard me say it/);
for (const [id, line] of [["act3_lethal_lena_end/hers", /still holding the lamp/], ["act3_lethal_tomas_end/ordered", /still got the key/]]) { assert.match(out.seen[id], line); assert.doesNotMatch(out.seen[id].replace(/<[^>]+>/g, " "), /says (Lena|Tomas)|"/); }
assert.ok(out.heard >= 12, String(out.heard)); // SUN-FEWER-TAPS-01, SUN-LESS-SLOG-01: they say one of them at a time, so fewer mixtures are heard
assert.deepEqual(Object.keys(out.pupils), ["sela", "amara", "tomas", "jiro", "vess", "mira", "nobody"]); assert.equal(out.pupils.nobody, "3");

const played = run(`
  const wrong = [], met = { clock: 0, no: 0, annex: 0, beans: 0 };
  for (let seed = 1; seed <= 70; seed++) {
    const rnd = seededRandom(seed * 7001);
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = ""; Math.random = rnd; beginFreshCampaign({ persist: false }); state.flags.telling = "b"; delete state.flags.round; cancelCinematic();
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      if (commanderSigning) confirmCommanderCreate();
      const now = document.getElementById("story").innerHTML;
      if (state.scene === "${CLOCK}") { met.clock++; if (now.includes("I'm allowed to say it about me")) met.no++; }
      if (state.scene === "${ANNEX}") { met.annex++; if (now.includes("Nobody's going out there for beans")) met.beans++; }
      const list = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!list.length) { wrong.push(seed + ": stuck at " + state.scene); break; }
      list[Math.floor(rnd() * list.length)].onclick(); cancelCinematic();
    }
  }
  return { wrong, met };`);
assert.deepEqual(played.wrong, []);
assert.ok(played.met.no >= 5 && played.met.beans >= 5, JSON.stringify(played.met));
console.log(`SUN-TWO-REFUSALS-01 PASS — six answers and two deaths, each told; in 70 whole runs ${JSON.stringify(played.met)}.`);
