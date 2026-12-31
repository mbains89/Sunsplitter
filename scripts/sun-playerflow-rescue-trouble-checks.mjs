// SUN-RESCUE-TROUBLE-01 (L-067): one thing goes wrong on the way to Tomas and one on the way to Jiro, drawn per run.
// SUN-VESS-ARRIVAL-01: and one at the hatch before Vess opens it.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each trouble stands once in front of its rescue, every answer leads to that rescue, pays what it says, survives
//      Continue and imports, and the man still comes aboard;
//   2. nobody dead or not aboard is named, except the man being fetched, and only a living rider speaks from the line;
//   3. every screen has a free way on, with nothing left in the stores;
//   4. no draw, a man already aboard or a man already dead means no trouble;
//   5. two runs in a row never draw the same trouble, and all of them are drawn;
//   6. every answer has its line in the ending, which goes when the man it is about has died.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate("drawBigOrders = () => {}"); // SUN-BIG-ORDERS-01: a run drawn before it, which an older save still is. The shorter run has a check of its own (big-orders).
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], METERS = ["supplies", "cohesion", "integrity", "embryos"], ALL = ["elias", "mira", "lena", "amara", "sela", "tomas", "jiro", "vess"];
  let answers = 0, screens = 0;
  const FROM = { annex: "act2_tether_vent", blister: "act3_reckoning_burn_stale", collar: "vess_signal" };
  const start = (place, key, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test");
    for (const w of o.late || []) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 50, supplies: 30, cohesion: 40, embryos: 60 }, o.stats); state.scene = FROM[place];
    if (o.rider) state.flags["tether_hand_" + o.rider] = true; if (key) state.flags[place + "_trouble"] = key; };
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n");
  const show = id => { document.getElementById("choices").children = []; showScene(id); };
  const casts = [{ rider: "elias" }, { rider: "mira" }, { rider: "sela" }, { late: ["tomas"] }, { late: ["jiro"], rider: "sela" }, { late: ["tomas"], dead: ["tomas", "lena"], rider: "elias" },
    { dead: ["mira", "amara"], rider: "elias" }, { dead: ["elias", "sela", "lena"], rider: "mira" }, { dead: ["elias", "mira", "sela", "lena", "amara"], stats: { supplies: 0, integrity: 0, cohesion: 0, embryos: 0 } }];
  for (const [place, { who, before, draws }] of Object.entries(RESCUE_TROUBLES)) for (const [key, ends] of Object.entries(draws)) for (const o of casts) {
    if ((o.late || []).includes(who)) continue;
    const at = "trouble_" + key, aboard = ALL.filter(w => !(o.dead || []).includes(w) && (!["tomas", "jiro", "vess"].includes(w) || (o.late || []).includes(w)));
    for (let n = 0; n < ends.length; n++) {
      start(place, key, o); show(before); screens++;
      if (state.scene !== at) { errors.push(before + " did not meet " + at); break; }
      if (/undefined|\\[object|null|—/.test(text())) errors.push("text at " + at);
      for (const w of ALL) if (w !== who && !aboard.includes(w) && text().includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + at);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + at);
      const c = scenes[at].choices[n];
      if (c.flag[place + "_end"] !== ends[n]) errors.push(at + " answer " + n + " is not in RESCUE_TROUBLES");
      for (const line of c.reply) for (const w of ALL) if (w !== who && String(line).includes(crew[w].first)) errors.push(w + " is named in an open reply on " + at);
      const was = METERS.map(k => state[k]); if (Object.entries(c.effects || {}).some(([k, v]) => state[k] + v < 0)) continue;
      persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY), seen = text(); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
      if (!resumeGame() || state.scene !== at || text() !== seen) errors.push("Continue changed " + at);
      document.getElementById("choices").children = []; makeChoice(c); answers++;
      if (state.scene !== before) errors.push(at + " leads to " + state.scene);
      if (!isRecovered(who) || !isAlive(who)) errors.push(who + " did not come aboard after " + at);
      METERS.forEach((k, i) => { if (state[k] !== Math.max(0, Math.min(100, was[i] + ((c.effects || {})[k] || 0)))) errors.push(at + " paid " + k + " wrong for " + ends[n]); });
      if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(at + " does not import");
      show(before); if (state.scene !== before) errors.push(at + " came twice");
    }
  }
  for (const [place, { who, before, draws }] of Object.entries(RESCUE_TROUBLES)) {
    const key = Object.keys(draws)[0];
    start(place, null); show(before); if (state.scene !== before) errors.push("trouble with no draw at " + before);
    start(place, key, { late: [who] }); show(before); if (state.scene !== before) errors.push("trouble for a man aboard at " + before);
    start(place, key, { dead: [who] }); show(before); if (state.scene === "trouble_" + key) errors.push("trouble for a dead man at " + before);
  }
  const drawn = {}; let was = null; localStorage.clear(); resetRunState();
  for (let i = 0; i < 40; i++) {
    if (i % 3 === 2) state.flags = {}; // only the saved run is left to ask
    beginFreshCampaign({ persist: true, slot: 1 });
    const now = Object.keys(RESCUE_TROUBLES).map(place => state.flags[place + "_trouble"]);
    if (was && now.some((key, n) => key === was[n])) errors.push("run " + i + " repeats a trouble: " + was + " then " + now);
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a new run does not import");
    for (const key of now) drawn[key] = 1; was = now;
  }
  const lines = [];
  for (const [place, { who, draws }] of Object.entries(RESCUE_TROUBLES)) for (const [key, ends] of Object.entries(draws)) for (const end of ends) {
    start(place, key, { late: [who] }); state.flags[place + "_end"] = end; const line = troubleEndingLine();
    if (!line || !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(line)) errors.push("no ending line for " + key + " " + end); lines.push(line);
    kill(who, "test"); if (troubleEndingLine()) errors.push("an ending line about the dead: " + key + " " + end);
  }
  start("annex", null); if (troubleEndingLine() || troubleLateLine()) errors.push("something remembered in a run that had none");
  return { errors: [...new Set(errors)].slice(0, 15), answers, screens, drawn: Object.keys(drawn).length, lines: new Set(lines).size };
})())`, 60_000));
assert.deepEqual(out.errors, []);
assert.equal(out.drawn, 9, "forty runs draw every trouble");
assert.equal(out.lines, 27, "twenty-seven answers, twenty-seven lines");
assert.ok(out.answers > 100, `${out.answers} answers played`);
console.log(`PASS sun-playerflow-rescue-trouble (${out.answers} answers, 9 troubles, 40 draws)`);
