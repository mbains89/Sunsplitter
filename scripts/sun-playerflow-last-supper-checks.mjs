// SUN-LAST-SUPPER-01 — what the Commander confesses, and where everybody else would go. Drives the real scripts
// through simulate.loadGame. Checks that:
//   1. the last answer at the supper is about the planet only while the planet is news; after Jiro's fix it is about the berth,
//      and about the list by the galley door once the berth is out;
//   2. both scenes read right with anybody missing, always have a button that can be pressed, and write a flag that a save keeps;
//   3. every order except turning back is answered, once, by somebody living who had asked for something else;
//   4. the list is only put up when there is a date on it, and nobody dead or adrift is on it;
//   5. the ending remembers which it was.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const rt = loadGame(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], value = v => typeof v === "function" ? v() : v;
  const start = ({ dead = [], adrift = [], trust = 60, flags = {}, known = true, telling = "a" } = {}) => {
    resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!adrift.includes(w)) state.recovered[w] = true;
    for (const w of dead) kill(w, "test"); for (const w of ALL) state.trust[w] = trust;
    Object.assign(state, { past_known: known, crisisPath: "breath", integrity: 50, supplies: 40, cohesion: 60 });
    Object.assign(state.flags, { telling, junctionChoice: "none", spine_late: "done", vault_sacrifice: "split", position_certain: true }, flags);
  };
  const truth = () => value(scenes.faction_split.choices).find(c => c.flag && c.flag.reckon === "truth");
  const r = { next: {}, rows: [], orders: [], ends: {}, saves: [] };
  const at = (name, o) => { start(o); const c = truth(); r.next[name] = c.next + " | " + c.text; };
  at("news", { flags: { position_certain: undefined } }); at("berth", {}); at("file", { flags: { file: "held" } }); at("untold", { known: false });
  at("two", { dead: ALL.filter(w => w !== "sela") }); at("two, file", { dead: ALL.filter(w => w !== "sela"), flags: { file: "held" } }); at("alone", { dead: ALL }); at("Elias", { dead: ALL.filter(w => w !== "elias") });

  const casts = [[], ...ALL.map(w => [w]), ["elias", "lena"], ["amara", "tomas", "elias"], ...ALL.map(w => ALL.filter(one => one !== w))];
  const ways = [{}, { trust: 10 }, { flags: { tug: "berthed", tug_with: "amara" } }, { flags: { tug: "stripped", tug_with: "mira", tug_end: "owned" } }, { flags: { rooms_supper: "film" }, telling: "b" }, { flags: { before: "coat" } }, { lena: true, trust: 10 }];
  for (const dead of casts) for (const way of ways) for (const id of ["reckon_confess", "reckon_course"]) {
    if (id === "reckon_course" && ALL.length - dead.length < 2) continue;
    start({ dead, ...way }); if (way.lena) state.past_known_by.lena = true;
    if (id === "reckon_confess" && !berthUntold()) continue;
    const s = scenes[id];
    r.rows.push({ id, dead, text: beforeText(id, value(s.text)), choices: value(s.choices).map(c => ({ text: c.text, flag: c.flag, next: c.next, open: meetsRequirements(c.requires) && canAffordEffects(c.effects),
      reply: [].concat(c.reply || []).map(l => typeof l === "string" ? l : isAlive(l.who) ? l.text : "").join(" ") })) });
  }
  for (const dead of casts) for (const order of ["hold", "comfort", "transmission", "endure", "turn"]) { start({ dead }); state.affinity.sela = 40; r.orders.push({ dead, order, said: orderAnswer(order), wants: Object.fromEntries(ALL.map(w => [w, WHERE_TO[w].order])) }); }
  start(); r.buttons = value(scenes.final_choice.choices).filter(c => c.flag && c.flag.final).map(c => [c.flag.final, choiceReplyLines(c.reply).length]);

  start(); r.up = [value(scenes.observation_nightshift.text).startsWith(whereToList()) && !!whereToList(), whereToList()]; start({ flags: { position_certain: undefined } }); r.down = whereToList();
  start({ dead: ["amara"], adrift: ["vess"] }); r.some = whereToList(); start({ dead: ALL.slice(0, 6) }); r.few = whereToList();
  for (const flags of [{ berth_told: "names" }, { berth_told: "chair" }, { berth_told: "said" }, { course_heard: "again" }, { course_heard: "plain" }, { course_heard: "own" }, {}]) {
    start({ flags: { reckon: "truth", ...flags } }); const line = buildShipAfterText({});
    r.ends[Object.values(flags)[0] || "news"] = line;
    state.scene = "sun_payoff"; const saved = JSON.parse(JSON.stringify(snapshotState())); resetRunState(); if (!applySnapshot(saved)) r.saves.push("save refused");
    for (const k in flags) if (state.flags[k] !== flags[k]) r.saves.push(k + " " + flags[k]);
  }
  start({ dead: ALL.filter(w => w !== "vess"), flags: { reckon: "truth", berth_told: "names" } }); r.one = buildShipAfterText({});
  return r;
})())`));

const next = Object.fromEntries(Object.entries(out.next).map(([k, v]) => [k, v.split(" | ")[0]]));
assert.deepEqual(next, { news: "reckon_truth", berth: "reckon_confess", file: "reckon_course", untold: "reckon_course", two: "reckon_confess", "two, file": "reckon_truth", alone: "reckon_truth", Elias: "reckon_truth" });
assert.match(out.next.two, /Tell Sela whose berth/); assert.match(out.next.berth, /Tell them what/);

const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const SPEAKS = who => new RegExp(`(says|adds) ${NAMES[who]}\\b|\\b${NAMES[who]} (says|gets|has|knew|nods|moves|wipes|goes|reads|have)\\b`);
const CROWD = /everybody|somebody|None of you|Nobody tells|ones and twos|the others|tells the others/i;
for (const { id, dead, text, choices } of out.rows) {
  const at = `${id} without ${dead.join(", ") || "nobody"}`, all = [text, ...choices.flatMap(c => [c.text, c.reply])].join("\n");
  assert.doesNotMatch(all, /undefined|null|\[object|\bNaN\b|\n\n\n/, at);
  for (const who of dead) assert.doesNotMatch(all, SPEAKS(who), `${at}: ${who} is dead`);
  assert.ok(choices.every(c => c.open && c.next === "sun_payoff" && c.reply), `${at}: a button that can't be pressed, or says nothing`);
  if (id === "reckon_confess" && dead.length <= 5) assert.match(text, /None of you ever asked me[^]*Nobody tells you to sit down/, `${at}: several people are left, and the scene reads as if there were one`);
  if (dead.length === 7) assert.doesNotMatch(text + choices.map(c => c.reply).join(" "), CROWD, `${at}: there is still a crowd in it\n${text}`);
}
// The bus driver never says "I had them struck off".
assert.ok(out.rows.filter(r => r.id === "reckon_confess").every(r => /so that the Commander could have one/.test(r.text)));

for (const { dead, order, said, wants } of out.orders) {
  const at = `${order} without ${dead.join(", ") || "nobody"}`;
  const could = Object.keys(wants).filter(who => !dead.includes(who) && wants[who] !== order);
  if (order === "turn") { assert.deepEqual(said, [], at); continue; }
  assert.equal(said.length, could.length ? 1 : 0, at);
  if (said[0]) assert.ok(could.includes(said[0].who) && said[0].text.includes(NAMES[said[0].who]), at);
}
assert.ok(out.buttons.length >= 4 && out.buttons.every(([order, lines]) => lines === (order === "turn" ? 0 : 1)), JSON.stringify(out.buttons));

assert.equal(out.up[0], true); for (const name of Object.values(NAMES)) assert.match(out.up[1], new RegExp(name));
assert.deepEqual([out.down, out.few], ["", ""]);
assert.doesNotMatch(out.some, /Amara|Vess/); assert.match(out.some, /Elias's says BACK/);
assert.ok(out.up[1].split(/\s+/).length <= 80, `the list is too long to walk past: ${out.up[1].split(/\s+/).length}`); assert.match(out.up[1], /Amara's says BACK\. Elias has put his initials next to it/);

assert.deepEqual(out.saves, [], "a save lost what was said at the supper");
assert.equal(new Set(Object.values(out.ends)).size, 7, "two answers leave the same line in the ending");
assert.match(out.ends.news, /The odds are up on the wall/); assert.match(out.one, /Vess knows whose berth/);
console.log(`Last-supper checks passed (${out.rows.length} screens, ${out.orders.length} orders).`);
