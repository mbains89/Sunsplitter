// SUN-OUTSIDE-SHIFT-01 (L-064) — one shift on the outer hull.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the hub offers the job once, only while the hull or the stores are low;
//   2. for every companion, every order can be taken, pays exactly what it says, and returns to the hub;
//   3. the shift always has a free order, so empty stores never trap the player outside;
//   4. nobody dead or never recovered is offered, and only the companion is named out there;
//   5. the lock is offered only with a living partner whose promise is not broken, and cannot be entered otherwise;
//   6. every screen survives Continue, and the last orders remember the plates.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const CAST = Object.keys(NAMES);
const PARTNERS = ["lena", "mira", "amara", "sela", "vess"];

const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`(${() => {
  globalThis.__os = {
    start(o = {}) {
      localStorage.clear(); resetRunState();
      for (const who of Object.keys(state.recovered)) state.recovered[who] = !(o.missing || []).includes(who);
      for (const who of o.dead || []) state.dead.push(who);
      Object.assign(state, { integrity: 40, supplies: 30 }, o.stats);
      Object.assign(state.flags, { vault_sacrifice: "split" }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
    },
    text: () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\n"),
    choices() { const c = scenes[state.scene].choices; return (typeof c === "function" ? c() : c).filter(x => !x.alive || isAlive(x.alive)); },
    show(id) { document.getElementById("choices").children = []; showScene(id); },
    take(match) { const c = this.choices().find(x => x.text.includes(match)); if (!c) throw new Error(`no "${match}" on ${state.scene}`); document.getElementById("choices").children = []; makeChoice(c); return c; },
    enabled: () => document.getElementById("choices").children.filter(b => !b.disabled).length,
    reload() { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; return resumeGame(); }
  };
}})()`);

// 1.
const offers = run(() => {
  const O = globalThis.__os, seen = o => { O.start(o); O.show("act3_spine_next"); return O.choices().some(c => c.next === "outside_lock"); };
  return {
    lowHull: seen({ stats: { integrity: 70, supplies: 60 } }), lowStores: seen({ stats: { integrity: 90, supplies: 25 } }),
    sound: seen({ stats: { integrity: 71, supplies: 26 } }), done: seen({ flags: { outside_with: "mira" } }), refused: seen({ flags: { outside_with: "none" } })
  };
});
assert.deepEqual(offers, { lowHull: true, lowStores: true, sound: false, done: false, refused: false });

// 2, 3, 4 and 6, for every companion, with everyone else gone.
const walks = run((cast, names, partners) => {
  const O = globalThis.__os, out = [], errors = [];
  for (const who of cast) for (const alone of [false, true]) for (const work of ["nine", "four", "lockers"]) for (const end of ["say", "hush", "lock"]) {
    const partner = partners.includes(who), at = `${who} ${alone ? "alone " : ""}${work} ${end}`;
    if (end === "lock" && !partner) continue;
    O.start({ dead: alone ? cast.filter(w => w !== who && !["tomas", "jiro", "vess"].includes(w)) : [], missing: alone ? ["tomas", "jiro", "vess"].filter(w => w !== who) : [], romance: [who], flags: { vess_intimate: true } });
    const gone = alone ? cast.filter(w => w !== who) : [];
    const look = () => {
      const t = O.text();
      if (state.scene !== "outside_lock") for (const other of cast) if (other !== who && t.includes(names[other]) && !(who === "vess" && state.scene === "outside_cycle" && other === "tomas")) errors.push(`${at}: ${other} is named in ${state.scene}`);
      for (const c of O.choices()) for (const w of gone) if (c.text.includes(names[w])) errors.push(`${at}: ${w} is gone and offered`);
      if (O.enabled() !== O.choices().length) errors.push(`${at}: ${state.scene} has a dead button`);
    };
    O.show("outside_lock"); look();
    if (O.choices().length !== (alone ? 2 : cast.length + 1)) errors.push(`${at}: ${O.choices().length} choices at the lock`);
    O.take(`Ask ${names[who]}.`); look();
    const hull = O.text(); if (!O.reload() || O.text() !== hull) errors.push(`${at}: Continue changed the hull screen`);
    const before = [state.integrity, state.supplies], order = O.choices().find(c => c.flag.outside_weld === work);
    O.take(order.text);
    const paid = [state.integrity - before[0], state.supplies - before[1]];
    if (paid[0] !== (order.effects.integrity || 0) || paid[1] !== (order.effects.supplies || 0)) errors.push(`${at}: paid ${paid}`);
    look();
    if (!O.text().includes(names[who])) errors.push(`${at}: nobody is out there`);
    const last = end === "say" ? O.choices()[0] : end === "hush" ? O.choices()[1] : O.choices()[2];
    O.take(last.text);
    if (end === "lock") {
      if (state.scene !== "outside_cycle") errors.push(`${at}: the lock went to ${state.scene}`); look();
      if (state.memories.length !== 1) errors.push(`${at}: ${state.memories.length} memories`);
      O.take("Go in.");
    }
    const home = alone && who !== "vess" ? "vess_signal" : "act3_spine_next";
    if (state.scene !== home) errors.push(`${at}: came in at ${state.scene}`);
    out.push(at);
  }
  // Empty stores.
  O.start({ stats: { integrity: 12, supplies: 0 } }); O.show("outside_lock"); O.take("Ask Mira.");
  const empty = O.enabled();
  // Someone gone since.
  O.start({ dead: ["mira"], flags: { outside_with: "mira" } }); O.show("outside_hull"); if (state.scene !== "act3_spine_next") errors.push(`dead companion: ${state.scene}`);
  O.start({ dead: ["mira"], flags: { outside_with: "mira" } }); O.show("outside_dark"); if (state.scene !== "act3_spine_next") errors.push(`dead companion in the dark: ${state.scene}`);
  // Turning it down.
  O.start(); O.show("outside_lock"); O.take("Not this shift."); if (state.scene !== "act3_spine_next" || O.choices().some(c => c.next === "outside_lock")) errors.push("the job turned down came back");
  return { n: out.length, errors: errors.slice(0, 12), empty };
}, CAST, NAMES, PARTNERS);
assert.deepEqual(walks.errors, []);
assert.equal(walks.empty, 2, "with no stores the two free orders stay open");

// 5 and 6.
const late = run((partners) => {
  const O = globalThis.__os, out = {};
  const offered = o => { O.start(o); O.show("outside_dark"); return O.choices().some(c => c.next === "outside_cycle"); };
  for (const who of partners) out[who] = {
    partner: offered({ flags: { outside_with: who, vess_intimate: true }, romance: [who] }), stranger: offered({ flags: { outside_with: who } }),
    broken: offered({ flags: { outside_with: who, vess_intimate: true }, romance: [who], promises: { [who]: "broken" } }),
    uninvited: (O.start({ flags: { outside_with: who } }), O.show("outside_cycle"), state.scene)
  };
  out.pending = offered({ flags: { outside_with: "vess" }, romance: ["vess"] });
  out.orders = ["nine", "four", "lockers", undefined].map(w => { O.start({ flags: { outside_weld: w } }); O.show("final_choice"); return O.text().includes("frame twenty-eight"); });
  return out;
}, PARTNERS);
for (const who of PARTNERS) assert.deepEqual(late[who], { partner: true, stranger: false, broken: false, uninvited: "act3_spine_next" }, who);
assert.equal(late.pending, false, "Vess's offer alone does not open the lock");
assert.deepEqual(late.orders, [true, true, true, false]);

console.log(`PASS sun-playerflow-outside-shift (${walks.n} shifts, ${PARTNERS.length} partners)`);
