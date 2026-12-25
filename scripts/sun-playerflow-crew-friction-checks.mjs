// SUN-CREW-FRICTION-01 (ROADMAP §14A Wave 1, workstream 3) — four one-shot pair scenes where crew
// disagree with each other. Each is offered only while both speakers are alive (and the run fact it
// argues about exists), renders its branch from run facts, writes one flag, one memory and an affinity nudge
// per answer, moves no resource, exits to its host with the reply on top, and is never offered again.
// Dead or unrecovered crew never render the pair. The hub and act2_spine_next keep their other exits.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const runtime = loadGame(ROOT);
const PAIRS = [
  { id: "triage", scene: "pair_triage_chart", flag: "pair_triage", cast: ["lena", "tomas"], host: "act2_spine_next", exit: "act3_reckoning_pattern",
    offer: "Stop at the medbay hatch.", answers: ["chart", "count", "open"], needle: "Neither of them has moved.", fact: "" },
  { id: "seal", scene: "pair_seal_ledger", flag: "pair_seal", cast: ["elias", "tomas"], host: "act3_spine_next", exit: "act3_spine_next",
    offer: "Go to the Deck 4 dog.", answers: ["bulkhead", "names", "both"], needle: "Tomas has the chalk out.", fact: "state.flags.ship_memory = 'proper_seal'; state.flags.feedstock = 'seal';" },
  { id: "burn", scene: "pair_burn_archive", flag: "pair_burn", cast: ["mira", "jiro"], host: "act3_spine_next", exit: "act3_spine_next",
    offer: "Go to the records bay.", answers: ["finding", "width", "both"], needle: "It goes in the log tonight", fact: "state.flags.margin_committed = true; state.flags.burn_unverified = true;" },
  { id: "fix", scene: "pair_fix_track", flag: "pair_fix", cast: ["jiro", "vess"], host: "act3_spine_next", exit: "act3_spine_next",
    offer: "Go to the tracker board", answers: ["fix", "track", "both"], needle: "Which one are we flying?", fact: "state.flags.position_certain = true;" }
];

const out = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const resources = () => [state.survivors, state.integrity, state.cohesion, state.supplies, state.embryos].join("/");
  const fresh = () => { resetRunState(); state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true; state.flags.junctionChoice = "none"; state.supplies = 60; state.integrity = 60; state.cohesion = 50; };
  const story = () => document.getElementById("story").innerHTML;
  // SUN-CORRIDOR-PACE-01: the corridor shows six offers at a time, so its whole list is read.
  const choicesOf = (scene) => { const sc = scenes[scene]; const c = scene === "act3_spine_next" ? [...act3SpineOffers(), sc.choices.at(-1)] : typeof sc.choices === "function" ? sc.choices.call(sc) : sc.choices; return (c || []).map(x => x.text + ">" + x.next); };
  const rows = {};
  for (const p of ${JSON.stringify(PAIRS)}) {
    const row = {};
    // Offer: present with both alive and the fact set; absent without the fact, with either dead, or once answered.
    fresh(); new Function(p.fact)(); showScene(p.host);
    row.offered = choicesOf(p.host).some(c => c.startsWith(p.offer) && c.endsWith(">" + p.scene));
    row.hostExits = choicesOf(p.host).filter(c => !c.startsWith(p.offer));
    fresh(); showScene(p.host); row.offeredWithoutFact = choicesOf(p.host).some(c => c.startsWith(p.offer));
    row.baseExits = choicesOf(p.host);
    row.offeredDead = {};
    for (const who of p.cast) { fresh(); new Function(p.fact)(); if (who === "tomas" || who === "jiro" || who === "vess") state.recovered[who] = false; else kill(who, "friction fixture"); showScene(p.host); row.offeredDead[who] = choicesOf(p.host).some(c => c.startsWith(p.offer)); }
    fresh(); new Function(p.fact)(); state.flags[p.flag] = p.answers[0]; showScene(p.host); row.offeredAfter = choicesOf(p.host).some(c => c.startsWith(p.offer));
    // Each answer: entry clean, one flag, no resources, reply renders, exit reaches the host.
    row.answers = {};
    for (const [i, answer] of p.answers.entries()) {
      fresh(); new Function(p.fact)(); showScene(p.scene);
      const before = resources(), text = story();
      const r = { scene: state.scene, entryClean: resources() === before && !state.flags[p.flag], text: text.includes(p.needle), pure: text === story() };
      const answered = scenes[p.scene].choices[i];
      makeChoice(answered);
      // SUN-OPEN-PATHS-01: the answer is the reply on the next screen, and the memory is written with it.
      const lines = [].concat(answered.reply).map(line => typeof line === "string" ? line : line.text);
      r.flag = state.flags[p.flag]; r.after = state.scene; r.replyLen = lines.join("").length; r.resourcesUnchanged = resources() === before;
      r.replied = lines.every(line => story().includes(line)); r.remembered = !!answered.remember && state.memories.includes(answered.remember);
      row.answers[answer] = r;
    }
    // Never rendered: each speaker dead or unrecovered; reply without an answer.
    row.dead = {};
    for (const who of p.cast) {
      fresh(); new Function(p.fact)(); if (who === "tomas" || who === "jiro" || who === "vess") state.recovered[who] = false; else kill(who, "friction fixture");
      showScene(p.scene); row.dead[who] = { scene: state.scene, text: story().includes(p.needle), flag: !!state.flags[p.flag] };
    }
    row.retired = !scenes["pair_" + p.id + "_after"] && retiredSceneExit("pair_" + p.id + "_after") === p.exit;
    rows[p.id] = row;
  }
  // Branch text follows run facts.
  const branch = (scene, setup) => { fresh(); new Function(setup)(); showScene(scene); return story(); };
  rows.text = {
    rourkeStopped: branch("pair_triage_chart", "state.flags.rourke = 'stopped';"),
    rourkeTried: branch("pair_triage_chart", "state.flags.rourke = 'tried';"),
    rourkeStayed: branch("pair_triage_chart", "state.flags.rourke = 'stayed';"),
    rourkeNone: branch("pair_triage_chart", ""),
    sealProper: branch("pair_seal_ledger", "state.flags.ship_memory = 'proper_seal';"),
    sealWound: branch("pair_seal_ledger", "state.flags.ship_memory = 'open_wound';"),
    sealThin: branch("pair_seal_ledger", "state.flags.ship_memory = 'jury_rig';"),
    sealDeferred: branch("pair_seal_ledger", "state.flags.ship_memory = 'proper_seal'; state.flags.ship_interrupt = 'deferred';"),
    burnStale: branch("pair_burn_archive", "state.flags.margin_committed = true; state.flags.burn_unverified = true;"),
    burnVerified: branch("pair_burn_archive", "state.flags.margin_committed = true;"),
    burnDelay: branch("pair_burn_archive", "state.flags.margin_committed = true; state.flags.margin_spent_extra = true;")
  };
  // Scapegoated Tomas is not offered the seal argument (same rule as the trunk grudge).
  fresh(); state.flags.ship_memory = "proper_seal"; state.flags.tomas_scapegoated = true; showScene("act3_spine_next");
  rows.sealScapegoated = choicesOf("act3_spine_next").some(c => c.endsWith(">pair_seal_ledger"));
  return rows;
})())`, 180_000));

for (const p of PAIRS) {
  const row = out[p.id];
  assert.ok(row.offered, `${p.id}: not offered on ${p.host} with both alive`);
  assert.ok(!row.offeredWithoutFact || p.fact === "", `${p.id}: offered without its run fact`);
  assert.deepEqual(row.hostExits, row.baseExits.filter(c => !c.startsWith(p.offer)), `${p.id}: ${p.host} lost or changed an existing exit`);
  for (const who of p.cast) assert.ok(!row.offeredDead[who], `${p.id}: offered with ${who} dead or unrecovered`);
  assert.ok(!row.offeredAfter, `${p.id}: offered again after an answer`);
  for (const answer of p.answers) {
    const r = row.answers[answer];
    assert.equal(r.scene, p.scene, `${p.id}/${answer}: the pair did not render`);
    assert.ok(r.entryClean, `${p.id}/${answer}: entry wrote the flag or a resource`);
    assert.ok(r.text && r.pure, `${p.id}/${answer}: text missing or impure`);
    assert.equal(r.flag, answer, `${p.id}/${answer}: flag not written`);
    assert.ok(r.replyLen > 120 && r.replied, `${p.id}/${answer}: reply text missing`);
    assert.ok(r.remembered, `${p.id}/${answer}: the memory was not written`);
    assert.ok(r.resourcesUnchanged, `${p.id}/${answer}: a resource changed`);
    assert.equal(r.after, p.exit, `${p.id}/${answer}: exit did not reach ${p.exit}`);
  }
  for (const who of p.cast) {
    assert.notEqual(row.dead[who].scene, p.scene, `${p.id}: rendered with ${who} dead or unrecovered`);
    assert.ok(!row.dead[who].text, `${p.id}: text rendered with ${who} dead or unrecovered`);
    assert.ok(!row.dead[who].flag, `${p.id}: flag written with ${who} dead or unrecovered`);
  }
  assert.ok(row.retired, `${p.id}: the old answer screen is not retired to ${p.exit}`);
}
const t = out.text;
assert.ok(t.rourkeStopped.includes("Treatment stopped, by order.") && t.rourkeStopped.includes("The order changed what time it was"), "triage: stopped branch missing");
assert.ok(t.rourkeTried.includes("Forty-three minutes") && t.rourkeTried.includes("minute one"), "triage: tried branch missing");
assert.ok(t.rourkeStayed.includes("somebody sat with him") && t.rourkeStayed.includes("it isn't medical"), "triage: stayed branch missing");
assert.ok(t.rourkeNone.includes("sorting out who was in charge") && !t.rourkeNone.includes("by order"), "triage: no-order branch wrong");
assert.ok(t.sealProper.includes("went into that patch") && t.sealProper.includes("I've checked it twice today."), "seal: proper branch missing");
assert.ok(t.sealWound.includes("ate the ten days") && t.sealWound.includes("I don't say things twice"), "seal: open-wound branch missing");
assert.ok(t.sealThin.includes("half a patch") && t.sealThin.includes("Somebody pays for the halves"), "seal: jury-rig branch missing");
assert.ok(t.sealDeferred.includes("Somebody was late answering") && !t.sealProper.includes("Somebody was late answering"), "seal: deferred interrupt line gated wrong");
assert.ok(t.burnStale.includes("finished after we'd flown it") && t.burnStale.includes("I need to know how far"), "burn: stale branch missing");
assert.ok(t.burnVerified.includes("I can't steer by a percent") && !t.burnVerified.includes("eleven days old"), "burn: verified branch wrong");
assert.ok(t.burnDelay.includes("Eight corrections") && t.burnDelay.includes("arguing before it would burn"), "burn: delay branch missing");
assert.ok(!out.sealScapegoated, "seal: offered to a scapegoated Tomas");
console.log("PASS sun-playerflow-crew-friction: four pair scenes offered only with both alive and the run fact; three answers each, one flag, no resources; replies render; hosts keep their exits; dead or unrecovered never render; branches follow run facts");
