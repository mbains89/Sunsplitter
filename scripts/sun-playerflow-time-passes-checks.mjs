// SUN-TIME-PASSES-01 (L-094) — the ninety-one days in front of Lena's alarm, and the evening after somebody dies (src/scenes-135.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the months come once, in front of Lena's alarm only, in all three tellings, and go on to it (or to packs_gone);
//   2. everybody offered is living, at most six of them, always the men who are there; and the one you chose says a line at their own alarm;
//   3. each of the four deaths has its evening, in every telling, whoever else is dead, and nobody dead does anything in it;
//   4. two answers at least are open to a ship with nothing left, and every one survives Continue, goes on to the scene it stood in front of, and leaves something behind;
//   5. in whole runs no evening is missing or told twice, and a date never comes straight after a death.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  bandStories = () => []; // SUN-IN-ON-IT-01: its scenes come straight out of the long middle, and have a check of their own
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], FOUR = ["lena", "tomas", "elias", "mira"], r = { errors: [], months: {}, nights: {}, alarms: {}, sela: "", rows: 0 };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; }, name = who => crewFirstName(who);
  const reply = c => [].concat(c.reply || []).map(l => l.text || l).join("\\n");
  const start = ({ dead = [], flags = {}, romance = null, stats = {}, scene = "act3_spine_next", trust = 20 } = {}) => {
    localStorage.clear(); resetRunState(); for (const w of CREW) state.trust[w] = trust; kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    if (!dead.includes("lena")) state.dying.lena = "kept working until the clock ran out"; if (romance) state.romance[romance] = true; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 50, embryos: 60 }, stats); Object.assign(state.flags, { act1_left: "none", calls_left: "none", round: "1", telling: "a" }, flags); state.scene = scene; };
  const show = id => { clear(); showScene(id); return state.scene; };
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const TELLINGS = [{ telling: "a" }, { telling: "b" }, { round: "3" }], CLOCK = "act3_lethal_lena_clock", POOR = { integrity: 12, supplies: 12, cohesion: 0, embryos: 0 };
  // Whatever somebody dead is made to do. Only in what the scene says of its own accord: a card or a book may still name them.
  const acts = (all, who) => new RegExp("(says|says it's|Then) " + name(who) + "|" + name(who) + " (says|is sitting|is standing|gets|comes|has burned|has fetched|cuts|puts|wedges)").test(all);
  const answer = (at, id, to, n, o) => {
    start({ ...o, stats: POOR }); if (show(to) !== id) { r.errors.push(at + ": poor, went to " + state.scene); return ""; }
    if (document.getElementById("choices").children.filter(b => !b.disabled).length < 2) r.errors.push(at + ": nothing much is open to a poor ship");
    start(o); show(to); const list = value(scenes[id].choices), c = list[n], text = value(scenes[id].text);
    saveGame(); if (!reload() || state.scene !== id || state.flags.lives_next !== to) r.errors.push(at + ": Continue lost it"); if (value(scenes[id].text) !== text) r.errors.push(at + ": Continue changed it");
    clear(); makeChoice(value(scenes[id].choices)[n]); if (state.scene !== to) r.errors.push(at + ": went on to " + state.scene);
    const [key, kept] = Object.entries(c.flag)[0]; if (!reload() || state.flags[key] !== kept) r.errors.push(at + ": the answer is lost on Continue"); r.rows++;
    const all = [text, c.text, reply(c)].join("\\n"); if (/undefined|\\[object|null|NaN|—/.test(all)) r.errors.push(at + ": " + all.match(/undefined|\\[object|null|NaN|—/)[0]); return all; };

  // 1 and 2: the months.
  for (const flags of TELLINGS) for (const gone of [[], ["jiro"], ["elias"], ["tomas", "sela"], ["mira", "amara", "vess"], ["jiro", "vess", "tomas", "sela", "amara"]]) for (const trust of [0, 50]) {
    const o = { trust, dead: gone, flags: { ...flags, clock_known: trust ? "yes" : undefined } }, at = "months " + JSON.stringify(flags) + " without " + gone + " " + trust; start(o);
    if (show(CLOCK) !== "long_middle") { r.errors.push(at + ": not there"); continue; }
    const list = value(scenes.long_middle.choices), who = list.map(c => c.flag.months); r.months[value(scenes.long_middle.text).slice(0, 24)] = 1;
    if (who.at(-1) !== "watch" || who.length > 7 || who.slice(0, -1).some(w => !isAlive(w))) r.errors.push(at + ": offers " + who);
    for (const man of ["elias", "tomas", "jiro"]) if (isAlive(man) && !who.includes(man)) r.errors.push(at + ": no " + man);
    if (!/ninety-one/i.test(value(scenes.long_middle.text))) r.errors.push(at + ": no count of days");
    for (let n = 0; n < list.length; n++) { const all = answer(at + "/" + n, "long_middle", CLOCK, n, o); for (const w of gone) if (all.includes(name(w))) r.errors.push(at + "/" + n + ": names " + w); if (who[n] === "sela") r.sela += all.slice(all.indexOf("Sela.")); }
  }
  for (const [what, o, from] of [["twice", { flags: { months: "watch" } }, CLOCK], ["two people", { dead: ["jiro", "vess", "tomas", "sela", "amara", "elias"] }, CLOCK], ["elsewhere", {}, "act3_lethal_mira_board"]]) { start(o); if (show(from) === "long_middle") r.errors.push("months: there, " + what); }
  r.after = [undefined, "apart"].map(lamp => { start({ flags: { lamp } }); show(CLOCK); clear(); makeChoice(value(scenes.long_middle.choices).at(-1)); return state.scene; });
  for (const [who, id] of Object.entries({ lena: CLOCK, tomas: "act3_lethal_tomas_cost", elias: "act3_lethal_elias_order", mira: "act3_lethal_mira_board" })) {
    const told = o => { start(o); state.scene = id; return value(scenes[id].text); }; const plain = told({ flags: { months: "watch" } }), mine = told({ flags: { months: who } });
    r.alarms[who] = mine.length > plain.length && mine.endsWith(plain.slice(plain.lastIndexOf("\\n\\n"))); start({ flags: { months: who } }); if (!monthsRemainsLine(who)) r.errors.push("nothing remains of the months with " + who); }

  // 3 and 4: the evenings. Every one of the four, with nobody, one, or most of the others gone too.
  const pairs = CREW.flatMap((a, i) => CREW.slice(i).map(b => [...new Set([a, b])])), most = [["amara", "sela", "vess"], ["jiro", "tomas", "vess", "amara"], ["lena", "elias", "mira", "tomas"]];
  for (const who of FOUR) for (const [t, flags] of TELLINGS.entries()) for (const others of [[], ...pairs, ...most]) {
    if (others.includes(who)) continue; const dead = [...others, who], loves = [null, ...(who === "lena" || who === "mira" ? [who] : [])];
    for (const romance of loves) for (const months of ["watch", who]) for (const rounds of who === "elias" ? [undefined, "walked"] : [undefined]) {
      if (others.length > 1 && (months === who || rounds)) continue;
      const o = { dead, romance, flags: { ...flags, months, rounds }, scene: "act3_lethal_" + who + "_end" }, at = who + "/" + t + " without " + others + (romance ? " in love" : "") + " " + months + (rounds || "");
      start(o); if (show("act3_spine_next") !== "night_after") { r.errors.push(at + ": went to " + state.scene); continue; }
      const list = value(scenes.night_after.choices), text = value(scenes.night_after.text); (r.nights[who] = r.nights[who] || {})[text.slice(0, 30)] = 1;
      if (list.length < 2 || list.length > 3) r.errors.push(at + ": " + list.length + " answers");
      for (const [n, c] of list.entries()) { const all = [text, c.text, reply(c)].join("\\n"); for (const w of dead) if (acts(all, w)) r.errors.push(at + "/" + n + ": " + w + " does something");
        r.sela += (all.match(/"[^"]*"(?:,)? says Sela\\.(?: "[^"]*")?/g) || []).join(" ");
        if (others.length < 2) answer(at + "/" + n, "night_after", "act3_spine_next", n, o); start(o); show("act3_spine_next"); clear(); makeChoice(value(scenes.night_after.choices)[n]); const line = nightsEndingLine(); for (const w of dead) if (acts(line, w)) r.errors.push(at + "/" + n + ": the ending has " + w); if (show("act3_spine_next") === "night_after") r.errors.push(at + ": twice"); } } }
  const goes = (o, to) => { start({ ...o, dead: [] }); kill("mira", "lost the shared medical line to Lena"); state.flags.call_now = "mira"; return show(to); };
  r.cold = goes({ scene: "act3_lethal_mira_end" }, "pair_shield_cold"); r.coldLove = goes({ romance: "mira", scene: "act3_lethal_mira_end" }, "pair_shield_cold");
  start({ dead: CREW.filter(w => w !== "elias"), scene: "act3_lethal_mira_end" }); r.alone = nightDue("act3_spine_next");
  start({ flags: { act1_left: undefined }, dead: ["elias"], scene: "act3_lethal_elias_end" }); r.old = show("act3_spine_next");

  // 5: whole runs.
  const met = { months: 0 }; let done = 0;
  for (let seed = 1; seed <= 90; seed++) {
    Math.random = seededRandom(seed * 5381); localStorage.clear(); resetRunState(); drawEventOrder(); show("wake"); const trail = ["wake"];
    for (let i = 0; i < 400 && state.scene !== "ending_check"; i++) {
      const open = value(scenes[state.scene].choices).filter(choiceIsOpen); if (!open.length) { r.errors.push(seed + ": stuck at " + state.scene); break; }
      clear(); makeChoice(open[Math.floor(Math.random() * open.length)]); trail.push(state.scene); }
    done += state.scene === "ending_check"; if (trail.filter(s => s === "long_middle").length > 1) r.errors.push(seed + ": the months twice"); met.months += trail.includes("long_middle");
    for (const [i, id] of trail.entries()) { const who = (id.match(/^act3_lethal_(lena|tomas|elias|mira)_end$/) || [])[1], next = trail[i + 1] || ""; if (who && next === "night_after") met[who] = (met[who] || 0) + 1; if (who && /^date_/.test(next)) r.errors.push(seed + ": " + next + " straight after " + id); } }
  return Object.assign(r, { met, done });
})())`, 150_000));

assert.deepEqual([...new Set(out.errors)].slice(0, 20), []);
assert.equal(Object.keys(out.months).length, 3, "the months are told three ways");
assert.deepEqual(out.after, ["act3_lethal_lena_clock", "packs_gone"], "her alarm, or the one that may take its place");
assert.deepEqual(out.alarms, { lena: true, tomas: true, elias: true, mira: true });
assert.deepEqual(Object.fromEntries(Object.entries(out.nights).map(([who, ways]) => [who, Object.keys(ways).length])), { lena: 1, tomas: 1, elias: 2, mira: 1 });
assert.equal(out.cold, "pair_shield_cold", "Elias's own evening stays his");
assert.equal(out.coldLove, "night_after", "unless she was with the Commander");
assert.equal(out.alone, false); assert.notEqual(out.old, "night_after", "an older save never meets them");
assert.doesNotMatch((out.sela.match(/"[^"]*"/g) || []).join(" "), /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");
assert.equal(out.done, 90); assert.ok(out.met.months >= 80, JSON.stringify(out.met));
for (const who of ["lena", "tomas", "elias", "mira"]) assert.ok(out.met[who] >= 2, JSON.stringify(out.met));
console.log(`SUN-TIME-PASSES-01 PASS — ${out.rows} answers walked; in 90 whole runs ${JSON.stringify(out.met)}.`);
