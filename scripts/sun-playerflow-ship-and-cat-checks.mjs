// SUN-SHIP-MIND-TRIAL-01 and SUN-PAWS-TRIAL-01 — the ship as somebody (src/ship-mind.js), and the cat (src/paws.js). Trials in a draft PR.
// Drives the real scripts, like sun-playerflow-nico-checks. Checks that:
//   1. with any company, and with nothing in the stores, every screen has a way on, and every answer goes on, keeps to the lengths and can be saved;
//   2. nobody dead or never aboard speaks or is named, and the ship says nothing early about what it did at Tube 3;
//   3. whole runs play through and meet every screen, and every answer, ending line and big-decision line is met.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], met = {}, lines = new Set(), CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"], M = MIND_ANSWERS, P = PAWS_ANSWERS, ALL = { ...M, ...P }; let answers = 0;
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n"), broken = t => /undefined|null|=>|\\[object|NaN|\\u2014/.test(t), words = t => t.trim().split(/\\s+/).length;
  const start = (o, flags) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); kill("rourke", "test");
    for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); if (o.least) state.trust[o.least] = 1; state.flags.act1_left = "none"; state.flags.calls_left = "none"; Object.assign(state.flags, flags); delete state.flags.matter; };
  const COMPANY = { all: {}, early: { away: LATE }, few: { dead: ["lena", "mira", "elias"], away: ["jiro"] }, one: { dead: CREW.filter(w => w !== "sela" && !LATE.includes(w)), away: LATE }, last: { dead: CREW.filter(w => w !== "elias" && !LATE.includes(w)), away: LATE }, nobody: { dead: CREW.filter(w => !LATE.includes(w)), away: LATE }, empty: { stats: { integrity: 9, supplies: 0, cohesion: 0 } } };
  for (const w of CREW) COMPANY["least " + w] = { least: w };
  const each = (key, list, more) => list.flatMap(v => (more || [{}]).map(m => ({ [key]: v, ...m }))), mind = { side_long: "mind" }, paws = { side_long: "paws" };
  const was = { mind_one: [mind], mind_two: each("mind_one", M.mind_one, [mind]), mind_three: each("mind_one", M.mind_one, [mind]),
    mind_last: each("mind_three", M.mind_three, each("mind_one", M.mind_one, each("order_by", ["wait", "kane", "told"], [mind]))),
    paws_one: [paws], paws_name: each("paws_one", P.paws_one, [paws]), paws_two: each("paws_one", P.paws_one, each("paws_name", P.paws_name, [paws])),
    paws_three: each("paws_name", P.paws_name, [paws]), paws_last: each("paws_two", P.paws_two, each("paws_name", P.paws_name, [{ ...paws, paws_three: "tin" }])) };
  const PLACE = { mind_one: "transmission", mind_two: "act2_spine_next", mind_three: "faction_split", mind_last: "sun_payoff", paws_one: "transmission", paws_two: "act2_spine_next", paws_three: "faction_split", paws_last: "sun_payoff" };
  const named = (t, at) => { for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b", "i").test(t.replace(/E\\. KANE|TELL SELA/g, ""))) errors.push(at + ": " + w + " is there"); };
  const kept = () => JSON.stringify(Object.keys(ALL).map(k => state.flags[k] || "")), lull = LATER_SCENES.lull.due; LATER_SCENES.lull.due = () => false;
  for (const [id, before] of Object.entries(was)) for (const flags of before) for (const [who, o] of Object.entries(COMPANY)) {
    if (/^least/.test(who) && id !== "mind_two") continue;
    const at = id + " " + who + " " + JSON.stringify(flags), next = PLACE[id] || id;
    const go = () => { start(o, { ...flags, later_next: "act2_spine_next" }); document.getElementById("choices").children = []; state.scene = "status"; showScene(next); };
    go(); if (id === "mind_two" && who === "nobody") { if (state.scene === id) errors.push("the ship has overheard nobody"); continue; }
    if (state.scene !== id) { errors.push(at + ": got " + state.scene); continue; }
    const t = text(); if (broken(t)) errors.push(at + ": broken text " + t); named(t, at);
    const raw = scenes[id].text().split("\\n\\n"); if (raw.length > 7) errors.push(at + ": " + raw.length + " paragraphs");
    if (id !== "mind_last" && /TUBE|Tube 3/.test(raw.join(" "))) errors.push(at + ": it gives the door away");
    for (const p of raw) { if (words(p) > 41) errors.push(at + ": a long paragraph " + p); if (/^Sela: /.test(p) && /[a-z]'(t|re|ve|ll|d|m)\\b/.test(p)) errors.push("Sela shortens a word: " + p); }
    const q = raw[raw.length - 1]; if (!/\\?$/.test(q) || words(q) > 20) errors.push(at + ": the question " + q);
    const list = scenes[id].choices; if (list.length !== 3 || list.some(c => !choiceIsOpen(c))) errors.push(at + ": a shut button");
    for (let n = 0; n < list.length; n++) { go(); const c = scenes[id].choices[n];
      const said = [].concat(c.reply || []).map(r => r && r.who ? (isAlive(r.who) ? r.text : "") : r), reply = said.join(" "); if (!reply.trim() || broken(reply)) errors.push(at + ": broken reply to " + c.text); named(reply + c.text, at + " " + c.text);
      if (said.length > 3) errors.push(at + ": a long reply to " + c.text); for (const p of said) { if (words(p) > 45) errors.push(at + ": a long line " + p); if (/^Sela: /.test(p) && /[a-z]'(t|re|ve|ll|d|m)\\b/.test(p)) errors.push("Sela shortens a word: " + p); }
      if (c.text.split(/[.?!](?:"| |$)/)[0].split(" ").length > 6) errors.push(at + ": a long button " + c.text); if (/\\d/.test(c.text) && !/212/.test(c.text)) errors.push(at + ": a number on " + c.text);
      document.getElementById("choices").children = []; makeChoice(c); cancelCinematic(); answers++; for (const k of Object.keys(ALL)) if (state.flags[k]) (met[k] ||= {})[state.flags[k]] = 1;
      if (state.scene === id) errors.push(at + ": " + c.text + " stays");
      const scene = state.scene, flagsNow = kept(), save = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, save);
      if (!resumeGame() || state.scene !== scene || kept() !== flagsNow) errors.push(at + ": Continue lost something after " + c.text); }
  }
  LATER_SCENES.lull.due = lull;
  const line = (o, flags) => { start(o, flags); const l = guestsEndingLine(), what = JSON.stringify(flags); if (!l || broken(l) || !endingLeftAboard("Still Burning").includes(l)) errors.push("no ending line: " + what); lines.add(l); named(l, "ending " + what); };
  for (const o of [{}, COMPANY.nobody]) { for (const end of ["", ...M.mind_end]) for (const three of M.mind_three) line(o, { ...mind, mind_one: "doors", mind_three: three, ...(end && { mind_end: end }) });
    for (const end of ["", ...P.paws_end]) for (const three of P.paws_three) for (const name of P.paws_name) line(o, { ...paws, paws_name: name, paws_three: three, ...(end && { paws_end: end }) }); }
  for (const w of CREW) { start({}, { ...mind, mind_one: "doors", priority: "ration" }); const a = crewWord(w, "mind"); state.flags.mind_three = "cut"; const b = crewWord(w, "mind"); start({}, { ...paws, paws_name: "crumb", priority: "ration" }); const c = crewWord(w, "paws"); if (!a || !b || a === b || !c || crewWord(w, "mind")) errors.push("nothing to say: " + w); }
  for (const [known, all] of [[{ ...mind, mind_one: "doors" }, MIND_LINES], [{ ...paws, paws_name: "crumb" }, PAWS_LINES]]) for (const id of Object.keys(all)) { if (!scenes[id] || !scenes[id].choices) errors.push("no such screen: " + id); start({}, known); if (guestText(id, "One.\\n\\nTwo?").split("\\n\\n").length !== 3) errors.push(id + " forgets them"); start({}, { side_long: "sofa" }); if (guestText(id, "One.\\n\\nTwo?") !== "One.\\n\\nTwo?") errors.push(id + ": a guest in a run without one"); }
  start({}, { ...mind, mind_one: "doors", mind_three: "cut" }); if (guestText("faction_split", "One.\\n\\nTwo?") !== "One.\\n\\nTwo?") errors.push("it talks after the cut");
  const runs = { mind: {}, paws: {}, sofa: 0 };
  for (let run = 0; run < 60; run++) { Math.random = seededRandom(7000 + run * 7919); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic();
    const side = ["mind", "paws", "sofa"][run % 9 === 8 ? 2 : run % 2]; state.flags.side_long = side; delete state.flags.matter; showScene("wake");
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { const at = state.scene, mine = at.match(/^(mind|paws)_/); if (mine) { if (mine[1] !== side) errors.push("a guest in a run without one: " + at); else runs[side][at] = (runs[side][at] || 0) + 1; } if (side === "paws" && /^cat(_late)?$/.test(at)) errors.push("two stories of a cat");
      const open = scenes[at].choices.filter(choiceIsOpen); if (!open.length) { errors.push("run " + run + " stuck on " + at); break; } document.getElementById("choices").children = []; makeChoice(open[Math.floor(Math.random() * open.length)]); cancelCinematic(); }
    if (side === "sofa") runs.sofa++; }
  return { errors: [...new Set(errors)].slice(0, 25), answers, lines: lines.size, runs, left: Object.fromEntries(Object.entries(ALL).map(([k, v]) => [k, v.filter(x => !(met[k] || {})[x])])) };
})())`, 300_000));
assert.deepEqual(out.errors, []);
for (const [key, left] of Object.entries(out.left)) assert.deepEqual(left, [], `${key}: never reached`);
for (const id of ["mind_one", "mind_two", "mind_three", "mind_last"]) assert.ok(out.runs.mind[id] >= 8, `whole runs meet ${id}: ${JSON.stringify(out.runs)}`);
for (const id of ["paws_one", "paws_name", "paws_two", "paws_three", "paws_last"]) assert.ok(out.runs.paws[id] >= 8, `whole runs meet ${id}: ${JSON.stringify(out.runs)}`);
console.log(`PASS sun-playerflow-ship-and-cat (${out.answers} answers, ${out.lines} ending lines, whole runs ${JSON.stringify(out.runs)})`);
