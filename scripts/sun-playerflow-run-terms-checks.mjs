#!/usr/bin/env node
// SUN-RUN-TERMS-01 (L-065): harder starts, chosen in the Commander panel.
//   A. the panel offers exactly the terms the engine knows, and the usual run is the default;
//   B. 60 seeded runs per term end, with every screen payable; the slip happens once at each place, is
//      printed there, and is the only drop outside the choices; a usual run prints none of it;
//   C. the promise: Rourke does not break it, the first death does, once; What Remains says which;
//   D. a run with terms survives export and import, and a made-up term is refused.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = createStressRuntime(ROOT);
const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
const select = /<select id="commander-terms"[\s\S]*?<\/select>/.exec(html)[0];
const offered = [...select.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);
assert.deepEqual(offered, ["", ...JSON.parse(rt.evaluate("JSON.stringify(Object.keys(RUN_TERMS))"))]);
assert.match(select, /<option value="" selected>/);

const played = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], tally = {};
  const places = Object.keys(RUN_TERMS_HULL);
  if (JSON.stringify(places) !== JSON.stringify(Object.keys(RUN_TERMS_STORES))) wrong.push("the two tables name different places");
  for (const id of places) if (!scenes[id]) wrong.push(id + " is not a scene");
  const lines = [...Object.values(RUN_TERMS_HULL), ...Object.values(RUN_TERMS_STORES)];
  for (const line of lines) if (/—|\\d{2}/.test(line) || Object.values(crew).some(c => new RegExp("\\\\b" + c.first + "\\\\b").test(line))) wrong.push("line: " + line);
  const realStats = updateStats;
  let slips = 0;
  updateStats = changes => { if (Object.values(RUN_TERMS).some(t => t.slip === changes)) slips++; return realStats(changes); };
  for (const terms of ["", ...Object.keys(RUN_TERMS)]) {
    const t = tally[terms || "usual"] = { ended: 0, kept: 0, broken: 0, slips: 0 };
    for (let seed = 1; seed <= 60; seed++) {
      let v = seed * 7919 >>> 0;
      const rnd = () => { v += 0x6D2B79F5; let n = v; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
      cancelCinematic(); localStorage.clear(); resetRunState();
      document.getElementById("ending-title").textContent = "";
      Math.random = rnd; slips = 0; showScreen("game"); showScene("wake");
      if (terms) applyRunTerms(terms);
      for (let i = 0; i < 600 && !document.getElementById("ending-title").textContent; i++) {
        const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
        if (!buttons.length) { wrong.push(terms + " " + seed + " stuck at " + state.scene); break; }
        buttons[Math.floor(rnd() * buttons.length)].onclick();
      }
      if (document.getElementById("ending-title").textContent) t.ended++;
      const seen = runBacklog.entries.filter(e => places.includes(e.s)).length;
      const slipping = !!(RUN_TERMS[terms] && Object.keys(RUN_TERMS[terms].slip).length);
      if (new Set(runBacklog.entries.filter(e => places.includes(e.s)).map(e => e.s)).size !== seen) wrong.push(seed + " a place is visited twice: " + runBacklog.entries.filter(e => places.includes(e.s)).map(e => e.s).join(" "));
      if (RUN_TERMS[terms] && slips !== seen) wrong.push(terms + " " + seed + ": " + slips + " slips over " + seen + " places");
      t.slips += slips;
      for (const e of runBacklog.entries) {
        const hull = RUN_TERMS_HULL[e.s] && e.t.includes(RUN_TERMS_HULL[e.s]), stores = RUN_TERMS_STORES[e.s] && e.t.includes(RUN_TERMS_STORES[e.s]);
        if (places.includes(e.s) && (!!hull !== !!(slipping && RUN_TERMS[terms].slip.integrity) || !!stores !== !!(slipping && RUN_TERMS[terms].slip.supplies))) wrong.push(terms + " " + seed + " " + e.s + " prints the wrong line");
      }
      const died = state.dead.filter(k => k !== "rourke");
      const said = runBacklog.entries.filter(e => e.t.includes("very careful not to say so")).length;
      const promised = !!(RUN_TERMS[terms] && RUN_TERMS[terms].promise);
      if (promised ? state.flags.terms_broken !== died[0] : state.flags.terms_broken !== undefined) wrong.push(terms + " " + seed + " broken by " + state.flags.terms_broken + ", first death " + died[0]);
      if (said > (promised && died.length ? 1 : 0)) wrong.push(terms + " " + seed + " says it " + said + " times");
      const facts = whatRemainsFacts();
      if (facts.length > 6) wrong.push("more than six lines");
      const fact = facts.join(" ");
      if (promised && !fact.includes(died.length ? crew[died[0]].first + " was the first." : "and nobody did.")) wrong.push(terms + " " + seed + " What Remains: " + fact);
      if (!promised && /You ordered that nobody/.test(fact)) wrong.push(terms + " mentions a promise");
      if (promised) t[died.length ? "broken" : "kept"]++;
      if (terms) {
        const snap = snapshotState();
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snap)))) wrong.push(terms + " " + seed + " does not import");
        snap.flags.terms = "easy";
        if (validImportedSnapshot(snap)) wrong.push("a made-up term imports");
      }
    }
  }
  updateStats = realStats;
  return { wrong, tally };
})())`, 600000));
assert.deepEqual(played.wrong.slice(0, 10), []);
for (const [name, t] of Object.entries(played.tally)) assert.equal(t.ended, 60, `${name}: ${t.ended} of 60 runs ended`);
assert.equal(played.tally.usual.slips, 0);
assert.ok(played.tally.all.broken > 0);

// The promise can be kept, and the panel's answer reaches the run.
const kept = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  resetRunState(); applyRunTerms("every"); kill("rourke", "x"); const open = state.flags.terms_broken === undefined && whatRemainsFacts().join(" ").includes("and nobody did.");
  const before = state.cohesion; kill("mira", "x"); const drop = before - state.cohesion; kill("lena", "x");
  return { open, drop, again: before - drop - state.cohesion, who: state.flags.terms_broken };
})())`));
assert.deepEqual(kept, { open: true, drop: 12, again: 0, who: "mira" });
console.log(`PASS sun-playerflow-run-terms: ${JSON.stringify(played.tally)}`);
