#!/usr/bin/env node
// SUN-FREE-TIME-RETURNS-01 (src/hang-back.js): what you said or did in an hour with one of the crew comes back. Drives the real scripts.
//   A. each of the twenty-four things to do with a friend has a line for each answer, told either way, short, by the same person, also when they're wary of you;
//   B. the next hour with the same person begins with it, once, by the answer that was given; not by the dead, nor after a broken promise; a resume says the same;
//   C. the second thing to do with somebody has one more button only after the answers that it belongs to, and it pays and leaves like the others;
//   E. so do the minutes outside, the tug, Dawnbreak's hatch, the near misses, the weld, Vess's quiet evening and Elias's six days;
//   D. whoever you didn't go to at the end brings it up, once; a save knows the flags, and refuses others; an older save is as it was.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = [], say = (ok, what) => { if (!ok) bad.push(what); }, friends = Object.keys(HANGOUTS).filter(id => HANGOUTS[id].friend), words = s => s.trim().split(/\\s+/).length;
  const start = (flags = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 70, cohesion: 60, supplies: 60, embryos: 70 });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state.flags, { orders: "big", act1_left: "none", round: "1", vault_sacrifice: "split", lives_next: "spine_late" }, flags); for (const who of LIVING_CREW_KEYS) state.trust[who] = 60; };
  const other = id => friends.find(key => key !== id && HANGOUTS[key].who === HANGOUTS[id].who), given = id => { const made = []; for (const way of [id, id + "2"]) { start({ visits: way }); made.push(...(scenes[id + HANG_THEN] || scenes[id]).choices.slice(0, 3).map(c => c.flag)); } return made; };
  let lines = 0;
  // A.
  say(friends.length === 24 && friends.every(id => HANG_BACK[id]) && Object.keys(HANG_BACK).length === 24, "A: a line for each of them");
  for (const id of friends) { const who = hangWho(id), flags = given(id), values = flags.map(f => f && f["said_" + hangWord(id)]);
    say(JSON.stringify(values) === JSON.stringify(Object.keys(HANG_BACK[id])), "A: " + id + " writes " + values);
    for (const [value, line] of Object.entries(HANG_BACK[id])) { lines++; for (const trust of [60, 0]) { start({ ["said_" + hangWord(id)]: value }); state.trust[who] = trust;
      const told = hangBackLine(hangWord(id)), quoted = hangQuoted(told), at = "A: " + id + "." + value + (trust ? "" : ", wary") + ": ";
      say(told.startsWith(crew[who].first.replace("Brother ", "") + ": "), at + "who says it"); say(words(told) <= 41 && !/"/.test(told), at + words(told) + " words"); say(isWary(who) === !trust, at + "not wary");
      say(quoted.includes(" says " + crewFirstName(who) + ".") && (quoted.match(/"/g) || []).length % 2 === 0 && !/,,|\\.,/.test(quoted), at + quoted); say(!/\\u2014/.test(told), at + "a long dash");
      if (who === "sela") say(!/\\w'(t|s|m|d|ll|re|ve)\\b/.test(told), at + "Sela shortens a word"); if (who === "amara") say(/\\blove\\b/.test(told) === !!trust, at + "love"); } } }
  // B.
  for (const id of friends) for (const [value, line] of Object.entries(HANG_BACK[id])) { const who = hangWho(id), next = other(id), flag = { ["said_" + hangWord(id)]: value }, at = "B: " + id + "." + value + ": ";
    start(flag); showScene(next); const text = () => scenes[next].text(), first = text(); say(first.includes(line), at + "isn't said"); say(smallList(state.flags.said_back).includes(hangWord(id)), at + "isn't kept");
    const kept = JSON.stringify(state.flags); showScene(next, { resume: true, skipOnEnter: true }); say(text() === first && JSON.stringify(state.flags) === kept, at + "a resume"); say(validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState()))), at + "the save");
    scenes[next].onEnter(); say(!text().includes(line), at + "twice");
    start(flag); state.promises[who] = "broken"; scenes[next].onEnter(); say(!text().includes(line), at + "after a broken promise"); }
  for (const id of friends) { start({ ["said_" + hangWord(id)]: Object.keys(HANG_BACK[id])[0] }); kill(hangWho(id), "test"); say(!hangBackSay(hangWho(id)) && !smallLine(hangWord(id)), "B: the dead: " + id); }
  // C.
  for (const [id, [word, values]] of Object.entries(HANG_MORE)) { const from = HANG_WORDS[word]; say(from === other(id) && values.every(value => HANG_BACK[from][value]), "C: " + id);
    for (const value of ["", ...Object.keys(HANG_BACK[from])]) for (const way of [id, id + "2"]) { start({ visits: way, ...(value ? { ["said_" + word]: value } : {}) }); const list = scenes[id].choices, more = way === id && values.includes(value); say(list.length === (more ? 4 : 3), "C: " + way + " after " + value + ": " + list.length);
      if (more) { const c = list[3]; say(!c.flag && c.next === "lives_back" && c.trust[hangWho(id)] > 0 && c.affinity[hangWho(id)] > 0 && c.remember && c.reply[0].who === hangWho(id), "C: " + id + ", the button"); } } }
  // D.
  start({ said_wrestle: "let", junctionChoice: "jiro" }); state.scene = "faction_split"; runBacklog = { gap: false, entries: ["act3_crisis_declare", ...["lena", "mira", "tomas", "amara", "jiro", "sela", "vess"].map(who => "offshift_" + who), "offshift_open", "offshift_jiro"].map(s => ({ s, c: null })) };
  const left = LEFT_LINES.elias(state.flags); pendingChoiceReply = null; tellLeftOwed(); const told = (pendingChoiceReply || []).find(l => l.who === "elias"); say(told && told.text !== left && /let me win/.test(told.text) && !("word" in told), "D: " + JSON.stringify(pendingChoiceReply));
  pendingChoiceReply = null; tellLeftOwed(); say((pendingChoiceReply || []).every(l => !/let me win/.test(l.text)), "D: twice"); pendingChoiceReply = null;
  const snap = flags => { start(flags); state.scene = "spine_late"; return !!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState()))); };
  say(snap({ said_darts: "ear", said_outside: "hush", said_seat: "air", said_dawn: "box", said_weld: "log" }), "D: a save with them"); say(!snap({ said_darts: "window" }), "D: a save with anything");
  start(); scenes.darts_lena.onEnter(); say(!Object.keys(state.flags).some(key => key.startsWith("said_")) && scenes.trolley_lena.choices.length === 3, "D: an older save");
  // E.
  const spot = { outer: "said_outside", seat: "said_seat", almost: "almost_did", dawn: "said_dawn", weld: "said_weld", plain: "close_end", rota: "file_days" }, whom = { outer: "outside_with", seat: "tug_with", almost: "almost" };
  for (const [id, key] of Object.entries(spot)) for (const value of Object.keys(SMALL_ANSWERS[id].lines)) { const [who, did] = whom[id] ? value.split("_") : [SMALL_ANSWERS[id].who[0], value], flags = { [key]: did, ...(whom[id] ? { [whom[id]]: who } : {}) };
    const at = dead => { start(flags); if (dead) kill(who, "test"); smallAnswered = [...SMALL_IDS]; showScene("sun_payoff", { skipOnEnter: true }); const seen = state.flags.said_now === id, due = smallDue(id, id === "almost" ? "almost_late" : "sun_payoff"); return seen || due; };
    say(at(false), "E: " + id + "." + value + " isn't said"); say(!at(true), "E: " + id + "." + value + " by the dead"); start(flags); state.promises[who] = "broken"; say(!SMALL_ANSWERS[id].when || !SMALL_ANSWERS[id].when(), "E: " + id + "." + value + " after a broken promise"); }
  return { bad, lines }; })())`, 300_000));
assert.deepEqual(out.bad, []);
console.log(`PASS free time returns: ${out.lines} answers in the hours with a friend have their line, said once, by the same person; eight of them open a button the next time.`);
