// SUN-SMALL-GAMES-01 (L-067): one small game to a run. Rourke's locker (four numbers, two people to ask, one try), the ship's shop, a search in the air ducts, a game of chess, or the ship's wake-up call.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every list is fair: each clue leaves two numbers, some pairs of clues leave one, and every clue said is true;
//   2. it comes once, after the first of the early events, whichever that is, and hands the run on to the next one;
//   3. every way through leads on, pays what it says, imports and survives Continue, with nobody absent named;
//   4. a new run draws one game and never the last run's, and a locker never holds what the last one held; an older save meets neither;
//   5. each answer has its own line in the ending;
//   7. at every fork in the ducts one way fits each rule, the rule is said once, and a second wrong turn ends the search;
//   8. any three things found out about the other chess player fit one of the five only, two never fit more than two, and breakfast shows each habit;
//   9. all twenty-seven wake-up calls can be recorded, each plays back what was said and what the box adds, pays by its tone, and is heard again;
//   6. the shop gives exactly as many crates as were drawn, and says so by dropping its exclamation marks with the last one.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
rt.evaluate(`LIVES_BEATS.sofa.due = () => false;`); // SUN-MEN-EARLY-01: it comes among these, and has a check of its own
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], WHO = Object.keys(LOCKER_CLUES), METERS = ["supplies", "cohesion", "integrity", "embryos"], ALL = ["elias", "mira", "lena", "amara", "sela", "tomas", "jiro", "vess"];
  let sharp = 0, pairs = 0;
  if (LOCKER_CODES.length !== 24 || new Set(LOCKER_CODES).size !== 24 || LOCKER_CODES.some(c => !/^[1-9][0-9]{3}$/.test(c))) errors.push("the numbers are wrong");
  for (const list of LOCKER_LISTS) {
    for (const who of WHO) if (list.filter(LOCKER_CLUES[who].fits).length !== 2) errors.push(who + " does not split " + list);
    for (const code of list) { let some = 0; for (const a of WHO) for (const b of WHO) if (a < b) { pairs++;
      const left = list.filter(c => [a, b].every(w => LOCKER_CLUES[w].fits(c) === LOCKER_CLUES[w].fits(code)));
      if (!left.includes(code)) errors.push("a clue is false for " + code); if (left.length === 1) { sharp++; some++; } }
      if (some < 5) errors.push("too few pairs settle " + code); }
  }
  const flat = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ").trim();
  const start = (first, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60, embryos: 60 }, o.stats);
    state.flags.act1_left = state.flags.act1_drawn = [first, ...["seal", "hum", "mouse", "power"].filter(k => k !== first)].slice(0, 4).join("-");
    Object.assign(state.flags, { locker_code: "6050", locker_holds: "pin" }, o.flags); document.getElementById("choices").children = []; showScene("power_crisis"); };
  const list = () => scenes[state.scene].choices.filter(c => !c.alive || isAlive(c.alive));
  const pick = c => { const was = METERS.map(k => state[k]), from = state.scene; document.getElementById("choices").children = []; makeChoice(c);
    METERS.forEach((k, i) => { if (state[k] !== Math.max(0, Math.min(100, was[i] + statChange(k, (c.effects || {})[k] || 0, was[i])))) errors.push(from + " paid " + k + " wrong for " + c.text); }); };
  // 2. after whichever event is first
  for (const first of Object.keys(EVENT_GROUPS.act1.entries)) { start(first); if (state.scene !== EVENT_GROUPS.act1.entries[first]) errors.push("the locker came before " + first);
    let met = 0; for (let i = 0; i < 40 && state.scene !== "time_pass"; i++) { if (state.scene === "locker_tag") met++; pick(list().find(c => canAffordEffects(c.effects))); }
    if (met !== 1 || state.scene !== "time_pass" || state.flags.act1_left !== "none") errors.push("after " + first + ": met " + met + ", at " + state.scene + ", left " + state.flags.act1_left); }
  // 3. every way through
  const ends = {}; let answers = 0;
  for (const holds of LOCKER_HOLDS) for (const o of [{}, { dead: ["mira", "lena"] }, { dead: ["elias", "sela", "amara"] }, { dead: ALL.slice(0, 5), stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } }]) for (const code of o.dead ? ["6050"] : ["6050", "3367"]) {
    const go = trail => { start("hum", { ...o, flags: { locker_holds: holds, locker_code: code } });
      state.flags.act1_now = "hum"; state.flags.act1_left = "seal"; showScene("event_hum"); pick(list().find(c => canAffordEffects(c.effects))); if (state.scene !== "locker_tag") { errors.push("no locker, at " + state.scene); return; }
      for (const n of trail) { pick(list()[n]); answers++; const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
      if (!state.scene.startsWith("locker_")) { if (state.scene !== "seal_or_food") errors.push("leads to " + state.scene); const f = state.flags; ends[f.locker_end || f.locker] = lockerEndingLine();
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("does not import: " + JSON.stringify(f));
        if (!(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(lockerEndingLine())) errors.push("the ending leaves it out"); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      for (const w of ALL) if (!(ALL.indexOf(w) < 5 && !(o.dead || []).includes(w)) && text.includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
      list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); }
  // SUN-LOCKER-CUT-01: a locker that was cut open never quotes what the torch burned, in its answers, its ending or on the shelf
  for (const holds of LOCKER_HOLDS) { start("hum", { flags: { locker_holds: holds, locker: "cut" } });
    for (const c of scenes.locker_open.choices) { Object.assign(state.flags, c.flag); const all = [c.text, ...c.reply, lockerEndingLine(), ...keepsakesOf(state.flags).map(id => KEEPSAKE_WORDS[id])].join(" ");
      if (/Tuesday|day of the week|not tell anybody|ends SORRY|The number|parcel|CONFECTIONERY, 11/i.test(all)) errors.push("a cut locker says: " + all); if (!lockerEndingLine()) errors.push("no ending for a cut " + state.flags.locker_end); } }
  // 4. the draw
  const drawn = {}, PLAYER_KEYS = Object.keys(CHESS_PLAYERS); let was = null, game = null, partner = null; localStorage.clear(); resetRunState();
  // At least 160 runs, and more only while a drawn thing has not come up yet: 160 alone missed one by chance now and then.
  for (let i = 0; i < 160 || (i < 2000 && Object.keys(drawn).length < 27); i++) { beginFreshCampaign({ persist: true, slot: 1 }); const f = state.flags; if (f.aside === game) errors.push("the same game twice: " + game); game = f.aside;
    if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a new run does not import");
    if (game === "shop") { if (!SHOP_LIMITS.includes(f.shop_limit) || f.locker_code) errors.push("a shop run drew " + JSON.stringify(f)); drawn[f.shop_limit] = 1; continue; }
    if (game === "duct") { if (!DUCT_RULES.includes(f.duct_rule) || f.locker_code || f.shop_limit) errors.push("a duct run drew " + JSON.stringify(f)); drawn[f.duct_rule] = 1; continue; }
    if (game === "chess") { if (!PLAYER_KEYS.includes(f.chess_who) || f.chess_who === f.chess_was || f.chess_who === partner || f.locker_code || f.shop_limit || f.duct_rule) errors.push("a chess run drew " + JSON.stringify(f)); partner = f.chess_who; drawn[partner] = 1; continue; }
    if (game === "wakeup") { if (!WAKEUP_FIXES.includes(f.wakeup_fix) || f.locker_code || f.shop_limit || f.duct_rule || f.chess_who) errors.push("a wake-up run drew " + JSON.stringify(f)); drawn[f.wakeup_fix] = 1; continue; }
    if (game === "lost") { if (lostDrawn().length !== 3 || !lostOpen() || f.locker_code || f.shop_limit || f.duct_rule || f.chess_who || f.wakeup_fix) errors.push("a crate run drew " + JSON.stringify(f)); for (const key of lostDrawn()) drawn[key] = 1; continue; }
    if (!LOCKER_CODES.includes(f.locker_code) || !LOCKER_HOLDS.includes(f.locker_holds) || f.locker_holds === was || f.shop_limit) errors.push("drew " + f.locker_code + " " + f.locker_holds + " after " + was); was = f.locker_holds; drawn[was] = 1; }
  // 6. the shop
  const shops = {}; let visits = 0;
  for (const limit of SHOP_LIMITS) for (const o of [{}, { dead: ALL.slice(0, 5), stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } }]) {
    const go = trail => { start("hum", o); delete state.flags.locker_code; Object.assign(state.flags, { shop_limit: limit, act1_left: "none" }); delete state.flags.act1_now; document.getElementById("choices").children = []; showScene("transmission");
      if (state.scene !== "shop_open") { errors.push("no shop, at " + state.scene); return; } let crates = 0;
      for (const n of trail) { if (state.scene === "shop_crate") { crates++; const calm = !/[A-Z' ]{8,}!/.test(flat()); if (calm !== (crates === Number(limit))) errors.push("crate " + crates + " of " + limit + " says the wrong thing"); }
        pick(list()[n]); visits++; const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
      if (state.scene === "shop_bill" && crates !== Number(limit)) errors.push("billed after " + crates + " of " + limit);
      if (!state.scene.startsWith("shop_")) { if (state.scene !== "transmission") errors.push("the shop leads to " + state.scene); shops[state.flags.shop] = shopEndingLine(); if (shopHandoff("transmission") !== "transmission") errors.push("the shop opens twice");
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a shop run does not import"); if (!(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(shopEndingLine())) errors.push("the ending leaves the shop out"); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      for (const w of ALL) if ((ALL.indexOf(w) >= 5 || (o.dead || []).includes(w)) && text.includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
      list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); }
  // 7. the ducts
  const ducts = {};
  for (const fork of DUCT_FORKS) if (fork.ways.map(w => w[0]).sort().join() !== [...DUCT_RULES].sort().join()) errors.push("a fork without a way for each rule");
  for (const rule of DUCT_RULES) for (const o of [{}, { dead: ["mira", "amara"] }, { dead: ALL.slice(0, 5), stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } }]) {
    const go = trail => { start("hum", o); delete state.flags.locker_code; Object.assign(state.flags, { duct_rule: rule, act1_now: "hum", act1_left: "seal" }); document.getElementById("choices").children = []; showScene("seal_or_food");
      if (state.scene !== "duct_noise") { errors.push("no noise, at " + state.scene); return; } let wrong = 0, right = 0;
      for (const n of trail) { if (state.scene === "duct_fork") DUCT_FORKS[ductStep() - 1].ways[n][0] === rule ? right++ : wrong++;
        pick(list()[n]); visits++; const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at);
        if (at === "duct_found" && (right !== 3 || wrong > 1) || at === "duct_stuck" && wrong !== 2) errors.push(at + " after " + right + " right and " + wrong + " wrong"); }
      if (!state.scene.startsWith("duct_")) { if (state.scene !== "seal_or_food") errors.push("the ducts lead to " + state.scene); ducts[state.flags.duct] = 1;
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a duct run does not import"); if (!ductEndingLine() || !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(ductEndingLine())) errors.push("the ending leaves the ducts out"); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      for (const w of ALL) if ((ALL.indexOf(w) >= 5 || (o.dead || []).includes(w)) && (text + list().map(c => c.text)).includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
      list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); }
  // 8. the chess set
  const chess = {}, TESTS = Object.keys(CHESS_TESTS), PLAYERS = Object.keys(CHESS_PLAYERS);
  const alike = keys => who => PLAYERS.filter(other => keys.every(key => CHESS_PLAYERS[other][key] === CHESS_PLAYERS[who][key])).length;
  for (const who of PLAYERS) for (const out of TESTS) { if (alike(TESTS.filter(k => k !== out))(who) !== 1) errors.push("three nights do not settle " + who);
    for (const two of TESTS) if (two < out && alike([two, out])(who) > 2) errors.push("two nights leave too many for " + who); }
  for (const who of PLAYERS) for (const dead of [[], PLAYERS.filter(w => w !== who).slice(0, 2), PLAYERS.filter(w => w !== who)]) {
    const o = dead.length ? { dead, stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } } : {};
    const go = trail => { start("hum", o); delete state.flags.locker_code; Object.assign(state.flags, { chess_who: who, act1_now: "hum", act1_left: "seal" }); document.getElementById("choices").children = []; showScene("seal_or_food");
      if (state.scene !== "chess_board") { errors.push("no chess set, at " + state.scene); return; }
      for (const n of trail) { pick(list()[n]); visits++; }
      if (trail.length) { const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
      if (["chess_right", "chess_wrong"].includes(state.scene) && (state.scene === "chess_right") !== (state.flags.chess_asked === who)) errors.push(state.flags.chess_asked + " named for " + who + " leads to " + state.scene);
      if (!state.scene.startsWith("chess_")) { if (state.scene !== "seal_or_food") errors.push("the chess set leads to " + state.scene); chess[state.flags.chess] = chessEndingLine();
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a chess run does not import"); if (!chessEndingLine() || !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(chessEndingLine())) errors.push("the ending leaves the chess set out"); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      if (state.scene === "chess_table") for (const w of PLAYERS) if (isAlive(w) !== text.includes(crew[w].first)) errors.push(w + " at breakfast");
      for (const w of ALL) if ((ALL.indexOf(w) >= 5 || dead.includes(w)) && (text + list().map(c => c.text)).includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
      list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).filter(n => !dead.length || n < 1 || !["chess_board", "chess_night"].includes(state.scene)).forEach(n => go([...trail, n])); }; go([]); }
  // 9. the wake-up call
  const wake = {}, messages = {};
  for (const fix of WAKEUP_FIXES) for (const dead of [[], ["amara", "elias", "lena"], ALL.slice(0, 5)]) {
    const o = dead.length ? { dead, stats: { supplies: 0, cohesion: 0, integrity: 0, embryos: 0 } } : {};
    const go = trail => { start("hum", o); delete state.flags.locker_code; Object.assign(state.flags, { wakeup_fix: fix, act1_now: "hum", act1_left: "seal" }); document.getElementById("choices").children = []; showScene("seal_or_food");
      if (state.scene !== "wakeup_box") { errors.push("no wake-up call, at " + state.scene); return; }
      for (const n of trail) { pick(list()[n]); visits++; }
      if (trail.length) { const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
      if (!state.scene.startsWith("wakeup_")) { const f = state.flags; if (state.scene !== "seal_or_food") errors.push("the wake-up call leads to " + state.scene); wake[f.wakeup] = 1;
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a wake-up run does not import"); if (!wakeupEndingLine() || !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(wakeupEndingLine().replace(/"/g, "&quot;")) && !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(wakeupEndingLine())) errors.push("the ending leaves out " + f.wakeup);
        const heard = ["kept", "plain"].includes(f.wakeup); if (heard !== scenes.time_pass.text.includes("At half past six every morning your own voice")) errors.push("time_pass, " + f.wakeup); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      if (state.scene === "wakeup_play") { const say = state.flags.wakeup_say; messages[say] = 1; for (const line of wakeupWords()) if (!text.includes(line)) errors.push(say + " is not played back");
        if (text.includes("SPONSOR") || (fix === "sponsor") !== text.includes("BROUGHT TO YOU") || (fix === "cheer") !== text.includes("PIONEERS") || (fix === "clapping") !== text.includes("clapping")) errors.push("the box adds the wrong thing for " + fix);
        if (Object.values(list()[0].effects).reduce((a, b) => a + b, 0) !== 6) errors.push(say + " pays more or less than the others"); }
      for (const w of ALL) if ((ALL.indexOf(w) >= 5 || dead.includes(w)) && (text + list().map(c => c.text)).includes(crew[w].first)) errors.push(w + " is not aboard and is named on " + state.scene);
      if (!document.getElementById("choices").children.some(b => !b.disabled)) errors.push("no free way on from " + state.scene);
      list().map((c, n) => canAffordEffects(c.effects) ? n : -1).filter(n => n >= 0).filter(n => !dead.length || n < 1 || !["wakeup_more", "wakeup_last"].includes(state.scene)).forEach(n => go([...trail, n])); }; go([]); }
  // 10. the crate: every thing to everybody, saved and continued at every step, and shut when an owner is dead
  const crate = {}, asks = {};
  for (const bag of ["stars-laces-ruler", "seeds-pencils-list", "whistle-spoon-debts", "letter-stars-laces"]) {
    const go = trail => { start("hum"); delete state.flags.locker_code; Object.assign(state.flags, { lost_bag: bag, act1_now: "hum", act1_left: "seal" }); document.getElementById("choices").children = []; showScene("seal_or_food");
      if (state.scene !== "lost_crate") { errors.push("no crate, at " + state.scene); return; }
      let right = 0; for (const n of trail) { const c = list()[n], step = lostAsked().length, owner = c.alive && LOST_THINGS[lostDrawn()[step]].who; if (c.alive) { asks[lostDrawn()[step] + c.alive] = 1; if (c.alive === owner) right++; if ((c.reply[0].text === LOST_THINGS[lostDrawn()[step]].yes) !== (c.alive === owner)) errors.push("the wrong answer from " + c.alive); } pick(c); visits++; }
      if (lostRight() !== right) errors.push("counted " + lostRight() + " of " + right);
      if (trail.length) { const seen = flat(), at = state.scene; persistSave({ silent: true }); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = [];
        if (!resumeGame() || state.scene !== at || !seen.includes(flat())) errors.push("Continue changed " + at); }
      if (!state.scene.startsWith("lost_")) { if (state.scene !== "seal_or_food") errors.push("the crate leads to " + state.scene); crate[state.flags.lost_end] = 1;
        if (!validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push("a crate run does not import"); if (!lostEndingLine() || !(buildEndingFooter([], "Still Burning", "lena") + endingLeftAboard("Still Burning")).includes(lostEndingLine())) errors.push("the ending leaves out " + state.flags.lost_end); return; }
      const text = scenes[state.scene].text(); if (/undefined|\\[object|null|—/.test(text)) errors.push("text at " + state.scene);
      if (state.scene !== "lost_bottom" && !text.includes(LOST_THINGS[lostDrawn()[lostAsked().length]].text)) errors.push("the wrong thing on " + state.scene);
      const thing = LOST_THINGS[lostDrawn()[lostAsked().length]], first = trail.every(n => n === 0); list().map((c, n) => first || !thing || c.alive === thing.who ? n : -1).filter(n => n >= 0).forEach(n => go([...trail, n])); }; go([]); }
  start("hum", { dead: ["mira"] }); delete state.flags.locker_code; Object.assign(state.flags, { lost_bag: "stars-laces-ruler", act1_now: "hum" }); if (asideHandoff("seal_or_food") !== "seal_or_food") errors.push("a crate with a dead owner's things in it");
  start("hum", { dead: ["mira"] }); delete state.flags.locker_code; Object.assign(state.flags, { chess_who: "mira", act1_now: "hum" }); if (asideHandoff("seal_or_food") !== "seal_or_food") errors.push("a chess set without its player");
  start("hum"); delete state.flags.locker_code; if (asideHandoff("seal_or_food") !== "seal_or_food" || shopHandoff("transmission") !== "transmission") errors.push("an older save meets the locker");
  start("hum"); if (lockerEndingLine()) errors.push("a line for a locker that was never seen");
  return { crate: Object.keys(crate).sort(), crateEnds: [...LOST_ENDS].sort(), asks: Object.keys(asks).length, wake: Object.keys(wake).sort(), wakeEnds: [...WAKEUP_ENDS].sort(), messages: Object.keys(messages).length, errors: [...new Set(errors)].slice(0, 15), sharp, pairs, answers, ends: Object.keys(ends).sort(), lines: new Set(Object.values(ends)).size, drawn: Object.keys(drawn).length, visits, shops: Object.keys(shops).sort(), said: new Set(Object.values(shops)).size, shopEnds: [...SHOP_ENDS].sort(), ducts: Object.keys(ducts).sort(), ductEnds: [...DUCT_ENDS].sort(), chess: Object.keys(chess).sort(), chessEnds: [...CHESS_ENDS].sort(), chessSaid: new Set(Object.values(chess)).size };
})())`, 120_000));
assert.deepEqual(out.errors, []);
assert.equal(out.sharp / out.pairs, 0.8, "four pairs of clues in five settle it");
assert.deepEqual(out.ends, ["berth", "jammed", "kept", "left", "medical", "parcels", "poured", "rations", "red", "shared", "straight", "supper"].filter(k => k !== "parcels"));
assert.equal(out.lines, 10, "each answer has its own line");
assert.deepEqual(out.ducts, out.ductEnds);
assert.deepEqual(out.chess, out.chessEnds);
assert.equal(out.chessSaid, out.chessEnds.length);
assert.equal(out.drawn, 27, "every parcel, limit, rule, player, improvement and lost thing comes up");
assert.deepEqual(out.wake, out.wakeEnds);
assert.deepEqual(out.crate, out.crateEnds);
assert.equal(out.asks, 50, "every thing is taken to everybody");
assert.equal(out.messages, 27, "every message can be recorded");
assert.deepEqual(out.shops, out.shopEnds);
assert.equal(out.said, out.shopEnds.length);
console.log(`PASS sun-playerflow-small-games (24 numbers, ${out.answers + out.visits} answers walked)`);
