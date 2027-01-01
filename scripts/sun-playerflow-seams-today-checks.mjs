#!/usr/bin/env node
// SUN-FEATURE-SEAMS-02: the features of landings 38 to 40, where they meet each other and what has happened in the run.
// - The journal: a last order that was given up is open again; a ring that was saved instead of the vault can't be a landing; Sela's circles once she's dead;
//   Elias's file once you've told everybody yourself.
// - Looking round the ship: nobody is asked about somebody who has died since, or about a garden that's bare; with one person left nothing speaks of the others.
// - A dead person's page has no empty card. An evening in a cabin says how it's warm when everybody lives behind the vault.
// - The pan in "still_green" is open whatever is left. The second tap of two on Next doesn't begin a new run.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT), got = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const start = (flags = {}, dead = []) => { resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state.flags, flags); for (const who of dead) kill(who, "test"); };
  const row = id => { const r = journalThreads().find(r => r.id === id); return r && [r.words, r.over]; }, out = {};
  start({ priority: "ship", course_briefed: true, final: "hold", patch: "aborted" }); out.again = row("course");
  start({ priority: "ship", course_briefed: true, final: "hold" }); out.hold = row("course")[1];
  start({ priority: "ship", course_briefed: true, vault_sacrifice: "living" }); out.noLanding = row("course");
  start({ list_one: "x" }, ["sela"]); out.circles = row("circles")[0];
  start({ past: "x", berth_told: true }); out.file = row("file");
  const found = (who, id) => { state.flags.looked = id; return shipToAsk(who); };
  const teller = Object.keys(SHIP_FINDS).filter(id => SHIP_FINDS[id].and);
  out.asks = teller.map(id => { start(); const who = shipFindTeller(id), other = SHIP_FINDS[id].and.find(x => x !== who); const real = SHIP_FINDS[id].when; if (real) SHIP_FINDS[id].when = () => true; const before = found(who, id); if (other) kill(other, "test"); const after = found(who, id); SHIP_FINDS[id].when = real; return !other || before !== id || after !== id; }).every(Boolean) && teller.length;
  start({ trays_dead: true }); out.bare = [shipFindOpen("a_sign"), SHIP_ASIDE_WHEN.q(["tomas", "amara"])];
  start({}, Object.keys(crew).filter(who => who !== "vess")); state.cohesion = 90; out.alone = ["v_snore", "j_snores", "s_dots", "r_ladle", "r_table"].filter(shipFindOpen);
  start({ priority: "ship" }, ["mira"]); out.card = /<h3>You and/.test(crewHistoryHtml("mira")); out.living = /<h3>You and/.test(crewHistoryHtml("lena"));
  const evening = who => LOVE_WAYS["date_" + who].more.map(d => d.text()).some(t => /heater/.test(t) && /old cabins/.test(t));
  start({ vault_sacrifice: "behind" }); out.behind = ["mira", "sela", "vess"].map(evening); start(); out.before = ["mira", "sela", "vess"].map(evening);
  start(); state.cohesion = 3; state.supplies = state.integrity = 40; showScene("still_green"); out.pan = scenes.still_green.choices.filter(c => /pan/.test(c.text)).every(choiceIsOpen);
  let begun = 0; const was = playAgain; playAgain = () => { begun++; }; const pages = remainsPages; remainsPages = () => [{ id: "a", querySelector: () => null }, { id: "b", querySelector: () => null }]; const paint = paintRemainsPage; paintRemainsPage = () => {};
  remainsAt = "a"; remainsNext(); remainsNext(); out.twice = begun; remainsTurnedAt = 0; remainsNext(); out.later = begun; playAgain = was; remainsPages = pages; paintRemainsPage = paint;
  return out;
})())`, 30_000));
assert.deepEqual(got.again, ["You gave up on the planet. You have to choose again.", false]);
assert.equal(got.hold, true);
assert.match(got.noLanding[0], /can't land there any more/);
assert.match(got.circles, /^She painted/);
assert.deepEqual([/You told everybody yourself/.test(got.file[0]), got.file[1]], [true, true]);
assert.ok(got.asks >= 3, "somebody is asked about a person who has died");
assert.deepEqual([got.bare, got.alone, got.card, got.living], [[false, false], [], false, true]);
assert.deepEqual([got.behind, got.before], [[true, true, true], [false, false, false]]);
assert.deepEqual([got.pan, got.twice, got.later], [true, 0, 1]);
console.log("PASS sun-playerflow-seams-today: the journal, the finds, the evenings and What Remains keep to what has happened in the run");
