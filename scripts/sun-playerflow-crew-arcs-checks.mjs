// SUN-CREW-ARCS-01 — one private hour each for Jiro and Vess, and what comes of it.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. the corridor offers each hour only while its person lives and it has not been spent, Jiro's only
//      after his stool was taken, and both corridor stops offer them;
//   2. every answer returns to the corridor, writes its flag once and costs no resources;
//   3. each answer is heard again at the Last Off-Shift, in the ending and in What Remains, and an
//      unspent hour is never mentioned;
//   4. the dead never appear in either hour, and the late-hour plates show only their living owner.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const start = () => { resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true; kill("rourke", "test");
    Object.assign(state.flags, { vault_sacrifice: "living", warmth_meal: true, warmth_laughter: true, warmth_music: true }); };
  const offers = (id, fn) => fn().some(c => c.next === id);
  const res = () => [state.integrity, state.cohesion, state.supplies, state.embryos].join();
  const r = { offer: {}, walks: [], echoes: {}, silent: [], dead: [], plates: {} };
  start(); r.offer.jiroUnbonded = offers("jiro_gap", act3SpineOffers);
  mark("jiro", "bonded"); r.offer.jiro = offers("jiro_gap", act3SpineOffers) && offers("jiro_gap", lateSpineOffers);
  r.offer.vess = offers("vess_bunk", act3SpineOffers) && offers("vess_bunk", lateSpineOffers);
  kill("jiro", "test"); kill("vess", "test"); r.offer.dead = offers("jiro_gap", act3SpineOffers) || offers("vess_bunk", act3SpineOffers);
  const echo = () => ({ jiro: scenes.offshift_jiro.text, vess: scenes.offshift_vess.text, remains: crewEpilogues().join(" ") });
  const closing = who => { state.affinity = Object.assign({}, state.affinity, Object.fromEntries(Object.keys(state.affinity).map(k => [k, 0]))); state.affinity[who] = 50; return endingClosing("Still Burning"); };
  start(); mark("jiro", "bonded"); r.echoes.none = { ...echo(), jiroEnd: closing("jiro"), vessEnd: closing("vess") };
  for (const [id, key, who] of [["jiro_gap", "jiro_gap", "jiro"], ["vess_bunk", "vess_bunk", "vess"]]) {
    for (let i = 0; i < 3; i++) for (let last = 0; last < 2; last++) {
      start(); mark("jiro", "bonded"); showScene(id); const before = res(), seen = [state.scene];
      makeChoice(scenes[id].choices[i]); seen.push(state.scene);
      const answer = state.flags[key];
      if (state.scene !== "act3_spine_next") { makeChoice(scenes[state.scene].choices[last]); seen.push(state.scene); }
      r.walks.push({ id, answer, end: seen[seen.length - 1], paid: res() !== before, again: offers(id, act3SpineOffers) });
      r.echoes[answer] = { ...echo(), jiroEnd: closing("jiro"), vessEnd: closing("vess") };
    }
  }
  for (const id of ["jiro_gap", "jiro_gap_watch", "vess_bunk", "vess_bunk_night"]) for (const who of ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"]) {
    start(); state.flags.jiro_gap = "watch"; state.flags.vess_bunk = "granted"; kill(who, "test");
    if (new RegExp(crew[who].first).test(scenes[id].text)) r.dead.push(id + ":" + who);
    if (resolveSceneImage(id, scenes[id]).includes("nightshift") && who === "jiro") r.dead.push(id + " plate");
  }
  const plate = id => resolveSceneImage(id, scenes[id]).replace("images/", "");
  start(); r.plates.friend = plate("lena_last_hour"); state.romance.lena = true; r.plates.lena = plate("lena_last_hour");
  r.plates.sela = [plate("offshift_sela"), plate("sela_past_amber")]; r.plates.amara = plate("offshift_amara"); state.flags.breath_answer = "garden"; r.plates.bare = plate("offshift_amara");
  for (const k of ["lena", "sela", "amara"]) kill(k, "test"); r.plates.gone = ["lena_last_hour", "offshift_sela", "sela_past_amber", "offshift_amara"].map(plate);
  return r;
})())`));

assert.deepEqual(out.offer, { jiroUnbonded: false, jiro: true, vess: true, dead: false }, "the corridor offers the hours at the wrong time");
assert.equal(new Set(out.walks.map(w => w.answer)).size, 6, "six different answers");
for (const w of out.walks) {
  assert.equal(w.end, "act3_spine_next", `${w.id} ${w.answer}: did not return to the corridor`);
  assert.equal(w.paid, false, `${w.id} ${w.answer}: cost a resource`);
  assert.equal(w.again, false, `${w.id} ${w.answer}: offered twice`);
}
const e = out.echoes;
assert.doesNotMatch(Object.values(e.none).join(" "), /day fourteen|estimated|o'clock fix|berth fourteen/i, "an unspent hour is mentioned");
assert.match(e.marked.jiro, /says 'estimated\.'/); assert.match(e.marked.remains, /marked "estimated,"/);
assert.match(e.kept.jiro, /Day fourteen/); assert.match(e.kept.remains, /never took, and it went no further/);
assert.match(e.watch.jiro, /I slept until six/); assert.match(e.watch.remains, /ran the four o'clock fix/); assert.match(e.watch.jiroEnd, /That one is yours/);
for (const a of ["granted", "carried", "captain"]) {
  assert.match(e[a].vess, /gone to berth fourteen/, a); assert.match(e[a].remains, /Berth fourteen has her name on it/, a); assert.match(e[a].vessEnd, /She is in berth fourteen/, a);
}
assert.deepEqual(out.dead, [], "somebody dead appears");
assert.deepEqual(out.plates.friend, "lena.jpg"); assert.equal(out.plates.lena, "offshift_lena.jpg");
assert.deepEqual(out.plates.sela, ["offshift_sela_lamp.jpg", "offshift_sela_lamp.jpg"]);
assert.equal(out.plates.amara, "offshift_amara.jpg"); assert.equal(out.plates.bare, "amara.jpg");
assert.ok(out.plates.gone.every(p => /^corridor|^art_r2/.test(p)), `a dead owner's plate is still shown: ${out.plates.gone}`);

// SUN-ONE-STORY-01: Amara's lamp. Only from the briefing, only while she lives, no cost, and heard again.
const lamp = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const list = id => { const s = scenes[id]; return typeof s.choices === "function" ? s.choices() : s.choices; };
  const read = id => { const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text; };
  const begin = () => { resetRunState(); for (const k of ["tomas", "jiro", "vess"]) state.recovered[k] = true; };
  const r = { rows: {} };
  begin(); r.offered = list("act3_reckoning_briefing").some(c => c.next === "amara_rows" && c.alive === "amara"); r.brief = read("act3_reckoning_briefing");
  kill("amara", "test"); r.deadBrief = read("act3_reckoning_briefing"); r.deadEntry = scenes.amara_rows.onEnter(); r.deadText = read("amara_rows");
  for (const garden of [false, true]) list("amara_rows").forEach((c, i) => {
    begin(); showScene("amara_rows"); const was = JSON.stringify([state.integrity, state.cohesion, state.supplies, state.embryos]);
    makeChoice(list("amara_rows")[i]);
    const row = { at: state.scene, paid: was !== JSON.stringify([state.integrity, state.cohesion, state.supplies, state.embryos]) };
    if (garden) state.flags.breath_answer = "garden";
    state.affinity.amara = 95; row.off = read("offshift_amara"); row.meal = read("warmth_meal"); row.end = endingClosing("The Living Ship"); row.land = endingClosing("Landfall"); row.remains = crewEpilogues().join(" ");
    r.rows[state.flags.amara_rows + (garden ? "+garden" : "")] = row;
  });
  return r;
})())`));
assert.ok(lamp.offered); assert.match(lamp.brief, /Amara has borrowed the grease pencil/);
assert.doesNotMatch(lamp.deadBrief + lamp.deadText, /Amara/); assert.equal(lamp.deadEntry, "observation_nightshift");
assert.equal(Object.keys(lamp.rows).length, 6);
for (const [k, row] of Object.entries(lamp.rows)) { assert.equal(row.at, "observation_nightshift", k); assert.equal(row.paid, false, k); assert.match(row.remains, /last spare lamp/, k); }
assert.match(lamp.rows.arrival.off, /knee-high/); assert.match(lamp.rows["arrival+garden"].off, /Forty grains/); assert.match(lamp.rows.table.off, /Three small red peppers/);
assert.match(lamp.rows["both+garden"].off, /dried pepper.*barley she never sowed/); assert.match(lamp.rows.table.meal, /four flowers/); assert.doesNotMatch(lamp.rows.arrival.meal, /flowers/);
assert.match(lamp.rows.table.end, /red pepper on your plate/); assert.doesNotMatch(lamp.rows["table+garden"].end, /red pepper/);
assert.match(lamp.rows.arrival.land, /tray of the barley/); assert.match(lamp.rows["both+garden"].land, /twist of paper/); assert.doesNotMatch(lamp.rows.table.land, /barley/);

console.log(`PASS sun-playerflow-crew-arcs: Jiro's and Vess's hours open once each, ${out.walks.length} walks return to the corridor and cost nothing, every answer is heard again later, and nobody dead is shown`);
