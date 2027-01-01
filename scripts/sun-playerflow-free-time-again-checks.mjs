#!/usr/bin/env node
// SUN-FREE-TIME-AGAIN-01 (src/free-time-again.js, src/hangouts-women.js, src/hangouts-two.js, src/hangouts-again.js): free time over several runs. Drives the real scripts.
// - Each of the eight has three things to do with you as a friend, each told two ways, and each of them is short, in their own voice, and can be left.
//   The third is in two screens (src/hangouts-two.js, SUN-NEW-HANGOUTS-01), and stands behind the other two.
// - What somebody says first is true of this run, is said once, and never names anybody who isn't dead.
// - What you had in the runs before is offered last, comes the other way the next time, and is known to a save.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT), run = (code, most = 120_000) => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, most));

const out = run(`
  const errors = [], say = (at, what) => errors.push(at + ": " + what), HUB = "act3_spine_next", ALL = LIVING_CREW_KEYS, r = { errors };
  const start = (flags = {}, more = {}) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); Object.assign(state, { integrity: 60, cohesion: 60, supplies: 40, embryos: 60 }); kill("rourke", "died with company");
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    Object.assign(state.flags, { orders: "big", evenings: 0, act1_left: "none", calls_left: "none", evening_from: 0, evening_at: 0, lena_regen: true, call_back: "out", round: "1", vault_sacrifice: "split" }, flags);
    for (const who of more.dead || []) kill(who, "test"); };
  const friends = Object.keys(HANGOUTS).filter(id => HANGOUTS[id].friend), words = s => s.trim().split(/\\s+/).length, paras = s => s.split("\\n\\n");
  const doors = id => { state.scene = id; return scenes[id].choices; }, hang = (who, id = HUB) => doors(id).filter(c => HANGOUTS[c.next]?.friend && HANGOUTS[c.next].who === who).map(c => c.next);

  // 1. Three each, two ways, and the third in two screens.
  for (const who of ALL) if (friends.filter(id => HANGOUTS[id].who === who).length !== 3) say(who, "not three");
  const spoken = (at, who, text) => { for (const p of paras(text)) { const m = p.match(/^([A-Z][a-z]+): ([^]*)/); if (!m) continue; if (m[1] !== crew[who].first) say(at, m[1] + " speaks"); if (words(m[2]) > 40) say(at, "a long line"); if (who === "sela" && /\\b\\w+['’](t|s|m|re|ve|ll|d)\\b/.test(m[2].replace(/NAME's/g, ''))) say(at, "Sela shortens a word: " + m[2]); } };
  r.two = friends.filter(id => scenes[id + HANG_THEN]);
  for (const id of [...friends, ...r.two.map(id => id + HANG_THEN)]) for (const way of ["", "2"]) {
    const base = id.replace(HANG_THEN, ""), on = r.two.includes(id) ? id + HANG_THEN : "lives_back", at = id + way; start({ visits: base + way, lives_next: HUB }); const who = HANGOUTS[base].who, text = scenes[id].text(), list = scenes[id].choices;
    if (paras(text).length > 5 || words(text) > 95) say(at, paras(text).length + " paragraphs, " + words(text) + " words");
    spoken(at, who, text); if (list.length !== 3) say(at, "not three answers");
    for (const c of list) { const first = c.text.match(/^"[^"]+"|^[^.]+\\./)[0]; if (words(first) > 6) say(at, "a long button: " + first); if (c.next !== on) say(at, "goes to " + c.next); spoken(at, who, c.reply[0].text); if (on === "lives_back" ? !(c.affinity[who] >= 4 && c.trust[who] >= 2 && c.remember) : !(c.affinity[who] >= 2 && c.trust[who] >= 1 && !c.flag)) say(at, "gives nothing"); }
    if (r.two.includes(base)) { const first = scenes[base].text(); start({ visits: base }); if (way && first === scenes[base].text()) say(at, "told the same way"); start({ visits: base + way, lives_next: HUB }); }
    kill(who, "test"); if (scenes[id].onEnter() !== "lives_back") say(at, "plays without " + who);
  }

  // 2. What they say first.
  const LOST = ["lost", "mira"]; let lines = 0;
  for (const who of ALL) { const keys = HANG_NOW[who].map(([key]) => key); if (new Set(keys).size !== keys.length) say(who, "the same key twice");
    for (const [key, , line] of HANG_NOW[who]) { lines++; spoken(who + "." + key, who, line); if (words(line) > 42) say(who + "." + key, "long"); if (/NAME/.test(line) !== (key === "lost")) say(who + "." + key, "NAME"); } }
  const first = friends.reduce((all, id) => ({ [HANGOUTS[id].who]: id, ...all }), {});
  start({}, { dead: ["jiro"] }); for (const who of ALL.filter(isAlive)) { scenes[first[who]].onEnter(); const text = scenes[first[who]].text(); if (!text.includes("Jiro")) say(who, "says nothing of Jiro: " + text.slice(0, 80)); scenes[first[who]].onEnter(); if (scenes[first[who]].text().includes("Jiro")) say(who, "says it twice"); }
  for (const who of ALL) { start({ leadership: "together", crisis: "vent", vault_sacrifice: "living" }); scenes[first[who]].onEnter(); const line = hangNow(who); if (Object.values(crew).some(c => state.dead.includes(c) && line.includes(c.first))) say(who, "names the dead"); if (!line) say(who, "nothing about the vault, the ring or asking"); }
  start({ leadership: "together", vault_sacrifice: "living" }); for (const who of ["tomas", "jiro"]) scenes[first[who]].onEnter(); r.said = state.flags.hang_now;
  start({ elias_power: "high" }, { dead: ["elias"] }); hangSay("lena"); hangSay("lena"); if (/keys/.test(state.flags.hang_now)) say("lena", "talks of Elias's keys after his death");
  const s = snapshotState(); if (!validImportedSnapshot(JSON.parse(JSON.stringify(s)))) say("save", "can't be opened"); s.flags.hang_now = "<b>"; if (validImportedSnapshot(JSON.parse(JSON.stringify(s)))) say("save", "takes anything");

  // 3. Whom you had what with.
  start(); r.fresh = [hang("lena"), hang("elias"), doors(HUB).some(c => c.next === "bond_elias")];
  start({ visits_was: "darts_lena-wrestle_elias-bond_elias" }); r.had = [hang("lena"), hang("elias"), doors(HUB).some(c => c.next === "bond_elias")];
  start({ visits_was: "darts_lena-wrestle_elias-bond_elias", visits: "rounds_elias-boots_elias" }); r.back = [hang("elias"), doors(HUB).some(c => c.next === "bond_elias")];
  start({ visits_was: "darts_lena-plaster_lena-trolley_lena2" }); const again = doors(HUB).find(c => c.next === "trolley_lena"); r.ways = [again.flag.visits]; start({ visits_was: "plaster_lena-trolley_lena-darts_lena2" }); r.ways.push(doors(HUB).find(c => HANGOUTS[c.next]?.who === "lena").flag.visits); start({ visits_was: "darts_lena-plaster_lena-trolley_lena" }); r.ways.push(doors(HUB).find(c => HANGOUTS[c.next]?.who === "lena").flag.visits);
  // The first walk: as it was, and Lena; and in a later run, something else from whoever you have called on.
  const walk = flags => { start({ vault_sacrifice: undefined, ...flags }); for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = false; delete state.flags.vault_sacrifice; return doors("crew_walk").filter(c => !c.alive || isAlive(c.alive)).map(c => c.next); };
  r.walk = [walk({}), walk({ visits_was: "quiet_mira-bond_elias" })]; const c = scenes.crew_walk.choices.find(c => c.next === "kettle_mira"); r.door = [c.flag.lives_next, c.flag.visits, c.flag.hangouts || ""];
  // The two-screen ones come behind the two that were there before, and first in a second run.
  start({ visits: "darts_lena-trolley_lena" }); r.third = [hang("lena")]; start({ round: "2" }); r.third.push(hang("lena"));
  // A new run hears of the last two.
  start({ visits: "darts_lena-kettle_mira", visits_was: "quiet_sela-darts_lena2" }); state.scene = HUB; beginFreshCampaign({ persist: false }); cancelCinematic(); r.next = [state.flags.visits_was, state.flags.visits || "", state.flags.hang_now || ""];
  r.lines = lines; r.n = friends.length;
  return r;
`);
assert.deepEqual(out.errors, []);
assert.deepEqual(out.fresh, [["darts_lena"], ["wrestle_elias"], true], "nobody has had anything yet");
assert.deepEqual(out.had, [["trolley_lena"], ["rounds_elias"], false], "what you haven't had comes first, and an hour that you had lately waits for it");
assert.deepEqual(out.back, [[], true], "and comes back afterward; the other one that you've had waits for the next run");
assert.deepEqual([out.two.length, out.third], [8, [["plaster_lena"], ["plaster_lena"]]], "the one in two screens takes the place of a visit that you've had");
assert.deepEqual(out.ways, ["trolley_lena", "darts_lena", "trolley_lena2"], "the other way from the last time");
assert.deepEqual(out.walk[0], ["quiet_sela", "quiet_mira", "quiet_amara", "bond_elias", "darts_lena", "empty_berths", "lead_prompt"]);
assert.deepEqual(out.walk[1], ["quiet_sela", "kettle_mira", "quiet_amara", "wrestle_elias", "darts_lena", "empty_berths", "lead_prompt"]);
assert.deepEqual(out.door, ["lead_prompt", "kettle_mira", ""], "the first walk takes none of the corridor's hours");
assert.deepEqual(out.next, ["kettle_mira-darts_lena-quiet_sela", "", ""]);
assert.match(out.said, /^tomas\.(\w+)-jiro\.(?!\1)\w+$/, "two people in a row don't bring up the same thing");
console.log(`PASS sun-playerflow-free-time-again: ${out.n} things to do with a friend, three for each of the eight, told two ways; ${out.lines} first lines about this run; what you've had waits for what you haven't`);
