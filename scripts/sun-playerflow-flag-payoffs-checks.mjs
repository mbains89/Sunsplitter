// SUN-FLAG-PAYOFFS-01 — three setups the game wrote and never read now pay off in text:
// embryo_ceiling (arc_future_2) in vault_sacrifice's pre-choice narration; lena_notes (offshift_lena)
// in Lena's What Remains paragraph, alive and dead; vault_face_read (act3_vault_face_read) in Sela's
// paragraph, or Elias's when Sela is dead. Every line is played through the scene that writes its
// flag, renders only with that flag, and stays honest for the dead. No state records who sat at the
// manifest terminal, so crewEpilogues infers it from whether Sela is dead; that holds only while
// Sela's one death site (vent) comes before the vault face, which this file pins statically and in
// seeded real play. The retired vault_face flag is no longer written.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const EMBRYO = "The lower number that you accepted for the vault is still on the board, and whatever it loses now comes off that.";
const LENA_ALIVE = " You have her succession notes, for whoever does her job next, in her handwriting; the thinner folder is about herself, and it still says no last dose.";
const LENA_DEAD = " You had her succession notes, for whoever would do her job next, in her handwriting.";
const SELA = " You read her one line out of the vault's list, E-6104, with no name on it; she didn't ask for the next one.";
const ELIAS_ALIVE = " His manifest count has a second column, one entry long, in your name.";
const ELIAS_DEAD = " His manifest count had a second column, one entry long, in your name.";
const ORDER = ["rourke", "lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
const at = k => ORDER.indexOf(k);
const count = (hay, needle) => hay.split(needle).length - 1;

const runtime = loadGame(ROOT);
const out = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const fresh = () => { resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; kill("rourke", "died with company"); };
  const story = () => document.getElementById("story").innerHTML;
  const choicesOf = id => { const s = scenes[id]; return (typeof s.choices === "function" ? s.choices() : s.choices) || []; };
  const row = {};

  // embryo_ceiling, written by either arc_future_2 route, read in vault_sacrifice before the choice only.
  row.embryo = [];
  for (const route of ["refuse", "no_parts"]) for (const miraDead of [false, true]) {
    fresh(); if (miraDead) kill("mira", "finished the repair");
    if (route === "no_parts") { state.embryos = 40; state.supplies = 1; }
    showScene("arc_future_2");
    const pick = choicesOf("arc_future_2").find(c => c.flag && c.flag.embryo_ceiling && (route === "refuse" ? c.text.startsWith("Keep the lights on") : c.text.startsWith("There are no parts")));
    if (pick) makeChoice(pick);
    state.supplies = 61; state.embryos = Math.max(state.embryos, 60);
    const flag = state.flags.embryo_ceiling;
    showScene("vault_sacrifice");
    const before = story();
    const choice = choicesOf("vault_sacrifice").find(c => c.flag && c.flag.vault_sacrifice);
    makeChoice(choice);
    showScene("vault_sacrifice");
    row.embryo.push({ route, miraDead, picked: !!pick, flag, before, after: story() });
  }
  fresh(); showScene("vault_sacrifice"); row.embryoUnset = story();

  // lena_notes, written on entry to offshift_lena.
  const lena = (setup, notes) => { fresh(); if (notes) showScene("offshift_lena"); const flag = state.flags.lena_notes; setup(); return { flag, paragraphs: crewEpilogues() }; };
  row.lena = {
    alive: lena(() => {}, true),
    dying: lena(() => { state.dying.lena = "kept working until the clock ran out"; }, true),
    deadClock: lena(() => kill("lena", "kept working until the clock ran out"), true),
    deadVault: lena(() => kill("lena", "resources diverted to the vault"), true),
    unset: lena(() => {}, false)
  };

  // vault_face_read, written on entry to act3_vault_face_read through "Read the next name yourself."
  const vault = (pre, post) => { fresh(); pre(); showScene("act3_vault_face"); const read = choicesOf("act3_vault_face").find(c => c.next === "act3_vault_face_read");
    const faceText = story(); if (read) makeChoice(read); const readText = story(); const flags = { read: state.flags.vault_face_read, face: state.flags.vault_face }; post();
    return { offered: !!read, faceText, readText, flags, paragraphs: crewEpilogues() }; };
  row.vault = {
    both: vault(() => {}, () => {}),
    selaOnly: vault(() => kill("elias", "held the line"), () => {}),
    eliasOnly: vault(() => kill("sela", "vented at twenty"), () => {}),
    eliasLater: vault(() => kill("sela", "vented at twenty"), () => kill("elias", "held the line")),
    neither: vault(() => { kill("sela", "vented at twenty"); kill("elias", "held the line"); }, () => {})
  };
  fresh(); showScene("act3_vault_face"); row.vaultLeft = { flags: { read: state.flags.vault_face_read, face: state.flags.vault_face }, paragraphs: crewEpilogues() };
  return row;
})())`, 180_000));

// embryo_ceiling
assert.equal(out.embryo.length, 4);
for (const c of out.embryo) {
  const label = `embryo ${c.route}${c.miraDead ? " (Mira dead)" : ""}`;
  assert.ok(c.picked && c.flag === "lowered", `${label}: arc_future_2 did not write embryo_ceiling`);
  assert.equal(count(c.before, EMBRYO), 1, `${label}: the pre-choice text should carry the lower-ceiling line once`);
  assert.ok(c.before.indexOf("for as long as you live in it.") < c.before.indexOf(EMBRYO), `${label}: the line should follow the irreversible-damage sentence`);
  assert.ok(!c.after.includes(EMBRYO), `${label}: the post-choice text repeats the line`);
  if (c.miraDead) assert.ok(!c.before.includes("Mira"), `${label}: the dead are named`);
}
assert.ok(!out.embryoUnset.includes("The lower number that you accepted for the vault"), "embryo: line renders without embryo_ceiling");

// lena_notes
const L = out.lena;
for (const k of ["alive", "dying", "deadClock", "deadVault"]) assert.equal(L[k].flag, true, `lena ${k}: offshift_lena did not write lena_notes`);
for (const k of ["alive", "dying"]) {
  const p = L[k].paragraphs[at("lena")];
  assert.equal(count(p, LENA_ALIVE), 1, `lena ${k}: alive line missing: ${p}`);
  assert.ok(!p.includes(LENA_DEAD), `lena ${k}: dead line for a living Lena`);
  assert.ok(p.indexOf(LENA_ALIVE) < p.indexOf("Rourke's chart") || !p.includes("Rourke's chart"), `lena ${k}: line should sit before the Rourke clause`);
}
for (const k of ["deadClock", "deadVault"]) {
  const p = L[k].paragraphs[at("lena")];
  assert.equal(count(p, LENA_DEAD), 1, `lena ${k}: dead line missing: ${p}`);
  assert.ok(!p.includes(LENA_ALIVE) && !/still says|are in your keeping/.test(p), `lena ${k}: present tense for the dead: ${p}`);
}
assert.ok(!/succession notes/.test(L.unset.paragraphs.join("\n")), "lena: notes line renders without lena_notes");

// vault_face_read
const V = out.vault;
for (const [k, v] of Object.entries(V)) assert.equal(v.flags.face, undefined, `vault ${k}: the retired vault_face flag is still written`);
assert.equal(out.vaultLeft.flags.face, undefined, "vault: the retired vault_face flag is still written");
for (const k of ["both", "selaOnly", "eliasOnly", "eliasLater"]) assert.ok(V[k].offered && V[k].flags.read === true, `vault ${k}: "Read the next name yourself." did not write vault_face_read`);
assert.ok(!V.neither.offered && V.neither.flags.read === undefined, "vault neither: the read is offered with no one at the terminal");
const sela = v => v.paragraphs[at("sela")], elias = v => v.paragraphs[at("elias")];
for (const k of ["both", "selaOnly"]) {
  assert.ok(V[k].readText.includes("Sela moves her finger down one line"), `vault ${k}: Sela should be at the terminal`);
  assert.equal(count(sela(V[k]), SELA), 1, `vault ${k}: Sela line missing: ${sela(V[k])}`);
  assert.ok(!/manifest count/.test(elias(V[k])), `vault ${k}: Elias credited for Sela's read`);
}
for (const k of ["eliasOnly", "eliasLater"]) {
  assert.ok(V[k].readText.includes("Elias slides the tablet"), `vault ${k}: Elias should be at the terminal`);
  assert.ok(!sela(V[k]).includes("manifest"), `vault ${k}: a dead Sela credited: ${sela(V[k])}`);
}
assert.equal(count(elias(V.eliasOnly), ELIAS_ALIVE), 1, `vault eliasOnly: Elias line missing: ${elias(V.eliasOnly)}`);
assert.ok(elias(V.eliasLater).includes(ELIAS_DEAD) && !elias(V.eliasLater).includes(ELIAS_ALIVE), `vault eliasLater: the dead Elias keeps present tense: ${elias(V.eliasLater)}`);
assert.ok(elias(V.eliasOnly).indexOf(ELIAS_ALIVE) === elias(V.eliasOnly).indexOf(".") + 1, "vault eliasOnly: the line should follow Elias's opener");
for (const v of [V.neither, out.vaultLeft]) assert.ok(!/manifest/.test(v.paragraphs.join("\n")), "vault: a manifest line renders without vault_face_read");

// The attribution guard. Sela's only death site must be the vent scene. A new site anywhere — and
// above all one reachable after act3_vault_face_read — would let a Sela who read beside the
// Commander die later and hand her line to Elias. If you add one, rework the attribution in
// crewEpilogues (Sela and Elias blocks) before adding it to SELA_DEATH_SITES.
const SELA_DEATH_SITES = new Set(["vent"]);
// SUN-PLANET-YEAR-03: long_stops is after the landing. Sela may die there, and keeps her own line: selaRead() in src/state.js.
const ON_THE_GROUND = new Set(["long_stops"]);
const DYNAMIC_VICTIMS = { "state.flags.prom_line_other": ["prom_vent", "prom_line"] };
const sceneIds = JSON.parse(runtime.evaluate("JSON.stringify(Object.keys(scenes))"));
const chunks = {}, outside = [];
for (const file of readdirSync(resolve(ROOT, "src")).filter(f => f.endsWith(".js")).sort()) {
  let cur = null;
  for (const [i, line] of readFileSync(resolve(ROOT, "src", file), "utf8").split("\n").entries()) {
    const head = line.match(/^ {0,2}["']?([a-z0-9_]+)["']?\s*:\s*\{/);
    if (head && sceneIds.includes(head[1])) cur = head[1];
    else if (/^\}\);?\s*$/.test(line)) cur = null;
    const code = line.replace(/\/\/.*$/, "");
    if (cur) chunks[cur] = (chunks[cur] || "") + code + "\n";
    else if (/\bkill\(/.test(code) && !/^\s*function kill\(/.test(code)) outside.push(`${file}:${i + 1}`);
  }
}
assert.deepEqual(sceneIds.filter(id => !chunks[id]), [], "guard: a registered scene was not found in src/ (the scanner needs updating)");
assert.deepEqual(outside, [], `guard: kill() called outside a scene body; review it for Sela: ${outside.join(", ")}`);
// Deaths go through kill() and meters through updateStats(), anywhere in src/. The places that write one by hand are listed here, each with
// how many lines do: the two helpers and the promise a run starts with (state.js), a save being read (engine-save.js), a price tried out and
// put back at once (whose-alarms.js), and Vess, who is counted in once she is aboard (scenes-17.js) or just before she dies outside (scenes-73.js).
const METER_BY_HAND = /\bstate\.(?:survivors|integrity|cohesion|supplies|embryos)\s*(?:(?:[-+*/%]|\*\*|\?\?|\|\||&&)?=(?![=>])|\+\+|--)|(?:\+\+|--)state\.(?:survivors|integrity|cohesion|supplies|embryos)\b/;
const DEATH_BY_HAND = /\bstate\.dead\s*(?:=(?![=>])|\.\s*(?:push|unshift|splice|pop|shift)\(|\.length\s*=(?!=)|\[[^\]]*\]\s*=(?!=))/;
for (const bad of ["state.cohesion -= 15;", "state.supplies = 0;", "state.survivors--;"]) assert.ok(METER_BY_HAND.test(bad), `guard: the scan misses ${bad}`);
for (const bad of ['state.dead = [...state.dead, "tomas"];', 'state.dead.push("tomas");']) assert.ok(DEATH_BY_HAND.test(bad), `guard: the scan misses ${bad}`);
for (const fine of ["if (state.cohesion === 5)", "state.cohesion >= 5", "state.dead.includes(who)"]) assert.ok(!METER_BY_HAND.test(fine) && !DEATH_BY_HAND.test(fine), `guard: the scan refuses ${fine}`);
const byHand = { meters: {}, deaths: {} };
for (const file of readdirSync(resolve(ROOT, "src")).filter(f => f.endsWith(".js")).sort()) {
  for (const line of readFileSync(resolve(ROOT, "src", file), "utf8").split("\n")) {
    const code = line.replace(/\/\/.*$/, "");
    if (METER_BY_HAND.test(code)) byHand.meters[file] = (byHand.meters[file] || 0) + 1;
    if (DEATH_BY_HAND.test(code)) byHand.deaths[file] = (byHand.deaths[file] || 0) + 1;
  }
}
assert.deepEqual(byHand.meters, { "engine-save.js": 5, "scenes-17.js": 1, "scenes-73.js": 1, "state.js": 2, "whose-alarms.js": 1 }, "guard: a meter is written by hand instead of through updateStats()");
assert.deepEqual(byHand.deaths, { "engine-save.js": 1, "state.js": 1 }, "guard: somebody is put among the dead by hand instead of through kill()");
const selaSites = [];
for (const [id, src] of Object.entries(chunks)) {
  for (const m of src.matchAll(/\bkill\(\s*([^,)]+)/g)) {
    if (ON_THE_GROUND.has(id)) continue;
    const arg = m[1].trim();
    const literal = arg.match(/^["'`]([a-z]+)["'`]$/);
    if (literal) { if (literal[1] === "sela") selaSites.push(id); continue; }
    assert.ok(DYNAMIC_VICTIMS[arg], `guard: ${id} kills a computed victim (${arg}); prove it is never Sela and list it in DYNAMIC_VICTIMS`);
  }
}
for (const writer of Object.values(DYNAMIC_VICTIMS).flat()) assert.ok(chunks[writer] && !/["'`]sela["'`]/.test(chunks[writer]), `guard: ${writer} may choose Sela as the promise-test victim`);
assert.deepEqual(selaSites.sort(), [...SELA_DEATH_SITES].sort(), `guard: Sela death sites changed (${selaSites.join(", ")}); the vault-read attribution in crewEpilogues assumes vent is her only one`);

// Seeded real play (no-repeat-lap runner pattern): Sela never dies after the vault read, and every
// payoff line renders only with its flag and with the right reader.
const RUNS = 100;
const play = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  let seed = 4127;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  Math.random = rnd;
  const enabled = c => c && choiceIsOpen(c);
  const realKill = kill; let log = null;
  kill = function (who, cause) { if (log && who === "sela" && !state.dead.includes("sela")) log.selaDiedAfterRead = !!state.flags.vault_face_read && state.scene !== "long_stops"; return realKill(who, cause); };
  const rows = [];
  for (let r = 0; r < ${RUNS}; r++) {
    resetRunState(); log = {}; showScene("wake");
    let ended = false, selaAtRead = null, embryoShown = false;
    for (let step = 0; step < 700; step++) {
      const id = state.scene;
      if (document.getElementById("story").innerHTML.includes("The lower number that you accepted for the vault")) embryoShown = true;
      if (id === "act3_vault_face_read" && selaAtRead === null) selaAtRead = isAlive("sela");
      if (id === "ending_check" || !scenes[id]) { ended = true; break; }
      const sc = scenes[id];
      const list = ((typeof sc.choices === "function" ? sc.choices() : sc.choices) || []).filter(enabled);
      if (!list.length) break;
      makeChoice(list[Math.floor(rnd() * list.length)]);
    }
    const epi = crewEpilogues().join("\\n");
    rows.push({ ended, embryoShown, selaAtRead, log, f: { e: state.flags.embryo_ceiling, l: !!state.flags.lena_notes, v: !!state.flags.vault_face_read, face: state.flags.vault_face },
      lena: epi.includes("succession notes"), sela: epi.includes("one line out of the vault's list"), elias: epi.includes("manifest count") });
  }
  kill = realKill;
  return rows;
})())`, 600_000));
assert.equal(play.length, RUNS);
for (const [i, r] of play.entries()) {
  assert.ok(r.ended, `play ${i}: run did not end`);
  assert.notEqual(r.log.selaDiedAfterRead, true, `play ${i}: Sela died after the vault read`);
  assert.equal(r.f.face, undefined, `play ${i}: vault_face written`);
  assert.ok(!r.embryoShown || r.f.e === "lowered", `play ${i}: embryo line without embryo_ceiling`);
  assert.equal(r.lena, r.f.l, `play ${i}: Lena notes line ${r.lena ? "without" : "missing with"} lena_notes`);
  assert.equal(r.sela || r.elias, r.f.v, `play ${i}: manifest line ${r.f.v ? "missing with" : "without"} vault_face_read`);
  if (r.f.v) assert.equal(r.sela, r.selaAtRead === true, `play ${i}: manifest line credited to the wrong reader`);
}
const n = k => play.filter(r => r[k]).length;
console.log(`PASS sun-playerflow-flag-payoffs: embryo_ceiling, lena_notes and vault_face_read pay off only with their flags, alive and dead; vault_face retired; Sela's only death site is vent; ${RUNS} seeded runs (embryo ${n("embryoShown")}, Lena ${n("lena")}, Sela ${n("sela")}, Elias ${n("elias")}) with no line off its flag or reader`);
