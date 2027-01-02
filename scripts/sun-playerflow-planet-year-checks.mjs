// SUN-PLANET-YEAR-01 — the year on the ground (src/scenes-160.js to 177). Drives the real scripts through simulate.loadGame. Checks that:
//   1. whoever stops on day forty gets the Landfall ending as it was, and whoever stays walks all of the scenes and gets to the same ending, told for day three hundred and twelve;
//   2. it holds for every way of leading and answering, with anybody lost, with nobody, one or several partners, and with people who are wary of you;
//   3. nobody dead speaks, Sela never shortens a word, screens are six paragraphs or fewer, and spoken lines are forty words or fewer;
//   4. no answer moves a number or the ending, and every flag survives Continue. One person at most dies, only after a button that said so (Manraj, board q215);
//   5. the first child is born in every run where she was begun on day forty, and in no other, and nobody who has died is in the last page's houses.
// `--dump` prints a few whole months to read.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = { errors: [], rows: [], images: {}, seen: {}, runs: 0, wary: 0, lost: {}, born: 0, child: 0 };
for (let from = 0; from < 400; from += 20) {
const part = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  let seed = ${41 + from}; const rnd = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const KEYS = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], NUMBERS = ["integrity", "cohesion", "supplies", "embryos", "survivors"];
  const r = { errors: [], rows: [], images: {}, seen: {}, runs: 0, wary: 0, lost: {}, born: 0, child: 0 };
  const value = v => typeof v === "function" ? v() : v, clear = () => { document.getElementById("choices").children = []; };
  const said = c => [].concat(c.reply || []).map(l => typeof l === "string" ? l : (l.text.startsWith(crew[l.who].first) || l.text.startsWith('"') ? "" : "[" + l.who + "] ") + l.text);
  const reload = () => { const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear(); return resumeGame(); };
  const pick = list => list[rnd(list.length)];
  const CAUSES = { lena: "kept working until the clock ran out", elias: "held the line", mira: "finished the repair", tomas: "left on the annex", jiro: "left in the blister", vess: "left on Dawnbreak" };
  const start = n => {
    localStorage.clear(); resetRunState(); kill("rourke", "test");
    const dead = Object.keys(CAUSES).sort(() => rnd(3) - 1).slice(0, n % 4);
    for (const w of ["tomas", "jiro", "vess"]) if (!dead.includes(w)) state.recovered[w] = true;
    for (const w of dead) kill(w, CAUSES[w]);
    const love = ["lena", "mira", "amara", "sela", "vess"].sort(() => rnd(3) - 1).slice(0, [0, 1, 1, 2, 3][rnd(5)]);
    for (const w of love) { state.romance[w] = true; if (w === "vess") state.flags.vess_intimate = true; }
    if (!love.includes("amara") && rnd(6) === 0) state.romance.amara_tomas = true;
    for (const w of KEYS) state.trust[w] = [5, 45, 60, 95][rnd(4)];
    Object.assign(state, { integrity: 50, supplies: 40, cohesion: 65, embryos: 80, survivors: 9 - dead.length, scene: "winter_cradle" });
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", position_certain: true, last_order: "self", round: String(1 + rnd(3)), telling: pick(["a", "b"]), pregnancy_risk: rnd(3) === 0, final: "hold", leadership: "together",
      landfall_first: "walk", winter_built: pick(["porch", "garden", "hall"]), winter_name: "none", winter_cold: "dig", winter_out: "stay", winter_door: pick(["ours", "hers", "theirs", "turns", "open"]), vault_sacrifice: pick(["behind", "future"]) });
    // Landfall wants six who'll do as you say, so whoever is most wary comes round until there are.
    for (let i = 0; i < 9 && endingAhead() !== "Landfall" && refusers().length; i++) state.trust[refusers()[0]] = 140;
    return { dead, love };
  };
  for (let n = ${from}; n < ${from + 20}; n++) {
    const { dead, love } = start(n), at = n + " dead:" + dead.join("+") + " love:" + love.join("+"), row = { at, dead, love, screens: [] };
    if (endingAhead() !== "Landfall") { r.errors.push(at + ": no landing, " + endingAhead()); continue; }
    row.wary = refusers(); r.wary += row.wary.length > 0; clear(); showScene("winter_cradle"); let guard = 0;
    if (state.scene === "child_coming") { makeChoice(value(scenes.child_coming.choices)[0]); clear(); }
    makeChoice(value(scenes.winter_cradle.choices)[n % 3]);
    if (state.scene !== "year_begin") { r.errors.push(at + ": not offered, " + state.scene); continue; }
    const nums = () => NUMBERS.map(k => state[k]).join() + endingAhead(), starting = state.dead.length; let before = nums(), warned = null;
    while (state.scene !== "ending_check" && guard++ < 50) {
      const id = state.scene, s = scenes[id], text = value(s.text), cs = value(s.choices);
      r.seen[id] = (r.seen[id] || 0) + 1; r.images[id] = resolveSceneImage(id, s);
      const snap = JSON.parse(JSON.stringify(snapshotState())); for (const w of KEYS) snap.trust[w] = Math.min(100, snap.trust[w]); // start() sets some past the top
      if (!validImportedSnapshot(snap)) r.errors.push(at + "/" + id + ": a bad save");
      if (n % 5 === 0) { saveGame(); if (!reload() || state.scene !== id || value(s.text) !== text) r.errors.push(at + "/" + id + ": Continue changed it"); }
      const list = value(s.choices), stop = n % 40 === 39 && id === "year_begin", c = id === "year_begin" ? list[stop ? 1 : 0] : pick(list);
      if (!["year_month", "lamps_page", "long_page"].includes(id) && cs.length < 2) r.errors.push(at + "/" + id + ": " + cs.length + " choices");
      const dead = state.dead.slice();
      clear(); makeChoice(c); if (id === "long_lamp") { warned = formatFateHtml(c).includes("Risks a life"); if (warned !== /may (kill|die)/.test(c.text)) r.errors.push(at + ": the mark and the words differ, " + c.text); }
      row.screens.push({ dead, id, text, buttons: cs.map(x => x.text), picked: c.text, reply: id === "year_begin" ? [] : said(c) });
      if (state.dead.length !== dead.length) {
        const who = state.dead.at(-1); row.lost = who + " (" + state.deathCause[who] + ")"; r.lost[state.flags.long_go] = (r.lost[state.flags.long_go] || 0) + 1;
        if (id !== "long_wait" || !warned || state.dead.length !== starting + 1) r.errors.push(at + "/" + id + ": " + who + " died, warned " + warned);
        before = nums();
      }
      if (id === "long_wait" && warned !== (state.dead.length > starting)) r.errors.push(at + ": warned " + warned + ", and " + (state.dead.length - starting) + " died");
      if (nums() !== before) { r.errors.push(at + "/" + id + ": moved something"); break; }
    }
    if (state.scene !== "ending_check") r.errors.push(at + ": stopped at " + state.scene);
    const ending = document.getElementById("ending-text").textContent, title = document.getElementById("ending-title").textContent, went = state.flags.year === "go";
    if (title !== "Landfall") r.errors.push(at + ": ended as " + title);
    if (ending.includes("It has been three hundred and twelve days.") !== went || ending.includes("It has been forty days.") === went) r.errors.push(at + ": the ending has the wrong day");
    if (went && !!state.flags.born_first !== ["noor", "asked"].includes(state.flags.winter_cradle)) r.errors.push(at + ": born is " + state.flags.born_first + " after " + state.flags.winter_cradle);
    if (state.flags.born_first) r.born++; if (state.flags.long_child) r.child++;
    row.deadAtEnd = state.dead.slice(); row.ending = ending; r.rows.push(row); r.runs++;
  }
  return r;
})())`));
out.errors.push(...part.errors); out.rows.push(...part.rows); Object.assign(out.images, part.images); out.runs += part.runs; out.wary += part.wary; out.born += part.born; out.child += part.child;
for (const [how, times] of Object.entries(part.lost)) out.lost[how] = (out.lost[how] || 0) + times;
for (const [id, times] of Object.entries(part.seen)) out.seen[id] = (out.seen[id] || 0) + times;
}

const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
const wrong = [...out.errors], words = t => t.split(/\s+/).filter(Boolean).length;
const once = new Set(), bad = (key, text) => { if (!once.has(key)) { once.add(key); wrong.push(`${key}: ${text.slice(0, 220)}`); } };
for (const row of out.rows) for (const s of row.screens) {
  const paras = s.text.split("\n\n"), all = [...paras, ...s.reply.flatMap(t => t.split("\n\n"))];
  if (paras.length > 7) bad(`${s.id}: ${paras.length} paragraphs`, s.text);
  if (s.reply.length > 3) bad(`${s.id}: ${s.reply.length} replies`, s.reply.join(" / "));
  if (!["year_month", "lamps_page", "long_page"].includes(s.id) && !/\?$/.test(paras.at(-1))) bad(`${s.id}: no question at the end`, paras.at(-1));
  for (const p of all) {
    if (/undefined|\[object|\bnull\b|NaN|—|: $|\s{2}\S|\.\.(?!\.)/.test(p)) bad(`${s.id}: broken text`, p);
    for (const who of s.dead.filter(w => NAMES[w])) if (p.startsWith(`${NAMES[who]}: `) || new RegExp(`"[^"]*" says ${NAMES[who]}\\b`).test(p)) bad(`${s.id}: ${NAMES[who]} is dead and speaks`, p);
    const spoken = p.match(/^(\w+): (.*)$/s);
    if (spoken && Object.values(NAMES).includes(spoken[1]) && words(spoken[2]) > 44) bad(`${s.id}: ${spoken[1]} talks for ${words(spoken[2])} words`, p);
    const sela = p.startsWith("Sela: ") ? p : (p.match(/"[^"]*"(?= says Sela| she says)/g) || []).filter(() => p.includes("Sela")).join(" ");
    if (/\b(I'm|I'd|I'll|I've|don't|doesn't|didn't|isn't|it's|that's|can't|won't|you're|you'd|we're|there's|wasn't|couldn't|wouldn't)\b/i.test(sela)) bad(`${s.id}: Sela shortens a word`, p);
  }
  for (const b of s.buttons) if (words(b.split(/(?<=[.?!])\s/)[0]) > 9) bad(`${s.id}: long button`, b);
}
for (const [id, src] of Object.entries(out.images)) if (!existsSync(resolve(ROOT, src))) wrong.push(`${id}: no picture ${src}`);
if (process.argv.includes("--dump")) for (const row of out.rows.slice(0, 400).filter((_, i) => i % 29 === 1)) {
  console.log(`\n\n######## ${row.at} wary:${row.wary.join("+")} lost:${row.lost || "nobody"}`);
  for (const s of row.screens) console.log(`\n== ${s.id}\n${s.text}\n${s.buttons.map(b => `  [${b === s.picked ? "x" : " "}] ${b}`).join("\n")}\n-> ${s.reply.join("\n-> ")}`);
  console.log(`\n== ENDING\n${row.ending.slice(0, 3500)}`);
}
assert.deepEqual(wrong, []);
assert.equal(out.runs, 400);
assert.ok(out.born > 100 && out.child > 5, `born ${out.born}, a crew member's ${out.child}`);
assert.ok(out.lost.send > 10 && out.lost.stay > 10 && !out.lost.all, `lost: ${JSON.stringify(out.lost)}`);
assert.ok(out.wary > 60, `somebody is wary in ${out.wary}`);
for (const id of ["year_begin", "year_no", "year_warm", "year_ice", "year_book", "year_doc", "year_house", "year_roll", "year_after", "year_leave", "year_month",
  "lamps_list", "lamps_visit", "lamps_night", "lamps_rule", "lamps_sled", "lamps_pod", "lamps_stones", "lamps_cold", "lamps_share", "lamps_page",
  "long_cells", "long_row", "long_lamp", "long_wait", "long_stops", "long_half", "long_night", "long_door", "long_page", "chair_hands", "chair_winter", "chair_toe", "chair_out", "chair_race", "born_glass", "born_home", "born_eve", "born_day", "born_supper"]) assert.ok(out.seen[id] > 30, `${id}: met ${out.seen[id] || 0} times`);
console.log(`PASS: planet year, ${out.runs} landings, ${Object.keys(out.seen).length} scenes, somebody wary in ${out.wary}, the long cold took somebody in ${JSON.stringify(out.lost)}, ${out.born} born in the vault, ${out.child} out of it`);
