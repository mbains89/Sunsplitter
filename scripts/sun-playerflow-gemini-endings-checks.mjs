#!/usr/bin/env node
// SUN-GEMINI-FULL-06: what Gemini's review found in the endings' code, and was true. Checks that:
//   A. with the vault cut loose, no ending speaks of what was decided about it as if it were still aboard;
//   B. Lena "asked you to stay, and not for anything else" only when that's what happened;
//   C. with the beans turned into seed, Amara brings no plant and waters no beans;
//   D. a line written for when somebody has died is said then, and one with "somebody" in it isn't said to an empty ship;
//   E. a broken promise is shown beside everybody that it was made to, and not as a let-down once Elias and you have put it right;
//   F. one death is named as one, at the first words on the ground.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const wrong = JSON.parse(createStressRuntime(ROOT).evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const fresh = (flags = {}, dead = ["rourke"]) => { resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; for (const who of dead) kill(who, "x"); Object.assign(state.flags, flags); };

  // A
  for (const custody of ["thaw", "shared"]) for (const dead of [["rourke"], ["rourke", "sela"]]) {
    fresh({ custody_answer: custody, vault_sacrifice: "split", turn_stop: "vault", final: "turn" }, dead); state.crisisPath = "custody";
    const text = buildShipAfterText({ vault: false }); say(!/outer racks|two keys|What does yours fit|next time/i.test(text), "A " + custody + ": " + text);
    if (custody === "shared") say(/nothing aboard that (?:it opens|they open)/.test(text), "A, the keys: " + text);
  }

  // B
  fresh({ lena_last_hour: true }); state.romance.lena = true; say(!/not for anything else/.test(endingArcLines().join(" ")) && /counting the cabinet/.test(endingArcLines().join(" ")), "B: " + endingArcLines());
  mark("lena", "held_only"); say(/not for anything else/.test(endingArcLines().join(" ")), "B, held: " + endingArcLines());

  // C
  fresh({ breath_answer: "garden" }); say(!/beans/.test(BEFORE_LAST_ORDER.amara) && !/brought a plant/.test(CLOSING_BACK.amara), "C: seed");
  fresh(); say(/beans/.test(BEFORE_LAST_ORDER.amara) && /brought a plant/.test(CLOSING_BACK.amara), "C: beans");

  // D
  fresh({ said_yellow: "plate" }, ["rourke", "sela"]); say(!!smallLine("yellow"), "D: the plate");
  fresh({ said_yellow: "plate" }, ["rourke", "sela", "lena", "elias", "mira", "tomas", "amara", "jiro"]); say(nearlyAlone() && !smallLine("yellow"), "D: somebody, aboard an empty ship");

  // E
  fresh(); state.promises.elias = "broken"; say(crewWordFor("elias") === "let down", "E: let down"); state.flags.file_late = "read"; say(crewWordFor("elias") !== "let down", "E: put right");

  // F
  for (const [dead, what] of [[["rourke"], /The first word spoken on this world was the name of somebody/], [["rourke", "lena"], /were the names of people/]]) { fresh({ landfall_first: "dead", landfall_pass: "centre" }, dead); say(what.test(buildLandfallText("committed")), "F: " + dead); }
  return wrong;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-gemini-endings");
