// SUN-CRISIS-BRANCHES-01 (L-066) — a branch opens one more way through the crisis: src/scenes-101.js.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each branch opens its own way in each crisis, and a run without it is not offered it;
//   2. every way pays what its hub says, goes on through both of its answers to the after-scene, which says something of
//      its own, and keeps a made promise to Tomas; What Remains names it; a save made inside it survives Continue;
//   3. nobody dead or never aboard is named, except the one who was left, in the Commander's own mind;
//   4. no run is offered more than two of them, nor a crew of one any.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = []; let answers = 0;
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const text = () => document.getElementById("story").innerHTML.replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const show = id => { document.getElementById("choices").children = []; state.scene = "status"; showScene(id); };
  const pick = c => { document.getElementById("choices").children = []; makeChoice(c); };
  const start = (path, o = {}) => { cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); state.crisisPath = path;
    for (const w of LATE) if (w !== o.left) state.recovered[w] = true; if (o.left) kill(o.left, LEFT_CAUSE[o.left]); for (const w of o.dead || []) kill(w, "test");
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80, survivors: 9 }); Object.assign(state.flags, o.flags); state.promises.tomas = "made"; };
  const broken = t => /undefined|null|\\[object|NaN|=>|\\u2014/.test(t);
  const WAYS = { breath: { left: "breath_alone", dawn: "breath_oneroom", tug: "breath_bled" }, custody: { left: "custody_alone", dawn: "custody_steam", tug: "custody_shares" } };
  const RUNS = [["left", { left: "tomas" }], ["left", { left: "jiro" }], ["left", { left: "vess" }], ["dawn", { flags: { dawn_end: "hand" } }], ["dawn", { flags: { dawn_end: "stripped" } }],
    ["tug", { flags: { tug: "berthed", tug_with: "amara", tug_tree: "bay" } }], ["tug", { flags: { tug: "stripped", tug_with: "mira", tug_tree: "bunk" } }], ["tug", { flags: { tug: "answered", tug_with: "lena", tug_tree: "table", tug_end: "planted" } }]];
  const offered = path => scenes[path + "_hub"].choices.map(c => c.next).filter(n => Object.values(WAYS[path]).includes(n));
  for (const path of ["breath", "custody"]) {
    start(path); if (offered(path).length) errors.push(path + ": offered to a run with no branch");
    start(path, { flags: { tug: "shut" } }); if (offered(path).length) errors.push(path + ": a tug that was never opened teaches nothing");
    start(path, { left: "tomas", flags: { dawn_end: "hand", tug: "berthed" } }); if (offered(path).join() !== [WAYS[path].left, WAYS[path].dawn].join()) errors.push(path + ": more than two, or the wrong two: " + offered(path));
    start(path, { left: "tomas", dead: ["lena", "elias", "mira", "amara", "sela", "jiro"], flags: { dawn_end: "hand", tug: "berthed" } }); if (offered(path).length) errors.push(path + ": offered to a crew of one");
    for (const [branch, o] of RUNS) for (const dead of [[], ["lena"], ["elias"], ["mira"], ["amara"], ["sela"], ["tomas"], ["jiro"], ["lena", "elias", "mira", "amara", "sela"], ["elias", "tomas", "jiro", "amara"]]) {
      if (o.left && dead.includes(o.left)) continue; const id = WAYS[path][branch], at = id + " " + JSON.stringify(o) + " without " + dead;
      const go = () => { start(path, { ...o, dead }); show(path + "_hub"); };
      const names = (t, where) => { for (const w of CREW) if (!isAlive(w) && w !== o.left && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) errors.push(at + ": " + w + " in " + where); if (broken(t)) errors.push(at + ": broken text in " + where); };
      go(); if (offered(path).join() !== id) { errors.push(at + ": offered " + offered(path)); continue; } names(text(), "the hub");
      for (const n of [0, 1]) { go(); const c = scenes[path + "_hub"].choices.find(x => x.next === id), before = [state.integrity, state.supplies, state.cohesion, state.embryos]; pick(c);
        if (state.scene !== id) { errors.push(at + ": went to " + state.scene); break; }
        const paid = ["integrity", "supplies", "cohesion", "embryos"].map((k, i) => state[k] - before[i] - ((c.effects || {})[k] || 0)); if (paid.some(Boolean)) errors.push(at + ": paid something else " + paid);
        names(text(), id); if (o.left && !/don|lamp|fours|interval|good night|four little|politely/.test(text())) errors.push(at + ": nothing of the one who was left");
        const seen = text(), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); document.getElementById("choices").children = []; if (!resumeGame() || state.scene !== id) errors.push(at + ": Continue failed"); else if (!seen.includes(text().trim())) errors.push(at + ": Continue changed the page");
        const a = scenes[id].choices; if (a.length !== 2 || a.some(x => x.effects || x.requires || x.next !== path + "_after")) errors.push(at + ": an answer costs or strays");
        const parts = [].concat(a[n].reply).filter(p => typeof p === "string" || isAlive(p.who)).map(p => p.text || p); if (!parts.length) errors.push(at + ": no reply to answer " + n); names(parts.join(" "), "answer " + n); names(a[n].text, "answer " + n);
        pick(a[n]); answers++; if (state.scene !== path + "_after") errors.push(at + ": answer went to " + state.scene); names(text(), "after");
        const line = CRISIS_WAY_AFTER[state.flags[path + "_answer"]][path]; if (!text().includes(line.slice(0, 40))) errors.push(at + ": the after-scene does not say what was done");
        if (isAlive("tomas") && state.promises.tomas !== "kept") errors.push(at + ": Tomas's promise is " + state.promises.tomas);
        if (!/^At|^The/.test(whatRemainsCrisisFact() || "")) errors.push(at + ": What Remains has no line"); }
    } }
  for (const answer of ["alone", "steam", "shares"]) { start("custody", { flags: { custody_answer: answer } }); state.romance.sela = true; state.promises.sela = "kept"; show("custody_after"); if (!text().includes("I will not make the offer")) errors.push(answer + ": Sela does not close her offer"); }
  return { errors: [...new Set(errors)].slice(0, 25), answers };
})())`, 300_000));
assert.deepEqual(out.errors, []);
console.log(`PASS sun-playerflow-crisis-branches (${out.answers} answers)`);
