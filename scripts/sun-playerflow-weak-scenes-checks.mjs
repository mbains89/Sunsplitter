// SUN-WEAK-SCENES-01 — the lower-ring disaster and the scenes before the vault ask for real decisions, and the run
// remembers them. Drives the real scripts through simulate.loadGame. Checks that:
//   1. each way through the lower ring offers three answers, each writes its own flags.ring, and nobody lives or dies
//      by it;
//   2. the scene after it reads differently for every answer, and no dead crew member speaks or is seen there;
//   3. every answer has its own line in the endings, and the line goes with the person it is about;
//   4. the two people who kept food back are named, are alive, and are the ones the later screen talks about;
//   5. an hour the alarm stopped before it began is not treated as time spent with anybody;
//   6. choosing a side says which side;
//   7. (SUN-LAST-TABLE-01) the supper before it seats the living only, and nobody else is talked of as if they were there.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const read = id => { const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text; };
  const list = id => { const s = scenes[id]; return (typeof s.choices === "function" ? s.choices() : s.choices) || []; };
  const start = crisis => { resetRunState(); state.flags.crisis = crisis; };
  const name = who => crew[who].first || who[0].toUpperCase() + who.slice(1);
  const r = { ring: [], ghosts: [], stores: [], hours: {}, sides: [] };
  for (const id of ["cut_out", "vent", "self_risk"]) {
    const answers = (start(id), id === "vent" && scenes.vent.onEnter && scenes.vent.onEnter(), list(id).map(c => c.flag && c.flag.ring));
    for (const [i, ring] of answers.entries()) {
      start(id); if (id === "vent") scenes.vent.onEnter();
      const before = state.dead.length;
      makeChoice(list(id)[i]);
      const row = { id, ring, wrote: state.flags.ring, deaths: state.dead.length - before, after: read("aftermath"), end: ringEndingLine() };
      r.ring.push(row);
      // Whoever is gone by the time of the aftermath, or of the ending, is not in it.
      for (const who of ["mira", "elias", "amara", "sela"]) {
        if (!isAlive(who)) continue;
        start(id); if (id === "vent") scenes.vent.onEnter();
        state.flags.ring = ring; kill(who, "test");
        const line = ringEndingLine();
        const about = { sela: ["sela", "amara"], amara: ["sela"], both: ["sela", "amara"], mask_sela: ["sela"], mask_amara: ["amara"], mask_kept: ["sela"] }[ring] || [];
        if (about.includes(who) && line) r.ghosts.push(ring + " ending without " + who);
        if (new RegExp("says " + name(who) + "|" + name(who) + " (says|comes|sits|has got|won't)").test(read("aftermath"))) r.ghosts.push(ring + " aftermath without " + who);
      }
    }
  }
  for (const gone of [null, "lena", "mira", "amara", "sela"]) for (let n = 0; n < 4; n++) {
    resetRunState(); if (gone) kill(gone, "test"); state.flags.leadership = "together";
    // They are the two that the orders so far have cost most, so each of the four gets a turn at that.
    state.trust[["lena", "mira", "amara", "sela"][n]] -= 40;
    drawStoresKeepers();
    const who = storesKeepers(), kept = read("private_stores");
    r.stores.push({ gone, who, named: who.every(k => kept.includes(name(k))), later: ["seize", "ignore", "vote"].map(f => { state.flags.stores = f; return storesPassedText(); }) });
  }
  // The tin is Sela's own only when nothing was done about it; after a vote it is on the galley shelf, and after a search it is locked up.
  r.tin = ["ignore", "vote", "seize", undefined].map(stores => [["cut_out", "sela"], ["vent", "fault"]].map(([id, ring]) => {
    start(id); if (id === "vent") scenes.vent.onEnter();
    Object.assign(state.flags, { ring, crisis: id, stores_who: "sela-jiro", stores }); return (read("aftermath").match(/[^\\n]*tin of sweets[^\\n]*/) || [""])[0];
  }));
  resetRunState(); r.hours.none = privateHourTaken();
  state.flags.ship_interrupt_fired = true; r.hours.after = privateHourTaken();
  state.flags.interrupt_return = "bond_mira"; r.hours.before = privateHourTaken();
  resetRunState(); r.sides = list("faction_split").filter(c => /^Pick a side/.test(c.text)).map(c => ({ text: c.text, lean: c.lean }));
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const table = (...gone) => {
    resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true;
    Object.assign(state.flags, { elias_power: "high", past: "denied", mira_favor: true, changeorders: "logged", manifest: "read", manifest_exposed: true, vault_sacrifice: "living" });
    for (const k of ["elias", "tomas", "jiro"]) mark(k, "bonded"); mark("sela", "spoken"); state.past_known_by.lena = true;
    for (const who of ["rourke", ...gone]) kill(who, "test"); return read("faction_split");
  };
  r.table = { full: table(), gone: WHO.map(who => [name(who), table(who)]), pairs: WHO.flatMap(a => WHO.filter(b => b > a).map(b => [[name(a), name(b)], table(a, b)])), none: table(...WHO) };
  return r;
})())`));

const VALUES = { cut_out: ["sela", "amara", "both"], vent: ["named", "fault", "carried"], self_risk: ["mask_sela", "mask_amara", "mask_kept"] };
for (const [id, values] of Object.entries(VALUES)) {
  const rows = out.ring.filter(x => x.id === id);
  assert.deepEqual(rows.map(x => x.ring), values, `${id}: the three answers`);
  for (const x of rows) {
    assert.equal(x.wrote, x.ring, `${id}: ${x.ring} is not remembered`);
    assert.equal(x.deaths, 0, `${id}: ${x.ring} kills somebody`);
    assert.ok(x.end, `${x.ring}: no line in the ending`);
  }
  assert.equal(new Set(rows.map(x => x.after)).size, 3, `${id}: the aftermath reads the same for two answers`);
}
assert.equal(new Set(out.ring.map(x => x.end)).size, 9, "two answers share an ending line");
assert.deepEqual(out.ghosts, [], "somebody who is gone is still in it");
for (const s of out.stores) {
  assert.equal(new Set(s.who).size, 2, "two different people kept food back");
  assert.ok(!s.who.includes(s.gone), `${s.gone} is dead and kept food back`);
  assert.ok(s.named, `private_stores does not name ${s.who}`);
  assert.equal(new Set(s.later).size, 3, "the days after read the same whatever was decided");
}
assert.ok(new Set(out.stores.map(s => s.who.join())).size > 3, "the same two people keep food back every time");
assert.match(out.tin[0][0], /decided to be flexible/); assert.match(out.tin[0][1], /still in her locker/);
assert.match(out.tin[1][0], /from the galley shelf/); assert.equal(out.tin[1][1], ""); assert.deepEqual(out.tin.slice(2), [["", ""], ["", ""]]);
assert.deepEqual(out.hours, { none: false, after: true, before: false });
assert.equal(out.sides.length, 2, "choosing a side is two orders");
assert.ok(out.sides[0].lean.living > 0 && out.sides[1].lean.future > 0, "each side leans its own way");
const there = who => new RegExp(`\\b${who} (and \\w+ )?(sits?|has|says|takes|looks|moves|puts|asks|knows|found|answers|still)\\b|says ${who}\\b|(^|\\n|, )${who}(,| and) [\\w, ]*\\bsit\\b|\\b${who}'s reports`);
for (const who of ["Lena", "Elias", "Mira", "Tomas", "Amara", "Jiro", "Sela"]) assert.match(out.table.full, there(who), `${who} is at the table`);
for (const [who, text] of out.table.gone) assert.doesNotMatch(text, there(who), `${who} is dead and at the table`);
for (const [pair, text] of out.table.pairs) for (const who of pair) assert.doesNotMatch(text, there(who), `${pair.join(" and ")} are dead: ${who} is at the table`);
assert.match(out.table.none, /Nobody sits by either of them/);
console.log("PASS sun-playerflow-weak-scenes: nine answers in the lower ring, each remembered to the ending; the hoarders have names; a side is a side");
