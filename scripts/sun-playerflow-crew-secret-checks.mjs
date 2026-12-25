#!/usr/bin/env node
// SUN-CREW-SECRET-01 (L-067): one of five people is hiding something, and it is a different one each run.
//   A. the two clues together fit exactly one person, and neither clue does it alone for everyone;
//   B. every holder by every way of finding out, by every answer: each screen can be paid, ends the matter
//      once, returns to where it was reached from, and is heard in What Remains and the endings;
//   C. a dead holder is never heard or pictured, and a dead person is never on the list to ask;
//   D. 200 played runs: all five come up, every run that gets past the mid-voyage corridor settles it, none sticks;
//   E. the next run never draws the same person again, from memory or from the slot's own save;
//   F. a run with a secret survives export and import; a made-up holder is refused.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`));

const clues = run(`return SECRET_HOLDERS.map(k => [k, SECRETS[k].trunk, SECRETS[k].trace]);`);
assert.equal(clues.length, 5);
assert.equal(new Set(clues.map(c => c[1] + c[2])).size, 5, "two people leave the same two clues");
for (const trunk of ["ring", "spine"]) assert.ok(clues.filter(c => c[1] === trunk).length > 1, `${trunk} gives it away alone`);

const walks = run(`
  const out = { bad: [], seen: 0 }, WHO = Object.keys(crew).filter(k => k !== "rourke");
  const settle = () => [state.integrity, state.cohesion, state.supplies, state.embryos];
  const text = v => (typeof v === "function" ? v() : v);
  const open = (who, extra = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); state.flags.secret = who; Object.assign(state.flags, extra); };
  const pay = c => (!c.effects || canAffordEffects(c.effects)) && (!c.requires || meetsRequirements(c.requires));
  const spoken = who => new RegExp('"[^"]*"[^"]*\\\\b(says|tells|agrees|asks)\\\\b[^.]*\\\\b' + crew[who].first + '|' + crew[who].first + ' (says|tells|agrees|asks)');
  for (const who of SECRET_HOLDERS) {
    open(who); showScene("time_pass");
    if (!scenes.time_pass.text.includes(SECRET_TRUNKS[SECRETS[who].trunk])) out.bad.push(who + " first clue");
    showScene("arc_fork");
    const door = scenes.arc_fork.choices.filter(c => c.next === "dark_circuit");
    if (door.length !== 1) out.bad.push(who + " no way into the closet");
    makeChoice(door[0]);
    if (state.scene !== "dark_circuit" || !scenes.dark_circuit.text.includes(SECRET_TRACES[SECRETS[who].trace])) out.bad.push(who + " second clue");
    if (scenes.dark_circuit.text.includes(crew[who].first)) out.bad.push(who + " is named in the closet");
    const ways = scenes.dark_circuit.choices.map((c, i) => i);
    for (const way of ways) for (let end = 0; end < 3; end++) for (const stores of ["seize", "vote", "ignore"]) for (const mira of [true, false]) {
      if (!mira && who === "mira") continue;
      open(who, { stores }); if (!mira) kill("mira", "test");
      showScene("arc_fork"); makeChoice(scenes.arc_fork.choices.find(c => c.next === "dark_circuit"));
      const pick = scenes.dark_circuit.choices[way]; if (!pick) continue;
      makeChoice(pick);
      const how = state.flags.secret_how, asked = state.flags.secret_asked;
      if (state.scene === "dark_wrong") { if (asked === who || !scenes.dark_wrong.text.includes(crew[asked].first) && !/It was not I/.test(scenes.dark_wrong.text)) out.bad.push(who + " wrong screen for " + asked); makeChoice(scenes.dark_wrong.choices[end % 2]); }
      if (how === "wrong" || how === "left") {
        if (state.scene !== "arc_fork" || scenes.arc_fork.choices.some(c => c.next === "dark_circuit")) out.bad.push(who + " " + how + " does not close the closet");
        state.flags.mid_arc = "living"; showScene("act2_spine_next");
        if (state.flags.secret_how !== "came") out.bad.push(who + " never owns up");
      }
      const back = state.flags.mid_arc ? "act2_spine_next" : "arc_fork";
      if (state.scene !== "dark_named") { out.bad.push(who + " " + how + " did not reach the truth: " + state.scene); continue; }
      const said = scenes.dark_named.text, image = scenes.dark_named.image;
      if (/undefined|\\[object|—/.test(said) || image !== "images/" + who + ".jpg") out.bad.push(who + " " + how + " screen");
      if (!mira && /SOLIS/.test(said)) out.bad.push("a suit in a dead name");
      const list = scenes.dark_named.choices;
      if (list.length !== 3 || !pay(list[0])) out.bad.push(who + " no free answer");
      const answer = list[end];
      if (/undefined|—/.test(JSON.stringify(answer))) out.bad.push(who + " answer " + end);
      if (!mira && answer.reply[0].text.includes("Mira")) out.bad.push("dead Mira looks up");
      makeChoice(answer);
      if (state.scene !== back || !state.flags.secret_end) out.bad.push(who + " " + state.flags.secret_end + " goes to " + state.scene);
      showScene("act2_spine_next"); if (state.scene !== "act2_spine_next") out.bad.push(who + " told twice");
      const remains = crewEpilogues().join(" ");
      if (remains.split("missing forty minutes").length !== 2) out.bad.push(who + " What Remains");
      if (!buildEndingFooter([], "Still Burning", null, "living").includes(secretEndingLine()) || !secretEndingLine()) out.bad.push(who + " ending");
      kill(who, "test"); if (secretEndingLine()) out.bad.push(who + " is still at it, dead");
      if (secretRecapLine()) out.bad.push(who + " recap, dead");
      out.seen++;
    }
    // Dead before anyone knew: before the closet, and after passing it.
    for (const late of [false, true]) for (let end = 0; end < 2; end++) {
      open(who); kill(who, "test");
      if (late) { state.flags.mid_arc = "future"; showScene("act2_spine_next"); }
      else { showScene("arc_fork"); makeChoice(scenes.arc_fork.choices.find(c => c.next === "dark_circuit")); }
      const said = scenes[state.scene].text;
      if (state.scene !== "dark_named" || state.flags.secret_how !== "found") out.bad.push(who + " not found");
      if (spoken(who).test(said) || scenes.dark_named.image !== "images/art_r2_empty_berths.jpg") out.bad.push("dead " + who + " heard or seen");
      makeChoice(scenes.dark_named.choices[end]);
      if (state.scene !== (late ? "act2_spine_next" : "arc_fork")) out.bad.push(who + " found, goes to " + state.scene);
      if (secretEndingLine() !== SECRETS[who].gone[["told", "kept"][end]] || !crewEpilogues().join(" ").includes("turned out to be")) out.bad.push(who + " found, not remembered");
      out.seen++;
    }
    for (const gone of SECRET_HOLDERS) if (gone !== who) { open(who); kill(gone, "test"); showScene("dark_circuit"); if (scenes.dark_circuit.choices.some(c => c.alive === gone)) out.bad.push("dead " + gone + " can be asked"); }
  }
  open(null); delete state.flags.secret; state.scene = "time_pass";
  if (secretLogText() || secretForkChoices().length || secretComesDue() || secretEndingLine()) out.bad.push("an older save grows a secret");
  return out;`);
assert.deepEqual(walks.bad, []);
assert.ok(walks.seen > 500);

const batch = from => run(`
  const out = { bad: [], who: {}, how: {}, end: {}, ended: 0 };
  for (let seed = ${from}; seed < ${from} + 10; seed++) {
    let v = seed * 7919 >>> 0;
    const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = "";
    Math.random = rnd; showScreen("game"); showScene("wake");
    let named = 0, last = "";
    for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
      const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
      if (!buttons.length) { out.bad.push(seed + " stuck at " + state.scene); break; }
      buttons[Math.floor(rnd() * buttons.length)].onclick();
      if (state.scene === "dark_named" && last !== "dark_named") named++;
      last = state.scene;
    }
    if (document.getElementById("ending-title").textContent) out.ended++;
    const f = state.flags; for (const k of ["who", "how", "end"]) { const x = f[{ who: "secret", how: "secret_how", end: "secret_end" }[k]] || "none"; out[k][x] = (out[k][x] || 0) + 1; }
    const past = runBacklog.entries.some(e => e.s === "act2_spine_next");
    if (named > 1 || (past && !f.secret_end)) out.bad.push(seed + ": named " + named + " times, " + f.secret_end);
  }
  return out;`);
const played = { bad: [], who: {}, how: {}, end: {}, ended: 0 };
for (let from = 1; from <= 200; from += 10) { // ten at a time: one script call may run for five seconds
  const part = batch(from);
  played.bad.push(...part.bad); played.ended += part.ended;
  for (const k of ["who", "how", "end"]) for (const [x, n] of Object.entries(part[k])) played[k][x] = (played[k][x] || 0) + n;
}
assert.deepEqual(played.bad, []);
assert.equal(played.ended, 200);
for (const who of clues.map(c => c[0])) assert.ok(played.who[who] >= 20, `${who} had it ${played.who[who]} times in 200`);

const again = run(`
  const out = [];
  for (const who of SECRET_HOLDERS) for (let i = 0; i < 40; i++) {
    localStorage.clear(); resetRunState(); state.flags.secret = who; const fromSlot = i % 2;
    if (fromSlot) { persistSave({ silent: true, slot: 1, newRun: true }); resetRunState(); }
    if (!beginFreshCampaign({ persist: true, slot: 1 })) { out.push("no run"); continue; }
    if (state.flags.secret_was !== who) out.push(who + " forgotten " + fromSlot);
    delete state.flags.lives_draw; // a story of the crew's own may stand in front of time_pass (SUN-CREW-LIVES-02)
    Math.random = () => (i + 0.5) / 40; showScene("time_pass");
    if (!state.flags.secret || state.flags.secret === who) out.push(who + " again");
  }
  return out;`);
assert.deepEqual(again, []);

const kept = run(`
  localStorage.clear(); resetRunState(); Object.assign(state.flags, { secret: "sela", secret_was: "mira", secret_how: "asked", secret_asked: "sela", secret_end: "kept" });
  showScene("arc_fork"); const good = snapshotState(); const bad = JSON.parse(JSON.stringify(good)); bad.flags.secret = "tomas";
  return [validImportedSnapshot(good), validImportedSnapshot(bad)];`);
assert.deepEqual(kept, [true, false]);
console.log(`PASS sun-playerflow-crew-secret: ${walks.seen} walks; ${JSON.stringify(played)}`);
