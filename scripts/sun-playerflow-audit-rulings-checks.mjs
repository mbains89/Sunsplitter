#!/usr/bin/env node
// Three calls out of the code audit of 2027-01-01 (4170 to 4172): no last night with Sela once her circles are painted over, a true line on Lena's page
// after Elias has died, and one warning, in time, when the vault is running too low for a landing.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const errors = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], is = (name, ok) => { if (!ok) errors.push(name); };
  const start = (flags = {}, embryos = 80, dead = []) => {
    cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    Object.assign(state.flags, { orders: "big", act1_left: "none", calls_left: "none", lull: "sat", crisis: "cut", vault_sacrifice: "future", leadership: "together" }, flags);
    Object.assign(state, { integrity: 90, supplies: 60, cohesion: 90, embryos }); for (const who of dead) kill(who, "test"); state.scene = "vess_offer";
  };
  // Sela
  for (const sun_doctrine of ["scrubbed", "doctrine"]) {
    start({ sun_doctrine }); state.romance.sela = state.romance.mira = true; const over = sun_doctrine === "scrubbed";
    is(sun_doctrine + ": the last night", landfallPartners().join() === (over ? "mira" : "mira,sela"));
    is(sun_doctrine + ": the button", scenes.turn_watch.choices.some(c => /with Sela/.test(c.text)) === !over && scenes.turn_watch.choices.some(c => /with Mira/.test(c.text)));
    is(sun_doctrine + ": her page", /painted over her circles/.test(crewRomance("sela")[1]) === over);
  }
  // Lena
  start({ lamp: "left" }); is("Lena is with Elias", /with Elias|somebody else/.test(crewRomance("lena")[1]) && !/dead/.test(crewRomance("lena")[1]));
  kill("elias", "test"); is("Lena was with Elias", /was with Elias, and he's dead/.test(crewRomance("lena")[1]) && !romanceOpen("lena"));
  // The vault
  const WARNS = /never land/i, go = (id, opts) => { showScene(id, opts); cancelCinematic(); return document.getElementById("story").innerHTML; };
  for (const [embryos, flags, dead, want] of [[78, {}, [], false], [77, {}, [], true], [64, {}, [], true], [70, { crisis: "vent" }, [], false], [70, { vault_sacrifice: "living" }, [], false], [70, { orders: undefined }, [], false], [70, {}, ["lena", "elias", "amara", "sela"], false], [70, {}, ["mira"], true], [60, {}, ["mira", "jiro"], true]]) {
    const name = [embryos, JSON.stringify(flags), dead].join(" "); start(flags, embryos, dead); const html = go("breath_hub");
    is(name + ": said", WARNS.test(html) === want); if (!want) continue;
    is(name + ": by the living", !dead.some(who => html.includes(crewFirstName(who) + ":"))); is(name + ": after Continue", WARNS.test(go(state.scene, { resume: true })));
    is(name + ": imports", validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))); is(name + ": once", !WARNS.test(go("faction_split")));
    is(name + ": it's true", (landfallObstacle() === "embryos") === /can never land now/i.test(AHEAD.vault.says()));
  }
  return errors;
})())`));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-audit-rulings: Sela's last night, Lena's page and the vault's warning");
