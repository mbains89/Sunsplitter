// SUN-STORY-BIBLE-01 — a run can lose everybody but one, or everybody. Drives the real scripts through simulate.loadGame.
// Checks that, with one person left and with nobody left:
//   1. the late scenes that used to have a crowd in them no longer do, in either telling;
//   2. each of them still has an order that can be given, and the orders keep the flags that the endings read;
//   3. with three people left, the crowd is back.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  const ids = ["faction_split", "reckon_suppress", "reckon_memory", "reckon_truth", "sun_payoff", "breath_trunks"];
  // SUN-EMPTY-SHIP-01: the last small matters, the seam, the form and the last order.
  const late = ["tooth_three", "dream_three", "roll_three", "patch_fails", "reckon_summary", "final_choice"];
  const value = v => typeof v === "function" ? v() : v;
  const read = (id, left, telling, before, flags) => {
    resetRunState(); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
    for (const who of ["rourke", ...WHO.filter(who => !left.includes(who))]) kill(who, "test");
    state.flags.telling = telling; state.flags.crisis = "vent"; if (before) state.flags.before = before;
    state.crisisPath = "breath"; state.flags.junctionChoice = "none"; state.supplies = 30; state.cohesion = 30; Object.assign(state.flags, flags);
    const s = scenes[id];
    return { id, left, text: beforeText(id, value(s.text)), choices: value(s.choices).map(c => ({
      text: value(c.text), next: c.next, reckon: (c.flag || {}).reckon, open: meetsRequirements(c.requires) && canAffordEffects(c.effects),
      reply: [].concat(value(c.reply) || []).filter(line => typeof line === "string").join(" ") })) };
  };
  const rows = [];
  for (const left of [[], ...WHO.map(who => [who])]) for (const id of ids) for (const telling of ["a", "b"]) rows.push(read(id, left, telling));
  const lateFlags = { tooth_three: ["fuss", "hush", "torn", "meant", "owned", "returned"].map(two => ({ matter: "tooth", matter_two: two })), roll_three: [{ matter: "roll", matter_two: "sick" }],
    reckon_summary: [{ sun_doctrine: "doctrine" }], final_choice: [{ form: "read", sun_doctrine: "doctrine" }, { sun_doctrine: "doctrine", departure_truth: "plural" }] };
  const lateRows = left => late.flatMap(id => (lateFlags[id] || [{}]).flatMap(flags => ["a", "b"].map(telling => read(id, left, telling, null, flags))));
  for (const left of [[], ...WHO.map(who => [who])]) rows.push(...lateRows(left));
  const form = left => ["aloud", "read"].map(how => { read("final_choice", left, "a", null, { form: how, final: "turn" }); return smallAnswersEndingLine(); });
  for (const before of ["bench", "yard", "boat", "coat"]) rows.push(read("faction_split", ["vess"], "a", before));
  // The shut rooms (src/scenes-120.js to 123): the same three rules, in the baths and in the ending.
  const rooms = left => {
    read("faction_split", left, "a");
    Object.assign(state.flags, { rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_stop: "3", rooms_fixed: "baths-kitchen-cinema" });
    return { offered: roomsEvenings().map(c => c.next), orders: scenes.baths_evening.choices.map(c => [].concat(c.text, c.reply || []).join(" ")), end: roomsEndingLine("The Long Dark") };
  };
  return { rows, form: { none: form([]), one: form(["elias"]), three: form(["lena", "mira", "jiro"]) }, lateCrowd: lateRows(["lena", "mira", "jiro"]), rooms: { none: rooms([]), one: rooms(["elias"]), three: rooms(["lena", "mira", "jiro"]) }, crowd: ids.map(id => read(id, ["lena", "mira", "jiro"], "a")) };
})())`));

const CROWD = /two kettles|everybody|each table|both of the kettles|They go in|survivors|You tell them|other people standing|Nobody has gone back|a few people|two people a whole shift|People say|all of them\.|They're all|They've all|They've had it all|brought the blanket|nobody else will ever|people get out of your way|At breakfast nobody asks|heads out to listen|somebody else says it|a crew that watched|Somebody who was going|Everybody has found|People go by them|People have learned|Nobody will say who/i;
for (const { id, left, text, choices } of out.rows) {
  const at = `${id}, ${left[0] || "nobody"} left`, all = [text, ...choices.flatMap(c => [c.text, c.reply])].join("\n").replace(/it gets everybody's name right|Survivors: \d/g, "");
  assert.ok(!/undefined|null|\[object/.test(all), `${at}: ${all}`);
  // In the dream the house is still full, and only the breakfast after it is on the ship.
  assert.doesNotMatch(all, id === "dream_three" ? /At breakfast nobody asks|\.  There/ : CROWD, `${at}: there is still a crowd in it`);
  assert.ok(choices.some(c => c.open && c.next), `${at}: no order can be given`);
  if (id === "faction_split") assert.deepEqual(choices.map(c => c.reckon), ["suppress", "memory", "truth"], at);
}
for (const { id, text, choices } of out.crowd) assert.match([text, ...choices.flatMap(c => [c.text, c.reply])].join("\n"), CROWD, `${id}: three people are left, and the scene reads as if they were not`);

const lateCrowd = id => out.lateCrowd.filter(row => row.id === id).map(({ text, choices }) => [text, ...choices.flatMap(c => [c.text, c.reply])].join("\n"));
for (const id of new Set(out.lateCrowd.map(row => row.id))) for (const all of lateCrowd(id)) assert.match(all, CROWD, `${id}: three people are left, and the scene reads as if they were not`);
assert.doesNotMatch(out.form.none.join(), /somebody (else|went)/); assert.match(out.form.one.join(), /Elias has written HEARD.*where Elias went/); assert.match(out.form.three.join(), /somebody else has written HEARD.*where somebody went/);

assert.deepEqual(out.rooms.none.offered, [], "nobody is left to turn a light on in the baths");
assert.deepEqual([out.rooms.one.offered, out.rooms.three.offered], [["baths_evening"], ["baths_evening", "cinema_evening"]]);
assert.equal(out.rooms.one.orders.length, 1); assert.doesNotMatch(out.rooms.one.orders[0] + out.rooms.one.end, /They come down|Send them to bed|Everybody has a place/);
assert.match(out.rooms.three.orders.join(), /They come down in blankets/); assert.match(out.rooms.three.end, /Everybody has a place at it/);

console.log(`Nearly-alone checks passed (${out.rows.length} screens).`);
