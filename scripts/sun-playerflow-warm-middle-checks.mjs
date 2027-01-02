// SUN-WARM-MIDDLE-01: the corridor of a player who is close to several people.
// Checks, through the real engine:
//   1. an evening behind somebody's door takes one of the corridor's places, and the limit is one for every run;
//   2. evenings are spread: two other doors between them, never two running before the crisis, always one at the second stop;
//   3. with one lamp on the door itself is on the button, and a door that closes ends the evening;
//   4. one quarrel over figures and one of Tomas's two hours to a run, with the other in a different run, and an older
//      save keeps them all;
//   5. seeded whole runs of a player who goes to every lamp: all end, the corridor keeps its limit, and between them they
//      still reach every private hour that this ship's corridor leads to.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const run = (code, older = "drawBigOrders = () => {};") => JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((()=>{ persistSave = () => true; ${older} ${code} })())`, 110000));

const out = run(`
  ownStories = () => null; hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own. The played runs below have them.
  const r = {}, DOORS = ["warmth_meal", "warmth_laughter", "warmth_music", "pair_favor", "hub_elias_hour", "book", "radio", "outside_with"];
  const start = (doors, more = {}) => { beginFreshCampaign({}); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { hydro: "full", hour: "lena", vault_sacrifice: "future", ship_memory: "proper_seal", margin_committed: true, position_certain: true, act1_left: "none", calls_left: "none", telling: "a", lives_draw: "poppies-eaten-half", course_marks: "hive-diner-probe-mirror", matter_two: "none", matter_end: "none", evening_from: 0, evening: 0, evening_at: 0 }, more);
    delete state.flags.first; delete state.flags.act1_now; delete state.flags.rooms_draw; for (const key of DOORS.slice(0, doors)) state.flags[key] = "done"; };
  const lit = () => act3SpineOffers().filter(c => c.tag === "private").map(c => c.next), late = () => lateSpineOffers().filter(c => c.tag === "private").map(c => c.next);
  const doors = () => act3SpineOffers().filter(c => c.tag !== "private").length;
  // 1
  start(SPINE_HOURS - 2, { evening: 1 }); r.room = doors() > 0;
  start(SPINE_HOURS - 2, { evening: 2 }); r.full = [doors(), act3SpineDoors().length > 0, lit()];
  start(SPINE_HOURS - 2, { evening: 2, first: "signed" }); r.firstFull = doors();
  // 2
  r.gap = [0, 1, 2].map(n => { start(n, { evening: 1 }); return lit(); });
  start(4, { evening: 3, evening_at: 4 }); r.running = lit(); state.crisisPath = "breath"; r.second = late(); state.flags.spine_late = "open"; r.secondAgain = late(); state.flags.drift = "none"; r.secondLater = late();
  // 3
  const only = who => { start(0); state.flags.hydro = "minimal"; state.marks = {}; for (const other of EVENING_WHO) if (other !== who) state.marks[other] = "declined"; };
  r.only = EVENING_WHO.map(who => { only(who); const c = act3SpineOffers()[0]; return [c.next, c.text.includes(crew[who].first), c.flag.evening, c.flag.evening_with, c.alive]; });
  start(0); for (const who of [...EVENING_WHO, "vess"]) (state.marks = state.marks || {})[who] = "declined"; r.bay = act3SpineOffers()[0].next;
  only("mira"); state.romance.mira = true; r.again = act3SpineOffers()[0].next;
  start(2, { evening: 1, evening_with: "sela" }); state.marks = { sela: "declined" }; state.scene = "bond_sela"; showScene("intimacy_window"); r.closed = [state.scene, state.flags.evening_with ?? null];
  start(0, { evening: undefined, evening_with: "sela" }); delete state.flags.evening; state.marks = { sela: "declined" }; state.scene = "bond_sela"; showScene("intimacy_window"); r.vaultNight = state.scene;
  // 4
  const PAIRS = ["pair_grudge_settle", "pair_seal_ledger", "pair_burn_archive", "pair_fix_track"], TOMAS = ["bond_tomas", "quiet_tomas"];
  const has = list => act3SpineDoors().map(c => c.next).filter(id => list.includes(id)); r.pairs = {}; r.order = new Set();
  for (const draw of ["poppies-eaten-half", "cat-rounds-noise", "dose-sill-ifme", "plate-bearing-request", "stripe-minutes-phrases", "spoon-half-sill", "sunlamp-eaten-ifme", "cat-eaten-sill"]) { start(0, { lives_draw: draw }); const got = has(PAIRS); r.pairs[got.join()] = 1;
    r.order.add(act3SpineDoors().map(c => c.next).filter(id => /^warmth/.test(id))[0]); if (has(PAIRS).join() !== got.join()) r.moves = true; }
  r.pairs = Object.keys(r.pairs); r.order = r.order.size;
  start(0, { pair_seal: "both" }); r.onePair = has(PAIRS); r.bothTomas = has(TOMAS);
  start(0, { quiet_tomas_done: true }); r.quiet = has(TOMAS); start(0); state.marks = { tomas: "bonded" }; r.dealt = has(TOMAS);
  start(3, { pair_seal: "both", quiet_tomas_done: true }); delete state.flags.evening_from; delete state.flags.evening; r.older = [has(PAIRS).length, has(TOMAS).length, spineQuiet(0)];
  return r;`);
assert.equal(out.room, true);
assert.equal(out.full[0], 0, "an evening takes no door's place");
assert.ok(out.full[1] && out.full[2].length >= 1, "a quiet corridor lost its lamp");
assert.equal(out.firstFull, 0);
const lamps = list => list.map(doors => doors.length > 0); // whose lamps are on is on their own pages (SUN-FREE-TIME-01)
assert.deepEqual(lamps(out.gap), [false, false, true], "two doors between one evening and the next");
assert.deepEqual(lamps([out.running, out.second, out.secondAgain, out.secondLater]), [false, true, false, true], "whoever still waits has the second stop");
assert.deepEqual(out.only, [["date_mira", true, 1, "mira", "mira"], ["date_amara", true, 1, "amara", "amara"], ["date_sela", true, 1, "sela", "sela"], ["date_lena", true, 1, "lena", "lena"]]);
assert.deepEqual([out.bay, out.again], ["romance_amara_tomas", "pursuit_mira"]);
assert.deepEqual(out.closed, ["act3_spine_next", null], "a closed door does not end the evening");
assert.equal(out.vaultNight, "intimacy_window", "the first night still has the rest of its hour");
assert.ok(out.pairs.length >= 3 && out.pairs.every(id => id && !id.includes(",")) && out.order >= 2 && !out.moves, `quarrels by ship: ${out.pairs}`);
assert.deepEqual([out.onePair, out.bothTomas.length, out.quiet, out.dealt], [[], 2, [], []]);
assert.deepEqual(out.older, [3, 1, false], "an older save lost a door");

const part = from => run(`
  const problems = [], met = new Set(), spans = [];
  for (let r = ${from}; r < ${from} + 12; r++) {
    Math.random = seededRandom(4100 + r * 97); beginFreshCampaign({}); let steps = 0, at0 = 0, last = "";
    for (; steps < 500 && state.scene !== "ending_check"; steps++) {
      const id = state.scene, at = scenes[id]; met.add(id);
      if (id === "act3_spine_next") { at0 = at0 || steps; if (act3SpineSpent() > SPINE_HOURS && act3SpineOffers().some(c => c.tag !== "private")) problems.push("run " + r + " opens too many doors"); }
      if (id === "faction_split" && at0) { spans.push([steps - at0, CLOSE_PARTNERS.filter(who => state.romance[who]).length]); at0 = 0; }
      if (id === "intimacy_window" && last === "intimacy_window" && state.flags.evening) problems.push("run " + r + " is sent from door to door");
      if (["intimacy_window", "act3_spine_next", "spine_late"].includes(id)) last = id; // what the reader last chose a door from
      const open = (typeof at.choices === "function" ? at.choices() : at.choices).filter(choiceIsOpen);
      if (!open.length) { problems.push("stuck at " + id); break; }
      const warm = open.filter(c => c.tag === "private" || /^(romance_|pursuit_(mira|amara|sela|lena))|_sex$|_rear$/.test(c.next)), stay = open.filter(c => c.text !== SPINE_LEAVE);
      const from = warm.length && Math.random() < .85 ? warm : stay.length ? stay : open;
      makeChoice(from[Math.floor(Math.random() * from.length)]);
    }
    if (steps === 500) problems.push("run " + r + " never ends");
  }
  return { problems, met: [...met], spans };`, ""); // SUN-BIG-ORDERS-01: whole runs are the shorter ones, and every private hour is still in them; above, an older save
const parts = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108].map(part), met = new Set(parts.flatMap(p => p.met));
assert.deepEqual(parts.flatMap(p => p.problems), []);
const HOURS = ["mira", "amara", "sela", "lena"].flatMap(who => [`bond_${who}`, `pursuit_${who}`, `pursuit_${who}_sex`]).concat(["romance_mira_1", "romance_amara_1", "romance_sela_1", "romance_lena_sex", "romance_amara_tomas_sex", "cards_private", "radio_private", "drift_private", "outside_cycle", "vess_bunk_night", "jiro_gap", "bond_jiro", "bond_tomas", "quiet_tomas"]);
// radio_private and cards_private each come up in about 2 or 3 runs of 100, so 120 runs can miss one by chance: then it plays up to 120 more.
for (let from = 120; from < 240 && !HOURS.every(id => met.has(id)); from += 12) { const more = part(from); assert.deepEqual(more.problems, []); more.met.forEach(id => met.add(id)); }
assert.deepEqual(HOURS.filter(id => !met.has(id)), [], "an hour that nobody can reach anymore");
const all = parts.flatMap(p => p.spans), median = list => list.map(([steps]) => steps).sort((a, b) => a - b)[Math.floor(list.length / 2)];
// SUN-FIRST-DATES-01: a story with everybody in the same run is as long as the player makes it, so the limit is for a run with two partners at most.
const spans = all.filter(([, partners]) => partners < 3), middle = median(spans), many = median(all.filter(([, partners]) => partners >= 3));
assert.ok(spans.length >= 15 && many <= 100, `from the corridor to the supper is ${many} screens with three partners or more`); // was 97: "Everyone to their posts" and the sofa are two or three screens more (SUN-POSTS-01, SUN-MEN-EARLY-01); before that 95: SUN-LAST-STRETCH-01 tells the crew's stories before the supper that used to come after it, and the whole run is no longer
assert.ok(middle <= 69, `from the corridor to the supper is ${middle} screens in the middle warm run`); // was 67: a quarrel and making up, which share the place of a crew story that the hour may have (SUN-BEING-A-COUPLE-01); before that 66
console.log(`PASS sun-playerflow-warm-middle: ${all.length} warm runs, ${middle} screens from the corridor to the supper (median), and ${many} with three partners or more; evenings two doors apart, one limit, every private hour still reached`);
