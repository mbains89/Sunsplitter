// SUN-DATE-FIRST-01 (Manraj, 2027-01-01: "Date first, then the night"): her date comes first, and the first night on a later evening (src/date-first.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. in whole runs, a player who goes for one of the five has a date before the first night, and the night before the crisis;
//   2. each door of a quiet evening opens on a date, then on the night that it always was, and the night waits for another visit but not for an
//      empty corridor;
//   3. Lena's hand in the blister is only her hand, the blister is where you go back for it, and her own words there aren't said twice;
//   4. Vess asks on a later evening and doesn't talk about her first day as today; Sela and Vess don't ask for a cabin while you're going out with one;
//   5. a second quiet evening stands in front of the map, once, when somebody's night is owed, so that she can come along as your partner;
//   6. a save in which the two of you have begun goes on as it was, and Continue on a date comes back to the same date and the same way out.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const vm = (body, time = 100_000) => JSON.parse(rt.evaluate(`JSON.stringify((() => { const board = document.getElementById("choices"); ${body} })())`, time));
const WHO = ["lena", "mira", "amara", "sela", "vess"];
const NIGHT = { lena: "romance_lena_sex", mira: "romance_mira_1", amara: "romance_amara_1", sela: "romance_sela_1", vess: "vess_transmission" };

// 1.
const seen = { runs: 0, before: 0 };
for (const [at, who] of [...WHO, ...WHO].entries()) {
  const run = vm(`
    Math.random = seededRandom(${at} * 6421 + 97); localStorage.clear(); cancelCinematic(); document.getElementById("ending-title").textContent = "";
    beginFreshCampaign({ persist: false }); cancelCinematic();
    const who = "${who}", hers = new RegExp("^(date|bond|romance)_" + who + "|^vess_(offer|transmission)$"), ids = [];
    for (let i = 0; i < 400 && !document.getElementById("ending-title").textContent && state.crisisPath == null; i++) {
      if (commanderSigning) confirmCommanderCreate();
      ids.push(state.scene);
      const open = [...board.children].filter(b => !b.disabled && b.onclick), score = b => { const c = b.__ssChoice || {}, next = String(typeof c.next === "function" ? "" : c.next || "");
        return Math.random() * 3 + (hers.test(next) && (who === "vess" || !/^vess_/.test(next)) ? 20 : 0) - (/^(date|bond|romance)_|^vess_transmission/.test(next) && !next.includes(who) ? 20 : 0) -
          (c.mark ? 20 : 0) + (/her hand/.test(c.text) ? 9 : 0) - (whoDiesOf(c) || []).length * 15 - (c.next === "left_vess" ? 30 : 0) - (/No more visits/.test(c.text) ? 2 : 0); };
      if (!open.length) { ids.push("STUCK"); break; }
      open.sort((a, b) => score(b) - score(a))[0].onclick(); cancelCinematic();
    }
    return { ids, alive: isAlive(who), love: !!state.romance[who] };`);
  const date = run.ids.indexOf(`date_${who}`), night = run.ids.indexOf(NIGHT[who]);
  assert.ok(!run.ids.includes("STUCK"), `${who}: stuck at ${run.ids.at(-2)}`);
  if (!run.alive) continue;
  seen.runs++;
  assert.ok(date >= 0 && night > date + 1, `${who}: the night at ${night} and the date at ${date}`);
  if (run.love) seen.before++;
}
assert.ok(seen.runs >= 8 && seen.before === seen.runs, `${seen.before} of ${seen.runs} got there before the crisis`);

// 2 to 6.
const out = vm(`
  persistSave(); const r = { errors: [] }, say = (ok, what) => { if (!ok) r.errors.push(what); };
  const start = (flags = {}, love = []) => { localStorage.clear(); resetRunState(); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true; for (const w of love) state.romance[w] = true; state.past_known = true;
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 50, scene: "act3_spine_next" }); Object.assign(state.flags, { act1_left: "none", calls_left: "none", lives_draw: "cat-half-ifme", evening_from: 0, vault_sacrifice: "split", telling: "a" }, flags); };
  const go = id => { board.children = []; showScene(id); return state.scene; };
  const list = (id = state.scene) => { const c = scenes[id].choices; return typeof c === "function" ? c() : c; };
  const take = c => { board.children = []; makeChoice(c); return state.scene; };
  const words = c => [].concat(c.reply || []).map(p => p.text || p).join(" "), body = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  const door = who => eveningDoors().find(c => c.alive === who), night = { lena: "bond_lena", mira: "bond_mira", amara: "bond_amara", sela: "bond_sela", vess: "vess_offer" };
  for (const who of Object.keys(night)) {
    start(); say(door(who)?.next === "date_" + who, who + ": the first door is " + door(who)?.next);
    take({ ...door(who), flag: { ...door(who).flag, evening: 1, evening_at: 0 } }); say(state.scene === "date_" + who, who + ": " + state.scene);
    const raw = localStorage.getItem(SAVE_KEY); board.children = []; say(resumeGame() && state.scene === "date_" + who && state.flags.lives_next === "act3_spine_next", who + ": Continue on the date"); say(validImportedSnapshot(snapshotState()), who + ": the save isn't valid");
    take(list()[0]); say(state.scene === "act3_spine_next" && !state.romance[who] && courted(who), who + ": after the date, " + state.scene);
    say(door(who)?.next === night[who], who + ": the second door is " + door(who)?.next);
    say(!privateEvening(true).some(c => c.next === night[who]), who + ": the night comes straight after"); say(privateEvening(false).some(c => c.next === night[who]), who + ": an empty corridor loses the night");
    state.flags.warmth_meal = true; say(privateEvening(true).some(c => c.next === night[who]), who + ": the night isn't there after another visit");
    say(/been out/.test(crewRomance(who)[0]), who + ": her page doesn't know"); say(!livesLove(), who + ": Lena is taken");
    // 6.
    start({ evening: 1, evening_at: 0 }, [who]); say(!dateFirst(who) && door(who)?.next !== "date_" + who, who + ": an old save goes back to a first date"); say(arcNext(who) === "date", who + ": an old save loses its date");
  }
  // On the first quiet evening it ends as an evening does.
  start(); state.recovered = {}; go("intimacy_window"); take(list().find(c => c.next === "date_mira")); take(list()[0]); say(state.scene === "debt_notice" && onlySatUp() && /where you spent the evening/.test(scenes.debt_notice.text), "the morning after a date");
  // A second quiet evening in front of the map, once, and only if somebody's night is owed.
  const map = (flags = {}) => { start({ course_marks: "suite-sail-hive-diner", course: "annex", course_leg: "first", lamp: "told", date_mira: "home", ...flags }); state.recovered.jiro = state.recovered.vess = false; state.scene = "act2_tether_dock"; return go("course_open"); };
  say(map() === "intimacy_window", "no second evening: " + state.scene); say(/^It's another quiet night/.test(body("intimacy_window").trim()) && validImportedSnapshot(snapshotState()), "the second evening begins like the first, or can't be saved");
  say(list().map(c => c.next).join() === "bond_mira,course_open", "the second evening's doors: " + list().map(c => c.next));
  take(list().at(-1)); say(state.scene !== "intimacy_window" && state.flags.night_back === "done", "the second evening comes twice"); say(go("course_open") !== "intimacy_window", "and again");
  map(); take(list().find(c => c.next === "bond_mira")); state.flags.ship_interrupt_fired = true; go("bond_mira"); take(list()[0]); say(state.romance.mira && suitePartners().includes("mira"), "she can't come along to the honeymoon ship");
  go("debt_notice"); say(state.scene === "course_open" || state.scene === "debt_notice" && list().every(c => c.next === "course_open"), "the morning after doesn't go on to the map: " + state.scene);
  map({ date_mira: undefined }); say(state.scene !== "intimacy_window", "a second evening with nobody waiting");
  // While Amara expects you by herself, the bay isn't somewhere to walk in on.
  start({ hydro: "full" }); say(eveningWalkIn(), "the bay is shut"); state.flags.date_amara = "higher"; say(!eveningWalkIn(), "the bay is open on her evening"); state.romance.amara = true; say(eveningWalkIn(), "the bay stays shut");
  // 3.
  start(); state.past_known = false; const hand = list("lena_dying")[0]; say(hand.next === "prom_make_lena" && /evening/.test(hand.text), "her hand leads to " + hand.next);
  start({ said_months: "hand", date_lena: "looked" }); say(door("lena").next === "romance_lena_1", "the blister is not where you go back"); say(!/Not in here/.test(body("romance_lena_sex")), "she takes you to the blister from the blister");
  for (const c of list("romance_lena_1").slice(1)) say(c.next === "debt_notice", "a later evening goes back to " + c.next);
  start({ date_lena: "looked" }); say(/Not in here/.test(body("romance_lena_sex")), "medical lost her words");
  start({ act1_left: undefined }); delete state.flags.act1_left; state.past_known = false; say(list("lena_dying")[0].next === "romance_lena_1", "an old save lost the night in the blister");
  // 4.
  for (const telling of ["a", "b", "c"]) { start({ telling }); say(go("vess_offer") !== "vess_offer", "she asks on the day that she comes, " + telling); state.flags.date_vess = "led"; say(go("vess_offer") === "vess_offer" && !/at noon|this morning/.test(body("vess_offer")), "her first day is today, " + telling); }
  start({ lives_draw: "request" }); say(!LIVES_BEATS.request.due("act3_lethal_elias_order") || !requestMay(), "they ask at once"); Object.assign(state.flags, { warmth_meal: true, warmth_music: true, warmth_laughter: true }); say(requestMay(), "they never ask"); state.flags.date_sela = "turned"; say(!requestMay(), "they ask while she's going out with you");
  return r;`);
assert.deepEqual(out.errors, []);
console.log(`PASS sun-playerflow-date-first: ${seen.runs} whole runs, a date before every first night, and every night before the crisis; old saves go on as they were`);
