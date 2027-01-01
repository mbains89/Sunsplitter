#!/usr/bin/env node
// SUN-THIRD-READING-01: what a close reading of 25 whole runs asked for.
//   1. a hungry ship or a torn hull is mentioned before the promises are, one line of each;
//   2. no two full baskets of bread when the stores are nearly gone;
//   3. what Lena was told about a pregnancy comes back once, and "both outcomes" is in every ending but the loneliest;
//   4. the power log doesn't say the same sentence twice in a run, and the orange mark is found with Sela or without her;
//   5. a long calm is broken for three people as well as for four, and for a ship with nothing left to lose;
//   6. in the first telling, the key and the roster are still there after the first ten minutes.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const o = {}, read = id => { state.scene = id; const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };
  const start = ({ stats = {}, dead = [], recovered = ["tomas", "jiro", "vess"], flags = {}, crisis = "breath" } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, stats);
    for (const who of recovered) state.recovered[who] = true; for (const who of dead) kill(who, "test"); state.crisisPath = crisis;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", vault_sacrifice: "living" }, flags);
  };
  // 1
  const said = (o1, scene = "spine_late") => { start(o1); smallAnswersText("aftermath", "x", false); const list = []; for (let i = 0; i < 6; i++) { smallAnswersText(scene, "One.\\n\\nTwo.", false); list.push(state.flags.said_now); } return list; };
  const kept = { said_rope: undefined, said_vess: "door", said_mass: "much" };
  o.fine = said({ flags: kept }).filter(Boolean); o.thin = said({ stats: { supplies: 4 }, flags: kept }).slice(0, 2); o.torn = said({ stats: { supplies: 4, integrity: 15 }, flags: kept }).slice(0, 4);
  o.turns = said({ stats: { supplies: 4 }, flags: { ...kept, telling: "b" } })[0]; o.bare = said({ stats: { supplies: 0 }, flags: { ...kept, stores_end: "box" } }).slice(0, 2);
  start({ flags: { telling: "a" } }); o.vess = scenes.vess_signal.choices.map(c => typeof [].concat(c.reply || [])[0]); o.quiet = [true, false].map(pregnancy_risk => { start({ flags: { pregnancy_risk } }); return buildQuietShipText([], "living", "endure").includes("in case there was one more of you"); });
  o.trunks = ["", "boat"].map(before => { start({ recovered: ["jiro", "vess"], dead: ["tomas"], flags: { ...(before ? { before } : {}) } }); return [anyLeftBehind(), CRISIS_WAYS.before.due(), CRISIS_WAYS.left.breath.line().includes("Nobody has offered")]; });
  // 2
  o.bread = []; for (const telling of ["a", "b"]) for (const supplies of [60, 4]) for (const cohesion of [60, 95]) { start({ stats: { supplies, cohesion }, flags: { telling, rooms_fixed: "kitchen" } }); const t = read("faction_split"); o.bread.push([supplies, /One loaf|one loaf/.test(t), /baskets|nearly gone|turn the bread over/.test(t)]); }
  // 3
  o.child = {}; for (const risk of [true, false, "unknown", undefined]) { start({ flags: { pregnancy_risk: risk } }); state.romance.lena = true; o.child[risk] = [!!smallLine("chart"), ...["Landfall", "The Living Ship", "Fracture"].map(title => !!childEndingLine(title))]; }
  start({ dead: ["lena"], flags: { pregnancy_risk: true } }); o.noLena = !!smallLine("chart");
  // 4
  start({ flags: { secret: "elias" } }); o.log = [secretForkText("Where."), secretForkText("Where.", true)];
// SUN-LATE-BOAT-PAYS-01: the orange mark is beside Sela's circles now. Without her, you find it.
  start({ flags: { night: "paint" } }); const hers = nightText("sun_payoff", "x"), asks = nightAsks("sun_payoff")[0]; start({ dead: ["sela"], flags: { night: "paint" } }); o.ring = [/Sela: There is one by the docking ring/.test(hers) && /Sela: /.test(asks.answer), nightText("sun_payoff", "x"), nightAsks("sun_payoff")[0].answer.includes("Sela"), !!nightClueAt("spine_late")];
  // 5
  const calm = (living, telling, stats = {}) => { const ALL = Object.keys(crew).filter(who => who !== "rourke"); start({ dead: ALL.slice(living), flags: { telling, spine_late: "done", spine_spent: "x" }, stats }); const was = act3SpineSpent; act3SpineSpent = () => LONG_CALM; const owed = ["still_green", "ten_minutes"].filter(key => LATER_SCENES[key].due("offshift_open")); act3SpineSpent = was; return owed; };
  o.calm = [calm(2, "a"), calm(3, "a"), calm(7, "a"), calm(7, "a", { supplies: 2 }), calm(7, "a", { embryos: 0 }), calm(3, "b"), calm(7, "b")];
  // 6
  o.objects = []; for (const lena_authority of [true, false]) for (const elias_power of ["high", "limited"]) { start({ flags: { telling: "a", lena_authority, elias_power } }); const t = read("status"); o.objects.push([/got both the keys/.test(t), /your pocket for that key/.test(t), /roster/.test(t)]); }
  start({ flags: { lena_authority: false } }); o.older = /key|pocket/.test(read("status"));
  o.packs = [["a", false], ["a", true], ["b", false]].map(([telling, lena_authority]) => { start({ flags: { telling, lena_authority } }); return read("packs_gone").includes("The key that she gave you"); });
  return o;
})())`, 120_000));
assert.ok(!out.fine.includes("shelves") && out.fine.length, "a full ship is not hungry");
assert.equal(out.thin[0], "shelves"); assert.notEqual(out.thin[1], "supper", "the promises wait behind both lines");
assert.deepEqual(out.torn.slice(0, 2).sort(), ["plates", "shelves"]);
assert.equal(out.turns, "supper"); assert.deepEqual(out.bare, ["shelves", "supper"]);
assert.deepEqual(out.vess, ["string", "string", "undefined"]); assert.deepEqual(out.quiet, [true, false]); assert.ok(out.trunks.every(([left, , says]) => left && !says), JSON.stringify(out.trunks)); assert.ok(out.trunks.some(row => row[1]));
for (const [supplies, loaf, plenty] of out.bread) assert.deepEqual([loaf, plenty], supplies === 4 ? [true, false] : [false, true], `bread at ${supplies}`);
assert.deepEqual(out.child, { true: [true, true, false, true], false: [true, false, false, false], unknown: [true, false, false, false], undefined: [false, false, false, false] });
assert.equal(out.noLena, false);
assert.ok(out.log[0] && out.log[1] && out.log[0] !== out.log[1]);
assert.equal(out.ring[0], true); assert.match(out.ring[1], /a mark by the docking ring that isn't one/); assert.deepEqual(out.ring.slice(2), [false, false]);
assert.deepEqual(out.calm, [[], ["still_green"], ["still_green"], ["ten_minutes"], ["ten_minutes"], ["ten_minutes"], ["ten_minutes"]]);
assert.deepEqual(out.objects, [[true, false, true], [true, false, true], [false, true, true], [false, true, true]]);
assert.equal(out.older, false); assert.deepEqual(out.packs, [true, false, false]);
console.log("SUN-THIRD-READING-01 PASS — hunger is mentioned first, nothing is said twice, and what you were given stays given.");
