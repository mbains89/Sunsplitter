// SUN-NICO-TRIAL-01 — the stowaway, a guest in some runs (src/nico.js). A trial in a draft PR. Drives the real scripts. Checks that:
//   1. with any company, and with nothing in the stores, every screen has a way on, and every answer goes on, pays what it says and can be saved;
//   2. nobody dead or never aboard speaks or is named, and Nico says nothing after he's dead;
//   3. whole runs that have him play through, and every answer and every ending line of his is met; a run without him never sees him.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], met = {}, lines = new Set(), CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"]; let answers = 0;
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n"), broken = t => /undefined|null|=>|\\[object|NaN|\\u2014/.test(t);
  const start = (o, flags) => { cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: true, slot: 1 }); cancelCinematic(); kill("rourke", "test");
    for (const w of LATE) if (!(o.away || []).includes(w)) state.recovered[w] = true; for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }, o.stats); state.flags.act1_left = "none"; state.flags.calls_left = "none"; Object.assign(state.flags, { side_long: "nico" }, flags); delete state.flags.matter; };
  const COMPANY = { all: {}, early: { away: LATE }, few: { dead: ["lena", "mira", "elias"], away: ["jiro"] }, one: { dead: CREW.filter(w => w !== "sela" && !LATE.includes(w)), away: LATE }, empty: { stats: { integrity: 9, supplies: 0, cohesion: 0 } } };
  const was = { nico_found: [{}], nico_table: NICO_ANSWERS.nico_one.map(v => ({ nico_one: v })), nico_heard: [{ nico_one: "bought", nico_seat: "full" }],
    nico_fans: [["bought", "full"], ["ducts", "full"], ["breakfast", "half"]].flatMap(([a, b]) => NICO_ANSWERS.nico_two.map(c => ({ nico_one: a, nico_seat: b, nico_two: c }))),
    nico_last: NICO_ANSWERS.nico_two.map(c => ({ nico_one: "ducts", nico_seat: "full", nico_two: c, nico_three: "in" })), nico_gone: [{ nico_one: "bought", nico_seat: "full", nico_two: "kept", nico_three: "in", nico_end: "lost" }] };
  const named = (t, at) => { for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " is there"); };
  const lull = LATER_SCENES.lull.due; LATER_SCENES.lull.due = () => false; // an evening may stand in front of the same scene
  for (const [id, before] of Object.entries(was)) for (const flags of before) for (const [who, o] of Object.entries(COMPANY)) {
    const at = id + " " + who + " " + JSON.stringify(flags), next = id === "nico_found" ? "transmission" : id === "nico_heard" ? "act2_spine_next" : id === "nico_fans" ? "faction_split" : id;
    const go = () => { start(o, { ...flags, later_next: "act2_spine_next" }); document.getElementById("choices").children = []; state.scene = "status"; showScene(next); };
    go(); if (state.scene !== id) { errors.push(at + ": got " + state.scene); continue; }
    const t = text(); if (broken(t)) errors.push(at + ": broken text " + t); named(t.replace(/Elias carried/g, ""), at); if (id === "nico_gone" && /Nico:/.test(t)) errors.push(at + ": he speaks");
    const list = scenes[id].choices; if (!list.some(choiceIsOpen)) errors.push(at + ": no way on"); if (!scenes[id].choices.length) errors.push(at + ": no buttons");
    for (let n = 0; n < list.length; n++) { go(); const c = scenes[id].choices[n]; if (!choiceIsOpen(c)) continue;
      const reply = [].concat(c.reply || []).map(r => r && r.who ? (isAlive(r.who) ? r.text : "") : r).join(" "); if (!reply.trim() || broken(reply)) errors.push(at + ": broken reply to " + c.text); named(reply + c.text, at + " " + c.text);
      if (reply && [].concat(c.reply).length > 3) errors.push(at + ": a long reply"); if (c.text.split(/[.?!](?:"| |$)/)[0].split(" ").length > 6) errors.push(at + ": a long button " + c.text);
      document.getElementById("choices").children = []; makeChoice(c); cancelCinematic(); answers++; for (const k of Object.keys(NICO_ANSWERS)) if (state.flags[k]) (met[k] ||= {})[state.flags[k]] = 1;
      if (state.scene === id) errors.push(at + ": " + c.text + " stays");
      const scene = state.scene, flagsNow = JSON.stringify(Object.keys(NICO_ANSWERS).map(k => state.flags[k] || "")); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw);
      if (!resumeGame() || state.scene !== scene || JSON.stringify(Object.keys(NICO_ANSWERS).map(k => state.flags[k] || "")) !== flagsNow) errors.push(at + ": Continue lost something after " + c.text); }
  }
  LATER_SCENES.lull.due = lull;
  for (const end of NICO_ANSWERS.nico_end) { start({}, { nico_end: end }); const line = guestsEndingLine(); if (!line || !endingLeftAboard("Still Burning").includes(line)) errors.push("no ending line: " + end); lines.add(line); }
  // Outside his own scenes: on every sheet, at the last supper and on the shelf, in a run that has him, and in no other.
  for (const end of ["", "chair", "lost"]) { start({}, { priority: "ration", nico_one: "ducts", nico_seat: "full", nico_two: "kept", nico_three: "in", ...(end && { nico_end: end }) });
    for (const w of CREW) { const said = crewWord(w, "nico"); if (!said || broken(said) || said !== NICO_WORDS[w][end === "lost" ? 1 : 0]) errors.push("nothing to say about him: " + w + " " + end); if (w === "sela" && /[a-z]'(t|s|re|ve|ll|d|m)\\b/.test(said.replace(/somebody's/, ""))) errors.push("Sela shortens a word"); }
    if (!/Nico/.test(guestText("faction_split", "One.\\n\\nTwo?")) || !/Two\\?$/.test(guestText("faction_split", "One.\\n\\nTwo?"))) errors.push("the supper forgets him"); if (KEEPSAKES.filter(k => k[1](state.flags) && /each tin/.test(k[2])).length > 1) errors.push("two tins"); }
  start({}, { side_long: "sofa", priority: "ration" }); if (crewWord("lena", "nico") || guestText("faction_split", "x") !== "x") errors.push("he's known in a run without him");
  const runs = { runs: 0, found: 0, heard: 0, fans: 0, ends: {} };
  for (let run = 0; run < 48; run++) { Math.random = seededRandom(4000 + run * 7919); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic();
    const his = run % 6 !== 5; if (his) { state.flags.side_long = "nico"; delete state.flags.matter; } else if (state.flags.side_long === "nico") continue; showScene("wake"); let lost = false;
    for (let i = 0; i < 500 && state.scene !== "ending_check"; i++) { const at = state.scene, page = text(); if (/^nico_/.test(at)) { if (!his) errors.push("he's in a run without him"); if (/found|heard|fans/.test(at)) runs[at.slice(5)]++; } if (lost && /Nico:/.test(page) && at !== "nico_gone") errors.push("he speaks after he's dead, in " + at);
      const open = scenes[at].choices.filter(choiceIsOpen); if (!open.length) { errors.push("run " + run + " stuck on " + at); break; } document.getElementById("choices").children = []; makeChoice(open[Math.floor(Math.random() * open.length)]); cancelCinematic(); if (at === "nico_gone") lost = true; }
    if (his) { runs.runs++; const e = state.flags.nico_end || "none"; runs.ends[e] = (runs.ends[e] || 0) + 1; } }
  return { errors: [...new Set(errors)].slice(0, 25), answers, lines: lines.size, runs, left: Object.fromEntries(Object.entries(NICO_ANSWERS).map(([k, v]) => [k, v.filter(x => !(met[k] || {})[x])])) };
})())`, 300_000));
assert.deepEqual(out.errors, []);
for (const [key, left] of Object.entries(out.left)) if (key !== "nico_who") assert.deepEqual(left, [], `${key}: never reached`);
assert.equal(out.lines, 4);
assert.ok(out.runs.found >= 36 && out.runs.fans >= 25, `whole runs meet him: ${JSON.stringify(out.runs)}`);
console.log(`PASS sun-playerflow-nico (${out.answers} answers, whole runs ${JSON.stringify(out.runs)})`);
