#!/usr/bin/env node
// SUN-EVENT-ORDER-01 (L-067, reopening L-046): the big events come in a different order each run.
//   A. a new run draws both orders; no order drawn means the written one, exactly;
//   B. every order of both groups can be walked, plays each event once and in that order, and comes out
//      where the written order does; a promise tested before a call comes back to the same call;
//   C. a dead holder's call is passed over, wherever it falls;
//   D. below the floor the written order comes back, and 400 seeded runs with every harder start end;
//   E. a reload in the middle keeps the order and replays nothing; import refuses a made-up order;
//   F. the first call is only engineering's when it is.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
rt.evaluate(`LIVES_BEATS.sofa.due = () => false;`); // SUN-MEN-EARLY-01: it comes among these, and has a check of its own
const run = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { ${body} })())`, 60_000));

const out = run(`
  const bad = [];
  const orders = name => {
    const { entries, always, draw } = EVENT_GROUPS[name];
    if (!draw) return eventOrders(name).filter(o => o.split("-").length === Object.keys(entries).length && o.split("-").every(k => entries[k])); // SUN-OTHER-FOUR-01: the other orders of the late calls have a check of their own
    // SUN-EARLY-EVENTS-01: over a thousand can be drawn; every fifteenth of them, and all that hold only the first four
    return eventOrders(name).filter(o => o.split("-").length === draw && always.every(k => o.split("-").includes(k)))
      .filter((o, i) => i % 15 === 0 || o.split("-").every(k => ["power", "stores", "coolant", "seal"].includes(k)));
  };
  const pay = c => (!c.alive || isAlive(c.alive)) && (!c.requires || meetsRequirements(c.requires)) && canAffordEffects(c.effects);
  const fresh = () => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 90, cohesion: 90, supplies: 90 }); };
  // Walk from one entry to the group's exit. Never an answer that kills: those have their own checks.
  const walk = (name, from) => {
    const group = EVENT_GROUPS[name], seen = [], ids = Object.values(group.entries);
    showScene(from);
    for (let i = 0; i < 40; i++) {
      if (ids.includes(state.scene) && seen[seen.length - 1] !== state.scene) seen.push(state.scene);
      if (!ids.includes(state.scene) && !/^(act3_lethal|prom_|mira_root|course_test|cold_night)/.test(state.scene)) return [seen, state.scene];
      const c = weighedChoices(state.scene, scenes[state.scene].choices).filter(pay).find(x => !/_end$/.test(x.next));
      if (!c) { bad.push("no way on from " + state.scene); return [seen, state.scene]; }
      makeChoice(c);
    }
    return [seen, "lost"];
  };
  const names = { act1: "power_crisis", calls: "tomas_break" };
  const calls = extra => { fresh(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; Object.assign(state.flags, { vault_sacrifice: "living", ship_memory: "jury_rig", coolant: "split" }, extra || {}); };
  // A. the written order, with nothing drawn
  fresh(); Math.random = () => 0.99;
  let written = walk("act1", "power_crisis"); if (written[0].join() !== "power_crisis,private_stores,coolant_trade,seal_or_food" || written[1] !== "time_pass") bad.push("written act1 " + written);
  if (state.flags.act1_left || state.flags.act1_now) bad.push("the written order writes flags");
  calls(); written = walk("calls", "tomas_break"); const after = written[1];
  if (written[0].join() !== Object.values(EVENT_GROUPS.calls.entries).join()) bad.push("written calls " + written);
  // B. every order
  let walked = 0;
  for (const name of ["act1", "calls"]) for (const order of orders(name)) for (const promised of name === "calls" ? [false, true] : [false]) {
    if (name === "act1") { fresh(); if (order.includes("plants")) state.flags.orders = "big"; } else calls(); // SUN-BIG-ORDERS-01: the plants are an event only there
    if (promised) Object.assign(state.promises, { elias: "made", mira: "made" });
    state.flags[EVENT_GROUPS[name].left] = order;
    const [seen, exit] = walk(name, names[name]);
    const want = order.split("-").map(k => EVENT_GROUPS[name].entries[k]);
    if (seen.filter((s, i) => seen.indexOf(s) === i).join() !== want.join() || new Set(seen).size !== want.length) bad.push(order + " played " + seen);
    if (exit !== (name === "act1" ? "time_pass" : after)) bad.push(order + " comes out at " + exit);
    if (state.flags[EVENT_GROUPS[name].left] !== "none" || state.flags[EVENT_GROUPS[name].now]) bad.push(order + " leaves " + JSON.stringify(state.flags));
    if (promised && (state.promises.elias === "made" || state.promises.mira === "made")) bad.push(order + " skips a promise");
    walked++;
  }
  // C. the dead are passed over
  for (const order of orders("calls")) for (const who of ["tomas", "elias", "mira"]) {
    calls({ calls_left: order }); kill(who, "test");
    const [seen, exit] = walk("calls", who === "tomas" ? "act3_lethal_elias_order" : "tomas_break");
    const want = order.split("-").filter(k => k !== who).map(k => EVENT_GROUPS.calls.entries[k]);
    if (seen.join() !== want.join() || exit !== after) bad.push(order + " without " + who + " played " + seen + " to " + exit);
    walked++;
  }
  // D. the floor
  for (const low of Object.keys(EVENT_ORDER_FLOOR)) {
    fresh(); state.flags.act1_left = "seal-coolant-stores-power"; state[low] = EVENT_ORDER_FLOOR[low] - 1;
    showScene("power_crisis"); if (state.scene !== "power_crisis") bad.push("low " + low + " opens on " + state.scene);
  }
  // E. a reload in the middle, and the import check
  fresh(); state.flags.act1_left = "seal-power-coolant-stores"; showScene("power_crisis");
  if (state.scene !== "seal_or_food") bad.push("order not followed: " + state.scene);
  persistSave({ silent: true }); const held = JSON.stringify(state.flags); Math.random = () => { throw new Error("a reload rerolls"); };
  loadGame(); if (state.scene !== "seal_or_food" || JSON.stringify(state.flags) !== held) bad.push("a reload moves on: " + state.scene);
  const snap = JSON.parse(JSON.stringify(snapshotState()));
  if (!validImportedSnapshot(snap)) bad.push("a real order does not import");
  for (const wrong of ["seal-seal", "power-vess", "", "none-power"]) { snap.flags.act1_left = wrong; if (validImportedSnapshot(snap)) bad.push("imports " + wrong); }
  // F. what the first call says
  for (const order of orders("act1")) {
    fresh(); state.flags.act1_left = order; const says = scenes.lead_together.choices[0].text;
    if (/engineering/.test(says) !== order.startsWith("power")) bad.push(order + " says " + says);
  }
  return { bad, walked };`);
assert.deepEqual(out.bad, []);

const total = { ended: 0, bad: [], act1: {}, calls: {} };
// Every start has seeds of its own, so four hundred runs draw as many different orders as twelve hundred with the same ones did.
for (const [n, terms] of ["", "hull", "stores", "all"].entries()) for (let from = n * 100 + 1; from <= n * 100 + 100; from += 10) { // ten at a time: thirty ran over the five seconds one call may take
  const part = run(`
    const t = { ended: 0, bad: [], act1: {}, calls: {} };
    for (let seed = ${from}; seed < ${from} + 10; seed++) {
      const rnd = seededRandom(seed * 7919);
      cancelCinematic(); localStorage.clear(); resetRunState(); document.getElementById("ending-title").textContent = "";
      Math.random = rnd; beginFreshCampaign({ persist: false });
      if ("${terms}") applyRunTerms("${terms}");
      for (let i = 0; i < 700 && !document.getElementById("ending-title").textContent; i++) {
        const buttons = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick);
        if (!buttons.length) { t.bad.push("${terms} " + seed + " stuck at " + state.scene); break; }
        buttons[Math.floor(rnd() * buttons.length)].onclick();
      }
      if (document.getElementById("ending-title").textContent) t.ended++;
      for (const [name, group] of Object.entries(EVENT_GROUPS)) {
        const ids = Object.values(group.entries).filter(id => id !== "hydroponics"), seen = runBacklog.entries.map(e => e.s).filter(s => ids.includes(s));
        if (new Set(seen).size !== seen.length) t.bad.push("${terms} " + seed + " plays twice: " + seen);
        if (name === "act1" ? seen.length !== group.draw || !seen.includes("seal_or_food") : ["elias", "mira"].some(k => isAlive(k) && !seen.includes(group.entries[k]))) t.bad.push("${terms} " + seed + " misses one: " + seen);
        t[name][seen.join()] = 1;
      }
    }
    return t;`);
  total.ended += part.ended; total.bad.push(...part.bad); Object.assign(total.act1, part.act1); Object.assign(total.calls, part.calls);
}
assert.deepEqual(total.bad, []);
assert.equal(total.ended, 400);
assert.ok(Object.keys(total.act1).length > 200, `the first act keeps changing: ${Object.keys(total.act1).length} orders in ${total.ended} runs`);
assert.equal(new Set(Object.keys(total.act1).join().split(",")).size, 9, "every first-act event comes up");
console.log(`PASS sun-playerflow-event-order: ${out.walked} orders walked; ${total.ended} runs end; ${Object.keys(total.act1).length} first-act and ${Object.keys(total.calls).length} late orders seen`);
