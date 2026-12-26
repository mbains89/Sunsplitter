#!/usr/bin/env node
// SUN-REVIEW-STORY-01: places where the story and the run disagreed, found by an outside review.
//   A. finding Tomas doesn't call the vault order recent when Jiro's rescue has come and gone, in any of the three tellings;
//   B. Tomas reads the board that you signed: ordered, a pressure failure, or that you went in for them;
//   C. nobody who isn't there is spoken of as there: one person at the hatch, two voices for the sheet, the figures in the Book;
//   D. the endings: a child needs a living partner, the vault that turned back may be short, a circle that's missing after a broken promise;
//   E. Amara's hour comes after a late order too, and names who it was; the dead stop having opinions;
//   F. the smallest burn for Jiro costs something when there's enough, and is never shut;
//   G. the dead you went in for aren't out on the old heading, and the ones you let go of are.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const wrong = JSON.parse(loadGame(resolve(dirname(fileURLToPath(import.meta.url)), "..")).evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const start = (flags = {}, dead = [], more = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { telling: "a" }, flags); for (const who of dead) kill(who, "test"); Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, more); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  const choices = id => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const tellings = [{ telling: "a" }, { telling: "b" }, { telling: "b", round: "3" }];

  for (const how of tellings) for (const vault of ["future", "living"]) {
    const just = /You(?:'ve| have) just (?:turned|spent|taken|let)/;
    start({ ...how, vault_sacrifice: vault }); state.recovered.tomas = state.recovered.jiro = false; say(just.test(text("act2_tether_sighting")), "A: first, " + JSON.stringify(how) + vault);
    kill("jiro", LEFT_CAUSE.jiro); say(!just.test(text("act2_tether_sighting")), "A: after Jiro, " + JSON.stringify(how) + vault);
  }
  // B.
  for (const how of tellings) {
    const board = ring => { start({ ...how, crisis: "vent", ring }, ["amara", "sela"]); return text("act2_tether_manifest"); };
    say(/ordered/i.test(board("named")) && /pressure failure/.test(board("fault")) && /you (who )?went in/.test(board("carried")) && !/ordered/i.test(board("carried")), "B: " + JSON.stringify(how));
  }
  // C.
  start({}, ["elias", "mira", "amara", "sela", "tomas", "jiro", "vess"]); say(/^Lena has come down to the hatch with you/.test(text("custody_hub")) && !/everybody|nobody/i.test(text("custody_hub")), "C: a crowd at the hatch");
  start({}, LIVING_CREW_KEYS); say(/^You come down to the hatch by yourself/.test(text("custody_hub")), "C: company at the hatch");
  start({ leadership: "hard" }, ["elias"]); say(/^Tomas blocks/.test(text("arc_living_3")) && !/Elias/.test(text("arc_living_3")), "C: Elias waits");
  start({ ifme: "wall" }, ["mira", "amara", "sela", "tomas", "jiro"]); kill("elias", IFME_CAUSES[0]); const two = LIVES_BEATS.ifme_read.due("offshift_open"); kill("vess", "test");
  say(ifmeFor() && two && !LIVES_BEATS.ifme_read.due("offshift_open") && scenes.ifme_read.onEnter() === "lives_back", "C: somebody else at the sheet");
  start(); state.romance.vess = true; const figures = () => choices("book_pinned").length; say(figures() === 1, "C: a figure to correct"); state.flags.vess_intimate = true; say(figures() === 2, "C: no figure to correct");
  start(); state.promises.mira = "broken"; say(formatRequiresReason({ trust: { mira: 200 } }) === "Mira won't take this from you.", "C: yet"); state.promises.mira = "kept"; say(/ yet[.]$/.test(formatRequiresReason({ trust: { mira: 200 } })), "C: no yet");
  // D.
  start({ pregnancy_risk: true }); say(!childComing(), "D: nobody's child"); state.romance.mira = true; say(childComing(), "D: Mira"); kill("mira", "test"); say(!childComing(), "D: a dead partner's child");
  state.romance.vess = true; say(!childComing(), "D: Vess, not yet"); state.flags.vess_intimate = true; say(childComing(), "D: Vess");
  start({ turn_stop: "frame", vault_sacrifice: "future" }); say(!/every one of them asleep/.test(buildWayBackText()), "D: all of them asleep"); state.embryos = 100; say(/every one of them asleep/.test(buildWayBackText()), "D: none missing");
  start(); say(!/There isn't one by your door/.test(buildYellowCircleText("living")), "D: her circle"); state.promises.sela = "broken"; say(/There isn't one by your door/.test(buildYellowCircleText("living")), "D: no word of the promise");
  start({ vault_sacrifice: "future" }); state.ideology.living = 40; say(!/kept the future intact/.test(buildLandfallText("future", null, "hold")), "D: the future intact");
  // E.
  for (const [who, cause] of [["lena", "kept working until the clock ran out"], ["elias", "held the line"], ["tomas", "went back for the living and did not return"], ["jiro", "lost the shared medical line to Lena"]]) {
    start(); say(!eligAmara(), "E: nothing to forgive"); kill(who, cause); say(eligAmara() && text("offshift_amara").includes(crew[who].name), "E: " + who); say(!attributableDeath(who), "E: the other scenes count " + who);
    const was = state.trust[who]; addTrust(who, -4); addAffinity(who, 9); say(state.trust[who] === was, "E: the dead think less of you");
  }
  start(); kill("elias", "test"); say(!eligAmara(), "E: a death that nobody ordered");
  // F.
  const cost = (id, words) => choices(id).find(c => c.text.includes(words)).effects || {};
  start(); say(cost("act3_reckoning_heading", "minimum burn").cohesion === -2, "F: free");
  start({}, [], { cohesion: 2 }); say(!Object.keys(cost("act3_reckoning_heading", "minimum burn")).length, "F: shut");
  // G.
  const out = (ring, farewell) => { start({ crisis: "vent", ring, ...(farewell ? { farewell } : {}) }); for (const who of ["amara", "sela"]) kill(who, "vented with the lower ring"); return turnStillOutbound().sort().join(); };
  say(out("named") === "Amara,Sela" && out("carried") === "" && out("carried", "lamps") === "Amara,Rourke,Sela", "G: " + [out("named"), out("carried"), out("carried", "lamps")]);
  return [...new Set(wrong)];
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-review-story");
