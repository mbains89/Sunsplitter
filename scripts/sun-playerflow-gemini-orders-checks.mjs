#!/usr/bin/env node
// SUN-GEMINI-FULL-09: what Gemini found in scenes-85 to 148, in the second and third tellings, and as a new player. Checks that:
//   A. with one person left, or two, the late scenes don't speak of a crowd;
//   B. an order is remembered as it was given: the hour in the trunk, the brass part, the shouted warning, the seed, the lower ring's log;
//   C. words on buttons and in the vault's count say what is so: whose baths, which course, a full vault, a bandaged hand at the wheel;
//   D. the new values of the flags are known to the save check.
import assert from "node:assert/strict";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = createStressRuntime(ROOT);
const wrong = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const wrong = [], say = (ok, what) => { if (!ok) wrong.push(what); };
  const text = id => { const t = scenes[id].text; return typeof t === "function" ? t() : t; };
  const buttons = id => scenes[id].choices.map(({ text, reply, remember, flag }) => ({ text, remember, flag, reply: JSON.stringify(typeof reply === "function" ? reply() : reply) }));
  const only = (who, flags) => { resetRunState(); state.dead.push("rourke"); for (const k of LIVING_CREW_KEYS) { if (who.includes(k)) { if (["tomas", "jiro", "vess"].includes(k)) state.recovered[k] = true; } else if (!state.dead.includes(k)) state.dead.push(k); } Object.assign(state.flags, flags); };
  const all = flags => only(LIVING_CREW_KEYS, flags);
  // A
  only(["vess"], { want_vess: "shouted" }); say(!/they aren't/.test(buttons("six_mugs")[0].reply), "A: who isn't speaking to Vess");
  only(["amara"], { want_amara: "sung" }); say(/only you left to ask/.test(text("her_voice")) && /stop asking/.test(buttons("her_voice")[1].text), "A: who asks Amara");
  only(["sela"], { want_sela: "soup" }); say(!/Everybody else/.test(text("ladle_hers")), "A: who has a full bowl"); all({ want_sela: "soup" }); say(/Everybody else has/.test(text("ladle_hers")), "A: a full table");
  only(["tomas"], { vault_sacrifice: "split" }); for (const [telling, round] of [["b", "2"], ["b", "3"]]) { Object.assign(state.flags, { telling, round }); say(!/They tell me|Somebody came|who they come to/.test(text("tomas_break")), "A: who comes to Tomas " + round); }
  only([], { telling: "b", round: "3" }); say(!/Everybody has|You'd all/.test(text("act3_crisis_declare")), "A: a headache for one");
  // B
  for (const held of ["all", "shared"]) { all({ press: "self", press_who: "vess", press_how: "asked", press_held: held }); say(/went in after you/.test(text("home_vess")) === (held === "shared"), "B: Vess's hour, " + held); }
  all({ press: "spared", press_who: "amara", press_how: "asked", press_for: "elias" }); say(/bowl/.test(buttons("home_amara").map(b => b.reply).join()), "B: soup for Elias"); state.dead.push("elias"); say(!/bowl|soup/.test(buttons("home_amara").map(b => b.reply).join()), "B: no soup for the dead");
  all({ press: "self", press_who: "sela", press_how: "gone" }); state.crisisPath = "custody"; say(!/mask|lying down/.test(text("press_in")), "B: no masks at the wheel"); state.crisisPath = "breath"; say(/mask/.test(text("press_in")), "B: a mask in the trunk");
  say(/puts a circle on it/.test(buttons("press_in")[1].reply), "B: a circle that wasn't there before"); state.flags.press_how = "asked"; say(/puts the circle back/.test(buttons("press_in")[1].reply), "B: a circle put back");
  for (const press of ["sent", "spared", "self"]) for (const who of Object.keys(HOME)) for (const home_end of ["rule", "held", "apart"]) { all({ press, press_who: who, press_how: "asked", press_for: "elias", home_end }); const line = homeRemainsLine(who); say(line.length > 60 && !/undefined/.test(line), "B: what remains of it " + [who, press, home_end]); }
  all({ press: "spared", press_who: "lena", home_end: "apart" }); say(!/the right order/.test(homeRemainsLine("lena")), "B: Lena never called it the right order");
  all({ tap: "wrench", tap_by: "elias-tomas", tap_over: "told" }); say(!/ever going to tell me/.test(text("tap_part")) && /You told me/.test(text("tap_part")), "B: you told her at breakfast"); state.flags.tap_over = "pocket"; say(/ever going to tell me/.test(text("tap_part")), "B: you never told her");
  all({ want_mira: "on" }); say(buttons("six_percent").some(b => b.flag.had_mira === "shout"), "B: shouting has its own answer");
  all({ manifest: "read", vault_sacrifice: "split" }); const tomasSays = () => CREW_WORDS.tomas.worry.concat(CREW_WORDS.tomas.want).filter(([when]) => when && /seed/.test(String(when({ f: state.flags, alive: isAlive, gone: () => false }) ? "seed" : ""))).length;
  say(!tomasSays(), "B: Amara's list isn't Tomas's seed"); state.flags.manifest_lie = true; say(tomasSays() > 0, "B: the seed");
  for (const round of ["2", "3"]) { all({ telling: "b", round, crisis: "vent", ring: "fault" }); say(!/so that everybody could hear|hide behind anybody/.test(text("past_leak")), "B: pressure failure, in the log " + round); }
  // C
  all({}); const baths = CLOSE_PARTNERS.map(who => HANGOUTS["bath_" + who].text); say(new Set(baths).size === baths.length, "C: whose baths");
  say(!/on course/.test(buttons("transmission").map(b => b.text).join()), "C: no course to stay on"); state.flags.planet = "committed"; say(/Stay on course/.test(buttons("transmission").map(b => b.text).join()), "C: a course");
  say(numberWord(100) === "a hundred" && numberWord(62) === "sixty-two", "C: a full vault has a number");
  all({ vault_sacrifice: "future" }); state.embryos = 82; say(!/sealed and whole/.test(text("custody_possession")), "C: a vault with a tenth gone isn't whole"); state.embryos = 100; say(/sealed and whole/.test(text("custody_possession")), "C: a whole vault");
  only(["lena", "elias", "mira", "sela"], { press: "sent", press_who: "mira", post_crawl: "lena", post_count: "elias", post_door: "sela" }); state.crisisPath = "custody"; const held = postsHeld(); say(held.wheel && held.wheel !== "mira" && Object.values(held).includes("mira"), "C: bandaged hands at the wheel");
  all({}); say(!/used the last of the heavy stabilizers/.test(buttons("aftermath").map(b => b.reply).join() + text("lena_dying")), "C: nobody treated Rourke");
  // D
  const known = JSON.stringify([HANDS_CREW.length, handsDownKeys()]); say(/"none"/.test(known) && handsDownKeys().includes("lena-tomas-elias") && !handsDownKeys().includes("tomas-lena"), "D: every set of hands, in order");
  for (const kept of ["none", "lena", "lena-tomas-elias"]) { all({ vote: "cold", vote_down: kept }); const { all: here, down, up } = handsAgain(); say((down.join("-") || "none") === kept && down.length + up.length === here.length, "D: the second count starts from " + kept); }
  return wrong;
})())`));
assert.deepEqual(wrong, []);
console.log("PASS sun-playerflow-gemini-orders");
