// SUN-OWN-ENDINGS-01 — what an ending says about the dead and the saved (src/fate-endings.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every cause of death that the game writes has words of its own in the endings, by name, and none of them is a bare list;
//   2. whoever is said to be alive because of you is alive, and the dead are never in that line;
//   3. with more dead than Rourke they come straight after the ending's first words; in Fracture there are two lists of them;
//   4. how you led them is in every ending with a crew left in it, and nothing here writes the run;
//   5. nobody is wary of you and wishes for more of your time in one ending, and nobody is a partner at the door who has stopped looking for you.
//   6. SUN-COURSE-SAID-01: who ordered the planet and can't land is told so in every ending, once, with the reason that the crew gave; and what
//      What Remains says of Lena, Elias and the last free hour is what the player did.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const source = readdirSync(ROOT + "/src").filter(f => /^(scenes-|engine|state)/.test(f)).map(f => readFileSync(`${ROOT}/src/${f}`, "utf8")).join("\n");
const written = [...source.matchAll(/kill\("(\w+)", "([^"]+)"\)/g)].map(m => [m[1], m[2]]);
const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], r = { causes: 0, kept: 0, endings: 0 }, WRITTEN = ${JSON.stringify(written)}, CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const start = (flags = {}) => { localStorage.clear(); resetRunState(); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 60, embryos: 70, survivors: 9, crisisPath: "breath" }); Object.assign(state.flags, { orders: "big", leadership: "hard", breath_answer: "racks", final: "endure" }, flags); };
  const pure = fn => { const before = JSON.stringify(state), x = fn(); if (JSON.stringify(state) !== before) errors.push("reading wrote the run"); return x; };
  const LATE = [["tomas", "left on the annex"], ["jiro", "left in the blister"], ["vess", "left on Dawnbreak"], ["lena", "resources diverted to the vault"], ["lena", "kept working until the clock ran out"], ["elias", "held the line"],
    ["tomas", "went back for the living and did not return"], ["tomas", "refused the order and paid for it"], ["mira", "finished the repair"], ["mira", "would not leave the board"], ["jiro", "lost the shared medical line to Lena"], ["vess", VENTED_CAUSE], ["amara", "vented with the lower ring"]];
  for (const [who, cause] of [...WRITTEN, ...LATE]) for (const flags of [{}, { alarm_lena: "hers", alarm_elias: "stayed", alarm_tomas: "ordered", left_tomas: "logged", left_jiro: "locked", left_vess: "silent" }]) {
    start(flags); kill(who, cause); const line = pure(() => lostEndingLines("Still Burning")), name = crewFirstName(who);
    if (!line.includes(name) || /undefined|null|You lost/.test(line)) errors.push(who + ", " + cause + ": " + line); r.causes++;
  }
  const ANSWERS = { said_elias: ["brace", "sealant"], alarm_elias: ["out", "pulled", "shut", "kept"], said_mira: ["collar", "reserve"], alarm_mira: ["both", "cold"], said_lena: ["sterile", "power"], alarm_lena: ["ordered", "vault", "half", "taught"],
    said_tomas: ["annex", "hull"], alarm_tomas: ["loose", "carried", "line"], left_tomas: ["turned"], good_night: ["talked", "burned", "arm"], rounded: ["his", "checked", "burned", "list"], red_light: ["held", "sent", "moved", "hands"], wire: ["shut", "space", "woke", "beer"] };
  const OWNER = { good_night: "vess", rounded: "jiro", red_light: "sela", wire: "amara" };
  for (const [flag, values] of Object.entries(ANSWERS)) for (const value of values) { const who = OWNER[flag] || flag.split("_")[1]; start({ [flag]: value });
    const line = pure(() => keptLine(who)); if (!line.includes(crewFirstName(who)) || /undefined|null/.test(line)) errors.push(flag + " " + value + ": " + line);
    kill(who, "test"); if (keptLine(who) || keptEndingLine(null).includes(crewFirstName(who))) errors.push(who + ": alive because of you, and dead"); r.kept++; }
  const end = flags => { resolveEnding(); r.endings++; return [document.getElementById("ending-title").textContent, document.getElementById("ending-text").textContent]; };
  for (const [want, more] of [["Fracture", { cohesion: 10 }], ["The Long Dark", { cohesion: 40 }], ["Still Burning", { cohesion: 70, lead: "together" }]]) {
    start({ leadership: more.lead || "hard", said_elias: "brace" }); state.cohesion = more.cohesion; kill("rourke", "died with company"); kill("jiro", "left in the blister"); state.survivors = 7;
    const [title, text] = end(), second = text.split("\\n\\n")[1]; if (title !== want) { errors.push("wanted " + want + ", got " + title); continue; }
    if (!/Rourke died with you/.test(second) || !/You left Jiro/.test(second)) errors.push(title + ": the dead aren't at the top: " + second);
    if (text.split("You left Jiro").length !== 2) errors.push(title + ": told twice"); if ((title === "Fracture") !== /two lists of the dead/.test(text)) errors.push(title + ": the lists");
    if (!text.includes("You blew a piece") && !text.includes("because you blew a piece")) errors.push(title + ": Elias"); if (!/PLEASE|if that's an order/.test(text)) errors.push(title + ": how you led them");
  }
  start({}); for (const who of ["lena", "mira"]) state.romance[who] = true; state.trust.mira = 0; kill("rourke", "died with company"); state.affinity.lena = 60;
  if (!isWary("mira")) errors.push("Mira isn't wary"); else if (closingOthersLine("Still Burning", { who: "lena", partner: true, away: false })) errors.push("wary, and still on the list on the door");
  for (const [title, more, flags, why] of [["The Living Ship", {}, { vault_sacrifice: "living" }, /start a town/], ["Fracture", { cohesion: 10 }, {}, /haven't got one/], ["The Long Dark", { cohesion: 40 }, {}, /haven't got one/],
    ["Still Burning", { cohesion: 70, integrity: 30 }, {}, /break up/], ["The Quiet Ship", { survivors: 4, embryos: 20 }, {}, /Landing takes six people, and there are/]]) for (const round of ["1", "2", "3"]) for (const last of ["all", undefined]) {
    start({ final: "hold", leadership: "together", last_order: last, round, ...flags }); Object.assign(state, { integrity: 60, cohesion: 60, embryos: 70 }, more); kill("rourke", "died with company");
    const [got, text] = end(), at = title + ", run " + round; if (got !== title) { errors.push("wanted " + at + ", got " + got); continue; }
    if (text.split(ENDING_TOLD.course_on[round - 1]).length !== 2 || !why.test(text)) errors.push(at + ": not told what became of the course: " + text.slice(0, 300));
    start({ final: "comfort", round, ...flags }); if (courseLine("comfort")) errors.push(at + ": a course that nobody set");
  }
  start({ junctionChoice: "mira", lamp: "asked", past: "owned", berth_told: "said", way_lena: "surgery" }); state.romance.lena = state.romance.mira = true;
  const page = who => crewEpilogues().find(p => p.startsWith(who)) || "", hour = /private hour|free hour/;
  if (!hour.test(page("Mira")) || hour.test(page("Lena"))) errors.push("Mira had the last free hour: " + page("Lena"));
  state.flags.lena_last_hour = true; if (!/Mira had your last free hour, and then you went on to Lena, and stayed/.test(page("Lena"))) errors.push("you stayed with Lena afterward: " + page("Lena"));
  if (!/bone marrow/.test(page("Lena")) || /laundry|stayed shut/.test(page("Elias")) || !/told everybody/.test(page("Elias"))) errors.push("the marrow, the coat or the file: " + page("Lena") + page("Elias"));
  state.flags.alarm_lena = "hers"; kill("lena", "resources diverted to the vault"); if (!/said no to being treated/.test(whatRemainsDeathClause("lena", state.deathCause.lena)) || opinionReasons("tomas").some(r => /medicine/.test(r.words))) errors.push("Lena's own no is called your order");
  return { errors, r };
})())`, 60_000));
assert.deepEqual(out.errors, [], out.errors.join("\n"));
assert.ok(out.r.causes > 30 && out.r.kept > 30 && out.r.endings === 33, JSON.stringify(out.r));
console.log(`own endings: ${out.r.causes} deaths, ${out.r.kept} ways to have been saved, ${out.r.endings} endings read.`);
