// SUN-GABRIEL-TRIAL-01 and SUN-TWO-MEN-TRIAL-01 — the prisoner (src/gabriel.js), and a run that has him and the stowaway (src/two-men.js). Trials in a draft PR.
// Drives the real scripts, like sun-playerflow-nico-checks. Checks that:
//   1. with any company, and with nothing in the stores, every screen has a way on, and every answer goes on, keeps to the lengths and can be saved;
//   2. nobody dead or never aboard speaks or is named, and neither of the two says anything after he's dead;
//   3. whole runs play through, and every answer and every ending line is met; both men come only after a run with one of them, and on as many screens as one.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], met = {}, lines = new Set(), CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"], ALL = { ...NICO_ANSWERS, ...GABRIEL_ANSWERS, ...TWO_ANSWERS }; let answers = 0;
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n"), broken = t => /undefined|null|=>|\\[object|NaN|\\u2014/.test(t), words = t => t.trim().split(/\\s+/).length;
  const start = (o, flags) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); kill("rourke", "test");
    for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); state.flags.act1_left = "none"; state.flags.calls_left = "none"; Object.assign(state.flags, flags); delete state.flags.matter; };
  const COMPANY = { all: {}, early: { away: LATE }, few: { dead: ["lena", "mira", "elias"], away: ["jiro"] }, one: { dead: CREW.filter(w => w !== "sela" && !LATE.includes(w)), away: LATE }, last: { dead: CREW.filter(w => w !== "elias" && !LATE.includes(w)), away: LATE }, empty: { stats: { integrity: 9, supplies: 0, cohesion: 0 } } };
  const each = (key, list, more) => list.flatMap(v => (more || [{}]).map(m => ({ [key]: v, ...m }))), G = GABRIEL_ANSWERS, T = TWO_ANSWERS;
  const truth = list => G.gabriel_truth.flatMap(t => list.map(f => ({ gabriel_truth: t, ...f })));
  const one = { side_long: "gabriel" }, two = { side_long: "two_men", nico_one: "ducts", nico_seat: "full" };
  const was = {
    gabriel_found: truth([one]), gabriel_table: truth(each("gabriel_one", G.gabriel_one, [one])), gabriel_clue: truth(each("gabriel_one", ["out", "fed"], each("gabriel_seat", G.gabriel_seat, [one]))),
    gabriel_torch: truth(each("gabriel_one", ["out", "fed"], each("gabriel_two", G.gabriel_two, [{ ...one, gabriel_seat: "you" }, { ...one, gabriel_seat: "alone" }]))),
    gabriel_last: truth(each("gabriel_three", G.gabriel_three, [{ ...one, gabriel_one: "out", gabriel_seat: "you", gabriel_two: "asked", gabriel_who: "sela" }, { ...one, gabriel_one: "fed", gabriel_seat: "alone", gabriel_two: "quiet", gabriel_who: "sela" }])),
    gabriel_gone: truth([{ ...one, gabriel_one: "fed", gabriel_seat: "alone", gabriel_two: "quiet", gabriel_who: "sela", gabriel_three: "look", gabriel_end: "dead" }]),
    two_door: truth([two]), two_fire: truth(each("two_one", T.two_one, [two])), two_last: truth(each("two_two", T.two_two, [{ ...two, two_one: "out" }])),
    two_gone: truth([{ ...two, two_one: "in", two_two: "turn", nico_end: "lost" }, { ...two, two_one: "in", two_two: "go", gabriel_end: "dead" }]) };
  const PLACE = { gabriel_found: "transmission", gabriel_clue: "act2_spine_next", gabriel_torch: "faction_split", two_door: "act2_spine_next", two_fire: "faction_split" };
  const TOLD = /Elias used to feed|Elias's square letters|where Elias sat down|how many times Elias came/g; // what they remember of somebody dead
  const named = (t, at) => { for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " is there"); };
  const kept = () => JSON.stringify(Object.keys(ALL).map(k => state.flags[k] || ""));
  const lull = LATER_SCENES.lull.due; LATER_SCENES.lull.due = () => false; // an evening may stand in front of the same scene
  for (const [id, before] of Object.entries(was)) for (const flags of before) for (const [who, o] of Object.entries(COMPANY)) {
    if (flags.gabriel_who && !CREW.filter(w => !(o.dead || []).includes(w) && !(o.away || []).includes(w)).includes(flags.gabriel_who)) continue;
    if (id === "gabriel_found" && (o.dead || []).includes("elias")) { start(o, flags); document.getElementById("choices").children = []; state.scene = "status"; showScene("transmission"); if (state.scene !== "transmission") errors.push("the lockup without Elias"); continue; }
    if (id === "gabriel_table" && (o.dead || []).includes("elias")) continue; // he was alive a minute ago
    const at = id + " " + who + " " + JSON.stringify(flags), next = PLACE[id] || id;
    const go = () => { start(o, { ...flags, later_next: "act2_spine_next" }); document.getElementById("choices").children = []; state.scene = "status"; showScene(next); };
    go(); if (state.scene !== id) { errors.push(at + ": got " + state.scene); continue; }
    const t = text(); if (broken(t)) errors.push(at + ": broken text " + t); named(t.replace(TOLD, ""), at); if (id === "gabriel_gone" && /Gabriel:/.test(t)) errors.push(at + ": he speaks");
    const gone = id === "two_gone" ? (flags.nico_end === "lost" ? /Nico:/ : /Gabriel:/) : id === "gabriel_gone" ? /Gabriel:/ : null;
    const raw = scenes[id].text().split("\\n\\n"); if (raw.length > 8) errors.push(at + ": " + raw.length + " paragraphs"); if (gone && gone.test(raw.join(" "))) errors.push(at + ": a dead man speaks");
    for (const p of raw) if (/^[A-Z][a-z]+: /.test(p) && words(p) > 41) errors.push(at + ": a long line " + p); if (!/\\?$/.test(raw[raw.length - 1])) errors.push(at + ": no question at the end");
    for (const p of raw) if (/^Sela: /.test(p) && /[a-z]'(t|re|ve|ll|d|m)\\b/.test(p)) errors.push("Sela shortens a word: " + p);
    const list = scenes[id].choices; if (!list.length || list.some(c => !choiceIsOpen(c))) errors.push(at + ": a shut button");
    for (let n = 0; n < list.length; n++) { go(); const c = scenes[id].choices[n]; if (!choiceIsOpen(c)) continue;
      const said = [].concat(c.reply || []).map(r => r && r.who ? (isAlive(r.who) ? r.text : "") : r), reply = said.join(" "); if (!reply.trim() || broken(reply)) errors.push(at + ": broken reply to " + c.text); named((reply + c.text).replace(TOLD, ""), at + " " + c.text);
      if (said.length > 3) errors.push(at + ": a long reply to " + c.text); for (const p of said) if (/^[A-Z][a-z]+: /.test(p) && words(p) > 41) errors.push(at + ": a long line " + p); if (gone && gone.test(reply)) errors.push(at + ": a dead man answers");
      if (c.text.split(/[.?!](?:"| |$)/)[0].split(" ").length > 6) errors.push(at + ": a long button " + c.text);
      document.getElementById("choices").children = []; makeChoice(c); cancelCinematic(); answers++; for (const k of Object.keys(ALL)) if (state.flags[k]) (met[k] ||= {})[state.flags[k]] = 1;
      if (state.scene === id) errors.push(at + ": " + c.text + " stays");
      const scene = state.scene, flagsNow = kept(), save = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, save);
      if (!resumeGame() || state.scene !== scene || kept() !== flagsNow) errors.push(at + ": Continue lost something after " + c.text); }
  }
  LATER_SCENES.lull.due = lull;
  const line = (o, flags, what) => { start(o, flags); const l = guestsEndingLine(); if (!l || broken(l) || !endingLeftAboard("Still Burning").includes(l)) errors.push("no ending line: " + what); lines.add(l); if (o.dead) named(l, "ending " + what); };
  for (const t of G.gabriel_truth) { for (const end of G.gabriel_end) for (const letter of G.gabriel_letter) for (const o of [{}, { dead: ["elias"] }]) line(o, { ...one, gabriel_truth: t, gabriel_end: end, gabriel_letter: letter }, t + end);
    for (const end of T.two_end) for (const o of [{}, { dead: ["elias"] }]) line(o, { ...two, gabriel_truth: t, two_end: end, nico_end: "chair" }, t + end); }
  // On every sheet and in the big decisions.
  for (const end of ["", "stays", "dead"]) { start({}, { ...one, priority: "ration", gabriel_seat: "you", gabriel_truth: "knew", ...(end && { gabriel_end: end }) });
    for (const w of CREW) { const said = crewWord(w, "gabriel"); if (!said || broken(said) || said !== GABRIEL_WORDS[w][end === "dead" ? 1 : 0]) errors.push("nothing to say about him: " + w + " " + end); if (crewWord(w, "nico")) errors.push("Nico is known in Gabriel's run"); } }
  for (const id of Object.keys(GABRIEL_LINES)) { if (!scenes[id] || !scenes[id].choices) errors.push("no such screen: " + id); for (const flags of [{ ...one, gabriel_seat: "you" }, { ...two, two_one: "out" }, { ...two }, { side_long: "nico", nico_seat: "full" }]) { start({}, flags); const said = guestText(id, "One.\\n\\nTwo?"); if (said === "One.\\n\\nTwo?" || said.split("\\n\\n").length !== 3) errors.push(id + " forgets them " + JSON.stringify(flags)); }
    for (const flags of [{ ...one, gabriel_seat: "you", gabriel_end: "dead" }, { ...two, two_one: "in", nico_end: "lost" }, { ...two, two_one: "in", gabriel_end: "dead" }]) { start({}, flags); const said = guestText(id, "One.\\n\\nTwo?"); if (flags.gabriel_end && /Gabriel/.test(said) || flags.nico_end && /Nico:|Nico has/.test(said)) errors.push(id + ": a dead man"); } }
  // Both of them only after a run with one of them.
  let pairs = 0; for (let i = 0; i < 200; i++) { Math.random = seededRandom(i * 31 + 5); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic(); if (state.flags.side_long === "two_men") errors.push("both men in a first run");
    if (state.flags.side_long === "gabriel" && !state.flags.gabriel_truth) errors.push("no truth"); state.flags.sides_was = i % 2 ? "nico" : "gabriel"; drawBigOrders(); if (state.flags.side_long === "two_men") pairs++; }
  if (!pairs) errors.push("both men never come");
  const runs = { gabriel: 0, two_men: 0, sofa: 0, ends: {}, screens: {} }, LAST = { gabriel: "gabriel_torch", two_men: "two_fire" };
  for (let run = 0; run < 72; run++) { Math.random = seededRandom(9000 + run * 7919); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic();
    const side = ["gabriel", "two_men", "sofa"][run % 9 === 8 ? 2 : run % 2]; state.flags.side_long = side; if (side !== "sofa") gabrielDraw(); delete state.flags.matter; showScene("wake"); let seen = 0, prior = "";
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { const at = state.scene, page = text(); if (/^(nico_|gabriel_|two_(door|fire|last|gone)$)/.test(at)) { seen++; if (side === "sofa") errors.push("a guest in a run without one: " + at); } else if (gabrielDead() && /Gabriel:/.test(page) || nicoLost() && /Nico:/.test(page)) { if (!/_gone$/.test(prior) && !/_(torch|fire|fans)$/.test(prior)) errors.push("a dead man speaks in " + at); } prior = at; if (at === LAST[side]) runs[side]++;
      const open = scenes[at].choices.filter(choiceIsOpen); if (!open.length) { errors.push("run " + run + " stuck on " + at); break; } document.getElementById("choices").children = []; makeChoice(open[Math.floor(Math.random() * open.length)]); cancelCinematic(); }
    if (side !== "sofa") { runs.screens[side] = Math.max(runs.screens[side] || 0, seen); const e = side === "gabriel" ? state.flags.gabriel_end || "none" : state.flags.two_end || "none"; runs.ends[e] = (runs.ends[e] || 0) + 1; } }
  return { errors: [...new Set(errors)].slice(0, 25), answers, lines: lines.size, pairs, runs, left: Object.fromEntries(Object.entries({ ...G, ...T }).map(([k, v]) => [k, v.filter(x => !(met[k] || {})[x])])) };
})())`, 300_000));
assert.deepEqual(out.errors, []);
for (const [key, left] of Object.entries(out.left)) if (key !== "gabriel_who") assert.deepEqual(left, [], `${key}: never reached`);
assert.ok(out.runs.gabriel >= 24 && out.runs.two_men >= 24, `whole runs meet them: ${JSON.stringify(out.runs)}`);
assert.equal(out.runs.screens.gabriel, 5); assert.equal(out.runs.screens.two_men, 5);
console.log(`PASS sun-playerflow-two-men (${out.answers} answers, ${out.lines} ending lines, both men in ${out.pairs} of 200 later runs, whole runs ${JSON.stringify(out.runs)})`);
