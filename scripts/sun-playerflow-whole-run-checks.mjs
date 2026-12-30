// SUN-WHOLE-RUN-01 — what 108 whole runs, read from start to finish, found where one merge meets another. Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. the planet goes past once: order_out or aboard_pass and never both, the second run of three sees it from the window, and the ending has it;
//   2. nobody's story plays between the form and the last order, nor between Sela's knife and the last order (SUN-LAST-STRETCH-01 tells them all before the supper);
//   3. "Nobody hears about this" is remembered when somebody turns up with the card, whoever is left;
//   4. the circles that Sela and Vess painted for Dawnbreak are there when her twenty-three are counted, in every telling, and after them;
//   5. each promise that somebody brings up again has a speaker, in every telling;
//   6. Vess on Elias's route knows what was done about his roster;
//   7. in whole runs, 1 and 2 hold.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], TELLINGS = { 1: { round: "1", telling: "b" }, 2: { round: "2", telling: "a" }, 3: { round: "3", telling: "b" } };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; }, errors = [], r = { planet: {}, owed: {}, kept: {}, circles: {}, echoes: {}, rounds: {}, runs: 0, seen: 0, form: 0 };
  const start = ({ dead = [], round = 1, flags = {}, promises = {}, stats = {} } = {}) => {
    localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, embryos: 60 }, stats); Object.assign(state.promises, promises); delete state.dying.lena;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", position_certain: true }, TELLINGS[round], flags); };
  const show = id => { clear(); showScene(id); return state.scene; };
  const pick = n => { const c = value(scenes[state.scene].choices)[n]; clear(); makeChoice(c); return state.scene; };

  // 1
  for (const round of [1, 2, 3]) for (const title of ["living", "future"]) {
    start({ round, flags: { vault_sacrifice: title, final: "endure", leadership: "together" } }); const trail = [show(lastScene())];
    for (let i = 0; i < 12 && state.scene !== "ending_check"; i++) trail.push(pick(0));
    const planet = trail.filter(id => ["order_out", "aboard_pass"].includes(id)), end = document.getElementById("ending-text").textContent;
    if (planet.length !== 1 || !trail.includes("aboard_told")) errors.push("the planet, run " + round + ": " + trail); if (!/planet/i.test(end)) errors.push("run " + round + ": the ending has no planet"); r.planet[round] = planet[0]; }
  start({ round: 2, dead: CREW.slice(2), flags: { vault_sacrifice: "living", final: "endure" }, stats: { survivors: 3 } }); r.planet.few = show(lastScene());
  start({ round: 2, flags: { vault_sacrifice: "living", final: "comfort" } }); r.planet.other = show(lastScene());

  // 2
  const OWED = { coat: "tape", jar: "stomach", tune: "fast" }, DONE = { list_told: "all", list_chart: "read", frame: "mine", custody_answer: "bath", sun_doctrine: "silent", months: "watch" };
  const beats = flags => { start({ flags: { ...DONE, ...flags } }); state.crisisPath = "custody"; state.scene = "sun_payoff"; const trail = [show("final_choice")]; for (let i = 0; i < 6 && state.scene !== "final_choice"; i++) trail.push(pick(0)); return trail; };
  r.owed.none = beats({}); r.owed.one = beats({ jar: "stomach" }); r.owed.two = beats({ jar: "stomach", coat: "tape" }); r.owed.three = beats(OWED);
  if (state.flags.lives_more) errors.push("still looking"); clear(); showScene("reckon_summary"); r.owed.form = pick(0);

  // 3
  for (const round of [1, 2, 3]) for (const gone of [[], ["sela"], ["jiro"], ["vess"], ["mira"], ["sela", "mira"], ["jiro", "vess", "elias"], CREW.filter(w => w !== "sela"), CREW.filter(w => w !== "mira"), CREW]) for (const told of ["kept", "all", "hers"]) {
    start({ round, dead: gone, flags: { list_told: told, list_chart: "read" } }); const text = value(scenes.list_chart.text), leak = text.startsWith("You'd said that nobody"), at = [round, gone, told].join("/");
    if (leak !== (told === "kept" && gone.length < 7)) errors.push("the card, " + at + ": " + text.slice(0, 90)); if (/undefined|null|\\u2014/.test(text)) errors.push(at + ": broken");
    for (const w of gone) if (w !== "sela" && text.includes(crewFirstName(w))) errors.push(at + ": " + w + " is dead"); if (leak && gone.includes("sela") && /asked Sela/.test(text)) errors.push(at + ": Sela is dead"); if (leak) r.kept[text.split("\\n")[0]] = 1; }

  // 4
  for (const round of [1, 2, 3]) for (const dead of [[], ["sela"]]) for (const names_up of [undefined, "helped", "ours", "scrubbed"]) {
    start({ round, dead, flags: { list_told: "all", names_up } }); const text = value(scenes.sun_payoff.text), there = ["helped", "ours"].includes(names_up), at = [round, dead, names_up].join("/");
    if (/along the spine/.test(text) !== there) errors.push("the circles, " + at); if (there && /only twenty-three/.test(text)) errors.push(at + ": only twenty-three"); if (!/twenty-three/.test(text)) errors.push(at + ": not counted");
    const gray = value(scenes.sun_payoff.choices).find(c => c.flag.sun_doctrine === "scrubbed"); if (/along the spine/.test(gray.reply[0]) !== there) errors.push(at + ": the gray"); state.flags.sun_doctrine = "scrubbed"; if (there) r.circles[livesNamesEnding()] = 1; }

  // 5
  for (const round of [1, 2, 3]) { start({ round, promises: { mira: "made", lena: "made", sela: "made", elias: "made", amara: "made" } });
    for (const id of ["act3_reckoning_pattern", "act2_tether_sighting"]) { scenes[id].onEnter(); const text = value(scenes[id].text);
      for (const [who, line] of id === "act3_reckoning_pattern" ? [["Mira", "Junction eleven"], ["Lena", "Inventory: one promise"], ["Sela", "I have inventoried"]] : [["Elias", "Deck Four pushed back"], ["Amara", "The beds are holding"]]) {
        const para = text.split("\\n\\n").find(p => p.includes(line)) || ""; if (!para.includes("says " + who)) errors.push(round + ": nobody says " + line); r.echoes[line] = (r.echoes[line] || 0) + 1; } } }

  // 6
  for (const night_elias of [undefined, "mine", "shared", "turns", "handles", "left", "bed"]) { start({ dead: ["elias"], flags: { rounds: "asked", night_elias } }); const text = value(scenes.rounds_alone.text); r.rounds[text.split("\\n")[0]] = 1; if (!text.includes("\\n\\nIt's Vess.")) errors.push(night_elias + ": where's Vess"); }

  // 7
  for (let seed = 1; seed <= 90; seed++) {
    Math.random = seededRandom(seed * 6151); localStorage.clear(); resetRunState(); drawEventOrder(); Object.assign(state.flags, TELLINGS[seed % 3 + 1]); show("wake"); const trail = ["wake"];
    for (let i = 0; i < 400 && state.scene !== "ending_check"; i++) {
      const open = value(scenes[state.scene].choices).filter(choiceIsOpen); if (!open.length) { errors.push(seed + ": stuck at " + state.scene); break; }
      const form = open.find(c => c.next === "reckon_summary"), stay = open.find(c => c.flag && c.flag.final === "endure"); clear(); makeChoice(form || stay || open[Math.floor(Math.random() * open.length)]); trail.push(state.scene); }
    r.runs += state.scene === "ending_check"; if (trail.includes("order_out") && state.flags.final === "endure" && trail.includes("aboard_pass")) errors.push(seed + ": the planet goes by twice"); r.seen += trail.some(id => ["order_out", "aboard_pass"].includes(id));
    const at = trail.indexOf("reckon_summary"); if (at > 0) { r.form++; if (trail[at + 1] !== "final_choice") errors.push(seed + ": after the form comes " + trail[at + 1]); }
    const last = trail.indexOf("final_choice"), before = trail.slice(trail.indexOf("sun_payoff") + 1, last); if (before.length) errors.push(seed + ": " + before + " before the order"); }
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 25), kept: Object.keys(r.kept), circles: Object.keys(r.circles), rounds: Object.keys(r.rounds) });
})())`, 120_000));

assert.deepEqual(out.errors, []);
assert.deepEqual(out.planet, { 1: "order_out", 2: "aboard_pass", 3: "order_out", few: "order_out", other: "order_out" });
assert.deepEqual([out.owed.none.length, out.owed.one.length, out.owed.two.length, out.owed.three.length, out.owed.form], [1, 1, 1, 1, "final_choice"], JSON.stringify(out.owed));
assert.ok(out.kept.length >= 6, out.kept.join("\n")); assert.equal(out.circles.length, 1); assert.match(out.circles[0], /still up/);
assert.deepEqual(Object.values(out.echoes), [3, 3, 3, 3, 3]); assert.equal(out.rounds.length, 5);
assert.equal(out.runs, 90); assert.ok(out.seen >= 30 && out.form >= 80, JSON.stringify([out.seen, out.form]));
console.log(`SUN-WHOLE-RUN-01 PASS — 90 whole runs, the planet seen in ${out.seen} and the form read in ${out.form}.`);
