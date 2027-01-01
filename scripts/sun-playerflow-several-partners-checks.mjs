// SUN-FIRST-DATES-01 (L-084) — an hour out with each of them, a full story with every partner in one run, and two people who are
// together and would like you as well (src/scenes-128.js).
// Drives the real scripts through simulate.loadGame. Checks that:
//   1. every hour out comes once, for the partner whose story the run is, before a stop on the map, and in the corridor for everybody else;
//   2. another partner's moments leave the first one's story exactly as it was, also after Continue in the middle of one;
//   3. through the corridor's doors every partner gets every moment, whichever of them the run began with, and with one partner there is no
//      other door;
//   4. two people who are together ask only while both are there, a yes opens her door and a no doesn't, and it shuts when one of them dies;
//   5. every answer lands where it should and survives Continue, nobody dead is named, and Sela never shortens a word;
//   6. the last nights, the endings and What Remains know all of them.
//   7. each last night shows the right partner's own picture, and nobody who is not in the room (SUN-NIGHT-PICTURES-01).
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const rt = loadGame(ROOT);
const out = JSON.parse(rt.evaluate(`JSON.stringify((() => {
  const errors = [], WHO = CLOSE_PARTNERS, ALL = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"], HUB = "act3_spine_next", r = { answers: 0, whole: 0 };
  const clear = () => { document.getElementById("choices").children = []; };
  const start = (partners, flags = {}, o = {}) => { localStorage.clear(); resetRunState(); kill("rourke", "test"); for (const w of ["tomas", "jiro", "vess"]) state.recovered[w] = true;
    Object.assign(state, { integrity: 80, supplies: 50, cohesion: 40, scene: "act3_vault_face" }); for (const who of partners) state.romance[who] = true;
    Object.assign(state.flags, { act1_left: "none", calls_left: "none", lives_draw: "cat-half-ifme", farewell: "names", order_by: "wait", both: "sit_let", hour: "lena", hour_end: "asked", evening_from: 0, evening_off: true, evening_at: 0, vess_intimate: partners.includes("vess") }, flags);
    if (o.after) { state.crisisPath = "breath"; state.flags.breath_answer = "racks"; } for (const w of o.dead || []) kill(w, "test"); };
  const text = () => document.getElementById("story").innerHTML.replace(/<svg[^]*?<\\/svg>/, "").replace(/<[^>]+>/g, "\\n");
  const go = id => { clear(); makeChoice({ text: "On.", next: id }); return state.scene; };
  const list = () => { const c = scenes[state.scene].choices; return typeof c === "function" ? c() : c; };
  const take = c => { clear(); makeChoice(c); r.answers++; return state.scene; };
  const reload = at => { const seen = text().replace(/\\s+/g, " "), raw = localStorage.getItem(SAVE_KEY); resetRunState(); localStorage.setItem(SAVE_KEY, raw); clear();
    if (!resumeGame()) errors.push(at + ": Continue failed"); if (!seen.includes(text().replace(/\\s+/g, " ").trim())) errors.push(at + ": Continue changed it"); };
  const read = (at, dead = [], t = text()) => { if (/undefined|null|\\[object|\\u2014/.test(t)) errors.push(at + ": broken text"); for (const w of dead) if (t.includes(crew[w].first)) errors.push(at + ": names " + w);
    if (/sela|bunks/.test(at)) for (const [, said] of t.matchAll(/("[^"]*") says Sela/g)) if (/\\b(don't|can't|won't|I'm|it's|isn't|didn't|you're|that's|I'd|I've)\\b/i.test(said)) errors.push("Sela shortens: " + said); return t; };
  const replies = c => [].concat(c.reply || []).map(p => p.text || p).join("\\n");
  const sets = WHO.flatMap((a, i) => WHO.slice(i + 1).map(b => [a, b])).concat([["lena", "mira", "amara"], ["amara", "sela", "vess"], WHO]);

  for (const who of WHO) {
    const id = "date_" + who, others = ALL.filter(w => w !== who);
    // 1. For the partner this run is about.
    if (who !== "vess") { start([who]); if (go("course_open") !== "date_ask" || list()[0].next !== id) errors.push(id + ": she doesn't ask before the map, " + state.scene); read("date_ask of " + who, others); take(list()[1]); if (/^date_|^lives_back$/.test(state.scene) || state.flags["date_" + who]) errors.push(id + ": not tonight leads to " + state.scene); if (go("course_open") === "date_ask") errors.push(id + ": she asks twice"); start([who]); go("course_open"); take(list()[0]); if (state.scene !== id) errors.push(id + ": yes leads to " + state.scene); start([who], { [id]: scenes[id].choices[0].flag[id] }); if (go("course_open") === id) errors.push(id + ": comes twice"); }
    for (const [why, flags, o] of [["after the crisis", {}, { after: true }], ["dead", {}, { dead: [who] }]]) { start([who], flags, o); if (go("course_open") === id) errors.push(id + ": comes " + why); }
    start([who]); state.promises[who] = "broken"; if (go("course_open") === id) errors.push(id + ": comes after a broken promise");
    for (const i of [0, 1, 2]) for (const dead of [[], others]) {
      start([who], { lives_next: HUB }, { dead }); state.scene = HUB; clear(); showScene(id); const c = list()[i]; persistSave(); if (!i) reload(id); read(id, dead); read(id + " " + i, dead, replies(c));
      take(c); if (state.scene !== HUB || state.flags[id] !== c.flag[id] || state.flags.lives_next !== undefined) errors.push(id + " " + i + ": landed on " + state.scene);
      if (!dateRemainsLine(who) || !crewEpilogues().some(p => p.includes(dateRemainsLine(who).trim()))) errors.push(id + " " + i + ": What Remains does not know");
    }
    // 3. One partner: her date, and nothing else of hers in the corridor.
    start([who], { close: who, close_did: scenes["close_" + who].choices[0].flag.close_did }); if (arcDoors(true).map(c => c.next).join() !== id) errors.push(who + ": other doors with one partner, " + arcDoors(true).map(c => c.next));
    state.flags[id] = scenes[id].choices[0].flag[id]; if (arcDoors(false).length) errors.push(who + ": a door that one partner should not have");
  }

  // 2 and 3. Every partner's whole story, by the doors alone, from both of the corridor's stops.
  for (const partners of sets) for (const home of partners) {
    const told = { close: home, close_did: scenes["close_" + home].choices[1].flag.close_did, close_for: "half", quarrel_for: "ifme", quarrel: "sorry" }, at = home + " and " + partners.join("+");
    const first = () => ["close", "close_did", "quarrel", "mend", "close_end"].map(key => state.flags[key] || "").join("/"), was = [told.close, told.close_did, "sorry", "", ""].join("/");
    start(partners, told); state.scene = HUB;
    for (let late = 0; late < 2; late++) {
      if (late) { Object.assign(state, { crisisPath: "breath" }); Object.assign(state.flags, { breath_answer: "racks", mend: "made", close_end: home === "vess" ? "small" : "cold", spine_late: "open" }); }
      const now = late ? was.replace("//", home === "vess" ? "/made/small" : "/made/cold") : was;
      for (let n = 0; n < 40; n++) {
        const door = arcDoors(false)[0]; if (!door) break;
        take({ ...door }); if (state.scene !== door.next) { errors.push(at + ": the door to " + door.next + " opens on " + state.scene); break; }
        read(at + " " + state.scene); if (!(n % 3)) reload(at + " " + state.scene);
        const answers = list(), c = answers[n % answers.length]; read(state.scene, [], replies(c)); take(c);
        if (first() !== now || state.flags.arc_home !== undefined) { errors.push(at + ": " + door.next + " left " + first() + ", not " + now); break; }
        if (state.scene !== (late ? "spine_late" : HUB)) { errors.push(at + ": " + door.next + " went to " + state.scene); state.scene = late ? "spine_late" : HUB; }
      }
      if (!state.flags.bunks) errors.push(at + ": nobody built a bed");
    }
    for (const who of partners) { const arc = arcOf(who); if (!state.flags["date_" + who] || Object.values(arc).some(part => !part)) errors.push(at + ": " + who + " has only " + Object.values(arc)); else r.whole++;
      if (!closeRemainsLine(who) || who !== home && !quarrelRemainsLine(who)) errors.push(at + ": What Remains forgets " + who); }
    persistSave(); reload(at + " at the end");
  }

  // 4. Two of them, and you.
  const pairs = { lena: { flags: { lamp: "left" }, other: "elias" }, mira: { flags: { half: "signed" }, other: "jiro" }, sela: { flags: { request: "signed" }, other: "vess" } };
  for (const [who, { flags, other }] of Object.entries(pairs)) {
    const id = "share_" + who, offered = () => arcDoors(true).some(c => c.next === id);
    const begin = (more, o) => { start([], { ...flags, ...more }, o); state.trust[who] = 50; };
    begin(); if (!offered() || romanceOpen(who)) errors.push(id + ": not asked, or open before anybody has asked");
    begin({}, { dead: [other] }); if (offered()) errors.push(id + ": asked without " + other);
    begin(); mark(who, "declined"); if (offered()) errors.push(id + ": asked again after a no");
    start([], {}); state.trust[who] = 50; if (offered()) errors.push(id + ": asked by two people who are not together");
    begin({ request: "denied" }); if (who === "sela" && offered()) errors.push("share_sela: asked by two people who were told no");
    begin(); const n = arcHours(); for (let i = 0; i < 3; i++) {
      begin(); state.scene = HUB; take(arcDoors(true).find(c => c.next === id)); read(id, ALL.filter(w => ![who, other].includes(w))); reload(id); const c = list()[i]; read(id, [], replies(c)); take(c);
      const yes = c.flag[id] === "yes"; if (state.scene !== HUB || state.flags[id] !== c.flag[id] || romanceOpen(who) !== yes || offered() || arcHours() !== n + 1) errors.push(id + " " + i + ": " + state.scene + " " + state.flags[id] + " " + romanceOpen(who));
      if (yes) { if (!eveningFirst(who)) errors.push(id + ": her door stays shut"); kill(other, "test"); if (who !== "sela" && who !== "mira" && romanceOpen(who)) errors.push(id + ": open to you after " + other + " has died"); } }
  }
  start([], pairs.sela.flags); state.trust.sela = 50; mark("vess", "declined"); state.scene = HUB; take(arcDoors(true)[0]); const again = list().find(c => c.next === "share_vess");
  if (!again) errors.push("share_vess: cannot be asked again"); else { take(again); read("share_vess of sela"); reload("share_vess"); if (state.scene !== "share_vess" || !state.romance.vess || state.flags.vess_intimate) errors.push("share_vess: " + state.scene); take(list()[0]); if (state.scene !== HUB || !arcDoors(true).some(c => c.next === "date_vess")) errors.push("share_vess: nothing comes of it"); }

  // 5 and 6. The bed, the last nights and the endings, for every company.
  for (const partners of sets) {
    const gone = ALL.filter(w => !partners.includes(w));
    for (let i = 0; i < 3; i++) { start(partners, { lives_next: HUB }, { dead: gone }); clear(); state.scene = HUB; showScene("the_bunks"); read("the_bunks", gone); const c = list()[i]; read("the_bunks", gone, replies(c)); take(c); if (state.scene !== HUB || !state.flags.bunks) errors.push("the_bunks " + i + ": " + state.scene); }
    if (!closeFormLines().join(" ").includes("bunks tied together")) errors.push("the form does not know about the bed");
    for (const [scene, flag, hour] of [["landfall_night", "landfall_night", "landfall_night_hour"], ["circle_evening", "circle_evening", "circle_evening_hour"], ["turn_watch", "turn_watch", "turn_watch_hour"]]) for (const bunks of [undefined, "in"]) {
      start(partners, { bunks }, { dead: gone, after: true }); state.scene = scene; const c = list().find(c => c.flag && c.flag[flag] === "all"); if (!c) { errors.push(scene + ": somebody has to be picked"); continue; }
      take(c); if (state.scene !== hour) errors.push(scene + ": lands on " + state.scene); const t = read(hour, gone); if (partners.some(who => !t.includes(crew[who].first))) errors.push(hour + ": somebody is missing"); reload(hour); }
    for (const title of ["The Quiet Ship", "Landfall", "The Way Back", "The Living Ship", "Fracture"]) for (const bunks of [undefined, "in"]) { start(partners, { bunks }, { dead: gone }); const t = read(title, gone, endingClosing(title)); if (partners.some(who => !t.includes(crew[who].first))) errors.push(title + ": forgets one of " + partners); }
  }
  // 7. SUN-NIGHT-PICTURES-01: Vess and Amara share a picture only for exactly those two. The way back has its own.
  const EMPTY = "images/art_r2_empty_berths.jpg";
  const plate = (partners, flag, scene, value) => { start(partners.filter(w => w !== "amara_tomas"), {}, { after: true }); if (partners.includes("amara_tomas")) state.romance.amara_tomas = true; state.flags[flag] = value; return resolveSceneImage(scene, scenes[scene]); };
  const NIGHTS = [
    ["landfall_night", "landfall_night_hour", { vess: "afterglow_vess", sela: "pursuit_sela", amara: "night_amara", amara_tomas: "amara_tomas_afterglow" }],
    ["circle_evening", "circle_evening_hour", { vess: "rear_vess", mira: "pursuit_mira", sela: "evening_sela", amara_tomas: "amara_tomas_2" }],
    ["turn_watch", "turn_watch_hour", { vess: "afterglow_vess", amara_tomas: "amara_tomas_intimate" }]];
  for (const [flag, scene, own] of NIGHTS) {
    const BOTH = scene === "turn_watch_hour" ? "images/vess_amara_way_back.jpg" : "images/vess_amara_covering.jpg";
    for (const who of [...ALL, "amara_tomas"]) { const want = own[who] ? "images/" + own[who] + ".jpg" : EMPTY, got = plate([who], flag, scene, who); if (got !== want) errors.push(scene + " with " + who + " shows " + got); }
    for (const partners of sets) { const want = partners.length === 2 && partners.includes("vess") && partners.includes("amara") ? BOTH : EMPTY, got = plate(partners, flag, scene, "all"); if (got !== want) errors.push(scene + " with " + partners + " shows " + got); }
    if (plate(["vess", "amara"], flag, scene, "vess") !== "images/" + own.vess + ".jpg") errors.push(scene + ": wrong picture for Vess alone");
    plate(["vess"], flag, scene, "vess"); kill("vess", "test"); if (resolveSceneImage(scene, scenes[scene]) !== EMPTY) errors.push(scene + ": shows Vess after her death");
  }
  start(["vess"]); if (resolveSceneImage("radio_private", scenes.radio_private) !== "images/lingerie_vess.jpg") errors.push("radio_private: not her picture");
  start([]); state.romance.amara_tomas = true; if (resolveSceneImage("aboard_told", scenes.aboard_told) !== "images/amara_tomas_explicit_2.jpg") errors.push("aboard_told: not their picture");
  start(["amara"]); if (resolveSceneImage("aboard_told", scenes.aboard_told) !== "images/corridor_bunks_music.jpg") errors.push("aboard_told: Tomas is in the picture and not in the bed");

  start(["mira"]); if (nightAll() || closingOthersLine("Landfall", closestLiving())) errors.push("one partner is counted as several");
  return { errors: [...new Set(errors)], ...r };
})())`, 240_000));

assert.deepEqual(out.errors, []);
console.log(`PASS sun-playerflow-several-partners: ${out.answers} answers land and resume; ${out.whole} whole stories side by side, none of them moved by another; three couples ask you in, only when both are there; the last nights, the endings and What Remains know everybody`);
