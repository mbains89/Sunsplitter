// SUN-CREW-LIVES-01 (L-069) — the crew's own romances, grudges and friendships.
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. each moment plays only when it is due, once, with its whole cast living and aboard, and never in an older save;
//   2. every answer lands on the scene the moment stood in front of, writes its flags, pays what it says and
//      survives Continue, and no screen can trap a player with nothing left;
//   3. what Elias does for Lena costs what the order would have cost, and clears her clock;
//   4. nobody dead is named as present on any of these screens;
//   5. the later scenes, the endings and What Remains remember it, and a run where it never happened reads as before;
//   6. in whole random runs a moment never repeats, never leaves its bookmark behind, never costs the player a stop
//      on the course map or a rescue (SUN-PACKS-ROUTE-01) and never blocks an ending;
//   7. SUN-CREW-LIVES-02: a run draws its own stories, other ones than last run where it can, and plays no others;
//   8. SUN-CREW-LIVES-05: what two people are to each other gives a way out of the order that would kill one of them, at
//      its price, once, and not when the other is dead.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
// Every one of these has to come up in play.
const MET = ["lamp_on", "packs_gone", "refuse_ring", "refuse_door", "names_up", "poppies", "poppies_left", "poppies_spent", "sunlamp", "sunlamp_empty", "sunlamp_late", "eaten", "eaten_row", "rounds", "rounds_alone", "half_second", "half_after", "half_left", "plate", "plate_left", "plate_late", "dose", "dose_late", "dose_left", "noise", "noise_late", "bearing", "bearing_late", "request", "request_late"];
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
  ownStories = () => null; hisStories = () => []; herStories = () => []; bandStories = () => []; blueShut = () => true; // SUN-HIS-OWN-STORY-01: its scenes have a check of their own
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) if (!(o.adrift || []).includes(w)) state.recovered[w] = true;
    if (!o.old) Object.assign(state.flags, { act1_left: "none", calls_left: "none" });
    Object.assign(state, { integrity: 60, supplies: 50, cohesion: 50 }, o.stats); state.flags.both = "sit_let"; state.flags.hour = "lena"; /* had already (SUN-AN-HOUR-AS-01) */ state.flags.months = "watch"; state.flags.list_told = "all"; state.flags.list_chart = "read"; state.flags.frame = "mine"; /* and these (SUN-TIME-PASSES-01, SUN-SELA-ARC-01) */ Object.assign(state.flags, o.flags); Object.assign(state.promises, o.promises);
    if (o.crisisPath) state.crisisPath = o.crisisPath; for (const [w, tag] of Object.entries(o.marks || {})) mark(w, tag);
    if (o.romance) state.romance[o.romance] = true; if (o.clock) state.dying.lena = "kept working until the clock ran out";
    for (const [w, cause] of Object.entries(o.dead || {})) kill(w, cause); state.scene = o.from || "act3_spine_next"; };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const show = id => { clear(); showScene(id); return state.scene; };
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; }; // a real hand-off, which also saves
  const list = () => scenes[state.scene].choices;
  const enabled = () => document.getElementById("choices").children.filter(b => !b.disabled).length;
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed " + state.scene); };

  // Each case: the run it needs, the scene it stands in front of, the moment, and where it lets go.
  const cases = {
    love: [{ from: "debt_notice" }, "act2_tether_sighting", "lamp_on"],
    map: [{ from: "debt_notice", flags: { course_marks: "tender-relay" }, adrift: ["tomas", "jiro", "vess"] }, "act2_tether_sighting", "lamp_on", "course_men"], // before the first pick
    lent: [{ from: "debt_notice", romance: "lena" }, "act2_tether_sighting", "lamp_on"],
    held: [{ from: "debt_notice", marks: { lena: "held_only" } }, "act3_spine_next", "lamp_on"],
    packs: [{ clock: true, flags: { lamp: "apart" } }, "act3_lethal_lena_clock", "packs_gone", "act3_vault_face"],
    // SUN-PACKS-ROUTE-01: the stop after a rescue, and a rescue still to come, are waiting behind the packs.
    packsFirst: [{ clock: true, flags: { lamp: "apart", course_marks: "tender-relay-lighter-barge", course: "blister" }, adrift: ["tomas", "vess"] }, "act3_lethal_lena_clock", "packs_gone", "course_open"],
    packsSecond: [{ clock: true, flags: { lamp: "apart", course_marks: "tender-relay-lighter-barge", course: "annex", course_leg: "first" }, adrift: ["vess"] }, "act3_lethal_lena_clock", "packs_gone", "course_open"],
    ring: [{ flags: { crisis: "vent" }, dead: { amara: "vented with the lower ring", sela: "vented at twenty" }, adrift: ["tomas", "jiro", "vess"] }, "arc_living_2", "refuse_ring"],
    ring2: [{ flags: { crisis: "vent" }, dead: { amara: "vented with the lower ring", sela: "vented at twenty" }, adrift: ["tomas", "jiro", "vess"] }, "arc_future_2", "refuse_ring"],
    line: [{ promises: { lena: "broken" }, flags: { prom_line_other: "jiro" }, dead: { jiro: "test" }, adrift: ["vess"] }, "vess_signal", "refuse_line"],
    door: [{ flags: { lamp: "left" }, dead: { elias: "held the line" } }, "faction_split", "refuse_door", "act3_crisis_declare"],
    names: [{ crisisPath: "breath" }, "faction_split", "names_up", "spine_late"],
    // SUN-CREW-LIVES-02
    ...Object.fromEntries(["kept", "shared", "pulled"].flatMap(poppies => [
      ["poppiesLeft " + poppies, [{ flags: { poppies }, dead: { amara: "vented with the lower ring" }, adrift: ["tomas", "jiro", "vess"] }, "vault_sacrifice", "poppies_left"]],
      ["poppiesTomas " + poppies, [{ flags: { poppies, course: "annex", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["jiro", "vess"] }, "course_open", "poppies_spent"]],
      ["poppiesJiro " + poppies, [{ flags: { poppies, course: "blister", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["tomas", "vess"] }, "course_open", "poppies_spent"]]])),
    poppies: [{ flags: { lives_draw: "poppies-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "poppies"],
    sunlamp: [{ flags: { lives_draw: "sunlamp-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "sunlamp"],
    ...Object.fromEntries(["secret", "told", "stopped"].flatMap(sunlamp => [
      ["sunlampEmpty " + sunlamp, [{ flags: { sunlamp }, dead: { sela: "vented at twenty" }, adrift: ["tomas", "jiro", "vess"] }, "vault_sacrifice", "sunlamp_empty"]],
      ["sunlampLate " + sunlamp, [{ flags: { sunlamp, course: "annex", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["jiro", "vess"] }, "course_open", "sunlamp_late"]]])),
    ...Object.fromEntries([{}, { manifest_exposed: true }, { manifest_lie: true }].map((f, i) => ["eaten " + i, [{ flags: { lives_draw: "poppies-eaten-half", ...f }, adrift: ["vess"] }, "act3_vault_face", "eaten"]])),
    ...Object.fromEntries(["read", "owed", "torn"].map(eaten => ["eatenRow " + eaten, [{ flags: { eaten } }, "offshift_open", "eaten_row"]])),
    rounds: [{ flags: { lives_draw: "poppies-rounds-half", call_now: "mira" } }, "act3_lethal_mira_board", "rounds"],
    ...Object.fromEntries(["half", "bed", "asked"].map(rounds => ["roundsAlone " + rounds, [{ flags: { rounds }, dead: { elias: "held the line" } }, "offshift_open", "rounds_alone"]])),
    halfSecond: [{ flags: { lives_draw: "poppies-eaten-half", eaten: "read" }, adrift: ["vess"] }, "vess_signal", "half_second"],
    ...Object.fromEntries(["signed", "told", "one"].map(half => ["halfAfter " + half, [{ flags: { half } }, "offshift_open", "half_after"]])),
    // SUN-CREW-LIVES-03
    plate: [{ flags: { lives_draw: "plate-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "plate"],
    dose: [{ flags: { lives_draw: "dose-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "dose"],
    ...Object.fromEntries(["ordered", "asked", "let"].flatMap(plate => [
      ["plateLeft " + plate, [{ flags: { plate }, dead: { amara: "vented with the lower ring" }, adrift: ["tomas", "jiro", "vess"] }, "vault_sacrifice", "plate_left"]],
      ["plateLate " + plate, [{ flags: { plate, course: "annex", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["jiro", "vess"] }, "course_open", "plate_late"]]])),
    ...Object.fromEntries(["asked", "slept", "nights"].flatMap(dose => [
      ["doseLate " + dose, [{ flags: { dose, course: "annex", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["jiro", "vess"] }, "course_open", "dose_late"]],
      ["doseLeft " + dose, [{ flags: { dose, dose_end: "bed" }, dead: { lena: "test" } }, "offshift_open", "dose_left"]]])),
    noise: [{ flags: { lives_draw: "poppies-half-noise", call_now: "mira" } }, "act3_lethal_mira_board", "noise"],
    bearing: [{ flags: { lives_draw: "poppies-half-bearing", half: "one" }, adrift: ["vess"] }, "act3_vault_face", "bearing"],
    request: [{ flags: { lives_draw: "poppies-half-request", call_now: "mira" } }, "act3_lethal_mira_board", "request"],
    spare: [{ flags: { lives_draw: "poppies-bearing-request", poppies: "kept", poppies_end: "dry", crisis: "vent" }, dead: { sela: "vented at twenty", amara: "vented with the lower ring" }, adrift: ["vess"] }, "vess_signal", "half_second"],
    ...Object.fromEntries(["back", "taps", "told"].flatMap(noise => [["noiseLate " + noise, [{ flags: { noise } }, "offshift_open", "noise_late"]], ["noiseLeft " + noise, [{ flags: { noise }, dead: { mira: "finished the repair" } }, "offshift_open", "noise_left"]]])),
    ...Object.fromEntries(["told", "marked", "kept"].flatMap(bearing => [["bearingLate " + bearing, [{ flags: { bearing } }, "offshift_open", "bearing_late"]], ["bearingLeft " + bearing, [{ flags: { bearing }, dead: { jiro: "test" } }, "offshift_open", "bearing_left"]]])),
    ...Object.fromEntries(["signed", "waved", "denied"].flatMap(request => [["requestLate " + request, [{ flags: { request } }, "offshift_open", "request_late"]], ["requestLeft " + request, [{ flags: { request }, dead: { vess: "test" } }, "offshift_open", "request_left"]]])),
    // The hour without its yellow light, in the stories that lean on it.
    ...Object.fromEntries([["bearing", "bearing_late", {}], ["bearing", "bearing_left", { jiro: "test" }], ["request", "request_late", {}]].map(([key, beat, dead]) => ["white " + beat, [{ flags: { sunlamp: "stopped", sunlamp_end: "dark", [key]: key === "bearing" ? "told" : "signed" }, dead }, "offshift_open", beat]])),
    // SUN-CREW-LIVES-04
    stripe: [{ flags: { lives_draw: "stripe-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "stripe"],
    spoon: [{ flags: { lives_draw: "spoon-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "spoon"],
    ...Object.fromEntries([["stripe", ["shapes", "doors", "tin"], "sela"], ["spoon", ["told", "stay", "stopped"], "amara"]].flatMap(([key, values, who]) => values.flatMap(v => [
      [key + "Left " + v, [{ flags: { [key]: v }, dead: { [who]: "vented with the lower ring" }, adrift: ["tomas", "jiro", "vess"] }, "vault_sacrifice", key + "_left"]],
      [key + "Late " + v, [{ flags: { [key]: v, course: "annex", course_marks: "tender-relay-lighter-barge", course_leg: "first" }, adrift: ["jiro", "vess"] }, "course_open", key + "_late"]]]))),
    phrases: [{ flags: { lives_draw: "poppies-half-phrases", call_now: "mira" } }, "act3_lethal_mira_board", "phrases"],
    sill: [{ flags: { lives_draw: "poppies-half-sill", half: "one" }, adrift: ["vess"] }, "vess_signal", "sill"],
    sillSettled: [{ flags: { lives_draw: "poppies-half-sill", pair_grudge: true, call_now: "mira" } }, "act3_lethal_mira_board", "sill"],
    minutes: [{ flags: { lives_draw: "poppies-half-minutes", call_now: "mira" } }, "act3_lethal_mira_board", "minutes"],
    minutesOne: [{ flags: { lives_draw: "poppies-half-minutes", call_now: "mira" }, adrift: ["tomas"] }, "act3_lethal_mira_board", "minutes"],
    ...Object.fromEntries(["played", "told", "stopped"].flatMap(phrases => [["phrasesLate " + phrases, [{ flags: { phrases } }, "offshift_open", "phrases_late"]], ["phrasesLeft " + phrases, [{ flags: { phrases }, dead: { vess: "test" } }, "offshift_open", "phrases_left"]]])),
    ...Object.fromEntries(["closed", "knock", "berth"].flatMap(sill => [["sillLate " + sill, [{ flags: { sill } }, "offshift_open", "sill_late"]], ["sillTomas " + sill, [{ flags: { sill }, dead: { jiro: "test" } }, "offshift_open", "sill_left"]], ["sillJiro " + sill, [{ flags: { sill }, dead: { tomas: "test" } }, "offshift_open", "sill_left"]]])),
    ...Object.fromEntries([[], ["tomas"], ["jiro"], ["tomas", "jiro"]].map(dead => ["minutesLate " + dead, [{ flags: { minutes: "left" }, dead: Object.fromEntries(dead.map(w => [w, "test"])) }, "offshift_open", "minutes_late"]])),
    minutesAlone: [{ flags: { minutes: "joined" }, dead: { jiro: "test" }, adrift: ["tomas"] }, "offshift_open", "minutes_late"],
    // SUN-CREW-LIVES-05
    cat: [{ flags: { lives_draw: "cat-eaten-half" }, adrift: ["tomas", "jiro", "vess"] }, "time_pass", "cat"],
    ...Object.fromEntries(["fed", "hunted", "denied"].flatMap(cat => [[], ["tomas"], ["elias", "mira", "tomas"]].map(dead => ["catLate " + cat + dead, [{ flags: { cat }, dead: Object.fromEntries(dead.map(w => [w, "test"])) }, "offshift_open", "cat_late"]]))),
    ifme: [{ flags: { lives_draw: "poppies-half-ifme", call_now: "mira" } }, "act3_lethal_mira_board", "ifme"],
    ifmeFew: [{ flags: { lives_draw: "poppies-half-ifme", call_now: "mira", crisis: "vent" }, dead: { lena: "test", amara: "test", sela: "test" } }, "act3_lethal_mira_board", "ifme"],
    ...Object.fromEntries(["wrote", "left", "down"].flatMap(ifme => [["ifmeBack " + ifme, [{ flags: { ifme } }, "offshift_open", "ifme_back"]],
      ...Object.entries({ tomas: "went back for the living and did not return", elias: "held the line", mira: "finished the repair", jiro: "vented breathing in the service pocket", vess: "lost the shared medical line to Lena" }).map(([w, cause]) => ["ifmeRead " + ifme + w, [{ flags: { ifme }, dead: { [w]: cause } }, "offshift_open", "ifme_read"]])])),
    halfJiro: [{ flags: { half: "told" }, dead: { mira: "finished the repair" } }, "offshift_open", "half_left"],
    halfMira: [{ flags: { half: "signed" }, dead: { jiro: "test" } }, "offshift_open", "half_left"]
  };
  const r = { due: {}, off: {}, ways: 0, redirects: {} };
  for (const [name, [o, to, beat, landing = to]] of Object.entries(cases)) {
    start(o); r.due[name] = show(to) === beat; if (!r.due[name]) { errors.push(name + ": not due, went to " + state.scene); continue; }
    if (/undefined|\\[object/.test(text())) errors.push(name + ": broken text");
    for (const w of Object.keys(o.dead || {})) if (list().some(c => [c.reply || []].flat().some(x => x.who === w))) errors.push(name + ": " + w + " is dead and answers");
    // Not in a run from before the event order; not twice; not with any of its cast missing.
    start({ ...o, old: true }); const old = show(to) !== beat;
    const gone = LIVES_BEATS[beat].cast.map(w => { start(o); if (!state.dead.includes(w)) kill(w, "test"); return show(to) !== beat; });
    r.off[name] = [old, ...gone];
    r.redirects[beat] = LIVES_BEATS[beat].cast.map(w => { start(o); if (!state.dead.includes(w)) kill(w, "test"); state.flags.lives_next = "status"; clear(); showScene(beat); return state.scene; });
    start(o); show(to); const answers = list().length;
    for (let n = 0; n < answers; n++) for (const poor of [false, true]) {
      start(poor ? { ...o, stats: { integrity: 1, cohesion: 0, supplies: beat === "packs_gone" ? 8 : 0 } } : o); go(to); reload(name);
      if (enabled() < 1) errors.push(name + ": nothing to press with nothing left");
      const c = list()[n], before = [state.supplies, state.cohesion, state.integrity]; if (!canAffordEffects(c.effects)) continue;
      clear(); makeChoice(c); r.ways++;
      ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== before[i] + statChange(k, (c.effects || {})[k] || 0, before[i])) errors.push(name + ": paid " + k + " wrong for " + c.text); });
      if (state.flags.lives_next !== undefined) errors.push(name + ": bookmark left behind");
      if (LIVES_BEATS[state.scene]) errors.push(name + ": ran straight into " + state.scene);
      if (!poor && n === 0) r[name + "To"] = state.scene; if (!poor && state.scene !== r[name + "To"]) errors.push(name + ": answers land in different places");
      for (const [k, v] of Object.entries(c.flag)) if (state.flags[k] !== v) errors.push(name + ": did not write " + k);
      if (beat === "packs_gone" && state.dying.lena) errors.push("her clock is still running");
      reload(name + " after"); const again = state.scene; state.scene = o.from || "act3_spine_next"; if (beat === "packs_gone") state.dying.lena = "x"; if (show(to) === beat) errors.push(name + ": happened twice");
    }
    if (r[name + "To"] !== landing) errors.push(name + ": landed on " + r[name + "To"] + ", not " + landing);
  }
  // SUN-CREW-LIVES-05: a way out of each deadly order, from every pair that has one, and none when the helper is dead.
  r.waysOut = {};
  const orders = { lena: ["act3_lethal_lena_clock", "clock_blood"], tomas: ["act3_lethal_tomas_cost"], elias: ["act3_lethal_elias_order"], mira: ["act3_lethal_mira_board"] }; // the calls come in a drawn order
  const first = { dose: "asked", poppies: "kept", sill: "closed", eaten: "read", rounds: "half", plate: "asked", half: "told", spoon: "stopped", sunlamp: "secret" };
  for (const [call, how] of Object.entries({ lena: { mira: "dose", amara: "poppies" }, tomas: { jiro: "sill", sela: "eaten" }, elias: { vess: "rounds", amara: "plate" }, mira: { jiro: "half", amara: "spoon", sela: "sunlamp" } })) for (const [who, story] of Object.entries(how)) {
    const [at, lands] = orders[call], o = { flags: { call_now: call, [story]: first[story], vault_sacrifice: "living", vote: "warm" }, clock: call === "lena" }, key = call + " " + who;
    const way = () => list().find(c => c.flag && c.flag["way_" + call]);
    start(o); go(at); if (state.scene !== at) { errors.push(key + ": went to " + state.scene); continue; }
    const c = way(); if (!c) { errors.push(key + ": no way out"); continue; } reload(key); const before = [state.supplies, state.cohesion, state.integrity], n = state.dead.length;
    clear(); makeChoice(c); if (lands ? state.scene !== lands : state.scene === at) errors.push(key + ": landed on " + state.scene); if (state.flags["way_" + call] !== who) errors.push(key + ": helped by " + state.flags["way_" + call]);
    if (state.dead.length !== n || !isAlive(call)) errors.push(key + ": somebody died"); if (call === "lena" && state.dying.lena) errors.push(key + ": her clock is still running"); if (/undefined/.test(text())) errors.push(key + ": broken text");
    ["supplies", "cohesion", "integrity"].forEach((k, i) => { if (state[k] !== before[i] + statChange(k, (c.effects || {})[k] || 0, before[i])) errors.push(key + ": paid wrong"); }); reload(key + " after");
    if (!crewEpilogues().join("").includes(livesWayRemains(call))) errors.push(key + ": What Remains forgets it");
    start(o); kill(who, "test"); show(at); if (state.scene === at && way()) errors.push(key + ": the dead help"); start({ ...o, stats: { integrity: 13, supplies: 4 } }); show(at);
    if (state.scene === at && way() && meetsRequirements(way().requires)) errors.push(key + ": can be had for nothing"); r.waysOut[key] = c.text;
  }
  start({ flags: { call_now: "elias", plate: "ordered" } }); show("act3_lethal_elias_order"); r.fed = list().some(c => c.flag && c.flag.way_elias);

  // Too poor for the packs, or with her promise still to be tested, the clock plays as written.
  start({ clock: true, flags: { lamp: "apart" }, stats: { supplies: 7 } }); r.short = show("act3_lethal_lena_clock");
  start({ clock: true, flags: { lamp: "apart" }, promises: { lena: "made" } }); r.promised = show("act3_lethal_lena_clock");
  start({ clock: true, flags: { lamp: "left" } }); r.asks = show("act3_lethal_lena_clock") === "act3_lethal_lena_clock" && /I'm asking/.test(text());
  start({ clock: true }); show("act3_lethal_lena_clock"); r.quiet = !/I'm asking/.test(text());

  // A free hand-off outside debt_notice does not trip the lamp; once they are together, Lena is not on offer.
  start(); r.elsewhere = show("act2_tether_sighting"); start({ flags: { lamp: "watch" } }); r.taken = romanceOpen("lena"); start({ flags: { lamp: "asked" } }); r.free = romanceOpen("lena");

  // What Vess can say of her mother depends on what was said aboard Dawnbreak.
  r.names = [{}, { dawn_end: "hand", dawn_door: "left" }, { dawn_end: "hand", dawn_door: "measured" }].map(flags => { start({ crisisPath: "breath", flags }); show("faction_split"); return [/once before/.test(text()), /Stand up straight/.test(text()), /can hear her not saying it/.test(text())]; });

  // The handle they share.
  const order = f => { start({ flags: { call_now: "elias", ...f } }); show("act3_lethal_elias_order"); return [text(), list().map(c => c.text)]; };
  r.order = { none: order({}), mine: order({ refusal: "ring", refusal_end: "mine" }), told: order({ refusal: "ring", refusal_end: "order" }), love: order({ lamp: "left" }) };

  // What is said later, with everybody and with either of them gone.
  const later = (flags, dead = {}) => { start({ flags, dead }); return [livesEndingLine(), crewEpilogues().join("\\n")]; };
  r.never = later({}); r.lines = {};
  for (const lamp of ["left", "watch", "apart", "asked", "carried", "told"]) for (const dead of [[], ["lena"], ["elias"], ["lena", "elias"]]) r.lines[[lamp, ...dead]] = later({ lamp }, Object.fromEntries(dead.map(w => [w, "test"])))[0];
  for (const [refusal, cast] of [["ring", ["mira", "elias"]], ["line", ["tomas", "lena"]], ["door", ["lena", "mira"]]]) for (const refusal_end of ["mine", "order", "apart"]) for (const dead of [[], [cast[0]], [cast[1]]]) r.lines[[refusal, refusal_end, ...dead]] = later({ refusal, refusal_end }, Object.fromEntries(dead.map(w => [w, "test"])))[0];
  for (const names_up of ["helped", "ours", "scrubbed"]) r.lines[names_up] = later({ names_up })[0];
  r.cups = [["left", []], ["left", ["elias"]], ["asked", []]].map(([lamp, dead]) => { later({ lamp }, Object.fromEntries(dead.map(w => [w, "test"]))); return !!livesClosingLine("lena"); });
  r.most = later({ lamp: "left", refusal: "ring", refusal_end: "mine", names_up: "ours" })[0].split("\\n\\n").length;
  r.remains = later({ lamp: "apart", packs: "stood", refusal: "ring", refusal_end: "apart", names_up: "helped" })[1];

  // SUN-CREW-LIVES-02: each story, however it was answered, with everybody and with anybody gone.
  r.stories = [];
  const answers = { poppies: ["kept", "shared", "pulled"], poppies_end: ["hers", "spent", "sat", "helped", "dry", "talked", undefined], sunlamp: ["secret", "told", "stopped"], sunlamp_end: ["mine", "came", "drift", "learned", "watched", "torch", "set", "dark", "stood", "off", "turns", undefined],
    eaten: ["read", "owed", "torn"], eaten_row: ["crossed", "added", "food", undefined], rounds: ["half", "bed", "asked"], rounds_end: ["gap", "own", "hers", undefined], half: ["signed", "told", "one"], half_end: ["slept", "woke", "logged", "mended", "third", "set", "knew", "signed", "sat", undefined],
    plate: ["ordered", "asked", "let"], plate_end: ["eaten", "said", "standing", "paid", "kept", "closed", undefined], dose: ["asked", "slept", "nights"], dose_end: ["bed", "worked", "chair", undefined], dose_left: ["took", "sat", "kept", undefined],
    noise: ["back", "taps", "told"], noise_end: ["gave", "fair", "swap", "whole", "drive", "shut", undefined], bearing: ["told", "marked", "kept"], bearing_end: ["named", "error", "taught", "last", "carried", "lifted", undefined],
    request: ["signed", "waved", "denied"], request_end: ["started", "quiet", "joined", "closed", "open", "hand", undefined],
    stripe: ["shapes", "doors", "tin"], stripe_end: ["both", "steel", "his", "held", "again", "fade", undefined], spoon: ["told", "stay", "stopped"], spoon_end: ["quiet", "cough", "sign", "beans", "spoon", "closed", undefined],
    phrases: ["played", "told", "stopped"], phrases_end: ["pipe", "outed", "lesson", "said", "card", "spread", undefined], sill: ["closed", "knock", "berth"], sill_end: ["open", "talk", "three", "kept", "lay", "shut", undefined],
    minutes: ["left", "joined", "moved"], minutes_end: ["rota", "served", "off", "quorum", "read", "galley", undefined],
    cat: ["fed", "hunted", "denied"], cat_end: ["kept", "seen", "read", undefined], ifme: ["wrote", "left", "down"], ifme_end: ["done", "slow", "burned", "turned", "stayed", undefined] };
  for (const [first, second] of [["poppies", "poppies_end"], ["sunlamp", "sunlamp_end"], ["eaten", "eaten_row"], ["rounds", "rounds_end"], ["half", "half_end"], ["plate", "plate_end"], ["dose", "dose_end"], ["dose", "dose_left"], ["noise", "noise_end"], ["bearing", "bearing_end"], ["request", "request_end"], ...["stripe", "spoon", "phrases", "sill", "minutes", "cat", "ifme"].map(key => [key, key + "_end"])])
    for (const a of answers[first]) for (const b of answers[second]) for (const dead of [[], ...ALL.map(w => [w])]) {
      const [line, remains] = later(Object.fromEntries([[first, a], [second, b]].filter(x => x[1])), Object.fromEntries(dead.map(w => [w, "test"])));
      if (/undefined/.test(line + remains)) errors.push([first, a, b, dead] + ": broken line"); r.stories.push([[first, a, b || "", ...dead].join(), line]);
    }
  r.never2 = later({ lives_draw: "poppies-eaten-half" })[0]; r.mostStories = later({ poppies: "kept", poppies_end: "sat", eaten: "read", eaten_row: "added", rounds: "half", lamp: "left" })[0].split("\\n\\n").length;
  // Mira is not on offer while she and Jiro are looking into it, and is again when he is gone.
  r.mira = [[{}, {}], [{ half: "told" }, {}], [{ half: "told" }, { jiro: "test" }], [{ half: "one" }, {}]].map(([flags, dead]) => { start({ flags, dead }); return romanceOpen("mira"); });
  r.pair = [[{}, {}, "sela"], [{}, {}, "vess"], [{ request: "denied" }, {}, "sela"], [{ request: "signed" }, {}, "vess"], [{ request: "signed" }, { vess: "test" }, "sela"]].map(([flags, dead, who]) => { start({ flags, dead }); return romanceOpen(who); });
  start({ flags: { lives_draw: "poppies-eaten-half" }, romance: "mira" }); r.miraTaken = show("vess_signal") === "half_second";
  // What a second reader found (SUN-CREW-LIVES-05): two stories in one run may not contradict each other.
  start({ flags: { lives_draw: "spoon-eaten-half", spoon: "told" } }); r.half = [show("vess_signal") === "half_second", livesHas("rounds"), livesHas("noise")];
  start({ flags: { lives_draw: "spoon-eaten-half", spoon: "told" }, dead: { amara: "test" } }); r.half.push(!!LIVES_BEATS.half_second.due("vess_signal"));
  start({ flags: { minutes: "left", minutes_with: "jiro" }, dead: { tomas: "test" } }); show("minutes_late"); r.club = text().includes("Apologies for absence");
  r.scrubbed = later({ stripe: "shapes", stripe_end: "both", sun_doctrine: "scrubbed" }, {})[0]; r.cupboard = ["done", "slow", "burned", "turned", "stayed"].filter(end => /galley wall/.test(later({ ifme: "down", ifme_end: end }, {})[0]));
  start({ flags: { ifme: "left", rounds: "half" }, dead: { elias: "held the line" } }); show("ifme_read"); r.count = /TWELVE/.test(text()) || !/THIRTEEN/.test(text()) || !list().some(c => /Thirteen/.test(c.text));
  // SUN-EMPTY-PLACE-01: the wall of names and the last supper notice who has died, in both tellings, and nobody when nobody has.
  for (const telling of ["a", "b"]) for (const [dead, aboard] of [[[], true], [["jiro"], true], [["jiro"], false], [["jiro", "tomas"], true], [["lena", "mira", "jiro"], true]]) {
    start({ flags: { telling, junctionChoice: undefined }, dead: Object.fromEntries(dead.map(who => [who, "test"])) }); state.recovered.jiro = aboard; const wall = scenes.names_up.text(), supper = scenes.faction_split.text;
    if (dead.some(who => !wall.includes(crew[who].first)) || /other wall/.test(wall) !== dead.length > 0) errors.push("names_up does not know that " + dead + " died, " + telling);
    if (/on (its|their) hooks?|nobody takes down/.test(supper) !== (dead.length > 0 && aboard) || /undefined/.test(wall + supper)) errors.push("the supper does not know that " + dead + " died, " + telling);
  }
  // The draw: a known spelling, the right number of each kind, and nothing from last run that it could have passed over.
  // Seeded: 8,000 draws by plain chance miss one of the 360 spellings about once in 200 runs of this check (it did on PR 896).
  Math.random = seededRandom(896);
  const shown = {}; for (let n = 0; n < 8000; n++) { resetRunState(); const was = livesDraws()[n % livesDraws().length]; state.flags.lives_was = was; drawEventOrder(); const now = state.flags.lives_draw; shown[now] = true;
    if (!livesDraws().includes(now)) errors.push("unknown draw " + now);
    for (const [kind, { take, of }] of Object.entries(LIVES_STORIES)) { const mine = of.filter(k => now.split("-").includes(k)), again = mine.filter(k => was.split("-").includes(k)); if (mine.length !== take || again.length > Math.max(0, 2 * take - of.length)) errors.push(kind + " draw " + now + " after " + was); } }
  r.draws = [Object.keys(shown).length, livesDraws().length];

  // Whole runs, choosing at random.
  const seen = {}; let runs = 0, begun = 0;
  // 150, and more only while one of these has not been met: dose_left comes about once in seventy runs (SUN-REBUILD-SHIP-01).
  for (let run = 0; run < 150 || (run < 900 && ${JSON.stringify(MET)}.some(beat => !seen[beat])); run++) { begun++;
    Math.random = seededRandom(42 + run * 7919);
    localStorage.clear(); resetRunState(); state.flags.lives_was = run % 2 ? "almost-eaten-half" : "almost-noise-bearing"; /* a player who has had the notes (SUN-SLOW-BURN-01) */ drawEventOrder(); show("wake"); const mine = [];
    for (let i = 0; i < 400 && state.scene !== "ending_check"; i++) {
      if (LIVES_BEATS[state.scene]) { mine.push(state.scene); const story = { poppies: "poppies", sunlamp: "sunlamp", eaten: "eaten", rounds: "rounds", half: "half", plate: "plate", dose: "dose", noise: "noise", bearing: "bearing", request: "request", stripe: "stripe", spoon: "spoon", phrases: "phrases", sill: "sill", minutes: "minutes", cat: "cat", ifme: "ifme" }[state.scene.split("_")[0]]; if (story && !livesHas(story) && !state.flags[story]) /* one that has begun is finished, whoever it stood in for */ errors.push(state.scene + " is not in this run's draw"); if (!livesCast(state.scene)) errors.push(state.scene + " played without its cast"); }
      const open = list().filter(choiceIsOpen);
      if (!open.length) { errors.push("run " + run + " stuck on " + state.scene); break; } clear();
      const lost = run >= 150 && !seen.dose_left && open.find(c => c.next === "act3_lethal_lena_end"); // SUN-OPINIONS-02: she doesn't die for somebody she's wary of, so it's rarer
      makeChoice(lost || open[Math.floor(Math.random() * open.length)]);
    }
    if (state.scene === "ending_check") runs++; const nights = mine.filter(b => b === "night_after").length, once = mine.filter(b => b !== "night_after"); // one for each death (SUN-TIME-PASSES-01)
    if (nights > state.dead.filter(w => ["lena", "tomas", "elias", "mira"].includes(w)).length || new Set(once).size !== once.length || mine.filter(b => b.startsWith("refuse")).length > 1) errors.push("run " + run + " repeats: " + mine);
    if (state.scene === "ending_check" && state.flags.course && state.flags.course_leg !== "second") errors.push("run " + run + " lost a stop on the map: " + mine);
    if (state.flags.lives_next) errors.push("run " + run + " ended with a bookmark"); mine.forEach(b => { seen[b] = (seen[b] || 0) + 1; });
  }
  return Object.assign(r, { errors: [...new Set(errors)].slice(0, 12), seen, runs, begun });
})())`, 400_000)); // up to 900 whole runs, and GitHub is half as fast as a desk

assert.deepEqual(out.errors, []);
for (const [name, due] of Object.entries(out.due)) assert.ok(due, `${name} is due and did not play`);
for (const [name, off] of Object.entries(out.off)) assert.ok(off.every(Boolean), `${name} played in an old save or without its cast: ${off}`);
for (const [beat, landed] of Object.entries(out.redirects)) assert.ok(landed.every(id => id === "status"), `${beat} without its cast went to ${landed}`);
assert.deepEqual([out.short, out.promised, out.asks, out.quiet], ["act3_lethal_lena_clock", "prom_line", true, true]);
assert.deepEqual([out.elsewhere, out.taken, out.free], ["act2_tether_sighting", false, true]);
assert.deepEqual(out.names, [[false, false, true], [true, false, true], [true, true, false]]);
const { none, mine, told, love } = out.order;
assert.equal(none[1].length, 3); assert.equal(told[1].length, 3); assert.equal(mine[1].length, 4); assert.match(mine[1][2], /Let Mira try it/);
assert.match(mine[0], /Six minutes ten/); assert.match(told[0], /She calls him Station B-four/); assert.match(love[0], /You can hear her breathing/);
assert.doesNotMatch(none[0], /breathing|Six minutes ten|calls him/);
assert.equal(out.never[0], ""); assert.doesNotMatch(out.never[1], /lamp on|same pocket|line of tape|eight sealed packs|holding the brush/);
for (const [key, line] of Object.entries(out.lines)) {
  const gone = key.split(",").slice(1);
  if (gone.includes("elias")) assert.doesNotMatch(line, /Elias (still|has|sleeps)|sleeps in medbay/, `${key}: ${line}`);
  if (gone.includes("lena")) assert.doesNotMatch(line, /Lena (still|has|does|leaves|tells)/, `${key}: ${line}`);
  if (gone.includes("mira")) assert.doesNotMatch(line, /Mira (steps|has|eats)/, `${key}: ${line}`);
  if (!gone.length || key.split(",").length === 2 && !["lena", "elias"].includes(gone[0])) assert.ok(line, `${key} is forgotten`);
}
assert.deepEqual(out.cups, [true, false, false], "three cups only while Lena and Elias are together");
assert.equal(out.most, 3); assert.equal(out.mostStories, 3, "an ending carries at most three of these lines");
// SUN-CREW-LIVES-02
const NAMES = { lena: "Lena", elias: "Elias", mira: "Mira", tomas: "Tomas", amara: "Amara", jiro: "Jiro", sela: "Sela", vess: "Vess" };
for (const [key, line] of out.stories) for (const who of key.split(",").slice(3)) assert.doesNotMatch(line, new RegExp(`${NAMES[who]} (and|still|sleeps|has|says|puts|presses|sits|sings|keeps|carries|does|talks|counts|writes|is|goes|waits|leaves|looks|won't)`), `${key}: ${line}`);
assert.ok(out.stories.filter(([key]) => key.split(",").length === 3 && key.split(",")[2]).filter(([, line]) => line).length >= 40, "the stories are forgotten in the endings");
assert.equal(out.never2, ""); assert.deepEqual(out.mira, [true, false, true, true]); assert.equal(out.miraTaken, false); assert.deepEqual(out.pair, [true, true, false, false, true], "Sela and Vess are not on offer while they are together"); assert.equal(out.draws[0], out.draws[1], "a draw that never comes up");
for (const re of [/lamp in medbay/, /eight sealed packs/, /line of tape/, /holding the brush/]) assert.match(out.remains, re);
assert.equal(Object.keys(out.waysOut).length, 9); assert.equal(out.fed, false, "told to eat, he weighs what they think he weighs");
assert.deepEqual(out.half, [false, true, false, true], "Mira is with Amara, and falls asleep on Jiro"); assert.equal(out.club, false, "a man who died before the club met is on its rota");
assert.match(out.scrubbed, /was scrubbed/); assert.deepEqual(out.cupboard, [], "the sheet is in the cupboard"); assert.equal(out.count, false, "twelve exits after she showed him thirteen");
assert.equal(out.runs, out.begun); assert.ok(out.runs >= 150);
for (const beat of MET) assert.ok(out.seen[beat], `${beat} never plays in ${out.runs} random runs`);
console.log(`PASS sun-playerflow-crew-lives (${out.ways} answers, ${out.runs} runs: ${Object.entries(out.seen).map(([k, v]) => `${k} ${v}`).join(", ")})`);
