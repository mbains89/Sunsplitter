#!/usr/bin/env node
// Where the emergencies, the votes, the last order and the endings meet something else. Drives the real scripts.
// - Jiro doesn't read out the position, and the days that are left, on the screen where he asks for somebody else to do it.
// - Whoever has just come over to you there is standing near you.
// - What ran a ship dry isn't an order that the crew carried the price of.
// - With nobody else left alive, nobody runs up a ladder or stands in the corridor, and no order needs a second person.
// - When the vault has been cut loose, no ending has it still aboard.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], is = (at, ok) => { if (!ok) errors.push(at); };
  const start = (flags = {}, numbers = {}, dead = []) => { resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 80 }, numbers); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { orders: "big", round: "1", telling: "a", act1_drawn: true }, flags); for (const who of dead) kill(who, "test"); };
  const words = id => { const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };

  // The last order, with a Jiro who won't.
  for (const telling of ["a", "b", "c"]) for (const trust of [-80, 60]) {
    start({ telling, both: "count_off", position_certain: true, course_briefed: true }); state.crisisPath = "breath"; state.trust.jiro = trust;
    const t = words("final_choice"), no = t.includes("if somebody else read it to you"), reads = /Jiro: (I can|We could)/.test(t) || t.includes("Jiro tells you the number himself");
    is("the last order, telling " + telling + ", " + (trust < 0 ? "wary" : "not wary") + ": " + no + reads, trust < 0 ? isWary("jiro") && no && !reads : !no && reads);
  }

  for (const telling of ["a", "b", "c"]) for (const affinity of [60, 0]) {
    start({ telling }); state.affinity.elias = affinity; state.trust.lena = -80;
    const t = words("final_choice"), came = t.includes("Elias gets to you before you give the order");
    is("who is standing near, telling " + telling + ", " + affinity, came === (affinity > 0) && t.includes(came ? "Nobody else is standing very near you" : "Nobody is standing very near you"));
  }

  // The vault went on without them, so nothing that the ending says has it still aboard.
  for (const turn_stop of ["vault", "stores"]) {
    start({ final: "turn", turn_stop, hull_end: "jacket", stores_end: "gel" });
    const t = bareShipEndingLine() + OWN_ENDS.tomas.vault;
    is("the vault, " + turn_stop, /The vault has one jacket now|Tomas goes and talks to the vault/.test(t) === (turn_stop !== "vault"));
  }
  // The last one aboard.
  for (const alone of [true, false]) for (const breath_word of ["refused", "given"]) for (const breath_answer of ["racks", "trunks"]) {
    start({ breath_word, breath_answer, left_jiro: "locked", diner_end: "x", diner: "pie" }, { integrity: 40 }, alone ? LIVING_CREW_KEYS : ["jiro"]);
    const t = [words("breath_after"), scenes.left_heading.choices[0].reply, fartherPlacesLateLine()].join(" ");
    is("nobody else, " + [alone, breath_word, breath_answer], /somebody|people|everyone/i.test(t) === !alone);
    is("the hull, " + alone, eveningOffers().some(c => c.next === "outside_lock") === !alone);
  }
  // A vault that lost nobody hasn't got thin.
  for (const embryos of [100, 80]) {
    start({ landfall_first: "walk" }, { embryos });
    is("the vault on the ground, " + embryos, /enough left in the vault|they're both thin/.test(buildLandfallRouteText("split", "")) === embryos < 100);
  }
  for (const two of [true, false]) {
    start({ want_mira: "on", evening: true }, {}, two ? LIVING_CREW_KEYS.filter(who => who !== "mira") : []);
    const t = JSON.stringify([...scenes.six_percent.choices, ...scenes.offshift_mira.choices].map(c => c.reply));
    is("the two of you, " + two, /two people running|there are people walking/.test(t) === !two);
    is("the morning after, " + two, (scenes.debt_notice.onEnter() === "act3_spine_next") === two);
  }
  // An order that the crew carried for you took nothing from the hull, so it isn't what broke it.
  for (const ask of [true, false]) {
    start({ hydro: "full", power: "burn", dry_told: "hull" }, { integrity: 4 });
    runBacklog.entries = [{ s: "hydroponics", t: "", c: ask ? ASK_THE_CREW.hydroponics.text : "Light the whole bay." }];
    is("what broke the hull, carried " + ask, /light the growing bay/.test(words("dry_hull")) === !ask && words("dry_hull").includes("used up the drive's spare parts"));
  }
  return errors;
})())`, 120_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-seams-crisis");
