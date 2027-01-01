#!/usr/bin/env node
// SUN-SEAMS-LOVE: where the romances meet each other, the deaths and the later runs. Drives the real scripts.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], is = (at, ok) => { if (!ok) errors.push(at); };
  let seed = 7; const start = (flags = {}, romance = [], dead = []) => { cancelCinematic(); Math.random = seededRandom(seed++); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40 });
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { round: "1", telling: "a", vault_sacrifice: "living" }, flags);
    for (const who of romance) state.romance[who] = true; for (const who of dead) kill(who, "test"); };
  const value = v => typeof v === "function" ? v() : v;

  // The child is hers who sat on Lena's table, whoever is closest by the time that it's said out loud.
  start({}, ["mira", "amara"]); Object.assign(state.trust, { lena: 60, mira: 50, amara: 40 });
  is("Mira is on the table", value(scenes.pregnancy_check.text).includes("Mira is sitting on the exam table"));
  Object.assign(state.flags, value(scenes.pregnancy_check.choices)[0].flag); state.trust.amara = 90;
  is("it is Mira's", childWho() === "mira" && value(scenes.child_coming.text).includes("known about Mira")); is("the save holds her", validImportedSnapshot(snapshotState()));
  kill("mira", "test"); is("and nobody else's", childWho() === "");

  // Vess sent her logs and said good night, and the first night was in the baths: nothing's pending after that.
  for (const telling of ["a", "b", "c"]) for (const bath_vess of ["slow", "showers", "talk"]) {
    start({ telling, last_tx_spent: true, vess_logs: "sent", bath_vess }, ["vess"]); state.trust.vess = 95; const waits = bath_vess === "talk";
    is("pending " + telling + bath_vess, value(scenes.vess_item_two.text).includes("pending") === waits);
    is("form " + telling + bath_vess, closeFormLines().join(" ").includes("You had sex with Vess") === !waits);
    is("closing " + telling + bath_vess, endingClosing("Still Burning").includes("She hasn't asked when that is") === waits);
  }

  // "There was one night, and afterward neither of us asked the other for anything": not after the walk, the argument and the quarrel.
  const amber = flags => { start(flags, ["sela"]); return value(scenes.sela_past_amber.text).includes("There was one night"); };
  is("one night", amber({})); is("more than one night", !amber({ date_sela: "minute" }) && !amber({ close: "sela", close_did: "argue" }));

  // Somebody you broke your word to doesn't leave you the warm side of the bed, or have you in every evening.
  for (const broken of [false, true]) {
    start({ pregnancy_risk: false, almost: "amara", almost_end: "wait" }, ["amara"]); if (broken) state.promises.amara = "broken";
    is("warm side " + broken, !!SMALL_ANSWERS.chart.lines.never === !broken); is("strawberry " + broken, !!livesAlmostEnding() === !broken);
  }

  // "How are you?" on her page: nobody says "move over" to somebody who has broken their word to her.
  for (const who of ["lena", "mira", "amara", "sela"]) {
    start({ priority: "ration" }, [who]); const words = () => Object.keys(CREW_QUESTIONS).map(question => crewWord(who, question)), loved = words();
    state.promises[who] = "broken"; is("asked, " + who, words()[0] !== loved[0]);
  }

  return errors;
})())`, 120_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-seams-love");
