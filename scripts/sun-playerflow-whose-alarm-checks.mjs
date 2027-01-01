// SUN-WHOSE-ALARM-01 (L-109) — the emergencies that are somebody's own mistake (src/scenes-148.js), and what comes of them.
import assert from "node:assert/strict";
import { ROOT } from "./check-helpers.mjs";
import { loadGame } from "./simulate.mjs";

const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const errors = [], WHO = Object.keys(OWN_STORIES), ALARMS = Object.values(OWN_ALARMS), words = text => text.split(/\\s+/).filter(Boolean).length;
  // One alarm in a run at most, and all four within a few runs.
  const drawn = {}; let without = 0, last = []; lastRuns = () => last;
  for (let run = 0; run < 60; run++) {
    Math.random = seededRandom(300 + run * 17); beginFreshCampaign({}); // SUN-OTHER-FOUR-01: with the last run's in mind (alarms_was)
    const keys = state.flags.own.split("-"), alarms = keys.filter(key => ALARMS.includes(key));
    if (alarms.length > 1) errors.push("two alarms in one run: " + keys); if (!alarms.length && !calmRun()) without++; // SUN-FEWER-EMERGENCIES-01: the first run has none on purpose
    for (const key of alarms) drawn[key] = (drawn[key] || 0) + 1;
    last = [{ ...state.flags, ...Object.fromEntries(keys.map(key => [ownFlag(key), "x"])) }];
  }
  const start = (who, others, flags) => { resetRunState(); Object.assign(state.flags, { own: "", priority: "repairs", vault_sacrifice: "living", ...flags });
    for (const w of OWN_LATE) state.recovered[w] = true; state.dead = ["rourke", ...WHO.filter(w => w !== who && !others.includes(w))]; for (const w of state.dead) state.deathCause[w] = "test"; };
  const read = (id, who, others, at) => {
    const scene = scenes[id], text = scene.text, choices = scene.choices;
    if (/undefined|null|NaN|\\u2014/.test(text)) errors.push(at + ": broken text");
    if (words(text) > 80) errors.push(at + ": " + words(text) + " words before the buttons");
    for (const part of text.split("\\n\\n")) if (words(part) > 40) errors.push(at + ": a long paragraph: " + part);
    if (choices.length !== 3) errors.push(at + ": " + choices.length + " buttons");
    for (const c of choices) {
      const reply = c.reply.map(r => r.text || r).join(" ");
      if (words(c.text.split(/[.?!]/)[0]) > 6) errors.push(at + ": a long order: " + c.text);
      if (words(reply) > 40) errors.push(at + ": a long answer (" + words(reply) + "): " + c.text);
      if (c.next !== "lives_back" || !c.flag || c.death) errors.push(at + ": " + c.text + " leads nowhere, or kills");
      for (const other of WHO) if (other !== who && !others.includes(other) && (text + c.text + reply).includes(crew[other].first)) errors.push(at + ": names " + other + ", who is dead");
      if (who === "sela") for (const said of (text + " " + reply).match(/"[^"]*"/g) || []) if (/[a-z]'(s|t|re|ve|ll|d|m)\\b/i.test(said) && !/Mira|you tell/.test(said)) errors.push("Sela shortens a word: " + said);
    }
    return choices;
  };
  const ends = [];
  for (const who of Object.keys(OWN_ALARMS)) for (const others of [WHO.filter(w => w !== who), ["lena"]]) {
    const id = OWN_ALARMS[who], back = id + "_after";
    if (LIVES_SECOND[back] !== who) errors.push(back + " isn't owed before the supper");
    start(who, others);
    for (const c of read(id, who, others, id)) {
      start(who, others, c.flag); if (!crewAhead(who).join(" ").includes("that alarm")) errors.push(id + ": the crew page doesn't say that there's more to come");
      for (const end of read(back, who, others, back + " after " + Object.values(c.flag)[0])) {
        start(who, others, { ...c.flag, ...end.flag }); if (!ownNow(who) || !ownEndingLine() || !ownMood(who)) errors.push(back + " " + Object.values(end.flag)[0] + ": nothing shows of it afterward");
        ends.push({ ...c.flag, ...end.flag, alarm_at: 3 });
      }
    }
  }
  for (const flags of ends) { beginFreshCampaign({}); Object.assign(state.flags, flags); if (!validImportedSnapshot(snapshotState())) errors.push("a save with these isn't taken: " + JSON.stringify(flags)); }
  beginFreshCampaign({}); state.flags.wire = "eaten"; if (validImportedSnapshot(snapshotState())) errors.push("a save with an order that can't be is taken");

  // Jiro's was drawn, he couldn't have it, and Amara's came instead: that was this run's alarm, and there isn't a third person's.
  start("amara", WHO, { own: "locked_in-confession-rounded-unfit", wire: "shut" }); state.promises.jiro = "broken";
  if (ownStories().filter(key => ALARMS.includes(key)).join() !== "wire") errors.push("after a stand-in's alarm the run still has " + ownStories().join("-"));

  // A poor ship: an alarm never comes to one that can't pay for at least two of its answers, prices and all, and it does come to one that can.
  const poor = { barred: 0, came: 0 };
  for (const who of Object.keys(OWN_ALARMS)) for (const integrity of [10, 11, 12, 13, 15, 40]) for (const supplies of [0, 2, 3, 4, 6, 40]) for (const cohesion of [0, 2, 3, 40]) for (const embryos of [20, 80]) {
    const id = OWN_ALARMS[who]; start(who, WHO, { own: id }); Object.assign(state, { integrity, supplies, cohesion, embryos, scene: "crew_walk" });
    const open = scenes[id].choices.filter(choiceIsOpen).length, due = alarmDue(who, "act3_vault_face") || alarmDue(who, "act3_reckoning_pattern"); if (due) poor.came++; else poor.barred++;
    if (due !== open >= 2) errors.push(id + " with hull " + integrity + ", supplies " + supplies + ", cohesion " + cohesion + ", embryos " + embryos + ": " + open + " answers open, and it " + (due ? "comes" : "doesn't come"));
  }
  // Whole runs: what was drawn as an own story (the one that's a late call is in sun-playerflow-other-four) comes at most once, never next to one of the three late alarms, and is always finished before the supper.
  const tally = { runs: 0, came: 0, finished: 0 }, value = v => typeof v === "function" ? v() : v, LATE = ["tomas_break", "act3_lethal_elias_order", "act3_lethal_mira_board"];
  lastRuns = () => [];
  calmRun = () => false; // SUN-FEWER-EMERGENCIES-01: each of these is somebody's first, which has none of theirs; played as a later one
  for (let run = 0; run < 40; run++) { Math.random = seededRandom(5000 + run * 71); beginFreshCampaign({}); const seq = [];
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { seq.push(state.scene); let open = value(scenes[state.scene].choices).filter(choiceIsOpen); if (!open.length) break;
      const stay = open.filter(c => c.text !== SPINE_LEAVE); if (stay.length) open = stay; makeChoice(open[Math.floor(Math.random() * open.length)]); }
    const at = seq.map((id, i) => ALARMS.includes(id) && !calledAlarm(id) ? i : -1).filter(i => i >= 0); tally.runs++;
    if (at.length > 1) errors.push("run " + run + ": two of them came");
    for (const i of at) { tally.came++; const who = Object.keys(OWN_ALARMS).find(w => OWN_ALARMS[w] === seq[i]); if (seq.includes(seq[i] + "_after")) tally.finished++; else if (isAlive(who) && seq.includes("faction_split")) errors.push("run " + run + ": " + seq[i] + " has no second half");
      if ([seq[i - 1], seq[i + 1]].some(id => LATE.includes(id))) errors.push("run " + run + ": " + seq[i] + " stands next to a late alarm"); } }
  return { errors, drawn, without, tally, poor };
})())`, 100_000));

assert.deepEqual(out.errors, []);
assert.ok(out.poor.barred > 0 && out.poor.came > out.poor.barred, JSON.stringify(out.poor));
assert.equal(Object.keys(out.drawn).length, 4, "all four are drawn");
assert.equal(out.without, 0, `${out.without} runs of 60 were drawn without one`);
assert.ok(out.tally.came >= 20, `only ${out.tally.came} of ${out.tally.runs} runs had one`);
console.log(`sun-playerflow-whose-alarm: drawn ${JSON.stringify(out.drawn)}, none in ${out.without} of 60; ${out.tally.came} of ${out.tally.runs} whole runs had one, ${out.tally.finished} were finished.`);
