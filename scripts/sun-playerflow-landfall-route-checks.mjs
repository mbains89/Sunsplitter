// SUN-LANDFALL-ROUTE-01 (L-051, ROADMAP §14A Wave 3) — Landfall as a route.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. a hold order that will not end in Landfall reaches its ending without one route screen,
//      and the route writes nothing on that run;
//   2. every path through the route ends in Landfall, starting from the lowest numbers the ending
//      allows, with an affordable choice on every screen;
//   3. nobody dead or never recovered speaks, appears or is offered, for every cast;
//   4. a partner is offered only when living, aboard, and not wronged by a broken promise, and the
//      hour cannot be entered for anybody else;
//   5. every stop on the route survives Continue, and an old save parked on the ending keeps its text;
//   6. the plates are people-free ones already in the tree.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const ROUTE = ["landfall_window", "landfall_ground", "landfall_night", "landfall_night_hour", "lead_tonight", "landfall_threshold",
  "winter_first", "winter_name", "winter_door", "winter_cold", "winter_out", "winter_cradle", "year_begin"]; // SUN-FIRST-WINTER-01. SUN-PLANET-YEAR-01: this route stops at its first screen; the year has a check of its own
const PLATES = {
  get lead_tonight() { return this.landfall_night_hour; }, // SUN-WHO-LEADS-01: the hour's own
  landfall_window: "images/dark_planet.jpg",
  landfall_ground: "images/landfall_ground.jpg",
  landfall_night: "images/observation_bridge_alt_3.jpg",
  landfall_night_hour: ["images/art_r2_empty_berths.jpg", "images/afterglow_vess.jpg", "images/pursuit_sela.jpg", "images/night_amara.jpg", "images/amara_tomas_afterglow.jpg", "images/vess_amara_covering.jpg"], // SUN-NIGHT-PICTURES-01: the partner's own, matched in the several-partners check
  landfall_threshold: "images/abandoned_sealed.jpg",
  winter_first: "images/bridge_in_cloud.jpg",
  winter_name: "images/corridor_in_mist.jpg",
  winter_door: "images/berth_door_ajar.jpg", // SUN-WINTER-COUPLES-01
  winter_cold: "images/bridge_in_cloud.jpg",
  winter_out: "images/ending_landfall_ice.jpg",
  winter_cradle: "images/vault.jpg",
  year_begin: "images/ending_landfall_ice.jpg"
};
const CAST = ["lena", "mira", "jiro", "elias", "amara", "tomas", "sela", "vess"];

function vmSetup(cast) {
  globalThis.__lf = {
    // A run on the last orders that will end in Landfall, at the ending's own floors unless told otherwise.
    start(o = {}) {
      localStorage.clear(); resetRunState();
      const s = { survivors: 6, cohesion: 50, embryos: 65, integrity: 35, supplies: 0, ...o.stats };
      Object.assign(state, s);
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) if (!state.dead.includes(who)) state.dead.push(who);
      Object.assign(state.flags, { leadership: "together", final: "hold" }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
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
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 180_000));

// 1. Runs that are not landing.
const others = run((route) => {
  const L = globalThis.__lf, out = [];
  const cases = {
    "hull below the floor": { stats: { integrity: 34 } },
    "too few survivors": { stats: { survivors: 5 } },
    "low cohesion": { stats: { cohesion: 49 } },
    "vault below the floor": { stats: { embryos: 64 } },
    "vented": { flags: { crisis: "vent" } },
    "living priority": { flags: { vault_sacrifice: "living" } },
    "no shared leadership": { flags: { leadership: "alone" } }
  };
  for (const [name, o] of Object.entries(cases)) {
    L.start(o);
    const before = JSON.stringify([state.flags, state.memories, state.integrity, state.supplies, state.cohesion]);
    showScene("landfall_window");
    out.push({ name, scene: state.scene, title: L.ending(), same: before === JSON.stringify([state.flags, state.memories, state.integrity, state.supplies, state.cohesion]),
      visited: (state.history || []).filter(id => route.includes(id)) });
  }
  return out;
}, ROUTE);
for (const r of others) {
  assert.equal(r.scene, "order_out", `${r.name}: a run that is not landing stopped at ${r.scene}`);
  assert.notEqual(r.title, "Landfall", `${r.name}: ended in Landfall`);
  assert.ok(r.same, `${r.name}: the redirect changed the run`);
  assert.deepEqual(r.visited, [], `${r.name}: a route screen was recorded`);
}
const gates = run(() => {
  const L = globalThis.__lf; const seen = {};
  for (const memory of ["quiet", "proper_seal", "jury_rig", "open_wound"]) {
    L.start({ stats: { integrity: 80, supplies: 40 }, flags: { ship_memory: memory, final: undefined } });
    for (const who of ["jiro", "mira"]) state.trust[who] = 90;
    showScene("final_choice");
    seen[memory] = L.choices().filter(c => c.flag && c.flag.final === "hold").map(c => c.next);
  }
  L.start(); state.scene = "patch_fails";
  seen.patch = L.choices().filter(c => c.flag.final === "hold").map(c => c.next);
  return seen;
});
for (const [k, next] of Object.entries(gates)) {
  assert.ok(next.length, `${k}: no hold order offered`);
  const want = k === "jury_rig" || k === "open_wound" ? "patch_fails" : "landfall_window";
  assert.ok(next.every(n => n === want), `${k}: hold goes to ${next}`);
}

// 2, 3. Every path, for every cast of dead, and separately of never recovered. The cost-bearing paths
// are open only in the richer start; the floor start proves there is always a way through.
const paths = run((route, plates) => {
  const L = globalThis.__lf, errors = [], sites = new Set(), firsts = new Set(), passes = new Set(), nights = new Set(), winter = new Set();
  let arrivals = 0, count = 0, screens = 0;
  const NAME = { lena: "Lena", mira: "Mira", jiro: "Jiro", elias: "Elias", amara: "Amara", tomas: "Tomas", sela: "Sela", vess: "Vess" };
  // The lines where an absent person may be named: a possession, and the roll of the dead.
  const allowed = [/Jiro's corridor is on the board, in his own figures\./g, /You stop (?:once|[a-z]+ times), and say [^.]*\./g, /read the dead out to it: [^.]*\./g, /(?:Hang it|It's) on [A-Z][a-z]+'s cabin/g];
  const absent = (html, where, gone) => {
    let t = html; for (const re of allowed) t = t.replace(re, "");
    for (const who of gone) if (t.includes(NAME[who])) errors.push(`${where}: ${who} is gone and still in the text`);
  };
  // SUN-FIRST-WINTER-01: one landing in forty-one plays the winter. The others go past it, as a run with nobody first out of
  // the hatch does, before its screen is drawn: drawing it nine thousand times took longer than everything else here.
  const winterEnter = scenes.winter_first.onEnter;
  scenes.winter_first.onEnter = () => arrivals++ % 41 ? "ending_check" : winterEnter();
  const walk = (label, gone) => {
    const here = state.scene;
    if (here === "ending_check") {
      count++;
      if (L.ending() !== "Landfall") errors.push(`${label}: ended in ${L.ending()}`);
      const text = L.endingText();
      if (!text.includes("The Sunsplitter is down.")) errors.push(`${label}: ending does not cite the route`);
      if (/undefined|null|\[object/.test(text)) errors.push(`${label}: broken ending text`);
      if (state.flags.winter_cradle && !text.includes("It has been forty days.")) errors.push(`${label}: the ending forgets the winter`);
      if (state.flags.winter_cradle) absent(text.split("It has been forty days.")[1].split("This run lost")[0].split("\n\n").slice(0, 4).join(" "), `${label}/ending, winter`, gone);
      sites.add(state.flags.landfall_site); firsts.add(state.flags.landfall_first); passes.add(state.flags.landfall_pass); nights.add(state.flags.landfall_night);
      return;
    }
    if (!route.includes(here)) { errors.push(`${label}: left the route at ${here}`); return; }
    screens++;
    const html = L.text(), choices = L.choices();
    if (/undefined|null|\[object/.test(html)) errors.push(`${label}/${here}: broken text`);
    if (![].concat(plates[here]).includes(resolveSceneImage(here, scenes[here]))) errors.push(`${here}: plate changed`);
    absent(html, `${label}/${here}`, gone);
    if (!landfallAhead()) errors.push(`${label}/${here}: no longer landing`);
    const open = choices.filter(c => L.open(c) && !(c.flag && c.flag.year === "go"));
    if (!open.length) errors.push(`${label}/${here}: no way on`);
    for (const c of choices) {
      absent(c.text, `${label}/${here} order`, gone);
      for (const line of L.replies(c)) {
        if (typeof line === "object" && gone.includes(line.who)) errors.push(`${label}/${here}: ${line.who} answers and is gone`);
        absent(typeof line === "object" ? line.text : line, `${label}/${here} reply`, gone);
      }
      if (["survivors", "embryos"].some(k => c.effects && k in c.effects) || c.lean) errors.push(`${here}: an order touches the ending's gate`);
    }
    const saved = JSON.stringify(snapshotState());
    // The winter has no costs, so each way in takes one way through it, a different one each time.
    const ways = /^winter_/.test(here) ? [open[screens % open.length]] : open;
    if (/^winter_/.test(here)) open.forEach(c => winter.add(c.flag[here === "winter_first" ? "winter_built" : here] + (here === "winter_cold" && c.flag.winter_cold === "built" ? " " + state.flags.winter_built : "")));
    ways.forEach(c => {
      const save = JSON.parse(saved);
      Object.assign(state, JSON.parse(saved));
      state.flags = save.flags;
      makeChoice(L.choices().find(x => x.text === c.text));
      walk(label, gone);
    });
  };
  const romance = ["lena", "mira", "amara", "sela", "vess"];
  for (let mask = 0; mask < 256; mask++) {
    const gone = L.cast.filter((_, i) => mask >> i & 1);
    // Every cast at the floor; every path with money to spend for casts of up to one gone, plus all gone.
    const rich = gone.length <= 1 || gone.length === 8;
    for (const kind of ["dead", "missing"]) for (const stats of rich ? [{}, { integrity: 60, supplies: 30 }] : [{}]) {
      if (kind === "missing" && !gone.every(who => who in state.recovered)) continue;
      L.start({ stats, [kind]: gone, romance: rich ? romance : ["lena"] });
      showScene("landfall_window");
      walk(`${kind}:${gone.join("+") || "none"}`, gone);
    }
  }
  scenes.winter_first.onEnter = winterEnter;
  return { count, screens, errors: [...new Set(errors)].slice(0, 20), sites: [...sites], firsts: [...firsts], passes: [...passes], nights: [...nights], winter: [...winter] };
}, ROUTE, PLATES);
assert.deepEqual(paths.errors, [], paths.errors.join("\n"));
assert.deepEqual(paths.sites.sort(), ["basin", "shelf"]);
assert.deepEqual(paths.passes.sort(), ["centre", "edge", "stores"]);
assert.deepEqual(paths.firsts.sort(), ["dead", "lamp", "noor", "walk"]);
assert.deepEqual(paths.nights.sort(), ["all", "amara", "lena", "mira", "sela", "vess", "walk", "watch"]);

assert.deepEqual(paths.winter.sort(), ["amara", "asked", "built garden", "built hall", "built porch", "dark", "dig", "elias", "garden", "hall", "hers", "jiro", "lena", "mira", "names", "none", "noor", "open", "ours", "porch", "sela", "stay", "tomas", "turns", "vess", "wait"]);

// 4. Partners.
const partners = run(() => {
  const L = globalThis.__lf, out = {};
  const offers = o => { L.start(o); showScene("landfall_night"); return L.choices().filter(c => c.next === "landfall_night_hour").map(c => c.flag.landfall_night); };
  out.none = offers({});
  for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
    out[who] = offers({ romance: [who] });
    out[who + " dead"] = offers({ romance: [who], dead: [who] });
    out[who + " wronged"] = offers({ romance: [who], promises: { [who]: "broken" } });
  }
  out.both = offers({ romance: ["amara_tomas"] });
  out["both, Tomas dead"] = offers({ romance: ["amara_tomas"], dead: ["tomas"] });
  out["both, Tomas wronged"] = offers({ romance: ["amara_tomas"], promises: { tomas: "broken" } });
  out.hours = {};
  for (const who of ["lena", "mira", "amara", "sela", "vess", "amara_tomas"]) {
    L.start({ romance: [who], flags: { landfall_night: who } }); const m = state.memories.length;
    showScene("landfall_night_hour");
    out.hours[who] = [state.scene, L.text().length > 600, state.memories.length - m];
  }
  L.start({ flags: { landfall_night: "lena" } }); showScene("landfall_night_hour");
  out.stranger = state.scene;
  return out;
});
for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
  assert.deepEqual(partners[who], [who]);
  assert.deepEqual(partners[who + " dead"], [], `${who} is dead and offered`);
  assert.deepEqual(partners[who + " wronged"], [], `${who} was wronged and offered`);
}
assert.deepEqual(partners.none, []);
assert.deepEqual(partners.both, ["amara_tomas"]);
assert.deepEqual(partners["both, Tomas dead"], []);
assert.deepEqual(partners["both, Tomas wronged"], []);
for (const [who, got] of Object.entries(partners.hours)) assert.deepEqual(got, ["landfall_night_hour", true, 1], `${who}: ${got}`);
assert.equal(partners.stranger, "landfall_threshold");

// 5. Continue at every stop, and an ending saved before the route existed.
const saves = run((route) => {
  const L = globalThis.__lf, out = [];
  for (const stop of route) {
    L.start({ stats: { integrity: 60, supplies: 30 }, romance: ["lena"], flags: { landfall_night: "lena", lead_from: "landfall_night_hour", landfall_pass: "edge", landfall_site: "shelf", landfall_first: "noor", winter_built: "hall", winter_name: "wednesday", ...(stop === "year_begin" ? { winter_cradle: "wait" } : {}) } });
    showScene(stop);
    if (!persistSave()) { out.push([stop, "not saved"]); continue; }
    const before = JSON.stringify(state), html = L.text();
    resetRunState(); state.supplies = 1;
    out.push([stop, resumeGame() === true && state.scene === stop && JSON.stringify(state) === before && L.text() === html]);
  }
  L.start(); showScene("ending_check");
  const old = L.endingText();
  return { out, title: L.ending(), old: old.includes("Against every probability") && !old.includes("The Sunsplitter is down.") };
}, ROUTE);
for (const [stop, ok] of saves.out) assert.equal(ok, true, `Continue at ${stop}: ${ok}`);
assert.equal(saves.title, "Landfall");
assert.ok(saves.old, "an ending with no route behind it lost its old text");

for (const plate of Object.values(PLATES).flat()) assert.ok(existsSync(resolve(ROOT, plate)), `${plate} is missing`);
console.log(`PASS landfall route: ${paths.count} landings over ${paths.screens} screens, ${others.length} other hold runs untouched, partners, Continue at ${ROUTE.length} stops`);
