// SUN-YELLOW-CIRCLE-ROUTE-01 (L-051, ROADMAP §14A Wave 3) — The Yellow Circle as a route.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. an order that will not end in The Yellow Circle reaches its ending without one route screen,
//      and the route writes nothing on that run;
//   2. every path through the route ends in The Yellow Circle, starting from the lowest numbers the ending
//      allows, with an affordable choice on every screen;
//   3. nobody dead or never recovered speaks, appears or is offered, for every cast;
//   4. a partner is offered only when living, aboard, and not wronged by a broken promise, and the
//      hour cannot be entered for anybody else;
//   5. every stop on the route survives Continue, and an old save parked on the ending keeps its text;
//   6. the plates are the declared ones, already in the tree; only Sela, living by the gate, is in any.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const ROUTE = ["circle_count", "circle_brush", "circle_table", "circle_evening", "circle_evening_hour", "lead_tonight", "circle_log"];
const PLATES = {
  get lead_tonight() { return this.circle_evening_hour; }, // SUN-WHO-LEADS-01: the hour's own
  circle_count: "images/quiet_sela.jpg",
  circle_brush: "images/sun_drawing_adult.jpg",
  circle_table: "images/hydroponics.jpg",
  circle_evening: "images/corridor_variant_2.jpg",
  circle_evening_hour: ["images/art_r2_empty_berths.jpg", "images/rear_vess.jpg", "images/pursuit_mira.jpg", "images/evening_sela.jpg", "images/amara_tomas_2.jpg", "images/vess_amara_covering.jpg"], // SUN-NIGHT-PICTURES-01: the partner's own, matched in the several-partners check
  circle_log: "images/observation_bridge_alt_3.jpg"
};
const CAST = ["lena", "mira", "jiro", "elias", "amara", "tomas", "sela", "vess"];

function vmSetup(cast) {
  globalThis.__yc = {
    // A run on the last orders that will end in The Yellow Circle, at the ending's own floors unless told otherwise.
    start(o = {}) {
      localStorage.clear(); resetRunState();
      const s = { survivors: 6, cohesion: 50, embryos: 5, integrity: 5, supplies: 0, ...o.stats };
      Object.assign(state, s);
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) if (!state.dead.includes(who)) state.dead.push(who);
      Object.assign(state.flags, { sela_attention: "present", final: "endure" }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
      state.ideology.living = 12; state.ideology.future = 0;
      if (!o.unspoken) mark("sela", "spoken");
      return snapshotState();
    },
    text: () => document.getElementById("story").innerHTML,
    ending: () => document.getElementById("ending-title").textContent,
    endingText: () => document.getElementById("ending-text").textContent,
    choices() { const c = scenes[state.scene].choices; return typeof c === "function" ? c() : c; },
    open: c => (!c.requires || meetsRequirements(c.requires)) && (!c.effects || canAffordEffects(c.effects)) && (!c.alive || isAlive(c.alive)),
    replies: c => [].concat(typeof c.reply === "function" ? c.reply() : c.reply || []),
    cast
  };
}

const rt = loadGame(ROOT);
rt.evaluate(`(${vmSetup})(${JSON.stringify(CAST)})`);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));

// 1. Runs that end elsewhere.
const others = run((route) => {
  const L = globalThis.__yc, out = [];
  const cases = {
    "Sela dead": { dead: ["sela"] },
    "Sela never spoken to": { unspoken: true },
    "Sela ignored": { flags: { sela_attention: "ignored" } },
    "marks scrubbed": { flags: { sun_doctrine: "scrubbed" } },
    "too few survivors": { stats: { survivors: 5 } },
    "low cohesion": { stats: { cohesion: 49 } },
    "vented": { flags: { crisis: "vent" } },
    "vault first": { flags: { vault_sacrifice: "future" } }
  };
  for (const [name, o] of Object.entries(cases)) for (const final of ["endure", "comfort"]) {
    L.start({ ...o, flags: { ...o.flags, final } });
    const before = JSON.stringify([state.flags, state.memories, state.integrity, state.supplies, state.cohesion]);
    showScene("circle_count");
    out.push({ name: `${name}, ${final}`, scene: state.scene, title: L.ending(), same: before === JSON.stringify([state.flags, state.memories, state.integrity, state.supplies, state.cohesion]),
      visited: (state.history || []).filter(id => route.includes(id)) });
  }
  return out;
}, ROUTE);
for (const r of others) {
  assert.equal(r.scene, "order_out", `${r.name}: a run that ends elsewhere stopped at ${r.scene}`);
  assert.notEqual(r.title, "The Yellow Circle", `${r.name}: ended in The Yellow Circle`);
  assert.ok(r.same, `${r.name}: the redirect changed the run`);
  assert.deepEqual(r.visited, [], `${r.name}: a route screen was recorded`);
}
const gates = run(() => {
  const L = globalThis.__yc; const seen = {};
  for (const debt of [false, true]) {
    L.start({ stats: { integrity: 80, supplies: 40 }, flags: { final: undefined } });
    if (debt) for (const who of ["lena", "amara", "tomas"]) state.trust[who] = 0;
    showScene("final_choice");
    for (const c of L.choices()) if (c.flag && ["comfort", "endure"].includes(c.flag.final)) (seen[c.flag.final] ||= []).push(c.next);
  }
  L.start({ flags: { final: "hold" } }); showScene("landfall_window");
  seen.hold = [state.scene];
  return seen;
});
for (const final of ["comfort", "endure", "hold"]) {
  assert.ok(gates[final]?.length, `${final}: not offered`);
  assert.ok(gates[final].every(n => n === "circle_count"), `${final}: goes to ${gates[final]}`);
}

// 2, 3. Every path, for every cast of dead, and separately of never recovered. The cost-bearing paths
// are open only in the richer start; the floor start proves there is always a way through.
const paths = run((route, plates) => {
  const L = globalThis.__yc, errors = [], seen = {};
  let count = 0, screens = 0;
  const NAME = { lena: "Lena", mira: "Mira", jiro: "Jiro", elias: "Elias", amara: "Amara", tomas: "Tomas", sela: "Sela", vess: "Vess" };
  // The lines where an absent person may be named: Tomas missing Amara, and the Commander saying the dead.
  const allowed = [/Amara would've told me I was wrong, and I'd have liked to hear it\./g, /^.*You say (?:them|it) slowly, because she always has\./g];
  const absent = (html, where, gone) => {
    let t = html; for (const re of allowed) t = t.replace(re, "");
    for (const who of gone) if (t.includes(NAME[who])) errors.push(`${where}: ${who} is gone and still in the text`);
  };
  let turn = 0, every = true;
  const walk = (label, gone) => {
    const here = state.scene;
    if (here === "ending_check") {
      count++;
      if (L.ending() !== "The Yellow Circle") errors.push(`${label}: ended in ${L.ending()}`);
      const text = L.endingText();
      if (!/The log |blank line in the log/.test(text)) errors.push(`${label}: ending does not cite the route`);
      if (/undefined|null|\[object/.test(text)) errors.push(`${label}: broken ending text`);
      for (const k of ["circle_rule", "circle_hand", "circle_table", "circle_evening", "circle_log"]) (seen[k] ||= {})[state.flags[k]] = 1;
      return;
    }
    if (!route.includes(here)) { errors.push(`${label}: left the route at ${here}`); return; }
    screens++;
    const html = L.text(), choices = L.choices();
    if (/undefined|null|\[object/.test(html)) errors.push(`${label}/${here}: broken text`);
    if (![].concat(plates[here]).includes(resolveSceneImage(here, scenes[here]))) errors.push(`${here}: plate changed`);
    absent(html, `${label}/${here}`, gone);
    if (!canYellowCircle()) errors.push(`${label}/${here}: no longer ahead`);
    const open = choices.filter(L.open);
    if (!open.length) errors.push(`${label}/${here}: no way on`);
    for (const c of choices) {
      absent(c.text, `${label}/${here} order`, gone);
      for (const line of L.replies(c)) {
        if (typeof line === "object" && gone.includes(line.who)) errors.push(`${label}/${here}: ${line.who} answers and is gone`);
        absent(typeof line === "object" ? line.text : line, `${label}/${here} reply`, gone);
      }
      if (c.lean || c.mark || c.affinity || c.trust || (c.effects && ("survivors" in c.effects || c.effects.cohesion < 0))) errors.push(`${here}: an order touches the ending's gate`);
    }
    const saved = JSON.stringify(snapshotState());
    // The whole cast walks every combination. Other casts read every order on every screen and follow one
    // of them, a different one for each cast, plus every partner.
    open.filter((c, i) => every || c.tag === "private" || i === (turn + route.indexOf(here)) % open.length).forEach(c => {
      const save = JSON.parse(saved);
      Object.assign(state, JSON.parse(saved));
      state.flags = save.flags;
      makeChoice(L.choices().find(x => x.text === c.text));
      walk(label, gone);
    });
  };
  const romance = ["lena", "mira", "amara", "sela", "vess"];
  const others = L.cast.filter(who => who !== "sela"); // living by the gate
  for (let mask = 0; mask < 128; mask++) {
    const gone = others.filter((_, i) => mask >> i & 1);
    // Every cast at the floor with one partner. Every partner and every paid order for the whole cast,
    // for each one gone, and for all gone.
    const rich = gone.length <= 1 || gone.length === 7;
    const final = ["endure", "comfort", "hold"][mask % 3];
    for (const kind of ["dead", "missing"]) for (const full of rich ? [false, true] : [false]) {
      if (kind === "missing" && !gone.every(who => who in state.recovered)) continue;
      L.start({ stats: full ? { supplies: 30 } : {}, [kind]: gone, romance: full ? romance : ["sela"], flags: { final } });
      showScene(final === "hold" ? "landfall_window" : "circle_count");
      turn = mask; every = !gone.length && kind === "dead";
      walk(`${kind}:${gone.join("+") || "none"}`, gone);
    }
  }
  return { count, screens, errors: [...new Set(errors)].slice(0, 20), seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, Object.keys(v).sort()])) };
}, ROUTE, PLATES);
assert.deepEqual(paths.errors, [], paths.errors.join("\n"));
assert.deepEqual(paths.seen, {
  circle_rule: ["better", "thumb", "worse"], circle_hand: ["lamp", "names", "paint"], circle_table: ["feast", "knife", "said"], // SUN-SELA-ARC-01
  circle_evening: ["all", "amara", "lena", "mira", "sela", "sleep", "vess", "yellow"], circle_log: ["blank", "count", "names", "nothing"]
});

// 4. Partners.
const partners = run(() => {
  const L = globalThis.__yc, out = {};
  const offers = o => { L.start(o); showScene("circle_evening"); return L.choices().filter(c => c.next === "circle_evening_hour").map(c => c.flag.circle_evening); };
  out.none = offers({});
  for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
    out[who] = offers({ romance: [who] });
    if (who !== "sela") out[who + " dead"] = offers({ romance: [who], dead: [who] });
    out[who + " wronged"] = offers({ romance: [who], promises: { [who]: "broken" } });
  }
  out.both = offers({ romance: ["amara_tomas"] });
  out["both, Tomas dead"] = offers({ romance: ["amara_tomas"], dead: ["tomas"] });
  out["both, Tomas wronged"] = offers({ romance: ["amara_tomas"], promises: { tomas: "broken" } });
  out.hours = {};
  for (const who of ["lena", "mira", "amara", "sela", "vess", "amara_tomas"]) {
    L.start({ romance: [who], flags: { circle_evening: who } }); const m = state.memories.length;
    showScene("circle_evening_hour");
    out.hours[who] = [state.scene, L.text().length > 600, state.memories.length - m];
  }
  L.start({ flags: { circle_evening: "lena" } }); showScene("circle_evening_hour");
  out.stranger = state.scene;
  return out;
});
for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
  assert.deepEqual(partners[who], [who]);
  if (who !== "sela") assert.deepEqual(partners[who + " dead"], [], `${who} is dead and offered`);
  assert.deepEqual(partners[who + " wronged"], [], `${who} was wronged and offered`);
}
assert.deepEqual(partners.none, []);
assert.deepEqual(partners.both, ["amara_tomas"]);
assert.deepEqual(partners["both, Tomas dead"], []);
assert.deepEqual(partners["both, Tomas wronged"], []);
for (const [who, got] of Object.entries(partners.hours)) assert.deepEqual(got, ["circle_evening_hour", true, 1], `${who}: ${got}`);
assert.equal(partners.stranger, "circle_log");

// 5. Continue at every stop, and an ending saved before the route existed.
const saves = run((route) => {
  const L = globalThis.__yc, out = [];
  for (const stop of route) {
    L.start({ stats: { supplies: 30 }, romance: ["lena"], flags: { circle_evening: "lena", lead_from: "circle_evening_hour", circle_rule: "none", circle_hand: "paint", circle_table: "said" } });
    showScene(stop);
    if (!persistSave()) { out.push([stop, "not saved"]); continue; }
    const before = JSON.stringify(state), html = L.text();
    resetRunState(); state.supplies = 1;
    out.push([stop, resumeGame() === true && state.scene === stop && JSON.stringify(state) === before && L.text() === html]);
  }
  L.start(); showScene("ending_check");
  const old = L.endingText();
  return { out, title: L.ending(), old: old.includes("Nobody has asked you about it this week.") && !/The log |blank line in the log/.test(old) };
}, ROUTE);
for (const [stop, ok] of saves.out) assert.equal(ok, true, `Continue at ${stop}: ${ok}`);
assert.equal(saves.title, "The Yellow Circle");
assert.ok(saves.old, "an ending with no route behind it lost its old text");

for (const plate of Object.values(PLATES).flat()) assert.ok(existsSync(resolve(ROOT, plate)), `${plate} is missing`);
console.log(`PASS yellow circle route: ${paths.count} endings over ${paths.screens} screens, ${others.length} other runs untouched, partners, Continue at ${ROUTE.length} stops`);
