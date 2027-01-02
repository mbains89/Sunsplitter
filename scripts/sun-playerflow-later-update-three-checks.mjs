#!/usr/bin/env node
// SUN-LATER-UPDATE-03: several runs in a row, with the romances in later runs and the late boat. Drives the real scripts.
// - The page after a run knows that door six has been seen to, whether or not its question was answered, and it doesn't come back in every run after that.
// - An ending tells what was put on door six, whatever was done about the other circles. Sela's pigment isn't unopened if you have used it.
// - The warm bunks are in a dark ring when everybody has moved in behind the vault.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const proto = Object.getPrototypeOf(document.getElementById("title-screen")); if (typeof proto.replaceChildren !== "function") proto.replaceChildren = function () { this.children = []; this.textContent = ""; };
  const errors = [], flat = value => String(value).replace(/\\s+/g, " "), is = (at, ok) => { if (!ok) errors.push(at); };
  let seed = 7; const start = (flags = {}, dead = []) => { cancelCinematic(); Math.random = seededRandom(seed++); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 40 + seed % 50 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1", telling: "a", vault_sacrifice: "living" }, flags); for (const who of dead) kill(who, "test"); };

  // The page.
  const page = id => document.getElementById("remains-night-" + id), remains = () => { shipMemoryRecordRun("Fracture", 1); renderMemoryBoard("what-remains"); return page("lead").textContent; };
  const least = nightJoin(Object.keys(NIGHT_CASE).flatMap(part => NIGHT_IDS.filter(id => NIGHT_CLUES[id].shows === part).slice(0, NIGHT_NEEDS)));
  localStorage.clear(); shipMemoryForget();
  start({ night_found: least, night_met: least }); is("the run that found enough", remains() === NIGHT_LEAD);
  for (const night_door of ["arrived", "crew", "lit"]) { start({ night: "none", night_known: least, night_door }); is("after door six, " + night_door, remains() === NIGHT_LEAD_SEEN && page("answers").children.length === 4); }
  start({ night: "none", night_known: least, night_door: "open" }); is("a run that never came to door six", remains() === NIGHT_LEAD);
  start({ night: "none", night_known: least, night_door: "told" }); is("a later run, with nothing new", !remains() && !page("answers").children.length);
  start({ night: "twelve", night_found: "twelve", night_known: least, night_door: "told" }); is("today's ship, with something found", remains() === NIGHT_LEAD);
  for (const night_door of ["lit", "arrived"]) {
    start({ night: "none", night_known: least, night_door }); remains(); answerMemoryNight("wreck", "remains-night"); is("a wrong answer after door six, " + night_door, page("answers").children.length === 4);
    answerMemoryNight(NIGHT_TRUTH, "remains-night"); const said = page("verdict").children.map(el => el.textContent); // it stays to be read, and the twelve heaters are off once they've arrived
    is("answered after door six, " + night_door, said.includes(NIGHT_ACCOUNT[0]) && said.includes(NIGHT_ON) && said.includes(NIGHT_ACCOUNT.at(-1)) === (night_door === "lit") && page("lead").textContent === NIGHT_LEAD_SEEN);
    shipMemoryAnswerNight("wreck");
  }
  shipMemoryAnswerNight(NIGHT_TRUTH); start({ night: "none", night_known: least, night_door: "told" }); is("the run after the answer", !remains());

  // The endings.
  const MARK = { name: "a name cut into door six", circles: "twelve circles round door six" };
  for (const dead of [[], ["sela"]]) for (const sun_doctrine of ["doctrine", "scrubbed", "silent"]) for (const labels of [false, true]) for (const door_mark of [undefined, "name", "circles"]) {
    start({ sun_doctrine, ...(labels ? { others: "labels" } : {}), ...(door_mark ? { door_mark, night_door: "arrived" } : {}) }, dead); const text = flat(buildShipAfterText()), at = [dead, sun_doctrine, labels, door_mark].join("/");
    const want = !door_mark ? "" : door_mark === "circles" && sun_doctrine === "scrubbed" ? "Nobody would paint over the twelve round door six." : door_mark === "circles" && sun_doctrine === "silent" && labels ? "The twelve round door six don't say anything." : MARK[door_mark];
    is(at + ": door six", want ? text.includes(want) && text.includes("People knock on it, going by.") : !text.includes("door six"));
    if (dead.length && sun_doctrine === "silent" && !labels) is(at + ": the pigment", text.includes(door_mark === "circles" ? "put the lid back on it after door six" : "pigment is on the deck there, and nobody has opened it"));
  }
  start({ door_mark: "name", night_door: "arrived" }, LIVING_CREW_KEYS.filter(who => who !== "elias")); is("nobody left to knock", !buildShipAfterText().includes("door six"));

  // The warm bunks.
  for (const vault_sacrifice of ["living", "future", "behind"]) { start({ vault_sacrifice, round: "2", telling: "b" }); state.recovered.tomas = false; const t = NIGHT_CLUES.bunks.see(); is("bunks, " + vault_sacrifice, /it's warm\\.( Nobody has ever slept in it\\.)?$/.test(t) && t.includes("ice") === (vault_sacrifice === "behind")); }
  return errors;
})())`, 120_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-later-update-three: the page after a run knows about door six, and so do the endings, the pigment and the warm bunks");
