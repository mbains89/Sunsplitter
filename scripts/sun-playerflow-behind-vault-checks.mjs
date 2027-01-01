#!/usr/bin/env node
// SUN-BEHIND-VAULT-01 (behind_vault, src/scenes-09.js): in every second run the vault order has a third answer. The ring freezes, and everybody
// sleeps in the warm gap behind the vault.
//   1. it stands beside the two answers that every run has, in that run only, at a price of its own, and only while Mira is there to say so;
//   2. it costs no embryo and nobody's life, its three answers are good saves, and each is remembered at the supper and in an ending;
//   3. whoever reads how the vault went knows of it, and nobody dead is in any of it.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], words = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; }, list = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const ALL = ["lena", "elias", "mira", "amara", "sela", "jiro"];
  const begin = (round = 2, gone = []) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); Object.assign(state.flags, { round: String(round), telling: round === 2 ? "a" : "b" }); kill("rourke", "test"); state.recovered.jiro = true;
    Object.assign(state, { integrity: 60, cohesion: 60, supplies: 60 }); for (const who of gone) kill(who, "test"); };
  const goes = () => list("vault_sacrifice").map(c => (c.flag || {}).vault_sacrifice).join(), said = () => /gap|third way/.test(words("vault_sacrifice"));
  for (const [name, set] of [["round 1", () => begin(1)], ["round 3", () => begin(3)], ["no big orders", () => { begin(); delete state.flags.orders; }], ["no Mira", () => begin(2, ["mira"])]]) { set(); if (goes() !== "future,living" || said()) wrong.push(name + ": " + goes()); }
  begin(); if (goes() !== "future,living,behind" || !said()) wrong.push("a second run: " + goes()); state.flags.power = "risk"; if (/no third option/.test(words("vault_sacrifice"))) wrong.push("Mira says that there's no third way, and has one");
  const pick = () => weighedChoices("vault_sacrifice", list("vault_sacrifice")).find(c => c.next === "behind_vault");
  if (JSON.stringify([pick().effects.integrity, pick().effects.cohesion, pick().effects.supplies, pick().effects.embryos || 0]) !== "[-14,6,-10,0]" || !choiceIsOpen(pick())) wrong.push("its price " + JSON.stringify(pick().effects));
  state.supplies = 9; if (choiceIsOpen(pick())) wrong.push("given on a ship that can't pay");
  const suppers = new Set(), ends = new Set();
  for (let i = 0; i < 3; i++) { begin(); state.scene = "vault_sacrifice"; const before = [state.dead.join(), state.embryos].join(); makeChoice(pick()); cancelCinematic(); if (state.scene !== "behind_vault") wrong.push("went to " + state.scene);
    makeChoice(list("behind_vault")[i]); cancelCinematic(); const kind = state.flags.behind; if (!["garden", "curtain", "flat"].includes(kind) || [state.dead.join(), state.embryos].join() !== before || !validImportedSnapshot(snapshotState())) wrong.push(kind + ": its save, a death or an embryo");
    suppers.add(supperText(SUPPER_FIRST())); ends.add(behindEndingLine()); if (!behindEndingLine()) wrong.push(kind + ": no line in the ending"); }
  if (suppers.size !== 3 || ends.size !== 3) wrong.push("two answers come to the same");
  for (const who of ALL) { begin(2, [who]); const first = crew[who].first, text = words("behind_vault"); if (text.includes(first)) wrong.push(who + " is dead, and in there"); if (list("behind_vault").some(c => new RegExp("\\b" + first + "\\b").test(c.text))) wrong.push(who + " is dead, and on a button"); }
  const read = { tether: () => words("act2_tether_sighting"), opinion: () => String(OPINION_REASONS.filter(([is]) => is(state.flags)).length), dry: () => dryCause("hull"), cold: () => dryCause("food") };
  for (const [name, get] of Object.entries(read)) { begin(); const plain = get(); state.flags.vault_sacrifice = "behind"; if (get() === plain) wrong.push(name + " doesn't know of it"); }
  const warned = how => { begin(); Object.assign(state.flags, { vault_sacrifice: how }); state.recovered.tomas = true; state.trust.tomas = state.affinity.tomas = 40; const was = [state.trust.tomas || 0, state.affinity.tomas || 0]; scenes.tomas_break.onEnter(); return [state.trust.tomas - was[0], state.affinity.tomas - was[1]]; };
  if (warned("behind").some(n => n <= 0) || !/nobody had to lose/.test(words("tomas_break"))) wrong.push("Tomas blames you for an order that nobody lost by"); if (warned("future").some(n => n >= 0)) wrong.push("Tomas doesn't mind the vault coming first");
  return wrong; })())`, 60_000));
assert.deepEqual(wrong, []);
console.log("SUN-BEHIND-VAULT PASS: every second run, beside the two answers that every run has, with three ways to live in there");
