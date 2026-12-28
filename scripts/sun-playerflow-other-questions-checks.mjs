#!/usr/bin/env node
// SUN-OTHER-QUESTIONS-01 (L-067): the signal and the voice in the vault ask something else in a run told the first way.
//   1. only in that telling; an older save and the other telling are asked as they were;
//   2. every order has the price, the flag, the gate and the exit that it had; a save made there opens there again;
//   3. nobody dead is named or speaks, whoever is missing; Sela never shortens a word; coming back from Elias's file fits;
//   4. SUN-OTHER-OPENING-01: Lena, Elias and the vault are met another way too, with every past and every end that Rourke had;
//   5. SUN-OTHER-MIDDLE-01: so do Elias in the blister and Vess on the radio; her answer comes back;
//   6. the endings know what the voice was told, and it asks once more after a landing.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStressRuntime } from "./sun-stress/runtime.mjs";

const rt = createStressRuntime(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "amara", "sela"], IDS = ["transmission", "vault_voice", "lead_prompt", "vess_signal"], prose = [];
  const start = ({ telling = "a", dead = [], flags = {} } = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test"); Object.assign(state, { integrity: 60, supplies: 60, cohesion: 60 }); state.trust.mira = 60;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", leadership: "watch" }, flags); if (telling) state.flags.telling = telling; for (const who of dead) kill(who, "test"); state.scene = "aftermath";
  };
  const textOf = id => { const t = scenes[id].text; return String(typeof t === "function" ? t() : t); };
  const rule = c => JSON.stringify([c.next, c.effects, Object.entries(c.flag || {}).filter(([k]) => !k.startsWith("said_")), c.requires, c.alive, c.lean, c.trust, c.affinity]);
  const NEW = { transmission: "middle of the table with a wet finger", vault_voice: "Have we arrived?", lead_prompt: "WHO SAID YOU COULD", vess_signal: "State what I'd cost you." };
  for (const id of IDS) {
    const read = o => { start(o); state.scene = id; return textOf(id); };
    if (!read().includes(NEW[id])) errors.push(id + ": not asked"); for (const telling of ["b", ""]) if (read({ telling }).includes(NEW[id])) errors.push(id + ": asked in telling " + telling);
    start(); const mine = scenes[id].choices; start({ telling: "b" }); const theirs = scenes[id].choices;
    if (JSON.stringify(mine.map(rule)) !== JSON.stringify(theirs.map(rule))) errors.push(id + ": the orders differ"); if (mine.some((c, i) => c.text === theirs[i].text)) errors.push(id + ": a button reads the same");
    for (let i = 0; i < mine.length; i++) {
      start({ flags: id === "lead_prompt" ? { leadership: undefined, list_held: "string" } : {} }); showScene(id); cancelCinematic(); persistSave(); const raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); if (!resumeGame() || state.scene !== id || !textOf(id).includes(NEW[id])) errors.push(id + ": Continue");
      cancelCinematic(); makeChoice(scenes[id].choices[i]); cancelCinematic(); if (state.scene === id || !validImportedSnapshot(JSON.parse(JSON.stringify(snapshotState())))) errors.push(id + "/" + i + ": went to " + state.scene);
    }
    for (const priority of id === "lead_prompt" ? ["repairs", "ration", "planet", undefined] : [undefined]) for (const signal of id === "vess_signal" ? ["chase", "ignore", "study", undefined] : [undefined]) for (const crisis of ["cut", "vent"]) for (const planet of ["committed", undefined]) for (const vault_priority of ["living", "future", undefined]) for (let mask = 0; mask < 32; mask++) {
      const dead = ALL.filter((_, i) => mask >> i & 1); if (id === "transmission" && dead.includes("mira") || id === "lead_prompt" && dead.includes("elias")) continue; start({ dead, flags: { crisis, planet, vault_priority, priority, signal } }); state.scene = id;
      const text = textOf(id) + "\\n" + scenes[id].choices.map(c => c.text + "\\n" + [].concat(c.reply || []).map(r => typeof r === "string" ? r : isAlive(r.who) && (!c.alive || isAlive(c.alive)) ? r.text : "").join("\\n")).join("\\n");
      if (/undefined|  |—/.test(text)) errors.push(id + ": a gap, " + dead);
      for (const who of dead) if (new RegExp("says " + crewFirstName(who) + "|" + crewFirstName(who) + " (has|is|takes|tags|puts)").test(text) || (who !== "amara" && who !== "sela" && who !== "elias" && who !== "mira" && text.includes(crewFirstName(who)))) errors.push(id + ": " + who + " is dead, " + dead);
      prose.push(text);
    }
  }
  // SUN-OTHER-OPENING-01: the first orders, over a key, a roster and a fuse (src/scenes-39.js).
  const OPENING = { intro_lena: "the drug cabinet", intro_elias: "It's a roster.", vault_reveal: "She gives you a fuse." };
  for (const id of Object.keys(OPENING)) for (const past of ["", ...Object.keys(BEFORE)]) for (const rourke of ["stayed", "stopped", "tried", "ignored"]) for (const lena_authority of [true, false]) for (const elias_power of ["high", "limited"]) {
    const set = telling => { start({ telling, flags: { rourke, lena_authority, elias_power, ...(past ? { before: past } : {}) } }); if (past && rourke === "ignored") state.memories = [BEFORE[past].wake.memory]; state.scene = id; return beforeText(id, scenes[id].text); };
    const mine = set("a"), orders = scenes[id].choices, theirs = set("b") && scenes[id].choices, where = [id, past, rourke, lena_authority, elias_power].join(" ");
    if (!mine.includes(OPENING[id])) errors.push(where + ": not there"); if (set("b").includes(OPENING[id]) || set("").includes(OPENING[id])) errors.push(where + ": there in another telling");
    if (JSON.stringify(orders.map(rule)) !== JSON.stringify(theirs.map(rule))) errors.push(where + ": the orders differ"); if (orders.some((c, i) => c.text === theirs[i].text)) errors.push(where + ": a button reads the same");
    if (/undefined|  |""/.test(mine + " " + orders.map(c => c.text).join(" "))) errors.push(where + ": a gap"); if (past === "boat" && rourke === "ignored" && /while you were asking for a report/.test(mine)) errors.push(where + ": Rourke's death is told wrong");
    if (id === "intro_lena" && !/first\."$/.test(mine)) errors.push(where + ": something is said after the key is held out");
  }
  // SUN-OTHER-MIDDLE-01: Elias's question on the window stays last, in every past; what Vess was told comes back, and only then.
  for (const past of Object.keys(BEFORE)) { start({ flags: { before: past } }); state.scene = "lead_prompt"; const t = beforeText("lead_prompt", scenes.lead_prompt.text); if (!t.endsWith('"So who did?"') || t === scenes.lead_prompt.text) errors.push("lead_prompt/" + past + ": the question isn't last"); }
  for (const [i, said] of [[0, "fine"], [1, "much"], [2, undefined]]) { start(); showScene("vess_signal"); cancelCinematic(); if (state.scene !== "vess_signal") { errors.push("vess_signal went to " + state.scene); continue; } makeChoice(scenes.vess_signal.choices[i]); cancelCinematic(); if (state.flags.said_mass !== said) errors.push("vess_signal/" + i + ": she was told " + state.flags.said_mass); }
  start({ flags: { elias_power: "limited" } }); state.scene = "status"; if (!scenes.status.text.includes("the roster in your hand")) errors.push("status forgets the roster");
  start(); state.past_known_by = { ...state.past_known_by, elias: true }; if (!scenes.transmission.text.includes("when you get back") || scenes.transmission.choices.length !== 3) errors.push("back from the file");
  start({ dead: ["mira"] }); if (scenes.transmission.text.includes("spoon")) errors.push("spoons without Mira");
  const ends = {}; for (const telling of ["a", "b"]) for (const v of ["on", "off", "restricted"]) { start({ telling, flags: { vault_voice: v } }); ends[telling + v] = [buildShipAfterText({ reckon: false }).includes("told the voice that you had arrived"), !!voiceEndingLine("Landfall"), !!voiceEndingLine("Fracture")]; }
  return { errors: [...new Set(errors)], ends, sela: prose.join("\\n").match(/"[^"]*" says Sela[^"]*("[^"]*")?/g) || [] };
})())`, 120_000));
assert.deepEqual(out.errors, []);
assert.deepEqual(out.ends, { aon: [false, true, false], aoff: [true, false, false], arestricted: [false, true, false], bon: [false, false, false], boff: [false, false, false], brestricted: [false, false, false] });
for (const line of out.sela) assert.doesNotMatch(line, /\w'(t|s|m|d|ll|re|ve)\b/, "Sela shortens a word");
console.log("SUN-OTHER-QUESTIONS-01 PASS — seven scenes ask something else in the first telling, at the same prices, whoever is missing.");
