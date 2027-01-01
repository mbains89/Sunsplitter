#!/usr/bin/env node
// SUN-ROMANCE-AGAIN-01 and -02 (src/love-again.js, src/love-again-stories.js): a romance in a second and a third run. Drives the real scripts. Checks that:
//   1. the first time is the first way; after that it's one that you haven't had, or the one that you had longest ago; Continue shows the same one;
//   2. every other way asks the same question: as many buttons, which go to the same place and do the same; the second dates give no more than the first;
//   3. the words are whole and short, in their own voices, and differ from the first way's; whoever isn't alive isn't there;
//   4. from the second time on she says something about this run first, once, and only what's true;
//   5. a second evening out is known afterward: door, page, heading, history, the line in the log, and the ending;
//   6. saves with any of it open, and with anything else are refused; a new run hears of the ones before;
//   7. her own story with you: each answer before the crisis has its line after it, with others aboard and with nobody, and when something is broken
//      there's only the first way;
//   9. the making up goes with the quarrel that you had, and knows how that one was left; the corridor, the heading and her page say which it was;
//  10. the slow beginning: the evening goes with the hour that you had, for each of the four, and what she says between the two knows which it was;
//   8. the nights and the private hours have no other way: nothing of theirs is changed here.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";
const runtime = loadGame(ROOT), run = (code, most = 120_000) => JSON.parse(runtime.evaluate(`JSON.stringify((() => { ${code} })())`, most));

const out = run(`
  const errors = [], say = (at, what) => errors.push(at + ": " + what), FIVE = ["lena", "mira", "amara", "sela", "vess"], r = { errors, ways: 0, said: 0 }, v = x => typeof x === "function" ? x() : x;
  const whose = id => /(lena|mira|amara|sela|vess)/.exec(id)?.[0], words = s => s.trim().split(/\\s+/).length;
  const start = (id, was = "", flags = {}) => { cancelCinematic(); localStorage.clear(); Math.random = seededRandom(7); resetRunState(); kill("rourke", "died with company"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    const who = whose(id) || "lena"; Object.assign(state, { scene: id, integrity: 60, cohesion: 60, supplies: 40, embryos: 60 }); for (const w in state.trust) state.trust[w] = 60;
    if (!/^bond|dying|prom_make_lena$|prom_r_lena$/.test(id)) state.romance[who] = true; if (/bunks|debt/.test(id)) for (const w of ["lena", "sela"]) state.romance[w] = true;
    if (/^prom_r/.test(id)) state.promises[who] = "made"; if (/^almost/.test(id)) { Object.assign(state.flags, { almost: who, almost_did: "near" }); if (id === "almost_left") kill(who, "test"); }
    Object.assign(state.flags, { telling: "b", round: "2", vault_sacrifice: "split", vess_item_two: "chair" }, was ? { loves_was: was } : {}, flags); };
  const enter = id => scenes[id].onEnter({ resume: false }), text = id => v(scenes[id].text), list = id => v(scenes[id].choices);
  const does = c => { const { text, reply, ...rest } = c; return JSON.stringify(rest); };
  const shorts = /\\b\\w+['’](t|s|m|re|ve|ll|d)\\b/;
  const read = (at, t) => { if (/undefined|null|\\[object|\\u2014|  /.test(t)) say(at, "broken text: " + t.slice(0, 120));
    for (const p of t.split("\\n\\n")) { const m = p.match(/^Sela: ([^]*)/); const said = m ? [m[1]] : /(says|asks) Sela/.test(p) ? [...p.matchAll(/"([^"]+)"/g)].map(x => x[1]) : []; for (const s of said) if (shorts.test(s.replace(/'No, she's all right\\.'/, "").replace(/(Lena|Mira|Amara|Vess|Tomas|Jiro|Elias)'s/g, ""))) say(at, "Sela shortens a word: " + s); } };

  for (const id of Object.keys(LOVE_WAYS)) {
    const ways = LOVE_WAYS[id], n = ways.more.length + 1, who = whose(id);
    // 1.
    start(id); enter(id); if (loveWay(id) !== 1 || loveEntry(id)[2]) say(id, "the first time isn't the first way"); const first = { text: text(id), list: list(id) };
    if (!ways.when) {
      const order = ways.order || Array.from({ length: n }, (_, j) => j + 1); if ([...order].sort().join() !== Array.from({ length: n }, (_, j) => j + 1).join()) say(id, "a way that never comes: " + order);
      for (let j = 1; j < n; j++) { const k = order[j]; start(id, order.slice(0, j).reverse().map(x => id + "." + x).join("-")); enter(id); if (loveWay(id) !== k) say(id, "not way " + k); const t = text(id); enter(id); scenes[id].onEnter({ resume: true }); if (text(id) !== t) say(id, "changes while you look at it"); }
      start(id, [...order].reverse().map(x => id + "." + x).join("-")); enter(id); if (loveWay(id) !== 1) say(id, "not the one that was longest ago");
    }
    // 2 and 3.
    for (let k = 2; k <= n; k++) {
      start(id, id + ".1", { loves: id + "." + k }); const at = id + " " + k, t = text(id), l = list(id); r.ways++; read(at, t);
      if (ways.more[k - 2].text && !["intimacy_window", "debt_notice"].includes(id) && t === first.text) say(at, "the same words");
      const old = first.text.split("\\n\\n"), same = t.split("\\n\\n").filter(p => old.includes(p)).join(" "); if (ways.more[k - 2].text && !["intimacy_window", "debt_notice", "almost_left"].includes(id) && words(same || " ") > words(t) / 2) say(at, "half of it is the first way's");
      if (words(t) > Math.max(190, words(first.text) + 25)) say(at, words(t) + " words, and the first way has " + words(first.text));
      if (l.length !== first.list.length) say(at, l.length + " buttons, not " + first.list.length);
      l.forEach((c, j) => { for (const line of [].concat(v(c.reply) || [])) read(at, line.text || line); const a = first.list[j];
        if (!/^date_/.test(id)) { if (does(c) !== does(a)) say(at, "button " + j + " does something else: " + does(c) + " / " + does(a)); }
        else { const sum = x => ["trust", "affinity"].reduce((all, key) => all + (x[key]?.[who] || 0), 0); if (c.next !== a.next || !c.flag[id] || sum(c) > Math.max(...first.list.map(sum)) || Object.keys(c).some(key => !["text", "next", "flag", "trust", "affinity", "reply"].includes(key))) say(at, "button " + j + " gives something else"); } });
      if (who && id !== "lena_dying") { start(id, id + ".1", { loves: id + "." + k + ".s" }); kill(who, "test"); if (!enter(id) && text(id).includes("\\n" + crew[who].first + ":")) say(at, "the dead speak"); }
    }
  }

  // The corridor at night and the morning after: with the evenings counted, which is how every run goes now. A morning that the run walks past isn't used up.
  const evening = (id, was, flags) => { start(id, was, { act1_drawn: "power-seal", act1_left: "none", calls_left: "none", evenings: 2, evening_from: privateHours(), orders: "big", ...flags }); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = false; state.romance.lena = state.romance.sela = id === "debt_notice"; };
  for (const id of ["intimacy_window", "debt_notice"]) { const seen = [1, 2, 3].map(k => { evening(id, id + ".1", { loves: id + "." + k, telling: "a" }); const t = text(id); read(id + " " + k, t); if (!/Sela|Lena|Mira|Amara/.test(t)) say(id, k + " names nobody: " + t); return t; }); if (new Set(seen).size !== 3) say(id, "two of them are the same"); }
  for (const who of ["lena", "mira", "amara", "sela"]) if (new Set(LOVE_MORNINGS.map(row => row[who])).size !== 2) say("the morning", who); else LOVE_MORNINGS.forEach((row, k) => read("the morning " + k, row[who]));
  evening("debt_notice", "debt_notice.1", {}); r.step = !!stepOn("debt_notice"); enter("debt_notice"); if (r.step === !!loveEntry("debt_notice")) say("debt_notice", "a morning that nobody saw counts");

  // 4.
  for (const id of Object.keys(LOVE_SAYS)) { const who = LOVE_SAYS[id]; start(id, id + ".1", { vault_sacrifice: "living", leadership: "together" }); enter(id);
    const line = text(id).split("\\n\\n")[1]; if (!loveEntry(id)[2] || !line.startsWith(crew[who].first + ": ")) say(id, "she says nothing about this run: " + line); else r.said++; read(id, line);
    const before = state.flags.hang_now; enter(id); if (state.flags.hang_now !== before) say(id, "says another on coming back"); start(id); enter(id); if (state.flags.hang_now) say(id, "says it the first time"); }
  for (const who of Object.keys(LOVE_NOW)) for (const how of ["made", "declined", "broken"]) { const id = (LOVE_SAYS["bond_" + who] ? "bond_" : "date_") + who; start(id, id + ".1"); state.promises[who] = how; enter(id); const t = text(id), rows = LOVE_NOW[who].filter(([, when]) => when()); read(id + " " + how, t); if (rows.length !== (how === "broken" ? 0 : 1) || rows.some(([, , line]) => !t.includes(line)) || LOVE_NOW[who].some(x => !rows.includes(x) && t.includes(x[2]))) say(id, "wrong about a promise: " + how); }

  // 5.
  for (const who of FIVE) { const id = "date_" + who, old = new Set(); start(id); if (loveDate(id)) say(id, "a later one comes first"); for (const c of list(id)) old.add(c.flag[id]);
    for (const [n, d, had] of [[3, LOVE_EVENINGS[who], id + ".1"], [2, LOVE_DATES[who], id + ".3-" + id + ".1"]]) {
      start(id, had); if (loveDate(id) !== d) say(id, n + ": the door doesn't know");
      for (const c of (start(id, had, { loves: id + "." + n }), list(id))) { const did = c.flag[id]; if (old.has(did)) say(id, did + " is another evening's too"); old.add(did); start(id, had, { loves: id + "." + n, [id]: did, loved_now: "" }); if (!d.ends[did] || !secondDate(who) || secondDate(who).head !== d.head) say(id, "no ending for " + did);
        const s = JSON.parse(JSON.stringify(snapshotState())); if (!validImportedSnapshot(s)) say(id, did + " can't be opened from a save");
        const own = typeof d.late === "object", late = own ? d.late[did] : d.late, said = own ? d.shared[did] : d.shared();
        const shared = sharedEndingLine({ who, partner: true }), line = dateRemainsLine(who); for (const x of [late, said, line]) read(id + " " + did, x); r[id] = (r[id] || 0) + Number(shared === said && line === d.ends[did] && dateLateLine(who).includes(late)); }
      for (const x of [d.door, d.page, d.kept, d.head, d.note || ""]) read(id, x); } }

  // 6.
  start("bond_mira", "", { loves: "bond_mira.1-date_mira.2.s", loves_was: "bond_mira.3" }); const snap = () => JSON.parse(JSON.stringify(snapshotState())); if (!validImportedSnapshot(snap())) say("save", "can't be opened");
  for (const key of ["loves", "loves_was"]) for (const bad of ["<b>", "bond_mira", "bond_mira.9", 3, ["a"], "bond_mira.1-"]) { const s = snap(); s.flags[key] = bad; if (validImportedSnapshot(s)) say("save", key + " takes " + bad); }
  start("act3_spine_next", "bond_sela.1-date_mira.1", { loves: "bond_mira.1-date_mira.2.s" }); beginFreshCampaign({ persist: false }); cancelCinematic(); r.next = [state.flags.loves_was, state.flags.loves || ""];

  // 7.
  const DID = { lena: ["signed", "hers", "torn"], mira: ["away", "bearing", "unknown"], amara: ["window", "light", "none"], sela: ["argued", "owned", "asked"], vess: ["line", "knock", "backs"] };
  for (const who of FIVE) { const late = "close_" + who + "_late", before = "close_" + who;
    for (const dead of [[], ["jiro"], ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"].filter(w => w !== who)]) { const seen = new Set();
      for (const did of DID[who]) { start(late, late + ".1", { close: who, close_did: did, breath_answer: "racks", loves: late + ".2" }); state.crisisPath = "breath"; for (const w of dead) kill(w, "test"); const t = text(late); read(late + " " + did, t); seen.add(t);
        for (const c of list(late)) for (const line of [].concat(v(c.reply))) read(late, line.text || line); if (dead.some(w => t.includes("says " + crew[w].first) || t.includes("\\n" + crew[w].first + ":"))) say(late, "the dead speak"); }
      if (seen.size !== 3) say(late, "an answer that she has forgotten");
      for (const other of [null, ...FIVE.filter(w => w !== who && !dead.includes(w))]) { start(before, before + ".1", { close: who, loves: before + ".2" }); for (const w of dead) kill(w, "test"); if (other) state.romance[other] = true; const t = text(before); read(before, t); if (dead.some(w => t.includes(crew[w].first))) say(before, "somebody dead is there"); if (other && who !== "vess" && !t.includes(crew[other].first)) say(before, "nothing about " + other); for (const c of list(before)) for (const line of [].concat(v(c.reply))) { read(before, line.text || line); if (dead.some(w => String(line.text || line).includes(crew[w].first))) say(before, "an answer names the dead"); } }
    }
    if (who === "vess") continue;
    start(late, late + ".1", { close: who, close_did: DID[who][0], breath_answer: "racks" }); state.crisisPath = "breath"; state.promises[who] = "broken"; enter(late); const cold = text(late); if (loveEntry(late)) say(late, "a cold evening counts as one of the ways"); state.flags.loves = late + ".2"; if (text(late) !== cold || list(late).length !== 2) say(late, "warm, after a broken promise"); }
  for (const id of ["offshift_lena", "offshift_mira"]) { start(id, id + ".1", { loves: id + ".2" }); state.romance[whose(id)] = false; const t = text(id); state.flags.loves = ""; if (t !== text(id)) say(id, "a partner's words for a friend"); }

  // 9.
  for (const who of FIVE) { const q = "quarrel_" + who, m = "mend_" + who, texts = new Set();
    for (const n of [1, 2]) for (const how of ["said", "sorry", "left"]) for (const alone of [false, true]) {
      start(m, m + ".1", { close: who, close_did: DID[who][0], quarrel: how, loves: q + "." + n, breath_answer: "racks" }); state.crisisPath = "breath";
      if (alone) for (const w of ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"]) if (w !== who) kill(w, "test");
      if (loveNext(m) !== n) say(m, "doesn't go with quarrel " + n); enter(m); const t = text(m); read(m + " " + n + how, t); if (!alone) texts.add(t);
      if (list(m).map(c => c.flag.mend).join() !== "made,hers,not") say(m, "other answers");
      if ((n === 2) !== (crewHourTitle(who, m) === LOVE_QUARRELS[m].more[0].kept)) say(m, "her page is wrong about " + n); }
    if (texts.size !== 6) say(m, "a quarrel that she has forgotten: " + texts.size);
    for (const id of [q, m]) { const way = LOVE_QUARRELS[id].more[0]; for (const x of [way.door, way.kept, way.head || ""]) read(id, x); }
    start(q, q + ".1"); if (loveOwn(q) !== LOVE_QUARRELS[q].more[0]) say(q, "the corridor doesn't know"); start(q); if (loveOwn(q)) say(q, "the second way comes first"); }

  // 10.
  for (const who of ["lena", "mira", "amara", "sela"]) { const hour = "almost_" + who, seen = new Set(), lines = new Set();
    for (const n of [1, 2]) { const set = (been, did = "near") => { start("almost_late", hour + ".1"); state.romance = { ...state.romance, lena: false, [who]: been }; Object.assign(state.flags, { almost: who, almost_did: did, loves: hour + "." + n }); };
      for (const been of [false, true]) { set(been); if (enter("almost_late")) say("almost_late", who + " isn't there"); const t = text("almost_late"), l = list("almost_late"); if (loveWay("almost_late") !== n) say("almost_late", who + ": not way " + n); read("almost_late " + who + n, t); seen.add(t); if (l.map(c => c.flag.almost_end).join() !== (been ? "kiss,wait" : "kiss,wait,friend")) say("almost_late", who + ": other answers");
        for (const c of l) { seen.add(c.text); for (const line of [].concat(v(c.reply))) read("almost_late " + who + n, line.text || line); } }
      for (const did of ["near", "talk", "slow"]) { set(false, did); const key = SMALL_ANSWERS.almost.value(); const row = SMALL_ANSWERS.almost.lines[key]; if (!row || !row.who.includes(who) || /_again$/.test(key) !== (n === 2)) say("between", who + did + n); else { read("between " + key, row.text); lines.add(row.text); } }
      set(false); kill(who, "test"); if (enter("almost_left")) say("almost_left", who + ": not found"); const t = text("almost_left"); read("almost_left", t); seen.add(t); }
    if (seen.size !== 10 || lines.size !== 6) say("almost", who + ": " + seen.size + " of 10, " + lines.size + " of 6"); }

  // 8.
  r.private = Object.keys(LOVE_WAYS).filter(id => /intimate|afterglow|private|_night|_hour|_sex|pursuit|shower|rear|romance_(mira|amara|sela)/.test(id));
  return r;
`);
assert.deepEqual(out.errors, []);
assert.deepEqual(out.next, ["date_mira.2-bond_mira.1-bond_sela.1-date_mira.1", ""], "the latest first, and nobody has had anything in this run yet");
assert.deepEqual(out.private, [], "the nights stay as they are");
for (const who of ["lena", "mira", "amara", "sela", "vess"]) assert.equal(out[`date_${who}`], 6, `${who}: the ending knows each answer`);
console.log(`romance-again: ok — ${out.ways} other ways, ${out.said} scenes where she says something about this run first`);
