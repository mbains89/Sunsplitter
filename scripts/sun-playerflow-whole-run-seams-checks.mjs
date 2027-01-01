// SUN-WHOLE-RUN-02 — what another round of whole runs found, once love under pressure (L-100) and the men's stories (L-099) were in. Drives
// the real scripts through simulate.loadGame. Checks that:
//   1. whoever did the hour at the wheel still has bandages on in the scenes that come before it's talked about at home, and nobody else has;
//   2. after that hour the hour out waits until the two of you have talked, and then it's offered;
//   3. with several partners the corridor never says the same thing twice running, before the crisis or after it, and an alarm still gets its line;
//   4. the evening after a second death isn't the first one again;
//   5. the supper that you grew remembers that the annex has gone, and the quiet hour that the tap has been mended;
//   6. the second time round, the power log, the hour that's left of the night and the warm rail are said in other words;
//   7. (SUN-READY-PLAYTEST-01) whoever may still come looking has a capital letter, Lena's two speeches at the slate are two paragraphs, and
//      an evening never offers Amara alone and Amara in company in words that can't both be true.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const LOVES = ["lena", "mira", "amara", "sela", "vess"], TELLINGS = { 1: { round: "1", telling: "b" }, 2: { round: "2", telling: "a" }, 3: { round: "3", telling: "b" } };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; }, errors = [], r = { hands: 0, walks: 0, longest: 0, nights: 0, alarm: "" };
  const start = ({ dead = [], round = 1, flags = {}, loves = [] } = {}) => {
    localStorage.clear(); resetRunState(); drawEventOrder(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of dead) kill(w, "test");
    Object.assign(state, { integrity: 70, supplies: 60, cohesion: 70, embryos: 60 }); delete state.dying.lena; for (const w of loves) state.romance[w] = true;
    Object.assign(state.flags, { act1_left: "none", position_certain: true, vault_sacrifice: "living", pregnancy_risk: false }, TELLINGS[round], flags); };
  const read = id => { const text = value(scenes[id].text); if (/undefined|null|\\u2014|\\[object/.test(text)) errors.push(id + ": broken: " + text.slice(0, 80)); return text; };
  const pick = c => { clear(); makeChoice(c); return state.scene; };

  // 1
  const HANDS = { names_up: [["sela", /tied the brush to her bandages/], ["vess", /one thumb left out/]], coat_done: [["elias", /He did those in bandages/]], drift_loose: [["mira", /between her two bandages/]], custody_severed: [["mira", /bandaged Mira's hands/]], custody_shared: [["sela", /closes her bandages round it/]] };
  for (const round of [1, 2, 3]) for (const path of ["custody", "breath"]) for (const press of [undefined, "sent", "spared", "self"]) for (const who of LOVES) for (const other of ["elias", "sela", "mira"]) {
    if (other === who) continue; start({ round, loves: [who], flags: press ? { press, press_who: who, press_how: "asked", ...(press === "spared" ? { press_for: other } : {}) } : {} }); state.crisisPath = path;
    const hurt = path === "custody" && press !== "self" && press ? press === "sent" ? who : other : "";
    for (const [id, lines] of Object.entries(HANDS)) { const text = read(id); for (const [key, line] of lines) { if (line.test(text) !== (key === hurt)) errors.push([id, round, path, press, who, other].join("/") + ": " + key); r.hands++; } }
    if (/the same hands that you turned/.test(read("custody_alone")) !== (path === "custody" && press === "self")) errors.push("custody_alone: your hands, " + press); }

  // 2
  for (const who of LOVES) for (const home_end of [undefined, "held"]) {
    start({ loves: [who], flags: { close: who, close_did: "x", press: "sent", press_who: who, press_how: "asked", custody_answer: "bath", ...(home_end ? { home_end } : {}) } }); state.crisisPath = "custody";
    if (arcDoors(false).some(c => c.next === "date_" + who) !== !!home_end) errors.push(who + ": the hour out, " + home_end); }

  // 3
  for (const round of [1, 2, 3]) for (const loves of [["mira", "vess"], ["lena", "amara", "sela"], LOVES]) for (const late of [false, true]) for (const pair of [false, true]) {
    start({ round, loves, flags: { list_told: "all", list_chart: "read", calls_left: "none", hub_elias_hour: true, blue: "x", blue_end: "x", spine_late: late ? "open" : undefined, ...(late ? { custody_answer: "bath" } : {}) } });
    if (!late) delete state.flags.spine_late; if (late) state.crisisPath = "custody"; for (const w of LOVES) state.trust[w] = 60; livesLove = () => pair;
    const hub = late ? "spine_late" : "act3_spine_next", said = []; state.scene = hub;
    for (let i = 0; i < 12; i++) { said.push(read(hub)); const door = arcDoors(true)[0]; if (!door) break; r.walks++; if (door.next.startsWith("share_")) r.shares = (r.shares || 0) + 1; if (door.next === "the_bunks") r.bunks = (r.bunks || 0) + 1; state.scene = hub; Object.assign(state.flags, door.flag); const next = scenes[door.next], c = value(next.choices).find(x => x.flag) || value(next.choices)[0]; Object.assign(state.flags, c.flag);
      const who = LOVES.find(w => door.next.includes(w)); if (who && !door.next.startsWith("date_") && !door.next.startsWith("share_")) { const arc = arcOf(who), step = Object.keys(ARC_SCENE).find(s => ARC_SCENE[s](who) === door.next); state.flags["arc_" + who] = [step === "close" ? "a" : arc.close_did || "", step === "quarrel" ? "a" : arc.quarrel || "", step === "mend" ? "a" : arc.mend || "", step === "late" ? "a" : arc.close_end || ""].join("/"); } }
    r.longest = Math.max(r.longest, said.length); for (let i = 1; i < said.length; i++) if (said[i] === said[i - 1]) errors.push([hub, round, loves].join("/") + ": visit " + i + " again: " + said[i].slice(0, 60)); }
  livesLove = () => false;
  start({ loves: ["mira", "vess"], flags: { warmth_meal: true, calls_now: "x", call_back: 1 } }); state.scene = "spine"; r.alarm = read("act3_spine_next");
  start({ loves: ["mira", "vess"], flags: { warmth_meal: true, call_back: 1, arc_last: "vess-1" } }); if (read("act3_spine_next") === r.alarm) errors.push("the alarm's line twice");

  // 4
  for (const who of LOVES) for (const [first, second] of [["elias", "mira"], ["tomas", "elias"], ["lena", "tomas"]]) { if ([first, second].includes(who)) continue;
    const lines = {}; for (const waited of [undefined, "no", who + "_" + first]) { start({ dead: waited ? [first, second] : [second], loves: [who], flags: { close: who, close_did: "x", ...(waited ? { waited } : {}) } });
      lines[waited] = [nightHomeLine(second), nightHomeChoice(second)[0].reply[0].text]; if (/undefined/.test(lines[waited].join())) errors.push(who + ": broken night"); r.nights++; }
    const [plain, home, crew] = Object.values(lines); if (new Set([plain[0], home[0], crew[0]]).size !== 3) errors.push(who + ": the same evening twice"); if (home[1] === plain[1]) errors.push(who + ": says the same thing twice"); if (crew[1] !== plain[1]) errors.push(who + ": you never came before"); }

  // 5
  for (const round of [1, 2, 3]) for (const said_tomas of [undefined, "annex"]) for (const trays_dead of [false, true]) { start({ round, flags: { said_tomas, trays_dead } }); if (/when the annex went/.test(read("warmth_meal")) !== (said_tomas === "annex" && !trays_dead)) errors.push("supper, " + [round, said_tomas, trays_dead]); }
  for (const tap of [undefined, "wrench"]) { start({ flags: { tap } }); if (/tap's dripping/.test(read("lull")) !== !tap) errors.push("the tap: " + tap); }

  // 6
  start({ dead: ["mira"], flags: { secret: "mira" } }); if (secretForkText("x", true) === secretForkText("x", false)) errors.push("the power log says it twice");
  start(); const night = read("pursuit_window"); state.favors.mira = true; if (read("pursuit_window").split("\\n")[0] === night.split("\\n")[0]) errors.push("the hour of the night says it twice");
  start(); const rail = value(NIGHT_CLUES.bunks.see); state.recovered.tomas = false; if (value(NIGHT_CLUES.bunks.see) === rail) errors.push("the rail says it twice");
  start(); const bell = read("drift_bell"); state.flags.farewell = "lamps"; if (!read("drift_bell").includes("stopped once already") || bell.includes("already")) errors.push("the ship has never been stopped");

  // 7
  for (const who of ["mira", "amara", "sela", "lena"]) { start({ loves: [who] }); state.favors.mira = true; const text = read("pursuit_window"); if (!text.includes(crewFirstName(who) + " would still have you back tonight.")) errors.push("who may still come: " + who); }
  start({ loves: ["lena"], flags: { close: "lena", close_did: "x" } }); state.crisisPath = "breath"; if (/[.!?]" "/.test(read("press_lena"))) errors.push("press_lena: two speeches run together");
  start({ flags: { evening: 1, hydro: "full" } }); const doors = eveningDoors().filter(c => /Amara/.test(c.text)).map(c => c.text); r.amara = doors.length;
  if (doors.some(d => /alone among/.test(d)) && doors.some(d => /that's Amara laughing/.test(d))) errors.push("Amara in two places");

  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 25) });
})())`, 120_000));

assert.deepEqual(out.errors, []);
assert.ok(out.longest >= 6, `the corridor was only walked ${out.longest} times`);
assert.equal(out.amara, 2, "Amara's own door and the open bay were not both on offer");
assert.ok(out.shares && out.bunks, "nobody was asked about two of them at once");
assert.match(out.alarm, /alarm|hatches|boots/i);
console.log(`SUN-WHOLE-RUN-02 PASS — ${out.hands} looks at somebody's hands, ${out.walks} doors in the corridor, ${out.nights} evenings after.`);
