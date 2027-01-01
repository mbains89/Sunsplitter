#!/usr/bin/env node
// SUN-GEMINI-FULL-08: what Gemini's reading of scenes-41 to 84 found, and was true. Checks that:
//   A. with one person left, the emergencies at the end speak of no crowd, in the words, the buttons and the answers;
//   B. a bare bay has no garden left to cut down and no chard, and a full one still has;
//   C. lines that somebody answers are only said when somebody has said the first one;
//   D. what the vault, the form, the two clocks and the spool did is what the endings and later scenes say.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  const all = id => text(id) + " " + JSON.stringify(typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices.map(({ text, reply }) => [text, typeof reply === "function" ? reply() : reply]));
  const only = (...who) => { resetRunState(); state.dead.push("rourke"); for (const k of LIVING_CREW_KEYS) { if (who.includes(k)) { if (["tomas", "jiro", "vess"].includes(k)) state.recovered[k] = true; } else if (!state.dead.includes(k)) state.dead.push(k); } };
  const crowd = /\\b[Pp]eople\\b(?! who| line)|[Ee]verybody (can|got|else|has)|the room,|one name at a time|voices in the medbay|end to end/;
  for (const who of LIVING_CREW_KEYS) {
    const ids = ["breath_onset", "breath_hub", "custody_hub", "custody_thaw", "custody_after"];
    if (who === "elias") ids.push("prom_deck4_keep", "prom_deck4_break");
    if (who === "sela") ids.push("custody_shared");
    if (who === "jiro") ids.push("book_bet");
    for (const id of ids) { only(who); if (id === "breath_after") state.flags.breath_word = "given"; const hit = all(id).replace(/People will get burned|two people at the doors|people draw a line|[^.]*fine, I'll scream[^.]*\\.|People are lying down[^.]*\\./g, "").match(crowd); say(!hit, "A: " + id + " with only " + who + ": " + (hit && hit[0])); }
  }
  only("lena"); say(!all("breath_hub").includes("Put the weakest to sleep"), "A: nobody to put to sleep"); only("lena", "mira"); say(all("breath_hub").includes("Put the weakest to sleep"), "A: somebody to put to sleep");
  only("sela"); state.promises.sela = "made"; state.crisisPath = "breath"; say(scenes.prom_price.onEnter() === "breath_hub", "A: a petition with nobody to write it");
  only("vess"); say(!JSON.stringify(scenes.radio_record.choices).includes("bare feet"), "A: feet on an empty ship"); say(!JSON.stringify(scenes.radio_record.choices).includes("get everybody"), "A: everybody is nobody");
  // B
  resetRunState(); state.recovered.tomas = true; say(all("breath_hub").includes("Clean it with the garden"), "B: the garden");
  state.flags.breath_answer = "garden"; say(!/chard/.test(text("offshift_tomas")) && !/chard|stays warm/.test(text("offshift_tomas_r")), "B: after the garden went");
  resetRunState(); state.flags.trays_dead = true; say(!all("breath_hub").includes("Clean it with the garden"), "B: dead trays");
  resetRunState(); state.recovered.tomas = true; say(/chard/.test(text("offshift_tomas")), "B: a living bay");
  // C
  resetRunState(); say(/"I would," says Amara/.test(text("suite_rooms")), "C: both there"); state.dead.push("elias"); say(!/"I would," says Amara/.test(text("suite_rooms")), "C: nobody asked her");
  resetRunState(); state.recovered.tomas = true; say(/"I'd not," says Tomas/.test(text("sail_talk")), "C: after Lena"); state.dead.push("lena"); say(/"I'd not tell her," says Tomas/.test(text("sail_talk")), "C: without Lena");
  resetRunState(); state.dead.push("amara"); say(scenes.barge_lift.choices[1].reply.length === 1 && typeof scenes.barge_lift.choices[1].reply[0] === "string", "C: the peaches without Amara");
  // D
  resetRunState(); Object.assign(state.flags, { barge: "vault", turn_stop: "vault" }); say(!/same rounds/.test(stopsEndingLine("The Way Back")), "D: a vault cut loose"); delete state.flags.turn_stop; say(/same rounds/.test(stopsEndingLine("The Way Back")), "D: a vault aboard");
  for (const [request, end, yes, no] of [["denied", "started", /knock in the pipes/, /ongoing/], ["waved", "joined", /Nobody has signed/, /Commander has signed/], ["signed", "joined", /Commander has signed/, /Nobody has signed/]]) {
    resetRunState(); state.recovered.vess = true; Object.assign(state.flags, { request, request_end: end }); const t = livesRequestEnding(); say(yes.test(t) && !no.test(t), "D: the form, " + request); }
  for (const who of ["mira", "jiro"]) for (const half of ["signed", "told"]) { resetRunState(); state.recovered.jiro = true; state.dead.push(who === "mira" ? "jiro" : "mira"); state.flags.half = half;
    say(/You told us/.test(text("half_left")) === (half === "told") && /knew too/.test(all("half_left")) === (half === "signed"), "D: the clocks, " + who + " " + half); }
  resetRunState(); state.recovered.vess = true; state.flags.radio = "ship"; say(/one spool of this ship/.test(all("noise_late")), "D: the rack"); delete state.flags.radio; say(/never had anybody else/.test(all("noise_late")), "D: the empty rack");
  resetRunState(); Object.assign(state.flags, { orders: "big", course_marks: "a-b-c-d", course_leg: "second", course: "annex" }); state.flags.course_marks = Object.keys(COURSE_PLACES).slice(0, 4).join("-"); say(courseStations().past.filter(p => p.label === "Unknown contact").length <= 2, "D: marks that were never offered");
  return wrong; })())`, 60000));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-gemini-few");
