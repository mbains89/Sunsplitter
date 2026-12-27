// SUN-ONE-EVENING-01 — four design changes that Manraj approved on 2026-12-25.
//   A. one private hour each evening: in played runs nobody opens a second person's door in the same evening, a player who
//      asks can still have been with all four, and the corridor's evenings end (each uses up a door or turns the lamp off);
//   B. a run saved before this keeps its old night, with time for everybody;
//   C. on a first run the corridor shows four doors at most and goes quiet after seven hours, ten with the second stop;
//      from the second run it shows more of them, and has the same limit, evenings included (SUN-WARM-MIDDLE-01);
//   D. on a first run Begin asks nothing, the Commander form comes between Lena and Elias, a reload in the middle of it
//      comes back to it, and Escape signs what is on it. From the second run the form comes first, as before.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let rt = loadGame(ROOT);
const vm = body => JSON.parse(rt.evaluate(`JSON.stringify((() => { const board = document.getElementById("choices"); ${body} })())`, 60_000));

// A and C, in whole runs. The player goes to every lit door, says yes, and otherwise picks at random.
const runs = [];
for (let seed = 1; seed <= 60; seed++) {
  runs.push(vm(`
    let v = ${seed} * 7919;
    Math.random = () => { v = (v * 48271) % 2147483647; return v / 2147483647; };
    localStorage.clear(); document.getElementById("ending-title").textContent = "";
    beginFreshCampaign({ persist: true }); showScreen("game");
    const first = ${seed % 2 === 0}; if (first) state.flags.first = "signed";
    board.children = []; showScene("wake");
    const evenings = [], hub = []; let tonight = null, nights = 0, steps = 0, stuck = "";
    for (; steps < 500 && document.getElementById("ending-title").textContent === ""; steps++) {
      const arcs = doors => doors.filter(c => /^(date_|close_|quarrel_|mend_|share_|the_bunks)/.test(c.next)).length; // whoever you are with has hours of her own (SUN-FIRST-DATES-01)
      const scene = scenes[state.scene], list = orderedChoices(state.scene, typeof scene.choices === "function" ? scene.choices() : scene.choices); // as on the screen (SUN-BUTTON-ORDER-01)
      const buttons = gameplayChoiceButtons();
      if (!buttons.some(b => !b.disabled)) { stuck = state.scene; break; }
      if (state.scene === "act3_spine_next") hub.push({ doors: list.length - 1, arcs: arcs(list), hours: act3SpineHours(), lit: list.some(c => c.tag === "private"), late: false });
      if (state.scene === "spine_late") hub.push({ arcs: arcs(list), doors: list.filter(c => !["baths_evening", "cinema_evening"].includes(c.next)).length - 1, /* a room that was opened stays open (SUN-LATE-ALARMS-01) */ hours: act3SpineHours(), lit: list.some(c => c.tag === "private"), late: true });
      if (state.scene === "intimacy_window" && !tonight) evenings.push(tonight = []);
      if ((state.flags.evening || 0) > nights) { nights = state.flags.evening; if (state.scene !== "intimacy_window") evenings.push(tonight = []); } // one lamp on: the corridor's button is the door (SUN-WARM-MIDDLE-01)
      if (["debt_notice", "act3_spine_next", "spine_late"].includes(state.scene)) tonight = null;
      const door = way => list.findIndex((c, i) => way.test(c.next) && buttons[i] && !buttons[i].disabled);
      let at = /^(act3_spine_next|spine_late)$/.test(state.scene) ? list.findIndex((c, i) => c.tag === "private" && buttons[i] && !buttons[i].disabled) : -1;
      if (at < 0) at = [/^(bond_(mira|amara|sela|lena)|romance_)/, /^(intimacy_window|pursuit_(mira|amara|sela|lena))$/].map(door).find(i => i >= 0) ?? -1;
      const stay = /^(act3_spine_next|spine_late)$/.test(state.scene) && buttons.length > 1 ? 1 : 0; // the way out is last
      if (at < 0) { do at = Math.floor(Math.random() * (buttons.length - stay)); while (buttons[at].disabled); }
      const before = privateHours();
      board.children = []; buttons[at].onclick();
      if (tonight && privateHours() > before) tonight.push(state.flags.evening_with);
    }
    return { first, evenings, hub, steps, stuck, partners: Object.keys(state.romance).filter(k => state.romance[k]) };`));
}
assert.deepEqual(runs.filter(r => r.stuck || r.steps >= 500).map(r => r.stuck), [], "a run stops or never ends");
assert.deepEqual(runs.flatMap(r => r.evenings).filter(e => new Set(e).size > 1), [], "two people's doors in one evening");
assert.ok(runs.some(r => ["mira", "amara", "sela", "lena"].every(who => r.partners.includes(who))), "no run reached all four: an hour has been lost, not moved");
assert.ok(runs.some(r => r.evenings.length >= 4), "no run had four evenings");
const firsts = runs.filter(r => r.first).flatMap(r => r.hub), laters = runs.filter(r => !r.first).flatMap(r => r.hub);
assert.ok(firsts.filter(h => !h.late).every(h => h.doors <= 4), "a first run is shown more than four doors at once");
assert.ok(firsts.every(h => h.hours < (h.late ? 10 : 7) || h.doors - h.arcs <= (h.lit ? 1 : 0) + (h.late ? 1 : 0)), "a first run's corridor does not go quiet");
assert.ok(laters.some(h => h.doors > 4), "a later run is shown no more doors than a first one");

// A, by hand: who is asked for, and who is not.
const hand = vm(`
  persistSave = () => true;
  const at = f => { resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true }); Object.assign(state.flags, { hydro: "full", vault_sacrifice: "split", ship_memory: "proper_seal", telling: "b" }, f); };
  const next = id => { board.children = []; showScene(id); return (typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices).map(c => c.next); };
  const lamp = () => act3SpineOffers().filter(c => c.next === "intimacy_window").length, r = {};
  at({ evening_from: 0 }); state.recovered = {}; r.first = next("intimacy_window");
  at({ evening_from: 0 }); state.romance.mira = true; r.spent = (showScene("intimacy_window"), state.scene);
  at({ evening_from: 0, evening_with: "mira" }); state.romance.mira = state.romance.lena = true; r.after = next("pursuit_window");
  at({ evening_from: 0, evening: 1, evening_at: 0 }); state.romance.mira = true; r.tooSoon = lamp();
  state.flags.warmth_meal = true; r.later = lamp();
  state.flags.evening_off = true; r.off = lamp();
  at({ evening_from: 0 }); state.flags.trays_dead = true; r.dirt = /nothing to see but dirt/.test(scenes.bond_amara.text); state.romance.amara = true; r.deadTrays = eveningAgain("amara");
  at({ evening_from: 0 }); state.romance.lena = true; r.lenaDose = eveningAgain("lena"); state.recovered = {}; r.lenaEarly = eveningAgain("lena");
  at({ evening_from: 0 }); state.dying.mira = "finished the repair"; r.dying = eveningFirst("mira");
  // B. no count: the night as it was.
  at({}); state.romance.mira = true; r.old = next("intimacy_window"); r.oldAfter = next("pursuit_window"); r.oldLamp = lamp();
  // SUN-ONE-EVENING-02: after a no the same evening does not open again, and the next one does.
  at({ evening_from: 0, evening_with: "mira" }); state.marks = Object.assign(state.marks || {}, { mira: "declined" }); r.backWithHour = scenes.intimacy_window.text;
  state.marks.sela = "declined"; state.flags.evening_with = "sela"; r.backAgain = scenes.intimacy_window.text;
  showScene("act3_spine_next"); r.nextEvening = [state.flags.evening_with ?? null, /the rest of the hour/.test(scenes.intimacy_window.text)];
  r.words = [undefined, 1, 2, 3, 4].map(evening => { at({ evening_from: 0, evening }); return scenes.intimacy_window.text; });
  return r;`);
assert.match(hand.backWithHour, /^That took four minutes[^]*doors that would open to you: Amara, Sela, Lena and the hydroponics bay\. You've time for one/);
assert.match(hand.backAgain, /^Not that one, either\.[^]*Amara, Lena and the hydroponics bay/);
assert.deepEqual(hand.nextEvening, [null, false]);
assert.deepEqual(hand.first, ["bond_mira", "bond_amara", "bond_sela", "bond_lena", "debt_notice"]);
assert.equal(hand.spent, "debt_notice", "the window stays open after the hour is spent");
assert.deepEqual(hand.after.filter(n => /pursuit|intimacy/.test(n)), ["pursuit_mira"], "somebody else comes looking in the same evening");
assert.deepEqual([hand.tooSoon, hand.later, hand.off], [0, 1, 0], "the lamp is lit at the wrong time");
assert.deepEqual([hand.dirt, hand.deadTrays, hand.lenaDose, hand.lenaEarly, hand.dying], [true, false, false, true, false]);
assert.deepEqual(hand.old, ["bond_amara", "bond_sela", "bond_lena", "romance_amara_tomas", "debt_notice"], "an older save lost its night");
assert.ok(hand.oldAfter.includes("intimacy_window") && hand.oldLamp === 0);
assert.equal(new Set(hand.words.slice(0, 4)).size, 4, "two evenings open with the same words");
assert.ok(hand.words.every(t => /You've time for one of them/.test(t) && !/undefined|null/.test(t)));

// D, in the page's own functions.
rt = loadGame(ROOT);
const form = vm(`
  const open = () => document.getElementById("commander-create").classList.contains("visible"), r = {};
  const live = () => JSON.parse(localStorage.getItem(saveSlotKeys(1).live));
  const walk = () => { board.children = []; finishCinematic(); for (let i = 0; i < 8 && !commanderSigning && state.scene !== "intro_elias"; i++) { const b = gameplayChoiceButtons().find(x => !x.disabled); board.children = []; b.onclick(); } };
  localStorage.clear(); resetRunState(); showScreen("title");
  document.querySelector = selector => selector.includes("commander-before") ? { value: "bench" } : null;
  r.begin = [startGame(), open(), state.flags.first, state.scene, state.flags.before || ""];
  walk(); r.met = [state.scene, open(), !!state.commanderCallsign, live().scene];
  // A reload: the page forgets that the form is up, and Continue brings it back.
  hideCommanderCreate(); setCommanderSigning(false); commanderSigning = null; showTitleScreen(); board.children = [];
  r.closed = open(); r.resumed = [resumeGame(), state.scene, open()];
  document.getElementById("commander-callsign").value = "Keel";
  board.children = []; r.signed = [confirmCommanderCreate(), open(), state.scene, state.commanderCallsign, state.flags.first, live().commanderCallsign, live().flags.first, gameplayChoiceButtons().length > 0];
  r.valid = validImportedSnapshot(snapshotState());
  // Escape signs too. There is nothing to go back to.
  localStorage.clear(); resetRunState(); showScreen("title"); startGame(); walk();
  r.escape = [cancelCommanderCreate(), open(), state.flags.first, !!state.commanderCallsign];
  // The second run asks first.
  showTitleScreen(); startGame(); confirmNewRun(); r.second = [open(), !!commanderSigning];
  return r;`);
assert.deepEqual(form.begin, [true, false, "unsigned", "wake", ""], "a first run is asked something before the opening");
assert.deepEqual(form.met, ["intro_elias", true, false, "intro_elias"], "the form does not come between Lena and Elias");
assert.equal(form.closed, false);
assert.deepEqual(form.resumed, [true, "intro_elias", true], "a reload loses the form");
assert.deepEqual(form.signed.slice(1), [false, "intro_elias", "Keel", "signed", "Keel", "signed", true]);
assert.ok(form.valid);
assert.deepEqual(form.escape, [true, false, "signed", true]);
assert.deepEqual(form.second, [true, false], "the second run is not asked first");

console.log(`PASS sun-playerflow-one-evening: ${runs.length} runs, ${runs.reduce((n, r) => n + r.evenings.length, 0)} evenings, never two people in one; first runs see 4 doors and a quiet corridor; the form comes after Lena once`);
