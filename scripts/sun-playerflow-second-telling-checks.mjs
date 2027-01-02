// SUN-SECOND-TELLING-01 — the scenes that every run goes through are told one of two ways, and never the same way
// twice running. Drives the real scripts through simulate.loadGame. Checks that:
//   1. the first run is told the first way, the next one the second, and so on; a run that follows one from before
//      this change is told the second; a save keeps its telling;
//   2. the two tellings of a scene share no sentence, except the lines that quote a promise;
//   3. neither telling names anybody dead whom the other leaves out, and the dead never speak in either;
//   4. every figure that a choice depends on is in both;
//   5. every order that changes the first telling changes the second;
//   6. the scenes with a third telling (every third run) hold to the same, against both of the others.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const WHO = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  // The late arrivals who are aboard when a scene is reached.
  const ABOARD = { aftermath: ["tomas", "jiro"], act3_lethal_lena_sterile: ["tomas", "jiro"], act3_lethal_lena_power: ["tomas", "jiro"], act3_lethal_lena_end: ["tomas", "jiro"], final_choice: ["tomas", "jiro", "vess"], vess_boarding: ["tomas", "jiro", "vess"], vess_signal: ["tomas", "jiro"], act3_reckoning_briefing: ["tomas", "jiro"], act3_reckoning_heading: ["tomas"],
    act3_reckoning_pattern: ["tomas"], act2_tether_sighting: ["jiro"], act2_tether_manifest: ["tomas", "jiro"], lamp_on: [], act2_tether_dock: ["tomas", "jiro"], act3_reckoning_cut: ["tomas", "jiro"], act3_vault_face: ["tomas", "jiro"],
    act3_lethal_lena_clock: ["tomas", "jiro"], act3_crisis_declare: ["tomas", "jiro", "vess"], vess_offer: ["tomas", "jiro", "vess"], names_up: ["tomas", "jiro", "vess"], act3_lethal_elias_order: ["tomas", "jiro", "vess"], act3_lethal_mira_board: ["tomas", "jiro", "vess"],
    offshift_open: ["tomas", "jiro", "vess"], sun_payoff: ["tomas", "jiro", "vess"], tomas_break: ["tomas", "jiro", "vess"], warmth_meal: ["tomas", "jiro", "vess"], prom_make_tomas: ["tomas", "jiro"], aftermath_seal: ["tomas", "jiro", "vess"],
    faction_split: ["tomas", "jiro", "vess"], offshift_vess: ["tomas", "jiro", "vess"], cards_table: ["tomas", "jiro", "vess"], arc_future_1: ["tomas"], arc_future_2: ["tomas"], arc_future_4: ["tomas"], arc_living_1: ["tomas"], arc_living_2: ["tomas", "jiro"], arc_living_4: ["tomas"],
    warmth_music: ["tomas", "jiro", "vess"], bond_tomas: ["tomas", "jiro"], quiet_tomas: ["tomas", "jiro"], pair_fix_track: ["tomas", "jiro", "vess"], radio_desk: ["tomas", "jiro", "vess"], radio_record: ["tomas", "jiro", "vess"], act2_tether_lie: ["tomas", "jiro"],
    warmth_laughter: ["tomas", "jiro", "vess"], jiro_gap: ["tomas", "jiro", "vess"], vess_bunk: ["tomas", "jiro", "vess"], book_slate: ["tomas", "jiro", "vess"], competence_watch: [] };
  const ids = Object.keys(TOLD_AGAIN);
  const read = (id, telling, set) => {
    resetRunState(); for (const who of ABOARD[id] || []) state.recovered[who] = true;
    if (id !== "wake") kill("rourke", "test");
    state.flags.course_marks = "tender-relay-lighter-barge"; state.flags.list_told = "hers"; // SUN-SELA-ARC-01: only a save from before it hears at sun_payoff what the circles are
    set && set(); state.flags.telling = telling === "third" ? "b" : telling; if (telling === "third") state.flags.round = "3";
    const s = scenes[id]; return typeof s.text === "function" ? s.text() : s.text;
  };
  const thirds = Object.keys(TOLD_THIRD);
  const r = { ids, thirds: {}, plain: {}, dead: [], orders: [], runs: [], lamp: [], kept: null, back: null };
  for (const id of ids) {
    r.plain[id] = [read(id, "a"), read(id, "b")];
    const has = thirds.includes(id); if (has) r.thirds[id] = read(id, "third");
    for (const who of WHO) {
      if (["tomas", "jiro", "vess"].includes(who) && !(ABOARD[id] || []).includes(who)) continue;
      const [a, b] = ["a", "b"].map(t => read(id, t, () => kill(who, "test")));
      r.dead.push([id, who, a, b]); if (has) r.dead.push([id, who, a, read(id, "third", () => kill(who, "test"))]);
    }
    // One order at a time: does it change the words?
    for (const [flag, values] of Object.entries({ rourke: ["stayed", "stopped", "tried"], elias_power: ["high", "limited"], lena_authority: [true, false], vault_priority: ["living", "future"],
      leadership: ["together", "hard", "watch"], priority: ["ration"], hydro: ["full", "minimal", "rebuild"], power: ["cut", "burn", "risk"], coolant: ["loop", "medical", "split"], stores: ["seize", "ignore", "vote"],
      planet: ["committed", "deferred"], crisis: ["cut", "self"], signal: ["chase", "ignore", "study"], vault_sacrifice: ["living", "future", "split"], embryo_ceiling: ["lowered"], margin_spent_extra: [true],
      tether_rushed: [true], water_vented: [true], trays_dead: [true], ship_memory: ["proper_seal", "open_wound", "jury_rig"], ring: ["fault", "named", "carried"], tether_hand_elias: [true], tether_hand_mira: [true], tether_hand_sela: [true],
      burn_unverified: [true], lena_regen: [true], tug_tree: ["bay"], dawn_end: ["hand", "stripped", "relieved"], dawn_door: ["left", "measured", "carried", "waited"], position_certain: [true],
      sela_attention: ["ignored", "present"], cascade_truth: ["open", "sealed"], changeorders: ["logged", "buried"], manifest: ["read", "declined"], manifest_exposed: [true], manifest_lie: [true], cards_night: [true], drift: ["held"], file: ["held", "lost"],
      vess_bunk: ["granted"], book_pin: [true] })) {
      for (const v of values) {
        const [a, b] = ["a", "b"].map(t => read(id, t, () => { state.flags[flag] = v; }) !== read(id, t));
        if (a !== b) r.orders.push([id, flag + "=" + v, a, b]);
        if (has && a !== (read(id, "third", () => { state.flags[flag] = v; }) !== read(id, "third"))) r.orders.push([id, flag + "=" + v + ", third telling", a, !a]);
      }
    }
  }
  // The lamp in medbay is a different scene when Lena has kept company with the Commander.
  for (const [how, set] of [["shared", () => { state.romance.lena = true; }], ["held", () => mark("lena", "held_only")], ["asked first", () => mark("lena", "declined")]])
    r.lamp.push([how, ...["a", "b"].map(t => read("lamp_on", t, set)), read("lamp_on", "third", set)]);
  // The last off-shift, with everybody asking for the hour, and with nobody.
  const real = [eligLena, eligElias, eligMira, eligTomas, eligAmara, eligJiro, eligSela, eligVess];
  const asking = yes => { eligLena = eligElias = eligMira = eligTomas = eligAmara = eligJiro = eligSela = eligVess = () => yes; };
  asking(true); r.hour = [false, true].map(dead => ["a", "b", "third"].map(t => read("offshift_open", t, () => { state.flags.trays_dead = dead; })));
  [eligLena, eligElias, eligMira, eligTomas, eligAmara, eligJiro, eligSela, eligVess] = real;
  resetRunState(); localStorage.clear();
  for (let i = 0; i < 4; i++) { beginFreshCampaign({ persist: true }); r.runs.push(state.flags.telling); }
  const raw = JSON.parse(JSON.stringify(snapshotState())); resetRunState(); r.kept = importSaveText(JSON.stringify(raw)) && resumeGame() && state.flags.telling;
  resetRunState(); localStorage.clear(); state.flags.priority = "ration"; beginFreshCampaign({}); r.old = state.flags.telling;
  // Coming back from the breaker closet, neither telling describes the two jobs again.
  read("final_choice", "b"); const order = holdOrder(); r.figures = landfallSaid(order.cost, order.need) + " " + beforeLastOrderLine(); // worked out from the run, and said by the same people in both
  r.back = ["a", "b"].map(t => read("arc_fork", t, () => { state.flags.secret_how = "left"; }));
  return r;
})())`));

assert.equal(out.ids.length, 75);
assert.deepEqual(out.runs, ["b", "a", "b", "a"], "a first run is told the plainer way (SUN-NEW-PLAYER-01), and then they alternate");
assert.equal(out.kept, "a", "a save keeps its telling");
assert.equal(out.old, "b", "a run from before this change was told the first way");
assert.ok(out.back[0] === out.back[1] && out.back[0].length < 200, "arc_fork is short on the way back");

const sentences = t => t.split(/(?<=[.!?"”])\s+|\n+/).map(s => s.trim()).filter(s => s.split(" ").length > 3);
for (const [id, [a, b]] of Object.entries(out.plain)) {
  assert.notEqual(a, b, `${id}: one telling`);
  const first = new Set(sentences(id === "final_choice" ? sentences(out.figures).reduce((text, said) => text.replace(said, ""), a) : a));
  assert.deepEqual(sentences(b).filter(s => first.has(s) && s !== "Then the alarm sounds."), [], `${id}: the two tellings share a sentence`);
  assert.ok(!/undefined|null|\[object|NaN/.test(b), `${id}: ${b}`);
}

assert.deepEqual(Object.keys(out.thirds).sort(), [
  "act2_tether_dock", "act2_tether_manifest", "act2_tether_sighting", "act3_crisis_declare", "act3_lethal_elias_order", "act3_lethal_lena_clock",
  "act3_lethal_mira_board", "act3_reckoning_briefing", "act3_reckoning_cut", "act3_reckoning_heading", "act3_reckoning_pattern", "act3_vault_face",
  "aftermath", "course_men", "course_open", "crew_walk", "crisis", "faction_split", "final_choice", "intro_elias", "intro_lena", "lamp_on",
  "lead_prompt", "names_up", "offshift_open", "past_leak", "seal_or_food", "status", "sun_payoff", "time_pass", "tomas_break", "transmission",
  "vault_reveal", "vault_sacrifice", "vault_voice", "vess_boarding", "vess_offer", "vess_signal", "wake"
]);
for (const [id, third] of Object.entries(out.thirds)) {
  const figures = id === "final_choice" ? sentences(out.figures) : [];
  const others = new Set(out.plain[id].flatMap(sentences).filter(s => !figures.some(said => s.includes(said) || said.includes(s))));
  assert.deepEqual(sentences(third).filter(s => others.has(s) && s !== "Then the alarm sounds."), [], `${id}: the third telling shares a sentence`);
  assert.ok(!/undefined|null|\[object|NaN/.test(third), `${id}: ${third}`);
  out.plain[id].push(third); // the figures below
}

for (const [how, a, b, c] of out.lamp) {
  const first = new Set(sentences(a));
  assert.deepEqual(sentences(b).filter(s => first.has(s)), [], `lamp_on, ${how}: the two tellings share a sentence`);
  assert.deepEqual(sentences(c).filter(s => [a, b].flatMap(sentences).includes(s)), [], `lamp_on, ${how}: the third telling shares a sentence`);
  assert.ok(c !== out.plain.lamp_on[2] && a !== out.plain.lamp_on[0] && b !== out.plain.lamp_on[1], `lamp_on, ${how}: not answered in both tellings`);
}

for (const [a, b, c] of out.hour) {
  const first = new Set(sentences(a));
  assert.deepEqual(sentences(c).filter(s => [a, b].flatMap(sentences).includes(s)), [], "offshift_open: the third telling shares a sentence");
  assert.deepEqual(sentences(b).filter(s => first.has(s)), [], "offshift_open: the two tellings share a sentence");
  // Each button answers something that was said: the channel, the knocks, the junction, the food, the light, the chair, yellow and the item.
  for (const t of [a, b, c]) for (const re of [/medbay channel/i, /knock/i, /junction seventeen/i, /nine minutes/i, /grow deck/i, /light|lamp/i, /sitting|chair/i, /at yellow/i, /one item/i]) assert.match(t, re);
}
assert.notEqual(out.hour[0][1], out.hour[1][1], "the dead trays are in the second telling too");

const NAME = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const [id, who, a, b] of out.dead) {
  const name = new RegExp(`\\b${NAME[who]}\\b`), speaks = new RegExp(`says ${NAME[who]}\\b|\\b${NAME[who]} (says|has|is|takes|doesn't|hasn't|stands)\\b|(?:^|\\n)${NAME[who]}: `);
  // Vess is who the hatch opens on; vault_reveal and past_leak only open on a living Mira and Elias.
  if ((id === "vess_boarding" && who === "vess") || (["past_leak", "intro_elias"].includes(id) && who === "elias") || (id === "act3_reckoning_briefing" && who === "jiro") ||
    (["act2_tether_manifest", "act2_tether_dock"].includes(id) && who === "tomas") || (id === "act3_reckoning_cut" && who === "jiro") ||
    (id === "vess_offer" && who === "vess") || (id === "names_up" && ["sela", "vess"].includes(who)) || (id === "lamp_on" && ["lena", "elias"].includes(who)) ||
    (["intro_lena", "lena_last_hour"].includes(id) && who === "lena") || (id === "records_changeorders" && who === "mira") || (["bond_elias", "aftermath_seal"].includes(id) && who === "elias") ||
    (["offshift_vess", "radio_desk", "radio_record"].includes(id) && who === "vess") || (id === "book_slate" && who === "jiro") ||
    (["prom_make_tomas", "tomas_break", "warmth_meal", "cards_table", "bond_tomas", "quiet_tomas"].includes(id) && who === "tomas")) continue; // neither is reached without them
  if (name.test(b) && !name.test(a)) assert.fail(`${id}: ${who} is dead, and only the second telling names them`);
  assert.ok(!speaks.test(b), `${id}: ${who} is dead and is still in it`);
}
// SUN-TWO-ALARMS-01: with Dawnbreak's wire aboard, the first telling goes back to asking as it did; both tellings then have the wire as an answer.
const wire = ([id, order]) => id === "act3_lethal_elias_order" && order.startsWith("dawn_end=stripped");
assert.deepEqual(out.orders.filter(([, , first]) => first).filter(o => !wire(o)), [], "an order is answered in the first telling and not in the second");

const FIGURES = {
  status: [/sixty-two/, /five/i], seal_or_food: [/ten days/, /months/], act2_tether_sighting: [/four kilometers/i, /nine hours/i, /eleven hundred liters/i],
  act2_tether_manifest: [/a third/i, /Hokkaidō/], lamp_on: [/two in the morning|very late/i], act2_tether_dock: [/eight minutes/, /count the trays/i],
  act3_reckoning_cut: [/six hours/i, /nineteen days/, /every four hours/], act3_vault_face: [/E-6103/, /Cahya/i, /one hundred forty thousand and six/i], act3_lethal_lena_clock: [/ten/, /sterile packs/],
  act3_reckoning_pattern: [/nineteen days/i, /every six hours/i, /four/i], act3_reckoning_heading: [/forty minutes/i], act3_reckoning_briefing: [/one hundred (and )?eighty-one|day 181/i, /one hundred (and )?eighty-four|day 184/i, /forty kilometers/i],
  act3_lethal_elias_order: [/six minutes/i], act3_lethal_mira_board: [/twelve minutes/i], vess_signal: [/eleven months/i], vess_boarding: [/twenty-two/i],
  intro_lena: [/CO₂/, /surgical kit/i], arc_future_3: [/two days/i, /key/], aftermath_seal: [/ninety/i, /four/i], bond_elias: [/Rourke/, /bulb/], prom_make_tomas: [/a third/i, /tin/],
  arc_future_2: [/\d+%/, /conservation/i], offshift_vess: [/forty-one cycles/, /six times/, /six years/], vess_bunk: [/berth fourteen/i, /blanket/], jiro_gap: [/fourteen/, /nineteen/, /every four hours/], book_slate: [/four in ten/i], arc_living_1: [/nine seconds/],
  records_changeorders: [/4417/, /4491/, /empty/], pair_fix_track: [/eleven months/i, /forty kilometers/i], radio_desk: [/two/, /six years/i], outside_lock: [/nine plates/i, /two suits/i], act2_tether_lie: [/two days/i, /breach loss/i],
  warmth_music: [/two hundred (and )?fourteen/], competence_watch: [/nine hours/, /(eleven seedlings|four hundred|auxiliary grid|cold rack)/], cards_table: [/three hands|do three/i, /fold/]
};
// SUN-SIX-SCENES-OUT-01: the pinned page is there only when somebody can be bet on, and both tellings show it then.
for (const [who, there] of [["lena", true], ["", false]]) for (const telling of ["a", "b"]) assert.equal(/pin/.test(rt.evaluate(`(() => { resetRunState(); state.recovered.jiro = true; if ("${who}") state.romance.${who || "lena"} = true; state.flags.telling = "${telling}"; return scenes.book_slate.text(); })()`)), there, `the pinned page, telling ${telling}`);
for (const [id, list] of Object.entries(FIGURES)) for (const re of list) for (const t of out.plain[id]) assert.match(t, re, id);
console.log(`PASS sun-playerflow-second-telling: ${out.ids.length} scenes with two tellings, never the same one twice running; ${out.dead.length} deaths and every order read in both`);
