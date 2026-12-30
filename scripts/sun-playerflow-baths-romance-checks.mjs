// SUN-BATHS-ROMANCE-01 — an evening in the baths with each partner (src/hangouts-baths.js). Drives the real scripts. Checks that:
//   1. the door comes only with the baths open and a living partner who hasn't been let down, names her, and comes once;
//   2. with several partners every one of them gets her evening while there are hours for it, and no second one once they're spent;
//   3. each of the three answers lands where it says, survives Continue on the way, and goes back to the corridor stop that it came from;
//   4. the talk knows about a quarrel and about another partner, is 80 words at most, and names nobody dead; Sela never shortens a word;
//   5. What Remains and the endings remember it, and everybody else can still have the swim.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  const errors = [], WHO = CLOSE_PARTNERS, ALL = LIVING_CREW_KEYS, HUB = "act3_spine_next", r = { evenings: 0, longest: 0 }, said = [];
  const clear = () => { document.getElementById("choices").children = []; }, value = v => typeof v === "function" ? v() : v;
  const list = () => value(scenes[state.scene].choices), text = () => value(scenes[state.scene].text), door = () => roomsEvenings()[0];
  const start = (partners, flags = {}, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 80, supplies: 50, cohesion: 40, scene: HUB }); for (const who of partners) state.romance[who] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_stop: "3", rooms_fixed: "baths", rooms_gone: "lathe", evening_from: 0, evening_off: true, evening_at: 0 }, flags);
    if (o.late) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; state.flags.spine_late = "open"; state.scene = "spine_late"; } for (const w of o.dead || []) kill(w, "test"); };
  const take = c => { clear(); makeChoice(c); return state.scene; };
  const reload = at => { const id = state.scene, seen = text(); persistSave(); const raw = localStorage.getItem(SAVE_KEY); if (!validImportedSnapshot(JSON.parse(raw))) errors.push(at + ": the save reader refuses it");
    resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); if (!resumeGame() || state.scene !== id || text() !== seen) errors.push(at + ": Continue changed it"); };
  const read = (at, dead, t) => { said.push(t); if (/undefined|null|\\[object|=>|\\u2014/.test(t)) errors.push(at + ": broken text"); for (const w of dead) if (t.includes(crew[w].first)) errors.push(at + ": names " + w); };
  const replies = c => [].concat(c.reply || []).map(p => p.text || p).join("\\n\\n");

  for (const who of WHO) {
    const id = "bath_" + who, others = ALL.filter(w => w !== who);
    start([who]); if (door().next !== id || !door().text.includes(crew[who].first) || roomsEvenings().length !== 1) errors.push(id + ": no door");
    start([who], { rooms_fixed: "kitchen" }); if (roomsEvenings().length) errors.push(id + ": without the baths");
    start([]); if (door().next !== "baths_evening") errors.push(id + ": without a romance");
    start([who]); state.promises[who] = "broken"; if (door().next !== "baths_evening") errors.push(id + ": after a broken promise");
    start([who], {}, { dead: [who] }); if (door().next !== "baths_evening") errors.push(id + ": after her death");
    for (const late of [false, true]) for (const dead of [[], others]) for (const steam of [false, true]) for (const n of [0, 1, 2]) {
      const at = [id, n, late ? "late" : "", dead.length ? "alone" : "", steam ? "steam" : ""].join(" "), more = steam ? { custody_answer: "steam" } : {};
      start([who], { ...more, room_baths: "reserve" }, { late, dead }); const home = state.scene, hours = act3SpineHours();
      if (take(door()) !== id) { errors.push(at + ": the door opens on " + state.scene); continue; }
      r.longest = Math.max(r.longest, text().split(/\\s+/).length); read(at, dead, text()); if (!/locked/.test(text())) errors.push(at + ": forgets your lock"); reload(at);
      const c = list()[n], how = c.flag[id]; read(at, dead, replies(c)); if (replies(c).split(/\\s+/).length > 42) errors.push(at + ": a long answer"); take(c);
      if (how !== "talk") { const hour = how === "slow" ? "baths_slow" : "baths_hour"; if (state.scene !== hour || !text().includes(crew[who].first)) { errors.push(at + ": lands on " + state.scene); continue; }
        if (how === "slow") read(at, dead, text()); reload(at + " hour"); if (!isPrivateMemory(state.memories.at(-1)) || privateHoursWho(hour) !== who) errors.push(at + ": not kept as hers");
        if (list().at(-1).next !== "lead_tonight") errors.push(at + ": she doesn't ask who leads"); take(list()[0]); }
      if (state.scene !== home || state.flags.lives_next !== undefined || state.flags[id] !== how) errors.push(at + ": ended at " + state.scene);
      if (act3SpineHours() !== hours + 1) errors.push(at + ": takes " + (act3SpineHours() - hours) + " hours"); if (roomsEvenings().some(d => d.next === id)) errors.push(at + ": comes twice");
      if (how !== "showers" && !crewEpilogues().join(" ").includes(bathRemainsLine(who).trim())) errors.push(at + ": What Remains forgets"); r.evenings++;
    }
    // A quarrel, and somebody else.
    start([who]); const plain = (state.scene = id, text()); start([who], { close: who, close_did: "x", quarrel: "left" }); state.scene = id; const sore = text(); state.flags.mend = "made"; const made = text();
    const other = WHO.find(w => w !== who); start([who, other]); state.scene = id; const shared = text(); if (new Set([plain, sore, shared]).size !== 3 || made !== plain || !shared.includes(crew[other].first)) errors.push(id + ": doesn't know how you stand");
    for (const t of [sore, shared]) { read(id, [], t); r.longest = Math.max(r.longest, t.split(/\\s+/).length); }
    // Whoever hasn't been your partner can still come for a swim, and it's hers no longer.
    start([who]); take(door()); take(list()[2]); if (!roomsEvenings().some(d => d.next === "baths_evening")) errors.push(id + ": nobody else may swim"); else { take(roomsEvenings()[0]); if (list().some(c => c.next === "baths_hour")) errors.push(id + ": a second evening"); }
  }
  for (const late of [false, true]) { start(WHO, {}, { late }); const met = new Set(); for (let n = 0; n < 9; n++) { const d = roomsEvenings().find(c => /^bath_/.test(c.next)); if (!d) break; if (met.has(d.next)) errors.push("twice: " + d.next); met.add(d.next); take(d); take(list()[2]); } if (met.size !== WHO.length) errors.push("only " + met.size + " of them " + (late ? "late" : "")); }
  start(["lena", "mira"], { bath_lena: "talk", cards_night: "won", book: "run", radio: "none", drift: "none", outside_with: "none", cinema_end: "rows", hub_elias_hour: true }); if (!spineQuiet(SPINE_HOURS) || bathsNext()) errors.push("a second evening after the hours are spent");
  r.sela = said.flatMap(t => [...t.matchAll(/Sela: ([^\\n]*)/g)].map(m => m[1])).concat([...BATHS_SLOW.sela().matchAll(/"[^"]*"/g)].map(m => m[0]));
  return { errors: [...new Set(errors)].slice(0, 30), ...r };
})())`, 120_000));

assert.deepEqual(out.errors, []);
assert.ok(out.longest <= 80, `a talk of ${out.longest} words`);
for (const line of out.sela) assert.doesNotMatch(line, /\w'(t|m|s|re|ve|ll|d)\b/, `Sela shortens: ${line}`);
console.log(`PASS sun-playerflow-baths-romance: ${out.evenings} evenings, longest talk ${out.longest} words`);
