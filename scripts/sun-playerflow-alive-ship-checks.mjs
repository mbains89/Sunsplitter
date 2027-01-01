// SUN-ALIVE-SHIP-01 — the ship cut open, with everybody in it: src/ship-alive.js and src/ship-people.js. Drives the real scripts through
// simulate.loadGame. Checks that:
//   1. everybody aboard is in one room that is open, with a picture that is in the tree and shows nobody else, in every crew there can be;
//   2. no line there or overheard names somebody who is dead or not aboard, and Sela is the only one who never shortens a word;
//   3. whoever has something for you is in the room where it happens, and that room has words for it;
//   4. every order of a free-time screen can be found: on somebody, in a room or in the list, and the way out is always in the list
//      (offshift_open has none while a partner's late hour is still to come);
//   5. what a run has left behind shows, and the dead leave something and say nothing;
//   6. every room has its own small picture, every emergency on the list is a scene, and the page loads the files in order.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT as root } from "./verify/shared.mjs";

const rt = createStressRuntime(root);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], pictures = new Set(), LATE = ["tomas", "jiro", "vess"], ALL = LIVING_CREW_KEYS; let looks = 0, doors = 0;
  const say = (at, what) => errors.push(at + ": " + what);
  const start = ({ dead = [], away = [], fixed = "", flags = {}, numbers = {} } = {}) => {
    cancelCinematic(); resetRunState(); kill("rourke", "test");
    for (const who of LATE) if (!away.includes(who)) state.recovered[who] = true;
    for (const who of dead) kill(who, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 60, embryos: 60 }, numbers);
    Object.assign(state.flags, { orders: "big", evenings: 0, rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_frail: "lathe", ...(fixed ? { rooms_stop: "1", rooms_fixed: fixed, rooms_last: fixed } : {}) }, flags);
  };
  const names = (at, line, but = []) => { for (const who of ALL) if (!isAlive(who) && !but.includes(who) && new RegExp("\\\\b" + crew[who].first + "\\\\b").test(line)) say(at, who + " is named: " + line); if (/undefined|null|\\u2014|NaN/.test(line)) say(at, "broken text: " + line); };
  const CASTS = [{}, ...ALL.map(who => ({ dead: [who] })), { away: LATE }, { away: ["jiro"], dead: ["lena"] }, { dead: ["elias", "amara", "sela", "vess"] }, { dead: ALL.filter(who => who !== "mira") }, { dead: ALL }];
  const ROOMFULS = ["", "surgery", "baths", "kitchen", "cinema", "lathe"];

  for (const cast of CASTS) for (const fixed of ROOMFULS) for (const flags of [{}, { trays_dead: true }]) for (let evenings = 0; evenings < 12; evenings++) {
    const at = JSON.stringify(cast) + " " + fixed + " evening " + evenings;
    start({ ...cast, fixed, flags: { ...flags, evenings }, numbers: evenings % 2 ? { integrity: 30, supplies: 15 } : {} }); state.scene = "act3_spine_next";
    const where = shipWhere(() => []);
    if (Object.keys(where).sort().join() !== ALL.filter(isAlive).sort().join()) say(at, "somebody is missing, or is there and shouldn't be");
    for (const [who, spot] of Object.entries(where)) {
      looks++; pictures.add(spot.pic); names(at, spot.line);
      if (!shipPlaceOpen(spot.place) || !shipRects(where)[spot.place]) say(at, who + " is in " + spot.place);
      if (spot.with && (!isAlive(spot.with) || where[spot.with].place !== spot.place || where[spot.with].with !== who)) say(at, who + " is with somebody who isn't there");
    }
    for (const [who, line] of shipHeard().flat()) { if (!isAlive(who)) say(at, who + " speaks"); names(at, line); if (who === "sela" && /\\\\w'(t|s|re|ll|ve|d|m)\\\\b/.test(line)) say(at, "Sela shortens a word: " + line); }
    for (const place of Object.keys(SHIP_ROOMS)) for (const line of shipTraces(place)) names(at, line, state.dead);
  }
  // Every one of them, whether a run comes to it or not.
  start();
  for (const [who, line] of [...SHIP_HEARD, ...SHIP_TALK.flat(), ...SHIP_WORN, ...Object.entries(SHIP_MISSED)]) {
    if (who === "sela" && /\\\\w'(t|s|re|ll|ve|d|m)\\\\b/.test(line)) say("overheard", "Sela shortens a word: " + line);
  }
  for (const [who, line] of [...SHIP_HEARD, ...SHIP_WORN, ...Object.entries(SHIP_MISSED)]) if (ALL.some(other => line.includes(crew[other].first))) say("overheard", "names somebody who may be gone: " + line);
  for (const [who, spots] of Object.entries(SHIP_SPOTS)) for (const [place, pic, line] of spots) { pictures.add(pic); if (!SHIP_ROOMS[place]) say(who, "no room called " + place); if (ALL.some(other => line.includes(crew[other].first))) say(who, "a line that names somebody: " + line); }
  for (const [a, b, place, pic] of SHIP_TOGETHER) if (pic) pictures.add(pic);

  // 3. Each way on that somebody has, and the room that it leads to.
  const ways = [...Object.keys(FREE_DO).map(id => ({ next: id })), ...Object.entries(HANGOUTS).map(([id, h]) => ({ next: id, aliveAll: [].concat(h.who) }))];
  for (const c of ways) for (const fixed of ["", "baths", "cinema"]) {
    start({ fixed }); const place = shipDoorPlace(c); doors++;
    if (!shipPlaceOpen(place)) say(c.next, "leads to " + place + ", which is shut");
  }
  for (const late of ["act3_spine_next", "spine_late", "crew_walk", "intimacy_window", "offshift_open"]) for (const cast of CASTS) for (const fixed of ["", "baths"]) for (let evenings = 0; evenings < 7; evenings++) {
    start({ ...cast, fixed, flags: { evenings, week_at: 0, act1_left: "none", calls_left: "none", lena_regen: true, leadership: "together", ship_memory: "jury_rig", jiro_gap: "marked" } });
    for (const who of CLOSE_PARTNERS) if (isAlive(who)) state.romance[who] = evenings % 2 === 0;
    if (late === "spine_late") { state.crisisPath = "breath"; state.flags.spine_late = "open"; }
    document.getElementById("choices").children = []; state.scene = "status"; showScene(late, { skipOnEnter: true }); if (state.scene !== late) continue;
    const at = late + " " + JSON.stringify(cast) + " evening " + evenings, all = gameplayChoiceButtons(), exit = all.filter(btn => !freeDoWho(btn.__ssChoice).length).pop(), where = shipWhere(), todo = shipTodo(all.filter(btn => btn !== exit && !freeDoWho(btn.__ssChoice).length));
    if (!exit && late !== "offshift_open" || Object.values(todo).some(({ real }) => real === exit)) say(at, "no way out in the list");
    for (const btn of all) {
      const c = btn.__ssChoice, whose = freeDoWho(c).filter(isAlive);
      if (freeDoWho(c).length && !whose.length) say(at, c.next + " belongs to nobody aboard");
      for (const who of whose) { doors++; if (!where[who]) say(at, c.next + " is on " + who + ", who isn't on the ship"); }
      if (whose.length > 1 && where[whose[0]].place !== where[whose[1]].place && ![...whose].some(who => freeTimeButtons(who).filter(other => freeDoWho(other.__ssChoice).length > 1).length > 1)) say(at, c.next + ": the two of them aren't in one room");
    }
    for (const [who, spot] of Object.entries(where)) if (/waiting for somebody/.test(spot.line)) say(at, who + " has no line for " + spot.place + " (" + freeTimeButtons(who).map(btn => btn.__ssChoice.next) + ")");
  }

  // What you can walk in on without being asked for by anybody has a room to itself: a second one in the same room would lie over the ship.
  for (const fixed of ["", "suits"]) {
    start({ fixed }); const rooms = ["warmth_meal", "warmth_music", "warmth_laughter", "book_slate", "outside_lock", "drift_bell"].map(next => shipDoorPlace({ next }));
    if (new Set(rooms).size < rooms.length) say("rooms", "two things to walk in on in one room: " + rooms);
  }

  // An emergency has somewhere for everybody to run to, with the widest and the narrowest rooms.
  for (const fixed of ["", "surgery-baths-kitchen", "cinema-lathe-baths"]) for (const [id, at] of Object.entries(SHIP_ALARMS)) {
    start({ fixed }); const to = shipRunTo(at, 8);
    if (to.length !== 8 || !at.every(place => to.includes(place)) || to.some(place => !shipPlaceOpen(place) || to.filter(one => one === place).length > 5)) say(id, "they run to " + to);
  }

  // 5. What a run has left.
  start({ flags: { hangouts: "wrestle_elias-drink_tomas", warmth_music: true } });
  if (shipTraces("galley").length !== 2 || shipTraces("berths").length !== 1 || shipFresh() !== "galley") say("traces", "an evening left nothing");
  for (const who of ALL) { start({ dead: [who] }); if (!shipTraces(SHIP_LEFT[who][0]).includes(SHIP_LEFT[who][1]) || shipHeard().flat().some(([one]) => one === who)) say(who, "left nothing, or still talks"); }
  start({ away: LATE }); for (const who of LATE) { state.dead.push(who); if (shipTraces(SHIP_LEFT[who][0]).includes(SHIP_LEFT[who][1])) say(who, "left something aboard, and never came aboard"); }
  for (const [, when] of SHIP_TRACES) if (typeof when === "string" && !HANGOUTS[when] && !PAIR_SCENES[when]) say("traces", "nothing is called " + when);

  for (const id of Object.keys(SHIP_ALARMS)) { if (!scenes[id] && !["dry_food", "dry_hull"].includes(id)) say("alarms", "no scene " + id); for (const place of SHIP_ALARMS[id]) if (!SHIP_SPOTS.lena || !SHIP_ROOMS[place] || ROOMS[place]) say("alarms", id + " is in " + place); }
  for (const id of Object.keys(SHIP_DOOR_AT)) if (!scenes[id]) say("doors", "no scene " + id);
  const nude = [...pictures].filter(pic => pictureShowsNudity("images/" + pic + ".jpg"));
  return { errors: [...new Set(errors)], looks, doors, pictures: [...pictures], nude, rooms: Object.fromEntries(Object.entries(SHIP_ROOMS).map(([place, [, pic]]) => [place, pic])) };
})())`, 120000));
assert.deepEqual(out.errors.slice(0, 12), []);
// 1. The Commander is in these, or somebody else is who isn't named. Nobody may be looked in on in them.
const NEVER = ["lena_star_window", "quiet_mira", "mira_bunk_lamp", "offshift_mira", "quiet_tomas", "offshift_tomas_r", "prom_make_tomas", "aftermath_seal", "records_changeorders", "power_crisis", "elias_sews_jacket", "work_jiro_nav", "bond_jiro_close", "vess_window_night"];
assert.deepEqual(out.pictures.filter(pic => NEVER.includes(pic)), [], "the Commander is in a picture on the ship");
assert.deepEqual(out.nude, [], "a picture on the ship shows nudity");
for (const pic of [...out.pictures, ...Object.values(out.rooms)]) assert.ok(existsSync(resolve(root, `images/${pic}.jpg`)) && existsSync(resolve(root, `images/light/${pic}.webp`)), `images/${pic}.jpg is missing`);
for (const place of ["hull", ...Object.keys(out.rooms)]) assert.ok(existsSync(resolve(root, `images/ship_${place}.webp`)), `images/ship_${place}.webp is missing`);
const page = readFileSync(resolve(root, "index.html"), "utf8"), at = ["free-time", "moving-light", "ship-people", "ship-alive", "turn"].map(name => page.indexOf(`<script src="src/${name}.js"`));
assert.ok(at.every((place, n) => place > 0 && (!n || place > at[n - 1])), "the page loads the ship's files out of order");
console.log(`PASS sun-playerflow-alive-ship (${out.looks} looks, ${out.doors} doors, ${out.pictures.length} pictures)`);
