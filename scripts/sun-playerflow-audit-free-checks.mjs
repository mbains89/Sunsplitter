// SUN-AUDIT-2027-01: what the audit of free time found, and two lines of the endings. Drives the real scripts through simulate.loadGame.
// Checks that:
//   1. on the ship, nobody with bandaged hands or an arm in a sling does a thing that needs two good ones, and nobody is without a line;
//   2. a second visit has no button for what somebody is hurt too badly to do;
//   3. Tomas has no card game while his hands are in bandages;
//   4. the last one aboard with you has no line about people who aren't there;
//   5. Amara has planted nothing again in an ending where the garden was used up;
//   6. after The Quiet Ship, Tomas's page has the paste in the past.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const start = (flags = {}, dead = []) => { cancelCinematic(); resetRunState(); kill("rourke", "test"); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    for (const who of dead) kill(who, "test"); Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, embryos: 60 }); Object.assign(state.flags, { orders: "big", evenings: 6 }, flags); };
  const r = {};

  // 1. Everybody in turn, hurt both ways, over twelve evenings, with a door and without one.
  const BUSY = /button|the cards|playing cards|washing up|washing down|sweeping|mopping|painting\\b|mixing|cutting up|scrubbing|tightening|counting pills|screws|making a part|making her bunk|writing something/;
  r.busy = []; r.well = 0; r.lost = [];
  for (const who of LIVING_CREW_KEYS) for (const how of ["press", "post", "well"]) for (const trays_dead of [false, true]) for (let evenings = 0; evenings < 12; evenings++) {
    const sling = { posts_end: "hurt", post_crawl: who, post_wheel: who, post_count: who, post_door: who };
    start({ evenings, trays_dead, ...(how === "press" ? { press: "spared", press_for: who } : how === "post" ? sling : {}) }); state.crisisPath = "custody"; state.scene = "spine_late";
    if (how === "post" && !postsHurt().some(at => at.who === who)) r.lost.push("no sling for " + who);
    for (const doors of [() => [], key => key === who ? [{ next: "bond_tomas", alive: who }] : []]) {
      const { line } = shipWhere(doors)[who];
      if (!line) r.lost.push(who + " has no line");
      if (BUSY.test(line)) how === "well" ? r.well++ : r.busy.push(who + ", " + how + ": " + line);
    }
  }
  r.busy = [...new Set(r.busy)];
  start({ press: "spared", press_for: "sela" }); state.crisisPath = "custody"; r.door = shipWhere(key => key === "sela" ? [{ next: "mend_sela", alive: "sela" }] : []).sela.line;

  // 2.
  const more = (id, path, flags) => { start(flags); state.crisisPath = path; return hangMore(id).length; };
  r.more = [more("rounds_elias", "custody", { said_wrestle: "hands" }), more("tins_vess", "breath", { said_run: "bet" })];
  r.hurt = [more("rounds_elias", "custody", { said_wrestle: "hands", press: "spared", press_for: "elias" }), more("rounds_elias", "custody", { said_wrestle: "hands", press: "self" }), more("tins_vess", "breath", { said_run: "bet", press: "sent", press_who: "vess" })];

  // 3.
  const cards = flags => { start(flags); state.marks.tomas = "bonded"; state.crisisPath = "custody"; state.scene = "spine_late"; return eveningOffers().some(c => c.next === "cards_table"); };
  r.cards = [cards({}), cards({ press: "spared", press_for: "tomas" })];

  // 4.
  const OTHERS = /everybody else|feeling foreheads|somebody's supper|footprints|for a lot of people|Whoever's coughing|a rash|four blankets|did this one up|whistling|my chair|moved my yellow|your thumb|love\\. That's the pipes|before you fall|pretending to be full|good scissors/;
  r.alone = []; r.crowd = 0;
  for (const who of LIVING_CREW_KEYS) for (const dead of [[], LIVING_CREW_KEYS.filter(other => other !== who)]) for (let evenings = 0; evenings < 24; evenings++) {
    start({ evenings }, dead); state.scene = "act3_spine_next"; const { line } = shipWhere(() => [])[who], heard = shipHeard();
    if (!line || !heard.length) r.lost.push(who + " has nothing to say");
    for (const said of [line, ...heard.flat().map(([, words]) => words)]) if (OTHERS.test(said)) dead.length ? r.alone.push(who + ": " + said) : r.crowd++;
  }
  r.alone = [...new Set(r.alone)];

  // 5.
  r.amara = ["", "garden"].map(breath_answer => { start({ wire: "shut", breath_answer }); return notNamedLine("The Long Dark", "Lena Elias Mira Tomas Jiro Sela Vess"); });

  // 6.
  const tomas = dead => { start({ trays_dead: true }, dead); const page = crewEpilogues().find(p => p.startsWith("Tomas")); return [endingAhead(), /He ate the paste with everybody else/.test(page), /still/.test(page.split(".")[1])]; };
  r.paste = [tomas(["lena", "elias", "mira", "jiro"]), tomas([])];

  return r;
})())`, 60000));

assert.deepEqual(out.lost, []);
assert.deepEqual(out.busy, [], "somebody hurt does what they can't");
assert.ok(out.well > 50, "the same lines are there for somebody who isn't hurt");
assert.equal(out.door, "She's at the table, on your side of it.", "a door's own words stay");
assert.deepEqual([out.more, out.hurt], [[1, 1], [0, 0, 0]], "one more button in a second visit, unless they are hurt");
assert.deepEqual(out.cards, [true, false], "the card game waits for Tomas's hands");
assert.deepEqual(out.alone, [], "the last one aboard talks as if there were others");
assert.ok(out.crowd > 20, "the same lines are there on a full ship");
assert.match(out.amara[0], /planted the same ones again/);
assert.match(out.amara[1], /^Amara goes in and out of the empty growing bay/);
assert.deepEqual(out.paste[0], ["The Quiet Ship", true, false]);
assert.notEqual(out.paste[1][0], "The Quiet Ship");
assert.deepEqual(out.paste[1].slice(1), [false, true], "the other endings keep the present");
console.log("PASS sun-playerflow-audit-free");
