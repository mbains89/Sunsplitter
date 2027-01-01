#!/usr/bin/env node
// Free time where two features meet. Drives the real scripts.
// - Nobody is asked to race up a ladder with an arm in a sling, or to arm wrestle with bandaged hands, after the late crisis.
// - Nor is somebody hurt like that asked to go outside and weld.
// - Tomas doesn't say good night "out of habit" to somebody who had died before he came aboard.
// - "An evening mends it" is said only while one of those who have cooled can be visited.
// - The corridor doesn't say the same line on two returns running when what came between was a visit to somebody.
// - What became of your first order is said once over the signal, not again when you come back to it.
// - Whoever has two stories of their own tells them in turn, however long ago the last one was.
// - The heading over Tomas's death is about the alarm that he died in.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./check-helpers.mjs";
const runtime = loadGame(ROOT);

const errors = JSON.parse(runtime.evaluate(`JSON.stringify((() => {
  const errors = [], is = (at, ok) => { if (!ok) errors.push(at); };
  const start = (flags = {}, scene = "spine_late") => { cancelCinematic(); localStorage.clear(); beginFreshCampaign({ persist: false }); cancelCinematic(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { vault_sacrifice: "living", spine_late: "open", evening_from: 0, evening_at: 0 }, flags); state.scene = scene; };
  const offered = () => hangoutDoors(true).map(c => c.next);

  const ARMS = ["wrestle_elias", "ball_tomas", "race_sela", "trolley_lena"], HANDS = ["cards_jiro", "noodles_jiro", "kettle_mira", "drop_mira", "darts_lena", "tins_vess"];
  // Hurt at their posts, or in the hour that hurt.
  const all = () => { const out = new Set(); for (const visits of ["", Object.keys(HANGOUTS).filter((id, i) => HANGOUTS[id].friend && !(i % 2)).join("-"), Object.keys(HANGOUTS).filter((id, i) => HANGOUTS[id].friend && i % 2).join("-")]) { state.flags.visits = visits; offered().forEach(id => out.add(id)); } return out; };
  state.crisisPath = null; start(); state.crisisPath = "breath"; const well = all();
  for (const id of [...ARMS, ...HANDS, "run_vess"]) is("there when they're well: " + id, well.has(id));
  for (const [post, who, id] of [["wheel", "sela", "race_sela"], ["wheel", "lena", "trolley_lena"], ["door", "elias", "wrestle_elias"], ["door", "tomas", "ball_tomas"]]) {
    start({ posts_end: "hurt", ["post_" + post]: who }); state.crisisPath = "breath"; const now = all(); is("hurt: " + id, !now.has(id) && [...now].some(key => HANGOUTS[key].who === who));
  }
  for (const who of ["jiro", "mira", "vess", "lena"]) { start({ press: "sent", press_who: who, home_end: "held" }); state.crisisPath = "custody"; const now = all(); is("bandaged hands: " + who, ![...HANDS].some(id => HANGOUTS[id].who === who && now.has(id))); }
  start({ press: "self", press_who: "mira", home_end: "held" }); state.crisisPath = "custody"; is("your own hands", !ARMS.some(id => all().has(id)));

  // Outside, on a line.
  const asked = () => scenes.outside_lock.choices.map(c => c.alive), mend = () => eveningOffers().some(c => c.next === "outside_lock");
  for (const [post, who] of [["wheel", "sela"], ["wheel", "lena"], ["door", "elias"], ["door", "tomas"]]) {
    start(); state.crisisPath = "breath"; is("outside when they're well: " + who, asked().includes(who));
    start({ posts_end: "hurt", ["post_" + post]: who }); state.crisisPath = "breath"; is("outside, hurt: " + who, !asked().includes(who) && asked().includes("mira"));
    state.integrity = 40; is("the work order: " + who, mend()); for (const other of LIVING_CREW_KEYS) if (other !== who) kill(other, "test"); is("nobody to ask: " + who, !mend());
  }
  start({ press: "sent", press_who: "vess", home_end: "held" }); state.crisisPath = "custody"; is("outside with bandaged hands", !asked().includes("vess") && asked().includes("sela"));

  // The corridor, twice.
  state.crisisPath = null; start({ evenings: 1, week_at: 0, warmth_music: true }, "act3_spine_next"); delete state.flags.spine_late; state.crisisPath = null;
  const line = () => scenes.act3_spine_next.text().split("\\n\\n")[0], first = line(); is("the line about the light", first.includes("vault"));
  for (const flags of [{ hangouts: "drink_tomas" }, { want_jiro: "asked" }]) { const was = { ...state.flags }; Object.assign(state.flags, flags); is("another line after " + Object.keys(flags), line() !== first); const second = line(); state.flags.want_elias = "asked"; is("and another", line() !== second); state.flags = was; }

  // Tomas and whoever died before he came.
  const says = (dead, missed) => { start({ tomas_missed: missed }); state.crisisPath = "breath"; for (const who of dead) kill(who, "test"); hangSay("tomas"); return hangNow("tomas"); };
  is("somebody he knew", says(["sela"], "").includes("good night to Sela")); is("somebody he never met", !says(["amara", "sela"], "amara_sela").includes("good night"));

  // Somebody has cooled, and has nothing for you any more.
  for (const week_here of ["mira", "sela"]) { start({ evenings: 6, week_at: 6, week_new: "mira-tomas", week_cold: "mira-tomas", week_here }); const said = weekLineHtml(); is("an evening mends it: " + week_here, said.includes("has cooled") && said.includes("An evening mends it") === (week_here === "mira")); }

  // The signal, before and after Elias and his file.
  for (const key of ["noon", "days"]) for (const heard of [false, true]) { start({ round: "2", others: key }); state.past_known_by = heard ? { elias: true } : {}; const said = String(scenes.transmission.text); is("the order from the start, " + key + (heard ? ", back again" : ", first time"), laterRound() && /nobody has asked you anything for days|in charge for a week/.test(said) === !heard); }

  // Sixty runs, one after another: everybody tells all of their own stories, and never the same quiet one twice running.
  cancelCinematic(); localStorage.clear(); resetRunState(); const had = {}, again = new Set(), before = Math.random; Math.random = seededRandom(3);
  for (let run = 0; run < 60; run++) {
    beginFreshCampaign({ persist: false }); cancelCinematic();
    for (const key of flagList("own")) { const who = ownWho(key); if (key !== OWN_ALARMS[who]) { if (OWN_STORIES[who].filter(other => other !== OWN_ALARMS[who]).length > 1 && had[who] === key) again.add(who); had[who] = key; } had["told " + key] = true; state.flags[ownFlag(key)] = "told"; }
  }
  Math.random = before;
  is("never told in sixty runs: " + Object.values(OWN_STORIES).flat().filter(key => !had["told " + key]), Object.values(OWN_STORIES).flat().every(key => had["told " + key])); is("the same one twice running: " + [...again], !again.size);

  // Tomas dies for the garden, or for somebody behind the vault door.
  for (const [vault, head] of [["future", "Tomas opened the door"], ["living", "What it cost to save the garden"]]) { start({ vault_sacrifice: vault, tomas: vault }); if (tomasPaysForVault() !== (vault === "future")) errors.push("which alarm: " + vault); scenes.act3_lethal_tomas_end.onEnter(); is("the heading: " + vault, state.dead.includes("tomas") && SCENE_HEADS.act3_lethal_tomas_end.includes(head)); }
  return errors;
})())`, 120_000));
assert.deepEqual(errors, []);
console.log("PASS sun-playerflow-seams-free: what's offered to somebody who's hurt, and the corridor's line after a visit");
