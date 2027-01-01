#!/usr/bin/env node
// SUN-WHOLE-STORIES-01, src/last-hour.js: each of the eight has a whole story, and nobody is forgotten at the end of it.
//   A. the last free hour is asked for by whoever has had nothing since the late crisis, then by whoever has had least; a partner always asks;
//      the dead never do; and a run whose Backlog doesn't go back to the crisis has everybody ask;
//   B. Mira and Amara ask in any run, and their hours are true without the severed custody route and without a death on you;
//   C. every line about somebody you didn't go to: one short line, about them, naming nobody else, and Sela shortens no word;
//   D. those lines are for the living who are owed, never a partner or whoever the supper tells of, and they're told once;
//   E. a quiet story of their own goes to Lena, Elias and Sela last, because each of those has a story in every run;
//   F. whole runs: they end, and hardly anybody alive has nothing of you after the crisis.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => { const bad = [], W = Object.keys(HOUR_OPEN), say = (ok, what) => { if (!ok) bad.push(what); };
  const start = (flags = {}, seen = ["act3_crisis_declare"]) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 70, cohesion: 60, supplies: 60, embryos: 70, crisisPath: "breath" });
    for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true; Object.assign(state.flags, { orders: "big", act1_left: "none", crisis: "cut" }, flags);
    state.scene = "offshift_open"; runBacklog = { gap: false, entries: seen.map(s => ({ s, c: null })) }; };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  // A.
  start({}, ["vess_signal"]); say(hourAsks().length === 7, "A: no crisis in the Backlog, and not everybody asks: " + hourAsks());
  start({}, ["intro_lena", "aftermath", "jiro", "act3_crisis_declare", "close_lena_late", "vess_offer", "good_night_after", "red_light_after", "rounded_after"]);
  say(hourAsks().every(who => ["mira", "tomas", "amara"].includes(who)) && hourAsks().length === 3, "A: those who are owed don't ask first: " + hourAsks());
  say(scenes.offshift_open.choices.filter(c => c.next !== "faction_split").length === 3, "A: a door for each");
  for (const t of ["a", "b", "third"]) { state.flags.telling = t === "third" ? "b" : t; if (t === "third") state.flags.round = "3"; const told = text("offshift_open"); say(/Mira/.test(told) && !/Lena|Vess|Sela/.test(told), "A: " + t + " tells of somebody who doesn't ask"); }
  state.romance.vess = true; say(hourAsks().includes("vess") && hourAsks().length === 3, "A: a partner asks, beside two: " + hourAsks());
  kill("mira", "test"); say(!hourAsks().includes("mira"), "A: the dead ask");
  for (const who of W) if (who !== "sela") kill(who, "test"); say(scenes.offshift_open.onEnter() === "filters_stencil", "A: one alone");
  kill("sela", "test"); say(scenes.offshift_open.onEnter() === "faction_split" && state.flags.junctionChoice === "none", "A: nobody left");
  // B.
  start(); say(hourAsks().includes("mira") || hourAsks().includes("amara"), "B: neither asks");
  say(!/feel heat/.test(text("offshift_mira")), "B: her hand was never hurt"); state.flags.custody_answer = "severed"; say(/feel heat/.test(text("offshift_mira")), "B: her hand was");
  start({ alarm_mira: "both" }); say(/told to/.test(text("offshift_mira")), "B: you've held it before");
  start(); say(/lower ring/.test(text("offshift_amara")) && scenes.offshift_amara.choices.length === 3 && /\\?$/.test(text("offshift_amara")), "B: what she owes you");
  start({ crisis: "none" }); say(!/lower ring/.test(text("offshift_amara")), "B: you never went down there");
  start(); state.romance.amara = true; say(/Does Mira get my key\\?$/.test(text("offshift_amara")) && scenes.offshift_amara.choices.some(c => c.next === "amara_page"), "B: a partner asks about her key, and the hour is there"); kill("mira", "test"); say(/make the tea\\.$/.test(text("offshift_amara")) && scenes.offshift_amara.choices.some(c => c.next === "amara_page"), "B: without Mira a partner's hour is as it was");
  start(); kill("lena", "kept working until the clock ran out"); say(/come about Lena/.test(text("offshift_amara")), "B: a death on you still comes first");
  // C.
  const ways = { alarm_lena: ["half", "taught", "ordered", "vault", "herself"], said_lena: ["power", "sterile"], alarm_mira: ["both", "cold"], said_mira: ["reserve", "collar"], alarm_tomas: ["carried", "line", "loose", "hull", "less"], said_tomas: ["annex", "hull"],
    tomas: ["living", "future", "hold"], wire: ["beer", "woke", "space", "shut", "flood", "mattress"], crisis: ["cut", "self", "vent"], rounded: ["his", "checked", "burned", "list", "crates", "eyes"], red_light: ["held", "sent", "moved", "hands", "ice", "shared"], good_night: ["talked", "burned", "arm", "word", "paid", "tow"] };
  const lines = new Map(); // text -> who
  for (const trust of [5, 60]) for (const [flag, values] of [["none", ["x"]], ...Object.entries(ways)]) for (const value of values) { start({ crisis: "vent", [flag]: value, junctionChoice: "none" }); for (const who of W) { state.trust[who] = trust; lines.set(LEFT_LINES[who]?.(state.flags) || "", who); } }
  start({ junctionChoice: "vess" }); say(/left a gap/.test(LEFT_LINES.sela(state.flags)) === hourAsks().includes("sela"), "C: Sela says it only when she asked");
  for (const [line, who] of lines) { const words = line.split(/\\s+/).length; say(line && words <= 32 && !line.includes("\\n"), "C: " + who + ", " + words + " words: " + line);
    say(line.includes(crew[who].first.replace("Brother ", "")) && !W.some(other => other !== who && line.includes(crew[other].first.replace("Brother ", ""))), "C: who is it about: " + line);
    if (who === "sela") for (const said of line.match(/"[^"]*"/g) || []) say(!/[a-z]'(t|s|m|d|ll|re|ve)\\b/i.test(said), "C: Sela shortens a word: " + line); }
  // D.
  start({ junctionChoice: "jiro" }, ["act3_crisis_declare", "offshift_open", "offshift_jiro"]); const two = leftOwed().map(l => l.who);
  say(two.length === 2 && !two.includes("jiro"), "D: two who are owed: " + two);
  pendingChoiceReply = null; tellLeftOwed("reply_ready"); const first = (pendingChoiceReply || []).map(l => l.who); runBacklog.entries.push({ s: "reply_ready", c: null }); pendingChoiceReply = null; tellLeftOwed(); const then = (pendingChoiceReply || []).map(l => l.who);
  say(first.length === 1 && first[0] === two[0] && then.length === 1 && then[0] !== first[0], "D: one at each place, and none twice: " + first + " / " + then); pendingChoiceReply = null;
  for (const who of two) { if (who === "tomas") continue; state.romance[who] = true; say(!leftOwed().some(l => l.who === who), "D: a partner is owed " + who); state.romance[who] = false; kill(who, "test"); say(!leftOwed().some(l => l.who === who), "D: the dead " + who); }
  start({ junctionChoice: "none", had_sela: "asked", had_tomas: "too" }, ["act3_crisis_declare", "offshift_open", "ladle_hers"]);
  say(nowAtSupper() === "tomas" && !leftOwed().some(l => l.who === "tomas") && /eating while it's hot/.test(text("faction_split")), "D: the supper tells of whoever is owed, and nobody has both: " + nowAtSupper());
  for (const who of W) if (!["tomas", "amara"].includes(who)) kill(who, "test"); // so few that he would be among those shown
  say(nowAtSupper() === "tomas" && leftOwed().map(l => l.who).join() === "amara", "D: two are left, and the supper has one of them: " + leftOwed().map(l => l.who));
  // E.
  const quiet = {}; for (let i = 0; i < 900; i++) { Math.random = seededRandom(i * 131 + 3); beginFreshCampaign({ persist: false }); cancelCinematic(); for (const key of state.flags.own.split("-")) if (!Object.values(OWN_ALARMS).includes(key)) quiet[ownWho(key)] = (quiet[ownWho(key)] || 0) + 1; }
  for (const who of ["lena", "elias", "sela"]) for (const other of ["mira", "tomas", "amara", "jiro", "vess"]) say((quiet[who] || 0) < (quiet[other] || 0), "E: " + who + " before " + other + " " + JSON.stringify(quiet));
  // F.
  let alive = 0, none = 0, asked = 0;
  for (let p = 0; p < 8; p++) { localStorage.clear(); resetRunState(); for (let run = 0; run < 3; run++) { const R = Math.random = seededRandom(p * 613 + run * 29 + 7); document.getElementById("ending-title").textContent = ""; beginFreshCampaign({ persist: false }); cancelCinematic(); const told = new Set();
    const was = tellLeftOwed; tellLeftOwed = at => { const n = (pendingChoiceReply || []).length; was(at); for (const l of (pendingChoiceReply || []).slice(n)) { if (told.has(l.who)) bad.push("F: twice " + l.who); told.add(l.who); } };
    let at = -1, supper = null, guard = 0; for (; guard < 500 && !document.getElementById("ending-title").textContent; guard++) { if (commanderSigning) confirmCommanderCreate();
      if (state.scene === "offshift_open") { asked++; const asks = hourAsks(), owed = W.filter(who => HOUR_OPEN[who]() && !withYou(who) && !hoursHad(who, "offshift_open").late); if (asks.some(who => !withYou(who) && !owed.includes(who)) && owed.some(who => !asks.includes(who))) bad.push("F: " + asks + " ask, and " + owed + " are owed"); }
      if (state.scene === "faction_split" && !supper) supper = W.filter(who => isAlive(who) && !withYou(who) && !nearlyAlone()).map(who => [who, hoursHad(who)?.late || told.has(who) || nowAtSupper() === who]);
      const open = Array.from(document.getElementById("choices").children).filter(b => !b.disabled && b.onclick); if (!open.length) { bad.push("F: stuck at " + state.scene); break; }
      const safe = open.filter(b => !whoDiesOf(b.__ssChoice || {}).length); (safe.length ? safe : open)[Math.floor(R() * (safe.length || open.length))].onclick(); cancelCinematic(); }
    tellLeftOwed = was; if (guard >= 500) bad.push("F: no ending " + p + "/" + run); for (const [, had] of supper || []) { alive++; if (!had) none++; } } }
  say(asked > 10, "F: the hour hardly came"); say(none / alive < 0.15, "F: " + none + " of " + alive + " had nothing after the crisis");
  return { bad: [...new Set(bad)], lines: lines.size, quiet, none, alive }; })())`, 110_000));
assert.deepEqual(out.bad, []);
console.log(`PASS whole stories: ${out.lines} lines for whoever you didn't go to; ${out.none} of ${out.alive} living crew had nothing after the crisis; quiet stories ${JSON.stringify(out.quiet)}`);
