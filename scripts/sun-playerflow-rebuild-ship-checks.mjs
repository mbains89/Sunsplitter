// SUN-REBUILD-SHIP-01 — the shut rooms: src/scenes-120.js to 123. Drives the real scripts through simulate.loadGame. Checks that:
//   1. a run draws five of the seven rooms, never without the two that last run lacked, and a save from before has none and
//      plays the written work;
//   2. there are three repairs and no more, the plan is always answerable, the room that the frost is after is lost if the
//      second repair passes it over, and every way through goes on to the vault and then to the second rescue;
//   3. every room says something, answers, writes what the save reader knows, and survives Continue; nobody dead or not yet
//      aboard is named in it;
//   4. each deadly order and both crises take the answer that an opened room gives, nobody dies of it, and it isn't offered
//      without the room;
//   5. the evenings come once, the private one only with a living partner whose promise holds, on that partner's picture;
//   6. every ending but none of the older saves remembers what was opened and what wasn't.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createStressRuntime } from "./sun-stress/runtime.mjs";
import { ROOT as root } from "./verify/shared.mjs";

const rt = createStressRuntime(root);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], pictures = new Set(); let screens = 0;
  const say = (at, what) => errors.push(at + ": " + what);
  const CREW = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], LATE = ["tomas", "jiro", "vess"];
  const html = () => document.getElementById("story").innerHTML;
  const text = () => html().replace(/<svg[^]*?<\\/svg>/g, "").replace(/<[^>]+>/g, "\\n").replace(/\\s+/g, " ");
  const clear = () => { document.getElementById("choices").children = []; };
  const show = (id, from = "status") => { clear(); state.scene = from; showScene(id); persistSave(); };
  const pick = c => { clear(); makeChoice(c); };
  const list = () => (id => typeof scenes[id].choices === "function" ? scenes[id].choices() : scenes[id].choices)(state.scene)
    .filter(c => (!c.alive || isAlive(c.alive)) && (!c.aliveAll || c.aliveAll.every(isAlive)));
  const open = c => (!c.requires || meetsRequirements(c.requires)) && (!c.effects || canAffordEffects(c.effects));
  const start = (o = {}) => {
    cancelCinematic(); localStorage.clear(); resetRunState(); kill("rourke", "test");
    for (const w of o.aboard || []) state.recovered[w] = true;
    for (const w of o.dead || []) { if (LATE.includes(w)) state.recovered[w] = true; kill(w, "test"); }
    Object.assign(state, { integrity: 60, supplies: 40, cohesion: 50, embryos: 80 }, o.numbers);
    Object.assign(state.flags, { rooms_draw: "surgery-baths-kitchen-cinema-lathe", rooms_frail: "lathe", telling: "a" }, o.flags);
  };
  // The five that a run could have drawn with these among them.
  const drawnWith = fixed => roomLists(ROOMS_DRAWN).find(five => fixed.split("-").every(key => five.split("-").includes(key)));
  const names = (at, t) => {
    if (/undefined|null|\\[object|NaN|=>|\\u2014/.test(t)) say(at, "broken text");
    for (const w of CREW) if (!isAlive(w) && new RegExp("\\\\b" + crew[w].first + "\\\\b").test(t)) say(at, w + " is named, and is " + (state.dead.includes(w) ? "dead" : "not aboard"));
  };
  const resumes = at => {
    const id = state.scene, seen = text(), raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return say(at, "no save"); if (!validImportedSnapshot(JSON.parse(raw))) say(at, "the save reader refuses its own save");
    resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame() || state.scene !== id) say(at, "Continue went to " + state.scene);
  };

  // 1. The draw.
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const was = state.flags.rooms_draw; resetRunState(); if (i % 5) state.flags.rooms_was = was; drawEventOrder(); const f = state.flags, drawn = f.rooms_draw.split("-");
    if (!roomLists(ROOMS_DRAWN).includes(f.rooms_draw) || !drawn.includes(f.rooms_frail)) say("draw", f.rooms_draw + " " + f.rooms_frail);
    if (f.rooms_was && ROOM_KEYS.some(key => !drawn.includes(key) && !f.rooms_was.split("-").includes(key))) say("draw", "a room is missing twice running");
    seen.add(f.rooms_draw);
  }
  if (seen.size < 15) say("draw", "only " + seen.size + " ships in 300");
  start(); for (const flag of ["rooms_draw", "rooms_frail"]) delete state.flags[flag]; show("arc_fork");
  if (state.scene !== "arc_fork" || roomsSceneHtml("rooms_plan") || shipStillHtml() || roomsEndingLine("Still Burning") || roomsFinalLine() || whatRemainsRoomsFact() || roomsEvenings().length || roomsSupperChoices().length || drawnOrder.length > 3) say("an older save", "grows rooms");

  // 2. Every way through the three repairs: a room or nothing each time, in both tellings, rich and poor.
  for (const telling of ["a", "b", "3"]) for (const numbers of [{}, { integrity: 1, supplies: 0, cohesion: 0 }]) for (let way = 0; way < 6 * 5 * 4; way++) {
    const at = telling + " way " + way + (numbers.supplies === 0 ? " with nothing" : ""), picks = [way % 6, Math.floor(way / 6) % 5, Math.floor(way / 30) % 4];
    start({ numbers, flags: { ...(telling === "3" ? { round: "3" } : { telling }), course: "annex", course_marks: "relay-tender-barge-sail" } }); show("arc_fork", "vault_voice");
    for (let stop = 0; stop < 3; stop++) {
      if (stop === 2) { if (state.scene !== "vault_sacrifice") { say(at, "after two repairs, " + state.scene); break; }
        for (const w of ["tomas"]) state.recovered[w] = true; state.flags.course_leg = "first"; show("act3_reckoning_pattern", "course_open"); }
      if (state.scene !== "rooms_plan") { say(at, "repair " + (stop + 1) + " is " + state.scene); break; }
      screens++; if (!html().startsWith('<div id="ship-board"')) say(at, "no drawing"); names(at, text() + " " + shipStillHtml().replace(/<[^>]+>/g, " "));
      const all = list(), can = all.filter(open), rooms = all.filter(c => /^room_/.test(c.next));
      if (!can.length) { say(at, "nothing can be afforded"); break; }
      const taps = [...shipBoardHtml().matchAll(/class="ship-room ship-shut ship-door" data-place="(\\w+)"/g)].map(([, key]) => key); // SUN-ALIVE-SHIP-01: every shut room is its own door
      if (taps.length !== rooms.length || rooms.some(c => !taps.includes(c.next.slice(5)) || !c.text.includes(ROOMS[c.next.slice(5)].order))) say(at, "a door in the drawing leads to another room's button");
      if (rooms.length !== roomsOffered().length || new Set(rooms.map(c => c.text)).size !== rooms.length) say(at, "the list and the drawing differ");
      if (stop === 1 && roomsOffered().includes("lathe") !== /It won't keep/.test(rooms.map(c => c.text).join())) say(at, "the frost isn't mentioned");
      const c = can[picks[stop] % can.length]; resumes(at + " repair " + (stop + 1)); const fixed = roomsFixed().length; pick(c);
      if (/^room_/.test(c.next)) { if (roomsFixed().length !== fixed + 1 || state.scene !== c.next) say(at, "the repair didn't take"); pick(list().filter(open)[way % 2] || list()[0]); }
      if (state.scene === "records_changeorders") pick(list()[0]);
      if (roomsStop() !== stop + 1) say(at, "repair " + (stop + 1) + " was counted as " + roomsStop());
      if (stop === 1 && (state.flags.rooms_gone === "none") !== roomFixed("lathe")) say(at, "the frost had " + state.flags.rooms_gone);
    }
    if (state.scene !== "act3_reckoning_pattern") say(at, "ended at " + state.scene);
    if (roomsFixed().length > 3 || roomsShut().length < 2) say(at, "enough for them all");
  }
  // The crew's refusal, and the breaker closet, come back to the plan.
  start({ flags: { act1_left: "none", crisis: "vent", rooms_stop: "1", rooms_fixed: "baths", rooms_last: "baths" } }); show("arc_fork", "room_baths"); if (state.scene !== "refuse_ring" || state.flags.lives_next !== "rooms_plan") say("refuse_ring", "is " + state.scene);
  for (const stop of [0, 1]) { start({ flags: { secret: "amara", ...(stop ? { rooms_stop: "1", rooms_fixed: "baths", rooms_last: "baths" } : {}) } }); show("arc_fork", "vault_voice");
    const c = list().find(x => x.next === "dark_circuit"); if (!c) { say("closet", "not offered"); continue; } pick(c); pick(list().at(-1)); if (state.scene !== "rooms_plan" || roomsStop() !== stop) say("closet", "came back to " + state.scene); if (list().some(x => x.next === "dark_circuit")) say("closet", "offered twice"); if (!/You come back to the drawing/.test(text()) || /It's finding out|There is a drawing of the ship|There's enough for one more/.test(text())) say("closet", "told all over again at " + stop); }

  // SUN-THIRD-RUN-01: three rounds, told and offered in three different ways, whoever is left.
  const sentences = t => t.split(/(?<=[.?!]"?)\\s+/).map(s => s.trim()).filter(s => s.length > 12);
  for (const stop of [0, 1, 2]) for (const last of ["none", ...ROOM_KEYS]) for (const dead of [[], ["mira"], ["lena"], ["amara", "elias"], ["sela", "mira"]]) {
    const at = "round, repair " + (stop + 1) + " after " + last + " without " + dead;
    const told = ["1", "2", "3"].map(round => { start({ dead, aboard: stop === 2 ? LATE : [], flags: { round, rooms_draw: ROOM_KEYS.join("-"), rooms_frail: "surgery", ...(stop ? { rooms_stop: String(stop), rooms_last: last } : {}), ...(stop && last !== "none" ? { rooms_fixed: last } : {}), ...(stop === 2 && last !== "surgery" ? { rooms_gone: "surgery" } : {}) } });
      const t = roomsPlanText(); names(at + " " + round, t); return [...sentences(t), ...roomsPlanChoices().filter(c => !/^dark|^secret/.test(c.next)).map(c => c.text.replace(/^The [a-z ]+\\. /, "").replace(" It won't keep.", ""))]; });
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { const both = told[a].filter(s => told[b].includes(s)); if (both.length) say(at, "said in two rounds: " + both[0]); }
    if (!stop && last === "none") screens += 3;
  }
  const rounds = []; localStorage.clear(); resetRunState(); for (let i = 0; i < 4; i++) { beginFreshCampaign({ persist: true }); rounds.push(state.flags.round); }
  if (rounds.join() !== "1,2,3,1") say("rounds", rounds.join());
  delete state.flags.round; state.flags.telling = "b"; beginFreshCampaign({ persist: true }); if (state.flags.round !== "2") say("rounds", "after an older save, " + state.flags.round);

  // 3. The rooms.
  const CASTS = [[], ["lena"], ["elias"], ["mira"], ["amara"], ["sela"], ["amara", "sela"], ["lena", "elias", "mira", "amara", "sela"]];
  for (const key of ROOM_KEYS) for (const dead of CASTS) for (const aboard of [[], ["tomas"], ["jiro"]]) for (const n of [0, 1, 2]) {
    const at = "room_" + key + " " + n + " without " + dead + " with " + aboard;
    start({ dead, aboard, flags: { rooms_draw: drawnWith(key), rooms_frail: key, rooms_stop: "1", rooms_fixed: key, rooms_last: key } }); show("room_" + key); screens++;
    names(at, text()); if (scenes[state.scene].image) pictures.add(scenes[state.scene].image);
    const c = list()[n]; if (!c) continue; names(at, c.text); resumes(at);
    const said = [].concat(list()[n].reply).filter(r => typeof r === "string" || isAlive(r.who)).map(r => r.text || r); if (!said.length) say(at, "no reply"); names(at + " reply", said.join(" "));
    pick(list()[n]); if (!["rooms_plan", "records_changeorders"].includes(state.scene)) say(at, "went to " + state.scene); resumes(at + " after");
  }

  // 4. The ways.
  const WAYS = [["lena", "act3_lethal_lena_clock", "surgery"], ["tomas", "act3_lethal_tomas_cost", "suits"], ["elias", "act3_lethal_elias_order", "archive"], ["elias", "act3_lethal_elias_order", "suits"], ["mira", "act3_lethal_mira_board", "lathe"]];
  for (const [who, scene, key] of WAYS) for (const telling of ["a", "b"]) for (const dead of [[], ["amara", "sela"], CREW.filter(w => w !== who)]) for (const n of [0, 1]) {
    // Lena set her limit when she treated Jiro, so her alarm can name him when he has died since.
    const at = scene + " by " + key + " without " + dead + " " + telling, on = fixed => { start({ dead, aboard: LATE.filter(w => !dead.includes(w)), flags: { telling, rooms_draw: drawnWith(fixed), rooms_frail: fixed, rooms_stop: "3", rooms_fixed: fixed, room_suits: n ? "ours" : "names", room_surgery: n ? "taught" : "hers" } }); if (who === "lena") state.dying.lena = true; show(scene); };
    on(ROOM_KEYS.find(k => k !== key && !["archive", "suits"].includes(k))); if (state.scene !== scene) { say(at, "is " + state.scene); continue; } if (list().some(c => c.flag && c.flag["way_" + who] === key)) say(at, "offered without the room");
    on(key); screens++; if (who !== "lena") names(at, text()); if (!text().includes(roomsWayLine(who).trim().slice(0, 30))) say(at, "the scene doesn't lead up to it");
    const c = list().find(x => x.flag && x.flag["way_" + who] === key); if (!c) { say(at, "not offered"); continue; } if (!open(c)) say(at, "can't be afforded at 60 and 40");
    if (c.reply) names(at + " reply", [].concat(c.reply).filter(r => typeof r === "string" || isAlive(r.who)).map(r => r.text || r).join(" "));
    const lost = state.dead.length; pick(c); names(at + " next", text()); if (who === "lena") { if (state.scene !== "clock_marrow") say(at, "went to " + state.scene); resumes(at); pick(list()[n]); if (state.dying.lena || state.scene === "act3_lethal_lena_clock") say(at, "her clock still runs"); }
    if (state.dead.length !== lost || !isAlive(who)) say(at, "somebody died"); if (state.flags["way_" + who] !== key || !crewEpilogues().join(" ").includes(ROOMS_WAY_REMAINS[who][key].trim())) say(at, "not remembered");
  }
  for (const path of ["breath", "custody"]) for (const dead of [[], ["mira", "elias"], ["lena", "sela", "amara"]]) for (const n of [0, 1]) {
    const at = path + " without " + dead, on = fixed => { start({ dead, aboard: LATE, flags: { rooms_stop: "3", rooms_fixed: fixed } }); state.crisisPath = path; state.promises.tomas = "made"; show(path + "_hub"); };
    on("kitchen"); if (list().some(c => c.next === path + "_bath")) say(at, "offered without the baths");
    on("baths"); names(at, text()); const c = list().find(x => x.next === path + "_bath"); if (!c || !open(c)) { say(at, "not offered"); continue; }
    pick(c); screens++; names(at, text()); resumes(at); names(at + " reply", [].concat(list()[n].reply).join(" ")); pick(list()[n]); if (state.scene !== path + "_after") say(at, "went to " + state.scene); names(at + " after", text());
    if (!text().includes(CRISIS_WAY_AFTER.bath[path].slice(0, 30)) || state.promises.tomas !== "kept" || !/baths/.test(whatRemainsCrisisFact())) say(at, "not remembered");
  }

  // 5. The evenings.
  const late = (o = {}) => { start({ aboard: LATE, ...o, flags: { rooms_stop: "3", rooms_fixed: "baths-cinema", ...o.flags } }); for (const w of o.love || []) state.romance[w] = true; for (const w of o.broken || []) state.promises[w] = "broken"; };
  late(); if (roomsEvenings().map(c => c.next).join() !== "baths_evening,cinema_evening" || act3SpineOffers().some(c => c.next === "warmth_laughter") || !act3SpineOffers().some(c => c.next === "warmth_music")) say("evenings", "not offered, or warmth_laughter is");
  late({ flags: { baths_night: "all", cinema_end: "rows" } }); if (roomsEvenings().length) say("evenings", "offered twice");
  late({ flags: { rooms_fixed: "kitchen" } }); if (roomsEvenings().length || roomsSupperChoices().length !== 1) say("evenings", "without the rooms");
  for (const who of Object.keys(BATHS_NIGHTS)) {
    const pair = who.split("_"), go = o => { late({ love: [who], ...o }); show("baths_evening", "act3_spine_next"); return list().find(c => c.next === "baths_hour"); };
    if (go({ dead: [pair[0]] }) || go({ broken: [pair[0]] })) say("baths " + who, "offered to somebody dead or let down");
    const c = go({}); if (!c) { say("baths " + who, "not offered"); continue; } names("baths " + who, text()); pick(c); screens++; if (state.scene !== "baths_hour" || !text().includes(BATHS_NIGHTS[who].slice(0, 20))) say("baths " + who, "is " + state.scene);
    const plate = resolveSceneImage("baths_hour", scenes.baths_hour); if (plate !== BATHS_PLATES[who]) say("baths " + who, "shows " + plate); pictures.add(plate); if (!isIntimateScene("baths_hour", scenes.baths_hour) || !pictureShowsNudity(plate)) say("baths " + who, "isn't covered by the setting");
    if (!isPrivateMemory(state.memories.at(-1))) say("baths " + who, "the memory isn't private"); resumes("baths " + who); pick(list()[0]); if (state.scene === "baths_hour") say("baths " + who, "has no way out");
  }
  late(); show("baths_evening"); if (list().length !== 2) say("baths alone", list().length + " choices");
  for (const dead of [[], ["lena", "elias", "mira"], ["tomas", "jiro", "vess", "sela"]]) for (const n of [0, 1, 2]) { late({ dead }); show("cinema_evening"); names("cinema without " + dead, text()); resumes("cinema"); pick(list()[n]); if (!state.flags.cinema_end || roomsEvenings().some(c => c.next === "cinema_evening")) say("cinema", "not remembered"); }
  late({ flags: { rooms_fixed: "kitchen-cinema", junctionChoice: "none", spine_late: "done", file: "yielded" } }); state.crisisPath = "breath"; show("faction_split"); const supper = list().filter(c => c.flag && c.flag.rooms_supper); if (state.scene !== "faction_split" || supper.length !== 2 || supper.some(c => c.next !== (c.flag.reckon === "memory" ? "sun_payoff" : "reckon_" + c.flag.reckon))) say("supper", state.scene + " " + supper.length);

  // 6. The endings.
  const trios = [[], ...roomLists(1), ...roomLists(2), ...roomLists(3)].map(t => [].concat(t).join("-"));
  for (const title of ["Landfall", "Still Burning", "The Yellow Circle", "The Way Back"]) for (const fixed of trios) for (const dead of [[], ["lena"], ["mira"], ["tomas", "elias"]]) {
    start({ dead, aboard: LATE.filter(w => !dead.includes(w)), flags: { rooms_draw: ROOM_KEYS.join("-"), rooms_stop: "3", rooms_gone: "none", ...(fixed ? { rooms_fixed: fixed } : {}) } });
    const line = roomsEndingLine(title), at = title + " " + fixed; if (/undefined|null|=>/.test(line + roomsFinalLine() + whatRemainsRoomsFact() + roomsQuietLine())) say(at, "broken text");
    if ((title !== "Landfall" || fixed) && !line) say(at, "says nothing"); if (!roomsFinalLine() || !/shut/.test(whatRemainsRoomsFact()) || !!roomsQuietLine() !== !!fixed) say(at, "final order, What Remains or the Quiet Ship");
  }
  return { errors: [...new Set(errors)].slice(0, 40), pictures: [...pictures], drawn: ["ship_plan", "room_shut", "room_none", ...ROOM_KEYS.map(key => "frost_" + key)], screens };
})())`, 300_000));
assert.deepEqual(out.errors, []);
for (const picture of [...out.pictures, ...out.drawn.map(name => `images/map_${name}.webp`)]) assert.ok(existsSync(resolve(root, picture)), `${picture} is not in the tree`);
console.log(`PASS sun-playerflow-rebuild-ship (${out.screens} screens, ${out.pictures.length} pictures)`);
