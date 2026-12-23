// SUN-NO-WEIGHT-01 (L-064) — the hour when the ship stops turning.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the hour is offered once, from the fifth visit to the hub on, with at least three crew living;
//   2. the race has one winner per run, who lives and is never Vess, and the same one after Continue;
//   3. nobody dead is named on any screen, over every cast that the hub can hold;
//   4. each place is offered only with its person, and the private hours only to a living partner;
//   5. every way out is free, survives Continue and returns to the hub, spent.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rt = loadGame(ROOT);
const run = (fn, ...args) => JSON.parse(rt.evaluate(`JSON.stringify((${fn})(${args.map(a => JSON.stringify(a)).join(",")}))`, 60_000));
rt.evaluate(`(${() => {
  globalThis.__nw = {
    start(o = {}) {
      localStorage.clear(); resetRunState();
      for (const who of Object.keys(state.recovered)) state.recovered[who] = true;
      for (const who of o.dead || []) state.dead.push(who);
      Object.assign(state, o.stats);
      Object.assign(state.flags, { vault_sacrifice: "split", warmth_meal: true, warmth_music: true, warmth_laughter: true, book: "run", vess_intimate: true }, o.flags);
      for (const who of o.romance || []) state.romance[who] = true;
      Object.assign(state.promises, o.promises);
    },
    text: () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\n"),
    choices() { const c = scenes[state.scene].choices; return (typeof c === "function" ? c() : c).filter(x => !x.alive || isAlive(x.alive)); },
    show(id) { document.getElementById("choices").children = []; showScene(id); },
    pick(c) { document.getElementById("choices").children = []; makeChoice(c); },
    take(match) { const c = this.choices().find(x => x.text.includes(match)); if (!c) throw new Error(`no "${match}" on ${state.scene}`); this.pick(c); },
    enabled: () => document.getElementById("choices").children.filter(b => !b.disabled).length,
    kept() {
      const before = this.text().trim(), scene = state.scene, raw = localStorage.getItem(SAVE_KEY);
      resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
      // The answer to the last choice prints once, above the scene, and is not replayed.
      return !!resumeGame() && state.scene === scene && this.text().trim().length > 80 && before.endsWith(this.text().trim());
    }
  };
}})()`);

const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };

// 1.
const offers = run(() => {
  const W = globalThis.__nw, seen = o => { W.start(o); W.show("act3_spine_next"); return W.choices().some(c => c.next === "drift_bell"); };
  return { fifth: seen(), fourth: seen({ flags: { book: undefined } }), three: seen({ dead: ["lena", "elias", "mira", "tomas", "amara"] }), two: seen({ dead: ["lena", "elias", "mira", "tomas", "amara", "jiro"] }),
    ...Object.fromEntries(["none", "hard", "aim", "belt"].map(drift => [drift, seen({ flags: { drift } })])) };
});
assert.deepEqual(offers, { fifth: true, fourth: false, three: true, two: false, none: false, hard: false, aim: false, belt: false });

// 2 to 5. Every cast of three or more, one way of pushing off each in turn, every place it opens.
const tour = run(names => {
  const W = globalThis.__nw, all = Object.keys(names), errors = [], winners = {}, places = {}; let walks = 0;
  const say = m => { if (errors.length < 20) errors.push(m); };
  for (let mask = 0; mask < 128; mask++) {
    const dead = all.slice(0, 7).filter((_, i) => mask & (1 << i)); // Vess is always aboard by now
    if (8 - dead.length < 3) continue;
    const how = ["as hard as you can", "Aim first", "belt"][mask % 3];
    const o = { dead, romance: ["lena", "mira", "amara", "sela", "vess"].filter(w => ((mask * 5 >> 2) + w.length) % 2), stats: { integrity: 40 + mask % 50, supplies: 20 + mask % 30 } };
    const at = `${dead.join("+") || "all alive"}, ${how}`;
    const look = () => {
      if (W.enabled() !== W.choices().length) say(`${at}: a locked choice on ${state.scene}`);
      const t = W.text() + W.choices().map(c => c.text).join("\n");
      for (const who of dead) if (t.includes(names[who])) say(`${at}: ${state.scene} names ${who}`);
      if (!W.kept()) say(`${at}: Continue changed ${state.scene}`);
    };
    const race = () => { W.start(o); W.show("act3_spine_next"); W.take("work order"); look(); W.take("Stop the ship"); look(); const w = driftWinner(); W.take(how); look(); return w; };
    const winner = race();
    if (!winner || winner === "vess" || dead.includes(winner) || driftWinner() !== winner) say(`${at}: winner ${winner}`);
    winners[winner] = true;
    if (how !== "belt" && !W.text().includes(DRIFT_WIN[winner].slice(0, 20))) say(`${at}: the winner is not on the page`);
    const options = W.choices().map(c => c.text), partners = o.romance.filter(w => !dead.includes(w));
    const nexts = W.choices().map(c => c.next);
    if (nexts.filter(n => n === "drift_private").length !== partners.length) say(`${at}: private hours for ${partners}`);
    if (nexts.includes("drift_medbay") !== (!dead.includes("lena") && !partners.includes("lena"))) say(`${at}: medbay`);
    if (nexts.includes("drift_garden") === (dead.includes("amara") && dead.includes("tomas"))) say(`${at}: garden`);
    if (nexts.includes("drift_blister") === (dead.includes("jiro") && dead.includes("sela"))) say(`${at}: blister`);
    for (const option of options) {
      race(); W.take(option);
      const n = state.scene === "act3_spine_next" ? 0 : W.choices().length;
      places[state.flags.drift_place] = true;
      if (n) look();
      for (let i = 0; i < Math.max(1, n); i++) {
        if (n) { if (i) { race(); W.take(option); } W.pick(W.choices()[i]); }
        const t = W.text(); for (const who of dead) if (t.includes(names[who])) say(`${at}: the answer to "${option}" names ${who}`);
        if (state.scene !== "act3_spine_next" || W.choices().some(c => c.next === "drift_bell")) say(`${at}: "${option}" did not return to the hub, spent`);
        walks++;
      }
    }
  }
  W.start({}); W.show("act3_spine_next"); W.take("work order"); const hull = state.integrity; W.take("night watch");
  if (state.flags.drift !== "none" || state.integrity !== hull + 3) say("putting it off");
  W.start({ romance: ["mira"], promises: { mira: "broken" }, flags: { drift: "aim" } }); W.show("drift_race");
  if (W.choices().some(c => c.next === "drift_private")) say("a broken promise opens a private hour");
  W.start({ romance: ["vess"], flags: { drift: "aim", vess_intimate: false } }); W.show("drift_race");
  if (W.choices().some(c => c.next === "drift_private")) say("Vess before the window hour");
  return { errors, walks, winners: Object.keys(winners).length, places: Object.keys(places).sort() };
}, NAMES);
assert.deepEqual(tour.errors, []);
assert.equal(tour.winners, 7, "each of the seven can win");
assert.deepEqual(tour.places, ["amara", "blister", "garden", "lena", "medbay", "mira", "race", "sela", "vess"]);

console.log(`PASS sun-playerflow-no-weight (${tour.walks} hours, every cast of three or more, seven winners)`);
