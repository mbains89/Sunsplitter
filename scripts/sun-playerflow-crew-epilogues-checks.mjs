// SUN-CREW-EPILOGUES-01 (ROADMAP §14A Wave 1, workstream 4) — one paragraph per crew member in What
// Remains, under the 3–6 reflection lines, in its own element. Every crew member gets exactly one
// paragraph in crew order; "X was dead" opens X's paragraph if and only if X is dead, and the logged
// cause clause prints once, in the reflection lines, never again in the paragraph (decision 21,
// SUN-WHATREMAINS-DEATH-ONCE-01); when a broken promise kills (Amara's vent, Lena's line, played
// through their own scenes), the death prints once and the promise is still read
// (SUN-PROMISE-DEATH-ONCE-01); unrecovered crew were never aboard; the dead get no present-tense
// credit; untested promises are never mentioned (L-024); the reflection lines and their element are
// unchanged; the block is pure.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const runtime = loadGame(ROOT);
const ORDER = ["rourke", "lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
const FIRST = { rourke: "Rourke", lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const DEATHS = [
  ["lena", "resources diverted to the vault"], ["lena", "kept working until the clock ran out"],
  ["elias", "held the line"], ["mira", "would not leave the board"], ["mira", "finished the repair"], ["mira", "lost the shared medical line to Lena"],
  ["tomas", "refused the order and paid for it"], ["tomas", "went back for the living and did not return"],
  ["amara", "vented with the lower ring"], ["jiro", "vented with the lower ring"], ["jiro", "vented breathing in the service pocket"],
  ["sela", "vented at twenty"], ["vess", "lost the shared medical line to Lena"], ["vess", "vented breathing in the service pocket"]
];
const diedRe = (first) => new RegExp(`\\b${first} was dead (?:when the run ended|inside the first hour)\\b`);
const causeRe = /\b(?:died|went back for the living and did not return|finished the repair and died)\b/;
const creditRe = /\b(?:he|she) (?:still|keeps|counts|tends|tastes|eats|covers|is|argues|flies|wins|logs|speaks|waits|watches|looks|says)\b/;

const out = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const fresh = () => { resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; kill("rourke", "died with company"); };
  const row = {};
  // All alive, nothing else: nine paragraphs in order.
  fresh(); row.alive = crewEpilogues();
  // Every authored death, one at a time.
  row.deaths = ${JSON.stringify(DEATHS)}.map(([who, cause]) => { fresh(); kill(who, cause); return { who, cause, clause: whatRemainsDeathClause(who, cause), facts: whatRemainsFacts().join("\\n"), paragraphs: crewEpilogues() }; });
  // Unrecovered trio.
  resetRunState(); kill("rourke", "died in silence while orders waited"); row.unrecovered = crewEpilogues();
  // L-024: untested promises never mentioned; tested ones are.
  fresh(); for (const k of ["lena", "elias", "mira", "tomas", "amara", "sela"]) state.promises[k] = "made"; row.untested = crewEpilogues();
  fresh(); state.promises.lena = "declined"; state.promises.sela = "declined"; row.declined = crewEpilogues();
  fresh(); state.promises.lena = "kept"; state.promises.amara = "broken"; state.promises.elias = "broken"; state.flags.prom_deck4_edited = true; state.promises.mira = "kept"; state.promises.sela = "broken"; state.promises.tomas = "kept"; mark("tomas", "bonded"); state.crisisPath = "custody"; row.tested = crewEpilogues();
  fresh(); state.promises.lena = "broken"; row.lenaBrokenNoDeath = { paragraphs: crewEpilogues(), facts: whatRemainsFacts() };
  // SUN-PROMISE-DEATH-ONCE-01: the two promise tests that kill, played through their own scenes.
  const vent = () => { state.crisisPath = "breath"; state.promises.amara = "made"; showScene("prom_vent"); makeChoice(scenes.prom_vent.choices[1]); };
  const line = () => { state.promises.lena = "made"; showScene("prom_line"); makeChoice(scenes.prom_line.choices[1]); };
  const promiseDeaths = {
    "amara->jiro": () => { fresh(); vent(); },
    "amara->vess": () => { fresh(); state.recovered.jiro = false; vent(); },
    "lena->jiro": () => { fresh(); line(); },
    "lena->vess": () => { fresh(); state.recovered.jiro = false; line(); },
    "lena->mira": () => { fresh(); state.crisisPath = "custody"; state.flags.custody_answer = "severed"; line(); },
    "amara->jiro+lena->vess": () => { fresh(); vent(); line(); }
  };
  row.promiseDeaths = Object.entries(promiseDeaths).map(([label, play]) => {
    play();
    const victims = label.split("+").map(pair => pair.split("->")[1]);
    return { label, victims, dead: state.dead.slice(), promises: { amara: state.promises.amara, lena: state.promises.lena },
      clauses: victims.map(k => whatRemainsDeathClause(k, state.deathCause[k])), facts: whatRemainsFacts(), paragraphs: crewEpilogues() };
  });
  // A dense living run and the same run with the partner dead.
  const dense = () => { fresh(); state.flags.rourke = "stopped"; state.flags.ship_memory = "proper_seal"; state.flags.vault_sacrifice = "future"; state.flags.changeorders = "logged"; mark("mira","drive_first"); mark("elias","approved_vent"); state.romance.lena = true; mark("lena","dying_held"); state.flags.trays_dead = true; state.flags.tomas = "living"; mark("tomas","held"); state.flags.stores = "seize"; state.flags.hydro = "full"; mark("amara","plants_matter"); state.flags.burn_unverified = true; mark("jiro","bonded"); mark("sela","spoken"); state.flags.sela_vault_vow = "accepted"; state.flags.pursuit_sela_cost = "vow"; state.flags.custody_answer = "shared"; state.flags.busDowngraded = true; state.flags.last_tx_spent = true; state.flags.vess_intimate = true; state.romance.vess = true; state.flags.junctionChoice = "sela"; state.flags.pair_fix = "both"; state.flags.pair_burn = "finding"; state.flags.pair_triage = "count"; state.flags.pair_seal = "names"; state.flags.pair_grudge = true; state.flags.pair_favor = true; state.flags.lena_notes = true; state.flags.vault_face_read = true; };
  dense(); row.dense = crewEpilogues();
  // SUN-RECAP-HONESTY-01: "You sat with her once at yellow" needs Sela's lamp hour attended (the dense run picks
  // her junction hour; Vess's late hour still comes last). Another pick, or her ritual skipped, drops it.
  dense(); state.flags.junctionChoice = "vess"; row.selaNotAttended = crewEpilogues();
  dense(); state.flags.junctionChoice = "none"; row.selaNoHour = crewEpilogues();
  // SUN-RECAP-HONESTY-01: the custody receipt is Elias's own word, and only a living Elias said it.
  dense(); state.crisisPath = "custody"; state.flags.custody_answer = "possession"; row.eliasReceipt = crewEpilogues();
  dense(); state.crisisPath = "custody"; state.flags.custody_answer = "possession"; kill("elias", "held the line"); row.eliasDeadReceipt = crewEpilogues();
  dense(); kill("jiro", "vented with the lower ring"); kill("amara", "vented with the lower ring"); row.denseDead = crewEpilogues();
  // Purity and rendering.
  dense(); const before = JSON.stringify(state); const a = crewEpilogues(), b = crewEpilogues();
  row.pure = JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(state) === before;
  resolveEnding(); if (typeof finishCinematic === "function" && currentCinematic) finishCinematic(); showWhatRemains();
  row.render = { text: document.getElementById("what-remains-text").textContent, facts: whatRemainsFacts().join("\\n\\n"), crew: document.getElementById("what-remains-crew").textContent, joined: crewEpilogues().join("\\n\\n"), headingHidden: document.getElementById("what-remains-crew-heading").classList.contains("hidden"), screen: document.getElementById("what-remains-screen").classList.contains("hidden") };
  return row;
})())`, 180_000));

const expectOrder = (paragraphs, label) => {
  assert.equal(paragraphs.length, ORDER.length, `${label}: expected ${ORDER.length} paragraphs, got ${paragraphs.length}`);
  ORDER.forEach((k, i) => assert.ok(paragraphs[i].startsWith(FIRST[k]), `${label}: paragraph ${i} should start with ${FIRST[k]}: ${paragraphs[i].slice(0, 40)}`));
};
expectOrder(out.alive, "alive");
for (const k of ORDER) {
  const hit = diedRe(FIRST[k]).test(out.alive.join("\n"));
  assert.equal(hit, k === "rourke", `alive: "${FIRST[k]} died" ${hit ? "present for a living" : "missing for a dead"} crew member`);
}
// SUN-BLEAK-ENDING-HONESTY-01 (decision 21): Rourke is dead in every run, so his cause is always in the
// reflection lines; his paragraph opens on him and never restates how or when he died.
assert.ok(!causeRe.test(out.alive[0]) && !/shrapnel|first hour/.test(out.alive[0]), `rourke: the paragraph repeats the death: ${out.alive[0]}`);
for (const d of out.deaths) {
  expectOrder(d.paragraphs, `${d.who}/${d.cause}`);
  const joined = d.paragraphs.join("\n");
  for (const k of ORDER) assert.equal(diedRe(FIRST[k]).test(joined), k === d.who || k === "rourke", `${d.who}/${d.cause}: death sentence wrong for ${FIRST[k]}`);
  const para = d.paragraphs[ORDER.indexOf(d.who)];
  assert.ok(!creditRe.test(para), `${d.who}/${d.cause}: present-tense credit for the dead: ${para}`);
  // Decision 21: the cause prints once, above. The paragraph opens on the person and never repeats it.
  assert.ok(d.facts.includes(d.clause), `${d.who}/${d.cause}: the reflection lines lost the cause clause "${d.clause}"`);
  assert.ok(!para.includes(d.clause) && !causeRe.test(para.split(/(?<=[.!?])\s+/)[0]), `${d.who}/${d.cause}: the paragraph repeats the cause: ${para}`);
}
expectOrder(out.unrecovered, "unrecovered");
for (const k of ["tomas", "jiro", "vess"]) {
  const para = out.unrecovered[ORDER.indexOf(k)];
  assert.ok((para.includes("never brought aboard") || para.includes("never cut out of the blister")) && !diedRe(FIRST[k]).test(para) && para.split(" ").length < 9, `unrecovered ${k}: ${para}`);
}
const promiseNear = (paragraphs, first) => new RegExp(`(?:promise.{0,80}${first}|${first}.{0,80}promise|tested|test\\b)`, "i").test(paragraphs[ORDER.indexOf(first.toLowerCase())]);
for (const k of ["lena", "elias", "mira", "tomas", "amara", "sela"]) {
  assert.ok(!promiseNear(out.untested, FIRST[k]), `untested promise read aloud for ${k} (L-024)`);
}
assert.ok(!promiseNear(out.declined, "Lena") && !promiseNear(out.declined, "Sela"), "declined promise read aloud (L-024)");
assert.ok(out.tested[1].includes("you left it with the other patient, as she had asked") && out.tested[2].includes("with the worst of it taken out") && out.tested[3].includes("You said no to the founders' rules") && out.tested[4].includes("You had promised him that the living would come first, and they did; he counted what it cost.") && out.tested[5].includes("you opened the vent with somebody still in there") && out.tested[7].includes("her job taken away from her, you let them have it"), "tested promises not cited");
// With no recorded death behind it, a broken promise keeps its full sentence (no line changes outside a promise death).
assert.ok(out.lenaBrokenNoDeath.paragraphs[ORDER.indexOf("lena")].includes("you gave it to her, and the other patient died.") && out.lenaBrokenNoDeath.facts.includes("When there was one medical line for two patients, you broke your promise to Lena and gave it to her, and the other patient died."), "broken promise without a recorded death changed");
// SUN-PROMISE-DEATH-ONCE-01 (decision 21): a broken promise that kills prints the death once, in the
// reflection death line with its cause. The promise line and the holder's sentence still say the
// promise broke (L-024) and no longer say the other one died. L-008: 3–6 reflection lines.
const FATAL_LINE = { amara: "You promised Amara that the vent would stay shut, and it didn't.", lena: "You promised Lena that the medical line would stay with the other patient, and it didn't." };
const FATAL_SENTENCE = { amara: " You had promised her that the vent would stay shut, and it didn't, and she wrote it in the log herself.", lena: " When there was one medical line for two patients, you gave it to her." };
const restated = /other patient died|still breathing/;
assert.equal(out.promiseDeaths.length, 6, "promise-death cases missing");
for (const c of out.promiseDeaths) {
  const holders = c.label.split("+").map(pair => pair.split("->")[0]);
  for (const k of c.victims) assert.ok(c.dead.includes(k), `${c.label}: ${k} did not die at the test`);
  holders.forEach(h => assert.equal(c.promises[h], "broken", `${c.label}: ${h}'s promise did not resolve broken`));
  const all = [...c.facts, ...c.paragraphs].join("\n");
  for (const clause of c.clauses) assert.equal(all.split(clause).length - 1, 1, `${c.label}: "${clause}" should print exactly once`);
  assert.ok(!restated.test(all), `${c.label}: a promise sentence restates the death: ${all.match(new RegExp(`[^.\\n]*(?:${restated.source})[^.\\n]*`))}`);
  assert.ok(c.facts.length >= 3 && c.facts.length <= 6, `${c.label}: ${c.facts.length} reflection lines (L-008)`);
  assert.ok(c.facts.includes(FATAL_LINE[holders[0]]), `${c.label}: the promise line does not say the promise broke: ${c.facts.join(" | ")}`);
  for (const h of holders) {
    const para = c.paragraphs[ORDER.indexOf(h)];
    assert.ok(para.includes(FATAL_SENTENCE[h] + " ") || para.endsWith(FATAL_SENTENCE[h]), `${c.label}: ${h}'s paragraph lost the tested promise: ${para}`);
  }
  for (const k of c.victims) {
    const para = c.paragraphs[ORDER.indexOf(k)];
    assert.ok(diedRe(FIRST[k]).test(para) && !causeRe.test(para.split(/(?<=[.!?])\s+/)[0]), `${c.label}: ${k}'s paragraph should open on the person: ${para}`);
  }
}
expectOrder(out.dense, "dense");
assert.ok(out.eliasReceipt[ORDER.indexOf("elias")].includes("said that the vault was full anyway.") && !out.eliasDeadReceipt[ORDER.indexOf("elias")].includes("who was sleeping there"), "Elias custody receipt: wrong word, or a dead Elias still counts");
for (const label of ["selaNotAttended", "selaNoHour"]) assert.ok(!out[label][ORDER.indexOf("sela")].includes("at yellow"), `${label}: yellow line printed without her lamp hour`);
const dense = out.dense.join("\n");
for (const needle of ["treatment stopped, by order", "you were the one who stayed", "You had Rourke put on his list, by name", "until you had the seal mended properly", "He agreed with you about opening the lower ring", "nothing written under REASON", "that the ship came first", "the number, and the reason for it", "eats the paste with everybody else", "if you'd always come for them, you told him yes, and it was enough for him", "living things matter", "who your favorites are", "he never got to check them", "still argues with a dead star catalog", "through both of their logs together", "You sat with her once at yellow", "so that it's in the log, that neither of you", "the second key to the vault", "fuel that the ship still misses", "could send was hers", "was hers to say", "last private hour of the run was hers", "counted who had been cold because of it", "You have her succession notes", "You read her one line out of the vault's list"]) {
  assert.ok(dense.includes(needle), `dense: missing "${needle}"`);
}
for (const [needle, owner] of [["You had Rourke put on his list", "tomas"], ["in the log her way", "mira"], ["through both of their logs together", "vess"], ["who your favorites are", "amara"], ["succession notes", "lena"], ["the vault's list", "sela"]]) {
  assert.equal(out.dense.filter(p => p.includes(needle)).length, 1, `dense: "${needle}" should appear in exactly one paragraph`);
  assert.ok(out.dense[ORDER.indexOf(owner)].includes(needle), `dense: "${needle}" should sit in ${owner}'s paragraph`);
}
for (const [i, p] of out.dense.entries()) assert.ok(p.split(/(?<=[.!?])\s+(?=[A-Z])/).length <= 6, `dense: ${ORDER[i]} runs past six sentences: ${p}`);
assert.ok(out.denseDead[ORDER.indexOf("jiro")].includes("used to argue with a dead star catalog") && !creditRe.test(out.denseDead[ORDER.indexOf("jiro")]) && !creditRe.test(out.denseDead[ORDER.indexOf("amara")]), "dense dead: present-tense credit survived");
assert.ok(out.pure, "crewEpilogues wrote state or differed on a second call");
assert.equal(out.render.text, out.render.facts, "the reflection element no longer equals whatRemainsFacts()");
assert.equal(out.render.crew, out.render.joined, "the crew element does not carry the epilogues");
assert.ok(!out.render.headingHidden && !out.render.screen, "the crew heading or the screen is hidden");
console.log(`PASS sun-playerflow-crew-epilogues: ${ORDER.length} paragraphs in crew order; the dead open on the person and the cause prints once above for ${DEATHS.length} authored causes and ${out.promiseDeaths.length} promise-death cases; unrecovered never aboard; no present-tense credit for the dead; untested promises silent; rendered in its own element under the unchanged reflection lines`);
